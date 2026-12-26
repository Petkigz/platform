// API function EXECUTE boundaries. PUBLIC implicitly has EXECUTE on PostgreSQL
// routines unless the migration owner revokes it, so checking only `anon` and
// `authenticated` ACL entries misses the grant PostgREST actually inherits.

export async function run(ctx) {
  const {
    q, test, assert, rejects, asUser, committed,
    newUser, newProfile, bootstrapAdmin, newInstructor, newReviewer, satisfyReview,
    newCourse, newVersion, newSection, newLesson,
  } = ctx;

  const scalar = async (sql, params = []) => (await q(sql, params)).rows[0];

  async function asRole(role, userId, fn) {
    if (!['anon', 'authenticated'].includes(role)) {
      throw new Error(`unsupported API test role: ${role}`);
    }
    await q('begin');
    try {
      await q(`select set_config('request.jwt.claims', $1, true)`, [
        userId ? JSON.stringify({ sub: userId, role }) : '',
      ]);
      await q(`set local role ${role}`);
      const result = await fn();
      await q('rollback');
      return result;
    } catch (error) {
      await q('rollback');
      throw error;
    }
  }

  const roleMayExecute = async (role, signature) =>
    (await scalar(
      `select has_function_privilege($1, $2, 'execute') as allowed`,
      [role, signature])).allowed;

  await test('no public-schema routine inherits EXECUTE from PUBLIC', async () => {
    const rows = (await q(`
      select p.oid::regprocedure::text as signature
        from pg_proc p
        join pg_namespace n on n.oid = p.pronamespace
        cross join lateral aclexplode(
          coalesce(p.proacl, acldefault('f', p.proowner))
        ) a
       where n.nspname = 'public'
         and a.grantee = 0
         and a.privilege_type = 'EXECUTE'
       order by p.oid::regprocedure::text`)).rows;
    assert(rows.length === 0,
      `PUBLIC still has EXECUTE on: ${rows.map((row) => row.signature).join(', ')}`);
  });

  await test('every function used directly by API-role RLS policies remains explicitly executable', async () => {
    const missing = (await q(`
      select distinct r.rolname as role_name,
             c.relname as table_name,
             pol.polname as policy_name,
             p.oid::regprocedure::text as signature
        from pg_policy pol
        join pg_class c on c.oid = pol.polrelid
        cross join lateral unnest(pol.polroles) pr(oid)
        join pg_roles r on r.oid = pr.oid
        join pg_depend d
          on d.classid = 'pg_policy'::regclass
         and d.objid = pol.oid
         and d.refclassid = 'pg_proc'::regclass
        join pg_proc p on p.oid = d.refobjid
       where r.rolname in ('anon', 'authenticated')
         and p.prokind = 'f'
         and not has_function_privilege(r.rolname, p.oid, 'execute')
       order by r.rolname, c.relname, pol.polname, p.oid::regprocedure::text`)).rows;
    assert(missing.length === 0,
      `RLS policies call functions their role cannot execute: ${missing.map((row) =>
        `${row.role_name} ${row.table_name}.${row.policy_name} -> ${row.signature}`).join('; ')}`);
  });

  await test('sensitive RPCs are either scoped or unavailable to browser roles', async () => {
    const expected = [
      ['anon', 'public.has_role(uuid,text)', true],
      ['authenticated', 'public.has_role(uuid,text)', true],
      ['anon', 'public.approve_policy_version(uuid,date,text)', false],
      ['authenticated', 'public.approve_policy_version(uuid,date,text)', true],
      ['anon', 'public.approve_policy_version_with_origin(uuid,date,text,text)', false],
      ['authenticated', 'public.approve_policy_version_with_origin(uuid,date,text,text)', true],
      ['anon', 'public.approve_policy_version_core(uuid,date,text,text)', false],
      ['authenticated', 'public.approve_policy_version_core(uuid,date,text,text)', false],
      ['anon', 'public.refundable_amount(uuid)', false],
      ['authenticated', 'public.refundable_amount(uuid)', false],
      ['anon', 'public.has_declared_adult(uuid)', false],
      ['authenticated', 'public.has_declared_adult(uuid)', false],
      ['anon', 'public.my_adult_declaration()', false],
      ['authenticated', 'public.my_adult_declaration()', true],
      ['anon', 'public.can_access_learner(uuid)', false],
      ['authenticated', 'public.can_access_learner(uuid)', true],
      ['anon', 'public.can_access_lesson(uuid,uuid)', false],
      ['authenticated', 'public.can_access_lesson(uuid,uuid)', false],
      ['anon', 'public.can_access_lesson_now(uuid)', true],
      ['authenticated', 'public.can_access_lesson_now(uuid)', true],
      ['anon', 'public.can_access_lesson_entitlement_now(uuid)', true],
      ['authenticated', 'public.can_access_lesson_entitlement_now(uuid)', true],
      ['anon', 'public.can_use_lesson_study_data(uuid,uuid,uuid)', false],
      ['authenticated', 'public.can_use_lesson_study_data(uuid,uuid,uuid)', true],
      ['anon', 'public.can_read_learner_course_progress(uuid,uuid)', false],
      ['authenticated', 'public.can_read_learner_course_progress(uuid,uuid)', true],
      ['anon', 'public.is_authorised_reviewer(uuid,uuid,text)', false],
      ['authenticated', 'public.is_authorised_reviewer(uuid,uuid,text)', false],
      ['anon', 'public.is_institution_admin(uuid,uuid)', false],
      ['authenticated', 'public.is_institution_admin(uuid,uuid)', true],
      ['anon', 'public.translation_review_queue()', false],
      ['authenticated', 'public.translation_review_queue()', true],
      ['anon', 'public.enrolment_progress_summary(uuid)', false],
      ['authenticated', 'public.enrolment_progress_summary(uuid)', true],
      ['anon', 'public.record_payment_chargeback(uuid,bigint,text,text,text,boolean)', false],
      ['authenticated', 'public.record_payment_chargeback(uuid,bigint,text,text,text,boolean)', true],
      ['service_role', 'public.enrolment_progress_summary(uuid)', true],
      ['anon', 'public.evaluate_completion(uuid)', false],
      ['authenticated', 'public.evaluate_completion(uuid)', true],
      ['service_role', 'public.evaluate_completion(uuid)', true],
      ['anon', 'public.can_access_course_version(uuid,uuid)', false],
      ['authenticated', 'public.can_access_course_version(uuid,uuid)', true],
      ['service_role', 'public.can_access_course_version(uuid,uuid)', true],
      ['anon', 'public.subscription_access_until(uuid)', false],
      ['authenticated', 'public.subscription_access_until(uuid)', false],
      ['service_role', 'public.subscription_access_until(uuid)', false],
      ['anon', 'public.record_subscription_renewal_mandate(uuid,text,text,uuid,text)', false],
      ['authenticated', 'public.record_subscription_renewal_mandate(uuid,text,text,uuid,text)', false],
      ['service_role', 'public.record_subscription_renewal_mandate(uuid,text,text,uuid,text)', false],
      ['anon', 'public.my_subscription_renewal_offer(uuid)', false],
      ['authenticated', 'public.my_subscription_renewal_offer(uuid)', true],
      ['service_role', 'public.my_subscription_renewal_offer(uuid)', false],
      ['anon', 'public.start_subscription_renewal_enrollment(uuid,uuid,text,text,bigint,text,text,timestamptz)', false],
      ['authenticated', 'public.start_subscription_renewal_enrollment(uuid,uuid,text,text,bigint,text,text,timestamptz)', false],
      ['service_role', 'public.start_subscription_renewal_enrollment(uuid,uuid,text,text,bigint,text,text,timestamptz)', true],
      ['anon', 'public.read_subscription_renewal_enrollment(uuid,uuid)', false],
      ['authenticated', 'public.read_subscription_renewal_enrollment(uuid,uuid)', false],
      ['service_role', 'public.read_subscription_renewal_enrollment(uuid,uuid)', true],
      ['anon', 'public.record_subscription_renewal_enrollment_outcome(uuid,uuid,text,text,text)', false],
      ['authenticated', 'public.record_subscription_renewal_enrollment_outcome(uuid,uuid,text,text,text)', false],
      ['service_role', 'public.record_subscription_renewal_enrollment_outcome(uuid,uuid,text,text,text)', true],
      ['anon', 'public.complete_subscription_renewal_mandate_enrollment(uuid,uuid,text,text)', false],
      ['authenticated', 'public.complete_subscription_renewal_mandate_enrollment(uuid,uuid,text,text)', false],
      ['service_role', 'public.complete_subscription_renewal_mandate_enrollment(uuid,uuid,text,text)', true],
      ['anon', 'public.list_subscription_renewal_attempt_operations(timestamptz,uuid,integer)', false],
      ['authenticated', 'public.list_subscription_renewal_attempt_operations(timestamptz,uuid,integer)', false],
      ['service_role', 'public.list_subscription_renewal_attempt_operations(timestamptz,uuid,integer)', true],
      ['anon', 'public.get_subscription_renewal_attempt_operation(uuid)', false],
      ['authenticated', 'public.get_subscription_renewal_attempt_operation(uuid)', false],
      ['service_role', 'public.get_subscription_renewal_attempt_operation(uuid)', true],
      ['anon', 'public.open_subscription_renewal_review(uuid,uuid,text,text,text)', false],
      ['authenticated', 'public.open_subscription_renewal_review(uuid,uuid,text,text,text)', false],
      ['service_role', 'public.open_subscription_renewal_review(uuid,uuid,text,text,text)', true],
      ['anon', 'public.record_subscription_renewal_reconcile_audit(uuid,uuid,text)', false],
      ['authenticated', 'public.record_subscription_renewal_reconcile_audit(uuid,uuid,text)', false],
      ['service_role', 'public.record_subscription_renewal_reconcile_audit(uuid,uuid,text)', true],
      ['anon', 'public.claim_subscription_renewal_attempt(uuid,timestamptz,text,text,bigint,text,smallint,timestamptz)', false],
      ['authenticated', 'public.claim_subscription_renewal_attempt(uuid,timestamptz,text,text,bigint,text,smallint,timestamptz)', false],
      ['service_role', 'public.claim_subscription_renewal_attempt(uuid,timestamptz,text,text,bigint,text,smallint,timestamptz)', true],
      ['anon', 'public.record_subscription_renewal_attempt_outcome(uuid,timestamptz,text,smallint,text,text,text,text)', false],
      ['authenticated', 'public.record_subscription_renewal_attempt_outcome(uuid,timestamptz,text,smallint,text,text,text,text)', false],
      ['service_role', 'public.record_subscription_renewal_attempt_outcome(uuid,timestamptz,text,smallint,text,text,text,text)', true],
      ['anon', 'public.read_subscription_renewal_attempts(uuid,timestamptz)', false],
      ['authenticated', 'public.read_subscription_renewal_attempts(uuid,timestamptz)', false],
      ['service_role', 'public.read_subscription_renewal_attempts(uuid,timestamptz)', true],
      ['anon', 'public.load_due_subscription_renewal_cycles(timestamptz,integer,timestamptz,uuid)', false],
      ['authenticated', 'public.load_due_subscription_renewal_cycles(timestamptz,integer,timestamptz,uuid)', false],
      ['service_role', 'public.load_due_subscription_renewal_cycles(timestamptz,integer,timestamptz,uuid)', true],
      ['anon', 'public.suspend_subscription_renewal_cycle(uuid,timestamptz,timestamptz)', false],
      ['authenticated', 'public.suspend_subscription_renewal_cycle(uuid,timestamptz,timestamptz)', false],
      ['service_role', 'public.suspend_subscription_renewal_cycle(uuid,timestamptz,timestamptz)', true],
      ['anon', 'public.settle_subscription_renewal(uuid,timestamptz,text,smallint,text,text,bigint,text)', false],
      ['authenticated', 'public.settle_subscription_renewal(uuid,timestamptz,text,smallint,text,text,bigint,text)', false],
      ['service_role', 'public.settle_subscription_renewal(uuid,timestamptz,text,smallint,text,text,bigint,text)', true],
      ['anon', 'public.revoke_subscription_renewal_mandate(uuid)', false],
      ['authenticated', 'public.revoke_subscription_renewal_mandate(uuid)', true],
      ['service_role', 'public.revoke_subscription_renewal_mandate(uuid)', false],
      ['anon', 'public.set_my_renewal_prompt_consent(text)', false],
      ['authenticated', 'public.set_my_renewal_prompt_consent(text)', true],
      ['service_role', 'public.set_my_renewal_prompt_consent(text)', false],
      ['anon', 'public.clear_my_renewal_prompt_consent()', false],
      ['authenticated', 'public.clear_my_renewal_prompt_consent()', true],
      ['service_role', 'public.clear_my_renewal_prompt_consent()', false],
      ['service_role', 'public.can_enrol_in_version(uuid,uuid)', true],
      ['anon', 'public.is_family_owner(uuid,uuid)', false],
      ['authenticated', 'public.is_family_owner(uuid,uuid)', true],
      ['anon', 'public.enrolment_progress_summary_internal(uuid)', false],
      ['authenticated', 'public.enrolment_progress_summary_internal(uuid)', false],
      ['anon', 'public.evaluate_completion_internal(uuid)', false],
      ['authenticated', 'public.evaluate_completion_internal(uuid)', false],
      ['service_role', 'public.refundable_amount(uuid)', true],
      ['service_role', 'public.enrolment_progress_summary_internal(uuid)', true],
      ['service_role', 'public.evaluate_completion_internal(uuid)', true],
      ['anon', 'public.setting_bool(text,boolean)', true],
      ['authenticated', 'public.setting_bool(text,boolean)', true],
    ];
    for (const [role, signature, want] of expected) {
      const got = await roleMayExecute(role, signature);
      assert(got === want,
        `${role} EXECUTE ${signature} was ${got}; expected ${want}`);
    }

    for (const role of ['anon', 'authenticated', 'service_role']) {
      const mandateRead = (await scalar(
        `select has_table_privilege($1,'public.subscription_renewal_authorizations','SELECT') allowed`, [role])).allowed;
      assert(mandateRead === false, `${role} can read the opaque provider mandate reference table`);
      for (const right of ['INSERT', 'UPDATE', 'DELETE']) {
        const mandateWrite = (await scalar(
          `select has_table_privilege($1,'public.subscription_renewal_authorizations',$2) allowed`, [role, right])).allowed;
        assert(mandateWrite === false, `${role} can ${right} the opaque provider mandate reference table`);
      }
    }
    assert((await scalar(`select has_table_privilege('authenticated',
      'public.subscription_renewal_prompt_consents','SELECT') allowed`)).allowed,
      'a user cannot inspect their own purpose-specific prompt consent');
    for (const role of ['anon', 'service_role']) {
      assert((await scalar(`select has_table_privilege($1,
        'public.subscription_renewal_prompt_consents','SELECT') allowed`, [role])).allowed === false,
        `${role} can read renewal-prompt consent metadata directly`);
    }
    for (const right of ['INSERT', 'UPDATE', 'DELETE']) {
      assert((await scalar(`select has_table_privilege('authenticated',
        'public.subscription_renewal_prompt_consents',$1) allowed`, [right])).allowed === false,
        `authenticated can ${right} prompt consent without its writer`);
    }

    await rejects(
      () => asRole('anon', null, () => q('select public.refundable_amount($1)', [crypto.randomUUID()])),
      /permission denied/,
    );
    const signedIn = await newUser('api-function-privileges@example.com');
    await newProfile(signedIn, 'API privilege test');
    await rejects(
      () => asRole('authenticated', signedIn,
        () => q('select public.has_declared_adult($1)', [signedIn])),
      /permission denied/,
    );
    await rejects(
      () => asRole('authenticated', signedIn,
        () => q('select public.refundable_amount($1)', [crypto.randomUUID()])),
      /permission denied/,
    );
    await rejects(
      () => asRole('anon', null, () => q('select public.translation_review_queue()')),
      /permission denied/,
    );
  });

  const owner = await newUser('api-function-owner@example.com');
  await newProfile(owner, 'Progress owner');
  const learnerId = (await q(
    `insert into public.learner_profiles
       (display_name, learner_type, age_band, linked_user_id)
     values ('Progress owner', 'adult', '18+', $1) returning id`, [owner])).rows[0].id;

  const stranger = await newUser('api-function-stranger@example.com');
  await newProfile(stranger, 'Progress stranger');
  const strangerLearner = (await q(
    `insert into public.learner_profiles
       (display_name, learner_type, age_band, linked_user_id)
     values ('Progress stranger', 'adult', '18+', $1) returning id`, [stranger])).rows[0].id;

  const admin = await bootstrapAdmin('api-function-admin@example.com');
  const teacher = await newInstructor('api-function-teacher@example.com', admin);
  const reviewer = await newReviewer('api-function-reviewer@example.com', admin);
  const course = await newCourse(teacher, { status: 'active' });
  const version = await newVersion(course, teacher);
  const section = await newSection(version);
  const lesson = await newLesson(section);
  const setVersion = (status, actor) =>
    q('select id from public.set_course_version_status($1, $2, $3, $4)',
      [version, status, actor, 'API privilege regression']);
  await setVersion('submitted', teacher);
  await setVersion('approved', reviewer);
  await satisfyReview(version, reviewer, admin);
  await setVersion('published', admin);
  const enrolment = (await q(
    `insert into public.course_enrolments
       (learner_profile_id, course_id, course_version_id, source, status)
     values ($1, $2, $3, 'free', 'active') returning id`,
    [learnerId, course, version])).rows[0].id;
  await q(`insert into public.lesson_progress
             (course_enrolment_id, lesson_id, status, progress_percent, started_at, completed_at)
           values ($1, $2, 'completed', 100, now(), now())`, [enrolment, lesson]);
  await q(`insert into public.entitlement_grants
             (learner_profile_id, scope_type, course_version_id, source_type, status)
           values ($1, 'course_version', $2, 'purchase', 'active')`, [learnerId, version]);

  await test('progress and entitlement RPCs are scoped to the caller’s accessible learner', async () => {
    const summary = await asUser(owner, () => q(
      'select * from public.enrolment_progress_summary($1)', [enrolment]));
    assert(summary.rows.length === 1, 'the learner could not read their own progress summary');
    assert(Number(summary.rows[0].lessons_total) === 1, 'the summary did not count the enrolled lesson');
    assert(Number(summary.rows[0].lessons_done) === 1, 'the summary did not count completed progress');

    const completion = await asUser(owner, () => q(
      'select * from public.evaluate_completion($1)', [enrolment]));
    assert(completion.rows.length === 1, 'the learner could not read their own completion evaluation');
    assert(completion.rows[0].is_complete === true, 'the completed one-lesson course was not complete');

    await rejects(
      () => asUser(stranger, () => q(
        'select * from public.enrolment_progress_summary($1)', [enrolment])),
      /enrolment is not accessible/,
    );
    await rejects(
      () => asUser(stranger, () => q(
        'select * from public.evaluate_completion($1)', [enrolment])),
      /enrolment is not accessible/,
    );

    const ownAccess = await asUser(owner, () => q(
      'select public.can_access_learner($1) as allowed', [learnerId]));
    assert(ownAccess.rows[0].allowed === true, 'the learner could not check access to their own profile');
    const foreignAccess = await asUser(stranger, () => q(
      'select public.can_access_learner($1) as allowed', [learnerId]));
    assert(foreignAccess.rows[0].allowed === false,
      'a stranger learned that another learner is accessible to its owner');

    const ownEntitlement = await asUser(owner, () => q(
      'select public.can_access_course_version($1, $2) as allowed', [learnerId, version]));
    assert(ownEntitlement.rows[0].allowed === true, 'the learner could not check their own course access');
    const foreignEntitlement = await asUser(stranger, () => q(
      'select public.can_access_course_version($1, $2) as allowed', [learnerId, version]));
    assert(foreignEntitlement.rows[0].allowed === false,
      'a signed-in stranger learned that another learner holds course access');

    const ownEligibility = await asUser(owner, () => q(
      'select public.can_enrol_in_version($1, $2) as allowed', [learnerId, version]));
    assert(ownEligibility.rows[0].allowed === true,
      'the learner could not check their eligibility for a published free version');
    const foreignEligibility = await asUser(stranger, () => q(
      'select public.can_enrol_in_version($1, $2) as allowed', [learnerId, version]));
    assert(foreignEligibility.rows[0].allowed === false,
      'a signed-in stranger learned enrolment eligibility for another learner');

    await rejects(
      () => asUser(stranger, () => q(
        'select public.can_access_lesson($1, $2) as allowed', [learnerId, lesson])),
      /permission denied/,
    );
    await rejects(
      () => asUser(stranger, () => q(
        'select public.is_authorised_reviewer($1, $2, $3) as allowed',
        [owner, crypto.randomUUID(), 'scholarly'])),
      /permission denied/,
    );

    await q("update public.platform_settings set value_text = 'true' where key = 'learning.notes_bookmarks'");
    try {
      const ownStudyTools = await asUser(owner, () => q(
        `select public.can_use_lesson_study_data($1, $2, $3) as allowed`,
        [learnerId, enrolment, lesson]));
      assert(ownStudyTools.rows[0].allowed === true,
        'the learner could not use their own lesson study data');
      const foreignStudyTools = await asUser(stranger, () => q(
        `select public.can_use_lesson_study_data($1, $2, $3) as allowed`,
        [learnerId, enrolment, lesson]));
      assert(foreignStudyTools.rows[0].allowed === false,
        'a stranger learned that another learner can use lesson study data');
    } finally {
      await q("update public.platform_settings set value_text = 'false' where key = 'learning.notes_bookmarks'");
    }
  });

  await test('family and institution membership helpers answer only for the caller', async () => {
    const familyId = (await q(
      `insert into public.families (name, created_by)
       values ('API privilege test family', $1) returning id`, [owner])).rows[0].id;
    await committed(() => q(
      `insert into public.family_memberships
         (family_id, user_id, membership_type, status, joined_at, created_by)
       values ($1, $2, 'owner', 'active', now(), $2)`, [familyId, owner]));

    const institutionId = (await q(
      `insert into public.institutions (code, name, institution_type)
       values ('api-function-test', 'API privilege test', 'school') returning id`)).rows[0].id;
    await q(`insert into public.institution_memberships
               (institution_id, user_id, role, status, joined_by)
             values ($1, $2, 'admin', 'active', $2)`, [institutionId, owner]);

    const own = await asUser(owner, () => q(
      `select public.is_family_owner($1, $2) as owner,
              public.is_active_family_member($1, $2) as active,
              public.is_family_member_of($1, $2) as member,
              public.is_institution_admin($2, $3) as institution_admin`,
      [familyId, owner, institutionId]));
    assert(own.rows[0].owner && own.rows[0].active && own.rows[0].member && own.rows[0].institution_admin,
      'an account could not inspect its own family and institution memberships');

    const foreign = await asUser(stranger, () => q(
      `select public.is_family_owner($1, $2) as owner,
              public.is_active_family_member($1, $2) as active,
              public.is_family_member_of($1, $2) as member,
              public.is_institution_admin($2, $3) as institution_admin`,
      [familyId, owner, institutionId]));
    assert(!foreign.rows[0].owner && !foreign.rows[0].active && !foreign.rows[0].member && !foreign.rows[0].institution_admin,
      'a signed-in stranger probed another account’s family or institution relationship');
  });

  await test('shared-learning checks cannot be queried for a spoofed viewer', async () => {
    await q(`insert into public.adult_learning_shares
               (learner_profile_id, grantee_user_id, scope, status)
             values ($1, $2, 'progress', 'active')`, [learnerId, stranger]);

    const grantee = await asUser(stranger, () => q(
      `select public.may_read_shared_learning($1, 'progress', null) as allowed`, [learnerId]));
    assert(grantee.rows[0].allowed === true, 'the actual grantee could not verify their own share');

    const spoofed = await asUser(owner, () => q(
      `select public.may_read_shared_learning($1, 'progress', $2) as allowed`, [learnerId, stranger]));
    assert(spoofed.rows[0].allowed === false,
      'a signed-in user learned whether another account held a private learning share');
  });
}
