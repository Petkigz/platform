import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

import { LESSON } from './i18n/messages/lesson.ts';
import {
  reportContent,
  reportOutcomeOf,
  REPORT_DESCRIPTION_MAX,
  fetchReportQueue,
  resolveReport,
  decideAppeal,
  fetchRejections,
  REPORT_CATEGORIES,
} from './governance.ts';

// ---------------------------------------------------------------------------
// The rules under test are the ones that are easy to get wrong silently:
//
//   * a category the form offers but the database would refuse must never reach
//     the RPC — it would come back as a generic 400 that tells the reader
//     nothing about what they did wrong
//   * closing a report needs a written note; acknowledging one does not
//   * overturning an appeal needs a written summary; upholding one does not
//   * a database refusal is translated into a status that means something,
//     especially the two that must not be flattened into a 400: "you are not
//     staff" and "you cannot decide your own appeal"
//
// A validation that is wrong here is invisible. The RPC still gets called, and
// the failure surfaces to a teacher as a generic error.
// ---------------------------------------------------------------------------

type RpcCall = { fn: string; args: Record<string, unknown> };

/** Indexing with noUncheckedIndexedAccess on: fail loudly, not with a cast. */
function one<T>(rows: T[], label: string): T {
  const row = rows[0];
  if (!row) throw new Error(`expected at least one ${label}, got none`);
  return row;
}

/** A Supabase stub that records RPC calls. The arguments matter most here. */
function stubRpc(
  result: { data?: unknown; error?: { message: string } } = { data: 'row-1' },
) {
  const calls: RpcCall[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = {
    rpc: async (fn: string, args: Record<string, unknown>) => {
      calls.push({ fn, args });
      return result;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;
  return { client, calls };
}

/**
 * A stub for the chained queries fetchRejections makes, in order.
 *
 * fetchRejections reads versions, then decisions, then appeals. Each is a
 * separate chain, so the stub hands out a queue of them rather than one shared
 * chain — otherwise a missing query would be satisfied by the previous one's
 * rows and the test would pass against the wrong data.
 */
function stubChain(queries: { rows: unknown[]; error?: { message: string } | null }[]) {
  let i = 0;
  const seen: string[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = {
    from: (table: string) => {
      const spec = queries[i++] ?? { rows: [] };
      seen.push(table);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const chain: any = {};
      const end = () =>
        Promise.resolve({ data: spec.rows, error: spec.error ?? null });
      chain.select = () => chain;
      chain.eq = () => chain;
      chain.in = () => chain;
      chain.order = () => chain;
      chain.limit = () => chain;
      chain.or = () => chain;
      chain.then = (resolve: (v: unknown) => unknown) => end().then(resolve);
      return chain;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;
  return { client, tables: () => seen };
}

// ---------------------------------------------------------------------------
// Reporting
// ---------------------------------------------------------------------------

test('every category the form offers is one the database accepts', () => {
  // The dropdown and the CHECK constraint are maintained in two places. If they
  // drift, the form offers an option that can only ever fail.
  const values = REPORT_CATEGORIES.map((c) => c.value);
  assert.deepEqual(
    values,
    [
      'doctrinal_error',
      'translation_error',
      'inappropriate_content',
      'misattribution',
      'copyright',
      'technical_fault',
      'other',
    ],
    'the category list no longer matches the constraint',
  );
});

test('a category that is not on the list never reaches the database', async () => {
  const { client, calls } = stubRpc();

  const res = await reportContent(client, {
    lessonId: 'lesson-1',
    category: 'made_up',
    description: 'Something is wrong.',
  });

  assert.equal(res.ok, false);
  assert.equal(calls.length, 0, 'an invalid category must not reach the database');
  if (!res.ok) assert.match(res.error, /what kind of problem/i);
});

test('a blank description is refused rather than sent', async () => {
  const { client, calls } = stubRpc();

  const res = await reportContent(client, {
    lessonId: 'lesson-1',
    category: 'doctrinal_error',
    description: '   ',
  });

  assert.equal(res.ok, false);
  assert.equal(calls.length, 0);
});

test('a report with no post sends an explicit null, not undefined', async () => {
  const { client, calls } = stubRpc();

  const res = await reportContent(client, {
    lessonId: 'lesson-1',
    category: 'doctrinal_error',
    description: 'The translation is off.',
  });

  assert.equal(res.ok, true);
  const args = one(calls, 'rpc call').args;
  assert.equal(args.p_lesson_id, 'lesson-1');
  assert.equal(args.p_category, 'doctrinal_error');
  assert.equal(
    args.p_discussion_post_id,
    null,
    'undefined would be dropped from the JSON body and the RPC would read a missing argument',
  );
});

test('a report naming a post passes the post id through', async () => {
  const { client, calls } = stubRpc();

  await reportContent(client, {
    lessonId: 'lesson-1',
    category: 'doctrinal_error',
    description: 'This answer contradicts the lesson.',
    discussionPostId: 'post-1',
  });

  const args = one(calls, 'rpc call').args;
  assert.equal(args.p_discussion_post_id, 'post-1');
});

test('reporting content you cannot see is a 403, not a generic failure', async () => {
  const { client } = stubRpc({
    error: { message: 'you cannot report content you cannot see' },
  });

  const res = await reportContent(client, {
    lessonId: 'lesson-1',
    category: 'doctrinal_error',
    description: 'Probing an unpublished draft.',
  });

  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.equal(res.status, 403, 'a permission refusal must not look like a bad form');
    assert.match(res.error, /cannot report content you cannot see/i);
  }
});

test('a duplicate open report is a 409 that says it was not ignored', async () => {
  const { client } = stubRpc({
    error: { message: 'duplicate key value violates unique constraint' },
  });

  const res = await reportContent(client, {
    lessonId: 'lesson-1',
    category: 'doctrinal_error',
    description: 'Still wrong.',
  });

  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.equal(res.status, 409);
    assert.match(res.error, /not been ignored/i);
  }
});

// ---------------------------------------------------------------------------
// Resolving
// ---------------------------------------------------------------------------

test('closing a report without a note is refused before the RPC', async () => {
  const { client, calls } = stubRpc();

  const res = await resolveReport(client, {
    reportId: 'r-1',
    status: 'dismissed',
    notes: '  ',
  });

  assert.equal(res.ok, false);
  assert.equal(calls.length, 0);
  if (!res.ok) assert.match(res.error, /written note/i);
});

test('resolving without a note is also refused', async () => {
  const { client, calls } = stubRpc();

  const res = await resolveReport(client, {
    reportId: 'r-1',
    status: 'resolved',
    notes: '',
  });

  assert.equal(res.ok, false);
  assert.equal(calls.length, 0);
});

test('acknowledging a report needs no note', async () => {
  const { client, calls } = stubRpc();

  const res = await resolveReport(client, {
    reportId: 'r-1',
    status: 'triaged',
    notes: '',
  });

  assert.equal(res.ok, true, 'triage is not a closure and should not demand a note');
  assert.equal(calls.length, 1);
  assert.equal(one(calls, 'rpc call').args.p_notes, null);
});

test('a status the database does not recognise is refused', async () => {
  const { client, calls } = stubRpc();

  const res = await resolveReport(client, {
    reportId: 'r-1',
    status: 'approved',
    notes: 'Whatever.',
  });

  assert.equal(res.ok, false);
  assert.equal(calls.length, 0);
});

test('a non-privileged actor gets a 403 back', async () => {
  const { client } = stubRpc({ error: { message: 'only staff may resolve a report' } });

  const res = await resolveReport(client, {
    reportId: 'r-1',
    status: 'dismissed',
    notes: 'Not staff.',
  });

  assert.equal(res.ok, false);
  if (!res.ok) assert.equal(res.status, 403);
});

// ---------------------------------------------------------------------------
// Deciding an appeal
// ---------------------------------------------------------------------------

test('overturning without a summary is refused before the RPC', async () => {
  const { client, calls } = stubRpc();

  const res = await decideAppeal(client, {
    appealId: 'a-1',
    outcome: 'overturned',
    summary: '  ',
  });

  assert.equal(res.ok, false);
  assert.equal(calls.length, 0);
  if (!res.ok) assert.match(res.error, /written summary/i);
});

test('upholding needs no summary', async () => {
  const { client, calls } = stubRpc();

  const res = await decideAppeal(client, {
    appealId: 'a-1',
    outcome: 'upheld',
    summary: '',
  });

  assert.equal(res.ok, true);
  assert.equal(calls.length, 1);
});

test('deciding your own appeal is a 403, not a bad form', async () => {
  const { client } = stubRpc({
    error: { message: 'you cannot decide an appeal against your own decision' },
  });

  const res = await decideAppeal(client, {
    appealId: 'a-1',
    outcome: 'upheld',
    summary: 'It stands.',
  });

  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.equal(
      res.status,
      403,
      'the independence rule must not be flattened into a 400 — a teacher would read it as a mistake of their own',
    );
    assert.match(res.error, /your own decision/i);
  }
});

test('support or finance refused by the appeal boundary gets a precise 403', async () => {
  const { client } = stubRpc({
    error: { message: 'only the platform admin or governance admin may decide appeals' },
  });

  const res = await decideAppeal(client, {
    appealId: 'a-1',
    outcome: 'upheld',
    summary: 'Not a permitted role.',
  });

  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.equal(res.status, 403);
    assert.match(res.error, /platform admin or governance admin/i);
  }
});

test('an outcome the database does not recognise is refused', async () => {
  const { client, calls } = stubRpc();

  const res = await decideAppeal(client, {
    appealId: 'a-1',
    outcome: 'reversed',
    summary: 'Something.',
  });

  assert.equal(res.ok, false);
  assert.equal(calls.length, 0);
});

// ---------------------------------------------------------------------------
// What the author is shown
// ---------------------------------------------------------------------------

test('a rejected version with no appeal offers the button', async () => {
  const { client, tables } = stubChain([
    { rows: [{ id: 'v-1', version_number: 2 }] },
    {
      rows: [
        {
          id: 'd-1',
          course_version_id: 'v-1',
          review_scope: 'scholarly',
          rationale: 'Not up to standard.',
          decided_at: '2026-10-01T00:00:00Z',
          decided_by: 'rev-1',
        },
      ],
    },
    { rows: [] },
  ]);

  const rows = await fetchRejections(client, 'course-1');

  assert.equal(rows.length, 1);
  const row = one(rows, 'rejection');
  assert.equal(row.hasOpenAppeal, false, 'the appeal button should be offered');
  assert.equal(row.version_number, 2);
  assert.equal(row.rationale, 'Not up to standard.');
  assert.deepEqual(tables(), ['course_versions', 'content_review_decisions', 'governance_appeals']);
});

test('a decision that is already appealed does not offer a second button', async () => {
  const { client } = stubChain([
    { rows: [{ id: 'v-1', version_number: 2 }] },
    {
      rows: [
        {
          id: 'd-1',
          course_version_id: 'v-1',
          review_scope: 'scholarly',
          rationale: 'Not up to standard.',
          decided_at: '2026-10-01T00:00:00Z',
          decided_by: 'rev-1',
        },
      ],
    },
    { rows: [{ id: 'a-1', related_decision_id: 'd-1', status: 'under_review' }] },
  ]);

  const rows = await fetchRejections(client, 'course-1');

  assert.equal(one(rows, 'rejection').hasOpenAppeal, true);
});

test('a decided appeal does not block a fresh one', async () => {
  const { client } = stubChain([
    { rows: [{ id: 'v-1', version_number: 3 }] },
    {
      rows: [
        {
          id: 'd-1',
          course_version_id: 'v-1',
          review_scope: 'scholarly',
          rationale: 'Not up to standard.',
          decided_at: '2026-10-01T00:00:00Z',
          decided_by: 'rev-1',
        },
      ],
    },
    { rows: [{ id: 'a-1', related_decision_id: 'd-1', status: 'upheld' }] },
  ]);

  const rows = await fetchRejections(client, 'course-1');

  assert.equal(
    one(rows, 'rejection').hasOpenAppeal,
    false,
    'an upheld appeal is finished; treating it as open would hide the door permanently',
  );
});

test('an appeals read that fails is a failure, not "no appeal is open"', async () => {
  // Read as "no appeal", it drew a button under a decision that already has an
  // appeal open, and pressing it could only be refused.
  const { client, tables } = stubChain([
    { rows: [{ id: 'v-1', version_number: 2 }] },
    {
      rows: [
        {
          id: 'd-1',
          course_version_id: 'v-1',
          review_scope: 'scholarly',
          rationale: 'Not up to standard.',
          decided_at: '2026-10-01T00:00:00Z',
          decided_by: 'rev-1',
        },
      ],
    },
    { rows: [], error: { message: 'SYNTHETIC appeals read refused' } },
  ]);

  await assert.rejects(() => fetchRejections(client, 'course-1'), /SYNTHETIC appeals read refused/u);
  assert.deepEqual(tables(), ['course_versions', 'content_review_decisions', 'governance_appeals']);
});

test('a course with no rejected version makes no further queries', async () => {
  const { client, tables } = stubChain([{ rows: [] }]);

  const rows = await fetchRejections(client, 'course-1');

  assert.deepEqual(rows, []);
  assert.deepEqual(tables(), ['course_versions']);
});


test('report queue identifies the reported reply and handles embedded relations', async () => {
  const { client } = stubChain([{ rows: [{ id: 'r1', discussion_post_id: 'p1',
    reporter: { display_name: 'Reader' }, lesson: [{ title: 'Lesson' }],
    discussion_post: { body: 'Reported reply', visibility_state: 'visible' } }] }]);
  const {items: rows} = await fetchReportQueue(client);
  assert.equal(rows[0]?.discussionPost?.body, 'Reported reply');
  assert.equal(rows[0]?.discussion_post_id, 'p1');
  assert.equal(rows[0]?.lesson?.title, 'Lesson');
  assert.equal(rows[0]?.reporter?.display_name, 'Reader');
});

test('an unavailable discussion post is presented without inventing content', async () => {
  const { client } = stubChain([{ rows: [{ id: 'r2', discussion_post_id: 'p2',
    reporter: null, lesson: null, discussion_post: null }] }]);
  const {items: rows} = await fetchReportQueue(client);
  assert.equal(rows[0]?.discussionPost, null);
  assert.equal(rows[0]?.discussion_post_id, 'p2');
});

// ---------------------------------------------------------------------------
// A refused report says why in the reader's language, which needs a word for
// each reason rather than an English sentence.
// ---------------------------------------------------------------------------

test('every refusal of a report carries a code, and an unknown one carries none', async () => {
  const send = async (message: string) => {
    const { client } = stubRpc({ error: { message } });
    return reportContent(client, { lessonId: 'lesson-1', category: 'doctrinal_error', description: 'Wrong.', discussionPostId: 'post-1' });
  };
  const table: Array<[string, string, number]> = [
    ['lesson not found', 'not_found', 404],
    ['you cannot report content you cannot see', 'not_visible', 403],
    ['you cannot report a discussion you cannot see', 'not_visible', 403],
    ['discussion post unavailable', 'not_visible', 403],
    ['say what the problem is', 'no_description', 400],
    ['duplicate key value violates unique constraint "cr_one_open_per_reporter"', 'duplicate', 409],
  ];
  for (const [sentence, code, status] of table) {
    const res = await send(sentence);
    assert.equal(res.ok, false);
    if (!res.ok) assert.deepEqual([res.code, res.status], [code, status], sentence);
  }
  const unknown = await send('something nobody has decided about');
  assert.equal(unknown.ok, false);
  if (!unknown.ok) assert.equal(unknown.code, undefined);

  // The three the form's own checks answer before the database is asked.
  const { client, calls } = stubRpc();
  const local = async (input: Record<string, unknown>) => reportContent(client, input);
  const a = await local({ category: 'other', description: 'x' });
  const b = await local({ lessonId: 'l', category: 'nonsense', description: 'x' });
  const c = await local({ lessonId: 'l', category: 'other', description: ' ' });
  const d = await local({ lessonId: 'l', category: 'other', description: 'x'.repeat(REPORT_DESCRIPTION_MAX + 1) });
  assert.deepEqual([a, b, c, d].map((r) => (r.ok ? 'ok' : r.code)), ['no_lesson', 'no_category', 'no_description', 'too_long']);
  assert.equal(calls.length, 0);
});

test('the database refuses a report with no sentence nobody has decided about', () => {
  // Read from the migrations, not copied: the newest definition of
  // report_content wins, and a refusal added or reworded there fails here
  // until somebody decides what the reader is told. Without this it would
  // fall to "no code" and the form would say "could not be confirmed" about
  // something that was refused.
  const dir = new URL('../../../supabase/migrations/', import.meta.url);
  const newest = readdirSync(dir)
    .filter((name) => name.endsWith('.sql'))
    .sort()
    .filter((name) => /create (?:or replace )?function public\.report_content\s*\(/u.test(readFileSync(new URL(name, dir), 'utf8')))
    .at(-1);
  assert.ok(newest, 'report_content is not defined in any migration');
  const sql = readFileSync(new URL(newest, dir), 'utf8');
  const start = sql.search(/create (?:or replace )?function public\.report_content\s*\(/u);
  const body = sql.slice(start, sql.indexOf('$$;', sql.indexOf('$$', start) + 2));
  const raised = [...body.matchAll(/raise exception\s+'((?:[^']|'')+)'/gu)].map((m) => m[1] ?? '');
  assert.deepEqual([...new Set(raised)].sort(), [
    'discussion post unavailable',
    'lesson not found',
    'say what the problem is',
    'you cannot report a discussion you cannot see',
    'you cannot report content you cannot see',
  ]);
});

test('only a refusal that names a known reason is treated as a refusal', () => {
  assert.equal(reportOutcomeOf(400, 'too_long'), 'too_long');
  assert.equal(reportOutcomeOf(403, 'not_visible'), 'not_visible');
  assert.equal(reportOutcomeOf(409, 'duplicate'), 'duplicate');
  // Refusals the reader cannot do anything about share one sentence.
  for (const code of ['no_lesson', 'no_category', 'no_description', 'not_found', 'wrong_lesson']) {
    assert.equal(reportOutcomeOf(400, code), 'refused', code);
  }
  // Everything else may or may not have arrived.
  assert.equal(reportOutcomeOf(500, 'duplicate'), 'uncertain');
  assert.equal(reportOutcomeOf(503, undefined), 'uncertain');
  assert.equal(reportOutcomeOf(400, undefined), 'uncertain');
  assert.equal(reportOutcomeOf(400, 'never_heard_of_it'), 'uncertain');
  assert.equal(reportOutcomeOf(200, 'duplicate'), 'uncertain');
  assert.equal(reportOutcomeOf(409, 7), 'uncertain');
});

test('the form is offered every category the database accepts, in every written language', () => {
  for (const [code, messages] of Object.entries(LESSON)) {
    for (const key of [
      'lesson.reportKindDoctrinal', 'lesson.reportKindTranslation', 'lesson.reportKindInappropriate',
      'lesson.reportKindMisattribution', 'lesson.reportKindCopyright', 'lesson.reportKindTechnical', 'lesson.reportKindOther',
    ] as const) {
      assert.ok(messages?.[key], `${code} has no name for ${key}`);
    }
    assert.ok(messages?.['lesson.reportTooLong']?.includes('{max}'), `${code}: the length sentence lost its number`);
  }
  assert.equal(REPORT_CATEGORIES.length, 7);
});
