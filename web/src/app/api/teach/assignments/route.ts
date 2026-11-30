import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { privateNoStore } from '@/lib/private-response';
import { assignmentEditStatusOf, type AssignmentEditFailure, type AssignmentEditOutcome, type AssignmentEditRefusal } from '@/lib/assignment-edit';
import { editAssignment, makeAssignment, markWork, moveAssignment, ruleAssignment } from '@/lib/assignment-edit-store';

export const dynamic = 'force-dynamic';

/**
 * What the list of a teacher's assignments (`/teach/[courseId]/assignments`)
 * asks for: a new assignment, made as a draft; a draft, changed; one of the
 * three moves (open it to learners, stop taking work, cancel it); whether
 * marked work may be revised; and a mark for a piece of work.
 *
 * **A refusal is answered by name** (`code`, one of
 * `ASSIGNMENT_EDIT_REFUSALS`), and what was done by name too (`note`): the
 * page says both in the reader's language. Until 2026-11-30 these five were
 * actions of `/api/assignments`, which answered an English sentence and, for
 * most refusals, the database's own. `/api/assignments` keeps what a learner
 * or a guardian does (a draft, handing it in, revising it, its files) and
 * the list of a piece of work's files, which the teacher's page reads too.
 * The `message` beside a name is this route's own English, for somebody
 * reading the reply by hand; the page prints none of it, and it is never the
 * database's. An answer with no state (a gateway's page, a connection that
 * went) is a 502 named `unsure`, not a refusal: it may have been saved.
 *
 * Who may do each is the database's to say, and it says it: the author of
 * the course. This route asks nobody's role. Its replies name no person and
 * carry no work, and are still marked private and not to be stored, as every
 * reply about an assignment is.
 */

const SAID: Record<AssignmentEditRefusal, string> = {
  signedOut: 'Sign in first.',
  notYours: 'Only the author of this course can do that.',
  inactive: 'Only an active account can mark work.',
  gone: 'That is no longer there.',
  off: 'Assignments are switched off, so one cannot be made or opened.',
  classesOff: 'Dated classes are switched off, so an assignment for a class cannot be made, changed or opened.',
  version: 'An assignment needs an active course and a published version of it.',
  classShut: 'An assignment for a class needs a class that is open.',
  title: 'Give the assignment a title, in no more than 200 characters.',
  instructions: 'Keep what the learner is asked to do to no more than 10000 characters.',
  days: 'Days are a whole number, one or more, or nothing for no deadline.',
  dueRange: 'The deadline falls between the start of the class and its end.',
  pastDue: 'The deadline has passed and late work is refused, so it cannot be opened.',
  points: 'Points are a number greater than zero, or nothing for feedback with no score.',
  moved: 'That assignment is not in the state this was asked for.',
  limit: 'Versions allowed are a whole number, one or more, or nothing for no limit.',
  notWaiting: 'That work is not waiting for a mark.',
  score: 'A score is a number from zero up to the points the work is marked out of.',
  emptyMark: 'A mark is a score, written feedback, or both.',
  feedback: 'Keep the feedback to no more than 5000 characters.',
  refused: 'It was not recorded.',
  unsure: 'The answer could not be read.',
};

const privateJson = (body: unknown, init?: ResponseInit) => privateNoStore(NextResponse.json(body, init));

function fail(failure: AssignmentEditFailure, message = SAID[failure.code], status = assignmentEditStatusOf(failure.code)) {
  return privateJson({ ok: false, code: failure.code, message }, { status });
}

/** What was done, by name. Never a sentence. */
const answer = (outcome: AssignmentEditOutcome) => (outcome.ok ? privateJson(outcome) : fail(outcome));

const MALFORMED: AssignmentEditFailure = { ok: false, code: 'refused' };

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail(MALFORMED, 'Supabase is not configured on this deployment.', 503);

  let raw: unknown;
  try { raw = await request.json(); }
  catch { return fail(MALFORMED, 'Expected a JSON body.', 400); }
  const body = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail({ ok: false, code: 'signedOut' });

  const action = body.action;
  if (action === 'make') return answer(await makeAssignment(supabase, body));
  if (action === 'edit') return answer(await editAssignment(supabase, body));
  if (action === 'move') return answer(await moveAssignment(supabase, body));
  if (action === 'rule') return answer(await ruleAssignment(supabase, body));
  if (action === 'mark') return answer(await markWork(supabase, body));

  return fail(MALFORMED, 'Unsupported action.', 400);
}
