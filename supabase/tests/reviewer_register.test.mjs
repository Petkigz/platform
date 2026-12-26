// Somebody can be made a reviewer.
//
// Before this suite existed, publishing a course version through the product was
// impossible: the gate counts scholarly approvals, an approval needs an assignment,
// an assignment needs a reviewer whose profile reads 'active', and nothing in the
// application could put it in that state. `/admin/reviews` listed reviewers who were
// already active, so its dropdown was permanently empty.
//
// What is pinned here is therefore the chain rather than the columns — that a person
// can register, that only governance staff can verify them, that verification is a
// fact recorded once rather than a label anybody can rewrite, that an authorisation
// is what `is_authorised_reviewer()` reads, and that the whole thing ends where it
// was always meant to: an assigned reviewer approving a version so it can publish.
//
// The role gate is narrower than `is_privileged()` on purpose, and the test that
// pins it uses a support agent: that role is flagged privileged, so a suite that
// only checked "a member of staff" would pass while letting the least-privileged
// staff role appoint somebody to approve Islamic scholarship.

export async function run(ctx) {
  const {
    q, test, assert, rejects, asUser, asAnon, committed,
    newUser, newProfile, grantRole, bootstrapAdmin, newInstructor, newReviewer,
    newCourse, newVersion,
  } = ctx;

  const admin = await bootstrapAdmin('register-admin@example.com');
  await newProfile(admin, 'Register Admin');

  const governance = await newUser('register-governance@example.com');
  await newProfile(governance, 'Governance Admin');
  await committed(() => grantRole(governance, 'governance_admin', admin));

  // Privileged, and still not allowed near this register.
  const support = await newUser('register-support@example.com');
  await newProfile(support, 'Support Agent');
  await committed(() => grantRole(support, 'support_agent', admin));

  const candidateUser = await newUser('register-candidate@example.com');
  await newProfile(candidateUser, 'Register Candidate');
  const secondUser = await newUser('register-second@example.com');
  await newProfile(secondUser, 'Register Second');
  const plainUser = await newUser('register-plain@example.com');
  await newProfile(plainUser, 'Register Plain');
  const teacher = await newInstructor('register-teacher@example.com', admin);
  const roleReviewer = await newReviewer('register-reviewer@example.com', admin);

  /** Writes commit: later tests read back what an earlier one decided. */
  async function asActor(actor, sql, params = []) {
    await q('begin');
    await q('select set_config(\'request.jwt.claims\',$1,true)', [
      JSON.stringify({ sub: actor, role: 'authenticated' }),
    ]);
    await q('set local role authenticated');
    try {
      const result = await q(sql, params);
      await q('commit');
      return result;
    } catch (e) {
      await q('rollback');
      throw e;
    }
  }

  const register = (actor, bio = null) =>
    asActor(actor, 'select public.register_as_reviewer($1) as r', [bio])
      .then((res) => res.rows[0].r);
  const setStatus = (actor, profileId, status, note = null) =>
    asActor(actor, 'select public.set_reviewer_status($1,$2,$3) as r', [profileId, status, note])
      .then((res) => res.rows[0].r);
  const recordQualification = (actor, profileId, type, title, over = {}) =>
    asActor(actor,
      'select public.record_reviewer_qualification($1,$2,$3,$4,$5,$6) as r',
      [profileId, type, title, over.institution ?? null, over.subject ?? null,
        over.evidence ?? null])
      .then((res) => res.rows[0].r);
  const verifyQualification = (actor, qualificationId, decision, validUntil = null) =>
    asActor(actor, 'select public.verify_reviewer_qualification($1,$2,$3) as r',
      [qualificationId, decision, validUntil])
      .then((res) => res.rows[0].r);
  const authorise = (actor, profileId, subjectId, scope, status, until = null) =>
    asActor(actor, 'select public.set_reviewer_authorization($1,$2,$3,$4,$5) as r',
      [profileId, subjectId, scope, status, until])
      .then((res) => res.rows[0].r);
  const declareConflict = (actor, type, description, versionId = null) =>
    asActor(actor, 'select public.declare_reviewer_conflict($1,$2,$3) as r',
      [type, description, versionId])
      .then((res) => res.rows[0].r);
  const assessConflict = (actor, declarationId, status, notes = null) =>
    asActor(actor, 'select public.assess_reviewer_conflict($1,$2,$3) as r',
      [declarationId, status, notes])
      .then((res) => res.rows[0].r);

  const profileRow = async (id) =>
    (await q(`select reviewer_status, verified_at, verified_by, deleted_at, public_bio
                from public.reviewer_profiles where id = $1`, [id])).rows[0];
  const qualificationRow = async (id) =>
    (await q(`select verification_status, verified_by, verified_at, valid_until
                from public.reviewer_qualifications where id = $1`, [id])).rows[0];
  const auditFor = async (action, targetId) =>
    (await q(`select actor, detail from public.governance_audit_events
               where action = $1 and target_id = $2 order by occurred_at`,
      [action, targetId])).rows;
  const updateBio = (actor, bio) =>
    asActor(actor, 'select public.update_my_reviewer_bio($1) as r', [bio])
      .then((res) => res.rows[0].r);
  const authorised = async (userId, subjectId, scope) =>
    (await q('select public.is_authorised_reviewer($1,$2,$3) as ok',
      [userId, subjectId, scope])).rows[0].ok;

  const subject = await committed(() => q(
    `insert into public.subject_areas (code, name, status)
     values ($1,'Register Tajweed','active') returning id`,
    [`register.tajweed.${crypto.randomUUID().slice(0, 8)}`]).then((r) => r.rows[0].id));

  await test('browser roles have no direct DML on reviewer-register tables; authenticated callers use audited RPCs', async () => {
    const tableNames = [
      'reviewer_profiles',
      'reviewer_qualifications',
      'reviewer_subject_authorizations',
      'reviewer_conflict_declarations',
    ];
    const access = (await q(
      `select r.role_name, c.relname as table_name,
              has_table_privilege(r.role_name, c.oid, 'insert') as table_insert,
              has_table_privilege(r.role_name, c.oid, 'update') as table_update,
              has_table_privilege(r.role_name, c.oid, 'delete') as table_delete,
              coalesce((select bool_or(has_column_privilege(r.role_name, c.oid, a.attnum, 'insert'))
                          from pg_attribute a
                         where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped), false) as column_insert,
              coalesce((select bool_or(has_column_privilege(r.role_name, c.oid, a.attnum, 'update'))
                          from pg_attribute a
                         where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped), false) as column_update
         from (values ('anon'::text), ('authenticated'::text)) r(role_name)
         join pg_class c on c.relname = any($1::text[])
         join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
        order by r.role_name, c.relname`, [tableNames])).rows;
    assert(access.length === tableNames.length * 2,
      `the privilege check found ${access.length} role/table pairs`);
    for (const row of access) {
      for (const privilege of ['table_insert', 'table_update', 'table_delete', 'column_insert', 'column_update']) {
        assert(row[privilege] === false,
          `${row.role_name} retains ${privilege} on ${row.table_name}`);
      }
    }

    const rpcAccess = (await q(
      `select has_function_privilege('authenticated', 'public.update_my_reviewer_bio(text)', 'execute') as authenticated_bio,
              has_function_privilege('anon', 'public.update_my_reviewer_bio(text)', 'execute') as anon_bio,
              has_function_privilege('authenticated', 'public.withdraw_as_reviewer(text)', 'execute') as authenticated_withdraw,
              has_function_privilege('anon', 'public.withdraw_as_reviewer(text)', 'execute') as anon_withdraw`)).rows[0];
    assert(rpcAccess.authenticated_bio && rpcAccess.authenticated_withdraw,
      'an authenticated caller cannot use the self-service reviewer RPCs');
    assert(!rpcAccess.anon_bio && !rpcAccess.anon_withdraw,
      'an anonymous caller can execute a self-service reviewer RPC');

    const updates = {
      reviewer_profiles: 'public_bio',
      reviewer_qualifications: 'qualification_title',
      reviewer_subject_authorizations: 'status',
      reviewer_conflict_declarations: 'resolution_notes',
    };
    for (const table of tableNames) {
      await rejects(() => asActor(plainUser,
        `insert into public.${table} default values`), /permission denied/);
      await rejects(() => asActor(plainUser,
        `update public.${table} set ${updates[table]} = ${updates[table]} where false`), /permission denied/);
      await rejects(() => asActor(plainUser,
        `delete from public.${table} where false`), /permission denied/);
    }
    // The profile's former column-level INSERT grant is denied too, not just
    // the table-level path used by DEFAULT VALUES.
    await rejects(() => asActor(plainUser,
      `insert into public.reviewer_profiles (user_id, public_bio) values ($1, 'not allowed')`,
      [plainUser]), /permission denied/);
    await rejects(() => asAnon(() => q(
      'delete from public.reviewer_subject_authorizations where false')),
    /permission denied/);
  });

  // ---------------------------------------------------------------------
  console.log('\nOffering yourself as a reviewer');

  const candidate = await register(candidateUser, 'I have studied tajweed for twenty years.');

  await test('a signed-in person registers, and only as an applicant', async () => {
    assert(candidate.registered === true, 'registration did not report itself');
    assert(candidate.status === 'applicant', `registered as ${candidate.status}`);
    const row = await profileRow(candidate.reviewerProfileId);
    assert(row.reviewer_status === 'applicant', 'the row was not an applicant');
    assert(row.verified_at === null, 'registering verified the reviewer');
    assert(row.verified_by === null, 'registering named a verifier');
    assert(row.public_bio === 'I have studied tajweed for twenty years.', 'the bio was lost');
  });

  await test('an applicant changes their public biography through an audited caller-bound RPC', async () => {
    const updated = await updateBio(candidateUser, 'A revised public biography.');
    assert(updated.changed === true && updated.hasBio === true,
      'the biography update did not report its change');
    assert((await profileRow(candidate.reviewerProfileId)).public_bio === 'A revised public biography.',
      'the biography was not updated');
    const audit = await auditFor('reviewer.bio_updated', candidate.reviewerProfileId);
    assert(audit.length === 1 && audit[0].actor === candidateUser,
      'the biography update was not attributed and audited');
    assert(audit[0].detail.had_bio === true && audit[0].detail.has_bio === true,
      'the biography audit omitted the before/after presence');
    assert(!Object.hasOwn(audit[0].detail, 'public_bio'),
      'the audit duplicated the biography text');
    const again = await updateBio(candidateUser, 'A revised public biography.');
    assert(again.changed === false, 'an unchanged biography reported a change');
    assert((await auditFor('reviewer.bio_updated', candidate.reviewerProfileId)).length === 1,
      'an unchanged biography created a duplicate audit event');
  });

  await test('registering again reports the state they are already in', async () => {
    const again = await register(candidateUser);
    assert(again.registered === false, 'a second registration claimed to be new');
    assert(again.reviewerProfileId === candidate.reviewerProfileId, 'a second profile was made');
    const count = (await q(
      'select count(*)::int n from public.reviewer_profiles where user_id = $1',
      [candidateUser])).rows[0].n;
    assert(count === 1, 'registering twice left two profiles');
  });

  await test('an overlong biography is refused before it is stored', async () => {
    await rejects(() => register(secondUser, 'x'.repeat(2001)), /2000 characters or fewer/);
  });

  await test('an anonymous visitor cannot register', async () => {
    await rejects(
      () => asAnon(() => q('select public.register_as_reviewer(null)')),
      /sign in to offer yourself as a reviewer/);
  });

  // ---------------------------------------------------------------------
  console.log('\nWho may verify a reviewer');

  await test('a governance admin verifies an applicant, and it is recorded who did', async () => {
    const result = await setStatus(governance, candidate.reviewerProfileId, 'active');
    assert(result.changed === true, 'verification did not report a change');
    assert(result.status === 'active', 'the reviewer was not made active');
    const row = await profileRow(candidate.reviewerProfileId);
    assert(row.reviewer_status === 'active', 'the row did not change');
    assert(row.verified_at !== null, 'verification was not dated');
    assert(row.verified_by === governance, 'verification did not name who verified');
    assert(result.verifiedAt !== null, 'the answer did not carry the verification time');

    const audit = await auditFor('reviewer.status_set', candidate.reviewerProfileId);
    assert(audit.length === 1, 'verification was not audited once');
    assert(audit[0].actor === governance, 'the audit event named the wrong actor');
    assert(audit[0].detail.from_status === 'applicant', 'the audit lost the old status');
    assert(audit[0].detail.verification_recorded === true, 'the audit did not say it verified');
  });

  await test('a support agent is privileged and still may not', async () => {
    // The point of the narrower gate. is_privileged(support) is true.
    const second = await register(secondUser);
    for (const attempt of [
      () => setStatus(support, second.reviewerProfileId, 'active'),
      () => authorise(support, candidate.reviewerProfileId, subject, 'scholarly', 'active'),
      () => assessConflict(support, crypto.randomUUID(), 'accepted', 'Because.'),
    ]) {
      await rejects(attempt, /only a governance admin may/);
    }
  });

  await test('a reviewer may not verify anybody, including themselves', async () => {
    await rejects(() => setStatus(roleReviewer, candidate.reviewerProfileId, 'active'),
      /only a governance admin may change who is a reviewer/);
    await rejects(() => setStatus(candidateUser, candidate.reviewerProfileId, 'suspended', 'Me'),
      /only a governance admin may change who is a reviewer/);
  });

  await test('a status nobody may set by hand is refused', async () => {
    for (const status of ['applicant', 'pending_verification', 'retired', null]) {
      await rejects(() => setStatus(governance, candidate.reviewerProfileId, status, 'x'),
        /a reviewer status is active, suspended or inactive/);
    }
  });

  await test('suspending needs a reason in writing', async () => {
    await rejects(() => setStatus(governance, candidate.reviewerProfileId, 'suspended'),
      /say why this reviewer is being suspended/);
    await rejects(() => setStatus(governance, candidate.reviewerProfileId, 'inactive', '   '),
      /say why this reviewer is being inactive/);
  });

  await test('suspension does not rewrite who verified the reviewer', async () => {
    await setStatus(governance, candidate.reviewerProfileId, 'suspended', 'Complaint under review');
    const suspended = await profileRow(candidate.reviewerProfileId);
    assert(suspended.reviewer_status === 'suspended', 'the reviewer was not suspended');
    assert(suspended.verified_by === governance, 'suspension replaced the verifier');

    // Reinstated by a different person: the verification is still the first one.
    const reinstated = await setStatus(admin, candidate.reviewerProfileId, 'active', 'Cleared');
    assert(reinstated.changed === true, 'reinstating reported no change');
    const row = await profileRow(candidate.reviewerProfileId);
    assert(row.reviewer_status === 'active', 'the reviewer was not reinstated');
    assert(row.verified_by === governance, 'reinstating replaced the verifier');

    const audit = await auditFor('reviewer.status_set', candidate.reviewerProfileId);
    assert(audit.length === 3, 'the two suspensions and reinstatements were not all audited');
    assert(audit[2].detail.verification_recorded === false,
      'reinstating claimed to have verified the reviewer');
  });

  await test('setting the same status twice reports no change and audits nothing', async () => {
    const before = await auditFor('reviewer.status_set', candidate.reviewerProfileId);
    const again = await setStatus(governance, candidate.reviewerProfileId, 'active');
    assert(again.changed === false, 'a no-op reported a change');
    assert(/already active/.test(again.note), 'a no-op did not say why');
    const after = await auditFor('reviewer.status_set', candidate.reviewerProfileId);
    assert(after.length === before.length, 'a no-op was audited');
  });

  await test('a reviewer profile that does not exist is refused', async () => {
    await rejects(() => setStatus(governance, crypto.randomUUID(), 'active'), /no reviewer profile/);
  });

  // ---------------------------------------------------------------------
  console.log('\nQualifications');

  const qualification = await recordQualification(candidateUser, candidate.reviewerProfileId,
    'ijazah', 'Ijazah in Hafs an Asim', { institution: 'Madrasah al-Falah', subject });

  await test('a reviewer records their own qualification, and it is pending', async () => {
    assert(qualification.verificationStatus === 'pending', 'a qualification arrived verified');
    const row = await qualificationRow(qualification.qualificationId);
    assert(row.verification_status === 'pending', 'the row was not pending');
    assert(row.verified_by === null, 'a self-recorded qualification named a verifier');
    const audit = await auditFor('reviewer.qualification_recorded', qualification.qualificationId);
    assert(audit.length === 1, 'recording a qualification was not audited');
    assert(audit[0].detail.recorded_for_someone_else === false,
      'the audit said staff recorded a qualification the reviewer recorded');
  });

  await test('nobody records a qualification for somebody else except governance staff', async () => {
    await rejects(() => recordQualification(plainUser, candidate.reviewerProfileId,
      'degree', 'Someone else\'s degree', { subject }),
    /you may only record qualifications for your own reviewer profile/);

    const onBehalf = await recordQualification(governance, candidate.reviewerProfileId,
      'experience', 'Ten years teaching adults', { institution: 'AyahSpring', subject });
    const audit = await auditFor('reviewer.qualification_recorded', onBehalf.qualificationId);
    assert(audit[0].detail.recorded_for_someone_else === true,
      'the audit did not say staff recorded it for somebody');
  });

  await test('an unknown qualification type is refused with the vocabulary', async () => {
    await rejects(() => recordQualification(candidateUser, candidate.reviewerProfileId,
      'phd', 'Doctorate'), /certificate, degree, ijazah, experience or institutional affiliation/);
    await rejects(() => recordQualification(candidateUser, candidate.reviewerProfileId,
      'ijazah', '   ', { subject }), /a qualification needs a title/);
  });

  await test('checking a qualification records who checked it and when', async () => {
    const result = await verifyQualification(admin, qualification.qualificationId, 'verified');
    assert(result.changed === true, 'verification did not report a change');
    const row = await qualificationRow(qualification.qualificationId);
    assert(row.verification_status === 'verified', 'the qualification was not verified');
    assert(row.verified_by === admin, 'verification did not name the checker');
    assert(row.verified_at !== null, 'verification was not dated');
    const audit = await auditFor('reviewer.qualification_verified', qualification.qualificationId);
    assert(audit.length === 1, 'checking a qualification was not audited');
  });

  await test('a validity window that has already closed cannot be recorded', async () => {
    const lapsed = await recordQualification(candidateUser, candidate.reviewerProfileId,
      'certificate', 'Certificate that lapsed', { subject });
    await rejects(() => verifyQualification(admin, lapsed.qualificationId, 'verified',
      '2020-01-01T00:00:00Z'), /validity window that closed/);
    // Either decision writes verified_at, so rejecting with a past window would
    // break rq_validity_window just as hard and must be refused with a sentence.
    await rejects(() => verifyQualification(admin, lapsed.qualificationId, 'rejected',
      '2020-01-01T00:00:00Z'), /validity window that closed/);
    // A window that is still open is fine, and is stored.
    const open = await verifyQualification(admin, lapsed.qualificationId, 'verified',
      '2030-01-01T00:00:00Z');
    assert(open.validUntil !== null, 'the validity window was dropped');
  });

  await test('deciding twice reports no change, and a reversal is a second decision', async () => {
    const again = await verifyQualification(admin, qualification.qualificationId, 'verified');
    assert(again.changed === false, 'a repeated decision reported a change');
    assert(/already verified/.test(again.note), 'a repeated decision did not say why');

    const reversed = await verifyQualification(admin, qualification.qualificationId, 'rejected');
    assert(reversed.changed === true, 'a reversal reported no change');
    const row = await qualificationRow(qualification.qualificationId);
    assert(row.verification_status === 'rejected', 'the reversal was not stored');
    assert(row.verified_by === admin, 'the reversal did not name who made it');
    assert((await auditFor('reviewer.qualification_verified', qualification.qualificationId))
      .length === 1, 'the reversal duplicated the first audit event');
    assert((await auditFor('reviewer.qualification_rejected', qualification.qualificationId))
      .length === 1, 'the reversal was not audited as a rejection');

    // Put it back: later tests read this qualification as verified.
    await verifyQualification(admin, qualification.qualificationId, 'verified');
  });

  await test('the platform owner checks a credential, and governance staff do not', async () => {
    // Decided 2026-10-22. Governance staff still check the *person* and grant
    // the *scope*; the credential is the owner's call, because the owner is who
    // answers for the claim that a document was seen.
    const second = await recordQualification(candidateUser, candidate.reviewerProfileId,
      'certificate', 'A second certificate', { subject });
    await rejects(() => verifyQualification(governance, second.qualificationId, 'verified'),
      /only the platform owner, or the scholarly board while it is active/);

    const done = await verifyQualification(admin, second.qualificationId, 'verified');
    assert(done.changed === true, 'the owner could not check a qualification');
  });

  const boardMember = await newUser('register-board@example.com');
  await newProfile(boardMember, 'Board Member');
  await committed(() => grantRole(boardMember, 'scholarly_panel_member', admin));

  await test('a board decides only while the owner has convened it', async () => {
    const third = await recordQualification(candidateUser, candidate.reviewerProfileId,
      'ijazah', 'A third ijazah', { subject });

    // Appointed but not convened: an appointment is not a decision.
    await rejects(() => verifyQualification(boardMember, third.qualificationId, 'verified'),
      /only the platform owner, or the scholarly board while it is active/);

    await q(`update public.platform_settings set value_text = 'true'
              where key = 'governance.scholar_board_active'`);
    try {
      const done = await verifyQualification(boardMember, third.qualificationId, 'verified');
      assert(done.changed === true, 'a convened board could not check a credential');
    } finally {
      await q(`update public.platform_settings set value_text = 'false'
                where key = 'governance.scholar_board_active'`);
    }

    // And closed again.
    const fourth = await recordQualification(candidateUser, candidate.reviewerProfileId,
      'degree', 'A fourth degree', { subject });
    await rejects(() => verifyQualification(boardMember, fourth.qualificationId, 'verified'),
      /only the platform owner, or the scholarly board while it is active/);
  });

  await test('only the owner appoints or removes a board member', async () => {
    const aspirant = await newUser('register-aspirant@example.com');
    await newProfile(aspirant, 'Aspirant');

    await rejects(() => asActor(governance,
      'select public.assign_role($1,$2,$3)',
      [aspirant, 'scholarly_panel_member', 'Would like to help.']),
    /only the platform owner may appoint or remove a scholarly board member/);

    const appointed = await asActor(admin,
      'select public.assign_role($1,$2,$3) as r',
      [aspirant, 'scholarly_panel_member', 'Convening the board.']);
    assert(appointed.rows[0].r, 'the owner could not appoint a board member');

    await rejects(() => asActor(governance,
      'select public.revoke_role($1,$2,$3)',
      [aspirant, 'scholarly_panel_member', 'Changed my mind.']),
    /only the platform owner may appoint or remove a scholarly board member/);

    const removed = await asActor(admin,
      'select public.revoke_role($1,$2,$3) as r',
      [aspirant, 'scholarly_panel_member', 'Board dissolved.']);
    assert(removed.rows[0].r === true, 'the owner could not remove a board member');
  });

  await test('a qualification with no subject is refused, because it could never authorise', async () => {
    await rejects(() => recordQualification(candidateUser, candidate.reviewerProfileId,
      'ijazah', 'Subjectless'), /has to name the subject it is in/);
  });

  // ---------------------------------------------------------------------
  console.log('\nWhat a reviewer may review');

  await test('a reviewer holds no authorisation until one is granted', async () => {
    assert(await authorised(candidateUser, subject, 'scholarly') === false,
      'a verified reviewer was authorised for a subject nobody granted');
  });

  await test('authorising a subject is what is_authorised_reviewer reads', async () => {
    const result = await authorise(governance, candidate.reviewerProfileId, subject,
      'scholarly', 'active');
    assert(result.changed === true, 'the authorisation did not report a change');
    assert(result.status === 'active', 'the authorisation was not active');
    assert(await authorised(candidateUser, subject, 'scholarly') === true,
      'an active authorisation did not authorise the reviewer');
    assert(await authorised(candidateUser, subject, 'technical') === false,
      'a scholarly authorisation also granted the technical scope');

    const row = (await q(
      `select approver, approved_at, status from public.reviewer_subject_authorizations
        where id = $1`, [result.authorizationId])).rows[0];
    assert(row.approver === governance, 'the authorisation did not record who granted it');
    assert(row.approved_at !== null, 'the authorisation was not dated');
    const audit = await auditFor('reviewer.authorization_set', result.authorizationId);
    assert(audit.length === 1, 'the authorisation was not audited');
    assert(audit[0].detail.review_scope === 'scholarly', 'the audit lost the scope');
  });

  await test('the count RPC follows the authoritative effective window', async () => {
    const count = async () => (await asActor(plainUser,
      'select public.count_authorised_reviewers($1,$2) as n', [subject, 'scholarly'])).rows[0].n;
    assert(await count() === 1, 'the currently eligible reviewer was not counted');

    const grant = (await q(
      `select id, effective_from from public.reviewer_subject_authorizations
        where reviewer_profile_id = $1 and subject_area_id = $2
          and review_scope = 'scholarly' and status = 'active'`,
      [candidate.reviewerProfileId, subject])).rows[0];
    await q(`update public.reviewer_subject_authorizations
                set effective_from = now() + interval '1 day' where id = $1`, [grant.id]);
    try {
      assert(await authorised(candidateUser, subject, 'scholarly') === false,
        'a future authorization passed the authoritative eligibility check');
      assert(await count() === 0, 'a future authorization was counted');
    } finally {
      await q('update public.reviewer_subject_authorizations set effective_from = $2 where id = $1',
        [grant.id, grant.effective_from]);
    }
    assert(await count() === 1, 'restoring the effective start did not restore the count');
  });

  await test('an authorisation for a reviewer who is not verified is refused', async () => {
    const applicant = await register(plainUser);
    await rejects(() => authorise(governance, applicant.reviewerProfileId, subject,
      'scholarly', 'active'), /verify them before authorising a subject/);
    // Pending is not a claim about the reviewer, so it is allowed.
    const pending = await authorise(governance, applicant.reviewerProfileId, subject,
      'scholarly', 'pending');
    assert(pending.status === 'pending', 'a pending authorisation was refused');
    assert(await authorised(plainUser, subject, 'scholarly') === false,
      'a pending authorisation authorised somebody');
  });

  await test('an authorisation whose window has closed cannot be made active', async () => {
    await rejects(() => authorise(governance, candidate.reviewerProfileId, subject, 'technical',
      'active', '2020-01-01T00:00:00Z'), /cannot be made active/);
  });

  await test('revoking ends it, and granting again is a new row beside the old one', async () => {
    const revoked = await authorise(governance, candidate.reviewerProfileId, subject,
      'scholarly', 'revoked');
    assert(revoked.changed === true, 'revoking did not report a change');
    assert(await authorised(candidateUser, subject, 'scholarly') === false,
      'a revoked authorisation still authorised the reviewer');

    const again = await authorise(admin, candidate.reviewerProfileId, subject, 'scholarly', 'active');
    assert(await authorised(candidateUser, subject, 'scholarly') === true,
      're-granting did not authorise the reviewer');

    const rows = (await q(
      `select status, approver from public.reviewer_subject_authorizations
        where reviewer_profile_id = $1 and subject_area_id = $2 and review_scope = 'scholarly'`,
      [candidate.reviewerProfileId, subject])).rows;
    assert(rows.length === 2, 'the revoked authorisation was overwritten rather than kept');
    assert(rows.map((r) => r.status).sort().join() === 'active,revoked',
      'the record of the revocation was lost');
    const granted = rows.find((r) => r.status === 'active');
    assert(granted.approver === admin, 'the new authorisation did not name who granted it');
  });

  await test('no authorisation without a verified qualification in that subject', async () => {
    const otherSubject = await committed(() => q(
      `insert into public.subject_areas (code, name, status)
       values ($1,'Register Fiqh','active') returning id`,
      [`register.fiqh.${crypto.randomUUID().slice(0, 8)}`]).then((r) => r.rows[0].id));

    // Verified person, verified reviewer, and no credential in this subject:
    // refused even for technical scope, which is the decision.
    await rejects(() => authorise(governance, candidate.reviewerProfileId, otherSubject,
      'technical', 'active'), /no verified qualification in that subject/);

    // A credential in the subject is what unlocks the grant.
    const fiqh = await recordQualification(candidateUser, candidate.reviewerProfileId,
      'degree', 'A degree in fiqh', { subject: otherSubject });
    await verifyQualification(admin, fiqh.qualificationId, 'verified');
    const granted = await authorise(governance, candidate.reviewerProfileId, otherSubject,
      'technical', 'active');
    assert(granted.status === 'active', 'a qualified reviewer could not be authorised');

    // Leave the register as later tests expect it.
    await authorise(governance, candidate.reviewerProfileId, otherSubject, 'technical', 'revoked');
  });

  await test('a credential that expires takes the authorisation with it', async () => {
    // The authorisation row still says active. The credential behind it is what
    // has moved, which is why is_authorised_reviewer() checks both.
    // Only rows that were actually checked: a pending one has neither date, and
    // rq_verification_agrees is right to refuse a half-dated row.
    await q(`update public.reviewer_qualifications
                set verified_at = now() - interval '2 days',
                    valid_until = now() - interval '1 day'
              where subject_area_id = $1 and verification_status = 'verified'`, [subject]);
    try {
      assert(await authorised(candidateUser, subject, 'scholarly') === false,
        'an expired credential still authorised the reviewer');
      const count = await asActor(plainUser,
        'select public.count_authorised_reviewers($1,$2) as n', [subject, 'scholarly']);
      assert(count.rows[0].n === 0, 'a reviewer with an expired qualification was counted');
      await rejects(() => authorise(governance, candidate.reviewerProfileId, subject,
        'scholarly', 'active'), /no verified qualification in that subject/);
    } finally {
      await q(`update public.reviewer_qualifications
                  set verified_at = now(), valid_until = null
                where subject_area_id = $1 and verification_status = 'verified'`, [subject]);
    }
    assert(await authorised(candidateUser, subject, 'scholarly') === true,
      'restoring the credential did not restore the authorisation');
  });

  // ---------------------------------------------------------------------
  console.log('\nConflicts');

  const course = await committed(() => newCourse(teacher, { title: 'Register: Tajweed Course' }));
  const version = await committed(() => newVersion(course, teacher));

  await test('somebody who is not a reviewer has no conflict to declare', async () => {
    const stranger = await newUser('register-stranger@example.com');
    await newProfile(stranger, 'Register Stranger');
    await rejects(() => declareConflict(stranger, 'authorship', 'I wrote it.'),
      /you are not registered as a reviewer/);
  });

  await test('a reviewer declares a conflict about themselves, and it bars the assignment',
    async () => {
      const declared = await declareConflict(candidateUser, 'authorship',
        'I wrote two of the lessons in this version.', version);
      assert(declared.declared === true, 'the declaration did not report itself');
      assert(declared.status === 'declared', `the declaration was ${declared.status}`);

      const row = (await q(
        `select reviewer_profile_id, course_version_id from public.reviewer_conflict_declarations
          where id = $1`, [declared.declarationId])).rows[0];
      assert(row.reviewer_profile_id === candidate.reviewerProfileId,
        'the declaration was not about the person who made it');
      assert(row.course_version_id === version, 'the declaration lost its version');

      // The teeth: an assignment is refused while the declaration is open.
      await committed(() => q(
        `insert into public.content_review_requirements
           (course_version_id, subject_area_id, review_scope, required_approval_count)
         values ($1,$2,'scholarly',1)`, [version, subject]));
      await rejects(() => asActor(governance,
        `insert into public.content_review_assignments
           (course_version_id, reviewer_profile_id, review_scope, assigned_by, assignment_status)
         values ($1,$2,'scholarly',$3,'offered')`, [version, candidate.reviewerProfileId, governance]),
      /unresolved conflict declaration/);
    });

  await test('declaring the same conflict twice reports the one already declared', async () => {
    const again = await declareConflict(candidateUser, 'authorship', 'I wrote two lessons.', version);
    assert(again.declared === false, 'a repeated declaration claimed to be new');
    assert(/already declared/.test(again.note), 'a repeated declaration did not say why');
    const count = (await q(
      `select count(*)::int n from public.reviewer_conflict_declarations
        where reviewer_profile_id = $1 and course_version_id = $2`,
      [candidate.reviewerProfileId, version])).rows[0].n;
    assert(count === 1, 'declaring twice left two declarations');
  });

  await test('an unknown conflict type or an empty description is refused', async () => {
    await rejects(() => declareConflict(candidateUser, 'rivalry', 'We disagree.'),
      /authorship, financial, family, teacher_student, institutional, personal or other/);
    await rejects(() => declareConflict(candidateUser, 'personal', '  '),
      /describe the conflict/);
  });

  await test('governance staff assess it, and accepting needs a reason', async () => {
    const open = (await q(
      `select id from public.reviewer_conflict_declarations
        where reviewer_profile_id = $1 order by created_at`, [candidate.reviewerProfileId]))
      .rows[0];
    await rejects(() => assessConflict(governance, open.id, 'accepted'),
      /say why this declaration is being accepted/);
    await rejects(() => assessConflict(governance, open.id, 'nonsense', 'Because.'),
      /under_assessment, accepted, disqualifying or resolved/);

    const assessed = await assessConflict(governance, open.id, 'accepted',
      'The two lessons are cited sources, not the reviewer\'s own writing.');
    assert(assessed.changed === true, 'the assessment did not report a change');
    const row = (await q(
      `select status, assessed_by, assessed_at, resolution_notes
         from public.reviewer_conflict_declarations where id = $1`, [open.id])).rows[0];
    assert(row.status === 'accepted', 'the declaration was not assessed');
    assert(row.assessed_by === governance, 'the assessment did not name who made it');
    assert(row.assessed_at !== null, 'the assessment was not dated');
    assert(/cited sources/.test(row.resolution_notes), 'the reason was not stored');
    assert((await auditFor('reviewer.conflict_assessed', open.id)).length === 1,
      'the assessment was not audited');
  });

  // ---------------------------------------------------------------------
  console.log('\nWhat the screens may read');

  await test('the register reads survive the column grants', async () => {
    // Both tables are granted by column, so a query that even filters on an
    // ungranted one is refused outright. This is the test that
    // fetchAssignableReviewers() never had: it asks for `deleted_at is null` and
    // failed for every member of staff until the column was granted.
    const profiles = await asUser(governance, () => q(
      `select id, user_id, reviewer_status, public_bio, verified_at, verified_by,
              created_at, deleted_at
         from public.reviewer_profiles
        where reviewer_status = 'active' and deleted_at is null`));
    assert(profiles.rows.length > 0, 'no active reviewer was readable by governance staff');
    assert(profiles.rows.some((r) => r.id === candidate.reviewerProfileId),
      'the verified reviewer was not in the readable set');

    const qualifications = await asUser(governance, () => q(
      `select id, reviewer_profile_id, qualification_type, qualification_title,
              issuing_institution, subject_area_id, verification_status, verified_at,
              verified_by, valid_until
         from public.reviewer_qualifications
        where reviewer_profile_id = $1`, [candidate.reviewerProfileId]));
    assert(qualifications.rows.length > 0, 'no qualification was readable by governance staff');

    const authorisations = await asUser(governance, () => q(
      `select id, reviewer_profile_id, subject_area_id, review_scope, status, approver,
              approved_at, effective_from, effective_until
         from public.reviewer_authorization_register(array[$1::uuid])`,
      [candidate.reviewerProfileId]));
    assert(authorisations.rows.length > 0, 'no authorisation was readable through the staff register RPC');

    const conflicts = await asUser(governance, () => q(
      `select id, reviewer_profile_id, course_version_id, conflict_type, description,
              status, assessed_by, assessed_at, resolution_notes
         from public.reviewer_conflict_declarations
        where reviewer_profile_id = $1`, [candidate.reviewerProfileId]));
    assert(conflicts.rows.length > 0, 'no declaration was readable');
  });

  await test('authorization metadata is private on direct reads and the register RPC is caller-scoped', async () => {
    const projection = await asUser(plainUser, () => q(
      `select reviewer_profile_id, subject_area_id, review_scope
         from public.reviewer_subject_authorizations
        where reviewer_profile_id = $1 and subject_area_id = $2`,
      [candidate.reviewerProfileId, subject]));
    assert(projection.rows.length > 0, 'the signed-in public identifier projection was not readable');

    await rejects(() => asUser(plainUser, () => q(
      'select approver from public.reviewer_subject_authorizations where reviewer_profile_id = $1',
      [candidate.reviewerProfileId])), /permission denied/);
    await rejects(() => asUser(plainUser, () => q(
      'select effective_until from public.reviewer_subject_authorizations where reviewer_profile_id = $1',
      [candidate.reviewerProfileId])), /permission denied/);

    const blocked = await asUser(plainUser, () => q(
      `select id, status, approver, effective_until
         from public.reviewer_authorization_register(array[$1::uuid])`,
      [candidate.reviewerProfileId]));
    assert(blocked.rows.length === 0, 'an unrelated signed-in user read private register details');

    const own = await asUser(candidateUser, () => q(
      `select id, status, approver, effective_until
         from public.reviewer_authorization_register(array[$1::uuid])
        where subject_area_id = $2`,
      [candidate.reviewerProfileId, subject]));
    assert(own.rows.length > 0, 'the reviewer could not read their own full register');
    assert(own.rows.every((row) => row.approver !== null), 'the owner register omitted its approval detail');

    const staff = await asUser(governance, () => q(
      `select id, status, approver, effective_until
         from public.reviewer_authorization_register(array[$1::uuid])
        where subject_area_id = $2`,
      [candidate.reviewerProfileId, subject]));
    assert(staff.rows.length > 0, 'governance could not read the full register RPC');
    assert(staff.rows.some((row) => row.approver === governance),
      'the staff register omitted its recorded approver');
  });

  await test('a convened board member cannot read private authorization or qualification details', async () => {
    await q(`update public.platform_settings set value_text = 'true'
              where key = 'governance.scholar_board_active'`);
    try {
      const qualifications = await asUser(boardMember, () => q(
        `select id, qualification_title, verification_status
           from public.reviewer_qualifications
          where reviewer_profile_id = $1`, [candidate.reviewerProfileId]));
      assert(qualifications.rows.length === 0,
        'a board member could read the private qualification queue');

      const register = await asUser(boardMember, () => q(
        `select id, status, approver, effective_until
           from public.reviewer_authorization_register(array[$1::uuid])`,
        [candidate.reviewerProfileId]));
      assert(register.rows.length === 0,
        'a board member could read the private authorization register');

      await rejects(() => asUser(boardMember, () => q(
        `select approver from public.reviewer_subject_authorizations
          where reviewer_profile_id = $1`, [candidate.reviewerProfileId])),
      /permission denied/);
      await rejects(() => asUser(boardMember, () => q(
        `select status from public.reviewer_subject_authorizations
          where reviewer_profile_id = $1`, [candidate.reviewerProfileId])),
      /permission denied/);
    } finally {
      await q(`update public.platform_settings set value_text = 'false'
                where key = 'governance.scholar_board_active'`);
    }
  });

  await test('staff notes and evidence references stay unreadable', async () => {
    // The grant above added two columns. It must not have opened the two that
    // matter: a reviewer's internal notes, and the storage key of the document
    // behind a qualification.
    await rejects(() => asUser(governance, () => q(
      'select id, internal_notes from public.reviewer_profiles')),
    /permission denied/);
    await rejects(() => asUser(governance, () => q(
      'select id, evidence_reference from public.reviewer_qualifications')),
    /permission denied/);
    await rejects(() => asUser(governance, () => q(
      'select * from public.reviewer_profiles')), /permission denied/);
    // And a reviewer still cannot read somebody else's qualification: the policy
    // makes it empty rather than refusing, which is the same answer as "none".
    const hidden = await asUser(plainUser, () => q(
      `select id from public.reviewer_qualifications where reviewer_profile_id = $1`,
      [candidate.reviewerProfileId]));
    assert(hidden.rows.length === 0, 'another reviewer\'s qualification was readable');
  });

  // ---------------------------------------------------------------------
  console.log('\nThe chain this existed for');

  await test('the authorised reviewer can now be assigned, approve, and publish', async () => {
    // The requirement the conflict test created is still open, and nothing here
    // closes it by hand. An approved decision from a reviewer authorised for that
    // subject is what satisfies it (20261221000100_review_requirements.sql), so the
    // steps below are the whole product path from an application to a publication.
    const assignment = await asActor(governance,
      `insert into public.content_review_assignments
         (course_version_id, reviewer_profile_id, review_scope, assigned_by,
          assignment_status, accepted_at)
       values ($1,$2,'scholarly',$3,'accepted',now()) returning id`,
      [version, candidate.reviewerProfileId, governance]).then((r) => r.rows[0].id);

    await asActor(candidateUser,
      `insert into public.content_review_decisions
         (review_assignment_id, course_version_id, review_scope, decision, rationale, decided_by)
       values ($1,$2,'scholarly','approved','Read against the sources and approved.',$3)`,
      [assignment, version, candidateUser]);

    const requirement = (await q(
      `select requirement_status from public.content_review_requirements
        where course_version_id = $1`, [version])).rows[0];
    assert(requirement.requirement_status === 'satisfied',
      'the approval did not close the requirement written for that subject');

    await q(`update public.course_versions
                set version_status = 'published', decision_by = $2,
                    decision_reason = 'Scholarly approval recorded'
              where id = $1`, [version, governance]);

    const published = (await q(
      'select version_status from public.course_versions where id = $1', [version])).rows[0];
    assert(published.version_status === 'published',
      'a version with a scholarly approval still could not be published');
  });

  await test('an unauthorised reviewer is refused the same assignment', async () => {
    // The mirror of the test above: same version, same requirement, a reviewer who
    // is verified but authorised for nothing.
    const other = await register(secondUser);
    await setStatus(governance, other.reviewerProfileId, 'active');
    await rejects(() => asActor(governance,
      `insert into public.content_review_assignments
         (course_version_id, reviewer_profile_id, review_scope, assigned_by, assignment_status)
       values ($1,$2,'scholarly',$3,'offered')`, [version, other.reviewerProfileId, governance]),
    /holds no active scholarly authorisation/);
  });
}
