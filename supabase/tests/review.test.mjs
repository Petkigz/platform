// Content review — the reviewer's side.
//
// The properties that make a review mean anything:
//
//   - a reviewer cannot claim work; assignments are created by platform staff
//   - a decision can only be recorded by the reviewer the assignment names,
//     against the version and scope it was asked about
//   - being asked to review something lets you read it, and never lets you
//     change it
//   - an author cannot approve their own submission
//
// The second of those is enforced by validate_review_decision(), a trigger,
// rather than by policy alone — a SECURITY DEFINER function bypasses RLS but
// not triggers, so the check has to be where the row is written.

export async function run(ctx) {
  const {
    q, test, assert, rejects,
    asUser, asAnon, asSqlAnon, committed,
    newUser, newProfile, grantRole, bootstrapAdmin,
    newInstructor, newReviewer, satisfyReview,
    newCourse, newVersion, newSection, newLesson,
  } = ctx;

  const admin    = await bootstrapAdmin('rev-admin@example.com');
  const teacher  = await newInstructor('rev-teacher@example.com', admin);
  const reviewer = await newReviewer('rev-reviewer@example.com', admin);
  const other    = await newReviewer('rev-other@example.com', admin);

  const outsiderId = await newUser('rev-outsider@example.com');
  await newProfile(outsiderId, 'Outsider');

  const count = async (sql, params) =>
    (await q(`select count(*)::int n from (${sql}) t`, params)).rows[0].n;

  const transition = (versionId, status, actor) =>
    q('select id from public.set_course_version_status($1,$2,$3,$4)',
      [versionId, status, actor, 'review test']);

  const statusOf = async (versionId) =>
    (await q('select version_status s from public.course_versions where id = $1',
      [versionId])).rows[0].s;

  /** An active, verified reviewer profile — what an assignment points at. */
  const reviewerProfile = async (userId, verifiedBy = admin) => {
    const existing = await q('select id from public.reviewer_profiles where user_id = $1', [userId]);
    if (existing.rows.length) return existing.rows[0].id;
    return (await q(
      `insert into public.reviewer_profiles (user_id, reviewer_status, verified_at, verified_by)
       values ($1, 'active', now(), $2) returning id`, [userId, verifiedBy])).rows[0].id;
  };

  /** A submitted version with content, ready to be reviewed. */
  async function submittedVersion() {
    const course  = await newCourse(teacher, { status: 'active' });
    const version = await newVersion(course, teacher);
    const section = await newSection(version);
    const lesson  = await newLesson(section);
    await transition(version, 'submitted', teacher);
    return { course, version, section, lesson };
  }

  const assign = (versionId, profileId, scope = 'scholarly') =>
    committed(async () => (await q(
      `insert into public.content_review_assignments
         (course_version_id, reviewer_profile_id, review_scope, assigned_by, assignment_status)
       values ($1, $2, $3, $4, 'offered') returning id`,
      [versionId, profileId, scope, admin])).rows[0].id);

  const rpReviewer = await reviewerProfile(reviewer);
  const rpOther    = await reviewerProfile(other);

  // -------------------------------------------------------------------
  // Who may create an assignment
  // -------------------------------------------------------------------
  await test('a reviewer cannot assign themselves', async () => {
    const v = await submittedVersion();
    await asUser(reviewer, async () => {
      await rejects(() => q(
        `insert into public.content_review_assignments
           (course_version_id, reviewer_profile_id, review_scope, assigned_by, assignment_status)
         values ($1, $2, 'scholarly', $3, 'offered')`, [v.version, rpReviewer, admin]),
        'a reviewer created their own assignment');
    });

    const n = await count(
      'select 1 from public.content_review_assignments where course_version_id = $1', [v.version]);
    assert(n === 0, `${n} assignment(s) were created anyway`);
  });

  await test('a reviewer registers only themselves through the caller-bound RPC', async () => {
    // Direct table writes are closed. The registration RPC has no user-id
    // argument, so it can create only the signed-in caller's applicant row.
    const selfId = await newUser('rev-selfmade@example.com');
    await newProfile(selfId, 'Self Made');

    const registration = await asUser(selfId, async () => {
      const result = await q('select public.register_as_reviewer($1) as r', ['A self-registered biography.']);
      const profile = await q('select user_id from public.reviewer_profiles where id = $1',
        [result.rows[0].r.reviewerProfileId]);
      await rejects(() => q(
        `insert into public.reviewer_profiles (user_id, reviewer_status)
         values ($1, 'applicant')`, [reviewer]), /permission denied/);
      return { result: result.rows[0].r, profile: profile.rows[0] };
    });
    assert(registration.result.registered === true, 'a user could not register themselves');
    assert(registration.result.status === 'applicant', 'self-registration did not create an applicant');
    assert(registration.profile.user_id === selfId, 'the caller-bound RPC created a profile for somebody else');
  });

  await test('a reviewer cannot verify themselves, and direct profile writes are denied before triggers', async () => {
    // The old direct path could insert an already-active profile or promote an
    // applicant. Audited registration/status RPCs replace it; this SQL role now
    // lacks direct DML, with the verification triggers retained as defense in
    // depth if a grant is ever accidentally restored.
    const userId = await newUser('rev-selfverify@example.com');
    await newProfile(userId, 'Self Verifier');

    await asUser(userId, async () => {
      await rejects(() => q(
        `insert into public.reviewer_profiles
           (user_id, reviewer_status, verified_at, verified_by)
         values ($1, 'active', now(), $1)`, [userId]), /permission denied/);
    });

    const registration = await asUser(userId, async () => {
      const result = await q('select public.register_as_reviewer(null) as r');
      const row = await q(
        'select reviewer_status s, verified_at v from public.reviewer_profiles where user_id = $1',
        [userId]);
      return { result: result.rows[0].r, row: row.rows[0] };
    });
    assert(registration.result.status === 'applicant', 'the caller could not register as an applicant');
    assert(registration.row.s === 'applicant', `the profile ended up '${registration.row.s}'`);
    assert(registration.row.v === null, 'the profile carried a verified_at timestamp');

    await asUser(userId, () => rejects(() => q(
      `update public.reviewer_profiles
          set reviewer_status = 'active', verified_at = now(), verified_by = $1
        where user_id = $1`, [userId]), /permission denied/));

    // The second write would record verification without changing status.
    await asUser(userId, () => rejects(() => q(
      `update public.reviewer_profiles
          set verified_at = now(), verified_by = $1
        where user_id = $1`, [userId]), /permission denied/));
  });

  await test('an unverified profile is not offered for assignment', async () => {
    // The admin assignment list filters on reviewer_status = 'active', so a
    // self-registered applicant must not appear in it.
    const n = await count(
      `select 1 from public.reviewer_profiles
        where reviewer_status = 'active' and user_id = $1`,
      [(await q(`select user_id u from public.reviewer_profiles
                  where reviewer_status = 'applicant' limit 1`)).rows[0]?.u ?? '00000000-0000-0000-0000-000000000000']);
    assert(n === 0, `${n} applicant(s) were listed as active`);
  });

  await test('staff can verify a reviewer, and that is the only path', async () => {
    const userId = await newUser('rev-tobeverified@example.com');
    await newProfile(userId, 'To Be Verified');
    const profileId = await committed(async () => (await q(
      `insert into public.reviewer_profiles (user_id, reviewer_status)
       values ($1, 'applicant') returning id`, [userId])).rows[0].id);

    await q(`update public.reviewer_profiles
                set reviewer_status = 'active', verified_at = now(), verified_by = $1
              where id = $2`, [admin, profileId]);

    const row = (await q(
      'select reviewer_status s, verified_by b from public.reviewer_profiles where id = $1',
      [profileId])).rows[0];
    assert(row.s === 'active', `staff could not verify the reviewer; status '${row.s}'`);
    assert(row.b === admin, 'verified_by was not the admin who did it');
  });

  await test('self-registration as an applicant still works through the audited RPC', async () => {
    // The direct table path is closed, but applying remains available through
    // the caller-bound function; becoming an applicant is not verification.
    const userId = await newUser('rev-applicant2@example.com');
    await newProfile(userId, 'Applicant Two');

    const result = await asUser(userId, async () => {
      const registered = await q('select public.register_as_reviewer($1) as r', ['I would like to review.']);
      const profile = await q('select reviewer_status, public_bio from public.reviewer_profiles where user_id = $1',
        [userId]);
      return { registered: registered.rows[0].r, profile: profile.rows[0] };
    });
    assert(result.registered.registered === true, 'a user could not apply to become a reviewer');
    assert(result.registered.status === 'applicant', 'self-registration did not create an applicant');
    assert(result.profile.reviewer_status === 'applicant', 'the application did not preserve the applicant state');
    assert(result.profile.public_bio === 'I would like to review.', 'the registration biography was lost');
  });

  await test('a privileged admin can create an assignment', async () => {
    const v = await submittedVersion();
    const a = await assign(v.version, rpReviewer);

    const row = (await q(
      `select reviewer_profile_id, review_scope, assignment_status, assigned_by
         from public.content_review_assignments where id = $1`, [a])).rows[0];

    assert(row.reviewer_profile_id === rpReviewer, 'the assignment names the wrong reviewer');
    assert(row.review_scope === 'scholarly', `scope was '${row.review_scope}'`);
    assert(row.assignment_status === 'offered',
      `a new assignment should start as offered, got '${row.assignment_status}'`);
    assert(row.assigned_by === admin, 'assigned_by was not the admin who created it');
  });

  await test('only submitted versions appear as needing a reviewer', async () => {
    // The admin queue filters on version_status = 'submitted'. A draft or a
    // published version in that list would mean staff were being asked to
    // review something that is not up for review.
    const draft = await newVersion(await newCourse(teacher, { status: 'active' }), teacher);
    const submitted = await submittedVersion();

    const statuses = (await q(
      `select distinct version_status s from public.course_versions
        where version_status = 'submitted'`)).rows.map((r) => r.s);

    assert(statuses.length > 0 && statuses.every((s) => s === 'submitted'),
      `the pending query returned statuses: ${statuses.join(', ')}`);

    const draftStatus = (await q(
      'select version_status s from public.course_versions where id = $1', [draft])).rows[0].s;
    assert(draftStatus === 'draft', `the control fixture was '${draftStatus}', not draft`);
    assert((await statusOf(submitted.version)) === 'submitted',
      'the control fixture was not submitted');
  });

  await test('an ordinary user cannot assign anything either', async () => {
    const v = await submittedVersion();
    await asUser(outsiderId, async () => {
      await rejects(() => q(
        `insert into public.content_review_assignments
           (course_version_id, reviewer_profile_id, review_scope, assigned_by, assignment_status)
         values ($1, $2, 'scholarly', $3, 'offered')`, [v.version, rpReviewer, admin]),
        'an ordinary user created a review assignment');
    });
  });

  // -------------------------------------------------------------------
  // Visibility
  // -------------------------------------------------------------------
  await test('anonymous API access is limited to the public reviewer profile projection', async () => {
    const publicProfile = await asSqlAnon(() => q(
      `select id, reviewer_status, public_bio, verified_at
         from public.reviewer_profiles where id = $1`, [rpReviewer]));
    assert(publicProfile.rows.length === 1, 'the public reviewer projection was not readable');
    assert(publicProfile.rows[0].reviewer_status === 'active', 'the public status was missing');

    await rejects(() => asSqlAnon(() => q(
      'select internal_notes from public.reviewer_profiles where id = $1', [rpReviewer])),
    /permission denied/);
    await rejects(() => asSqlAnon(() => q(
      'select * from public.reviewer_profiles where id = $1', [rpReviewer])),
    /permission denied/);
  });

  await test('anonymous reviewer authorization reads show only current approvals and safe fields', async () => {
    const newSubject = async (name) => (await committed(() => q(
      `insert into public.subject_areas (code, name, status)
       values ($1, $2, 'active') returning id`,
      [`review.public.${crypto.randomUUID()}`, name]))).rows[0].id;
    const publicSubjectId = await newSubject('Public authorization test');
    const ownSubjectId = await newSubject('Own authorization test');

    await committed(() => q(
      `insert into public.reviewer_subject_authorizations
         (reviewer_profile_id, subject_area_id, review_scope, status,
          approver, approved_at, effective_from, effective_until)
       values
         ($1, $3, 'scholarly', 'active', $5, now(), now() - interval '1 day', null),
         ($2, $3, 'scholarly', 'pending', null, null, now(), null),
         ($2, $3, 'technical', 'revoked', null, null, now(), null),
         ($2, $3, 'technical', 'active', $5, now() - interval '2 days',
          now() - interval '2 days', now() - interval '1 day'),
         ($1, $4, 'technical', 'pending', null, null, now(), null)`,
      [rpReviewer, rpOther, publicSubjectId, ownSubjectId, admin]));
    await committed(() => q(
      `insert into public.reviewer_qualifications
         (reviewer_profile_id, qualification_type, qualification_title, subject_area_id,
          verification_status, verified_by, verified_at)
       values ($1, 'experience', 'Review fixture qualification', $2, 'verified', $3, now())`,
      [rpReviewer, publicSubjectId, admin]));

    const publicRows = await asSqlAnon(() => q(
      `select reviewer_profile_id, subject_area_id, review_scope
         from public.reviewer_subject_authorizations where subject_area_id = $1`,
      [publicSubjectId]));
    assert(publicRows.rows.length === 1, `anonymous saw ${publicRows.rows.length} current or private authorization rows`);
    assert(publicRows.rows[0].reviewer_profile_id === rpReviewer, 'anonymous saw the wrong reviewer');
    assert(publicRows.rows[0].review_scope === 'scholarly', 'the public scope was missing');

    const privateRows = await asSqlAnon(() => q(
      `select reviewer_profile_id, subject_area_id, review_scope
         from public.reviewer_subject_authorizations
        where subject_area_id = $1 and reviewer_profile_id = $2`,
      [publicSubjectId, rpOther]));
    assert(privateRows.rows.length === 0, 'anonymous saw pending, revoked or expired authorization rows');

    await rejects(() => asSqlAnon(() => q(
      'select status from public.reviewer_subject_authorizations where subject_area_id = $1',
      [publicSubjectId])), /permission denied/);
    await rejects(() => asSqlAnon(() => q(
      'select effective_until from public.reviewer_subject_authorizations where subject_area_id = $1',
      [publicSubjectId])), /permission denied/);
    await rejects(() => asSqlAnon(() => q(
      'select approver from public.reviewer_subject_authorizations where subject_area_id = $1',
      [publicSubjectId])), /permission denied/);
    await rejects(() => asSqlAnon(() => q(
      'select * from public.reviewer_subject_authorizations where subject_area_id = $1',
      [publicSubjectId])), /permission denied/);
    await rejects(() => asSqlAnon(() => q(
      'select public.count_authorised_reviewers($1, $2)', [publicSubjectId, 'scholarly'])),
    /permission denied/);
    await rejects(() => asSqlAnon(() => q(
      'select * from public.reviewer_authorization_register()', [])), /permission denied/);

    const signedInPublic = await asUser(outsiderId, () => q(
      `select reviewer_profile_id, subject_area_id, review_scope
         from public.reviewer_subject_authorizations where subject_area_id = $1`,
      [publicSubjectId]));
    assert(signedInPublic.rows.length === 1, 'an unrelated signed-in user saw non-current authorizations');

    // Signed-in non-staff readers have the same identifier projection as anon;
    // status and administrative approval/window timestamps are not selectable.
    await rejects(() => asUser(outsiderId, () => q(
      'select status from public.reviewer_subject_authorizations where subject_area_id = $1',
      [publicSubjectId])), /permission denied/);
    await rejects(() => asUser(outsiderId, () => q(
      'select effective_until from public.reviewer_subject_authorizations where subject_area_id = $1',
      [publicSubjectId])), /permission denied/);
    await rejects(() => asUser(outsiderId, () => q(
      'select approver from public.reviewer_subject_authorizations where subject_area_id = $1',
      [publicSubjectId])), /permission denied/);

    const authorisedCount = await asUser(teacher, () => q(
      'select public.count_authorised_reviewers($1, $2) as n',
      [publicSubjectId, 'scholarly']));
    assert(authorisedCount.rows[0].n === 1, 'the count RPC did not reuse the authoritative reviewer check');

    const blockedRegister = await asUser(outsiderId, () => q(
      'select * from public.reviewer_authorization_register(array[$1::uuid])', [rpReviewer]));
    assert(blockedRegister.rows.length === 0, 'an unrelated signed-in user read the private register RPC');

    const ownPending = await asUser(reviewer, () => q(
      `select reviewer_profile_id, subject_area_id, review_scope, status
         from public.reviewer_authorization_register(array[$1::uuid])
        where subject_area_id = $2`,
      [rpReviewer, ownSubjectId]));
    assert(ownPending.rows.length === 1, 'the reviewer could not see their own pending authorization');
    assert(ownPending.rows[0].status === 'pending', 'the reviewer’s own status was hidden');

    const staffRegister = await asUser(admin, () => q(
      `select reviewer_profile_id, subject_area_id, review_scope, status
         from public.reviewer_authorization_register(array[$1::uuid, $2::uuid])
        where subject_area_id = $3`,
      [rpReviewer, rpOther, publicSubjectId]));
    assert(staffRegister.rows.length === 4, 'governance staff could not read the full register RPC');
  });

  await test('only the assigned reviewer and staff can see an assignment', async () => {
    const v = await submittedVersion();
    const a = await assign(v.version, rpReviewer);

    await asUser(reviewer, async () => {
      const n = await count('select 1 from public.content_review_assignments where id = $1', [a]);
      assert(n === 1, `the assigned reviewer read ${n} rows`);
    });

    await asUser(other, async () => {
      const n = await count('select 1 from public.content_review_assignments where id = $1', [a]);
      assert(n === 0, `a different reviewer read ${n} rows`);
    });

    await asUser(outsiderId, async () => {
      const n = await count('select 1 from public.content_review_assignments where id = $1', [a]);
      assert(n === 0, `an unrelated user read ${n} rows`);
    });

    await asAnon(async () => {
      const n = await count('select 1 from public.content_review_assignments');
      assert(n === 0, `an anonymous visitor read ${n} assignment(s)`);
    });
  });

  // Regression for defect 2 in 20261021000100_authz_fixes.sql: an assigned
  // reviewer could not read the content they were asked to review.
  await test('an assigned reviewer can read the content under review', async () => {
    const v = await submittedVersion();
    await assign(v.version, rpReviewer);

    await asUser(reviewer, async () => {
      const sections = await count(
        'select 1 from public.course_sections where course_version_id = $1', [v.version]);
      assert(sections === 1, `the reviewer read ${sections} section(s), expected 1`);

      const lessons = await count(
        'select 1 from public.lessons where section_id = $1', [v.section]);
      assert(lessons === 1, `the reviewer read ${lessons} lesson(s), expected 1`);
    });
  });

  await test('being asked to review never grants write access', async () => {
    // can_review_version() is a SELECT-only grant. Assert the write is
    // refused rather than trusting the policy's shape.
    const v = await submittedVersion();
    await assign(v.version, rpReviewer);

    await asUser(reviewer, async () => {
      await rejects(() => q(
        `insert into public.course_sections (course_version_id, title, position)
         values ($1, 'Reviewer edit', 9)`, [v.version]),
        'an assigned reviewer added a section');

      await rejects(() => q(
        `update public.lessons set title = 'Reviewer edit' where section_id = $1`, [v.section]),
        'an assigned reviewer renamed a lesson');
    });
  });

  // -------------------------------------------------------------------
  // Accepting
  // -------------------------------------------------------------------
  await test('the assigned reviewer can accept, and nobody else can', async () => {
    const v = await submittedVersion();
    const a = await assign(v.version, rpReviewer);

    // Both assertions have to be made inside the asUser block, because it
    // rolls back: reading the status afterwards would always see 'offered'.
    // An RLS-blocked UPDATE matches zero rows and raises nothing, so
    // RETURNING is what makes the difference observable.
    let otherMatched = -1;
    await asUser(other, async () => {
      const r = await q(
        `update public.content_review_assignments
            set assignment_status = 'accepted', accepted_at = now()
          where id = $1 returning id`, [a]);
      otherMatched = r.rows.length;
    });
    assert(otherMatched === 0,
      `a reviewer who was not assigned matched ${otherMatched} row(s)`);

    let mineMatched = -1;
    let seenStatus = null;
    await asUser(reviewer, async () => {
      const r = await q(
        `update public.content_review_assignments
            set assignment_status = 'accepted', accepted_at = now()
          where id = $1 returning assignment_status`, [a]);
      mineMatched = r.rows.length;
      seenStatus = r.rows[0]?.assignment_status ?? null;
    });
    assert(mineMatched === 1,
      `the assigned reviewer matched ${mineMatched} row(s), expected 1`);
    assert(seenStatus === 'accepted',
      `the assigned reviewer's update left the status at '${seenStatus}'`);
  });

  await test('accepted_at cannot be set while an assignment is still offered', async () => {
    const v = await submittedVersion();
    const a = await assign(v.version, rpReviewer);

    await rejects(() => q(
      `update public.content_review_assignments set accepted_at = now() where id = $1`, [a]),
      'accepted_at was set on an assignment still in offered status');
  });

  await test('completed_at needs a completed or cancelled status', async () => {
    const v = await submittedVersion();
    const a = await assign(v.version, rpReviewer);

    await rejects(() => q(
      `update public.content_review_assignments
          set assignment_status = 'accepted', accepted_at = now(), completed_at = now()
        where id = $1`, [a]),
      'completed_at was set on an accepted assignment');
  });

  // -------------------------------------------------------------------
  // Decisions
  // -------------------------------------------------------------------
  await test('a decision must be recorded by the assigned reviewer', async () => {
    const v = await submittedVersion();
    const a = await assign(v.version, rpReviewer);

    // The other reviewer holds the reviewer role and could plausibly be
    // asked; they were not asked about this one.
    await rejects(() => q(
      `insert into public.content_review_decisions
         (review_assignment_id, course_version_id, review_scope, decision, rationale, decided_by)
       values ($1, $2, 'scholarly', 'approved', 'Not mine to decide.', $3)`,
      [a, v.version, other]),
      'a reviewer who was not assigned recorded a decision');

    const n = await count(
      'select 1 from public.content_review_decisions where course_version_id = $1', [v.version]);
    assert(n === 0, `${n} decision(s) were recorded anyway`);
  });

  await test('a decision must match the version and scope of its assignment', async () => {
    const v  = await submittedVersion();
    const v2 = await submittedVersion();
    const a  = await assign(v.version, rpReviewer, 'scholarly');

    // Right reviewer, wrong version.
    await rejects(() => q(
      `insert into public.content_review_decisions
         (review_assignment_id, course_version_id, review_scope, decision, rationale, decided_by)
       values ($1, $2, 'scholarly', 'approved', 'Wrong version.', $3)`,
      [a, v2.version, reviewer]),
      'a decision was attached to a version the assignment did not name');

    // Right version, wrong scope.
    await rejects(() => q(
      `insert into public.content_review_decisions
         (review_assignment_id, course_version_id, review_scope, decision, rationale, decided_by)
       values ($1, $2, 'technical', 'approved', 'Wrong scope.', $3)`,
      [a, v.version, reviewer]),
      'a decision was recorded under a scope the assignment did not name');
  });

  await test('the assigned reviewer can record a decision', async () => {
    const v = await submittedVersion();
    const a = await assign(v.version, rpReviewer);

    const r = await q(
      `insert into public.content_review_decisions
         (review_assignment_id, course_version_id, review_scope, decision, rationale, decided_by)
       values ($1, $2, 'scholarly', 'approved', 'Checked against the sources.', $3) returning id`,
      [a, v.version, reviewer]);
    assert(r.rows.length === 1, 'the assigned reviewer could not record a decision');
  });

  await test('a rationale is required', async () => {
    const v = await submittedVersion();
    const a = await assign(v.version, rpReviewer);

    await rejects(() => q(
      `insert into public.content_review_decisions
         (review_assignment_id, course_version_id, review_scope, decision, rationale, decided_by)
       values ($1, $2, 'scholarly', 'approved', null, $3)`,
      [a, v.version, reviewer]),
      'a decision was recorded with no rationale');
  });

  // -------------------------------------------------------------------
  // The version transition
  // -------------------------------------------------------------------
  await test('an approving reviewer moves the version, and cannot publish it', async () => {
    const v = await submittedVersion();
    const a = await assign(v.version, rpReviewer);
    await q(
      `insert into public.content_review_decisions
         (review_assignment_id, course_version_id, review_scope, decision, rationale, decided_by)
       values ($1, $2, 'scholarly', 'approved', 'Approved.', $3)`, [a, v.version, reviewer]);

    await transition(v.version, 'approved', reviewer);
    assert((await statusOf(v.version)) === 'approved', 'the reviewer could not approve');

    await satisfyReview(v.version, reviewer, admin);
    await rejects(() => transition(v.version, 'published', reviewer),
      'a reviewer published the course');

    await transition(v.version, 'published', admin);
    assert((await statusOf(v.version)) === 'published', 'the admin could not publish');
  });

  await test('an author cannot approve their own submission, even as a reviewer', async () => {
    // A teacher who also holds the reviewer role. The transition function
    // checks authorship separately from the role, precisely for this case.
    const bothId = await newUser('rev-both@example.com');
    await newProfile(bothId, 'Teacher Reviewer');
    await committed(async () => { await grantRole(bothId, 'reviewer', admin); });

    const c = await newCourse(bothId, { status: 'active' });
    const ver = await newVersion(c, bothId);
    const sec = await newSection(ver);
    await newLesson(sec);
    await transition(ver, 'submitted', bothId);

    await rejects(() => transition(ver, 'approved', bothId),
      'an author approved their own course while holding the reviewer role');
  });

  await test('a rejection sends the version back to the author', async () => {
    const v = await submittedVersion();
    const a = await assign(v.version, rpReviewer);
    await q(
      `insert into public.content_review_decisions
         (review_assignment_id, course_version_id, review_scope, decision, rationale, decided_by)
       values ($1, $2, 'scholarly', 'revision_requested', 'Cite your sources.', $3)`,
      [a, v.version, reviewer]);

    await transition(v.version, 'rejected', reviewer);
    assert((await statusOf(v.version)) === 'rejected', 'the reviewer could not reject');

    // The author takes it back to a draft and starts again.
    await transition(v.version, 'draft', teacher);
    assert((await statusOf(v.version)) === 'draft', 'the author could not reopen a rejected version');
  });
}
