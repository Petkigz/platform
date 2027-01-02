// The sixteenth, separately approved step for the AyahSpring test project:
// the one migration that follows the 376,
// `20261281170000_a_rating_counts_while_its_words_wait.sql` (the 377th). It
// was written on 2026-11-29 after the owner's "Go with your recommendation for
// item 7" (docs/remaining.md: a learner's rating waits with their words),
// under the standing "write the job .and continue"; the environment's
// reviewer still has to approve the run itself, and this job cannot start
// until the step before it (376) has run.
//
// What the migration does. `course_review_summary()` counts a learner's
// review that is `visible` or `pending`, where it counted only `visible`: a
// rating counts from the moment it is given, and only the words wait for
// staff. The function is replaced where it stands: the same argument, the
// same answer, the same owner and the same callers. Three descriptions (of
// the function, of the table and of the column that holds the state) are
// written again to say so. It changes no table, column, index, policy,
// trigger or grant, and writes no row.
//
// The project may hold accounts and courses (the site is deployed), as for
// the steps before this one. What stands in place of "an empty project": the
// migration writes no row, and this job insists on seeing that in a rehearsal
// on the hosted database before it applies anything. It does change what a
// course page shows, and that is the point of it: the job says how many
// ratings whose words wait begin to be counted.
//
// The order of this step and the application. The application asks the same
// question of the function before and after. What changes is one sentence: a
// learner whose words wait is told "Your rating is counted", which is true
// only once this step has run. `learning.reviews` was off on the hosted
// project, and it held no review, when this was written: nobody can be shown
// that sentence until the switch is on. The switch should not be turned on
// before this step has run.
//
// This is NOT a general migration runner. It starts only when all of these
// hold, and says which one did not:
//
//   * the local files are the 376 already applied (same bytes as when this
//     was written) followed by exactly the one reviewed here (same bytes);
//   * the hosted history is exactly those 376, in order;
//   * the part of the schema the migration touches or relies on is, on the
//     hosted database, line for line what the database the suites run on
//     holds after the same 376 (the function with the same body, no other
//     function of its name, the three descriptions, the policy that decides
//     who reads a review, and the trigger on the table);
//   * on the hosted database the function, as it is, counts exactly the
//     reviews that are `visible`;
//   * a rehearsal on the hosted database itself, inside one transaction that
//     is then rolled back, runs the migration to the end; leaves that part of
//     the schema line for line what the tested database holds after all 377;
//     leaves every learner's review exactly as it was; has the function, run
//     there over the reviews that are there, count exactly those that are
//     not withdrawn; AND leaves `anon` and `authenticated` with exactly the
//     privileges they hold in the database the suites run on;
//   * nothing of the rehearsal is left afterwards;
//   * the CLI's own dry-run names exactly the one.
//
// After the CLI applies it, the history, the same lines, what the function
// counts and the privileges are read again.
//
// What "line for line" compares: whether the function is there and, if so,
// whether it runs with its owner's rights, its settings, what it returns, its
// arguments as the database prints them, and a digest of its body exactly as
// the migration wrote it; every function in `public` that has the name; a
// digest of each of the three descriptions; for each policy on the table its
// name, what it is for, who it is for and a digest of its condition; and for
// each trigger on the table its name, timing, whether it is on, and the
// function it runs. The expected lines are in
// scripts/hosted-migration-377.facts.json, and the test builds them again
// from the real migrations in a local engine.
//
// What it cannot do: stop somebody else changing the database between two of
// its checks; undo a migration the CLI has committed; or prove what the
// request server answers or what a course page shows. No review is written
// by this job and no page is read. The migration takes no lock on any table:
// a visitor who asks for a course's ratings while it is rehearsed or applied
// is answered by the function as it was, or as it is. A run that finds all
// 377 already recorded applies nothing and only repeats the comparison.
//
// The fifteen steps before it are left as they were. This file borrows their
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
const factsPath = fileURLToPath(new URL('./hosted-migration-377.facts.json', import.meta.url));

export const APPLIED_COUNT = 376;
// The 376 files this step starts from, as they are in this repository.
export const APPLIED_HASH = 'cecd52b06788fc6165a70dabc18c50618dc53a0462e64e047b603c40234295c1';
export const PENDING = ['20261281170000_a_rating_counts_while_its_words_wait.sql'];
// The one as it was when it was reviewed for this step.
export const PENDING_HASH = '38329e6ee09655599714b9807ae2546d76e444bcfd29646c5e260ad9d4ba7cd7';

// Null when the local files are the reviewed chain; otherwise why not.
export function localChainProblem(names = localMigrations(), hashOf = chainHash) {
  const applied = names.slice(0, APPLIED_COUNT); const pending = names.slice(APPLIED_COUNT);
  if (applied.length !== APPLIED_COUNT || hashOf(applied) !== APPLIED_HASH) return 'the first 376 local files are not the ones this step was reviewed against';
  if (pending.length !== PENDING.length || pending.some((name, i) => name !== PENDING[i])) return 'the local files after the 376 are not exactly the one reviewed';
  if (hashOf(pending) !== PENDING_HASH) return 'the migration has changed since it was reviewed';
  return null;
}

// The one function, by its name and by its argument list. The migration
// replaces it where it stands, so the list is the same before and after.
export const NAME = 'course_review_summary';
export const REPLACED = 'course_review_summary(uuid)';
// The table the function reads. The migration leaves its policies and its
// trigger alone, and what it promises depends on one of them: it is the
// policy that keeps words that wait from everybody but their writer and
// staff, while the rating beside them is counted.
const TABLE = 'course_reviews';

// The part of the schema the migration touches or relies on, one line for
// each thing. Nothing here is a row of anybody's data, and nothing is written.
export const FACTS = `
select 'function|${REPLACED}|' || coalesce((
         select 'definer=' || p.prosecdef::text || '|settings=' || coalesce(array_to_string(p.proconfig, ','), '') || '|returns=' || pg_get_function_result(p.oid)
                || '|arguments=' || pg_get_function_arguments(p.oid) || '|body=' || md5(p.prosrc)
           from pg_proc p where p.oid = to_regprocedure('public.${REPLACED}')), 'absent') as line
union all
select 'named|' || p.proname || '|' || pg_get_function_identity_arguments(p.oid)
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = '${NAME}'
union all
select 'described|function|' || coalesce(md5(obj_description(to_regprocedure('public.${REPLACED}'), 'pg_proc')), 'nothing')
union all
select 'described|table|' || coalesce(md5(obj_description('public.${TABLE}'::regclass, 'pg_class')), 'nothing')
union all
select 'described|column|' || a.attname || '|' || coalesce(md5(col_description(a.attrelid, a.attnum)), 'nothing')
  from pg_attribute a where a.attrelid = 'public.${TABLE}'::regclass and a.attname = 'visibility_state'
union all
select 'policy|' || c.relname || '|' || pol.polname || '|for=' || pol.polcmd::text || '|permissive=' || pol.polpermissive::text
       || '|to=' || coalesce((select string_agg(r.rolname, ',' order by r.rolname) from pg_roles r where r.oid = any (pol.polroles)), 'public')
       || '|using=' || coalesce(md5(pg_get_expr(pol.polqual, pol.polrelid)), 'nothing') || '|check=' || coalesce(md5(pg_get_expr(pol.polwithcheck, pol.polrelid)), 'nothing')
  from pg_policy pol join pg_class c on c.oid = pol.polrelid
 where c.relnamespace = 'public'::regnamespace and c.relname = '${TABLE}'
union all
select 'secured|' || c.relname || '|rows=' || c.relrowsecurity::text || '|forced=' || c.relforcerowsecurity::text
  from pg_class c where c.oid = 'public.${TABLE}'::regclass
union all
select 'trigger|' || c.relname || '|' || t.tgname || '|on=' || t.tgenabled::text || '|when=' || t.tgtype::text || '|runs=' || p.proname
  from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_proc p on p.oid = t.tgfoid
 where not t.tgisinternal and c.relnamespace = 'public'::regnamespace and c.relname = '${TABLE}'
order by 1`;

// What the migration must leave alone: every learner's review, with a mark
// that changes if any of them, its state, its rating or its clock does. And
// what it is for: `counted` is what the function in place answers, added up
// over every course that has a review. Before, that is the reviews that are
// visible; with the migration, those that are not withdrawn.
const STATE = `select current_database() as database, current_user::text as actor,
  (select count(*) from public.${TABLE})::int as reviews,
  (select count(*) from public.${TABLE} where visibility_state = 'pending')::int as waiting,
  (select count(*) from public.${TABLE} where visibility_state = 'withdrawn')::int as withdrawn,
  (select coalesce(sum(s.review_count), 0) from (select distinct course_id from public.${TABLE}) c cross join lateral public.${NAME}(c.course_id) s)::int as counted,
  (select coalesce(md5(string_agg(x.id::text || '|' || x.visibility_state || '|' || x.rating::text || '|' || x.updated_at::text, ',' order by x.id)), 'none') from public.${TABLE} x) as rows_mark`;

const linesOf = async (client, sql) => (await client.query(sql)).rows.map((r) => r.line);

export async function inspect(client) {
  await client.query('begin read only');
  try {
    const { rows: [row] } = await client.query(STATE);
    const history = (await client.query('select version, name from supabase_migrations.schema_migrations order by version')).rows;
    return { row, history, facts: await linesOf(client, FACTS) };
  } finally { await client.query('rollback'); }
}

// The expected lines, before and after: built from the real migrations in a
// local engine (`node scripts/hosted-migration-377.mjs --write-facts`), kept in
// the repository so they are reviewed with the step, and built again by the
// test, which fails if they are not what the migrations make.
export function expectedFacts(path = factsPath) {
  const read = JSON.parse(readFileSync(path, 'utf8'));
  for (const key of ['before', 'after']) {
    if (!Array.isArray(read[key]) || read[key].length < 7 || read[key].some((line) => typeof line !== 'string')) throw new Error('shape');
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
// are names of functions, arguments and triggers, and digests; no row of data.
// A line is shown whole (the longest expected one is under 300 characters):
// what differs between two argument lists is often at the end, a default or
// the digest of the body, and a line cut short would show two that look alike.
export function factProblems(expected, actual) {
  const { missing, extra } = difference(expected, actual);
  const show = (list) => list.slice(0, 20).map((line) => line.slice(0, 900)).join('\n    ') + (list.length > 20 ? `\n    … and ${list.length - 20} more` : '');
  const out = [];
  if (missing.length) out.push(`${missing.length} expected and not found:\n    ${show(missing)}`);
  if (extra.length) out.push(`${extra.length} found and not expected:\n    ${show(extra)}`);
  return out;
}
const same = (expected, actual) => factProblems(expected, actual).length === 0;

const sameRows = (a, b) => ['reviews', 'waiting', 'withdrawn'].every((key) => Number(a[key]) === Number(b[key])) && a.rows_mark === b.rows_mark;
// What the function answers, against what each rule says it should.
const countsVisible = (row) => Number(row.counted) === Number(row.reviews) - Number(row.waiting) - Number(row.withdrawn);
const countsAllButWithdrawn = (row) => Number(row.counted) === Number(row.reviews) - Number(row.withdrawn);
const untouched = (state, applied, expected) => state.row.database === 'postgres' && state.row.actor === 'postgres'
  && same(expected.before, state.facts) && historyMatches(state.history, applied);
const counted = (row) => `${row.reviews} learners' reviews (${row.waiting} with words waiting for staff, ${row.withdrawn} withdrawn), of which the function counts ${row.counted}`;

// The database's own words about our own SQL: an SQLSTATE and one line. Never
// used for connection failures, whose text can name the host.
function databaseError(error) {
  const code = typeof error?.code === 'string' && /^[0-9A-Z]{5}$/.test(error.code) ? error.code : null;
  if (!code) return 'no database error code (connection or driver failure)';
  return `SQLSTATE ${code}: ${String(error.message ?? '').split('\n')[0].slice(0, 300)}`;
}

// The migration in one transaction on the real database, then rolled back.
// Returns what it left, what the function then counted over the reviews that
// are there, and what the two roles would hold afterwards.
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
      // Still inside the transaction: what the migration made.
      const { rows: [row] } = await client.query(STATE);
      return { ok: true, row, facts: await linesOf(client, FACTS), privileges: await linesOf(client, PRIVILEGES), defaults: await linesOf(client, DEFAULTS) };
    } catch (error) { return { ok: false, message: `Rehearsal ran the migration, but what it left could not be read. ${databaseError(error)}` }; }
  } finally { await client.query('rollback'); }
}

const PROVES = 'This does not prove what the request server answers or what a course page shows: no review was written and no page was read.';
const THINGS = 'the function, every function of its name, the three descriptions, the policy and the trigger on the table';
// How many ratings the step brings into the numbers: those whose words wait.
const begins = (row) => (Number(row.waiting) === 0
  ? 'no review has words waiting, so no number on any course page moves'
  : `${row.waiting} ${Number(row.waiting) === 1 ? 'rating whose words wait is' : 'ratings whose words wait are'} counted from now, and the numbers on the course pages they belong to move`);

// Inputs are injectable for isolated tests; the real run uses the verified
// client and CLI below. Raw CLI output is never returned.
export async function plan377({ client, runCli, target, applied, pending, expected, facts, readSql, log = console.log }) {
  let applyStarted = false;
  const all = [...applied, ...pending];
  const differs = (lines, wanted) => factProblems(wanted, lines).join('\n  ');
  try {
    const before = await inspect(client);
    if (before.row.database !== 'postgres' || before.row.actor !== 'postgres') return { ok: false, message: 'Not started: not connected to the postgres database as postgres.' };
    if (historyMatches(before.history, all)) {
      if (!same(facts.after, before.facts)) return { ok: false, message: `Nothing applied: all ${all.length} migrations are already recorded, but what the last one makes is not as the tested database has it:\n  ${differs(before.facts, facts.after)}\nStop and investigate.` };
      if (!countsAllButWithdrawn(before.row)) return { ok: false, message: `Nothing applied: all ${all.length} migrations are already recorded, but the function does not count every review that is not withdrawn (${counted(before.row)}). Stop and investigate.` };
      const problems = privilegeProblems(expected, await readPrivileges(client));
      if (problems.length) return { ok: false, message: `Nothing applied: all ${all.length} migrations are already recorded. The API roles do not hold what the tested database gives them:\n  ${problems.join('\n  ')}` };
      return { ok: true, message: `Nothing applied: all ${all.length} migrations are already recorded; ${THINGS} are line for line those of the tested database; ${counted(before.row)}, which is every one that is not withdrawn; and anon and authenticated hold exactly the ${expected.privileges.length} privileges of the tested database.` };
    }
    if (!historyMatches(before.history, applied)) return { ok: false, message: `Not started: the hosted history is not exactly the ${applied.length} migrations expected (it records ${before.history.length}). The step before this one has to have run. Compare history and schema by hand; do not retry.` };
    if (!untouched(before, applied, facts)) return { ok: false, message: `Not started: the part of the schema this migration touches or relies on is not, on the hosted database, what the tested database holds after the same ${applied.length}:\n  ${differs(before.facts, facts.before)}\nEither somebody has changed the function, a description, a policy or a trigger by hand, or part of this step is already there; compare it with the migrations.` };
    if (!countsVisible(before.row)) return { ok: false, message: `Not started: the function on the hosted database does not count exactly the reviews that are visible (${counted(before.row)}), though its body is the one expected. Stop and investigate.` };
    log(`Hosted history is exactly the ${applied.length} expected; the function to be replaced is line for line that of the tested database, there is no other function of its name, and the three descriptions, the policy and the trigger on the table are the same; ${counted(before.row)}, which is every one that is visible.`);

    const trial = await rehearse(client, pending, readSql);
    if (!trial.ok) return { ok: false, message: `Not applied. ${trial.message}\nThe rehearsal's transaction was rolled back.` };
    const afterTrial = await inspect(client);
    if (!untouched(afterTrial, applied, facts) || !sameRows(afterTrial.row, before.row) || Number(afterTrial.row.counted) !== Number(before.row.counted)) return { ok: false, message: 'Not applied: after the rehearsal was rolled back the database is not as it was. Stop and inspect it.' };
    if (!same(facts.after, trial.facts)) return { ok: false, message: `Not applied. In rehearsal the migration did not leave what the tested database holds after all ${all.length}:\n  ${differs(trial.facts, facts.after)}\nNothing was changed.` };
    if (!sameRows(trial.row, before.row)) return { ok: false, message: `Not applied. In rehearsal the migration changed a row it is meant to leave alone (${counted(trial.row)} where there were ${counted(before.row)}, or what one of them holds). Nothing was changed.` };
    if (!countsAllButWithdrawn(trial.row)) return { ok: false, message: `Not applied. In rehearsal the function did not count every review that is not withdrawn (${counted(trial.row)}). Nothing was changed.` };
    const trialProblems = privilegeProblems(expected, trial);
    if (trialProblems.length) return { ok: false, message: `Not applied. The migration ran in rehearsal, but would not leave the API roles as the tested database has them:\n  ${trialProblems.join('\n  ')}` };
    log(`Rehearsal on the hosted database: the migration ran inside one transaction and was rolled back; with it, ${THINGS} were line for line those of the tested database, every learner's review was as before, and the function counted ${trial.row.counted} of the ${trial.row.reviews}, which is every one that is not withdrawn; anon and authenticated would hold exactly the ${expected.privileges.length} privileges of the tested database; and nothing of the rehearsal is left.`);

    const dry = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--dry-run']);
    if (dry.code !== 0) return { ok: false, message: `Not applied: the CLI dry-run failed. Possible categories: ${failureCategories(dry.output).join('; ') || 'Unclassified CLI failure'}.` };
    if (!pendingMatchesLocal(extractMigrationNames(dry.output), pending)) return { ok: false, message: 'Not applied: the CLI dry-run does not name exactly the one reviewed migration.' };
    // Somebody else could still change the database after this check.
    const recheck = await inspect(client);
    if (!untouched(recheck, applied, facts)) return { ok: false, message: 'Not applied: the database changed during the checks.' };
    log('CLI dry-run names exactly the one. Applying.');

    applyStarted = true;
    const apply = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--yes']);
    const after = await inspect(client);
    if (apply.code !== 0) {
      return { ok: false, message: `The CLI reported a failure while applying. Possible categories: ${failureCategories(apply.output).join('; ') || 'Unclassified CLI failure'}. The history now records ${after.history.length} migrations. Stop; compare history and schema before anything else. Run again: this job applies only if the history is still exactly the first ${applied.length} and the function is as it was, and with all ${all.length} recorded it only repeats the comparison.` };
    }
    if (!historyMatches(after.history, all)) return { ok: false, message: `The CLI reported success, but the history records ${after.history.length} migrations and is not the ${all.length} expected. Stop and investigate.` };
    if (!same(facts.after, after.facts)) return { ok: false, message: `All ${all.length} migrations are recorded, but what the last one makes is not as the tested database has it:\n  ${differs(after.facts, facts.after)}\nStop and investigate.` };
    if (!countsAllButWithdrawn(after.row)) return { ok: false, message: `All ${all.length} migrations are recorded, but the function does not count every review that is not withdrawn (${counted(after.row)}). Stop and investigate.` };
    const problems = privilegeProblems(expected, await readPrivileges(client));
    if (problems.length) return { ok: false, message: `All ${all.length} migrations are recorded, but the API roles do not hold what the tested database gives them:\n  ${problems.join('\n  ')}` };
    // A review written or decided between the two readings is not the migration's doing, and is not a fault: said, not refused.
    const quiet = sameRows(after.row, before.row);
    return { ok: true, message: `Applied. The history records all ${all.length} migrations in order; ${THINGS} are line for line those of the tested database; ${quiet ? `${counted(after.row)}, each review as before` : `the learners' reviews are NOT as they were before the apply (${counted(after.row)} where there were ${counted(before.row)}, or what one of them holds): somebody used the site meanwhile, which the migration cannot have done, and it is worth a look`}; ${begins(after.row)}; and anon and authenticated hold exactly the ${expected.privileges.length} privileges of the tested database. ${PROVES}` };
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
  catch { return fail('Not started: the expected lines (scripts/hosted-migration-377.facts.json) are missing or not in the shape this step reads.'); }

  const { Client } = await import('pg');
  const target = verifiedTlsUrl(value, password);
  const parsed = new URL(target);
  const client = new Client({ host: parsed.hostname, port: Number(parsed.port), database: 'postgres',
    user: decodeURIComponent(parsed.username), password, connectionTimeoutMillis: 10000,
    ssl: { ca: readFileSync(caPath, 'utf8'), rejectUnauthorized: true, servername: parsed.hostname } });
  try {
    await client.connect();
    const result = await plan377({ client, runCli: cli, target, applied, pending, expected, facts,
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
