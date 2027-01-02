import type { SupabaseClient } from '@supabase/supabase-js';
import { checkPayoutAsk, checkPayoutCancel, moneyRefusalOf, type MoneyFailure, type MoneyOutcome } from './teacher-money.ts';
import { checkCancelled, checkFailed, checkPaid, checkPolicy, deskRefusalOf, type DeskFailure, type DeskOutcome } from './payout-desk.ts';

/**
 * Asking to be paid.
 *
 * Two things this module will not do. It will not invent a destination format —
 * a Ugandan mobile-money number, a bank account and a PayPal address are three
 * different things, and the teacher writes theirs in words a human can act on.
 * And it will not report a payout as money moved: only `complete`, by finance,
 * with a provider reference, marks an earning paid.
 */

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

// ---------------------------------------------------------------------------
// Finance's side (`/admin/payouts`): the answer is a name from `payout-desk.ts`
// ---------------------------------------------------------------------------

/** What the database refused finance, as a name. Only what has no name of its own is a fault worth a line in the log. */
function deskRefusedBy(what: string, error: { code?: string | null; message?: string | null }): DeskFailure {
  const failure = deskRefusalOf({ message: error.message, state: error.code });
  if (failure.code === 'refused' || failure.code === 'unsure') {
    console.error(`payout desk: ${what} was ${failure.code}: ${error.message}`);
  }
  return failure;
}

const answerOf = (data: unknown): Record<string, unknown> => (data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : {});

/**
 * Finance records that a request was paid: who sent the money and under
 * what reference. This is the only thing in the product that marks an
 * earning paid. What is recorded is what the ledger owes that day, which the
 * database works out; no amount is sent.
 */
export async function completePayout(supabase: SupabaseClient, raw: unknown): Promise<DeskOutcome> {
  const checked = checkPaid(raw);
  if (!checked.ok) return checked;

  const { data, error } = await supabase.rpc('complete_instructor_payout', {
    p_payout_id: checked.value.payoutId,
    p_provider: checked.value.provider,
    p_provider_reference: checked.value.reference,
  }).then((r) => r, unanswered);
  if (error) return deskRefusedBy('a payment', error);
  const reply = answerOf(data);
  if (reply.status !== 'completed') {
    console.error('payout desk: a payment was sent to be recorded and the answer did not say it was completed');
    return { ok: false, code: 'unsure' };
  }
  // What the database recorded, which is what the ledger owed and may not be what was asked for.
  const amountMinor = typeof reply.amountMinor === 'string' && /^\d{1,18}$/u.test(reply.amountMinor) ? reply.amountMinor : null;
  const entries = typeof reply.entries === 'number' && Number.isSafeInteger(reply.entries) && reply.entries >= 0 ? reply.entries : null;
  return { ok: true, note: 'paid', amountMinor, entries };
}

/** Finance records that a payment did not go through. What is written is read by the teacher. */
export async function failPayout(supabase: SupabaseClient, raw: unknown): Promise<DeskOutcome> {
  const checked = checkFailed(raw);
  if (!checked.ok) return checked;

  const { data, error } = await supabase.rpc('fail_instructor_payout', {
    p_payout_id: checked.value.payoutId,
    p_reason: checked.value.reason,
  }).then((r) => r, unanswered);
  if (error) return deskRefusedBy('a failure', error);
  if (answerOf(data).status !== 'failed') {
    console.error('payout desk: a failure was sent to be recorded and the answer did not say it was');
    return { ok: false, code: 'unsure' };
  }
  return { ok: true, note: 'failed' };
}

/**
 * Finance cancels a request nobody has begun to send. The database has
 * allowed staff to since the function was written, and told the teacher;
 * until 2026-11-30 no page asked it to, although both the page and the
 * database's own refusal told finance to "cancel it".
 */
export async function cancelPayoutAsStaff(supabase: SupabaseClient, raw: unknown): Promise<DeskOutcome> {
  const checked = checkCancelled(raw);
  if (!checked.ok) return checked;

  const { data, error } = await supabase.rpc('cancel_instructor_payout', {
    p_payout_id: checked.value.payoutId,
  }).then((r) => r, unanswered);
  if (error) return deskRefusedBy('a cancellation', error);
  if (answerOf(data).status !== 'cancelled') {
    console.error('payout desk: a cancellation was sent and the answer did not say it was cancelled');
    return { ok: false, code: 'unsure' };
  }
  return { ok: true, note: 'cancelled' };
}

/** How many days an earning waits before it can be asked for, with the reason for changing it. */
export async function setPayoutPolicy(supabase: SupabaseClient, raw: unknown): Promise<DeskOutcome> {
  const checked = checkPolicy(raw);
  if (!checked.ok) return checked;

  const { data, error } = await supabase.rpc('set_payout_policy', {
    p_hold_days: checked.value.holdDays,
    p_reason: checked.value.reason,
  }).then((r) => r, unanswered);
  if (error) return deskRefusedBy('a new hold', error);
  // The function answers the days it saved. Any other answer is no answer.
  if (data !== checked.value.holdDays) {
    console.error('payout desk: a new hold was sent and the days saved did not come back');
    return { ok: false, code: 'unsure' };
  }
  return { ok: true, note: 'policy', days: checked.value.holdDays };
}
