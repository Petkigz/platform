import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { cancelPayout, requestPayout } from '@/lib/payouts';
import { checkPayoutCancel, moneyStatusOf, type MoneyFailure, type MoneyNote, type MoneyRefusal } from '@/lib/teacher-money';

/**
 * The teacher's payout writes: asking to be paid, and cancelling a request
 * finance has not begun to send.
 *
 * Nothing here decides who may be paid. The database does: a request is
 * refused while `teaching.payouts` is off, the amount is worked out there,
 * and a payout is only marked paid by finance.
 *
 * **A refusal is answered by name** (`code`, one of `MONEY_REFUSALS`), and
 * what was done by name too (`note`): the page says both in the reader's
 * language. Until 2026-11-30 an English sentence was sent, and for a
 * refusal this file had no sentence for, the database's own. The `message`
 * beside a name is this route's own English, for somebody reading the reply
 * by hand; the form prints none of it, and it is never the database's. An
 * answer with no state (a gateway's page, a connection that went) is a 502
 * named `unsure`, not a refusal: the request may have been recorded.
 */

const SAID: Record<MoneyRefusal, string> = {
  signedOut: 'Sign in first.',
  off: 'Payouts are not switched on yet.',
  currency: 'Choose the currency to be paid in.',
  destination: 'Say where the money should go, in 3 to 300 characters.',
  acknowledge: 'Confirm that declaring this income is your own responsibility.',
  nothing: 'Nothing is payable in that currency yet.',
  waiting: 'A request in that currency is already waiting.',
  gone: 'That request is no longer there.',
  notYours: 'That request is not yours.',
  tooLate: 'That request is no longer waiting, so it cannot be cancelled here.',
  refused: 'It was not recorded.',
  unsure: 'The answer could not be read.',
};

function fail(failure: MoneyFailure, message = SAID[failure.code], status = moneyStatusOf(failure.code)) {
  return NextResponse.json({ ok: false, code: failure.code, message }, { status });
}

function done(note: MoneyNote) {
  return NextResponse.json({ ok: true, note });
}

const MALFORMED: MoneyFailure = { ok: false, code: 'refused' };

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail(MALFORMED, 'Supabase is not configured on this deployment.', 503);

  let raw: unknown;
  try { raw = await request.json(); }
  catch { return fail(MALFORMED, 'Expected a JSON body.', 400); }
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail({ ok: false, code: 'signedOut' });

  if (body.action === 'request') {
    const outcome = await requestPayout(supabase, body);
    return outcome.ok ? done(outcome.note) : fail(outcome);
  }

  if (body.action === 'cancel') {
    // A request named by something that is not an id did not come from the page.
    if (!checkPayoutCancel(body).ok) return fail(MALFORMED, 'A valid payout id is required.', 400);
    const outcome = await cancelPayout(supabase, body);
    return outcome.ok ? done(outcome.note) : fail(outcome);
  }

  return fail(MALFORMED, 'Unsupported payout action.', 400);
}
