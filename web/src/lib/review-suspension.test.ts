import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { awaitingReReviewOf, fetchAwaitingReReview, fetchMyStandingOn } from './review.ts';
import { en } from './i18n/messages/en.ts';
import { REVIEW } from './i18n/messages/review.ts';
import { RREG } from './i18n/messages/rreg.ts';

// What the application does about 20261281168000: a suspension sets the
// reviewer's approvals aside, cancels their open reviews and closes the
// courses to them. The database decides all of that; these are the reads and
// the sentences a screen needs so that it does not describe the result as a
// failure, or as nothing.

const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

type Call = { table?: string; rpc?: string; select?: string; filters: [string, string, unknown][]; single?: boolean };

/** A client that answers one read and remembers how it was asked. */
function clientAnswering(answer: { data?: unknown; error?: { message: string } | null }) {
  const calls: Call[] = [];
  const builder = (call: Call) => {
    const b = {
      select(columns: string) { call.select = columns; return b; },
      eq(column: string, value: unknown) { call.filters.push(['eq', column, value]); return b; },
      maybeSingle() { call.single = true; return Promise.resolve({ data: answer.data ?? null, error: answer.error ?? null }); },
    };
    return b;
  };
  const client = {
    from(table: string) { const call: Call = { table, filters: [] }; calls.push(call); return builder(call); },
    rpc(name: string) { calls.push({ rpc: name, filters: [] }); return Promise.resolve({ data: answer.data ?? null, error: answer.error ?? null }); },
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { client: client as any, calls };
}

const ROW = {
  courseVersionId: 'v-1', courseTitle: 'أحكام الطهارة', courseSlug: 'ahkam', versionNumber: 2, versionStatus: 'published',
  approvalsStanding: 0, approvalsSetAside: 1, approvalsRequired: 1, openRequirements: 1, openReviews: 0, decisionsAgainst: 1,
  setAsideAt: '2026-11-29T12:00:00+00:00',
};

test('a version awaiting a fresh review is read as the database gave it', () => {
  assert.deepEqual(awaitingReReviewOf([ROW]), [{
    id: 'v-1', courseTitle: 'أحكام الطهارة', courseSlug: 'ahkam', versionNumber: 2, status: 'published',
    approvalsStanding: 0, approvalsSetAside: 1, approvalsRequired: 1, openRequirements: 1, openReviews: 0, decisionsAgainst: 1,
    setAsideAt: '2026-11-29T12:00:00+00:00',
  }]);
});

test('an answer of another shape invents nothing: no row without a version, no count that is not a number', () => {
  for (const not of [null, undefined, 'rows', 7, {}, { rows: [ROW] }]) assert.deepEqual(awaitingReReviewOf(not), []);
  assert.deepEqual(awaitingReReviewOf([null, 'x', 3, {}, { courseVersionId: '' }, { courseVersionId: 9 }]), []);
  const [odd] = awaitingReReviewOf([{ courseVersionId: 'v-2', approvalsStanding: '3', approvalsSetAside: -1, approvalsRequired: Number.NaN, openReviews: 1.9, setAsideAt: 5 }]);
  assert.deepEqual(odd, {
    id: 'v-2', courseTitle: '', courseSlug: '', versionNumber: 0, status: '',
    approvalsStanding: 0, approvalsSetAside: 0, approvalsRequired: 0, openRequirements: 0, openReviews: 1, decisionsAgainst: 0, setAsideAt: null,
  });
});

test('the list is asked of the one function, and a read that failed is not an empty list', async () => {
  const good = clientAnswering({ data: [ROW] });
  assert.equal((await fetchAwaitingReReview(good.client)).length, 1);
  assert.deepEqual(good.calls.map((c) => c.rpc), ['versions_awaiting_re_review']);

  assert.deepEqual(await fetchAwaitingReReview(clientAnswering({ data: [] }).client), []);
  await assert.rejects(fetchAwaitingReReview(clientAnswering({ error: { message: 'only platform staff see which versions await a fresh review' } }).client), /only platform staff/);
  // PostgREST answers a jsonb function with the value itself; anything else is not "nothing waiting".
  for (const not of [null, {}, 'x']) await assert.rejects(fetchAwaitingReReview(clientAnswering({ data: not }).client), /did not answer with a list/);
});

test('where the register holds the reader is asked about their own assignment only, with granted columns', async () => {
  const mine = clientAnswering({ data: { id: 'a-1', reviewer_profiles: { user_id: 'u-1', reviewer_status: 'suspended' } } });
  assert.equal(await fetchMyStandingOn(mine.client, 'u-1', 'a-1'), 'suspended');
  const call = mine.calls[0]!;
  assert.equal(call.table, 'content_review_assignments');
  assert.equal(call.select, 'id, reviewer_profiles!inner ( user_id, reviewer_status )');
  // `deleted_at`, `internal_notes` and the rest are not granted to a session; asking fails the whole read.
  assert.doesNotMatch(call.select!, /deleted_at|internal_notes|verified_by|\*/);
  assert.deepEqual(call.filters, [['eq', 'id', 'a-1'], ['eq', 'reviewer_profiles.user_id', 'u-1']]);
  assert.equal(call.single, true);

  // PostgREST may hand an embedded row back as a list of one.
  assert.equal(await fetchMyStandingOn(clientAnswering({ data: { id: 'a-1', reviewer_profiles: [{ user_id: 'u-1', reviewer_status: 'active' }] } }).client, 'u-1', 'a-1'), 'active');
});

test('somebody else’s assignment is null; a status that was not read is not "active"; a failed read throws', async () => {
  // Staff and the author open the page too: for them the inner join finds nothing.
  assert.equal(await fetchMyStandingOn(clientAnswering({ data: null }).client, 'u-1', 'a-1'), null);
  for (const data of [{ id: 'a-1' }, { id: 'a-1', reviewer_profiles: null }, { id: 'a-1', reviewer_profiles: {} }, { id: 'a-1', reviewer_profiles: { reviewer_status: 7 } }]) {
    assert.equal(await fetchMyStandingOn(clientAnswering({ data }).client, 'u-1', 'a-1'), 'unknown');
  }
  await assert.rejects(fetchMyStandingOn(clientAnswering({ error: { message: 'SYNTHETIC' } }).client, 'u-1', 'a-1'), /SYNTHETIC/);
});

test('the assignment page asks where the reader stands before it reads the course, and says so once', () => {
  const page = source('../app/review/[assignmentId]/page.tsx');
  const asked = page.indexOf('fetchMyStandingOn(supabase, user.id, assignmentId)');
  assert.ok(asked > 0, 'the page does not ask');
  for (const later of ['fetchVersionReviewState(supabase', 'loadRehearsal(supabase', 'fetchTranscripts(supabase']) {
    assert.ok(page.indexOf(later) > asked, `${later} is read before the reader's standing is known`);
  }
  // Not theirs (null) and active go on; anything else is the short page.
  assert.match(page, /if \(standing\.value !== null && standing\.value !== 'active'\) \{/);
  const closed = page.slice(page.indexOf("standing.value !== 'active'"), page.indexOf('// Each of these can fail on its own.'));
  assert.match(closed, /data-assign-standing="not-active"/);
  assert.match(closed, /\{t\('ra\.eNotActive'\)\}/);
  // Nothing that needs the course, and no form.
  assert.doesNotMatch(closed, /ra\.partUnread|ra\.unread|AssignmentActions|rehearsal|sections/);
  // A read of the standing that failed is said to be unread, like the assignment's own.
  assert.match(page.slice(asked, page.indexOf("standing.value !== 'active'")), /if \(!standing\) \{[\s\S]*data-assign-state="unread"[\s\S]*\{t\('ra\.unread'\)\}/);
});

test('the queue tells a suspended reviewer what the suspension did, and offers nothing to open to anybody not active', () => {
  const register = source('../app/review/my-register.tsx');
  assert.match(register, /reviewer\.status === 'suspended'\s*\?\s*<p className="meta" data-register-standing="suspended">\{words\.suspended\}<\/p>\s*:\s*reviewer\.status !== 'active' && <p className="meta" data-register-standing="not-active">\{words\.notActive\}<\/p>/);
  const page = source('../app/review/page.tsx');
  assert.match(page, /suspended: t\('review\.suspended'\)/);
  assert.match(page, /const mayOpen = entry\?\.reviewer\.status === 'active';/);
  assert.match(page, /\{mayOpen \? \(\s*<Link href=\{`\/review\/\$\{a\.id\}`\}/);
  // The one link to an assignment is the guarded one.
  assert.equal(page.split('href={`/review/${a.id}`}').length - 1, 1);
});

test('staff are told what suspending does before they do it, and are shown what it left waiting', () => {
  const reviewers = source('../app/admin/reviewers/page.tsx');
  assert.match(reviewers, /\{runsRegister && <li data-rreg-rule="suspends">\{t\('rreg\.stSuspends'\)\}<\/li>\}/);
  const reviews = source('../app/admin/reviews/page.tsx');
  assert.match(reviews, /readOrNull<AwaitingReReview\[\]>\('the versions awaiting a fresh review', \(\) => fetchAwaitingReReview\(supabase\)\)/);
  // Unread is said, not shown as an empty list; a submitted version is marked where it already is.
  assert.match(reviews, /\{awaiting === null && \(\s*<div className="notice error" role="alert"[^>]*data-rereview="unread">\{t\('rasg\.asideUnread'\)\}/);
  assert.match(reviews, /const elsewhere = \(awaiting \?\? \[\]\)\.filter\(\(row\) => row\.status !== 'submitted'\);/);
  assert.match(reviews, /\{setAside\.has\(v\.id\) \? facts\(setAside\.get\(v\.id\)!\) : null\}/);
  // A version that is not submitted can be given to a reviewer from here, and from nowhere else.
  assert.match(reviews, /\{elsewhere\.map\(\(row\) => \([\s\S]*?<AssignForm versionId=\{row\.id\} reviewers=\{offered\} words=\{words\} \/>/);
  assert.match(reviews, /row\.status === 'published' \? t\('rasg\.stPublished'\) : t\('rasg\.stApproved'\)/);
  assert.equal(en['rasg.stPublished'], 'Published, and still published');
  assert.match(reviews, /<li data-rereview-against>\s*<strong>\{t\('rasg\.fAgainst', \{ count: n\(row\.decisionsAgainst\) \}\)\}<\/strong>\{' '\}\s*\{row\.status === 'published' \? t\('rasg\.fStillPublished'\) : t\('rasg\.fNotMoved'\)\}/);
});

test('the two sentences are written in every language, say something of their own, and keep the conventions', () => {
  assert.match(en['review.suspended'], /^You are suspended as a reviewer\./);
  assert.match(en['rreg.stSuspends'], /sets aside every approval they gave/);
  for (const [part, key, sibling] of [[REVIEW, 'review.suspended', 'review.notActive'], [RREG, 'rreg.stSuspends', 'rreg.stRule']] as const) {
    const codes = Object.keys(part);
    assert.equal(codes.length, 27);
    const seen = new Set<string>();
    for (const code of codes) {
      const all = (part as Record<string, Record<string, string>>)[code]!;
      const said = all[key]!;
      assert.ok(said.length > 40, `${code} ${key}`);
      assert.notEqual(said, en[key], `${code} ${key} is the English`);
      assert.notEqual(said, all[sibling], `${code} ${key} repeats ${sibling}`);
      assert.doesNotMatch(said, /\{|\}/u, `${code} ${key} has a gap the English has not`);
      seen.add(said);
    }
    // Persian and Dari differ here (دوره / کورس); no two languages share the sentence.
    assert.equal(seen.size, 27, `${key} is the same sentence in two languages`);
    const of = (code: string) => (part as Record<string, Record<string, string>>)[code]![key]!;
    assert.doesNotMatch(of('fr'), /[^\u00a0][:;?]/u, `fr ${key}`);
    assert.doesNotMatch(of('th'), /\./u, `th ${key}`);
    assert.doesNotMatch(of('uz'), /['‘’`]/u, `uz ${key}`);
    assert.doesNotMatch(of('zh-hans') + of('zh-hant'), /您/u, `zh ${key}`);
  }
});
