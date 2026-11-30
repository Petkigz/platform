import type { SupabaseClient } from '@supabase/supabase-js';

export const ASSIGNMENT_TEXT_MAX = 10_000;
export const ASSIGNMENT_FEEDBACK_MAX = 5_000;
export const ASSIGNMENT_FILE_MAX_BYTES = 25 * 1024 * 1024;
export const ASSIGNMENT_FILE_MAX_COUNT = 10;

/**
 * How many versions a learner still has, worded for the screen rather than as a
 * count: a learner should be able to tell whether one more revision is coming.
 */
export function revisionsRemaining(
  assignment: Pick<CourseAssignment, 'revisionsAllowed' | 'revisionLimit'>,
  submission: Pick<AssignmentSubmission, 'revisionNumber' | 'status'>,
): { allowed: boolean; remaining: number | null } {
  if (!assignment.revisionsAllowed || submission.status !== 'graded')
    return { allowed: false, remaining: null };
  if (assignment.revisionLimit === null) return { allowed: true, remaining: null };
  const remaining = assignment.revisionLimit - submission.revisionNumber;
  return { allowed: remaining > 0, remaining: Math.max(remaining, 0) };
}

/**
 * Why a write was refused, as a word a screen can translate.
 *
 * `message` is English and, for some refusals, is the database's own sentence.
 * No page prints it: the learner's page reads the code and says the sentence
 * in the reader's language, and a teacher's writes go another way
 * (`lib/assignment-edit.ts`), with names of their own.
 */
export type AssignmentErrorCode =
  | 'unavailable'
  | 'not_signed_in'
  | 'not_enrolled'
  | 'revision_limit'
  | 'no_revisions'
  | 'not_marked'
  | 'not_submitted'
  | 'not_allowed'
  | 'not_found'
  | 'deadline_passed'
  | 'already_submitted'
  | 'closed'
  | 'empty'
  | 'file_unavailable'
  | 'too_long'
  | 'rejected';

export type AssignmentWriteResult =
  | { ok: true; id: string | null }
  | { ok: false; status: number; code: AssignmentErrorCode; message: string };

export type CourseAssignment = {
  id: string;
  courseId: string;
  courseVersionId: string;
  cohortId: string | null;
  title: string;
  instructions: string;
  dueAfterDays: number | null;
  dueAt: string | null;
  acceptLate: boolean;
  pointsPossible: number | null;
  status: 'draft' | 'open' | 'closed' | 'cancelled';
  revisionsAllowed: boolean;
  /** Total versions allowed, counting the first hand-in. Null means no ceiling. */
  revisionLimit: number | null;
  createdAt: string;
};

export type AssignmentSubmission = {
  id: string;
  assignmentId: string;
  learnerProfileId: string;
  courseEnrolmentId: string;
  bodyText: string;
  status: 'draft' | 'submitted' | 'graded';
  submittedAt: string | null;
  isLate: boolean | null;
  scoreEarned: number | null;
  feedback: string | null;
  markedAt: string | null;
  /** Which version of the work this row currently holds; 1 until it is revised. */
  revisionNumber: number;
};

/**
 * One recorded version of marked work, kept when a submission is reopened.
 * The snapshot is append-only and holds the same privacy as its submission, so
 * a learner can see how their work changed and nobody else's.
 */
export type AssignmentRevision = {
  id: string;
  submissionId: string;
  revisionNumber: number;
  bodyText: string;
  assetIds: string[];
  scoreEarned: number | null;
  feedback: string | null;
  submittedAt: string | null;
  isLate: boolean | null;
  markedAt: string | null;
  reopenedAt: string | null;
};

export type AssignmentFileReference = {
  id: string;
  submissionId: string;
  mediaAssetId: string;
  position: number;
};

type AssignmentRow = {
  id: string;
  course_id: string;
  course_version_id: string;
  cohort_id: string | null;
  title: string;
  instructions: string;
  due_after_days: number | null;
  due_at: string | null;
  accept_late: boolean;
  points_possible: number | string | null;
  status: CourseAssignment['status'];
  revisions_allowed: boolean;
  revision_limit: number | null;
  created_at: string;
};

type SubmissionRow = {
  id: string;
  assignment_id: string;
  learner_profile_id: string;
  course_enrolment_id: string;
  body_text: string;
  status: AssignmentSubmission['status'];
  submitted_at: string | null;
  is_late: boolean | null;
  score_earned: number | string | null;
  feedback: string | null;
  marked_at: string | null;
  revision_number: number;
};

type RevisionRow = {
  id: string;
  submission_id: string;
  revision_number: number;
  body_text: string;
  asset_ids: unknown;
  score_earned: number | string | null;
  feedback: string | null;
  submitted_at: string | null;
  is_late: boolean | null;
  marked_at: string | null;
  reopened_at: string | null;
};

function mapAssignment(row: AssignmentRow): CourseAssignment {
  return {
    id: String(row.id),
    courseId: String(row.course_id),
    courseVersionId: String(row.course_version_id),
    cohortId: row.cohort_id ? String(row.cohort_id) : null,
    title: String(row.title),
    instructions: String(row.instructions ?? ''),
    dueAfterDays: row.due_after_days === null ? null : Number(row.due_after_days),
    dueAt: row.due_at,
    acceptLate: Boolean(row.accept_late),
    pointsPossible: row.points_possible === null ? null : Number(row.points_possible),
    status: row.status,
    revisionsAllowed: Boolean(row.revisions_allowed),
    revisionLimit: row.revision_limit === null ? null : Number(row.revision_limit),
    createdAt: String(row.created_at),
  };
}

function mapSubmission(row: SubmissionRow): AssignmentSubmission {
  return {
    id: String(row.id),
    assignmentId: String(row.assignment_id),
    learnerProfileId: String(row.learner_profile_id),
    courseEnrolmentId: String(row.course_enrolment_id),
    bodyText: String(row.body_text ?? ''),
    status: row.status,
    submittedAt: row.submitted_at,
    isLate: row.is_late,
    scoreEarned: row.score_earned === null ? null : Number(row.score_earned),
    feedback: row.feedback,
    markedAt: row.marked_at,
    revisionNumber: Number(row.revision_number ?? 1),
  };
}

function mapRevision(row: RevisionRow): AssignmentRevision {
  return {
    id: String(row.id),
    submissionId: String(row.submission_id),
    revisionNumber: Number(row.revision_number),
    bodyText: String(row.body_text ?? ''),
    assetIds: Array.isArray(row.asset_ids) ? row.asset_ids.map(String) : [],
    scoreEarned: row.score_earned === null ? null : Number(row.score_earned),
    feedback: row.feedback,
    submittedAt: row.submitted_at,
    isLate: row.is_late,
    markedAt: row.marked_at,
    reopenedAt: row.reopened_at,
  };
}

/**
 * A database refusal, as a status, a reason and a sentence.
 *
 * The order matters: the specific reasons are read before the general ones,
 * because "the deadline has passed, so this mark stands" contains no word the
 * general rules would not also match. The sentences matched are the ones the
 * migrations raise; `course-assignments.test.ts` holds them, copied.
 */
export function mapAssignmentError(error: { message: string; code?: string }): {
  status: number;
  code: AssignmentErrorCode;
  message: string;
} {
  const m = error.message;
  if (/not enabled|not available yet/i.test(m))
    return { status: 409, code: 'unavailable', message: 'Assignments are not available right now.' };
  if (/sign in to/i.test(m))
    return { status: 401, code: 'not_signed_in', message: 'Please sign in to do that.' };
  if (/needs an active enrolment/i.test(m))
    return { status: 403, code: 'not_enrolled', message: 'This learner is not enrolled in the course right now.' };
  // A ceiling the teacher set, reached. Say the number rather than a generic
  // refusal, because the learner is entitled to know why the button stopped.
  // (`54000` is what `program_limit_exceeded` is called on the wire.)
  if (error.code === '54000' || error.code === 'program_limit_exceeded' || /versions and this is version/i.test(m))
    return { status: 409, code: 'revision_limit', message: m };
  if (/does not allow revisions/i.test(m)) return { status: 409, code: 'no_revisions', message: m };
  if (/only marked work can be revised/i.test(m)) return { status: 409, code: 'not_marked', message: m };
  if (/only submitted work can be marked/i.test(m)) return { status: 409, code: 'not_submitted', message: m };
  if (/only the course author|only the uploader|only an active account|responsible for|insufficient privilege|row-level security/i.test(m))
    return { status: 403, code: 'not_allowed', message: 'You do not have permission to do that.' };
  if (/no longer available/i.test(m)) return { status: 409, code: 'file_unavailable', message: m };
  if (/not found|no_data_found|does not exist/i.test(m) || error.code === 'P0002')
    return { status: 404, code: 'not_found', message: 'That assignment or submission could not be found.' };
  if (/deadline has passed/i.test(m)) return { status: 409, code: 'deadline_passed', message: m };
  // "this assignment has already been submitted" is what saving over handed-in
  // work is told. It used to match none of these and fell through to "400",
  // with the database's sentence, as if the request had been malformed.
  if (/already (been )?submitted|only an open draft|already graded|only a draft/i.test(m))
    return { status: 409, code: 'already_submitted', message: m };
  if (/write an answer or attach a file/i.test(m)) return { status: 409, code: 'empty', message: m };
  if (/cannot exceed \d+ characters/i.test(m)) return { status: 400, code: 'too_long', message: m };
  if (/not open|closed|cannot move/i.test(m)) return { status: 409, code: 'closed', message: m };
  if (/permission denied/i.test(m) || error.code === '42501')
    return { status: 403, code: 'not_allowed', message: 'You do not have permission to do that.' };
  if (/duplicate|unique/i.test(m))
    return { status: 409, code: 'already_submitted', message: 'This work already has a submission.' };
  return { status: 400, code: 'rejected', message: m };
}

async function rpcWrite(
  client: SupabaseClient,
  fn: string,
  args: Record<string, unknown>,
): Promise<AssignmentWriteResult> {
  const { data, error } = await client.rpc(fn, args);
  if (error) {
    const mapped = mapAssignmentError(error);
    return { ok: false, ...mapped };
  }
  return { ok: true, id: data === null || data === undefined ? null : String(data) };
}

export async function saveAssignmentDraft(
  client: SupabaseClient,
  input: { assignmentId: string; learnerProfileId: string; bodyText: string },
): Promise<AssignmentWriteResult> {
  if (input.bodyText.length > ASSIGNMENT_TEXT_MAX)
    return { ok: false, status: 400, code: 'too_long', message: `Keep your answer under ${ASSIGNMENT_TEXT_MAX} characters.` };
  return rpcWrite(client, 'save_assignment_draft', {
    p_assignment_id: input.assignmentId,
    p_learner_profile_id: input.learnerProfileId,
    p_body_text: input.bodyText,
  });
}

export async function submitAssignment(
  client: SupabaseClient,
  submissionId: string,
): Promise<AssignmentWriteResult> {
  return rpcWrite(client, 'submit_assignment', { p_submission_id: submissionId });
}

export type AssignmentRevisionResult =
  | { ok: true; revisionNumber: number }
  | { ok: false; status: number; code: AssignmentErrorCode | 'unconfirmed'; message: string };

/**
 * Reopen marked work as a draft so the learner can act on the feedback.
 * Returns the revision number the submission now carries.
 */
export async function reopenAssignmentSubmission(
  client: SupabaseClient,
  submissionId: string,
): Promise<AssignmentRevisionResult> {
  const { data, error } = await client.rpc('reopen_assignment_submission', {
    p_submission_id: submissionId,
  });
  if (error) return { ok: false, ...mapAssignmentError(error) };
  if (typeof data !== 'number' || !Number.isSafeInteger(data) || data < 2) {
    return { ok: false, status: 502, code: 'unconfirmed', message: 'The revision result could not be confirmed. Check the current work before trying again.' };
  }
  return { ok: true, revisionNumber: data };
}

export async function attachAssignmentAsset(
  client: SupabaseClient,
  submissionId: string,
  mediaAssetId: string,
): Promise<AssignmentWriteResult> {
  return rpcWrite(client, 'attach_assignment_asset', {
    p_submission_id: submissionId,
    p_media_asset_id: mediaAssetId,
  });
}

export async function removeAssignmentAsset(
  client: SupabaseClient,
  submissionId: string,
  mediaAssetId: string,
): Promise<AssignmentWriteResult> {
  return rpcWrite(client, 'remove_assignment_asset', {
    p_submission_id: submissionId,
    p_media_asset_id: mediaAssetId,
  });
}

const ASSIGNMENT_COLUMNS =
  'id, course_id, course_version_id, cohort_id, title, instructions, due_after_days, due_at, accept_late, points_possible, status, revisions_allowed, revision_limit, created_at';
const SUBMISSION_COLUMNS =
  'id, assignment_id, learner_profile_id, course_enrolment_id, body_text, status, submitted_at, is_late, score_earned, feedback, marked_at, revision_number';
const REVISION_COLUMNS =
  'id, submission_id, revision_number, body_text, asset_ids, score_earned, feedback, submitted_at, is_late, marked_at, reopened_at';

// PostgREST can cap each result set even when no error is returned. Read an
// exact RLS-filtered count and continue from the number actually received; a
// deployment may have a lower row cap than our requested page size. Stable id
// tie-breakers avoid repeated rows when several timestamps are equal.
type PageResult = { data: unknown; count: number | null; error: { message: string } | null };
const ASSIGNMENT_READ_PAGE = 250;
const ASSIGNMENT_READ_ID_BATCH = 50;

async function readAssignmentPages<T extends { id: string }>(
  queryPage: (from: number, to: number) => PromiseLike<PageResult>,
): Promise<T[]> {
  const rows: T[] = [];
  const seen = new Set<string>();
  let total: number | null = null;
  for (;;) {
    const result = await queryPage(rows.length, rows.length + ASSIGNMENT_READ_PAGE - 1);
    if (result.error) throw new Error(result.error.message);
    if (!Array.isArray(result.data) || !Number.isSafeInteger(result.count) || result.count === null || result.count < 0)
      throw new Error('The assignment list could not be checked. Refresh and try again.');
    if (total === null) total = result.count;
    if (result.count !== total || rows.length + result.data.length > total || (result.data.length === 0 && rows.length < total))
      throw new Error('The assignment list changed while loading. Refresh and try again.');
    for (const value of result.data) {
      if (!value || typeof value !== 'object' || typeof value.id !== 'string' || !value.id || seen.has(value.id))
        throw new Error('The assignment list could not be checked. Refresh and try again.');
      seen.add(value.id);
      rows.push(value as T);
    }
    if (rows.length === total) return rows;
  }
}

function idBatches(ids: string[]): string[][] {
  const unique = [...new Set(ids)];
  const batches: string[][] = [];
  for (let index = 0; index < unique.length; index += ASSIGNMENT_READ_ID_BATCH)
    batches.push(unique.slice(index, index + ASSIGNMENT_READ_ID_BATCH));
  return batches;
}

export async function fetchCourseAssignments(
  client: SupabaseClient,
  args: { courseId: string; courseVersionId?: string },
): Promise<CourseAssignment[]> {
  const rows = await readAssignmentPages<AssignmentRow>((from, to) => {
    let query = client.from('course_assignments')
      .select(ASSIGNMENT_COLUMNS, { count: 'exact' })
      .eq('course_id', args.courseId).is('deleted_at', null);
    if (args.courseVersionId) query = query.eq('course_version_id', args.courseVersionId);
    return query.order('created_at', { ascending: true }).order('id', { ascending: true }).range(from, to);
  });
  return rows.map(mapAssignment);
}

export async function fetchCourseAssignment(
  client: SupabaseClient,
  assignmentId: string,
): Promise<CourseAssignment | null> {
  const { data, error } = await client
    .from('course_assignments')
    .select(ASSIGNMENT_COLUMNS)
    .eq('id', assignmentId)
    .is('deleted_at', null)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapAssignment(data as unknown as AssignmentRow) : null;
}

export async function fetchAssignmentSubmissions(
  client: SupabaseClient,
  assignmentIds: string[],
): Promise<AssignmentSubmission[]> {
  const rows: SubmissionRow[] = [];
  for (const ids of idBatches(assignmentIds)) {
    rows.push(...await readAssignmentPages<SubmissionRow>((from, to) => client
      .from('assignment_submissions').select(SUBMISSION_COLUMNS, { count: 'exact' })
      .in('assignment_id', ids).order('submitted_at', { ascending: true, nullsFirst: false })
      .order('id', { ascending: true }).range(from, to)));
  }
  rows.sort((a, b) => (a.submitted_at ?? '\uffff').localeCompare(b.submitted_at ?? '\uffff') || a.id.localeCompare(b.id));
  return rows.map(mapSubmission);
}

export async function fetchAssignmentSubmissionsForLearner(
  client: SupabaseClient,
  args: { assignmentIds: string[]; learnerProfileId: string },
): Promise<AssignmentSubmission[]> {
  const rows: SubmissionRow[] = [];
  for (const ids of idBatches(args.assignmentIds)) {
    rows.push(...await readAssignmentPages<SubmissionRow>((from, to) => client
      .from('assignment_submissions').select(SUBMISSION_COLUMNS, { count: 'exact' })
      .in('assignment_id', ids).eq('learner_profile_id', args.learnerProfileId)
      .order('id', { ascending: true }).range(from, to)));
  }
  return rows.map(mapSubmission);
}

export async function fetchAssignmentSubmission(
  client: SupabaseClient,
  args: { assignmentId: string; learnerProfileId: string },
): Promise<AssignmentSubmission | null> {
  const { data, error } = await client
    .from('assignment_submissions')
    .select(SUBMISSION_COLUMNS)
    .eq('assignment_id', args.assignmentId)
    .eq('learner_profile_id', args.learnerProfileId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapSubmission(data as unknown as SubmissionRow) : null;
}

export async function fetchAssignmentFileReferences(
  client: SupabaseClient,
  submissionIds: string[],
): Promise<AssignmentFileReference[]> {
  type FileRow = { id: string; submission_id: string; media_asset_id: string; position: number };
  const rows: FileRow[] = [];
  for (const ids of idBatches(submissionIds)) {
    rows.push(...await readAssignmentPages<FileRow>((from, to) => client
      .from('assignment_submission_assets').select('id, submission_id, media_asset_id, position', { count: 'exact' })
      .in('submission_id', ids).order('position', { ascending: true }).order('id', { ascending: true }).range(from, to)));
  }
  rows.sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
  return rows.map((row) => ({ id: row.id, submissionId: row.submission_id, mediaAssetId: row.media_asset_id, position: Number(row.position) }));
}

/** Recorded versions of marked work, oldest first. Row-level security decides who sees any. */
export async function fetchAssignmentRevisions(
  client: SupabaseClient,
  submissionIds: string[],
): Promise<AssignmentRevision[]> {
  const rows: RevisionRow[] = [];
  for (const ids of idBatches(submissionIds)) {
    rows.push(...await readAssignmentPages<RevisionRow>((from, to) => client
      .from('assignment_submission_revisions').select(REVISION_COLUMNS, { count: 'exact' })
      .in('submission_id', ids).order('revision_number', { ascending: true }).order('id', { ascending: true }).range(from, to)));
  }
  rows.sort((a, b) => a.revision_number - b.revision_number || a.id.localeCompare(b.id));
  return rows.map(mapRevision);
}

/** Deadline shown to one learner: absolute for a cohort, relative to enrolment otherwise. */
export function assignmentDeadline(
  assignment: Pick<CourseAssignment, 'cohortId' | 'dueAt' | 'dueAfterDays'>,
  enrolledAt: string,
): Date | null {
  if (assignment.cohortId) return assignment.dueAt ? new Date(assignment.dueAt) : null;
  if (assignment.dueAfterDays === null) return null;
  const enrolled = new Date(enrolledAt);
  if (!Number.isFinite(enrolled.getTime())) return null;
  return new Date(enrolled.getTime() + assignment.dueAfterDays * 24 * 60 * 60 * 1000);
}

/** What the revision policy says, in words a teacher reads next to a checkbox. */
