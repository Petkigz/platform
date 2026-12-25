import assert from 'node:assert/strict';
import { test } from 'node:test';

import type {
  MandateEnrollmentOutcome,
  MandateEnrollmentRequest,
  MandateRevocationOutcome,
  RecurringChargeOutcome,
  RecurringChargeRequest,
  RecurringPaymentProvider,
} from './payments/recurring.ts';
import {
  processSubscriptionRenewal,
  type RenewalAttemptOutcomeWrite,
  type RenewalAttemptRecord,
  type RenewalCycleSnapshot,
  type SubscriptionRenewalStore,
  type SuccessfulRenewalWrite,
} from './subscription-renewal-orchestrator.ts';

const PERIOD_END = '2026-10-15T12:00:00.000Z';
const DAY_MS = 24 * 60 * 60 * 1000;
const atDay = (days: number) => new Date(Date.parse(PERIOD_END) + days * DAY_MS).toISOString();
const EXPECTED_AMOUNT = { amountMinor: 25_000n, currency: 'UGX' } as const;
const subscriptionId = '0b6f3d2e-5a41-4c7e-9d10-3e8f2a6b7c55';

function baseCycle(overrides: Partial<RenewalCycleSnapshot> = {}): RenewalCycleSnapshot {
  return {
    subscriptionId,
    status: 'active',
    currentPeriodEnd: PERIOD_END,
    amount: EXPECTED_AMOUNT,
    renewalEligible: true,
    authorization: {
      providerId: 'fake_recurring',
      mandateReference: 'opaque-mandate-reference',
      consentedBy: '9c1d7a55-0b2e-4f6a-8d3c-5e7f9a1b2c3d',
      consentedAt: '2026-10-01T09:00:00.000Z',
      consentVersion: 'renewal-consent-v1',
      revokedAt: null,
    },
    attempts: [],
    subscriptionsEnabled: true,
    automaticRenewalsEnabled: true,
    ...overrides,
  };
}

function attempt(
  status: RenewalAttemptRecord['status'],
  number: RenewalAttemptRecord['attempt'] = 0,
  overrides: Partial<RenewalAttemptRecord> = {},
): RenewalAttemptRecord {
  return {
    attempt: number,
    providerId: 'fake_recurring',
    status,
    idempotencyKey: `stored-cycle-key-${number}`,
    providerReference: null,
    ...overrides,
  };
}

class FakeRecurringProvider implements RecurringPaymentProvider {
  readonly id = 'fake_recurring';
  available = true;
  chargeCalls: RecurringChargeRequest[] = [];
  lookupCalls: { idempotencyKey: string; providerReference: string | null }[] = [];
  enrollCalls: MandateEnrollmentRequest[] = [];
  revocationCalls: string[] = [];

  chargeHandler: (args: RecurringChargeRequest) => Promise<RecurringChargeOutcome> = async (args) => ({
    state: 'pending',
    idempotencyKey: args.idempotencyKey,
  });
  lookupHandler: (args: { idempotencyKey: string; providerReference: string | null }) => Promise<RecurringChargeOutcome> = async (args) => ({
    state: 'unknown',
    idempotencyKey: args.idempotencyKey,
    reasonCode: 'not_configured_in_test',
  });

  async beginMandateEnrollment(args: MandateEnrollmentRequest): Promise<MandateEnrollmentOutcome> {
    this.enrollCalls.push(args);
    return {
      state: 'pending',
      idempotencyKey: args.idempotencyKey,
      enrollmentReference: 'fake-enrollment',
    };
  }

  async fetchMandateEnrollment(args: { idempotencyKey: string; enrollmentReference: string | null }): Promise<MandateEnrollmentOutcome> {
    return {
      state: 'pending',
      idempotencyKey: args.idempotencyKey,
      enrollmentReference: args.enrollmentReference ?? args.idempotencyKey,
    };
  }

  async chargeMandate(args: RecurringChargeRequest): Promise<RecurringChargeOutcome> {
    this.chargeCalls.push(args);
    return this.chargeHandler(args);
  }

  async fetchRenewalChargeStatus(args: {
    idempotencyKey: string;
    providerReference: string | null;
  }): Promise<RecurringChargeOutcome> {
    this.lookupCalls.push(args);
    return this.lookupHandler(args);
  }

  async revokeMandate(args: { mandateReference: string }): Promise<MandateRevocationOutcome> {
    this.revocationCalls.push(args.mandateReference);
    return { state: 'revoked' };
  }
}

class FakeRenewalStore implements SubscriptionRenewalStore {
  claims: Parameters<SubscriptionRenewalStore['claimAttempt']>[0][] = [];
  outcomes: RenewalAttemptOutcomeWrite[] = [];
  settlements: SuccessfulRenewalWrite[] = [];
  suspensions: Parameters<SubscriptionRenewalStore['suspendCycle']>[0][] = [];
  claimResult: 'claimed' | 'already_claimed' | 'stale' | 'ineligible' = 'claimed';
  settlementResult: 'settled' | 'already_settled' | 'stale' = 'settled';
  suspensionResult: 'suspended' | 'already_suspended' | 'stale' = 'suspended';

  async claimAttempt(
    args: Parameters<SubscriptionRenewalStore['claimAttempt']>[0],
  ): Promise<Awaited<ReturnType<SubscriptionRenewalStore['claimAttempt']>>> {
    this.claims.push(args);
    if (this.claimResult === 'ineligible') return { kind: 'ineligible', reason: 'mandate_revoked' };
    if (this.claimResult !== 'claimed') return { kind: this.claimResult };
    return {
      kind: 'claimed',
      attempt: {
        attempt: args.attempt,
        providerId: args.providerId,
        status: 'pending',
        idempotencyKey: `new-key-${args.currentPeriodEnd}-${args.attempt}`,
        providerReference: null,
      },
    };
  }

  async recordAttemptOutcome(args: RenewalAttemptOutcomeWrite): Promise<'updated'> {
    this.outcomes.push(args);
    return 'updated';
  }

  async settleSuccessfulRenewal(args: SuccessfulRenewalWrite): Promise<'settled' | 'already_settled' | 'stale'> {
    this.settlements.push(args);
    return this.settlementResult;
  }

  async suspendCycle(
    args: Parameters<SubscriptionRenewalStore['suspendCycle']>[0],
  ): Promise<'suspended' | 'already_suspended' | 'stale'> {
    this.suspensions.push(args);
    return this.suspensionResult;
  }
}

test('subscription and automatic-renewal code gates and current explicit consent are required', async () => {
  const cases: {
    cycle: RenewalCycleSnapshot;
    available?: boolean;
    expected: { kind: string; reason?: string };
  }[] = [
    { cycle: baseCycle({ subscriptionsEnabled: false }), expected: { kind: 'disabled', reason: 'subscriptions_off' } },
    { cycle: baseCycle({ automaticRenewalsEnabled: false }), expected: { kind: 'disabled', reason: 'automatic_renewals_off' } },
    { cycle: baseCycle({ status: 'cancelled' }), expected: { kind: 'ineligible', reason: 'subscription_state' } },
    { cycle: baseCycle({ renewalEligible: false }), expected: { kind: 'ineligible', reason: 'renewal_not_eligible' } },
    { cycle: baseCycle({ authorization: null }), expected: { kind: 'ineligible', reason: 'mandate_missing' } },
    {
      cycle: baseCycle({ authorization: { ...baseCycle().authorization!, revokedAt: '2026-10-14T00:00:00.000Z' } }),
      expected: { kind: 'ineligible', reason: 'mandate_revoked' },
    },
    {
      cycle: baseCycle({ authorization: { ...baseCycle().authorization!, consentedBy: null } }),
      expected: { kind: 'ineligible', reason: 'consent_missing' },
    },
    {
      cycle: baseCycle({ authorization: { ...baseCycle().authorization!, providerId: 'another_provider' } }),
      expected: { kind: 'ineligible', reason: 'provider_mismatch' },
    },
    { cycle: baseCycle(), available: false, expected: { kind: 'ineligible', reason: 'provider_unavailable' } },
  ];

  for (const entry of cases) {
    const provider = new FakeRecurringProvider();
    const store = new FakeRenewalStore();
    if (entry.available === false) provider.available = false;
    const result = await processSubscriptionRenewal({
      cycle: entry.cycle,
      now: PERIOD_END,
      provider,
      store,
    });
    assert.equal(result.kind, entry.expected.kind);
    if ('reason' in entry.expected) {
      assert.equal('reason' in result ? result.reason : undefined, entry.expected.reason);
    }
    assert.equal(provider.chargeCalls.length, 0, 'an ineligible cycle reached the provider');
    assert.equal(provider.lookupCalls.length, 0, 'an ineligible cycle queried the provider');
    assert.equal(store.claims.length, 0, 'an ineligible cycle claimed a charge attempt');
  }
});

test('a due attempt is durably claimed first and sends exact minor-unit money with a stable key', async () => {
  const provider = new FakeRecurringProvider();
  const store = new FakeRenewalStore();
  provider.chargeHandler = async (request) => {
    assert.equal(store.claims.length, 1, 'the provider was called before the attempt was stored');
    assert.equal(request.mandateReference, 'opaque-mandate-reference');
    assert.equal(request.amount.amountMinor, 25_000n);
    assert.equal(request.amount.currency, 'UGX');
    return { state: 'pending', idempotencyKey: request.idempotencyKey, providerReference: 'charge-pending-1' };
  };

  const result = await processSubscriptionRenewal({
    cycle: baseCycle(),
    now: PERIOD_END,
    provider,
    store,
  });

  assert.deepEqual(result, { kind: 'reconcile', attempt: 0, status: 'pending' });
  assert.equal(store.claims[0]?.attempt, 0);
  assert.equal(store.claims[0]?.dueAt, PERIOD_END);
  assert.deepEqual(store.claims[0]?.amount, EXPECTED_AMOUNT,
    'the durable claim did not carry the exact amount used for the provider request');
  assert.equal(provider.chargeCalls.length, 1);
  assert.equal(provider.chargeCalls[0]?.idempotencyKey, `new-key-${PERIOD_END}-0`);
  assert.deepEqual(store.outcomes.map(({ status, providerReference }) => ({ status, providerReference })), [
    { status: 'pending', providerReference: 'charge-pending-1' },
  ]);
  assert.equal(store.settlements.length, 0, 'a pending provider result settled access');
});

test('every unresolved outcome blocks a new charge and is looked up by its original key', async () => {
  for (const status of ['pending', 'requires_action', 'processing', 'unknown'] as const) {
    const provider = new FakeRecurringProvider();
    const store = new FakeRenewalStore();
    const prior = attempt(status, 0, {
      idempotencyKey: `persisted-${status}-key`,
      providerReference: status === 'unknown' ? null : `provider-ref-${status}`,
    });
    provider.lookupHandler = async (query) => ({
      state: status,
      idempotencyKey: query.idempotencyKey,
      providerReference: query.providerReference,
    });

    const result = await processSubscriptionRenewal({
      cycle: baseCycle({ attempts: [prior] }),
      now: atDay(7),
      provider,
      store,
    });

    assert.deepEqual(result, { kind: 'reconcile', attempt: 0, status }, status);
    assert.equal(provider.chargeCalls.length, 0, `${status} was treated as permission to charge again`);
    assert.deepEqual(provider.lookupCalls, [{
      idempotencyKey: prior.idempotencyKey,
      providerReference: prior.providerReference,
    }]);
    assert.equal(store.claims.length, 0);
  }
});

test('a cancelled cycle reconciles a claimed request but cannot start another collection', async () => {
  const cycle = baseCycle({
    status: 'cancelled',
    renewalEligible: false,
    authorization: {
      ...baseCycle().authorization!,
      mandateReference: null,
      revokedAt: '2026-10-15T12:01:00.000Z',
    },
    attempts: [attempt('unknown', 0, { providerReference: 'in-flight-provider-ref' })],
  });
  const provider = new FakeRecurringProvider();
  provider.lookupHandler = async (args) => ({
    state: 'succeeded',
    idempotencyKey: args.idempotencyKey,
    providerReference: 'in-flight-provider-ref',
    amount: EXPECTED_AMOUNT,
  });
  const store = new FakeRenewalStore();

  const result = await processSubscriptionRenewal({
    cycle,
    now: atDay(8),
    provider,
    store,
  });

  assert.deepEqual(result, { kind: 'settled', source: 'reconciliation' });
  assert.equal(provider.lookupCalls.length, 1);
  assert.equal(provider.lookupCalls[0]?.providerReference, 'in-flight-provider-ref');
  assert.equal(provider.chargeCalls.length, 0);
  assert.equal(store.claims.length, 0, 'a cancelled cycle attempted a new collection');
  assert.equal(store.settlements.length, 1, 'the confirmed in-flight success was not settled');
});

test('a failed reconciliation query preserves the known provider reference for the next lookup', async () => {
  const provider = new FakeRecurringProvider();
  const store = new FakeRenewalStore();
  const prior = attempt('unknown', 0, {
    idempotencyKey: 'persisted-lookup-key',
    providerReference: 'known-provider-reference',
  });
  provider.lookupHandler = async () => {
    throw new Error('provider query timed out');
  };

  const result = await processSubscriptionRenewal({
    cycle: baseCycle({ attempts: [prior] }),
    now: atDay(1),
    provider,
    store,
  });

  assert.deepEqual(result, { kind: 'reconcile', attempt: 0, status: 'unknown' });
  assert.equal(store.outcomes[0]?.status, 'unknown');
  assert.equal(store.outcomes[0]?.providerReference, 'known-provider-reference');
  assert.equal(provider.chargeCalls.length, 0);
});

test('reconciliation does not settle a different provider reference for the same attempt', async () => {
  const provider = new FakeRecurringProvider();
  const store = new FakeRenewalStore();
  const prior = attempt('unknown', 0, {
    idempotencyKey: 'persisted-reference-key',
    providerReference: 'original-provider-reference',
  });
  provider.lookupHandler = async (query) => ({
    state: 'succeeded',
    idempotencyKey: query.idempotencyKey,
    providerReference: 'other-provider-reference',
    amount: EXPECTED_AMOUNT,
  });

  const result = await processSubscriptionRenewal({
    cycle: baseCycle({ attempts: [prior] }),
    now: atDay(1),
    provider,
    store,
  });

  assert.deepEqual(result, { kind: 'reconcile', attempt: 0, status: 'unknown' });
  assert.equal(store.settlements.length, 0);
  assert.equal(store.outcomes[0]?.providerReference, 'original-provider-reference');
  assert.equal(store.outcomes[0]?.safeErrorCode, 'provider_reference_mismatch');
  assert.equal(provider.chargeCalls.length, 0);
});

test('an unresolved attempt is never looked up through a different provider', async () => {
  const provider = new FakeRecurringProvider();
  const store = new FakeRenewalStore();
  const prior = attempt('unknown', 0, {
    providerId: 'another_provider',
    idempotencyKey: 'provider-bound-attempt-key',
    providerReference: 'provider-bound-reference',
  });

  const result = await processSubscriptionRenewal({
    cycle: baseCycle({ attempts: [prior] }),
    now: atDay(1),
    provider,
    store,
  });

  assert.deepEqual(result, { kind: 'manual_review', reason: 'attempt_provider_mismatch' });
  assert.equal(provider.lookupCalls.length, 0);
  assert.equal(provider.chargeCalls.length, 0);
  assert.equal(store.outcomes.length, 0);
});

test('a thrown charge remains unknown and the next run reconciles before considering a retry', async () => {
  const provider = new FakeRecurringProvider();
  const store = new FakeRenewalStore();
  provider.chargeHandler = async () => {
    throw new Error('connection dropped after request');
  };

  const first = await processSubscriptionRenewal({ cycle: baseCycle(), now: PERIOD_END, provider, store });
  assert.deepEqual(first, { kind: 'reconcile', attempt: 0, status: 'unknown' });
  assert.equal(store.outcomes[0]?.status, 'unknown');
  assert.equal(store.outcomes[0]?.safeErrorCode, 'charge_outcome_unknown');

  const prior = attempt('unknown', 0, {
    idempotencyKey: `new-key-${PERIOD_END}-0`,
    providerReference: null,
  });
  provider.lookupHandler = async (query) => ({
    state: 'pending',
    idempotencyKey: query.idempotencyKey,
    providerReference: 'provider-charge-unknown',
  });
  const second = await processSubscriptionRenewal({
    cycle: baseCycle({ attempts: [prior] }),
    now: atDay(1),
    provider,
    store,
  });

  assert.deepEqual(second, { kind: 'reconcile', attempt: 0, status: 'pending' });
  assert.equal(provider.chargeCalls.length, 1, 'the scheduled retry charged before the first result was reconciled');
  assert.equal(provider.lookupCalls[0]?.idempotencyKey, prior.idempotencyKey);
});

test('only an exact provider-confirmed amount and matching idempotency key settle a cycle', async () => {
  const provider = new FakeRecurringProvider();
  const store = new FakeRenewalStore();
  provider.chargeHandler = async (request) => ({
    state: 'succeeded',
    idempotencyKey: request.idempotencyKey,
    providerReference: 'provider-capture-1',
    amount: { amountMinor: 25_000n, currency: 'UGX' },
  });

  const settled = await processSubscriptionRenewal({ cycle: baseCycle(), now: PERIOD_END, provider, store });
  assert.deepEqual(settled, { kind: 'settled', source: 'charge' });
  assert.equal(store.settlements.length, 1);
  assert.equal(store.settlements[0]?.amount.amountMinor, 25_000n);
  assert.equal(store.settlements[0]?.providerReference, 'provider-capture-1');
  assert.equal(store.outcomes.length, 0, 'success must be written atomically with renewal settlement');

  for (const bad of [
    { idempotencyKey: `new-key-${PERIOD_END}-0`, amount: { amountMinor: 24_999n, currency: 'UGX' } },
    { idempotencyKey: 'different-cycle-key', amount: EXPECTED_AMOUNT },
    { idempotencyKey: `new-key-${PERIOD_END}-0`, amount: { amountMinor: 25_000n, currency: 'KES' } },
  ]) {
    const mismatchedProvider = new FakeRecurringProvider();
    const mismatchedStore = new FakeRenewalStore();
    mismatchedProvider.chargeHandler = async () => ({
      state: 'succeeded',
      idempotencyKey: bad.idempotencyKey,
      providerReference: 'provider-capture-mismatch',
      amount: bad.amount,
    });
    const result = await processSubscriptionRenewal({
      cycle: baseCycle(),
      now: PERIOD_END,
      provider: mismatchedProvider,
      store: mismatchedStore,
    });
    assert.deepEqual(result, { kind: 'reconcile', attempt: 0, status: 'unknown' });
    assert.equal(mismatchedStore.settlements.length, 0, 'mismatched provider evidence settled the cycle');
    assert.equal(mismatchedStore.outcomes[0]?.status, 'unknown', 'mismatch must remain unresolved, not failed');
    assert.ok(
      ['amount_mismatch', 'idempotency_mismatch'].includes(mismatchedStore.outcomes[0]?.safeErrorCode ?? ''),
    );
  }
});

test('reconciliation can settle the same attempt, but a confirmed failure waits for a later worker tick', async () => {
  const provider = new FakeRecurringProvider();
  const store = new FakeRenewalStore();
  const unresolved = attempt('unknown', 0, { idempotencyKey: 'persisted-cycle-key', providerReference: 'charge-ref-1' });
  provider.lookupHandler = async (query) => ({
    state: 'succeeded',
    idempotencyKey: query.idempotencyKey,
    providerReference: 'charge-ref-1',
    amount: EXPECTED_AMOUNT,
  });

  const reconciledSuccess = await processSubscriptionRenewal({
    cycle: baseCycle({ attempts: [unresolved] }),
    now: atDay(1),
    provider,
    store,
  });
  assert.deepEqual(reconciledSuccess, { kind: 'settled', source: 'reconciliation' });
  assert.equal(provider.chargeCalls.length, 0);
  assert.equal(store.settlements[0]?.idempotencyKey, unresolved.idempotencyKey);

  const failingProvider = new FakeRecurringProvider();
  const failingStore = new FakeRenewalStore();
  failingProvider.lookupHandler = async (query) => ({
    state: 'failed',
    idempotencyKey: query.idempotencyKey,
    reasonCode: 'declined',
  });
  const reconciledFailure = await processSubscriptionRenewal({
    cycle: baseCycle({ attempts: [unresolved] }),
    now: atDay(1),
    provider: failingProvider,
    store: failingStore,
  });
  assert.deepEqual(reconciledFailure, {
    kind: 'failed', attempt: 0, status: 'failed', source: 'reconciliation',
  });
  assert.equal(failingProvider.chargeCalls.length, 0, 'reconciliation and retry happened in one invocation');
  assert.equal(failingStore.outcomes[0]?.safeErrorCode, 'declined');

  failingProvider.chargeHandler = async (request) => ({
    state: 'pending',
    idempotencyKey: request.idempotencyKey,
  });
  const retry = await processSubscriptionRenewal({
    cycle: baseCycle({ attempts: [attempt('failed', 0)] }),
    now: atDay(1),
    provider: failingProvider,
    store: failingStore,
  });
  assert.deepEqual(retry, { kind: 'reconcile', attempt: 1, status: 'pending' });
  assert.equal(failingProvider.chargeCalls.length, 1);
  assert.equal(failingProvider.chargeCalls[0]?.idempotencyKey, `new-key-${PERIOD_END}-1`);
  assert.notEqual(failingProvider.chargeCalls[0]?.idempotencyKey, unresolved.idempotencyKey);
});

test('a concurrent claim loss and pre-due cycle never call the provider', async () => {
  const provider = new FakeRecurringProvider();
  const store = new FakeRenewalStore();
  store.claimResult = 'already_claimed';
  const lost = await processSubscriptionRenewal({ cycle: baseCycle(), now: PERIOD_END, provider, store });
  assert.deepEqual(lost, { kind: 'claim_lost' });
  assert.equal(provider.chargeCalls.length, 0);

  const beforeDue = await processSubscriptionRenewal({
    cycle: baseCycle(),
    now: atDay(-0.01),
    provider,
    store,
  });
  assert.deepEqual(beforeDue, { kind: 'wait', until: PERIOD_END, reason: 'not_due' });
  assert.equal(provider.chargeCalls.length, 0);
});

test('the worker waits through the retry window and only suspends at the 168-hour boundary', async () => {
  const provider = new FakeRecurringProvider();
  const store = new FakeRenewalStore();
  const failed = [0, 1, 2, 3].map((number) => attempt('failed', number as 0 | 1 | 2 | 3));

  const waiting = await processSubscriptionRenewal({
    cycle: baseCycle({ attempts: failed }),
    now: atDay(6),
    provider,
    store,
  });
  assert.deepEqual(waiting, { kind: 'wait', until: atDay(7), reason: 'attempts_exhausted' });
  assert.equal(store.suspensions.length, 0);

  const suspended = await processSubscriptionRenewal({
    cycle: baseCycle({ attempts: failed }),
    now: atDay(7),
    provider,
    store,
  });
  assert.deepEqual(suspended, { kind: 'suspended', at: atDay(7) });
  assert.equal(store.suspensions.length, 1);
  assert.equal(provider.chargeCalls.length, 0);
});
