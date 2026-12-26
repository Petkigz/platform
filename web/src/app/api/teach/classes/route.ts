import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { classEditStatusOf, type ClassEditFailure, type ClassEditOutcome, type ClassEditRefusal } from '@/lib/class-edit';
import { makeClass, moveClass, moveClassWindow, sizeClass } from '@/lib/class-edit-store';

export const dynamic = 'force-dynamic';

/**
 * What the list of a teacher's dated classes (`/teach/[courseId]/cohorts`)
 * asks for: a new class, one of the three moves (open it for joining, close
 * it to new joiners, cancel it), the moment joining closes, and how many
 * places it has.
 *
 * **A refusal is answered by name** (`code`, one of `CLASS_EDIT_REFUSALS`),
 * and what was done by name too (`note`): the page says both in the reader's
 * language. Until 2026-11-30 these four were actions of `/api/cohorts`, which
 * answered an English sentence and, for several refusals, the database's own.
 * `/api/cohorts` keeps what a learner or a guardian does: joining a class and
 * leaving it. The `message` beside a name is this route's own English, for
 * somebody reading the reply by hand; the page prints none of it, and it is
 * never the database's. An answer with no state (a gateway's page, a
 * connection that went) is a 502 named `unsure`, not a refusal: it may have
 * been saved.
 *
 * Who may do each is the database's to say, and it says it: the author of
 * the course for a new class, and whoever opened a class for the rest. This
 * route asks nobody's role.
 */

const SAID: Record<ClassEditRefusal, string> = {
  signedOut: 'Sign in first.',
  notYours: 'Only the author of this course can do that.',
  gone: 'That is no longer there.',
  off: 'Dated classes are switched off, so a class cannot be made or opened.',
  version: 'A class needs an active course and a published version of it.',
  name: 'Give the class a name, in no more than 120 characters.',
  about: 'Keep the words about the class to no more than 2000 characters.',
  starts: 'A class starts later than now.',
  ends: 'A class ends after it starts.',
  places: 'Places are a whole number, one or more, or nothing for no limit.',
  tooSmall: 'There are already more people in the class than that.',
  joinBy: 'Joining closes later than now, and no later than the class ends.',
  moved: 'That class is not in the state this was asked for.',
  late: 'That class was due to start already and cannot be opened.',
  refused: 'It was not recorded.',
  unsure: 'The answer could not be read.',
};

function fail(failure: ClassEditFailure, message = SAID[failure.code], status = classEditStatusOf(failure.code)) {
  return NextResponse.json({ ok: false, code: failure.code, message }, { status });
}

/** What was done, by name. Never a sentence. */
const answer = (outcome: ClassEditOutcome) => (outcome.ok ? NextResponse.json(outcome) : fail(outcome));

const MALFORMED: ClassEditFailure = { ok: false, code: 'refused' };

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
  if (action === 'make') return answer(await makeClass(supabase, body));
  if (action === 'move') return answer(await moveClass(supabase, body));
  if (action === 'window') return answer(await moveClassWindow(supabase, body));
  if (action === 'size') return answer(await sizeClass(supabase, body));

  return fail(MALFORMED, 'Unsupported action.', 400);
}
