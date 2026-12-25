import type { SupabaseClient } from '@supabase/supabase-js';

import { isCurrency, type Money } from './money.ts';
import type { RenewalAttemptStatus } from './subscription-renewal-policy.ts';
import type {
  ClaimRenewalAttemptResult,
  RenewalAttemptOutcomeWrite,
  RenewalAttemptRecord,
  RenewalAttemptWriteResult,
  RenewalCycleCandidate,
  RenewalCycleCursor,
  RenewalCyclePage,
  RenewalCycleSnapshot,
  SuccessfulRenewalWrite,
} from './subscription-renewal-orchestrator.ts';

const ATTEMPT_STATUSES = new Set<RenewalAttemptStatus>([
  'pending', 'requires_action', 'processing', 'unknown',
  'succeeded', 'failed', 'cancelled', 'expired',
]);

const CLAIM_INELIGIBLE_REASONS = new Set([
  'subscriptions_off',
  'subscription_state',
  'renewal_not_eligible',
  'mandate_missing',
  'mandate_revoked',
  'consent_missing',
  'provider_mismatch',
  'provider_unavailable',
  'mandate_revocation_pending',
]);

export type RenewalSettlementWriteResult = 'settled' | 'already_settled' | 'stale';

export type RenewalAttemptStoreErrorCode =
  | 'claim_failed'
  | 'record_failed'
  | 'read_failed'
  | 'settlement_failed'
  | 'invalid_claim_response'
  | 'invalid_record_response'
  | 'invalid_settlement_response'
  | 'invalid_attempt_list'
  | 'cycle_load_failed'
  | 'invalid_cycle_page'
  | 'suspension_failed'
  | 'invalid_suspension_response';

/** A safe store error; never includes the provider or database response body. */
export class RenewalAttemptStoreError extends Error {
  readonly code: RenewalAttemptStoreErrorCode;

  constructor(code: RenewalAttemptStoreErrorCode) {
    super(code);
    this.name = 'RenewalAttemptStoreError';
    this.code = code;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isOpaque(value: unknown, maximum = 512): value is string {
  return typeof value === 'string'
    && value.length > 0
    && value.length <= maximum
    && value.trim() === value
    && !/[\u0000-\u001f\u007f]/u.test(value);
}

function isAttemptNumber(value: unknown): value is RenewalAttemptRecord['attempt'] {
  return value === 0 || value === 1 || value === 2 || value === 3;
}

function parseClaim(
  value: unknown,
  expectedProviderId: string,
  expectedAttempt: RenewalAttemptRecord['attempt'],
): ClaimRenewalAttemptResult | null {
  if (!isObject(value)) return null;
  if (value.kind === 'already_claimed' || value.kind === 'stale') {
    return { kind: value.kind };
  }
  if (value.kind === 'ineligible'
      && typeof value.reason === 'string'
      && CLAIM_INELIGIBLE_REASONS.has(value.reason)) {
    return { kind: 'ineligible', reason: value.reason as Extract<ClaimRenewalAttemptResult, { kind: 'ineligible' }>['reason'] };
  }
  if (value.kind !== 'claimed' || !isObject(value.attempt)) return null;

  const attempt = value.attempt;
  if (!isAttemptNumber(attempt.attempt)
      || attempt.attempt !== expectedAttempt
      || !isOpaque(attempt.providerId, 64)
      || attempt.providerId !== expectedProviderId
      || attempt.status !== 'pending'
      || !isOpaque(attempt.idempotencyKey, 160)
      || attempt.providerReference !== null) return null;

  return {
    kind: 'claimed',
    attempt: {
      attempt: attempt.attempt,
      providerId: attempt.providerId,
      status: 'pending',
      idempotencyKey: attempt.idempotencyKey,
      providerReference: null,
    },
  };
}

function parseAttemptList(value: unknown): RenewalAttemptRecord[] | null {
  if (!Array.isArray(value) || value.length > 4) return null;
  const attempts: RenewalAttemptRecord[] = [];
  for (let index = 0; index < value.length; index += 1) {
    const raw = value[index];
    if (!isObject(raw)
        || raw.attempt !== index
        || !isOpaque(raw.providerId, 64)
        || !PROVIDER_ID.test(raw.providerId)
        || typeof raw.status !== 'string'
        || !ATTEMPT_STATUSES.has(raw.status as RenewalAttemptStatus)
        || !isOpaque(raw.idempotencyKey, 160)
        || (raw.providerReference !== null && !isOpaque(raw.providerReference))) return null;
    attempts.push({
      attempt: index as RenewalAttemptRecord['attempt'],
      providerId: raw.providerId,
      status: raw.status as RenewalAttemptStatus,
      idempotencyKey: raw.idempotencyKey,
      providerReference: raw.providerReference as string | null,
    });
  }
  return attempts;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/iu;
const PROVIDER_ID = /^[a-z][a-z0-9_-]{0,63}$/u;
const MAX_MINOR_AMOUNT = 9_223_372_036_854_775_807n;
const SUBSCRIPTION_STATES = new Set(['pending', 'trialing', 'active', 'past_due', 'paused', 'cancelled', 'expired']);

function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID.test(value);
}

function isInstant(value: unknown): value is string {
  return typeof value === 'string' && ISO_INSTANT.test(value) && Number.isFinite(Date.parse(value));
}

function instantEpochMicros(value: string): number {
  const match = /^(.*?)(?:\.(\d+))?(Z|[+-]\d{2}:\d{2})$/iu.exec(value);
  if (!match) return Date.parse(value) * 1000;
  const wholeSecond = Date.parse(`${match[1]}${match[3]}`);
  const fractionMicros = Number((match[2] ?? '').padEnd(6, '0').slice(0, 6));
  return wholeSecond * 1000 + fractionMicros;
}

function parseAuthorization(value: unknown): {
  ok: true;
  authorization: RenewalCycleSnapshot['authorization'];
} | { ok: false } {
  if (value === null) return { ok: true, authorization: null };
  if (!isObject(value)
      || !isOpaque(value.providerId, 64)
      || !PROVIDER_ID.test(value.providerId)
      || (value.mandateReference !== null && !isOpaque(value.mandateReference))
      || (value.consentedBy !== null && !isUuid(value.consentedBy))
      || !isInstant(value.consentedAt)
      || !isOpaque(value.consentVersion, 120)
      || (value.revokedAt !== null && !isInstant(value.revokedAt))) return { ok: false };
  return {
    ok: true,
    authorization: {
      providerId: value.providerId,
      mandateReference: value.mandateReference as string | null,
      consentedBy: value.consentedBy as string | null,
      consentedAt: value.consentedAt,
      consentVersion: value.consentVersion,
      revokedAt: value.revokedAt as string | null,
    },
  };
}

function invalidCycleCandidate(value: unknown): RenewalCycleCandidate {
  const raw = isObject(value) ? value : {};
  return {
    kind: 'invalid',
    subscriptionId: isUuid(raw.subscriptionId) ? raw.subscriptionId : null,
    currentPeriodEnd: isInstant(raw.currentPeriodEnd) ? raw.currentPeriodEnd : null,
  };
}

function parseCycleCandidate(value: unknown): RenewalCycleCandidate {
  if (!isObject(value)
      || !isUuid(value.subscriptionId)
      || !isInstant(value.currentPeriodEnd)
      || typeof value.status !== 'string'
      || !SUBSCRIPTION_STATES.has(value.status)
      || typeof value.amountMinor !== 'string'
      || !/^\d+$/u.test(value.amountMinor)
      || typeof value.currency !== 'string'
      || !isCurrency(value.currency)
      || value.renewalEligible !== true && value.renewalEligible !== false
      || value.subscriptionsEnabled !== true && value.subscriptionsEnabled !== false) {
    return invalidCycleCandidate(value);
  }

  let amountMinor: bigint;
  try {
    amountMinor = BigInt(value.amountMinor);
  } catch {
    return invalidCycleCandidate(value);
  }
  if (amountMinor <= 0n || amountMinor > MAX_MINOR_AMOUNT) return invalidCycleCandidate(value);
  const authorization = parseAuthorization(value.authorization);
  const attempts = parseAttemptList(value.attempts);
  if (!authorization.ok || !attempts) return invalidCycleCandidate(value);

  return {
    kind: 'cycle',
    cycle: {
      subscriptionId: value.subscriptionId,
      status: value.status as RenewalCycleSnapshot['status'],
      currentPeriodEnd: value.currentPeriodEnd,
      amount: { amountMinor, currency: value.currency },
      renewalEligible: value.renewalEligible,
      authorization: authorization.authorization,
      attempts,
      subscriptionsEnabled: value.subscriptionsEnabled,
      automaticRenewalsEnabled: false,
    },
  };
}

function compareCursor(a: RenewalCycleCursor, b: RenewalCycleCursor): number {
  const byEnd = instantEpochMicros(a.currentPeriodEnd) - instantEpochMicros(b.currentPeriodEnd);
  if (byEnd !== 0) return byEnd;
  return a.subscriptionId.toLowerCase().localeCompare(b.subscriptionId.toLowerCase());
}

function parseCyclePage(value: unknown, limit: number, requestedCursor: RenewalCycleCursor | null): RenewalCyclePage | null {
  if (!isObject(value) || !Array.isArray(value.cycles) || value.cycles.length > limit) return null;
  const cycles = value.cycles.map(parseCycleCandidate);
  let previousCursor = requestedCursor;
  for (const candidate of cycles) {
    const rowCursor = candidate.kind === 'cycle'
      ? { subscriptionId: candidate.cycle.subscriptionId, currentPeriodEnd: candidate.cycle.currentPeriodEnd }
      : candidate.subscriptionId && candidate.currentPeriodEnd
        ? { subscriptionId: candidate.subscriptionId, currentPeriodEnd: candidate.currentPeriodEnd }
        : null;
    if (!rowCursor || (previousCursor && compareCursor(rowCursor, previousCursor) <= 0)) return null;
    previousCursor = rowCursor;
  }

  let nextCursor: RenewalCycleCursor | null = null;
  if (value.nextCursor !== null) {
    if (!isObject(value.nextCursor)
        || !isUuid(value.nextCursor.subscriptionId)
        || !isInstant(value.nextCursor.currentPeriodEnd)) return null;
    nextCursor = {
      subscriptionId: value.nextCursor.subscriptionId,
      currentPeriodEnd: value.nextCursor.currentPeriodEnd,
    };
    const last = previousCursor;
    if (!last || compareCursor(last, nextCursor) !== 0) return null;
    if (requestedCursor && compareCursor(nextCursor, requestedCursor) <= 0) return null;
  }
  return { cycles, nextCursor };
}

function parseSettlement(value: unknown): RenewalSettlementWriteResult | null {
  if (!isObject(value)) return null;
  if (value.kind === 'stale') return 'stale';
  const hasSettlementIds = typeof value.orderId === 'string'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value.orderId)
    && typeof value.financialTransactionId === 'string'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value.financialTransactionId);
  if (hasSettlementIds && value.kind === 'settled') return 'settled';
  if (hasSettlementIds && value.kind === 'already_settled') return 'already_settled';
  return null;
}

/**
 * Provider-neutral persistence for renewal claims, outcomes and settlement.
 *
 * The database owns atomic claims, the subscription code gate, unresolved
 * uniqueness, and the transaction that links a confirmed success to its paid
 * order, capture and renewed access. This adapter has no provider or worker
 * caller today. It never sends mandate references back to the database.
 */
export function createSubscriptionRenewalAttemptStore(
  client: Pick<SupabaseClient, 'rpc'>,
) {
  return {
    async loadDueCycles(args: {
      now: string;
      limit: number;
      cursor: RenewalCycleCursor | null;
    }): Promise<RenewalCyclePage> {
      let result: { data: unknown; error: unknown };
      try {
        result = await client.rpc('load_due_subscription_renewal_cycles', {
          p_now: args.now,
          p_limit: args.limit,
          p_after_current_period_end: args.cursor?.currentPeriodEnd ?? null,
          p_after_subscription_id: args.cursor?.subscriptionId ?? null,
        });
      } catch {
        throw new RenewalAttemptStoreError('cycle_load_failed');
      }
      if (result.error) throw new RenewalAttemptStoreError('cycle_load_failed');
      const page = parseCyclePage(result.data, args.limit, args.cursor);
      if (!page) throw new RenewalAttemptStoreError('invalid_cycle_page');
      return page;
    },

    async claimAttempt(args: {
      subscriptionId: string;
      currentPeriodEnd: string;
      providerId: string;
      mandateReference: string;
      amount: Money;
      attempt: RenewalAttemptRecord['attempt'];
      dueAt: string;
      now: string;
    }): Promise<ClaimRenewalAttemptResult> {
      let result: { data: unknown; error: unknown };
      try {
        result = await client.rpc('claim_subscription_renewal_attempt', {
          p_subscription_id: args.subscriptionId,
          p_current_period_end: args.currentPeriodEnd,
          p_provider: args.providerId,
          p_mandate_reference: args.mandateReference,
          p_expected_amount_minor: args.amount.amountMinor.toString(),
          p_expected_currency_code: args.amount.currency,
          p_attempt: args.attempt,
          p_due_at: args.dueAt,
        });
      } catch {
        throw new RenewalAttemptStoreError('claim_failed');
      }
      if (result.error) throw new RenewalAttemptStoreError('claim_failed');
      const claim = parseClaim(result.data, args.providerId, args.attempt);
      if (!claim) throw new RenewalAttemptStoreError('invalid_claim_response');
      return claim;
    },

    async recordAttemptOutcome(args: RenewalAttemptOutcomeWrite): Promise<RenewalAttemptWriteResult> {
      let result: { data: unknown; error: unknown };
      try {
        result = await client.rpc('record_subscription_renewal_attempt_outcome', {
          p_subscription_id: args.subscriptionId,
          p_current_period_end: args.currentPeriodEnd,
          p_provider: args.providerId,
          p_attempt: args.attempt,
          p_idempotency_key: args.idempotencyKey,
          p_status: args.status,
          p_provider_reference: args.providerReference,
          p_safe_error_code: args.safeErrorCode,
        });
      } catch {
        throw new RenewalAttemptStoreError('record_failed');
      }
      if (result.error) throw new RenewalAttemptStoreError('record_failed');
      if (result.data === 'updated' || result.data === 'already_recorded'
          || result.data === 'stale' || result.data === 'provider_reference_mismatch'
          || result.data === 'conflict') return result.data;
      throw new RenewalAttemptStoreError('invalid_record_response');
    },

    async settleSuccessfulRenewal(args: SuccessfulRenewalWrite): Promise<RenewalSettlementWriteResult> {
      let result: { data: unknown; error: unknown };
      try {
        result = await client.rpc('settle_subscription_renewal', {
          p_subscription_id: args.subscriptionId,
          p_current_period_end: args.currentPeriodEnd,
          p_provider: args.providerId,
          p_attempt: args.attempt,
          p_idempotency_key: args.idempotencyKey,
          p_provider_reference: args.providerReference,
          p_amount_minor: args.amount.amountMinor.toString(),
          p_currency_code: args.amount.currency,
        });
      } catch {
        throw new RenewalAttemptStoreError('settlement_failed');
      }
      if (result.error) throw new RenewalAttemptStoreError('settlement_failed');
      const settlement = parseSettlement(result.data);
      if (!settlement) throw new RenewalAttemptStoreError('invalid_settlement_response');
      return settlement;
    },

    async suspendCycle(args: {
      subscriptionId: string;
      currentPeriodEnd: string;
      at: string;
    }): Promise<'suspended' | 'already_suspended' | 'stale'> {
      let result: { data: unknown; error: unknown };
      try {
        result = await client.rpc('suspend_subscription_renewal_cycle', {
          p_subscription_id: args.subscriptionId,
          p_current_period_end: args.currentPeriodEnd,
          p_suspended_at: args.at,
        });
      } catch {
        throw new RenewalAttemptStoreError('suspension_failed');
      }
      if (result.error) throw new RenewalAttemptStoreError('suspension_failed');
      if (result.data === 'suspended' || result.data === 'already_suspended' || result.data === 'stale') {
        return result.data;
      }
      throw new RenewalAttemptStoreError('invalid_suspension_response');
    },

    async readAttempts(args: {
      subscriptionId: string;
      currentPeriodEnd: string;
    }): Promise<RenewalAttemptRecord[]> {
      let result: { data: unknown; error: unknown };
      try {
        result = await client.rpc('read_subscription_renewal_attempts', {
          p_subscription_id: args.subscriptionId,
          p_current_period_end: args.currentPeriodEnd,
        });
      } catch {
        throw new RenewalAttemptStoreError('read_failed');
      }
      if (result.error) throw new RenewalAttemptStoreError('read_failed');
      const attempts = parseAttemptList(result.data);
      if (!attempts) throw new RenewalAttemptStoreError('invalid_attempt_list');
      return attempts;
    },
  };
}
