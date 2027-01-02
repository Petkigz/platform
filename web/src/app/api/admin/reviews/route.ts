import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { assignReviewer } from '@/lib/review';
import { assignStatusOf, checkAssignment, type AssignFailure, type AssignRefusal } from '@/lib/review-assign';

/**
 * Assign a reviewer to a course version.
 *
 * This is the only way an assignment comes into existence: `cra_write` is
 * privileged only, so a reviewer cannot claim work and a teacher cannot
 * nominate their own reviewer. The privilege check below exists for the
 * answer's name; the policy is what refuses.
 *
 * **A refusal is a name** (`review-assign.ts`) since 2026-11-29, and the
 * `message` beside it is this route's own sentence, in English, for whoever
 * reads the reply by hand. Until then the database's sentence was sent on
 * and printed by the form, with a reviewer's and a subject's identifiers in
 * it. An answer with no state (a gateway's page, a connection that went) is
 * a 502 named `unsure`, not a refusal: the review may have been assigned.
 *
 * The kind of review has to be said. A request that names neither kind is
 * refused; it is no longer taken to mean a scholarly review.
 */

const SAID: Record<AssignRefusal, string> = {
  signedOut: 'Sign in to assign a review.',
  notYours: 'Only staff assign a review.',
  choose: 'Choose a reviewer.',
  author: 'The author of a version is not its scholarly reviewer.',
  notActive: 'That person is not a verified reviewer.',
  notAuthorised: 'That reviewer may not review a subject the version requires.',
  conflict: 'A declaration bars that reviewer from the version.',
  already: 'That reviewer already has the version open for that kind of review.',
  gone: 'That version or that reviewer is no longer there.',
  refused: 'It was not assigned.',
  unsure: 'The answer could not be read.',
};

function fail(failure: AssignFailure, message = SAID[failure.code], status = assignStatusOf(failure.code)) {
  return NextResponse.json({ ok: false, code: failure.code, message }, { status });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return fail({ ok: false, code: 'refused' }, 'Supabase is not configured on this deployment.', 503);
  }

  let raw: unknown;
  try { raw = await request.json(); }
  catch { return fail({ ok: false, code: 'refused' }, 'Expected a JSON body.', 400); }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail({ ok: false, code: 'signedOut' });

  const { data: privileged } = await supabase.rpc('is_privileged', { p_user_id: user.id });
  if (privileged !== true) return fail({ ok: false, code: 'notYours' });

  const checked = checkAssignment(raw);
  if (!checked.ok) {
    // What names nothing a person can put right is a malformed request.
    return checked.code === 'refused'
      ? fail(checked, 'A course version, a reviewer and a kind of review (scholarly or technical) are required.', 400)
      : fail(checked);
  }

  const outcome = await assignReviewer(supabase, { ...checked.value, assignedBy: user.id });
  if (!outcome.ok) return fail(outcome);
  return NextResponse.json({ ok: true, assignmentId: outcome.assignmentId }, { status: 201 });
}
