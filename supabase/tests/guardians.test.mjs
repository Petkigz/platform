// Guardian verification — verifiable parental consent.
//
// Submission, review and withdrawal run through checked SECURITY DEFINER RPCs.
// Direct table writes are revoked so clients cannot supply a verified state or
// bypass the decision reason, validity window and audit trail. These tests pin the
// invariants that make the workflow safe, because the consequence of getting them
// wrong is granting an unrelated adult access to a child's record.

export async function run(ctx) {
  const {
    q, test, assert, rejects,
    asUser, committed,
    newUser, newProfile, bootstrapAdmin,
  } = ctx;

  const admin = await bootstrapAdmin('gv-admin@example.com');

  const count = async (sql, params) =>
    (await q(`select count(*)::int n from (${sql}) t`, params)).rows[0].n;

  /** A child learner profile inside a family the given user owns. */
  async function familyWithChild(ownerEmail, childName = 'GV Child') {
    const userId = await newUser(ownerEmail);
    await newProfile(userId, ownerEmail);
    const { familyId, childId } = await committed(async () => {
      const fam = (await q(
        `insert into public.families (name, created_by, status)
         values ($1,$2,'active') returning id`, ['GV Family', userId])).rows[0].id;
      const child = (await q(
        `insert into public.learner_profiles
           (display_name, learner_type, age_band, family_id, status)
         values ($1,'child','8-10',$2,'active') returning id`, [childName, fam])).rows[0].id;
      // fm_joined_when_active requires joined_at on an active membership.
      await q(`insert into public.family_memberships
                 (family_id, user_id, membership_type, status, joined_at, created_by)
               values ($1,$2,'owner','active',now(),$3)`, [fam, userId, userId]);
      return { familyId: fam, childId: child };
    });
    return { userId, familyId, childId };
  }

  const consentStatement = 'I am responsible for this child and request guardian verification.';

  async function asActor(actor, sql, params = []) {
    await q('begin');
    await q(`select set_config('request.jwt.claims',$1,true)`,
      [JSON.stringify({ sub: actor, role: 'authenticated' })]);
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

  const call = async (actor, sql, params = []) =>
    (await asActor(actor, sql, params)).rows[0].r;

  /** Create a request and its review case through the only supported write path. */
  async function requestAs(userId, childId, type = 'parent') {
    const result = await call(userId,
      'select public.submit_guardian_consent($1,$2,$3,$4,$5) as r',
      [childId, type, 'signed_declaration', null, consentStatement]);
    return { relationshipId: result.relationshipId, caseId: result.caseId };
  }

  // -------------------------------------------------------------------
  // What a parent may and may not do
  // -------------------------------------------------------------------
  await test('a family member can ask to be a child’s guardian', async () => {
    const fam = await familyWithChild('gv-owner-1@example.com');

    const request = await requestAs(fam.userId, fam.childId, 'parent');
    assert(request.relationshipId, 'the request was not recorded');
    assert(request.caseId, 'the request did not open a review case');

    await asUser(fam.userId, async () => {
      const relationship = (await q(
        `select status, verified_at from public.guardian_relationships where id = $1`,
        [request.relationshipId])).rows[0];
      assert(relationship.status === 'pending_verification',
        `status is '${relationship.status}'`);
      assert(relationship.verified_at === null,
        'a pending relationship was already verified');
    });
  });

  await test('a client cannot insert an active relationship directly', async () => {
    const fam = await familyWithChild('gv-owner-2@example.com');
    const request = await requestAs(fam.userId, fam.childId);

    // The reviewed RPC creates only a pending request. Table writes are denied,
    // so a client cannot supply its own active status or verified_at timestamp.
    await asUser(fam.userId, async () => rejects(() => q(
      `insert into public.guardian_relationships
         (guardian_user_id, learner_profile_id, relationship_type, status,
          can_manage_profile, can_view_progress, can_manage_learning, verified_at)
       values ($1,$2,'parent','active',false,true,true,now())`,
      [fam.userId, fam.childId]),
    /permission denied for table guardian_relationships/i));

    const row = (await asUser(fam.userId, () => q(
      `select status, verified_at from public.guardian_relationships where id = $1`,
      [request.relationshipId]))).rows[0];
    assert(row.status === 'pending_verification' && row.verified_at === null,
      'an unreviewed request became active');
  });

  await test('a parent cannot write a verification case directly', async () => {
    // The submission RPC opens the case atomically. Direct writes stay behind
    // the audited decision path even for the person who submitted it.
    const fam = await familyWithChild('gv-owner-3@example.com');
    const request = await requestAs(fam.userId, fam.childId);

    await asUser(fam.userId, async () => {
      await rejects(() => q(
        `insert into public.guardian_verification_cases
           (guardian_relationship_id, status) values ($1,'pending')`,
        [request.relationshipId]),
        /permission denied for table guardian_verification_cases/i);
    });
  });

  await test('an unrelated adult cannot ask about someone else’s child', async () => {
    const fam = await familyWithChild('gv-owner-4@example.com');
    const stranger = await newUser('gv-stranger@example.com');
    await newProfile(stranger, 'GV Stranger');

    await rejects(() => requestAs(stranger, fam.childId), /guardian:not_in_family/);

    await asUser(stranger, async () => {
      const visible = (await q(
        'select id from public.guardian_relationships where learner_profile_id=$1',
        [fam.childId])).rows.length;
      assert(visible === 0,
        `an unrelated adult could read guardian relationships for someone else's child (${visible} row)`);
    });
  });

  // -------------------------------------------------------------------
  // The decision
  // -------------------------------------------------------------------
  await test('approving a case makes the guardian active and verified', async () => {
    const fam = await familyWithChild('gv-owner-5@example.com');
    const request = await requestAs(fam.userId, fam.childId);

    await call(admin,
      'select public.decide_guardian_consent($1,$2,$3,$4) as r',
      [request.caseId, 'verified', 'Identity documents checked', 12]);

    const row = (await q(
      'select status, verified_at is not null as v from public.guardian_relationships where id=$1',
      [request.relationshipId])).rows[0];
    assert(row.status === 'active', `status is '${row.status}', expected active`);
    assert(row.v === true, 'verified_at was not stamped on approval');

    // And the helper the access rules actually consult now agrees.
    await asUser(fam.userId, async () => {
      const allowed = (await q(
        'select public.is_verified_guardian_of($1) v', [fam.childId])).rows[0].v;
      assert(allowed === true, 'is_verified_guardian_of was false after approval');
    });
  });

  await test('rejecting a case revokes the relationship and strips access', async () => {
    const fam = await familyWithChild('gv-owner-6@example.com');
    const request = await requestAs(fam.userId, fam.childId);

    await call(admin,
      'select public.decide_guardian_consent($1,$2,$3,$4) as r',
      [request.caseId, 'rejected', 'Could not establish relationship', 12]);

    const row = (await q(
      `select status, can_manage_profile, can_view_progress, can_manage_learning
         from public.guardian_relationships where id=$1`, [request.relationshipId])).rows[0];
    assert(row.status === 'revoked', `status is '${row.status}', expected revoked`);
    // A rejection is not a soft no. Every requested capability must be gone,
    // or a rejected adult keeps the access they were refused.
    assert(row.can_manage_profile === false, 'a rejected guardian can still manage the profile');
    assert(row.can_view_progress === false, 'a rejected guardian can still view progress');
    assert(row.can_manage_learning === false, 'a rejected guardian can still manage learning');
  });

  await test('a rejection needs a written reason', async () => {
    const fam = await familyWithChild('gv-owner-7@example.com');
    const request = await requestAs(fam.userId, fam.childId);

    await rejects(() => call(admin,
      'select public.decide_guardian_consent($1,$2,$3,$4) as r',
      [request.caseId, 'rejected', 'no', 12]), /guardian:reason_required/);

    const status = (await q(
      'select status from public.guardian_verification_cases where id = $1',
      [request.caseId])).rows[0].status;
    assert(status === 'pending', `a failed decision changed the case to '${status}'`);
  });

  await test('a terminal decision is written by the checked RPC with its reviewer and reason', async () => {
    const fam = await familyWithChild('gv-owner-8@example.com');
    const request = await requestAs(fam.userId, fam.childId);

    await asUser(admin, async () => {
      await rejects(() => q(
        `update public.guardian_verification_cases
            set status='verified', reviewed_at=now(), decision_reason='checked'
          where id=$1`, [request.caseId]),
      /permission denied for table guardian_verification_cases/i);
    });

    await call(admin,
      'select public.decide_guardian_consent($1,$2,$3,$4) as r',
      [request.caseId, 'verified', 'Identity was checked by governance staff.', 12]);
    const decision = (await q(
      `select status, reviewed_by, reviewed_at, decision_reason
         from public.guardian_verification_cases where id=$1`, [request.caseId])).rows[0];
    assert(decision.status === 'verified', `status is '${decision.status}'`);
    assert(decision.reviewed_by === admin, 'the decision did not name its reviewer');
    assert(decision.reviewed_at !== null, 'the decision has no timestamp');
    assert(decision.decision_reason === 'Identity was checked by governance staff.',
      'the decision did not retain its reason');
  });

  await test('only one live relationship per adult and child', async () => {
    const fam = await familyWithChild('gv-owner-9@example.com');
    const request = await requestAs(fam.userId, fam.childId);

    // Approve through the checked RPC. A current consent is not renewable yet,
    // and callers cannot make a parallel pending row through table DML.
    await call(admin,
      'select public.decide_guardian_consent($1,$2,$3,$4) as r',
      [request.caseId, 'verified', 'Identity documents checked', 12]);
    await rejects(() => requestAs(fam.userId, fam.childId, 'guardian'),
      /guardian:already_verified/);

    const live = await count(
      `select 1 from public.guardian_relationships
        where guardian_user_id=$1 and learner_profile_id=$2
          and status <> 'revoked'`, [fam.userId, fam.childId]);
    assert(live === 1, `${live} live relationships for one adult and child`);
  });
}
