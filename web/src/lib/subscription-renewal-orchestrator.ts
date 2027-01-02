/**
 * One-cycle renewal orchestration, with all persistence and provider effects
 * behind injected boundaries.
 *
 * The cycle processor is provider-neutral and receives persistence and
 * recurring-provider capabilities only through explicit dependencies. The
 * local batch worker wires its loader, store and recurring-only registry
 * together; it still has no route, scheduler or concrete provider. It must not
 * be connected to the one-off `PaymentProvider` registry.
 */

import { isCurrency, type Money } from './money.ts';
import type {
  RecurringChargeOutcome,
  RecurringPaymentProvider,
} from './payments/recurring.ts';
import {
  nextRenewalDecision,
  type RenewalAttemptNumber,
  type RenewalAttemptStatus,
} from './subscription-renewal-policy.ts';

export type RenewalAuthorizationSnapshot = {
  providerId: string;
  mandateReference: string | null;
  consentedBy: string | null;
  consentedAt: string;
  consentVersion: string;
  revokedAt: string | null;
};

export type RenewalAttemptRecord = {
  /** Zero is due at period end; retries are attempts 1–3. */
  attempt: RenewalAttemptNumber;
  /** Provider that owns this persisted attempt, even if authorization later changes. */
  providerId: string;
  status: RenewalAttemptStatus;
  /** Created durably before any provider request and reused for reconciliation. */
  idempotencyKey: string;
  providerReference: string | null;
};

export type RenewalCycleSnapshot = {
  subscriptionId: string;
  status: 'pending' | 'trialing' | 'active' | 'past_due' | 'paused' | 'cancelled' | 'expired';
  currentPeriodEnd: string;
  /** Price pinned to the purchased subscription version, in integer minor units. */
  amount: Money;
  renewalEligible: boolean;
  authorization: RenewalAuthorizationSnapshot | null;
  attempts: readonly RenewalAttemptRecord[];
  /** Server-read `commerce.subscriptions` code-gate state. */
  subscriptionsEnabled: boolean;
  /** Explicit worker kill switch; defaults off in the worker composition. */
  automaticRenewalsEnabled: boolean;
};

export type RenewalCycleCursor = {
  currentPeriodEnd: string;
  subscriptionId: string;
};

/** Invalid DB rows are surfaced for review without exposing their raw payload. */
export type RenewalCycleCandidate =
  | { kind: 'cycle'; cycle: RenewalCycleSnapshot }
  | { kind: 'invalid'; subscriptionId: string | null; currentPeriodEnd: string | null };

export type RenewalCyclePage = {
  cycles: RenewalCycleCandidate[];
  nextCursor: RenewalCycleCursor | null;
};

export type ClaimRenewalAttemptResult =
  | { kind: 'claimed'; attempt: RenewalAttemptRecord }
  | { kind: 'already_claimed' }
  | { kind: 'stale' }
  | {
      kind: 'ineligible';
      reason:
        | 'subscriptions_off'
        | 'automatic_renewals_off'
        | 'subscription_state'
        | 'renewal_not_eligible'
        | 'mandate_missing'
        | 'mandate_revoked'
        | 'consent_missing'
        | 'provider_mismatch'
        | 'provider_unavailable'
        | 'mandate_revocation_pending';
    };

export type RenewalAttemptOutcomeWrite = {
  subscriptionId: string;
  currentPeriodEnd: string;
  providerId: string;
  attempt: RenewalAttemptNumber;
  idempotencyKey: string;
  status: Exclude<RenewalAttemptStatus, 'succeeded'>;
  providerReference: string | null;
  /** Sanitized, bounded code only; never a raw provider response. */
  safeErrorCode: string | null;
};

export type RenewalAttemptWriteResult =
  | 'updated'
  | 'already_recorded'
  | 'stale'
  | 'provider_reference_mismatch'
  | 'conflict';

export type SuccessfulRenewalWrite = {
  subscriptionId: string;
  currentPeriodEnd: string;
  providerId: string;
  attempt: RenewalAttemptNumber;
  idempotencyKey: string;
  providerReference: string;
  amount: Money;
};

/**
 * Durable boundary required by a future renewal worker.
 *
 * `claimAttempt` must atomically re-check the code gates, active consented
 * authorization, due time, current period and unique cycle/attempt, then store
 * an open attempt with its stable idempotency key before returning `claimed`.
 * `settleSuccessfulRenewal` must atomically record the successful attempt,
 * verify it is still for the current cycle and pinned amount, extend the term
 * from the purchased plan version, and update access/grants exactly once.
 * The restricted SQL RPC and `createSubscriptionRenewalAttemptStore()` adapter
 * implement claim, outcome, read, success settlement and access suspension.
 * The local batch worker uses this interface but is not registered with a
 * scheduler or production route.
 */
export interface SubscriptionRenewalCycleLoader {
  loadDueCycles(args: {
    now: string;
    limit: number;
    cursor: RenewalCycleCursor | null;
  }): Promise<RenewalCyclePage>;
}

export interface SubscriptionRenewalStore {
  claimAttempt(args: {
    subscriptionId: string;
    currentPeriodEnd: string;
    providerId: string;
    mandateReference: string;
    /** Snapshot amount must still match the pinned database price at claim time. */
    amount: Money;
    attempt: RenewalAttemptNumber;
    dueAt: string;
    now: string;
  }): Promise<ClaimRenewalAttemptResult>;

  recordAttemptOutcome(args: RenewalAttemptOutcomeWrite): Promise<RenewalAttemptWriteResult>;

  settleSuccessfulRenewal(args: SuccessfulRenewalWrite): Promise<
    'settled' | 'already_settled' | 'stale'
  >;

  suspendCycle(args: {
    subscriptionId: string;
    currentPeriodEnd: string;
    at: string;
  }): Promise<'suspended' | 'already_suspended' | 'stale'>;
}

export type RenewalOrchestrationResult =
  | { kind: 'not_found' }
  | { kind: 'disabled'; reason: 'subscriptions_off' | 'automatic_renewals_off' }
  | {
      kind: 'ineligible';
      reason:
        | 'subscription_state'
        | 'renewal_not_eligible'
        | 'mandate_missing'
        | 'mandate_revoked'
        | 'consent_missing'
        | 'provider_mismatch'
        | 'provider_unavailable'
        | 'mandate_revocation_pending';
    }
  | {
      kind: 'manual_review';
      reason: 'invalid_cycle' | 'invalid_claim' | 'attempt_provider_mismatch' | 'settlement_unconfirmed' | 'outcome_unconfirmed' | 'worker_failed';
    }
  | { kind: 'wait'; until: string; reason: 'not_due' | 'attempts_exhausted' }
  | { kind: 'settled'; source: 'already_recorded' | 'charge' | 'reconciliation' }
  | {
      kind: 'reconcile';
      attempt: RenewalAttemptNumber;
      status: 'pending' | 'requires_action' | 'processing' | 'unknown';
    }
  | {
      kind: 'failed';
      attempt: RenewalAttemptNumber;
      status: 'failed' | 'cancelled' | 'expired';
      source: 'charge' | 'reconciliation';
    }
  | { kind: 'suspended'; at: string }
  | { kind: 'claim_lost' }
  | { kind: 'stale' };

const MAX_REFERENCE_LENGTH = 512;

function hasOpaqueValue(value: unknown): value is string {
  return typeof value === 'string'
    && value.length > 0
    && value.length <= MAX_REFERENCE_LENGTH
    && value.trim() === value
    && !/[\u0000-\u001f\u007f]/u.test(value);
}

function safeErrorCode(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const code = value.trim();
  if (!/^[a-z0-9_-]{1,80}$/iu.test(code)) return fallback;
  return code.toLowerCase();
}

function validInstant(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

function validCycle(cycle: RenewalCycleSnapshot): boolean {
  if (!hasOpaqueValue(cycle.subscriptionId) || !validInstant(cycle.currentPeriodEnd)) return false;
  if (!cycle.amount || typeof cycle.amount.amountMinor !== 'bigint'
      || cycle.amount.amountMinor <= 0n || !isCurrency(cycle.amount.currency)) return false;
  if (!Array.isArray(cycle.attempts) || cycle.attempts.length > 4) return false;

  const keys = new Set<string>();
  for (let index = 0; index < cycle.attempts.length; index += 1) {
    const attempt = cycle.attempts[index];
    if (!attempt || attempt.attempt !== index || !hasOpaqueValue(attempt.providerId)
        || !hasOpaqueValue(attempt.idempotencyKey) || keys.has(attempt.idempotencyKey)) return false;
    if (attempt.providerReference !== null && !hasOpaqueValue(attempt.providerReference)) return false;
    keys.add(attempt.idempotencyKey);
  }
  return true;
}

function currentAuthorization(
  cycle: RenewalCycleSnapshot,
): (RenewalAuthorizationSnapshot & { mandateReference: string; consentedBy: string }) | null {
  const authorization = cycle.authorization;
  if (!authorization || authorization.revokedAt !== null) return null;
  const mandateReference = authorization.mandateReference;
  const consentedBy = authorization.consentedBy;
  if (!hasOpaqueValue(authorization.providerId)
      || !hasOpaqueValue(mandateReference)
      || !hasOpaqueValue(consentedBy)
      || !validInstant(authorization.consentedAt)
      || !hasOpaqueValue(authorization.consentVersion)) return null;
  return { ...authorization, mandateReference, consentedBy };
}

type NormalizedOutcome =
  | {
      state: 'succeeded';
      providerReference: string;
      amount: Money;
    }
  | {
      state: Exclude<RenewalAttemptStatus, 'succeeded'>;
      providerReference: string | null;
      safeErrorCode: string | null;
    };

type UnresolvedRenewalStatus = Extract<RenewalAttemptStatus, 'pending' | 'requires_action' | 'processing' | 'unknown'>;
type TerminalRenewalFailure = Extract<RenewalAttemptStatus, 'failed' | 'cancelled' | 'expired'>;

function isUnresolvedStatus(status: Exclude<RenewalAttemptStatus, 'succeeded'>): status is UnresolvedRenewalStatus {
  return status === 'pending' || status === 'requires_action' || status === 'processing' || status === 'unknown';
}

function isTerminalFailure(status: Exclude<RenewalAttemptStatus, 'succeeded'>): status is TerminalRenewalFailure {
  return status === 'failed' || status === 'cancelled' || status === 'expired';
}

/** Turn malformed, mismatched or uncertain adapter replies into an open state. */
function normalizeOutcome(
  response: unknown,
  expectedIdempotencyKey: string,
  expectedAmount: Money,
  expectedProviderReference: string | null,
): NormalizedOutcome {
  if (!response || typeof response !== 'object') {
    return { state: 'unknown', providerReference: null, safeErrorCode: 'invalid_provider_response' };
  }

  const value = response as Partial<RecurringChargeOutcome>;
  if (value.idempotencyKey !== expectedIdempotencyKey) {
    return { state: 'unknown', providerReference: null, safeErrorCode: 'idempotency_mismatch' };
  }

  const providerReference = hasOpaqueValue(value.providerReference)
    ? value.providerReference
    : null;
  if (expectedProviderReference && providerReference
      && providerReference !== expectedProviderReference) {
    return {
      state: 'unknown',
      providerReference: expectedProviderReference,
      safeErrorCode: 'provider_reference_mismatch',
    };
  }

  if (value.state === 'succeeded') {
    const amount = value.amount;
    if (!providerReference) {
      return { state: 'unknown', providerReference: null, safeErrorCode: 'missing_provider_reference' };
    }
    if (!amount || typeof amount.amountMinor !== 'bigint'
        || !isCurrency(amount.currency)
        || amount.amountMinor !== expectedAmount.amountMinor
        || amount.currency !== expectedAmount.currency) {
      return { state: 'unknown', providerReference, safeErrorCode: 'amount_mismatch' };
    }
    return { state: 'succeeded', providerReference, amount };
  }

  if (value.state === 'pending' || value.state === 'requires_action' || value.state === 'processing') {
    return { state: value.state, providerReference, safeErrorCode: null };
  }
  if (value.state === 'unknown') {
    return {
      state: 'unknown',
      providerReference,
      safeErrorCode: safeErrorCode(value.reasonCode, 'provider_outcome_unknown'),
    };
  }
  if (value.state === 'failed' || value.state === 'cancelled' || value.state === 'expired') {
    return {
      state: value.state,
      providerReference,
      safeErrorCode: safeErrorCode(value.reasonCode, 'provider_terminal_failure'),
    };
  }

  return { state: 'unknown', providerReference: null, safeErrorCode: 'invalid_provider_response' };
}

function safeUnknown(idempotencyKey: string, safeCode: string): RecurringChargeOutcome {
  return { state: 'unknown', idempotencyKey, reasonCode: safeCode };
}

async function chargeSafely(
  provider: RecurringPaymentProvider,
  args: { mandateReference: string; amount: Money; idempotencyKey: string },
): Promise<unknown> {
  try {
    return await provider.chargeMandate(args);
  } catch {
    // A thrown request may have reached the provider. Never turn it into a
    // definite failure or issue a new idempotency key.
    return safeUnknown(args.idempotencyKey, 'charge_outcome_unknown');
  }
}

async function lookupSafely(
  provider: RecurringPaymentProvider,
  attempt: RenewalAttemptRecord,
): Promise<unknown> {
  try {
    return await provider.fetchRenewalChargeStatus({
      idempotencyKey: attempt.idempotencyKey,
      providerReference: attempt.providerReference,
    });
  } catch {
    return safeUnknown(attempt.idempotencyKey, 'status_query_unavailable');
  }
}

async function persistOutcome(args: {
  cycle: RenewalCycleSnapshot;
  provider: RecurringPaymentProvider;
  store: SubscriptionRenewalStore;
  attempt: RenewalAttemptNumber;
  idempotencyKey: string;
  response: unknown;
  source: 'charge' | 'reconciliation';
  fallbackProviderReference?: string | null;
}): Promise<RenewalOrchestrationResult> {
  const {
    cycle,
    provider,
    store,
    attempt,
    idempotencyKey,
    response,
    source,
    fallbackProviderReference = null,
  } = args;
  const outcome = normalizeOutcome(
    response,
    idempotencyKey,
    cycle.amount,
    fallbackProviderReference,
  );

  if (outcome.state === 'succeeded') {
    const settled = await store.settleSuccessfulRenewal({
      subscriptionId: cycle.subscriptionId,
      currentPeriodEnd: cycle.currentPeriodEnd,
      providerId: provider.id,
      attempt,
      idempotencyKey,
      providerReference: outcome.providerReference,
      amount: outcome.amount,
    });
    if (settled === 'stale') return { kind: 'stale' };
    if (settled === 'already_settled') return { kind: 'settled', source: 'already_recorded' };
    if (settled === 'settled') return { kind: 'settled', source };
    // The successful provider response is real, but an unreadable database
    // answer is not proof the renewal was applied. Leave the open attempt for
    // the next durable reconciliation pass.
    return { kind: 'manual_review', reason: 'settlement_unconfirmed' };
  }

  const written = await store.recordAttemptOutcome({
    subscriptionId: cycle.subscriptionId,
    currentPeriodEnd: cycle.currentPeriodEnd,
    providerId: provider.id,
    attempt,
    idempotencyKey,
    status: outcome.state,
    providerReference: outcome.providerReference ?? fallbackProviderReference,
    safeErrorCode: outcome.safeErrorCode,
  });
  if (written === 'stale') return { kind: 'stale' };
  if (written !== 'updated' && written !== 'already_recorded') {
    return { kind: 'manual_review', reason: 'outcome_unconfirmed' };
  }

  if (isUnresolvedStatus(outcome.state)) {
    return { kind: 'reconcile', attempt, status: outcome.state };
  }
  if (isTerminalFailure(outcome.state)) {
    return { kind: 'failed', attempt, status: outcome.state, source };
  }

  // The success state has already returned above; this is unreachable unless
  // the status union is changed without updating the orchestration contract.
  return { kind: 'manual_review', reason: 'invalid_cycle' };
}

/**
 * Process one durable cycle decision. Existing unresolved attempts are
 * reconciled even after consent or a runtime switch changes; this is what lets
 * the worker account for a charge that was already in flight. New charges
 * still require both gates and a current, explicit mandate. No uncertain
 * provider response ever becomes permission to retry.
 */
export async function processSubscriptionRenewal(input: {
  cycle: RenewalCycleSnapshot | null;
  now: string | Date;
  provider: RecurringPaymentProvider | null;
  store: SubscriptionRenewalStore;
}): Promise<RenewalOrchestrationResult> {
  const { cycle, provider, store } = input;
  if (!cycle) return { kind: 'not_found' };
  if (!validCycle(cycle)) return { kind: 'manual_review', reason: 'invalid_cycle' };

  let decision;
  try {
    decision = nextRenewalDecision({
      periodEnd: cycle.currentPeriodEnd,
      now: input.now,
      attempts: cycle.attempts.map((attempt) => attempt.status),
    });
  } catch {
    return { kind: 'manual_review', reason: 'invalid_cycle' };
  }

  if (decision.kind === 'settled') return { kind: 'settled', source: 'already_recorded' };

  // A cancellation can race a provider request after its durable claim. Never
  // start a new collection for a terminal subscription, but still reconcile
  // any request that may already have reached the provider so a real capture
  // is not lost from the ledger.
  if (decision.kind === 'reconcile') {
    const attempt = cycle.attempts[decision.attempt];
    if (!attempt) return { kind: 'manual_review', reason: 'invalid_cycle' };
    if (!provider || !provider.available) {
      return { kind: 'reconcile', attempt: decision.attempt, status: attempt.status as UnresolvedRenewalStatus };
    }
    if (attempt.providerId !== provider.id) {
      return { kind: 'manual_review', reason: 'attempt_provider_mismatch' };
    }
    return persistOutcome({
      cycle,
      provider,
      store,
      attempt: decision.attempt,
      idempotencyKey: attempt.idempotencyKey,
      response: await lookupSafely(provider, attempt),
      source: 'reconciliation',
      fallbackProviderReference: attempt.providerReference,
    });
  }

  if (cycle.status !== 'active' && cycle.status !== 'past_due') {
    return { kind: 'ineligible', reason: 'subscription_state' };
  }
  if (decision.kind === 'wait') {
    return { kind: 'wait', until: decision.until, reason: decision.reason };
  }
  if (decision.kind === 'suspend') {
    const suspended = await store.suspendCycle({
      subscriptionId: cycle.subscriptionId,
      currentPeriodEnd: cycle.currentPeriodEnd,
      at: decision.at,
    });
    return suspended === 'stale' ? { kind: 'stale' } : { kind: 'suspended', at: decision.at };
  }

  if (!cycle.subscriptionsEnabled) return { kind: 'disabled', reason: 'subscriptions_off' };
  if (!cycle.automaticRenewalsEnabled) return { kind: 'disabled', reason: 'automatic_renewals_off' };
  if (!cycle.renewalEligible) return { kind: 'ineligible', reason: 'renewal_not_eligible' };

  const authorization = currentAuthorization(cycle);
  if (!cycle.authorization) return { kind: 'ineligible', reason: 'mandate_missing' };
  if (cycle.authorization.revokedAt !== null) return { kind: 'ineligible', reason: 'mandate_revoked' };
  if (!authorization) return { kind: 'ineligible', reason: 'consent_missing' };
  if (!provider || !provider.available) return { kind: 'ineligible', reason: 'provider_unavailable' };
  if (authorization.providerId !== provider.id) return { kind: 'ineligible', reason: 'provider_mismatch' };

  const claim = await store.claimAttempt({
    subscriptionId: cycle.subscriptionId,
    currentPeriodEnd: cycle.currentPeriodEnd,
    providerId: provider.id,
    mandateReference: authorization.mandateReference,
    amount: cycle.amount,
    attempt: decision.attempt,
    dueAt: decision.dueAt,
    now: input.now instanceof Date ? input.now.toISOString() : input.now,
  });
  if (!claim || typeof claim !== 'object') return { kind: 'manual_review', reason: 'invalid_claim' };
  if (claim.kind === 'already_claimed') return { kind: 'claim_lost' };
  if (claim.kind === 'stale') return { kind: 'stale' };
  if (claim.kind === 'ineligible') {
    if (claim.reason === 'subscriptions_off' || claim.reason === 'automatic_renewals_off') {
      return { kind: 'disabled', reason: claim.reason };
    }
    return { kind: 'ineligible', reason: claim.reason };
  }
  if (claim.kind !== 'claimed' || !claim.attempt || typeof claim.attempt !== 'object'
      || claim.attempt.attempt !== decision.attempt || claim.attempt.providerId !== provider.id
      || claim.attempt.status !== 'pending' || !hasOpaqueValue(claim.attempt.idempotencyKey)
      || claim.attempt.providerReference !== null) {
    return { kind: 'manual_review', reason: 'invalid_claim' };
  }

  return persistOutcome({
    cycle,
    provider,
    store,
    attempt: decision.attempt,
    idempotencyKey: claim.attempt.idempotencyKey,
    response: await chargeSafely(provider, {
      mandateReference: authorization.mandateReference,
      amount: cycle.amount,
      idempotencyKey: claim.attempt.idempotencyKey,
    }),
    source: 'charge',
  });
}
