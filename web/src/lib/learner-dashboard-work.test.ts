import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadLearnerDashboardExtras, ownLearnerDashboardRows } from './learner-dashboard-work.ts';

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

test('independent optional dashboard reads start together after their gates', async () => {
  const blocked = deferred<number>();
  const started: string[] = [];
  const result = loadLearnerDashboardExtras({
    rows: [1, 2], myProfileId: 'mine', liveOn: true, streaksOn: true, progressOn: true,
    summary: async (row) => { started.push(`summary${row}`); return row === 1 ? blocked.promise : 2; },
    summaryFallback: () => 0,
    live: async () => { started.push('live'); return ['class']; },
    engagement: async (id) => { started.push(`engagement:${id}`); return 'streak'; },
    lead: async (rows) => { started.push(`lead:${rows.length}`); return 'next'; },
  });
  assert.deepEqual(started, ['summary1', 'summary2', 'live', 'engagement:mine', 'lead:2']);
  blocked.resolve(1);
  assert.deepEqual(await result, { summaries: [1, 2], liveSessions: ['class'], engagement: 'streak', lead: 'next' });
});

test('disabled flags, empty enrolments and missing profile never trigger protected reads', async () => {
  const fail = async (): Promise<never> => { throw new Error('must not call'); };
  assert.deepEqual(await loadLearnerDashboardExtras({
    rows: [], myProfileId: null, liveOn: false, streaksOn: true, progressOn: true,
    summary: fail, summaryFallback: () => 0, live: fail, engagement: fail, lead: fail,
  }), { summaries: [], liveSessions: [], engagement: null, lead: null });
  assert.deepEqual(await loadLearnerDashboardExtras({
    rows: [1], myProfileId: 'mine', liveOn: false, streaksOn: false, progressOn: false,
    summary: fail, summaryFallback: () => 0, live: fail, engagement: fail, lead: fail,
  }), { summaries: [0], liveSessions: [], engagement: null, lead: null });
});

test('the carry-on card considers only the signed-in learner in a shared household dashboard', async () => {
  const householdRows = [
    { learner: 'adult', course: 'adult-course' },
    { learner: 'child', course: 'child-course' },
  ];
  const ownRows = ownLearnerDashboardRows(
    householdRows.map((row) => ({ ...row, learner_profile_id: row.learner })),
    'adult',
  );
  const offered: string[] = [];
  const result = await loadLearnerDashboardExtras({
    rows: householdRows,
    leadRows: ownRows,
    myProfileId: 'adult',
    liveOn: false,
    streaksOn: false,
    progressOn: true,
    summary: async () => 0,
    summaryFallback: () => 0,
    live: async () => [],
    engagement: async () => null,
    lead: async (rows) => {
      offered.push(...rows.map((row) => row.course));
      return 'adult-lead';
    },
  });
  assert.deepEqual(offered, ['adult-course']);
  assert.deepEqual(result.summaries, [0, 0], 'course cards still summarize the household rows RLS returned');
  assert.equal(result.lead, 'adult-lead');
});

test('a household dashboard without an own learner has no carry-on card for a child', async () => {
  const rows = [{ learner_profile_id: 'child', learner: 'child', course: 'child-course' }];
  const fail = async (): Promise<never> => { throw new Error('must not call'); };
  const result = await loadLearnerDashboardExtras({
    rows,
    leadRows: ownLearnerDashboardRows(rows, null),
    myProfileId: null,
    liveOn: false,
    streaksOn: false,
    progressOn: true,
    summary: async () => 0,
    summaryFallback: () => 0,
    live: async () => [],
    engagement: async () => null,
    lead: fail,
  });
  assert.equal(result.lead, null);
});

test('the learner page filters only its carry-on, not household course cards', () => {
  const page = readFileSync(new URL('../app/learn/page.tsx', import.meta.url), 'utf8');
  assert.match(page, /const ownRows = ownLearnerDashboardRows\(rows, myProfileId\)/u);
  assert.match(page, /loadLearnerDashboardExtras\(\{\s*rows, leadRows: ownRows/u);
  assert.match(page, /lead: \(enrolments\) => fetchCarryOn\(supabase, enrolments/u);
  assert.doesNotMatch(page, /\.eq\('learner_profile_id', myProfileId\)/u,
    'the household course list was narrowed instead of only the carry-on card');
});

test('unexpected optional-read failures are not silently converted to data', async () => {
  await assert.rejects(loadLearnerDashboardExtras({
    rows: [], myProfileId: null, liveOn: true, streaksOn: false, progressOn: false,
    summary: async () => 1, summaryFallback: () => 0,
    live: async () => { throw new Error('failed'); }, engagement: async () => null, lead: async () => null,
  }), /failed/);
});
