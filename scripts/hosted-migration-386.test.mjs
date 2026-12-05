import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  APPLIED_COUNT,
  APPLIED_HASH,
  PENDING,
  PENDING_HASH,
  REFERENCE_BEFORE_HASH,
  REFERENCE_AFTER_HASH,
  REQUIRED_FLAGS_OFF,
  TOTAL_COUNT,
  chainHash,
  flagsAreOff,
  localChainProblem,
  plan386,
  snapshotFingerprint,
  testedSnapshots,
  unsafeInsideTransaction,
} from './hosted-migration-386.mjs';
import { localMigrations } from './api-role-privileges.mjs';
import {
  databaseUrlChecks,
  extractMigrationNames,
  trustedCaReady,
  verifiedTlsUrl,
} from './hosted-migration-dry-run.mjs';

const names = localMigrations();
const history = (files) => files.map((file) => {
  const match = file.match(/^(\d{14})_(.+)\.sql$/);
  return { version: match[1], name: match[2] };
});
const beforeStructure = {
  privileges: ['function|anon|public.helper()'],
  defaults: ['default|f|postgres|execute'],
  inventory: ['function|public.helper()'],
  security: ['routine|public.helper()|body=old'],
};
const afterStructure = {
  privileges: ['function|anon|public.helper()', 'function|authenticated|public.helper()'],
  defaults: ['default|f|postgres|execute'],
  inventory: ['function|public.helper()', 'policy|lesson_resources_read'],
  security: ['routine|public.helper()|body=new', 'policy|lesson_resources_read|using=expected'],
};
const state = {
  auth_users: 1,
  platform_settings: 109,
  outbound_messages: 0,
  learner_profiles: 0,
  lesson_resources: 0,
  launch_flags: REQUIRED_FLAGS_OFF,
};
const historyAndSnapshot = (files, structure, dataState = state) => ({
  row: { database: 'postgres', actor: 'postgres', role: 'none' },
  history: history(files),
  state: dataState,
  ...structure,
});

function fakePlan({ dryOutput, applyResult = { code: 0, output: '' }, postApplyFiles } = {}) {
  let applied = false;
  const cliCalls = [];
  const readCalls = [];
  const inspectDatabase = async () => historyAndSnapshot(
    applied ? (postApplyFiles ?? names) : names.slice(0, APPLIED_COUNT),
    applied ? afterStructure : beforeStructure,
  );
  const runCli = async (args) => {
    const mode = args.includes('--dry-run') ? 'dry-run' : 'apply';
    cliCalls.push(mode);
    if (mode === 'dry-run') return { code: 0, output: dryOutput ?? PENDING.map((name) => ` • ${name}`).join('\n') };
    applied = true;
    return applyResult;
  };
  const rehearseDatabase = async (_client, pending, readSql) => {
    for (const name of pending) readCalls.push(name);
    assert.equal(typeof readSql(PENDING[0]), 'string');
    return { ok: true, state, ...afterStructure };
  };
  return {
    cliCalls,
    readCalls,
    runCli,
    run: () => plan386({
      client: {},
      runCli,
      target: 'postgresql://redacted-test-target',
      applied: names.slice(0, APPLIED_COUNT),
      pending: PENDING,
      expected: { before: beforeStructure, after: afterStructure },
      readSql: (name) => `select ${JSON.stringify(name)};`,
      inspectDatabase,
      rehearseDatabase,
      log: () => {},
    }),
  };
}

test('the pinned hosted 382-prefix and four pending migration bytes are exact', () => {
  assert.equal(names.length, TOTAL_COUNT);
  assert.equal(names[APPLIED_COUNT - 1], '20261281175000_api_routine_execute_boundaries.sql');
  assert.deepEqual(names.slice(APPLIED_COUNT), PENDING);
  assert.equal(chainHash(names.slice(0, APPLIED_COUNT)), APPLIED_HASH);
  assert.equal(chainHash(names.slice(APPLIED_COUNT)), PENDING_HASH);
  assert.equal(localChainProblem(names), null);
  assert.match(localChainProblem([...names, '20261281180000_unreviewed.sql']), /exactly 386/);
  assert.match(localChainProblem(names, (part) => part.length === APPLIED_COUNT ? APPLIED_HASH : 'tampered'), /reviewed bytes/);
});

test('every pending migration is safe to rehearse in one rollback transaction', () => {
  for (const name of PENDING) {
    const sql = readMigration(name);
    assert.equal(unsafeInsideTransaction(sql), false, name);
  }
  assert.equal(unsafeInsideTransaction('begin; select 1;'), true);
  assert.equal(unsafeInsideTransaction('create index concurrently x on t (id);'), true);
  assert.equal(unsafeInsideTransaction('select 1; -- commit;\n'), false);
});

function readMigration(name) {
  return readFileSync(`supabase/migrations/${name}`, 'utf8');
}

test('the PGlite schema/grant/routine/policy fingerprints are pinned before and after 386', async () => {
  const expected = await testedSnapshots(names);
  assert.equal(snapshotFingerprint(expected.before), REFERENCE_BEFORE_HASH);
  assert.equal(snapshotFingerprint(expected.after), REFERENCE_AFTER_HASH);
  assert.notEqual(snapshotFingerprint(expected.before), snapshotFingerprint(expected.after));
});

test('only the exact non-production Supabase ref and session port pass target checks; TLS is forced', () => {
  const direct = 'postgresql://postgres:dummy@db.glhxtsgrhhvtbsnlxgxu.supabase.co:5432/postgres?sslmode=disable';
  const pooler = 'postgresql://postgres.glhxtsgrhhvtbsnlxgxu:dummy@aws-1-eu-west-1.pooler.supabase.com:5432/postgres';
  assert.ok(Object.values(databaseUrlChecks(direct)).every(Boolean));
  assert.ok(Object.values(databaseUrlChecks(pooler)).every(Boolean));
  assert.equal(Object.values(databaseUrlChecks(direct.replace('glhxtsgrhhvtbsnlxgxu', 'production'))).every(Boolean), false);
  assert.equal(Object.values(databaseUrlChecks(pooler.replace('postgres.glhxtsgrhhvtbsnlxgxu', 'postgres.other'))).every(Boolean), false);
  assert.equal(Object.values(databaseUrlChecks(direct.replace(':5432/', ':6543/'))).every(Boolean), false);
  const target = new URL(verifiedTlsUrl(direct, 'percent%colon:slash/@password'));
  assert.equal(decodeURIComponent(target.password), 'percent%colon:slash/@password');
  assert.equal(target.searchParams.get('sslmode'), 'verify-full');
  assert.match(target.searchParams.get('sslrootcert'), /supabase-prod-ca-2021\.crt$/);
  assert.deepEqual([...target.searchParams.keys()], ['sslmode', 'sslrootcert']);
  assert.equal(trustedCaReady(), true);
});

test('the five selected launch gates must remain explicitly false', () => {
  assert.equal(flagsAreOff(state), true);
  assert.equal(flagsAreOff({ ...state, launch_flags: state.launch_flags.replace('learning.offline=false', 'learning.offline=true') }), false);
  assert.equal(flagsAreOff({ ...state, launch_flags: '' }), false);
});

test('an exact 382 baseline rehearses, dry-runs exactly four, applies in order and verifies 386', async () => {
  const fake = fakePlan();
  const result = await fake.run();
  assert.equal(result.ok, true, result.message);
  assert.deepEqual(fake.readCalls, PENDING);
  assert.deepEqual(fake.cliCalls, ['dry-run', 'apply']);
});

test('the plan refuses partial history, a changed dry-run, or an enabled launch gate before apply', async () => {
  const partial = fakePlan();
  const partialResult = await plan386({
    client: {}, runCli: async () => { throw new Error('must not run'); }, target: 'unused',
    applied: names.slice(0, APPLIED_COUNT), pending: PENDING,
    expected: { before: beforeStructure, after: afterStructure }, readSql: () => '',
    inspectDatabase: async () => historyAndSnapshot(names.slice(0, APPLIED_COUNT + 1), beforeStructure),
    rehearseDatabase: async () => { throw new Error('must not rehearse'); }, log: () => {},
  });
  assert.equal(partialResult.ok, false);
  assert.match(partialResult.message, /will not repair or resume/);

  const mismatch = fakePlan({ dryOutput: ' • 20261281176000_signed_in_free_media_previews.sql\n • other.sql' });
  const mismatchResult = await mismatch.run();
  assert.equal(mismatchResult.ok, false);
  assert.deepEqual(mismatch.cliCalls, ['dry-run']);

  const enabledGate = fakePlan();
  const blocked = await plan386({
    client: {}, runCli: enabledGate.runCli, target: 'unused',
    applied: names.slice(0, APPLIED_COUNT), pending: PENDING,
    expected: { before: beforeStructure, after: afterStructure }, readSql: () => '',
    inspectDatabase: async () => historyAndSnapshot(names.slice(0, APPLIED_COUNT), beforeStructure, {
      ...state,
      launch_flags: state.launch_flags.replace('delivery.notifications=false', 'delivery.notifications=true'),
    }),
    rehearseDatabase: async () => { throw new Error('must not rehearse'); }, log: () => {},
  });
  assert.equal(blocked.ok, false);
  assert.match(blocked.message, /feature gates are not false/);
  assert.deepEqual(enabledGate.cliCalls, []);
});

test('a partial CLI failure is not retried or misreported as complete', async () => {
  const partialHistory = names.slice(0, APPLIED_COUNT + 2);
  const fake = fakePlan({ applyResult: { code: 1, output: 'password authentication failed secret' }, postApplyFiles: partialHistory });
  const result = await fake.run();
  assert.equal(result.ok, false);
  assert.match(result.message, /CLI reported failure after apply started/);
  assert.doesNotMatch(result.message, /secret/);
  assert.deepEqual(fake.cliCalls, ['dry-run', 'apply']);
});

test('CLI output parser accepts only the reviewed timestamped filenames', () => {
  assert.deepEqual(extractMigrationNames(`Would push these migrations:\n${PENDING.map((name) => ` • ${name}`).join('\n')}\nsecret@host`), PENDING);
});
