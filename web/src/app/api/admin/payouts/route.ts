import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { cancelPayoutAsStaff, completePayout, failPayout, setPayoutPolicy } from '@/lib/payouts';
import { deskStatusOf, type DeskDone, type DeskFailure, type DeskOutcome, type DeskRefusal } from '@/lib/payout-desk';

/**
 * Finance's side of payouts: recording that one was paid, that one did not
 * go through, cancelling one, and the days an earning waits.
 *
 * Recording a payment is the only thing in the product that marks an earning
 * `paid`, and it demands who sent the money and the reference that makes it
 * checkable. No amount is sent from the page: the database records what the
 * ledger owes that day.
 *
 * **A refusal is answered by name** (`code`, one of `DESK_REFUSALS`), and
 * what was done by name too (`note`): the page says both in the reader's
 * language. Until 2026-11-30 an English sentence was sent, and for a refusal
 * `payouts.ts` had no sentence for, the database's own. The `message` beside
 * a name is this route's own English, for somebody reading the reply by
 * hand; the page prints none of it, and it is never the database's. An
 * answer with no state (a gateway's page, a connection that went) is a 502
 * named `unsure`, not a refusal: the payment may have been recorded.
 *
 * Cancelling is new here. The database has let staff cancel a request, and
 * told the teacher, since the function was written; no page asked it to.
 */

const SAID: Record<DeskRefusal, string> = {
  signedOut: 'Sign in first.',
  notStaff: 'Only a finance admin or platform admin can do that.',
  provider: 'Write who sent it and the reference it was sent under, each in 2 to 120 characters.',
  reason: 'Write what happened, in 3 to 500 characters.',
  days: 'The hold is a whole number of days from 0 to 365.',
  why: 'Write why the hold is changing, in no more than 500 characters.',
  gone: 'That request is no longer there.',
  notWaiting: 'That request is no longer waiting.',
  nothing: 'Nothing is payable on that request any more.',
  refused: 'It was not recorded.',
  unsure: 'The answer could not be read.',
};

function fail(failure: DeskFailure, message = SAID[failure.code], status = deskStatusOf(failure.code)) {
  return NextResponse.json({ ok: false, code: failure.code, message }, { status });
}

/** What was done, by name, with the figures the page fills its sentence with. Never a sentence. */
function done(outcome: DeskDone) {
  return NextResponse.json(outcome);
}

const answer = (outcome: DeskOutcome) => (outcome.ok ? done(outcome) : fail(outcome));

const MALFORMED: DeskFailure = { ok: false, code: 'refused' };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail(MALFORMED, 'Supabase is not configured on this deployment.', 503);

  let raw: unknown;
  try { raw = await request.json(); }
  catch { return fail(MALFORMED, 'Expected a JSON body.', 400); }
  const body = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail({ ok: false, code: 'signedOut' });

  const [platform, finance] = await Promise.all([
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'platform_admin' }),
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'finance_admin' }),
  ]);
  if (platform.data !== true && finance.data !== true) {
    // Asked and answered "no" is one thing; a question that was not answered is another, and is not "you are not staff".
    if (platform.error || finance.error) {
      console.error(`payout desk: who is asking could not be read: ${(platform.error ?? finance.error)?.message}`);
      return fail(MALFORMED, 'Who is asking could not be read. Nothing was recorded.', 503);
    }
    return fail({ ok: false, code: 'notStaff' });
  }

  const action = body.action;
  if (action === 'policy') return answer(await setPayoutPolicy(supabase, body));

  if (action === 'complete' || action === 'fail' || action === 'cancel') {
    // A request named by something that is not an id did not come from the page.
    if (typeof body.payoutId !== 'string' || !UUID.test(body.payoutId)) return fail(MALFORMED, 'A valid payout id is required.', 400);
    if (action === 'complete') return answer(await completePayout(supabase, body));
    if (action === 'fail') return answer(await failPayout(supabase, body));
    return answer(await cancelPayoutAsStaff(supabase, body));
  }

  return fail(MALFORMED, 'Unsupported payout action.', 400);
}
