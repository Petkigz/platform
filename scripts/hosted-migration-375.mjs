// The fourteenth, separately approved step for the AyahSpring test project:
// the two migrations that follow the 373,
// `20261281167000_review_by_a_verified_reviewer.sql` (the 374th) and
// `20261281168000_suspension_sets_approvals_aside.sql` (the 375th). It was
// written on 2026-11-29 after the owner's "write the job .and continue" and
// the owner's answer about suspended reviewers; the environment's reviewer
// still has to approve the run itself, and this job cannot start until the
// step before it (373) has run.
//
// What the two do. The 374th: a review can be given only to somebody the
// register holds as a verified reviewer, and a decision is refused when its
// reviewer is no longer one. The 375th: suspending a reviewer cancels the
// reviews they have open, closes to them the review records and unpublished
// material of the versions they were assigned, and sets aside every approval
// they gave, so that publication and each requirement count only approvals
// that still stand. Between them they replace seven functions, add five
// functions, three triggers and one table (`review_approvals_set_aside`, with
// its policy and three indexes), and write no row.
//
// The project may hold accounts and courses (the site is deployed), as for
// the steps before this one. What stands in place of "an empty project":
// neither migration writes a row, and this job insists on seeing that in a
// rehearsal on the hosted database before it applies anything.
//
// One thing the 375th does not do is look back: a reviewer who was suspended
// BEFORE it is applied keeps the approvals they gave and any review left open,
// because the work is done at the moment of suspension. That was decided
// knowing the hosted project held no reviewer at all (read on 2026-11-29).
// This job checks that premise instead of trusting it: if anybody suspended
// holds an approval or an open review when it runs, it does not start.
//
// This is NOT a general migration runner. It starts only when all of these
// hold, and says which one did not:
//
//   * the local files are the 373 already applied (same bytes as when this
//     was written) followed by exactly the two reviewed here (same bytes);
//   * the hosted history is exactly those 373, in order;
//   * the part of the schema the two migrations touch is, on the hosted
//     database, line for line what the database the suites run on holds after
//     the same 373 (the seven functions with the same bodies, the same
//     triggers on the four tables, and none of what is to be added);
//   * nobody suspended holds an approval or an open review;
//   * a rehearsal on the hosted database itself, inside one transaction that
//     is then rolled back, runs both to the end; leaves that part of the
//     schema line for line what the tested database holds after all 375;
//     leaves every reviewer, review, decision, requirement and course version
//     exactly as it was, and the new table empty; AND leaves `anon` and
//     `authenticated` with exactly the privileges they hold in the database
//     the suites run on;
//   * nothing of the rehearsal is left afterwards;
//   * the CLI's own dry-run names exactly the two.
//
// After the CLI applies them, the history, the same lines and the privileges
// are read again.
//
// What "line for line" compares: for each function, whether it runs with its
// owner's rights, its settings, and a digest of its body exactly as the
// migration wrote it; for each trigger its table, name, timing, whether it is
// on, and the function it runs; for the new table its columns, constraints,
// indexes, row-level security and its one policy as the database prints it.
// The expected lines are in scripts/hosted-migration-375.facts.json, and the
// test builds them again from the real migrations in a local engine.
//
// What it cannot do: stop somebody else changing the database between two of
// its checks; undo a migration the CLI has committed; or prove how the rules
// behave on the hosted engine, on Auth, on PostgREST or in the application.
// Nobody is suspended by this job and no review is given: that the same
// functions are in place is what it shows, and what those functions do is
// what the suites and the six races show, on other engines. While the
// rehearsal's transaction is open, and again while the migrations are applied,
// writes to `reviewer_profiles` and `content_review_decisions` wait (a second
// or two each time; the rehearsal gives up after fifteen seconds of waiting
// for others). A run that finds all 375 already recorded applies nothing and
// only repeats the comparison.
//
// The thirteen steps before it are left as they were. This file borrows their
// checks and none of their decisions.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { databaseUrlChecks, verifiedTlsUrl, trustedCaReady, extractMigrationNames, pendingMatchesLocal, failureCategories } from './hosted-migration-dry-run.mjs';
import { historyMatches } from './hosted-migration-apply.mjs';
import { chainHash, privilegeProblems, readPrivileges, unsafeInsideTransaction } from './hosted-migration-advance.mjs';
import { PRIVILEGES, DEFAULTS, difference, localMigrations } from './api-role-privileges.mjs';

const migrationsDir = fileURLToPath(new URL('../supabase/migrations/', import.meta.url));
const caPath = fileURLToPath(new URL('../certs/supabase-prod-ca-2021.crt', import.meta.url));
const factsPath = fileURLToPath(new URL('./hosted-migration-375.facts.json', import.meta.url));

export const APPLIED_COUNT = 373;
// The 373 files this step starts from, as they are in this repository.
export const APPLIED_HASH = 'cd3708199b0b111b0ee5f950d34374573f3c7faea8aa9340ed822e88f0cfb2ea';
export const PENDING = ['20261281167000_review_by_a_verified_reviewer.sql', '20261281168000_suspension_sets_approvals_aside.sql'];
// The two as they were when they were reviewed for this step.
export const PENDING_HASH = 'b5da3d998e31d875e7087c84e8b78f04190ed8de82f95121f5741b7ffa3e586b';

// Null when the local files are the reviewed chain; otherwise why not.
export function localChainProblem(names = localMigrations(), hashOf = chainHash) {
  const applied = names.slice(0, APPLIED_COUNT); const pending = names.slice(APPLIED_COUNT);
  if (applied.length !== APPLIED_COUNT || hashOf(applied) !== APPLIED_HASH) return 'the first 373 local files are not the ones this step was reviewed against';
  if (pending.length !== PENDING.length || pending.some((name, i) => name !== PENDING[i])) return 'the local files after the 373 are not exactly the two reviewed';
  if (hashOf(pending) !== PENDING_HASH) return 'one of the two migrations has changed since it was reviewed';
  return null;
}

// The seven functions the two migrations replace, then the five they add.
export const REPLACED = [
  'validate_review_assignment()', 'validate_review_decision()', 'refresh_review_requirements(uuid)', 'enforce_publication_gate()',
  'can_review_version(uuid)', 'may_review_version_media(uuid)', 'can_see_review_of(uuid)',
];
export const ADDED = ['review_approval_stands(uuid)', 'hold_own_suspension()', 'apply_reviewer_suspension()', 'hold_reviewer_while_deciding()', 'versions_awaiting_re_review()'];
export const NEW_TABLE = 'review_approvals_set_aside';
// The tables whose triggers are listed: the three the migrations add triggers
// to or replace the trigger functions of, and the one the gate sits on.
const TRIGGER_TABLES = ['reviewer_profiles', 'content_review_assignments', 'content_review_decisions', 'course_versions'];

const quoted = (list) => list.map((item) => `'${item}'`).join(', ');
// The part of the schema the two migrations touch, one line for each thing.
// Nothing here is a row of anybody's data, and nothing is written.
export const FACTS = `
select 'function|' || w.sig || '|' || coalesce((
         select 'definer=' || p.prosecdef::text || '|settings=' || coalesce(array_to_string(p.proconfig, ','), '') || '|body=' || md5(p.prosrc)
           from pg_proc p where p.oid = to_regprocedure('public.' || w.sig)), 'absent') as line
  from unnest(array[${quoted([...REPLACED, ...ADDED])}]) as w(sig)
union all
select 'trigger|' || c.relname || '|' || t.tgname || '|on=' || t.tgenabled::text || '|when=' || t.tgtype::text || '|runs=' || p.proname
  from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_proc p on p.oid = t.tgfoid
 where not t.tgisinternal and c.relnamespace = 'public'::regnamespace and c.relname in (${quoted(TRIGGER_TABLES)})
union all
select 'table|${NEW_TABLE}|' || coalesce((
         select 'rls=' || c.relrowsecurity::text || '|forced=' || c.relforcerowsecurity::text
           from pg_class c where c.oid = to_regclass('public.${NEW_TABLE}')), 'absent')
union all
select 'column|' || a.attname || '|' || format_type(a.atttypid, a.atttypmod) || '|required=' || a.attnotnull::text
  from pg_attribute a where a.attrelid = to_regclass('public.${NEW_TABLE}') and a.attnum > 0 and not a.attisdropped
union all
select 'constraint|' || c.conname || '|' || pg_get_constraintdef(c.oid)
  from pg_constraint c where c.conrelid = to_regclass('public.${NEW_TABLE}')
union all
select 'index|' || i.indexname from pg_indexes i where i.schemaname = 'public' and i.tablename = '${NEW_TABLE}'
union all
select 'policy|' || pol.polname || '|' || pol.polcmd::text || '|'
       || (select coalesce(string_agg(r.rolname::text, ',' order by r.rolname), 'public') from pg_roles r where r.oid = any (pol.polroles))
       || '|using=' || coalesce(pg_get_expr(pol.polqual, pol.polrelid), '') || '|check=' || coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid), '')
  from pg_policy pol where pol.polrelid = to_regclass('public.${NEW_TABLE}')
order by 1`;

// What the migrations must leave alone: every reviewer, review, decision,
// requirement and course version, with a mark that changes if any of them, or
// the state of any of them, does. And the premise of not looking back: what
// somebody already suspended holds.
const mark = (table, state) => `(select coalesce(md5(string_agg(x.id::text || '|' || x.${state}::text, ',' order by x.id)), 'none') from public.${table} x)`;
const HELD = `from public.content_review_assignments a join public.reviewer_profiles rp on rp.id = a.reviewer_profile_id where rp.reviewer_status = 'suspended'`;
const STATE = `select current_database() as database, current_user::text as actor,
  (select count(*) from public.reviewer_profiles)::int as reviewers,
  (select count(*) from public.reviewer_profiles where reviewer_status = 'suspended')::int as suspended,
  (select count(*) from public.content_review_assignments)::int as reviews,
  (select count(*) from public.content_review_decisions)::int as decisions,
  (select count(*) from public.content_review_requirements)::int as requirements,
  (select count(*) from public.course_versions)::int as versions,
  (select count(*) ${HELD} and a.assignment_status in ('offered', 'accepted', 'in_progress'))::int as open_with_suspended,
  (select count(*) from public.content_review_decisions d join public.content_review_assignments a on a.id = d.review_assignment_id
     join public.reviewer_profiles rp on rp.id = a.reviewer_profile_id where rp.reviewer_status = 'suspended' and d.decision = 'approved')::int as approvals_by_suspended,
  md5(${mark('reviewer_profiles', 'reviewer_status')} || ${mark('content_review_assignments', 'assignment_status')} || ${mark('content_review_decisions', 'decision')}
      || ${mark('content_review_requirements', 'requirement_status')} || ${mark('course_versions', 'version_status')}) as rows_mark`;

const linesOf = async (client, sql) => (await client.query(sql)).rows.map((r) => r.line);
// How many approvals are recorded as set aside; null while the table is not there.
async function setAsideCount(client, facts) {
  if (facts.includes(`table|${NEW_TABLE}|absent`)) return null;
  return Number((await client.query(`select count(*)::int as n from public.${NEW_TABLE}`)).rows[0].n);
}

export async function inspect(client) {
  await client.query('begin read only');
  try {
    const { rows: [row] } = await client.query(STATE);
    const history = (await client.query('select version, name from supabase_migrations.schema_migrations order by version')).rows;
    const facts = await linesOf(client, FACTS);
    return { row, history, facts, setAside: await setAsideCount(client, facts) };
  } finally { await client.query('rollback'); }
}

// The expected lines, before and after: built from the real migrations in a
// local engine (`node scripts/hosted-migration-375.mjs --write-facts`), kept in
// the repository so they are reviewed with the step, and built again by the
// test, which fails if they are not what the migrations make.
export function expectedFacts(path = factsPath) {
  const read = JSON.parse(readFileSync(path, 'utf8'));
  for (const key of ['before', 'after']) {
    if (!Array.isArray(read[key]) || read[key].length < REPLACED.length + ADDED.length + 1 || read[key].some((line) => typeof line !== 'string')) throw new Error('shape');
  }
  return { before: read.before, after: read.after };
}

// The lines of the tested database after `count` migrations.
export async function factsOfTested(count) {
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite();
  await db.exec(readFileSync(fileURLToPath(new URL('../supabase/tests/harness.sql', import.meta.url)), 'utf8'));
  for (const name of localMigrations().slice(0, count)) await db.exec(readFileSync(`${migrationsDir}/${name}`, 'utf8'));
  const lines = (await db.query(FACTS)).rows.map((r) => r.line);
  await db.close();
  return lines;
}

// Differences between the lines read and the lines expected, for a log: these
// are names of functions, triggers and columns, and digests; no row of data.
export function factProblems(expected, actual) {
  const { missing, extra } = difference(expected, actual);
  const show = (list) => list.slice(0, 20).map((line) => line.slice(0, 400)).join('\n    ') + (list.length > 20 ? `\n    … and ${list.length - 20} more` : '');
  const out = [];
  if (missing.length) out.push(`${missing.length} expected and not found:\n    ${show(missing)}`);
  if (extra.length) out.push(`${extra.length} found and not expected:\n    ${show(extra)}`);
  return out;
}
const same = (expected, actual) => factProblems(expected, actual).length === 0;

const sameRows = (a, b) => ['reviewers', 'suspended', 'reviews', 'decisions', 'requirements', 'versions'].every((key) => Number(a[key]) === Number(b[key])) && a.rows_mark === b.rows_mark;
const stranded = (row) => Number(row.open_with_suspended) + Number(row.approvals_by_suspended);
const untouched = (state, applied, expected) => state.row.database === 'postgres' && state.row.actor === 'postgres'
  && same(expected.before, state.facts) && state.setAside === null && historyMatches(state.history, applied);
const counted = (row) => `${row.reviewers} reviewers (${row.suspended} suspended), ${row.reviews} reviews, ${row.decisions} decisions, ${row.requirements} requirements and ${row.versions} course versions`;

// The database's own words about our own SQL: an SQLSTATE and one line. Never
// used for connection failures, whose text can name the host.
function databaseError(error) {
  const code = typeof error?.code === 'string' && /^[0-9A-Z]{5}$/.test(error.code) ? error.code : null;
  if (!code) return 'no database error code (connection or driver failure)';
  return `SQLSTATE ${code}: ${String(error.message ?? '').split('\n')[0].slice(0, 300)}`;
}

// Both migrations in one transaction on the real database, then rolled back.
// Returns what they left and what the two roles would hold afterwards.
export async function rehearse(client, pending, readSql) {
  await client.query('begin');
  try {
    // Nobody else should be here; if somebody is, stop rather than wait.
    await client.query(`set local lock_timeout = '15s'`);
    await client.query(`set local statement_timeout = '180s'`);
    for (const name of pending) {
      try { await client.query(readSql(name)); }
      catch (error) { return { ok: false, message: `Rehearsal stopped in ${name}. ${databaseError(error)}` }; }
    }
    try {
      // Still inside the transaction: what the two migrations made.
      const { rows: [row] } = await client.query(STATE);
      const facts = await linesOf(client, FACTS);
      return { ok: true, row, facts, setAside: await setAsideCount(client, facts), privileges: await linesOf(client, PRIVILEGES), defaults: await linesOf(client, DEFAULTS) };
    } catch (error) { return { ok: false, message: `Rehearsal ran the migrations, but what they left could not be read. ${databaseError(error)}` }; }
  } finally { await client.query('rollback'); }
}

const PROVES = 'This does not prove how the rules behave on the hosted engine, on Auth, on PostgREST or in the application: nobody was suspended and no review was given.';

// Inputs are injectable for isolated tests; the real run uses the verified
// client and CLI below. Raw CLI output is never returned.
export async function plan375({ client, runCli, target, applied, pending, expected, facts, readSql, log = console.log }) {
  let applyStarted = false;
  const all = [...applied, ...pending];
  const differs = (lines, wanted) => factProblems(wanted, lines).join('\n  ');
  try {
    const before = await inspect(client);
    if (before.row.database !== 'postgres' || before.row.actor !== 'postgres') return { ok: false, message: 'Not started: not connected to the postgres database as postgres.' };
    if (historyMatches(before.history, all)) {
      if (!same(facts.after, before.facts)) return { ok: false, message: `Nothing applied: all ${all.length} migrations are already recorded, but the functions, triggers and table they make are not as the tested database has them:\n  ${differs(before.facts, facts.after)}\nStop and investigate.` };
      const problems = privilegeProblems(expected, await readPrivileges(client));
      if (problems.length) return { ok: false, message: `Nothing applied: all ${all.length} migrations are already recorded. The API roles do not hold what the tested database gives them:\n  ${problems.join('\n  ')}` };
      return { ok: true, message: `Nothing applied: all ${all.length} migrations are already recorded; the ${REPLACED.length + ADDED.length} functions, the triggers and the table are line for line those of the tested database; ${counted(before.row)}; ${before.setAside} approvals recorded as set aside; and anon and authenticated hold exactly the ${expected.privileges.length} privileges of the tested database.` };
    }
    if (!historyMatches(before.history, applied)) return { ok: false, message: `Not started: the hosted history is not exactly the ${applied.length} migrations expected (it records ${before.history.length}). The step before this one has to have run. Compare history and schema by hand; do not retry.` };
    if (!untouched(before, applied, facts)) return { ok: false, message: `Not started: the part of the schema these two migrations touch is not, on the hosted database, what the tested database holds after the same ${applied.length}:\n  ${differs(before.facts, facts.before)}\nEither somebody has changed a function or a trigger by hand, or part of this step is already there; compare it with the migrations.` };
    if (stranded(before.row) > 0) return { ok: false, message: `Not started: somebody already suspended holds ${before.row.approvals_by_suspended} approval(s) and ${before.row.open_with_suspended} open review(s). The second migration acts at the moment of a suspension and does not look back, which was decided for a project where no suspended reviewer held anything. What to do with these is the owner's decision; nothing was changed.` };
    log(`Hosted history is exactly the ${applied.length} expected; the ${REPLACED.length} functions to be replaced and the triggers on the four tables are line for line those of the tested database, and none of what is to be added is there; ${counted(before.row)}; nobody suspended holds an approval or an open review.`);

    const trial = await rehearse(client, pending, readSql);
    if (!trial.ok) return { ok: false, message: `Not applied. ${trial.message}\nThe rehearsal's transaction was rolled back.` };
    const afterTrial = await inspect(client);
    if (!untouched(afterTrial, applied, facts) || !sameRows(afterTrial.row, before.row)) return { ok: false, message: 'Not applied: after the rehearsal was rolled back the database is not as it was. Stop and inspect it.' };
    if (!same(facts.after, trial.facts)) return { ok: false, message: `Not applied. In rehearsal the two migrations did not leave what the tested database holds after all ${all.length}:\n  ${differs(trial.facts, facts.after)}\nNothing was changed.` };
    if (!sameRows(trial.row, before.row) || trial.setAside !== 0) return { ok: false, message: `Not applied. In rehearsal the migrations changed a row they are meant to leave alone (${counted(trial.row)} where there were ${counted(before.row)}, or the state of one of them), or recorded ${trial.setAside} approval(s) as set aside where none is expected. Nothing was changed.` };
    const trialProblems = privilegeProblems(expected, trial);
    if (trialProblems.length) return { ok: false, message: `Not applied. The migrations ran in rehearsal, but would not leave the API roles as the tested database has them:\n  ${trialProblems.join('\n  ')}` };
    log(`Rehearsal on the hosted database: both migrations ran inside one transaction and were rolled back; with them, the ${REPLACED.length + ADDED.length} functions, the triggers and the new table were line for line those of the tested database, every reviewer, review, decision, requirement and course version was as before, and no approval was recorded as set aside; anon and authenticated would hold exactly the ${expected.privileges.length} privileges of the tested database. Nothing was left behind.`);

    const dry = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--dry-run']);
    if (dry.code !== 0) return { ok: false, message: `Not applied: the CLI dry-run failed. Possible categories: ${failureCategories(dry.output).join('; ') || 'Unclassified CLI failure'}.` };
    if (!pendingMatchesLocal(extractMigrationNames(dry.output), pending)) return { ok: false, message: 'Not applied: the CLI dry-run does not name exactly the two reviewed migrations.' };
    // Somebody else could still change the database after this check.
    const recheck = await inspect(client);
    if (!untouched(recheck, applied, facts) || stranded(recheck.row) > 0) return { ok: false, message: 'Not applied: the database changed during the checks.' };
    log('CLI dry-run names exactly the two. Applying.');

    applyStarted = true;
    const apply = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--yes']);
    const after = await inspect(client);
    if (apply.code !== 0) {
      return { ok: false, message: `The CLI reported a failure while applying. Possible categories: ${failureCategories(apply.output).join('; ') || 'Unclassified CLI failure'}. The history now records ${after.history.length} migrations. Stop; compare history and schema before anything else. Run again: this job applies only if the history is still exactly the first ${applied.length} and nothing of the two is there, and otherwise only reports.` };
    }
    if (!historyMatches(after.history, all)) return { ok: false, message: `The CLI reported success, but the history records ${after.history.length} migrations and is not the ${all.length} expected. Stop and investigate.` };
    if (!same(facts.after, after.facts)) return { ok: false, message: `All ${all.length} migrations are recorded, but the functions, triggers and table they make are not as the tested database has them:\n  ${differs(after.facts, facts.after)}\nStop and investigate.` };
    const problems = privilegeProblems(expected, await readPrivileges(client));
    if (problems.length) return { ok: false, message: `All ${all.length} migrations are recorded, but the API roles do not hold what the tested database gives them:\n  ${problems.join('\n  ')}` };
    // A review given or a reviewer suspended between the two readings is not the migrations' doing, and is not a fault: said, not refused.
    const quiet = sameRows(after.row, before.row) && after.setAside === 0;
    return { ok: true, message: `Applied. The history records all ${all.length} migrations in order; the ${REPLACED.length + ADDED.length} functions, the triggers and the new table are line for line those of the tested database; ${quiet ? `${counted(after.row)}, each as before, and no approval recorded as set aside` : `the reviewers, reviews, decisions, requirements or course versions are NOT as they were before the apply (${counted(after.row)} where there were ${counted(before.row)}, or the state of one changed; ${after.setAside} approval(s) recorded as set aside): the migrations write no row, so somebody did something meanwhile; look at what`}; anon and authenticated hold exactly the ${expected.privileges.length} privileges of the tested database, with the same ${expected.defaults.length} defaults for new objects. ${PROVES}` };
  } catch {
    return { ok: false, message: applyStarted ? `The outcome of the apply, or of the checks after it, is not known. Compare history and schema before anything else. Run again: this job applies only if the history is still exactly the first ${applied.length}; with all ${all.length} recorded it only repeats the comparison.` : 'Not applied: a check could not be completed.' };
  }
}

function cli(args) {
  return new Promise((resolve) => {
    const child = spawn(process.env.SUPABASE_CLI_BIN || 'supabase', args, { stdio: ['ignore', 'pipe', 'pipe'], env: process.env });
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
  if (process.env.AYAHSPRING_TEST_APPLY_READY !== 'yes') return fail('Not started: the environment variable AYAHSPRING_TEST_APPLY_READY is not "yes".');
  if (!password || !Object.values(databaseUrlChecks(value)).every(Boolean)) return fail('Not started: the database URL or password secret is missing, or does not name the test project.');
  if (!trustedCaReady()) return fail('Not started: the pinned public Supabase CA is missing, changed or outside its validity period.');
  const problem = localChainProblem();
  if (problem) return fail(`Not started: ${problem}.`);
  const names = localMigrations();
  const applied = names.slice(0, APPLIED_COUNT); const pending = names.slice(APPLIED_COUNT);
  for (const name of pending) {
    if (unsafeInsideTransaction(readFileSync(`${migrationsDir}/${name}`, 'utf8'))) return fail(`Not started: ${name} has a statement that cannot be rehearsed inside a transaction.`);
  }
  let expected; let facts;
  try {
    expected = JSON.parse(readFileSync(process.env.AYAHSPRING_EXPECTED_PRIVILEGES || '', 'utf8'));
    if (expected.migrations !== names.length || expected.last !== names.at(-1) || !Array.isArray(expected.privileges) || expected.privileges.length < 1000 || !Array.isArray(expected.defaults)) throw new Error('shape');
  } catch { return fail('Not started: the reference list of privileges (scripts/api-role-privileges.mjs --write) is missing or was not built from this chain.'); }
  try { facts = expectedFacts(); }
  catch { return fail('Not started: the expected lines (scripts/hosted-migration-375.facts.json) are missing or not in the shape this step reads.'); }

  const { Client } = await import('pg');
  const target = verifiedTlsUrl(value, password);
  const parsed = new URL(target);
  const client = new Client({ host: parsed.hostname, port: Number(parsed.port), database: 'postgres',
    user: decodeURIComponent(parsed.username), password, connectionTimeoutMillis: 10000,
    ssl: { ca: readFileSync(caPath, 'utf8'), rejectUnauthorized: true, servername: parsed.hostname } });
  try {
    await client.connect();
    const result = await plan375({ client, runCli: cli, target, applied, pending, expected, facts,
      readSql: (name) => readFileSync(`${migrationsDir}/${name}`, 'utf8') });
    (result.ok ? console.log : console.error)(result.message);
    if (!result.ok) process.exitCode = 1;
  } catch {
    fail('Not applied: the database could not be reached, or a check could not be completed.');
  } finally { await client.end().catch(() => {}); }
}

// `--write-facts`: build the expected lines from the migrations, in a local
// engine, and write them beside this file. Touches no hosted database.
async function writeFacts() {
  const { writeFileSync } = await import('node:fs');
  const before = await factsOfTested(APPLIED_COUNT); const after = await factsOfTested(APPLIED_COUNT + PENDING.length);
  writeFileSync(factsPath, `${JSON.stringify({ before, after }, null, 2)}\n`);
  console.log(`wrote ${factsPath}: ${before.length} lines before, ${after.length} after`);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await (process.argv.includes('--write-facts') ? writeFacts() : main());
