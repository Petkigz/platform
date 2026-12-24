import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localMigrations } from './api-role-privileges.mjs';
import {
  APPLIED_COUNT,
  APPLIED_HASH,
  NEW_TABLES,
  PENDING,
  PENDING_HASH,
  REFERENCE_AFTER_HASH,
  REFERENCE_BEFORE_HASH,
  TOTAL_COUNT,
  localChainProblem,
  migrationStateTransitionProblem,
  plan405,
  readinessProblem,
  stateBaselineProblem,
  testedSnapshots405,
  chainHash,
} from './hosted-migration-405.mjs';
import { historyMatches, trackedMigrationProblem } from './hosted-migration-394.mjs';
import { snapshotFingerprint, unsafeInsideTransaction } from './hosted-migration-387.mjs';

const names = localMigrations();
const applied = names.slice(0, APPLIED_COUNT);
const all = names.slice(0, TOTAL_COUNT);
const history = (files) => files.map((file) => {
  const match = file.match(/^(\d{14})_(.+)\.sql$/);
  assert.ok(match, `invalid migration filename ${file}`);
  return { version: match[1], name: match[2] };
});

const newTablesBefore = Object.fromEntries(NEW_TABLES.map((name) => [name, null]));
const newTablesAfter = {
  coursework_upload_scan_results: 0,
  subscription_renewal_authorizations: 0,
  subscription_renewal_prompt_consents: 0,
  subscription_renewal_attempts: 0,
  subscription_renewal_worker_state: 1,
  subscription_renewal_enrollment_sessions: 0,
  subscription_renewal_review_cases: 0,
  subscription_renewal_mandate_revocation_followups: 0,
};
const beforeState = {
  core: {
    auth_users: 3,
    platform_settings: 107,
    outbound_messages: 4,
    learner_profiles: 2,
    lesson_resources: 8,
    launch_flags: 'delivery.notifications=false;learning.assignments=false;learning.cohorts=false;learning.offline=false;learning.previews=false',
    delivery_transcode: 'false',
    delivery_transcode_type: 'boolean',
    delivery_transcode_gate: 'code',
    delivery_transcode_kind: 'flag',
  },
  d4: {
    subscriptions_value: 'false',
    subscriptions_gate: 'code',
    subscriptions_preconditions_hash: 'policy-before',
    assignments_value: 'false',
    cohorts_value: 'false',
    subscriptions_count: 2,
    orders_count: 7,
    financial_transactions_count: 3,
    entitlement_grants_count: 5,
    family_plan_allocations_count: 1,
    media_assets_count: 4,
    reviewer_profiles_count: 2,
    governance_audit_events_count: 20,
    user_contact_details_count: 2,
    worker_state_idle_rows: 0,
  },
  newTables: newTablesBefore,
};
const afterState = {
  core: { ...beforeState.core },
  d4: {
    ...beforeState.d4,
    subscriptions_preconditions_hash: 'policy-after',
    worker_state_idle_rows: 1,
  },
  newTables: newTablesAfter,
};
const beforeSchema = {
  privileges: ['function|anon|public.old()'],
  defaults: ['default|f|postgres|execute'],
  inventory: ['function|public.old()'],
  security: ['routine|public.old()|body=394'],
};
const afterSchema = {
  privileges: ['function|anon|public.old()', 'function|service_role|public.claim_subscription_renewal_attempt(uuid,timestamp with time zone,text,text,bigint,text,smallint,timestamp with time zone)'],
  defaults: ['default|f|postgres|execute'],
  inventory: ['function|public.old()', 'relation|r|subscription_renewal_attempts'],
  security: ['routine|public.old()|body=405', 'policy|subscription_renewal_attempts_private'],
};
const expected = {
  before: { state: beforeState, ...beforeSchema },
  after: { state: afterState, ...afterSchema },
};

function harness({
  initialFiles = applied,
  initialSchema = beforeSchema,
  initialState = beforeState,
  trial = { ok: true, state: afterState, ...afterSchema },
  dryOutput = PENDING.map((name) => ` • ${name}`).join('\n'),
  applyResult = { code: 0, output: '' },
  postApplyFiles = all,
  postApplySchema = afterSchema,
  postApplyState = afterState,
} = {}) {
  let currentFiles = initialFiles;
  let currentSchema = initialSchema;
  let currentState = initialState;
  const cliCalls = [];
  const rehearsed = [];
  const runCli = async (args) => {
    const mode = args.includes('--dry-run') ? 'dry-run' : 'apply';
    cliCalls.push(mode);
    if (mode === 'dry-run') return { code: 0, output: dryOutput };
    currentFiles = postApplyFiles;
    currentSchema = postApplySchema;
    currentState = postApplyState;
    return applyResult;
  };
  const inspectDatabase = async () => ({
    row: { database: 'postgres', actor: 'postgres', role: 'none' },
    history: history(currentFiles),
    state: currentState,
    ...currentSchema,
  });
  const rehearseDatabase = async (_client, pending, readSql) => {
    for (const name of pending) {
      rehearsed.push(name);
      assert.equal(typeof readSql(name), 'string');
    }
    return trial;
  };
  return {
    cliCalls,
    rehearsed,
    run: () => plan405({
      client: {},
      runCli,
      target: 'postgresql://redacted-target',
      applied,
      pending: PENDING,
      expected,
      readSql: (name) => `select ${JSON.stringify(name)};`,
      inspectDatabase,
      rehearseDatabase,
      log: () => {},
    }),
  };
}

test('the 394→405 chain and 11 pending migration bytes are pinned', () => {
  assert.equal(names.length, TOTAL_COUNT);
  assert.equal(APPLIED_COUNT, 394);
  assert.equal(TOTAL_COUNT, 405);
  assert.equal(chainHash(names.slice(0, APPLIED_COUNT)), APPLIED_HASH);
  assert.equal(chainHash(names.slice(APPLIED_COUNT)), PENDING_HASH);
  assert.deepEqual(names.slice(APPLIED_COUNT), PENDING);
  assert.equal(localChainProblem(names), null);
  assert.match(localChainProblem(names.slice(0, -1)), /404 files instead of exactly 405/);
  assert.match(localChainProblem([...names, '20261281199000_unreviewed.sql']), /406 files/);
  assert.match(localChainProblem(names, (part) => part.length === APPLIED_COUNT ? APPLIED_HASH : 'tampered'), /pending migration bytes/);
  assert.match(localChainProblem(names, () => 'tampered'), /394 local migrations/);
});

test('all pending files are tracked before the guarded runner can start', () => {
  const paths = PENDING.map((name) => `supabase/migrations/${name}`);
  assert.equal(trackedMigrationProblem(PENDING, paths), null);
  assert.match(trackedMigrationProblem(PENDING, paths.slice(0, -1)), /20261281198000_subscription_mandate_revocation_followup\.sql/);
});

test('the actual 394/405 PGlite schemas match the pinned fingerprints and safe state transition', async () => {
  for (const name of PENDING) {
    assert.equal(unsafeInsideTransaction(readFileSync(`supabase/migrations/${name}`, 'utf8')), false, `${name} must rehearse in one transaction`);
  }
  const actual = await testedSnapshots405(names);
  assert.equal(snapshotFingerprint(actual.before), REFERENCE_BEFORE_HASH);
  assert.equal(snapshotFingerprint(actual.after), REFERENCE_AFTER_HASH);
  assert.equal(stateBaselineProblem(actual.before.state, actual.before.state), null);
  assert.equal(stateBaselineProblem(actual.after.state, actual.after.state, { after: true }), null);
  assert.equal(migrationStateTransitionProblem(actual.before.state, actual.after.state, actual.before.state, actual.after.state), null);
});

test('readiness refuses to run until the pinned branch, target, migration and private backup are confirmed', () => {
  const branch = {
    GITHUB_REPOSITORY: 'Petkigz/platform',
    GITHUB_REF: 'refs/heads/arena/4f30fd1d-platform',
  };
  assert.match(readinessProblem({}), /pinned repository branch/);
  assert.match(readinessProblem(branch), /protected apply readiness/);
  assert.match(readinessProblem({ ...branch, AYAHSPRING_TEST_APPLY_READY: 'yes' }), /owner has not confirmed/);
  assert.match(readinessProblem({ ...branch, AYAHSPRING_TEST_APPLY_READY: 'yes', AYAHSPRING_TEST_TARGET_CONFIRMED: 'yes' }), /migration-405/);
  assert.match(readinessProblem({
    ...branch,
    AYAHSPRING_TEST_APPLY_READY: 'yes',
    AYAHSPRING_TEST_TARGET_CONFIRMED: 'yes',
    AYAHSPRING_TEST_MIGRATION_405_READY: 'yes',
  }), /private account-bearing backup\/restore/);
  assert.equal(readinessProblem({
    ...branch,
    AYAHSPRING_TEST_APPLY_READY: 'yes',
    AYAHSPRING_TEST_TARGET_CONFIRMED: 'yes',
    AYAHSPRING_TEST_MIGRATION_405_READY: 'yes',
    AYAHSPRING_TEST_MIGRATION_405_BACKUP_RESTORE_VERIFIED: 'yes',
  }), null);
});

test('an enabled subscription or learner flag stops the apply preflight', () => {
  assert.match(stateBaselineProblem({
    ...beforeState,
    d4: { ...beforeState.d4, subscriptions_value: 'true' },
  }, beforeState), /commerce\.subscriptions/);
  assert.match(stateBaselineProblem({
    ...beforeState,
    core: { ...beforeState.core, launch_flags: 'delivery.notifications=false;learning.assignments=true;learning.cohorts=false;learning.offline=false;learning.previews=false' },
  }, beforeState), /launch flags/);
  assert.match(stateBaselineProblem({
    ...beforeState,
    newTables: { ...newTablesBefore, subscription_renewal_attempts: 0 },
  }, beforeState), /already exists before apply/);
});

test('migration history requires the exact ordered version/name chain', () => {
  assert.equal(historyMatches(history(applied), applied), true);
  assert.equal(historyMatches(history(all), applied), false);
  assert.equal(historyMatches(history(applied).reverse(), applied), false);
  const changed = history(applied);
  changed.at(-1).name = 'unexpected';
  assert.equal(historyMatches(changed, applied), false);
});

test('the guarded happy path rehearses, dry-runs the exact 11, applies, then verifies 405', async () => {
  const h = harness();
  const result = await h.run();
  assert.deepEqual(h.rehearsed, PENDING);
  assert.deepEqual(h.cliCalls, ['dry-run', 'apply']);
  assert.match(result.message, /Applied and verified: exact 405-version history/);
});

test('a hosted history other than exact 394 refuses before rehearsal or CLI', async () => {
  const h = harness({ initialFiles: applied.slice(0, -1) });
  const result = await h.run();
  assert.match(result.message, /not the exact 394-version prefix/);
  assert.deepEqual(h.cliCalls, []);
  assert.deepEqual(h.rehearsed, []);
});

test('an enabled recurring gate refuses before rehearsal or CLI', async () => {
  const h = harness({
    initialState: { ...beforeState, d4: { ...beforeState.d4, subscriptions_value: 'true' } },
  });
  const result = await h.run();
  assert.match(result.message, /commerce\.subscriptions is not false/);
  assert.deepEqual(h.cliCalls, []);
  assert.deepEqual(h.rehearsed, []);
});

test('a failed hosted rehearsal never invokes the CLI', async () => {
  const h = harness({ trial: { ok: false, message: 'Rehearsal stopped in migration (SQLSTATE 42501).' } });
  const result = await h.run();
  assert.match(result.message, /Not applied\. Rehearsal stopped/);
  assert.deepEqual(h.cliCalls, []);
});

test('unexpected hosted data changes or a non-exact CLI dry-run refuse apply', async () => {
  const dataChange = harness({
    trial: {
      ok: true,
      state: { ...afterState, d4: { ...afterState.d4, orders_count: 8 } },
      ...afterSchema,
    },
  });
  assert.match((await dataChange.run()).message, /existing table count changed: orders_count/);
  assert.deepEqual(dataChange.cliCalls, []);

  const wrongDryRun = harness({ dryOutput: PENDING.slice(0, -1).map((name) => ` • ${name}`).join('\n') });
  assert.match((await wrongDryRun.run()).message, /did not name exactly the 11/);
  assert.deepEqual(wrongDryRun.cliCalls, ['dry-run']);
});

test('a partial or unverified CLI apply is never resumed by this runner', async () => {
  const h = harness({
    applyResult: { code: 1, output: 'database failure' },
    postApplyFiles: [...applied, ...PENDING.slice(0, 3)],
  });
  const result = await h.run();
  assert.match(result.message, /reported failure after apply began/);
  assert.deepEqual(h.cliCalls, ['dry-run', 'apply']);
});
