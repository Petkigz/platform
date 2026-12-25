import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  APPLIED_COUNT,
  APPLIED_HASH,
  PENDING,
  PENDING_HASH,
  REFERENCE_AFTER_HASH,
  REFERENCE_BEFORE_HASH,
  TOTAL_COUNT,
  chainHash,
  historyMatches,
  localChainProblem,
  migrationStateTransitionProblem,
  normalizeState,
  plan394,
  readinessProblem,
  stateUnchanged,
  testedSnapshots394,
  trackedMigrationProblem,
} from './hosted-migration-394.mjs';
import { localMigrations } from './api-role-privileges.mjs';
import {
  databaseUrlChecks,
  extractMigrationNames,
  trustedCaReady,
  verifiedTlsUrl,
} from './hosted-migration-dry-run.mjs';
import { unsafeInsideTransaction, snapshotFingerprint } from './hosted-migration-387.mjs';

const names = localMigrations();
const applied = names.slice(0, APPLIED_COUNT);
const all = names.slice(0, TOTAL_COUNT);
const history = (files) => files.map((file) => {
  const match = file.match(/^(\d{14})_(.+)\.sql$/);
  assert.ok(match, `invalid migration filename ${file}`);
  return { version: match[1], name: match[2] };
});

const beforeStructure = {
  privileges: ['function|anon|public.helper()'],
  defaults: ['default|f|postgres|execute'],
  inventory: ['function|public.helper()'],
  security: ['routine|public.helper()|body=387'],
};
const afterStructure = {
  privileges: ['function|anon|public.helper()', 'function|authenticated|public.helper()'],
  defaults: ['default|f|postgres|execute'],
  inventory: ['function|public.helper()', 'policy|guardian_relationships_read'],
  security: ['routine|public.helper()|body=394', 'policy|guardian_relationships_read|using=expected'],
};
const beforeState = {
  database: 'postgres', actor: 'postgres', role: 'none',
  auth_users: 1, user_profiles: 1, role_assignments: 1, plans: 3,
  plan_versions: 4, plan_entitlements: 7, prices: 4, feature_tier_requirements: 5,
  governance_appeals: 0, policy_documents: 3, policy_versions: 5,
  policy_acceptances: 1, message_templates: 12, policy_change_email_templates: 0,
  outbound_messages: 0, reviewer_profiles: 2, reviewer_authorizations: 4,
  guardian_relationships: 1, guardian_verification_cases: 0,
};
const afterState = {
  ...beforeState,
  message_templates: beforeState.message_templates + 1,
  policy_change_email_templates: 1,
};
const snapshot = (files, structure, state) => ({
  row: { database: 'postgres', actor: 'postgres', role: 'none' },
  history: history(files),
  state,
  ...structure,
});

function fakePlan({
  initialFiles = applied,
  initialStructure = beforeStructure,
  initialState = beforeState,
  trial = { ok: true, state: afterState, ...afterStructure },
  dryOutput,
  applyResult = { code: 0, output: '' },
  postApplyFiles = all,
  postApplyStructure = afterStructure,
  postApplyState = afterState,
} = {}) {
  let currentFiles = initialFiles;
  let currentStructure = initialStructure;
  let currentState = initialState;
  const cliCalls = [];
  const rehearsed = [];
  const runCli = async (args) => {
    const mode = args.includes('--dry-run') ? 'dry-run' : 'apply';
    cliCalls.push(mode);
    if (mode === 'dry-run') {
      return {
        code: 0,
        output: dryOutput ?? PENDING.map((name) => ` • ${name}`).join('\n'),
      };
    }
    currentFiles = postApplyFiles;
    currentStructure = postApplyStructure;
    currentState = postApplyState;
    return applyResult;
  };
  const inspectDatabase = async () => snapshot(currentFiles, currentStructure, currentState);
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
    run: () => plan394({
      client: {},
      runCli,
      target: 'postgresql://redacted-test-target',
      applied,
      pending: PENDING,
      expected: { before: beforeStructure, after: afterStructure },
      readSql: (name) => `select ${JSON.stringify(name)};`,
      inspectDatabase,
      rehearseDatabase,
      log: () => {},
    }),
  };
}

test('the hosted 387-to-394 chain stays pinned and refuses every later local migration', () => {
  assert.equal(names.length, TOTAL_COUNT + 11);
  assert.equal(names.at(-11), '20261281188000_reviewer_audited_write_boundary.sql');
  assert.equal(names.at(-10), '20261281189000_coursework_file_scan_gate.sql');
  assert.equal(names.at(-1), '20261281198000_subscription_mandate_revocation_followup.sql');
  assert.equal(names[APPLIED_COUNT - 1], '20261281180000_payment_dispute_chargeback_ledger.sql');
  assert.deepEqual(all.slice(APPLIED_COUNT), PENDING);
  assert.deepEqual(PENDING, [
    '20261281181000_plan_catalogue_owner_boundary.sql',
    '20261281182000_owner_governance_staff_boundaries.sql',
    '20261281183000_policy_change_email.sql',
    '20261281184000_reviewer_public_profile_projection.sql',
    '20261281185000_reviewer_subject_authorization_public_projection.sql',
    '20261281186000_reviewer_authorization_private_register.sql',
    '20261281187000_guardian_consent_write_boundary.sql',
  ]);
  assert.equal(chainHash(applied), APPLIED_HASH);
  assert.equal(chainHash(PENDING), PENDING_HASH);
  assert.equal(localChainProblem(all), null);
  assert.match(localChainProblem(names), /405 files instead of exactly 394/);
  assert.match(localChainProblem(all.slice(0, -1)), /393 files/);
  assert.match(localChainProblem([...all, '20261281188000_unreviewed.sql']), /395 files/);
  assert.match(localChainProblem(all, (part) => part.length === APPLIED_COUNT ? APPLIED_HASH : 'tampered'), /pending migration bytes/);
  assert.match(localChainProblem(all, () => 'tampered'), /387 local migrations/);
});

test('the newest migration must be tracked before a hosted workflow can run', () => {
  const paths = PENDING.map((name) => `supabase/migrations/${name}`);
  assert.equal(trackedMigrationProblem(PENDING, paths), null);
  assert.match(trackedMigrationProblem(PENDING, paths.slice(0, -1)), /20261281187000_guardian_consent_write_boundary\.sql/);
});

test('readiness is pinned to this branch and requires target, migration, and backup approval', () => {
  const branch = {
    GITHUB_REPOSITORY: 'Petkigz/platform',
    GITHUB_REF: 'refs/heads/arena/4f30fd1d-platform',
  };
  assert.match(readinessProblem({}), /pinned repository branch/);
  assert.match(readinessProblem({ ...branch }), /protected-environment/);
  assert.match(readinessProblem({ ...branch, AYAHSPRING_TEST_APPLY_READY: 'yes' }), /owner has not confirmed/);
  assert.match(readinessProblem({
    ...branch,
    AYAHSPRING_TEST_APPLY_READY: 'yes',
    AYAHSPRING_TEST_TARGET_CONFIRMED: 'yes',
  }), /migration-394/);
  assert.match(readinessProblem({
    ...branch,
    AYAHSPRING_TEST_APPLY_READY: 'yes',
    AYAHSPRING_TEST_TARGET_CONFIRMED: 'yes',
    AYAHSPRING_TEST_MIGRATION_394_READY: 'yes',
  }), /backup\/restore/);
  assert.equal(readinessProblem({
    ...branch,
    AYAHSPRING_TEST_APPLY_READY: 'yes',
    AYAHSPRING_TEST_TARGET_CONFIRMED: 'yes',
    AYAHSPRING_TEST_MIGRATION_394_READY: 'yes',
    AYAHSPRING_TEST_ACCOUNT_BACKUP_RESTORE_VERIFIED: 'yes',
  }), null);
});

test('history matching requires the exact ordered version/name chain', () => {
  assert.equal(historyMatches(history(applied), applied), true);
  assert.equal(historyMatches(history(all), applied), false);
  assert.equal(historyMatches(history(applied).reverse(), applied), false);
  const altered = history(applied);
  altered[altered.length - 1] = { ...altered.at(-1), name: 'unexpected' };
  assert.equal(historyMatches(altered, applied), false);
});

test('aggregate counts normalize and only the single reviewed template row may change', () => {
  assert.deepEqual(normalizeState({
    database: 'postgres', actor: 'postgres', role: 'none',
    ...Object.fromEntries(Object.entries(beforeState).map(([key, value]) => [key, String(value)])),
  }), beforeState);
  assert.equal(migrationStateTransitionProblem(beforeState, afterState), null);
  assert.equal(stateUnchanged(beforeState, beforeState), true);
  assert.equal(stateUnchanged(beforeState, afterState), false);
  assert.match(migrationStateTransitionProblem(beforeState, {
    ...afterState,
    outbound_messages: 1,
  }), /outbound_messages/);
  assert.match(migrationStateTransitionProblem(beforeState, {
    ...afterState,
    policy_change_email_templates: 2,
  }), /not absent before and present exactly once/);
  assert.match(migrationStateTransitionProblem(beforeState, {
    ...afterState,
    message_templates: beforeState.message_templates + 2,
  }), /increase by exactly/);
});

test('the PGlite reference fingerprints exactly bridge the hosted 387 prefix to 394', async () => {
  const expected = await testedSnapshots394(all);
  assert.equal(snapshotFingerprint(expected.before), REFERENCE_BEFORE_HASH);
  assert.equal(snapshotFingerprint(expected.after), REFERENCE_AFTER_HASH);
  assert.notEqual(snapshotFingerprint(expected.before), snapshotFingerprint(expected.after));
  assert.equal(migrationStateTransitionProblem(expected.beforeState, expected.afterState), null);
});

test('all seven reviewed migrations are safe to rehearse in one rollback transaction', () => {
  for (const name of PENDING) assert.equal(unsafeInsideTransaction(readSql(name)), false, name);
  assert.equal(unsafeInsideTransaction('begin; select 1;'), true);
  assert.equal(unsafeInsideTransaction('create index concurrently x on t (id);'), true);
  assert.equal(unsafeInsideTransaction('select 1; -- commit;\n'), false);
});

function readSql(name) {
  return readFileSync(`supabase/migrations/${name}`, 'utf8');
}

test('the pinned target accepts only the project ref on the PostgreSQL session port and forces verified TLS', () => {
  const direct = 'postgresql://postgres:dummy@db.glhxtsgrhhvtbsnlxgxu.supabase.co:5432/postgres?sslmode=disable';
  const pooler = 'postgresql://postgres.glhxtsgrhhvtbsnlxgxu:dummy@aws-1-eu-west-1.pooler.supabase.com:5432/postgres';
  assert.ok(Object.values(databaseUrlChecks(direct)).every(Boolean));
  assert.ok(Object.values(databaseUrlChecks(pooler)).every(Boolean));
  assert.equal(Object.values(databaseUrlChecks(direct.replace('glhxtsgrhhvtbsnlxgxu', 'other-project'))).every(Boolean), false);
  assert.equal(Object.values(databaseUrlChecks(pooler.replace('postgres.glhxtsgrhhvtbsnlxgxu', 'postgres.other'))).every(Boolean), false);
  assert.equal(Object.values(databaseUrlChecks(direct.replace(':5432/', ':6543/'))).every(Boolean), false);
  const target = new URL(verifiedTlsUrl(direct, 'percent%colon:slash/@password'));
  assert.equal(decodeURIComponent(target.password), 'percent%colon:slash/@password');
  assert.equal(target.searchParams.get('sslmode'), 'verify-full');
  assert.match(target.searchParams.get('sslrootcert'), /supabase-prod-ca-2021\.crt$/);
  assert.deepEqual([...target.searchParams.keys()], ['sslmode', 'sslrootcert']);
  assert.equal(trustedCaReady(), true);
});

test('an exact 387 baseline rehearses and applies only the seven files in order', async () => {
  const fake = fakePlan();
  const result = await fake.run();
  assert.equal(result.ok, true, result.message);
  assert.match(result.message, /Applied and verified/);
  assert.deepEqual(fake.rehearsed, PENDING);
  assert.deepEqual(fake.cliCalls, ['dry-run', 'apply']);
});

test('an already-applied exact chain is verified without replaying migrations', async () => {
  const fake = fakePlan({
    initialFiles: all,
    initialStructure: afterStructure,
    initialState: afterState,
  });
  const result = await fake.run();
  assert.equal(result.ok, true, result.message);
  assert.match(result.message, /Nothing applied/);
  assert.deepEqual(fake.cliCalls, []);
  assert.deepEqual(fake.rehearsed, []);
});

test('partial history, wrong target context, schema drift, or an existing template all stop before CLI apply', async () => {
  const partial = fakePlan({ initialFiles: names.slice(0, APPLIED_COUNT + 1) });
  const partialResult = await partial.run();
  assert.equal(partialResult.ok, false);
  assert.match(partialResult.message, /will not repair or resume/);
  assert.deepEqual(partial.cliCalls, []);
  assert.deepEqual(partial.rehearsed, []);

  let wrongContextCliCalls = 0;
  const wrongContextResult = await plan394({
    client: {}, runCli: async () => { wrongContextCliCalls += 1; throw new Error('must not run'); }, target: 'unused',
    applied, pending: PENDING, expected: { before: beforeStructure, after: afterStructure }, readSql,
    inspectDatabase: async () => ({
      ...snapshot(applied, beforeStructure, beforeState),
      row: { database: 'postgres', actor: 'authenticated', role: 'authenticated' },
    }),
    rehearseDatabase: async () => { throw new Error('must not rehearse'); }, log: () => {},
  });
  assert.equal(wrongContextResult.ok, false);
  assert.match(wrongContextResult.message, /not to the pinned database as postgres/);
  assert.equal(wrongContextCliCalls, 0);

  const drift = fakePlan({
    initialStructure: { ...beforeStructure, security: [...beforeStructure.security, 'unexpected'] },
  });
  const driftResult = await drift.run();
  assert.equal(driftResult.ok, false);
  assert.match(driftResult.message, /differ from the tested 387-version prefix/);
  assert.deepEqual(drift.cliCalls, []);
  assert.deepEqual(drift.rehearsed, []);

  const existingTemplate = fakePlan({
    initialState: { ...beforeState, message_templates: beforeState.message_templates + 1, policy_change_email_templates: 1 },
  });
  const templateResult = await existingTemplate.run();
  assert.equal(templateResult.ok, false);
  assert.match(templateResult.message, /already exists/);
  assert.deepEqual(existingTemplate.cliCalls, []);
});

test('a failed or unexpected hosted rehearsal stops without a CLI dry-run', async () => {
  const failed = fakePlan({ trial: { ok: false, message: 'rehearsal was rolled back' } });
  const failedResult = await failed.run();
  assert.equal(failedResult.ok, false);
  assert.match(failedResult.message, /rehearsal was rolled back/);
  assert.deepEqual(failed.cliCalls, []);

  const unexpectedState = fakePlan({
    trial: {
      ok: true,
      state: { ...afterState, outbound_messages: afterState.outbound_messages + 1 },
      ...afterStructure,
    },
  });
  const unexpectedResult = await unexpectedState.run();
  assert.equal(unexpectedResult.ok, false);
  assert.match(unexpectedResult.message, /outbound_messages/);
  assert.deepEqual(unexpectedState.cliCalls, []);
});

test('a changed dry-run is refused before apply', async () => {
  const fake = fakePlan({ dryOutput: [` • ${PENDING[0]}`, ` • ${PENDING[1]}`].join(String.fromCharCode(10)) });
  const result = await fake.run();
  assert.equal(result.ok, false);
  assert.match(result.message, /exactly the seven reviewed migrations/);
  assert.deepEqual(fake.cliCalls, ['dry-run']);
});

test('a partial CLI failure is not retried or reported as complete', async () => {
  const fake = fakePlan({
    applyResult: { code: 1, output: 'password authentication failed secret-value' },
    postApplyFiles: names.slice(0, APPLIED_COUNT + 2),
    postApplyStructure: beforeStructure,
    postApplyState: beforeState,
  });
  const result = await fake.run();
  assert.equal(result.ok, false);
  assert.match(result.message, /CLI reported failure after apply began/);
  assert.doesNotMatch(result.message, /secret-value/);
  assert.deepEqual(fake.cliCalls, ['dry-run', 'apply']);
});

test('the CLI parser reports only the exact reviewed filenames', () => {
  const output = ['Would push these migrations:', ...PENDING.map((name) => ` • ${name}`), 'secret@host'].join(String.fromCharCode(10));
  assert.deepEqual(extractMigrationNames(output), PENDING);
});
