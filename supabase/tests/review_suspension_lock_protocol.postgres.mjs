// Optional local PostgreSQL lock test. It applies every migration and creates
// synthetic rows in an explicitly named empty database. Never use a project DB.
//
// What it is for: 20261281168000 says a decision and a suspension that arrive
// at the same moment are judged one after the other, so that an approval is
// either refused (its reviewer was suspended first) or set aside (they were
// suspended next), and never left standing in the name of somebody suspended.
// PGlite is one connection and cannot show that; this does, with two.
import { Client } from 'pg';
import { readFile, readdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';

if (process.env.REVIEW_LOCK_TEST !== '1' || !process.env.PGHOST?.startsWith('/') ||
    process.env.PGDATABASE !== 'ayahspring_review_lock_test') {
  throw new Error('Use REVIEW_LOCK_TEST=1, a local Unix PGHOST and empty PGDATABASE=ayahspring_review_lock_test');
}

const a = new Client(), b = new Client(), observer = new Client();
try {
  await Promise.all([a.connect(), b.connect(), observer.connect()]);
  const existing = await a.query("select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','auth') and c.relkind in ('r','p','v','m','S') limit 1");
  if (existing.rowCount) throw new Error('Database is not empty; refusing to run');
  await a.query(await readFile(new URL('harness.sql', import.meta.url), 'utf8'));
  const dir = new URL('../migrations/', import.meta.url);
  for (const f of (await readdir(dir)).filter((x) => x.endsWith('.sql')).sort()) await a.query(await readFile(new URL(f, dir), 'utf8'));

  const staff = randomUUID(), reviewer = randomUUID(), teacher = randomUUID();
  const profile = randomUUID(), course = randomUUID();
  for (const [id, name] of [[staff, 'staff'], [reviewer, 'reviewer'], [teacher, 'teacher']]) {
    await a.query('insert into auth.users(id,email) values($1,$2)', [id, `${name}-${id}@example.test`]);
    await a.query(`insert into public.user_profiles(user_id,display_name,country_code,timezone) values($1,$2,'UG','Africa/Kampala')
                   on conflict (user_id) do update set display_name = excluded.display_name`, [id, `Synthetic ${name}`]);
  }
  // Synthetic coordinates: only the fixture bypasses foreign keys and triggers.
  // The triggers under test and every write they make run normally afterwards.
  await a.query("set session_replication_role='replica'");
  await a.query(`insert into public.user_role_assignments(user_id,role_id,assigned_by) select $1, id, $1 from public.roles where code = 'governance_admin'`, [staff]);
  await a.query("insert into public.reviewer_profiles(id,user_id,reviewer_status,verified_at,verified_by) values($1,$2,'active',now(),$3)", [profile, reviewer, staff]);
  await a.query("insert into public.courses(id,slug,title,created_by) values($1,'suspension-race','Synthetic course',$2)", [course, teacher]);
  await a.query("set session_replication_role='origin'");

  let number = 0;
  /** A submitted version and one review of it in the given state. */
  async function review(state) {
    const version = randomUUID(), assignment = randomUUID();
    await observer.query("set session_replication_role='replica'");
    await observer.query("insert into public.course_versions(id,course_id,version_number,version_status,created_by) values($1,$2,$3,'submitted',$4)", [version, course, ++number, teacher]);
    await observer.query(
      `insert into public.content_review_assignments(id,course_version_id,reviewer_profile_id,review_scope,assigned_by,assignment_status,accepted_at,completed_at)
       values($1,$2,$3,'scholarly',$4,$5, case when $5 = 'offered' then null else now() end, case when $5 = 'completed' then now() end)`,
      [assignment, version, profile, staff, state]);
    await observer.query("set session_replication_role='origin'");
    return { version, assignment };
  }
  async function begin(client, actor) {
    await client.query('begin');
    if (!actor) return;
    await client.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: actor, role: 'authenticated' })]);
    await client.query('set local role authenticated');
  }
  async function blocked(waiter, blocker) {
    await observer.query('select pg_sleep(0.1)');
    const pids = (await observer.query('select pg_blocking_pids($1) ids', [waiter.processID])).rows[0].ids;
    assert.ok(pids.includes(blocker.processID), `expected ${waiter.processID} to wait for ${blocker.processID}; got ${pids}`);
  }
  const decide = (client, r) => client.query(
    `insert into public.content_review_decisions(review_assignment_id,course_version_id,review_scope,decision,rationale,decided_by)
     values($1,$2,'scholarly','approved','Read through, lesson by lesson.',$3) returning id`, [r.assignment, r.version, reviewer]);
  const accept = (client, r) => client.query("update public.content_review_assignments set assignment_status='accepted' where id=$1 returning id", [r.assignment]);
  const set = (client, status, note) => client.query('select public.set_reviewer_status($1,$2,$3) r', [profile, status, note]);
  const suspend = (client) => set(client, 'suspended', 'Synthetic: a complaint is being looked into.');
  /** Back to active, committed, before the next case. */
  async function reinstate() { await begin(observer, staff); await set(observer, 'active', null); await observer.query('commit'); }
  const status = async () => (await observer.query('select reviewer_status s from public.reviewer_profiles where id=$1', [profile])).rows[0].s;
  const stateOf = async (r) => (await observer.query('select assignment_status s from public.content_review_assignments where id=$1', [r.assignment])).rows[0].s;
  const decisions = async (r) => (await observer.query(
    `select d.id, (sa.decision_id is not null) as set_aside
       from public.content_review_decisions d left join public.review_approvals_set_aside sa on sa.decision_id = d.id
      where d.review_assignment_id=$1 order by d.decided_at`, [r.assignment])).rows;

  // 1. The reviewer's approval is on its way when staff suspend them. The
  //    suspension waits, then sets that approval aside: it does not stand.
  let r = await review('accepted');
  await begin(a, reviewer); await begin(b, staff);
  await decide(a, r);
  let suspending = suspend(b); await blocked(b, a);
  await a.query('commit'); await suspending; await b.query('commit');
  assert.equal(await status(), 'suspended');
  let rows = await decisions(r);
  assert.equal(rows.length, 1, 'the approval was lost');
  assert.equal(rows[0].set_aside, true, 'an approval committed while its reviewer was being suspended still stands');
  assert.equal(await stateOf(r), 'completed', 'a review already decided was cancelled');

  // 2. Staff are suspending the reviewer when the approval arrives. The
  //    approval waits, and is refused in the words of 20261281167000.
  await reinstate();
  r = await review('accepted');
  await begin(b, staff); await begin(a, reviewer);
  await suspend(b);
  let deciding = decide(a, r);
  let refused = assert.rejects(deciding, /is not an active reviewer \(the register holds them as suspended\); no decision is recorded in their name/);
  await blocked(a, b); await b.query('commit'); await refused; await a.query('rollback');
  assert.equal((await decisions(r)).length, 0, 'a decision was recorded for somebody suspended');
  assert.equal(await stateOf(r), 'cancelled', 'the open review was not cancelled');

  // 3. The same, but the suspension is taken back before it commits: the
  //    approval waits, then is recorded and stands.
  await reinstate();
  r = await review('accepted');
  await begin(b, staff); await begin(a, reviewer);
  await suspend(b);
  deciding = decide(a, r); await blocked(a, b);
  await b.query('rollback'); await deciding; await a.query('commit');
  rows = await decisions(r);
  assert.equal(rows.length, 1); assert.equal(rows[0].set_aside, false, 'an approval was set aside by a suspension that never happened');
  assert.equal(await status(), 'active');

  // 4. What the lock on the register is for. With no session (the server's own
  //    key) a decision may be added to a review that is no longer open, so the
  //    review's own row does not put the two in an order. The register's does:
  //    the suspension waits, and sets this approval aside as well.
  r = await review('completed');
  await begin(a, null); await begin(b, staff);
  await decide(a, r);
  suspending = suspend(b); await blocked(b, a);
  await a.query('commit'); await suspending; await b.query('commit');
  rows = await decisions(r);
  assert.equal(rows.length, 1); assert.equal(rows[0].set_aside, true, 'an approval added with no session while its reviewer was being suspended still stands');

  // 5. The reviewer is accepting an offer when they are suspended. The
  //    suspension waits, then cancels the review they had just accepted.
  await reinstate();
  r = await review('offered');
  await begin(a, reviewer); await begin(b, staff);
  assert.equal((await accept(a, r)).rowCount, 1);
  suspending = suspend(b); await blocked(b, a);
  await a.query('commit'); await suspending; await b.query('commit');
  assert.equal(await stateOf(r), 'cancelled', 'a review accepted while its reviewer was being suspended stayed open');

  // 6. They are being suspended when they accept an offer. The acceptance
  //    waits, and then finds the offer cancelled.
  await reinstate();
  r = await review('offered');
  await begin(b, staff); await begin(a, reviewer);
  await suspend(b);
  const accepting = accept(a, r); refused = assert.rejects(accepting, /is not made accepted by its reviewer/);
  await blocked(a, b); await b.query('commit'); await refused; await a.query('rollback');
  assert.equal(await stateOf(r), 'cancelled');

  console.log('PostgreSQL passed six selected review decision and suspension lock races.');
} finally { await Promise.all([a.end().catch(() => {}), b.end().catch(() => {}), observer.end().catch(() => {})]); }
