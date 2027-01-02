// Optional local PostgreSQL lock test. It applies every migration and creates
// synthetic rows in an explicitly named empty database. Never use a project DB.
//
// What it is for: 20261281169000 says that what staff read is compared with
// what is there UNDER A LOCK, so that a learner's change and a decision, two
// decisions, or two presses of "record the order" that arrive at the same
// moment are judged one after the other, and the second is refused when the
// first changed what it had read. PGlite is one connection and cannot show
// that; this does, with two.
import { Client } from 'pg';
import { readFile, readdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';

if (process.env.STALE_READ_LOCK_TEST !== '1' || !process.env.PGHOST?.startsWith('/') ||
    process.env.PGDATABASE !== 'ayahspring_stale_read_lock_test') {
  throw new Error('Use STALE_READ_LOCK_TEST=1, a local Unix PGHOST and empty PGDATABASE=ayahspring_stale_read_lock_test');
}

const a = new Client(), b = new Client(), observer = new Client();
try {
  await Promise.all([a.connect(), b.connect(), observer.connect()]);
  const existing = await a.query("select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','auth') and c.relkind in ('r','p','v','m','S') limit 1");
  if (existing.rowCount) throw new Error('Database is not empty; refusing to run');
  await a.query(await readFile(new URL('harness.sql', import.meta.url), 'utf8'));
  const dir = new URL('../migrations/', import.meta.url);
  for (const f of (await readdir(dir)).filter((x) => x.endsWith('.sql')).sort()) await a.query(await readFile(new URL(f, dir), 'utf8'));

  const owner = randomUUID(), second = randomUUID(), teacher = randomUUID(), learner = randomUUID(), member = randomUUID();
  const course = randomUUID(), version = randomUUID(), learnerProfile = randomUUID(), school = randomUUID();
  for (const [id, name] of [[owner, 'owner'], [second, 'second'], [teacher, 'teacher'], [learner, 'learner'], [member, 'member']]) {
    await a.query('insert into auth.users(id,email) values($1,$2)', [id, `${name}-${id}@example.test`]);
    await a.query(`insert into public.user_profiles(user_id,display_name,country_code,timezone) values($1,$2,'UG','Africa/Kampala')
                   on conflict (user_id) do update set display_name = excluded.display_name`, [id, `Synthetic ${name}`]);
  }
  // Synthetic coordinates: only the fixture bypasses foreign keys and triggers.
  // The functions under test and every write they make run normally afterwards.
  await a.query("set session_replication_role='replica'");
  await a.query(`insert into public.user_role_assignments(user_id,role_id,assigned_by) select u, r.id, $1 from public.roles r, unnest($2::uuid[]) u where r.code = 'platform_admin'`, [owner, [owner, second]]);
  await a.query("insert into public.courses(id,slug,title,created_by,status) values($1,'stale-read-race','Synthetic course',$2,'active')", [course, teacher]);
  await a.query("insert into public.course_versions(id,course_id,version_number,version_status,created_by) values($1,$2,1,'published',$3)", [version, course, teacher]);
  await a.query("insert into public.learner_profiles(id,display_name,learner_type,age_band,linked_user_id) values($1,'Synthetic learner','adult','18+',$2)", [learnerProfile, learner]);
  await a.query("insert into public.course_enrolments(learner_profile_id,course_id,course_version_id,source,status) values($1,$2,$3,'free','active')", [learnerProfile, course, version]);
  await a.query("insert into public.institutions(id,code,name,institution_type) values($1,'stale-read-race','Synthetic school','school')", [school]);
  await a.query("set session_replication_role='origin'");
  await a.query("update public.platform_settings set value_text = 'true' where key in ('learning.reviews', 'commerce.institutions')");

  async function begin(client, actor) {
    await client.query('begin');
    await client.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: actor, role: 'authenticated' })]);
    await client.query('set local role authenticated');
  }
  /** One statement as somebody, committed. */
  async function as(actor, sql, params) {
    await begin(observer, actor);
    try { const r = await observer.query(sql, params); await observer.query('commit'); return r; }
    catch (e) { await observer.query('rollback'); throw e; }
  }
  async function blocked(waiter, blocker) {
    await observer.query('select pg_sleep(0.1)');
    const pids = (await observer.query('select pg_blocking_pids($1) ids', [waiter.processID])).rows[0].ids;
    assert.ok(pids.includes(blocker.processID), `expected ${waiter.processID} to wait for ${blocker.processID}; got ${pids}`);
  }
  /** A refusal with these words and SQLSTATE 55000, and nothing else. */
  const stale = (promise, words) => assert.rejects(promise, (e) => { assert.equal(e.message, words); assert.equal(e.code, '55000'); return true; });

  // ---------------------------------------------------------------------
  // A learner's review
  // ---------------------------------------------------------------------
  const write = (client, rating, words) => client.query('select public.write_course_review($1,$2,$3) as id', [course, rating, words]);
  const decide = (client, id, state, note, read) => client.query('select public.moderate_course_review($1,$2,$3,$4::timestamptz)', [id, state, note, read]);
  const reviewId = (await as(learner, 'select public.write_course_review($1,$2,$3) as id', [course, 4, 'First words.'])).rows[0].id;
  const row = async () => (await observer.query('select visibility_state as state, body, moderated_by, updated_at::text as clock from public.course_reviews where id=$1', [reviewId])).rows[0];
  const decisions = async () => (await observer.query(
    `select count(*)::int n from public.governance_audit_events where target_id = $1 and action in ('course_review.published','course_review.withdrawn')`, [reviewId])).rows[0].n;
  /** Waiting again, with these words, read by nobody. */
  async function waiting(words) { await as(learner, 'select public.write_course_review($1,$2,$3) as id', [course, 3, words]); return (await row()).clock; }

  // 1. The learner's change is on its way when staff publish what they read.
  //    The decision waits, and is then refused: other words are there now.
  let read = (await row()).clock;
  await begin(a, learner); await begin(b, owner);
  await write(a, 1, 'Other words, which nobody on staff has read.');
  let deciding = decide(b, reviewId, 'visible', null, read);
  let refused = stale(deciding, 'course_review:edited');
  await blocked(b, a); await a.query('commit'); await refused; await b.query('rollback');
  let now = await row();
  assert.equal(now.state, 'pending', 'words nobody had read were published');
  assert.equal(now.body, 'Other words, which nobody on staff has read.'); assert.equal(now.moderated_by, null);
  assert.equal(await decisions(), 0);

  // 2. The same, but the learner's change is taken back: the decision waits,
  //    and then publishes exactly what was read.
  read = now.clock;
  await begin(a, learner); await begin(b, owner);
  await write(a, 5, 'Words that were never sent.');
  deciding = decide(b, reviewId, 'visible', null, read); await blocked(b, a);
  await a.query('rollback'); await deciding; await b.query('commit');
  now = await row();
  assert.equal(now.state, 'visible'); assert.equal(now.body, 'Other words, which nobody on staff has read.'); assert.equal(now.moderated_by, owner);
  assert.equal(await decisions(), 1);

  // 3. Staff are publishing when the learner's change arrives. The change
  //    waits, and then puts the review back to wait with its new words: what
  //    was published is what was read, and what replaced it is read by nobody
  //    and shown to nobody.
  read = await waiting('Third words.');
  await begin(b, owner); await begin(a, learner);
  await decide(b, reviewId, 'visible', null, read);
  const writing = write(a, 2, 'Fourth words, sent while staff were deciding.'); await blocked(a, b);
  await b.query('commit'); await writing; await a.query('commit');
  now = await row();
  assert.equal(now.state, 'pending', 'a change that arrived during a decision was published unread');
  assert.equal(now.body, 'Fourth words, sent while staff were deciding.'); assert.equal(now.moderated_by, null);
  assert.equal(await decisions(), 2);

  // 4. Two members of staff decide the same review at the same moment, from
  //    the same page. The second waits, and is refused: it was decided.
  read = now.clock;
  await begin(a, owner); await begin(b, second);
  await decide(a, reviewId, 'visible', null, read);
  deciding = decide(b, reviewId, 'withdrawn', 'Advertises.', read);
  refused = stale(deciding, 'course_review:decided');
  await blocked(b, a); await a.query('commit'); await refused; await b.query('rollback');
  now = await row();
  assert.equal(now.state, 'visible', 'a second decision undid the first'); assert.equal(now.moderated_by, owner);
  assert.equal(await decisions(), 3);

  // 5. The same, but the first is taken back: the second waits, then stands.
  read = await waiting('Fifth words.');
  await begin(a, owner); await begin(b, second);
  await decide(a, reviewId, 'visible', null, read);
  deciding = decide(b, reviewId, 'withdrawn', 'Advertises.', read); await blocked(b, a);
  await a.query('rollback'); await deciding; await b.query('commit');
  now = await row();
  assert.equal(now.state, 'withdrawn'); assert.equal(now.moderated_by, second);
  assert.equal(await decisions(), 4);

  // ---------------------------------------------------------------------
  // What a school bought
  // ---------------------------------------------------------------------
  const record = (client, invoice, seen) => client.query(
    'select public.record_institution_seat_order($1,$2,$3,$4,$5, p_seen => $6) as r', [school, course, 10, invoice, 'Synthetic: bank transfer received.', seen]);
  const orders = async () => (await observer.query('select count(*)::int n, coalesce(sum(seats),0)::int seats from public.institution_seat_orders where institution_id=$1', [school])).rows[0];

  // 6. "Record the order" pressed twice, the two arriving together, each
  //    saying the page showed none. The second waits, and is refused.
  await begin(a, owner); await begin(b, owner);
  await record(a, 'BR-2026-0041', 0);
  let recording = record(b, 'BR-2026-0041', 0);
  refused = stale(recording, 'institution:orders_changed');
  await blocked(b, a); await a.query('commit'); await refused; await b.query('rollback');
  assert.deepEqual(await orders(), { n: 1, seats: 10 }, 'an order was written down twice');

  // 7. The same, but the first is taken back: the second waits, and is the
  //    one order.
  await begin(a, owner); await begin(b, second);
  await record(a, 'BR-2026-0042', 1);
  recording = record(b, 'BR-2026-0042', 1); await blocked(b, a);
  await a.query('rollback'); await recording; await b.query('commit');
  assert.deepEqual(await orders(), { n: 2, seats: 20 });

  // 8. A caller that sends no count holds the same lock: an order with a
  //    count that arrives while it is being written waits, and is refused.
  await begin(a, owner); await begin(b, owner);
  await a.query('select public.record_institution_seat_order($1,$2,$3,$4,$5) as r', [school, course, 10, 'BR-2026-0043', 'Synthetic: no count sent.']);
  recording = record(b, 'BR-2026-0044', 2);
  refused = stale(recording, 'institution:orders_changed');
  await blocked(b, a); await a.query('commit'); await refused; await b.query('rollback');
  assert.deepEqual(await orders(), { n: 3, seats: 30 });

  // 9. What the lock does not hold up: a row that only names the institution
  //    by its key. Somebody joins the school while an order is being written,
  //    and does not wait for it.
  await begin(a, owner);
  await record(a, 'BR-2026-0045', 3);
  await b.query('begin'); await b.query("set local lock_timeout = '2s'");
  await b.query("insert into public.institution_memberships(institution_id,user_id,role,joined_by) values($1,$2,'member',$2)", [school, member]);
  await b.query('commit'); await a.query('commit');
  assert.deepEqual(await orders(), { n: 4, seats: 40 });

  console.log('PostgreSQL passed nine selected races: a decision about a review against the learner’s change and against a second decision, and an order against a second order.');
} finally { await Promise.all([a.end().catch(() => {}), b.end().catch(() => {}), observer.end().catch(() => {})]); }
