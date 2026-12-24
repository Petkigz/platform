import nodeAssert from 'node:assert/strict';
import { recordSyntheticRenewalMandate } from './subscription_renewal_test_helpers.mjs';

// Local database coverage for the atomic renewal-success writer. Provider
// results below are synthetic fixtures; this suite has no network/provider call.

export async function run(ctx) {
  const { q, test, assert: check, rejects, bootstrapAdmin, newUser, newProfile, committed } = ctx;

  async function asActor(actor, sql, params = []) {
    await q('begin');
    await q("select set_config('request.jwt.claims',$1,true)", [
      JSON.stringify({ sub: actor, role: 'authenticated' }),
    ]);
    await q('set local role authenticated');
    try {
      const result = await q(sql, params);
      await q('commit');
      return result;
    } catch (error) {
      await q('rollback');
      throw error;
    }
  }

  async function asServiceRole(sql, params = []) {
    await q('begin');
    await q("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ role: 'service_role' })]);
    await q('set local role service_role');
    try {
      const result = await q(sql, params);
      await q('commit');
      return result;
    } catch (error) {
      await q('rollback');
      throw error;
    }
  }

  async function setSubscriptionsEnabled(value) {
    await q("select set_config('app.bypassing_code_flag','on',false)");
    try {
      await q("update public.platform_settings set value_text=$1 where key='commerce.subscriptions'", [value]);
    } finally {
      await q("select set_config('app.bypassing_code_flag','',false)");
    }
  }

  async function withSubscriptionsEnabled(fn) {
    const oldValue = (await q(
      "select value_text from public.platform_settings where key='commerce.subscriptions'",
    )).rows[0].value_text;
    await setSubscriptionsEnabled('true');
    try {
      return await fn();
    } finally {
      await setSubscriptionsEnabled(oldValue);
    }
  }

  async function makeFixture(label, periodAge = '25 hours', claimAttempt = true) {
    const suffix = crypto.randomUUID().replaceAll('-', '').slice(0, 10);
    const admin = await bootstrapAdmin(`renewal-settlement-admin-${suffix}@example.com`);
    const payer = await newUser(`renewal-settlement-payer-${suffix}@example.com`);
    await newProfile(payer, 'Renewal settlement payer');
    const learnerId = (await q(`insert into public.learner_profiles
      (display_name,learner_type,age_band,linked_user_id)
      values ('Renewal settlement learner','adult','18+',$1) returning id`, [payer])).rows[0].id;

    const plan = (await asActor(admin,
      'select public.create_plan($1,$2,$3,$4) id',
      [`renewal-settlement-${suffix}`, `Renewal settlement ${label}`, 'Settlement test terms', 'plus'])).rows[0].id;
    const version = (await asActor(admin,
      'select public.create_plan_version($1,$2,$3,$4,$5) id',
      [plan, 1, 1, 'month', 'Renewal settlement test terms'])).rows[0].id;
    await asActor(admin,
      "select public.add_plan_entitlement($1,'feature',null,null,'offline_downloads')", [version]);
    const priceId = (await asActor(admin,
      "select public.set_plan_price($1,25000,'UGX',null) id", [version])).rows[0].id;
    await asActor(admin, 'select public.activate_plan_version($1)', [version]);

    const accountId = (await q(`insert into public.billing_accounts
      (display_name,billing_country,billing_currency,status,created_by)
      values ('Renewal settlement household','UG','UGX','active',$1) returning id`, [payer])).rows[0].id;
    await q(`insert into public.billing_account_memberships
      (billing_account_id,user_id,can_view_invoices,can_manage_payment_methods,
       can_cancel_subscriptions,status,granted_by)
      values ($1,$2,true,true,true,'active',$2)
      on conflict (billing_account_id,user_id) do update
        set can_manage_payment_methods=true,status='active'`, [accountId, payer]);

    const subscriptionId = await committed(async () => {
      await q("select set_config('app.subscription_writer','on',true)");
      const inserted = await q(`insert into public.subscriptions
        (billing_account_id,plan_id,plan_version_id,status,current_period_start,current_period_end)
        values ($1,$2,$3,'active',now()-interval '1 month',now()+interval '30 days')
        returning id,current_period_start,current_period_end`, [accountId, plan, version]);
      const subscription = inserted.rows[0];
      await q(`insert into public.subscription_items(subscription_id,price_id,quantity,status)
        values ($1,$2,1,'active')`, [subscription.id, priceId]);
      await q(`insert into public.family_plan_allocations
        (subscription_id,learner_profile_id,slot_type,effective_from,effective_until,status)
        values ($1,$2,'adult',$3,$4,'active')`, [
        subscription.id, learnerId, subscription.current_period_start, subscription.current_period_end,
      ]);
      await q(`insert into public.entitlement_grants
        (learner_profile_id,scope_type,feature_code,source_type,source_id,status,effective_from,effective_until)
        values ($1,'feature','offline_downloads','subscription',$2,'active',$3,$4)`, [
        learnerId, subscription.id, subscription.current_period_start, subscription.current_period_end,
      ]);
      return subscription.id;
    });

    const mandateReference = `synthetic-renewal-mandate-${suffix}`;
    await recordSyntheticRenewalMandate({ asActor, asServiceRole, withSubscriptionsEnabled }, {
      subscriptionId,
      consentingUserId: payer,
      provider: 'fake_recurring',
      mandateReference,
    });

    // Move the paid boundary into the past and mark this cycle past_due. The
    // existing renewal-grace trigger keeps the synthetic learner grant live.
    await committed(async () => {
      await q("select set_config('app.subscription_writer','on',true)");
      await q(`update public.subscriptions
        set status='past_due',current_period_end=clock_timestamp()-$2::interval
        where id=$1`, [subscriptionId, periodAge]);
    });
    const subscription = (await q(`select current_period_start,current_period_end
      from public.subscriptions where id=$1`, [subscriptionId])).rows[0];

    let idempotencyKey = null;
    if (claimAttempt) {
      const claim = (await withSubscriptionsEnabled(() => asServiceRole(
        `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
        [subscriptionId, subscription.current_period_end, 'fake_recurring', mandateReference,
          25_000, 'UGX', 0, subscription.current_period_end],
      ))).rows[0].result;
      check(claim.kind === 'claimed', `expected one persisted renewal attempt, got ${JSON.stringify(claim)}`);
      idempotencyKey = claim.attempt.idempotencyKey;
    }

    return {
      subscriptionId,
      accountId,
      learnerId,
      priceId,
      mandateReference,
      payerId: payer,
      periodStart: subscription.current_period_start,
      periodEnd: subscription.current_period_end,
      provider: 'fake_recurring',
      attempt: 0,
      idempotencyKey,
      amountMinor: 25_000,
      currencyCode: 'UGX',
      providerReference: `synthetic-provider-capture-reference-${suffix}`,
    };
  }

  const settle = (fixture, overrides = {}) => asServiceRole(
    `select public.settle_subscription_renewal($1,$2,$3,$4,$5,$6,$7,$8) result`,
    [
      fixture.subscriptionId,
      fixture.periodEnd,
      fixture.provider,
      fixture.attempt,
      fixture.idempotencyKey,
      fixture.providerReference,
      fixture.amountMinor,
      fixture.currencyCode,
    ].map((value, index) => overrides[index] ?? value),
  ).then((result) => result.rows[0].result);

  await test('a confirmed provider success settles one renewal order, capture, period and access atomically', async () => {
    const fixture = await makeFixture('success');
    const settled = await settle(fixture);
    nodeAssert.equal(settled.kind, 'settled');
    nodeAssert.equal(typeof settled.orderId, 'string');
    nodeAssert.equal(typeof settled.financialTransactionId, 'string');

    const expected = (await q(`select $1::timestamptz + interval '1 month' as next_end,
        $1::timestamptz + interval '1 month' + interval '168 hours' as access_until`,
    [fixture.periodEnd])).rows[0];
    const subscription = (await q(`select status,current_period_start,current_period_end
      from public.subscriptions where id=$1`, [fixture.subscriptionId])).rows[0];
    nodeAssert.equal(subscription.status, 'active', 'a successful past_due cycle did not return to active');
    nodeAssert.equal(Date.parse(subscription.current_period_start), Date.parse(fixture.periodEnd),
      'the next paid period did not begin at the prior paid-through boundary');
    nodeAssert.equal(Date.parse(subscription.current_period_end), Date.parse(expected.next_end),
      'the term did not advance by the purchased monthly interval');

    const accessUntil = (await q(
      'select public.subscription_access_until($1) access_until', [fixture.subscriptionId],
    )).rows[0].access_until;
    nodeAssert.equal(Date.parse(accessUntil), Date.parse(expected.access_until),
      'renewal did not advance the seven-day eligible access window');
    const allocation = (await q(`select status,effective_until from public.family_plan_allocations
      where subscription_id=$1 and learner_profile_id=$2`,
    [fixture.subscriptionId, fixture.learnerId])).rows[0];
    nodeAssert.equal(allocation.status, 'active');
    nodeAssert.equal(Date.parse(allocation.effective_until), Date.parse(expected.access_until));
    const grant = (await q(`select status,effective_until from public.entitlement_grants
      where source_type='subscription' and source_id=$1 and learner_profile_id=$2`,
    [fixture.subscriptionId, fixture.learnerId])).rows[0];
    nodeAssert.equal(grant.status, 'active');
    nodeAssert.equal(Date.parse(grant.effective_until), Date.parse(expected.access_until));

    const order = (await q(`select id,status,total_minor::text total_minor,currency_code::text currency_code,
        paid_at,payment_evidence
      from public.orders where id=$1`, [settled.orderId])).rows[0];
    nodeAssert.equal(order.status, 'paid');
    nodeAssert.equal(order.total_minor, '25000');
    nodeAssert.equal(order.currency_code.trim(), 'UGX');
    nodeAssert.ok(order.paid_at);
    nodeAssert.ok(order.payment_evidence.startsWith('subscription_renewal:fake_recurring:'));

    const line = (await q(`select plan_version_id,price_id,quantity,unit_price_minor::text unit_price_minor,
        line_total_minor::text line_total_minor,currency_code::text currency_code,item_snapshot
      from public.order_items where order_id=$1`, [settled.orderId])).rows[0];
    nodeAssert.equal(line.quantity, 1);
    nodeAssert.equal(line.unit_price_minor, '25000');
    nodeAssert.equal(line.line_total_minor, '25000');
    nodeAssert.equal(line.currency_code.trim(), 'UGX');
    nodeAssert.equal(line.item_snapshot.kind, 'subscription_renewal');
    nodeAssert.equal(line.item_snapshot.subscription_id, fixture.subscriptionId);
    nodeAssert.equal(line.item_snapshot.attempt, 0);

    const capture = (await q(`select id,order_id,transaction_type,direction,amount_minor::text amount_minor,
        currency_code::text currency_code,provider,provider_reference,status
      from public.financial_transactions where id=$1`, [settled.financialTransactionId])).rows[0];
    nodeAssert.equal(capture.order_id, settled.orderId);
    nodeAssert.equal(capture.transaction_type, 'capture');
    nodeAssert.equal(capture.direction, 'credit');
    nodeAssert.equal(capture.amount_minor, '25000');
    nodeAssert.equal(capture.currency_code.trim(), 'UGX');
    nodeAssert.equal(capture.provider, fixture.provider);
    nodeAssert.equal(capture.provider_reference, fixture.providerReference);
    nodeAssert.equal(capture.status, 'settled');
    nodeAssert.equal((await q(`select count(*)::int n from public.transaction_provider_references
      where financial_transaction_id=$1 and provider=$2 and reference_type='transaction'
        and reference_value=$3`,
    [settled.financialTransactionId, fixture.provider, fixture.providerReference])).rows[0].n, 1);

    const attempt = (await q(`select status,amount_minor::text amount_minor,currency_code::text currency_code,
        provider_reference,settled_order_id,financial_transaction_id,settled_at,resolved_at
      from public.subscription_renewal_attempts
      where subscription_id=$1 and current_period_end=$2 and attempt_number=0`,
    [fixture.subscriptionId, fixture.periodEnd])).rows[0];
    nodeAssert.equal(attempt.status, 'succeeded');
    nodeAssert.equal(attempt.amount_minor, '25000');
    nodeAssert.equal(attempt.currency_code.trim(), 'UGX');
    nodeAssert.equal(attempt.provider_reference, fixture.providerReference);
    nodeAssert.equal(attempt.settled_order_id, settled.orderId);
    nodeAssert.equal(attempt.financial_transaction_id, settled.financialTransactionId);
    nodeAssert.ok(attempt.settled_at && attempt.resolved_at);
    nodeAssert.equal((await q(`select count(*)::int n from public.order_status_history
      where order_id=$1 and from_status='pending_payment' and to_status='paid'`, [settled.orderId])).rows[0].n, 1);

    // The same persisted identity and provider result are idempotent; the
    // cycle, order and capture are not advanced or recreated on replay.
    const replay = await settle(fixture);
    nodeAssert.equal(replay.kind, 'already_settled');
    nodeAssert.equal(replay.orderId, settled.orderId);
    nodeAssert.equal(replay.financialTransactionId, settled.financialTransactionId);
    nodeAssert.equal(Date.parse((await q('select current_period_end from public.subscriptions where id=$1',
      [fixture.subscriptionId])).rows[0].current_period_end), Date.parse(expected.next_end));
    nodeAssert.equal((await q('select count(*)::int n from public.orders where billing_account_id=$1',
      [fixture.accountId])).rows[0].n, 1);
    nodeAssert.equal((await q(`select count(*)::int n from public.financial_transactions
      where billing_account_id=$1 and transaction_type='capture'`, [fixture.accountId])).rows[0].n, 1);
  });

  await test('a success confirmed after mandate withdrawal restores only the newly paid access window', async () => {
    const fixture = await makeFixture('mandate-withdrawal');
    const revoked = (await asActor(fixture.payerId,
      'select public.revoke_subscription_renewal_mandate($1) changed',
      [fixture.subscriptionId])).rows[0].changed;
    nodeAssert.equal(revoked, true);

    const before = (await q(`select s.renewal_eligible,g.status grant_status,
        fpa.status allocation_status
      from public.subscriptions s
      join public.entitlement_grants g on g.source_type='subscription' and g.source_id=s.id
      join public.family_plan_allocations fpa
        on fpa.subscription_id=s.id and fpa.learner_profile_id=g.learner_profile_id
      where s.id=$1`, [fixture.subscriptionId])).rows[0];
    nodeAssert.equal(before.renewal_eligible, false);
    nodeAssert.equal(before.grant_status, 'suspended');
    nodeAssert.equal(before.allocation_status, 'expired');

    const result = await settle(fixture);
    nodeAssert.equal(result.kind, 'settled');
    const expected = (await q("select $1::timestamptz + interval '1 month' next_end",
      [fixture.periodEnd])).rows[0].next_end;
    const subscription = (await q(`select status,renewal_eligible,current_period_end
      from public.subscriptions where id=$1`, [fixture.subscriptionId])).rows[0];
    nodeAssert.equal(subscription.status, 'active');
    nodeAssert.equal(subscription.renewal_eligible, false,
      'a confirmed collection silently restored withdrawn mandate consent');
    nodeAssert.equal(Date.parse(subscription.current_period_end), Date.parse(expected));
    const accessUntil = (await q(
      'select public.subscription_access_until($1) access_until', [fixture.subscriptionId],
    )).rows[0].access_until;
    nodeAssert.equal(Date.parse(accessUntil), Date.parse(expected),
      'withdrawn mandate incorrectly retained the seven-day retry grace');
    const restored = (await q(`select g.status grant_status,g.effective_until,
        fpa.status allocation_status,fpa.effective_until allocation_until
      from public.entitlement_grants g
      join public.family_plan_allocations fpa
        on fpa.subscription_id=g.source_id and fpa.learner_profile_id=g.learner_profile_id
      where g.source_type='subscription' and g.source_id=$1 and g.learner_profile_id=$2`,
    [fixture.subscriptionId, fixture.learnerId])).rows[0];
    nodeAssert.equal(restored.grant_status, 'active');
    nodeAssert.equal(restored.allocation_status, 'active');
    nodeAssert.equal(Date.parse(restored.effective_until), Date.parse(expected));
    nodeAssert.equal(Date.parse(restored.allocation_until), Date.parse(expected));
  });

  await test('a captured in-flight renewal after cancellation is recorded without restoring auto-renewal', async () => {
    const fixture = await makeFixture('cancelled-inflight');
    nodeAssert.equal((await asActor(fixture.payerId,
      "select public.cancel_subscription($1,'Cancel while the claimed renewal is in flight') changed",
      [fixture.subscriptionId])).rows[0].changed, true);

    const page = (await asServiceRole(
      'select public.load_due_subscription_renewal_cycles($1,100,null,null) page',
      [new Date().toISOString()],
    )).rows[0].page;
    const cancelledCycle = page.cycles.find((row) => row.subscriptionId === fixture.subscriptionId);
    nodeAssert.ok(cancelledCycle, 'the worker could not reconcile a claimed attempt after cancellation');
    nodeAssert.equal(cancelledCycle.status, 'cancelled');
    nodeAssert.equal(cancelledCycle.attempts[0].status, 'pending');
    nodeAssert.equal(cancelledCycle.authorization.revokedAt !== null, true,
      'cancellation did not revoke the current mandate before reconciliation');
    const revocationFollowup = (await q(`select provider,mandate_reference,reason_code,status
      from public.subscription_renewal_mandate_revocation_followups
      where subscription_id=$1 and source_type='authorization'`, [fixture.subscriptionId])).rows[0];
    nodeAssert.equal(revocationFollowup.provider, fixture.provider);
    nodeAssert.equal(revocationFollowup.mandate_reference, fixture.mandateReference,
      'cancellation discarded the only private reference needed to revoke provider authority');
    nodeAssert.equal(revocationFollowup.reason_code, 'subscription_ended');
    nodeAssert.equal(revocationFollowup.status, 'queued');

    const result = await settle(fixture);
    nodeAssert.equal(result.kind, 'settled', 'a real provider success was discarded as stale after cancellation');
    const expectedEnd = (await q("select $1::timestamptz + interval '1 month' next_end",
      [fixture.periodEnd])).rows[0].next_end;
    const subscription = (await q(`select status,cancelled_at,renewal_eligible,current_period_end
      from public.subscriptions where id=$1`, [fixture.subscriptionId])).rows[0];
    nodeAssert.equal(subscription.status, 'cancelled', 'settlement silently undid the user cancellation');
    nodeAssert.ok(subscription.cancelled_at, 'the cancellation timestamp was lost');
    nodeAssert.equal(subscription.renewal_eligible, false, 'settlement restored revoked mandate consent');
    nodeAssert.equal(Date.parse(subscription.current_period_end), Date.parse(expectedEnd),
      'the already-collected paid term was not honored');
    nodeAssert.equal(Date.parse((await q(
      'select public.subscription_access_until($1) access_until', [fixture.subscriptionId],
    )).rows[0].access_until), Date.parse(expectedEnd),
    'a cancelled subscription received another unpaid grace window');
    const grant = (await q(`select status,effective_until from public.entitlement_grants
      where source_type='subscription' and source_id=$1 and learner_profile_id=$2`,
    [fixture.subscriptionId, fixture.learnerId])).rows[0];
    nodeAssert.equal(grant.status, 'active');
    nodeAssert.equal(Date.parse(grant.effective_until), Date.parse(expectedEnd));

    const replay = await settle(fixture);
    nodeAssert.equal(replay.kind, 'already_settled');
    nodeAssert.equal(replay.orderId, result.orderId);
  });

  await test('account closure revokes authority and queues a late open-enrollment callback', async () => {
    const fixture = await makeFixture('account-closure');
    const pinned = (await q(`select plan_id,plan_version_id from public.subscriptions where id=$1`,
      [fixture.subscriptionId])).rows[0];
    const enrollmentSubscriptionId = await committed(async () => {
      await q("select set_config('app.subscription_writer','on',true)");
      const inserted = await q(`insert into public.subscriptions
        (billing_account_id,plan_id,plan_version_id,status,current_period_start,current_period_end)
        values ($1,$2,$3,'active',clock_timestamp(),clock_timestamp()+interval '30 days')
        returning id,current_period_end`, [fixture.accountId, pinned.plan_id, pinned.plan_version_id]);
      await q(`insert into public.subscription_items(subscription_id,price_id,quantity,status)
        values ($1,$2,1,'active')`, [inserted.rows[0].id, fixture.priceId]);
      return inserted.rows[0];
    });
    const openEnrollment = (await withSubscriptionsEnabled(() => asServiceRole(
      'select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result',
      [enrollmentSubscriptionId.id, fixture.payerId, fixture.provider, 'renewal-mandate-en-v1',
        25000, 'UGX', 'month', enrollmentSubscriptionId.current_period_end],
    ))).rows[0].result;
    nodeAssert.equal(openEnrollment.kind, 'started');

    await asActor(fixture.payerId,
      'select public.erase_my_account($1)', ['Renewal settlement payer']);

    const closedStart = (await withSubscriptionsEnabled(() => asServiceRole(
      'select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result',
      [enrollmentSubscriptionId.id, fixture.payerId, fixture.provider, 'renewal-mandate-en-v1',
        25000, 'UGX', 'month', enrollmentSubscriptionId.current_period_end],
    ))).rows[0].result;
    nodeAssert.deepEqual(closedStart, { kind: 'unavailable', reason: 'not_available' },
      'a closed payer must not start a new mandate enrollment');
    nodeAssert.equal((await withSubscriptionsEnabled(() => asServiceRole(
      'select public.complete_subscription_renewal_mandate_enrollment($1,$2,$3,$4) result',
      [openEnrollment.enrollmentId, fixture.payerId, 'late-closed-account-enrollment',
        'late-closed-account-mandate'],
    ))).rows[0].result, 'stale', 'a late provider success after account closure must not become authority');
    const closedEnrollmentFollowup = (await q(`select mandate_reference,reason_code,status
      from public.subscription_renewal_mandate_revocation_followups
      where source_type='enrollment' and source_id=$1`, [openEnrollment.enrollmentId])).rows[0];
    nodeAssert.deepEqual(closedEnrollmentFollowup, {
      mandate_reference: 'late-closed-account-mandate',
      reason_code: 'enrollment_stale',
      status: 'queued',
    });

    const authorization = (await q(`select mandate_reference,revoked_at,revocation_reason
      from public.subscription_renewal_authorizations where subscription_id=$1`,
    [fixture.subscriptionId])).rows[0];
    nodeAssert.equal(authorization.mandate_reference, null, 'account closure retained the provider reference');
    nodeAssert.ok(authorization.revoked_at);
    nodeAssert.equal(authorization.revocation_reason, 'account_closed');
    const followup = (await q(`select provider,mandate_reference,reason_code,status
      from public.subscription_renewal_mandate_revocation_followups
      where subscription_id=$1 and source_type='authorization'`, [fixture.subscriptionId])).rows[0];
    nodeAssert.equal(followup.provider, fixture.provider);
    nodeAssert.equal(followup.mandate_reference, fixture.mandateReference,
      'account erasure discarded the only private reference needed for provider revocation');
    nodeAssert.equal(followup.reason_code, 'account_closed');
    nodeAssert.equal(followup.status, 'queued');
    nodeAssert.equal((await q('select renewal_eligible from public.subscriptions where id=$1',
      [fixture.subscriptionId])).rows[0].renewal_eligible, false);

    nodeAssert.equal((await asServiceRole(
      'select public.record_subscription_renewal_attempt_outcome($1,$2,$3,$4,$5,$6,$7,$8) result',
      [fixture.subscriptionId, fixture.periodEnd, fixture.provider, fixture.attempt,
        fixture.idempotencyKey, 'failed', fixture.providerReference, 'declined'],
    )).rows[0].result, 'updated');
    const retryDue = (await q("select $1::timestamptz + interval '24 hours' due_at",
      [fixture.periodEnd])).rows[0].due_at;
    const retry = (await withSubscriptionsEnabled(() => asServiceRole(
      'select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result',
      [fixture.subscriptionId, fixture.periodEnd, fixture.provider, fixture.mandateReference,
        fixture.amountMinor, fixture.currencyCode, 1, retryDue],
    ))).rows[0].result;
    nodeAssert.deepEqual(retry, { kind: 'ineligible', reason: 'renewal_not_eligible' });
    nodeAssert.equal((await q(`select count(*)::int n from public.subscription_renewal_attempts
      where subscription_id=$1 and current_period_end=$2`, [fixture.subscriptionId, fixture.periodEnd])).rows[0].n, 1,
    'account closure left room for a subsequent renewal charge');
  });

  await test('mismatched identity, reference, amount or currency cannot partially settle a cycle', async () => {
    const fixture = await makeFixture('reject-mismatches');
    nodeAssert.equal((await asServiceRole(
      `select public.record_subscription_renewal_attempt_outcome($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [fixture.subscriptionId, fixture.periodEnd, fixture.provider, fixture.attempt,
        fixture.idempotencyKey, 'pending', fixture.providerReference, null],
    )).rows[0].result, 'updated');

    for (const [label, override] of [
      ['cycle', { 1: new Date(Date.parse(fixture.periodEnd) + 60_000).toISOString() }],
      ['provider', { 2: 'another_recurring_provider' }],
      ['attempt', { 3: 1 }],
      ['idempotency key', { 4: 'not-the-persisted-key' }],
    ]) {
      const result = await settle(fixture, override);
      nodeAssert.equal(result.kind, 'stale', `${label} mismatch settled or mutated the cycle`);
    }

    await rejects(() => settle(fixture, { 6: fixture.amountMinor - 1 }),
      /provider-confirmed amount does not match the persisted attempt amount and currency/i);
    await rejects(() => settle(fixture, { 7: 'KES' }),
      /provider-confirmed amount does not match the persisted attempt amount and currency/i);
    await rejects(() => settle(fixture, { 5: 'different-reference' }),
      /provider reference does not match the persisted attempt reference/i);

    const orderCount = (await q('select count(*)::int n from public.orders where billing_account_id=$1',
      [fixture.accountId])).rows[0].n;
    const captureCount = (await q(`select count(*)::int n from public.financial_transactions
      where billing_account_id=$1 and transaction_type='capture'`, [fixture.accountId])).rows[0].n;
    nodeAssert.equal(orderCount, 0, 'a rejected success left a renewal order behind');
    nodeAssert.equal(captureCount, 0, 'a rejected success left a capture behind');
    const attempt = (await q(`select status,provider_reference,settled_order_id,financial_transaction_id
      from public.subscription_renewal_attempts where subscription_id=$1 and current_period_end=$2`,
    [fixture.subscriptionId, fixture.periodEnd])).rows[0];
    nodeAssert.equal(attempt.status, 'pending');
    nodeAssert.equal(attempt.provider_reference, fixture.providerReference);
    nodeAssert.equal(attempt.settled_order_id, null);
    nodeAssert.equal(attempt.financial_transaction_id, null);
    const subscription = (await q('select status,current_period_end from public.subscriptions where id=$1',
      [fixture.subscriptionId])).rows[0];
    nodeAssert.equal(subscription.status, 'past_due');
    nodeAssert.equal(Date.parse(subscription.current_period_end), Date.parse(fixture.periodEnd));
  });

  await test('a confirmed failure is terminal and cannot be converted into a successful renewal', async () => {
    const fixture = await makeFixture('terminal-failure');
    nodeAssert.equal((await asServiceRole(
      `select public.record_subscription_renewal_attempt_outcome($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [fixture.subscriptionId, fixture.periodEnd, fixture.provider, fixture.attempt,
        fixture.idempotencyKey, 'failed', fixture.providerReference, 'declined'],
    )).rows[0].result, 'updated');
    const result = await settle(fixture);
    nodeAssert.equal(result.kind, 'stale');
    nodeAssert.equal((await q('select count(*)::int n from public.orders where billing_account_id=$1',
      [fixture.accountId])).rows[0].n, 0);
    nodeAssert.equal((await q(`select count(*)::int n from public.financial_transactions
      where billing_account_id=$1 and transaction_type='capture'`, [fixture.accountId])).rows[0].n, 0);
    const currentPeriodEnd = (await q('select current_period_end from public.subscriptions where id=$1',
      [fixture.subscriptionId])).rows[0].current_period_end;
    nodeAssert.equal(Date.parse(currentPeriodEnd), Date.parse(fixture.periodEnd));
  });

  await test('the service-only worker loader returns the current due cycle and its persisted retry state', async () => {
    const fixture = await makeFixture('worker-loader');
    const page = (await asServiceRole(
      'select public.load_due_subscription_renewal_cycles($1,100,null,null) page',
      [new Date().toISOString()],
    )).rows[0].page;
    const cycle = page.cycles.find((row) => row.subscriptionId === fixture.subscriptionId);
    nodeAssert.ok(cycle, 'the due, consented cycle was not paged to the worker');
    nodeAssert.equal(cycle.status, 'past_due');
    nodeAssert.equal(cycle.amountMinor, '25000');
    nodeAssert.equal(cycle.currency, 'UGX');
    nodeAssert.equal(cycle.authorization.providerId, fixture.provider);
    nodeAssert.equal(cycle.authorization.mandateReference, fixture.mandateReference);
    nodeAssert.equal(cycle.attempts.length, 1);
    nodeAssert.equal(cycle.attempts[0].attempt, 0);
    nodeAssert.equal(cycle.attempts[0].status, 'pending');
    nodeAssert.equal(cycle.subscriptionsEnabled, false,
      'the local-only test unexpectedly enabled the subscription code gate');

    const extraItemId = (await q(`insert into public.subscription_items
      (subscription_id,price_id,quantity,status) values ($1,$2,1,'active') returning id`,
    [fixture.subscriptionId, fixture.priceId])).rows[0].id;
    const malformedSnapshot = (await asServiceRole(
      'select public.load_due_subscription_renewal_cycles($1,100,null,null) page',
      [new Date().toISOString()],
    )).rows[0].page.cycles.find((row) => row.subscriptionId === fixture.subscriptionId);
    nodeAssert.equal(malformedSnapshot.amountMinor, null,
      'the due-cycle loader trusted one price despite multiple active subscription items');
    nodeAssert.equal(malformedSnapshot.currency, null);
    await q('delete from public.subscription_items where id=$1', [extraItemId]);

    const firstPage = (await asServiceRole(
      'select public.load_due_subscription_renewal_cycles($1,1,null,null) page',
      [new Date().toISOString()],
    )).rows[0].page;
    nodeAssert.equal(firstPage.cycles.length, 1, 'the one-row page exceeded its requested bound');
    nodeAssert.ok(firstPage.nextCursor, 'the loader omitted a cursor while more due cycles exist');
    const nextPage = (await asServiceRole(
      'select public.load_due_subscription_renewal_cycles($1,1,$2,$3) page',
      [new Date().toISOString(), firstPage.nextCursor.currentPeriodEnd, firstPage.nextCursor.subscriptionId],
    )).rows[0].page;
    nodeAssert.equal(nextPage.cycles.length, 1, 'the next keyset page did not return its next cycle');
    nodeAssert.notEqual(nextPage.cycles[0].subscriptionId, firstPage.cycles[0].subscriptionId,
      'the keyset cursor repeated the prior cycle');
  });

  await test('the suspension writer waits until 168 hours, then expires access idempotently', async () => {
    async function failAttempt(fixture) {
      if (fixture.idempotencyKey === null) {
        // Build a historical terminal attempt without invoking the claim RPC:
        // this fixture is already beyond the boundary where claims are allowed.
        const authorizationId = (await q(`select id
          from public.subscription_renewal_authorizations
          where subscription_id=$1 and revoked_at is null`, [fixture.subscriptionId])).rows[0].id;
        fixture.idempotencyKey = `renewal-test-${crypto.randomUUID()}`;
        await q(`insert into public.subscription_renewal_attempts
          (subscription_id,current_period_end,authorization_id,provider,attempt_number,
           amount_minor,currency_code,idempotency_key,status,safe_error_code,resolved_at)
          values ($1,$2,$3,$4,$5,$6,$7,$8,'failed','declined',clock_timestamp())`,
        [fixture.subscriptionId, fixture.periodEnd, authorizationId, fixture.provider,
          fixture.attempt, fixture.amountMinor, fixture.currencyCode, fixture.idempotencyKey]);
        return;
      }
      nodeAssert.equal((await asServiceRole(
        `select public.record_subscription_renewal_attempt_outcome($1,$2,$3,$4,$5,$6,$7,$8) result`,
        [fixture.subscriptionId, fixture.periodEnd, fixture.provider, fixture.attempt,
          fixture.idempotencyKey, 'failed', fixture.providerReference, 'declined'],
      )).rows[0].result, 'updated');
    }
    async function suspend(fixture) {
      const periodEnd = fixture.periodEnd instanceof Date
        ? fixture.periodEnd.toISOString()
        : fixture.periodEnd;
      const at = new Date(Date.parse(periodEnd) + 168 * 60 * 60 * 1000).toISOString();
      const drift = (await q(`select extract(epoch from
        ($1::timestamptz - ($2::timestamptz + interval '168 hours'))) seconds`,
      [at, periodEnd])).rows[0].seconds;
      nodeAssert.ok(Math.abs(Number(drift)) <= 0.001,
        `JavaScript boundary precision drift: ${drift} seconds`);
      return (await asServiceRole(
        'select public.suspend_subscription_renewal_cycle($1,$2,$3) result',
        [fixture.subscriptionId, periodEnd, at],
      )).rows[0].result;
    }

    const early = await makeFixture('worker-suspension-early');
    await failAttempt(early);
    nodeAssert.equal(await suspend(early), 'stale', 'access was suspended before the retry grace ended');
    nodeAssert.equal((await q(`select status from public.entitlement_grants
      where source_type='subscription' and source_id=$1`, [early.subscriptionId])).rows[0].status, 'active');

    const due = await makeFixture('worker-suspension-due', '8 days', false);
    await failAttempt(due);
    nodeAssert.equal(await suspend(due), 'suspended');
    nodeAssert.equal((await q(`select status from public.entitlement_grants
      where source_type='subscription' and source_id=$1`, [due.subscriptionId])).rows[0].status, 'suspended');
    nodeAssert.equal((await q(`select status from public.family_plan_allocations
      where subscription_id=$1`, [due.subscriptionId])).rows[0].status, 'expired');
    nodeAssert.equal(await suspend(due), 'already_suspended', 'replay wrote a duplicate suspension');
  });

  await test('suspension projects against wall-clock time when a transaction crosses the grace boundary', async () => {
    const fixture = await makeFixture('worker-suspension-transaction-boundary');
    let periodEnd;
    let suspendedAt;
    let outcome;

    await q('begin');
    try {
      // Update/read as the database owner, then assume the worker role only for
      // the restricted expiry RPC. The transaction start remains before grace.
      await q("select set_config('app.subscription_writer','on',true)");
      await q(`update public.subscriptions
        set current_period_end=clock_timestamp()-interval '168 hours'+interval '500 milliseconds'
        where id=$1`, [fixture.subscriptionId]);
      const boundary = (await q(`select current_period_end::text period_end,
          (current_period_end+interval '168 hours')::text suspended_at
        from public.subscriptions where id=$1`, [fixture.subscriptionId])).rows[0];
      periodEnd = boundary.period_end;
      suspendedAt = boundary.suspended_at;

      // Keep the transaction open until the database wall clock passes the
      // boundary. now() remains the pre-boundary transaction timestamp.
      await new Promise((resolve) => setTimeout(resolve, 750));
      await q("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ role: 'service_role' })]);
      await q('set local role service_role');
      outcome = (await q(
        'select public.suspend_subscription_renewal_cycle($1,$2,$3) result',
        [fixture.subscriptionId, periodEnd, suspendedAt],
      )).rows[0].result;
      await q('commit');
    } catch (error) {
      await q('rollback');
      throw error;
    }

    nodeAssert.equal(outcome, 'suspended');
    nodeAssert.equal((await q(`select status from public.entitlement_grants
      where source_type='subscription' and source_id=$1`, [fixture.subscriptionId])).rows[0].status, 'suspended',
    'the audit completed without suspending a grant at the boundary');
    nodeAssert.equal((await q(`select status from public.family_plan_allocations
      where subscription_id=$1`, [fixture.subscriptionId])).rows[0].status, 'expired',
    'the audit completed without expiring its allocation at the boundary');
  });
}
