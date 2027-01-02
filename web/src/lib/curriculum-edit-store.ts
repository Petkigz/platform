import type { SupabaseClient } from '@supabase/supabase-js';

import {
  checkContent,
  checkEditContent,
  checkLibraryContent,
  checkLesson,
  checkMove,
  checkPreview,
  checkRemoveContent,
  checkRemoveLesson,
  checkRemoveSection,
  checkRenameLesson,
  checkRenameSection,
  checkSection,
  checkSource,
  checkTranscript,
  checkUnsource,
  checkVersion,
  curriculumRefusalOf,
  isPlaceTaken,
  type CurriculumFailure,
  type CurriculumOutcome,
} from './curriculum-edit.ts';

// ---------------------------------------------------------------------------
// The eighteen curriculum writes a teacher can make from the course page,
// asked of the database.
//
// Each is checked first (`curriculum-edit.ts`), sent, and answered by a name:
// what was done, or what it was refused with. The database's sentence is read
// here and goes no further than the log. A request that could not be made,
// and an answer that does not say what was done, are `unsure`: it may have
// been saved.
// ---------------------------------------------------------------------------

type Failed = { code?: string | null; message?: string | null };

/** A request that never reached the database: no state, which `curriculumRefusalOf` reads as no answer. */
const unanswered = () => ({ data: null, error: { code: '', message: 'the request could not be made' } as Failed });

const rowOf = (data: unknown): Record<string, unknown> => (data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : {});

/** What the database refused, as a name. Only what has no name of its own is a fault worth a line in the log. */
function refusedBy(what: string, error: Failed): CurriculumFailure {
  const failure = curriculumRefusalOf({ message: error.message, state: error.code });
  if (failure.code === 'refused' || failure.code === 'unsure') {
    console.error(`curriculum: ${what} was ${failure.code}: ${error.message}`);
  }
  return failure;
}

function unsure(what: string): CurriculumFailure {
  console.error(`curriculum: ${what} was sent and the answer did not say what was done`);
  return { ok: false, code: 'unsure' };
}

/** Nothing was sent to be saved, so nothing was: a refusal, and not "nobody can say". */
function unread(what: string, error: Failed): CurriculumFailure {
  console.error(`curriculum: ${what} could not be read, so nothing was sent: ${error.message}`);
  return { ok: false, code: 'refused' };
}

/** The table a section and a lesson go into, the column that says whose list it is, and what the list is called in the log. */
const LISTS = {
  section: { table: 'course_sections', parent: 'course_version_id', what: 'a new section' },
  lesson: { table: 'lessons', parent: 'section_id', what: 'a new lesson' },
} as const;

/**
 * A row at the end of its list. The place is one more than the last one
 * read, so two added in the same moment ask for the same place and the
 * database keeps one of them: the other is asked once more, with the place
 * read again, before anybody is told it was refused.
 */
async function append(
  supabase: SupabaseClient,
  list: (typeof LISTS)[keyof typeof LISTS],
  parentId: string,
  row: Record<string, unknown>,
): Promise<CurriculumFailure | { ok: true }> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const last = await supabase
      .from(list.table)
      .select('position')
      .eq(list.parent, parentId)
      .order('position', { ascending: false })
      .limit(1)
      .then((r) => r, unanswered);
    if (last.error) return unread(`the end of the list for ${list.what}`, last.error);
    const rows = Array.isArray(last.data) ? last.data : [];
    const place = rowOf(rows[0]).position;
    const next = (typeof place === 'number' && Number.isInteger(place) && place > 0 ? place : 0) + 1;

    const { data, error } = await supabase
      .from(list.table)
      .insert({ ...row, [list.parent]: parentId, position: next })
      .select('id')
      .single()
      .then((r) => r, unanswered);
    if (error) {
      if (attempt === 0 && isPlaceTaken(error)) continue;
      return refusedBy(list.what, error);
    }
    if (typeof rowOf(data).id !== 'string') return unsure(list.what);
    return { ok: true };
  }
  return { ok: false, code: 'refused' };
}

/** A new section, at the end of its version. */
export async function addSection(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkSection(raw);
  if (!checked.ok) return checked;
  const added = await append(supabase, LISTS.section, checked.value.versionId, { title: checked.value.title });
  return added.ok ? { ok: true, note: 'section' } : added;
}

/** A new lesson, at the end of its section. */
export async function addLesson(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkLesson(raw);
  if (!checked.ok) return checked;
  const added = await append(supabase, LISTS.lesson, checked.value.sectionId, { title: checked.value.title, is_preview: checked.value.isPreview });
  return added.ok ? { ok: true, note: 'lesson' } : added;
}

/** Rename a section in the caller's draft. */
export async function editSectionTitle(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkRenameSection(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('set_draft_section_title', {
    p_section_id: checked.value.sectionId,
    p_title: checked.value.title,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('renaming a section', error);
  if (typeof data !== 'boolean') return unsure('renaming a section');
  return { ok: true, note: data ? 'updated' : 'same' };
}

/** Rename a lesson in the caller's draft. */
export async function editLessonTitle(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkRenameLesson(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('set_draft_lesson_title', {
    p_lesson_id: checked.value.lessonId,
    p_title: checked.value.title,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('renaming a lesson', error);
  if (typeof data !== 'boolean') return unsure('renaming a lesson');
  return { ok: true, note: data ? 'updated' : 'same' };
}

/** Whether a lesson is a free preview. The database answers whether that changed anything. */
export async function setPreview(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkPreview(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('set_lesson_preview', {
    p_lesson_id: checked.value.lessonId,
    p_is_preview: checked.value.isPreview,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('whether a lesson is a free preview', error);
  if (typeof data !== 'boolean') return unsure('whether a lesson is a free preview');
  if (!data) return { ok: true, note: 'same' };
  return { ok: true, note: checked.value.isPreview ? 'previewOn' : 'previewOff' };
}

/** Something a lesson holds. */
export async function addContent(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkContent(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('add_lesson_resource', {
    p_lesson_id: checked.value.lessonId,
    p_resource_type: checked.value.kind,
    p_external_url: checked.value.link,
    p_display_name: checked.value.name,
    p_access: checked.value.access,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a new content', error);
  if (typeof data !== 'string' || !data) return unsure('a new content');
  return { ok: true, note: 'content' };
}

/** A media-library asset, checked and attached by the database in one transaction. */
export async function addLibraryContent(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkLibraryContent(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('attach_lesson_media_asset', {
    p_lesson_id: checked.value.lessonId,
    p_asset_id: checked.value.assetId,
    p_resource_type: checked.value.kind,
    p_display_name: checked.value.name,
    p_access: checked.value.access,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a new library content', error);
  if (typeof data !== 'string' || !data) return unsure('a new library content');
  return { ok: true, note: 'content' };
}

/** Edit only the display name and external URL, preserving any library asset. */
export async function editContent(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkEditContent(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('edit_draft_lesson_resource', {
    p_resource_id: checked.value.resourceId,
    p_display_name: checked.value.name,
    p_external_url: checked.value.link,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('editing lesson content', error);
  if (typeof data !== 'boolean') return unsure('editing lesson content');
  return { ok: true, note: data ? 'updated' : 'same' };
}

/** What the database calls each of the three things that can be moved. */
const MOVED_AS = { section: 'section', lesson: 'lesson', content: 'resource' } as const;

/** One place up or down. The database answers the place it now has. */
export async function moveOne(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkMove(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('move_course_content', {
    p_content_type: MOVED_AS[checked.value.what],
    p_content_id: checked.value.id,
    p_direction: checked.value.direction,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a move', error);
  if (typeof data !== 'number') return unsure('a move');
  return { ok: true, note: 'moved' };
}

/**
 * Whether a version has a lesson.
 *
 * The page says a version needs one before it can be sent for review. This
 * preflight lets the page explain that before the write. The database checks
 * again under the same version-row lock as draft removals, so a concurrent
 * removal cannot race an empty version into review. What cannot be read is no
 * reason to send.
 */
async function hasLesson(supabase: SupabaseClient, versionId: string): Promise<boolean | CurriculumFailure> {
  const sections = await supabase.from('course_sections').select('id').eq('course_version_id', versionId).then((r) => r, unanswered);
  if (sections.error) return unread('the sections of a version', sections.error);
  const ids = (Array.isArray(sections.data) ? sections.data : []).map((s) => rowOf(s).id).filter((id): id is string => typeof id === 'string');
  if (ids.length === 0) return false;
  const lessons = await supabase.from('lessons').select('id').in('section_id', ids).limit(1).then((r) => r, unanswered);
  if (lessons.error) return unread('the lessons of a version', lessons.error);
  return Array.isArray(lessons.data) && lessons.data.length > 0;
}

/** One of the two moves a teacher makes, in the teacher's own name: the database refuses any other. */
async function moveVersion(supabase: SupabaseClient, versionId: string, userId: string, to: 'submitted' | 'draft'): Promise<CurriculumOutcome> {
  const what = to === 'submitted' ? 'sending a version for review' : 'returning a version to draft';
  // The reason is kept on the record of the version, where staff read English.
  const reason = to === 'submitted' ? 'Submitted for review' : 'Returned to draft';
  const { data, error } = await supabase.rpc('set_course_version_status', {
    p_version_id: versionId,
    p_new_status: to,
    p_actor_id: userId,
    p_reason: reason,
  }).then((r) => r, unanswered);
  if (error) return refusedBy(what, error);
  // The function answers the version as it now is. One that is somewhere else is not what was asked for.
  const row = rowOf(Array.isArray(data) ? data[0] : data);
  if (row.version_status !== to) return unsure(what);
  return { ok: true, note: to === 'submitted' ? 'submitted' : 'reopened' };
}

/** A draft, sent for review. */
export async function submitVersion(supabase: SupabaseClient, raw: unknown, userId: string): Promise<CurriculumOutcome> {
  const checked = checkVersion(raw);
  if (!checked.ok) return checked;
  const lesson = await hasLesson(supabase, checked.value.versionId);
  if (typeof lesson !== 'boolean') return lesson;
  if (!lesson) return { ok: false, code: 'empty' };
  return moveVersion(supabase, checked.value.versionId, userId, 'submitted');
}

/** A rejected version, made a draft again. Nothing else returns to draft: the database has no way back from review. */
export async function reopenVersion(supabase: SupabaseClient, raw: unknown, userId: string): Promise<CurriculumOutcome> {
  const checked = checkVersion(raw);
  if (!checked.ok) return checked;
  return moveVersion(supabase, checked.value.versionId, userId, 'draft');
}

/** A new draft, copied from a published version. The database answers the number it gave it. */
export async function startDraft(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkVersion(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('create_course_version_from', {
    p_source_version_id: checked.value.versionId,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a new draft', error);
  const number = Number(rowOf(Array.isArray(data) ? data[0] : data).version_number);
  if (!Number.isInteger(number) || number < 1) return unsure('a new draft');
  return { ok: true, note: 'newDraft', number };
}

/** A lesson's transcript, or its removal when what was sent says nothing. */
export async function saveTranscript(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkTranscript(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('save_lesson_transcript', {
    p_lesson_id: checked.value.lessonId,
    p_body: checked.value.text,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a transcript', error);
  if (data !== true) return unsure('a transcript');
  return { ok: true, note: checked.value.removes ? 'transcriptGone' : 'transcript' };
}

/** A source a lesson cites. */
export async function addSource(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkSource(raw);
  if (!checked.ok) return checked;
  const source = checked.value;
  const { data, error } = await supabase.rpc('add_content_source_for_lesson', {
    p_course_version_id: source.versionId,
    p_lesson_id: source.lessonId,
    p_source_type: source.kind,
    p_title: source.title,
    p_author_or_compiler: source.author,
    p_edition_or_version: source.edition,
    p_reference_locator: source.place,
    p_url: source.link,
    p_anchor: source.used,
    p_notes: source.notes,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a new source', error);
  if (typeof data !== 'string' || !data) return unsure('a new source');
  return { ok: true, note: 'source' };
}

/** A source taken off a draft. The database answers `false` for one that is not there. */
export async function removeSource(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkUnsource(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('remove_content_source', { p_source_id: checked.value.sourceId }).then((r) => r, unanswered);
  if (error) return refusedBy('removing a source', error);
  if (data === false) return { ok: false, code: 'gone' };
  if (data !== true) return unsure('removing a source');
  return { ok: true, note: 'sourceGone' };
}

/** Remove an uncited content row; a media-library master is never removed. */
export async function removeContent(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkRemoveContent(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('remove_draft_lesson_resource', {
    p_resource_id: checked.value.resourceId,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('removing lesson content', error);
  if (data === false) return { ok: false, code: 'gone' };
  if (data !== true) return unsure('removing lesson content');
  return { ok: true, note: 'removed' };
}

/** Remove a lesson only after all dependent material and history is cleared. */
export async function removeLesson(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkRemoveLesson(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('remove_draft_lesson', {
    p_lesson_id: checked.value.lessonId,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('removing a lesson', error);
  if (data === false) return { ok: false, code: 'gone' };
  if (data !== true) return unsure('removing a lesson');
  return { ok: true, note: 'removed' };
}

/** Remove a section only when it has no lessons. */
export async function removeSection(supabase: SupabaseClient, raw: unknown): Promise<CurriculumOutcome> {
  const checked = checkRemoveSection(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('remove_draft_section', {
    p_section_id: checked.value.sectionId,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('removing a section', error);
  if (data === false) return { ok: false, code: 'gone' };
  if (data !== true) return unsure('removing a section');
  return { ok: true, note: 'removed' };
}
