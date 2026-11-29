import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SupabaseClient } from '@supabase/supabase-js';

import { createCourse } from './authoring.ts';
import { newCourseAnswerOf, newCourseSentence, type NewCourseWords } from './course-create.ts';

// Creating a course from `/teach`, which is written in the reader's language
// since 2026-11-28: the address a title is given, what the library answers,
// and how the form reads the route.

// What a slug is made of is in `course-address.test.ts`.

type Step = { data?: unknown; error?: { message: string; code?: string } | null };
function client(course: Step | Step[], version: Step = { data: { id: 'v1' } }) {
  const inserts: { table: string; row: Record<string, unknown> }[] = [];
  // A list answers the first attempt at a course, then the second; one answer is given every time.
  const answers = Array.isArray(course) ? [...course] : null;
  const supabase = {
    from(table: string) {
      return {
        insert(row: Record<string, unknown>) {
          inserts.push({ table, row });
          const step = table !== 'courses' ? version : answers ? (answers.shift() ?? { error: { message: 'no answer was prepared' } }) : (course as Step);
          return { select: () => ({ single: async () => ({ data: step.data ?? null, error: step.error ?? null }) }) };
        },
      };
    },
  } as unknown as SupabaseClient;
  return { supabase, inserts };
}

test('creating a course answers with a reason, never a sentence', async () => {
  const made = client({ data: { id: 'c1' } });
  assert.deepEqual(await createCourse(made.supabase, { title: ' مقدمة في التجويد ', userId: 'u1' }), {
    ok: true,
    value: { courseId: 'c1', versionId: 'v1' },
  });
  assert.equal(made.inserts[0]?.row.title, 'مقدمة في التجويد');
  // The address is the title in its own letters (the owner's decision, 2026-11-29).
  assert.equal(made.inserts[0]?.row.slug, 'مقدمة-في-التجويد');
  assert.equal(made.inserts.length, 2);
  assert.deepEqual(made.inserts[1]?.row, { course_id: 'c1', version_number: 1, created_by: 'u1' });

  // No title, or punctuation alone: nothing is sent.
  for (const title of ['', '   ', '???']) {
    const none = client({ data: { id: 'c1' } });
    assert.deepEqual(await createCourse(none.supabase, { title, userId: 'u1' }), { ok: false, code: 'title' });
    assert.equal(none.inserts.length, 0);
  }

  const taken = client({ error: { code: '23505', message: 'duplicate key value violates unique constraint "courses_slug_key"' } });
  assert.deepEqual(await createCourse(taken.supabase, { title: 'Tajweed', userId: 'u1' }), { ok: false, code: 'duplicate' });

  const refused = client({ error: { code: '42501', message: 'new row violates row-level security policy for table "courses"' } });
  assert.deepEqual(await createCourse(refused.supabase, { title: 'Tajweed', userId: 'u1' }), {
    ok: false,
    code: 'refused',
    said: 'new row violates row-level security policy for table "courses"',
  });
  assert.equal(refused.inserts.length, 1);
});

const OLD_CHECK = { code: '23514', message: 'new row for relation "courses" violates check constraint "courses_slug_check"' };

test('a database that has not taken the new check still gets its course, at an address nobody chose', async () => {
  const behind = client([{ error: OLD_CHECK }, { data: { id: 'c2' } }]);
  assert.deepEqual(await createCourse(behind.supabase, { title: 'Tajweed مقدمة', userId: 'u1' }), {
    ok: true,
    value: { courseId: 'c2', versionId: 'v1' },
  });
  assert.deepEqual(behind.inserts.map((i) => i.table), ['courses', 'courses', 'course_versions']);
  assert.equal(behind.inserts[0]?.row.slug, 'tajweed-مقدمة');
  assert.match(String(behind.inserts[1]?.row.slug), /^tajweed-[0-9a-f]{10}$/u);
  // The title is sent as written both times.
  assert.equal(behind.inserts[1]?.row.title, 'Tajweed مقدمة');

  // The second attempt's answer is the one reported, whatever it is.
  const twice = client([{ error: OLD_CHECK }, { error: { code: '42501', message: 'no' } }]);
  assert.deepEqual(await createCourse(twice.supabase, { title: 'مقدمة', userId: 'u1' }), { ok: false, code: 'refused', said: 'no' });
  assert.equal(twice.inserts.length, 2);
  const lost = client([{ error: OLD_CHECK }, { error: { message: '<html>502</html>' } }]);
  assert.deepEqual(await createCourse(lost.supabase, { title: 'مقدمة', userId: 'u1' }), { ok: false, code: 'unsure' });

  // Not tried again: a plain address the check refused (it cannot be the letters), another
  // check, another code with the same words, and never a third time.
  for (const [title, error] of [
    ['Tajweed', OLD_CHECK],
    ['مقدمة', { code: '23514', message: 'new row for relation "courses" violates check constraint "courses_title_check"' }],
    ['مقدمة', { code: '42501', message: 'courses_slug_check' }],
  ] as const) {
    const once = client([{ error }, { data: { id: 'never' } }]);
    assert.deepEqual(await createCourse(once.supabase, { title, userId: 'u1' }), { ok: false, code: 'refused', said: error.message });
    assert.equal(once.inserts.length, 1, title);
  }
  const still = client([{ error: OLD_CHECK }, { error: OLD_CHECK }, { data: { id: 'never' } }]);
  assert.deepEqual(await createCourse(still.supabase, { title: 'مقدمة', userId: 'u1' }), { ok: false, code: 'refused', said: OLD_CHECK.message });
  assert.equal(still.inserts.length, 2);
});

test('no answer is not called a refusal, and neither is a course left without its version', async () => {
  // A gateway's page has no code; class 08 is the connection itself.
  for (const error of [{ message: '<html>502 Bad Gateway</html>' }, { code: '08006', message: 'connection failure' }, { code: '', message: 'fetch failed' }]) {
    const lost = client({ error });
    assert.deepEqual(await createCourse(lost.supabase, { title: 'Tajweed', userId: 'u1' }), { ok: false, code: 'unsure' });
  }
  // The course row exists; "not created" would be false and would invite a second one.
  const half = client({ data: { id: 'c1' } }, { error: { code: '42501', message: 'new row violates row-level security policy' } });
  assert.deepEqual(await createCourse(half.supabase, { title: 'Tajweed', userId: 'u1' }), { ok: false, code: 'unsure' });
});

const WORDS: NewCourseWords = {
  title: 'T', field: 'F', example: 'X', create: 'C', creating: 'C…',
  eTitle: 'title!', eDuplicate: 'duplicate!', eRefused: 'refused:', eUnsure: 'unsure!', eSignedOut: 'signed out!',
  markEnglish: true,
};
const ID = '0b9f6a52-3c1e-4d7a-9a55-6f2f0c1d2e3f';

test('the form believes only an answer of the route’s own', () => {
  assert.deepEqual(newCourseAnswerOf(200, { ok: true, value: { courseId: ID, versionId: 'v' } }), { ok: true, courseId: ID });
  assert.deepEqual(newCourseAnswerOf(400, { ok: false, code: 'title' }), { ok: false, refusal: 'title', said: null });
  assert.deepEqual(newCourseAnswerOf(409, { ok: false, code: 'duplicate' }), { ok: false, refusal: 'duplicate', said: null });
  assert.deepEqual(newCourseAnswerOf(400, { ok: false, code: 'refused', said: ' no ' }), { ok: false, refusal: 'refused', said: 'no' });
  assert.deepEqual(newCourseAnswerOf(401, { ok: false, code: 'rejected', message: 'Sign in first.' }), { ok: false, refusal: 'signedOut', said: null });
  assert.deepEqual(newCourseAnswerOf(401, null), { ok: false, refusal: 'signedOut', said: null });
  const unsure = { ok: false, refusal: 'unsure', said: null };
  for (const [status, body] of [
    [0, null],                                        // the connection went
    [502, null],                                      // a gateway's page
    [502, { ok: false, code: 'unsure' }],             // the route itself does not know
    [200, { ok: true }],                              // a success that names no course
    [200, { ok: true, value: { courseId: '../x' } }], // or names something that is no id
    [200, 'ok'],
    [400, { ok: false, code: 'refused' }],            // a refusal with nothing said
    [400, { ok: false, code: 'refused', said: '  ' }],
    [400, { ok: false, code: 'rejected', message: 'Malformed request.' }],
    [500, { error: 'x' }],
    [200, []],
  ] as const) {
    assert.deepEqual(newCourseAnswerOf(status, body), unsure, JSON.stringify([status, body]));
  }
  // The database's sentence is cut, so a page of it cannot fill the form.
  const long = newCourseAnswerOf(400, { ok: false, code: 'refused', said: 'x'.repeat(2000) });
  assert.equal(long.ok === false && long.said?.length, 500);
});

test('each refusal has its own sentence out of the page’s words', () => {
  assert.equal(newCourseSentence(WORDS, 'title'), 'title!');
  assert.equal(newCourseSentence(WORDS, 'duplicate'), 'duplicate!');
  assert.equal(newCourseSentence(WORDS, 'refused'), 'refused:');
  assert.equal(newCourseSentence(WORDS, 'unsure'), 'unsure!');
  assert.equal(newCourseSentence(WORDS, 'signedOut'), 'signed out!');
});
