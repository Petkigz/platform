import assert from 'node:assert/strict';
import test from 'node:test';

import type { SupabaseClient } from '@supabase/supabase-js';

import {
  createSubscriptionRenewalAttemptStore,
  RenewalAttemptStoreError,
} from './subscription-renewal-attempt-store.ts';

const SUBSCRIPTION = '0b6f3d2e-5a41-4c7e-9d10-3e8f2a6b7c55';
const PERIOD_END = '2026-10-15T12:00:00.000Z';

function mockClient(
  handler: (name: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>,
) {
  const calls: Array<{ name: string; args: Record<string, unknown> }> = [];
  const rpc = async (name: string, args: Record<string, unknown>) => {
    calls.push({ name, args });
    return handler(name, args);
  };
  return {
    calls,
    value: { rpc } as unknown as Pick<SupabaseClient, 'rpc'>,
  };
}

const storedAttempt = {
  attempt: 0,
  providerId: 'fake_recurring',
  status: 'pending',
  idempotencyKey: 'renewal-a-stable-database-key',
  providerReference: null,
} as const;

test('claim calls only the guarded database RPC and accepts a validated persisted key', async () => {
  const db = mockClient(async () => ({
    data: { kind: 'claimed', attempt: storedAttempt },
    error: null,
  }));
  const store = createSubscriptionRenewalAttemptStore(db.value);

  const result = await store.claimAttempt({
    subscriptionId: SUBSCRIPTION,
    currentPeriodEnd: PERIOD_END,
    providerId: 'fake_recurring',
    mandateReference: 'opaque-test-reference',
    amount: { amountMinor: 25_000n, currency: 'UGX' },
    attempt: 0,
    dueAt: PERIOD_END,
    now: PERIOD_END,
  });

  assert.deepEqual(result, { kind: 'claimed', attempt: storedAttempt });
  assert.deepEqual(db.calls, [{
    name: 'claim_subscription_renewal_attempt',
    args: {
      p_subscription_id: SUBSCRIPTION,
      p_current_period_end: PERIOD_END,
      p_provider: 'fake_recurring',
      p_mandate_reference: 'opaque-test-reference',
      p_expected_amount_minor: '25000',
      p_expected_currency_code: 'UGX',
      p_attempt: 0,
      p_due_at: PERIOD_END,
    },
  }]);
  assert.equal('p_now' in db.calls[0]!.args, false, 'caller-supplied wall clock reached the database');
});

test('claim preserves the explicit prior-mandate-revocation safety block', async () => {
  const store = createSubscriptionRenewalAttemptStore(mockClient(async () => ({
    data: { kind: 'ineligible', reason: 'mandate_revocation_pending' },
    error: null,
  })).value);
  const result = await store.claimAttempt({
    subscriptionId: SUBSCRIPTION,
    currentPeriodEnd: PERIOD_END,
    providerId: 'fake_recurring',
    mandateReference: 'opaque-test-reference',
    amount: { amountMinor: 25_000n, currency: 'UGX' },
    attempt: 0,
    dueAt: PERIOD_END,
    now: PERIOD_END,
  });
  assert.deepEqual(result, { kind: 'ineligible', reason: 'mandate_revocation_pending' });
});

test('claim refuses malformed responses instead of manufacturing a charge key', async () => {
  for (const data of [
    null,
    { kind: 'claimed', attempt: { ...storedAttempt, idempotencyKey: '' } },
    { kind: 'claimed', attempt: { ...storedAttempt, providerId: 'other_provider' } },
    { kind: 'claimed', attempt: { ...storedAttempt, attempt: 1 } },
    { kind: 'claimed', attempt: { ...storedAttempt, status: 'failed' } },
    { kind: 'ineligible', reason: 'some_new_unreviewed_reason' },
  ]) {
    const store = createSubscriptionRenewalAttemptStore(mockClient(async () => ({ data, error: null })).value);
    await assert.rejects(
      () => store.claimAttempt({
        subscriptionId: SUBSCRIPTION,
        currentPeriodEnd: PERIOD_END,
        providerId: 'fake_recurring',
        mandateReference: 'opaque-test-reference',
        amount: { amountMinor: 25_000n, currency: 'UGX' },
        attempt: 0,
        dueAt: PERIOD_END,
        now: PERIOD_END,
      }),
      (error: unknown) => error instanceof RenewalAttemptStoreError
        && error.code === 'invalid_claim_response',
    );
  }
});

test('non-success outcomes are persisted with sanitized fields and reference conflicts stay visible', async () => {
  const db = mockClient(async (_name, args) => ({
    data: args.p_provider_reference === 'other-reference'
      ? 'provider_reference_mismatch'
      : 'updated',
    error: null,
  }));
  const store = createSubscriptionRenewalAttemptStore(db.value);
  const base = {
    subscriptionId: SUBSCRIPTION,
    currentPeriodEnd: PERIOD_END,
    providerId: 'fake_recurring',
    attempt: 0 as const,
    idempotencyKey: 'renewal-a-stable-database-key',
    status: 'unknown' as const,
    providerReference: null,
    safeErrorCode: 'status_query_unavailable',
  };

  assert.equal(await store.recordAttemptOutcome(base), 'updated');
  assert.equal(await store.recordAttemptOutcome({ ...base, providerReference: 'other-reference' }),
    'provider_reference_mismatch');
  assert.deepEqual(db.calls[0], {
    name: 'record_subscription_renewal_attempt_outcome',
    args: {
      p_subscription_id: SUBSCRIPTION,
      p_current_period_end: PERIOD_END,
      p_provider: 'fake_recurring',
      p_attempt: 0,
      p_idempotency_key: 'renewal-a-stable-database-key',
      p_status: 'unknown',
      p_provider_reference: null,
      p_safe_error_code: 'status_query_unavailable',
    },
  });
});

test('successful settlement calls only the atomic writer with the persisted identity and integer amount', async () => {
  const db = mockClient(async () => ({
    data: {
      kind: 'settled',
      orderId: 'f7fe7390-4e61-4f86-9b34-289677550d6d',
      financialTransactionId: 'c8cf7b64-67d7-4f83-9229-411c901be30f',
    },
    error: null,
  }));
  const store = createSubscriptionRenewalAttemptStore(db.value);
  const write = {
    subscriptionId: SUBSCRIPTION,
    currentPeriodEnd: PERIOD_END,
    providerId: 'fake_recurring',
    attempt: 0 as const,
    idempotencyKey: 'renewal-a-stable-database-key',
    providerReference: 'provider-capture-reference',
    amount: { amountMinor: 25_000n, currency: 'UGX' as const },
  };

  assert.equal(await store.settleSuccessfulRenewal(write), 'settled');
  assert.deepEqual(db.calls, [{
    name: 'settle_subscription_renewal',
    args: {
      p_subscription_id: SUBSCRIPTION,
      p_current_period_end: PERIOD_END,
      p_provider: 'fake_recurring',
      p_attempt: 0,
      p_idempotency_key: 'renewal-a-stable-database-key',
      p_provider_reference: 'provider-capture-reference',
      p_amount_minor: '25000',
      p_currency_code: 'UGX',
    },
  }]);
  assert.equal('p_mandate_reference' in db.calls[0]!.args, false,
    'the opaque mandate reference was redundantly sent to settlement');

  for (const [data, expected] of [
    [{
      kind: 'already_settled',
      orderId: 'f7fe7390-4e61-4f86-9b34-289677550d6d',
      financialTransactionId: 'c8cf7b64-67d7-4f83-9229-411c901be30f',
    }, 'already_settled'],
    [{ kind: 'stale' }, 'stale'],
  ] as const) {
    const resultStore = createSubscriptionRenewalAttemptStore(mockClient(async () => ({
      data,
      error: null,
    })).value);
    assert.equal(await resultStore.settleSuccessfulRenewal(write), expected);
  }

  for (const data of [null, 'settled', { kind: 'disabled' }, { kind: 'settled', orderId: 4 }]) {
    const malformedStore = createSubscriptionRenewalAttemptStore(mockClient(async () => ({
      data,
      error: null,
    })).value);
    await assert.rejects(
      () => malformedStore.settleSuccessfulRenewal(write),
      (error: unknown) => error instanceof RenewalAttemptStoreError
        && error.code === 'invalid_settlement_response',
    );
  }
});

test('worker cycle pages are parsed as integer money, sequential attempts and bounded cursors', async () => {
  const cycleEnd = '2026-10-15T12:00:00.000Z';
  const cycleId = 'ac8703f5-03a5-41aa-8e55-7d85d18a3c11';
  const row = {
    subscriptionId: cycleId,
    status: 'past_due',
    currentPeriodEnd: cycleEnd,
    amountMinor: '25000',
    currency: 'UGX',
    renewalEligible: true,
    authorization: {
      providerId: 'fake_recurring',
      mandateReference: 'opaque-mandate-reference',
      consentedBy: '9c1d7a55-0b2e-4f6a-8d3c-5e7f9a1b2c3d',
      consentedAt: '2026-10-01T09:00:00.000Z',
      consentVersion: 'renewal-consent-v1',
      revokedAt: null,
    },
    attempts: [{
      attempt: 0,
      providerId: 'fake_recurring',
      status: 'unknown',
      idempotencyKey: 'persisted-cycle-key',
      providerReference: null,
    }],
    subscriptionsEnabled: false,
  };
  const db = mockClient(async () => ({
    data: {
      cycles: [row],
      nextCursor: { subscriptionId: cycleId, currentPeriodEnd: cycleEnd },
    },
    error: null,
  }));
  const store = createSubscriptionRenewalAttemptStore(db.value);
  const page = await store.loadDueCycles({ now: cycleEnd, limit: 1, cursor: null });

  assert.equal(page.cycles.length, 1);
  assert.equal(page.cycles[0]?.kind, 'cycle');
  if (page.cycles[0]?.kind === 'cycle') {
    assert.equal(page.cycles[0].cycle.amount.amountMinor, 25_000n);
    assert.equal(page.cycles[0].cycle.automaticRenewalsEnabled, false,
      'the store adapter must not enable automatic collection by default');
    assert.equal(page.cycles[0].cycle.attempts[0]?.providerReference, null);
  }
  assert.deepEqual(page.nextCursor, { subscriptionId: cycleId, currentPeriodEnd: cycleEnd });
  assert.deepEqual(db.calls, [{
    name: 'load_due_subscription_renewal_cycles',
    args: {
      p_now: cycleEnd,
      p_limit: 1,
      p_after_current_period_end: null,
      p_after_subscription_id: null,
    },
  }]);

  const malformed = createSubscriptionRenewalAttemptStore(mockClient(async () => ({
    data: { cycles: [{ ...row, amountMinor: '25.5' }], nextCursor: null },
    error: null,
  })).value);
  const malformedPage = await malformed.loadDueCycles({ now: cycleEnd, limit: 1, cursor: null });
  assert.deepEqual(malformedPage.cycles, [{
    kind: 'invalid',
    subscriptionId: cycleId,
    currentPeriodEnd: cycleEnd,
  }]);

  for (const badPage of [
    { cycles: [row], nextCursor: { subscriptionId: SUBSCRIPTION, currentPeriodEnd: cycleEnd } },
    { cycles: [row, row], nextCursor: null },
    { cycles: [], nextCursor: { subscriptionId: cycleId, currentPeriodEnd: cycleEnd } },
  ]) {
    const malformedStore = createSubscriptionRenewalAttemptStore(mockClient(async () => ({
      data: badPage,
      error: null,
    })).value);
    await assert.rejects(
      () => malformedStore.loadDueCycles({ now: cycleEnd, limit: 2, cursor: null }),
      (error: unknown) => error instanceof RenewalAttemptStoreError
        && error.code === 'invalid_cycle_page',
    );
  }
});

test('access suspension uses the service-only RPC and refuses an unreadable answer', async () => {
  const db = mockClient(async () => ({ data: 'already_suspended', error: null }));
  const store = createSubscriptionRenewalAttemptStore(db.value);
  assert.equal(await store.suspendCycle({
    subscriptionId: SUBSCRIPTION,
    currentPeriodEnd: PERIOD_END,
    at: '2026-10-22T12:00:00.000Z',
  }), 'already_suspended');
  assert.deepEqual(db.calls[0], {
    name: 'suspend_subscription_renewal_cycle',
    args: {
      p_subscription_id: SUBSCRIPTION,
      p_current_period_end: PERIOD_END,
      p_suspended_at: '2026-10-22T12:00:00.000Z',
    },
  });

  const malformed = createSubscriptionRenewalAttemptStore(mockClient(async () => ({ data: 'done', error: null })).value);
  await assert.rejects(
    () => malformed.suspendCycle({ subscriptionId: SUBSCRIPTION, currentPeriodEnd: PERIOD_END, at: PERIOD_END }),
    (error: unknown) => error instanceof RenewalAttemptStoreError
      && error.code === 'invalid_suspension_response',
  );
});

test('attempt reads must be a sequential, validated cycle before reaching policy code', async () => {
  const good = mockClient(async () => ({
    data: [
      { ...storedAttempt, status: 'failed', providerReference: 'charge-reference' },
      {
        attempt: 1,
        providerId: 'fake_recurring',
        status: 'pending',
        idempotencyKey: 'renewal-next-stable-key',
        providerReference: null,
      },
    ],
    error: null,
  }));
  const goodStore = createSubscriptionRenewalAttemptStore(good.value);
  const attempts = await goodStore.readAttempts({ subscriptionId: SUBSCRIPTION, currentPeriodEnd: PERIOD_END });
  assert.deepEqual(attempts.map((attempt) => [attempt.attempt, attempt.status, attempt.providerId]), [
    [0, 'failed', 'fake_recurring'],
    [1, 'pending', 'fake_recurring'],
  ]);

  const malformedStore = createSubscriptionRenewalAttemptStore(mockClient(async () => ({
    data: [{ ...storedAttempt, attempt: 1 }],
    error: null,
  })).value);
  await assert.rejects(
    () => malformedStore.readAttempts({ subscriptionId: SUBSCRIPTION, currentPeriodEnd: PERIOD_END }),
    (error: unknown) => error instanceof RenewalAttemptStoreError
      && error.code === 'invalid_attempt_list',
  );
});

test('database failures never leak provider or database response text', async () => {
  for (const method of ['claim', 'record', 'read', 'settle', 'load', 'suspend'] as const) {
    const store = createSubscriptionRenewalAttemptStore(mockClient(async () => ({
      data: null,
      error: new Error('sensitive raw response must not escape'),
    })).value);
    const input = {
      subscriptionId: SUBSCRIPTION,
      currentPeriodEnd: PERIOD_END,
      providerId: 'fake_recurring',
      mandateReference: 'opaque-test-reference',
      attempt: 0 as const,
      dueAt: PERIOD_END,
      now: PERIOD_END,
    };
    const action = method === 'claim'
      ? () => store.claimAttempt({
          ...input,
          amount: { amountMinor: 25_000n, currency: 'UGX' },
        })
      : method === 'record'
        ? () => store.recordAttemptOutcome({
            ...input,
            idempotencyKey: 'renewal-a-stable-database-key',
            status: 'unknown',
            providerReference: null,
            safeErrorCode: null,
          })
        : method === 'read'
          ? () => store.readAttempts({ subscriptionId: SUBSCRIPTION, currentPeriodEnd: PERIOD_END })
          : method === 'load'
            ? () => store.loadDueCycles({ now: PERIOD_END, limit: 1, cursor: null })
            : method === 'suspend'
              ? () => store.suspendCycle({
                  subscriptionId: SUBSCRIPTION,
                  currentPeriodEnd: PERIOD_END,
                  at: PERIOD_END,
                })
              : () => store.settleSuccessfulRenewal({
              subscriptionId: SUBSCRIPTION,
              currentPeriodEnd: PERIOD_END,
              providerId: 'fake_recurring',
              attempt: 0,
              idempotencyKey: 'renewal-a-stable-database-key',
              providerReference: 'provider-reference',
              amount: { amountMinor: 25_000n, currency: 'UGX' },
            });
    await assert.rejects(action, (error: unknown) => {
      assert(error instanceof RenewalAttemptStoreError);
      assert.equal(error.message.includes('sensitive raw response'), false);
      const expectedCode = method === 'settle' ? 'settlement_failed'
        : method === 'load' ? 'cycle_load_failed'
          : method === 'suspend' ? 'suspension_failed'
            : `${method}_failed`;
      assert.equal(error.code, expectedCode);
      return true;
    });
  }
});
