// The plan for the one migration after the 376 (a rating counts while its
// words wait), run against a real engine (PGlite) holding the real
// migrations, with a stand-in for the CLI. What this cannot show: the hosted
// database's own behaviour, the pooler, or the real CLI. The hosted run
// rehearses on the hosted database for that, and compares what it finds there
// with the lines this test builds.
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { APPLIED_COUNT, APPLIED_HASH, FACTS, NAME, PENDING, PENDING_HASH, REPLACED, expectedFacts, factProblems, factsOfTested, localChainProblem, plan377 } from './hosted-migration-377.mjs';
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
// The hosted project as this step needs to find it: the 376 and their history.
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
// A CLI that applies the migration with its history row, as the real one
// does, and then reports `code`.
const fakeCli = (db, calls, { apply = true, code = 0, dryNames = pending, during = null } = {}) => async (args) => {
  calls.push(args.includes('--dry-run') ? 'dry-run' : 'apply');
  if (args.includes('--dry-run')) { if (during) await during(); return { code: 0, output: names(dryNames) }; }
  if (apply) for (const name of pending) { await db.exec(sqlOf(name)); await db.exec(record(name)); }
  return { code, output: code ? 'permission denied secret-value' : '' };
};
const run = (client, runCli, over = {}) => plan377({ client, runCli, target: 'not-a-real-url', applied, pending, expected, facts, readSql: sqlOf, log: () => {}, ...over });
const factsOf = async (db) => (await db.query(FACTS)).rows.map((r) => r.line);
const recorded = async (db) => (await db.query('select count(*)::int as n from supabase_migrations.schema_migrations')).rows[0].n;
const untouched = async (db) => { assert.equal(await recorded(db), 376); assert.deepEqual(await factsOf(db), facts.before); };

const id = (n) => `00000000-0000-4000-8000-0000000000${n}`;
const TEACHER = id('a1'); const STAFF = id('a2');
const COURSE = id('c0'); const VERSION = id('c1'); const OTHER = id('c2'); const OTHER_VERSION = id('c3');
const LEARNERS = ['b1', 'b2', 'b3', 'b4'].map(id); const PROFILES = ['d1', 'd2', 'd3', 'd4'].map(id); const REVIEWS = ['e1', 'e2', 'e3', 'e4'].map(id);
// A project somebody has used: on one course a rating with no words (5), a
// rating whose words wait (2) and a review staff withdrew (1); on another, a
// rating whose words wait (4) and nothing else. Written as the server writes,
// with the triggers set aside: this is a fixture, not a test of them.
async function used(db) {
  await db.exec(`set session_replication_role = replica;
    insert into auth.users (id, email) values ('${TEACHER}', 'teacher@example.test'), ('${STAFF}', 'staff@example.test'),
      ${LEARNERS.map((u, i) => `('${u}', 'learner${i}@example.test')`).join(', ')};
    insert into public.user_profiles (user_id, display_name, country_code, timezone)
      select u.id, split_part(u.email, '@', 1), 'UG', 'Africa/Kampala' from auth.users u on conflict (user_id) do nothing;
    insert into public.user_role_assignments (user_id, role_id, assigned_by) select '${STAFF}', r.id, '${STAFF}' from public.roles r where r.code = 'platform_admin';
    insert into public.learner_profiles (id, linked_user_id, display_name, learner_type, age_band) values
      ${LEARNERS.map((u, i) => `('${PROFILES[i]}', '${u}', 'Step learner ${i}', 'adult', '18+')`).join(', ')};
    insert into public.courses (id, slug, title, audience, created_by, status) values ('${COURSE}', 'step-377', 'Step 377', 'both', '${TEACHER}', 'active'), ('${OTHER}', 'step-377-b', 'Step 377 B', 'both', '${TEACHER}', 'active');
    insert into public.course_versions (id, course_id, version_number, language, created_by, version_status) values ('${VERSION}', '${COURSE}', 1, 'en', '${TEACHER}', 'published'), ('${OTHER_VERSION}', '${OTHER}', 1, 'en', '${TEACHER}', 'published');
    insert into public.course_reviews (id, course_id, course_version_id, learner_profile_id, written_by, rating, body, visibility_state, withdrawn_reason, moderated_by, moderated_at, updated_at) values
      ('${REVIEWS[0]}', '${COURSE}', '${VERSION}', '${PROFILES[0]}', '${LEARNERS[0]}', 5, null, 'visible', null, null, null, '2026-11-20 10:00:00+00'),
      ('${REVIEWS[1]}', '${COURSE}', '${VERSION}', '${PROFILES[1]}', '${LEARNERS[1]}', 2, 'Too fast for a beginner.', 'pending', null, null, null, '2026-11-21 10:00:00+00'),
      ('${REVIEWS[2]}', '${COURSE}', '${VERSION}', '${PROFILES[2]}', '${LEARNERS[2]}', 1, 'Call this number.', 'withdrawn', 'Advertises.', '${STAFF}', '2026-11-22 11:00:00+00', '2026-11-22 11:00:00+00'),
      ('${REVIEWS[3]}', '${OTHER}', '${OTHER_VERSION}', '${PROFILES[3]}', '${LEARNERS[3]}', 4, 'Clear lessons.', 'pending', null, null, null, '2026-11-23 10:00:00+00');
    set session_replication_role = origin;`);
}
const rowsOf = async (db) => (await db.query(`select string_agg(visibility_state || ' ' || rating::text || ' ' || coalesce(body, '-') || ' ' || to_char(updated_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI:SS'), ',' order by id) as reviews from public.course_reviews`)).rows[0].reviews;
const START = 'visible 5 - 2026-11-20 10:00:00,pending 2 Too fast for a beginner. 2026-11-21 10:00:00,withdrawn 1 Call this number. 2026-11-22 11:00:00,pending 4 Clear lessons. 2026-11-23 10:00:00';
// What a visitor who is not signed in is given for a course: the numbers, and how many reviews they can read.
async function asVisitor(db, course) {
  await db.exec(`begin; select set_config('request.jwt.claims', '', true); set local role anon;`);
  try {
    const { rows: [s] } = await db.query(`select average_rating::text as average, review_count::int as count, rating_rows::text as rows from public.course_review_summary('${course}')`);
    const { rows: [r] } = await db.query(`select count(*)::int as n, coalesce(string_agg(coalesce(body, '-'), ',' order by id), '') as words from public.course_reviews where course_id = '${course}'`);
    return `${s.average} from ${s.count} ${s.rows}; reads ${r.n} (${r.words})`;
  } finally { await db.exec('rollback'); }
}
const USED_BEFORE = '4 learners\' reviews \\(2 with words waiting for staff, 1 withdrawn\\), of which the function counts 1';
const USED_AFTER = '4 learners\' reviews \\(2 with words waiting for staff, 1 withdrawn\\), of which the function counts 3';
const EMPTY = '0 learners\' reviews \\(0 with words waiting for staff, 0 withdrawn\\), of which the function counts 0';

test('the reviewed file is pinned, and a later migration does not widen the step', () => {
  assert.equal(applied.length, 376);
  assert.equal(applied.at(-1), '20261281169000_compare_what_was_read_under_the_lock.sql');
  assert.deepEqual(pending, PENDING);
  assert.deepEqual(pending, ['20261281170000_a_rating_counts_while_its_words_wait.sql']);
  assert.equal(chainHash(applied), APPLIED_HASH);
  assert.equal(chainHash(pending), PENDING_HASH);
  assert.equal(localChainProblem(chain), null);
  const pinned = (list) => (list.length === APPLIED_COUNT ? APPLIED_HASH : PENDING_HASH);
  assert.match(localChainProblem([...chain, '20270101000000_later.sql'], pinned), /not exactly the one reviewed/);
  assert.match(localChainProblem(chain.slice(0, -1), pinned), /not exactly the one reviewed/);
  assert.match(localChainProblem([...applied, '20261281170000_another_name.sql'], pinned), /not exactly the one reviewed/);
  assert.match(localChainProblem(chain, (list) => (list.length === APPLIED_COUNT ? APPLIED_HASH : 'changed')), /changed since it was reviewed/);
  assert.match(localChainProblem(chain, () => 'changed'), /first 376/);
  // It can be rehearsed: nothing in it ends or escapes a transaction.
  for (const name of pending) assert.equal(unsafeInsideTransaction(sqlOf(name)), false, name);
});

test('the migration replaces one function where it stands and describes three things, and the lines kept in the repository are the ones the tested database gives', async () => {
  const sql = pending.map(sqlOf).join('\n').replace(/--[^\n]*/g, '');
  // One function, replaced in place: the same name and the same argument, so nobody who may call it has to be told again.
  const made = [...sql.matchAll(/^create or replace function public\.([a-z_]+)\s*\(([^)]*)\)/gm)].map(([, name, args]) => `${name}(${args.trim().split(/\s+/).slice(1).join(' ')})`);
  assert.deepEqual(made, [REPLACED]);
  assert.equal(/^(create function|drop )/m.test(sql), false, 'the migration makes or drops something else');
  // Outside the body it does nothing but replace the one and describe three things.
  const outside = sql.replace(/\$([A-Za-z_0-9]*)\$[\s\S]*?\$\1\$/g, "''").replace(/'(?:[^']|'')*'/g, "''");
  const verbs = [...outside.matchAll(/^([a-z]+(?: [a-z]+){0,2}) /gm)].map((m) => m[1]).filter((verb) => /^(drop|create|revoke|grant|comment|insert|update|delete|truncate|alter|do|select|notify|begin|commit)\b/.test(verb));
  assert.deepEqual(verbs, ['create or replace', 'comment on function', 'comment on table', 'comment on column']);
  assert.equal(/\b(index|policy|trigger|grant|revoke)\b/i.test(outside), false, 'the migration names an index, a policy, a trigger or a grant outside the function body');
  // The body counts the same reviews for the average and for the rows, and never one that was withdrawn.
  const body = sql.match(/\$\$([\s\S]*?)\$\$/)[1];
  assert.deepEqual([...body.matchAll(/visibility_state\s+in\s*\(([^)]*)\)/g)].map((m) => m[1].replace(/\s+/g, '')), ["'visible','pending'", "'visible','pending'"]);
  assert.equal(/withdrawn|visibility_state\s*(=|<>|!=|not)/.test(body), false);

  assert.deepEqual(await factsOfTested(APPLIED_COUNT), facts.before);
  assert.deepEqual(await factsOfTested(APPLIED_COUNT + PENDING.length), facts.after);
  // What changes: the body and the three descriptions. Each differs, and nothing else does.
  const changed = facts.before.map((line, i) => [line, facts.after[i]]).filter(([a, b]) => a !== b);
  assert.deepEqual(changed.map(([a]) => a.split('|').slice(0, 2).join('|')), ['described|column', 'described|function', 'described|table', `function|${REPLACED}`]);
  const present = /^function\|course_review_summary\(uuid\)\|definer=true\|settings=search_path=public\|returns=TABLE\(average_rating numeric, review_count bigint, rating_rows jsonb\)\|arguments=p_course_id uuid\|body=[0-9a-f]{32}$/;
  for (const lines of [facts.before, facts.after]) {
    assert.match(lines.find((l) => l.startsWith('function|')), present);
    // One function of the name: two would be an ambiguity to the request server.
    assert.deepEqual(lines.filter((l) => l.startsWith('named|')), [`named|${NAME}|p_course_id uuid`]);
    // The policy that keeps waiting words from everybody but their writer and staff, in force, and the one trigger.
    assert.deepEqual(lines.filter((l) => l.startsWith('policy|')).map((l) => l.replace(/\|using=[0-9a-f]{32}\|/, '|using=…|')), ['policy|course_reviews|course_reviews_read|for=r|permissive=true|to=anon,authenticated|using=…|check=nothing']);
    assert.ok(lines.includes('secured|course_reviews|rows=true|forced=false'));
    assert.deepEqual(lines.filter((l) => l.startsWith('trigger|')), ['trigger|course_reviews|course_reviews_set_updated_at|on=O|when=19|runs=set_updated_at']);
    assert.equal(lines.filter((l) => l.startsWith('described|')).length, 3);
    assert.equal(lines.some((l) => l.endsWith('|nothing') && l.startsWith('described|')), false, 'something this step describes has no description');
  }
  assert.equal(facts.after.length, facts.before.length);

  // What a difference looks like in a log. No expected line is cut short there: two that differ only at the end must not look alike.
  for (const line of [...facts.before, ...facts.after]) assert.ok(line.length < 300 && factProblems([line], []).join('').endsWith(line), line);
  assert.deepEqual(factProblems(facts.before, facts.before), []);
  assert.deepEqual(factProblems(['a', 'b'], ['b', 'c']), ['1 expected and not found:\n    a', '1 found and not expected:\n    c']);
  assert.throws(() => expectedFacts(new URL('../package.json', import.meta.url)), /shape/);
});

test('rehearses, applies the one, and finds the function of the tested database', async () => {
  const { db, client } = await hosted();
  await untouched(db);
  const calls = []; const said = [];
  const result = await run(client, fakeCli(db, calls), { log: (line) => said.push(line) });
  assert.equal(result.ok, true, result.message);
  assert.deepEqual(calls, ['dry-run', 'apply']);
  assert.match(said[0], new RegExp(`^Hosted history is exactly the 376 expected; the function to be replaced is line for line that of the tested database, there is no other function of its name, and the three descriptions, the policy and the trigger on the table are the same; ${EMPTY}, which is every one that is visible\\.$`));
  assert.match(said[1], /^Rehearsal on the hosted database: the migration ran inside one transaction and was rolled back; with it, the function, every function of its name, the three descriptions, the policy and the trigger on the table were line for line those of the tested database, every learner's review was as before, and the function counted 0 of the 0, which is every one that is not withdrawn;/);
  assert.match(said[1], new RegExp(`exactly the ${expected.privileges.length} privileges`));
  assert.equal(said[2], 'CLI dry-run names exactly the one. Applying.');
  assert.equal(said.length, 3);
  assert.match(result.message, new RegExp(`^Applied\\. The history records all 377 migrations in order; the function, every function of its name, the three descriptions, the policy and the trigger on the table are line for line those of the tested database; ${EMPTY}, each review as before; no review has words waiting, so no number on any course page moves; and anon and authenticated hold exactly`));
  assert.match(result.message, /no review was written and no page was read\.$/);
  assert.equal(await recorded(db), 377);
  assert.deepEqual(await factsOf(db), facts.after);

  // A second run applies nothing and only compares.
  const again = [];
  const second = await run(client, fakeCli(db, again));
  assert.equal(second.ok, true, second.message); assert.deepEqual(again, []);
  assert.match(second.message, new RegExp(`^Nothing applied: all 377 migrations are already recorded; the function, every function of its name, the three descriptions, the policy and the trigger on the table are line for line those of the tested database; ${EMPTY}, which is every one that is not withdrawn; and anon`));
  // …and says so when a role has lost what the tested database gives it.
  await db.exec(`revoke execute on function public.${REPLACED} from anon;`);
  const third = await run(client, fakeCli(db, again));
  assert.equal(third.ok, false); assert.deepEqual(again, []);
  assert.match(third.message, /held on the tested database and not on the hosted one:\s+function\|anon\|course_review_summary\(/);
  await db.exec(`grant execute on function public.${REPLACED} to anon;`);
  // …when the function as it was has been put back…
  const now = (await db.query(`select pg_get_functiondef(to_regprocedure('public.${REPLACED}')) as def`)).rows[0].def;
  await db.exec(now.replaceAll("in ('visible', 'pending')", "= 'visible'"));
  const fourth = await run(client, fakeCli(db, again));
  assert.equal(fourth.ok, false); assert.deepEqual(again, []);
  assert.match(fourth.message, /already recorded, but what the last one makes is not as the tested database has it:\s+1 expected and not found:\s+function\|course_review_summary\(uuid\)\|definer=true\|.*\s+1 found and not expected:\s+function\|course_review_summary\(uuid\)\|definer=true\|/);
  await db.exec(now);
  assert.deepEqual(await factsOf(db), facts.after);
  // …when another function of the name stands beside it…
  await db.exec(`create function public.course_review_summary(p_course_id uuid, p_extra integer) returns integer language sql as $$ select 0 $$;`);
  const fifth = await run(client, fakeCli(db, again));
  assert.equal(fifth.ok, false); assert.deepEqual(again, []);
  assert.match(fifth.message, /1 found and not expected:\s+named\|course_review_summary\|p_course_id uuid, p_extra integer$/m);
  await db.exec('drop function public.course_review_summary(uuid, integer);');
  // …and when the policy that keeps waiting words from visitors has been opened.
  await db.exec(`alter policy course_reviews_read on public.course_reviews using (true);`);
  const sixth = await run(client, fakeCli(db, again));
  assert.equal(sixth.ok, false); assert.deepEqual(again, []);
  assert.match(sixth.message, /1 expected and not found:\s+policy\|course_reviews\|course_reviews_read\|for=r\|.*\s+1 found and not expected:\s+policy\|course_reviews\|course_reviews_read\|for=r\|/);
  await db.close();
});

test('a project somebody has used: every review is as it was, the ratings whose words wait begin to count, and the words stay unread', async () => {
  const { db, client } = await hosted();
  await used(db);
  assert.equal(await rowsOf(db), START);
  // Before: one rating of the four is counted, and a visitor reads one review with nothing in it.
  assert.equal(await asVisitor(db, COURSE), '5.0 from 1 {"5": 1}; reads 1 (-)');
  assert.equal(await asVisitor(db, OTHER), '0.0 from 0 {}; reads 0 ()');
  const calls = []; const said = [];
  const result = await run(client, fakeCli(db, calls), { log: (line) => said.push(line) });
  assert.equal(result.ok, true, result.message);
  assert.deepEqual(calls, ['dry-run', 'apply']);
  assert.match(said[0], new RegExp(`${USED_BEFORE}, which is every one that is visible\\.$`));
  assert.match(said[1], /every learner's review was as before, and the function counted 3 of the 4, which is every one that is not withdrawn;/);
  assert.match(result.message, new RegExp(`${USED_AFTER}, each review as before; 2 ratings whose words wait are counted from now, and the numbers on the course pages they belong to move; and anon`));
  assert.equal(await rowsOf(db), START);
  // What was applied is the thing itself. The rating whose words wait is in the numbers; the withdrawn one is not; and the words are still nobody's to read.
  assert.equal(await asVisitor(db, COURSE), '3.5 from 2 {"2": 1, "5": 1}; reads 1 (-)');
  assert.equal(await asVisitor(db, OTHER), '4.0 from 1 {"4": 1}; reads 0 ()');
  // A run after that only compares, and says what it found.
  const again = [];
  const second = await run(client, fakeCli(db, again));
  assert.equal(second.ok, true, second.message); assert.deepEqual(again, []);
  assert.match(second.message, new RegExp(`${USED_AFTER}, which is every one that is not withdrawn; and anon and authenticated hold exactly`));
  await db.close();

  // One rating waiting is said as one.
  const one = await hosted();
  await used(one.db);
  await one.db.exec(`set session_replication_role = replica; delete from public.course_reviews where id = '${REVIEWS[3]}'; set session_replication_role = origin;`);
  const single = await run(one.client, fakeCli(one.db, []));
  assert.equal(single.ok, true, single.message);
  assert.match(single.message, /; 1 rating whose words wait is counted from now, and the numbers on the course pages they belong to move; and anon/);
  await one.db.close();
});

test('stops before applying, and leaves nothing, when a check fails', async () => {
  const { db, client } = await hosted();
  await used(db);
  const attempt = async (over, cliOver = {}) => {
    const calls = [];
    const result = await run(client, fakeCli(db, calls, cliOver), over);
    assert.equal(result.ok, false, result.message);
    assert.ok(!calls.includes('apply'), 'the CLI was asked to apply');
    await untouched(db); assert.equal(await rowsOf(db), START);
    assert.equal(await asVisitor(db, COURSE), '5.0 from 1 {"5": 1}; reads 1 (-)');
    return { message: result.message, calls };
  };
  const and = (more) => ({ readSql: (name) => `${sqlOf(name)}\n${more}` });
  const swap = (from, to) => ({ readSql: (name) => { const sql = sqlOf(name); assert.ok(sql.includes(from), from); return sql.replaceAll(from, to); } });
  // A migration that fails: named, with the database's code, and nothing else of its words.
  let tried = await attempt(and('select 1 from public.no_such_table;'));
  assert.match(tried.message, /^Not applied\. Rehearsal stopped in 20261281170000_a_rating_counts_while_its_words_wait\.sql\. SQLSTATE 42P01: .*\nThe rehearsal's transaction was rolled back\.$/);
  assert.deepEqual(tried.calls, []);
  // One whose function is not the one reviewed: it counts the withdrawn as well.
  tried = await attempt(swap("in ('visible', 'pending')", "in ('visible', 'pending', 'withdrawn')"));
  assert.match(tried.message, /^Not applied\. In rehearsal the migration did not leave what the tested database holds after all 377:\s+1 expected and not found:\s+function\|course_review_summary\(uuid\)\|definer=true\|/);
  assert.deepEqual(tried.calls, []);
  // One that no longer runs with its owner's rights: a visitor could then count only what they may read.
  tried = await attempt(swap('security definer', 'security invoker'));
  assert.match(tried.message, /1 found and not expected:\s+function\|course_review_summary\(uuid\)\|definer=false\|/);
  // One that says something else about what is counted.
  tried = await attempt(swap('A withdrawn review is in neither number.', 'A withdrawn review is in both.'));
  assert.match(tried.message, /1 expected and not found:\s+described\|function\|[0-9a-f]{32}\s+1 found and not expected:\s+described\|function\|[0-9a-f]{32}/);
  // One that opens the words that wait to everybody, or switches the policies off.
  tried = await attempt(and('alter policy course_reviews_read on public.course_reviews using (true);'));
  assert.match(tried.message, /1 expected and not found:\s+policy\|course_reviews\|course_reviews_read\|/);
  tried = await attempt(and('alter table public.course_reviews disable row level security;'));
  assert.match(tried.message, /1 expected and not found:\s+secured\|course_reviews\|rows=true\|forced=false\s+1 found and not expected:\s+secured\|course_reviews\|rows=false\|/);
  // One that leaves the trigger that moves a review's clock off.
  tried = await attempt(and('alter table public.course_reviews disable trigger course_reviews_set_updated_at;'));
  assert.match(tried.message, /1 expected and not found:\s+trigger\|course_reviews\|course_reviews_set_updated_at\|on=O\|/);
  // One that writes a row: a review published, re-rated, touched or removed.
  for (const row of [
    `update public.course_reviews set visibility_state = 'visible' where id = '${REVIEWS[1]}';`,
    `update public.course_reviews set rating = 5 where id = '${REVIEWS[1]}';`,
    `update public.course_reviews set updated_at = updated_at + interval '1 second' where id = '${REVIEWS[0]}';`,
    `delete from public.course_reviews where id = '${REVIEWS[2]}';`,
  ]) {
    tried = await attempt(and(`set local session_replication_role = replica; ${row} set local session_replication_role = origin;`));
    assert.match(tried.message, /^Not applied\. In rehearsal the migration changed a row it is meant to leave alone \(.*\)\. Nothing was changed\.$/, row);
    assert.deepEqual(tried.calls, []);
  }
  // One that takes from a role what the tested database gives it, or gives it more.
  tried = await attempt(and(`revoke execute on function public.${REPLACED} from anon;`));
  assert.match(tried.message, /^Not applied\. The migration ran in rehearsal, but would not leave the API roles as the tested database has them:\s+Privileges on existing objects: 1 held on the tested database and not on the hosted one:\s+function\|anon\|course_review_summary\(/);
  tried = await attempt(and('grant update on public.course_reviews to authenticated;'));
  assert.match(tried.message, /would not leave the API roles as the tested database has them:\s+Privileges on existing objects: \d+ held on the hosted database and not on the tested one:\s+\S*authenticated\S*course_reviews/);
  assert.deepEqual(tried.calls, []);
  // A dry-run that names something else, something more, or nothing.
  for (const dryNames of [['20261281170000_another_name.sql'], [...pending, '20270101000000_later.sql'], []]) {
    tried = await attempt({}, { dryNames });
    assert.equal(tried.message, 'Not applied: the CLI dry-run does not name exactly the one reviewed migration.');
    assert.deepEqual(tried.calls, ['dry-run']);
  }
  await db.close();
});

test('a function whose body is the one expected and whose answer is not: the answer is what is believed', async () => {
  // The lines say the function is the reviewed one. What it counts is asked of it all the same, over the rows that are there.
  const { db, client } = await hosted();
  await used(db);
  const lying = (wrong) => ({ query: async (sql) => {
    const result = await client.query(sql);
    if (/as counted,/.test(sql) && result.rows?.[0]) result.rows[0].counted = wrong(result.rows[0]);
    return result;
  } });
  let calls = [];
  let result = await run(lying(() => 3), fakeCli(db, calls));
  assert.equal(result.ok, false); assert.deepEqual(calls, []);
  assert.match(result.message, /^Not started: the function on the hosted database does not count exactly the reviews that are visible \(4 learners' reviews \(2 with words waiting for staff, 1 withdrawn\), of which the function counts 3\), though its body is the one expected\. Stop and investigate\.$/);
  // In rehearsal: it must count every one that is not withdrawn, no fewer and no more.
  for (const wrong of [1, 4]) {
    let asked = 0;
    calls = [];
    result = await run(lying((row) => { asked += 1; return asked === 2 ? wrong : row.counted; }), fakeCli(db, calls));
    assert.equal(result.ok, false, String(wrong)); assert.deepEqual(calls, []);
    assert.match(result.message, new RegExp(`^Not applied\\. In rehearsal the function did not count every review that is not withdrawn \\(4 learners' reviews \\(2 with words waiting for staff, 1 withdrawn\\), of which the function counts ${wrong}\\)\\. Nothing was changed\\.$`));
    await untouched(db); assert.equal(await rowsOf(db), START);
  }
  await db.close();
});

test('a change made by somebody else during the checks stops the step; a review written meanwhile does not', async () => {
  // Somebody replaces the function between the rehearsal and the apply.
  const { db, client } = await hosted();
  let calls = [];
  let result = await run(client, fakeCli(db, calls, { during: () => db.exec(`create or replace function public.course_review_summary(p_course_id uuid) returns table (average_rating numeric, review_count bigint, rating_rows jsonb) language sql stable security definer set search_path = public as $$ select 0::numeric, 0::bigint, '{}'::jsonb $$;`) }));
  assert.equal(result.ok, false); assert.deepEqual(calls, ['dry-run']);
  assert.equal(result.message, 'Not applied: the database changed during the checks.');
  assert.equal(await recorded(db), 376);
  await db.close();
  // Somebody else records the migration meanwhile.
  calls = [];
  const other = await hosted();
  result = await run(other.client, fakeCli(other.db, calls, { during: () => other.db.exec(record('20270101000000_later.sql')) }));
  assert.equal(result.ok, false); assert.deepEqual(calls, ['dry-run']);
  assert.equal(result.message, 'Not applied: the database changed during the checks.');
  // A review written meanwhile is not a change to what this step touches: the site is in use, and the migration writes no row.
  await other.db.exec(`delete from supabase_migrations.schema_migrations where version = '20270101000000';`);
  calls = [];
  result = await run(other.client, fakeCli(other.db, calls, { during: () => used(other.db) }));
  assert.equal(result.ok, true, result.message); assert.deepEqual(calls, ['dry-run', 'apply']);
  assert.match(result.message, new RegExp(`the learners' reviews are NOT as they were before the apply \\(${USED_AFTER} where there were ${EMPTY}, or what one of them holds\\): somebody used the site meanwhile`));
  await other.db.close();
});

test('a history that is not exactly the 376, something changed by hand, or part of the step already there, does not start', async () => {
  // One short: the step before has not run.
  let { db, client } = await hosted(375);
  let calls = [];
  let result = await run(client, fakeCli(db, calls));
  assert.equal(result.ok, false); assert.deepEqual(calls, []);
  assert.match(result.message, /^Not started: the hosted history is not exactly the 376 migrations expected \(it records 375\)\. The step before this one has to have run\./);
  await db.close();

  ({ db, client } = await hosted());
  const refused = async (sql, pattern, undo) => {
    await db.exec(sql);
    calls = [];
    result = await run(client, fakeCli(db, calls));
    assert.equal(result.ok, false, sql); assert.deepEqual(calls, []);
    assert.match(result.message, /^Not started: the part of the schema this migration touches or relies on is not, on the hosted database, what the tested database holds after the same 376:/);
    assert.match(result.message, pattern);
    assert.equal(await recorded(db), 376);
    await db.exec(undo);
    await untouched(db);
  };
  // The function no longer run with its owner's rights.
  await refused(`alter function public.${REPLACED} security invoker;`, /1 expected and not found:\s+function\|course_review_summary\(uuid\)\|definer=true\|.*\s+1 found and not expected:\s+function\|course_review_summary\(uuid\)\|definer=false\|/, `alter function public.${REPLACED} security definer;`);
  // The migration applied by hand, with no history row: the body and the three descriptions are already the new ones.
  const original = await db.query(`select pg_get_functiondef(to_regprocedure('public.${REPLACED}')) as def,
    obj_description(to_regprocedure('public.${REPLACED}'), 'pg_proc') as f, obj_description('public.course_reviews'::regclass, 'pg_class') as t,
    (select col_description(a.attrelid, a.attnum) from pg_attribute a where a.attrelid = 'public.course_reviews'::regclass and a.attname = 'visibility_state') as c`);
  const lit = (text) => `'${text.replaceAll("'", "''")}'`;
  await refused(sqlOf(pending[0]), /4 expected and not found:[\s\S]*4 found and not expected:[\s\S]*part of this step is already there/,
    `${original.rows[0].def}; comment on function public.${REPLACED} is ${lit(original.rows[0].f)}; comment on table public.course_reviews is ${lit(original.rows[0].t)}; comment on column public.course_reviews.visibility_state is ${lit(original.rows[0].c)};`);
  // Another function of the name, which the request server could not choose between.
  await refused(`create function public.course_review_summary(p_course_id uuid, p_extra integer) returns integer language sql as $$ select 0 $$;`,
    /1 found and not expected:\s+named\|course_review_summary\|p_course_id uuid, p_extra integer$/m, 'drop function public.course_review_summary(uuid, integer);');
  // A second policy that lets a visitor read what waits, the trigger switched off, and a trigger nobody wrote a migration for.
  await refused(`create policy synthetic_open on public.course_reviews for select to anon using (true);`, /1 found and not expected:\s+policy\|course_reviews\|synthetic_open\|for=r\|permissive=true\|to=anon\|/, 'drop policy synthetic_open on public.course_reviews;');
  await refused('alter table public.course_reviews disable trigger course_reviews_set_updated_at;', /trigger\|course_reviews\|course_reviews_set_updated_at\|on=D\|/, 'alter table public.course_reviews enable trigger course_reviews_set_updated_at;');
  await refused(`create function public.synthetic_extra() returns trigger language plpgsql as $$ begin return new; end $$; create trigger synthetic_extra before insert on public.course_reviews for each row execute function public.synthetic_extra();`,
    /1 found and not expected:\s+trigger\|course_reviews\|synthetic_extra\|/, 'drop trigger synthetic_extra on public.course_reviews; drop function public.synthetic_extra();');
  // A history row too many, for a migration this step does not know.
  await db.exec(`insert into supabase_migrations.schema_migrations (version, name) values ('20270101000000', 'later');`);
  result = await run(client, fakeCli(db, calls));
  assert.equal(result.ok, false);
  assert.match(result.message, /not exactly the 376 migrations expected \(it records 377\)/);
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
  assert.match(result.message, /^The CLI reported a failure while applying\. Possible categories: .*The history now records 376 migrations\. Stop; compare history and schema before anything else\./);
  assert.ok(!result.message.includes('secret-value'));
  // It says success and applied nothing.
  calls = [];
  result = await run(client, fakeCli(db, calls, { apply: false }));
  assert.equal(result.ok, false);
  assert.match(result.message, /^The CLI reported success, but the history records 376 migrations and is not the 377 expected\. Stop and investigate\.$/);
  // It applied the one and reports a failure.
  calls = [];
  result = await run(client, fakeCli(db, calls, { code: 1 }));
  assert.equal(result.ok, false);
  assert.match(result.message, /The history now records 377 migrations\./);
  await db.close();

  // It says success, records it, and what is there is not what was rehearsed.
  ({ db, client } = await hosted());
  const half = async (args) => {
    if (args.includes('--dry-run')) return { code: 0, output: names(pending) };
    for (const name of pending) { await db.exec(sqlOf(name)); await db.exec(record(name)); }
    await db.exec(`alter function public.${REPLACED} security invoker;`);
    return { code: 0, output: '' };
  };
  result = await run(client, half);
  assert.equal(result.ok, false);
  assert.match(result.message, /^All 377 migrations are recorded, but what the last one makes is not as the tested database has it:\s+1 expected and not found:\s+function\|course_review_summary\(uuid\)\|definer=true\|/);
  await db.close();
  // …or the roles hold something more.
  ({ db, client } = await hosted());
  const generous = async (args) => {
    if (args.includes('--dry-run')) return { code: 0, output: names(pending) };
    for (const name of pending) { await db.exec(sqlOf(name)); await db.exec(record(name)); }
    await db.exec('grant update on public.course_reviews to authenticated;');
    return { code: 0, output: '' };
  };
  result = await run(client, generous);
  assert.equal(result.ok, false);
  assert.match(result.message, /^All 377 migrations are recorded, but the API roles do not hold what the tested database gives them:\s+Privileges on existing objects: \d+ held on the hosted database and not on the tested one:\s+\S*authenticated\S*course_reviews/);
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
