import { isCurrency } from './money.ts';
import { siteOrigin } from './site.ts';

/** Version the exact English payer authorization shown before provider setup. */
export const SUBSCRIPTION_MANDATE_CONSENT_VERSION = 'renewal-mandate-en-v1';

export type SubscriptionRenewalOffer =
  | {
      kind: 'offer';
      subscriptionId: string;
      amountMinor: string;
      currency: string;
      interval: 'week' | 'month' | 'quarter' | 'year';
      firstAttemptAt: string;
    }
  | { kind: 'already_authorized' }
  | {
      kind: 'enrollment_in_progress';
      enrollmentId: string;
      status: 'starting' | 'requires_action' | 'pending' | 'unknown';
    }
  | { kind: 'unavailable'; reason: string }
  | null;

export type MandateEnrollmentAction = 'enroll' | 'refresh' | 'revoke';

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/iu;
const INTERVALS = new Set(['week', 'month', 'quarter', 'year']);
const UNAVAILABLE_REASONS = new Set([
  'subscriptions_off',
  'not_available',
  'subscription_not_eligible',
  'pinned_price_unavailable',
  'revocation_pending',
]);

/** Fail-closed parser for the payer-scoped SQL offer RPC. */
export function parseSubscriptionRenewalOffer(value: unknown): SubscriptionRenewalOffer {
  if (!isRecord(value)) return null;
  if (value.kind === 'already_authorized') return { kind: 'already_authorized' };
  if (value.kind === 'enrollment_in_progress') {
    if (typeof value.enrollmentId !== 'string' || !UUID.test(value.enrollmentId)
        || typeof value.status !== 'string'
        || !['starting', 'requires_action', 'pending', 'unknown'].includes(value.status)) return null;
    return {
      kind: 'enrollment_in_progress',
      enrollmentId: value.enrollmentId,
      status: value.status as 'starting' | 'requires_action' | 'pending' | 'unknown',
    };
  }
  if (value.kind === 'unavailable'
      && typeof value.reason === 'string'
      && UNAVAILABLE_REASONS.has(value.reason)) {
    return { kind: 'unavailable', reason: value.reason };
  }
  if (value.kind !== 'offer'
      || typeof value.subscriptionId !== 'string'
      || !UUID.test(value.subscriptionId)
      || typeof value.amountMinor !== 'string'
      || !/^[1-9][0-9]{0,18}$/u.test(value.amountMinor)
      || typeof value.currency !== 'string'
      || !isCurrency(value.currency)
      || typeof value.interval !== 'string'
      || !INTERVALS.has(value.interval)
      || typeof value.firstAttemptAt !== 'string'
      || !ISO_INSTANT.test(value.firstAttemptAt)
      || !Number.isFinite(Date.parse(value.firstAttemptAt))) return null;

  try {
    if (BigInt(value.amountMinor) > 9_223_372_036_854_775_807n) return null;
  } catch {
    return null;
  }

  return {
    kind: 'offer',
    subscriptionId: value.subscriptionId,
    amountMinor: value.amountMinor,
    currency: value.currency,
    interval: value.interval as 'week' | 'month' | 'quarter' | 'year',
    firstAttemptAt: value.firstAttemptAt,
  };
}

/** A client trusts a write only when the server confirms the exact requested state. */
export function mandateEnrollmentWriteConfirmed(action: MandateEnrollmentAction, value: unknown): boolean {
  if (!isRecord(value) || value.ok !== true) return false;
  if (action === 'revoke') {
    return (value.status === 'withdrawn' && value.providerFollowup === 'queued')
      || (value.status === 'already_withdrawn' && value.providerFollowup === 'may_be_pending');
  }
  if (action === 'enroll') {
    return value.status === 'authorized'
      || value.status === 'requires_action'
      || value.status === 'pending'
      || value.status === 'unknown'
      || value.status === 'already_authorized';
  }
  return value.status === 'authorized'
    || value.status === 'requires_action'
    || value.status === 'pending'
    || value.status === 'unknown'
    || value.status === 'failed'
    || value.status === 'cancelled'
    || value.status === 'expired';
}

/** Exact terms displayed with the unchecked payer authorization. */
export function sameRenewalOffer(a: SubscriptionRenewalOffer, b: SubscriptionRenewalOffer): boolean {
  return a?.kind === 'offer'
    && b?.kind === 'offer'
    && a.subscriptionId === b.subscriptionId
    && a.amountMinor === b.amountMinor
    && a.currency === b.currency
    && a.interval === b.interval
    && a.firstAttemptAt === b.firstAttemptAt;
}

/** Use only the configured HTTPS site origin for provider return redirects. */
export function subscriptionMandateReturnOrigin(value: unknown = process.env.NEXT_PUBLIC_SITE_URL): string | null {
  const origin = siteOrigin(value);
  return origin?.startsWith('https://') ? origin : null;
}

/** Build the provider's return address without trusting the incoming Host header. */
export function subscriptionMandateReturnUrl(
  configuredSiteUrl: unknown,
  enrollmentId: unknown,
  subscriptionId: unknown,
): string | null {
  if (typeof enrollmentId !== 'string' || !UUID.test(enrollmentId)
      || typeof subscriptionId !== 'string' || !UUID.test(subscriptionId)) return null;
  const origin = subscriptionMandateReturnOrigin(configuredSiteUrl);
  if (!origin) return null;
  const url = new URL('/subscriptions', origin);
  url.searchParams.set('renewalEnrollmentId', enrollmentId);
  url.searchParams.set('renewalSubscriptionId', subscriptionId);
  return url.toString();
}
