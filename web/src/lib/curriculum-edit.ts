import type { MessageKey } from './i18n/messages/en.ts';

// ---------------------------------------------------------------------------
// The curriculum on a teacher's course page (`/teach/[courseId]`): sections,
// the lessons in them, what a lesson holds, the order of all three, a
// lesson's transcript and its sources, and the three things that move a
// version (send it for review, return a rejected one to draft, start a new
// draft from a published one).
//
// Eighteen things one script can write, and one set of names for what any of
// them can be refused with. Nothing here asks the database: this file reads
// what it answered. The page is written in the reader's language and says a
// refusal by its name; the database's own sentence goes to the server's log
// and no further.
// ---------------------------------------------------------------------------

type Row = Record<string, unknown>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const body = (raw: unknown): Row => (raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Row) : {});
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const length = (value: string) => [...value].length;
const idOf = (value: unknown): string | null => (typeof value === 'string' && UUID.test(value) ? value.toLowerCase() : null);

// ---------------------------------------------------------------------------
// What the page and the database both have a fixed list of
// ---------------------------------------------------------------------------

/** The six states a version can be in. A test holds this to the database's own list. */
export const VERSION_STATUSES = ['draft', 'submitted', 'approved', 'published', 'retired', 'rejected'] as const;
export type KnownStatus = (typeof VERSION_STATUSES)[number];

export function isVersionStatus(value: unknown): value is KnownStatus {
  return typeof value === 'string' && (VERSION_STATUSES as readonly string[]).includes(value);
}

/** The states that are not a draft, each with its own sentence for why nothing can be changed. */
export type LockedStatus = Exclude<KnownStatus, 'draft'>;

/** What a lesson can hold. The same seven as `RESOURCE_TYPES` in `authoring.ts`, which a test holds equal. */
export const CONTENT_KINDS = ['video', 'audio', 'document', 'worksheet', 'link', 'quiz', 'other'] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];
/** Library assets currently have a learner delivery path only for audio and video renditions. */
export const MEDIA_CONTENT_KINDS = ['video', 'audio'] as const;
export type MediaContentKind = (typeof MEDIA_CONTENT_KINDS)[number];

/** Who a content is opened by, of the two a teacher may choose between. */
export const CONTENT_ACCESS = ['enrolled', 'public_preview'] as const;
export type ContentAccess = (typeof CONTENT_ACCESS)[number];

/** The ten kinds of source. The same as `SOURCE_TYPES` in `provenance.ts`, which a test holds equal. */
export const SOURCE_KINDS = [
  'quran', 'hadith', 'tafsir', 'fiqh_reference', 'book', 'article', 'lecture', 'fatwa', 'manuscript', 'other',
] as const;
export type SourceKind = (typeof SOURCE_KINDS)[number];

export const MOVABLE = ['section', 'lesson', 'content'] as const;
export type Movable = (typeof MOVABLE)[number];

const one = <T extends string>(list: readonly T[], value: unknown): T | null =>
  typeof value === 'string' && (list as readonly string[]).includes(value) ? (value as T) : null;

// ---------------------------------------------------------------------------
// Names
// ---------------------------------------------------------------------------

/**
 * Everything any curriculum write can be refused with. `unsure` is not a
 * refusal: it is no answer, or one nobody could read, and the page says to
 * look before doing it again.
 */
export const CURRICULUM_REFUSALS = [
  'signedOut', 'notYours', 'gone', 'locked', 'moved', 'title', 'name', 'link', 'asset', 'sourceTitle', 'sourceLink', 'transcript',
  'edge', 'empty', 'draftOpen', 'retired', 'dependent', 'refused', 'unsure',
] as const;
export type CurriculumRefusal = (typeof CURRICULUM_REFUSALS)[number];
export type CurriculumFailure = { ok: false; code: CurriculumRefusal };

export const CURRICULUM_REFUSAL_KEY: Record<CurriculumRefusal, MessageKey> = {
  signedOut: 'tcur.eSignedOut',
  notYours: 'tcur.eNotYours',
  gone: 'tcur.eGone',
  locked: 'tcur.eLocked',
  moved: 'tcur.eMoved',
  title: 'tcur.eTitle',
  name: 'tcur.eName',
  link: 'tcur.eLink',
  asset: 'tcur.eAsset',
  sourceTitle: 'tcur.eSourceTitle',
  sourceLink: 'tcur.eSourceLink',
  transcript: 'tcur.eTranscript',
  edge: 'tcur.eEdge',
  empty: 'tcur.eEmpty',
  draftOpen: 'tcur.eDraftOpen',
  retired: 'tcur.eRetired',
  dependent: 'tcur.eDependent',
  refused: 'tcur.eRefused',
  unsure: 'tcur.eUnsure',
};

/** What was done. `same` is "it already said this": asked, answered, and nothing to change. */
export const CURRICULUM_NOTES = [
  'section', 'lesson', 'previewOn', 'previewOff', 'same', 'content', 'moved', 'submitted', 'reopened', 'newDraft',
  'transcript', 'transcriptGone', 'source', 'sourceGone', 'updated', 'removed',
] as const;
export type CurriculumNote = (typeof CURRICULUM_NOTES)[number];

export const CURRICULUM_NOTE_KEY: Record<CurriculumNote, MessageKey> = {
  section: 'tcur.nSection',
  lesson: 'tcur.nLesson',
  previewOn: 'tcur.nPreviewOn',
  previewOff: 'tcur.nPreviewOff',
  same: 'tcur.nSame',
  content: 'tcur.nContent',
  moved: 'tcur.nMoved',
  submitted: 'tcur.nSubmitted',
  reopened: 'tcur.nReopened',
  newDraft: 'tcur.nNewDraft',
  transcript: 'tcur.nTranscript',
  transcriptGone: 'tcur.nTranscriptGone',
  source: 'tcur.nSource',
  sourceGone: 'tcur.nSourceGone',
  updated: 'tcur.nUpdated',
  removed: 'tcur.nRemoved',
};

/** What the script is told when its request was carried out. A new draft says the number it was given. */
export type CurriculumDone =
  | { ok: true; note: Exclude<CurriculumNote, 'newDraft'> }
  | { ok: true; note: 'newDraft'; number: number };
export type CurriculumOutcome = CurriculumDone | CurriculumFailure;

export function curriculumStatusOf(code: CurriculumRefusal): number {
  if (code === 'signedOut') return 401;
  if (code === 'notYours') return 403;
  if (code === 'gone') return 404;
  if (code === 'locked' || code === 'moved' || code === 'asset' || code === 'edge' || code === 'empty' || code === 'draftOpen' || code === 'retired' || code === 'dependent') return 409;
  if (code === 'unsure') return 502;
  return 422;
}

// ---------------------------------------------------------------------------
// Checked before anybody is asked
// ---------------------------------------------------------------------------

/**
 * The title of a section or a lesson. This limit is the site's and not the
 * database's, which asks only that a title says something: a longer one sent
 * to the database's own address is kept whole.
 */
export const TITLE_MAX = 120;
/** The name of a content. The site's limit too. */
export const NAME_MAX = 200;
/** A transcript: the database's own limit (`save_lesson_transcript()` and the table both hold it). */
export const TRANSCRIPT_MAX = 100_000;
/** A source's title, and its author, its edition and where the lesson uses it. The site's limits. */
export const SOURCE_TITLE_MAX = 300;
export const SOURCE_FIELD_MAX = 300;
export const SOURCE_PLACE_MAX = 500;
export const SOURCE_NOTES_MAX = 2000;
/** A link longer than this did not come from somebody pasting an address. */
export const LINK_MAX = 2000;

/** The database's own rule for a source's link (`url ~ '^https://'`), and something after it. */
const HTTPS = /^https:\/\/\S+$/u;

type Checked<T> = { ok: true; value: T } | CurriculumFailure;
const refused: CurriculumFailure = { ok: false, code: 'refused' };

function titleOf(value: unknown): string | null {
  const title = text(value);
  return length(title) >= 1 && length(title) <= TITLE_MAX ? title : null;
}

/** A new section: the version it goes into and what it is called. */
export function checkSection(raw: unknown): Checked<{ versionId: string; title: string }> {
  const row = body(raw);
  const versionId = idOf(row.versionId);
  if (!versionId) return refused;
  const title = titleOf(row.title);
  if (!title) return { ok: false, code: 'title' };
  return { ok: true, value: { versionId, title } };
}

/** Rename an existing section in a draft. */
export function checkRenameSection(raw: unknown): Checked<{ sectionId: string; title: string }> {
  const row = body(raw);
  const sectionId = idOf(row.sectionId);
  if (!sectionId) return refused;
  const title = titleOf(row.title);
  if (!title) return { ok: false, code: 'title' };
  return { ok: true, value: { sectionId, title } };
}

/** A new lesson: the section it goes into, what it is called, and whether anybody may open it without enrolling. */
export function checkLesson(raw: unknown): Checked<{ sectionId: string; title: string; isPreview: boolean }> {
  const row = body(raw);
  const sectionId = idOf(row.sectionId);
  if (!sectionId || (row.isPreview !== undefined && typeof row.isPreview !== 'boolean')) return refused;
  const title = titleOf(row.title);
  if (!title) return { ok: false, code: 'title' };
  return { ok: true, value: { sectionId, title, isPreview: row.isPreview === true } };
}

/** Rename an existing lesson in a draft. */
export function checkRenameLesson(raw: unknown): Checked<{ lessonId: string; title: string }> {
  const row = body(raw);
  const lessonId = idOf(row.lessonId);
  if (!lessonId) return refused;
  const title = titleOf(row.title);
  if (!title) return { ok: false, code: 'title' };
  return { ok: true, value: { lessonId, title } };
}

/** Whether a lesson is a free preview. */
export function checkPreview(raw: unknown): Checked<{ lessonId: string; isPreview: boolean }> {
  const row = body(raw);
  const lessonId = idOf(row.lessonId);
  if (!lessonId || typeof row.isPreview !== 'boolean') return refused;
  return { ok: true, value: { lessonId, isPreview: row.isPreview } };
}

export type ContentInput = { lessonId: string; kind: ContentKind; name: string; link: string; access: ContentAccess };

/**
 * Something a lesson holds: a kind, the name a learner sees, a link, and who
 * may open it. A file cannot be handed over here, so there is no content
 * without a link, and the link is https as the database asks.
 */
export function checkContent(raw: unknown): Checked<ContentInput> {
  const row = body(raw);
  const lessonId = idOf(row.lessonId);
  const kind = one(CONTENT_KINDS, row.kind);
  const access = row.access === undefined ? 'enrolled' : one(CONTENT_ACCESS, row.access);
  if (!lessonId || !kind || !access) return refused;
  const name = text(row.name);
  if (length(name) < 1 || length(name) > NAME_MAX) return { ok: false, code: 'name' };
  const link = text(row.link);
  if (!HTTPS.test(link) || length(link) > LINK_MAX) return { ok: false, code: 'link' };
  return { ok: true, value: { lessonId, kind, name, link, access } };
}

export type LibraryContentInput = {
  lessonId: string;
  assetId: string;
  kind: MediaContentKind;
  name: string;
  access: ContentAccess;
};

/** A verified library asset. Only media kinds with a learner rendition path are offered. */
export function checkLibraryContent(raw: unknown): Checked<LibraryContentInput> {
  const row = body(raw);
  const lessonId = idOf(row.lessonId);
  const assetId = idOf(row.assetId);
  const kind = one(MEDIA_CONTENT_KINDS, row.kind);
  const access = row.access === undefined ? 'enrolled' : one(CONTENT_ACCESS, row.access);
  if (!lessonId || !assetId || !kind || !access) return refused;
  const name = text(row.name);
  if (length(name) < 1 || length(name) > NAME_MAX) return { ok: false, code: 'name' };
  return { ok: true, value: { lessonId, assetId, kind, name, access } };
}

/** Edit the learner-visible name and, for an external item, its HTTPS URL. */
export function checkEditContent(raw: unknown): Checked<{ resourceId: string; name: string; link: string | null }> {
  const row = body(raw);
  const resourceId = idOf(row.resourceId);
  if (!resourceId || (row.link !== null && typeof row.link !== 'string')) return refused;
  const name = text(row.name);
  if (length(name) < 1 || length(name) > NAME_MAX) return { ok: false, code: 'name' };
  const link = row.link === null ? null : text(row.link);
  if (link !== null && (!HTTPS.test(link) || length(link) > LINK_MAX)) return { ok: false, code: 'link' };
  return { ok: true, value: { resourceId, name, link } };
}

/** One place up or one place down, for a section, a lesson or a content. */
export function checkMove(raw: unknown): Checked<{ what: Movable; id: string; direction: 'up' | 'down' }> {
  const row = body(raw);
  const what = one(MOVABLE, row.what);
  const id = idOf(row.id);
  const direction = one(['up', 'down'] as const, row.direction);
  if (!what || !id || !direction) return refused;
  return { ok: true, value: { what, id, direction } };
}

/** A draft section can be removed only after it is empty. */
export function checkRemoveSection(raw: unknown): Checked<{ sectionId: string }> {
  const sectionId = idOf(body(raw).sectionId);
  return sectionId ? { ok: true, value: { sectionId } } : refused;
}

/** A draft lesson can be removed only after its dependent content is gone. */
export function checkRemoveLesson(raw: unknown): Checked<{ lessonId: string }> {
  const lessonId = idOf(body(raw).lessonId);
  return lessonId ? { ok: true, value: { lessonId } } : refused;
}

/** One draft resource, with citations checked by the database before removal. */
export function checkRemoveContent(raw: unknown): Checked<{ resourceId: string }> {
  const resourceId = idOf(body(raw).resourceId);
  return resourceId ? { ok: true, value: { resourceId } } : refused;
}

/** A version, for the three things that move one. */
export function checkVersion(raw: unknown): Checked<{ versionId: string }> {
  const versionId = idOf(body(raw).versionId);
  return versionId ? { ok: true, value: { versionId } } : refused;
}

/**
 * A lesson's transcript. Empty is an answer: it removes the one that was
 * there. The limit counts what was sent, before it is trimmed, as the
 * database's does.
 */
export function checkTranscript(raw: unknown): Checked<{ lessonId: string; text: string; removes: boolean }> {
  const row = body(raw);
  const lessonId = idOf(row.lessonId);
  if (!lessonId || typeof row.text !== 'string') return refused;
  if (length(row.text) > TRANSCRIPT_MAX) return { ok: false, code: 'transcript' };
  return { ok: true, value: { lessonId, text: row.text, removes: row.text.trim() === '' } };
}

export type SourceInput = {
  versionId: string;
  lessonId: string;
  kind: SourceKind;
  title: string;
  author: string | null;
  edition: string | null;
  place: string | null;
  used: string | null;
  link: string | null;
  notes: string | null;
};

/**
 * A source a lesson cites. Only the title is asked for; the rest is whatever
 * the teacher knows. A field longer than the form allows did not come from
 * the form.
 */
export function checkSource(raw: unknown): Checked<SourceInput> {
  const row = body(raw);
  const versionId = idOf(row.versionId);
  const lessonId = idOf(row.lessonId);
  const kind = one(SOURCE_KINDS, row.kind);
  if (!versionId || !lessonId || !kind) return refused;
  const title = text(row.title);
  if (length(title) < 1 || length(title) > SOURCE_TITLE_MAX) return { ok: false, code: 'sourceTitle' };
  const optional = (value: unknown, max: number): string | null | undefined => {
    if (value === undefined || value === null) return null;
    if (typeof value !== 'string') return undefined;
    const said = value.trim();
    if (length(said) > max) return undefined;
    return said || null;
  };
  const author = optional(row.author, SOURCE_FIELD_MAX);
  const edition = optional(row.edition, SOURCE_FIELD_MAX);
  const place = optional(row.place, SOURCE_PLACE_MAX);
  const used = optional(row.used, SOURCE_FIELD_MAX);
  const notes = optional(row.notes, SOURCE_NOTES_MAX);
  const link = optional(row.link, LINK_MAX);
  if (author === undefined || edition === undefined || place === undefined || used === undefined || notes === undefined) return refused;
  if (link === undefined || (link !== null && !HTTPS.test(link))) return { ok: false, code: 'sourceLink' };
  return { ok: true, value: { versionId, lessonId, kind, title, author, edition, place, used, link, notes } };
}

/** A source to take off a draft. */
export function checkUnsource(raw: unknown): Checked<{ sourceId: string }> {
  const sourceId = idOf(body(raw).sourceId);
  return sourceId ? { ok: true, value: { sourceId } } : refused;
}

// ---------------------------------------------------------------------------
// What the database said, as a name
// ---------------------------------------------------------------------------

/** Where a version has to be for each of the two moves a teacher makes, as the database has it. */
const MOVED_FROM: Record<string, string> = { submitted: 'draft', draft: 'rejected' };

/**
 * A test reads the migrations and fails if `move_course_content()`,
 * `create_course_version_from()`, `set_lesson_preview()`,
 * `set_course_version_status()`, `add_lesson_resource()`,
 * `save_lesson_transcript()`, `add_content_source_for_lesson()`,
 * `remove_content_source()` or a draft curriculum writer raises a sentence
 * that is not listed there with its name. Existing add-section and add-lesson
 * writes are rows written to their tables, so what refuses those is a trigger,
 * a policy or a constraint: the two triggers' sentences are named here, and
 * the rest is read from the state.
 */
export function curriculumRefusalOf(error: { message?: string | null; state?: string | null } | null | undefined): CurriculumFailure {
  const state = String(error?.state ?? '');
  // No state, or a connection that failed: not an answer from the database at all.
  if (state === '' || state.startsWith('08')) return { ok: false, code: 'unsure' };
  // PostgREST's own refusals of a session: the token ran out or was not read.
  if (/^PGRST30\d$/u.test(state)) return { ok: false, code: 'signedOut' };
  const said = String(error?.message ?? '');
  const is = (pattern: RegExp) => pattern.test(said);

  if (is(/^sign in to (?:reorder course content|create a course version|change preview settings|add lesson content|edit a transcript|add a source|remove a source|edit draft course content|remove draft course content)$/u)) return { ok: false, code: 'signedOut' };

  if (is(/^only the course author may (?:reorder this content|create a version|change preview settings|add sources|remove sources|edit draft content|remove draft content)$/u)) return { ok: false, code: 'notYours' };
  if (is(/^only the author may add content to this lesson$/u)) return { ok: false, code: 'notYours' };
  // Said of a lesson that is not the caller's and of one that is not there: the database does not tell them apart.
  if (is(/^only the course author can edit this transcript$/u)) return { ok: false, code: 'notYours' };

  if (is(/^(?:section|lesson|resource) \S+ not found$/u)) return { ok: false, code: 'gone' };
  if (is(/^(?:course version not found|course version \S+ not found|published source version \S+ not found)$/u)) return { ok: false, code: 'gone' };
  // A lesson of another version: the page that sent it was drawn before something changed.
  if (is(/^the lesson must belong to this course version$/u)) return { ok: false, code: 'gone' };

  if (is(/^only draft course content can be (?:reordered|edited|removed)$/u)) return { ok: false, code: 'locked' };
  if (is(/^preview settings are locked with the course version \(D5\)$/u)) return { ok: false, code: 'locked' };
  if (is(/^only a draft transcript can be edited$/u)) return { ok: false, code: 'locked' };
  if (is(/^content provenance is locked with its course version; create a draft version$/u)) return { ok: false, code: 'locked' };
  if (is(/^cannot modify (?:sections|lessons|lesson resources) of course version \S+, which is \S+ and therefore locked \(D5\)$/u)) return { ok: false, code: 'locked' };

  // The version is not where the page showed it, unless it is exactly there: then it is the caller who may not.
  const transition = /^transition (\S+) -> (\S+) on course version \S+ is not permitted for actor \S+$/u.exec(said);
  if (transition) return { ok: false, code: MOVED_FROM[transition[2] ?? ''] === transition[1] ? 'notYours' : 'moved' };
  if (is(/^only a published or retired version can be copied$/u)) return { ok: false, code: 'moved' };

  if (is(/^content is already at the (?:start|end) of its list$/u)) return { ok: false, code: 'edge' };
  if (is(/^(?:section still contains lessons|lesson still has attached content, citations, transcript, assessments or learner records|lesson resource still has citations or saved learner positions)$/u)) return { ok: false, code: 'dependent' };
  if (is(/^course version \S+ has no lessons and cannot be (?:published|sent for review)$/u)) return { ok: false, code: 'empty' };
  if (is(/^this course already has a draft or a version in review$/u)) return { ok: false, code: 'draftOpen' };
  if (is(/^a retired course cannot receive a new version$/u)) return { ok: false, code: 'retired' };

  if (is(/^lesson content needs a name learners will see$/u)) return { ok: false, code: 'name' };
  if (is(/^a media-library resource cannot be changed to an external URL here$/u)) return { ok: false, code: 'asset' };
  if (is(/^media asset is not available for lesson use$/u)) return { ok: false, code: 'asset' };
  if (is(/^(?:section|lesson) title must be 1 to 120 characters$/u)) return { ok: false, code: 'title' };
  if (is(/^lesson content needs an HTTPS URL$/u)) return { ok: false, code: 'link' };
  if (is(/^lesson content must be served over https, got /u)) return { ok: false, code: 'link' };
  if (is(/^transcript must be at most 100000 characters$/u)) return { ok: false, code: 'transcript' };
  if (is(/^a source needs a title$/u)) return { ok: false, code: 'sourceTitle' };

  // A constraint says which it is by its own name, in the database's words.
  if (state === '23514' && is(/"(?:course_sections|lessons)_title_check"/u)) return { ok: false, code: 'title' };
  if (state === '23514' && is(/"content_sources_title_check"/u)) return { ok: false, code: 'sourceTitle' };
  if (state === '23514' && is(/"content_sources_url_check"/u)) return { ok: false, code: 'sourceLink' };
  // Two new drafts asked for in the same moment are given the same number, and the database keeps one.
  if (state === '23505' && is(/"course_versions_number_key"/u)) return { ok: false, code: 'draftOpen' };
  // The section a lesson was to go into, or the version a section was: no longer there.
  if (state === '23503') return { ok: false, code: 'gone' };
  // A grant or a policy: the caller may not do this at all.
  if (state === '42501') return { ok: false, code: 'notYours' };
  return { ok: false, code: 'refused' };
}

/**
 * Two things added to one list in the same moment are given the same place,
 * and the database keeps one. It says so by naming the constraint, and the
 * store asks once more before it answers.
 */
export function isPlaceTaken(error: { message?: string | null; code?: string | null } | null | undefined): boolean {
  return String(error?.code ?? '') === '23505' && /"(?:course_sections|lessons)_position_key"/u.test(String(error?.message ?? ''));
}

/**
 * What the script makes of a reply. Done is a 2xx that says `ok: true` and
 * names what was done. A refusal is a name this file knows. Anything else (a
 * gateway's page, a reply with no name, a 2xx that does not say it was done)
 * is `unsure`: nobody can tell the reader whether it was saved.
 */
export function curriculumOutcomeOf(status: number, json: unknown): CurriculumOutcome {
  const reply = body(json);
  if (status >= 200 && status < 300) {
    const note = CURRICULUM_NOTES.find((name) => name === reply.note);
    if (reply.ok !== true || !note) return { ok: false, code: 'unsure' };
    if (note === 'newDraft') {
      const number = reply.number;
      // Started, and the reply does not say which: the page is read again to find out.
      if (typeof number !== 'number' || !Number.isInteger(number) || number < 1) return { ok: false, code: 'unsure' };
      return { ok: true, note, number };
    }
    return { ok: true, note };
  }
  const code = CURRICULUM_REFUSALS.find((name) => name === reply.code);
  if (!code || reply.ok !== false) return { ok: false, code: 'unsure' };
  return { ok: false, code };
}

// ---------------------------------------------------------------------------
// The words the script is handed
// ---------------------------------------------------------------------------

/** A version's states already have names (`pcon.v…`); the builder asks for those and has no copy. */
const STATUS_KEY: Record<KnownStatus, MessageKey> = {
  draft: 'pcon.vDraft',
  submitted: 'pcon.vSubmitted',
  approved: 'pcon.vApproved',
  published: 'pcon.vPublished',
  retired: 'pcon.vRetired',
  rejected: 'pcon.vRejected',
};

const LOCKED_KEY: Record<LockedStatus, MessageKey> = {
  submitted: 'tcur.lockedSubmitted',
  approved: 'tcur.lockedApproved',
  published: 'tcur.lockedPublished',
  retired: 'tcur.lockedRetired',
  rejected: 'tcur.lockedRejected',
};

/**
 * The kinds of content and of source are the lesson page's own names, as the
 * word for a transcript is (`lesson.transcript`): the builder asks for them
 * from there and has no copy, so that a teacher and a learner read one word
 * for one thing.
 */
export const CONTENT_KIND_KEY: Record<ContentKind, MessageKey> = {
  video: 'lesson.typeVideo',
  audio: 'lesson.typeAudio',
  document: 'lesson.typeDocument',
  worksheet: 'lesson.typeWorksheet',
  link: 'lesson.typeLink',
  quiz: 'lesson.typeQuiz',
  other: 'lesson.typeOther',
};

export const SOURCE_KIND_KEY: Record<SourceKind, MessageKey> = {
  quran: 'lesson.sourceQuran',
  hadith: 'lesson.sourceHadith',
  tafsir: 'lesson.sourceTafsir',
  fiqh_reference: 'lesson.sourceFiqh',
  book: 'lesson.sourceBook',
  article: 'lesson.sourceArticle',
  lecture: 'lesson.sourceLecture',
  fatwa: 'lesson.sourceFatwa',
  manuscript: 'lesson.sourceManuscript',
  other: 'lesson.sourceOther',
};

/**
 * What a link has to begin with. It is a gap in the three sentences that say
 * so (`{scheme}`), so that it is typed here and by no translator.
 */
export const LINK_SCHEME = 'https://';

/**
 * Everything the curriculum says, already in the reader's language.
 * Sentences with a gap keep it (`{number}`, `{count}`, `{title}`): the
 * script fills it, a number in the reader's digits.
 */
export type CurriculumWords = {
  /** The language the words are in: a number is written its way. */
  code: string;
  title: string;
  version: string;
  statuses: Record<KnownStatus, string>;
  locked: Record<LockedStatus, string>;
  saving: string;
  newDraft: string;
  newDraftNote: string;
  submit: string;
  reopen: string;
  previewsOff: string;
  noSections: string;
  noLessons: string;
  moveUp: string;
  moveDown: string;
  freePreview: string;
  contents: string;
  noContent: string;
  see: string;
  edit: string;
  save: string;
  removeHint: string;
  kinds: Record<ContentKind, string>;
  openToAll: string;
  content: {
    add: string;
    kind: string;
    name: string;
    link: string;
    linkHint: string;
    source: string;
    external: string;
    library: string;
    mediaFile: string;
    noMedia: string;
    libraryUnread: string;
    libraryLoading: string;
    libraryRetry: string;
    who: string;
    enrolled: string;
    everyone: string;
  };
  cancel: string;
  lesson: { field: string; add: string };
  section: { field: string; add: string };
  transcript: { open: string; add: string; hint: string; save: string };
  sources: {
    count: string;
    lede: string;
    kinds: Record<SourceKind, string>;
    kind: string;
    name: string;
    author: string;
    edition: string;
    place: string;
    used: string;
    link: string;
    notes: string;
    add: string;
    remove: string;
    sure: string;
  };
  notes: Record<CurriculumNote, string>;
  refusals: Record<CurriculumRefusal, string>;
};

/** The limits a refusal names, for each refusal that names one. */
const LIMITS: Partial<Record<CurriculumRefusal, number>> = {
  title: TITLE_MAX,
  name: NAME_MAX,
  sourceTitle: SOURCE_TITLE_MAX,
  transcript: TRANSCRIPT_MAX,
};

const each = <K extends string>(names: readonly K[], say: (name: K) => string) =>
  Object.fromEntries(names.map((name) => [name, say(name)])) as Record<K, string>;

/** The words of the curriculum, from a translator. `number` writes a figure in the reader's digits. */
export function curriculumWords(code: string, t: (key: MessageKey, vars?: Record<string, string | number>) => string, number: (value: number) => string): CurriculumWords {
  return {
    code,
    title: t('tcur.title'),
    version: t('tcur.version'),
    statuses: each(VERSION_STATUSES, (name) => t(STATUS_KEY[name])),
    locked: each(VERSION_STATUSES.filter((name): name is LockedStatus => name !== 'draft'), (name) => t(LOCKED_KEY[name])),
    saving: t('tcur.saving'),
    newDraft: t('tcur.newDraft'),
    newDraftNote: t('tcur.newDraftNote'),
    submit: t('tcur.submit'),
    reopen: t('tcur.reopen'),
    previewsOff: t('tcur.previewsOff'),
    noSections: t('tcur.noSections'),
    noLessons: t('tcur.noLessons'),
    moveUp: t('tcur.moveUp'),
    moveDown: t('tcur.moveDown'),
    freePreview: t('tcur.freePreview'),
    contents: t('tcur.contents'),
    noContent: t('tcur.noContent'),
    see: t('tcur.see'),
    edit: t('tcur.edit'),
    save: t('action.save'),
    removeHint: t('tcur.removeHint'),
    kinds: each(CONTENT_KINDS, (name) => t(CONTENT_KIND_KEY[name])),
    openToAll: t('tcur.openToAll'),
    content: {
      add: t('tcur.addContent'),
      kind: t('tcur.cKind'),
      name: t('tcur.cName'),
      link: t('tcur.cLink'),
      linkHint: t('tcur.cLinkHint', { scheme: LINK_SCHEME }),
      source: t('tcur.cSource'),
      external: t('tcur.cExternal'),
      library: t('teach.lMedia'),
      mediaFile: t('tcur.cMediaFile'),
      noMedia: t('tcur.cNoMedia'),
      libraryUnread: t('tcur.cLibraryUnread'),
      libraryLoading: t('tcur.cLibraryLoading'),
      libraryRetry: t('player.tryAgain'),
      who: t('tcur.cWho'),
      enrolled: t('tcur.cEnrolled'),
      everyone: t('tcur.cPublic'),
    },
    cancel: t('tcur.cancel'),
    lesson: { field: t('tcur.lField'), add: t('tcur.lAdd') },
    section: { field: t('tcur.sField'), add: t('tcur.sAdd') },
    transcript: { open: t('lesson.transcript'), add: t('tcur.trAdd'), hint: t('tcur.trHint'), save: t('tcur.trSave') },
    sources: {
      count: t('tcur.srcCount'),
      lede: t('tcur.srcLede'),
      kinds: each(SOURCE_KINDS, (name) => t(SOURCE_KIND_KEY[name])),
      kind: t('tcur.srcKind'),
      name: t('tcur.srcName'),
      author: t('tcur.srcAuthor'),
      edition: t('tcur.srcEdition'),
      place: t('tcur.srcPlace'),
      used: t('tcur.srcUsed'),
      link: t('tcur.srcLink'),
      notes: t('tcur.srcNotes'),
      add: t('tcur.srcAdd'),
      remove: t('tcur.srcRemove'),
      sure: t('tcur.srcSure'),
    },
    notes: each(CURRICULUM_NOTES, (name) => t(CURRICULUM_NOTE_KEY[name])),
    refusals: each(CURRICULUM_REFUSALS, (name) => {
      if (name === 'link' || name === 'sourceLink') return t(CURRICULUM_REFUSAL_KEY[name], { scheme: LINK_SCHEME });
      const max = LIMITS[name];
      return t(CURRICULUM_REFUSAL_KEY[name], max === undefined ? undefined : { max: number(max) });
    }),
  };
}
