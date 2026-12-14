#!/usr/bin/env node
// Guarded, version-preserving apply of the exact seven migrations after the
// hosted 387-version prefix. This is deliberately NOT a general migration
// runner and is not a production deployment path.
//
// Before allowing the CLI to apply, it requires all of the following:
//   * the pinned Supabase test-project ref, separate password and verified TLS;
//   * approval/readiness variables from the protected GitHub environment,
//     including an owner attestation that an account-bearing backup/restore was
//     verified;
//   * exactly 394 local files, the reviewed 387-file prefix and exact seven
//     pending bytes; all seven must be tracked in Git;
//   * an exact 387-version hosted history and a schema/grant/routine/policy
//     fingerprint identical to the tested PGlite prefix;
//   * a hosted rehearsal of all seven migrations in one transaction, rolled
//     back, followed by checks that the schema and relevant aggregate row counts
//     returned to baseline (the only expected data change is one message
//     template inserted by 20261281183000);
//   * a fresh Supabase CLI dry-run naming exactly the seven reviewed files.
//
// A partial history is never resumed. If apply begins and its result cannot be
// verified, stop and inspect; this runner will not retry. This does not verify
// production identity, Auth/PostgREST behaviour, backup contents or application
// behaviour. Keep the project quiet during the check/apply window.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawn } from 'node:child_process';
import { localMigrations } from './api-role-privileges.mjs';
import {
  databaseUrlChecks,
  extractMigrationNames,
  failureCategories,
  pendingMatchesLocal,
  trustedCaReady,
  verifiedTlsUrl,
} from './hosted-migration-dry-run.mjs';
import {
  readSnapshot,
  snapshotFingerprint,
  snapshotProblems,
  unsafeInsideTransaction,
} from './hosted-migration-387.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const migrationsDir = fileURLToPath(new URL('../supabase/migrations/', import.meta.url));
const harnessPath = fileURLToPath(new URL('../supabase/tests/harness.sql', import.meta.url));
const caPath = fileURLToPath(new URL('../certs/supabase-prod-ca-2021.crt', import.meta.url));

export const APPLIED_COUNT = 387;
export const TOTAL_COUNT = 394;
export const APPLIED_HASH = '5e7d535a3d4259c5f1d289e462eede83ad0058a41de25f655f80a0256b5b5b4b';
export const PENDING = [
  '20261281181000_plan_catalogue_owner_boundary.sql',
  '20261281182000_owner_governance_staff_boundaries.sql',
  '20261281183000_policy_change_email.sql',
  '20261281184000_reviewer_public_profile_projection.sql',
  '20261281185000_reviewer_subject_authorization_public_projection.sql',
  '20261281186000_reviewer_authorization_private_register.sql',
  '20261281187000_guardian_consent_write_boundary.sql',
];
export const PENDING_HASH = 'b4eef7f7ef29b08b5ff331c18751501fa1bbe11bc5ee340730220905210e5295';
export const REFERENCE_BEFORE_HASH = '8427d04ac606113089c2cf660c383a8f60c0897baa5348d64520f7f241378a0b';
export const REFERENCE_AFTER_HASH = '2be2c7f591f745968d6e847755a33e739dd0b80c15d8437328975ed1bdcbf934';

// The migration inserts exactly this one template. Other aggregate counts are
// expected to be unchanged; no account identifiers or message bodies are read.
export const STATE = `
select current_database()::text as database,
       current_user::text as actor,
       coalesce(current_setting('role', true), 'none')::text as role,
       (select count(*)::int from auth.users) as auth_users,
       (select count(*)::int from public.user_profiles) as user_profiles,
       (select count(*)::int from public.user_role_assignments) as role_assignments,
       (select count(*)::int from public.plans) as plans,
       (select count(*)::int from public.plan_versions) as plan_versions,
       (select count(*)::int from public.plan_entitlements) as plan_entitlements,
       (select count(*)::int from public.prices) as prices,
       (select count(*)::int from public.feature_tier_requirements) as feature_tier_requirements,
       (select count(*)::int from public.governance_appeals) as governance_appeals,
       (select count(*)::int from public.policy_documents) as policy_documents,
       (select count(*)::int from public.policy_versions) as policy_versions,
       (select count(*)::int from public.policy_acceptances) as policy_acceptances,
       (select count(*)::int from public.message_templates) as message_templates,
       (select count(*)::int from public.message_templates where code = 'policy_change_email') as policy_change_email_templates,
       (select count(*)::int from public.outbound_messages) as outbound_messages,
       (select count(*)::int from public.reviewer_profiles) as reviewer_profiles,
       (select count(*)::int from public.reviewer_subject_authorizations) as reviewer_authorizations,
       (select count(*)::int from public.guardian_relationships) as guardian_relationships,
       (select count(*)::int from public.guardian_verification_cases) as guardian_verification_cases`;

const STATE_KEYS = [
  'auth_users', 'user_profiles', 'role_assignments', 'plans', 'plan_versions',
  'plan_entitlements', 'prices', 'feature_tier_requirements', 'governance_appeals',
  'policy_documents', 'policy_versions', 'policy_acceptances', 'message_templates',
  'policy_change_email_templates', 'outbound_messages', 'reviewer_profiles',
  'reviewer_authorizations', 'guardian_relationships', 'guardian_verification_cases',
];
const UNCHANGED_STATE_KEYS = STATE_KEYS.filter((key) => ![
  'message_templates', 'policy_change_email_templates',
].includes(key));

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
  if (applied.length !== APPLIED_COUNT || hashOf(applied) !== APPLIED_HASH) {
    return 'the first 387 local migrations differ from the exact reviewed hosted prefix';
  }
  if (pending.length !== PENDING.length || pending.some((name, index) => name !== PENDING[index])) {
    return 'the seven local migrations after the hosted prefix are not the reviewed files in order';
  }
  if (hashOf(pending) !== PENDING_HASH) return 'one or more pending migration bytes differ from the reviewed chain';
  return null;
}

export function trackedMigrationProblem(names, trackedNames) {
  const tracked = new Set(trackedNames);
  const missing = names.filter((name) => !tracked.has(`supabase/migrations/${name}`));
  return missing.length ? `pending migration ${missing[0]} is not tracked in Git` : null;
}

export function historyMatches(rows, names) {
  return rows.length === names.length
    && rows.every((row, index) => `${row.version}_${row.name}.sql` === names[index]);
}

export function normalizeState(row) {
  return Object.fromEntries([
    ['database', row?.database ?? null],
    ['actor', row?.actor ?? null],
    ['role', row?.role ?? null],
    ...STATE_KEYS.map((key) => [key, Number(row?.[key])]),
  ]);
}

export function stateUnchanged(before, after) {
  return STATE_KEYS.every((key) => before?.[key] === after?.[key]);
}

export function migrationStateTransitionProblem(before, after) {
  const changed = UNCHANGED_STATE_KEYS.filter((key) => before?.[key] !== after?.[key]);
  if (changed.length) return `unexpected aggregate row-count change(s): ${changed.join(', ')}`;
  if (before?.policy_change_email_templates !== 0 || after?.policy_change_email_templates !== 1) {
    return 'the policy_change_email template was not absent before and present exactly once after';
  }
  if (after?.message_templates !== before?.message_templates + 1) {
    return 'message_templates did not increase by exactly the one reviewed template row';
  }
  return null;
}

export function readinessProblem(env = process.env) {
  if (env.GITHUB_REPOSITORY !== 'Petkigz/platform'
      || env.GITHUB_REF !== 'refs/heads/arena/4f30fd1d-platform') {
    return 'the runner is not executing on the pinned repository branch';
  }
  if (env.AYAHSPRING_TEST_APPLY_READY !== 'yes') {
    return 'protected-environment apply readiness is not "yes"';
  }
  if (env.AYAHSPRING_TEST_TARGET_CONFIRMED !== 'yes') {
    return 'the owner has not confirmed this is the intended non-production target';
  }
  if (env.AYAHSPRING_TEST_MIGRATION_394_READY !== 'yes') {
    return 'migration-394 owner readiness is not "yes"';
  }
  if (env.AYAHSPRING_TEST_ACCOUNT_BACKUP_RESTORE_VERIFIED !== 'yes') {
    return 'account-bearing backup/restore verification is not attested';
  }
  return null;
}

export async function readState(client) {
  const { rows: [row] } = await client.query(STATE);
  return normalizeState(row);
}

export async function inspect(client) {
  await client.query('begin read only');
  try {
    await client.query("set local statement_timeout = '60s'");
    const { rows: [row] } = await client.query(`
      select current_database()::text as database,
             current_user::text as actor,
             coalesce(current_setting('role', true), 'none')::text as role
    `);
    const history = (await client.query(
      'select version, name from supabase_migrations.schema_migrations order by version',
    )).rows;
    return {
      row,
      history,
      state: await readState(client),
      ...(await readSnapshot(client)),
    };
  } finally {
    await client.query('rollback');
  }
}

export async function rehearse(client, pending, readSql) {
  await client.query('begin');
  let current = null;
  try {
    await client.query("set local lock_timeout = '15s'");
    await client.query("set local statement_timeout = '180s'");
    for (const name of pending) {
      current = name;
      await client.query(readSql(name));
    }
    return {
      ok: true,
      state: await readState(client),
      ...(await readSnapshot(client)),
    };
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

function structureProblems(expected, actual) {
  return snapshotProblems(expected, actual);
}

export async function plan394({
  client,
  runCli,
  target,
  applied,
  pending,
  expected,
  readSql,
  inspectDatabase = inspect,
  rehearseDatabase = rehearse,
  log = () => {},
}) {
  let applyStarted = false;
  const all = [...applied, ...pending];
  try {
    const before = await inspectDatabase(client);
    if (before.row?.database !== 'postgres' || before.row?.actor !== 'postgres'
        || !['none', 'postgres'].includes(before.row?.role)) {
      return { ok: false, message: 'Not started: the connection is not to the pinned database as postgres with the expected role context.' };
    }

    if (historyMatches(before.history, all)) {
      const schema = structureProblems(expected.after, before);
      if (schema.length) return { ok: false, message: `Nothing applied: all 394 versions are recorded, but the tested schema differs (${schema.join('; ')}).` };
      if (before.state?.policy_change_email_templates !== 1) {
        return { ok: false, message: 'Nothing applied: all 394 versions are recorded, but the policy-change email template is not present exactly once.' };
      }
      return { ok: true, message: 'Nothing applied: the exact 394-version history, tested schema and single policy-change template are present.' };
    }

    if (!historyMatches(before.history, applied)) {
      return {
        ok: false,
        message: `Not started: hosted history is not the exact reviewed 387-version prefix (it records ${before.history.length}). This runner will not repair or resume a partial chain.`,
      };
    }
    const beforeSchemaProblems = structureProblems(expected.before, before);
    if (beforeSchemaProblems.length) {
      return {
        ok: false,
        message: `Not started: hosted schema, API grants, routine or policy definitions differ from the tested 387-version prefix (${beforeSchemaProblems.join('; ')}).`,
      };
    }
    if (before.state?.policy_change_email_templates !== 0) {
      return { ok: false, message: 'Not started: policy_change_email already exists; inspect the live template and migration history.' };
    }
    log('Preflight passed: exact 387-version history and tested schema/grants; the reviewed template is absent.');

    const trial = await rehearseDatabase(client, pending, readSql);
    if (!trial.ok) return { ok: false, message: `Not applied. ${trial.message}` };
    const transitionProblem = migrationStateTransitionProblem(before.state, trial.state);
    if (transitionProblem) return { ok: false, message: `Not applied: rehearsal ${transitionProblem}.` };
    const trialSchemaProblems = structureProblems(expected.after, trial);
    if (trialSchemaProblems.length) {
      return { ok: false, message: `Not applied: rolled-back rehearsal differs from tested 394-version schema/grants (${trialSchemaProblems.join('; ')}).` };
    }

    const afterTrial = await inspectDatabase(client);
    if (!historyMatches(afterTrial.history, applied)
        || !stateUnchanged(before.state, afterTrial.state)
        || structureProblems(expected.before, afterTrial).length) {
      return { ok: false, message: 'Not applied: rollback did not restore the exact 387-version history, aggregate counts and schema. Stop and inspect.' };
    }
    log('All seven migrations rehearsed in one hosted transaction and rolled back; baseline history, schema and row counts are unchanged.');

    const dry = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--dry-run']);
    if (dry.code !== 0) {
      const categories = failureCategories(dry.output ?? '');
      return { ok: false, message: `Not applied: Supabase CLI dry-run failed${categories.length ? ` (${categories.join('; ')})` : ''}.` };
    }
    if (!pendingMatchesLocal(extractMigrationNames(dry.output ?? ''), pending)) {
      return { ok: false, message: 'Not applied: CLI dry-run did not name exactly the seven reviewed migrations in order.' };
    }

    const recheck = await inspectDatabase(client);
    if (!historyMatches(recheck.history, applied)
        || !stateUnchanged(before.state, recheck.state)
        || structureProblems(expected.before, recheck).length) {
      return { ok: false, message: 'Not applied: hosted history, counts or schema changed during rehearsal/dry-run.' };
    }
    log('Fresh CLI dry-run names exactly 81000–87000. Starting the version-preserving apply.');

    applyStarted = true;
    const apply = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--yes']);
    let after;
    try {
      after = await inspectDatabase(client);
    } catch {
      return { ok: false, message: 'Apply result is uncertain because post-apply verification failed. Stop and inspect; do not retry blindly.' };
    }
    if (apply.code !== 0) {
      const categories = failureCategories(apply.output ?? '');
      return {
        ok: false,
        message: `CLI reported failure after apply began${categories.length ? ` (${categories.join('; ')})` : ''}; hosted history now has ${after.history.length} versions. Stop and inspect; this runner will not resume a partial chain.`,
      };
    }
    if (!historyMatches(after.history, all)) {
      return { ok: false, message: `CLI reported success, but hosted history is not the exact 394-version chain (it records ${after.history.length}). Stop and inspect.` };
    }
    const afterSchemaProblems = structureProblems(expected.after, after);
    if (afterSchemaProblems.length) {
      return { ok: false, message: `All 394 versions are recorded, but tested schema/grants differ (${afterSchemaProblems.join('; ')}). Stop and inspect.` };
    }
    const afterStateProblem = migrationStateTransitionProblem(before.state, after.state);
    if (afterStateProblem) {
      return { ok: false, message: `All 394 versions are recorded, but ${afterStateProblem}. Stop and inspect.` };
    }
    return {
      ok: true,
      message: 'Applied and verified: exact 394-version history, tested schema/API grants, unchanged guarded-table counts and exactly one new policy-change template. This does not verify hosted Auth, PostgREST or application behaviour.',
    };
  } catch {
    return {
      ok: false,
      message: applyStarted
        ? 'Apply result or post-apply verification is unknown. Stop and compare migration history/schema before any retry.'
        : 'Not applied: a guarded preflight or rehearsal check could not be completed.',
    };
  }
}

export async function testedSnapshots394(names = localMigrations()) {
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite();
  try {
    await db.exec(readFileSync(harnessPath, 'utf8'));
    let before;
    let after;
    let beforeState;
    let afterState;
    for (let index = 0; index < names.length; index += 1) {
      await db.exec(readFileSync(`${migrationsDir}/${names[index]}`, 'utf8'));
      if (index + 1 === APPLIED_COUNT) {
        before = await readSnapshot(db);
        beforeState = await readState(db);
      }
      if (index + 1 === TOTAL_COUNT) {
        after = await readSnapshot(db);
        afterState = await readState(db);
      }
    }
    if (!before || !after || !beforeState || !afterState) throw new Error('reference chain is incomplete');
    return { before, after, beforeState, afterState };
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
  const readyProblem = readinessProblem();
  if (readyProblem) return fail(`Not started: ${readyProblem}.`);

  const value = process.env.AYAHSPRING_TEST_DATABASE_URL || '';
  const password = process.env.AYAHSPRING_TEST_DATABASE_PASSWORD || '';
  if (!password || !Object.values(databaseUrlChecks(value)).every(Boolean)) {
    return fail('Not started: the URL/password is missing or does not identify the pinned non-production project.');
  }
  if (!trustedCaReady()) return fail('Not started: the pinned public Supabase CA is missing, changed or outside its validity period.');

  const names = localMigrations();
  const chainProblem = localChainProblem(names);
  if (chainProblem) return fail(`Not started: ${chainProblem}.`);
  const trackedProblem = trackedMigrationProblem(names.slice(APPLIED_COUNT), trackedFiles());
  if (trackedProblem) return fail(`Not started: ${trackedProblem}; add it to the active Git branch first.`);
  for (const name of PENDING) {
    if (unsafeInsideTransaction(readFileSync(`${migrationsDir}/${name}`, 'utf8'))) {
      return fail(`Not started: ${name} contains a statement that cannot be rehearsed transactionally.`);
    }
  }

  let expected;
  try {
    expected = await testedSnapshots394(names);
    if (snapshotFingerprint(expected.before) !== REFERENCE_BEFORE_HASH
        || snapshotFingerprint(expected.after) !== REFERENCE_AFTER_HASH) {
      return fail('Not started: the PGlite schema/grant/routine/policy reference differs from the reviewed 387/394 fingerprints.');
    }
  } catch {
    return fail('Not started: local PGlite references could not be rebuilt from the pinned migration chain.');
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
    const result = await plan394({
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
      const expected = await testedSnapshots394(names);
      console.log(JSON.stringify({
        before: snapshotFingerprint(expected.before),
        after: snapshotFingerprint(expected.after),
      }, null, 2));
    }
  } else {
    await main();
  }
}
