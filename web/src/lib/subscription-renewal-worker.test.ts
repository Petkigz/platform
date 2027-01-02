import assert from 'node:assert/strict';
import test from 'node:test';

import type {
  MandateEnrollmentOutcome,
  MandateEnrollmentRequest,
  MandateRevocationOutcome,
  RecurringChargeOutcome,
  RecurringChargeRequest,
  RecurringPaymentProvider,
} from './payments/recurring.ts';
import { createRecurringPaymentProviderRegistry } from './payments/recurring-provider-registry.ts';
import type {
  RenewalCycleCandidate,
  RenewalCycleCursor,
  RenewalCyclePage,
  RenewalCycleSnapshot,
  SubscriptionRenewalCycleLoader,
  SubscriptionRenewalStore,
} from './subscription-renewal-orchestrator.ts';
import { runSubscriptionRenewalBatch } from './subscription-renewal-worker.ts';

const PERIOD_END = '2026-10-15T12:00:00.000Z';
const SUBSCRIPTION_A = '0b6f3d2e-5a41-4c7e-9d10-3e8f2a6b7c55';
const SUBSCRIPTION_B = 'ac8703f5-03a5-41aa-8e55-7d85d18a3c11';
const EXPECTED_AMOUNT = { amountMinor: 25_000n, currency: 'UGX' } as const;

function cycle(overrides: Partial<RenewalCycleSnapshot> = {}): RenewalCycleSnapshot {
  return {
    subscriptionId: SUBSCRIPTION_A,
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
    automaticRenewalsEnabled: false,
    ...overrides,
  };
}

function candidate(snapshot: RenewalCycleSnapshot): RenewalCycleCandidate {
  return { kind: 'cycle', cycle: snapshot };
}

class FakeLoader implements SubscriptionRenewalCycleLoader {
  calls: { now: string; limit: number; cursor: RenewalCycleCursor | null }[] = [];
  page: RenewalCyclePage = { cycles: [], nextCursor: null };
  shouldThrow = false;

  async loadDueCycles(args: {
    now: string;
    limit: number;
    cursor: RenewalCycleCursor | null;
  }): Promise<RenewalCyclePage> {
    this.calls.push(args);
    if (this.shouldThrow) throw new Error('sensitive loader detail');
    return this.page;
  }
}

class FakeStore implements SubscriptionRenewalStore {
  claims: Parameters<SubscriptionRenewalStore['claimAttempt']>[0][] = [];
  outcomes: Parameters<SubscriptionRenewalStore['recordAttemptOutcome']>[0][] = [];
  settlements: Parameters<SubscriptionRenewalStore['settleSuccessfulRenewal']>[0][] = [];
  suspensions: Parameters<SubscriptionRenewalStore['suspendCycle']>[0][] = [];
  failOnSubscriptionId: string | null = null;

  async claimAttempt(args: Parameters<SubscriptionRenewalStore['claimAttempt']>[0]) {
    this.claims.push(args);
    return {
      kind: 'claimed' as const,
      attempt: {
        attempt: args.attempt,
        providerId: args.providerId,
        status: 'pending' as const,
        idempotencyKey: `persisted-${args.subscriptionId}-${args.attempt}`,
        providerReference: null,
      },
    };
  }

  async recordAttemptOutcome(args: Parameters<SubscriptionRenewalStore['recordAttemptOutcome']>[0]) {
    if (args.subscriptionId === this.failOnSubscriptionId) throw new Error('private database detail');
    this.outcomes.push(args);
    return 'updated' as const;
  }

  async settleSuccessfulRenewal(args: Parameters<SubscriptionRenewalStore['settleSuccessfulRenewal']>[0]) {
    if (args.subscriptionId === this.failOnSubscriptionId) throw new Error('private settlement detail');
    this.settlements.push(args);
    return 'settled' as const;
  }

  async suspendCycle(args: Parameters<SubscriptionRenewalStore['suspendCycle']>[0]) {
    this.suspensions.push(args);
    return 'suspended' as const;
  }
}

class FakeRecurringProvider implements RecurringPaymentProvider {
  readonly id = 'fake_recurring';
  available = true;
  chargeCalls: RecurringChargeRequest[] = [];
  lookupCalls: { idempotencyKey: string; providerReference: string | null }[] = [];
  chargeOutcome: (request: RecurringChargeRequest) => RecurringChargeOutcome = (request) => ({
    state: 'pending',
    idempotencyKey: request.idempotencyKey,
  });
  lookupOutcome: (request: { idempotencyKey: string; providerReference: string | null }) => RecurringChargeOutcome = (request) => ({
    state: 'unknown',
    idempotencyKey: request.idempotencyKey,
    reasonCode: 'not_configured_in_test',
  });

  async beginMandateEnrollment(args: MandateEnrollmentRequest): Promise<MandateEnrollmentOutcome> {
    return {
      state: 'pending',
      idempotencyKey: args.idempotencyKey,
      enrollmentReference: 'synthetic-enrollment-reference',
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
    return this.chargeOutcome(args);
  }

  async fetchRenewalChargeStatus(args: {
    idempotencyKey: string;
    providerReference: string | null;
  }): Promise<RecurringChargeOutcome> {
    this.lookupCalls.push(args);
    return this.lookupOutcome(args);
  }

  async revokeMandate(_args: { mandateReference: string }): Promise<MandateRevocationOutcome> {
    return { state: 'revoked' };
  }
}

function providerRegistry(provider: FakeRecurringProvider) {
  return createRecurringPaymentProviderRegistry([provider]);
}

test('batch passes an ordered cursor and validated UTC time through without enabling new charges by default', async () => {
  const loader = new FakeLoader();
  const store = new FakeStore();
  const provider = new FakeRecurringProvider();
  const cursor = { currentPeriodEnd: '2026-10-14T12:00:00.000Z', subscriptionId: SUBSCRIPTION_B };
  loader.page = {
    cycles: [candidate(cycle({
      attempts: [{
        attempt: 0,
        providerId: provider.id,
        status: 'pending',
        idempotencyKey: 'existing-idempotency-key',
        providerReference: 'existing-provider-reference',
      }],
    }))],
    nextCursor: null,
  };
  provider.lookupOutcome = (request) => ({
    state: 'pending',
    idempotencyKey: request.idempotencyKey,
    providerReference: request.providerReference,
  });

  const result = await runSubscriptionRenewalBatch({
    now: new Date(PERIOD_END),
    loader,
    store,
    providers: providerRegistry(provider),
    cursor,
    limit: 1,
  });

  assert.equal(result.kind, 'completed');
  if (result.kind !== 'completed') return;
  assert.equal(result.now, PERIOD_END);
  assert.equal(result.scanned, 1);
  assert.deepEqual(loader.calls, [{ now: PERIOD_END, limit: 1, cursor }]);
  assert.deepEqual(provider.lookupCalls, [{
    idempotencyKey: 'existing-idempotency-key',
    providerReference: 'existing-provider-reference',
  }]);
  assert.equal(provider.chargeCalls.length, 0, 'a default-off worker started a new collection');
  assert.equal(store.claims.length, 0, 'a default-off worker persisted a fresh charge claim');
  assert.deepEqual(result.results[0]?.result, { kind: 'reconcile', attempt: 0, status: 'pending' });
});

test('an explicitly enabled batch can process a fake recurring provider success after durable claim', async () => {
  const loader = new FakeLoader();
  const store = new FakeStore();
  const provider = new FakeRecurringProvider();
  loader.page = { cycles: [candidate(cycle())], nextCursor: null };
  provider.chargeOutcome = (request) => ({
    state: 'succeeded',
    idempotencyKey: request.idempotencyKey,
    providerReference: 'synthetic-provider-capture-reference',
    amount: EXPECTED_AMOUNT,
  });

  const result = await runSubscriptionRenewalBatch({
    now: PERIOD_END,
    loader,
    store,
    providers: providerRegistry(provider),
    automaticRenewalsEnabled: true,
  });

  assert.equal(result.kind, 'completed');
  if (result.kind !== 'completed') return;
  assert.deepEqual(result.results[0]?.result, { kind: 'settled', source: 'charge' });
  assert.equal(store.claims.length, 1);
  assert.deepEqual(store.claims[0], {
    subscriptionId: SUBSCRIPTION_A,
    currentPeriodEnd: PERIOD_END,
    providerId: provider.id,
    mandateReference: 'opaque-mandate-reference',
    amount: EXPECTED_AMOUNT,
    attempt: 0,
    dueAt: PERIOD_END,
    now: PERIOD_END,
  });
  assert.equal(provider.chargeCalls.length, 1);
  assert.equal(provider.chargeCalls[0]?.amount.amountMinor, 25_000n);
  assert.equal(store.settlements.length, 1);
  assert.equal(store.settlements[0]?.providerReference, 'synthetic-provider-capture-reference');
});

test('an empty recurring registry never falls back to one-off checkout providers', async () => {
  const loader = new FakeLoader();
  const store = new FakeStore();
  loader.page = { cycles: [candidate(cycle())], nextCursor: null };

  const result = await runSubscriptionRenewalBatch({
    now: PERIOD_END,
    loader,
    store,
    providers: createRecurringPaymentProviderRegistry(),
    automaticRenewalsEnabled: true,
  });

  assert.equal(result.kind, 'completed');
  if (result.kind !== 'completed') return;
  assert.deepEqual(result.results[0]?.result, { kind: 'ineligible', reason: 'provider_unavailable' });
  assert.equal(store.claims.length, 0);
});

test('one failed cycle is sanitized and does not prevent later cycles from being processed', async () => {
  const loader = new FakeLoader();
  const store = new FakeStore();
  const provider = new FakeRecurringProvider();
  loader.page = {
    cycles: [
      candidate(cycle({ subscriptionId: SUBSCRIPTION_A })),
      candidate(cycle({ subscriptionId: SUBSCRIPTION_B })),
    ],
    nextCursor: null,
  };
  store.failOnSubscriptionId = SUBSCRIPTION_A;
  provider.chargeOutcome = (request) => ({
    state: 'succeeded',
    idempotencyKey: request.idempotencyKey,
    providerReference: `capture-${request.idempotencyKey}`,
    amount: EXPECTED_AMOUNT,
  });

  const result = await runSubscriptionRenewalBatch({
    now: PERIOD_END,
    loader,
    store,
    providers: providerRegistry(provider),
    automaticRenewalsEnabled: true,
  });

  assert.equal(result.kind, 'completed');
  if (result.kind !== 'completed') return;
  assert.equal(result.results.length, 2);
  assert.deepEqual(result.results[0]?.result, { kind: 'manual_review', reason: 'worker_failed' });
  assert.deepEqual(result.results[1]?.result, { kind: 'settled', source: 'charge' });
  assert.equal(JSON.stringify(result).includes('private settlement detail'), false);
  assert.equal(JSON.stringify(result).includes('sensitive loader detail'), false);
  assert.equal(provider.chargeCalls.length, 2);
});

test('load failures and malformed pages cause no provider or store effects', async () => {
  const provider = new FakeRecurringProvider();
  const registry = providerRegistry(provider);
  const store = new FakeStore();
  const loader = new FakeLoader();
  loader.shouldThrow = true;

  const thrown = await runSubscriptionRenewalBatch({ now: PERIOD_END, loader, store, providers: registry });
  assert.deepEqual(thrown, { kind: 'load_failed', code: 'cycle_load_failed' });
  assert.equal(provider.chargeCalls.length, 0);
  assert.equal(provider.lookupCalls.length, 0);
  assert.equal(store.claims.length, 0);

  loader.shouldThrow = false;
  loader.page = { cycles: [candidate(cycle({ amount: { amountMinor: 0n, currency: 'UGX' } }))], nextCursor: null };
  const malformed = await runSubscriptionRenewalBatch({ now: PERIOD_END, loader, store, providers: registry });
  assert.deepEqual(malformed, { kind: 'load_failed', code: 'cycle_load_failed' });
  assert.equal(provider.chargeCalls.length, 0);
  assert.equal(provider.lookupCalls.length, 0);
  assert.equal(store.claims.length, 0);

  loader.page = {
    cycles: [candidate(cycle())],
    nextCursor: { currentPeriodEnd: PERIOD_END, subscriptionId: SUBSCRIPTION_B },
  };
  const invalidCursor = await runSubscriptionRenewalBatch({
    now: PERIOD_END,
    loader,
    store,
    providers: registry,
  });
  assert.deepEqual(invalidCursor, { kind: 'load_failed', code: 'cycle_load_failed' });
  assert.equal(provider.chargeCalls.length, 0);
  assert.equal(provider.lookupCalls.length, 0);
  assert.equal(store.claims.length, 0);
});

test('invalid database candidates are reported for review without exposing their raw row', async () => {
  const loader = new FakeLoader();
  const store = new FakeStore();
  const provider = new FakeRecurringProvider();
  loader.page = {
    cycles: [{ kind: 'invalid', subscriptionId: null, currentPeriodEnd: null }],
    nextCursor: null,
  };

  const result = await runSubscriptionRenewalBatch({
    now: PERIOD_END,
    loader,
    store,
    providers: providerRegistry(provider),
  });

  assert.equal(result.kind, 'completed');
  if (result.kind !== 'completed') return;
  assert.deepEqual(result.results[0], {
    subscriptionId: null,
    currentPeriodEnd: null,
    result: { kind: 'manual_review', reason: 'invalid_cycle' },
  });
  assert.equal(provider.chargeCalls.length, 0);
  assert.equal(store.claims.length, 0);
});
