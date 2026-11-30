import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { settingStatusOf, type SettingFailure, type SettingOutcome, type SettingRefusal } from '@/lib/course-settings';
import { fileAppeal, saveAudience, saveCertificate, saveLanguage, saveSubjects } from '@/lib/course-settings-store';

/**
 * What a teacher's course page (`/teach/[courseId]`) saves about the course
 * itself: who it is for, the language it is taught in, the subjects a
 * version is filed under, whether finishing it earns a certificate, and an
 * appeal against a rejection.
 *
 * **A refusal is answered by name** (`code`, one of `SETTING_REFUSALS`), and
 * what was done by name too (`note`): the page says both in the reader's
 * language. Until 2026-11-30 four of these were actions of `/api/teach` and
 * the fifth was `/api/appeals`; each sent an English sentence, and for a
 * refusal nobody had a sentence for, the database's own. The `message`
 * beside a name is this route's own English, for somebody reading the reply
 * by hand; the page prints none of it, and it is never the database's. An
 * answer with no state (a gateway's page, a connection that went) is a 502
 * named `unsure`, not a refusal: it may have been saved.
 *
 * Who may do each is the database's to say, and it says it: the author, and
 * for some of them staff. This route asks nobody's role.
 */

const SAID: Record<SettingRefusal, string> = {
  signedOut: 'Sign in first.',
  notYours: 'Only the author of this course can do that.',
  gone: 'That is no longer there.',
  locked: 'That version is not a draft any more and cannot be changed here.',
  audience: 'An audience is child, adult or both.',
  band: 'One of those ages is not one that audience can have.',
  language: 'That language is not on the list.',
  subjects: 'A course needs at least one subject.',
  noSubject: 'One of those subjects is not in the register.',
  design: 'Name the design of the certificate, in no more than 80 characters.',
  held: 'Somebody already holds a certificate from this version.',
  reason: 'Say what you are appealing, in no more than 2000 characters.',
  notRejected: 'That decision is not a rejection.',
  appealed: 'An appeal on this decision is already open.',
  refused: 'It was not recorded.',
  unsure: 'The answer could not be read.',
};

function fail(failure: SettingFailure, message = SAID[failure.code], status = settingStatusOf(failure.code)) {
  return NextResponse.json({ ok: false, code: failure.code, message }, { status });
}

/** What was done, by name, with what the page fills its sentence with. Never a sentence. */
const answer = (outcome: SettingOutcome) => (outcome.ok ? NextResponse.json(outcome) : fail(outcome));

const MALFORMED: SettingFailure = { ok: false, code: 'refused' };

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
  if (action === 'audience') return answer(await saveAudience(supabase, body));
  if (action === 'language') return answer(await saveLanguage(supabase, body));
  if (action === 'subjects') return answer(await saveSubjects(supabase, body));
  if (action === 'certificate') return answer(await saveCertificate(supabase, body));
  if (action === 'appeal') return answer(await fileAppeal(supabase, body));

  return fail(MALFORMED, 'Unsupported action.', 400);
}
