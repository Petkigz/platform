// One-time migration-380 plan tests: the exact local chain, the real SQL and
// its before/after facts on PGlite, plus stop conditions around a fake hosted
// client/CLI. No connection string or hosted migration is used here.
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  APPLIED_COUNT,
  APPLIED_HASH,
  FACTS,
  MIGRATION,
  PENDING,
  PENDING_HASH,
  STATE,
  expectedFacts,
  factsOfTested,
  historyFor,
  localChainProblem,
  plan380,
  testedFactsMatch,
} from './hosted-migration-380.mjs';
import { chainHash, unsafeInsideTransaction } from './hosted-migration-advance.mjs';
import { INVENTORY, PRIVILEGES, localMigrations } from './api-role-privileges.mjs';

const migrationsDir = new URL('../supabase/migrations/', import.meta.url);
const sqlOf = (name) => readFileSync(new URL(name, migrationsDir), 'utf8');
const local = localMigrations();
const chain = local.slice(0, APPLIED_COUNT + PENDING.length);
const applied = chain.slice(0, APPLIED_COUNT);
const appliedHistory = historyFor(applied);
const allHistory = historyFor(chain);
const pending = chain.slice(APPLIED_COUNT);
let facts;
let expected;
let testedBefore;
let testedAfter;

before(async () => {
  facts = expectedFacts();
  testedBefore = await factsOfTested(APPLIED_COUNT);
  testedAfter = await factsOfTested(APPLIED_COUNT + PENDING.length);
  expected = {
    migrations: chain.length,
    last: chain.at(-1),
    privileges: facts.after.privileges,
    defaults: facts.after.defaults,
    inventory: facts.after.inventory,
  };
});

const reviewedRow = {
  database: 'postgres',
  actor: 'postgres',
  auth_users: 1,
  active_confirmed_auth_users: 1,
  active_profile_users: 1,
  active_admin_accounts: 1,
  learners: 0,
  billing_accounts: 0,
  subscriptions: 0,
  allocations: 0,
  grants: 0,
  course_enrolments: 0,
  orders: 0,
  financial_transactions: 0,
  governance_audit_events: 20,
};
const snapshot = (row, history, tested) => ({
  row: { ...row },
  history: [...history],
  facts: [...tested.facts],
  privileges: [...tested.privileges],
  defaults: [...tested.defaults],
  inventory: [...tested.inventory],
});
const beforeSnapshot = () => snapshot(reviewedRow, appliedHistory, facts.before);
const afterTrialSnapshot = () => snapshot(reviewedRow, appliedHistory, facts.after);
const afterApplySnapshot = () => snapshot(reviewedRow, allHistory, facts.after);
const cliNames = (names) => names.map((name) => ` • ${name}`).join('\n');
const goodDryRun = { code: 0, output: cliNames(pending) };
const goodApply = { code: 0, output: 'applied' };
const run = (inspectSequence, over = {}) => {
  let index = 0;
  const calls = [];
  const inspections = [...inspectSequence];
  const inspectDatabase = async () => {
    const result = inspections[Math.min(index, inspections.length - 1)];
    index++;
    return result;
  };
  const runCli = async (args) => {
    calls.push(args.includes('--dry-run') ? 'dry-run' : 'apply');
    return args.includes('--dry-run') ? (over.dry ?? goodDryRun) : (over.apply ?? goodApply);
  };
  const rehearseDatabase = async (_client, sql) => {
    calls.push('rehearse');
    assert.equal(sql, sqlOf(MIGRATION));
    return over.rehearse ?? { ok: true, snapshot: afterTrialSnapshot() };
  };
  return {
    calls,
    run: () => plan380({
      client: {}, runCli, target: 'not-a-real-url', applied, pending, expected, facts,
      readSql: sqlOf, inspectDatabase, rehearseDatabase, log: () => {},
    }),
  };
};

test('the one-time chain stays pinned to its 380-version prefix and refuses later local candidates', () => {
  assert.ok(local.length >= 380, 'the reviewed prefix is missing from the local tree');
  assert.equal(chain.length, 380);
  assert.equal(applied.length, 379);
  assert.equal(applied.at(-1), '20261281172000_draft_curriculum_edit_remove.sql');
  assert.deepEqual(pending, [MIGRATION]);
  assert.deepEqual(PENDING, [MIGRATION]);
  assert.equal(chainHash(applied), APPLIED_HASH);
  assert.equal(chainHash(pending), PENDING_HASH);
  assert.equal(localChainProblem(chain), null, 'the reviewed historical prefix no longer matches');
  assert.match(localChainProblem(local), /only local migration after the 379 is not the reviewed subscription-removal migration/,
    'the retired one-time plan must refuse the newer local tree');
  assert.match(localChainProblem([...chain, '20270101000000_later.sql']), /not the reviewed subscription-removal migration/);
  assert.match(localChainProblem(chain.slice(0, -1)), /not the reviewed subscription-removal migration/);
  assert.match(localChainProblem(chain, () => 'changed'), /first 379 local migrations/);
  assert.match(localChainProblem(chain, (names) => names.length === 379 ? APPLIED_HASH : 'changed'), /reviewed bytes/);
  assert.equal(unsafeInsideTransaction(sqlOf(MIGRATION)), false, 'the migration cannot be rehearsed in one transaction');
});

test('the sanitized Auth probe returns aggregate labels only, not identity or contact fields', () => {
  const aliases = [...STATE.matchAll(/\bas\s+([a-z_]+)(?:,|\s|$)/giu)].map((match) => match[1]);
  assert.deepEqual(aliases, [
    'database', 'actor', 'auth_users', 'active_confirmed_auth_users', 'active_profile_users',
    'active_admin_accounts', 'learners', 'billing_accounts', 'subscriptions', 'allocations',
    'grants', 'course_enrolments', 'orders', 'financial_transactions', 'governance_audit_events',
  ]);
  assert.doesNotMatch(STATE, /select\s+(?:u\.)?(?:email|phone|display_name|raw_user_meta_data|user_metadata)\b/iu);
  assert.doesNotMatch(STATE, /select\s+(?:u\.)?id\s*(?:,|as|from)/iu);
});

test('the checked-in before/after facts are exactly what the real migration chain builds in PGlite', () => {
  assert.deepEqual(facts.before, testedBefore);
  assert.deepEqual(facts.after, testedAfter);
  assert.equal(testedFactsMatch(facts, testedBefore, testedAfter), true);
  assert.equal(testedFactsMatch(facts, testedBefore, { ...testedAfter, facts: [...testedAfter.facts, 'tampered reference'] }), false);
  assert.match(facts.before.facts.find((line) => line.startsWith('function|')), /absent/);
  assert.ok(facts.before.facts.some((line) => line === 'policy|fpa_write|command=a|permissive=true|roles=authenticated|using=absent|check=3f832f687cf74370894db009b242b54d'));
  assert.ok(facts.before.facts.some((line) => line === 'policy|fpa_update|command=w|permissive=true|roles=authenticated|using=3f832f687cf74370894db009b242b54d|check=absent'));
  assert.ok(facts.after.facts.some((line) => line.startsWith('function|definer=true|settings=search_path=public|')));
  assert.ok(facts.after.facts.some((line) => line.startsWith('named|remove_subscription_learner|')));
  assert.equal(facts.after.facts.some((line) => line.startsWith('policy|fpa_write|') || line.startsWith('policy|fpa_update|')), false);
  assert.ok(facts.after.facts.includes('effective-table-privilege|authenticated|select|true'));
  assert.ok(facts.after.facts.includes('effective-table-privilege|authenticated|insert|false'));
  assert.ok(facts.after.facts.includes('effective-table-privilege|authenticated|update|false'));
  assert.ok(facts.after.facts.includes('effective-table-privilege|authenticated|delete|false'));
});

test('monthly partition names normalize, while each distinct schema, grant, RLS and policy state remains checked', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create table public.analytics_events (
        occurred_at timestamptz not null,
        event_code text not null
      ) partition by range (occurred_at);
      create table public.analytics_events_2026_11 partition of public.analytics_events
        for values from ('2026-11-01 00:00:00+00') to ('2026-12-01 00:00:00+00');
      alter table public.analytics_events enable row level security;
      alter table public.analytics_events_2026_11 enable row level security;
      grant select on public.analytics_events to authenticated;
      grant select, insert, update, delete on public.analytics_events_2026_11 to authenticated;
    `);
    const lines = async (sql) => (await db.query(sql)).rows.map(({ line }) => line);
    const read = async () => ({ inventory: await lines(INVENTORY), privileges: await lines(PRIVILEGES) });
    const baseline = await read();
    assert.ok(baseline.inventory.includes('relation|p|analytics_events'));
    assert.ok(baseline.inventory.includes('column|analytics_events.event_code'));
    assert.ok(baseline.inventory.some((line) => line.startsWith('partitioned|analytics_events|strategy=r|key=')));
    assert.ok(baseline.inventory.includes('partition-security|analytics_events|child|kind=r|rls=true|forced=false|bound=monthly-utc|name-matches=true|policies=none'));
    assert.ok(baseline.inventory.includes('partition-security|analytics_events|root|kind=p|rls=true|forced=false|bound=not-applicable|name-matches=not-applicable|policies=none'));
    assert.ok(baseline.privileges.includes('table|authenticated|analytics_events|select'));
    assert.ok(baseline.privileges.includes('partition|analytics_events|authenticated|table=delete,insert,select,update|column='));
    assert.equal(baseline.inventory.some((line) => line.includes('analytics_events_2026_11')), false);
    assert.equal(baseline.privileges.some((line) => line.includes('analytics_events_2026_11')), false);

    await db.exec(`
      drop table public.analytics_events_2026_11;
      create table public.analytics_events_2026_12 partition of public.analytics_events
        for values from ('2026-12-01 00:00:00+00') to ('2027-01-01 00:00:00+00');
      alter table public.analytics_events_2026_12 enable row level security;
      grant select, insert, update, delete on public.analytics_events_2026_12 to authenticated;
    `);
    assert.deepEqual(await read(), baseline, 'the physical month name and bounds are normalized to a monthly UTC shape');

    await db.exec(`
      create table public.analytics_events_2027_01 partition of public.analytics_events
        for values from ('2027-01-01 00:00:00+00') to ('2027-02-01 00:00:00+00');
      alter table public.analytics_events_2027_01 enable row level security;
      grant select, insert, update, delete on public.analytics_events_2027_01 to authenticated;
    `);
    assert.deepEqual(await read(), baseline, 'another uniformly secured month does not change the logical inventory');

    await db.exec(`
      create table public.analytics_events_wrong_name partition of public.analytics_events
        for values from ('2027-03-01 00:00:00+00') to ('2027-04-01 00:00:00+00');
      alter table public.analytics_events_wrong_name enable row level security;
      grant select, insert, update, delete on public.analytics_events_wrong_name to authenticated;
    `);
    assert.notDeepEqual((await read()).inventory, baseline.inventory, 'a partition name that disagrees with its month is still detected');
    await db.exec('drop table public.analytics_events_wrong_name');

    await db.exec(`
      create table public.analytics_events_2027_02 partition of public.analytics_events
        for values from ('2027-02-01 00:00:00+00') to ('2027-04-01 00:00:00+00');
      alter table public.analytics_events_2027_02 enable row level security;
      grant select, insert, update, delete on public.analytics_events_2027_02 to authenticated;
    `);
    assert.notDeepEqual((await read()).inventory, baseline.inventory, 'a non-monthly partition bound is still detected');
    await db.exec('drop table public.analytics_events_2027_02');

    await db.exec('alter table public.analytics_events_2027_01 disable row level security');
    assert.notDeepEqual((await read()).inventory, baseline.inventory, 'a child with RLS disabled is still detected');
    await db.exec('alter table public.analytics_events_2027_01 enable row level security');
    await db.exec(`create policy partition_test on public.analytics_events_2027_01 for select to authenticated using (true)`);
    assert.notDeepEqual((await read()).inventory, baseline.inventory, 'a child policy difference is still detected');
    await db.exec('drop policy partition_test on public.analytics_events_2027_01');
    await db.exec('create policy partition_root_test on public.analytics_events for select to authenticated using (true)');
    assert.notDeepEqual((await read()).inventory, baseline.inventory, 'a partitioned-parent policy difference is still detected');
    await db.exec('drop policy partition_root_test on public.analytics_events');
    await db.exec('revoke delete on public.analytics_events_2027_01 from authenticated');
    assert.notDeepEqual((await read()).privileges, baseline.privileges, 'a child grant difference is still detected');
    await db.exec('grant delete on public.analytics_events_2027_01 to authenticated');
    await db.exec('alter table public.analytics_events add column properties jsonb');
    assert.notDeepEqual((await read()).inventory, baseline.inventory, 'a parent-column change remains name-exact');
  } finally {
    await db.close();
  }
});

test('a clean rehearsal, dry-run and apply are ordered, then all 380 versions and state are verified', async () => {
  const h = run([beforeSnapshot(), beforeSnapshot(), beforeSnapshot(), afterApplySnapshot()]);
  const result = await h.run();
  assert.equal(result.ok, true, result.message);
  assert.deepEqual(h.calls, ['rehearse', 'dry-run', 'apply']);
  assert.match(result.message, /exactly 380 migrations/);
  assert.doesNotMatch(result.message, /@|[0-9a-f]{8}-[0-9a-f]{4}/i, 'a user identity appeared in the result');
});

test('a project with a changed Auth/data baseline stops before rehearsal or CLI', async () => {
  for (const [key, value] of [['auth_users', 2], ['active_admin_accounts', 0], ['learners', 1], ['billing_accounts', 1], ['subscriptions', 1], ['grants', 1], ['orders', 1], ['governance_audit_events', 21]]) {
    const row = { ...reviewedRow, [key]: value };
    const h = run([snapshot(row, appliedHistory, facts.before)]);
    const result = await h.run();
    assert.equal(result.ok, false, key);
    assert.match(result.message, /sanitized Auth\/data guard/);
    assert.deepEqual(h.calls, [], key);
  }
});

test('a history or touched-schema mismatch stops before a hosted rehearsal', async () => {
  const wrongHistory = run([snapshot(reviewedRow, appliedHistory.slice(0, -1), facts.before)]);
  assert.match((await wrongHistory.run()).message, /history is not exactly the 379/);
  assert.deepEqual(wrongHistory.calls, []);

  const wrongFacts = { ...facts.before, facts: [...facts.before.facts, 'unexpected policy'] };
  const wrongSchema = run([snapshot(reviewedRow, appliedHistory, wrongFacts)]);
  assert.match((await wrongSchema.run()).message, /schema do not match/);
  assert.deepEqual(wrongSchema.calls, []);
});

test('a failed or mismatched rehearsal never reaches the CLI', async () => {
  const failed = run([beforeSnapshot()], {
    rehearse: { ok: false, message: 'The rehearsal stopped in the reviewed migration (SQLSTATE 42501); the transaction was rolled back.' },
  });
  assert.match((await failed.run()).message, /SQLSTATE 42501/);
  assert.deepEqual(failed.calls, ['rehearse']);

  const wrongTrial = { ...afterTrialSnapshot(), facts: [...facts.after.facts, 'unexpected policy'] };
  const mismatch = run([beforeSnapshot()], { rehearse: { ok: true, snapshot: wrongTrial } });
  assert.match((await mismatch.run()).message, /rolled-back rehearsal did not match/);
  assert.deepEqual(mismatch.calls, ['rehearse']);
});

test('a drift after rehearsal rollback or a CLI dry-run naming another file prevents apply', async () => {
  const changedAfterRollback = snapshot({ ...reviewedRow, auth_users: 2 }, appliedHistory, facts.before);
  const drift = run([beforeSnapshot(), changedAfterRollback]);
  assert.match((await drift.run()).message, /after rollback.*changed/);
  assert.deepEqual(drift.calls, ['rehearse']);

  const auditDrift = run([beforeSnapshot(), snapshot({ ...reviewedRow, governance_audit_events: 21 }, appliedHistory, facts.before)]);
  assert.match((await auditDrift.run()).message, /after rollback.*changed/);
  assert.deepEqual(auditDrift.calls, ['rehearse']);

  const wrongDry = run([beforeSnapshot(), beforeSnapshot(), beforeSnapshot()], {
    dry: { code: 0, output: ' • 20261281172000_draft_curriculum_edit_remove.sql' },
  });
  assert.match((await wrongDry.run()).message, /does not name exactly/);
  assert.deepEqual(wrongDry.calls, ['rehearse', 'dry-run']);
});

test('partial or unverifiable apply stops with no raw CLI output and no retry', async () => {
  const partial = snapshot(reviewedRow, appliedHistory, facts.before);
  const h = run([beforeSnapshot(), beforeSnapshot(), beforeSnapshot(), partial], {
    apply: { code: 1, output: 'permission denied private-email@example.test' },
  });
  const result = await h.run();
  assert.equal(result.ok, false);
  assert.match(result.message, /reported a failure while applying/);
  assert.doesNotMatch(result.message, /private-email|permission denied/);
  assert.deepEqual(h.calls, ['rehearse', 'dry-run', 'apply']);
});

test('an already applied, matching migration is verified as a no-op', async () => {
  const h = run([afterApplySnapshot()]);
  const result = await h.run();
  assert.equal(result.ok, true, result.message);
  assert.match(result.message, /Nothing applied/);
  assert.deepEqual(h.calls, []);
});
