// The thirteenth, separately approved step for the AyahSpring test project:
// the one migration that follows the 372,
// `20261281166000_course_address_in_its_own_letters.sql`. It was written on
// 2026-11-29 after the owner's "write the job .and continue"; the
// environment's reviewer still has to approve the run itself, and this job
// cannot start until the step before it (372) has run.
//
// What that migration does: it replaces one check, the one on `courses.slug`,
// so that the last part of a course's address can be written in the letters
// of its title (the owner's decision of 2026-11-29: a course whose title is
// not in Latin letters stays in its own language). The old check took `a-z`,
// `0-9` and single hyphens. The new one takes those as before, takes the
// letters of any other script, and refuses what cannot be seen or turns text
// round. It changes no row, no function, no policy and no privilege, and
// every address the old check took, the new one takes.
//
// The project may hold accounts and courses (the site is deployed), as for
// the three steps before this one. What stands in place of "an empty
// project": the migration writes no row, and this job insists on seeing that
// in a rehearsal on the hosted database before it applies anything.
//
// This is NOT a general migration runner. It starts only when all of these
// hold, and says which one did not:
//
//   * the local files are the 372 already applied (same bytes as when this
//     was written) followed by exactly the one reviewed here (same bytes);
//   * the hosted history is exactly those 372, in order;
//   * the check on `courses.slug` is the old one, the only check on that
//     column, and behaves as the old one: asked directly (its own expression,
//     read from the catalogue and evaluated on sample addresses, with nothing
//     written), it takes plain addresses, refuses addresses in other letters
//     and refuses what must never be an address;
//   * a rehearsal on the hosted database itself, inside one transaction that
//     is then rolled back, runs to the end (which it cannot if any course
//     there has an address the new check refuses); leaves the new check as
//     the only one on the column, taking plain addresses AND addresses in
//     other letters and still refusing what must never be one; leaves the
//     three other addresses (a learning path, a teacher's page, a policy)
//     with the Latin pattern; leaves every course, its address and its title
//     exactly as it was; AND leaves `anon` and `authenticated` with exactly
//     the privileges they hold in the database the suites run on;
//   * nothing of the rehearsal is left afterwards;
//   * the CLI's own dry-run names exactly the one.
//
// After the CLI applies it, the history, the same facts and the privileges
// are read again, and the check is asked the same questions again.
//
// Why the check is asked and not only read: what a regular expression means
// is decided by the engine that runs it, and the hosted engine is not the one
// the suites run on. The questions are the proof that on the hosted database
// the list of refused characters means what it means in the tests.
//
// What it cannot do: stop somebody else changing the database between two of
// its checks, undo a migration the CLI has committed (the earlier check is in
// migration 20261016000300 and can be put back by hand if no course has an
// address in other letters by then), or prove anything about Auth, PostgREST
// or the application: no course is made, through the API or otherwise. While
// the rehearsal's transaction is open, and again while the migration is
// applied, nobody else can read or write `courses` (a second or two each
// time; the rehearsal gives up after fifteen seconds of waiting for others).
// A run that finds all 373 already recorded applies nothing and only repeats
// the comparison.
//
// The twelve steps before it are left as they were. This file borrows their
// checks and none of their decisions.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { databaseUrlChecks, verifiedTlsUrl, trustedCaReady, extractMigrationNames, pendingMatchesLocal, failureCategories } from './hosted-migration-dry-run.mjs';
import { historyMatches } from './hosted-migration-apply.mjs';
import { chainHash, privilegeProblems, readPrivileges, unsafeInsideTransaction } from './hosted-migration-advance.mjs';
import { PRIVILEGES, DEFAULTS, localMigrations } from './api-role-privileges.mjs';

const migrationsDir = fileURLToPath(new URL('../supabase/migrations/', import.meta.url));
const caPath = fileURLToPath(new URL('../certs/supabase-prod-ca-2021.crt', import.meta.url));

export const APPLIED_COUNT = 372;
// The 372 files this step starts from, as they are in this repository.
export const APPLIED_HASH = '69eba38bda030c2617dd30b6b351f718f213d5ad43bd0f0415e5f902df7571a9';
export const PENDING = ['20261281166000_course_address_in_its_own_letters.sql'];
// The one as it was when it was reviewed for this step.
export const PENDING_HASH = '8628009c11f06cbdfaed4429c1aa9f96593e1988f2e850023ed1e3cf5a202253';

// Null when the local files are the reviewed chain; otherwise why not.
export function localChainProblem(names = localMigrations(), hashOf = chainHash) {
  const applied = names.slice(0, APPLIED_COUNT); const pending = names.slice(APPLIED_COUNT);
  if (applied.length !== APPLIED_COUNT || hashOf(applied) !== APPLIED_HASH) return 'the first 372 local files are not the ones this step was reviewed against';
  if (pending.length !== PENDING.length || pending.some((name, i) => name !== PENDING[i])) return 'the local files after the 372 are not exactly the one reviewed';
  if (hashOf(pending) !== PENDING_HASH) return 'the migration has changed since it was reviewed';
  return null;
}

// The pattern every address had to match until this step, and that three
// other addresses still have to.
const LATIN = '^[a-z0-9]+(-[a-z0-9]+)*$';
// The old check, as the catalogue prints it.
export const OLD_DEFINITION = `CHECK ((slug ~ '${LATIN}'::text))`;
// The three things the new check says, as the catalogue prints them. The
// third is the list of refused characters, character for character as in the
// migration (the test compares the two).
export const REFUSED = String.raw`[\u0001-\u002c\u002e\u002f\u003a-\u0060\u007b-\u00a0\u00ad\u034f\u061c\u115f\u1160\u1680\u17b4\u17b5\u180b-\u180f\u2000-\u200b\u200e\u200f\u2028-\u202f\u205f-\u206f\u3000\u3164\ue000-\uf8ff\ufe00-\ufe0f\ufeff\uffa0\ufff0-\uffff\U000e0000-\U000e0fff]`;
const NEW_PARTS = [`(slug <> ''::text)`, `(slug !~ '^-|-$|--'::text)`, `(slug !~ '${REFUSED}'::text)`];

// 'old', 'new', or what else was found. Read from the definition's text; the
// questions below are what says how it behaves.
export function shapeOf(definition) {
  if (typeof definition !== 'string' || definition === '') return 'missing';
  if (definition === OLD_DEFINITION) return 'old';
  if (definition === `CHECK ((${NEW_PARTS.join(' AND ')}))`) return 'new';
  return 'neither the old check nor the new one';
}

// What the migration changes, read: the check of that name on the column
// (how many there are, its definition, its own expression, its comment), how
// many checks of any name mention the column, and how many of the other
// addresses still carry the Latin pattern (3 before and after). And what it
// must leave alone: every course, with a mark that changes if any course's
// address or title does.
const ON_COURSES = `c.conrelid = 'public.courses'::regclass and c.contype = 'c'`;
const NAMED = `${ON_COURSES} and c.conname = 'courses_slug_check'`;
const STATE = `select current_database() as database, current_user::text as actor,
  (select count(*) from pg_constraint c where ${NAMED})::int as named,
  (select count(*) from pg_constraint c where ${ON_COURSES} and pg_get_constraintdef(c.oid) ~ '[^a-z_]slug[^a-z_]')::int as on_slug,
  (select min(pg_get_constraintdef(c.oid)) from pg_constraint c where ${NAMED}) as definition,
  (select min(pg_get_expr(c.conbin, c.conrelid)) from pg_constraint c where ${NAMED}) as expression,
  (select coalesce(min(obj_description(c.oid, 'pg_constraint')), '') from pg_constraint c where ${NAMED}) as said,
  (select count(*) from pg_constraint c where c.connamespace = 'public'::regnamespace and c.contype = 'c' and c.conrelid <> 'public.courses'::regclass and position('${LATIN}' in pg_get_constraintdef(c.oid)) > 0)::int as others,
  (select count(*) from public.courses)::int as courses,
  (select count(*) from public.courses where slug !~ '${LATIN}')::int as own_letters,
  (select coalesce(md5(string_agg(c.id::text || '|' || c.slug || '|' || c.title, ',' order by c.id)), 'none') from public.courses c) as courses_mark`;

// The addresses the check is asked about. Each has a name that can be printed
// in a log; the address itself is sent to the database with every character
// outside plain ASCII written as its code, so nothing between here and there
// can change it.
export const SAMPLES = {
  // Taken before and after.
  plain: [['one letter', 'a'], ['one digit', '0'], ['words', 'tajwid-for-beginners'], ['nobody chose', 'course-3f9a2c1b0d']],
  // Refused before, taken after.
  letters: [
    ['Arabic', 'مقدمة-في-التجويد'], ['Bengali', 'তাজবিদ-পরিচিতি'], ['Chinese', '泰吉威德入门'], ['Tamil', 'தஜ்வீத்-அறிமுகம்'],
    ['Cyrillic', 'таджвид-1'], ['Persian with its joiner', 'می\u200cخواهم'], ['Latin and Arabic', 'tajweed-مقدمة'],
    ['Latin with a dotless i', 'baslangıc'], ['beyond the first plane', '\u{20000}-\u{20001}'],
  ],
  // Refused before and after.
  never: [
    ['empty', ''], ['hyphen first', '-a'], ['hyphen last', 'a-'], ['two hyphens', 'a--b'], ['a capital', 'Tajwid'], ['a space', 'a b'],
    ['a stroke', 'a/b'], ['a percent sign', 'a%b'], ['a full stop', 'a.b'], ['an underscore', 'a_b'], ['a tab', 'a\tb'],
    ['a no-break space', 'a\u00a0b'], ['a soft hyphen', 'a\u00adb'], ['a zero-width space', 'a\u200bb'], ['a left-to-right mark', 'a\u200eb'],
    ['a right-to-left override', 'a\u202eb'], ['an Arabic letter mark', 'a\u061cb'], ['a byte-order mark', 'a\ufeffb'],
    ['a variation selector', 'a\ufe0fb'], ['a private-use character', 'a\ue000b'], ['a tag character', 'a\u{e0041}b'],
    ['an ideographic space', 'a\u3000b'], ['Arabic, hyphen last', 'مقدمة-'], ['Arabic, two hyphens', 'مقدمة--في'], ['Arabic with an override', 'مقدمة\u202eتجويد'],
  ],
};

// A string as PostgreSQL reads it, in plain ASCII.
export function literal(text) {
  let out = '';
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (code >= 0x20 && code < 0x7f && ch !== '\'' && ch !== '\\') out += ch;
    else out += code > 0xffff ? `\\U${code.toString(16).padStart(8, '0')}` : `\\u${code.toString(16).padStart(4, '0')}`;
  }
  return `E'${out}'`;
}

const sqlState = (error) => (typeof error?.code === 'string' && /^[0-9A-Z]{5}$/.test(error.code) ? `SQLSTATE ${error.code}` : 'no database error code');

// The check itself, asked. Its expression is read from the catalogue and
// evaluated on the samples: nothing is inserted, so no trigger, policy or
// other constraint can answer in its place. `plain` is 'taken' when every
// plain address is; `letters` is 'refused' before the migration and 'taken'
// after it; `never` is 'refused' when every address that must never be one
// is. Anything else is said in full. Call it inside a transaction.
export async function addressQuestions(client, expression) {
  const groups = Object.keys(SAMPLES);
  const notAsked = (why) => Object.fromEntries(groups.map((group) => [group, `not asked (${why})`]));
  if (typeof expression !== 'string' || expression === '') return notAsked('there is no check of that name');
  // The expression is the database's own, and it is run inside a transaction
  // that is rolled back. Still: one expression about `slug`, and nothing else.
  if (expression.length > 4000 || expression.includes(';') || !/\bslug\b/.test(expression)) return notAsked('the check is not one this step knows how to ask');
  const rows = groups.flatMap((group) => SAMPLES[group].map(([, slug], i) => `('${group}', ${i}, ${literal(slug)})`));
  let answers;
  await client.query('savepoint address_probe');
  try {
    answers = (await client.query(`select s.g, s.n, (${expression}) as taken from (values ${rows.join(', ')}) as s(g, n, slug) order by s.g, s.n`)).rows;
  } catch (error) {
    return notAsked(sqlState(error));
  } finally { await client.query('rollback to savepoint address_probe'); }
  const out = {};
  for (const group of groups) {
    const mine = answers.filter((row) => row.g === group);
    if (mine.length !== SAMPLES[group].length) { out[group] = 'not asked (the answer was not one line for each address)'; continue; }
    const named = (taken) => mine.filter((row) => (row.taken === true) === taken).map((row) => SAMPLES[group][Number(row.n)][0]);
    const taken = named(true); const refused = named(false);
    if (refused.length === 0) out[group] = 'taken';
    else if (taken.length === 0) out[group] = 'refused';
    else out[group] = taken.length <= refused.length ? `mixed (taken: ${taken.join(', ')})` : `mixed (refused: ${refused.join(', ')})`;
  }
  return out;
}

export async function inspect(client) {
  await client.query('begin read only');
  try {
    const { rows: [row] } = await client.query(STATE);
    const history = (await client.query('select version, name from supabase_migrations.schema_migrations order by version')).rows;
    const questions = await addressQuestions(client, row.expression);
    return { row, history, questions };
  } finally { await client.query('rollback'); }
}

const one = (row) => Number(row.named) === 1 && Number(row.on_slug) === 1 && Number(row.others) === 3;
// As this step must find it.
const asBefore = (row, questions) => one(row) && shapeOf(row.definition) === 'old' && Number(row.own_letters) === 0
  && questions.plain === 'taken' && questions.letters === 'refused' && questions.never === 'refused';
// As the migration must leave it.
const inPlace = (row, questions) => one(row) && shapeOf(row.definition) === 'new' && /own script/.test(String(row.said ?? ''))
  && questions.plain === 'taken' && questions.letters === 'taken' && questions.never === 'refused';
const sameRows = (a, b) => Number(a.courses) === Number(b.courses) && a.courses_mark === b.courses_mark;
const untouched = (state, applied) => state.row.database === 'postgres' && state.row.actor === 'postgres'
  && asBefore(state.row, state.questions) && historyMatches(state.history, applied);
const counts = (row) => {
  const shape = shapeOf(row.definition);
  return `the check named courses_slug_check is ${shape === 'old' || shape === 'new' ? `the ${shape} one` : shape}, ${row.on_slug} check on that column where 1 is expected, ${row.others} of the 3 other addresses with the Latin pattern, ${row.own_letters} of ${row.courses} courses at an address in other letters`;
};
const told = (questions) => `asked itself, the check finds plain addresses ${questions.plain}, addresses in other letters ${questions.letters}, and what must never be an address ${questions.never}`;

// The database's own words about our own SQL: an SQLSTATE and one line. Never
// used for connection failures, whose text can name the host.
function databaseError(error) {
  const code = typeof error?.code === 'string' && /^[0-9A-Z]{5}$/.test(error.code) ? error.code : null;
  if (!code) return 'no database error code (connection or driver failure)';
  return `SQLSTATE ${code}: ${String(error.message ?? '').split('\n')[0].slice(0, 300)}`;
}

// The migration in one transaction on the real database, then rolled back.
// Returns what it left and what the two roles would hold afterwards.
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
      const lines = async (sql) => (await client.query(sql)).rows.map((r) => r.line);
      // Still inside the transaction: the check the migration made, and what it answers.
      const { rows: [row] } = await client.query(STATE);
      const questions = await addressQuestions(client, row.expression);
      return { ok: true, row, questions, privileges: await lines(PRIVILEGES), defaults: await lines(DEFAULTS) };
    } catch (error) { return { ok: false, message: `Rehearsal ran the migration, but what it left could not be read. ${databaseError(error)}` }; }
  } finally { await client.query('rollback'); }
}

// Inputs are injectable for isolated tests; the real run uses the verified
// client and CLI below. Raw CLI output is never returned.
export async function plan373({ client, runCli, target, applied, pending, expected, readSql, log = console.log }) {
  let applyStarted = false;
  const all = [...applied, ...pending];
  try {
    const before = await inspect(client);
    if (before.row.database !== 'postgres' || before.row.actor !== 'postgres') return { ok: false, message: 'Not started: not connected to the postgres database as postgres.' };
    if (historyMatches(before.history, all)) {
      if (!inPlace(before.row, before.questions)) return { ok: false, message: `Nothing applied: all ${all.length} migrations are already recorded, but the check is not as the last one leaves it (${counts(before.row)}; ${told(before.questions)}). Stop and investigate.` };
      const problems = privilegeProblems(expected, await readPrivileges(client));
      if (problems.length) return { ok: false, message: `Nothing applied: all ${all.length} migrations are already recorded. The API roles do not hold what the tested database gives them:\n  ${problems.join('\n  ')}` };
      return { ok: true, message: `Nothing applied: all ${all.length} migrations are already recorded; the check on a course's address takes plain addresses and addresses in other letters and refuses what must never be one; ${before.row.own_letters} of ${before.row.courses} courses are at an address in other letters; and anon and authenticated hold exactly the ${expected.privileges.length} privileges of the tested database.` };
    }
    if (!historyMatches(before.history, applied)) return { ok: false, message: `Not started: the hosted history is not exactly the ${applied.length} migrations expected (it records ${before.history.length}). The step before this one has to have run. Compare history and schema by hand; do not retry.` };
    if (!untouched(before, applied)) return { ok: false, message: `Not started: the database is not as this step expects before it runs (${counts(before.row)}; ${told(before.questions)}). Either somebody has changed the check by hand, or it could not be asked; compare it with the migration.` };
    log(`Hosted history is exactly the ${applied.length} expected; the check on a course's address is the old one and the only one on that column: asked itself, it takes plain addresses, refuses addresses in other letters and refuses what must never be one; ${before.row.courses} courses.`);

    const trial = await rehearse(client, pending, readSql);
    if (!trial.ok) return { ok: false, message: `Not applied. ${trial.message}\nThe rehearsal's transaction was rolled back.` };
    const afterTrial = await inspect(client);
    if (!untouched(afterTrial, applied) || !sameRows(afterTrial.row, before.row)) return { ok: false, message: 'Not applied: after the rehearsal was rolled back the database is not as it was. Stop and inspect it.' };
    if (!inPlace(trial.row, trial.questions)) return { ok: false, message: `Not applied. In rehearsal the migration left this: ${counts(trial.row)}; ${told(trial.questions)}. Nothing was changed.` };
    if (!sameRows(trial.row, before.row)) return { ok: false, message: `Not applied. In rehearsal the migration changed a row it is meant to leave alone: ${trial.row.courses} courses where there were ${before.row.courses}, or a course's address or title. Nothing was changed.` };
    const trialProblems = privilegeProblems(expected, trial);
    if (trialProblems.length) return { ok: false, message: `Not applied. The migration ran in rehearsal, but would not leave the API roles as the tested database has them:\n  ${trialProblems.join('\n  ')}` };
    log(`Rehearsal on the hosted database: the migration ran inside one transaction and was rolled back; with it, the check took plain addresses and addresses in other letters and refused what must never be one, it was the only check on that column, the three other addresses kept the Latin pattern, and all ${before.row.courses} courses, their addresses and their titles were as before; anon and authenticated would hold exactly the ${expected.privileges.length} privileges of the tested database. Nothing was left behind.`);

    const dry = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--dry-run']);
    if (dry.code !== 0) return { ok: false, message: `Not applied: the CLI dry-run failed. Possible categories: ${failureCategories(dry.output).join('; ') || 'Unclassified CLI failure'}.` };
    if (!pendingMatchesLocal(extractMigrationNames(dry.output), pending)) return { ok: false, message: 'Not applied: the CLI dry-run does not name exactly the one reviewed migration.' };
    // Somebody else could still change the database after this check.
    const recheck = await inspect(client);
    if (!untouched(recheck, applied)) return { ok: false, message: 'Not applied: the database changed during the checks.' };
    log('CLI dry-run names exactly the one. Applying.');

    applyStarted = true;
    const apply = await runCli(['db', 'push', `--remote=${target}`, '--skip-vault', '--yes']);
    const after = await inspect(client);
    if (apply.code !== 0) {
      return { ok: false, message: `The CLI reported a failure while applying. Possible categories: ${failureCategories(apply.output).join('; ') || 'Unclassified CLI failure'}. The history now records ${after.history.length} migrations. Stop; compare history and schema before anything else. Run again: this job applies only if the history is still exactly the first ${applied.length} and the check is still the old one, and otherwise only reports.` };
    }
    if (!historyMatches(after.history, all)) return { ok: false, message: `The CLI reported success, but the history records ${after.history.length} migrations and is not the ${all.length} expected. Stop and investigate.` };
    if (!inPlace(after.row, after.questions)) return { ok: false, message: `All ${all.length} migrations are recorded, but the check is not as the last one leaves it (${counts(after.row)}; ${told(after.questions)}). Stop and investigate.` };
    // A course made between the two readings is not this migration's doing, and is not a fault: said, not refused.
    const same = sameRows(after.row, before.row);
    const problems = privilegeProblems(expected, await readPrivileges(client));
    if (problems.length) return { ok: false, message: `All ${all.length} migrations are recorded, but the API roles do not hold what the tested database gives them:\n  ${problems.join('\n  ')}` };
    return { ok: true, message: `Applied. The history records all ${all.length} migrations in order; asked itself, the check on a course's address takes plain addresses and addresses in other letters and refuses what must never be one; it is the only check on that column, and the three other addresses keep the Latin pattern; ${same ? `${after.row.courses} courses, each with its address and title as before` : `the courses are NOT as they were before the apply (${after.row.courses} where there were ${before.row.courses}, or an address or a title changed): the migration writes no row, so somebody made or changed a course meanwhile; look at which`}; anon and authenticated hold exactly the ${expected.privileges.length} privileges of the tested database, with the same ${expected.defaults.length} defaults for new objects. This does not prove Auth, PostgREST or the application: no course was made, and none has been made at such an address from the site.` };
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
  let expected;
  try {
    expected = JSON.parse(readFileSync(process.env.AYAHSPRING_EXPECTED_PRIVILEGES || '', 'utf8'));
    if (expected.migrations !== names.length || expected.last !== names.at(-1) || !Array.isArray(expected.privileges) || expected.privileges.length < 1000 || !Array.isArray(expected.defaults)) throw new Error('shape');
  } catch { return fail('Not started: the reference list of privileges (scripts/api-role-privileges.mjs --write) is missing or was not built from this chain.'); }

  const { Client } = await import('pg');
  const target = verifiedTlsUrl(value, password);
  const parsed = new URL(target);
  const client = new Client({ host: parsed.hostname, port: Number(parsed.port), database: 'postgres',
    user: decodeURIComponent(parsed.username), password, connectionTimeoutMillis: 10000,
    ssl: { ca: readFileSync(caPath, 'utf8'), rejectUnauthorized: true, servername: parsed.hostname } });
  try {
    await client.connect();
    const result = await plan373({ client, runCli: cli, target, applied, pending, expected,
      readSql: (name) => readFileSync(`${migrationsDir}/${name}`, 'utf8') });
    (result.ok ? console.log : console.error)(result.message);
    if (!result.ok) process.exitCode = 1;
  } catch {
    fail('Not applied: the database could not be reached, or a check could not be completed.');
  } finally { await client.end().catch(() => {}); }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
