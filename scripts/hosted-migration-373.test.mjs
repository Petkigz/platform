// The plan for the one migration after the 372 (a course's address in the
// letters of its title), run against a real engine (PGlite) holding the real
// migrations, with a stand-in for the CLI. What this cannot show: the hosted
// database's own behaviour (what its engine makes of the list of refused
// characters, for one), the pooler, or the real CLI. The hosted run rehearses
// on the hosted database for that, and asks the check itself.
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { APPLIED_COUNT, APPLIED_HASH, OLD_DEFINITION, PENDING, PENDING_HASH, REFUSED, SAMPLES, addressQuestions, literal, localChainProblem, plan373, shapeOf } from './hosted-migration-373.mjs';
import { chainHash, unsafeInsideTransaction } from './hosted-migration-advance.mjs';
import { localMigrations, reference } from './api-role-privileges.mjs';

const dir = new URL('../supabase/migrations/', import.meta.url);
const sqlOf = (name) => readFileSync(new URL(name, dir), 'utf8');
const harness = readFileSync(new URL('../supabase/tests/harness.sql', import.meta.url), 'utf8');
// Later migrations must not change what this one-time step is allowed to do.
const chain = localMigrations().slice(0, APPLIED_COUNT + PENDING.length);
const applied = chain.slice(0, APPLIED_COUNT); const pending = chain.slice(APPLIED_COUNT);
let expected;
before(async () => { expected = await reference(chain.length); });

const record = (name) => `insert into supabase_migrations.schema_migrations (version, name) values ('${name.slice(0, 14)}', '${name.slice(15, -4)}');`;
// The hosted project as this step needs to find it: the 372 and their history.
async function hosted(count = APPLIED_COUNT) {
  const db = new PGlite();
  await db.exec(harness);
  await db.exec('create schema supabase_migrations; create table supabase_migrations.schema_migrations (version text primary key, name text);');
  for (const name of chain.slice(0, count)) { await db.exec(sqlOf(name)); await db.exec(record(name)); }
  // pg's client runs a string of several statements as one; PGlite needs exec.
  // PGlite's only database is not called postgres; the hosted one is, and the
  // plan insists on it.
  const client = { query: async (sql) => (/;\s*\S/.test(sql.replace(/--[^\n]*/g, '')) ? (await db.exec(sql), { rows: [] }) : db.query(sql.replace('current_database() as database', `'postgres'::text as database`))) };
  return { db, client };
}
const names = (list) => list.map((x) => ` • ${x}`).join('\n');
// A CLI that applies the migration with its history row, as the real one does,
// and then reports `code`.
const fakeCli = (db, calls, { apply = true, code = 0, dryNames = pending } = {}) => async (args) => {
  calls.push(args.includes('--dry-run') ? 'dry-run' : 'apply');
  if (args.includes('--dry-run')) return { code: 0, output: names(dryNames) };
  if (apply) for (const name of pending) { await db.exec(sqlOf(name)); await db.exec(record(name)); }
  return { code, output: code ? 'permission denied secret-value' : '' };
};
const run = (client, runCli, over = {}) => plan373({ client, runCli, target: 'not-a-real-url', applied, pending, expected, readSql: sqlOf, log: () => {}, ...over });
const stateOf = async (db) => (await db.query(`select (select count(*)::int from supabase_migrations.schema_migrations) as recorded,
  (select pg_get_constraintdef(c.oid) from pg_constraint c where c.conrelid = 'public.courses'::regclass and c.conname = 'courses_slug_check') as definition,
  (select count(*)::int from pg_constraint c where c.conrelid = 'public.courses'::regclass and c.contype = 'c') as checks,
  (select count(*)::int from public.courses) as courses,
  current_user::text as actor`)).rows[0];
const questionsOf = async (db, client) => {
  await db.query('begin');
  try {
    const { rows: [row] } = await db.query(`select pg_get_expr(c.conbin, c.conrelid) as e from pg_constraint c where c.conrelid = 'public.courses'::regclass and c.conname = 'courses_slug_check'`);
    return await addressQuestions(client, row?.e);
  } finally { await db.query('rollback'); }
};
const OLD = { plain: 'taken', letters: 'refused', never: 'refused' };
const NEW = { plain: 'taken', letters: 'taken', never: 'refused' };

const TEACHER = '00000000-0000-4000-8000-000000000c01';
// A project somebody has used: a teacher with two courses, one at an address
// of its own and one at an address nobody chose under an Arabic title.
// Written as the server writes, with no session.
async function used(db) {
  await db.exec(`insert into auth.users (id, email) values ('${TEACHER}', 'teacher@example.test')`);
  await db.exec(`insert into public.user_profiles (user_id, display_name, country_code, timezone) values ('${TEACHER}', 'teacher', 'UG', 'Africa/Kampala') on conflict (user_id) do nothing`);
  await db.exec(`insert into public.courses (slug, title, audience, created_by, status) values ('step-373', 'Step 373', 'both', '${TEACHER}', 'draft'), ('course-3f9a2c1b0d', ${literal('مقدمة في التجويد')}, 'both', '${TEACHER}', 'draft')`);
}
const coursesOf = async (db) => (await db.query('select slug, title, status from public.courses order by slug')).rows;
const insert = (db, slug) => db.query(`insert into public.courses (slug, title, audience, created_by, status) values (${literal(slug)}, 'Synthetic', 'both', '${TEACHER}', 'draft')`);

test('the reviewed files are pinned, and a later migration does not widen the step', () => {
  assert.equal(applied.length, 372);
  assert.equal(applied.at(-1), '20261281165000_role_questions_about_oneself.sql');
  assert.deepEqual(pending, PENDING);
  assert.deepEqual(pending, ['20261281166000_course_address_in_its_own_letters.sql']);
  assert.equal(chainHash(applied), APPLIED_HASH);
  assert.equal(chainHash(pending), PENDING_HASH);
  assert.equal(localChainProblem(chain), null);
  const pinned = (list) => (list.length === APPLIED_COUNT ? APPLIED_HASH : PENDING_HASH);
  assert.match(localChainProblem([...chain, '20270101000000_later.sql'], pinned), /not exactly the one reviewed/);
  assert.match(localChainProblem(chain.slice(0, -1), pinned), /not exactly the one reviewed/);
  assert.match(localChainProblem(chain, (list) => (list.length === APPLIED_COUNT ? APPLIED_HASH : 'changed')), /changed since it was reviewed/);
  assert.match(localChainProblem(chain, () => 'changed'), /first 372/);
  // It can be rehearsed: nothing in it ends or escapes a transaction.
  assert.equal(unsafeInsideTransaction(sqlOf(pending[0])), false);
  // The list of refused characters this step looks for is the migration's, character for character.
  assert.equal(/slug !~ '(\[[^']+\])'/.exec(sqlOf(pending[0]))?.[1], REFUSED);
  assert.equal(shapeOf(OLD_DEFINITION), 'old');
  assert.equal(shapeOf(null), 'missing'); assert.equal(shapeOf(''), 'missing');
  assert.equal(shapeOf(`CHECK ((slug <> ''::text))`), 'neither the old check nor the new one');
});

test('an address is sent to the database in plain characters, and arrives as itself', async () => {
  assert.equal(literal('a-b'), `E'a-b'`);
  assert.equal(literal(''), `E''`);
  assert.equal(literal(`a'b\\c`), `E'a\\u0027b\\u005cc'`);
  assert.equal(literal('a\tb\u200e\u{e0041}'), `E'a\\u0009b\\u200e\\U000e0041'`);
  const db = new PGlite();
  for (const group of Object.keys(SAMPLES)) {
    for (const [name, slug] of SAMPLES[group]) {
      assert.match(literal(slug), /^E'[\x20-\x7e]*'$/, name);
      assert.equal((await db.query(`select ${literal(slug)} as s`)).rows[0].s, slug, name);
    }
  }
  // No sample is in two groups, and every one has a name of its own.
  const all = Object.values(SAMPLES).flat();
  assert.equal(new Set(all.map(([, slug]) => slug)).size, all.length);
  assert.equal(new Set(all.map(([name]) => name)).size, all.length);
  await db.close();
});

test('rehearses, applies, and finds the check taking the letters of a title and still refusing what cannot be seen', async () => {
  const { db, client } = await hosted();
  const start = await stateOf(db);
  assert.deepEqual({ ...start, checks: 0 }, { recorded: 372, definition: OLD_DEFINITION, checks: 0, courses: 0, actor: 'postgres' });
  assert.ok(start.checks >= 2, 'the courses table has other checks, which this step must leave');
  // The check, as the job asks it: the old one before.
  assert.deepEqual(await questionsOf(db, client), OLD);
  const calls = []; const said = [];
  const result = await run(client, fakeCli(db, calls), { log: (line) => said.push(line) });
  assert.equal(result.ok, true, result.message);
  assert.deepEqual(calls, ['dry-run', 'apply']);
  assert.match(said.join('\n'), /the check on a course's address is the old one and the only one on that column: asked itself, it takes plain addresses, refuses addresses in other letters and refuses what must never be one; 0 courses/);
  assert.match(said.join('\n'), /Rehearsal on the hosted database: the migration ran inside one transaction and was rolled back; with it, the check took plain addresses and addresses in other letters and refused what must never be one, it was the only check on that column, the three other addresses kept the Latin pattern, and all 0 courses/);
  assert.match(result.message, /records all 373 migrations in order; asked itself, the check on a course's address takes plain addresses and addresses in other letters and refuses what must never be one/);
  assert.match(result.message, /0 courses, each with its address and title as before/);
  assert.match(result.message, new RegExp(`exactly the ${expected.privileges.length} privileges`));
  assert.match(result.message, /no course was made, and none has been made at such an address from the site/);
  // The questions wrote nothing and left no check behind them: one replaced, none added.
  const end = await stateOf(db);
  assert.deepEqual({ ...end, definition: shapeOf(end.definition) }, { recorded: 373, definition: 'new', checks: start.checks, courses: 0, actor: 'postgres' });
  assert.deepEqual(await questionsOf(db, client), NEW);
  // A second run applies nothing and only compares.
  const again = [];
  const second = await run(client, fakeCli(db, again));
  assert.equal(second.ok, true, second.message); assert.deepEqual(again, []);
  assert.match(second.message, /Nothing applied: all 373 migrations are already recorded; the check on a course's address takes plain addresses and addresses in other letters and refuses what must never be one; 0 of 0 courses are at an address in other letters/);
  // …and says so when the roles hold something the tested database does not.
  await db.exec('grant execute on function public.notify_user(uuid,text,text,text,text,text,text) to anon;');
  const third = await run(client, fakeCli(db, again));
  assert.equal(third.ok, false); assert.deepEqual(again, []);
  assert.match(third.message, /1 held on the hosted database and not on the tested one:\s+function\|anon\|notify_user\(/);
  await db.exec('revoke execute on function public.notify_user(uuid,text,text,text,text,text,text) from anon;');
  // …and when the history says 373 and the check is the old one again.
  await db.exec(`alter table public.courses drop constraint courses_slug_check; alter table public.courses add constraint courses_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');`);
  const fourth = await run(client, fakeCli(db, again));
  assert.equal(fourth.ok, false); assert.deepEqual(again, []);
  assert.match(fourth.message, /already recorded, but the check is not as the last one leaves it \(the check named courses_slug_check is the old one, 1 check on that column where 1 is expected, 3 of the 3 other addresses with the Latin pattern, 0 of 0 courses at an address in other letters; asked itself, the check finds plain addresses taken, addresses in other letters refused, and what must never be an address refused\)/);
  // …and when there is no check at all.
  await db.exec('alter table public.courses drop constraint courses_slug_check;');
  const fifth = await run(client, fakeCli(db, again));
  assert.equal(fifth.ok, false); assert.deepEqual(again, []);
  assert.match(fifth.message, /the check named courses_slug_check is missing, 0 check on that column.*not asked \(there is no check of that name\)/);
  await db.close();
});

test('a project somebody has used: every course keeps its address and title, and a new one can be made in its own letters', async () => {
  const { db, client } = await hosted();
  await used(db);
  const start = await coursesOf(db);
  assert.deepEqual(start.map((c) => c.slug), ['course-3f9a2c1b0d', 'step-373']);
  // Before: the database refuses the letters.
  await assert.rejects(() => insert(db, 'مقدمة-في-التجويد'), /courses_slug_check/);
  const calls = []; const said = [];
  const result = await run(client, fakeCli(db, calls), { log: (line) => said.push(line) });
  assert.equal(result.ok, true, result.message); assert.deepEqual(calls, ['dry-run', 'apply']);
  assert.match(said.join('\n'), /all 2 courses, their addresses and their titles were as before/);
  assert.match(result.message, /2 courses, each with its address and title as before/);
  assert.deepEqual(await coursesOf(db), start);
  // After: taken, found by its letters, still one course to an address, and what cannot be seen still refused.
  await insert(db, 'مقدمة-في-التجويد');
  assert.equal((await db.query(`select count(*)::int as n from public.courses where slug = ${literal('مقدمة-في-التجويد')}`)).rows[0].n, 1);
  await assert.rejects(() => insert(db, 'مقدمة-في-التجويد'), /courses_slug_key|duplicate key/);
  await assert.rejects(() => insert(db, 'مقدمة\u202eتجويد'), /courses_slug_check/);
  await assert.rejects(() => insert(db, 'Step-373'), /courses_slug_check/);
  // A second run says how many courses are at such an address now.
  const second = await run(client, fakeCli(db, []));
  assert.equal(second.ok, true, second.message); assert.match(second.message, /1 of 3 courses are at an address in other letters/);

  // A migration that touched a course would be stopped in rehearsal.
  const other = await hosted();
  await used(other.db);
  const otherCalls = [];
  const touched = await run(other.client, fakeCli(other.db, otherCalls), {
    readSql: (name) => `${sqlOf(name)}\nupdate public.courses set slug = ${literal('مقدمة-في-التجويد')} where slug = 'course-3f9a2c1b0d';` });
  assert.equal(touched.ok, false);
  assert.match(touched.message, /changed a row it is meant to leave alone: 2 courses where there were 2, or a course's address or title/);
  assert.deepEqual(otherCalls, []);
  assert.deepEqual(await coursesOf(other.db), start);
  // A course made by somebody else while the CLI applies is said, and is not called a failure of the migration.
  const busy = await hosted();
  await used(busy.db);
  const meanwhile = async (args) => { const answer = await fakeCli(busy.db, [])(args); if (!args.includes('--dry-run')) await insert(busy.db, 'made-meanwhile'); return answer; };
  const noted = await run(busy.client, meanwhile);
  assert.equal(noted.ok, true, noted.message);
  assert.match(noted.message, /the courses are NOT as they were before the apply \(3 where there were 2, or an address or a title changed\): the migration writes no row, so somebody made or changed a course meanwhile; look at which/);
  await db.close(); await other.db.close(); await busy.db.close();
});

test('stops before applying, and leaves nothing, when a check fails', async () => {
  const { db, client } = await hosted();
  await used(db);
  const start = await stateOf(db);
  const calls = [];
  const untouched = async (label) => { assert.deepEqual(await stateOf(db), start, label); assert.ok(!calls.includes('apply'), label); };
  const replace = (check) => `alter table public.courses drop constraint courses_slug_check; alter table public.courses add constraint courses_slug_check check (${check}); comment on constraint courses_slug_check on public.courses is 'own script';`;

  // The migration fails on the hosted database: named, with the database's code.
  let result = await run(client, fakeCli(db, calls), { readSql: () => 'comment on table public.subject_areas is \'rehearsed\'; alter table public.courses drop constraint no_such_check;' });
  assert.equal(result.ok, false);
  assert.match(result.message, /Rehearsal stopped in 20261281166000_course_address_in_its_own_letters\.sql\. SQLSTATE 42704/);
  assert.deepEqual(calls, []); await untouched('failed rehearsal');

  // A course already there would fail the new check: the database says which check, and nothing is applied.
  result = await run(client, fakeCli(db, calls), { readSql: () => replace(`slug !~ '^course-'`) });
  assert.equal(result.ok, false);
  assert.match(result.message, /Rehearsal stopped in 20261281166000_course_address_in_its_own_letters\.sql\. SQLSTATE 23514/);
  assert.deepEqual(calls, []); await untouched('a check an existing course fails');

  // It runs and leaves the old check.
  result = await run(client, fakeCli(db, calls), { readSql: () => 'comment on table public.subject_areas is \'rehearsed\';' });
  assert.equal(result.ok, false);
  assert.match(result.message, /In rehearsal the migration left this: the check named courses_slug_check is the old one, 1 check on that column where 1 is expected, 3 of the 3 other addresses with the Latin pattern, 0 of 2 courses at an address in other letters; asked itself, the check finds plain addresses taken, addresses in other letters refused, and what must never be an address refused\. Nothing was changed/);
  assert.deepEqual(calls, []); await untouched('a migration that changes nothing');

  // It takes the letters and too much besides: anything that is not empty.
  result = await run(client, fakeCli(db, calls), { readSql: () => replace(`slug <> ''`) });
  assert.equal(result.ok, false);
  assert.match(result.message, /In rehearsal the migration left this: the check named courses_slug_check is neither the old check nor the new one.*addresses in other letters taken, and what must never be an address mixed \(refused: empty\)/);
  assert.deepEqual(calls, []); await untouched('a check that is too wide');

  // It refuses what cannot be seen and forgets the hyphens.
  result = await run(client, fakeCli(db, calls), { readSql: (name) => sqlOf(name).replace(`  and slug !~ '^-|-$|--'\n`, '') });
  assert.equal(result.ok, false);
  assert.match(result.message, /neither the old check nor the new one.*what must never be an address mixed \(taken: hyphen first, hyphen last, two hyphens, Arabic, hyphen last, Arabic, two hyphens\)/);
  assert.deepEqual(calls, []); await untouched('a check without the hyphen rule');

  // It adds the new check beside the old one, which still refuses the letters.
  result = await run(client, fakeCli(db, calls), { readSql: (name) => sqlOf(name).replace('alter table public.courses drop constraint courses_slug_check;', '').replace('add constraint courses_slug_check check', 'add constraint courses_slug_also check') });
  assert.equal(result.ok, false);
  assert.match(result.message, /In rehearsal the migration left this: the check named courses_slug_check is the old one, 2 check on that column where 1 is expected/);
  assert.deepEqual(calls, []); await untouched('two checks on one column');

  // It widens another address as well.
  result = await run(client, fakeCli(db, calls), { readSql: (name) => `${sqlOf(name)}\nalter table public.learning_paths drop constraint learning_paths_slug_check;` });
  assert.equal(result.ok, false);
  assert.match(result.message, /the check named courses_slug_check is the new one, 1 check on that column where 1 is expected, 2 of the 3 other addresses with the Latin pattern/);
  assert.deepEqual(calls, []); await untouched('another address widened');

  // It runs, but would leave a role with something the tested database does not give it.
  result = await run(client, fakeCli(db, calls), { readSql: (name) => `${sqlOf(name)}\ngrant execute on function public.notify_user(uuid,text,text,text,text,text,text) to anon;` });
  assert.equal(result.ok, false);
  assert.match(result.message, /would not leave the API roles as the tested database has them/);
  assert.match(result.message, /function\|anon\|notify_user\(/);
  assert.deepEqual(calls, []); await untouched('differing privileges');

  // The CLI would apply something other than the one.
  for (const dryNames of [[], [...pending, '20270101000000_later.sql'], ['20261281165000_role_questions_about_oneself.sql']]) {
    result = await run(client, fakeCli(db, calls, { dryNames }));
    assert.equal(result.ok, false); assert.match(result.message, /does not name exactly the one reviewed migration/);
    await untouched('differing dry-run');
  }
  result = await run(client, async () => { calls.push('dry-run'); return { code: 1, output: 'password authentication failed secret-value' }; });
  assert.equal(result.ok, false); assert.match(result.message, /Database authentication/); assert.doesNotMatch(result.message, /secret-value/);
  await untouched('failed dry-run');

  await db.close();
});

test('a history that is not exactly the 372, a check already changed by hand, or a check that cannot be asked, does not start', async () => {
  // The step before this one has not run.
  const short = await hosted(APPLIED_COUNT - 1);
  const calls = [];
  let result = await run(short.client, fakeCli(short.db, calls));
  assert.equal(result.ok, false); assert.match(result.message, /it records 371\)\. The step before this one has to have run/); assert.deepEqual(calls, []);
  await short.db.close();
  // The history says 372, and somebody has already made the change outside it.
  const { db, client } = await hosted();
  await db.exec(sqlOf(pending[0]));
  result = await run(client, fakeCli(db, calls));
  assert.equal(result.ok, false);
  assert.match(result.message, /not as this step expects before it runs \(the check named courses_slug_check is the new one.*addresses in other letters taken/);
  assert.deepEqual(calls, []);
  await db.close();
  // The history says 372, and the check has been loosened by hand to something else.
  const loose = await hosted();
  await loose.db.exec(`alter table public.courses drop constraint courses_slug_check; alter table public.courses add constraint courses_slug_check check (slug ~ '^[^ ]+$');`);
  result = await run(loose.client, fakeCli(loose.db, calls));
  assert.equal(result.ok, false);
  assert.match(result.message, /Not started: the database is not as this step expects before it runs \(the check named courses_slug_check is neither the old check nor the new one/);
  assert.match(result.message, /Either somebody has changed the check by hand, or it could not be asked/);
  assert.deepEqual(calls, []);
  await loose.db.close();
  // The check cannot be asked: said, and not read as "taken" or "refused".
  const stuck = await hosted();
  const noAnswer = { query: async (sql) => { if (/^select s\.g, s\.n/.test(sql)) { const e = new Error('permission denied for something host.example'); e.code = '42501'; throw e; } return stuck.client.query(sql); } };
  result = await run(noAnswer, fakeCli(stuck.db, calls));
  assert.equal(result.ok, false);
  assert.match(result.message, /Not started: the database is not as this step expects before it runs \(the check named courses_slug_check is the old one.*plain addresses not asked \(SQLSTATE 42501\), addresses in other letters not asked \(SQLSTATE 42501\)/);
  assert.doesNotMatch(result.message, /host\.example/);
  assert.deepEqual(calls, []);
  // An expression this step would not run is not run.
  await stuck.db.query('begin');
  try {
    for (const expression of [`(slug ~ 'a'); drop table public.courses`, 'true', 'x'.repeat(4001), null, '']) {
      const answers = await addressQuestions(stuck.client, expression);
      assert.match(answers.plain, /^not asked \((?:the check is not one this step knows how to ask|there is no check of that name)\)$/, String(expression).slice(0, 20));
    }
  } finally { await stuck.db.query('rollback'); }
  assert.equal((await stuck.db.query('select count(*)::int as n from public.courses')).rows[0].n, 0);
  await stuck.db.close();
});

test('a failure while applying is said as it is, without the CLI\'s own words', async () => {
  // The CLI fails before applying: a second run starts from the same 372 and may apply.
  const early = await hosted(); const earlyCalls = [];
  let result = await run(early.client, fakeCli(early.db, earlyCalls, { apply: false, code: 1 }));
  assert.equal(result.ok, false);
  assert.match(result.message, /history now records 372 migrations\./); assert.doesNotMatch(result.message, /secret-value/);
  result = await run(early.client, fakeCli(early.db, earlyCalls));
  assert.equal(result.ok, true, result.message); assert.deepEqual(earlyCalls, ['dry-run', 'apply', 'dry-run', 'apply']);
  await early.db.close();
  // A lost connection after the CLI started: the outcome is said to be unknown.
  const lost = await hosted();
  result = await run(lost.client, async (args) => { if (args.includes('--dry-run')) return { code: 0, output: names(pending) }; lost.client.query = async () => { throw new Error('connection terminated host.example'); }; return { code: 0, output: '' }; });
  assert.equal(result.ok, false); assert.match(result.message, /is not known/); assert.doesNotMatch(result.message, /host\.example/);
  await lost.db.close();
  // The CLI says it succeeded and recorded nothing.
  const other = await hosted();
  result = await run(other.client, fakeCli(other.db, [], { apply: false }));
  assert.equal(result.ok, false); assert.match(result.message, /records 372 migrations and is not the 373 expected/);
  await other.db.close();
});
