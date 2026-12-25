const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/iu;
const PROVIDER_ID = /^[a-z][a-z0-9_-]{0,63}$/u;
const SAFE_CODE = /^[a-z0-9_-]{1,80}$/u;

export type MandateRevocationReason =
  | 'user_opt_out'
  | 'account_closed'
  | 'subscription_ended'
  | 'replaced'
  | 'enrollment_stale'
  | 'local_authorization_exists'
  | 'provider_reference_mismatch'
  | 'terms_changed'
  | 'prior_revocation_pending';

export type MandateRevocationStatus = 'queued' | 'pending' | 'unknown' | 'failed' | 'revoked';

export type MandateRevocationFollowup = {
  id: string;
  sourceType: 'authorization' | 'enrollment';
  subscriptionId: string | null;
  providerId: string;
  reasonCode: MandateRevocationReason;
  status: MandateRevocationStatus;
  safeResultCode: string | null;
  attemptCount: number;
  lastAttemptedAt: string | null;
  privateNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

export type MandateRevocationFollowupPage = {
  followups: MandateRevocationFollowup[];
  hasMore: boolean;
  nextCursor: { createdAt: string; id: string } | null;
};

export type MandateRevocationReviewRequest = {
  followupId: string;
  privateNote: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isInstant(value: unknown): value is string {
  return typeof value === 'string' && ISO_INSTANT.test(value) && Number.isFinite(Date.parse(value));
}

const REASONS = new Set<MandateRevocationReason>([
  'user_opt_out',
  'account_closed',
  'subscription_ended',
  'replaced',
  'enrollment_stale',
  'local_authorization_exists',
  'provider_reference_mismatch',
  'terms_changed',
  'prior_revocation_pending',
]);

const STATUSES = new Set<MandateRevocationStatus>(['queued', 'pending', 'unknown', 'failed', 'revoked']);

export function parseMandateRevocationFollowup(value: unknown): MandateRevocationFollowup | null {
  if (!isRecord(value)
      || Object.hasOwn(value, 'mandateReference')
      || typeof value.id !== 'string' || !UUID.test(value.id)
      || (value.sourceType !== 'authorization' && value.sourceType !== 'enrollment')
      || (value.subscriptionId !== null
        && (typeof value.subscriptionId !== 'string' || !UUID.test(value.subscriptionId)))
      || typeof value.providerId !== 'string' || !PROVIDER_ID.test(value.providerId)
      || typeof value.reasonCode !== 'string' || !REASONS.has(value.reasonCode as MandateRevocationReason)
      || typeof value.status !== 'string' || !STATUSES.has(value.status as MandateRevocationStatus)
      || (value.safeResultCode !== null
        && (typeof value.safeResultCode !== 'string' || !SAFE_CODE.test(value.safeResultCode)))
      || !Number.isSafeInteger(value.attemptCount) || (value.attemptCount as number) < 0
      || (value.lastAttemptedAt !== null && !isInstant(value.lastAttemptedAt))
      || (value.privateNote !== null
        && (typeof value.privateNote !== 'string' || value.privateNote.length > 1200))
      || (value.reviewedAt !== null && !isInstant(value.reviewedAt))
      || !isInstant(value.createdAt)) return null;

  return {
    id: value.id,
    sourceType: value.sourceType,
    subscriptionId: value.subscriptionId as string | null,
    providerId: value.providerId,
    reasonCode: value.reasonCode as MandateRevocationReason,
    status: value.status as MandateRevocationStatus,
    safeResultCode: value.safeResultCode as string | null,
    attemptCount: value.attemptCount as number,
    lastAttemptedAt: value.lastAttemptedAt as string | null,
    privateNote: value.privateNote as string | null,
    reviewedAt: value.reviewedAt as string | null,
    createdAt: value.createdAt,
  };
}

export function parseMandateRevocationFollowupPage(value: unknown): MandateRevocationFollowupPage | null {
  if (!isRecord(value) || !Array.isArray(value.followups) || value.followups.length > 100
      || typeof value.hasMore !== 'boolean') return null;
  const followups = value.followups.map(parseMandateRevocationFollowup);
  if (followups.some((followup) => followup === null || followup.status === 'revoked')) return null;
  let nextCursor: MandateRevocationFollowupPage['nextCursor'] = null;
  if (value.nextCursor !== null) {
    if (!isRecord(value.nextCursor)
        || !isInstant(value.nextCursor.createdAt)
        || typeof value.nextCursor.id !== 'string'
        || !UUID.test(value.nextCursor.id)) return null;
    nextCursor = { createdAt: value.nextCursor.createdAt, id: value.nextCursor.id };
  }
  if (value.hasMore !== (nextCursor !== null)) return null;
  return { followups: followups as MandateRevocationFollowup[], hasMore: value.hasMore, nextCursor };
}

export function parseMandateRevocationReviewRequest(value: unknown): MandateRevocationReviewRequest | null {
  if (!isRecord(value)
      || typeof value.followupId !== 'string' || !UUID.test(value.followupId)
      || typeof value.privateNote !== 'string'
      || value.privateNote.trim().length === 0
      || value.privateNote.length > 1200) return null;
  return { followupId: value.followupId, privateNote: value.privateNote.trim() };
}

/** A provider result is trusted only when its bounded state is persisted. */
export function mandateRevocationWriteConfirmed(value: unknown): boolean {
  return isRecord(value)
    && value.ok === true
    && ['revoked', 'pending', 'unknown', 'failed'].includes(String(value.status));
}

export function mandateConsentWithdrawalConfirmed(value: unknown): boolean {
  return isRecord(value)
    && value.ok === true
    && ((value.status === 'withdrawn' && value.providerFollowup === 'queued')
      || (value.status === 'already_withdrawn' && value.providerFollowup === 'may_be_pending'));
}
