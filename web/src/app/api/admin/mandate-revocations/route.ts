import { NextResponse } from 'next/server';

import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/env';
import { hasSameOrigin } from '@/lib/same-origin';
import { privateNoStore } from '@/lib/private-response';
import { createRuntimeRecurringPaymentProviderRegistry, selectedRecurringPaymentProvider } from '@/lib/subscription-renewal-runtime';
import {
  parseMandateRevocationFollowup,
  parseMandateRevocationReviewRequest,
} from '@/lib/subscription-mandate-revocations';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const OPAQUE = (value: unknown): value is string => typeof value === 'string'
  && value.length > 0
  && value.length <= 512
  && value.trim() === value
  && !/[\u0000-\u001f\u007f]/u.test(value);
const SAFE_CODE = /^[a-z0-9_-]{1,80}$/u;

function reply(body: unknown, status = 200) {
  return privateNoStore(NextResponse.json(body, { status }));
}

function refuse(code: string, status: number) {
  return reply({ ok: false, code }, status);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

async function actorIsFinanceOrPlatformAdmin(client: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const [{ data: platform, error: platformError }, { data: finance, error: financeError }] = await Promise.all([
    client.rpc('has_role', { p_user_id: userId, p_role_code: 'platform_admin' }),
    client.rpc('has_role', { p_user_id: userId, p_role_code: 'finance_admin' }),
  ]);
  return !platformError && !financeError && (platform === true || finance === true);
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return refuse('not_configured', 503);
  if (!isServiceRoleConfigured()) return refuse('not_configured', 503);
  if (!/^application\/json(?:\s*;|$)/iu.test(request.headers.get('content-type') ?? '')) {
    return refuse('malformed', 415);
  }
  if (!hasSameOrigin(request)) return refuse('origin', 403);

  let body: Record<string, unknown> | null;
  try {
    const raw: unknown = await request.json();
    body = isRecord(raw) ? raw : null;
  } catch {
    body = null;
  }
  if (!body || typeof body.followupId !== 'string' || !UUID.test(body.followupId)) {
    return refuse('malformed', 400);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return refuse('signed_out', 401);
  if (!await actorIsFinanceOrPlatformAdmin(supabase, user.id)) return refuse('not_allowed', 403);

  const service = createAdminClient();
  if (body.action === 'review') {
    const review = parseMandateRevocationReviewRequest(body);
    if (!review) return refuse('malformed', 400);
    try {
      const { data, error } = await service.rpc('review_subscription_renewal_mandate_revocation', {
        p_followup_id: review.followupId,
        p_actor_user_id: user.id,
        p_private_note: review.privateNote,
      } as never);
      if (error || !isRecord(data) || typeof data.kind !== 'string') return refuse('review_unavailable', 502);
      if (data.kind === 'not_found') return refuse('not_found', 404);
      if (data.kind === 'already_resolved') return refuse('already_resolved', 409);
      if (data.kind !== 'recorded') return refuse('review_unavailable', 502);
      return reply({ ok: true, status: 'recorded' });
    } catch {
      return refuse('review_unavailable', 502);
    }
  }
  if (body.action !== 'reconcile') return refuse('malformed', 400);

  let followup: ReturnType<typeof parseMandateRevocationFollowup>;
  try {
    const { data, error } = await service.rpc('get_subscription_renewal_mandate_revocation_followup', {
      p_followup_id: body.followupId,
    } as never);
    if (error) return refuse('followup_unavailable', 502);
    if (data === null) return refuse('not_found', 404);
    followup = parseMandateRevocationFollowup(data);
  } catch {
    return refuse('followup_unavailable', 502);
  }
  if (!followup) return refuse('followup_unavailable', 502);
  if (followup.status === 'revoked') return refuse('already_resolved', 409);

  const registry = createRuntimeRecurringPaymentProviderRegistry();
  const provider = selectedRecurringPaymentProvider(registry, followup.providerId);
  if (!provider) return refuse('provider_unavailable', 503);

  let claim: unknown;
  try {
    const { data, error } = await service.rpc('claim_subscription_renewal_mandate_revocation', {
      p_followup_id: followup.id,
      p_actor_user_id: user.id,
    } as never);
    if (error) return refuse('followup_unavailable', 502);
    claim = data;
  } catch {
    return refuse('followup_unavailable', 502);
  }
  if (!isRecord(claim) || typeof claim.kind !== 'string') return refuse('followup_unavailable', 502);
  if (claim.kind === 'not_found') return refuse('not_found', 404);
  if (claim.kind === 'already_revoked') return reply({ ok: true, status: 'revoked' });
  if (claim.kind === 'busy') return refuse('followup_busy', 409);
  if (claim.kind !== 'claimed'
      || typeof claim.leaseToken !== 'string' || !UUID.test(claim.leaseToken)
      || claim.providerId !== followup.providerId
      || !OPAQUE(claim.mandateReference)) return refuse('followup_unavailable', 502);

  const result = await provider.revokeMandate({ mandateReference: claim.mandateReference });
  const safeResultCode = result.state === 'revoked'
    ? null
    : typeof result.reasonCode === 'string' && SAFE_CODE.test(result.reasonCode.trim().toLowerCase())
      ? result.reasonCode.trim().toLowerCase()
      : result.state === 'failed' ? 'revocation_failed' : 'revocation_unconfirmed';
  try {
    const { data, error } = await service.rpc('record_subscription_renewal_mandate_revocation_result', {
      p_followup_id: followup.id,
      p_lease_token: claim.leaseToken,
      p_actor_user_id: user.id,
      p_status: result.state,
      p_safe_result_code: safeResultCode,
    } as never);
    if (error || data !== true) return refuse('audit_unconfirmed', 502);
  } catch {
    return refuse('audit_unconfirmed', 502);
  }

  return reply({ ok: true, status: result.state }, result.state === 'revoked' ? 200 : 202);
}
