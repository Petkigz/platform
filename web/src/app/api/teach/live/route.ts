import { NextResponse } from 'next/server';

import { isSupabaseConfigured } from '@/lib/env';
import { privateNoStore } from '@/lib/private-response';
import { liveEditStatusOf, type LiveEditFailure, type LiveEditRefusal, type LiveEditOutcome } from '@/lib/live-edit';
import { createClient } from '@/lib/supabase/server';
import {
  attachLiveClassRecording,
  cancelLiveClass,
  readLiveAudience,
  removeLiveClassRecording,
  scheduleLiveClass,
} from '@/lib/live-edit-store';

export const dynamic = 'force-dynamic';

/**
 * What the teacher's live-classes page (`/teach/[courseId]/live`) asks for:
 * schedule a room, first read whom cancellation would tell and then cancel it,
 * attach a recording of the teacher, or withdraw one with a reason.
 *
 * A refusal is answered by a name (`code`), and the same name says what was
 * done. The page translates the name; `message` is this route's own English
 * for somebody reading the reply by hand. The database's sentence never leaves
 * the server. A request with no state, or an answer that does not say what was
 * done, is `unsure`: it may have been saved, so the page tells the teacher to
 * look before trying again.
 *
 * Who may act is still the database's to say. The schedule, cancellation,
 * audience and recording functions all check the teacher or staff role before
 * they answer.
 */

const SAID: Record<LiveEditRefusal, string> = {
  signedOut: 'Sign in first.',
  notYours: 'Only the teacher of this course or class can do that.',
  gone: 'That class is no longer there.',
  title: 'The class title is not valid.',
  clock: 'Choose a real date and time in the selected time zone.',
  starts: 'The class must start later than now.',
  length: 'Choose a class length from one minute to twelve hours.',
  zone: 'Choose a time zone this platform recognises.',
  description: 'The class description is too long.',
  reason: 'Give a reason between three and 2,000 characters.',
  moved: 'That class has already ended or been cancelled.',
  cancelled: 'A cancelled class cannot have a recording attached.',
  notFinished: 'A recording can be attached after the class has ended.',
  url: 'Enter an https recording address of no more than 2,048 characters.',
  noRecording: 'There is no recording on that class to remove.',
  refused: 'The request was not recorded.',
  unsure: 'Nobody can say whether that was saved. Load the page and check before trying again.',
};

const privateJson = (body: unknown, init?: ResponseInit) => privateNoStore(NextResponse.json(body, init));

function fail(failure: LiveEditFailure, message = SAID[failure.code], status = liveEditStatusOf(failure.code)) {
  return privateJson({ ok: false, code: failure.code, message }, { status });
}

const answer = (outcome: LiveEditOutcome) => outcome.ok ? privateJson(outcome) : fail(outcome);
const MALFORMED: LiveEditFailure = { ok: false, code: 'refused' };

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail(MALFORMED, 'Supabase is not configured on this deployment.', 503);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail(MALFORMED, 'Expected a JSON body.', 400);
  }
  const body = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {};

  let supabase;
  try {
    supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return fail({ ok: false, code: 'signedOut' });
  } catch (error) {
    console.error(`teach live: the session could not be read: ${error instanceof Error ? error.message : String(error)}`);
    return fail({ ok: false, code: 'unsure' });
  }

  if (body.action === 'schedule') return answer(await scheduleLiveClass(supabase, body));
  if (body.action === 'audience') {
    const result = await readLiveAudience(supabase, body);
    return result.ok ? privateJson(result) : fail(result);
  }
  if (body.action === 'cancel') return answer(await cancelLiveClass(supabase, body));
  if (body.action === 'attach') return answer(await attachLiveClassRecording(supabase, body));
  if (body.action === 'remove') return answer(await removeLiveClassRecording(supabase, body));
  return fail(MALFORMED, 'Unsupported action.', 400);
}
