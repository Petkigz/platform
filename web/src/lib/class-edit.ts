import type { MessageKey } from './i18n/messages/en.ts';

// ---------------------------------------------------------------------------
// A teacher's dated classes for one course (`/teach/[courseId]/cohorts`):
// making a class, opening it for joining, closing it to new joiners,
// cancelling it, how many places it has, and the moment joining closes.
//
// Four things one script can ask for, and one set of names for what any of
// them can be refused with. Nothing here asks the database: this file reads
// what it answered. The page is written in the reader's language and says a
// refusal by its name; the database's own sentence goes to the server's log
// and no further.
// ---------------------------------------------------------------------------

type Row = Record<string, unknown>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const body = (raw: unknown): Row => (raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Row) : {});
const length = (value: string) => [...value].length;
const idOf = (value: unknown): string | null => (typeof value === 'string' && UUID.test(value) ? value.toLowerCase() : null);
const blank = (value: unknown) => value === undefined || value === null || value === '';

// ---------------------------------------------------------------------------
// What the page and the database both have a fixed list of
// ---------------------------------------------------------------------------

/** The four states a class can be in. A test holds this to the table's own list. */
export const CLASS_STATUSES = ['draft', 'open', 'closed', 'cancelled'] as const;
export type ClassStatus = (typeof CLASS_STATUSES)[number];

export function isClassStatus(value: unknown): value is ClassStatus {
  return typeof value === 'string' && (CLASS_STATUSES as readonly string[]).includes(value);
}

/** Where a teacher can move a class to. None of the three can be undone. */
export const CLASS_MOVES = ['open', 'closed', 'cancelled'] as const;
export type ClassMove = (typeof CLASS_MOVES)[number];

/**
 * What a class can be moved to from where it is, as `set_cohort_status()`
 * has it: only forwards. A draft is opened or cancelled; an open class is
 * closed to new joiners or cancelled; a closed or cancelled one stays so.
 */
export function classMovesFrom(status: ClassStatus | null): readonly ClassMove[] {
  if (status === 'draft') return ['open', 'cancelled'];
  if (status === 'open') return ['closed', 'cancelled'];
  return [];
}

/** Its places and its join date can be changed only while it could still take somebody. */
export const classIsSettable = (status: ClassStatus | null) => status === 'draft' || status === 'open';

// ---------------------------------------------------------------------------
// Names
// ---------------------------------------------------------------------------

/**
 * Everything any of the four can be refused with. `unsure` is not a refusal:
 * it is no answer, or one nobody could read, and the page says to look
 * before doing it again.
 */
export const CLASS_EDIT_REFUSALS = [
  'signedOut', 'notYours', 'gone', 'off', 'version', 'name', 'about', 'starts', 'ends', 'places', 'tooSmall', 'joinBy',
  'moved', 'late', 'refused', 'unsure',
] as const;
export type ClassEditRefusal = (typeof CLASS_EDIT_REFUSALS)[number];
export type ClassEditFailure = { ok: false; code: ClassEditRefusal };

/**
 * Five of the sixteen are what the teacher's course page already says for
 * the same thing, and are asked for there rather than copied.
 */
export const CLASS_EDIT_REFUSAL_KEY: Record<ClassEditRefusal, MessageKey> = {
  signedOut: 'tcrs.eSignedOut',
  notYours: 'tcrs.eNotYours',
  gone: 'tcrs.eGone',
  off: 'tcls.eOff',
  version: 'tcls.eVersion',
  name: 'tcls.eName',
  about: 'tcls.eAbout',
  starts: 'tcls.eStarts',
  ends: 'tcls.eEnds',
  places: 'tcls.ePlaces',
  tooSmall: 'tcls.eTooSmall',
  joinBy: 'tcls.eJoinBy',
  moved: 'tcls.eMoved',
  late: 'tcls.eLate',
  refused: 'tcrs.eRefused',
  unsure: 'tcrs.eUnsure',
};

/** What was done. */
export const CLASS_EDIT_NOTES = ['made', 'opened', 'closed', 'cancelled', 'size', 'window'] as const;
export type ClassEditNote = (typeof CLASS_EDIT_NOTES)[number];

export const CLASS_EDIT_NOTE_KEY: Record<ClassEditNote, MessageKey> = {
  made: 'tcls.nMade',
  opened: 'tcls.nOpened',
  closed: 'tcls.nClosed',
  cancelled: 'tcls.nCancelled',
  size: 'tcls.nSize',
  window: 'tcls.nWindow',
};

/** The name for each of the three moves, once it is made. */
export const CLASS_MOVE_NOTE: Record<ClassMove, ClassEditNote> = { open: 'opened', closed: 'closed', cancelled: 'cancelled' };

export type ClassEditDone = { ok: true; note: ClassEditNote };
export type ClassEditOutcome = ClassEditDone | ClassEditFailure;

export function classEditStatusOf(code: ClassEditRefusal): number {
  if (code === 'signedOut') return 401;
  if (code === 'notYours') return 403;
  if (code === 'gone') return 404;
  if (code === 'off' || code === 'version' || code === 'tooSmall' || code === 'moved' || code === 'late') return 409;
  if (code === 'unsure') return 502;
  return 422;
}

// ---------------------------------------------------------------------------
// Checked before anybody is asked
// ---------------------------------------------------------------------------

/** The name of a class and the words about it: the table's own limits. */
export const CLASS_NAME_MAX = 120;
export const CLASS_ABOUT_MAX = 2000;
/** The column is an `integer`; a number past this is not a number of places. */
export const CLASS_PLACES_MAX = 2_147_483_647;

type Checked<T> = { ok: true; value: T } | ClassEditFailure;
const refused: ClassEditFailure = { ok: false, code: 'refused' };

/** A moment somebody sent, or `null` when it is not one. */
function momentOf(value: unknown): Date | null {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const when = new Date(value);
  return Number.isFinite(when.getTime()) ? when : null;
}

/**
 * Where each script's ten digits begin, for the scripts the site is written
 * in: a number keyboard on a phone set to Persian types ۱۲, and that is
 * twelve.
 */
const DIGIT_ZEROS = [0x0660, 0x06f0, 0x0966, 0x09e6, 0x0be6, 0x0e50, 0xff10];

/** A number typed in any of those digits, in the digits a program reads. */
export function plainDigits(value: string): string {
  return [...value].map((character) => {
    const point = character.codePointAt(0) ?? 0;
    const zero = DIGIT_ZEROS.find((start) => point >= start && point <= start + 9);
    return zero === undefined ? character : String(point - zero);
  }).join('');
}

/**
 * How many places, from what a form or a script handed over. Empty is an
 * answer: no limit. A fraction, zero, a negative and a number written any
 * way but in digits are refused and not rounded.
 */
function placesOf(value: unknown): number | null | undefined {
  if (blank(value)) return null;
  if (typeof value === 'string' && value.trim() === '') return null;
  const typed = typeof value === 'string' ? plainDigits(value.trim()) : '';
  const places = typeof value === 'number' ? value : /^[0-9]{1,10}$/u.test(typed) ? Number(typed) : Number.NaN;
  return Number.isInteger(places) && places >= 1 && places <= CLASS_PLACES_MAX ? places : undefined;
}

export type NewClass = {
  courseId: string;
  versionId: string;
  name: string;
  about: string | null;
  startsAt: string;
  endsAt: string | null;
  places: number | null;
  /** `null`: joining closes when the class starts. */
  joinBy: string | null;
};

/**
 * A new class. It starts later than now, ends after it starts if it ends at
 * all, and joining closes later than now and no later than its end. `now`
 * is handed in so that a test can say what time it is.
 */
export function checkNewClass(raw: unknown, now: Date = new Date()): Checked<NewClass> {
  const row = body(raw);
  const courseId = idOf(row.courseId);
  const versionId = idOf(row.versionId);
  if (!courseId || !versionId) return refused;
  if (!blank(row.about) && typeof row.about !== 'string') return refused;

  const name = typeof row.name === 'string' ? row.name.trim() : '';
  if (length(name) < 1 || length(name) > CLASS_NAME_MAX) return { ok: false, code: 'name' };
  const about = typeof row.about === 'string' ? row.about.trim() : '';
  if (length(about) > CLASS_ABOUT_MAX) return { ok: false, code: 'about' };

  const starts = momentOf(row.startsAt);
  if (!starts || starts.getTime() <= now.getTime()) return { ok: false, code: 'starts' };

  let ends: Date | null = null;
  if (!blank(row.endsAt)) {
    ends = momentOf(row.endsAt);
    if (!ends || ends.getTime() <= starts.getTime()) return { ok: false, code: 'ends' };
  }

  const places = placesOf(row.places);
  if (places === undefined) return { ok: false, code: 'places' };

  let joinBy: Date | null = null;
  if (!blank(row.joinBy)) {
    joinBy = momentOf(row.joinBy);
    if (!joinBy || joinBy.getTime() <= now.getTime() || (ends && joinBy.getTime() > ends.getTime())) return { ok: false, code: 'joinBy' };
  }

  return {
    ok: true,
    value: {
      courseId,
      versionId,
      name,
      about: about || null,
      startsAt: starts.toISOString(),
      endsAt: ends ? ends.toISOString() : null,
      places,
      joinBy: joinBy ? joinBy.toISOString() : null,
    },
  };
}

/** One of the three moves, for a class. */
export function checkClassMove(raw: unknown): Checked<{ classId: string; to: ClassMove }> {
  const row = body(raw);
  const classId = idOf(row.classId);
  const to = CLASS_MOVES.find((move) => move === row.to);
  if (!classId || !to) return refused;
  return { ok: true, value: { classId, to } };
}

/**
 * The moment joining closes, moved. There is no "back to the default": the
 * database takes a moment, and whether it is after the end of the class is
 * the database's to say, because only it knows the end as it is now.
 */
export function checkClassWindow(raw: unknown, now: Date = new Date()): Checked<{ classId: string; joinBy: string }> {
  const row = body(raw);
  const classId = idOf(row.classId);
  if (!classId) return refused;
  const joinBy = momentOf(row.joinBy);
  if (!joinBy || joinBy.getTime() <= now.getTime()) return { ok: false, code: 'joinBy' };
  return { ok: true, value: { classId, joinBy: joinBy.toISOString() } };
}

/** How many places a class has. `null` is no limit. */
export function checkClassSize(raw: unknown): Checked<{ classId: string; places: number | null }> {
  const row = body(raw);
  const classId = idOf(row.classId);
  if (!classId) return refused;
  const places = placesOf(row.places);
  if (places === undefined) return { ok: false, code: 'places' };
  return { ok: true, value: { classId, places } };
}

// ---------------------------------------------------------------------------
// What the database said, as a name
// ---------------------------------------------------------------------------

/**
 * A test reads the migrations and fails if `create_cohort()`,
 * `set_cohort_status()`, `set_cohort_join_window()` or
 * `set_cohort_capacity()` raises a sentence that is not listed there with
 * its name.
 */
export function classEditRefusalOf(error: { message?: string | null; state?: string | null } | null | undefined): ClassEditFailure {
  const state = String(error?.state ?? '');
  // No state, or a connection that failed: not an answer from the database at all.
  if (state === '' || state.startsWith('08')) return { ok: false, code: 'unsure' };
  // PostgREST's own refusals of a session: the token ran out or was not read.
  if (/^PGRST30\d$/u.test(state)) return { ok: false, code: 'signedOut' };
  const said = String(error?.message ?? '');
  const is = (pattern: RegExp) => pattern.test(said);

  if (is(/^sign in to (?:open|change) a cohort$/u)) return { ok: false, code: 'signedOut' };
  if (is(/^only the course author can open a cohort for this course$/u)) return { ok: false, code: 'notYours' };
  if (is(/^only the teacher who opened this cohort can change it$/u)) return { ok: false, code: 'notYours' };

  if (is(/^(?:course|cohort) not found$/u)) return { ok: false, code: 'gone' };
  // The version the page offered is not this course's any more: the page was drawn before something changed.
  if (is(/^course version not found$/u)) return { ok: false, code: 'gone' };

  if (is(/^cohorts are not enabled \(learning\.cohorts is off\)$/u)) return { ok: false, code: 'off' };
  if (is(/^a cohort needs an active course$/u)) return { ok: false, code: 'version' };
  if (is(/^a cohort needs a published course version$/u)) return { ok: false, code: 'version' };
  if (is(/^a cohort needs an active course and a published course version$/u)) return { ok: false, code: 'version' };

  if (is(/^a cohort needs a start date$/u)) return { ok: false, code: 'starts' };
  if (is(/^a cohort must start now or later$/u)) return { ok: false, code: 'starts' };
  if (is(/^a cohort must end after it starts$/u)) return { ok: false, code: 'ends' };
  if (is(/^capacity must be at least one$/u)) return { ok: false, code: 'places' };
  if (is(/^this class already has \d+ learners?, so its limit cannot go below that$/u)) return { ok: false, code: 'tooSmall' };

  if (is(/^the join window must close later than now(?:; leave it blank to close it when the cohort starts)?$/u)) return { ok: false, code: 'joinBy' };
  if (is(/^the join window cannot close after the cohort ends$/u)) return { ok: false, code: 'joinBy' };
  if (is(/^choose when the cohort stops accepting joiners$/u)) return { ok: false, code: 'joinBy' };

  // Asked of a class that has moved on since the page was drawn.
  if (is(/^a cohort cannot move from \S+ to \S+$/u)) return { ok: false, code: 'moved' };
  if (is(/^a \S+ cohort is not accepting joiners, so its (?:window cannot move|size cannot change)$/u)) return { ok: false, code: 'moved' };
  if (is(/^this cohort was due to start already; open a new one$/u)) return { ok: false, code: 'late' };
  if (is(/^this cohort was due to end already$/u)) return { ok: false, code: 'late' };
  // A state no form of the page sends.
  if (is(/^unknown cohort status$/u)) return { ok: false, code: 'refused' };

  // A constraint says which it is by its own name, in the database's words.
  if (state === '23514' && is(/"cohorts_title_check"/u)) return { ok: false, code: 'name' };
  if (state === '23514' && is(/"cohorts_description_check"/u)) return { ok: false, code: 'about' };
  if (state === '23514' && is(/"cohorts_capacity_check"/u)) return { ok: false, code: 'places' };
  if (state === '23514' && is(/"cohorts_dates_agree"/u)) return { ok: false, code: 'ends' };
  if (state === '23514' && is(/"cohorts_join_window_fits_the_class"/u)) return { ok: false, code: 'joinBy' };
  // The version is not this course's: the same as the function's own "not found".
  if (state === '23503') return { ok: false, code: 'gone' };
  // A grant or a policy: the caller may not do this at all.
  if (state === '42501') return { ok: false, code: 'notYours' };
  return { ok: false, code: 'refused' };
}

/**
 * What the script makes of a reply. Done is a 2xx that says `ok: true` and
 * names what was done. A refusal is a name this file knows. Anything else (a
 * gateway's page, a reply with no name, a 2xx that does not say it was done)
 * is `unsure`: nobody can tell the reader whether it was saved.
 */
export function classEditOutcomeOf(status: number, json: unknown): ClassEditOutcome {
  const reply = body(json);
  if (status >= 200 && status < 300) {
    const note = CLASS_EDIT_NOTES.find((name) => name === reply.note);
    if (reply.ok !== true || !note) return { ok: false, code: 'unsure' };
    return { ok: true, note };
  }
  const code = CLASS_EDIT_REFUSALS.find((name) => name === reply.code);
  if (!code || reply.ok !== false) return { ok: false, code: 'unsure' };
  return { ok: false, code };
}

// ---------------------------------------------------------------------------
// What the page draws
// ---------------------------------------------------------------------------

/** When joining closes, as one of three things to say. */
export type JoinWindow = 'closed' | 'atStart' | 'at';

/**
 * Whether joining has closed, closes when the class starts (the default: the
 * two moments are within a minute), or closes at a moment of its own. A
 * moment that cannot be read is said to have closed: nobody is told a door
 * is open on the strength of a date nobody could read.
 */
export function joinWindowOf(row: { startsAt: string; joinClosesAt: string }, now: Date): JoinWindow {
  const closes = new Date(row.joinClosesAt).getTime();
  if (!Number.isFinite(closes) || now.getTime() > closes) return 'closed';
  const starts = new Date(row.startsAt).getTime();
  return Number.isFinite(starts) && Math.abs(closes - starts) < 60_000 ? 'atStart' : 'at';
}

/**
 * What is said of joining for a class in a given state, or `null` for
 * nothing. A class that has not opened or is open says what its dates say.
 * A class closed to new joiners has closed whatever its dates say: before
 * 2026-11-30 one that was closed early still read "registration closes"
 * with a day in the future. A cancelled class says nothing about joining,
 * and neither does one in a state this page has no word for: "registration
 * closes when the class starts" is not true of a class that will not start.
 */
export function joinWindowShown(status: ClassStatus | null, window: JoinWindow): JoinWindow | null {
  if (status === 'closed') return 'closed';
  if (status === 'draft' || status === 'open') return window;
  return null;
}

/** One class as the page hands it to the script: what it is, and the counts when they could be read. */
export type ClassCard = {
  id: string;
  name: string;
  about: string | null;
  /** `null`: a state this page has no word for. Nothing is offered for it. */
  status: ClassStatus | null;
  /** `null`: the version could not be read, or is not one of this course's. */
  versionNumber: number | null;
  startsAt: string;
  endsAt: string | null;
  joinClosesAt: string;
  /** `null`: nothing is said of joining (see `joinWindowShown`). */
  window: JoinWindow | null;
  places: number | null;
  /** In the class now, and those who have left. `null`: the count could not be read. */
  active: number | null;
  left: number | null;
};

// ---------------------------------------------------------------------------
// The words the script is handed
// ---------------------------------------------------------------------------

/**
 * A class's four states already have names on the learner's page
 * (`course.cohortStatus…`); a teacher reads the same four.
 */
const STATUS_KEY: Record<ClassStatus, MessageKey> = {
  draft: 'course.cohortStatusDraft',
  open: 'course.cohortStatusOpen',
  closed: 'course.cohortStatusClosed',
  cancelled: 'course.cohortStatusCancelled',
};

/**
 * Everything the list of classes says, already in the reader's language.
 * Sentences with a gap keep it (`{number}`, `{count}`, `{date}`): the script
 * fills it, a number in the reader's digits and a moment on the reader's
 * own clock.
 */
export type ClassEditWords = {
  /** The language the words are in: a number and a moment are written its way. */
  code: string;
  off: string;
  saving: string;
  form: {
    title: string;
    lede: string;
    version: string;
    /** `{number}` */
    versionOption: string;
    noPublished: string;
    name: string;
    about: string;
    starts: string;
    ends: string;
    endsHint: string;
    places: string;
    placesHint: string;
    joinBy: string;
    joinByHint: string;
    clock: string;
    create: string;
  };
  none: string;
  statuses: Record<ClassStatus, string>;
  /** `{number}` */
  version: string;
  /** `{date}` */
  starts: string;
  /** `{date}` */
  ends: string;
  noEnd: string;
  window: { closed: string; atStart: string; /** `{date}` */ at: string };
  /** `{count}` */
  members: string;
  /** `{count}` */
  left: string;
  /** `{count}` */
  limit: string;
  noLimit: string;
  countUnread: string;
  toRoster: string;
  moves: Record<ClassMove, string>;
  /** What is asked before a move that cannot be undone. Opening can be followed by closing, so it is not asked about. */
  sure: Record<Exclude<ClassMove, 'open'>, string>;
  keep: string;
  size: { label: string; save: string; hint: string };
  joinBy: { label: string; save: string; hint: string };
  notes: Record<ClassEditNote, string>;
  refusals: Record<ClassEditRefusal, string>;
};

/** The limits a refusal names, for each refusal that names one. */
const LIMITS: Partial<Record<ClassEditRefusal, number>> = { name: CLASS_NAME_MAX, about: CLASS_ABOUT_MAX };

const each = <K extends string>(names: readonly K[], say: (name: K) => string) =>
  Object.fromEntries(names.map((name) => [name, say(name)])) as Record<K, string>;

/** The words of the list of classes, from a translator. `number` writes a figure in the reader's digits. */
export function classEditWords(code: string, t: (key: MessageKey, vars?: Record<string, string | number>) => string, number: (value: number) => string): ClassEditWords {
  return {
    code,
    off: t('tcls.off'),
    saving: t('tcrs.saving'),
    form: {
      title: t('tcls.newTitle'),
      lede: t('tcls.newLede'),
      version: t('tcls.fVersion'),
      versionOption: t('tcrs.version'),
      noPublished: t('tcls.noPublished'),
      name: t('tcls.fName'),
      about: t('tcls.fAbout'),
      starts: t('tcls.fStarts'),
      ends: t('tcls.fEnds'),
      endsHint: t('tcls.fEndsHint'),
      places: t('tcls.fPlaces'),
      placesHint: t('tcls.fPlacesHint'),
      joinBy: t('tcls.fJoinBy'),
      joinByHint: t('tcls.fJoinByHint'),
      clock: t('tcls.clock'),
      create: t('tcls.create'),
    },
    none: t('tcls.none'),
    statuses: each(CLASS_STATUSES, (name) => t(STATUS_KEY[name])),
    version: t('tcrs.version'),
    starts: t('course.cohortStarts'),
    ends: t('course.cohortEnds'),
    noEnd: t('cparts.classNoEnd'),
    window: { closed: t('cparts.regClosed'), atStart: t('cparts.regAtStart'), at: t('cparts.regCloses') },
    members: t('tcls.members'),
    left: t('tcls.left'),
    limit: t('cparts.classLimit'),
    noLimit: t('cparts.classNoLimit'),
    countUnread: t('tcls.countUnread'),
    toRoster: t('tcls.toRoster'),
    moves: { open: t('tcls.open'), closed: t('tcls.close'), cancelled: t('tcls.cancel') },
    sure: { closed: t('tcls.closeSure'), cancelled: t('tcls.cancelSure') },
    keep: t('tcls.keep'),
    size: { label: t('tcls.fPlaces'), save: t('tcls.sizeSave'), hint: t('tcls.sizeHint') },
    joinBy: { label: t('tcls.fJoinBy'), save: t('tcls.windowSave'), hint: t('tcls.windowHint') },
    notes: each(CLASS_EDIT_NOTES, (name) => t(CLASS_EDIT_NOTE_KEY[name])),
    refusals: each(CLASS_EDIT_REFUSALS, (name) => {
      const max = LIMITS[name];
      return t(CLASS_EDIT_REFUSAL_KEY[name], max === undefined ? undefined : { max: number(max) });
    }),
  };
}
