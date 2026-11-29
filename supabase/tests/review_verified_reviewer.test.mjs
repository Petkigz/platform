// A review is given to, and decided by, a verified, active reviewer
// (20261281167000). Measured the other way round on the 373 migrations before
// that one: on a course version that names no subject a governance
// administrator assigned an applicant, the applicant approved, and the version
// was published.
//
// What this cannot show: anything about the hosted project, where the
// migration has to be applied by its own approved step; and whether an
// approval was ever recorded through the hole there.

import { readFileSync } from 'node:fs';

export async function run(ctx) {
  const {
    q, test, assert, rejects, committed,
    newUser, newProfile, grantRole, bootstrapAdmin, newInstructor, newReviewer,
    ensureReviewerProfile, newCourse, newVersion, newSection, newLesson,
  } = ctx;

  const owner = await bootstrapAdmin('verified-owner@example.com');
  const governance = await newUser('verified-governance@example.com');
  await newProfile(governance, 'Verified Governance');
  await committed(() => grantRole(governance, 'governance_admin', owner));
  const teacher = await newInstructor('verified-teacher@example.com', owner);
  // Holds the reviewer role, as somebody does once staff give it; the register
  // is a separate matter, and is what this suite is about.
  const hopeful = await newReviewer('verified-hopeful@example.com', owner);
  const reviewer = await newReviewer('verified-reviewer@example.com', owner);
  const second = await newReviewer('verified-second@example.com', owner);
  const rp = await ensureReviewerProfile(reviewer, owner);
  const rpSecond = await ensureReviewerProfile(second, owner);
  // An applicant: what `register_as_reviewer()` leaves, written directly.
  const rpHopeful = (await committed(() => q(
    `insert into public.reviewer_profiles (user_id, reviewer_status) values ($1, 'applicant') returning id`,
    [hopeful]))).rows[0].id;

  let step = 0;
  /** One statement as a signed-in person; afterwards nobody is signed in again. */
  async function as(actor, sql, params = []) {
    const point = `verified_${step += 1}`;
    await q(`savepoint ${point}`);
    await q(`select set_config('request.jwt.claims',$1,true)`, [JSON.stringify({ sub: actor, role: 'authenticated' })]);
    await q('set local role authenticated');
    try {
      const result = await q(sql, params);
      await q('reset role');
      await q(`select set_config('request.jwt.claims','',true)`);
      await q(`release savepoint ${point}`);
      return result;
    } catch (e) {
      await q(`rollback to savepoint ${point}`);
      throw e;
    }
  }
  /** One statement with nobody signed in: what the server's own key and a migration are. */
  async function server(sql, params = []) {
    const point = `verified_${step += 1}`;
    await q(`savepoint ${point}`);
    try {
      const result = await q(sql, params);
      await q(`release savepoint ${point}`);
      return result;
    } catch (e) {
      await q(`rollback to savepoint ${point}`);
      throw e;
    }
  }
  /** A test's own transaction, undone at the end. */
  async function scene(fn) {
    await q('begin');
    try { return await fn(); } finally { await q('rollback'); }
  }
  /** The SQLSTATE a statement is refused with. */
  async function stateOf(fn) {
    step += 1;
    const point = `verified_state_${step}`;
    await q(`savepoint ${point}`);
    try { await fn(); } catch (e) { await q(`rollback to savepoint ${point}`); return e.code ?? null; }
    await q(`rollback to savepoint ${point}`);
    return 'accepted';
  }

  const move = (version, status, actor) => ['select version_status from public.set_course_version_status($1,$2,$3,$4)', [version, status, actor, 'verified suite']];
  /** A submitted version that names no subject: nothing for a reviewer to be authorised in. */
  async function submitted(by = teacher) {
    const course = await newCourse(by, { status: 'active' });
    const version = await newVersion(course, by);
    await newLesson(await newSection(version));
    await q(...move(version, 'submitted', by));
    const needs = (await q('select count(*)::int n from public.content_review_requirements where course_version_id = $1', [version])).rows[0].n;
    assert(needs === 0, 'the fixture names a subject; these tests are about a version that names none');
    return version;
  }
  const assign = (version, profile, scope = 'scholarly') => [
    `insert into public.content_review_assignments (course_version_id, reviewer_profile_id, review_scope, assigned_by, assignment_status)
     values ($1, $2, $3, $4, 'offered') returning id`,
    [version, profile, scope, governance]];
  const answer = (assignment, status) => ['update public.content_review_assignments set assignment_status = $2 where id = $1 returning id', [assignment, status]];
  const decide = (assignment, version, by, decision = 'approved', scope = 'scholarly') => [
    `insert into public.content_review_decisions (review_assignment_id, course_version_id, review_scope, decision, rationale, decided_by)
     values ($1, $2, $3, $4, 'Read through, lesson by lesson.', $5) returning id`,
    [assignment, version, scope, decision, by]];
  const hold = (profile, status) => q(
    `update public.reviewer_profiles
        set reviewer_status = $2,
            verified_at = case when $2 in ('active','suspended') then coalesce(verified_at, now()) else verified_at end,
            verified_by = case when $2 in ('active','suspended') then coalesce(verified_by, $3) else verified_by end
      where id = $1`, [profile, status, owner]);
  const statusOf = async (version) => (await q('select version_status s from public.course_versions where id = $1', [version])).rows[0].s;
  const NOT_ACTIVE = /is not an active reviewer \(the register holds them as /;

  const statuses = (await q(
    `select pg_get_constraintdef(c.oid) def from pg_constraint c
      where c.conrelid = 'public.reviewer_profiles'::regclass and c.contype = 'c'
        and pg_get_constraintdef(c.oid) like '%reviewer_status%ARRAY%'`)).rows
    .flatMap((r) => [...r.def.matchAll(/'([a-z_]+)'::text/g)].map((m) => m[1]));
  const NOT_ACTIVE_STATUSES = [...new Set(statuses)].filter((s) => s !== 'active');

  await test('the register has states other than active, and this suite tries every one of them', async () => {
    assert(statuses.includes('active'), `no "active" among the states read from the catalogue: ${statuses.join(', ')}`);
    for (const expected of ['applicant', 'suspended']) {
      assert(NOT_ACTIVE_STATUSES.includes(expected), `"${expected}" is not a state of the register any more: ${NOT_ACTIVE_STATUSES.join(', ')}`);
    }
    assert(NOT_ACTIVE_STATUSES.length >= 3, `only ${NOT_ACTIVE_STATUSES.length} states besides active`);
  });

  // -------------------------------------------------------------------
  // Who may be given a review
  // -------------------------------------------------------------------
  await test('what was measured: an applicant is not given a review of a version that names no subject, so nothing of theirs publishes it', () => scene(async () => {
    const version = await submitted();
    await rejects(() => as(governance, ...assign(version, rpHopeful)), NOT_ACTIVE);
    await rejects(() => as(owner, ...assign(version, rpHopeful)), /holds them as applicant/);
    // Nor by the server's own key: this is a rule about the reviewer, not the caller.
    await rejects(() => server(...assign(version, rpHopeful)), NOT_ACTIVE);
    assert((await q('select count(*)::int n from public.content_review_assignments where course_version_id = $1', [version])).rows[0].n === 0, 'an assignment was written');
    // The rest of what was done before, each step now without its footing.
    await rejects(() => as(hopeful, ...move(version, 'approved', hopeful)), /decision|not permitted/);
    await q(...move(version, 'approved', owner));
    await rejects(() => server(...move(version, 'published', owner)), /0 scholarly approval\(s\); 1 required/);
    assert(await statusOf(version) === 'approved', 'the version was published');
  }));

  await test('no state of the register but active is given a review, at either scope', () => scene(async () => {
    const version = await submitted();
    for (const status of NOT_ACTIVE_STATUSES) {
      await hold(rpSecond, status);
      for (const scope of ['scholarly', 'technical']) {
        await rejects(() => as(governance, ...assign(version, rpSecond, scope)), new RegExp(`holds them as ${status}\\)`));
        assert(await stateOf(() => q(...assign(version, rpSecond, scope))) === '42501', `${status}, ${scope}: not refused as a matter of standing`);
      }
    }
    await hold(rpSecond, 'active');
    for (const scope of ['scholarly', 'technical']) {
      const made = await as(governance, ...assign(version, rpSecond, scope));
      assert(made.rows.length === 1, `an active reviewer was not given a ${scope} review`);
    }
  }));

  await test('an active profile that was removed is not given a review', () => scene(async () => {
    const version = await submitted();
    await q('update public.reviewer_profiles set deleted_at = now() where id = $1', [rpSecond]);
    await rejects(() => as(governance, ...assign(version, rpSecond)), /holds them as removed/);
  }));

  await test('a profile id that names nobody is still refused by the foreign key, in its own words', () => scene(async () => {
    const version = await submitted();
    const nobody = '00000000-0000-4000-8000-000000000000';
    assert(await stateOf(() => q(...assign(version, nobody))) === '23503', 'not the foreign key');
    await rejects(() => as(governance, ...assign(version, nobody)), /foreign key/);
  }));

  await test('what was asked before is asked still: the author, the subject, the conflict', () => scene(async () => {
    // The author of a version is not its scholarly reviewer, verified or not.
    const authorProfile = await ensureReviewerProfile(teacher, owner);
    const own = await submitted();
    await rejects(() => as(governance, ...assign(own, authorProfile)), /may not be assigned as its scholarly reviewer/);
    const technical = await as(governance, ...assign(own, authorProfile, 'technical'));
    assert(technical.rows.length === 1, 'the author was not given the technical check of their own course');
    // And an author who is only an applicant is told about authorship first, as before.
    await hold(authorProfile, 'applicant');
    await rejects(() => as(governance, ...assign(own, authorProfile)), /may not be assigned as its scholarly reviewer/);
    await rejects(() => as(governance, ...assign(own, authorProfile, 'technical')), NOT_ACTIVE);

    // A version that names a subject wants an authorisation in it.
    const subject = (await q(
      `insert into public.subject_areas (code, name, status) values ($1,'Verified Fiqh','active') returning id`,
      [`verified.fiqh.${crypto.randomUUID().slice(0, 8)}`])).rows[0].id;
    const named = await submitted();
    await q(
      `insert into public.content_review_requirements (course_version_id, subject_area_id, review_scope, required_approval_count)
       values ($1, $2, 'scholarly', 1)`, [named, subject]);
    await rejects(() => as(governance, ...assign(named, rp)), /holds no active scholarly authorisation for subject/);
    // An applicant on such a version is told they are not active, which is the nearer reason.
    await rejects(() => as(governance, ...assign(named, rpHopeful)), NOT_ACTIVE);

    // A conflict nobody has heard.
    const plain = await submitted();
    await q(
      `insert into public.reviewer_conflict_declarations (reviewer_profile_id, course_version_id, conflict_type, description, status)
       values ($1, $2, 'personal', 'The author is my brother.', 'declared')`, [rp, plain]);
    await rejects(() => as(governance, ...assign(plain, rp)), /unresolved conflict declaration/);
    assert(await stateOf(() => q(...assign(plain, rp))) === '23514', 'the conflict is not refused as it was');
  }));

  // -------------------------------------------------------------------
  // Who may decide one
  // -------------------------------------------------------------------
  await test('a reviewer suspended after accepting a review cannot decide it; reinstated, they decide a review given afresh', () => scene(async () => {
    const version = await submitted();
    const assignment = (await as(governance, ...assign(version, rp))).rows[0].id;
    await as(reviewer, ...answer(assignment, 'accepted'));
    await hold(rp, 'suspended');
    for (const decision of ['approved', 'revision_requested', 'rejected']) {
      await rejects(() => as(reviewer, ...decide(assignment, version, reviewer, decision)), /holds them as suspended\); no decision is recorded in their name/);
    }
    assert(await stateOf(() => as(reviewer, ...decide(assignment, version, reviewer))) === '42501', 'not refused as a matter of standing');
    // The server's own key is not believed about this either.
    await rejects(() => server(...decide(assignment, version, reviewer)), NOT_ACTIVE);
    assert((await q('select count(*)::int n from public.content_review_decisions where course_version_id = $1', [version])).rows[0].n === 0, 'a decision was written');
    // Since 20261281168000 the suspension itself cancels the review (see the
    // suite `suspension sets approvals aside`); before it, the review stayed
    // accepted and a reinstated reviewer picked it up again.
    assert((await q('select assignment_status s from public.content_review_assignments where id = $1', [assignment])).rows[0].s === 'cancelled', 'the suspension left the review open');

    await hold(rp, 'active');
    await rejects(() => as(reviewer, ...decide(assignment, version, reviewer)), /accepted and is still open; this one is cancelled/);
    const fresh = (await as(governance, ...assign(version, rp))).rows[0].id;
    await as(reviewer, ...answer(fresh, 'accepted'));
    const made = await as(reviewer, ...decide(fresh, version, reviewer));
    assert(made.rows.length === 1, 'a reinstated reviewer could not decide');
    assert((await q('select assignment_status s from public.content_review_assignments where id = $1', [fresh])).rows[0].s === 'completed', 'the decision did not complete the review');
  }));

  await test('no state of the register but active decides a review already given', () => scene(async () => {
    for (const status of NOT_ACTIVE_STATUSES) {
      const version = await submitted();
      const assignment = (await as(governance, ...assign(version, rpSecond))).rows[0].id;
      await as(second, ...answer(assignment, 'accepted'));
      await hold(rpSecond, status);
      await rejects(() => as(second, ...decide(assignment, version, second)), new RegExp(`holds them as ${status}\\)`));
      await hold(rpSecond, 'active');
    }
    const version = await submitted();
    const assignment = (await as(governance, ...assign(version, rpSecond))).rows[0].id;
    await as(second, ...answer(assignment, 'accepted'));
    await q('update public.reviewer_profiles set deleted_at = now() where id = $1', [rpSecond]);
    await rejects(() => as(second, ...decide(assignment, version, second)), /holds them as removed/);
  }));

  await test('somebody else is still told the review is not theirs, whatever the register says of its reviewer', () => scene(async () => {
    const version = await submitted();
    const assignment = (await as(governance, ...assign(version, rp))).rows[0].id;
    await as(reviewer, ...answer(assignment, 'accepted'));
    await hold(rp, 'suspended');
    await rejects(() => server(...decide(assignment, version, second)), /recorded by the assigned reviewer/);
  }));

  // 20261281167000 left this the other way round: the approval still counted.
  // The owner decided on 2026-11-29 that it needs a fresh review, and
  // 20261281168000 does that; its own suite holds the rest.
  await test('an approval given while active no longer publishes a course once the reviewer is suspended', () => scene(async () => {
    const version = await submitted();
    const assignment = (await as(governance, ...assign(version, rp))).rows[0].id;
    await as(reviewer, ...answer(assignment, 'accepted'));
    await as(reviewer, ...decide(assignment, version, reviewer));
    await as(reviewer, ...move(version, 'approved', reviewer));
    await hold(rp, 'suspended');
    await rejects(() => as(owner, ...move(version, 'published', owner)), /0 scholarly approval\(s\); 1 required \(1 more set aside because the reviewer was suspended/);
    assert((await q('select version_status s from public.course_versions where id = $1', [version])).rows[0].s === 'approved', 'the version was published');
  }));

  // -------------------------------------------------------------------
  // Looking back
  // -------------------------------------------------------------------
  await test('the SELECT the deployment guide gives finds a decision made the old way, and no other', () => scene(async () => {
    const guide = readFileSync(new URL('../../docs/deploy/README.md', import.meta.url), 'utf8');
    const block = guide.split('```sql').map((part) => part.split('```')[0])
      .find((sql) => sql.includes('-- decisions by somebody the register did not hold as verified at the time'));
    assert(block, 'the guide no longer carries the SELECT');
    assert(!/\b(insert|update|delete|alter|drop|truncate|grant|revoke)\b/i.test(block), 'the SELECT writes something');
    const found = async () => (await q(block)).rows;
    assert((await found()).length === 0, 'something is found before anything was done');

    // A decision as it should be: nothing to find.
    const sound = await submitted();
    const soundAssignment = (await as(governance, ...assign(sound, rp))).rows[0].id;
    await as(reviewer, ...answer(soundAssignment, 'accepted'));
    await as(reviewer, ...decide(soundAssignment, sound, reviewer));
    assert((await found()).length === 0, 'a verified reviewer\'s decision is found');

    // The old way cannot be taken any more, so the two checks are set aside
    // for this transaction only; it is rolled back with everything in it.
    const old = await submitted();
    await q('alter table public.content_review_assignments disable trigger cra_validate');
    await q('alter table public.content_review_decisions disable trigger crd_validate');
    const oldAssignment = (await as(governance, ...assign(old, rpHopeful))).rows[0].id;
    await as(hopeful, ...answer(oldAssignment, 'accepted'));
    // With nobody signed in: since 20261281168000 somebody who is not an active
    // reviewer does not read the review records, so a session of theirs
    // cannot be handed the row back.
    const oldDecision = (await server(...decide(oldAssignment, old, hopeful))).rows[0].id;
    await q('alter table public.content_review_assignments enable trigger cra_validate');
    await q('alter table public.content_review_decisions enable trigger crd_validate');

    let rows = await found();
    assert(rows.length === 1 && rows[0].decision === oldDecision, `found ${rows.length}, or not the applicant's decision`);
    assert(rows[0].reviewer_status === 'applicant' && rows[0].verified_at === null && rows[0].said === 'approved', 'the row does not say who and what');
    assert(rows[0].course_version_id === old, 'the row names another version');

    // Verified afterwards: still found, because the decision came first.
    await q(`update public.reviewer_profiles set reviewer_status = 'active', verified_at = now() + interval '1 day', verified_by = $2 where id = $1`, [rpHopeful, owner]);
    rows = await found();
    assert(rows.length === 1 && rows[0].reviewer_status === 'active', 'a decision made before its reviewer was verified is not found');
  }));

  await test('with the two checks back in place after that test, an applicant is refused again', () => scene(async () => {
    const enabled = (await q(
      `select tgname, tgenabled from pg_trigger where tgname in ('cra_validate', 'crd_validate') order by tgname`)).rows;
    assert(enabled.length === 2 && enabled.every((t) => t.tgenabled === 'O'), 'a check was left switched off');
    const version = await submitted();
    await rejects(() => as(governance, ...assign(version, rpHopeful)), NOT_ACTIVE);
  }));

  // -------------------------------------------------------------------
  // How the two functions run
  // -------------------------------------------------------------------
  await test('both checks run with their owner\'s rights, on a fixed path, and nobody signed in may call them', async () => {
    const rows = (await q(
      `select p.proname, p.prosecdef, p.proconfig,
              has_function_privilege('anon', p.oid, 'execute') as anon,
              has_function_privilege('authenticated', p.oid, 'execute') as authenticated
         from pg_proc p
        where p.pronamespace = 'public'::regnamespace
          and p.proname in ('validate_review_assignment', 'validate_review_decision')
        order by p.proname`)).rows;
    assert(rows.length === 2, `${rows.length} functions`);
    for (const row of rows) {
      assert(row.prosecdef === true, `${row.proname} runs with the caller's rights`);
      assert((row.proconfig ?? []).includes('search_path=public'), `${row.proname} has no fixed search path`);
      assert(row.anon === false && row.authenticated === false, `${row.proname} can be called directly`);
    }
    const triggers = (await q(
      `select t.tgname, c.relname, p.proname, t.tgtype
         from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_proc p on p.oid = t.tgfoid
        where p.proname in ('validate_review_assignment', 'validate_review_decision') and not t.tgisinternal
        order by t.tgname`)).rows;
    assert(triggers.length === 2, `${triggers.length} triggers`);
    assert(triggers[0].tgname === 'cra_validate' && triggers[0].relname === 'content_review_assignments', 'the assignment trigger moved');
    assert(triggers[1].tgname === 'crd_validate' && triggers[1].relname === 'content_review_decisions', 'the decision trigger moved');
    // Before insert, for each row: 1 (row) + 2 (before) + 4 (insert).
    assert(triggers.every((t) => Number(t.tgtype) === 7), 'a trigger is no longer before insert, for each row');
  });

  await test('a member of staff who reads only part of the register is refused the same way', () => scene(async () => {
    // Whoever may write an assignment gets the same answer about an applicant,
    // whether or not their own policies let them read the applicant's profile.
    const version = await submitted();
    const writers = (await q(
      `select distinct ura.user_id from public.user_role_assignments ura
        where ura.user_id in ($1, $2) and ura.revoked_at is null`, [owner, governance])).rows.length;
    assert(writers === 2, 'the owner and the governance administrator are not both staff here');
    for (const actor of [owner, governance]) {
      await rejects(() => as(actor, ...assign(version, rpHopeful)), /holds them as applicant/);
    }
  }));
}
