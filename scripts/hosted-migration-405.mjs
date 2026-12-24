#!/usr/bin/env node
// Version-preserving, one-time apply of migrations 395–405 on the sole hosted
// AyahSpring project. This is not a general migration runner or app deployment.
//
// Before applying, require the exact 394-version prefix, the exact reviewed
// 11-file suffix, a verified private account-bearing backup/restore attestation,
// a transactionally rolled-back rehearsal on the hosted DB, the tested schema
// and API-role fingerprints, a safe-off subscriptions/assignments/cohorts gate,
// and a Supabase CLI dry-run naming exactly those 11 files. Partial history is
// never resumed. Any uncertain apply result stops for manual inspection.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { localMigrations } from './api-role-privileges.mjs';
import {
  flagsAreOff,
  readSnapshot,
  readState as readCoreState,
  snapshotFingerprint,
  snapshotProblems,
  unsafeInsideTransaction,
} from './hosted-migration-387.mjs';
import { historyMatches, trackedMigrationProblem } from './hosted-migration-394.mjs';
import { databaseUrlChecks, extractMigrationNames, failureCategories, pendingMatchesLocal, trustedCaReady, verifiedTlsUrl } from './hosted-migration-dry-run.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const migrationsDir = fileURLToPath(new URL('../supabase/migrations/', import.meta.url));
const harnessPath = fileURLToPath(new URL('../supabase/tests/harness.sql', import.meta.url));
const caPath = fileURLToPath(new URL('../certs/supabase-prod-ca-2021.crt', import.meta.url));

export const APPLIED_COUNT = 394;
export const TOTAL_COUNT = 405;
export const APPLIED_HASH = '44bed4a89aadc650974afd295cf2d2b7c306d2aad9b6982a97089120d18ea3f2';
export const PENDING = [
  '20261281188000_reviewer_audited_write_boundary.sql',
  '20261281189000_coursework_file_scan_gate.sql',
  '20261281190000_subscription_renewal_policy_gate.sql',
  '20261281191000_subscription_renewal_grace_and_consent.sql',
  '20261281192000_subscription_renewal_attempt_store.sql',
  '20261281193000_subscription_renewal_settlement.sql',
  '20261281194000_subscription_renewal_worker.sql',
  '20261281195000_subscription_renewal_worker_state.sql',
  '20261281196000_phone_and_prompt_consent_export.sql',
  '20261281197000_subscription_renewal_mandate_and_operations.sql',
  '20261281198000_subscription_mandate_revocation_followup.sql',
];
export const PENDING_HASH = 'bd5a7bd4bb34465514dbe3c18d5d030fd1bf37b0c878f1ec034cff7d2bf5b6cb';
export const REFERENCE_BEFORE_HASH = '2be2c7f591f745968d6e847755a33e739dd0b80c15d8437328975ed1bdcbf934';
export const REFERENCE_AFTER_HASH = 'eb9f2f85f1e28a8e3bac90cbef5964ea14ad557d045535077468d23ef81fcf02';

const EXISTING_TABLE_COUNTS = [
  'subscriptions',
  'orders',
  'financial_transactions',
  'entitlement_grants',
  'family_plan_allocations',
  'media_assets',
  'reviewer_profiles',
  'governance_audit_events',
  'user_contact_details',
];

// These relations are introduced by the pending chain. The worker state gets
// exactly one idle seed row; all other new relations must remain empty.
export const NEW_TABLES = [
  'coursework_upload_scan_results',
  'subscription_renewal_authorizations',
  'subscription_renewal_prompt_consents',
  'subscription_renewal_attempts',
  'subscription_renewal_worker_state',
  'subscription_renewal_enrollment_sessions',
  'subscription_renewal_review_cases',
  'subscription_renewal_mandate_revocation_followups',
];

const D4_STATE = `
select
  (select lower(trim(value_text)) from public.platform_settings where key = 'commerce.subscriptions') as subscriptions_value,
  (select gate_type from public.platform_settings where key = 'commerce.subscriptions') as subscriptions_gate,
  (select md5(coalesce(preconditions, '')) from public.platform_settings where key = 'commerce.subscriptions') as subscriptions_preconditions_hash,
  (select lower(trim(value_text)) from public.platform_settings where key = 'learning.assignments') as assignments_value,
  (select lower(trim(value_text)) from public.platform_settings where key = 'learning.cohorts') as cohorts_value,
  (select count(*)::int from public.subscriptions) as subscriptions_count,
  (select count(*)::int from public.orders) as orders_count,
  (select count(*)::int from public.financial_transactions) as financial_transactions_count,
  (select count(*)::int from public.entitlement_grants) as entitlement_grants_count,
  (select count(*)::int from public.family_plan_allocations) as family_plan_allocations_count,
  (select count(*)::int from public.media_assets) as media_assets_count,
  (select count(*)::int from public.reviewer_profiles) as reviewer_profiles_count,
  (select count(*)::int from public.governance_audit_events) as governance_audit_events_count,
  (select count(*)::int from public.user_contact_details) as user_contact_details_count`;

const COUNT_KEYS = EXISTING_TABLE_COUNTS.map((name) => `${name}_count`);
const SETTINGS_KEYS = [
  'subscriptions_value',
  'subscriptions_gate',
  'subscriptions_preconditions_hash',
  'assignments_value',
  'cohorts_value',
];
const EXPECTED_NEW_TABLE_COUNTS = Object.freeze({
  coursework_upload_scan_results: 0,
  subscription_renewal_authorizations: 0,
  subscription_renewal_prompt_consents: 0,
  subscription_renewal_attempts: 0,
  subscription_renewal_worker_state: 1,
  subscription_renewal_enrollment_sessions: 0,
  subscription_renewal_review_cases: 0,
  subscription_renewal_mandate_revocation_followups: 0,
});

export function chainHash(names, dir = migrationsDir) {
  const hash = createHash('sha256');
  for (const name of names) {
    const data = readFileSync(`${dir}/${name}`);
    hash.update(`${name}\0${data.length}\0`);
    hash.update(data);
  }
  return hash.digest('hex');
}

export function localChainProblem(names = localMigrations(), hashOf = chainHash) {
  if (names.length !== TOTAL_COUNT) return `the local chain has ${names.length} files instead of exactly ${TOTAL_COUNT}`;
  const applied = names.slice(0, APPLIED_COUNT);
  const pending = names.slice(APPLIED_COUNT);
  if (hashOf(applied) !== APPLIED_HASH) return 'the first 394 local migrations differ from the exact hosted prefix';
  if (pending.length !== PENDING.length || pending.some((name, index) => name !== PENDING[index])) {
    return 'the 11 local migrations after version 394 are not the reviewed files in order';
  }
  if (hashOf(pending) !== PENDING_HASH) return 'one or more pending migration bytes differ from the reviewed chain';
  return null;
}

export function readinessProblem(env = process.env) {
  if (env.GITHUB_REPOSITORY !== 'Petkigz/platform'
      || env.GITHUB_REF !== 'refs/heads/arena/4f30fd1d-platform') {
    return 'the runner is not on the pinned repository branch';
  }
  if (env.AYAHSPRING_TEST_APPLY_READY !== 'yes') return 'protected apply readiness is not confirmed';
  if (env.AYAHSPRING_TEST_TARGET_CONFIRMED !== 'yes') return 'the owner has not confirmed the hosted target';
  if (env.AYAHSPRING_TEST_MIGRATION_405_READY !== 'yes') return 'migration-405 owner readiness is not confirmed';
  if (env.AYAHSPRING_TEST_MIGRATION_405_BACKUP_RESTORE_VERIFIED !== 'yes') {
    return 'a current private account-bearing backup/restore is not attested';
  }
  return null;
}

function normalizeD4Row(row) {
  const result = {};
  for (const key of SETTINGS_KEYS) result[key] = row?.[key] == null ? null : String(row[key]);
  for (const key of COUNT_KEYS) result[key] = Number(row?.[key]);
  return result;
}

export async function read405State(client) {
  const core = await readCoreState(client);
  const { rows: [row] } = await client.query(D4_STATE);
  const newTables = {};
  for (const name of NEW_TABLES) {
    const { rows: [relation] } = await client.query('select to_regclass($1)::text as name', [`public.${name}`]);
    if (!relation?.name) {
      newTables[name] = null;
      continue;
    }
    const { rows: [count] } = await client.query(`select count(*)::int as count from public.${name}`);
    newTables[name] = Number(count.count);
  }
  const state = normalizeD4Row(row);
  // The single scheduler seed is expected to be idle: no cursor and no lease.
  // Before migration 402, the relation does not exist; do not hide any other
  // database error as that expected absence.
  if (newTables.subscription_renewal_worker_state === null) {
    state.worker_state_idle_rows = 0;
  } else {
    const { rows: [worker] } = await client.query(`
      select count(*)::int as idle_rows
        from public.subscription_renewal_worker_state
       where worker_key = 'subscription_renewals'
         and after_current_period_end is null
         and after_subscription_id is null
         and lease_token is null
         and lease_expires_at is null
    `);
    state.worker_state_idle_rows = Number(worker?.idle_rows ?? 0);
  }
  return { core, d4: state, newTables };
}

export function stateBaselineProblem(state, expected, { after = false } = {}) {
  if (!state) return 'the migration state snapshot is missing';
  if (!flagsAreOff(state.core)) return 'one or more launch flags that must remain off are not off';
  if (state.d4.subscriptions_value !== 'false' || state.d4.subscriptions_gate !== 'code') {
    return 'commerce.subscriptions is not false and code-gated';
  }
  if (state.d4.assignments_value !== 'false' || state.d4.cohorts_value !== 'false') {
    return 'learning.assignments or learning.cohorts is not off';
  }
  if (state.d4.subscriptions_preconditions_hash !== expected?.d4?.subscriptions_preconditions_hash) {
    return `commerce.subscriptions policy text differs from the tested ${after ? '405' : '394'} reference`;
  }
  for (const name of NEW_TABLES) {
    if (!after && state.newTables?.[name] !== null) return `new relation ${name} already exists before apply`;
    if (after && state.newTables?.[name] !== EXPECTED_NEW_TABLE_COUNTS[name]) {
      return `new relation ${name} is not at its expected post-migration row count`;
    }
  }
  if (after && state.d4.worker_state_idle_rows !== 1) return 'the scheduler seed row is not exactly one idle row';
  if (!after && state.d4.worker_state_idle_rows !== 0) return 'unexpected renewal-worker state exists before migration';
  return null;
}

export function migrationStateTransitionProblem(before, after, expectedBefore, expectedAfter) {
  if (!before || !after) return 'the before/after data snapshot is missing';
  if (!isDeepStrictEqual(before.core, after.core)) return 'an existing aggregate count or launch flag changed';
  for (const key of COUNT_KEYS) {
    if (before.d4[key] !== after.d4[key]) return `existing table count changed: ${key}`;
  }
  for (const key of ['subscriptions_value', 'subscriptions_gate', 'assignments_value', 'cohorts_value']) {
    if (before.d4[key] !== after.d4[key]) return `a protected feature-gate value changed: ${key}`;
  }
  if (before.d4.subscriptions_value !== 'false' || after.d4.subscriptions_value !== 'false') {
    return 'commerce.subscriptions must remain off throughout the migration';
  }
  if (before.d4.subscriptions_gate !== 'code' || after.d4.subscriptions_gate !== 'code') {
    return 'commerce.subscriptions must remain code-gated throughout the migration';
  }
  if (before.d4.assignments_value !== 'false' || after.d4.assignments_value !== 'false'
      || before.d4.cohorts_value !== 'false' || after.d4.cohorts_value !== 'false') {
    return 'learning.assignments and learning.cohorts must remain off';
  }
  if (before.d4.subscriptions_preconditions_hash !== expectedBefore?.d4?.subscriptions_preconditions_hash) {
    return 'the hosted 394 subscription policy text differs from the tested baseline';
  }
  if (after.d4.subscriptions_preconditions_hash !== expectedAfter?.d4?.subscriptions_preconditions_hash) {
    return 'the 405 subscription policy text differs from the tested migration result';
  }
  if (!isDeepStrictEqual(before.newTables, Object.fromEntries(NEW_TABLES.map((name) => [name, null])))) {
    return 'a new migration relation already existed before rehearsal';
  }
  if (!isDeepStrictEqual(after.newTables, EXPECTED_NEW_TABLE_COUNTS)) {
    return 'the new tables do not have the expected empty state and one idle scheduler row';
  }
  if (after.d4.worker_state_idle_rows !== 1) return 'the scheduler seed row is not exactly one idle row';
  return null;
}

function sameState(a, b) {
  return isDeepStrictEqual(a, b);
}

function structureProblems(expected, actual) {
  return snapshotProblems(expected, actual);
}

export async function inspect405(client) {
  await client.query('begin read only');
  try {
    await client.query("set local statement_timeout = '120s'");
    const { rows: [row] } = await client.query(`
      select current_database()::text as database,
             current_user::text as actor,
             coalesce(current_setting('role', true), 'none')::text as role
    `);
    const history = (await client.query(
      'select version, name from supabase_migrations.schema_migrations order by version',
    )).rows;
    return { row, history, state: await read405State(client), ...(await readSnapshot(client)) };
  } finally {
    await client.query('rollback');
  }
}

export async function rehearse405(client, pending, readSql) {
  await client.query('begin');
  let current = null;
  try {
    await client.query("set local lock_timeout = '15s'");
    await client.query("set local statement_timeout = '240s'");
    for (const name of pending) {
      current = name;
      await client.query(readSql(name));
    }
    return { ok: true, state: await read405State(client), ...(await readSnapshot(client)) };
  } catch (error) {
    const code = typeof error?.code === 'string' && /^[0-9A-Z]{5}$/.test(error.code) ? error.code : null;
    return {
      ok: false,
      message: code
        ? `Hosted rehearsal stopped in ${current ?? 'a reviewed migration'} (SQLSTATE ${code}); its transaction was rolled back.`
        : 'Hosted rehearsal could not complete; its transaction was rolled back.',
    };
  } finally {
    await client.query('rollback');
  }
}

export async function plan405({
  client,
  runCli,
  target,
  applied,
  pending,
  expected,
  readSql,
  inspectDatabase = inspect405,
  rehearseDatabase = rehearse405,
  log = () => {},
}) {
  let applyStarted = false;
  const all = [...applied, ...pending];
  try {
    const before = await inspectDatabase(client);
    if (before.row?.database !== 'postgres' || before.row?.actor !== 'postgres'
        || !['none', 'postgres'].includes(before.row?.role)) {
      return { ok: false, message: 'Not started: connection is not to the pinned postgres database as postgres.' };
    }

    if (historyMatches(before.history, all)) {
      const schema = structureProblems(expected.after, before);
      const stateProblem = stateBaselineProblem(before.state, expected.after.state, { after: true });
      if (schema.length || stateProblem) {
        return { ok: false, message: `Nothing applied: 405 is recorded, but verification differs${stateProblem ? ` (${stateProblem})` : ` (${schema.join('; ')})`}.` };
      }
      return { ok: true, message: 'Nothing applied: the exact 405-version history, tested schema, off gates and idle scheduler state are present.' };
    }

    if (!historyMatches(before.history, applied)) {
      return { ok: false, message: `Not started: hosted history is not the exact 394-version prefix (it records ${before.history.length}). This runner never repairs or resumes a partial chain.` };
    }
    const beforeSchema = structureProblems(expected.before, before);
    if (beforeSchema.length) {
      return { ok: false, message: `Not started: hosted schema/grants differ from the tested 394-version prefix (${beforeSchema.join('; ')}).` };
    }
    const beforeStateProblem = stateBaselineProblem(before.state, expected.before.state);
    if (beforeStateProblem) return { ok: false, message: `Not started: ${beforeStateProblem}.` };

    const trial = await rehearseDatabase(client, pending, readSql);
    if (!trial.ok) return { ok: false, message: `Not applied. ${trial.message}` };
    const transition = migrationStateTransitionProblem(before.state, trial.state, expected.before.state, expected.after.state);
    if (transition) return { ok: false, message: `Not applied: hosted rehearsal ${transition}.` };
    const trialSchema = structureProblems(expected.after, trial);
    if (trialSchema.length) return { ok: false, message: `Not applied: rehearsal schema/grants differ from tested 405 (${trialSchema.join('; ')}).` };

    const afterRollback = await inspectDatabase(client);
    if (!historyMatches(afterRollback.history, applied)
        || !sameState(before.state, afterRollback.state)
        || structureProblems(expected.before, afterRollback).length) {
      return { ok: false, message: 'Not applied: rollback did not restore the exact 394 history, data counts, gates and schema. Stop and inspect.' };
    }
    log('All 11 migrations rehearsed on the hosted database and rolled back; history, counts and schema returned to the 394 baseline.');

    const dry = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--dry-run']);
    if (dry.code !== 0) {
      const categories = failureCategories(dry.output ?? '');
      return { ok: false, message: `Not applied: Supabase CLI dry-run failed${categories.length ? ` (${categories.join('; ')})` : ''}.` };
    }
    if (!pendingMatchesLocal(extractMigrationNames(dry.output ?? ''), pending)) {
      return { ok: false, message: 'Not applied: CLI dry-run did not name exactly the 11 reviewed migrations in order.' };
    }

    const recheck = await inspectDatabase(client);
    if (!historyMatches(recheck.history, applied)
        || !sameState(before.state, recheck.state)
        || structureProblems(expected.before, recheck).length) {
      return { ok: false, message: 'Not applied: hosted history, counts, gates or schema changed during checks.' };
    }
    log('Fresh CLI dry-run names exactly 88000–98000. Starting the version-preserving apply.');

    applyStarted = true;
    const apply = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--yes']);
    let after;
    try {
      after = await inspectDatabase(client);
    } catch {
      return { ok: false, message: 'Apply outcome is uncertain because post-apply verification failed. Stop; inspect history and schema before any retry.' };
    }
    if (apply.code !== 0) {
      const categories = failureCategories(apply.output ?? '');
      return { ok: false, message: `CLI reported failure after apply began${categories.length ? ` (${categories.join('; ')})` : ''}; history now records ${after.history.length} versions. Stop; do not resume a partial chain.` };
    }
    if (!historyMatches(after.history, all)) {
      return { ok: false, message: `CLI reported success, but hosted history is not the exact 405-version chain (it records ${after.history.length}). Stop and inspect.` };
    }
    const afterSchema = structureProblems(expected.after, after);
    if (afterSchema.length) return { ok: false, message: `All 405 versions are recorded, but tested schema/grants differ (${afterSchema.join('; ')}). Stop and inspect.` };
    const afterStateProblem = migrationStateTransitionProblem(before.state, after.state, expected.before.state, expected.after.state);
    if (afterStateProblem) return { ok: false, message: `All 405 versions are recorded, but ${afterStateProblem}. Stop and inspect.` };
    return { ok: true, message: 'Applied and verified: exact 405-version history, tested schema/API grants, subscriptions and launch flags off, and one idle worker-state row. This does not verify Vercel, Auth/PostgREST HTTP behavior, or provider integration.' };
  } catch {
    return {
      ok: false,
      message: applyStarted
        ? 'Apply outcome or post-apply verification is unknown. Stop and compare history/schema before any retry.'
        : 'Not applied: a guarded preflight or rehearsal check could not be completed.',
    };
  }
}

export async function testedSnapshots405(names = localMigrations()) {
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite();
  try {
    await db.exec(readFileSync(harnessPath, 'utf8'));
    let before;
    let after;
    for (let index = 0; index < names.length; index += 1) {
      await db.exec(readFileSync(`${migrationsDir}/${names[index]}`, 'utf8'));
      if (index + 1 === APPLIED_COUNT) {
        before = { state: await read405State(db), ...(await readSnapshot(db)) };
      }
      if (index + 1 === TOTAL_COUNT) {
        after = { state: await read405State(db), ...(await readSnapshot(db)) };
      }
    }
    if (!before || !after) throw new Error('reference chain did not reach 394 and 405');
    return { before, after };
  } finally {
    await db.close();
  }
}

function trackedFiles() {
  const output = execFileSync('git', ['ls-files', '--', 'supabase/migrations'], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  return output.trim().split(/\r?\n/).filter(Boolean);
}

function cli(args) {
  return new Promise((resolve) => {
    const child = spawn(process.env.SUPABASE_CLI_BIN || 'supabase', args, {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: process.env,
    });
    let output = '';
    for (const stream of [child.stdout, child.stderr]) stream.on('data', (chunk) => { output += chunk.toString(); });
    child.on('error', () => resolve({ code: null, output }));
    child.on('close', (code) => resolve({ code, output }));
  });
}

async function main() {
  const fail = (message) => { console.error(message); process.exitCode = 1; };
  const ready = readinessProblem();
  if (ready) return fail(`Not started: ${ready}.`);
  const value = process.env.AYAHSPRING_TEST_DATABASE_URL || '';
  const password = process.env.AYAHSPRING_TEST_DATABASE_PASSWORD || '';
  if (!password || !Object.values(databaseUrlChecks(value)).every(Boolean)) {
    return fail('Not started: database URL/password is missing or does not identify the pinned platform project.');
  }
  if (!trustedCaReady()) return fail('Not started: pinned Supabase CA is missing, changed or outside its validity period.');
  const names = localMigrations();
  const chainProblem = localChainProblem(names);
  if (chainProblem) return fail(`Not started: ${chainProblem}.`);
  const trackedProblem = trackedMigrationProblem(names.slice(APPLIED_COUNT), trackedFiles());
  if (trackedProblem) return fail(`Not started: ${trackedProblem}; add it to the active branch first.`);
  for (const name of PENDING) {
    if (unsafeInsideTransaction(readFileSync(`${migrationsDir}/${name}`, 'utf8'))) {
      return fail(`Not started: ${name} cannot be rehearsed in one transaction.`);
    }
  }

  let expected;
  try {
    expected = await testedSnapshots405(names);
    if (snapshotFingerprint(expected.before) !== REFERENCE_BEFORE_HASH
        || snapshotFingerprint(expected.after) !== REFERENCE_AFTER_HASH) {
      return fail('Not started: local 394/405 schema, grants, routines or policies differ from the pinned reference.');
    }
    if (stateBaselineProblem(expected.before.state, expected.before.state)
        || stateBaselineProblem(expected.after.state, expected.after.state, { after: true })
        || migrationStateTransitionProblem(expected.before.state, expected.after.state, expected.before.state, expected.after.state)) {
      return fail('Not started: local D4 settings, data transitions or empty-table expectations differ from the reviewed migration plan.');
    }
  } catch {
    return fail('Not started: tested PGlite references could not be rebuilt from the exact migration chain.');
  }

  const target = verifiedTlsUrl(value, password);
  const parsed = new URL(target);
  const { Client } = await import('pg');
  const client = new Client({
    host: parsed.hostname,
    port: Number(parsed.port),
    database: 'postgres',
    user: decodeURIComponent(parsed.username),
    password,
    connectionTimeoutMillis: 10000,
    ssl: { ca: readFileSync(caPath, 'utf8'), rejectUnauthorized: true, servername: parsed.hostname },
  });
  try {
    await client.connect();
    const result = await plan405({
      client,
      runCli: cli,
      target,
      applied: names.slice(0, APPLIED_COUNT),
      pending: names.slice(APPLIED_COUNT),
      expected,
      readSql: (name) => readFileSync(`${migrationsDir}/${name}`, 'utf8'),
      log: (line) => console.log(line),
    });
    (result.ok ? console.log : console.error)(result.message);
    if (!result.ok) process.exitCode = 1;
  } catch {
    fail('Not applied: the pinned project could not be reached or a guarded check failed. No connection details were printed.');
  } finally {
    await client.end().catch(() => {});
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--print-reference-fingerprints')) {
    const names = localMigrations();
    const problem = localChainProblem(names);
    if (problem) {
      console.error(`Cannot fingerprint an unreviewed chain: ${problem}.`);
      process.exitCode = 1;
    } else {
      const expected = await testedSnapshots405(names);
      console.log(JSON.stringify({
        before: snapshotFingerprint(expected.before),
        after: snapshotFingerprint(expected.after),
      }, null, 2));
    }
  } else {
    await main();
  }
}
