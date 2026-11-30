import type { SupabaseClient } from '@supabase/supabase-js';
import { checkPayoutAsk, checkPayoutCancel, moneyRefusalOf, type MoneyFailure, type MoneyOutcome } from './teacher-money.ts';

/**
 * Asking to be paid.
 *
 * Two things this module will not do. It will not invent a destination format —
 * a Ugandan mobile-money number, a bank account and a PayPal address are three
 * different things, and the teacher writes theirs in words a human can act on.
 * And it will not report a payout as money moved: only `complete`, by finance,
 * with a provider reference, marks an earning paid.
 */

export type PayoutOutcome =
  | { ok: true; message: string; id?: string }
  | { ok: false; code: 'invalid' | 'not_authorized' | 'rejected'; message: string };

export function mapPayoutError(message: string): PayoutOutcome {
  if (/only a finance admin or platform admin/i.test(message)) {
    return {
      ok: false,
      code: 'not_authorized',
      message: 'Only a finance admin or platform admin can do that.',
    };
  }
  if (/sign in to/i.test(message)) {
    return { ok: false, code: 'not_authorized', message: 'Sign in first.' };
  }
  if (/not switched on/i.test(message)) {
    return {
      ok: false,
      code: 'not_authorized',
      message:
        'Payouts are not switched on yet. The request is built; the provider, the destination details and the tax treatment are not.',
    };
  }
  if (/already have a payout waiting/i.test(message)) {
    return {
      ok: false,
      code: 'rejected',
      message: 'You already have a payout waiting in that currency. Cancel it before asking again.',
    };
  }
  if (/nothing to pay out/i.test(message)) {
    return {
      ok: false,
      code: 'rejected',
      message: 'Nothing is payable in that currency yet — earnings inside the refund hold do not count.',
    };
  }
  if (/already (completed|failed|cancelled)/i.test(message)) {
    return { ok: false, code: 'rejected', message };
  }
  if (/written reason|say why/i.test(message)) {
    return { ok: false, code: 'invalid', message: 'Write the reason. It is kept in the audit trail.' };
  }
  return { ok: false, code: 'rejected', message };
}

/** A request that could not be made at all is not an answer: nobody can say what came of it. */
const unanswered = () => ({ data: null, error: { code: '', message: 'the request could not be made' } });

/** What the database refused, as a name. Only what has no name of its own is a fault worth a line in the log. */
function refusedBy(what: string, error: { code?: string | null; message?: string | null }): MoneyFailure {
  const failure = moneyRefusalOf({ message: error.message, state: error.code });
  if (failure.code === 'refused' || failure.code === 'unsure') {
    console.error(`teacher payouts: ${what} was ${failure.code}: ${error.message}`);
  }
  return failure;
}

/**
 * A teacher asks to be paid. What is sent is the currency, where the money
 * should go and that the tax sentence was agreed to; the amount is the
 * database's to work out, from what is out of its refund hold that day.
 *
 * The answer is a name (`teacher-money.ts`): since 2026-11-30 no sentence
 * goes back to the browser from here.
 */
export async function requestPayout(supabase: SupabaseClient, raw: unknown): Promise<MoneyOutcome> {
  const checked = checkPayoutAsk(raw);
  if (!checked.ok) return checked;

  const { data, error } = await supabase.rpc('request_instructor_payout', {
    p_currency: checked.value.currency,
    p_destination: checked.value.destination,
    p_acknowledge_tax: true,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a request', error);
  // The function answers the id of the request it wrote. No id is no answer.
  if (typeof data !== 'string' || data === '') {
    console.error('teacher payouts: a request was sent and no id came back');
    return { ok: false, code: 'unsure' };
  }
  return { ok: true, note: 'requested' };
}

/** A teacher cancels a request that finance has not begun to send. */
export async function cancelPayout(supabase: SupabaseClient, raw: unknown): Promise<MoneyOutcome> {
  const checked = checkPayoutCancel(raw);
  if (!checked.ok) return checked;

  const { data, error } = await supabase.rpc('cancel_instructor_payout', {
    p_payout_id: checked.value.payoutId,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a cancellation', error);
  const reply = (data && typeof data === 'object' ? data : {}) as { status?: unknown };
  if (reply.status !== 'cancelled') {
    console.error('teacher payouts: a cancellation was sent and the answer did not say it was cancelled');
    return { ok: false, code: 'unsure' };
  }
  return { ok: true, note: 'cancelled' };
}

export async function completePayout(
  supabase: SupabaseClient,
  input: { payoutId: string; provider: string; reference: string },
): Promise<PayoutOutcome> {
  const provider = input.provider?.trim() ?? '';
  const reference = input.reference?.trim() ?? '';
  if (provider.length < 2 || reference.length < 2) {
    return {
      ok: false,
      code: 'invalid',
      message: 'Record the provider and the reference it sent under, or the payment cannot be checked later.',
    };
  }

  const { data, error } = await supabase.rpc('complete_instructor_payout', {
    p_payout_id: input.payoutId,
    p_provider: provider,
    p_provider_reference: reference,
  });
  if (error) return mapPayoutError(error.message);

  const row = data as { amountMinor?: string; entries?: number } | null;
  return {
    ok: true,
    message: row?.amountMinor
      ? `Recorded as paid: ${row.amountMinor} minor units across ${row.entries ?? 0} earning(s).`
      : 'Recorded as paid.',
  };
}

export async function failPayout(
  supabase: SupabaseClient,
  input: { payoutId: string; reason: string },
): Promise<PayoutOutcome> {
  const reason = input.reason?.trim() ?? '';
  if (reason.length < 3) {
    return { ok: false, code: 'invalid', message: 'Write why it failed. The teacher will read it.' };
  }
  const { error } = await supabase.rpc('fail_instructor_payout', {
    p_payout_id: input.payoutId,
    p_reason: reason,
  });
  if (error) return mapPayoutError(error.message);
  return { ok: true, message: 'Marked failed. The earnings are still owed.' };
}

export async function setPayoutPolicy(
  supabase: SupabaseClient,
  input: { holdDays: number; reason: string },
): Promise<PayoutOutcome> {
  if (!Number.isInteger(input.holdDays) || input.holdDays < 0 || input.holdDays > 365) {
    return { ok: false, code: 'invalid', message: 'Choose a hold between 0 and 365 days.' };
  }
  const reason = input.reason?.trim() ?? '';
  if (reason.length === 0) {
    return {
      ok: false,
      code: 'invalid',
      message: 'Give a written reason. It is kept in the audit trail.',
    };
  }
  const { error } = await supabase.rpc('set_payout_policy', {
    p_hold_days: input.holdDays,
    p_reason: reason,
  });
  if (error) return mapPayoutError(error.message);
  return { ok: true, message: `New earnings now wait ${input.holdDays} day(s) before they can be requested.` };
}

/** What a status means, in a sentence rather than a word. */
export function describePayoutStatus(status: string): string {
  switch (status) {
    case 'scheduled':
      return 'Waiting for finance';
    case 'processing':
      return 'Being sent';
    case 'completed':
      return 'Paid';
    case 'failed':
      return 'Did not go through';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
}
