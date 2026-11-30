import type { SupabaseClient } from '@supabase/supabase-js';

import {
  ASSIGNMENT_MOVE_NOTE,
  assignmentEditRefusalOf,
  checkAssignmentEdit,
  checkAssignmentMove,
  checkMark,
  checkNewAssignment,
  checkRevisingRule,
  type AssignmentEditFailure,
  type AssignmentEditOutcome,
} from './assignment-edit.ts';

// ---------------------------------------------------------------------------
// The five things the list of a teacher's assignments asks for, asked of the
// database.
//
// Each is checked first (`assignment-edit.ts`), sent, and answered by a name:
// what was done, or what it was refused with. The database's sentence is read
// here and goes no further than the log. A request that could not be made,
// and an answer that does not say what was done, are `unsure`: it may have
// been saved. Who may do each is the database's to say: these send no actor.
// ---------------------------------------------------------------------------

type Failed = { code?: string | null; message?: string | null };

/** A request that never reached the database: no state, which `assignmentEditRefusalOf` reads as no answer. */
const unanswered = () => ({ data: null, error: { code: '', message: 'the request could not be made' } as Failed });

/** What the database refused, as a name. Only what has no name of its own is a fault worth a line in the log. */
function refusedBy(what: string, error: Failed): AssignmentEditFailure {
  const failure = assignmentEditRefusalOf({ message: error.message, state: error.code });
  if (failure.code === 'refused' || failure.code === 'unsure') {
    console.error(`assignments: ${what} was ${failure.code}: ${error.message}`);
  }
  return failure;
}

function unsure(what: string): AssignmentEditFailure {
  console.error(`assignments: ${what} was sent and the answer did not say what was done`);
  return { ok: false, code: 'unsure' };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
/** Four of the five answer nothing when they have done it: an answer with something in it is not theirs. */
const nothing = (data: unknown) => data === null || data === undefined || data === '';

/** A new assignment, made as a draft. The database answers the assignment it made. */
export async function makeAssignment(supabase: SupabaseClient, raw: unknown): Promise<AssignmentEditOutcome> {
  const checked = checkNewAssignment(raw);
  if (!checked.ok) return checked;
  const what = 'making an assignment';
  const { data, error } = await supabase.rpc('create_course_assignment', {
    p_course_version_id: checked.value.versionId,
    p_cohort_id: checked.value.classId,
    p_title: checked.value.title,
    p_instructions: checked.value.instructions,
    p_due_after_days: checked.value.days,
    p_due_at: checked.value.dueAt,
    p_accept_late: checked.value.late,
    p_points_possible: checked.value.points,
  }).then((r) => r, unanswered);
  if (error) return refusedBy(what, error);
  if (typeof data !== 'string' || !UUID.test(data)) return unsure(what);
  return { ok: true, note: 'made' };
}

/** A draft, changed. */
export async function editAssignment(supabase: SupabaseClient, raw: unknown): Promise<AssignmentEditOutcome> {
  const checked = checkAssignmentEdit(raw);
  if (!checked.ok) return checked;
  const what = 'changing a draft assignment';
  const { data, error } = await supabase.rpc('update_course_assignment_draft', {
    p_assignment_id: checked.value.assignmentId,
    p_title: checked.value.title,
    p_instructions: checked.value.instructions,
    p_due_after_days: checked.value.days,
    p_due_at: checked.value.dueAt,
    p_accept_late: checked.value.late,
    p_points_possible: checked.value.points,
  }).then((r) => r, unanswered);
  if (error) return refusedBy(what, error);
  if (!nothing(data)) return unsure(what);
  return { ok: true, note: 'edited' };
}

/** Opened to learners, closed to new work, or cancelled. */
export async function moveAssignment(supabase: SupabaseClient, raw: unknown): Promise<AssignmentEditOutcome> {
  const checked = checkAssignmentMove(raw);
  if (!checked.ok) return checked;
  const what = `moving an assignment to ${checked.value.to}`;
  const { data, error } = await supabase.rpc('set_course_assignment_status', {
    p_assignment_id: checked.value.assignmentId,
    p_status: checked.value.to,
  }).then((r) => r, unanswered);
  if (error) return refusedBy(what, error);
  if (!nothing(data)) return unsure(what);
  return { ok: true, note: ASSIGNMENT_MOVE_NOTE[checked.value.to] };
}

/** Whether marked work may be revised, and how many versions of it. */
export async function ruleAssignment(supabase: SupabaseClient, raw: unknown): Promise<AssignmentEditOutcome> {
  const checked = checkRevisingRule(raw);
  if (!checked.ok) return checked;
  const what = 'changing whether work may be revised';
  const { data, error } = await supabase.rpc('set_assignment_revision_policy', {
    p_assignment_id: checked.value.assignmentId,
    p_revisions_allowed: checked.value.allowed,
    p_revision_limit: checked.value.versions,
  }).then((r) => r, unanswered);
  if (error) return refusedBy(what, error);
  if (!nothing(data)) return unsure(what);
  return { ok: true, note: 'rule' };
}

/** A piece of work, marked and sent back. */
export async function markWork(supabase: SupabaseClient, raw: unknown): Promise<AssignmentEditOutcome> {
  const checked = checkMark(raw);
  if (!checked.ok) return checked;
  const what = 'marking a piece of work';
  const { data, error } = await supabase.rpc('mark_assignment_submission', {
    p_submission_id: checked.value.workId,
    p_score: checked.value.score,
    p_feedback: checked.value.feedback,
  }).then((r) => r, unanswered);
  if (error) return refusedBy(what, error);
  if (!nothing(data)) return unsure(what);
  return { ok: true, note: 'marked' };
}
