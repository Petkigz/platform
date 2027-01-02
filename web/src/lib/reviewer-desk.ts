import type { MessageKey } from './i18n/messages/en.ts';
import {
  ASSESSMENT_NOTES_MAX,
  AUTHORIZATION_STATUSES,
  BARRING_CONFLICT_STATUSES,
  CONFLICT_ASSESSMENTS,
  QUALIFICATION_DECISIONS,
  REVIEWER_NOTE_MAX,
  SETTABLE_REVIEWER_STATUSES,
  type AuthorizationStatus,
  type ConflictAssessment,
  type ConflictStatus,
  type ConflictType,
  type QualificationDecision,
  type QualificationStatus,
  type QualificationType,
  type ReviewScope,
  type ReviewerAuthorization,
  type ReviewerQualification,
  type ReviewerRegisterEntry,
  type ReviewerStatus,
  type SettableReviewerStatus,
} from './review.ts';

/**
 * The staff page for the reviewer register, `/admin/reviewers`, said in the
 * reader's language (2026-11-29).
 *
 * `review.ts` keeps its English tables and its `validate…Input()` functions
 * for whoever still prints them. This file is what the page and its route use
 * instead: the catalogue key for each state the database can hold, a name for
 * each way a decision is not recorded, the same checks answering with a name
 * rather than an English sentence, and the one rule the page has to repeat
 * from the database to tell the truth: whether a grant is in force. Nothing
 * here asks the database anything.
 */

export const DESK_STATUS_KEY = {
  applicant: 'rreg.rsApplicant',
  pending_verification: 'rreg.waiting',
  active: 'rreg.rsActive',
  suspended: 'rreg.rsSuspended',
  inactive: 'rreg.rsInactive',
} as const satisfies Record<ReviewerStatus, MessageKey>;

export const DESK_QUALIFICATION_TYPE_KEY = {
  certificate: 'rreg.qtCertificate',
  degree: 'rreg.qtDegree',
  ijazah: 'rreg.qtIjazah',
  experience: 'rreg.qtExperience',
  institutional_affiliation: 'rreg.qtAffiliation',
} as const satisfies Record<QualificationType, MessageKey>;

export const DESK_QUALIFICATION_STATUS_KEY = {
  pending: 'rreg.waiting',
  verified: 'rreg.checked',
  rejected: 'rreg.qsRejected',
  expired: 'rreg.qsExpired',
} as const satisfies Record<QualificationStatus, MessageKey>;

/** A grant as the register holds it. Whether it is in force is `grantStanding()`. */
export const DESK_GRANT_STATUS_KEY = {
  pending: 'rreg.gsPending',
  active: 'rreg.gsActive',
  suspended: 'rreg.rsSuspended',
  revoked: 'rreg.gsRevoked',
} as const satisfies Record<AuthorizationStatus, MessageKey>;

export const DESK_SCOPE_KEY = {
  technical: 'rreg.scopeTechnical',
  scholarly: 'rreg.scopeScholarly',
} as const satisfies Record<ReviewScope, MessageKey>;

/** Somebody else's declaration, so "wrote it", where the reviewer's own page says "I wrote it". */
export const DESK_CONFLICT_TYPE_KEY = {
  authorship: 'rreg.ctWrote',
  financial: 'rreg.ctProfit',
  family: 'rreg.ctFamily',
  teacher_student: 'rreg.ctTaught',
  institutional: 'rreg.ctInstitution',
  personal: 'rreg.ctPersonal',
  other: 'rreg.ctOther',
} as const satisfies Record<ConflictType, MessageKey>;

export const DESK_CONFLICT_STATUS_KEY = {
  declared: 'rreg.csDeclared',
  under_assessment: 'rreg.csAssessing',
  accepted: 'rreg.csAccepted',
  disqualifying: 'rreg.csBars',
  resolved: 'rreg.csResolved',
} as const satisfies Record<ConflictStatus, MessageKey>;

/**
 * A word the database sent, looked up in one of the tables above. A plain
 * `TABLE[word]` answers a function for `constructor` and `toString`, and a
 * page would then print it; this answers `undefined` for anything that is not
 * one of the table's own words.
 */
export function deskKey<T extends Record<string, MessageKey>>(table: T, word: string | null | undefined): T[keyof T] | undefined {
  return typeof word === 'string' && Object.hasOwn(table, word) ? (table[word as keyof T] as T[keyof T]) : undefined;
}

/**
 * Why a decision was not recorded, by name.
 *
 * `unsure` is not a refusal: an answer with no state (a gateway's page, a
 * connection that went) leaves nobody able to say whether the reviewer was
 * verified, the grant made or the bar lifted, and each of those changes who
 * may approve a course. "It was not recorded" must not be said by guess.
 */
export const DESK_REFUSALS = [
  'signedOut', 'notYours', 'choose', 'reason', 'long', 'date', 'past', 'gone',
  'subjectGone', 'notVerified', 'noQualification', 'refused', 'unsure',
] as const;
export type DeskRefusal = (typeof DESK_REFUSALS)[number];

export const DESK_REFUSAL_KEY = {
  signedOut: 'rreg.eSignedOut',
  notYours: 'rreg.eNotYours',
  choose: 'rreg.eChoose',
  reason: 'rreg.eReason',
  long: 'rreg.eLong',
  date: 'rreg.eDate',
  past: 'rreg.ePast',
  gone: 'rreg.eGone',
  subjectGone: 'rreg.eSubjectGone',
  notVerified: 'rreg.eNotVerified',
  noQualification: 'rreg.eNoQualification',
  refused: 'rreg.eRefused',
  unsure: 'rreg.eUnsure',
} as const satisfies Record<DeskRefusal, MessageKey>;

export function isDeskRefusal(value: unknown): value is DeskRefusal {
  return typeof value === 'string' && (DESK_REFUSALS as readonly string[]).includes(value);
}

/** The lengths a "too long" refusal can name; the page writes each in the reader's digits. */
export const DESK_LIMITS = [REVIEWER_NOTE_MAX, ASSESSMENT_NOTES_MAX] as const;

export type DeskFailure = { ok: false; code: DeskRefusal; max?: number };
export type DeskCheck<T> = { ok: true; value: T } | DeskFailure;

/**
 * What the database said, as a name. The sentences are those of
 * `20261220000100_reviewer_register.sql` and
 * `20261231000100_review_credential_authority.sql`; a test reads both files
 * and fails if one of these patterns no longer matches anything there.
 */
export function deskRefusalOf(error: { message?: string | null; state?: string | null; code?: string | null } | null | undefined): DeskFailure {
  const state = String(error?.state ?? '');
  // No state, or a connection that failed: not an answer from the database at all.
  if (state === '' || state.startsWith('08')) return { ok: false, code: 'unsure' };
  const text = String(error?.message ?? '');
  const long = /must be (\d+) characters or fewer/u.exec(text);
  if (long) return { ok: false, code: 'long', max: Number(long[1]) };
  if (/^only (a governance admin|the platform owner)/u.test(text) || state === '42501') return { ok: false, code: 'notYours' };
  if (/^say why this (reviewer|declaration) is being /u.test(text)) return { ok: false, code: 'reason' };
  if (/^a validity window that closed on |^an authorisation that expired on /u.test(text)) return { ok: false, code: 'past' };
  if (/^no subject area /u.test(text)) return { ok: false, code: 'subjectGone' };
  if (/^no (reviewer profile|reviewer qualification|conflict declaration) |^reviewer profile .* is closed$/u.test(text)) return { ok: false, code: 'gone' };
  if (/; verify them before authorising a subject$/u.test(text)) return { ok: false, code: 'notVerified' };
  if (text.includes('has no verified qualification in that subject')) return { ok: false, code: 'noQualification' };
  if (/ is (not one of them|neither)$/u.test(text)) return { ok: false, code: 'choose' };
  // `mapReviewerError()` puts its own sentence in place of a policy's, and marks it.
  if (error?.code === 'forbidden') return { ok: false, code: 'notYours' };
  return { ok: false, code: 'refused' };
}

/** The HTTP status that goes with a name. */
export function deskStatusOf(code: DeskRefusal): number {
  if (code === 'signedOut') return 401;
  if (code === 'notYours') return 403;
  if (code === 'unsure') return 502;
  return 422;
}

/** Text or nothing, trimmed, within a length. Anything that is not text is refused without a name of its own. */
function within(value: unknown, max: number): DeskCheck<string | null> {
  if (value === null || value === undefined) return { ok: true, value: null };
  if (typeof value !== 'string') return { ok: false, code: 'refused' };
  const trimmed = value.trim();
  if (trimmed.length === 0) return { ok: true, value: null };
  if (trimmed.length > max) return { ok: false, code: 'long', max };
  return { ok: true, value: trimmed };
}

/**
 * The last day something is valid, as the moment that day ends.
 *
 * A day typed into the page is `2027-06-30`. Until 2026-11-29 it was sent as
 * the first moment of that day, so a qualification "valid until 30 June" had
 * already lapsed when the 30th began, and was shown as the 29th to anybody
 * west of Greenwich. It is now the last millisecond of that day in UTC, and
 * the page prints the day as it was typed. A moment sent whole (by something
 * other than the page) is kept as it is.
 *
 * `null` for nothing typed; `'date'` for something that is no day; `'past'`
 * for a day that is already over.
 */
export function lastDayOf(value: unknown, now: number = Date.now()): DeskCheck<string | null> {
  if (value === null || value === undefined) return { ok: true, value: null };
  if (typeof value !== 'string') return { ok: false, code: 'date' };
  const raw = value.trim();
  if (raw === '') return { ok: true, value: null };
  const day = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(raw);
  let when: Date;
  if (day) {
    const [year, month, date] = [Number(day[1]), Number(day[2]), Number(day[3])];
    when = new Date(Date.UTC(year, month - 1, date, 23, 59, 59, 999));
    // 2027-02-31 is not a day; `Date` would quietly make it the third of March.
    if (when.getUTCFullYear() !== year || when.getUTCMonth() !== month - 1 || when.getUTCDate() !== date) return { ok: false, code: 'date' };
  } else {
    if (!/^\d{4}-\d{2}-\d{2}T/u.test(raw)) return { ok: false, code: 'date' };
    when = new Date(raw);
    if (Number.isNaN(when.getTime())) return { ok: false, code: 'date' };
  }
  if (when.getTime() <= now) return { ok: false, code: 'past' };
  return { ok: true, value: when.toISOString() };
}

/** A reviewer's status. Nothing is chosen for whoever decides, and ending somebody's reviewing needs its reason. */
export function checkDeskStatus(input: { status?: unknown; note?: unknown }): DeskCheck<{ status: SettableReviewerStatus; note: string | null }> {
  const status = typeof input.status === 'string' ? input.status : '';
  if (!(SETTABLE_REVIEWER_STATUSES as readonly string[]).includes(status)) return { ok: false, code: 'choose' };
  const note = within(input.note, REVIEWER_NOTE_MAX);
  if (!note.ok) return note;
  if (status !== 'active' && !note.value) return { ok: false, code: 'reason' };
  return { ok: true, value: { status: status as SettableReviewerStatus, note: note.value } };
}

/** Whether a qualification is checked or not accepted, and the last day it is valid. */
export function checkDeskQualification(input: { decision?: unknown; validUntil?: unknown }, now: number = Date.now()): DeskCheck<{ decision: QualificationDecision; validUntil: string | null }> {
  const decision = typeof input.decision === 'string' ? input.decision : '';
  if (!(QUALIFICATION_DECISIONS as readonly string[]).includes(decision)) return { ok: false, code: 'choose' };
  const until = lastDayOf(input.validUntil, now);
  if (!until.ok) return until;
  return { ok: true, value: { decision: decision as QualificationDecision, validUntil: until.value } };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * A grant: a subject, a kind of review, what becomes of it, and its last day.
 * None of the three is chosen for whoever decides. A day that is over is
 * refused whatever becomes of the grant: the database refuses it for a grant
 * in force, and for the others the table's own window would.
 */
export function checkDeskGrant(input: { subjectAreaId?: unknown; scope?: unknown; status?: unknown; effectiveUntil?: unknown }, now: number = Date.now()): DeskCheck<{ subjectAreaId: string; scope: ReviewScope; status: AuthorizationStatus; effectiveUntil: string | null }> {
  const subject = input.subjectAreaId;
  if (typeof subject !== 'string' || !UUID.test(subject)) return { ok: false, code: 'choose' };
  if (input.scope !== 'technical' && input.scope !== 'scholarly') return { ok: false, code: 'choose' };
  const status = typeof input.status === 'string' ? input.status : '';
  if (!(AUTHORIZATION_STATUSES as readonly string[]).includes(status)) return { ok: false, code: 'choose' };
  const until = lastDayOf(input.effectiveUntil, now);
  if (!until.ok) return until;
  return { ok: true, value: { subjectAreaId: subject, scope: input.scope, status: status as AuthorizationStatus, effectiveUntil: until.value } };
}

/** What becomes of a declaration. The two answers the database wants a reason for are asked for one here. */
export function checkDeskAssessment(input: { status?: unknown; notes?: unknown }): DeskCheck<{ status: ConflictAssessment; notes: string | null }> {
  const status = typeof input.status === 'string' ? input.status : '';
  if (!(CONFLICT_ASSESSMENTS as readonly string[]).includes(status)) return { ok: false, code: 'choose' };
  const notes = within(input.notes, ASSESSMENT_NOTES_MAX);
  if (!notes.ok) return notes;
  if ((status === 'accepted' || status === 'disqualifying') && !notes.value) return { ok: false, code: 'reason' };
  return { ok: true, value: { status: status as ConflictAssessment, notes: notes.value } };
}

/** A qualification that counts now: checked, and its last day not over. */
export function qualificationCounts(qualification: Pick<ReviewerQualification, 'verificationStatus' | 'validUntil'>, now: number = Date.now()): boolean {
  if (qualification.verificationStatus !== 'verified') return false;
  if (!qualification.validUntil) return true;
  const until = new Date(qualification.validUntil).getTime();
  return !Number.isNaN(until) && until > now;
}

/** What the page calls a qualification: "expired" once its last day is over, whatever the row still says. */
export function qualificationShown(qualification: Pick<ReviewerQualification, 'verificationStatus' | 'validUntil'>, now: number = Date.now()): QualificationStatus {
  if (qualification.verificationStatus === 'verified' && !qualificationCounts(qualification, now)) return 'expired';
  return qualification.verificationStatus;
}

/**
 * Whether a grant lets its reviewer be assigned, and if not, why.
 *
 * The register can say "granted" about a grant that no longer works:
 * `is_authorised_reviewer()` also wants a verified reviewer, a window that is
 * open, and a checked qualification in that subject that has not lapsed
 * (decided 2026-10-22, so that a credential that expires takes its grants
 * with it). The page said "may review" from the row alone. This is that
 * function's rule, repeated so the page says what the database will do:
 *
 *   `held`       the row is not `active` (pending, suspended or revoked);
 *   `inForce`    an assignment that rests on it is accepted;
 *   `status`     the person is not a verified reviewer now;
 *   `ended`      its last day is over;
 *   `notYet`     it starts later (no screen sets that; a row written by hand can);
 *   `qualification`  no checked qualification in the subject that still counts.
 */
export type GrantStanding = 'held' | 'inForce' | 'status' | 'ended' | 'notYet' | 'qualification';

export function grantStanding(
  entry: { reviewer: { status: ReviewerStatus }; qualifications: Pick<ReviewerQualification, 'subjectAreaId' | 'verificationStatus' | 'validUntil'>[] },
  grant: Pick<ReviewerAuthorization, 'status' | 'subjectAreaId' | 'effectiveFrom' | 'effectiveUntil'>,
  now: number = Date.now(),
): GrantStanding {
  if (grant.status !== 'active') return 'held';
  if (entry.reviewer.status !== 'active') return 'status';
  if (grant.effectiveUntil) {
    const until = new Date(grant.effectiveUntil).getTime();
    if (Number.isNaN(until) || until <= now) return 'ended';
  }
  if (grant.effectiveFrom) {
    const from = new Date(grant.effectiveFrom).getTime();
    if (Number.isNaN(from) || from > now) return 'notYet';
  }
  const counts = entry.qualifications.some((q) => q.subjectAreaId === grant.subjectAreaId && qualificationCounts(q, now));
  return counts ? 'inForce' : 'qualification';
}

/** The sentence under a grant that is granted and not in force; none for the others. */
export const DESK_STANDING_KEY = {
  status: 'rreg.whyStatus',
  ended: 'rreg.whyEnded',
  qualification: 'rreg.whyQualification',
} as const satisfies Partial<Record<GrantStanding, MessageKey>>;

/** The declarations that bar an assignment now. */
export function barringOf(entry: Pick<ReviewerRegisterEntry, 'conflicts'>) {
  return entry.conflicts.filter((conflict) => BARRING_CONFLICT_STATUSES.includes(conflict.status));
}

/** The groups the page can show. Anything else in the address shows everybody. */
export const DESK_GROUPS = ['all', 'waiting', 'verified', 'closed'] as const;
export type DeskGroup = (typeof DESK_GROUPS)[number];

export function deskGroupOf(value: unknown): DeskGroup {
  return typeof value === 'string' && (DESK_GROUPS as readonly string[]).includes(value) ? (value as DeskGroup) : 'all';
}

export function inDeskGroup(status: ReviewerStatus, group: DeskGroup): boolean {
  if (group === 'waiting') return status === 'applicant' || status === 'pending_verification';
  if (group === 'verified') return status === 'active';
  if (group === 'closed') return status === 'suspended' || status === 'inactive';
  return true;
}

/** Every sentence the controls say, handed over once by the page; they read no catalogue themselves. */
export type ReviewerDeskWords = {
  working: string;
  record: string;
  choose: string;
  done: string;
  same: string;
  stHead: string;
  stWhy: string;
  lastDay: string;
  qAccept: string;
  qReject: string;
  gSubject: string;
  gScope: string;
  becomes: string;
  cWhy: string;
  status: Record<SettableReviewerStatus, string>;
  scope: Record<ReviewScope, string>;
  grant: Record<AuthorizationStatus, string>;
  assessment: Record<ConflictAssessment, string>;
  refusals: Record<DeskRefusal, string>;
  /** Each length a refusal can name, in the reader's digits. */
  limits: Record<string, string>;
};

/** A refusal as the page says it. `{max}` is the length the route named, in the reader's digits. */
export function deskRefusalSentence(words: Pick<ReviewerDeskWords, 'refusals' | 'limits'>, failure: Pick<DeskFailure, 'code' | 'max'>): string {
  const sentence = words.refusals[failure.code] ?? words.refusals.refused;
  if (failure.code !== 'long') return sentence;
  const max = failure.max === undefined ? undefined : words.limits[String(failure.max)];
  // A length the page was not told about: the sentence without a number would
  // end at its colon, so the plain refusal is said instead.
  return max === undefined ? words.refusals.refused : sentence.replace('{max}', max);
}
