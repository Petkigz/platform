import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { en } from './i18n/messages/en.ts';
import { CRQ } from './i18n/messages/crq.ts';
import {
  QUEUE_REASON_MAX,
  QUEUE_REFUSALS,
  QUEUE_REFUSAL_KEY,
  QUEUE_SHOWN,
  checkModeration,
  queueOutcomeOf,
  queueRefusalOf,
  queueStatusOf,
  starsOf,
} from './review-queue.ts';
import { REVIEW_BODY_MAX, decideHeldReview, fetchReviewQueue, mapReviewError } from './reviews.ts';

// ---------------------------------------------------------------------------
// The staff queue of learner reviews. What is worth holding still:
//
//   * a review the learner changed after staff read it is not published, and
//     one somebody else decided is not decided again: the database is not
//     asked at all
//   * a refusal is a name, chosen from what the database really says
//   * an answer nobody could read is never called a refusal, and never done
//
// None of this is the database: `supabase/tests/course_reviews.test.mjs` is.
// And the look before the decision is a second statement, so two decisions
// milliseconds apart can still both go through; nothing here shows otherwise.
// ---------------------------------------------------------------------------

const ID = '0ca318e2-8b44-4a64-9b58-2af31ab941c7';
const READ = '2026-11-29T10:00:00.123456+00:00';
const LATER = '2026-11-29T10:05:00.654321+00:00';

type Row = { visibility_state: string; updated_at: string | null };

/** A client that answers one look at `course_reviews` and one call, and records both. */
function desk(options: {
  rows?: Row[];
  readError?: { message: string; code?: string } | null;
  rpcError?: { message: string; code?: string } | null;
}) {
  const seen: { table: string; select: string; filters: Record<string, unknown>; limit: number | null }[] = [];
  const calls: { fn: string; args: Record<string, unknown> }[] = [];
  const client = {
    from(table: string) {
      const look = { table, select: '', filters: {} as Record<string, unknown>, limit: null as number | null };
      seen.push(look);
      const chain: any = {};
      chain.select = (s: string) => { look.select = s; return chain; };
      chain.eq = (column: string, value: unknown) => { look.filters[column] = value; return chain; };
      chain.limit = (n: number) => { look.limit = n; return chain; };
      chain.then = (resolve: (value: unknown) => void) =>
        resolve(options.readError ? { data: null, error: options.readError } : { data: options.rows ?? [], error: null });
      return chain;
    },
    rpc: async (fn: string, args: Record<string, unknown>) => {
      calls.push({ fn, args });
      return { data: null, error: options.rpcError ?? null };
    },
  } as any;
  return { client, seen, calls };
}

const decision = (over: Partial<{ state: 'visible' | 'withdrawn'; note: string; read: string }> = {}) => ({
  reviewId: ID, state: 'visible' as const, note: '', read: READ, ...over,
});

test('a review that is still what was read is decided, and the database is told exactly that', async () => {
  const { client, seen, calls } = desk({ rows: [{ visibility_state: 'pending', updated_at: READ }] });
  assert.deepEqual(await decideHeldReview(client, decision()), { ok: true });
  assert.equal(seen.length, 1);
  assert.equal(seen[0]!.table, 'course_reviews');
  assert.equal(seen[0]!.select, 'visibility_state, updated_at');
  assert.deepEqual(seen[0]!.filters, { id: ID });
  assert.deepEqual(calls, [{ fn: 'moderate_course_review', args: { p_review_id: ID, p_state: 'visible', p_note: null } }]);

  const withdrawn = desk({ rows: [{ visibility_state: 'pending', updated_at: READ }] });
  assert.deepEqual(await decideHeldReview(withdrawn.client, decision({ state: 'withdrawn', note: 'Names another learner.' })), { ok: true });
  assert.deepEqual(withdrawn.calls[0]!.args, { p_review_id: ID, p_state: 'withdrawn', p_note: 'Names another learner.' });
});

test('a review the learner changed after it was read is not published: the database is not asked', async () => {
  const { client, calls } = desk({ rows: [{ visibility_state: 'pending', updated_at: LATER }] });
  assert.deepEqual(await decideHeldReview(client, decision()), { ok: false, code: 'edited' });
  assert.equal(calls.length, 0);
  // Nor is it withdrawn for a reason written about the words it used to hold.
  const second = desk({ rows: [{ visibility_state: 'pending', updated_at: LATER }] });
  assert.deepEqual(await decideHeldReview(second.client, decision({ state: 'withdrawn', note: 'Advertises.' })), { ok: false, code: 'edited' });
  assert.equal(second.calls.length, 0);
});

test('a review somebody else has decided is not decided again', async () => {
  for (const state of ['visible', 'withdrawn']) {
    const { client, calls } = desk({ rows: [{ visibility_state: state, updated_at: LATER }] });
    assert.deepEqual(await decideHeldReview(client, decision()), { ok: false, code: 'decided' }, state);
    assert.equal(calls.length, 0, state);
  }
});

test('the clock is compared as it was written, to the microsecond, and a row without one is never taken to agree', async () => {
  // The same millisecond, another microsecond: a `Date` would call them equal.
  const near = desk({ rows: [{ visibility_state: 'pending', updated_at: '2026-11-29T10:00:00.123457+00:00' }] });
  assert.deepEqual(await decideHeldReview(near.client, decision()), { ok: false, code: 'edited' });
  assert.equal(near.calls.length, 0);
  const none = desk({ rows: [{ visibility_state: 'pending', updated_at: null }] });
  assert.deepEqual(await decideHeldReview(none.client, decision()), { ok: false, code: 'edited' });
  assert.equal(none.calls.length, 0);
});

test('a review that is not there is gone, and a look that failed changes nothing', async () => {
  const gone = desk({ rows: [] });
  assert.deepEqual(await decideHeldReview(gone.client, decision()), { ok: false, code: 'gone' });
  assert.equal(gone.calls.length, 0);
  const broken = desk({ readError: { message: 'SYNTHETIC failure', code: 'XX000' } });
  assert.deepEqual(await decideHeldReview(broken.client, decision()), { ok: false, code: 'refused' });
  assert.equal(broken.calls.length, 0);
});

test('what the database answers to the decision is said by name', async () => {
  const rows = [{ visibility_state: 'pending', updated_at: READ }];
  const answer = async (rpcError: { message: string; code?: string }) =>
    decideHeldReview(desk({ rows, rpcError }).client, decision());
  assert.deepEqual(await answer({ message: 'only staff may moderate a review', code: '42501' }), { ok: false, code: 'notYours' });
  assert.deepEqual(await answer({ message: 'review not found', code: 'P0002' }), { ok: false, code: 'gone' });
  assert.deepEqual(await answer({ message: 'withdrawing a review needs a written reason', code: '23514' }), { ok: false, code: 'reason' });
  assert.deepEqual(await answer({ message: 'a review is published or withdrawn, not hidden', code: '23514' }), { ok: false, code: 'refused' });
  assert.deepEqual(await answer({ message: 'JWT expired', code: 'PGRST301' }), { ok: false, code: 'signedOut' });
  // No state at all: a gateway's page, a connection that went. Nobody knows.
  assert.deepEqual(await answer({ message: 'TypeError: fetch failed' }), { ok: false, code: 'unsure' });
  assert.deepEqual(await answer({ message: '<html>Bad gateway</html>', code: '' }), { ok: false, code: 'unsure' });
  assert.deepEqual(await answer({ message: 'connection failure', code: '08006' }), { ok: false, code: 'unsure' });
});

test('the names are chosen from sentences the migration really has', () => {
  const sql = readFileSync(new URL('../../../supabase/migrations/20261128000100_course_reviews.sql', import.meta.url), 'utf8');
  const fn = sql.slice(sql.indexOf('function public.moderate_course_review('));
  const body = fn.slice(0, fn.indexOf('$$;'));
  const raised = [...body.matchAll(/raise exception '([^']+)'/gu)].map((m) => m[1]!);
  assert.deepEqual(raised, [
    'only staff may moderate a review',
    'review not found',
    'a review is published or withdrawn, not %',
    'withdrawing a review needs a written reason',
  ]);
  // Each sentence with the state the function raises it under.
  assert.equal(queueRefusalOf({ message: raised[0], state: '42501' }).code, 'notYours');
  assert.equal(queueRefusalOf({ message: raised[1], state: 'P0002' }).code, 'gone');
  assert.equal(queueRefusalOf({ message: raised[3], state: '23514' }).code, 'reason');
  // And by the sentence alone, should the state ever be another.
  assert.equal(queueRefusalOf({ message: raised[0], state: 'P0001' }).code, 'notYours');
  assert.equal(queueRefusalOf({ message: raised[1], state: 'P0001' }).code, 'gone');
  assert.equal(queueRefusalOf({ message: raised[3], state: 'P0001' }).code, 'reason');
  assert.equal(queueRefusalOf({ message: 'a review is published or withdrawn, not hidden', state: '23514' }).code, 'refused');
  // And by the state alone, should the sentence ever be another: permission
  // refused before the function ran, a row some other statement did not find.
  assert.equal(queueRefusalOf({ message: 'permission denied for function moderate_course_review', state: '42501' }).code, 'notYours');
  assert.equal(queueRefusalOf({ message: 'query returned no rows', state: 'P0002' }).code, 'gone');
  assert.equal(queueRefusalOf(null).code, 'unsure');
  // The function still takes no clock: the look before it is all there is.
  assert.match(body, /^[^)]*p_review_id uuid,\s*p_state\s+text,\s*p_note\s+text default null\s*\)/u);
  assert.ok(!/updated_at/u.test(body), 'the function compares a clock now: say so in review-queue.ts and stop looking twice');
});

test('the database’s state reaches the caller, and a library check carries none', () => {
  const stateOf = (error: { message: string; code?: string }) => {
    const outcome = mapReviewError(error);
    return outcome.ok ? 'not a refusal' : outcome.state;
  };
  assert.equal(stateOf({ message: 'review not found', code: 'P0002' }), 'P0002');
  assert.equal(stateOf({ message: 'only staff may moderate a review', code: '42501' }), '42501');
  assert.equal(stateOf({ message: 'fetch failed' }), null);
  assert.equal(stateOf({ message: 'fetch failed', code: '' }), null);
});

test('what was sent is checked before anybody is asked', () => {
  const good = { reviewId: ID, state: 'withdrawn', note: '  Names another learner.  ', read: READ };
  assert.deepEqual(checkModeration(good), { ok: true, value: { reviewId: ID, state: 'withdrawn', note: 'Names another learner.', read: READ } });
  assert.deepEqual(checkModeration({ reviewId: ID, state: 'visible', read: READ }), { ok: true, value: { reviewId: ID, state: 'visible', note: '', read: READ } });
  assert.deepEqual(checkModeration({ reviewId: ID, state: 'visible', read: READ, note: null }), { ok: true, value: { reviewId: ID, state: 'visible', note: '', read: READ } });

  assert.deepEqual(checkModeration({ ...good, note: '   ' }), { ok: false, code: 'reason' });
  assert.deepEqual(checkModeration({ ...good, note: undefined }), { ok: false, code: 'reason' });
  assert.deepEqual(checkModeration({ ...good, note: 'x'.repeat(QUEUE_REASON_MAX + 1) }), { ok: false, code: 'long', max: QUEUE_REASON_MAX });
  assert.equal(checkModeration({ ...good, note: 'x'.repeat(QUEUE_REASON_MAX) }).ok, true);
  // A long note is too long for publishing as well.
  assert.deepEqual(checkModeration({ ...good, state: 'visible', note: 'x'.repeat(QUEUE_REASON_MAX + 1) }), { ok: false, code: 'long', max: QUEUE_REASON_MAX });

  for (const bad of [
    null, 'text', [], {},
    { ...good, reviewId: 'r1' }, { ...good, reviewId: 7 }, { ...good, reviewId: undefined },
    { ...good, state: 'pending' }, { ...good, state: 'hidden' }, { ...good, state: undefined },
    { ...good, read: undefined }, { ...good, read: '' }, { ...good, read: 7 }, { ...good, read: 'x'.repeat(65) },
    { ...good, note: 7 }, { ...good, note: ['Names another learner.'] },
  ]) {
    assert.deepEqual(checkModeration(bad), { ok: false, code: 'refused' }, JSON.stringify(bad));
  }
  assert.equal(QUEUE_REASON_MAX, REVIEW_BODY_MAX, 'the route’s limit and the library’s are one number');
});

test('each name has a status and a sentence, in English and in every written language', () => {
  assert.deepEqual(
    QUEUE_REFUSALS.map((name) => [name, queueStatusOf(name)]),
    [['signedOut', 401], ['notYours', 403], ['reason', 422], ['long', 422], ['gone', 404], ['decided', 409], ['edited', 409], ['refused', 422], ['unsure', 502]],
  );
  for (const name of QUEUE_REFUSALS) {
    const key = QUEUE_REFUSAL_KEY[name];
    assert.ok(en[key].length > 0, name);
    for (const [code, part] of Object.entries(CRQ)) {
      const said = (part as Record<string, string>)[key];
      assert.ok(said && said.length > 0, `${code} ${key}`);
      assert.equal(said.includes('{max}'), name === 'long', `${code} ${key}`);
    }
  }
  // Two names, two sentences: no language says "edited" the way it says "decided".
  for (const [code, part] of Object.entries(CRQ)) {
    const said = QUEUE_REFUSALS.map((name) => (part as Record<string, string>)[QUEUE_REFUSAL_KEY[name]]);
    assert.equal(new Set(said).size, QUEUE_REFUSALS.length, code);
  }
});

test('the form calls nothing done that did not say so, and nothing refused that it cannot name', () => {
  assert.deepEqual(queueOutcomeOf(200, { ok: true, state: 'visible' }), { ok: true });
  // A 2xx that does not say it was done: a proxy's page, an empty body.
  assert.deepEqual(queueOutcomeOf(200, null), { ok: false, code: 'unsure' });
  assert.deepEqual(queueOutcomeOf(200, {}), { ok: false, code: 'unsure' });
  assert.deepEqual(queueOutcomeOf(204, { ok: 'true' }), { ok: false, code: 'unsure' });
  for (const name of QUEUE_REFUSALS) {
    assert.deepEqual(queueOutcomeOf(queueStatusOf(name), { ok: false, code: name, message: 'English' }), { ok: false, code: name });
  }
  // A name this form does not know, or none: nobody can say.
  assert.deepEqual(queueOutcomeOf(422, { ok: false, code: 'synthetic' }), { ok: false, code: 'unsure' });
  assert.deepEqual(queueOutcomeOf(403, null), { ok: false, code: 'unsure' });
  assert.deepEqual(queueOutcomeOf(502, '<html>'), { ok: false, code: 'unsure' });
  assert.deepEqual(queueOutcomeOf(500, { error: 'the database’s sentence' }), { ok: false, code: 'unsure' });
  // A name without `ok: false` beside it is not this route's reply.
  assert.deepEqual(queueOutcomeOf(409, { code: 'decided' }), { ok: false, code: 'unsure' });
});

test('a rating is five glyphs, and what is not a rating is none', () => {
  assert.equal(starsOf(1), '★☆☆☆☆');
  assert.equal(starsOf(3), '★★★☆☆');
  assert.equal(starsOf(5), '★★★★★');
  for (const bad of [0, 6, -1, 2.5, Number.NaN]) assert.equal(starsOf(bad), '', String(bad));
});

test('the queue is read with the row’s clock, and a course that could not be read has no title', async () => {
  let select = '';
  let limit = 0;
  const chain: any = {};
  chain.select = (s: string) => { select = s; return chain; };
  chain.eq = () => chain;
  chain.order = () => chain;
  chain.limit = (n: number) => { limit = n; return chain; };
  chain.then = (resolve: (value: unknown) => void) => resolve({
    data: [
      { id: 'r1', course_id: 'c1', course_version_id: 'v1', rating: 2, body: 'Too fast.', visibility_state: 'pending', written_by: 'u1', withdrawn_reason: null, created_at: '2026-11-01T09:00:00Z', updated_at: READ, reviewer: null, courses: null },
      { id: 'r2', course_id: 'c1', course_version_id: 'v1', rating: 4, body: 'Good.', visibility_state: 'pending', written_by: 'u2', withdrawn_reason: null, created_at: '2026-11-02T09:00:00Z', courses: [{ title: 'Tajwid', slug: 'tajwid' }] },
    ],
    error: null,
  });
  const queue = await fetchReviewQueue({ from: () => chain } as any, QUEUE_SHOWN + 1);
  assert.match(select, /created_at, updated_at, /u);
  assert.equal(limit, 51);
  assert.equal(queue[0]!.updatedAt, READ);
  assert.equal(queue[0]!.courseTitle, null);
  assert.equal(queue[0]!.courseSlug, null);
  // A row that came without its clock says so, rather than inventing one.
  assert.equal(queue[1]!.updatedAt, null);
  assert.equal(queue[1]!.courseTitle, 'Tajwid');
});
