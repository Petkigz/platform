// Payment-confirmed subscription start, paid-period entitlements, household
// allocation, and cancellation. Recurring-mandate fixtures use the local
// payer-consented enrollment flow; no provider is called.

import { recordSyntheticRenewalMandate } from './subscription_renewal_test_helpers.mjs';

export async function run(ctx) {
  const {
    q, test, assert, rejects, bootstrapAdmin, newUser, newProfile,
    newCourse, newVersion, newSection, newLesson, committed,
  } = ctx;
  const admin = await bootstrapAdmin('sub-admin@example.com');
  const payer = await newUser('sub-payer@example.com');
  await newProfile(payer, 'Payer');
  const stranger = await newUser('sub-stranger@example.com');
  await newProfile(stranger, 'Stranger');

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

  async function asServiceRole(sql, params = []) {
    await q('begin');
    await q('select set_config(\'request.jwt.claims\',$1,true)', [JSON.stringify({ role: 'service_role' })]);
    await q('set local role service_role');
    try {
      const result = await q(sql, params);
      await q('commit');
      return result;
    } catch (e) {
      await q('rollback');
      throw e;
    }
  }

  async function setSubscriptionSwitch(value) {
    await q("select set_config('app.bypassing_code_flag','on',false)");
    try { await q(`update public.platform_settings set value_text=$1 where key='commerce.subscriptions'`, [value]); }
    finally { await q("select set_config('app.bypassing_code_flag','',false)"); }
  }

  async function withSubscriptionsEnabled(run) {
    const before = (await q(
      `select value_text from public.platform_settings where key='commerce.subscriptions'`)).rows[0].value_text;
    await setSubscriptionSwitch('true');
    try { return await run(); }
    finally { await setSubscriptionSwitch(before); }
  }

  // A plain INSERT can be allowed while INSERT ... RETURNING is refused by
  // the SELECT policy until the creator-membership AFTER trigger has run.
  await asActor(payer,
    `insert into public.billing_accounts
       (display_name,billing_country,billing_currency,status,created_by)
     values ('Payer household','UG','UGX','active',$1)`, [payer]);
  const account = (await q('select id from public.billing_accounts where created_by=$1',[payer])).rows[0].id;

  // The auth/profile fixtures are prepared at owner level; the access path
  // below is still driven by the real payer session.
  const adult = (await q(
    `insert into public.learner_profiles(display_name,learner_type,age_band,linked_user_id)
     values ('Payer','adult','18+',$1) returning id`, [payer])).rows[0].id;

  const family = (await asActor(payer,
    'select public.create_family($1) id', ['Subscription family'])).rows[0].id;
  const child1 = (await asActor(payer,
    'select public.add_child_to_family($1,$2,$3) id', [family,'Child One','8-10'])).rows[0].id;
  const child2 = (await asActor(payer,
    'select public.add_child_to_family($1,$2,$3) id', [family,'Child Two','11-13'])).rows[0].id;

  // Removal follows billing-account membership, not the separate permission
  // to cancel the whole plan.
  const removalMember = await newUser('sub-removal-member@example.com');
  await newProfile(removalMember, 'Removal Member');
  await q(`insert into public.billing_account_memberships
    (billing_account_id,user_id,can_view_invoices,can_manage_payment_methods,
     can_cancel_subscriptions,status,granted_by)
    values ($1,$2,false,false,false,'active',$3)`, [account,removalMember,payer]);

  const subject = (await q("select id from public.subject_areas where code='quran' limit 1")).rows[0].id;

  // An unrelated entitlement and a real progress row make preservation
  // observable when the subscription's grant is revoked.
  const progressCourse = await newCourse(admin, { title: 'Progress survives plan removal' });
  const progressVersion = await newVersion(progressCourse, admin);
  const progressSection = await newSection(progressVersion);
  const progressLesson = await newLesson(progressSection);
  const childEnrolment = (await q(`insert into public.course_enrolments
    (learner_profile_id,course_id,course_version_id,source,status)
    values ($1,$2,$3,'free','active') returning id`,
    [child1,progressCourse,progressVersion])).rows[0].id;
  const progressId = (await q(`insert into public.lesson_progress
    (course_enrolment_id,lesson_id,status,progress_percent,last_video_position,started_at)
    values ($1,$2,'in_progress',42.50,13,now()) returning id`,
    [childEnrolment,progressLesson])).rows[0].id;
  const independentGrantId = (await q(`insert into public.entitlement_grants
    (learner_profile_id,scope_type,subject_area_id,source_type,source_id,status)
    values ($1,'subject',$2,'admin_grant',gen_random_uuid(),'active') returning id`,
    [child1,subject])).rows[0].id;

  async function makePlan(code, { adults=1, children=1, interval='month' } = {}) {
    // Plus, because these plans carry the offline-download feature and a Basic
    // plan may not (20261252).
    const plan = (await asActor(admin,
      'select public.create_plan($1,$2,$3,$4) id',
      [code,code,'Subscription test plan','plus'])).rows[0].id;
    const version = (await asActor(admin,
      'select public.create_plan_version($1,$2,$3,$4,$5) id',
      [plan,children,adults,interval,'Test terms'])).rows[0].id;
    await asActor(admin,
      "select public.add_plan_entitlement($1,'catalogue',$2,null,null)",[version,subject]);
    await asActor(admin,
      "select public.add_plan_entitlement($1,'feature',null,null,'offline_downloads')",[version]);
    const price = (await asActor(admin,
      "select public.set_plan_price($1,25000,'UGX',null) id",[version])).rows[0].id;
    await asActor(admin,'select public.activate_plan_version($1)',[version]);
    return { plan,version,price };
  }

  /**
   * `commerce.subscriptions` ships off, so the writer refuses every call until
   * it is on. Toggling around the call keeps the default honest: the refusal
   * test below calls the function directly, and every other test meets the
   * writer in the state the platform ships it in.
   */
  async function createOrder(who, plan, learner=adult, accountId=account, priceId=plan.price) {
    const before=(await q(
      `select value_text from public.platform_settings where key='commerce.subscriptions'`)).rows[0].value_text;
    // Test-only deployment override: exercise existing checkout mechanics,
    // not a claim that the chosen mandate-renewal policy or worker is implemented.
    await q("select set_config('app.bypassing_code_flag','on',false)");
    try {
      await q(`update public.platform_settings set value_text='true' where key='commerce.subscriptions'`);
    } finally {
      await q("select set_config('app.bypassing_code_flag','',false)");
    }
    try {
      return await asActor(who,
        'select * from public.create_plan_order($1,$2,$3,$4)',
        [accountId,plan.version,priceId,learner]);
    } finally {
      await q("select set_config('app.bypassing_code_flag','on',false)");
      try { await q(`update public.platform_settings set value_text=$1 where key='commerce.subscriptions'`, [before]); }
      finally { await q("select set_config('app.bypassing_code_flag','',false)"); }
    }
  }

  const plan = await makePlan('family-subscription');
  let initialOrder = null;
  let subscription = null;

  await test('the plan writer refuses while commerce.subscriptions is off', async () => {
    const off=(await q(
      `select value_text from public.platform_settings where key='commerce.subscriptions'`)).rows[0].value_text;
    assert(off==='false', `commerce.subscriptions ships as '${off}'`);

    await rejects(() => asActor(payer,
      'select * from public.create_plan_order($1,$2,$3,$4)', [account,plan.version,plan.price,adult]),
      /checkout:disabled/);

    const orders=(await q('select id from public.orders where placed_by=$1',[payer])).rows.length;
    assert(orders===0, `${orders} orders were created with subscriptions disabled`);
  });

  await test('checkout resolves the amount from the active plan price and creates pending only', async () => {
    const result = await createOrder(payer,plan);
    const row = result.rows[0];
    initialOrder = row.order_id;
    subscription = row.subscription_id;
    assert(String(row.amount_minor) === '25000', `amount was ${row.amount_minor}`);
    assert(row.currency_code === 'UGX');

    const order = (await q('select status,total_minor,currency_code,placed_by from public.orders where id=$1',[initialOrder])).rows[0];
    assert(order.status === 'pending_payment', `order status was ${order.status}`);
    assert(String(order.total_minor) === '25000');
    assert(order.currency_code === 'UGX' && order.placed_by === payer);

    const sub = (await q('select status,started_at,current_period_end from public.subscriptions where id=$1',[subscription])).rows[0];
    assert(sub.status === 'pending', `subscription status was ${sub.status}`);
    assert(sub.started_at === null && sub.current_period_end === null,
      'a pending order started the paid period');
    assert((await q("select id from public.entitlement_grants where source_type='subscription' and source_id=$1",[subscription])).rows.length===0,
      'pending checkout granted access before payment');
  });

  await test('only the selected learner gets subscription access after verified manual confirmation', async () => {
    assert(initialOrder && subscription, 'preceding checkout did not establish its premise');
    await q("select public.record_payment_success($1,$2,'manual','SUB-E2E-1',null,'Bank receipt SUB-E2E-1')",
      [initialOrder,admin]);

    const sub=(await q('select status,started_at,current_period_start,current_period_end from public.subscriptions where id=$1',[subscription])).rows[0];
    assert(sub.status==='active',`subscription status was ${sub.status}`);
    assert(sub.started_at!==null && sub.current_period_start!==null && sub.current_period_end!==null,
      'paid subscription has no period');
    assert(new Date(sub.current_period_end)>new Date(sub.current_period_start), 'period end is not after start');

    const allocation=(await q(`select learner_profile_id,slot_type,status,effective_until
      from public.family_plan_allocations where subscription_id=$1`,[subscription])).rows;
    assert(allocation.length===1,'payment should allocate exactly the learner selected at checkout');
    assert(allocation[0].learner_profile_id===adult && allocation[0].slot_type==='adult');

    const grants=(await q(`select scope_type,subject_area_id,feature_code,status,effective_until
      from public.entitlement_grants where source_type='subscription' and source_id=$1`,[subscription])).rows;
    assert(grants.length===2,`expected subject and feature grants, got ${grants.length}`);
    assert(grants.some(g=>g.scope_type==='subject' && g.subject_area_id===subject));
    assert(grants.some(g=>g.scope_type==='feature' && g.feature_code==='offline_downloads'));
    assert(grants.every(g=>g.status==='active' && new Date(g.effective_until).getTime()===new Date(sub.current_period_end).getTime()),
      'grants must expire with the paid period');
  });

  await test('only a consented provider mandate grants exactly 168 hours of grace', async () => {
    const gracePlan = await makePlan('renewal-grace-access');

    async function activeSubscription(endsIn = '30 days') {
      return committed(async () => {
        await q("select set_config('app.subscription_writer','on',true)");
        const subscriptionId = (await q(
          `insert into public.subscriptions
             (billing_account_id,plan_id,plan_version_id,status,current_period_start,current_period_end)
           values ($1,$2,$3,'active',now()-interval '30 days',now()+$4::interval)
           returning id`, [account, gracePlan.plan, gracePlan.version, endsIn])).rows[0].id;
        await q(`insert into public.subscription_items(subscription_id,price_id,quantity,status)
          values ($1,$2,1,'active')`, [subscriptionId, gracePlan.price]);
        return subscriptionId;
      });
    }

    async function addCourseGrant(subId, learnerId) {
      await committed(async () => {
        await q(`insert into public.entitlement_grants
          (learner_profile_id,scope_type,course_id,course_version_id,source_type,source_id,status,effective_from,effective_until)
          select $2,'course_version',$3,$4,'subscription',$1,'active',s.current_period_start,s.current_period_end
            from public.subscriptions s where s.id=$1`, [subId, learnerId, progressCourse, progressVersion]);
      });
    }

    async function setPeriodEnd(subId, expression) {
      // The expression is a fixed test literal supplied below, not user input.
      await committed(async () => {
        await q("select set_config('app.subscription_writer','on',true)");
        await q(`update public.subscriptions set current_period_end=${expression} where id=$1`, [subId]);
      });
    }

    async function recordMandate(subId, ref) {
      return recordSyntheticRenewalMandate({ asActor, asServiceRole, withSubscriptionsEnabled }, {
        subscriptionId: subId,
        consentingUserId: payer,
        provider: 'synthetic_test',
        mandateReference: ref,
      });
    }

    const eligible = await activeSubscription();
    await addCourseGrant(eligible, adult);
    await committed(async () => {
      await q(`insert into public.family_plan_allocations
        (subscription_id,learner_profile_id,slot_type,effective_from,effective_until,status)
        select $1,$2,'child',current_period_start,current_period_end,'active'
          from public.subscriptions where id=$1`, [eligible, child2]);
    });
    assert((await q('select renewal_eligible from public.subscriptions where id=$1', [eligible])).rows[0].renewal_eligible === false,
      'a one-off active subscription was treated as renewable');
    const eligibleEnd = (await q(
      'select current_period_end from public.subscriptions where id=$1', [eligible],
    )).rows[0].current_period_end;
    const retiredWriterArgs = [eligible, 'synthetic_test', 'blocked-while-off', payer, 'renewal-mandate-en-v1'];
    await rejects(() => asServiceRole(
      'select public.record_subscription_renewal_mandate($1,$2,$3,$4,$5)', retiredWriterArgs),
      /permission denied for function record_subscription_renewal_mandate/i);
    const gateClosed = (await asServiceRole(
      'select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result',
      [eligible, payer, 'synthetic_test', 'renewal-mandate-en-v1', 25000, 'UGX', 'month', eligibleEnd],
    )).rows[0].result;
    assert(gateClosed.kind === 'unavailable' && gateClosed.reason === 'subscriptions_off',
      'the new enrollment path did not preserve the default-off code gate');
    await rejects(() => withSubscriptionsEnabled(() => q(
      'select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8)',
      [eligible, payer, 'synthetic_test', 'renewal-mandate-en-v1', 25000, 'UGX', 'month', eligibleEnd],
    )), /only the trusted mandate-enrollment route may start setup/i);
    await recordMandate(eligible, 'synthetic-reference-eligible-1');

    const consent = (await q(`select provider,consented_by,consent_version,mandate_reference,revoked_at
      from public.subscription_renewal_authorizations where subscription_id=$1`, [eligible])).rows[0];
    assert(consent.provider === 'synthetic_test' && consent.consented_by === payer &&
      consent.consent_version === 'renewal-mandate-en-v1' && consent.revoked_at === null,
      'provider, consent actor/version, and active state were not stored');
    const paidEnd = (await q('select current_period_end from public.subscriptions where id=$1', [eligible])).rows[0].current_period_end;
    const grantUntil = (await q(`select effective_until from public.entitlement_grants
      where source_type='subscription' and source_id=$1 and learner_profile_id=$2`, [eligible, adult])).rows[0].effective_until;
    assert(new Date(grantUntil).getTime() === new Date(paidEnd).getTime() + 168 * 60 * 60 * 1000,
      'the authorized grant does not include exactly 168 hours');
    assert((await q('select public.can_access_course_version($1,$2) allowed', [adult, progressVersion])).rows[0].allowed,
      'the authorized paid-period grant did not provide course access');

    await setPeriodEnd(eligible, "now()-interval '167 hours'");
    assert((await q('select public.can_access_course_version($1,$2) allowed', [adult, progressVersion])).rows[0].allowed,
      'an eligible subscription lost access before the 168-hour boundary');
    const removed = (await asActor(payer,
      'select public.remove_subscription_learner($1,$2) changed', [eligible, child2])).rows[0].changed;
    assert(removed === true, 'a billing member could not remove a learner during eligible grace');
    assert((await q('select public.can_access_course_version($1,$2) allowed', [adult, progressVersion])).rows[0].allowed,
      'removing one learner ended another learner’s eligible grace access');

    await setPeriodEnd(eligible, "now()-interval '168 hours'");
    assert((await q('select public.can_access_course_version($1,$2) allowed', [adult, progressVersion])).rows[0].allowed === false,
      'access continued at or beyond 168 hours');
    const endedGrant = (await q(`select status from public.entitlement_grants
      where source_type='subscription' and source_id=$1 and learner_profile_id=$2`, [eligible, adult])).rows[0];
    assert(endedGrant.status === 'suspended', 'the expired grant was not suspended');
    await asActor(payer, "select public.cancel_subscription($1,'Grace boundary test complete')", [eligible]);

    const cancellable = await activeSubscription();
    await addCourseGrant(cancellable, adult);
    await recordMandate(cancellable, 'synthetic-reference-cancel-1');
    await setPeriodEnd(cancellable, "now()-interval '1 hour'");
    assert((await q('select public.can_access_course_version($1,$2) allowed', [adult, progressVersion])).rows[0].allowed,
      'the cancellable plan did not enter grace before cancellation');
    await asActor(payer, "select public.cancel_subscription($1,'Stop renewal during grace')", [cancellable]);
    assert((await q('select public.can_access_course_version($1,$2) allowed', [adult, progressVersion])).rows[0].allowed === false,
      'cancellation during grace failed to stop access at the paid boundary');
    const revoked = (await q(`select mandate_reference,revocation_reason,consent_version
      from public.subscription_renewal_authorizations where subscription_id=$1`, [cancellable])).rows[0];
    assert(revoked.mandate_reference === null && revoked.revocation_reason === 'subscription_ended' &&
      revoked.consent_version === 'renewal-mandate-en-v1',
      'cancellation did not erase the reference while retaining minimal consent history');

    const optOut = await activeSubscription();
    await addCourseGrant(optOut, adult);
    await recordMandate(optOut, 'synthetic-reference-optout-1');
    await setPeriodEnd(optOut, "now()-interval '1 hour'");
    const withdrew = (await asActor(payer,
      'select public.revoke_subscription_renewal_mandate($1) changed', [optOut])).rows[0].changed;
    assert(withdrew === true, 'the billing manager could not withdraw renewal consent');
    assert((await q('select public.can_access_course_version($1,$2) allowed', [adult, progressVersion])).rows[0].allowed === false,
      'withdrawing renewal consent left grace access open');
    const optedOut = (await q(`select mandate_reference,revocation_reason
      from public.subscription_renewal_authorizations where subscription_id=$1`, [optOut])).rows[0];
    assert(optedOut.mandate_reference === null && optedOut.revocation_reason === 'user_opt_out',
      'opt-out did not clear the mandate reference');
    await asActor(payer, "select public.cancel_subscription($1,'Opt-out test complete')", [optOut]);
  });

  await test('a family member can allocate a child and receives the same bounded plan grants', async () => {
    assert(subscription, 'preceding payment did not establish its premise');
    const allocation=(await asActor(payer,
      'select public.allocate_subscription_learner($1,$2) id',[subscription,child1])).rows[0].id;
    assert(allocation, 'allocation id was not returned');
    const row=(await q(`select learner_profile_id,slot_type from public.family_plan_allocations where id=$1`,[allocation])).rows[0];
    assert(row.learner_profile_id===child1 && row.slot_type==='child');
    const grants=(await q(`select scope_type from public.entitlement_grants
      where learner_profile_id=$1 and source_type='subscription' and source_id=$2`,[child1,subscription])).rows;
    assert(grants.length===2,`child received ${grants.length} plan grants, expected 2`);
  });

  await test('billing members cannot mutate allocation rows outside the audited writers', async () => {
    assert(subscription, 'preceding payment did not establish its premise');
    await rejects(() => asActor(payer,
      "update public.family_plan_allocations set status='released', effective_until=now() where subscription_id=$1 and learner_profile_id=$2",
      [subscription,child1]), /permission denied for table family_plan_allocations/i);
    await rejects(() => asActor(payer,
      'delete from public.family_plan_allocations where subscription_id=$1 and learner_profile_id=$2',
      [subscription,child1]), /permission denied for table family_plan_allocations/i);
    await rejects(() => asActor(payer,
      `insert into public.family_plan_allocations (subscription_id,learner_profile_id,slot_type)
       values ($1,$2,'child')`, [subscription,child2]),
      /permission denied for table family_plan_allocations/i);
  });

  await test('a billing-account member can remove one learner without cancellation authority, and other access and progress stay', async () => {
    assert(subscription, 'preceding payment did not establish its premise');
    await rejects(() => asActor(removalMember,
      "select public.cancel_subscription($1,'A removal member cannot cancel the plan')", [subscription]),
      /you do not have permission to cancel this subscription/i);

    const before=(await q('select status,current_period_end from public.subscriptions where id=$1',[subscription])).rows[0];
    const allocation=(await q(`select id from public.family_plan_allocations
      where subscription_id=$1 and learner_profile_id=$2 and status='active'`,[subscription,child1])).rows[0].id;
    const changed=(await asActor(removalMember,
      'select public.remove_subscription_learner($1,$2) changed',[subscription,child1])).rows[0].changed;
    assert(changed===true, 'the active learner was not removed');

    const after=(await q('select status,current_period_end from public.subscriptions where id=$1',[subscription])).rows[0];
    assert(after.status==='active' &&
      new Date(after.current_period_end).getTime()===new Date(before.current_period_end).getTime(),
      'removing one learner changed the plan status or paid-through date');
    const released=(await q(`select status,effective_from,effective_until
      from public.family_plan_allocations where id=$1`,[allocation])).rows[0];
    assert(released.status==='released' && released.effective_until!==null &&
      new Date(released.effective_until).getTime()>=new Date(released.effective_from).getTime(),
      'the allocation was not released with a valid end time');
    const childGrants=(await q(`select status,revoked_by,revocation_reason from public.entitlement_grants
      where learner_profile_id=$1 and source_type='subscription' and source_id=$2`,[child1,subscription])).rows;
    assert(childGrants.length===2 && childGrants.every(g=>g.status==='revoked' &&
      g.revoked_by===removalMember && g.revocation_reason),
      'only the removed learner’s plan grants should be revoked with a reason and actor');
    const independent=(await q(`select source_type,status,revoked_at from public.entitlement_grants
      where id=$1`,[independentGrantId])).rows[0];
    assert(independent.source_type==='admin_grant' && independent.status==='active' && independent.revoked_at===null,
      'the learner lost access granted by another source');
    const progress=(await q(`select status,progress_percent,last_video_position
      from public.lesson_progress where id=$1`,[progressId])).rows[0];
    assert(progress.status==='in_progress' && Number(progress.progress_percent)===42.5 &&
      progress.last_video_position===13, 'removing the learner changed course progress');
    const adultGrants=(await q(`select status from public.entitlement_grants
      where learner_profile_id=$1 and source_type='subscription' and source_id=$2`,[adult,subscription])).rows;
    assert(adultGrants.length===2 && adultGrants.every(g=>g.status==='active'),
      'removing one learner changed another learner’s grants');
    const entitlementEvents=(await q(`select e.event_type,e.from_status,e.to_status,e.reason,e.performed_by
      from public.entitlement_events e join public.entitlement_grants g on g.id=e.entitlement_grant_id
      where g.learner_profile_id=$1 and g.source_type='subscription' and g.source_id=$2
        and g.status='revoked'`,[child1,subscription])).rows;
    assert(entitlementEvents.length===2 && entitlementEvents.every(e=>e.event_type==='revoked' &&
      e.from_status==='active' && e.to_status==='revoked' && e.reason && e.performed_by===removalMember),
      'the grant revocations did not retain their entitlement-event history');
    const audit=(await q(`select actor,detail from public.governance_audit_events
      where action='subscription.learner_removed' and target_id=$1`,[subscription])).rows;
    assert(audit.length===1 && audit[0].actor===removalMember && audit[0].detail.learner_profile_id===child1 &&
      audit[0].detail.allocation_id===allocation && audit[0].detail.grants_revoked===2,
      'the per-learner removal was not audited with its scoped changes');
    const retry=(await asActor(removalMember,
      'select public.remove_subscription_learner($1,$2) changed',[subscription,child1])).rows[0].changed;
    assert(retry===false, 'repeating removal should be a no-op');
    const auditCount=(await q(`select count(*)::int n from public.governance_audit_events
      where action='subscription.learner_removed' and target_id=$1`,[subscription])).rows[0].n;
    assert(auditCount===1, 'a repeat-safe no-op wrote a duplicate removal audit event');

    // The slot and grants may be created again while the paid plan is active;
    // the prior allocation and revoked grant history remain intact.
    const replacement=(await asActor(payer,
      'select public.allocate_subscription_learner($1,$2) id',[subscription,child1])).rows[0].id;
    assert(replacement && replacement!==allocation, 're-allocation did not create a new slot history row');
    const regranted=(await q(`select status from public.entitlement_grants
      where learner_profile_id=$1 and source_type='subscription' and source_id=$2`,[child1,subscription])).rows;
    assert(regranted.length===4 && regranted.filter(g=>g.status==='active').length===2 &&
      regranted.filter(g=>g.status==='revoked').length===2,
      're-allocation should grant fresh access without erasing revocation history');
  });

  await test('an allocation cannot exceed the child allowance', async () => {
    assert(subscription, 'preceding payment did not establish its premise');
    await rejects(() => asActor(payer,
      'select public.allocate_subscription_learner($1,$2)',[subscription,child2]),
      /allows 1 child slot/i);
    assert((await q('select count(*)::int n from public.family_plan_allocations where subscription_id=$1 and status=\'active\'',[subscription])).rows[0].n===2,
      'failed allocation inserted a row');
  });

  await test('a second overlapping checkout for the same plan is refused', async () => {
    await rejects(() => createOrder(payer,plan), /already has a pending or unexpired subscription/i);
  });

  await test('a stranger cannot use another payer account or allocate its subscription', async () => {
    await rejects(() => createOrder(stranger,plan), /cannot pay from that billing account/i);
    await rejects(() => asActor(stranger,
      'select public.allocate_subscription_learner($1,$2)',[subscription,child2]),
      /not a member of this billing account/i);
    await rejects(() => asActor(stranger,
      'select public.remove_subscription_learner($1,$2)',[subscription,child1]),
      /not a member of this billing account/i);
  });

  await test('cancellation preserves access through the already-paid period', async () => {
    const end=(await q('select current_period_end from public.subscriptions where id=$1',[subscription])).rows[0].current_period_end;
    const changed=(await asActor(payer,
      "select public.cancel_subscription($1,'Household no longer needs this plan') ok",[subscription])).rows[0].ok;
    assert(changed===true);
    const sub=(await q('select status,cancelled_at,current_period_end from public.subscriptions where id=$1',[subscription])).rows[0];
    assert(sub.status==='cancelled' && sub.cancelled_at!==null);
    assert(new Date(sub.current_period_end).getTime()===new Date(end).getTime());
    const grants=(await q(`select status,effective_until from public.entitlement_grants
      where source_type='subscription' and source_id=$1 and status='active'`,[subscription])).rows;
    assert(grants.length===4,'two allocated learners should retain two active grants each');
    assert(grants.every(g=>new Date(g.effective_until).getTime()===new Date(end).getTime()),
      'cancellation must not claw back already-paid access');
  });

  await test('a cancelled plan can still remove one learner before its paid period ends', async () => {
    assert(subscription, 'preceding cancellation did not establish its premise');
    const before=(await q('select status,current_period_end from public.subscriptions where id=$1',[subscription])).rows[0];
    const changed=(await asActor(removalMember,
      'select public.remove_subscription_learner($1,$2) changed',[subscription,child1])).rows[0].changed;
    assert(changed===true, 'the cancelled but paid-through plan did not release the learner');
    const sub=(await q('select status,current_period_end from public.subscriptions where id=$1',[subscription])).rows[0];
    assert(sub.status==='cancelled' && new Date(sub.current_period_end)>new Date() &&
      new Date(sub.current_period_end).getTime()===new Date(before.current_period_end).getTime(),
      'removing a learner changed or ended the cancelled plan’s paid period');
    const child=(await q(`select status from public.entitlement_grants
      where learner_profile_id=$1 and source_type='subscription' and source_id=$2`,[child1,subscription])).rows;
    assert(child.length===4 && child.filter(g=>g.status==='active').length===0 &&
      child.filter(g=>g.status==='revoked').length===4,
      'all and only this learner’s plan grants should be revoked');
    const independent=(await q(`select status,revoked_at from public.entitlement_grants where id=$1`,[independentGrantId])).rows[0];
    assert(independent.status==='active' && independent.revoked_at===null,
      'removing a learner from a cancelled plan revoked access from another source');
    const progress=(await q(`select status,progress_percent,last_video_position
      from public.lesson_progress where id=$1`,[progressId])).rows[0];
    assert(progress.status==='in_progress' && Number(progress.progress_percent)===42.5 &&
      progress.last_video_position===13, 'removing the learner from a cancelled plan changed course progress');
    const adultGrants=(await q(`select status from public.entitlement_grants
      where learner_profile_id=$1 and source_type='subscription' and source_id=$2`,[adult,subscription])).rows;
    assert(adultGrants.length===2 && adultGrants.every(g=>g.status==='active'),
      'the other learner lost paid access when the plan was cancelled');
  });

  await test('cancellation requires a reason and is idempotent', async () => {
    await rejects(() => asActor(payer,
      "select public.cancel_subscription($1,'   ')",[subscription]), /written cancellation reason/i);
    const again=(await asActor(payer,
      "select public.cancel_subscription($1,'Already cancelled') ok",[subscription])).rows[0].ok;
    assert(again===false, 'cancelling twice should be idempotent');
  });

  await test('a pending checkout can be cancelled and a late payment is refused', async () => {
    const second=await makePlan('cancel-pending-plan');
    const result=await createOrder(payer,second);
    const row=result.rows[0];
    const changed=(await asActor(payer,
      "select public.cancel_subscription($1,'Changed my mind before paying') ok",[row.subscription_id])).rows[0].ok;
    assert(changed===true);
    const order=(await q('select status,cancelled_at from public.orders where id=$1',[row.order_id])).rows[0];
    assert(order.status==='cancelled' && order.cancelled_at!==null);
    await rejects(() => q("select public.record_payment_success($1,$2,'manual','SUB-LATE-1',null,'Late receipt')",
      [row.order_id,admin]),/cancelled order cannot be confirmed as paid/i);
    assert((await q('select status from public.subscriptions where id=$1',[row.subscription_id])).rows[0].status==='cancelled');
  });

  await test('a cancelled checkout cannot leave an orphan pending subscription lock', async () => {
    const second=await makePlan('retry-after-cancel');
    const first=(await createOrder(payer,second)).rows[0];
    await asActor(payer,"select public.cancel_subscription($1,'Retry safely')",[first.subscription_id]);
    const retry=(await createOrder(payer,second)).rows[0];
    assert(retry.order_id!==first.order_id && retry.subscription_id!==first.subscription_id,
      'cancellation did not release the pending purchase lock');
  });

  await test('direct authenticated status changes cannot activate a subscription', async () => {
    const second=await makePlan('direct-state-test');
    const pending=(await createOrder(payer,second)).rows[0];
    // Run at owner level to get past the table RLS policy. This proves the
    // database trigger itself, not merely the absence of an UPDATE policy, is
    // the thing forbidding a forged activation.
    await rejects(() => q(
      "update public.subscriptions set status='active',started_at=now(),current_period_start=now(),current_period_end=now()+interval '1 month' where id=$1",
      [pending.subscription_id]), /must use the subscription workflow/i);
    assert((await q('select status from public.subscriptions where id=$1',[pending.subscription_id])).rows[0].status==='pending');
  });

  await test('plan order refuses a price belonging to another version', async () => {
    const second=await makePlan('wrong-price-plan');
    await rejects(() => createOrder(payer,plan,adult,account,second.price),
      /price is not currently available for this plan version/i);
  });

  await test('the status history records pending, payment activation and user cancellation', async () => {
    const rows=(await q('select from_status,to_status,changed_by from public.subscription_history where subscription_id=$1 order by occurred_at',[subscription])).rows;
    assert(rows.map(x=>x.to_status).join(',')==='pending,active,cancelled',
      `history was ${rows.map(x=>x.to_status).join(',')}`);
    assert(rows[0].changed_by===payer && rows[2].changed_by===payer,
      'user-initiated history entries must retain the user actor');
  });

  await test('removal is refused after the paid period ends', async () => {
    assert(subscription, 'preceding checkout did not establish its premise');
    await q('begin');
    try {
      await q("select set_config('app.subscription_writer','on',true)");
      await q(`update public.subscriptions
        set current_period_end=current_period_start where id=$1`, [subscription]);
      await q(`select set_config('request.jwt.claims',$1,true)`, [
        JSON.stringify({ sub: payer, role: 'authenticated' }),
      ]);
      await q('set local role authenticated');
      await rejects(() => q('select public.remove_subscription_learner($1,$2)', [subscription,adult]),
        /that subscription is not paid through/i);
    } finally {
      await q('rollback');
    }
  });
}
