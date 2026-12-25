/**
 * Provider-neutral batch worker for due subscription renewal cycles.
 *
 * This module has no scheduler, API route, runtime Supabase client, or concrete
 * recurring provider. Production wiring must supply a server-only cycle loader,
 * store, recurring-only provider registry, and an explicit enable switch. The
 * default switch is off; an off worker may still reconcile an already-open
 * attempt or expire its access window, but it cannot claim a new charge.
 */

import { isCurrency } from './money.ts';
import type { RecurringPaymentProviderRegistry } from './payments/recurring-provider-registry.ts';
import type { RenewalAttemptStatus } from './subscription-renewal-policy.ts';
import {
  processSubscriptionRenewal,
  type RenewalCycleCandidate,
  type RenewalCycleCursor,
  type RenewalCyclePage,
  type RenewalCycleSnapshot,
  type RenewalOrchestrationResult,
  type SubscriptionRenewalCycleLoader,
  type SubscriptionRenewalStore,
} from './subscription-renewal-orchestrator.ts';

export const RENEWAL_WORKER_DEFAULT_BATCH_LIMIT = 50;
export const RENEWAL_WORKER_MAX_BATCH_LIMIT = 100;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/iu;
const PROVIDER_ID = /^[a-z][a-z0-9_-]{0,63}$/u;
const MAX_MINOR_AMOUNT = 9_223_372_036_854_775_807n;
const ATTEMPT_STATUSES = new Set<RenewalAttemptStatus>([
  'pending', 'requires_action', 'processing', 'unknown',
  'succeeded', 'failed', 'cancelled', 'expired',
]);
const SUBSCRIPTION_STATES = new Set([
  'pending', 'trialing', 'active', 'past_due', 'paused', 'cancelled', 'expired',
]);

export type RenewalWorkerCycleResult = {
  subscriptionId: string | null;
  currentPeriodEnd: string | null;
  result: RenewalOrchestrationResult;
};

export type RenewalWorkerBatchResult =
  | {
      kind: 'completed';
      now: string;
      scanned: number;
      results: RenewalWorkerCycleResult[];
      nextCursor: RenewalCycleCursor | null;
    }
  | { kind: 'load_failed'; code: 'cycle_load_failed' };

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isOpaque(value: unknown, maximum = 512): value is string {
  return typeof value === 'string'
    && value.length > 0
    && value.length <= maximum
    && value.trim() === value
    && !/[\u0000-\u001f\u007f]/u.test(value);
}

function isInstant(value: unknown): value is string {
  return typeof value === 'string'
    && ISO_INSTANT.test(value)
    && Number.isFinite(Date.parse(value));
}

function instantEpochMicros(value: string): number {
  const match = /^(.*?)(?:\.(\d+))?(Z|[+-]\d{2}:\d{2})$/iu.exec(value);
  if (!match) return Date.parse(value) * 1000;
  const wholeSecond = Date.parse(`${match[1]}${match[3]}`);
  const fractionMicros = Number((match[2] ?? '').padEnd(6, '0').slice(0, 6));
  return wholeSecond * 1000 + fractionMicros;
}

function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID.test(value);
}

function isCursor(value: unknown): value is RenewalCycleCursor {
  return isRecord(value)
    && isUuid(value.subscriptionId)
    && isInstant(value.currentPeriodEnd);
}

function compareCursor(a: RenewalCycleCursor, b: RenewalCycleCursor): number {
  const byEnd = instantEpochMicros(a.currentPeriodEnd) - instantEpochMicros(b.currentPeriodEnd);
  if (byEnd !== 0) return byEnd;
  return a.subscriptionId.toLowerCase().localeCompare(b.subscriptionId.toLowerCase());
}

function isCycleSnapshot(value: unknown): value is RenewalCycleSnapshot {
  if (!isRecord(value)
      || !isUuid(value.subscriptionId)
      || !isInstant(value.currentPeriodEnd)
      || typeof value.status !== 'string'
      || !SUBSCRIPTION_STATES.has(value.status)
      || typeof value.renewalEligible !== 'boolean'
      || typeof value.subscriptionsEnabled !== 'boolean'
      || typeof value.automaticRenewalsEnabled !== 'boolean'
      || !isRecord(value.amount)
      || typeof value.amount.amountMinor !== 'bigint'
      || value.amount.amountMinor <= 0n
      || value.amount.amountMinor > MAX_MINOR_AMOUNT
      || typeof value.amount.currency !== 'string'
      || !isCurrency(value.amount.currency)
      || !Array.isArray(value.attempts)
      || value.attempts.length > 4) return false;

  if (value.authorization !== null) {
    const authorization = value.authorization;
    if (!isRecord(authorization)
        || typeof authorization.providerId !== 'string'
        || !PROVIDER_ID.test(authorization.providerId)
        || (authorization.mandateReference !== null && !isOpaque(authorization.mandateReference))
        || (authorization.consentedBy !== null && !isUuid(authorization.consentedBy))
        || !isInstant(authorization.consentedAt)
        || !isOpaque(authorization.consentVersion, 120)
        || (authorization.revokedAt !== null && !isInstant(authorization.revokedAt))) return false;
  }

  const idempotencyKeys = new Set<string>();
  for (let index = 0; index < value.attempts.length; index += 1) {
    const attempt: unknown = value.attempts[index];
    if (!isRecord(attempt)
        || attempt.attempt !== index
        || typeof attempt.providerId !== 'string'
        || !PROVIDER_ID.test(attempt.providerId)
        || typeof attempt.status !== 'string'
        || !ATTEMPT_STATUSES.has(attempt.status as RenewalAttemptStatus)
        || !isOpaque(attempt.idempotencyKey, 160)
        || idempotencyKeys.has(attempt.idempotencyKey)
        || (attempt.providerReference !== null && !isOpaque(attempt.providerReference))) return false;
    idempotencyKeys.add(attempt.idempotencyKey);
  }
  return true;
}

function candidateCursor(candidate: RenewalCycleCandidate): RenewalCycleCursor | null {
  if (candidate.kind === 'cycle') {
    return { subscriptionId: candidate.cycle.subscriptionId, currentPeriodEnd: candidate.cycle.currentPeriodEnd };
  }
  if (isUuid(candidate.subscriptionId) && isInstant(candidate.currentPeriodEnd)) {
    return { subscriptionId: candidate.subscriptionId, currentPeriodEnd: candidate.currentPeriodEnd };
  }
  return null;
}

function isCycleCandidate(value: unknown): value is RenewalCycleCandidate {
  if (!isRecord(value)) return false;
  if (value.kind === 'cycle') return isCycleSnapshot(value.cycle);
  if (value.kind === 'invalid') {
    return (value.subscriptionId === null || isUuid(value.subscriptionId))
      && (value.currentPeriodEnd === null || isInstant(value.currentPeriodEnd));
  }
  return false;
}

function isPage(
  value: unknown,
  limit: number,
  requestedCursor: RenewalCycleCursor | null,
): value is RenewalCyclePage {
  if (!isRecord(value) || !Array.isArray(value.cycles) || value.cycles.length > limit
      || !value.cycles.every(isCycleCandidate)) return false;

  let previousCursor = requestedCursor;
  for (const candidate of value.cycles as RenewalCycleCandidate[]) {
    const rowCursor = candidateCursor(candidate);
    if (!rowCursor) {
      if (candidate.kind === 'cycle') return false;
      continue;
    }
    if (previousCursor && compareCursor(rowCursor, previousCursor) <= 0) return false;
    previousCursor = rowCursor;
  }

  if (value.nextCursor === null) return true;
  if (!isCursor(value.nextCursor)) return false;
  const last = (value.cycles as RenewalCycleCandidate[]).at(-1);
  if (!last) return false;
  const lastCursor = candidateCursor(last);
  return lastCursor !== null
    && compareCursor(value.nextCursor, lastCursor) === 0
    && (!requestedCursor || compareCursor(value.nextCursor, requestedCursor) > 0);
}

function unresolvedAttemptProviderId(cycle: RenewalCycleSnapshot): string | null {
  const unresolved = cycle.attempts.find((attempt) =>
    attempt.status === 'pending'
    || attempt.status === 'requires_action'
    || attempt.status === 'processing'
    || attempt.status === 'unknown',
  );
  return unresolved?.providerId ?? null;
}

function cycleProviderId(cycle: RenewalCycleSnapshot): string | null {
  return unresolvedAttemptProviderId(cycle)
    ?? cycle.authorization?.providerId
    ?? null;
}

function validLimit(limit: number): boolean {
  return Number.isInteger(limit) && limit >= 1 && limit <= RENEWAL_WORKER_MAX_BATCH_LIMIT;
}

/** Run one ordered page. Pass the returned cursor to continue without starving later cycles. */
export async function runSubscriptionRenewalBatch(input: {
  now: string | Date;
  loader: SubscriptionRenewalCycleLoader;
  store: SubscriptionRenewalStore;
  providers: RecurringPaymentProviderRegistry;
  automaticRenewalsEnabled?: boolean;
  limit?: number;
  cursor?: RenewalCycleCursor | null;
}): Promise<RenewalWorkerBatchResult> {
  const limit = input.limit ?? RENEWAL_WORKER_DEFAULT_BATCH_LIMIT;
  if (!validLimit(limit)) throw new RangeError('renewal batch limit must be between 1 and 100');

  let now: string;
  try {
    now = input.now instanceof Date ? input.now.toISOString() : input.now;
  } catch {
    throw new RangeError('renewal worker time must be a valid instant');
  }
  if (typeof now !== 'string' || !Number.isFinite(Date.parse(now))) {
    throw new RangeError('renewal worker time must be a valid instant');
  }
  const normalizedNow = new Date(now).toISOString();
  const requestedCursor = input.cursor ?? null;
  if (requestedCursor !== null && !isCursor(requestedCursor)) {
    throw new RangeError('renewal worker cursor must be a valid subscription boundary');
  }

  let page: RenewalCyclePage;
  try {
    const loaded: unknown = await input.loader.loadDueCycles({
      now: normalizedNow,
      limit,
      cursor: requestedCursor,
    });
    if (!isPage(loaded, limit, requestedCursor)) {
      return { kind: 'load_failed', code: 'cycle_load_failed' };
    }
    page = loaded;
  } catch {
    return { kind: 'load_failed', code: 'cycle_load_failed' };
  }

  const results: RenewalWorkerCycleResult[] = [];
  for (const candidate of page.cycles) {
    if (candidate.kind === 'invalid') {
      results.push({
        subscriptionId: candidate.subscriptionId,
        currentPeriodEnd: candidate.currentPeriodEnd,
        result: { kind: 'manual_review', reason: 'invalid_cycle' },
      });
      continue;
    }

    const cycle = candidate.cycle;
    try {
      const providerId = cycleProviderId(cycle);
      const provider = providerId ? input.providers.get(providerId) : null;
      const workerCycle: RenewalCycleSnapshot = {
        ...cycle,
        automaticRenewalsEnabled: input.automaticRenewalsEnabled === true,
      };
      const result = await processSubscriptionRenewal({
        cycle: workerCycle,
        now: normalizedNow,
        provider,
        store: input.store,
      });
      results.push({
        subscriptionId: cycle.subscriptionId,
        currentPeriodEnd: cycle.currentPeriodEnd,
        result,
      });
    } catch {
      // A single broken provider/store call does not starve the rest of the
      // ordered batch, and raw errors may contain secrets or personal data.
      results.push({
        subscriptionId: cycle.subscriptionId,
        currentPeriodEnd: cycle.currentPeriodEnd,
        result: { kind: 'manual_review', reason: 'worker_failed' },
      });
    }
  }

  return {
    kind: 'completed',
    now: normalizedNow,
    scanned: results.length,
    results,
    nextCursor: page.nextCursor,
  };
}
