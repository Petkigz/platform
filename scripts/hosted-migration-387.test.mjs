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
  deliveryTranscodeIs,
  enableDeliveryTranscode,
  flagsAreOff,
  localChainProblem,
  plan387,
  snapshotFingerprint,
  testedSnapshots,
  unsafeInsideTransaction,
} from './hosted-migration-387.mjs';
import { localMigrations } from './api-role-privileges.mjs';
import {
  databaseUrlChecks,
  extractMigrationNames,
  trustedCaReady,
  verifiedTlsUrl,
} from './hosted-migration-dry-run.mjs';

const names = localMigrations();
// This protected runner remains pinned to its reviewed 387-version target even
// after newer local candidates are added. The current tree must therefore fail
// its preflight rather than silently extending the older hosted rollout.
const reviewedNames = names.slice(0, TOTAL_COUNT);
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
  delivery_transcode: 'false',
  delivery_transcode_type: 'boolean',
  delivery_transcode_gate: 'code',
  delivery_transcode_kind: 'flag',
};
const historyAndSnapshot = (files, structure, dataState = state) => ({
  row: { database: 'postgres', actor: 'postgres', role: 'none' },
  history: history(files),
  state: dataState,
  ...structure,
});

function fakePlan({
  dryOutput,
  applyResult = { code: 0, output: '' },
  initialFiles = names.slice(0, APPLIED_COUNT),
  postApplyFiles = reviewedNames,
  initialTranscode = 'false',
  initialState = {},
  enableResult = { ok: true },
  updateTranscode = true,
} = {}) {
  let currentFiles = initialFiles;
  const currentState = { ...state, delivery_transcode: initialTranscode, ...initialState };
  const cliCalls = [];
  const readCalls = [];
  const enableCalls = [];
  const inspectDatabase = async () => historyAndSnapshot(
    currentFiles,
    currentFiles.length === APPLIED_COUNT ? beforeStructure : afterStructure,
    currentState,
  );
  const runCli = async (args) => {
    const mode = args.includes('--dry-run') ? 'dry-run' : 'apply';
    cliCalls.push(mode);
    if (mode === 'dry-run') return { code: 0, output: dryOutput ?? PENDING.map((name) => ` • ${name}`).join('\n') };
    currentFiles = postApplyFiles;
    return applyResult;
  };
  const rehearseDatabase = async (_client, pending, readSql) => {
    for (const name of pending) readCalls.push(name);
    assert.equal(typeof readSql(PENDING[0]), 'string');
    return { ok: true, state: currentState, ...afterStructure };
  };
  const enableTranscode = async () => {
    enableCalls.push('delivery.transcode');
    if (enableResult.ok && updateTranscode) currentState.delivery_transcode = 'true';
    return enableResult;
  };
  return {
    cliCalls,
    readCalls,
    enableCalls,
    currentState,
    runCli,
    run: () => plan387({
      client: {},
      runCli,
      target: 'postgresql://redacted-test-target',
      applied: names.slice(0, APPLIED_COUNT),
      pending: PENDING,
      expected: { before: beforeStructure, after: afterStructure },
      readSql: (name) => `select ${JSON.stringify(name)};`,
      inspectDatabase,
      rehearseDatabase,
      enableTranscode,
      log: () => {},
    }),
  };
}

test('the pinned hosted 382-prefix and five pending migration bytes are exact', () => {
  assert.ok(names.length >= TOTAL_COUNT, 'the repository is missing part of the reviewed chain');
  assert.equal(reviewedNames.length, TOTAL_COUNT);
  assert.equal(reviewedNames[APPLIED_COUNT - 1], '20261281175000_api_routine_execute_boundaries.sql');
  assert.deepEqual(reviewedNames.slice(APPLIED_COUNT), PENDING);
  assert.deepEqual(PENDING, [
    '20261281176000_signed_in_free_media_previews.sql',
    '20261281177000_notification_email_launch_scope.sql',
    '20261281178000_notification_email_only_enforcement.sql',
    '20261281179000_api_role_context_compatibility.sql',
    '20261281180000_payment_dispute_chargeback_ledger.sql',
  ]);
  assert.equal(reviewedNames.at(-1), '20261281180000_payment_dispute_chargeback_ledger.sql');
  assert.equal(chainHash(reviewedNames.slice(0, APPLIED_COUNT)), APPLIED_HASH);
  assert.equal(chainHash(reviewedNames.slice(APPLIED_COUNT)), PENDING_HASH);
  assert.equal(localChainProblem(reviewedNames), null);
  assert.match(localChainProblem(names), /exactly 387/,
    'the older guarded rollout must refuse a tree with later local candidates');
  assert.match(localChainProblem([...reviewedNames, '20261281180000_unreviewed.sql']), /exactly 387/);
  assert.match(localChainProblem(reviewedNames, (part) => part.length === APPLIED_COUNT ? APPLIED_HASH : 'tampered'), /reviewed bytes/);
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

test('the PGlite schema/grant/routine/policy fingerprints are pinned before and after 387', async () => {
  const expected = await testedSnapshots(reviewedNames);
  assert.equal(snapshotFingerprint(expected.before), REFERENCE_BEFORE_HASH);
  assert.equal(snapshotFingerprint(expected.after), REFERENCE_AFTER_HASH);
  assert.notEqual(snapshotFingerprint(expected.before), snapshotFingerprint(expected.after));
  assert.equal(
    expected.before.security.some((line) => /^(?:policy|rls)\|(?:public\.)?analytics_events_\d{4}_\d{2}/.test(line)),
    false,
  );
  assert.ok(expected.before.inventory.some((line) => line.startsWith('partition-security|analytics_events|child|')
    && line.includes('|bound=monthly-utc|') && line.endsWith('|name-matches=true|policies=none')));
  assert.equal(flagsAreOff(expected.beforeState), true);
  assert.equal(flagsAreOff(expected.afterState), true);
  assert.equal(deliveryTranscodeIs(expected.beforeState, 'false'), true);
  assert.equal(deliveryTranscodeIs(expected.afterState, 'false'), true);
  assert.deepEqual(expected.beforeState, expected.afterState);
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

test('the five unrelated launch gates stay off and delivery.transcode has the exact CODE-flag shape', () => {
  assert.equal(flagsAreOff(state), true);
  assert.equal(flagsAreOff({ ...state, launch_flags: state.launch_flags.replace('learning.offline=false', 'learning.offline=true') }), false);
  assert.equal(flagsAreOff({ ...state, launch_flags: '' }), false);
  assert.equal(deliveryTranscodeIs(state, 'false'), true);
  assert.equal(deliveryTranscodeIs({ ...state, delivery_transcode: 'true' }, 'false'), false);
  assert.equal(deliveryTranscodeIs({ ...state, delivery_transcode_gate: 'admin' }, 'false'), false);
  assert.equal(deliveryTranscodeIs({ ...state, delivery_transcode_kind: 'control' }, 'false'), false);
});

test('the switch writer locks and updates only the exact CODE-gated delivery.transcode row', async () => {
  const calls = [];
  const row = {
    key: 'delivery.transcode',
    value_type: 'boolean',
    value_text: 'false',
    gate_type: 'code',
    setting_kind: 'flag',
  };
  const client = {
    async query(sql) {
      const statement = sql.trim();
      calls.push(statement);
      if (statement === 'begin' || statement.startsWith('set local ') || statement === 'commit') {
        if (statement === 'commit') row.value_text = 'true';
        return { rows: [], rowCount: 0 };
      }
      if (statement.startsWith('select key, value_type, value_text, gate_type, setting_kind')) {
        return { rows: [{ ...row }], rowCount: 1 };
      }
      if (statement.startsWith('update public.platform_settings')) {
        assert.match(statement, /set value_text = 'true', updated_at = now\(\)/i);
        assert.match(statement, /where key = 'delivery\.transcode'/i);
        assert.match(statement, /value_text = 'false'/i);
        assert.match(statement, /gate_type = 'code'/i);
        assert.match(statement, /setting_kind = 'flag'/i);
        return { rows: [{ ...row, value_text: 'true' }], rowCount: 1 };
      }
      throw new Error('unexpected SQL');
    },
  };
  const result = await enableDeliveryTranscode(client);
  assert.equal(result.ok, true);
  assert.ok(calls.includes("set local app.bypassing_code_flag = 'on'"));
  assert.equal(calls.filter((sql) => sql.startsWith('update public.platform_settings')).length, 1);
  assert.equal(calls.at(-1), 'commit');
});

test('the switch writer rolls back when the exact CODE-gated off row is absent or altered', async () => {
  const calls = [];
  const client = {
    async query(sql) {
      const statement = sql.trim();
      calls.push(statement);
      if (statement === 'begin' || statement.startsWith('set local ') || statement === 'rollback') {
        return { rows: [], rowCount: 0 };
      }
      if (statement.startsWith('select key, value_type, value_text, gate_type, setting_kind')) {
        return { rows: [{
          key: 'delivery.transcode', value_type: 'boolean', value_text: 'false',
          gate_type: 'admin', setting_kind: 'flag',
        }], rowCount: 1 };
      }
      throw new Error('unexpected SQL');
    },
  };
  const result = await enableDeliveryTranscode(client);
  assert.equal(result.ok, false);
  assert.equal(calls.some((sql) => sql.startsWith('update public.platform_settings')), false);
  assert.equal(calls.at(-1), 'rollback');
});

test('an exact 382 baseline rehearses, dry-runs and applies the five files, then enables only delivery.transcode', async () => {
  const fake = fakePlan();
  const result = await fake.run();
  assert.equal(result.ok, true, result.message);
  assert.match(result.message, /delivery\.transcode is enabled/);
  assert.deepEqual(fake.readCalls, PENDING);
  assert.deepEqual(fake.cliCalls, ['dry-run', 'apply']);
  assert.deepEqual(fake.enableCalls, ['delivery.transcode']);
  assert.equal(fake.currentState.delivery_transcode, 'true');
  assert.equal(flagsAreOff(fake.currentState), true);
});

test('an already-applied exact chain can enable the switch without replaying migrations', async () => {
  const fake = fakePlan({ initialFiles: reviewedNames });
  const result = await fake.run();
  assert.equal(result.ok, true, result.message);
  assert.deepEqual(fake.cliCalls, []);
  assert.deepEqual(fake.readCalls, []);
  assert.deepEqual(fake.enableCalls, ['delivery.transcode']);
  assert.equal(fake.currentState.delivery_transcode, 'true');
});

test('an exact chain with the switch already enabled is read-only and idempotent', async () => {
  const fake = fakePlan({ initialFiles: reviewedNames, initialTranscode: 'true' });
  const result = await fake.run();
  assert.equal(result.ok, true, result.message);
  assert.match(result.message, /already enabled/);
  assert.deepEqual(fake.cliCalls, []);
  assert.deepEqual(fake.enableCalls, []);
});

test('a failed CODE-flag enable is reported without retrying the migration chain', async () => {
  const fake = fakePlan({ enableResult: { ok: false } });
  const result = await fake.run();
  assert.equal(result.ok, false);
  assert.match(result.message, /update did not complete with a confirmed result/);
  assert.deepEqual(fake.cliCalls, ['dry-run', 'apply']);
  assert.deepEqual(fake.enableCalls, ['delivery.transcode']);
  assert.equal(fake.currentState.delivery_transcode, 'false');
});

test('the plan refuses partial history, a changed dry-run, or an enabled launch gate before apply', async () => {
  const partial = fakePlan();
  const partialResult = await plan387({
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
  const blocked = await plan387({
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
  assert.match(blocked.message, /launch gates are not false/);
  assert.deepEqual(enabledGate.cliCalls, []);

  const transcodeAlreadyOn = fakePlan({ initialTranscode: 'true' });
  const transcodeBlocked = await transcodeAlreadyOn.run();
  assert.equal(transcodeBlocked.ok, false);
  assert.match(transcodeBlocked.message, /delivery\.transcode is missing or enabled/);
  assert.deepEqual(transcodeAlreadyOn.cliCalls, []);
  assert.deepEqual(transcodeAlreadyOn.enableCalls, []);

  const misconfigured = fakePlan({ initialState: { delivery_transcode_gate: 'admin' } });
  const misconfiguredResult = await misconfigured.run();
  assert.equal(misconfiguredResult.ok, false);
  assert.match(misconfiguredResult.message, /delivery\.transcode is missing or enabled/);
  assert.deepEqual(misconfigured.cliCalls, []);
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
