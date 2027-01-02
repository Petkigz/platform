import { isCurrency } from './money.ts';
import type { RenewalAttemptStatus } from './subscription-renewal-policy.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/iu;
const PROVIDER_ID = /^[a-z][a-z0-9_-]{0,63}$/u;
const SAFE_CODE = /^[a-z0-9_-]{1,80}$/u;
const ACTIVE_STATUSES = new Set<RenewalAttemptStatus>(['pending', 'requires_action', 'processing', 'unknown']);
const ALL_STATUSES = new Set<RenewalAttemptStatus>([
  'pending', 'requires_action', 'processing', 'unknown', 'succeeded', 'failed', 'cancelled', 'expired',
]);

export type RenewalReviewReason =
  | 'provider_unavailable'
  | 'status_unknown'
  | 'amount_mismatch'
  | 'cancellation_race'
  | 'callback_missing'
  | 'operator_review'
  | 'other';

export type RenewalReviewCase = {
  caseId: string;
  status: 'open' | 'in_review';
  reasonCode: RenewalReviewReason;
  privateNote: string | null;
  openedAt: string;
  openedBy: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
};

export type RenewalAttemptOperation = {
  attemptId: string;
  subscriptionId: string;
  planName: string | null;
  subscriptionStatus: 'pending' | 'trialing' | 'active' | 'past_due' | 'paused' | 'cancelled' | 'expired';
  currentPeriodEnd: string;
  attempt: 0 | 1 | 2 | 3;
  providerId: string;
  status: RenewalAttemptStatus;
  amountMinor: string;
  currency: string;
  idempotencyKey: string;
  providerReference: string | null;
  safeErrorCode: string | null;
  claimedAt: string;
  lastObservedAt: string;
  createdAt: string;
  review: RenewalReviewCase | null;
};

export type RenewalAttemptOperationDetail = RenewalAttemptOperation & {
  attempts: Array<{
    attempt: 0 | 1 | 2 | 3;
    status: RenewalAttemptStatus;
    providerId: string;
    idempotencyKey: string;
    providerReference: string | null;
  }>;
};

export type RenewalAttemptOperationPage = {
  attempts: RenewalAttemptOperation[];
  hasMore: boolean;
  nextCursor: { createdAt: string; attemptId: string } | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isInstant(value: unknown): value is string {
  return typeof value === 'string' && ISO_INSTANT.test(value) && Number.isFinite(Date.parse(value));
}

function isOpaque(value: unknown, maximum = 512): value is string {
  return typeof value === 'string'
    && value.length > 0
    && value.length <= maximum
    && value.trim() === value
    && !/[\u0000-\u001f\u007f]/u.test(value);
}

function attemptNumber(value: unknown): value is 0 | 1 | 2 | 3 {
  return value === 0 || value === 1 || value === 2 || value === 3;
}

const REVIEW_REASONS = new Set<RenewalReviewReason>([
  'provider_unavailable', 'status_unknown', 'amount_mismatch', 'cancellation_race',
  'callback_missing', 'operator_review', 'other',
]);

function parseReview(value: unknown): RenewalReviewCase | null | undefined {
  if (value === null) return null;
  if (!isRecord(value)
      || typeof value.caseId !== 'string' || !UUID.test(value.caseId)
      || (value.status !== 'open' && value.status !== 'in_review')
      || typeof value.reasonCode !== 'string' || !REVIEW_REASONS.has(value.reasonCode as RenewalReviewReason)
      || (value.privateNote !== null && (typeof value.privateNote !== 'string' || value.privateNote.length > 1200))
      || !isInstant(value.openedAt)
      || (value.openedBy !== null && (typeof value.openedBy !== 'string' || !UUID.test(value.openedBy)))
      || (value.reviewedAt !== null && !isInstant(value.reviewedAt))
      || (value.reviewedBy !== null && (typeof value.reviewedBy !== 'string' || !UUID.test(value.reviewedBy)))) return undefined;
  return {
    caseId: value.caseId,
    status: value.status,
    reasonCode: value.reasonCode as RenewalReviewReason,
    privateNote: value.privateNote as string | null,
    openedAt: value.openedAt,
    openedBy: value.openedBy as string | null,
    reviewedAt: value.reviewedAt as string | null,
    reviewedBy: value.reviewedBy as string | null,
  };
}

function parseAttempt(value: unknown, allowTerminal = false): RenewalAttemptOperation | null {
  if (!isRecord(value)
      || typeof value.attemptId !== 'string' || !UUID.test(value.attemptId)
      || typeof value.subscriptionId !== 'string' || !UUID.test(value.subscriptionId)
      || (value.planName !== null && typeof value.planName !== 'string')
      || typeof value.subscriptionStatus !== 'string'
      || !['pending', 'trialing', 'active', 'past_due', 'paused', 'cancelled', 'expired'].includes(value.subscriptionStatus)
      || !isInstant(value.currentPeriodEnd)
      || !attemptNumber(value.attempt)
      || typeof value.providerId !== 'string' || !PROVIDER_ID.test(value.providerId)
      || typeof value.status !== 'string'
      || !(allowTerminal ? ALL_STATUSES : ACTIVE_STATUSES).has(value.status as RenewalAttemptStatus)
      || typeof value.amountMinor !== 'string' || !/^[1-9][0-9]{0,18}$/u.test(value.amountMinor)
      || typeof value.currency !== 'string' || !isCurrency(value.currency)
      || !isOpaque(value.idempotencyKey, 160)
      || (value.providerReference !== null && !isOpaque(value.providerReference))
      || (value.safeErrorCode !== null && (typeof value.safeErrorCode !== 'string' || !SAFE_CODE.test(value.safeErrorCode)))
      || !isInstant(value.claimedAt)
      || !isInstant(value.lastObservedAt)
      || !isInstant(value.createdAt)) return null;
  try {
    if (BigInt(value.amountMinor) > 9_223_372_036_854_775_807n) return null;
  } catch {
    return null;
  }
  const review = parseReview(value.review);
  if (review === undefined) return null;
  return {
    attemptId: value.attemptId,
    subscriptionId: value.subscriptionId,
    planName: value.planName as string | null,
    subscriptionStatus: value.subscriptionStatus as RenewalAttemptOperation['subscriptionStatus'],
    currentPeriodEnd: value.currentPeriodEnd,
    attempt: value.attempt,
    providerId: value.providerId,
    status: value.status as RenewalAttemptStatus,
    amountMinor: value.amountMinor,
    currency: value.currency,
    idempotencyKey: value.idempotencyKey,
    providerReference: value.providerReference as string | null,
    safeErrorCode: value.safeErrorCode as string | null,
    claimedAt: value.claimedAt,
    lastObservedAt: value.lastObservedAt,
    createdAt: value.createdAt,
    review,
  };
}

export function parseRenewalAttemptOperationPage(value: unknown): RenewalAttemptOperationPage | null {
  if (!isRecord(value) || !Array.isArray(value.attempts) || value.attempts.length > 100
      || typeof value.hasMore !== 'boolean') return null;
  const attempts = value.attempts.map((attempt) => parseAttempt(attempt));
  if (attempts.some((attempt) => attempt === null)) return null;
  let nextCursor: RenewalAttemptOperationPage['nextCursor'] = null;
  if (value.nextCursor !== null) {
    if (!isRecord(value.nextCursor)
        || !isInstant(value.nextCursor.createdAt)
        || typeof value.nextCursor.attemptId !== 'string'
        || !UUID.test(value.nextCursor.attemptId)) return null;
    nextCursor = { createdAt: value.nextCursor.createdAt, attemptId: value.nextCursor.attemptId };
  }
  if (value.hasMore !== (nextCursor !== null)) return null;
  return { attempts: attempts as RenewalAttemptOperation[], hasMore: value.hasMore, nextCursor };
}

export function parseRenewalAttemptOperationDetail(value: unknown): RenewalAttemptOperationDetail | null {
  // A queue item may become terminal between the rendered page and the POST.
  // Preserve a valid terminal response so the route can return a specific 409.
  const base = parseAttempt(value, true);
  if (!base || !isRecord(value) || !Array.isArray(value.attempts) || value.attempts.length > 4) return null;
  const attempts: RenewalAttemptOperationDetail['attempts'] = [];
  for (let index = 0; index < value.attempts.length; index += 1) {
    const raw = value.attempts[index];
    if (!isRecord(raw)
        || raw.attempt !== index
        || typeof raw.status !== 'string' || !ALL_STATUSES.has(raw.status as RenewalAttemptStatus)
        || typeof raw.providerId !== 'string' || !PROVIDER_ID.test(raw.providerId)
        || !isOpaque(raw.idempotencyKey, 160)
        || (raw.providerReference !== null && !isOpaque(raw.providerReference))) return null;
    attempts.push({
      attempt: index as 0 | 1 | 2 | 3,
      status: raw.status as RenewalAttemptStatus,
      providerId: raw.providerId,
      idempotencyKey: raw.idempotencyKey,
      providerReference: raw.providerReference as string | null,
    });
  }
  const current = attempts[base.attempt];
  if (!current
      || current.status !== base.status
      || current.providerId !== base.providerId
      || current.idempotencyKey !== base.idempotencyKey
      || current.providerReference !== base.providerReference) return null;

  // A subscription may be re-authorized with a different recurring provider
  // after an earlier terminal failure. Keep historical provider IDs, but an
  // unresolved selected attempt must be the latest and sole unresolved attempt
  // for this cycle; a terminal detail must have no unresolved attempts.
  const unresolved = attempts.filter((attempt) => ACTIVE_STATUSES.has(attempt.status));
  if (ACTIVE_STATUSES.has(base.status)) {
    if (unresolved.length !== 1
        || unresolved[0]?.attempt !== base.attempt
        || base.attempt !== attempts.length - 1) return null;
  } else if (unresolved.length !== 0) {
    return null;
  }
  return { ...base, attempts };
}

export type RenewalAttemptOperationDetailState =
  | { kind: 'unavailable' }
  | { kind: 'terminal' }
  | { kind: 'unresolved'; operation: RenewalAttemptOperationDetail };

/** Distinguish a stale terminal row from a corrupt service response. */
export function classifyRenewalAttemptOperationDetail(value: unknown): RenewalAttemptOperationDetailState {
  const operation = parseRenewalAttemptOperationDetail(value);
  if (!operation) return { kind: 'unavailable' };
  return ACTIVE_STATUSES.has(operation.status)
    ? { kind: 'unresolved', operation }
    : { kind: 'terminal' };
}

export type RenewalReviewRequest = {
  attemptId: string;
  action: 'review' | 'acknowledge';
  reasonCode: RenewalReviewReason;
  privateNote: string;
};

/** Parse a private review write without silently inventing a reason or note. */
export function parseRenewalReviewRequest(value: unknown): RenewalReviewRequest | null {
  if (!isRecord(value)
      || typeof value.attemptId !== 'string' || !UUID.test(value.attemptId)
      || (value.action !== 'review' && value.action !== 'acknowledge')
      || !renewalReviewReason(value.reasonCode)
      || typeof value.privateNote !== 'string'
      || value.privateNote.trim().length === 0
      || value.privateNote.length > 1200) return null;
  return {
    attemptId: value.attemptId,
    action: value.action,
    reasonCode: value.reasonCode,
    privateNote: value.privateNote.trim(),
  };
}

export function renewalReviewReason(value: unknown): value is RenewalReviewReason {
  return typeof value === 'string' && REVIEW_REASONS.has(value as RenewalReviewReason);
}
