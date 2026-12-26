// The plan for the one migration after the 375 (what staff read is compared
// under a lock), run against a real engine (PGlite) holding the real
// migrations, with a stand-in for the CLI. What this cannot show: the hosted
// database's own behaviour, the pooler, or the real CLI. The hosted run
// rehearses on the hosted database for that, and compares what it finds there
// with the lines this test builds.
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { APPLIED_COUNT, APPLIED_HASH, DROPPED, FACTS, MADE, NAMES, PENDING, PENDING_HASH, expectedFacts, factProblems, factsOfTested, localChainProblem, plan376 } from './hosted-migration-376.mjs';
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
// The hosted project as this step needs to find it: the 375 and their history.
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
const run = (client, runCli, over = {}) => plan376({ client, runCli, target: 'not-a-real-url', applied, pending, expected, facts, readSql: sqlOf, log: () => {}, ...over });
const factsOf = async (db) => (await db.query(FACTS)).rows.map((r) => r.line);
const recorded = async (db) => (await db.query('select count(*)::int as n from supabase_migrations.schema_migrations')).rows[0].n;
const untouched = async (db) => { assert.equal(await recorded(db), 375); assert.deepEqual(await factsOf(db), facts.before); };

const id = (n) => `00000000-0000-4000-8000-0000000000${n}`;
const TEACHER = id('a1'); const STAFF = id('a2'); const LEARNER = id('a3');
const COURSE = id('c0'); const VERSION = id('c1'); const PROFILE = id('d1'); const REVIEW = id('e1'); const SCHOOL = id('f1'); const ORDER = id('f2');
// A project somebody has used: a learner's review waiting for staff, and a
// school with one order written down. Written as the server writes, with the
// triggers set aside: this is a fixture, not a test of them.
async function used(db) {
  await db.exec(`set session_replication_role = replica;
    insert into auth.users (id, email) values ('${TEACHER}', 'teacher@example.test'), ('${STAFF}', 'staff@example.test'), ('${LEARNER}', 'learner@example.test');
    insert into public.user_profiles (user_id, display_name, country_code, timezone)
      select u.id, split_part(u.email, '@', 1), 'UG', 'Africa/Kampala' from auth.users u on conflict (user_id) do nothing;
    insert into public.user_role_assignments (user_id, role_id, assigned_by) select '${STAFF}', r.id, '${STAFF}' from public.roles r where r.code = 'platform_admin';
    insert into public.learner_profiles (id, linked_user_id, display_name, learner_type, age_band) values ('${PROFILE}', '${LEARNER}', 'Step learner', 'adult', '18+');
    insert into public.courses (id, slug, title, audience, created_by, status) values ('${COURSE}', 'step-376', 'Step 376', 'both', '${TEACHER}', 'active');
    insert into public.course_versions (id, course_id, version_number, language, created_by, version_status) values ('${VERSION}', '${COURSE}', 1, 'en', '${TEACHER}', 'published');
    insert into public.course_reviews (id, course_id, course_version_id, learner_profile_id, written_by, rating, body, visibility_state, updated_at)
      values ('${REVIEW}', '${COURSE}', '${VERSION}', '${PROFILE}', '${LEARNER}', 4, 'Clear lessons.', 'pending', '2026-11-20 10:00:00+00');
    insert into public.institutions (id, code, name, institution_type) values ('${SCHOOL}', 'step-376', 'Step school', 'school');
    insert into public.institution_seat_orders (id, institution_id, course_id, course_version_id, seats, invoice_reference, recorded_by)
      values ('${ORDER}', '${SCHOOL}', '${COURSE}', '${VERSION}', 30, 'STEP-376', '${STAFF}');
    update public.platform_settings set value_text = 'true' where key = 'commerce.institutions';
    set session_replication_role = origin;`);
}
const rowsOf = async (db) => (await db.query(`select
  (select string_agg(visibility_state || ' ' || body || ' ' || to_char(updated_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI:SS'), ',' order by id) from public.course_reviews) as reviews,
  (select string_agg(code, ',' order by code) from public.institutions) as institutions,
  (select string_agg(seats::text || ' ' || invoice_reference, ',' order by created_at, id) from public.institution_seat_orders) as orders`)).rows[0];
// The first institution is the one the migrations make for everybody who belongs to none.
const START = { reviews: 'pending Clear lessons. 2026-11-20 10:00:00', institutions: 'default,step-376', orders: '30 STEP-376' };
// What the database says to a member of staff who asks: null when it did as asked.
async function asStaff(db, sql) {
  await db.exec(`begin; select set_config('request.jwt.claims', '{"sub":"${STAFF}"}', true); set local role authenticated;`);
  try { await db.query(sql); return null; } catch (error) { return `${error.code}: ${error.message}`; } finally { await db.exec('rollback'); }
}

test('the reviewed file is pinned, and a later migration does not widen the step', () => {
  assert.equal(applied.length, 375);
  assert.equal(applied.at(-1), '20261281168000_suspension_sets_approvals_aside.sql');
  assert.deepEqual(pending, PENDING);
  assert.deepEqual(pending, ['20261281169000_compare_what_was_read_under_the_lock.sql']);
  assert.equal(chainHash(applied), APPLIED_HASH);
  assert.equal(chainHash(pending), PENDING_HASH);
  assert.equal(localChainProblem(chain), null);
  const pinned = (list) => (list.length === APPLIED_COUNT ? APPLIED_HASH : PENDING_HASH);
  assert.match(localChainProblem([...chain, '20270101000000_later.sql'], pinned), /not exactly the one reviewed/);
  assert.match(localChainProblem(chain.slice(0, -1), pinned), /not exactly the one reviewed/);
  assert.match(localChainProblem([...applied, '20261281169000_another_name.sql'], pinned), /not exactly the one reviewed/);
  assert.match(localChainProblem(chain, (list) => (list.length === APPLIED_COUNT ? APPLIED_HASH : 'changed')), /changed since it was reviewed/);
  assert.match(localChainProblem(chain, () => 'changed'), /first 375/);
  // It can be rehearsed: nothing in it ends or escapes a transaction.
  for (const name of pending) assert.equal(unsafeInsideTransaction(sqlOf(name)), false, name);
});

test('the lists this step compares are the ones the migration makes, and the lines kept in the repository are the ones the tested database gives', async () => {
  const sql = pending.map(sqlOf).join('\n').replace(/--[^\n]*/g, '');
  const listOf = (args) => args.split(',').map((arg) => arg.trim().replace(/\s+default\s+.*$/i, '').split(/\s+/).slice(1).join(' ')).join(',');
  // Every function the migration makes is one this step looks at, and the other way round; the same for what it drops.
  const made = [...sql.matchAll(/^create function public\.([a-z_]+)\s*\(([^)]*)\)/gm)].map(([, name, args]) => `${name}(${listOf(args)})`);
  assert.deepEqual(made.sort(), [...MADE].sort());
  const dropped = [...sql.matchAll(/^drop function public\.([a-z_]+)\s*\(([^)]*)\);/gm)].map(([, name, args]) => `${name}(${args.replace(/\s+/g, '')})`);
  assert.deepEqual(dropped.sort(), [...DROPPED].sort());
  // Each new list is the old one and one more, which may be left out.
  for (const [i, sig] of MADE.entries()) assert.ok(sig.startsWith(`${DROPPED[i].slice(0, -1)},`), sig);
  assert.equal([...sql.matchAll(/^\s+p_(read|seen)\s+[a-z]+\s+default null\s*$/gm)].length, 2);
  assert.equal(/create or replace function/i.test(sql), false, 'a function is replaced in place, which cannot change its argument list');
  // Outside the two bodies it does nothing but drop the two, make the two, and grant and describe them.
  const outside = sql.replace(/\$([A-Za-z_0-9]*)\$[\s\S]*?\$\1\$/g, "''").replace(/'(?:[^']|'')*'/g, "''");
  const verbs = [...outside.matchAll(/^([a-z]+(?: [a-z]+)?) /gm)].map((m) => m[1]).filter((verb) => /^(drop|create|revoke|grant|comment|insert|update|delete|truncate|alter|do|select|notify|begin|commit)\b/.test(verb));
  assert.deepEqual(verbs, ['drop function', 'create function', 'revoke all', 'grant execute', 'comment on', 'drop function', 'create function', 'revoke all', 'grant execute', 'comment on']);
  assert.equal(/\b(table|index|policy|trigger)\b/i.test(outside.replace(/^comment on function[^;]*;/gm, '')), false, 'the migration names a table, an index, a policy or a trigger outside a function body');

  assert.deepEqual(await factsOfTested(APPLIED_COUNT), facts.before);
  assert.deepEqual(await factsOfTested(APPLIED_COUNT + PENDING.length), facts.after);
  // Before: the two as they were and neither of the new. After: the other way round.
  const present = /\|definer=true\|settings=search_path=public\|returns=(void|jsonb)\|arguments=.+\|body=[0-9a-f]{32}$/;
  for (const sig of DROPPED) {
    assert.match(facts.before.find((l) => l.startsWith(`function|${sig}|`)), present, sig);
    assert.ok(facts.after.includes(`function|${sig}|absent`), sig);
  }
  for (const sig of MADE) {
    assert.ok(facts.before.includes(`function|${sig}|absent`), sig);
    assert.match(facts.after.find((l) => l.startsWith(`function|${sig}|`)), present, sig);
  }
  // The new argument is the last, and has a default: a caller that does not name it is answered.
  assert.match(facts.after.find((l) => l.startsWith(`function|${MADE[0]}|`)), /\|returns=void\|arguments=p_review_id uuid, p_state text, p_note text DEFAULT NULL::text, p_read timestamp with time zone DEFAULT NULL::timestamp with time zone\|/);
  assert.match(facts.after.find((l) => l.startsWith(`function|${MADE[1]}|`)), /\|returns=jsonb\|arguments=p_institution uuid, .*, p_note text DEFAULT NULL::text, p_seen integer DEFAULT NULL::integer\|/);
  // One function of each name, before and after: two would be an ambiguity to the request server.
  for (const lines of [facts.before, facts.after]) assert.deepEqual(lines.filter((l) => l.startsWith('named|')).map((l) => l.split('|')[1]), NAMES);
  assert.ok(facts.after.includes('named|moderate_course_review|p_review_id uuid, p_state text, p_note text, p_read timestamp with time zone'));
  // Every trigger that was there is still there, as it was, and there is no other.
  const triggers = (lines) => lines.filter((l) => l.startsWith('trigger|'));
  assert.deepEqual(triggers(facts.after), triggers(facts.before));
  // The one the comparison depends on: it is what moves a review's clock.
  assert.equal(triggers(facts.after).filter((l) => l.startsWith('trigger|course_reviews|course_reviews_set_updated_at|on=O|')).length, 1);
  assert.equal(facts.after.length, facts.before.length);

  // What a difference looks like in a log. No expected line is cut short there: two that differ only at the end must not look alike.
  for (const line of [...facts.before, ...facts.after]) assert.ok(line.length < 700 && factProblems([line], []).join('').endsWith(line), line);
  assert.deepEqual(factProblems(facts.before, facts.before), []);
  assert.deepEqual(factProblems(['a', 'b'], ['b', 'c']), ['1 expected and not found:\n    a', '1 found and not expected:\n    c']);
  assert.throws(() => expectedFacts(new URL('../package.json', import.meta.url)), /shape/);
});

test('rehearses, applies the one, and finds the functions of the tested database', async () => {
  const { db, client } = await hosted();
  await untouched(db);
  const calls = []; const said = [];
  const result = await run(client, fakeCli(db, calls), { log: (line) => said.push(line) });
  assert.equal(result.ok, true, result.message);
  assert.deepEqual(calls, ['dry-run', 'apply']);
  assert.match(said[0], /^Hosted history is exactly the 375 expected; the two functions to be replaced are line for line those of the tested database, there is no other function of either name, and the triggers on the three tables are the same; 0 learners' reviews \(0 waiting for staff\), 1 institutions and 0 seat orders\.$/);
  assert.match(said[1], /^Rehearsal on the hosted database: the migration ran inside one transaction and was rolled back; with it, the two functions, every function of either name and the triggers on the three tables were line for line those of the tested database, and every learner's review, institution and seat order was as before;/);
  assert.match(said[1], new RegExp(`exactly the ${expected.privileges.length} privileges`));
  assert.equal(said[2], 'CLI dry-run names exactly the one. Applying.');
  assert.equal(said.length, 3);
  assert.match(result.message, /^Applied\. The history records all 376 migrations in order; the two functions, every function of either name and the triggers on the three tables are line for line those of the tested database; 0 learners' reviews \(0 waiting for staff\), 1 institutions and 0 seat orders, each as before;/);
  assert.match(result.message, /no review was decided and no order was recorded\.$/);
  assert.equal(await recorded(db), 376);
  assert.deepEqual(await factsOf(db), facts.after);

  // A second run applies nothing and only compares.
  const again = [];
  const second = await run(client, fakeCli(db, again));
  assert.equal(second.ok, true, second.message); assert.deepEqual(again, []);
  assert.match(second.message, /^Nothing applied: all 376 migrations are already recorded; the two functions, every function of either name and the triggers on the three tables are line for line those of the tested database; 0 learners' reviews /);
  // …and says so when a role holds something the tested database does not give it.
  await db.exec(`grant execute on function public.${MADE[0]} to anon;`);
  const third = await run(client, fakeCli(db, again));
  assert.equal(third.ok, false); assert.deepEqual(again, []);
  assert.match(third.message, /held on the hosted database and not on the tested one:\s+function\|anon\|moderate_course_review\(/);
  await db.exec(`revoke execute on function public.${MADE[0]} from anon;`);
  // …when the function as it was has been put back beside the new one…
  await db.exec(`create function public.moderate_course_review(p_review_id uuid, p_state text, p_note text) returns void language sql as $$ select null::void $$;`);
  const fourth = await run(client, fakeCli(db, again));
  assert.equal(fourth.ok, false); assert.deepEqual(again, []);
  assert.match(fourth.message, /already recorded, but the functions the last one makes are not as the tested database has them:\s+1 expected and not found:\s+function\|moderate_course_review\(uuid,text,text\)\|absent\s+2 found and not expected:\s+function\|moderate_course_review\(uuid,text,text\)\|definer=false\|.*\s+named\|moderate_course_review\|p_review_id uuid, p_state text, p_note text\n/);
  await db.exec('drop function public.moderate_course_review(uuid, text, text);');
  // …and when the trigger that moves a review's clock is off.
  await db.exec('alter table public.course_reviews disable trigger course_reviews_set_updated_at;');
  const fifth = await run(client, fakeCli(db, again));
  assert.equal(fifth.ok, false); assert.deepEqual(again, []);
  assert.match(fifth.message, /1 expected and not found:\s+trigger\|course_reviews\|course_reviews_set_updated_at\|on=O\|.*\s+1 found and not expected:\s+trigger\|course_reviews\|course_reviews_set_updated_at\|on=D\|/);
  await db.close();
});

test('a project somebody has used: every review, institution and order is as it was, and the comparison is in force afterwards', async () => {
  const { db, client } = await hosted();
  await used(db);
  assert.deepEqual(await rowsOf(db), START);
  // Before: the argument is not one the database knows.
  assert.match(await asStaff(db, `select public.moderate_course_review(p_review_id => '${REVIEW}', p_state => 'visible', p_note => null, p_read => '2026-11-20 09:00:00+00')`), /^42883: /);
  const calls = []; const said = [];
  const result = await run(client, fakeCli(db, calls), { log: (line) => said.push(line) });
  assert.equal(result.ok, true, result.message);
  assert.deepEqual(calls, ['dry-run', 'apply']);
  assert.match(said[0], /1 learners' reviews \(1 waiting for staff\), 2 institutions and 1 seat orders\.$/);
  assert.match(result.message, /1 learners' reviews \(1 waiting for staff\), 2 institutions and 1 seat orders, each as before;/);
  assert.deepEqual(await rowsOf(db), START);
  // What was applied is the thing itself. A decision about words that have changed since they were read is refused…
  assert.equal(await asStaff(db, `select public.moderate_course_review(p_review_id => '${REVIEW}', p_state => 'visible', p_note => null, p_read => '2026-11-20 09:00:00+00')`), '55000: course_review:edited');
  // …an order from a page that showed none, when there is one, is refused…
  const order = (seen) => `select public.record_institution_seat_order(p_institution => '${SCHOOL}', p_course => '${COURSE}', p_seats => 5, p_invoice_reference => 'STEP-376-B', p_reason => 'Step order'${seen === null ? '' : `, p_seen => ${seen}`})`;
  assert.equal(await asStaff(db, order(0)), '55000: institution:orders_changed');
  // …and each is done when what was read is what is there, or when nothing is said about it, as before.
  assert.equal(await asStaff(db, `select public.moderate_course_review(p_review_id => '${REVIEW}', p_state => 'visible', p_note => null, p_read => '2026-11-20 10:00:00+00')`), null);
  assert.equal(await asStaff(db, `select public.moderate_course_review(p_review_id => '${REVIEW}', p_state => 'visible', p_note => null)`), null);
  assert.equal(await asStaff(db, order(1)), null);
  assert.equal(await asStaff(db, order(null)), null);
  // Each of those was rolled back: a run after that only compares, and says what it found.
  assert.deepEqual(await rowsOf(db), START);
  const again = [];
  const second = await run(client, fakeCli(db, again));
  assert.equal(second.ok, true, second.message); assert.deepEqual(again, []);
  assert.match(second.message, /1 learners' reviews \(1 waiting for staff\), 2 institutions and 1 seat orders; and anon and authenticated hold exactly/);
  await db.close();
});

test('stops before applying, and leaves nothing, when a check fails', async () => {
  const { db, client } = await hosted();
  await used(db);
  const attempt = async (over, cliOver = {}) => {
    const calls = [];
    const result = await run(client, fakeCli(db, calls, cliOver), over);
    assert.equal(result.ok, false, result.message);
    assert.ok(!calls.includes('apply'), 'the CLI was asked to apply');
    await untouched(db); assert.deepEqual(await rowsOf(db), START);
    return { message: result.message, calls };
  };
  const and = (more) => ({ readSql: (name) => `${sqlOf(name)}\n${more}` });
  // A migration that fails: named, with the database's code, and nothing else of its words.
  let tried = await attempt(and('select 1 from public.no_such_table;'));
  assert.match(tried.message, /^Not applied\. Rehearsal stopped in 20261281169000_compare_what_was_read_under_the_lock\.sql\. SQLSTATE 42P01: .*\nThe rehearsal's transaction was rolled back\.$/);
  assert.deepEqual(tried.calls, []);
  // One whose function is not the one reviewed.
  tried = await attempt({ readSql: (name) => sqlOf(name).replace('if v_now <> p_seen then', 'if v_now > p_seen then') });
  assert.match(tried.message, /^Not applied\. In rehearsal the migration did not leave what the tested database holds after all 376:\s+1 expected and not found:\s+function\|record_institution_seat_order\(.*,integer\)\|definer=true\|/);
  assert.deepEqual(tried.calls, []);
  // One that does not take the old function away: a caller who names three arguments could then be answered by either.
  tried = await attempt({ readSql: (name) => sqlOf(name).replace('drop function public.moderate_course_review(uuid, text, text);', '') });
  assert.match(tried.message, /did not leave what the tested database holds after all 376:\s+1 expected and not found:\s+function\|moderate_course_review\(uuid,text,text\)\|absent\s+2 found and not expected:/);
  // One that makes the comparison compulsory: an application that does not send it yet would be refused.
  tried = await attempt({ readSql: (name) => sqlOf(name).replace(/^  p_seen\s+integer default null$/m, '  p_seen integer default 0') });
  assert.match(tried.message, /1 expected and not found:\s+function\|record_institution_seat_order\(.*p_seen integer DEFAULT NULL::integer\|body=[0-9a-f]{32}\n\s+1 found and not expected:\s+function\|record_institution_seat_order\(.*p_seen integer DEFAULT 0\|body=[0-9a-f]{32}\n/);
  // One that leaves the trigger that moves a review's clock off.
  tried = await attempt(and('alter table public.course_reviews disable trigger course_reviews_set_updated_at;'));
  assert.match(tried.message, /1 expected and not found:\s+trigger\|course_reviews\|course_reviews_set_updated_at\|on=O\|/);
  // One that writes a row: a review decided, an order removed, an institution closed.
  for (const row of [
    `update public.course_reviews set visibility_state = 'visible' where id = '${REVIEW}';`,
    `update public.course_reviews set updated_at = updated_at + interval '1 second' where id = '${REVIEW}';`,
    `delete from public.institution_seat_orders where id = '${ORDER}';`,
    `update public.institution_seat_orders set seats = 31 where id = '${ORDER}';`,
    `update public.institutions set deleted_at = now() where id = '${SCHOOL}';`,
  ]) {
    tried = await attempt(and(`set local session_replication_role = replica; ${row} set local session_replication_role = origin;`));
    assert.match(tried.message, /^Not applied\. In rehearsal the migration changed a row it is meant to leave alone \(.*\)\. Nothing was changed\.$/, row);
    assert.deepEqual(tried.calls, []);
  }
  // One that gives a role something the tested database does not.
  tried = await attempt(and(`grant execute on function public.${MADE[1]} to anon;`));
  assert.match(tried.message, /^Not applied\. The migration ran in rehearsal, but would not leave the API roles as the tested database has them:\s+Privileges on existing objects: 1 held on the hosted database and not on the tested one:\s+function\|anon\|record_institution_seat_order\(/);
  // …or does not give back what the old function had.
  tried = await attempt({ readSql: (name) => sqlOf(name).replace(/grant execute on function public\.moderate_course_review\([^)]*\)\s+to authenticated;/, '') });
  assert.match(tried.message, /would not leave the API roles as the tested database has them:\s+Privileges on existing objects: 1 held on the tested database and not on the hosted one:\s+function\|authenticated\|moderate_course_review\(/);
  assert.deepEqual(tried.calls, []);
  // A dry-run that names something else, something more, or nothing.
  for (const dryNames of [['20261281169000_another_name.sql'], [...pending, '20270101000000_later.sql'], []]) {
    tried = await attempt({}, { dryNames });
    assert.equal(tried.message, 'Not applied: the CLI dry-run does not name exactly the one reviewed migration.');
    assert.deepEqual(tried.calls, ['dry-run']);
  }
  await db.close();
});

test('the database changing during the checks stops the apply', async () => {
  const { db, client } = await hosted();
  await used(db);
  // One of the two functions is replaced by hand between the rehearsal and the apply.
  let calls = [];
  let result = await run(client, fakeCli(db, calls, { during: () => db.exec(`create or replace function public.moderate_course_review(p_review_id uuid, p_state text, p_note text default null) returns void language sql security definer set search_path = public as $$ select null::void $$;`) }));
  assert.equal(result.ok, false); assert.deepEqual(calls, ['dry-run']);
  assert.equal(result.message, 'Not applied: the database changed during the checks.');
  assert.equal(await recorded(db), 375);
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
  assert.match(result.message, /the learners' reviews, institutions or seat orders are NOT as they were before the apply \(1 learners' reviews \(1 waiting for staff\), 2 institutions and 1 seat orders where there were 0 learners' reviews \(0 waiting for staff\), 1 institutions and 0 seat orders, or what one of them holds\)/);
  await other.db.close();
});

test('a history that is not exactly the 375, a function changed by hand, or part of the step already there, does not start', async () => {
  // One short: the step before has not run.
  let { db, client } = await hosted(374);
  let calls = [];
  let result = await run(client, fakeCli(db, calls));
  assert.equal(result.ok, false); assert.deepEqual(calls, []);
  assert.match(result.message, /^Not started: the hosted history is not exactly the 375 migrations expected \(it records 374\)\. The step before this one has to have run\./);
  await db.close();

  ({ db, client } = await hosted());
  const refused = async (sql, pattern, undo) => {
    await db.exec(sql);
    calls = [];
    result = await run(client, fakeCli(db, calls));
    assert.equal(result.ok, false, sql); assert.deepEqual(calls, []);
    assert.match(result.message, /^Not started: the part of the schema this migration touches is not, on the hosted database, what the tested database holds after the same 375:/);
    assert.match(result.message, pattern);
    assert.equal(await recorded(db), 375);
    await db.exec(undo);
    await untouched(db);
  };
  // A function no longer run with its owner's rights.
  await refused(`alter function public.${DROPPED[0]} security invoker;`, /1 expected and not found:\s+function\|moderate_course_review\(uuid,text,text\)\|definer=true\|.*\s+1 found and not expected:\s+function\|moderate_course_review\(uuid,text,text\)\|definer=false\|/, `alter function public.${DROPPED[0]} security definer;`);
  // The migration applied by hand, with no history row.
  const original = await db.query(`select pg_get_functiondef(to_regprocedure('public.${DROPPED[0]}')) as a, pg_get_functiondef(to_regprocedure('public.${DROPPED[1]}')) as b`);
  await db.exec(sqlOf(pending[0]));
  calls = [];
  result = await run(client, fakeCli(db, calls));
  assert.equal(result.ok, false); assert.deepEqual(calls, []);
  assert.match(result.message, /^Not started: the part of the schema this migration touches is not, on the hosted database, what the tested database holds after the same 375:\s+6 expected and not found:[\s\S]*6 found and not expected:[\s\S]*part of this step is already there/);
  assert.equal(await recorded(db), 375);
  await db.exec(`drop function public.${MADE[0]}; drop function public.${MADE[1]}; ${original.rows[0].a}; ${original.rows[0].b};`);
  assert.deepEqual((await factsOf(db)).filter((l) => l.startsWith('named|')), facts.before.filter((l) => l.startsWith('named|')));
  await db.close();

  ({ db, client } = await hosted());
  // Another function of one of the names, which the request server could not choose between.
  await refused(`create function public.record_institution_seat_order(p_institution uuid) returns jsonb language sql as $$ select '{}'::jsonb $$;`,
    /1 found and not expected:\s+named\|record_institution_seat_order\|p_institution uuid$/m, 'drop function public.record_institution_seat_order(uuid);');
  // A trigger switched off, and one nobody wrote a migration for.
  await refused('alter table public.course_reviews disable trigger course_reviews_set_updated_at;', /trigger\|course_reviews\|course_reviews_set_updated_at\|on=D\|/, 'alter table public.course_reviews enable trigger course_reviews_set_updated_at;');
  await refused(`create function public.synthetic_extra() returns trigger language plpgsql as $$ begin return new; end $$; create trigger synthetic_extra before insert on public.institution_seat_orders for each row execute function public.synthetic_extra();`,
    /1 found and not expected:\s+trigger\|institution_seat_orders\|synthetic_extra\|/, 'drop trigger synthetic_extra on public.institution_seat_orders; drop function public.synthetic_extra();');
  // A history row too many, for a migration this step does not know.
  await db.exec(`insert into supabase_migrations.schema_migrations (version, name) values ('20270101000000', 'later');`);
  result = await run(client, fakeCli(db, calls));
  assert.equal(result.ok, false);
  assert.match(result.message, /not exactly the 375 migrations expected \(it records 376\)/);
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
  assert.match(result.message, /^The CLI reported a failure while applying\. Possible categories: .*The history now records 375 migrations\. Stop; compare history and schema before anything else\./);
  assert.ok(!result.message.includes('secret-value'));
  // It says success and applied nothing.
  calls = [];
  result = await run(client, fakeCli(db, calls, { apply: false }));
  assert.equal(result.ok, false);
  assert.match(result.message, /^The CLI reported success, but the history records 375 migrations and is not the 376 expected\. Stop and investigate\.$/);
  // It applied the one and reports a failure.
  calls = [];
  result = await run(client, fakeCli(db, calls, { code: 1 }));
  assert.equal(result.ok, false);
  assert.match(result.message, /The history now records 376 migrations\./);
  await db.close();

  // It says success, records it, and what is there is not what was rehearsed.
  ({ db, client } = await hosted());
  const half = async (args) => {
    if (args.includes('--dry-run')) return { code: 0, output: names(pending) };
    for (const name of pending) { await db.exec(sqlOf(name)); await db.exec(record(name)); }
    await db.exec(`alter function public.${MADE[0]} security invoker;`);
    return { code: 0, output: '' };
  };
  result = await run(client, half);
  assert.equal(result.ok, false);
  assert.match(result.message, /^All 376 migrations are recorded, but the functions the last one makes are not as the tested database has them:\s+1 expected and not found:\s+function\|moderate_course_review\(uuid,text,text,timestamptz\)\|definer=true\|/);
  await db.close();
  // …or the roles hold something more.
  ({ db, client } = await hosted());
  const generous = async (args) => {
    if (args.includes('--dry-run')) return { code: 0, output: names(pending) };
    for (const name of pending) { await db.exec(sqlOf(name)); await db.exec(record(name)); }
    await db.exec(`grant execute on function public.${MADE[1]} to anon;`);
    return { code: 0, output: '' };
  };
  result = await run(client, generous);
  assert.equal(result.ok, false);
  assert.match(result.message, /^All 376 migrations are recorded, but the API roles do not hold what the tested database gives them:\s+Privileges on existing objects: 1 held on the hosted database and not on the tested one:\s+function\|anon\|record_institution_seat_order\(/);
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
