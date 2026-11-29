import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { decideHeldReview, fetchReviewQueue } from '@/lib/reviews';
import {
  checkModeration,
  queueStatusOf,
  type QueueFailure,
  type QueueRefusal,
} from '@/lib/review-queue';

export const dynamic = 'force-dynamic';

/**
 * GET  /api/admin/course-reviews — reviews waiting on a person.
 * POST /api/admin/course-reviews — publish one, or withdraw it with a reason.
 *
 * The privilege check here is for the interface; `moderate_course_review()`
 * re-checks it against the session, so calling the RPC directly gains nothing.
 *
 * Withdrawal is the only tool staff get. There is no edit: changing a learner's
 * words and leaving their name on them would make the review staff-authored
 * content presented as a learner's opinion.
 *
 * **A refusal travels by name** since 2026-11-29 (`code`), because
 * `/admin/course-reviews` says it in the reader's language. The English
 * `message` is still sent for whoever reads the reply by hand, and it is this
 * route's own sentence: until then the database's was sent on and printed.
 * An answer with no state (a gateway's page, a connection that went) is a 502
 * named `unsure`, not a refusal.
 *
 * **A decision carries what was read** (`read`, the row's `updated_at` as the
 * page had it). A review the learner changed since, or one somebody else has
 * decided since, is refused (`edited`, `decided`) instead of being published
 * unread or decided twice. The database compares it under the row's lock
 * since migration `20261281169000`; a database without that migration is
 * looked at first and then asked, two statements (`review-queue.ts`).
 */

const SAID: Record<QueueRefusal, string> = {
  signedOut: 'Sign in to moderate reviews.',
  notYours: 'Only staff can moderate reviews.',
  reason: 'Withdrawing a review needs a written reason.',
  long: 'That reason is too long.',
  gone: 'That review is no longer there.',
  decided: 'That review has already been decided.',
  edited: 'That review was changed after it was read.',
  refused: 'It was not recorded.',
  unsure: 'The answer could not be read.',
};

function fail(failure: QueueFailure, message = SAID[failure.code], status = queueStatusOf(failure.code)) {
  return NextResponse.json(
    { ok: false, code: failure.code, ...(failure.max === undefined ? {} : { max: failure.max }), message },
    { status },
  );
}

async function staffSession() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, refusal: fail({ ok: false, code: 'signedOut' }) };
  const { data: privileged } = await supabase.rpc('is_privileged', { p_user_id: user.id });
  if (privileged !== true) return { supabase, refusal: fail({ ok: false, code: 'notYours' }) };
  return { supabase, refusal: null };
}

export async function GET() {
  if (!isSupabaseConfigured()) {
    return fail({ ok: false, code: 'refused' }, 'Supabase is not configured on this deployment.', 503);
  }
  const { supabase, refusal } = await staffSession();
  if (refusal) return refusal;

  try {
    return NextResponse.json({ queue: await fetchReviewQueue(supabase) });
  } catch (error) {
    // The reason stays in the log: it is the database's sentence, in English.
    console.error(`api/admin/course-reviews: the queue could not be read: ${error instanceof Error ? error.message : String(error)}`);
    return fail({ ok: false, code: 'unsure' }, 'The queue could not be read.');
  }
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return fail({ ok: false, code: 'refused' }, 'Supabase is not configured on this deployment.', 503);
  }

  let raw: unknown;
  try { raw = await request.json(); }
  catch { return fail({ ok: false, code: 'refused' }, 'Expected a JSON body.', 400); }

  const { supabase, refusal } = await staffSession();
  if (refusal) return refusal;

  const checked = checkModeration(raw);
  if (!checked.ok) {
    // What names nothing a person can put right is a malformed request.
    return checked.code === 'refused'
      ? fail(checked, 'A review id, a decision (visible or withdrawn) and what was read are required.', 400)
      : fail(checked);
  }

  const outcome = await decideHeldReview(supabase, checked.value);
  if (!outcome.ok) return fail(outcome);
  return NextResponse.json({ ok: true, state: checked.value.state });
}
