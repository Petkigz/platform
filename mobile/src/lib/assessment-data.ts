import type { SupabaseClient } from '@supabase/supabase-js';

export type NativeAssessmentType = 'practice' | 'graded' | 'final';

export type NativeAssessment = {
  id: string;
  title: string;
  instructions: string | null;
  type: NativeAssessmentType;
  pass_threshold: number | null;
  attempt_limit: number | null;
  lesson_id: string | null;
};

export type NativeQuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'true_false'
  | 'short_answer';

export type NativeQuestion = {
  id: string;
  assessment_id: string;
  type: NativeQuestionType;
  content: Record<string, unknown>;
  points: number;
  position: number;
  explanation: string | null;
  grading_method: 'automatic' | 'manual';
};

export type NativeAssessmentAttempt = {
  id: string;
  assessment_id: string;
  learner_profile_id: string;
  course_enrolment_id: string;
  attempt_number: number;
  status: 'in_progress' | 'submitted' | 'awaiting_manual_grading' | 'graded' | 'abandoned';
  score_earned: number | null;
  score_possible: number | null;
  passed: boolean | null;
};

export type NativeManualAssessmentFeedback = {
  prompt: string;
  feedback: string;
  score: number | null;
  points: number | null;
};

export type StartAttemptResult =
  | { ok: true; attempt: NativeAssessmentAttempt }
  | { ok: false; reason: 'limit' | 'unavailable' };

export type AnswerWriteResult =
  | { ok: true; held: boolean }
  | { ok: false; reason: 'already_submitted' | 'unavailable' };

export type SubmitAttemptResult =
  | { ok: true; attempt: NativeAssessmentAttempt }
  | { ok: false; reason: 'unanswered' | 'already_submitted' | 'unavailable' };

const ASSESSMENT_COLUMNS =
  'id, title, instructions, type, pass_threshold, attempt_limit, lesson_id';

// answer_key is intentionally excluded. It is protected by column privileges,
// and grading belongs only to the database's grade_response() path.
export const NATIVE_QUESTION_COLUMNS =
  'id, assessment_id, type, content, points, position, explanation, grading_method';

const ATTEMPT_COLUMNS =
  'id, assessment_id, learner_profile_id, course_enrolment_id, attempt_number, status, score_earned, score_possible, passed';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function numberOrNull(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const result = Number(value);
  return Number.isFinite(result) ? result : null;
}

function normalizeAssessment(value: unknown): NativeAssessment | null {
  if (!isRecord(value)
      || typeof value.id !== 'string'
      || typeof value.title !== 'string'
      || !['practice', 'graded', 'final'].includes(String(value.type))) return null;

  const attemptLimit = value.attempt_limit === null || value.attempt_limit === undefined
    ? null
    : Number(value.attempt_limit);
  if (attemptLimit !== null && (!Number.isInteger(attemptLimit) || attemptLimit < 1)) return null;

  return {
    id: value.id,
    title: value.title,
    instructions: typeof value.instructions === 'string' ? value.instructions : null,
    type: value.type as NativeAssessmentType,
    pass_threshold: numberOrNull(value.pass_threshold),
    attempt_limit: attemptLimit,
    lesson_id: typeof value.lesson_id === 'string' ? value.lesson_id : null,
  };
}

function normalizeQuestion(value: unknown): NativeQuestion | null {
  if (!isRecord(value)
      || typeof value.id !== 'string'
      || typeof value.assessment_id !== 'string'
      || !['single_choice', 'multiple_choice', 'true_false', 'short_answer'].includes(String(value.type))
      || !isRecord(value.content)) return null;

  const points = numberOrNull(value.points);
  const position = numberOrNull(value.position);
  if (points === null || position === null) return null;

  return {
    id: value.id,
    assessment_id: value.assessment_id,
    type: value.type as NativeQuestionType,
    content: value.content,
    points,
    position,
    explanation: typeof value.explanation === 'string' ? value.explanation : null,
    grading_method: value.grading_method === 'manual' ? 'manual' : 'automatic',
  };
}

function normalizeAttempt(value: unknown): NativeAssessmentAttempt | null {
  if (!isRecord(value)
      || typeof value.id !== 'string'
      || typeof value.assessment_id !== 'string'
      || typeof value.learner_profile_id !== 'string'
      || typeof value.course_enrolment_id !== 'string'
      || !Number.isInteger(Number(value.attempt_number))
      || !['in_progress', 'submitted', 'awaiting_manual_grading', 'graded', 'abandoned'].includes(String(value.status))) {
    return null;
  }

  const earned = numberOrNull(value.score_earned);
  const possible = numberOrNull(value.score_possible);
  return {
    id: value.id,
    assessment_id: value.assessment_id,
    learner_profile_id: value.learner_profile_id,
    course_enrolment_id: value.course_enrolment_id,
    attempt_number: Number(value.attempt_number),
    status: value.status as NativeAssessmentAttempt['status'],
    score_earned: earned,
    score_possible: possible,
    passed: typeof value.passed === 'boolean' ? value.passed : null,
  };
}

export async function fetchAssessmentsForVersion(
  client: SupabaseClient,
  courseVersionId: string,
): Promise<NativeAssessment[]> {
  const { data, error } = await client
    .from('assessments')
    .select(ASSESSMENT_COLUMNS)
    .eq('course_version_id', courseVersionId)
    .eq('status', 'active')
    .order('title', { ascending: true });

  if (error) throw new Error('Assessment list unavailable.');
  return (data ?? []).map(normalizeAssessment).filter((row): row is NativeAssessment => row !== null);
}

export async function fetchAssessmentForVersion(
  client: SupabaseClient,
  args: { assessmentId: string; courseVersionId: string },
): Promise<NativeAssessment | null> {
  const { data, error } = await client
    .from('assessments')
    .select(ASSESSMENT_COLUMNS)
    .eq('id', args.assessmentId)
    .eq('course_version_id', args.courseVersionId)
    .eq('status', 'active')
    .maybeSingle();

  if (error) throw new Error('Assessment unavailable.');
  return normalizeAssessment(data);
}

export async function fetchAssessmentQuestions(
  client: SupabaseClient,
  assessmentId: string,
): Promise<NativeQuestion[]> {
  const { data, error } = await client
    .from('assessment_questions')
    .select(NATIVE_QUESTION_COLUMNS)
    .eq('assessment_id', assessmentId)
    .order('position', { ascending: true });

  if (error) throw new Error('Assessment questions unavailable.');
  const rows = (data ?? []).map(normalizeQuestion);
  if (rows.some((row) => row === null)) throw new Error('Assessment questions unavailable.');
  const questions = rows.filter((row): row is NativeQuestion => row !== null);
  if (questions.some((question) =>
    (question.type === 'single_choice' || question.type === 'multiple_choice')
      && choicesForQuestion(question).length === 0)) {
    throw new Error('Assessment questions unavailable.');
  }
  return questions;
}

export async function fetchAssessmentAttempts(
  client: SupabaseClient,
  args: { assessmentId: string; learnerProfileId: string },
): Promise<NativeAssessmentAttempt[]> {
  const { data, error } = await client
    .from('assessment_attempts')
    .select(ATTEMPT_COLUMNS)
    .eq('assessment_id', args.assessmentId)
    .eq('learner_profile_id', args.learnerProfileId)
    .order('attempt_number', { ascending: false });

  if (error) throw new Error('Assessment attempts unavailable.');
  return (data ?? []).map(normalizeAttempt).filter((row): row is NativeAssessmentAttempt => row !== null);
}

export async function fetchSavedAssessmentAnswers(
  client: SupabaseClient,
  attemptId: string,
): Promise<Record<string, unknown>> {
  const { data, error } = await client
    .from('assessment_responses')
    .select('question_id, response_content')
    .eq('assessment_attempt_id', attemptId);

  if (error) throw new Error('Saved answers unavailable.');
  const answers: Record<string, unknown> = {};
  for (const row of data ?? []) {
    if (isRecord(row) && typeof row.question_id === 'string'
        && row.response_content !== null && row.response_content !== undefined) {
      answers[row.question_id] = row.response_content;
    }
  }
  return answers;
}

/**
 * Teacher comments on manually graded answers, only after the whole attempt is
 * graded. Automatic-question correctness is deliberately not part of this
 * projection, so a result screen cannot become an answer key for the next try.
 */
export async function fetchManualAssessmentFeedback(
  client: SupabaseClient,
  attempt: Pick<NativeAssessmentAttempt, 'id' | 'status'>,
): Promise<NativeManualAssessmentFeedback[]> {
  if (attempt.status !== 'graded') return [];

  const { data, error } = await client
    .from('assessment_responses')
    .select('score, grading_feedback, assessment_questions ( content, points, grading_method )')
    .eq('assessment_attempt_id', attempt.id);

  if (error) throw new Error('Assessment feedback unavailable.');
  const feedback: NativeManualAssessmentFeedback[] = [];
  for (const row of data ?? []) {
    if (!isRecord(row) || typeof row.grading_feedback !== 'string' || !row.grading_feedback.trim()) continue;
    // This foreign-key relationship is one question per response; PostgREST
    // returns the joined row as one object, not a collection.
    const rawQuestion = row.assessment_questions;
    if (!isRecord(rawQuestion) || rawQuestion.grading_method !== 'manual') continue;
    const content = isRecord(rawQuestion.content) ? rawQuestion.content : {};
    const promptValue = content.prompt ?? content.text ?? content.question;
    feedback.push({
      prompt: typeof promptValue === 'string' ? promptValue : '',
      feedback: row.grading_feedback,
      score: numberOrNull(row.score),
      points: numberOrNull(rawQuestion.points),
    });
  }
  return feedback;
}

/**
 * The database trigger remains authoritative for the attempt limit. This
 * preflight only avoids an unnecessary insert and recovers a concurrent open
 * attempt; it never grades or decides whether a response is correct.
 */
export async function startAssessmentAttempt(
  client: SupabaseClient,
  args: {
    assessmentId: string;
    learnerProfileId: string;
    enrolmentId: string;
    attemptLimit: number | null;
  },
): Promise<StartAttemptResult> {
  let attempts: NativeAssessmentAttempt[];
  try {
    attempts = await fetchAssessmentAttempts(client, {
      assessmentId: args.assessmentId,
      learnerProfileId: args.learnerProfileId,
    });
  } catch {
    return { ok: false, reason: 'unavailable' };
  }

  const open = attempts.find((attempt) =>
    attempt.course_enrolment_id === args.enrolmentId && attempt.status === 'in_progress');
  if (open) return { ok: true, attempt: open };

  async function findConcurrentOpenAttempt(): Promise<NativeAssessmentAttempt | null> {
    try {
      const latest = await fetchAssessmentAttempts(client, {
        assessmentId: args.assessmentId,
        learnerProfileId: args.learnerProfileId,
      });
      return latest.find((attempt) =>
        attempt.course_enrolment_id === args.enrolmentId && attempt.status === 'in_progress') ?? null;
    } catch {
      return null;
    }
  }

  const used = attempts.filter((attempt) => attempt.status !== 'abandoned').length;
  if (args.attemptLimit !== null && used >= args.attemptLimit) {
    return { ok: false, reason: 'limit' };
  }

  const nextNumber = Math.max(0, ...attempts.map((attempt) => attempt.attempt_number)) + 1;
  let inserted: { data: unknown; error: { message: string } | null };
  try {
    inserted = await client
      .from('assessment_attempts')
      .insert({
        assessment_id: args.assessmentId,
        learner_profile_id: args.learnerProfileId,
        course_enrolment_id: args.enrolmentId,
        attempt_number: nextNumber,
        status: 'in_progress',
      })
      .select(ATTEMPT_COLUMNS)
      .single();
  } catch {
    // The server may have committed before the connection was lost. Resume
    // that attempt if the read-after-write confirms it rather than inviting a
    // second insert.
    const concurrent = await findConcurrentOpenAttempt();
    return concurrent ? { ok: true, attempt: concurrent } : { ok: false, reason: 'unavailable' };
  }

  if (!inserted.error) {
    const attempt = normalizeAttempt(inserted.data);
    return attempt ? { ok: true, attempt } : { ok: false, reason: 'unavailable' };
  }

  // If another device started the attempt or won the attempt-number race, use
  // the database's current row instead of asking the learner to spend another.
  const concurrent = await findConcurrentOpenAttempt();
  if (concurrent) return { ok: true, attempt: concurrent };

  if (/permitted attempts/i.test(inserted.error.message)) return { ok: false, reason: 'limit' };
  return { ok: false, reason: 'unavailable' };
}

export async function saveAssessmentAnswer(
  client: SupabaseClient,
  args: { attemptId: string; questionId: string; content: unknown },
): Promise<AnswerWriteResult> {
  try {
    const { data, error } = await client.rpc('save_assessment_response', {
      p_attempt_id: args.attemptId,
      p_question_id: args.questionId,
      p_content: args.content ?? null,
    });

    if (error) {
      if (/already been submitted/i.test(error.message)) {
        return { ok: false, reason: 'already_submitted' };
      }
      return { ok: false, reason: 'unavailable' };
    }
    if (typeof data !== 'boolean') return { ok: false, reason: 'unavailable' };
    return { ok: true, held: data };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

export async function submitAssessmentAttempt(
  client: SupabaseClient,
  attemptId: string,
): Promise<SubmitAttemptResult> {
  try {
    const { data, error } = await client.rpc('submit_assessment_attempt', {
      p_attempt_id: attemptId,
    });

    if (error) {
      if (/unanswered questions/i.test(error.message)) return { ok: false, reason: 'unanswered' };
      if (/cannot be submitted|already been submitted/i.test(error.message)) {
        return { ok: false, reason: 'already_submitted' };
      }
      return { ok: false, reason: 'unavailable' };
    }

    const row = Array.isArray(data) ? data[0] : data;
    const attempt = normalizeAttempt(row);
    return attempt ? { ok: true, attempt } : { ok: false, reason: 'unavailable' };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

export function promptForQuestion(question: NativeQuestion): string {
  const value = question.content.prompt ?? question.content.text ?? question.content.question;
  return typeof value === 'string' ? value : '';
}

export function choicesForQuestion(question: NativeQuestion): { id: string; text: string }[] {
  if (question.type === 'true_false') {
    return [{ id: 'true', text: 'True' }, { id: 'false', text: 'False' }];
  }

  const raw = question.content.choices ?? question.content.options;
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((value) => {
    if (!isRecord(value)) return [];
    const id = value.id ?? value.value;
    const text = value.text ?? value.label;
    return typeof id === 'string' && typeof text === 'string' ? [{ id, text }] : [];
  });
}

export function hasAssessmentAnswer(value: unknown): boolean {
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return value !== null && value !== undefined;
}

export function sameAssessmentAnswer(left: unknown, right: unknown): boolean {
  if (Array.isArray(left) && Array.isArray(right)) {
    return left.length === right.length && left.every((value, index) => value === right[index]);
  }
  return left === right;
}

export function assessmentTypeLabel(type: NativeAssessmentType): string {
  if (type === 'practice') return 'Practice';
  if (type === 'final') return 'Final assessment';
  return 'Graded';
}
