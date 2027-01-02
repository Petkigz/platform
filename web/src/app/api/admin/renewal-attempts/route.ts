import { NextResponse } from 'next/server';

import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/env';
import { hasSameOrigin } from '@/lib/same-origin';
import { privateNoStore } from '@/lib/private-response';
import { createRuntimeRecurringPaymentProviderRegistry, selectedRecurringPaymentProvider } from '@/lib/subscription-renewal-runtime';
import { createSubscriptionRenewalAttemptStore } from '@/lib/subscription-renewal-attempt-store';
import { processSubscriptionRenewal } from '@/lib/subscription-renewal-orchestrator';
import {
  classifyRenewalAttemptOperationDetail,
  parseRenewalReviewRequest,
} from '@/lib/subscription-renewal-operations';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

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

async function recordReconciliationAudit(
  service: ReturnType<typeof createAdminClient>,
  attemptId: string,
  actorId: string,
  resultCode: string,
): Promise<boolean> {
  try {
    const { data, error } = await service.rpc('record_subscription_renewal_reconcile_audit', {
      p_attempt_id: attemptId,
      p_actor_user_id: actorId,
      p_result_code: resultCode,
    } as never);
    return !error && data === true;
  } catch {
    return false;
  }
}

function reconciliationAuditCode(result: Awaited<ReturnType<typeof processSubscriptionRenewal>>, fallback: string) {
  if (result.kind === 'settled') return 'settled';
  if (result.kind === 'failed') return result.status;
  if (result.kind === 'reconcile') {
    return result.status === 'processing' || result.status === 'pending' ? result.status : 'status_unknown';
  }
  if (result.kind === 'stale') return 'stale';
  if (result.kind === 'manual_review') return fallback === 'amount_mismatch' ? 'amount_mismatch' : 'status_unknown';
  return 'status_unknown';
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
  if (!body || typeof body.attemptId !== 'string' || !UUID.test(body.attemptId)) {
    return refuse('malformed', 400);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return refuse('signed_out', 401);
  if (!await actorIsFinanceOrPlatformAdmin(supabase, user.id)) {
    return refuse('not_allowed', 403);
  }

  const service = createAdminClient();
  if (body.action === 'review' || body.action === 'acknowledge') {
    const review = parseRenewalReviewRequest(body);
    if (!review) return refuse('malformed', 400);
    try {
      const { data, error } = await service.rpc('open_subscription_renewal_review', {
        p_attempt_id: review.attemptId,
        p_actor_user_id: user.id,
        p_action: review.action === 'review' ? 'open' : 'acknowledge',
        p_reason_code: review.reasonCode,
        p_private_note: review.privateNote,
      } as never);
      if (error || !isRecord(data) || typeof data.kind !== 'string') return refuse('review_unavailable', 502);
      if (data.kind === 'not_found') return refuse('not_found', 404);
      if (data.kind === 'already_terminal') return refuse('attempt_terminal', 409);
      if (data.kind !== 'recorded' && data.kind !== 'already_open') return refuse('review_unavailable', 502);
      return reply({
        ok: true,
        status: data.kind,
        ...(typeof data.caseId === 'string' && UUID.test(data.caseId) ? { caseId: data.caseId } : {}),
      });
    } catch {
      return refuse('review_unavailable', 502);
    }
  }

  if (body.action !== 'reconcile') return refuse('malformed', 400);

  let detailState: ReturnType<typeof classifyRenewalAttemptOperationDetail>;
  try {
    const { data, error } = await service.rpc('get_subscription_renewal_attempt_operation', {
      p_attempt_id: body.attemptId,
    } as never);
    if (error) return refuse('operation_unavailable', 502);
    if (data === null) return refuse('not_found', 404);
    detailState = classifyRenewalAttemptOperationDetail(data);
  } catch {
    return refuse('operation_unavailable', 502);
  }
  if (detailState.kind === 'unavailable') return refuse('operation_unavailable', 502);
  if (detailState.kind === 'terminal') return refuse('attempt_terminal', 409);
  const operation = detailState.operation;

  const registry = createRuntimeRecurringPaymentProviderRegistry();
  const provider = selectedRecurringPaymentProvider(registry, operation.providerId);
  if (!provider) {
    const audited = await recordReconciliationAudit(service, operation.attemptId, user.id, 'provider_unavailable');
    return audited ? refuse('provider_unavailable', 503) : refuse('audit_unconfirmed', 502);
  }

  let result: Awaited<ReturnType<typeof processSubscriptionRenewal>>;
  try {
    result = await processSubscriptionRenewal({
      now: new Date(),
      provider,
      store: createSubscriptionRenewalAttemptStore(service),
      cycle: {
        subscriptionId: operation.subscriptionId,
        status: operation.subscriptionStatus,
        currentPeriodEnd: operation.currentPeriodEnd,
        amount: { amountMinor: BigInt(operation.amountMinor), currency: operation.currency },
        renewalEligible: false,
        authorization: null,
        attempts: operation.attempts,
        subscriptionsEnabled: false,
        automaticRenewalsEnabled: false,
      },
    });
  } catch {
    const audited = await recordReconciliationAudit(service, operation.attemptId, user.id, 'status_unknown');
    return audited ? refuse('reconciliation_unconfirmed', 502) : refuse('audit_unconfirmed', 502);
  }

  const auditCode = reconciliationAuditCode(result, operation.safeErrorCode ?? 'status_unknown');
  const audited = await recordReconciliationAudit(service, operation.attemptId, user.id, auditCode);
  if (!audited) return refuse('audit_unconfirmed', 502);

  if (result.kind === 'settled') return reply({ ok: true, status: 'settled' });
  if (result.kind === 'failed') return reply({ ok: true, status: result.status });
  if (result.kind === 'reconcile') return reply({ ok: true, status: result.status }, 202);
  if (result.kind === 'stale') return refuse('stale', 409);
  if (result.kind === 'manual_review') return reply({ ok: true, status: 'manual_review' }, 202);
  return reply({ ok: true, status: result.kind }, 202);
}
