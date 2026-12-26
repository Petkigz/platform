import { plainDigits } from './class-edit.ts';
import { ASSIGNMENT_FEEDBACK_MAX, ASSIGNMENT_TEXT_MAX } from './course-assignments.ts';
import type { MessageKey } from './i18n/messages/en.ts';

// ---------------------------------------------------------------------------
// A teacher's assignments for one course (`/teach/[courseId]/assignments`):
// making one as a draft, changing the draft, opening it, closing it,
// cancelling it, whether marked work may be revised, and marking what a
// learner handed in.
//
// Five things one script can ask for, and one set of names for what any of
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
const blank = (value: unknown) => value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

// ---------------------------------------------------------------------------
// What the page and the database both have a fixed list of
// ---------------------------------------------------------------------------

/** The four states an assignment can be in. A test holds this to the table's own list. */
export const ASSIGNMENT_STATUSES = ['draft', 'open', 'closed', 'cancelled'] as const;
export type AssignmentStatus = (typeof ASSIGNMENT_STATUSES)[number];

export function isAssignmentStatus(value: unknown): value is AssignmentStatus {
  return typeof value === 'string' && (ASSIGNMENT_STATUSES as readonly string[]).includes(value);
}

/** Where a teacher can move an assignment to. None of the three can be undone. */
export const ASSIGNMENT_MOVES = ['open', 'closed', 'cancelled'] as const;
export type AssignmentMove = (typeof ASSIGNMENT_MOVES)[number];

/**
 * What an assignment can be moved to from where it is, as
 * `set_course_assignment_status()` has it: only forwards. A draft is opened
 * or cancelled; an open one stops taking work or is cancelled; a closed or
 * cancelled one stays so.
 */
export function assignmentMovesFrom(status: AssignmentStatus | null): readonly AssignmentMove[] {
  if (status === 'draft') return ['open', 'cancelled'];
  if (status === 'open') return ['closed', 'cancelled'];
  return [];
}

/** Whether marked work may be revised can be changed while the assignment could still take work. */
export const assignmentRuleIsSettable = (status: AssignmentStatus | null) => status === 'draft' || status === 'open';

/** The three states a piece of work can be in. A test holds this to the table's own list. */
export const WORK_STATUSES = ['draft', 'submitted', 'graded'] as const;
export type WorkStatus = (typeof WORK_STATUSES)[number];

export function isWorkStatus(value: unknown): value is WorkStatus {
  return typeof value === 'string' && (WORK_STATUSES as readonly string[]).includes(value);
}

// ---------------------------------------------------------------------------
// Names
// ---------------------------------------------------------------------------

/**
 * Everything any of the five can be refused with. `unsure` is not a refusal:
 * it is no answer, or one nobody could read, and the page says to look
 * before doing it again.
 */
export const ASSIGNMENT_EDIT_REFUSALS = [
  'signedOut', 'notYours', 'inactive', 'gone', 'off', 'classesOff', 'version', 'classShut', 'title', 'instructions', 'days', 'dueRange',
  'pastDue', 'points', 'moved', 'limit', 'notWaiting', 'score', 'emptyMark', 'feedback', 'refused', 'unsure',
] as const;
export type AssignmentEditRefusal = (typeof ASSIGNMENT_EDIT_REFUSALS)[number];
export type AssignmentEditFailure = { ok: false; code: AssignmentEditRefusal };

/**
 * Five of the twenty-two are what the teacher's course page already says for
 * the same thing, and are asked for there rather than copied.
 */
export const ASSIGNMENT_EDIT_REFUSAL_KEY: Record<AssignmentEditRefusal, MessageKey> = {
  signedOut: 'tcrs.eSignedOut',
  notYours: 'tcrs.eNotYours',
  inactive: 'tasg.eInactive',
  gone: 'tcrs.eGone',
  off: 'tasg.eOff',
  classesOff: 'tasg.eClassesOff',
  version: 'tasg.eVersion',
  classShut: 'tasg.eClassShut',
  title: 'tasg.eTitle',
  instructions: 'tasg.eInstructions',
  days: 'tasg.eDays',
  dueRange: 'tasg.eDueRange',
  pastDue: 'tasg.ePastDue',
  points: 'tasg.ePoints',
  moved: 'tasg.eMoved',
  limit: 'tasg.eLimit',
  notWaiting: 'tasg.eNotWaiting',
  score: 'tasg.eScore',
  emptyMark: 'tasg.eEmptyMark',
  feedback: 'tasg.eFeedback',
  refused: 'tcrs.eRefused',
  unsure: 'tcrs.eUnsure',
};

/** What was done. */
export const ASSIGNMENT_EDIT_NOTES = ['made', 'edited', 'opened', 'closed', 'cancelled', 'rule', 'marked'] as const;
export type AssignmentEditNote = (typeof ASSIGNMENT_EDIT_NOTES)[number];

export const ASSIGNMENT_EDIT_NOTE_KEY: Record<AssignmentEditNote, MessageKey> = {
  made: 'tasg.nMade',
  edited: 'tasg.nEdited',
  opened: 'tasg.nOpened',
  closed: 'tasg.nClosed',
  cancelled: 'tasg.nCancelled',
  rule: 'tasg.nPolicy',
  marked: 'tasg.nMarked',
};

/** The name for each of the three moves, once it is made. */
export const ASSIGNMENT_MOVE_NOTE: Record<AssignmentMove, AssignmentEditNote> = { open: 'opened', closed: 'closed', cancelled: 'cancelled' };

export type AssignmentEditDone = { ok: true; note: AssignmentEditNote };
export type AssignmentEditOutcome = AssignmentEditDone | AssignmentEditFailure;

export function assignmentEditStatusOf(code: AssignmentEditRefusal): number {
  if (code === 'signedOut') return 401;
  if (code === 'notYours' || code === 'inactive') return 403;
  if (code === 'gone') return 404;
  if (code === 'off' || code === 'classesOff' || code === 'version' || code === 'classShut' || code === 'dueRange' || code === 'pastDue'
    || code === 'moved' || code === 'notWaiting') return 409;
  if (code === 'unsure') return 502;
  return 422;
}

// ---------------------------------------------------------------------------
// Checked before anybody is asked
// ---------------------------------------------------------------------------

/** A title, what the learner is asked to do, and feedback: the table's own limits. */
export const ASSIGNMENT_TITLE_MAX = 200;
export const ASSIGNMENT_INSTRUCTIONS_MAX = ASSIGNMENT_TEXT_MAX;
export const ASSIGNMENT_MARK_FEEDBACK_MAX = ASSIGNMENT_FEEDBACK_MAX;
/** Both columns of days and of versions are an `integer`. */
export const ASSIGNMENT_WHOLE_MAX = 2_147_483_647;
/** Points and a score are `numeric(7,2)`: five digits, and two after the point. */
export const ASSIGNMENT_POINTS_MAX = 99_999.99;

type Checked<T> = { ok: true; value: T } | AssignmentEditFailure;
const refused: AssignmentEditFailure = { ok: false, code: 'refused' };

/** A moment somebody sent, or `null` when it is not one. */
function momentOf(value: unknown): Date | null {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const when = new Date(value);
  return Number.isFinite(when.getTime()) ? when : null;
}

/**
 * A whole number of one or more, from what a form or a script handed over,
 * in whichever digits it was typed. `undefined`: it is not one. A fraction,
 * zero and a negative are refused and not rounded.
 */
function wholeOf(value: unknown): number | undefined {
  const typed = typeof value === 'string' ? plainDigits(value.trim()) : '';
  const whole = typeof value === 'number' ? value : /^[0-9]{1,10}$/u.test(typed) ? Number(typed) : Number.NaN;
  return Number.isInteger(whole) && whole >= 1 && whole <= ASSIGNMENT_WHOLE_MAX ? whole : undefined;
}

/**
 * Points or a score: a number of up to five digits with up to two after the
 * point, in whichever digits it was typed and with the point a keyboard in
 * that language types (`.`, `,` or `٫`). `undefined`: it is not one. A
 * third digit after the point is refused and not rounded: the column would
 * round it, and a teacher would read back a mark they did not give.
 */
function decimalOf(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 && value <= ASSIGNMENT_POINTS_MAX && Math.round(value * 100) / 100 === value ? value : undefined;
  }
  if (typeof value !== 'string') return undefined;
  const typed = plainDigits(value.trim()).replace(/[,\u066b]/u, '.');
  return /^[0-9]{1,5}(?:\.[0-9]{1,2})?$/u.test(typed) ? Number(typed) : undefined;
}

/** What a draft holds, whoever it is for. */
export type AssignmentWords = {
  title: string;
  instructions: string;
  /** For work at a learner's own pace: days from the day they enrol. `null`: no deadline. */
  days: number | null;
  /** For a class: one moment for everybody. `null`: no deadline. */
  dueAt: string | null;
  late: boolean;
  /** `null`: written feedback and no score. */
  points: number | null;
};

/**
 * The words of a draft. Work for a class has a moment and no count of days;
 * work at a learner's own pace has a count of days and no moment. A form
 * sends one of the two, and something that sends both is not the page.
 */
function checkWords(row: Row, forClass: boolean | null): Checked<AssignmentWords> {
  const title = typeof row.title === 'string' ? row.title.trim() : '';
  if (length(title) < 1 || length(title) > ASSIGNMENT_TITLE_MAX) return { ok: false, code: 'title' };
  if (!blank(row.instructions) && typeof row.instructions !== 'string') return refused;
  const instructions = typeof row.instructions === 'string' ? row.instructions.trim() : '';
  if (length(instructions) > ASSIGNMENT_INSTRUCTIONS_MAX) return { ok: false, code: 'instructions' };

  if (!blank(row.days) && !blank(row.dueAt)) return refused;
  if (forClass === true && !blank(row.days)) return refused;
  if (forClass === false && !blank(row.dueAt)) return refused;

  let days: number | null = null;
  if (!blank(row.days)) {
    const whole = wholeOf(row.days);
    if (whole === undefined) return { ok: false, code: 'days' };
    days = whole;
  }
  let dueAt: string | null = null;
  if (!blank(row.dueAt)) {
    const when = momentOf(row.dueAt);
    if (!when) return refused;
    dueAt = when.toISOString();
  }

  if (typeof row.late !== 'boolean') return refused;

  let points: number | null = null;
  if (!blank(row.points)) {
    const decimal = decimalOf(row.points);
    if (decimal === undefined || decimal <= 0) return { ok: false, code: 'points' };
    points = decimal;
  }
  return { ok: true, value: { title, instructions, days, dueAt, late: row.late, points } };
}

export type NewAssignment = AssignmentWords & {
  versionId: string;
  /** `null`: everyone studying the version at their own pace. */
  classId: string | null;
};

/** A new assignment, made as a draft. */
export function checkNewAssignment(raw: unknown): Checked<NewAssignment> {
  const row = body(raw);
  const versionId = idOf(row.versionId);
  if (!versionId) return refused;
  const classId = blank(row.classId) ? null : idOf(row.classId);
  if (!blank(row.classId) && !classId) return refused;
  const words = checkWords(row, classId !== null);
  if (!words.ok) return words;
  return { ok: true, value: { versionId, classId, ...words.value } };
}

/**
 * A draft, changed. Which version it belongs to and who it is for are not
 * sent: they do not change, and the database knows them.
 */
export function checkAssignmentEdit(raw: unknown): Checked<AssignmentWords & { assignmentId: string }> {
  const row = body(raw);
  const assignmentId = idOf(row.assignmentId);
  if (!assignmentId) return refused;
  const words = checkWords(row, null);
  if (!words.ok) return words;
  return { ok: true, value: { assignmentId, ...words.value } };
}

/** One of the three moves, for an assignment. */
export function checkAssignmentMove(raw: unknown): Checked<{ assignmentId: string; to: AssignmentMove }> {
  const row = body(raw);
  const assignmentId = idOf(row.assignmentId);
  const to = ASSIGNMENT_MOVES.find((move) => move === row.to);
  if (!assignmentId || !to) return refused;
  return { ok: true, value: { assignmentId, to } };
}

/**
 * Whether marked work may be revised, and how many versions of it a learner
 * may hand in, counting the first. Empty is an answer: no limit. With
 * revising off there is no number, whatever was typed.
 */
export function checkRevisingRule(raw: unknown): Checked<{ assignmentId: string; allowed: boolean; versions: number | null }> {
  const row = body(raw);
  const assignmentId = idOf(row.assignmentId);
  if (!assignmentId || typeof row.allowed !== 'boolean') return refused;
  if (!row.allowed || blank(row.versions)) return { ok: true, value: { assignmentId, allowed: row.allowed, versions: null } };
  const versions = wholeOf(row.versions);
  if (versions === undefined) return { ok: false, code: 'limit' };
  return { ok: true, value: { assignmentId, allowed: true, versions } };
}

/**
 * A mark: a score, written feedback, or both. Whether the score is within
 * the points the work is marked out of is the database's to say, because
 * only it knows them as they are; the page says it first when it can.
 */
export function checkMark(raw: unknown): Checked<{ workId: string; score: number | null; feedback: string }> {
  const row = body(raw);
  const workId = idOf(row.workId);
  if (!workId) return refused;
  if (!blank(row.feedback) && typeof row.feedback !== 'string') return refused;
  const feedback = typeof row.feedback === 'string' ? row.feedback.trim() : '';
  let score: number | null = null;
  if (!blank(row.score)) {
    const decimal = decimalOf(row.score);
    if (decimal === undefined) return { ok: false, code: 'score' };
    score = decimal;
  }
  if (score === null && feedback === '') return { ok: false, code: 'emptyMark' };
  if (length(feedback) > ASSIGNMENT_MARK_FEEDBACK_MAX) return { ok: false, code: 'feedback' };
  return { ok: true, value: { workId, score, feedback } };
}

// ---------------------------------------------------------------------------
// What the database said, as a name
// ---------------------------------------------------------------------------

/**
 * A test reads the migrations and fails if `create_course_assignment()`,
 * `update_course_assignment_draft()`, `set_course_assignment_status()`,
 * `set_assignment_revision_policy()` or `mark_assignment_submission()` (the
 * function a teacher calls, and the one it hands on to) raises a sentence
 * that is not listed there with its name.
 */
export function assignmentEditRefusalOf(error: { message?: string | null; state?: string | null } | null | undefined): AssignmentEditFailure {
  const state = String(error?.state ?? '');
  // No state, or a connection that failed: not an answer from the database at all.
  if (state === '' || state.startsWith('08')) return { ok: false, code: 'unsure' };
  // PostgREST's own refusals of a session: the token ran out or was not read.
  if (/^PGRST30\d$/u.test(state)) return { ok: false, code: 'signedOut' };
  const said = String(error?.message ?? '');
  const is = (pattern: RegExp) => pattern.test(said);

  if (is(/^sign in to (?:create an|edit an|change an|change this|mark this) assignment$/u)) return { ok: false, code: 'signedOut' };
  if (is(/^only the course author can (?:create|edit|change) this assignment$/u)) return { ok: false, code: 'notYours' };
  if (is(/^only the course author (?:assigned to this work can mark it|can mark this work)$/u)) return { ok: false, code: 'notYours' };
  // A teacher whose account was suspended or closed while the page was open.
  if (is(/^only an active account can mark this assignment$/u)) return { ok: false, code: 'inactive' };

  if (is(/^(?:course version|course|assignment|assignment submission) not found$/u)) return { ok: false, code: 'gone' };
  // The class the page offered is not this version's any more: the page was drawn before something changed.
  if (is(/^cohort not found for this course version$/u)) return { ok: false, code: 'gone' };

  if (is(/^assignments are not enabled \(learning\.assignments is off\)$/u)) return { ok: false, code: 'off' };
  if (is(/^cohort assignments need learning\.cohorts enabled$/u)) return { ok: false, code: 'classesOff' };
  if (is(/^an assignment needs an active course and a published version$/u)) return { ok: false, code: 'version' };
  if (is(/^a cohort assignment needs an open cohort$/u)) return { ok: false, code: 'classShut' };
  if (is(/^the assignment cohort is no longer open$/u)) return { ok: false, code: 'classShut' };

  if (is(/^assignment title must be between 1 and 200 characters$/u)) return { ok: false, code: 'title' };
  if (is(/^assignment instructions cannot exceed 10000 characters$/u)) return { ok: false, code: 'instructions' };
  if (is(/^a relative deadline must be at least one day after enrolment$/u)) return { ok: false, code: 'days' };
  if (is(/^points possible must be greater than zero$/u)) return { ok: false, code: 'points' };
  if (is(/^the due date cannot be (?:before the cohort starts|after the cohort ends)$/u)) return { ok: false, code: 'dueRange' };
  if (is(/^this assignment is already past its due date$/u)) return { ok: false, code: 'pastDue' };

  // Asked of an assignment that has moved on since the page was drawn.
  if (is(/^an assignment cannot move from \S+ to \S+$/u)) return { ok: false, code: 'moved' };
  if (is(/^only a draft assignment can be edited$/u)) return { ok: false, code: 'moved' };
  if (is(/^a closed or cancelled assignment cannot be changed$/u)) return { ok: false, code: 'moved' };

  if (is(/^a revision limit must be at least one version$/u)) return { ok: false, code: 'limit' };

  // Marked already, in another window, or taken back by the learner to revise.
  if (is(/^only submitted work can be marked$/u)) return { ok: false, code: 'notWaiting' };
  if (is(/^the score must be between zero and the points possible$/u)) return { ok: false, code: 'score' };
  if (is(/^provide a score or written feedback$/u)) return { ok: false, code: 'emptyMark' };
  if (is(/^feedback cannot exceed 5000 characters$/u)) return { ok: false, code: 'feedback' };

  // What no form of the page sends: an answer nobody ticked, both clocks at once, a state with no name, a score for work that has none.
  if (is(/^choose whether (?:late work is accepted|revisions are allowed)$/u)) return { ok: false, code: 'refused' };
  if (is(/^self-paced work uses a relative deadline, not an absolute date$/u)) return { ok: false, code: 'refused' };
  if (is(/^cohort work uses an absolute date, not a relative deadline$/u)) return { ok: false, code: 'refused' };
  if (is(/^unknown assignment status$/u)) return { ok: false, code: 'refused' };
  if (is(/^this assignment is feedback-only and does not have a score$/u)) return { ok: false, code: 'refused' };

  // A constraint says which it is by its own name, in the database's words.
  if (state === '23514' && is(/"course_assignments_title_check"/u)) return { ok: false, code: 'title' };
  if (state === '23514' && is(/"course_assignments_instructions_check"/u)) return { ok: false, code: 'instructions' };
  if (state === '23514' && is(/"course_assignments_due_after_days_check"/u)) return { ok: false, code: 'days' };
  if (state === '23514' && is(/"course_assignments_points_possible_check"/u)) return { ok: false, code: 'points' };
  if (state === '23514' && is(/"course_assignments_revision_limit_check"/u)) return { ok: false, code: 'limit' };
  if (state === '23514' && is(/"assignment_submissions_score_earned_check"/u)) return { ok: false, code: 'score' };
  if (state === '23514' && is(/"assignment_submissions_feedback_check"/u)) return { ok: false, code: 'feedback' };
  // The class is not this version's: the same as the function's own "not found".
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
export function assignmentEditOutcomeOf(status: number, json: unknown): AssignmentEditOutcome {
  const reply = body(json);
  if (status >= 200 && status < 300) {
    const note = ASSIGNMENT_EDIT_NOTES.find((name) => name === reply.note);
    if (reply.ok !== true || !note) return { ok: false, code: 'unsure' };
    return { ok: true, note };
  }
  const code = ASSIGNMENT_EDIT_REFUSALS.find((name) => name === reply.code);
  if (!code || reply.ok !== false) return { ok: false, code: 'unsure' };
  return { ok: false, code };
}

// ---------------------------------------------------------------------------
// What the page draws
// ---------------------------------------------------------------------------

/** A version of a piece of work that was marked and then revised: what the teacher said of it then. */
export type EarlierCard = {
  id: string;
  version: number;
  score: number | null;
  feedback: string | null;
  markedAt: string | null;
  /** What was handed in with it, as the record names it. A name here is not proof the file is still there. */
  fileIds: string[];
};

/**
 * One learner's work on one assignment, as the page hands it to the script.
 * It carries no name: the page marks a piece of work, and the database does
 * not hand this page who wrote it.
 */
export type WorkCard = {
  id: string;
  /** `null`: a state this page has no word for. Nothing is offered for it. */
  status: WorkStatus | null;
  /** Which version of the work this is: 1 until it is revised. */
  version: number;
  late: boolean;
  handedInAt: string | null;
  /**
   * What was written. `null` for work that is not handed in: a draft is the
   * learner's until they hand it in, and its words and its files are not
   * sent to this page's script.
   */
  text: string | null;
  score: number | null;
  feedback: string | null;
  /** Whether the page asked for the files: it does not for a draft. */
  filesAsked: boolean;
  /** The first page of its files as the database listed them. Unread is not none: the script says which. */
  files: unknown;
  /** The versions marked before this one. `null`: they could not be read. */
  earlier: EarlierCard[] | null;
};

/** One assignment as the page hands it to the script. */
export type AssignmentCard = {
  id: string;
  title: string;
  instructions: string;
  /** `null`: a state this page has no word for. Nothing is offered for it. */
  status: AssignmentStatus | null;
  /** `null`: the version could not be found among this course's. */
  versionNumber: number | null;
  /** `null`: for everyone studying the version at their own pace. */
  classId: string | null;
  /** `null`: the class is not among the ones the page could read. */
  className: string | null;
  /**
   * Whether a draft for a class can still be changed or opened: its class
   * is open and dated classes are on. Always so for work at a learner's own
   * pace.
   */
  classOpen: boolean;
  /** The class's own dates, for saying a deadline outside them before it is sent. */
  classStartsAt: string | null;
  classEndsAt: string | null;
  dueAt: string | null;
  days: number | null;
  late: boolean;
  points: number | null;
  revising: boolean;
  /** How many versions a learner may hand in, counting the first. `null`: no limit. */
  versions: number | null;
  /** `null`: the work could not be read, which is not the same as none. */
  work: WorkCard[] | null;
};

/** A class an assignment can be made for: one that is open, of a published version. */
export type AssignmentClass = { id: string; name: string; versionId: string; startsAt: string; endsAt: string | null };

/** Whether a deadline falls inside the class it is for, as the database will ask. Unknown dates decide nothing here. */
export function dueWithinClass(dueAt: string | null, startsAt: string | null, endsAt: string | null): boolean {
  if (!dueAt) return true;
  const due = new Date(dueAt).getTime();
  if (!Number.isFinite(due)) return true;
  const starts = startsAt ? new Date(startsAt).getTime() : Number.NaN;
  const ends = endsAt ? new Date(endsAt).getTime() : Number.NaN;
  if (Number.isFinite(starts) && due < starts) return false;
  if (Number.isFinite(ends) && due > ends) return false;
  return true;
}

// ---------------------------------------------------------------------------
// The words the script is handed
// ---------------------------------------------------------------------------

const STATUS_KEY: Record<AssignmentStatus, MessageKey> = {
  draft: 'tasg.stDraft',
  open: 'tasg.stOpen',
  closed: 'tasg.stClosed',
  cancelled: 'tasg.stCancelled',
};

/** The three states of a piece of work already have names on the learner's page; a teacher reads the same three. */
const WORK_STATUS_KEY: Record<WorkStatus, MessageKey> = {
  draft: 'assign.statusDraft',
  submitted: 'assign.statusSubmitted',
  graded: 'assign.marked',
};

/**
 * Everything the list of assignments says, already in the reader's
 * language. Sentences with a gap keep it: the script fills it, a number in
 * the reader's digits and a moment on the reader's own clock.
 */
export type AssignmentEditWords = {
  /** The language the words are in: a number and a moment are written its way. */
  code: string;
  off: string;
  saving: string;
  form: {
    newTitle: string;
    editTitle: string;
    lede: string;
    noPublished: string;
    version: string;
    /** `{number}` */
    versionOption: string;
    forWhom: string;
    forAll: string;
    dueAt: string;
    dueDays: string;
    dueHint: string;
    clock: string;
    title: string;
    instructions: string;
    points: string;
    pointsHint: string;
    late: string;
    lateHint: string;
    create: string;
    save: string;
    stop: string;
    filesNote: string;
  };
  none: string;
  statuses: Record<AssignmentStatus, string>;
  /** `{number}` */
  version: string;
  ownPace: string;
  /** `{date}` */
  due: string;
  /** `{count}` */
  dueDays: string;
  noDeadline: string;
  lateTaken: string;
  lateRefused: string;
  rule: { once: string; noLimit: string; /** `{count}` */ limit: string };
  edit: string;
  editShut: string;
  moves: Record<AssignmentMove, string>;
  /** What is asked before a move that cannot be undone. Opening can be followed by closing, so it is not asked about. */
  sure: Record<Exclude<AssignmentMove, 'open'>, string>;
  keep: string;
  revising: { title: string; allow: string; count: string; countHint: string; save: string; hint: string };
  work: {
    title: string;
    none: string;
    unread: string;
    earlierUnread: string;
    /** `{code}` */
    piece: string;
    statuses: Record<WorkStatus, string>;
    /** `{number}` */
    version: string;
    late: string;
    /** `{date}` */
    handedIn: string;
    earlierOne: string;
    earlierMany: string;
    /** `{date}` */
    markedOn: string;
    /** `{earned}` */
    score: string;
    /** `{earned}`, `{possible}` */
    scoreOf: string;
    drafting: string;
    /** `{points}` */
    scoreField: string;
    feedback: string;
    mark: string;
    markHint: string;
  };
  files: {
    title: string;
    unscanned: string;
    unnamed: string;
    kindImage: string;
    kindAudio: string;
    kindOther: string;
    pending: string;
    held: string;
    unavailable: string;
    clear: string;
    /** `{date}` */
    clearOn: string;
    concern: string;
    /** `{date}` */
    concernOn: string;
    noReview: string;
    listUnknown: string;
    listChanged: string;
    /** `{shown}`, `{total}` */
    showing: string;
    showMore: string;
    earlier: { note: string; /** `{number}` */ open: string; /** `{number}` */ invalid: string };
  };
  notes: Record<AssignmentEditNote, string>;
  refusals: Record<AssignmentEditRefusal, string>;
};

/** The limits a refusal names, for each refusal that names one. */
const LIMITS: Partial<Record<AssignmentEditRefusal, number>> = {
  title: ASSIGNMENT_TITLE_MAX,
  instructions: ASSIGNMENT_INSTRUCTIONS_MAX,
  feedback: ASSIGNMENT_MARK_FEEDBACK_MAX,
};

const each = <K extends string>(names: readonly K[], say: (name: K) => string) =>
  Object.fromEntries(names.map((name) => [name, say(name)])) as Record<K, string>;

/** The words of the list of assignments, from a translator. `number` writes a figure in the reader's digits. */
export function assignmentEditWords(code: string, t: (key: MessageKey, vars?: Record<string, string | number>) => string, number: (value: number) => string): AssignmentEditWords {
  return {
    code,
    off: t('tasg.off'),
    saving: t('tcrs.saving'),
    form: {
      newTitle: t('tasg.newTitle'),
      editTitle: t('tasg.editTitle'),
      lede: t('tasg.newLede'),
      noPublished: t('tasg.noPublished'),
      version: t('tcls.fVersion'),
      versionOption: t('tcrs.version'),
      forWhom: t('tasg.fFor'),
      forAll: t('tasg.forAll'),
      dueAt: t('tasg.fDueAt'),
      dueDays: t('tasg.fDueDays'),
      dueHint: t('tasg.fDueHint'),
      clock: t('tcls.clock'),
      title: t('tasg.fTitle'),
      instructions: t('tasg.fInstructions'),
      points: t('tasg.fPoints'),
      pointsHint: t('tasg.fPointsHint'),
      late: t('tasg.fLate'),
      lateHint: t('tasg.fLateHint'),
      create: t('tasg.create'),
      save: t('tasg.saveDraft'),
      stop: t('tasg.stopEditing'),
      filesNote: t('tasg.filesNote'),
    },
    none: t('tasg.none'),
    statuses: each(ASSIGNMENT_STATUSES, (name) => t(STATUS_KEY[name])),
    version: t('tcrs.version'),
    ownPace: t('assign.selfPaced'),
    due: t('assign.due'),
    dueDays: t('tasg.dueDays'),
    noDeadline: t('assign.noDeadline'),
    lateTaken: t('assign.lateAccepted'),
    lateRefused: t('tasg.lateRefused'),
    rule: { once: t('tasg.revOnce'), noLimit: t('tasg.revNoLimit'), limit: t('tasg.revLimit') },
    edit: t('tasg.edit'),
    editShut: t('tasg.editShut'),
    moves: { open: t('tasg.open'), closed: t('tasg.close'), cancelled: t('tasg.cancel') },
    sure: { closed: t('tasg.closeSure'), cancelled: t('tasg.cancelSure') },
    keep: t('tcls.keep'),
    revising: {
      title: t('tasg.revTitle'),
      allow: t('tasg.revAllow'),
      count: t('tasg.revCount'),
      countHint: t('tasg.revCountHint'),
      save: t('tasg.revSave'),
      hint: t('tasg.revHint'),
    },
    work: {
      title: t('tasg.workTitle'),
      none: t('tasg.workNone'),
      unread: t('tasg.workUnread'),
      earlierUnread: t('tasg.earlierUnread'),
      piece: t('tasg.work'),
      statuses: each(WORK_STATUSES, (name) => t(WORK_STATUS_KEY[name])),
      version: t('assign.version'),
      late: t('assign.late'),
      handedIn: t('tasg.handedIn'),
      earlierOne: t('assign.earlierOne'),
      earlierMany: t('assign.earlierOther'),
      markedOn: t('assign.markedOn'),
      score: t('assign.score'),
      scoreOf: t('assess.score'),
      drafting: t('tasg.drafting'),
      scoreField: t('tasg.fScore'),
      feedback: t('tasg.fFeedback'),
      mark: t('tasg.mark'),
      markHint: t('tasg.markHint'),
    },
    files: {
      title: t('assign.files'),
      unscanned: t('tasg.unscanned'),
      unnamed: t('assign.fileUnnamed'),
      kindImage: t('assign.fileKindImage'),
      kindAudio: t('assign.fileKindAudio'),
      kindOther: t('assign.fileKindOther'),
      pending: t('assign.fileStatusPending'),
      held: t('assign.fileStatusHeld'),
      unavailable: t('assign.fileStatusUnavailable'),
      clear: t('tasg.fileClear'),
      clearOn: t('tasg.fileClearOn'),
      concern: t('tasg.fileConcern'),
      concernOn: t('tasg.fileConcernOn'),
      noReview: t('tasg.fileNoReview'),
      listUnknown: t('assign.fileListUnknown'),
      listChanged: t('assign.fileErrListChanged'),
      showing: t('assign.fileShowing'),
      showMore: t('assign.fileShowMore'),
      earlier: { note: t('assign.fileRevisionNote'), open: t('assign.fileRevisionOpen'), invalid: t('assign.fileRevisionInvalid') },
    },
    notes: each(ASSIGNMENT_EDIT_NOTES, (name) => t(ASSIGNMENT_EDIT_NOTE_KEY[name])),
    refusals: each(ASSIGNMENT_EDIT_REFUSALS, (name) => {
      const max = LIMITS[name];
      return t(ASSIGNMENT_EDIT_REFUSAL_KEY[name], max === undefined ? undefined : { max: number(max) });
    }),
  };
}
