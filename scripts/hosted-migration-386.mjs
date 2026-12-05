#!/usr/bin/env node
// A one-step, guarded migration of the AyahSpring non-production Supabase
// project from the exact hosted 382-version prefix (through 20261281175000)
// to the exact local 386-version chain. It preserves the four existing
// timestamped migration versions; it never repairs history, resets a database,
// squashes files or accepts a caller-supplied target. Do not use for production.
//
// The owner must dispatch the manual workflow, configure its protected GitHub
// environment, and set the explicit readiness variables. This script is not run
// by pushes. It rehearses all four SQL files on the hosted database in one
// transaction and rolls them back before asking the CLI to apply them.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  DEFAULTS,
  INVENTORY,
  PRIVILEGES,
  difference,
  localMigrations,
} from './api-role-privileges.mjs';
import {
  databaseUrlChecks,
  extractMigrationNames,
  failureCategories,
  pendingMatchesLocal,
  trustedCaReady,
  verifiedTlsUrl,
} from './hosted-migration-dry-run.mjs';
import { historyMatches } from './hosted-migration-apply.mjs';

const migrationsDir = fileURLToPath(new URL('../supabase/migrations/', import.meta.url));
const caPath = fileURLToPath(new URL('../certs/supabase-prod-ca-2021.crt', import.meta.url));
const harnessPath = fileURLToPath(new URL('../supabase/tests/harness.sql', import.meta.url));

export const APPLIED_COUNT = 382;
export const TOTAL_COUNT = 386;
export const APPLIED_HASH = '133f30b697636c28805beaa5f04827715a91e941c6fc5eb936b9993967728561';
export const PENDING = [
  '20261281176000_signed_in_free_media_previews.sql',
  '20261281177000_notification_email_launch_scope.sql',
  '20261281178000_notification_email_only_enforcement.sql',
  '20261281179000_api_role_context_compatibility.sql',
];
export const PENDING_HASH = '07ed3970ee5b9e313ba00c39119e921605b30fb3c983a9beddca76425e32d9c3';
export const REFERENCE_BEFORE_HASH = 'd95eb768c6c32750d485ca9ed1fcbfd3465715239802081ac96aaca9b166bae1';
export const REFERENCE_AFTER_HASH = '2b976d942c061a55ddeed94ed7961b94dd2b7fc03a4cd5053c95a34f9247c7c5';

// This state query returns counts and five non-secret feature-flag values only.
// It never selects account identities, message bodies, or addresses. The four
// migrations may change policy/function metadata, but must not turn on a gate
// or alter rows in these unrelated tables.
export const STATE = `
select current_database()::text as database,
       current_user::text as actor,
       coalesce(current_setting('role', true), 'none')::text as role,
       (select count(*)::int from auth.users) as auth_users,
       (select count(*)::int from public.platform_settings) as platform_settings,
       (select count(*)::int from public.outbound_messages) as outbound_messages,
       (select count(*)::int from public.learner_profiles) as learner_profiles,
       (select count(*)::int from public.lesson_resources) as lesson_resources,
       (select string_agg(key || '=' || coalesce(lower(trim(value_text)), '<null>'), ';' order by key)
          from public.platform_settings
         where key in (
           'delivery.notifications',
           'learning.assignments',
           'learning.cohorts',
           'learning.offline',
           'learning.previews'
         )) as launch_flags`;

// Inventory catches signatures, while this additionally pins every public
// routine's arguments, return type, security properties, search_path, body and
// comment, plus every policy expression and table RLS setting. Body text is
// represented only by a digest; it is never logged.
export const SECURITY_FACTS = `
select 'routine|' || p.oid::regprocedure::text
       || '|arguments=' || pg_get_function_arguments(p.oid)
       || '|result=' || pg_get_function_result(p.oid)
       || '|language=' || l.lanname
       || '|security_definer=' || p.prosecdef::text
       || '|volatility=' || p.provolatile::text
       || '|strict=' || p.proisstrict::text
       || '|settings=' || coalesce(array_to_string(p.proconfig, ','), '')
       || '|body=' || coalesce(md5(p.prosrc), 'absent')
       || '|comment=' || coalesce(md5(obj_description(p.oid, 'pg_proc')), 'absent') as line
  from pg_proc p
  join pg_language l on l.oid = p.prolang
 where p.pronamespace = 'public'::regnamespace
union all
select 'policy|' || p.polrelid::regclass::text || '|' || p.polname
       || '|command=' || p.polcmd::text
       || '|permissive=' || p.polpermissive::text
       || '|roles=' || coalesce((
            select string_agg(r.rolname, ',' order by r.rolname)
              from pg_roles r where r.oid = any (p.polroles)
          ), 'public')
       || '|using=' || coalesce(md5(pg_get_expr(p.polqual, p.polrelid)), 'absent')
       || '|check=' || coalesce(md5(pg_get_expr(p.polwithcheck, p.polrelid)), 'absent') as line
  from pg_policy p
  join pg_class c on c.oid = p.polrelid
  join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public'
union all
select 'rls|' || c.relname
       || '|enabled=' || c.relrowsecurity::text
       || '|forced=' || c.relforcerowsecurity::text as line
  from pg_class c
 where c.relnamespace = 'public'::regnamespace
   and c.relkind in ('r', 'p')
order by 1`;

const STATE_KEYS = [
  'auth_users',
  'platform_settings',
  'outbound_messages',
  'learner_profiles',
  'lesson_resources',
  'launch_flags',
];
export const REQUIRED_FLAGS_OFF = [
  'delivery.notifications=false',
  'learning.assignments=false',
  'learning.cohorts=false',
  'learning.offline=false',
  'learning.previews=false',
].join(';');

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
    return 'the first 382 local migrations differ from the exact prefix recorded on the test project';
  }
  if (pending.length !== PENDING.length || pending.some((name, i) => name !== PENDING[i])) {
    return 'the four local migrations after the hosted prefix are not the reviewed files in order';
  }
  if (hashOf(pending) !== PENDING_HASH) return 'one or more of the four pending migrations differ from the reviewed bytes';
  return null;
}

export function unsafeInsideTransaction(sql) {
  const bare = sql
    .replace(/--[^\n]*/g, '')
    .replace(/\$([A-Za-z_0-9]*)\$[\s\S]*?\$\1\$/g, "''");
  return /^\s*(begin|start\s+transaction|commit|rollback|end|abort)\s*(work|transaction)?\s*;/im.test(bare)
    || /\b(create|drop)\s+index\s+concurrently\b|\bvacuum\b|\balter\s+system\b|\bcreate\s+database\b/im.test(bare);
}

function normalizedState(row) {
  return Object.fromEntries(STATE_KEYS.map((key) => [
    key,
    key === 'launch_flags' ? (row?.[key] ?? '') : Number(row?.[key]),
  ]));
}

export function flagsAreOff(row) {
  return row?.launch_flags === REQUIRED_FLAGS_OFF;
}

function sameState(a, b) {
  return STATE_KEYS.every((key) => (key === 'launch_flags'
    ? String(a?.[key] ?? '') === String(b?.[key] ?? '')
    : Number(a?.[key]) === Number(b?.[key])));
}

async function queryLines(client, sql) {
  return (await client.query(sql)).rows.map((row) => row.line).sort();
}

export async function readSnapshot(client) {
  return {
    privileges: await queryLines(client, PRIVILEGES),
    defaults: await queryLines(client, DEFAULTS),
    inventory: await queryLines(client, INVENTORY),
    security: await queryLines(client, SECURITY_FACTS),
  };
}

export async function readState(client) {
  const { rows: [row] } = await client.query(STATE);
  return normalizedState(row);
}

export function snapshotProblems(expected, actual) {
  const problems = [];
  for (const key of ['privileges', 'defaults', 'inventory', 'security']) {
    const { missing, extra } = difference(expected?.[key] ?? [], actual?.[key] ?? []);
    if (missing.length || extra.length) {
      problems.push(`${key}: ${missing.length} expected line(s) missing; ${extra.length} unexpected line(s)`);
    }
  }
  return problems;
}

export function snapshotFingerprint(snapshot) {
  const canonical = Object.fromEntries(
    ['privileges', 'defaults', 'inventory', 'security'].map((key) => [key, [...(snapshot?.[key] ?? [])].sort()]),
  );
  return createHash('sha256').update(JSON.stringify(canonical)).digest('hex');
}

/** Build the exact before/after structural reference from the pinned chain in PGlite. */
export async function testedSnapshots(names = localMigrations()) {
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite();
  try {
    await db.exec(readFileSync(harnessPath, 'utf8'));
    let before;
    let after;
    for (let i = 0; i < names.length; i += 1) {
      await db.exec(readFileSync(`${migrationsDir}/${names[i]}`, 'utf8'));
      if (i + 1 === APPLIED_COUNT) before = await readSnapshot(db);
      if (i + 1 === TOTAL_COUNT) after = await readSnapshot(db);
    }
    if (!before || !after) throw new Error('reference chain is incomplete');
    return { before, after };
  } finally {
    await db.close();
  }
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
    const { rows: [migrationMeta] } = await client.query(`
      select to_regclass('supabase_migrations.schema_migrations') is not null as history_exists
    `);
    const history = migrationMeta.history_exists
      ? (await client.query('select version, name from supabase_migrations.schema_migrations order by version')).rows
      : [];
    return { row, history, state: await readState(client), ...(await readSnapshot(client)) };
  } finally {
    await client.query('rollback');
  }
}

export async function rehearse(client, pending, readSql) {
  await client.query('begin');
  try {
    await client.query("set local lock_timeout = '15s'");
    await client.query("set local statement_timeout = '180s'");
    for (const name of pending) await client.query(readSql(name));
    return {
      ok: true,
      state: await readState(client),
      ...(await readSnapshot(client)),
    };
  } catch (error) {
    const code = typeof error?.code === 'string' && /^[0-9A-Z]{5}$/.test(error.code) ? error.code : null;
    return { ok: false, message: code
      ? `The hosted rehearsal stopped in a reviewed migration (SQLSTATE ${code}); the transaction was rolled back.`
      : 'The hosted rehearsal could not complete; its transaction was rolled back.' };
  } finally {
    await client.query('rollback');
  }
}

/**
 * The apply plan is injectable for regression tests. A partial history is never
 * resumed: only the exact 382-version baseline may enter the apply path. If the
 * exact 386 chain is already present, it performs read-only verification only.
 */
export async function plan386({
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
  const liveSnapshotProblems = (wanted, actual) => snapshotProblems(wanted, actual);
  try {
    const before = await inspectDatabase(client);
    if (before.row?.database !== 'postgres' || before.row?.actor !== 'postgres'
        || !['none', 'postgres'].includes(before.row?.role)) {
      return { ok: false, message: 'Not started: the connection is not to the pinned test database as postgres with the expected SQL-owner role context.' };
    }
    if (!flagsAreOff(before.state)) {
      return { ok: false, message: 'Not started: one or more launch feature gates are not false. Keep them off and inspect the test project.' };
    }

    if (historyMatches(before.history, all)) {
      const problems = liveSnapshotProblems(expected.after, before);
      if (problems.length) return { ok: false, message: `Nothing applied: the 386-version history is present but verification differs (${problems.join('; ')}).` };
      return { ok: true, message: 'Nothing applied: the exact 386 migration versions, tested schema and API-role privileges are already present; all five launch gates remain false.' };
    }

    if (!historyMatches(before.history, applied)) {
      return { ok: false, message: `Not started: hosted history is not exactly the reviewed 382-version prefix (it records ${before.history.length}). Stop and inspect; this runner will not repair or resume a partial chain.` };
    }
    const beforeProblems = liveSnapshotProblems(expected.before, before);
    if (beforeProblems.length) {
      return { ok: false, message: `Not started: hosted schema, API-role privileges or routine/policy definitions differ from the tested 382-version prefix (${beforeProblems.join('; ')}).` };
    }
    log('Preflight passed: exact test-project identity, 382 migration versions, tested schema/grants, and five false launch gates.');

    const trial = await rehearseDatabase(client, pending, readSql);
    if (!trial.ok) return { ok: false, message: `Not applied. ${trial.message}` };
    if (!sameState(before.state, trial.state) || !flagsAreOff(trial.state)) {
      return { ok: false, message: 'Not applied: the rolled-back rehearsal changed aggregate data state or a launch gate. Stop and inspect.' };
    }
    const trialProblems = liveSnapshotProblems(expected.after, trial);
    if (trialProblems.length) {
      return { ok: false, message: `Not applied: the rolled-back rehearsal differs from the tested 386-version schema/grants (${trialProblems.join('; ')}).` };
    }

    const afterTrial = await inspectDatabase(client);
    if (!historyMatches(afterTrial.history, applied)
        || !sameState(before.state, afterTrial.state)
        || !flagsAreOff(afterTrial.state)
        || liveSnapshotProblems(expected.before, afterTrial).length) {
      return { ok: false, message: 'Not applied: after rollback, history, aggregate state or schema changed. Stop and inspect.' };
    }
    log('Hosted rehearsal matched the tested 386-version schema and rolled back; no migration version or row change was left behind.');

    const dry = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--dry-run']);
    if (dry.code !== 0) {
      const categories = failureCategories(dry.output ?? '');
      return { ok: false, message: `Not applied: Supabase CLI dry-run failed${categories.length ? ` (${categories.join('; ')})` : ''}.` };
    }
    if (!pendingMatchesLocal(extractMigrationNames(dry.output ?? ''), pending)) {
      return { ok: false, message: 'Not applied: CLI dry-run did not name exactly the four reviewed migrations in order.' };
    }

    const recheck = await inspectDatabase(client);
    if (!historyMatches(recheck.history, applied)
        || !sameState(before.state, recheck.state)
        || !flagsAreOff(recheck.state)
        || liveSnapshotProblems(expected.before, recheck).length) {
      return { ok: false, message: 'Not applied: the hosted project changed during the rehearsal or CLI dry-run.' };
    }
    log('CLI dry-run names exactly the four pinned files; applying them in timestamp order with original migration versions.');

    applyStarted = true;
    const apply = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--yes']);
    let after;
    try {
      after = await inspectDatabase(client);
    } catch {
      return { ok: false, message: 'Apply outcome is uncertain: post-apply verification failed. Stop and compare migration history and schema before any retry.' };
    }
    if (apply.code !== 0) {
      const categories = failureCategories(apply.output ?? '');
      return { ok: false, message: `CLI reported failure after apply started${categories.length ? ` (${categories.join('; ')})` : ''}; history now records ${after.history.length} migration(s). Stop and inspect; do not retry blindly.` };
    }
    if (!historyMatches(after.history, all)) {
      return { ok: false, message: `CLI reported success, but hosted history is not the exact 386-version chain (it records ${after.history.length}). Stop and inspect.` };
    }
    if (!sameState(before.state, after.state) || !flagsAreOff(after.state)) {
      return { ok: false, message: 'All 386 versions are recorded, but aggregate state changed or a launch gate is not false. Stop and inspect.' };
    }
    const afterProblems = liveSnapshotProblems(expected.after, after);
    if (afterProblems.length) {
      return { ok: false, message: `All 386 versions are recorded, but tested schema/grants differ (${afterProblems.join('; ')}). Stop and inspect.` };
    }
    return { ok: true, message: 'Applied and verified: hosted history is exactly 386 versions through 20261281179000; schema, routine/policy definitions and API-role privileges match local PGlite; aggregate state is unchanged; all five launch gates remain false. This does not verify deployed Auth, PostgREST, email delivery, offline devices, R2 or safeguarding.' };
  } catch {
    return { ok: false, message: applyStarted
      ? 'Apply outcome or post-apply verification is unknown. Stop; compare migration history and schema before any retry.'
      : 'Not applied: a guarded preflight or rehearsal check could not be completed.' };
  }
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
  const value = process.env.AYAHSPRING_TEST_DATABASE_URL || '';
  const password = process.env.AYAHSPRING_TEST_DATABASE_PASSWORD || '';
  if (process.env.AYAHSPRING_TEST_APPLY_READY !== 'yes'
      || process.env.AYAHSPRING_TEST_MIGRATION_386_READY !== 'yes') {
    return fail('Not started: both the protected environment apply approval and migration-386 readiness variable must equal "yes".');
  }
  if (!password || !Object.values(databaseUrlChecks(value)).every(Boolean)) {
    return fail('Not started: the database URL/password is missing or does not identify the pinned non-production Supabase project.');
  }
  if (!trustedCaReady()) return fail('Not started: the pinned public Supabase CA is missing, changed or outside its validity period.');

  const names = localMigrations();
  const chainProblem = localChainProblem(names);
  if (chainProblem) return fail(`Not started: ${chainProblem}.`);
  const applied = names.slice(0, APPLIED_COUNT);
  const pending = names.slice(APPLIED_COUNT);
  for (const name of pending) {
    if (unsafeInsideTransaction(readFileSync(`${migrationsDir}/${name}`, 'utf8'))) {
      return fail(`Not started: ${name} contains a statement that cannot be rehearsed transactionally.`);
    }
  }

  let expected;
  try {
    expected = await testedSnapshots(names);
    if (snapshotFingerprint(expected.before) !== REFERENCE_BEFORE_HASH
        || snapshotFingerprint(expected.after) !== REFERENCE_AFTER_HASH) {
      return fail('Not started: the PGlite schema, grants or routine/policy reference differs from the reviewed 382/386 fingerprints.');
    }
  } catch {
    return fail('Not started: the local PGlite before/after references could not be rebuilt from the pinned chain.');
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
    const result = await plan386({
      client,
      runCli: cli,
      target,
      applied,
      pending,
      expected,
      readSql: (name) => readFileSync(`${migrationsDir}/${name}`, 'utf8'),
      log: (line) => console.log(line),
    });
    (result.ok ? console.log : console.error)(result.message);
    if (!result.ok) process.exitCode = 1;
  } catch {
    fail('Not applied: the pinned test database could not be reached or a guarded check failed. No connection details were printed.');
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
      const expected = await testedSnapshots(names);
      console.log(JSON.stringify({
        before: snapshotFingerprint(expected.before),
        after: snapshotFingerprint(expected.after),
      }, null, 2));
    }
  } else {
    await main();
  }
}
