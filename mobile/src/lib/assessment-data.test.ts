import assert from 'node:assert/strict';
import test from 'node:test';

import type { SupabaseClient } from '@supabase/supabase-js';
import {
  choicesForQuestion,
  fetchAssessmentQuestions,
  fetchManualAssessmentFeedback,
  hasAssessmentAnswer,
  promptForQuestion,
  saveAssessmentAnswer,
  sameAssessmentAnswer,
  startAssessmentAttempt,
  submitAssessmentAttempt,
  type NativeAssessmentAttempt,
  type NativeQuestion,
} from './assessment-data.ts';

type QueryResult = { data: unknown; error: { message: string } | null };

function fakeClient({
  tableData = {},
  rpcResults = {},
  insertResult,
}: {
  tableData?: Record<string, unknown[]>;
  rpcResults?: Record<string, QueryResult>;
  insertResult?: QueryResult;
} = {}) {
  const calls: Array<{ kind: string; table?: string; name?: string; args?: unknown; columns?: string }> = [];

  const client = {
    from(table: string) {
      let filters: Array<[string, unknown]> = [];
      let result: QueryResult = { data: tableData[table] ?? [], error: null };
      const builder = {
        select(columns: string) {
          calls.push({ kind: 'select', table, columns });
          return builder;
        },
        eq(column: string, value: unknown) {
          filters.push([column, value]);
          return builder;
        },
        order() { return builder; },
        limit() { return builder; },
        insert(args: unknown) {
          calls.push({ kind: 'insert', table, args });
          result = insertResult ?? { data: args, error: null };
          return builder;
        },
        single() { return Promise.resolve(result); },
        maybeSingle() { return Promise.resolve(result); },
        then(resolve: (value: QueryResult) => unknown, reject?: (reason: unknown) => unknown) {
          const rows = (tableData[table] ?? []).filter((row) =>
            filters.every(([column, value]) =>
              typeof row === 'object' && row !== null && (row as Record<string, unknown>)[column] === value));
          return Promise.resolve({ data: rows, error: null }).then(resolve, reject);
        },
      };
      return builder;
    },
    rpc(name: string, args: unknown) {
      calls.push({ kind: 'rpc', name, args });
      return Promise.resolve(rpcResults[name] ?? { data: null, error: null });
    },
  };

  return { client: client as unknown as SupabaseClient, calls };
}

function question(overrides: Partial<NativeQuestion> = {}): NativeQuestion {
  return {
    id: 'question-1',
    assessment_id: 'assessment-1',
    type: 'single_choice',
    content: { prompt: 'Which choice?', choices: [{ id: 'a', text: 'First' }] },
    points: 1,
    position: 0,
    explanation: null,
    grading_method: 'automatic',
    ...overrides,
  };
}

function attempt(overrides: Partial<NativeAssessmentAttempt> = {}): NativeAssessmentAttempt {
  return {
    id: 'attempt-1',
    assessment_id: 'assessment-1',
    learner_profile_id: 'learner-1',
    course_enrolment_id: 'enrolment-previous',
    attempt_number: 1,
    status: 'graded',
    score_earned: 1,
    score_possible: 1,
    passed: true,
    ...overrides,
  };
}

test('native question reads only granted columns and drops any supplied answer key', async () => {
  const { client, calls } = fakeClient({
    tableData: {
      assessment_questions: [{
        id: 'question-1',
        assessment_id: 'assessment-1',
        type: 'single_choice',
        content: { prompt: 'Which choice?', choices: [{ id: 'a', text: 'First' }] },
        points: '2',
        position: 1,
        explanation: null,
        grading_method: 'automatic',
        answer_key: { correct: 'a' },
      }],
    },
  });

  const rows = await fetchAssessmentQuestions(client, 'assessment-1');
  const select = calls.find((call) => call.kind === 'select');

  assert.equal(select?.columns?.includes('*'), false);
  assert.equal(select?.columns?.includes('answer_key'), false);
  assert.deepEqual(rows[0], {
    id: 'question-1',
    assessment_id: 'assessment-1',
    type: 'single_choice',
    content: { prompt: 'Which choice?', choices: [{ id: 'a', text: 'First' }] },
    points: 2,
    position: 1,
    explanation: null,
    grading_method: 'automatic',
  });
  assert.equal('answer_key' in rows[0]!, false);
});

test('question prompts, choices, and true/false labels are parsed defensively', () => {
  assert.equal(promptForQuestion(question()), 'Which choice?');
  assert.deepEqual(choicesForQuestion(question()), [{ id: 'a', text: 'First' }]);
  assert.deepEqual(choicesForQuestion(question({ type: 'true_false', content: { prompt: 'Statement' } })), [
    { id: 'true', text: 'True' },
    { id: 'false', text: 'False' },
  ]);
  assert.deepEqual(choicesForQuestion(question({
    content: { choices: [{ id: 'ok', text: 'Okay' }, { id: 7, text: 'Bad' }, null] },
  })), [{ id: 'ok', text: 'Okay' }]);
});

test('empty drafts are not answered, while valid false and multiple-choice responses are', () => {
  assert.equal(hasAssessmentAnswer(undefined), false);
  assert.equal(hasAssessmentAnswer(null), false);
  assert.equal(hasAssessmentAnswer('  '), false);
  assert.equal(hasAssessmentAnswer([]), false);
  assert.equal(hasAssessmentAnswer(false), true);
  assert.equal(hasAssessmentAnswer('answer'), true);
  assert.equal(hasAssessmentAnswer(['choice-a']), true);
  assert.equal(sameAssessmentAnswer(['a', 'b'], ['a', 'b']), true);
  assert.equal(sameAssessmentAnswer(['a', 'b'], ['b', 'a']), false);
});

test('graded results expose manual teacher comments, not automatic-question correctness', async () => {
  const { client, calls } = fakeClient({
    tableData: {
      assessment_responses: [
        {
          assessment_attempt_id: 'attempt-1',
          score: '2',
          grading_feedback: 'Good reasoning; add one example next time.',
          assessment_questions: {
            content: { prompt: 'Explain your answer.' },
            points: '3',
            grading_method: 'manual',
          },
        },
        {
          assessment_attempt_id: 'attempt-1',
          score: '1',
          grading_feedback: 'This text is not shown for automatic questions.',
          assessment_questions: {
            content: { prompt: 'Which choice?' },
            points: '1',
            grading_method: 'automatic',
          },
        },
      ],
    },
  });

  const feedback = await fetchManualAssessmentFeedback(client, { id: 'attempt-1', status: 'graded' });
  const select = calls.find((call) => call.kind === 'select');

  assert.deepEqual(feedback, [{
    prompt: 'Explain your answer.',
    feedback: 'Good reasoning; add one example next time.',
    score: 2,
    points: 3,
  }]);
  assert.equal(select?.columns?.includes('answer_key'), false);
  assert.equal(select?.columns?.includes('is_correct'), false);
});

test('ungraded attempts do not trigger a feedback query', async () => {
  const { client, calls } = fakeClient();
  const feedback = await fetchManualAssessmentFeedback(client, { id: 'attempt-1', status: 'awaiting_manual_grading' });
  assert.deepEqual(feedback, []);
  assert.deepEqual(calls, []);
});

test('attempt preflight counts the learner across enrolments and ignores abandoned attempts', async () => {
  const { client, calls } = fakeClient({
    tableData: {
      assessment_attempts: [
        attempt({ status: 'graded', course_enrolment_id: 'old-enrolment' }),
        attempt({ id: 'attempt-abandoned', attempt_number: 2, status: 'abandoned' }),
      ],
    },
  });

  const result = await startAssessmentAttempt(client, {
    assessmentId: 'assessment-1',
    learnerProfileId: 'learner-1',
    enrolmentId: 'current-enrolment',
    attemptLimit: 1,
  });

  assert.deepEqual(result, { ok: false, reason: 'limit' });
  assert.equal(calls.some((call) => call.kind === 'insert'), false);
});

test('the database attempt-limit trigger remains authoritative after a passing preflight', async () => {
  const { client, calls } = fakeClient({
    insertResult: { data: null, error: { message: 'learner has used all 1 permitted attempts' } },
  });

  const result = await startAssessmentAttempt(client, {
    assessmentId: 'assessment-1',
    learnerProfileId: 'learner-1',
    enrolmentId: 'current-enrolment',
    attemptLimit: null,
  });

  assert.deepEqual(result, { ok: false, reason: 'limit' });
  assert.equal(calls.some((call) => call.kind === 'insert'), true);
});

test('saving sends only the answer through the restricted writer, never a mark', async () => {
  const { client, calls } = fakeClient({
    rpcResults: { save_assessment_response: { data: true, error: null } },
  });

  const result = await saveAssessmentAnswer(client, {
    attemptId: 'attempt-1',
    questionId: 'question-1',
    content: ['a'],
  });

  assert.deepEqual(result, { ok: true, held: true });
  assert.deepEqual(calls[0], {
    kind: 'rpc',
    name: 'save_assessment_response',
    args: { p_attempt_id: 'attempt-1', p_question_id: 'question-1', p_content: ['a'] },
  });
  assert.equal(JSON.stringify(calls).includes('score'), false);
});

test('submit uses the server grader and maps unanswered errors to a safe reason', async () => {
  const { client, calls } = fakeClient({
    rpcResults: {
      submit_assessment_attempt: {
        data: null,
        error: { message: 'attempt abc has unanswered questions' },
      },
    },
  });

  const result = await submitAssessmentAttempt(client, 'attempt-1');

  assert.deepEqual(result, { ok: false, reason: 'unanswered' });
  assert.deepEqual(calls[0], {
    kind: 'rpc',
    name: 'submit_assessment_attempt',
    args: { p_attempt_id: 'attempt-1' },
  });
  assert.equal(JSON.stringify(calls).includes('answer_key'), false);
  assert.equal(JSON.stringify(calls).includes('score'), false);
});
