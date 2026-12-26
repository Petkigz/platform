// The plan for the two migrations after the 373 (a review is given to and
// decided by a verified reviewer; a suspension sets approvals aside), run
// against a real engine (PGlite) holding the real migrations, with a stand-in
// for the CLI. What this cannot show: the hosted database's own behaviour, the
// pooler, or the real CLI. The hosted run rehearses on the hosted database for
// that, and compares what it finds there with the lines this test builds.
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { ADDED, APPLIED_COUNT, APPLIED_HASH, FACTS, NEW_TABLE, PENDING, PENDING_HASH, REPLACED, expectedFacts, factProblems, factsOfTested, localChainProblem, plan375 } from './hosted-migration-375.mjs';
import { chainHash, unsafeInsideTransaction } from './hosted-migration-advance.mjs';
import { localMigrations, reference } from './api-role-privileges.mjs';

const dir = new URL('../supabase/migrations/', import.meta.url);
const sqlOf = (name) => readFileSync(new URL(name, dir), 'utf8');
const harness = readFileSync(new URL('../supabase/tests/harness.sql', import.meta.url), 'utf8');
// Later migrations must not change what this one-time step is allowed to do.
const chain = localMigrations().slice(0, APPLIED_COUNT + PENDING.length);
const applied = chain.slice(0, APPLIED_COUNT); const pending = chain.slice(APPLIED_COUNT);
const facts = expectedFacts();
let expected;
before(async () => { expected = await reference(chain.length); });

const record = (name) => `insert into supabase_migrations.schema_migrations (version, name) values ('${name.slice(0, 14)}', '${name.slice(15, -4)}');`;
// The hosted project as this step needs to find it: the 373 and their history.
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
// A CLI that applies the migrations with their history rows, as the real one
// does, and then reports `code`.
const fakeCli = (db, calls, { apply = true, code = 0, dryNames = pending, during = null } = {}) => async (args) => {
  calls.push(args.includes('--dry-run') ? 'dry-run' : 'apply');
  if (args.includes('--dry-run')) { if (during) await during(); return { code: 0, output: names(dryNames) }; }
  if (apply) for (const name of pending) { await db.exec(sqlOf(name)); await db.exec(record(name)); }
  return { code, output: code ? 'permission denied secret-value' : '' };
};
const run = (client, runCli, over = {}) => plan375({ client, runCli, target: 'not-a-real-url', applied, pending, expected, facts, readSql: sqlOf, log: () => {}, ...over });
const factsOf = async (db) => (await db.query(FACTS)).rows.map((r) => r.line);
const recorded = async (db) => (await db.query('select count(*)::int as n from supabase_migrations.schema_migrations')).rows[0].n;
const untouched = async (db) => { assert.equal(await recorded(db), 373); assert.deepEqual(await factsOf(db), facts.before); };

const id = (n) => `00000000-0000-4000-8000-0000000000${n}`;
const TEACHER = id('a1'); const STAFF = id('a2'); const FIRST = id('b1'); const SECOND = id('b2');
const VERSION = id('c1'); const P_FIRST = id('d1'); const P_SECOND = id('d2'); const A_FIRST = id('e1'); const A_SECOND = id('e2'); const DECISION = id('f1');
// A project somebody has used: a course version, two verified reviewers, one
// who has approved it and one whose review is open. Written as the server
// writes, with the triggers set aside: this is a fixture, not a test of them.
async function used(db, { firstStatus = 'active', secondStatus = 'active' } = {}) {
  await db.exec(`set session_replication_role = replica;
    insert into auth.users (id, email) values ('${TEACHER}', 'teacher@example.test'), ('${STAFF}', 'staff@example.test'), ('${FIRST}', 'first@example.test'), ('${SECOND}', 'second@example.test');
    insert into public.user_profiles (user_id, display_name, country_code, timezone)
      select u.id, split_part(u.email, '@', 1), 'UG', 'Africa/Kampala' from auth.users u on conflict (user_id) do nothing;
    insert into public.courses (id, slug, title, audience, created_by, status) values ('${id('c0')}', 'step-375', 'Step 375', 'both', '${TEACHER}', 'draft');
    insert into public.course_versions (id, course_id, version_number, language, created_by, version_status) values ('${VERSION}', '${id('c0')}', 1, 'en', '${TEACHER}', 'approved');
    insert into public.reviewer_profiles (id, user_id, reviewer_status, verified_at, verified_by) values
      ('${P_FIRST}', '${FIRST}', '${firstStatus}', now(), '${STAFF}'), ('${P_SECOND}', '${SECOND}', '${secondStatus}', now(), '${STAFF}');
    insert into public.content_review_assignments (id, course_version_id, reviewer_profile_id, review_scope, assigned_by, assignment_status) values
      ('${A_FIRST}', '${VERSION}', '${P_FIRST}', 'scholarly', '${STAFF}', 'completed'), ('${A_SECOND}', '${VERSION}', '${P_SECOND}', 'scholarly', '${STAFF}', 'accepted');
    insert into public.content_review_decisions (id, review_assignment_id, course_version_id, review_scope, decision, rationale, decided_by) values
      ('${DECISION}', '${A_FIRST}', '${VERSION}', 'scholarly', 'approved', 'Read through, lesson by lesson.', '${FIRST}');
    set session_replication_role = origin;`);
}
const rowsOf = async (db) => (await db.query(`select
  (select string_agg(reviewer_status, ',' order by id) from public.reviewer_profiles) as reviewers,
  (select string_agg(assignment_status, ',' order by id) from public.content_review_assignments) as reviews,
  (select string_agg(decision, ',' order by id) from public.content_review_decisions) as decisions,
  (select string_agg(version_status, ',' order by id) from public.course_versions) as versions`)).rows[0];

test('the reviewed files are pinned, and a later migration does not widen the step', () => {
  assert.equal(applied.length, 373);
  assert.equal(applied.at(-1), '20261281166000_course_address_in_its_own_letters.sql');
  assert.deepEqual(pending, PENDING);
  assert.deepEqual(pending, ['20261281167000_review_by_a_verified_reviewer.sql', '20261281168000_suspension_sets_approvals_aside.sql']);
  assert.equal(chainHash(applied), APPLIED_HASH);
  assert.equal(chainHash(pending), PENDING_HASH);
  assert.equal(localChainProblem(chain), null);
  const pinned = (list) => (list.length === APPLIED_COUNT ? APPLIED_HASH : PENDING_HASH);
  assert.match(localChainProblem([...chain, '20270101000000_later.sql'], pinned), /not exactly the two reviewed/);
  assert.match(localChainProblem(chain.slice(0, -1), pinned), /not exactly the two reviewed/);
  assert.match(localChainProblem([...applied, pending[1], pending[0]], pinned), /not exactly the two reviewed/);
  assert.match(localChainProblem(chain, (list) => (list.length === APPLIED_COUNT ? APPLIED_HASH : 'changed')), /changed since it was reviewed/);
  assert.match(localChainProblem(chain, () => 'changed'), /first 373/);
  // They can be rehearsed: nothing in either ends or escapes a transaction.
  for (const name of pending) assert.equal(unsafeInsideTransaction(sqlOf(name)), false, name);
});

test('the lists this step compares are the ones the two migrations make, and the lines kept in the repository are the ones the tested database gives', async () => {
  const sql = pending.map(sqlOf).join('\n').replace(/--[^\n]*/g, '');
  // Every function either migration creates is one this step looks at, and the other way round.
  const made = [...sql.matchAll(/create or replace function public\.([a-z_]+)\s*\(([^)]*)\)/g)].map(([, name, args]) => `${name}(${args.trim() === '' ? '' : args.split(',').map((arg) => arg.trim().split(/\s+/).at(-1)).join(',')})`);
  assert.deepEqual([...new Set(made)].sort(), [...REPLACED, ...ADDED].sort());
  // Neither writes a row or takes anything away.
  assert.equal(/^\s*(insert|update|delete|truncate|drop)\b/im.test(sql.replace(/\$([A-Za-z_0-9]*)\$[\s\S]*?\$\1\$/g, "''")), false, 'a statement outside a function body writes a row or drops something');
  assert.deepEqual([...sql.matchAll(/create table public\.([a-z_]+)/g)].map((m) => m[1]), [NEW_TABLE]);
  const triggers = [...sql.matchAll(/create trigger ([a-z_]+)/g)].map((m) => m[1]).sort();
  assert.deepEqual(triggers, ['crd_hold_reviewer', 'reviewer_profiles_apply_suspension', 'reviewer_profiles_hold_own_suspension']);

  assert.deepEqual(await factsOfTested(APPLIED_COUNT), facts.before);
  assert.deepEqual(await factsOfTested(APPLIED_COUNT + PENDING.length), facts.after);
  // Before: the seven as they were, none of the five, no table. After: twelve functions, the table, and the three triggers.
  for (const sig of REPLACED) assert.ok(facts.before.some((line) => line.startsWith(`function|${sig}|definer=`)), sig);
  for (const sig of ADDED) assert.ok(facts.before.includes(`function|${sig}|absent`), sig);
  assert.ok(facts.before.includes(`table|${NEW_TABLE}|absent`));
  for (const sig of [...REPLACED, ...ADDED]) {
    const line = facts.after.find((l) => l.startsWith(`function|${sig}|`));
    assert.match(line, /\|definer=true\|settings=search_path=public\|body=[0-9a-f]{32}$/, sig);
    assert.ok(!facts.before.includes(line), `${sig} is the same before and after`);
  }
  assert.ok(facts.after.includes(`table|${NEW_TABLE}|rls=true|forced=false`));
  assert.ok(facts.after.includes(`policy|${NEW_TABLE}_read|r|authenticated|using=(is_privileged(current_user_id()) OR can_author_version(course_version_id))|check=`));
  assert.equal(facts.after.filter((l) => l.startsWith('policy|')).length, 1);
  for (const name of triggers) assert.equal(facts.after.filter((l) => l.includes(`|${name}|on=O|`)).length, 1, name);
  // Every trigger that was there is still there, as it was.
  for (const line of facts.before.filter((l) => l.startsWith('trigger|'))) assert.ok(facts.after.includes(line), line);
  assert.equal(facts.after.filter((l) => l.startsWith('trigger|')).length, facts.before.filter((l) => l.startsWith('trigger|')).length + 3);

  // What a difference looks like in a log.
  assert.deepEqual(factProblems(facts.before, facts.before), []);
  assert.deepEqual(factProblems(['a', 'b'], ['b', 'c']), ['1 expected and not found:\n    a', '1 found and not expected:\n    c']);
  assert.throws(() => expectedFacts(new URL('../package.json', import.meta.url)), /shape/);
});

test('rehearses, applies both, and finds the functions, triggers and table of the tested database', async () => {
  const { db, client } = await hosted();
  await untouched(db);
  const calls = []; const said = [];
  const result = await run(client, fakeCli(db, calls), { log: (line) => said.push(line) });
  assert.equal(result.ok, true, result.message);
  assert.deepEqual(calls, ['dry-run', 'apply']);
  assert.match(said[0], /Hosted history is exactly the 373 expected; the 7 functions to be replaced and the triggers on the four tables are line for line those of the tested database, and none of what is to be added is there; 0 reviewers \(0 suspended\), 0 reviews, 0 decisions, 0 requirements and 0 course versions; nobody suspended holds an approval or an open review\./);
  assert.match(said[1], /Rehearsal on the hosted database: both migrations ran inside one transaction and were rolled back; with them, the 12 functions, the triggers and the new table were line for line those of the tested database, every reviewer, review, decision, requirement and course version was as before, and no approval was recorded as set aside/);
  assert.match(said[1], new RegExp(`exactly the ${expected.privileges.length} privileges`));
  assert.equal(said[2], 'CLI dry-run names exactly the two. Applying.');
  assert.match(result.message, /^Applied\. The history records all 375 migrations in order; the 12 functions, the triggers and the new table are line for line those of the tested database; 0 reviewers \(0 suspended\), 0 reviews, 0 decisions, 0 requirements and 0 course versions, each as before, and no approval recorded as set aside;/);
  assert.match(result.message, /nobody was suspended and no review was given\.$/);
  assert.equal(await recorded(db), 375);
  assert.deepEqual(await factsOf(db), facts.after);

  // A second run applies nothing and only compares.
  const again = [];
  const second = await run(client, fakeCli(db, again));
  assert.equal(second.ok, true, second.message); assert.deepEqual(again, []);
  assert.match(second.message, /^Nothing applied: all 375 migrations are already recorded; the 12 functions, the triggers and the table are line for line those of the tested database; 0 reviewers .* 0 approvals recorded as set aside;/);
  // …and says so when the roles hold something the tested database does not.
  await db.exec(`grant select on public.${NEW_TABLE} to anon;`);
  const third = await run(client, fakeCli(db, again));
  assert.equal(third.ok, false); assert.deepEqual(again, []);
  assert.match(third.message, /held on the hosted database and not on the tested one:\s+table\|anon\|review_approvals_set_aside\|select/);
  await db.exec(`revoke select on public.${NEW_TABLE} from anon;`);
  // …and when a trigger the second migration made is off, or its policy has been widened.
  await db.exec('alter table public.reviewer_profiles disable trigger reviewer_profiles_apply_suspension;');
  const fourth = await run(client, fakeCli(db, again));
  assert.equal(fourth.ok, false); assert.deepEqual(again, []);
  assert.match(fourth.message, /already recorded, but the functions, triggers and table they make are not as the tested database has them:\s+1 expected and not found:\s+trigger\|reviewer_profiles\|reviewer_profiles_apply_suspension\|on=O\|.*\s+1 found and not expected:\s+trigger\|reviewer_profiles\|reviewer_profiles_apply_suspension\|on=D\|/);
  await db.exec('alter table public.reviewer_profiles enable trigger reviewer_profiles_apply_suspension;');
  await db.exec(`drop policy ${NEW_TABLE}_read on public.${NEW_TABLE}; create policy ${NEW_TABLE}_read on public.${NEW_TABLE} for select to authenticated using (true);`);
  const fifth = await run(client, fakeCli(db, again));
  assert.equal(fifth.ok, false); assert.deepEqual(again, []);
  assert.match(fifth.message, /1 found and not expected:\s+policy\|review_approvals_set_aside_read\|r\|authenticated\|using=true\|check=/);
  await db.close();
});

test('a project somebody has used: every reviewer, review, decision and version is as it was, and the rules are in force afterwards', async () => {
  const { db, client } = await hosted();
  await used(db);
  const start = await rowsOf(db);
  assert.deepEqual(start, { reviewers: 'active,active', reviews: 'completed,accepted', decisions: 'approved', versions: 'approved' });
  const calls = []; const said = [];
  const result = await run(client, fakeCli(db, calls), { log: (line) => said.push(line) });
  assert.equal(result.ok, true, result.message);
  assert.deepEqual(calls, ['dry-run', 'apply']);
  assert.match(said[0], /2 reviewers \(0 suspended\), 2 reviews, 1 decisions, 0 requirements and 1 course versions/);
  assert.match(result.message, /2 reviewers \(0 suspended\), 2 reviews, 1 decisions, 0 requirements and 1 course versions, each as before, and no approval recorded as set aside/);
  assert.deepEqual(await rowsOf(db), start);
  // What was applied is the thing itself: suspending the first reviewer now sets the approval aside…
  await db.exec(`update public.reviewer_profiles set reviewer_status = 'suspended' where id = '${P_FIRST}'`);
  assert.deepEqual((await db.query(`select decision_id, reviewer_profile_id, course_version_id from public.${NEW_TABLE}`)).rows, [{ decision_id: DECISION, reviewer_profile_id: P_FIRST, course_version_id: VERSION }]);
  // …and suspending the second cancels the review they had open.
  await db.exec(`update public.reviewer_profiles set reviewer_status = 'suspended' where id = '${P_SECOND}'`);
  assert.equal((await rowsOf(db)).reviews, 'completed,cancelled');
  // A run after that only compares, and says what it found.
  const again = [];
  const second = await run(client, fakeCli(db, again));
  assert.equal(second.ok, true, second.message); assert.deepEqual(again, []);
  assert.match(second.message, /2 reviewers \(2 suspended\), 2 reviews, 1 decisions, 0 requirements and 1 course versions; 1 approvals recorded as set aside/);
  await db.close();
});

test('somebody already suspended who holds an approval or an open review: the step does not start', async () => {
  for (const [over, said] of [
    [{ firstStatus: 'suspended' }, /^Not started: somebody already suspended holds 1 approval\(s\) and 0 open review\(s\)\. The second migration acts at the moment of a suspension and does not look back/],
    [{ secondStatus: 'suspended' }, /^Not started: somebody already suspended holds 0 approval\(s\) and 1 open review\(s\)\./],
  ]) {
    const { db, client } = await hosted();
    await used(db, over);
    const start = await rowsOf(db); const calls = [];
    const result = await run(client, fakeCli(db, calls));
    assert.equal(result.ok, false); assert.deepEqual(calls, []);
    assert.match(result.message, said);
    assert.match(result.message, /the owner's decision; nothing was changed\.$/);
    await untouched(db); assert.deepEqual(await rowsOf(db), start);
    await db.close();
  }
  // Suspended with nothing held, or no longer reviewing with a review open, is not that.
  const { db, client } = await hosted();
  await used(db, { secondStatus: 'inactive' });
  await db.exec(`set session_replication_role = replica; insert into auth.users (id, email) values ('${id('b3')}', 'third@example.test');
    insert into public.user_profiles (user_id, display_name, country_code, timezone) values ('${id('b3')}', 'third', 'UG', 'Africa/Kampala') on conflict (user_id) do nothing;
    insert into public.reviewer_profiles (id, user_id, reviewer_status, verified_at, verified_by) values ('${id('d3')}', '${id('b3')}', 'suspended', now(), '${STAFF}'); set session_replication_role = origin;`);
  const result = await run(client, fakeCli(db, []));
  assert.equal(result.ok, true, result.message);
  assert.match(result.message, /3 reviewers \(1 suspended\), 2 reviews, 1 decisions/);
  await db.close();
});

test('stops before applying, and leaves nothing, when a check fails', async () => {
  const { db, client } = await hosted();
  await used(db);
  const start = await rowsOf(db);
  const attempt = async (over, cliOver = {}) => {
    const calls = [];
    const result = await run(client, fakeCli(db, calls, cliOver), over);
    assert.equal(result.ok, false, result.message);
    assert.ok(!calls.includes('apply'), 'the CLI was asked to apply');
    await untouched(db); assert.deepEqual(await rowsOf(db), start);
    return { message: result.message, calls };
  };
  // A migration that fails: named, with the database's code, and nothing else of its words.
  let tried = await attempt({ readSql: (name) => (name === pending[1] ? `${sqlOf(name)}\nselect 1 from public.no_such_table;` : sqlOf(name)) });
  assert.match(tried.message, /^Not applied\. Rehearsal stopped in 20261281168000_suspension_sets_approvals_aside\.sql\. SQLSTATE 42P01: .*\nThe rehearsal's transaction was rolled back\.$/);
  assert.deepEqual(tried.calls, []);
  // One that leaves a trigger off.
  tried = await attempt({ readSql: (name) => (name === pending[1] ? `${sqlOf(name)}\nalter table public.content_review_decisions disable trigger crd_hold_reviewer;` : sqlOf(name)) });
  assert.match(tried.message, /^Not applied\. In rehearsal the two migrations did not leave what the tested database holds after all 375:\s+1 expected and not found:\s+trigger\|content_review_decisions\|crd_hold_reviewer\|on=O\|/);
  assert.deepEqual(tried.calls, []);
  // One whose function is not the one reviewed.
  tried = await attempt({ readSql: (name) => (name === pending[1] ? sqlOf(name).replace(`and rp.reviewer_status = 'active'`, `and rp.reviewer_status <> 'applicant'`) : sqlOf(name)) });
  assert.match(tried.message, /did not leave what the tested database holds after all 375:\s+1 expected and not found:\s+function\|/);
  // One that writes a row.
  tried = await attempt({ readSql: (name) => (name === pending[0] ? `${sqlOf(name)}\nupdate public.content_review_assignments set assignment_status = 'cancelled' where assignment_status = 'accepted';` : sqlOf(name)) });
  assert.match(tried.message, /^Not applied\. In rehearsal the migrations changed a row they are meant to leave alone/);
  // One that sets an approval aside by itself.
  tried = await attempt({ readSql: (name) => (name === pending[1] ? `${sqlOf(name)}\ninsert into public.${NEW_TABLE} (decision_id, reviewer_profile_id, course_version_id) select d.id, a.reviewer_profile_id, d.course_version_id from public.content_review_decisions d join public.content_review_assignments a on a.id = d.review_assignment_id;` : sqlOf(name)) });
  assert.match(tried.message, /or recorded 1 approval\(s\) as set aside where none is expected\. Nothing was changed\.$/);
  // One that gives a role something the tested database does not.
  tried = await attempt({ readSql: (name) => (name === pending[1] ? `${sqlOf(name)}\ngrant execute on function public.review_approval_stands(uuid) to authenticated;` : sqlOf(name)) });
  assert.match(tried.message, /^Not applied\. The migrations ran in rehearsal, but would not leave the API roles as the tested database has them:\s+Privileges on existing objects: 1 held on the hosted database and not on the tested one:\s+function\|authenticated\|review_approval_stands\(uuid\)/);
  assert.deepEqual(tried.calls, []);
  // A dry-run that names something else, or only one of the two.
  tried = await attempt({}, { dryNames: [pending[0]] });
  assert.equal(tried.message, 'Not applied: the CLI dry-run does not name exactly the two reviewed migrations.');
  assert.deepEqual(tried.calls, ['dry-run']);
  tried = await attempt({}, { dryNames: [...pending, '20270101000000_later.sql'] });
  assert.equal(tried.message, 'Not applied: the CLI dry-run does not name exactly the two reviewed migrations.');
  assert.deepEqual(await rowsOf(db), start);
  await db.close();
});

test('the database changing during the checks stops the apply', async () => {
  const { db, client } = await hosted();
  await used(db);
  // Somebody is suspended, holding an open review, between the rehearsal and the apply.
  let calls = [];
  let result = await run(client, fakeCli(db, calls, { during: () => db.exec(`set session_replication_role = replica; update public.reviewer_profiles set reviewer_status = 'suspended' where id = '${P_SECOND}'; set session_replication_role = origin;`) }));
  assert.equal(result.ok, false); assert.deepEqual(calls, ['dry-run']);
  assert.equal(result.message, 'Not applied: the database changed during the checks.');
  await untouched(db);
  await db.exec(`set session_replication_role = replica; update public.reviewer_profiles set reviewer_status = 'active' where id = '${P_SECOND}'; set session_replication_role = origin;`);
  // A function is replaced by hand meanwhile.
  calls = [];
  result = await run(client, fakeCli(db, calls, { during: () => db.exec(`create or replace function public.can_see_review_of(p_version_id uuid) returns boolean language sql stable security definer set search_path = public as $$ select true $$;`) }));
  assert.equal(result.ok, false); assert.deepEqual(calls, ['dry-run']);
  assert.equal(result.message, 'Not applied: the database changed during the checks.');
  assert.equal(await recorded(db), 373);
  await db.close();
});

test('a history that is not exactly the 373, a function changed by hand, or part of the step already there, does not start', async () => {
  // One short: the step before has not run.
  let { db, client } = await hosted(372);
  let calls = [];
  let result = await run(client, fakeCli(db, calls));
  assert.equal(result.ok, false); assert.deepEqual(calls, []);
  assert.match(result.message, /^Not started: the hosted history is not exactly the 373 migrations expected \(it records 372\)\. The step before this one has to have run\./);
  await db.close();

  ({ db, client } = await hosted());
  const refused = async (sql, pattern, undo) => {
    await db.exec(sql);
    calls = [];
    result = await run(client, fakeCli(db, calls));
    assert.equal(result.ok, false, sql); assert.deepEqual(calls, []);
    assert.match(result.message, /^Not started: the part of the schema these two migrations touch is not, on the hosted database, what the tested database holds after the same 373:/);
    assert.match(result.message, pattern);
    assert.equal(await recorded(db), 373);
    await db.exec(undo);
    await untouched(db);
  };
  // The first of the two applied by hand, with no history row.
  await refused('begin; alter function public.validate_review_assignment() security definer; commit;', /1 expected and not found:\s+function\|validate_review_assignment\(\)\|definer=false\|.*\s+1 found and not expected:\s+function\|validate_review_assignment\(\)\|definer=true\|/, 'alter function public.validate_review_assignment() security invoker;');
  // A trigger switched off.
  await refused('alter table public.content_review_decisions disable trigger crd_validate;', /trigger\|content_review_decisions\|crd_validate\|on=D\|/, 'alter table public.content_review_decisions enable trigger crd_validate;');
  // A trigger nobody wrote a migration for.
  await refused(`create function public.synthetic_extra() returns trigger language plpgsql as $$ begin return new; end $$; create trigger synthetic_extra before insert on public.reviewer_profiles for each row execute function public.synthetic_extra();`,
    /1 found and not expected:\s+trigger\|reviewer_profiles\|synthetic_extra\|/, 'drop trigger synthetic_extra on public.reviewer_profiles; drop function public.synthetic_extra();');
  // The table already there.
  await refused(`create table public.${NEW_TABLE} (decision_id uuid primary key);`, /table\|review_approvals_set_aside\|rls=false\|forced=false/, `drop table public.${NEW_TABLE};`);
  // A history row too many, for a migration this step does not know.
  await db.exec(`insert into supabase_migrations.schema_migrations (version, name) values ('20270101000000', 'later');`);
  result = await run(client, fakeCli(db, calls));
  assert.equal(result.ok, false);
  assert.match(result.message, /not exactly the 373 migrations expected \(it records 374\)/);
  await db.exec(`delete from supabase_migrations.schema_migrations where version = '20270101000000';`);

  // Not the postgres database, or not as postgres.
  result = await run({ query: async (sql) => client.query(sql.replace('current_database() as database', `'other'::text as database`)) }, fakeCli(db, calls));
  assert.equal(result.message, 'Not started: not connected to the postgres database as postgres.');
  // A check that cannot be completed is said as that, and nothing is tried.
  result = await run({ query: async () => { throw new Error('connection reset secret-host'); } }, fakeCli(db, calls));
  assert.equal(result.message, 'Not applied: a check could not be completed.');
  assert.deepEqual(calls, []);
  await db.close();
});

test('a failure while applying is said as it is, without the CLI\'s own words', async () => {
  // The CLI fails having applied nothing.
  let { db, client } = await hosted();
  let calls = [];
  let result = await run(client, fakeCli(db, calls, { apply: false, code: 1 }));
  assert.equal(result.ok, false); assert.deepEqual(calls, ['dry-run', 'apply']);
  assert.match(result.message, /^The CLI reported a failure while applying\. Possible categories: .*The history now records 373 migrations\. Stop; compare history and schema before anything else\./);
  assert.ok(!result.message.includes('secret-value'));
  // It says success and applied nothing.
  calls = [];
  result = await run(client, fakeCli(db, calls, { apply: false }));
  assert.equal(result.ok, false);
  assert.match(result.message, /^The CLI reported success, but the history records 373 migrations and is not the 375 expected\. Stop and investigate\.$/);
  // It applied both and reports a failure.
  calls = [];
  result = await run(client, fakeCli(db, calls, { code: 1 }));
  assert.equal(result.ok, false);
  assert.match(result.message, /The history now records 375 migrations\./);
  await db.close();

  // It says success, records both, and what is there is not what was rehearsed.
  ({ db, client } = await hosted());
  const half = async (args) => {
    if (args.includes('--dry-run')) return { code: 0, output: names(pending) };
    for (const name of pending) { await db.exec(sqlOf(name)); await db.exec(record(name)); }
    await db.exec('alter table public.reviewer_profiles disable trigger reviewer_profiles_apply_suspension;');
    return { code: 0, output: '' };
  };
  result = await run(client, half);
  assert.equal(result.ok, false);
  assert.match(result.message, /^All 375 migrations are recorded, but the functions, triggers and table they make are not as the tested database has them:\s+1 expected and not found:\s+trigger\|reviewer_profiles\|reviewer_profiles_apply_suspension\|on=O\|/);
  await db.close();
  // …or the roles hold something more.
  ({ db, client } = await hosted());
  const generous = async (args) => {
    if (args.includes('--dry-run')) return { code: 0, output: names(pending) };
    for (const name of pending) { await db.exec(sqlOf(name)); await db.exec(record(name)); }
    await db.exec(`grant insert on public.${NEW_TABLE} to authenticated;`);
    return { code: 0, output: '' };
  };
  result = await run(client, generous);
  assert.equal(result.ok, false);
  assert.match(result.message, /^All 375 migrations are recorded, but the API roles do not hold what the tested database gives them:\s+Privileges on existing objects: 1 held on the hosted database and not on the tested one:\s+table\|authenticated\|review_approvals_set_aside\|insert/);
  await db.close();

  // The connection is lost after the apply began: the outcome is not known, and that is what is said.
  ({ db, client } = await hosted());
  let applying = false;
  const dropping = { query: async (sql) => { if (applying) throw new Error('connection reset secret-host'); return client.query(sql); } };
  const cliThatDrops = async (args) => { if (!args.includes('--dry-run')) applying = true; return { code: 0, output: names(pending) }; };
  result = await run(dropping, cliThatDrops);
  assert.equal(result.ok, false);
  assert.match(result.message, /^The outcome of the apply, or of the checks after it, is not known\. Compare history and schema before anything else\./);
  assert.ok(!result.message.includes('secret-host'));
  await db.close();
});
