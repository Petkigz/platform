import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { privateNoStore } from '@/lib/private-response';
import { hasSameOrigin } from '@/lib/same-origin';
import { recordPaymentChargeback } from '@/lib/payment-disputes';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const POSITIVE_MINOR = /^[1-9][0-9]*$/u;
const json = (body: unknown, status = 200) => privateNoStore(NextResponse.json(body, { status }));

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return json({ ok: false, message: 'Supabase is not configured.' }, 503);
  if (!/^application\/json(?:\s*;|$)/iu.test(request.headers.get('content-type') ?? '')) {
    return json({ ok: false, message: 'Expected a JSON request.' }, 415);
  }
  if (!hasSameOrigin(request)) {
    return json({ ok: false, message: 'This request must come from the same site.' }, 403);
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, message: 'Malformed request.' }, 400);
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return json({ ok: false, message: 'Malformed request.' }, 400);
  }
  const body = raw as Record<string, unknown>;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return json({ ok: false, message: 'Sign in first.' }, 401);

  const [{ data: platform }, { data: finance }] = await Promise.all([
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'platform_admin' }),
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'finance_admin' }),
  ]);
  if (platform !== true && finance !== true) {
    return json({ ok: false, message: 'Only finance/platform admins may manage payment disputes.' }, 403);
  }

  if (body.action === 'record_chargeback') {
    const result = await recordPaymentChargeback(supabase, {
      disputeId: body.disputeId,
      amountMinor: body.amountMinor,
      providerReference: body.providerReference,
      evidenceReference: body.evidenceReference,
      reason: body.reason,
      providerConfirmed: body.providerConfirmed,
    });
    if (!result.ok) return json({ ok: false, message: result.error }, result.status);
    return json({ ok: true, transactionId: result.transactionId });
  }

  let fn: 'open_payment_dispute' | 'update_payment_dispute';
  let args: Record<string, unknown>;
  if (body.action === 'open') {
    if (typeof body.transactionId !== 'string' || !UUID.test(body.transactionId)) {
      return json({ ok: false, message: 'A valid financial transaction id is required.' }, 400);
    }
    const orderId = typeof body.orderId === 'string' && body.orderId.trim() ? body.orderId.trim() : null;
    if (orderId && !UUID.test(orderId)) return json({ ok: false, message: 'Use a valid order id.' }, 400);
    if (typeof body.type !== 'string' || !['chargeback', 'fraud', 'unauthorised', 'not_received', 'other'].includes(body.type)) {
      return json({ ok: false, message: 'Choose a supported dispute type.' }, 400);
    }
    if (typeof body.amountMinor !== 'string' || !POSITIVE_MINOR.test(body.amountMinor)) {
      return json({ ok: false, message: 'Enter a positive integer minor-unit amount.' }, 400);
    }
    if (typeof body.currencyCode !== 'string' || !/^[A-Z]{3}$/u.test(body.currencyCode)) {
      return json({ ok: false, message: 'Use a three-letter uppercase currency code.' }, 400);
    }
    if (typeof body.providerReference === 'string' && body.providerReference.length > 300) {
      return json({ ok: false, message: 'Provider reference is too long.' }, 400);
    }
    fn = 'open_payment_dispute';
    args = {
      p_financial_transaction_id: body.transactionId,
      p_order_id: orderId,
      p_dispute_type: body.type,
      p_disputed_amount_minor: body.amountMinor,
      p_currency_code: body.currencyCode,
      p_provider_reference: typeof body.providerReference === 'string' ? body.providerReference.trim() || null : null,
    };
  } else if (body.action === 'update') {
    if (typeof body.disputeId !== 'string' || !UUID.test(body.disputeId)) {
      return json({ ok: false, message: 'A valid dispute id is required.' }, 400);
    }
    if (typeof body.status !== 'string' || !['under_review', 'evidence_submitted', 'won', 'lost', 'withdrawn'].includes(body.status)) {
      return json({ ok: false, message: 'Choose a valid next status.' }, 400);
    }
    if (typeof body.notes !== 'string' || !body.notes.trim() || body.notes.length > 1000) {
      return json({ ok: false, message: 'A written note under 1000 characters is required.' }, 400);
    }
    fn = 'update_payment_dispute';
    args = {
      p_dispute_id: body.disputeId,
      p_status: body.status,
      p_resolution_notes: body.notes.trim(),
    };
  } else {
    return json({ ok: false, message: 'Unsupported dispute action.' }, 400);
  }

  const { data, error } = await supabase.rpc(fn, args as never);
  if (error) {
    const message = error.message;
    const status = /only a finance admin/i.test(message) ? 403
      : /not found/i.test(message) ? 404
        : /cannot move|resolved dispute|does not belong/i.test(message) ? 409
          : 400;
    return json({ ok: false, message }, status);
  }
  return json({ ok: true, data }, { open: 201, update: 200 }[body.action as 'open' | 'update']);
}
