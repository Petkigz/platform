import { NextResponse } from 'next/server';

import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/env';
import { approvedMandateEnrollmentActionUrl, createRuntimeRecurringPaymentProviderRegistry, selectedRecurringPaymentProvider } from '@/lib/subscription-renewal-runtime';
import {
  SUBSCRIPTION_MANDATE_CONSENT_VERSION,
  parseSubscriptionRenewalOffer,
  subscriptionMandateReturnUrl,
} from '@/lib/subscription-mandate';
import { privateNoStore } from '@/lib/private-response';
import { hasSameOrigin } from '@/lib/same-origin';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const SAFE_CODE = /^[a-z0-9_-]{1,80}$/u;
const INTERVALS = new Set(['week', 'month', 'quarter', 'year']);
const OPEN_ENROLLMENT_STATES = new Set(['starting', 'requires_action', 'pending', 'unknown']);
const TERMINAL_ENROLLMENT_STATES = new Set(['succeeded', 'failed', 'cancelled', 'expired']);

function reply(body: unknown, status = 200) {
  return privateNoStore(NextResponse.json(body, { status }));
}

function refuse(code: string, status: number) {
  return reply({ ok: false, code }, status);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function safeCode(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const code = value.trim().toLowerCase();
  return SAFE_CODE.test(code) ? code : fallback;
}

type EnrollmentSession = {
  enrollmentId: string;
  subscriptionId: string;
  providerId: string;
  status: string;
  providerEnrollmentReference: string | null;
  amountMinor: string;
  currency: string;
  interval: 'week' | 'month' | 'quarter' | 'year';
  firstAttemptAt: string;
  consentedAt: string;
  consentVersion: string;
};

function parseEnrollmentSession(value: unknown): EnrollmentSession | null {
  if (!isRecord(value)
      || typeof value.enrollmentId !== 'string' || !UUID.test(value.enrollmentId)
      || typeof value.subscriptionId !== 'string' || !UUID.test(value.subscriptionId)
      || typeof value.providerId !== 'string' || !/^[a-z][a-z0-9_-]{0,63}$/u.test(value.providerId)
      || typeof value.status !== 'string'
      || (!OPEN_ENROLLMENT_STATES.has(value.status) && !TERMINAL_ENROLLMENT_STATES.has(value.status))
      || (value.providerEnrollmentReference !== null
        && (typeof value.providerEnrollmentReference !== 'string'
          || value.providerEnrollmentReference.length > 512
          || value.providerEnrollmentReference.trim() !== value.providerEnrollmentReference
          || /[\u0000-\u001f\u007f]/u.test(value.providerEnrollmentReference)))
      || typeof value.amountMinor !== 'string' || !/^[1-9][0-9]{0,18}$/u.test(value.amountMinor)
      || typeof value.currency !== 'string' || !/^[A-Z]{3}$/u.test(value.currency)
      || typeof value.interval !== 'string' || !INTERVALS.has(value.interval)
      || typeof value.firstAttemptAt !== 'string' || !Number.isFinite(Date.parse(value.firstAttemptAt))
      || typeof value.consentedAt !== 'string' || !Number.isFinite(Date.parse(value.consentedAt))
      || value.consentVersion !== SUBSCRIPTION_MANDATE_CONSENT_VERSION) return null;
  return {
    enrollmentId: value.enrollmentId,
    subscriptionId: value.subscriptionId,
    providerId: value.providerId,
    status: value.status,
    providerEnrollmentReference: value.providerEnrollmentReference as string | null,
    amountMinor: value.amountMinor,
    currency: value.currency,
    interval: value.interval as EnrollmentSession['interval'],
    firstAttemptAt: value.firstAttemptAt,
    consentedAt: value.consentedAt,
    consentVersion: value.consentVersion,
  };
}

function actionBody(value: unknown): Record<string, unknown> | null {
  return isRecord(value) ? value : null;
}

async function storeEnrollmentOutcome(
  service: ReturnType<typeof createAdminClient>,
  session: OwnedEnrollmentSession,
  args: {
    status: 'requires_action' | 'pending' | 'unknown' | 'failed' | 'cancelled' | 'expired';
    providerEnrollmentReference: string | null;
    safeErrorCode: string | null;
  },
): Promise<boolean> {
  try {
    const { data, error } = await service.rpc('record_subscription_renewal_enrollment_outcome', {
      p_enrollment_id: session.enrollmentId,
      p_consenting_user_id: session.consentingUserId,
      p_status: args.status,
      p_provider_enrollment_reference: args.providerEnrollmentReference,
      p_safe_error_code: args.safeErrorCode,
    } as never);
    // `already_terminal` confirms a different state, not this requested write.
    // Treat it as unconfirmed and let a fresh read determine the terminal state.
    return !error && data === 'updated';
  } catch {
    return false;
  }
}

// The user id is attached internally to a fetched session, never returned to a
// browser and never accepted from the request body.
type OwnedEnrollmentSession = EnrollmentSession & { consentingUserId: string };

async function revokeUnacceptedMandate(
  service: ReturnType<typeof createAdminClient>,
  session: OwnedEnrollmentSession,
  provider: NonNullable<ReturnType<typeof selectedRecurringPaymentProvider>>,
  outcome: { mandateReference: string },
  reasonCode: 'enrollment_stale' | 'local_authorization_exists' | 'provider_reference_mismatch' | 'terms_changed' | 'prior_revocation_pending',
): Promise<boolean> {
  let followupId: string | null = null;
  try {
    const queued = await service.rpc('enqueue_subscription_renewal_mandate_revocation', {
      p_enrollment_id: session.enrollmentId,
      p_provider: provider.id,
      p_mandate_reference: outcome.mandateReference,
      p_reason_code: reasonCode,
    } as never);
    if (queued.error || !isRecord(queued.data) || typeof queued.data.kind !== 'string') return false;
    if (queued.data.kind === 'already_revoked') return true;
    if (queued.data.kind !== 'queued' && queued.data.kind !== 'already_queued') return false;
    if (typeof queued.data.followupId !== 'string' || !UUID.test(queued.data.followupId)) return false;
    followupId = queued.data.followupId;
  } catch {
    return false;
  }

  let claim: unknown;
  try {
    const result = await service.rpc('claim_subscription_renewal_mandate_revocation', {
      p_followup_id: followupId,
      p_actor_user_id: session.consentingUserId,
    } as never);
    if (result.error) return false;
    claim = result.data;
  } catch {
    return false;
  }
  if (!isRecord(claim) || claim.kind !== 'claimed'
      || typeof claim.leaseToken !== 'string' || !UUID.test(claim.leaseToken)
      || claim.providerId !== provider.id
      || typeof claim.mandateReference !== 'string'
      || claim.mandateReference !== outcome.mandateReference) return false;

  const revoked = await provider.revokeMandate({ mandateReference: claim.mandateReference });
  const resultCode = revoked.state === 'revoked'
    ? null
    : safeCode(revoked.reasonCode, revoked.state === 'failed' ? 'revocation_failed' : 'revocation_unconfirmed');
  try {
    const recorded = await service.rpc('record_subscription_renewal_mandate_revocation_result', {
      p_followup_id: followupId,
      p_lease_token: claim.leaseToken,
      p_actor_user_id: session.consentingUserId,
      p_status: revoked.state,
      p_safe_result_code: resultCode,
    } as never);
    return !recorded.error && recorded.data === true && revoked.state === 'revoked';
  } catch {
    return false;
  }
}

async function completeMandate(
  service: ReturnType<typeof createAdminClient>,
  session: OwnedEnrollmentSession,
  provider: NonNullable<ReturnType<typeof selectedRecurringPaymentProvider>>,
  outcome: { enrollmentReference: string; mandateReference: string },
) {
  try {
    const { data, error } = await service.rpc('complete_subscription_renewal_mandate_enrollment', {
      p_enrollment_id: session.enrollmentId,
      p_consenting_user_id: session.consentingUserId,
      p_provider_enrollment_reference: outcome.enrollmentReference,
      p_mandate_reference: outcome.mandateReference,
    } as never);
    if (!error && (data === 'completed' || data === 'already_completed')) {
      return reply({ ok: true, status: 'authorized', enrollmentId: session.enrollmentId });
    }
    if (!error && (data === 'stale' || data === 'already_authorized'
        || data === 'provider_reference_mismatch' || data === 'terms_changed'
        || data === 'revocation_pending')) {
      const reasonCode = data === 'terms_changed'
        ? 'terms_changed'
        : data === 'already_authorized'
          ? 'local_authorization_exists'
          : data === 'provider_reference_mismatch'
            ? 'provider_reference_mismatch'
            : data === 'revocation_pending'
              ? 'prior_revocation_pending'
              : 'enrollment_stale';
      // Persist the opaque reference before cleanup. If the provider or this
      // request is interrupted, the private queue retains enough to follow up.
      const revoked = await revokeUnacceptedMandate(service, session, provider, outcome, reasonCode);
      if (!revoked) return refuse('provider_revocation_unconfirmed', 502);
      if (data === 'revocation_pending') return refuse('provider_revocation_pending', 409);
      return refuse(data === 'terms_changed' ? 'terms_changed' : 'authorization_no_longer_eligible', 409);
    }
  } catch {
    // A confirmed provider enrollment with an unreadable local commit is not
    // safe to call complete. Leave the session unresolved for later lookup.
  }
  await storeEnrollmentOutcome(service, session, {
    status: 'unknown',
    providerEnrollmentReference: outcome.enrollmentReference,
    safeErrorCode: 'authorization_persistence_unconfirmed',
  });
  return reply({ ok: true, status: 'unknown', enrollmentId: session.enrollmentId }, 202);
}

async function applyProviderEnrollmentOutcome(
  service: ReturnType<typeof createAdminClient>,
  session: OwnedEnrollmentSession,
  provider: NonNullable<ReturnType<typeof selectedRecurringPaymentProvider>>,
  outcome: Awaited<ReturnType<typeof provider.beginMandateEnrollment>>,
) {
  const enrollmentReference = 'enrollmentReference' in outcome
    && typeof outcome.enrollmentReference === 'string'
    ? outcome.enrollmentReference
    : null;
  if (outcome.state === 'succeeded') {
    return completeMandate(service, session, provider, outcome);
  }

  let status: 'requires_action' | 'pending' | 'unknown' | 'failed' | 'cancelled' | 'expired';
  if (outcome.state === 'requires_action') status = 'requires_action';
  else if (outcome.state === 'pending') status = 'pending';
  else if (outcome.state === 'failed') status = 'failed';
  else status = 'unknown';

  const actionUrl = outcome.state === 'requires_action'
    ? approvedMandateEnrollmentActionUrl(provider.id, outcome.actionUrl)
    : null;
  if (outcome.state === 'requires_action' && actionUrl === null) {
    status = 'unknown';
  }
  const safeErrorCode = outcome.state === 'unknown' || outcome.state === 'failed'
    ? safeCode(outcome.reasonCode, 'enrollment_unconfirmed')
    : outcome.state === 'requires_action' && actionUrl === null
      ? 'unapproved_action_url'
      : null;
  const saved = await storeEnrollmentOutcome(service, session, {
    status,
    providerEnrollmentReference: enrollmentReference,
    safeErrorCode,
  });
  if (!saved) return reply({ ok: true, status: 'unknown', enrollmentId: session.enrollmentId }, 202);
  return reply({
    ok: true,
    status,
    enrollmentId: session.enrollmentId,
    ...(actionUrl === null ? {} : { actionUrl }),
  }, status === 'failed' ? 200 : 202);
}

async function loadOwnedEnrollmentSession(
  service: ReturnType<typeof createAdminClient>,
  enrollmentId: string,
  userId: string,
): Promise<OwnedEnrollmentSession | null> {
  try {
    const { data, error } = await service.rpc('read_subscription_renewal_enrollment', {
      p_enrollment_id: enrollmentId,
      p_consenting_user_id: userId,
    } as never);
    if (error) return null;
    const parsed = parseEnrollmentSession(data);
    return parsed ? { ...parsed, consentingUserId: userId } : null;
  } catch {
    return null;
  }
}

async function refreshEnrollment(
  service: ReturnType<typeof createAdminClient>,
  session: OwnedEnrollmentSession,
  userId: string,
) {
  if (TERMINAL_ENROLLMENT_STATES.has(session.status)) {
    return reply({
      ok: true,
      status: session.status === 'succeeded' ? 'authorized' : session.status,
      enrollmentId: session.enrollmentId,
    });
  }
  const registry = createRuntimeRecurringPaymentProviderRegistry();
  const provider = selectedRecurringPaymentProvider(registry, session.providerId);
  if (!provider) return refuse('provider_unavailable', 503);
  let outcome: Awaited<ReturnType<typeof provider.fetchMandateEnrollment>>;
  try {
    outcome = await provider.fetchMandateEnrollment({
      idempotencyKey: session.enrollmentId,
      enrollmentReference: session.providerEnrollmentReference,
    });
  } catch {
    outcome = {
      state: 'unknown',
      idempotencyKey: session.enrollmentId,
      enrollmentReference: session.providerEnrollmentReference,
      reasonCode: 'enrollment_status_unavailable',
    };
  }
  // `userId` is checked by the read RPC; keep it explicit for the session type
  // so no caller-supplied identity can reach the service-only write RPC.
  const owned = { ...session, consentingUserId: userId };
  return applyProviderEnrollmentOutcome(service, owned, provider, outcome);
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return refuse('not_configured', 503);
  if (!/^application\/json(?:\s*;|$)/iu.test(request.headers.get('content-type') ?? '')) {
    return refuse('malformed', 415);
  }
  if (!hasSameOrigin(request)) return refuse('origin', 403);

  let body: Record<string, unknown> | null;
  try {
    body = actionBody(await request.json());
  } catch {
    body = null;
  }
  if (!body) return refuse('malformed', 400);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return refuse('signed_out', 401);

  if (body.action === 'revoke') {
    if (typeof body.subscriptionId !== 'string' || !UUID.test(body.subscriptionId)) {
      return refuse('malformed', 400);
    }
    try {
      const { data, error } = await supabase.rpc('revoke_subscription_renewal_mandate', {
        p_subscription_id: body.subscriptionId,
      } as never);
      if (error || typeof data !== 'boolean') return refuse('revocation_unconfirmed', 502);
      return reply({
        ok: true,
        status: data ? 'withdrawn' : 'already_withdrawn',
        providerFollowup: data ? 'queued' : 'may_be_pending',
      });
    } catch {
      return refuse('revocation_unconfirmed', 502);
    }
  }

  if (!isServiceRoleConfigured()) return refuse('not_configured', 503);
  if (body.action === 'refresh') {
    if (typeof body.enrollmentId !== 'string' || !UUID.test(body.enrollmentId)
        || typeof body.subscriptionId !== 'string' || !UUID.test(body.subscriptionId)) {
      return refuse('malformed', 400);
    }
    const service = createAdminClient();
    const session = await loadOwnedEnrollmentSession(service, body.enrollmentId, user.id);
    if (!session || session.subscriptionId !== body.subscriptionId) return refuse('not_found', 404);
    return refreshEnrollment(service, session, user.id);
  }

  if (body.action !== 'enroll') return refuse('malformed', 400);
  if (body.consentAccepted !== true) return refuse('explicit_consent_required', 400);
  if (typeof body.subscriptionId !== 'string' || !UUID.test(body.subscriptionId)
      || typeof body.amountMinor !== 'string' || !/^[1-9][0-9]{0,18}$/u.test(body.amountMinor)
      || typeof body.currency !== 'string' || !/^[A-Z]{3}$/u.test(body.currency)
      || typeof body.interval !== 'string' || !INTERVALS.has(body.interval)
      || typeof body.firstAttemptAt !== 'string' || !Number.isFinite(Date.parse(body.firstAttemptAt))) {
    return refuse('malformed', 400);
  }
  if (BigInt(body.amountMinor) > 9_223_372_036_854_775_807n) return refuse('malformed', 400);

  const registry = createRuntimeRecurringPaymentProviderRegistry();
  const configuredId = process.env.SUBSCRIPTION_RENEWAL_PROVIDER?.trim() ?? '';
  const provider = selectedRecurringPaymentProvider(registry, configuredId);
  if (!provider) return refuse('provider_unavailable', 503);

  // The payer must be able to read and manage this exact subscription through
  // their own authenticated session. We compare the POST snapshot with a fresh
  // server read so a changed price/date cannot be accepted silently.
  const { data: offerData, error: offerError } = await supabase.rpc('my_subscription_renewal_offer', {
    p_subscription_id: body.subscriptionId,
  } as never);
  if (offerError) return refuse('terms_unavailable', 502);
  const offer = parseSubscriptionRenewalOffer(offerData);
  if (offer?.kind === 'unavailable' && offer.reason === 'revocation_pending') {
    return refuse('provider_revocation_pending', 409);
  }
  if (offer?.kind !== 'offer') return refuse('not_available', 409);
  if (offer.subscriptionId !== body.subscriptionId
      || offer.amountMinor !== body.amountMinor
      || offer.currency !== body.currency
      || offer.interval !== body.interval
      || offer.firstAttemptAt !== body.firstAttemptAt) return refuse('terms_changed', 409);

  const service = createAdminClient();
  let started: unknown;
  try {
    const { data, error } = await service.rpc('start_subscription_renewal_enrollment', {
      p_subscription_id: body.subscriptionId,
      p_consenting_user_id: user.id,
      p_provider: provider.id,
      p_consent_version: SUBSCRIPTION_MANDATE_CONSENT_VERSION,
      p_expected_amount_minor: offer.amountMinor,
      p_expected_currency_code: offer.currency,
      p_expected_interval: offer.interval,
      p_expected_period_end: offer.firstAttemptAt,
    } as never);
    if (error) return refuse('enrollment_unavailable', 502);
    started = data;
  } catch {
    return refuse('enrollment_unavailable', 502);
  }

  if (!isRecord(started) || typeof started.kind !== 'string') return refuse('enrollment_unavailable', 502);
  if (started.kind === 'already_authorized') return reply({ ok: true, status: 'already_authorized' });
  if (started.kind === 'stale') return refuse('terms_changed', 409);
  if (started.kind === 'enrollment_in_progress') return refuse('enrollment_in_progress', 409);
  if (started.kind === 'unavailable') return refuse('not_available', 409);
  if (started.kind === 'revocation_pending') return refuse('provider_revocation_pending', 409);
  if ((started.kind !== 'started' && started.kind !== 'already_open')
      || typeof started.enrollmentId !== 'string' || !UUID.test(started.enrollmentId)) {
    return refuse('enrollment_unavailable', 502);
  }

  const session = await loadOwnedEnrollmentSession(service, started.enrollmentId, user.id);
  if (!session || session.subscriptionId !== body.subscriptionId || session.providerId !== provider.id) {
    return refuse('enrollment_unavailable', 502);
  }
  if (started.kind === 'already_open') return refreshEnrollment(service, session, user.id);

  const returnUrl = subscriptionMandateReturnUrl(
    process.env.NEXT_PUBLIC_SITE_URL,
    session.enrollmentId,
    session.subscriptionId,
  );
  if (!returnUrl) {
    await storeEnrollmentOutcome(service, session, {
      status: 'failed',
      providerEnrollmentReference: null,
      safeErrorCode: 'return_url_unavailable',
    });
    return refuse('return_url_unavailable', 503);
  }
  let outcome: Awaited<ReturnType<typeof provider.beginMandateEnrollment>>;
  try {
    outcome = await provider.beginMandateEnrollment({
      idempotencyKey: session.enrollmentId,
      amount: { amountMinor: BigInt(session.amountMinor), currency: session.currency },
      interval: session.interval,
      consent: {
        consentVersion: session.consentVersion,
        consentedAt: session.consentedAt,
      },
      returnUrl,
    });
  } catch {
    outcome = {
      state: 'unknown',
      idempotencyKey: session.enrollmentId,
      reasonCode: 'enrollment_start_unconfirmed',
    };
  }
  return applyProviderEnrollmentOutcome(service, session, provider, outcome);
}
