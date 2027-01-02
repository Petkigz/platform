// Suspending a reviewer sets their approvals aside and ends their access
// (20261281168000). The owner's decisions of 2026-11-29: "if a reviewer is
// suspended their approvals require re review from the active reviewers. a
// suspended reviewer gets access revoked".
//
// Before that migration every case here went the other way: the approval
// still published the course, the accepted review stayed open, the version
// under review could still be read, and the suspended reviewer could write
// `inactive` over their own suspension.
//
// What this cannot show: anything about the hosted project, where the
// migration has to be applied by its own approved step.

export async function run(ctx) {
  const {
    q, test, assert, rejects, committed,
    newUser, newProfile, grantRole, bootstrapAdmin, newInstructor, newReviewer,
    ensureReviewerProfile, newCourse, newVersion, newSection, newLesson,
  } = ctx;

  const owner = await bootstrapAdmin('aside-owner@example.com');
  const governance = await newUser('aside-governance@example.com');
  await newProfile(governance, 'Aside Governance');
  await committed(() => grantRole(governance, 'governance_admin', owner));
  const teacher = await newInstructor('aside-teacher@example.com', owner);
  const outsider = await newUser('aside-outsider@example.com');
  await newProfile(outsider, 'Aside Outsider');
  const first = await newReviewer('aside-first@example.com', owner);
  const second = await newReviewer('aside-second@example.com', owner);
  const rpFirst = await ensureReviewerProfile(first, owner);
  const rpSecond = await ensureReviewerProfile(second, owner);

  const subject = (await committed(() => q(
    `insert into public.subject_areas (code, name, status) values ($1,'Aside Tajweed','active') returning id`,
    [`aside.tajweed.${crypto.randomUUID().slice(0, 8)}`]))).rows[0].id;
  // Both are authorised in the subject, as `is_authorised_reviewer()` asks.
  for (const profile of [rpFirst, rpSecond]) {
    await committed(() => q(
      `insert into public.reviewer_subject_authorizations (reviewer_profile_id, subject_area_id, review_scope, status, approver, approved_at)
       values ($1,$2,'scholarly','active',$3,now())`, [profile, subject, owner]));
    await committed(() => q(
      `insert into public.reviewer_qualifications (reviewer_profile_id, qualification_type, qualification_title, subject_area_id, verification_status, verified_by, verified_at)
       values ($1,'experience','Fixture qualification',$2,'verified',$3,now())`, [profile, subject, owner]));
  }

  let step = 0;
  /** One statement as a signed-in person; afterwards nobody is signed in again. */
  async function as(actor, sql, params = []) {
    const point = `aside_${step += 1}`;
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
  /** One statement with nobody signed in: the server's own key. */
  async function server(sql, params = []) {
    const point = `aside_${step += 1}`;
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

  const move = (version, status, actor) => ['select version_status from public.set_course_version_status($1,$2,$3,$4)', [version, status, actor, 'aside suite']];
  async function submitted() {
    const course = await newCourse(teacher, { status: 'active' });
    const version = await newVersion(course, teacher);
    await newLesson(await newSection(version));
    await q(...move(version, 'submitted', teacher));
    return version;
  }
  const assign = async (version, profile) => (await as(governance,
    `insert into public.content_review_assignments (course_version_id, reviewer_profile_id, review_scope, assigned_by, assignment_status)
     values ($1, $2, 'scholarly', $3, 'offered') returning id`, [version, profile, governance])).rows[0].id;
  const answer = (user, assignment, status) => as(user,
    'update public.content_review_assignments set assignment_status = $2 where id = $1 returning id', [assignment, status]);
  const decide = (user, assignment, version, decision = 'approved') => as(user,
    `insert into public.content_review_decisions (review_assignment_id, course_version_id, review_scope, decision, rationale, decided_by)
     values ($1, $2, 'scholarly', $3, 'Read through, lesson by lesson.', $4) returning id`, [assignment, version, decision, user]);
  /** Given, accepted and approved by one reviewer. */
  async function approvedBy(version, user, profile) {
    const assignment = await assign(version, profile);
    await answer(user, assignment, 'accepted');
    await decide(user, assignment, version);
    return assignment;
  }
  // As the page does it: a governance administrator, signed in, with a reason.
  const setStatus = (profile, status, note = 'Aside suite: a complaint is being looked into.') =>
    as(governance, 'select public.set_reviewer_status($1,$2,$3) as r', [profile, status, note]);
  const suspend = (profile) => setStatus(profile, 'suspended');
  const reinstate = (profile) => setStatus(profile, 'active', null);
  const statusOf = async (version) => (await q('select version_status s from public.course_versions where id = $1', [version])).rows[0].s;
  const stateOf = async (assignment) => (await q('select assignment_status s, completed_at is not null as closed from public.content_review_assignments where id = $1', [assignment])).rows[0];
  const setAside = async (profile) => (await q(
    'select decision_id, course_version_id, set_aside_by, set_aside_at = now() as now from public.review_approvals_set_aside where reviewer_profile_id = $1 order by decision_id', [profile])).rows;
  const publish = (version) => as(owner, ...move(version, 'published', owner));
  const require = async (version, count = 1) => (await q(
    `insert into public.content_review_requirements (course_version_id, subject_area_id, review_scope, required_approval_count)
     values ($1, $2, 'scholarly', $3) returning id`, [version, subject, count])).rows[0].id;
  const requirement = async (id) => (await q('select requirement_status s from public.content_review_requirements where id = $1', [id])).rows[0].s;
  const audit = async (action, target) => (await q(
    'select actor, detail from public.governance_audit_events where action = $1 and target_id = $2 order by occurred_at', [action, target])).rows;
  const awaiting = async (actor = governance) => (await as(actor, 'select public.versions_awaiting_re_review() as r')).rows[0].r;

  // -------------------------------------------------------------------
  // What is set aside
  // -------------------------------------------------------------------
  await test('a suspension sets aside each approval the reviewer gave, and nothing else: not what they returned, not another reviewer\'s, not on "no longer reviewing"', () => scene(async () => {
    const one = await submitted();
    await approvedBy(one, first, rpFirst);
    const two = await submitted();
    await approvedBy(two, first, rpFirst);
    await approvedBy(two, second, rpSecond);
    const returned = await submitted();
    const sentBack = await assign(returned, rpFirst);
    await answer(first, sentBack, 'accepted');
    await decide(first, sentBack, returned, 'revision_requested');

    await setStatus(rpSecond, 'inactive');
    assert((await setAside(rpSecond)).length === 0, '"no longer reviewing" set approvals aside');
    assert((await setAside(rpFirst)).length === 0, 'something was set aside before anybody was suspended');

    await suspend(rpFirst);
    const rows = await setAside(rpFirst);
    assert(rows.length === 2, `${rows.length} approvals set aside, expected the two they gave`);
    assert(rows.map((r) => r.course_version_id).sort().join() === [one, two].sort().join(), 'the rows name other versions');
    assert(rows.every((r) => r.set_aside_by === governance && r.now === true), 'the rows do not say who and when');
    assert((await setAside(rpSecond)).length === 0, 'another reviewer\'s approval was set aside');
    // Each is an approval, and the decision is still there, unchanged.
    const decisions = (await q(
      `select d.decision from public.content_review_decisions d join public.review_approvals_set_aside sa on sa.decision_id = d.id where sa.reviewer_profile_id = $1`, [rpFirst])).rows;
    assert(decisions.length === 2 && decisions.every((d) => d.decision === 'approved'), 'a row names something that is not an approval');
  }));

  await test('reinstating removes nothing; suspending somebody already suspended adds nothing; a second suspension sets aside what was approved in between', () => scene(async () => {
    const before = await submitted();
    await approvedBy(before, first, rpFirst);
    await suspend(rpFirst);
    assert((await setAside(rpFirst)).length === 1, 'the fixture set nothing aside');
    await suspend(rpFirst);
    // And written straight to the row, as the server's own key could.
    await server(`update public.reviewer_profiles set reviewer_status = 'suspended' where id = $1`, [rpFirst]);
    assert((await audit('reviewer.suspension_applied', rpFirst)).length === 1, 'suspending somebody already suspended ran the suspension again');

    await reinstate(rpFirst);
    assert((await setAside(rpFirst)).length === 1, 'reinstating removed a row');
    await setStatus(rpFirst, 'inactive');
    await reinstate(rpFirst);
    assert((await setAside(rpFirst)).length === 1, '"no longer reviewing" and back changed the rows');

    const between = await submitted();
    await approvedBy(between, first, rpFirst);
    assert((await setAside(rpFirst)).length === 1, 'an approval given after reinstatement was set aside at once');
    await suspend(rpFirst);
    const rows = await setAside(rpFirst);
    assert(rows.length === 2 && rows.some((r) => r.course_version_id === between), 'the second suspension did not set aside the approval given in between');
    const applied = await audit('reviewer.suspension_applied', rpFirst);
    assert(applied.length === 2 && applied[1].detail.approvals_set_aside === 1, 'the second suspension counted the first one\'s approvals again');
  }));

  await test('the record of what was set aside is for staff and the version\'s author to read and for nobody signed in to write', () => scene(async () => {
    const version = await submitted();
    await approvedBy(version, first, rpFirst);
    await suspend(rpFirst);
    const decision = (await setAside(rpFirst))[0].decision_id;
    // Other suites share this database and may have left rows of their own:
    // staff are asked about this reviewer's, everybody else about any at all.
    const read = async (user, profile = null) => (await as(user,
      'select decision_id from public.review_approvals_set_aside where ($1::uuid is null or reviewer_profile_id = $1)', [profile])).rows.length;
    assert(await read(governance, rpFirst) === 1 && await read(owner, rpFirst) === 1, 'staff cannot read it');
    // The author reads what was set aside on their own version, and nothing else.
    const authored = async (user) => (await as(user, 'select course_version_id from public.review_approvals_set_aside')).rows;
    const theirs = await authored(teacher);
    assert(theirs.length >= 1 && theirs.some((row) => row.course_version_id === version), 'the author is not told that an approval of their version was set aside');
    const owned = (await q('select id from public.course_versions where created_by = $1', [teacher])).rows.map((row) => row.id);
    assert(theirs.every((row) => owned.includes(row.course_version_id)), 'an author reads what was set aside on somebody else\'s version');
    // Another reviewer of the same version reads its decisions, and not this.
    await assign(version, rpSecond);
    assert((await as(second, 'select id from public.content_review_decisions where course_version_id = $1', [version])).rows.length === 1, 'the fixture: the second reviewer does not see the review');
    for (const reader of [first, second, outsider]) {
      assert(await read(reader) === 0, 'somebody who is neither staff nor the author reads it');
    }
    for (const writer of [first, governance, owner]) {
      await rejects(() => as(writer, 'delete from public.review_approvals_set_aside where decision_id = $1', [decision]), /permission denied/);
      await rejects(() => as(writer, 'update public.review_approvals_set_aside set set_aside_at = now() where decision_id = $1', [decision]), /permission denied/);
      await rejects(() => as(writer,
        `insert into public.review_approvals_set_aside (decision_id, reviewer_profile_id, course_version_id) values ($1,$2,$3)`, [decision, rpSecond, version]), /permission denied/);
    }
    // The rule itself is not a question a session may put directly.
    await rejects(() => as(first, 'select public.review_approval_stands($1)', [decision]), /permission denied/);
  }));

  // -------------------------------------------------------------------
  // Their approvals need a fresh review
  // -------------------------------------------------------------------
  await test('an approved course does not publish on the approval of a reviewer since suspended; a fresh review by an active reviewer publishes it', () => scene(async () => {
    const version = await submitted();
    await approvedBy(version, first, rpFirst);
    await as(first, ...move(version, 'approved', first));
    const decisions = async () => (await q('select count(*)::int n from public.content_review_decisions where course_version_id = $1', [version])).rows[0].n;
    assert(await decisions() === 1, 'the fixture did not record one decision');

    await suspend(rpFirst);
    await rejects(() => publish(version), /has 0 scholarly approval\(s\); 1 required \(1 more set aside because the reviewer was suspended; it needs a fresh review\)/);
    // Not by the server's own key either: the gate is a trigger.
    await rejects(() => server(...move(version, 'published', owner)), /0 scholarly approval\(s\); 1 required/);
    assert(await statusOf(version) === 'approved', 'the version moved');
    assert(await decisions() === 1, 'the decision was removed; it is the record of what was said');

    await approvedBy(version, second, rpSecond);
    const published = await publish(version);
    assert(published.rows[0].version_status === 'published', 'a fresh approval did not publish it');
  }));

  await test('an approval that still stands beside it is enough, unless more are asked for', () => scene(async () => {
    const version = await submitted();
    await approvedBy(version, first, rpFirst);
    await approvedBy(version, second, rpSecond);
    await as(second, ...move(version, 'approved', second));
    await suspend(rpFirst);
    await q(`update public.platform_settings set value_text = '2' where key = 'governance.min_approvals'`);
    await rejects(() => publish(version), /has 1 scholarly approval\(s\); 2 required \(1 more set aside/);
    await q(`update public.platform_settings set value_text = '1' where key = 'governance.min_approvals'`);
    assert((await publish(version)).rows[0].version_status === 'published', 'one standing approval did not publish it');
  }));

  await test('reinstating the reviewer does not bring the approval back; what they decide afterwards stands', () => scene(async () => {
    const version = await submitted();
    await approvedBy(version, first, rpFirst);
    await as(first, ...move(version, 'approved', first));
    await suspend(rpFirst);
    await reinstate(rpFirst);
    await rejects(() => publish(version), /0 scholarly approval\(s\); 1 required/);

    const again = await assign(version, rpFirst);
    await answer(first, again, 'accepted');
    await decide(first, again, version);
    assert((await publish(version)).rows[0].version_status === 'published', 'the reinstated reviewer\'s fresh approval did not stand');
  }));

  await test('a course already published stays published, and is listed as awaiting a fresh review until it has one', () => scene(async () => {
    const version = await submitted();
    await approvedBy(version, first, rpFirst);
    await as(first, ...move(version, 'approved', first));
    await publish(version);
    assert((await awaiting()).every((row) => row.courseVersionId !== version), 'listed before anybody was suspended');

    await suspend(rpFirst);
    assert(await statusOf(version) === 'published', 'the suspension unpublished a course');
    let row = (await awaiting()).find((r) => r.courseVersionId === version);
    assert(row, 'a published version on a set-aside approval is not listed');
    assert(row.versionStatus === 'published' && row.approvalsStanding === 0 && row.approvalsSetAside === 1
      && row.approvalsRequired === 1 && row.openReviews === 0 && row.openRequirements === 0 && row.decisionsAgainst === 0 && row.setAsideAt,
    `the row does not say where it stands: ${JSON.stringify(row)}`);
    assert(typeof row.courseTitle === 'string' && typeof row.courseSlug === 'string' && row.versionNumber === 1, 'the row does not name the course');

    // Staff give it to an active reviewer; while that review is open the row says so.
    const fresh = await assign(version, rpSecond);
    row = (await awaiting()).find((r) => r.courseVersionId === version);
    assert(row.openReviews === 1, 'a review given since is not counted');
    await answer(second, fresh, 'accepted');
    await decide(second, fresh, version);
    assert((await awaiting()).every((r) => r.courseVersionId !== version), 'still listed after a fresh approval');
    assert(await statusOf(version) === 'published', 'the fresh review moved a published course');
  }));

  await test('a fresh review that rejects a published course is recorded and shown to staff; the course is not moved by it', () => scene(async () => {
    const version = await submitted();
    await approvedBy(version, first, rpFirst);
    await as(first, ...move(version, 'approved', first));
    await publish(version);
    await suspend(rpFirst);

    const fresh = await assign(version, rpSecond);
    await answer(second, fresh, 'accepted');
    await decide(second, fresh, version, 'rejected');
    // What the application does next, in the reviewer's name: refused, the course stays where it is.
    await rejects(() => as(second, ...move(version, 'rejected', second)), /./);
    assert(await statusOf(version) === 'published', 'a rejection in a fresh review moved a published course');
    const row = (await awaiting()).find((r) => r.courseVersionId === version);
    assert(row && row.decisionsAgainst === 1 && row.approvalsStanding === 0 && row.openReviews === 0, `staff are not shown the rejection: ${JSON.stringify(row)}`);
    // Taking it down is a member of staff's act.
    assert((await as(owner, ...move(version, 'retired', owner))).rows[0].version_status === 'retired', 'staff could not retire it');
    assert((await awaiting()).every((r) => r.courseVersionId !== version), 'a retired version is still listed');
  }));

  await test('the list is for staff, names approved and submitted versions too, and leaves out what is not short', () => scene(async () => {
    const approved = await submitted();
    await approvedBy(approved, first, rpFirst);
    await as(first, ...move(approved, 'approved', first));
    const waiting = await submitted();
    await approvedBy(waiting, first, rpFirst);
    const covered = await submitted();
    await approvedBy(covered, first, rpFirst);
    await approvedBy(covered, second, rpSecond);
    const untouched = await submitted();
    await approvedBy(untouched, second, rpSecond);
    const neverReviewed = await submitted();
    const retired = await submitted();
    await approvedBy(retired, first, rpFirst);
    await as(first, ...move(retired, 'approved', first));
    await publish(retired);
    await as(owner, ...move(retired, 'retired', owner));

    await suspend(rpFirst);
    const rows = await awaiting(owner);
    const ids = rows.map((r) => r.courseVersionId);
    assert(ids.includes(approved) && ids.includes(waiting), 'an approved or a submitted version is missing');
    assert(!ids.includes(covered), 'a version another approval still covers is listed');
    assert(!ids.includes(untouched), 'a version the suspended reviewer never approved is listed');
    assert(!ids.includes(retired), 'a retired version is listed');
    assert(!ids.includes(neverReviewed), 'a version nobody has reviewed is listed; it is waiting for a first review, not a fresh one');
    assert(rows.find((r) => r.courseVersionId === waiting).versionStatus === 'submitted', 'the status is not the version\'s');

    for (const nobody of [outsider, first, second, teacher]) {
      await rejects(() => awaiting(nobody), /only platform staff/);
    }
    await rejects(() => server('select public.versions_awaiting_re_review()'), /only platform staff/);
  }));

  // -------------------------------------------------------------------
  // What a version needs is opened again
  // -------------------------------------------------------------------
  await test('a requirement their approval satisfied is opened again and blocks publication until an authorised, active reviewer approves', () => scene(async () => {
    const version = await submitted();
    const needed = await require(version);
    await approvedBy(version, first, rpFirst);
    assert(await requirement(needed) === 'satisfied', 'the fixture did not satisfy the requirement');
    await as(first, ...move(version, 'approved', first));

    await suspend(rpFirst);
    assert(await requirement(needed) === 'open', 'the requirement stayed satisfied on a set-aside approval');
    const reopened = await audit('review.requirement_reopened', needed);
    assert(reopened.length === 1 && reopened[0].actor === governance, 'the reopening is not in the audit log under who suspended');
    assert(reopened[0].detail.because === 'reviewer_suspended' && reopened[0].detail.reviewer_profile_id === rpFirst
      && reopened[0].detail.approvals_standing === 0 && reopened[0].detail.required === 1, `the entry does not say why: ${JSON.stringify(reopened[0].detail)}`);
    await rejects(() => publish(version), /1 review requirement\(s\) still open/);
    // A recount does not close it again on the approval that was set aside.
    await as(governance, 'select public.refresh_review_requirements($1)', [version]);
    assert(await requirement(needed) === 'open', 'a recount counted the set-aside approval');

    await approvedBy(version, second, rpSecond);
    assert(await requirement(needed) === 'satisfied', 'a fresh approval did not satisfy it');
    assert((await publish(version)).rows[0].version_status === 'published', 'it did not publish');
  }));

  await test('a requirement another standing approval still covers stays satisfied; one that asks for two opens; a waiver is left alone', () => scene(async () => {
    const covered = await submitted();
    const one = await require(covered, 1);
    await approvedBy(covered, first, rpFirst);
    await approvedBy(covered, second, rpSecond);

    const both = await submitted();
    const two = await require(both, 2);
    await approvedBy(both, first, rpFirst);
    await approvedBy(both, second, rpSecond);
    assert(await requirement(two) === 'satisfied', 'two approvals did not satisfy a requirement for two');

    const waived = await submitted();
    const let_go = await require(waived, 1);
    await approvedBy(waived, first, rpFirst);
    await q(`update public.content_review_requirements set requirement_status = 'waived', waived_by = $2, waived_reason = 'Aside suite: not needed for this course.' where id = $1`, [let_go, owner]);

    // A version the reviewer only returned, never approved: nothing of theirs satisfied it.
    const returned = await submitted();
    const other = await require(returned, 1);
    const sentBack = await assign(returned, rpFirst);
    await answer(first, sentBack, 'accepted');
    await decide(first, sentBack, returned, 'revision_requested');
    await approvedBy(returned, second, rpSecond);

    await suspend(rpFirst);
    assert(await requirement(one) === 'satisfied', 'a requirement still covered was opened');
    assert(await requirement(two) === 'open', 'a requirement for two stayed satisfied on one standing approval');
    assert((await audit('review.requirement_reopened', two))[0].detail.approvals_standing === 1, 'the count that stands is wrong');
    assert(await requirement(let_go) === 'waived', 'a waiver was undone');
    assert(await requirement(other) === 'satisfied', 'a requirement they never approved was opened');
    assert((await audit('review.requirement_reopened', one)).length === 0 && (await audit('review.requirement_reopened', other)).length === 0, 'something was logged as reopened that was not');
  }));

  await test('reinstated, their old approval satisfies nothing: not on a recount, and not when the other reviewer is suspended in turn', () => scene(async () => {
    const version = await submitted();
    const needed = await require(version, 1);
    await approvedBy(version, first, rpFirst);
    await suspend(rpFirst);
    await reinstate(rpFirst);
    // Active and authorised again; the approval they gave before is still set aside.
    assert(await requirement(needed) === 'open', 'reinstating closed the requirement');
    const recount = (await as(governance, 'select public.refresh_review_requirements($1) as r', [version])).rows[0].r;
    assert(await requirement(needed) === 'open', 'a recount closed the requirement on an approval set aside');
    assert(recount.requirements[0].approvals === 0 && recount.stillOpen === 1, `the recount reports ${JSON.stringify(recount)}`);

    const shared = await submitted();
    const both = await require(shared, 1);
    await approvedBy(shared, first, rpFirst);
    await approvedBy(shared, second, rpSecond);
    await suspend(rpFirst);
    assert(await requirement(both) === 'satisfied', 'the other approval did not keep it closed');
    await reinstate(rpFirst);
    await suspend(rpSecond);
    assert(await requirement(both) === 'open', 'the reinstated reviewer\'s set-aside approval kept the requirement closed');
    assert((await audit('review.requirement_reopened', both))[0].detail.approvals_standing === 0, 'the entry counts a set-aside approval');
  }));

  await test('the approvals left are counted as the recount counts them: one from a reviewer no longer authorised in the subject does not keep a requirement closed', () => scene(async () => {
    const version = await submitted();
    const needed = await require(version, 1);
    await approvedBy(version, first, rpFirst);
    await approvedBy(version, second, rpSecond);
    assert(await requirement(needed) === 'satisfied', 'the fixture did not satisfy the requirement');
    await q(`update public.reviewer_subject_authorizations set status = 'revoked' where reviewer_profile_id = $1 and subject_area_id = $2`, [rpSecond, subject]);
    // Losing an authorisation reopens nothing by itself, as before.
    assert(await requirement(needed) === 'satisfied', 'a revoked authorisation reopened a requirement');

    await suspend(rpFirst);
    assert(await requirement(needed) === 'open', 'an approval from somebody no longer authorised kept the requirement closed');
    assert((await audit('review.requirement_reopened', needed))[0].detail.approvals_standing === 0, 'the entry counts an unauthorised approval');
    // Listed for staff because of the requirement, though one approval still stands.
    const row = (await awaiting()).find((r) => r.courseVersionId === version);
    assert(row && row.approvalsStanding === 1 && row.openRequirements === 1, `a version short only of a requirement is not listed: ${JSON.stringify(row)}`);
    // The gate itself asks for one scholarly approval that stands, and has one; the requirement is what blocks.
    await as(second, ...move(version, 'approved', second));
    await rejects(() => publish(version), /1 review requirement\(s\) still open/);
  }));

  // -------------------------------------------------------------------
  // Their access ends
  // -------------------------------------------------------------------
  await test('their open reviews are cancelled; what was finished, declined or somebody else\'s is left as it was', () => scene(async () => {
    const offered = await assign(await submitted(), rpFirst);
    const accepted = await assign(await submitted(), rpFirst);
    await answer(first, accepted, 'accepted');
    const working = await assign(await submitted(), rpFirst);
    await answer(first, working, 'accepted');
    await answer(first, working, 'in_progress');
    const declined = await assign(await submitted(), rpFirst);
    await answer(first, declined, 'declined');
    const doneVersion = await submitted();
    const done = await approvedBy(doneVersion, first, rpFirst);
    const others = await assign(await submitted(), rpSecond);
    await answer(second, others, 'accepted');

    await suspend(rpFirst);
    for (const [name, id] of [['offered', offered], ['accepted', accepted], ['in progress', working]]) {
      const now = await stateOf(id);
      assert(now.s === 'cancelled' && now.closed === true, `a review that was ${name} is ${now.s}`);
    }
    assert((await stateOf(declined)).s === 'declined', 'a declined review changed');
    assert((await stateOf(done)).s === 'completed', 'a completed review changed');
    assert((await stateOf(others)).s === 'accepted', 'another reviewer\'s review changed');

    const applied = await audit('reviewer.suspension_applied', rpFirst);
    assert(applied.length === 1 && applied[0].actor === governance, 'what the suspension did is not in the audit log');
    assert(applied[0].detail.reviews_cancelled === 3 && applied[0].detail.approvals_set_aside === 1 && applied[0].detail.requirements_reopened === 0,
      `the entry counts wrongly: ${JSON.stringify(applied[0].detail)}`);

    // Reinstated, a cancelled review is not theirs again; staff give a new one.
    await reinstate(rpFirst);
    assert((await stateOf(accepted)).s === 'cancelled', 'reinstating reopened a review');
    await rejects(() => answer(first, accepted, 'accepted'), /is not made accepted by its reviewer/);
    // And a second suspension has nothing new to set aside.
    await suspend(rpFirst);
    const second_time = await audit('reviewer.suspension_applied', rpFirst);
    assert(second_time.length === 2 && second_time[1].detail.approvals_set_aside === 0 && second_time[1].detail.reviews_cancelled === 0, 'the second suspension counted the first one\'s work again');
  }));

  await test('a suspension written with nobody signed in does the same', () => scene(async () => {
    const version = await submitted();
    const needed = await require(version);
    await approvedBy(version, first, rpFirst);
    const open = await assign(await submitted(), rpFirst);
    await server(`update public.reviewer_profiles set reviewer_status = 'suspended' where id = $1`, [rpFirst]);
    const rows = await setAside(rpFirst);
    assert(rows.length === 1 && rows[0].set_aside_by === null, 'the approval was not set aside, or somebody was named for it');
    assert((await stateOf(open)).s === 'cancelled', 'the open review was not cancelled');
    assert(await requirement(needed) === 'open', 'the requirement was not opened');
    assert((await audit('reviewer.suspension_applied', rpFirst))[0].actor === null, 'an actor was invented');
  }));

  await test('a suspended reviewer cannot read or play the versions they were given; reinstated, they read the ones they reviewed again', () => scene(async () => {
    const version = await submitted();
    const assignment = await assign(version, rpFirst);
    await answer(first, assignment, 'accepted');
    const sees = async (user) => ({
      text: (await as(user, 'select public.can_review_version($1) as ok', [version])).rows[0].ok,
      media: (await as(user, 'select public.may_review_version_media($1) as ok', [version])).rows[0].ok,
      row: (await as(user, 'select id from public.course_versions where id = $1', [version])).rows.length,
      lessons: (await as(user,
        `select l.id from public.lessons l join public.course_sections s on s.id = l.section_id where s.course_version_id = $1`, [version])).rows.length,
    });
    const before = await sees(first);
    assert(before.text === true && before.media === true && before.row === 1 && before.lessons === 1, `the fixture gives no access: ${JSON.stringify(before)}`);

    await suspend(rpFirst);
    const during = await sees(first);
    assert(during.text === false && during.media === false && during.row === 0 && during.lessons === 0, `a suspended reviewer still has access: ${JSON.stringify(during)}`);

    await reinstate(rpFirst);
    const after = await sees(first);
    // Text of what they were once given, as before this migration; no media, because the review was cancelled.
    assert(after.text === true && after.row === 1 && after.media === false, `reinstated: ${JSON.stringify(after)}`);
  }));

  await test('the review records of a version are closed to a suspended reviewer, their own decision included; the list of reviews given to them is not', () => scene(async () => {
    const version = await submitted();
    const needed = await require(version, 2);
    const mine = await approvedBy(version, first, rpFirst);
    const theirs = await approvedBy(version, second, rpSecond);
    const records = async (user) => ({
      decisions: (await as(user, 'select id from public.content_review_decisions where course_version_id = $1', [version])).rows.length,
      assignments: (await as(user, 'select id from public.content_review_assignments where course_version_id = $1 order by id', [version])).rows.map((r) => r.id),
      requirements: (await as(user, 'select id from public.content_review_requirements where id = $1', [needed])).rows.length,
      ok: (await as(user, 'select public.can_see_review_of($1) as ok', [version])).rows[0].ok,
    });
    const before = await records(first);
    assert(before.ok === true && before.decisions === 2 && before.assignments.length === 2 && before.requirements === 1, `the fixture shows no records: ${JSON.stringify(before)}`);

    await suspend(rpFirst);
    const during = await records(first);
    assert(during.ok === false && during.decisions === 0 && during.requirements === 0, `a suspended reviewer reads the records: ${JSON.stringify(during)}`);
    assert(during.assignments.length === 1 && during.assignments[0] === mine, 'they see somebody else\'s review, or not their own');
    // Nobody else lost anything: the other reviewer, the author, staff.
    for (const reader of [second, teacher, governance]) {
      const seen = await records(reader);
      assert(seen.ok === true && seen.decisions === 2 && seen.assignments.includes(theirs), `somebody else lost the records: ${JSON.stringify(seen)}`);
    }
    await reinstate(rpFirst);
    assert((await records(first)).decisions === 2, 'reinstated, the records are still closed');
    await q('update public.reviewer_profiles set deleted_at = now() where id = $1', [rpFirst]);
    assert((await records(first)).ok === false, 'a removed profile reads the records');
  }));

  await test('somebody the register holds as no longer reviewing, or whose profile was removed, has no access either', () => scene(async () => {
    const version = await submitted();
    const assignment = await assign(version, rpSecond);
    await answer(second, assignment, 'accepted');
    const text = async () => (await as(second, 'select public.can_review_version($1) as ok', [version])).rows[0].ok;
    const media = async () => (await as(second, 'select public.may_review_version_media($1) as ok', [version])).rows[0].ok;
    assert(await text() === true && await media() === true, 'the fixture gives no access');
    await setStatus(rpSecond, 'inactive');
    assert(await text() === false && await media() === false, '"no longer reviewing" still reads');
    // Nothing of theirs was cancelled or set aside: that is for a suspension.
    assert((await stateOf(assignment)).s === 'accepted', 'a review was cancelled for somebody who only stopped reviewing');
    await reinstate(rpSecond);
    assert(await text() === true && await media() === true, 'active again, the open review is not readable');
    await q('update public.reviewer_profiles set deleted_at = now() where id = $1', [rpSecond]);
    assert(await text() === false && await media() === false, 'a removed profile still reads');
  }));

  await test('a suspended reviewer cannot withdraw themselves; an active reviewer can stop through the audited RPC, and staff retain the audited status path', () => scene(async () => {
    // The prior direct UPDATE path set inactive while clearing the verification
    // fields. The migration closes that table path and preserves the action only
    // through the caller-bound audited RPC.
    const withdraw = (user, note = null) => as(user,
      'select public.withdraw_as_reviewer($1) as r', [note]);
    const stopped = await withdraw(second, 'I no longer wish to review.');
    assert(stopped.rows[0].r.changed === true && stopped.rows[0].r.status === 'inactive',
      'an active reviewer could not stop reviewing through the RPC');
    const stoppedRow = (await q(
      'select reviewer_status s, verified_at, verified_by from public.reviewer_profiles where id = $1',
      [rpSecond])).rows[0];
    assert(stoppedRow.s === 'inactive' && stoppedRow.verified_at === null && stoppedRow.verified_by === null,
      'self-withdrawal did not clear the active verification fields');
    const stoppedAudit = await audit('reviewer.self_withdrew', rpSecond);
    assert(stoppedAudit.length === 1 && stoppedAudit[0].actor === second,
      'self-withdrawal was not attributed and audited');
    assert(stoppedAudit[0].detail.from_status === 'active'
      && stoppedAudit[0].detail.to_status === 'inactive'
      && stoppedAudit[0].detail.previous_verified_by === owner
      && stoppedAudit[0].detail.previous_verified_at !== null,
    'the audit did not preserve the prior verification record');

    await suspend(rpFirst);
    await rejects(() => withdraw(first, 'Trying to leave while suspended.'),
      /a suspended reviewer cannot withdraw themselves/);
    // Direct API-role DML is refused before any row trigger or RLS policy runs.
    await rejects(() => as(first,
      `update public.reviewer_profiles set reviewer_status = 'inactive' where id = $1`, [rpFirst]),
    /permission denied/);
    await rejects(() => as(first,
      `update public.reviewer_profiles set reviewer_status = 'active' where id = $1`, [rpFirst]),
    /permission denied/);
    const row = (await q('select reviewer_status s, verified_at is not null as verified from public.reviewer_profiles where id = $1', [rpFirst])).rows[0];
    assert(row.s === 'suspended' && row.verified === true, 'the profile changed');

    // A staff member who is also a reviewer uses the existing, audited staff
    // RPC; authenticated users no longer receive a direct-table exception.
    const rpStaff = await ensureReviewerProfile(governance, owner);
    await as(owner, 'select public.set_reviewer_status($1,$2,$3)', [rpStaff, 'suspended', 'Aside suite: staff, suspended as a reviewer.']);
    const staffMove = await setStatus(rpStaff, 'inactive', 'Aside suite: staff status path.');
    assert(staffMove.rows[0].r.status === 'inactive', 'staff could not use the audited status path');

    const byStaff = await setStatus(rpFirst, 'inactive', 'Aside suite: they asked to stop.');
    assert(byStaff.rows[0].r.status === 'inactive', 'staff could not move a suspended reviewer on');
    // What was set aside stays set aside under the new word, and they may now
    // finish clearing their own verification by using the audited RPC.
    const after = await withdraw(first, 'I am no longer suspended and still wish to leave.');
    assert(after.rows[0].r.changed === true && after.rows[0].r.status === 'inactive',
      'a no-longer-suspended reviewer could not complete self-withdrawal');
    assert((await q(
      'select verified_at, verified_by from public.reviewer_profiles where id = $1', [rpFirst])).rows[0].verified_at === null,
    'self-withdrawal did not clear verification after staff moved the profile on');
  }));

  await test('the approvals of a reviewer suspended before this migration stand until they are suspended again', () => scene(async () => {
    const version = await submitted();
    await approvedBy(version, first, rpFirst);
    await as(first, ...move(version, 'approved', first));
    // What such a row looks like: suspended, nothing set aside.
    await q('alter table public.reviewer_profiles disable trigger reviewer_profiles_apply_suspension');
    await q(`update public.reviewer_profiles set reviewer_status = 'suspended' where id = $1`, [rpFirst]);
    await q('alter table public.reviewer_profiles enable trigger reviewer_profiles_apply_suspension');
    assert((await setAside(rpFirst)).length === 0, 'the fixture set something aside');
    assert((await awaiting()).every((r) => r.courseVersionId !== version), 'listed with nothing set aside');
    // Suspended again after a reinstatement, it is set aside like any other.
    await reinstate(rpFirst);
    await suspend(rpFirst);
    assert((await setAside(rpFirst)).length === 1, 'the next suspension did not set it aside');
    await rejects(() => publish(version), /0 scholarly approval\(s\); 1 required/);
  }));

  // -------------------------------------------------------------------
  // How it is built
  // -------------------------------------------------------------------
  await test('the functions run with their owner\'s rights on a fixed path, and only the list may be called by somebody signed in', async () => {
    const rows = (await q(
      `select p.proname, p.prosecdef, p.proconfig,
              has_function_privilege('anon', p.oid, 'execute') as anon,
              has_function_privilege('authenticated', p.oid, 'execute') as authenticated
         from pg_proc p
        where p.pronamespace = 'public'::regnamespace
          and p.proname in ('enforce_publication_gate', 'hold_own_suspension', 'apply_reviewer_suspension',
                            'versions_awaiting_re_review', 'refresh_review_requirements', 'hold_reviewer_while_deciding',
                            'can_review_version', 'may_review_version_media', 'review_approval_stands', 'can_see_review_of')
        order by p.proname`)).rows;
    assert(rows.length === 10, `${rows.length} functions`);
    for (const row of rows) {
      assert(row.prosecdef === true, `${row.proname} runs with the caller's rights`);
      assert((row.proconfig ?? []).includes('search_path=public'), `${row.proname} has no fixed search path`);
      assert(row.anon === false || ['can_review_version', 'can_see_review_of'].includes(row.proname), `${row.proname} can be called by anon`);
    }
    const callable = rows.filter((r) => r.authenticated).map((r) => r.proname).sort();
    assert(JSON.stringify(callable) === JSON.stringify(['can_review_version', 'can_see_review_of', 'may_review_version_media', 'refresh_review_requirements', 'versions_awaiting_re_review']),
      `signed-in callers may call: ${callable.join(', ')}`);

    const triggers = (await q(
      `select t.tgname, t.tgenabled, t.tgtype from pg_trigger t
        where t.tgrelid = 'public.reviewer_profiles'::regclass
          and t.tgname in ('reviewer_profiles_hold_own_suspension', 'reviewer_profiles_apply_suspension') order by t.tgname`)).rows;
    assert(triggers.length === 2 && triggers.every((t) => t.tgenabled === 'O'), 'a suspension trigger is missing or switched off');
    // The register's row is held BEFORE 374's check reads it: triggers fire by name.
    const onDecisions = (await q(
      `select t.tgname from pg_trigger t
        where t.tgrelid = 'public.content_review_decisions'::regclass and not t.tgisinternal
          and (t.tgtype & 2) = 2 and (t.tgtype & 4) = 4 order by t.tgname`)).rows.map((r) => r.tgname);
    assert(onDecisions.includes('crd_hold_reviewer') && onDecisions.includes('crd_validate')
      && onDecisions.indexOf('crd_hold_reviewer') < onDecisions.indexOf('crd_validate'), `before-insert triggers on decisions: ${onDecisions.join(', ')}`);
    const rls = (await q(`select relrowsecurity from pg_class where oid = 'public.review_approvals_set_aside'::regclass`)).rows[0];
    assert(rls.relrowsecurity === true, 'the table has no row level security');
    const gate = (await q(
      `select t.tgenabled from pg_trigger t join pg_proc p on p.oid = t.tgfoid
        where p.proname = 'enforce_publication_gate' and not t.tgisinternal`)).rows;
    assert(gate.length === 1 && gate[0].tgenabled === 'O', 'the publication gate is not on course_versions once');
  });
}
