// One-time, guarded rehearsal/application of the subscription learner-removal
// migration on the AyahSpring test project. This is not a general migration
// runner. The account guard is intentionally aggregate-only: the reviewed
// project has one confirmed, active platform-admin account, whose id, email,
// phone and profile fields are never selected or logged.
//
// This step is tailored to the live test project after read-only checks:
// 379 migrations through 20261281172000, one active, confirmed platform-admin
// Auth account, 20 governance audit events, and no learners, billing accounts,
// subscriptions, allocations, grants, course enrolments, orders or financial
// transactions. Any difference stops before SQL is run. The runner rechecks
// that baseline each time; it rehearses the migration on the hosted database
// in one transaction and rolls it back before the CLI dry-run or apply.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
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
const factsPath = fileURLToPath(new URL('./hosted-migration-380.facts.json', import.meta.url));

export const APPLIED_COUNT = 379;
export const APPLIED_HASH = '6ad9279b339bb36f4194ca571677854a678b80d093bbe47ef5e7d2bffcfce65e';
export const MIGRATION = '20261281173000_subscription_learner_removal.sql';
export const PENDING = [MIGRATION];
export const PENDING_HASH = '138c59c1b92d9a50812b5185536b752123e607b2c04a814b473d79070addd3da';

export function chainHash(names, dir = migrationsDir) {
  const hash = createHash('sha256');
  for (const name of names) {
    const data = readFileSync(`${dir}/${name}`);
    hash.update(`${name}\0${data.length}\0`);
    hash.update(data);
  }
  return hash.digest('hex');
}

// Null only when the exact 379 applied files are followed by the exact one
// reviewed migration. A later file, a renamed file or one changed byte stops.
export function localChainProblem(names = localMigrations(), hashOf = chainHash) {
  const applied = names.slice(0, APPLIED_COUNT);
  const pending = names.slice(APPLIED_COUNT);
  if (applied.length !== APPLIED_COUNT || hashOf(applied) !== APPLIED_HASH) {
    return 'the first 379 local migrations are not the chain recorded on the test project';
  }
  if (pending.length !== PENDING.length || pending.some((name, i) => name !== PENDING[i])) {
    return 'the only local migration after the 379 is not the reviewed subscription-removal migration';
  }
  if (hashOf(pending) !== PENDING_HASH) return 'the subscription-removal migration differs from the reviewed bytes';
  return null;
}

/**
 * Structural facts touched by the migration or needed for its safety:
 * the new RPC and its comment, the allocation table, all of its columns,
 * constraints, indexes, policies and triggers, and the effective table
 * privileges of the two API roles. No row or user identity is included.
 */
export const FACTS = `
select 'function|' || coalesce((
         select 'definer=' || p.prosecdef::text
                || '|settings=' || coalesce(array_to_string(p.proconfig, ','), '')
                || '|returns=' || pg_get_function_result(p.oid)
                || '|arguments=' || pg_get_function_arguments(p.oid)
                || '|body=' || md5(p.prosrc)
           from pg_proc p
          where p.oid = to_regprocedure('public.remove_subscription_learner(uuid,uuid)')
       ), 'absent') as line
union all
select 'named|' || p.proname || '|' || pg_get_function_identity_arguments(p.oid)
  from pg_proc p
 where p.pronamespace = 'public'::regnamespace
   and p.proname = 'remove_subscription_learner'
union all
select 'comment|function|' || coalesce(
         md5(obj_description(to_regprocedure('public.remove_subscription_learner(uuid,uuid)'), 'pg_proc')),
         'absent'
       )
union all
select 'relation|family_plan_allocations|rows=' || c.relrowsecurity::text
       || '|forced=' || c.relforcerowsecurity::text
  from pg_class c
 where c.oid = 'public.family_plan_allocations'::regclass
union all
select 'comment|table|' || coalesce(md5(obj_description(c.oid, 'pg_class')), 'absent')
  from pg_class c
 where c.oid = 'public.family_plan_allocations'::regclass
union all
select 'column|' || a.attname || '|' || format_type(a.atttypid, a.atttypmod)
       || '|notnull=' || a.attnotnull::text
       || '|default=' || coalesce(pg_get_expr(d.adbin, d.adrelid), '')
       || '|comment=' || coalesce(md5(col_description(a.attrelid, a.attnum)), 'absent')
  from pg_attribute a
  left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
 where a.attrelid = 'public.family_plan_allocations'::regclass
   and a.attnum > 0 and not a.attisdropped
union all
select 'constraint|' || c.conname || '|' || c.contype::text || '|' || md5(pg_get_constraintdef(c.oid))
  from pg_constraint c
 where c.conrelid = 'public.family_plan_allocations'::regclass
union all
select 'index|' || i.indexrelid::regclass::text || '|' || md5(pg_get_indexdef(i.indexrelid))
  from pg_index i
 where i.indrelid = 'public.family_plan_allocations'::regclass
union all
select 'policy|' || p.polname || '|command=' || p.polcmd::text
       || '|permissive=' || p.polpermissive::text
       || '|roles=' || coalesce((
            select string_agg(r.rolname, ',' order by r.rolname)
              from pg_roles r where r.oid = any (p.polroles)
          ), 'public')
       || '|using=' || coalesce(md5(pg_get_expr(p.polqual, p.polrelid)), 'absent')
       || '|check=' || coalesce(md5(pg_get_expr(p.polwithcheck, p.polrelid)), 'absent')
  from pg_policy p
 where p.polrelid = 'public.family_plan_allocations'::regclass
union all
select 'trigger|' || t.tgname || '|enabled=' || t.tgenabled::text
       || '|type=' || t.tgtype::text || '|function=' || p.proname
  from pg_trigger t
  join pg_proc p on p.oid = t.tgfoid
 where t.tgrelid = 'public.family_plan_allocations'::regclass
   and not t.tgisinternal
union all
select 'effective-table-privilege|' || x.role_name || '|' || x.privilege_name
       || '|' || has_table_privilege(x.role_name, 'public.family_plan_allocations', x.privilege_name)::text
  from (values
    ('anon', 'select'), ('anon', 'insert'), ('anon', 'update'), ('anon', 'delete'),
    ('authenticated', 'select'), ('authenticated', 'insert'),
    ('authenticated', 'update'), ('authenticated', 'delete')
  ) as x(role_name, privilege_name)
order by 1`;

/**
 * Sanitized account/data guard. It returns aggregate counts only; it never
 * selects an auth UUID, email, phone, display name or arbitrary user metadata.
 */
export const STATE = `
select current_database()::text as database,
       current_user::text as actor,
       (select count(*)::int from auth.users) as auth_users,
       (select count(*)::int from auth.users u
         where u.deleted_at is null
           and (u.banned_until is null or u.banned_until <= now())
           and (u.email_confirmed_at is not null or u.phone_confirmed_at is not null)
       ) as active_confirmed_auth_users,
       (select count(distinct u.id)::int
          from auth.users u
          join public.user_profiles p on p.user_id = u.id
         where u.deleted_at is null
           and (u.banned_until is null or u.banned_until <= now())
           and (u.email_confirmed_at is not null or u.phone_confirmed_at is not null)
           and p.deleted_at is null and p.account_status = 'active'
       ) as active_profile_users,
       (select count(distinct u.id)::int
          from auth.users u
          join public.user_profiles p on p.user_id = u.id
          join public.user_role_assignments a on a.user_id = u.id and a.revoked_at is null
          join public.roles r on r.id = a.role_id
         where u.deleted_at is null
           and (u.banned_until is null or u.banned_until <= now())
           and (u.email_confirmed_at is not null or u.phone_confirmed_at is not null)
           and p.deleted_at is null and p.account_status = 'active'
           and r.code = 'platform_admin' and r.is_privileged
       ) as active_admin_accounts,
       (select count(*)::int from public.learner_profiles) as learners,
       (select count(*)::int from public.billing_accounts) as billing_accounts,
       (select count(*)::int from public.subscriptions) as subscriptions,
       (select count(*)::int from public.family_plan_allocations) as allocations,
       (select count(*)::int from public.entitlement_grants) as grants,
       (select count(*)::int from public.course_enrolments) as course_enrolments,
       (select count(*)::int from public.orders) as orders,
       (select count(*)::int from public.financial_transactions) as financial_transactions,
       (select count(*)::int from public.governance_audit_events) as governance_audit_events`;

const REVIEWED_STATE = {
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
const STATE_KEYS = Object.keys(REVIEWED_STATE);
const reviewedStateMatches = (row) => row?.database === 'postgres' && row?.actor === 'postgres'
  && STATE_KEYS.every((key) => Number(row[key]) === REVIEWED_STATE[key]);
const sameState = (a, b) => a?.database === b?.database && a?.actor === b?.actor
  && STATE_KEYS.every((key) => Number(a?.[key]) === Number(b?.[key]));

const lineSetProblems = (wanted, actual, what) => {
  const { missing, extra } = difference(wanted, actual);
  if (!missing.length && !extra.length) return [];
  const show = (items) => items.slice(0, 20).map((line) => line.slice(0, 900)).join('\n    ')
    + (items.length > 20 ? `\n    … and ${items.length - 20} more` : '');
  const problems = [];
  if (missing.length) problems.push(`${what}: ${missing.length} expected line(s) missing:\n    ${show(missing)}`);
  if (extra.length) problems.push(`${what}: ${extra.length} unexpected line(s):\n    ${show(extra)}`);
  return problems;
};
const snapshotProblems = (wanted, actual) => [
  ...lineSetProblems(wanted.facts, actual.facts, 'Touched schema facts'),
  ...lineSetProblems(wanted.privileges, actual.privileges, 'API-role privileges'),
  ...lineSetProblems(wanted.defaults, actual.defaults, 'Default privileges'),
  ...lineSetProblems(wanted.inventory, actual.inventory, 'Public schema inventory'),
];

/** Refuse a stale or edited facts file unless PGlite regenerates both states. */
export function testedFactsMatch(reference, before, after) {
  return snapshotProblems(reference.before, before).length === 0
    && snapshotProblems(reference.after, after).length === 0;
}

async function queryLines(client, sql) {
  return (await client.query(sql)).rows.map((row) => row.line);
}

/** One read-only snapshot. No personal Auth fields are selected. */
export async function inspect(client) {
  await client.query('begin read only');
  try {
    const { rows: [row] } = await client.query(STATE);
    const history = (await client.query('select version, name from supabase_migrations.schema_migrations order by version')).rows;
    return {
      row,
      history,
      facts: await queryLines(client, FACTS),
      privileges: await queryLines(client, PRIVILEGES),
      defaults: await queryLines(client, DEFAULTS),
      inventory: await queryLines(client, INVENTORY),
    };
  } finally {
    await client.query('rollback');
  }
}

/** Run the exact migration inside one transaction, read its resulting schema,
 * then always roll back. Nothing from the rehearsal is meant to persist. */
export async function rehearse(client, migrationSql) {
  await client.query('begin');
  try {
    await client.query("set local lock_timeout = '15s'");
    await client.query("set local statement_timeout = '180s'");
    try {
      await client.query(migrationSql);
    } catch (error) {
      const code = typeof error?.code === 'string' && /^[0-9A-Z]{5}$/.test(error.code) ? error.code : null;
      return {
        ok: false,
        message: code
          ? `The rehearsal stopped in the reviewed migration (SQLSTATE ${code}); the transaction was rolled back.`
          : 'The rehearsal could not complete the reviewed migration; the transaction was rolled back.',
      };
    }
    try {
      const { rows: [row] } = await client.query(STATE);
      return {
        ok: true,
        snapshot: {
          row,
          facts: await queryLines(client, FACTS),
          privileges: await queryLines(client, PRIVILEGES),
          defaults: await queryLines(client, DEFAULTS),
          inventory: await queryLines(client, INVENTORY),
        },
      };
    } catch {
      return { ok: false, message: 'The rehearsal ran, but its sanitized state could not be read; the transaction was rolled back.' };
    }
  } finally {
    await client.query('rollback');
  }
}

export async function factsOfTested(count) {
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite();
  try {
    await db.exec(readFileSync(fileURLToPath(new URL('../supabase/tests/harness.sql', import.meta.url)), 'utf8'));
    const names = localMigrations();
    for (const name of names.slice(0, count)) {
      await db.exec(readFileSync(`${migrationsDir}/${name}`, 'utf8'));
    }
    return {
      facts: (await db.query(FACTS)).rows.map((row) => row.line),
      privileges: (await db.query(PRIVILEGES)).rows.map((row) => row.line),
      defaults: (await db.query(DEFAULTS)).rows.map((row) => row.line),
      inventory: (await db.query(INVENTORY)).rows.map((row) => row.line),
    };
  } finally {
    await db.close();
  }
}

export function expectedFacts(path = factsPath) {
  const read = JSON.parse(readFileSync(path, 'utf8'));
  for (const key of ['before', 'after']) {
    const block = read[key];
    if (!block || typeof block !== 'object') throw new Error('shape');
    for (const list of ['facts', 'privileges', 'defaults', 'inventory']) {
      if (!Array.isArray(block[list]) || block[list].some((line) => typeof line !== 'string')) throw new Error('shape');
    }
  }
  return { before: read.before, after: read.after };
}

export function historyFor(names) {
  return names.map((name) => {
    const match = name.match(/^(\d{14})_(.+)\.sql$/);
    if (!match) throw new Error('migration name');
    return { version: match[1], name: match[2] };
  });
}

export function reviewedSnapshotProblem(expected, actual) {
  return snapshotProblems(expected, actual).join('\n  ');
}

/**
 * Testable plan: history, sanitized account/data state, touched facts and the
 * before/after API grants are checked before and after a rolled-back rehearsal.
 * Only the real CLI apply step records the migration version.
 */
export async function plan380({
  client,
  runCli,
  target,
  applied,
  pending,
  expected,
  facts,
  readSql,
  inspectDatabase = inspect,
  rehearseDatabase = rehearse,
  log = () => {},
}) {
  let applyStarted = false;
  const all = [...applied, ...pending];
  const noRawProviderOutput = (result, after) => {
    const categories = failureCategories(result?.output ?? '');
    const categoryText = categories.length ? ` Possible categories: ${categories.join('; ')}.` : '';
    return `The CLI reported a failure while applying${categoryText} The hosted history now records ${after?.history?.length ?? 'an unknown number of'} migration(s). Stop and compare history, schema, and sanitized data counts before any retry.`;
  };
  try {
    const before = await inspectDatabase(client);
    if (before.row.database !== 'postgres' || before.row.actor !== 'postgres') {
      return { ok: false, message: 'Not started: the connection is not to the test project as postgres.' };
    }

    if (historyMatches(before.history, all)) {
      if (!reviewedStateMatches(before.row)) {
        return { ok: false, message: 'Nothing applied: all 380 versions are recorded, but the sanitized project state differs from the reviewed baseline. Stop and inspect.' };
      }
      const problems = snapshotProblems(facts.after, before);
      if (problems.length) return { ok: false, message: `Nothing applied: all 380 versions are recorded, but the tested after-state differs:\n  ${problems.join('\n  ')}` };
      if (expected.migrations !== all.length || expected.last !== all.at(-1)
          || snapshotProblems({ facts: facts.after.facts, privileges: expected.privileges, defaults: expected.defaults, inventory: expected.inventory }, before).length) {
        return { ok: false, message: 'Nothing applied: all 380 versions are recorded, but the checked-in reference does not agree with the tested after-state.' };
      }
      return { ok: true, message: 'Nothing applied: all 380 versions are recorded in order; the RPC, allocation table policies and grants match the tested database; and the sanitized Auth/data baseline, including 20 governance audit events, matches. No Auth identity details were read or logged.' };
    }

    if (!historyMatches(before.history, applied)) {
      return { ok: false, message: `Not started: the hosted history is not exactly the 379 reviewed migrations (it records ${before.history.length}). Compare history and schema by hand; do not retry.` };
    }
    if (!reviewedStateMatches(before.row)) {
      return { ok: false, message: 'Not started: the sanitized Auth/data guard does not match the reviewed test-project baseline. No migration SQL was run.' };
    }
    const beforeProblems = snapshotProblems(facts.before, before);
    if (beforeProblems.length) {
      return { ok: false, message: `Not started: the hosted table, policies, grants or related schema do not match the tested database after 379 migrations:\n  ${beforeProblems.join('\n  ')}` };
    }
    log('Preflight passed: exactly 379 migrations; one active, confirmed platform-admin Auth account (identity omitted); 20 governance audit events; no learner, billing, subscription, grant, enrolment, order or financial rows; touched schema and API privileges match the tested database.');

    const trial = await rehearseDatabase(client, readSql(MIGRATION));
    if (!trial.ok) return { ok: false, message: `Not applied. ${trial.message}` };
    if (!reviewedStateMatches(trial.snapshot.row) || !sameState(before.row, trial.snapshot.row)) {
      return { ok: false, message: 'Not applied: the rehearsal changed the sanitized Auth/data state. Its transaction was rolled back; stop and inspect.' };
    }
    const trialProblems = snapshotProblems(facts.after, trial.snapshot);
    if (trialProblems.length) {
      return { ok: false, message: `Not applied: the rolled-back rehearsal did not match the tested 380-migration state:\n  ${trialProblems.join('\n  ')}` };
    }
    if (expected.migrations !== all.length || expected.last !== all.at(-1)
        || snapshotProblems({ facts: facts.after.facts, privileges: expected.privileges, defaults: expected.defaults, inventory: expected.inventory }, trial.snapshot).length) {
      return { ok: false, message: 'Not applied: the generated privilege reference does not agree with the tested 380-migration state.' };
    }

    const afterTrial = await inspectDatabase(client);
    if (!historyMatches(afterTrial.history, applied)
        || !sameState(before.row, afterTrial.row)
        || snapshotProblems(facts.before, afterTrial).length) {
      return { ok: false, message: 'Not applied: after rollback, history, sanitized data, or the pre-migration schema changed. Stop and inspect.' };
    }
    log('Hosted rehearsal passed and rolled back: the one Auth account, 20 governance audit events and zero learner/billing/subscription/grant/enrolment/order/financial rows are unchanged; the RPC, dropped direct-write policies and API privileges match the tested 380-migration database.');

    const dry = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--dry-run']);
    if (dry.code !== 0) {
      const categories = failureCategories(dry.output);
      return { ok: false, message: `Not applied: the CLI dry-run failed${categories.length ? `. Possible categories: ${categories.join('; ')}.` : '.'}` };
    }
    if (!pendingMatchesLocal(extractMigrationNames(dry.output), pending)) {
      return { ok: false, message: 'Not applied: the CLI dry-run does not name exactly the reviewed subscription-removal migration.' };
    }

    // A separate session cannot lock out another migration runner. Re-read the
    // baseline immediately before apply and stop if anything moved.
    const recheck = await inspectDatabase(client);
    if (!historyMatches(recheck.history, applied)
        || !sameState(before.row, recheck.row)
        || snapshotProblems(facts.before, recheck).length) {
      return { ok: false, message: 'Not applied: the hosted project changed during the preflight or rehearsal.' };
    }
    log('The CLI dry-run names exactly the one reviewed migration. The guarded apply is beginning.');

    applyStarted = true;
    const apply = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--yes']);
    let after;
    try {
      after = await inspectDatabase(client);
    } catch {
      return { ok: false, message: 'Apply outcome is uncertain: post-apply verification could not read the database. Stop; inspect migration history and schema before any retry.' };
    }
    if (apply.code !== 0) return { ok: false, message: noRawProviderOutput(apply, after) };
    if (!historyMatches(after.history, all)) {
      return { ok: false, message: `The CLI reported success, but the hosted history is not the exact 380 versions expected (it records ${after.history.length}). Stop and investigate.` };
    }
    if (!reviewedStateMatches(after.row) || !sameState(before.row, after.row)) {
      return { ok: false, message: 'All 380 versions are recorded, but the sanitized Auth/data state changed during apply. Stop and inspect.' };
    }
    const afterProblems = snapshotProblems(facts.after, after);
    if (afterProblems.length) {
      return { ok: false, message: `All 380 versions are recorded, but the hosted schema or API-role privileges differ from the tested database:\n  ${afterProblems.join('\n  ')}` };
    }
    if (expected.migrations !== all.length || expected.last !== all.at(-1)
        || snapshotProblems({ facts: facts.after.facts, privileges: expected.privileges, defaults: expected.defaults, inventory: expected.inventory }, after).length) {
      return { ok: false, message: 'All 380 versions are recorded, but the checked-in privilege reference differs from the tested database.' };
    }
    return { ok: true, message: 'Applied and verified: the hosted history records exactly 380 migrations; the removal RPC, allocation policies and API-role privileges match the tested database; and the sanitized Auth/data/audit counts are unchanged, including 20 governance audit events. This does not verify real Auth requests, RLS through PostgREST, concurrency or payment behavior.' };
  } catch {
    return {
      ok: false,
      message: applyStarted
        ? 'The outcome of the apply or its verification is unknown. Stop and compare migration history and schema before any retry.'
        : 'Not applied: a preflight or rehearsal check could not be completed.',
    };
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
  const value = process.env.AYAHSPRING_TEST_DATABASE_URL || '';
  const password = process.env.AYAHSPRING_TEST_DATABASE_PASSWORD || '';
  const fail = (message) => { console.error(message); process.exitCode = 1; };
  if (process.env.AYAHSPRING_TEST_APPLY_READY !== 'yes'
      || process.env.AYAHSPRING_TEST_MIGRATION_380_READY !== 'yes') {
    return fail('Not started: both the environment apply approval and the migration-380 readiness variable must equal "yes".');
  }
  if (!password || !Object.values(databaseUrlChecks(value)).every(Boolean)) {
    return fail('Not started: the test-project URL or password secret is missing or does not identify the pinned test project.');
  }
  if (!trustedCaReady()) return fail('Not started: the pinned public Supabase CA is missing, changed or outside its validity period.');
  const problem = localChainProblem();
  if (problem) return fail(`Not started: ${problem}.`);
  const names = localMigrations();
  const applied = names.slice(0, APPLIED_COUNT);
  const pending = names.slice(APPLIED_COUNT);
  const sql = readFileSync(`${migrationsDir}/${MIGRATION}`, 'utf8');
  const bare = sql.replace(/--[^\n]*/g, '').replace(/\$([A-Za-z_0-9]*)\$[\s\S]*?\$\1\$/g, "''");
  if (/^\s*(begin|start\s+transaction|commit|rollback|end|abort)\s*(work|transaction)?\s*;/im.test(bare)
      || /\b(create|drop)\s+index\s+concurrently\b|\bvacuum\b|\balter\s+system\b|\bcreate\s+database\b/im.test(bare)) {
    return fail('Not started: the reviewed migration cannot be rehearsed inside one transaction.');
  }

  let expected;
  let facts;
  let testedBefore;
  let testedAfter;
  try {
    expected = JSON.parse(readFileSync(process.env.AYAHSPRING_EXPECTED_PRIVILEGES || '', 'utf8'));
    if (expected.migrations !== names.length || expected.last !== names.at(-1)
        || !Array.isArray(expected.privileges) || expected.privileges.length < 1000
        || !Array.isArray(expected.defaults) || !Array.isArray(expected.inventory)) throw new Error('shape');
    facts = expectedFacts();
    testedBefore = await factsOfTested(APPLIED_COUNT);
    testedAfter = await factsOfTested(APPLIED_COUNT + PENDING.length);
  } catch {
    return fail('Not started: the local tested-database references are missing or could not be regenerated from the pinned chain.');
  }
  if (!testedFactsMatch(facts, testedBefore, testedAfter)) {
    return fail('Not started: the checked-in before/after facts do not match the pinned chain rebuilt in local PGlite.');
  }
  if (snapshotProblems(facts.after, {
    facts: facts.after.facts,
    privileges: expected.privileges,
    defaults: expected.defaults,
    inventory: expected.inventory,
  }).length) {
    return fail('Not started: the generated privilege reference does not match the checked-in tested 380-migration facts.');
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
    const result = await plan380({
      client,
      runCli: cli,
      target,
      applied,
      pending,
      expected,
      facts,
      readSql: (name) => readFileSync(`${migrationsDir}/${name}`, 'utf8'),
    });
    (result.ok ? console.log : console.error)(result.message);
    if (!result.ok) process.exitCode = 1;
  } catch {
    fail('Not applied: the test database could not be reached, or a guarded check failed. No connection details were printed.');
  } finally {
    await client.end().catch(() => {});
  }
}

/** Generate the reviewed before/after structural and grant facts locally. */
async function writeFacts() {
  const { writeFileSync } = await import('node:fs');
  const before = await factsOfTested(APPLIED_COUNT);
  const after = await factsOfTested(APPLIED_COUNT + PENDING.length);
  writeFileSync(factsPath, `${JSON.stringify({ before, after }, null, 2)}\n`);
  console.log(`Wrote local facts: ${before.facts.length} schema lines before and ${after.facts.length} after; no hosted database was contacted.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--write-facts')) await writeFacts();
  else await main();
}
