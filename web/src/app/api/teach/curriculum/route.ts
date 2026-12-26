import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { curriculumStatusOf, type CurriculumFailure, type CurriculumOutcome, type CurriculumRefusal } from '@/lib/curriculum-edit';
import { fetchAttachableMediaAssets } from '@/lib/media';
import {
  addContent, addLibraryContent, addLesson, addSection, addSource, editContent, editLessonTitle, editSectionTitle, moveOne,
  removeContent, removeLesson, removeSection, removeSource, reopenVersion, saveTranscript, setPreview,
  startDraft, submitVersion,
} from '@/lib/curriculum-edit-store';

/**
 * What the curriculum on a teacher's course page (`/teach/[courseId]`) asks
 * for: adding, renaming and conservatively removing draft sections, lessons
 * and resources; changing a lesson's preview status; attaching an external URL
 * or a caller-visible, playable media-library asset; reordering; editing a
 * transcript; adding or removing a source; and moving a version through the
 * author's allowed transitions. Removing a section requires it to be empty;
 * a lesson must have no dependent content or records; a resource must have no
 * citations, and its media-library master is retained. The library read returns
 * names and MIME types only, never storage coordinates.
 *
 * **A refusal is answered by name** (`code`, one of `CURRICULUM_REFUSALS`),
 * and what was done by name too (`note`): the page says both in the reader's
 * language. Until 2026-11-30 eight of these were actions of `/api/teach` and
 * the other two were `/api/teach/provenance`; each sent an English sentence,
 * and for a refusal nobody had a sentence for, the database's own.
 * `/api/teach/provenance` is still an address, because the flag register
 * names it: it hands `source` and `unsource` to this route and does nothing
 * else. The
 * `message` beside a name is this route's own English, for somebody reading
 * the reply by hand; the page prints none of it, and it is never the
 * database's. An answer with no state (a gateway's page, a connection that
 * went) is a 502 named `unsure`, not a refusal: it may have been saved.
 *
 * Who may do each is the database's to say, and it says it: the author. This
 * route asks nobody's role. One rule is the route's own: a version with no
 * lesson is not sent for review (`empty`).
 *
 * There is no way here to take a version back from review, because the
 * database has none: `submitted` goes to `approved` or `rejected`, by a
 * reviewer. The button that asked for it until 2026-11-30 was always refused.
 */

const SAID: Record<CurriculumRefusal, string> = {
  signedOut: 'Sign in first.',
  notYours: 'Only the author of this course can do that.',
  gone: 'That is no longer there.',
  locked: 'That version is not a draft and cannot be changed.',
  moved: 'That version is not in the state this was asked for.',
  title: 'Give a title, in no more than 120 characters.',
  name: 'Give the name learners will see, in no more than 200 characters.',
  link: 'Give a link that begins with https://.',
  asset: 'That file is not available to add to this lesson. Nothing was changed.',
  sourceTitle: 'Give the source a title, in no more than 300 characters.',
  sourceLink: 'A link to a source begins with https://.',
  transcript: 'A transcript holds no more than 100000 characters.',
  edge: 'It is already first or last.',
  empty: 'A version needs at least one lesson before it is sent for review.',
  draftOpen: 'This course already has a draft or a version in review.',
  retired: 'A retired course cannot be given a new version.',
  dependent: 'Remove attached content, citations, transcripts or assessments first. Nothing was changed.',
  refused: 'It was not recorded.',
  unsure: 'The answer could not be read.',
};

function fail(failure: CurriculumFailure, message = SAID[failure.code], status = curriculumStatusOf(failure.code)) {
  return NextResponse.json({ ok: false, code: failure.code, message }, { status });
}

/** What was done, by name, with what the page fills its sentence with. Never a sentence. */
const answer = (outcome: CurriculumOutcome) => (outcome.ok ? NextResponse.json(outcome) : fail(outcome));

const MALFORMED: CurriculumFailure = { ok: false, code: 'refused' };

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
  if (action === 'section') return answer(await addSection(supabase, body));
  if (action === 'editSection') return answer(await editSectionTitle(supabase, body));
  if (action === 'removeSection') return answer(await removeSection(supabase, body));
  if (action === 'lesson') return answer(await addLesson(supabase, body));
  if (action === 'editLesson') return answer(await editLessonTitle(supabase, body));
  if (action === 'removeLesson') return answer(await removeLesson(supabase, body));
  if (action === 'preview') return answer(await setPreview(supabase, body));
  if (action === 'content') return answer(await addContent(supabase, body));
  if (action === 'mediaContent') return answer(await addLibraryContent(supabase, body));
  if (action === 'editContent') return answer(await editContent(supabase, body));
  if (action === 'removeContent') return answer(await removeContent(supabase, body));
  if (action === 'mediaLibrary') {
    try {
      return NextResponse.json({ ok: true, assets: await fetchAttachableMediaAssets(supabase) });
    } catch {
      console.error('curriculum: the media library could not be read');
      return NextResponse.json({ ok: false, assets: [] }, { status: 502 });
    }
  }
  if (action === 'move') return answer(await moveOne(supabase, body));
  if (action === 'submit') return answer(await submitVersion(supabase, body, user.id));
  if (action === 'reopen') return answer(await reopenVersion(supabase, body, user.id));
  if (action === 'newDraft') return answer(await startDraft(supabase, body));
  if (action === 'transcript') return answer(await saveTranscript(supabase, body));
  if (action === 'source') return answer(await addSource(supabase, body));
  if (action === 'unsource') return answer(await removeSource(supabase, body));

  return fail(MALFORMED, 'Unsupported action.', 400);
}
