import nodeAssert from 'node:assert/strict';

// Payer-consented mandate enrollment and private, per-attempt operations.
// Every provider identifier/reference below is synthetic; no provider is called.

export async function run(ctx) {
  const { q, test, assert, rejects, bootstrapAdmin, newUser, newProfile, grantRole, committed } = ctx;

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
    const before = (await q(
      "select value_text from public.platform_settings where key='commerce.subscriptions'",
    )).rows[0].value_text;
    await setSubscriptionsEnabled('true');
    try { return await fn(); }
    finally { await setSubscriptionsEnabled(before); }
  }

  const admin = await bootstrapAdmin('renewal-mandate-admin@example.com');
  const finance = await newUser('renewal-mandate-finance@example.com');
  await newProfile(finance, 'Renewal finance');
  await committed(() => grantRole(finance, 'finance_admin', admin));
  const payer = await newUser('renewal-mandate-payer@example.com');
  await newProfile(payer, 'Renewal payer');
  const stranger = await newUser('renewal-mandate-stranger@example.com');
  await newProfile(stranger, 'Renewal stranger');
  const otherPayer = await newUser('renewal-mandate-other-payer@example.com');
  await newProfile(otherPayer, 'Renewal other payer');

  const plan = (await asActor(admin,
    'select public.create_plan($1,$2,$3,$4) id',
    [`renewal-mandate-${crypto.randomUUID().slice(0, 8)}`, 'Mandate flow plan', 'Terms', 'plus'])).rows[0].id;
  const version = (await asActor(admin,
    'select public.create_plan_version($1,$2,$3,$4,$5) id',
    [plan, 1, 1, 'month', 'Mandate test terms'])).rows[0].id;
  await asActor(admin,
    "select public.add_plan_entitlement($1,'feature',null,null,'offline_downloads')", [version]);
  const priceId = (await asActor(admin,
    "select public.set_plan_price($1,25000,'UGX',null) id", [version])).rows[0].id;
  await asActor(admin, 'select public.activate_plan_version($1)', [version]);
  const accountId = (await q(`insert into public.billing_accounts
    (display_name,billing_country,billing_currency,status,created_by)
    values ('Renewal mandate household','UG','UGX','active',$1) returning id`, [payer])).rows[0].id;
  // The account-creator trigger grants the payer full billing authority.
  await q(`insert into public.billing_account_memberships
    (billing_account_id,user_id,can_view_invoices,can_manage_payment_methods,
     can_cancel_subscriptions,status,granted_by)
    values ($1,$2,true,false,false,'active',$3),
           ($1,$4,true,true,false,'active',$3)`, [accountId, stranger, payer, otherPayer]);

  async function newSubscription() {
    return committed(async () => {
      await q("select set_config('app.subscription_writer','on',true)");
      const sub = (await q(`insert into public.subscriptions
        (billing_account_id,plan_id,plan_version_id,status,current_period_start,current_period_end)
        values ($1,$2,$3,'active',now()-interval '10 days',now()+interval '30 days') returning id`,
      [accountId, plan, version])).rows[0].id;
      await q(`insert into public.subscription_items(subscription_id,price_id,quantity,status)
        values ($1,$2,1,'active')`, [sub, priceId]);
      return sub;
    });
  }

  const subscriptionId = await newSubscription();
  const secondSubscriptionId = await newSubscription();
  const periodEnd = (await q('select current_period_end from public.subscriptions where id=$1', [subscriptionId])).rows[0].current_period_end;
  const secondPeriodEnd = (await q('select current_period_end from public.subscriptions where id=$1', [secondSubscriptionId])).rows[0].current_period_end;
  const subscriptionsGateBefore = (await q(
    "select value_text from public.platform_settings where key='commerce.subscriptions'",
  )).rows[0].value_text;

  try {
    await test('the payer offer is exact and scoped to the payment-method manager', async () => {
      await withSubscriptionsEnabled(async () => {
        const offer = (await asActor(payer,
          'select public.my_subscription_renewal_offer($1) result', [subscriptionId])).rows[0].result;
        nodeAssert.equal(offer.kind, 'offer');
        nodeAssert.equal(offer.subscriptionId, subscriptionId);
        nodeAssert.equal(offer.amountMinor, '25000');
        nodeAssert.equal(offer.currency, 'UGX');
        nodeAssert.equal(offer.interval, 'month');
        nodeAssert.equal(new Date(offer.firstAttemptAt).toISOString(), new Date(periodEnd).toISOString());

        const denied = (await asActor(stranger,
          'select public.my_subscription_renewal_offer($1) result', [subscriptionId])).rows[0].result;
        nodeAssert.deepEqual(denied, { kind: 'unavailable', reason: 'not_available' });
        const missing = (await asActor(payer,
          'select public.my_subscription_renewal_offer($1) result', [crypto.randomUUID()])).rows[0].result;
        nodeAssert.deepEqual(missing, { kind: 'unavailable', reason: 'not_available' });
      });
    });

    await test('a mandate requires the explicit session, exact displayed snapshot and provider-confirmed enrollment', async () => {
      await withSubscriptionsEnabled(async () => {
        const wrongTerms = (await asServiceRole(
          `select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result`,
          [subscriptionId, payer, 'fake_recurring', 'renewal-mandate-en-v1', 25001, 'UGX', 'month', periodEnd],
        )).rows[0].result;
        nodeAssert.deepEqual(wrongTerms, { kind: 'stale' });

        const wrongPayer = (await asServiceRole(
          `select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result`,
          [subscriptionId, stranger, 'fake_recurring', 'renewal-mandate-en-v1', 25000, 'UGX', 'month', periodEnd],
        )).rows[0].result;
        nodeAssert.deepEqual(wrongPayer, { kind: 'unavailable', reason: 'not_available' });

        await rejects(() => asActor(payer,
          `select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8)`,
          [subscriptionId, payer, 'fake_recurring', 'renewal-mandate-en-v1', 25000, 'UGX', 'month', periodEnd]),
        /permission denied for function start_subscription_renewal_enrollment/i);

        const started = (await asServiceRole(
          `select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result`,
          [subscriptionId, payer, 'fake_recurring', 'renewal-mandate-en-v1', 25000, 'UGX', 'month', periodEnd],
        )).rows[0].result;
        nodeAssert.equal(started.kind, 'started');
        nodeAssert.equal(started.status, 'starting');
        nodeAssert.equal(started.providerId, 'fake_recurring');
        const enrollmentId = started.enrollmentId;
        const persisted = (await asServiceRole(
          'select public.read_subscription_renewal_enrollment($1,$2) result', [enrollmentId, payer],
        )).rows[0].result;
        nodeAssert.equal(persisted.consentVersion, 'renewal-mandate-en-v1');
        nodeAssert.equal(persisted.providerEnrollmentReference, null);
        nodeAssert.equal(persisted.amountMinor, '25000');
        nodeAssert.equal(persisted.currency, 'UGX');
        nodeAssert.equal(persisted.interval, 'month');
        nodeAssert.equal(new Date(persisted.consentedAt).toISOString() <= new Date().toISOString(), true);
        const payerOffer = (await asActor(payer,
          'select public.my_subscription_renewal_offer($1) result', [subscriptionId])).rows[0].result;
        nodeAssert.equal(payerOffer.kind, 'enrollment_in_progress');
        nodeAssert.equal(payerOffer.enrollmentId, enrollmentId);
        nodeAssert.equal(payerOffer.status, 'starting');
        const otherManagerOffer = (await asActor(otherPayer,
          'select public.my_subscription_renewal_offer($1) result', [subscriptionId])).rows[0].result;
        nodeAssert.equal(otherManagerOffer.kind, 'offer');
        const competingStart = (await asServiceRole(
          'select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result',
          [subscriptionId, otherPayer, 'fake_recurring', 'renewal-mandate-en-v1',
            otherManagerOffer.amountMinor, otherManagerOffer.currency,
            otherManagerOffer.interval, otherManagerOffer.firstAttemptAt],
        )).rows[0].result;
        nodeAssert.deepEqual(competingStart, { kind: 'enrollment_in_progress' },
          'another payer must not receive the original enrollment id or status');
        nodeAssert.equal((await asServiceRole(
          'select public.read_subscription_renewal_enrollment($1,$2) result', [enrollmentId, otherPayer],
        )).rows[0].result, null, 'another payer must not read the original enrollment details');

        const replay = (await asServiceRole(
          `select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result`,
          [subscriptionId, payer, 'fake_recurring', 'renewal-mandate-en-v1', 25000, 'UGX', 'month', periodEnd],
        )).rows[0].result;
        nodeAssert.equal(replay.kind, 'already_open');
        nodeAssert.equal(replay.enrollmentId, enrollmentId);
        nodeAssert.equal(replay.consentedAt, started.consentedAt);

        await rejects(() => asServiceRole(
          'select public.record_subscription_renewal_mandate($1,$2,$3,$4,$5)',
          [subscriptionId, 'fake_recurring', 'legacy-bypass-reference', payer, 'legacy-consent'],
        ), /permission denied/i);

        const completed = (await asServiceRole(
          'select public.complete_subscription_renewal_mandate_enrollment($1,$2,$3,$4) result',
          [enrollmentId, payer, 'fake-enrollment-reference', 'fake-opaque-mandate'],
        )).rows[0].result;
        nodeAssert.equal(completed, 'completed');
        const auth = (await q(`select provider,mandate_reference,consented_by,consent_version,enrollment_session_id
          from public.subscription_renewal_authorizations where subscription_id=$1 and revoked_at is null`,
        [subscriptionId])).rows[0];
        nodeAssert.equal(auth.provider, 'fake_recurring');
        nodeAssert.equal(auth.mandate_reference, 'fake-opaque-mandate');
        nodeAssert.equal(auth.consented_by, payer);
        nodeAssert.equal(auth.consent_version, 'renewal-mandate-en-v1');
        nodeAssert.equal(auth.enrollment_session_id, enrollmentId);
        nodeAssert.equal((await q('select renewal_eligible from public.subscriptions where id=$1', [subscriptionId])).rows[0].renewal_eligible, true);

        const replayComplete = (await asServiceRole(
          'select public.complete_subscription_renewal_mandate_enrollment($1,$2,$3,$4) result',
          [enrollmentId, payer, 'fake-enrollment-reference', 'fake-opaque-mandate'],
        )).rows[0].result;
        nodeAssert.equal(replayComplete, 'already_completed');
      });
    });

    await test('mandate completion fails closed when pinned price terms change during provider setup', async () => {
      await withSubscriptionsEnabled(async () => {
        const changedSubscriptionId = await newSubscription();
        const changedPeriodEnd = (await q(
          'select current_period_end from public.subscriptions where id=$1', [changedSubscriptionId],
        )).rows[0].current_period_end;
        const started = (await asServiceRole(
          'select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result',
          [changedSubscriptionId, payer, 'fake_recurring', 'renewal-mandate-en-v1', 25000, 'UGX', 'month', changedPeriodEnd],
        )).rows[0].result;
        nodeAssert.equal(started.kind, 'started');

        const changedVersion = (await asActor(admin,
          'select public.create_plan_version($1,$2,$3,$4,$5) id',
          [plan, 1, 1, 'month', 'Changed renewal terms'],
        )).rows[0].id;
        await asActor(admin,
          "select public.add_plan_entitlement($1,'feature',null,null,'offline_downloads')", [changedVersion]);
        const changedPriceId = (await asActor(admin,
          "select public.set_plan_price($1,30000,'UGX',null) id", [changedVersion])).rows[0].id;
        await asActor(admin, 'select public.activate_plan_version($1)', [changedVersion]);
        await committed(async () => {
          await q("select set_config('app.subscription_writer','on',true)");
          await q('update public.subscriptions set plan_version_id=$2 where id=$1',
            [changedSubscriptionId, changedVersion]);
          await q(`update public.subscription_items set price_id=$2
            where subscription_id=$1 and status='active'`, [changedSubscriptionId, changedPriceId]);
        });

        const completed = (await asServiceRole(
          'select public.complete_subscription_renewal_mandate_enrollment($1,$2,$3,$4) result',
          [started.enrollmentId, payer, 'late-terms-change-enrollment', 'late-terms-change-mandate'],
        )).rows[0].result;
        nodeAssert.equal(completed, 'terms_changed');
        const session = (await asServiceRole(
          'select public.read_subscription_renewal_enrollment($1,$2) result', [started.enrollmentId, payer],
        )).rows[0].result;
        nodeAssert.equal(session.status, 'cancelled');
        nodeAssert.equal(session.safeErrorCode, 'terms_changed');
        const termsFollowup = (await q(`select mandate_reference,reason_code,status
          from public.subscription_renewal_mandate_revocation_followups
          where source_type='enrollment' and source_id=$1`, [started.enrollmentId])).rows[0];
        nodeAssert.deepEqual(termsFollowup, {
          mandate_reference: 'late-terms-change-mandate',
          reason_code: 'terms_changed',
          status: 'queued',
        }, 'a rejected provider mandate must be durable in the same transaction as the decision');
        nodeAssert.equal((await q(`select count(*)::int n from public.subscription_renewal_authorizations
          where subscription_id=$1`, [changedSubscriptionId])).rows[0].n, 0);
      });
    });

    await test('cancelling a subscription closes a pending enrollment and prevents mandate completion', async () => {
      await withSubscriptionsEnabled(async () => {
        const result = (await asServiceRole(
          `select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result`,
          [secondSubscriptionId, payer, 'fake_recurring', 'renewal-mandate-en-v1', 25000, 'UGX', 'month', secondPeriodEnd],
        )).rows[0].result;
        nodeAssert.equal(result.kind, 'started');
        await committed(async () => {
          await q("select set_config('app.subscription_writer','on',true)");
          await q("update public.subscriptions set status='cancelled',cancelled_at=clock_timestamp() where id=$1", [secondSubscriptionId]);
        });
        const status = (await asServiceRole(
          'select public.read_subscription_renewal_enrollment($1,$2) result', [result.enrollmentId, payer],
        )).rows[0].result;
        nodeAssert.equal(status.status, 'cancelled');
        nodeAssert.equal((await asServiceRole(
          'select public.complete_subscription_renewal_mandate_enrollment($1,$2,$3,$4) result',
          [result.enrollmentId, payer, 'late-provider-enrollment', 'late-provider-mandate'],
        )).rows[0].result, 'stale');
        const staleFollowup = (await q(`select mandate_reference,reason_code,status
          from public.subscription_renewal_mandate_revocation_followups
          where source_type='enrollment' and source_id=$1`, [result.enrollmentId])).rows[0];
        nodeAssert.deepEqual(staleFollowup, {
          mandate_reference: 'late-provider-mandate',
          reason_code: 'enrollment_stale',
          status: 'queued',
        });
        nodeAssert.equal((await q(`select count(*)::int n from public.subscription_renewal_authorizations
          where subscription_id=$1`, [secondSubscriptionId])).rows[0].n, 0);
      });
    });

    await test('private attempt operations support review and reconciliation without manual settlement', async () => {
      const authorizationId = (await q(`select id from public.subscription_renewal_authorizations
        where subscription_id=$1 and revoked_at is null`, [subscriptionId])).rows[0].id;
      const attemptId = (await q(`insert into public.subscription_renewal_attempts
        (subscription_id,current_period_end,authorization_id,provider,attempt_number,
         amount_minor,currency_code,idempotency_key,status,safe_error_code)
        values ($1,$2,$3,'fake_recurring',0,25000,'UGX',$4,'unknown','status_unknown')
        returning id`, [subscriptionId, periodEnd, authorizationId, `renewal-test-${crypto.randomUUID()}`])).rows[0].id;

      await rejects(() => asActor(finance,
        'select public.list_subscription_renewal_attempt_operations(null,null,50)'), /permission denied for function list_subscription_renewal_attempt_operations/i);
      await rejects(() => asActor(finance,
        'select public.get_subscription_renewal_attempt_operation($1)', [attemptId]), /permission denied for function get_subscription_renewal_attempt_operation/i);
      await rejects(() => asActor(finance,
        `select public.open_subscription_renewal_review($1,$2,'open','operator_review','private note')`, [attemptId, finance]), /permission denied for function open_subscription_renewal_review/i);
      await rejects(() => asServiceRole(
        `select public.open_subscription_renewal_review($1,$2,'open','operator_review','private note')`, [attemptId, stranger]),
      /only finance or platform admins may review renewal attempts/i);

      const listed = (await asServiceRole(
        'select public.list_subscription_renewal_attempt_operations(null,null,50) result',
      )).rows[0].result;
      const operation = listed.attempts.find((row) => row.attemptId === attemptId);
      nodeAssert.ok(operation);
      nodeAssert.equal(operation.status, 'unknown');
      nodeAssert.equal(operation.idempotencyKey.startsWith('renewal-test-'), true);
      nodeAssert.equal(listed.attempts.every((row) =>
        ['pending', 'requires_action', 'processing', 'unknown'].includes(row.status)), true,
      'the operations query included a terminal status');
      nodeAssert.equal(listed.hasMore, false);
      nodeAssert.equal(listed.nextCursor, null);

      const before = (await q('select status from public.subscription_renewal_attempts where id=$1', [attemptId])).rows[0].status;
      nodeAssert.equal(before, 'unknown');
      const reviewed = (await asServiceRole(
        `select public.open_subscription_renewal_review($1,$2,'acknowledge','operator_review','Provider result still needs confirmation') result`,
        [attemptId, finance],
      )).rows[0].result;
      nodeAssert.equal(reviewed.kind, 'recorded');
      nodeAssert.equal(reviewed.status, 'in_review');
      nodeAssert.equal((await q('select status from public.subscription_renewal_attempts where id=$1', [attemptId])).rows[0].status, 'unknown');
      nodeAssert.equal((await q('select status,private_note from public.subscription_renewal_review_cases where attempt_id=$1', [attemptId])).rows[0].private_note,
        'Provider result still needs confirmation');

      const audit = (await asServiceRole(
        `select public.record_subscription_renewal_reconcile_audit($1,$2,'status_unknown') result`,
        [attemptId, finance],
      )).rows[0].result;
      nodeAssert.equal(audit, true);

      await asServiceRole(
        `select public.record_subscription_renewal_attempt_outcome($1,$2,$3,0::smallint,$4,'failed','fake-failure-ref','provider_declined')`,
        [subscriptionId, periodEnd, 'fake_recurring', operation.idempotencyKey],
      );
      const closed = (await q(`select status,resolution_code from public.subscription_renewal_review_cases
        where attempt_id=$1`, [attemptId])).rows[0];
      nodeAssert.equal(closed.status, 'resolved');
      nodeAssert.equal(closed.resolution_code, 'provider_terminal_outcome');
      const afterTerminal = (await asServiceRole(
        'select public.list_subscription_renewal_attempt_operations(null,null,50) result',
      )).rows[0].result;
      nodeAssert.equal(afterTerminal.attempts.some((row) => row.attemptId === attemptId), false,
        'terminal attempts must leave the unresolved operations queue');

      const detail = (await asServiceRole(
        'select public.get_subscription_renewal_attempt_operation($1) result', [attemptId],
      )).rows[0].result;
      nodeAssert.equal(detail.status, 'failed');
      nodeAssert.equal(detail.attempts.length, 1);
      nodeAssert.equal((await q(`select has_table_privilege('authenticated','public.subscription_renewal_review_cases','SELECT') allowed`)).rows[0].allowed, false);
      nodeAssert.equal((await q(`select has_table_privilege('service_role','public.subscription_renewal_review_cases','SELECT') allowed`)).rows[0].allowed, false);
    });

    await test('local mandate withdrawal queues private provider revocation until the provider confirms it', async () => {
      await withSubscriptionsEnabled(async () => {
        const authorizationBefore = (await q(`select id,mandate_reference from public.subscription_renewal_authorizations
          where subscription_id=$1 and revoked_at is null`, [subscriptionId])).rows[0];
        nodeAssert.ok(authorizationBefore);
        nodeAssert.equal(authorizationBefore.mandate_reference, 'fake-opaque-mandate');

        const withdrawn = (await asActor(payer,
          'select public.revoke_subscription_renewal_mandate($1) changed', [subscriptionId])).rows[0].changed;
        nodeAssert.equal(withdrawn, true);
        const authorization = (await q(`select mandate_reference,revoked_at,revocation_reason
          from public.subscription_renewal_authorizations where id=$1`, [authorizationBefore.id])).rows[0];
        nodeAssert.equal(authorization.mandate_reference, null, 'local consent withdrawal retained the active mandate reference');
        nodeAssert.ok(authorization.revoked_at);
        nodeAssert.equal(authorization.revocation_reason, 'user_opt_out');
        nodeAssert.equal((await q('select renewal_eligible from public.subscriptions where id=$1',
          [subscriptionId])).rows[0].renewal_eligible, false);

        const queued = (await q(`select id,source_type,source_id,subscription_id,provider,
            mandate_reference,mandate_reference_fingerprint,reason_code,status,attempt_count
          from public.subscription_renewal_mandate_revocation_followups
          where source_type='authorization' and source_id=$1`, [authorizationBefore.id])).rows[0];
        nodeAssert.ok(queued, 'provider revocation follow-up was not durable');
        nodeAssert.equal(queued.subscription_id, subscriptionId);
        nodeAssert.equal(queued.provider, 'fake_recurring');
        nodeAssert.equal(queued.mandate_reference, 'fake-opaque-mandate');
        nodeAssert.match(queued.mandate_reference_fingerprint, /^[0-9a-f]{64}$/,
          'a collision-resistant digest keeps duplicate detection possible after provider-reference erasure');
        nodeAssert.equal(queued.reason_code, 'user_opt_out');
        nodeAssert.equal(queued.status, 'queued');
        nodeAssert.equal(queued.attempt_count, 0);

        await rejects(() => asActor(payer,
          'select * from public.subscription_renewal_mandate_revocation_followups'),
        /permission denied for table subscription_renewal_mandate_revocation_followups/i);
        await rejects(() => asActor(finance,
          'select public.list_subscription_renewal_mandate_revocation_followups(null,null,50)'),
        /permission denied for function list_subscription_renewal_mandate_revocation_followups/i);
        nodeAssert.equal((await q(`select has_table_privilege('service_role',
          'public.subscription_renewal_mandate_revocation_followups','SELECT') allowed`)).rows[0].allowed, false);

        const listed = (await asServiceRole(
          'select public.list_subscription_renewal_mandate_revocation_followups(null,null,50) result',
        )).rows[0].result;
        const listedCase = listed.followups.find((row) => row.id === queued.id);
        nodeAssert.ok(listedCase);
        nodeAssert.equal(listedCase.status, 'queued');
        nodeAssert.equal(Object.hasOwn(listedCase, 'mandateReference'), false,
          'the private provider reference must not reach the browser operations list');
        const detail = (await asServiceRole(
          'select public.get_subscription_renewal_mandate_revocation_followup($1) result', [queued.id],
        )).rows[0].result;
        nodeAssert.equal(Object.hasOwn(detail, 'mandateReference'), false,
          'the operations display read must omit the reference');

        const claim = (await asServiceRole(
          'select public.claim_subscription_renewal_mandate_revocation($1,$2) result', [queued.id, finance],
        )).rows[0].result;
        nodeAssert.equal(claim.kind, 'claimed');
        nodeAssert.equal(claim.mandateReference, 'fake-opaque-mandate');
        const duplicateClaim = (await asServiceRole(
          'select public.claim_subscription_renewal_mandate_revocation($1,$2) result', [queued.id, finance],
        )).rows[0].result;
        nodeAssert.deepEqual(duplicateClaim, { kind: 'busy' }, 'two operators must not revoke concurrently');

        const pending = (await asServiceRole(
          'select public.record_subscription_renewal_mandate_revocation_result($1,$2,$3,$4,$5) result',
          [queued.id, claim.leaseToken, finance, 'unknown', 'revocation_unconfirmed'],
        )).rows[0].result;
        nodeAssert.equal(pending, true);
        let current = (await q(`select status,mandate_reference,lease_token,attempt_count
          from public.subscription_renewal_mandate_revocation_followups where id=$1`, [queued.id])).rows[0];
        nodeAssert.equal(current.status, 'unknown');
        nodeAssert.equal(current.mandate_reference, 'fake-opaque-mandate',
          'an unknown outcome must retain the only reference needed for follow-up');
        nodeAssert.equal(current.lease_token, null);
        nodeAssert.equal(current.attempt_count, 1);

        const review = (await asServiceRole(
          'select public.review_subscription_renewal_mandate_revocation($1,$2,$3) result',
          [queued.id, finance, 'Provider result still needs confirmation'],
        )).rows[0].result;
        nodeAssert.deepEqual(review, { kind: 'recorded', status: 'unknown' });
        current = (await q(`select status,mandate_reference,private_note,resolved_at
          from public.subscription_renewal_mandate_revocation_followups where id=$1`, [queued.id])).rows[0];
        nodeAssert.equal(current.status, 'unknown', 'manual review must not resolve provider state');
        nodeAssert.equal(current.mandate_reference, 'fake-opaque-mandate');
        nodeAssert.equal(current.private_note, 'Provider result still needs confirmation');
        nodeAssert.equal(current.resolved_at, null);

        const retry = (await asServiceRole(
          'select public.claim_subscription_renewal_mandate_revocation($1,$2) result', [queued.id, finance],
        )).rows[0].result;
        nodeAssert.equal(retry.kind, 'claimed');
        nodeAssert.equal(retry.mandateReference, 'fake-opaque-mandate');
        nodeAssert.equal((await asServiceRole(
          'select public.record_subscription_renewal_mandate_revocation_result($1,$2,$3,$4,$5) result',
          [queued.id, retry.leaseToken, finance, 'revoked', null],
        )).rows[0].result, true);
        current = (await q(`select status,mandate_reference,resolved_at,lease_token
          from public.subscription_renewal_mandate_revocation_followups where id=$1`, [queued.id])).rows[0];
        nodeAssert.equal(current.status, 'revoked');
        nodeAssert.equal(current.mandate_reference, null, 'confirmed provider references must be erased');
        nodeAssert.ok(current.resolved_at);
        nodeAssert.equal(current.lease_token, null);
        const remaining = (await asServiceRole(
          'select public.list_subscription_renewal_mandate_revocation_followups(null,null,50) result',
        )).rows[0].result;
        nodeAssert.equal(remaining.followups.some((row) => row.id === queued.id), false,
          'provider-confirmed cases must leave the unresolved queue');
      });

      await withSubscriptionsEnabled(async () => {
        const cleanupSubscriptionId = await newSubscription();
        const cleanupPeriodEnd = (await q(
          'select current_period_end from public.subscriptions where id=$1', [cleanupSubscriptionId],
        )).rows[0].current_period_end;
        const started = (await asServiceRole(
          'select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result',
          [cleanupSubscriptionId, payer, 'fake_recurring', 'renewal-mandate-en-v1', 25000,
            'UGX', 'month', cleanupPeriodEnd],
        )).rows[0].result;
        const queued = (await asServiceRole(
          'select public.enqueue_subscription_renewal_mandate_revocation($1,$2,$3,$4) result',
          [started.enrollmentId, 'fake_recurring', 'late-provider-mandate', 'terms_changed'],
        )).rows[0].result;
        nodeAssert.equal(queued.kind, 'queued');
        const replay = (await asServiceRole(
          'select public.enqueue_subscription_renewal_mandate_revocation($1,$2,$3,$4) result',
          [started.enrollmentId, 'fake_recurring', 'late-provider-mandate', 'terms_changed'],
        )).rows[0].result;
        nodeAssert.deepEqual(replay, { kind: 'already_queued', followupId: queued.followupId });
        const secondReference = (await asServiceRole(
          'select public.enqueue_subscription_renewal_mandate_revocation($1,$2,$3,$4) result',
          [started.enrollmentId, 'fake_recurring', 'different-late-mandate', 'terms_changed'],
        )).rows[0].result;
        nodeAssert.equal(secondReference.kind, 'queued',
          'a different provider reference must get its own durable follow-up, not overwrite or discard the first');
        nodeAssert.notEqual(secondReference.followupId, queued.followupId);
        const bothReferences = (await q(`select mandate_reference from public.subscription_renewal_mandate_revocation_followups
          where source_type='enrollment' and source_id=$1 order by mandate_reference`, [started.enrollmentId])).rows;
        nodeAssert.deepEqual(bothReferences.map((row) => row.mandate_reference),
          ['different-late-mandate', 'late-provider-mandate']);

        const lateCompletion = (await asServiceRole(
          'select public.complete_subscription_renewal_mandate_enrollment($1,$2,$3,$4) result',
          [started.enrollmentId, payer, 'late-enrollment-reference', 'late-completion-mandate'],
        )).rows[0].result;
        nodeAssert.equal(lateCompletion, 'revocation_pending',
          'a provider completion racing an older unresolved revoke must not become active authority');
        const cancelledSession = (await q(`select status,safe_error_code from public.subscription_renewal_enrollment_sessions
          where id=$1`, [started.enrollmentId])).rows[0];
        nodeAssert.deepEqual(cancelledSession, { status: 'cancelled', safe_error_code: 'prior_revocation_pending' });
        const lateFollowup = (await asServiceRole(
          'select public.enqueue_subscription_renewal_mandate_revocation($1,$2,$3,$4) result',
          [started.enrollmentId, 'fake_recurring', 'late-completion-mandate', 'prior_revocation_pending'],
        )).rows[0].result;
        nodeAssert.equal(lateFollowup.kind, 'already_queued',
          'the rejected late mandate must already be durable before the route attempts provider cleanup');
        nodeAssert.equal((await q(`select reason_code from public.subscription_renewal_mandate_revocation_followups
          where id=$1`, [lateFollowup.followupId])).rows[0].reason_code, 'prior_revocation_pending');

        const blockedStart = (await asServiceRole(
          'select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result',
          [cleanupSubscriptionId, payer, 'fake_recurring', 'renewal-mandate-en-v1', 25000,
            'UGX', 'month', cleanupPeriodEnd],
        )).rows[0].result;
        nodeAssert.deepEqual(blockedStart, { kind: 'revocation_pending' },
          'a new provider setup must fail closed until every older mandate reference is resolved');
        const blockedOffer = (await asActor(payer,
          'select public.my_subscription_renewal_offer($1) result', [cleanupSubscriptionId])).rows[0].result;
        nodeAssert.deepEqual(blockedOffer, { kind: 'unavailable', reason: 'revocation_pending' },
          'the payer-facing offer must explain the unresolved provider-side revocation state');
      });

      await withSubscriptionsEnabled(async () => {
        const raceSubscriptionId = await newSubscription();
        const racePeriodEnd = (await q(
          'select current_period_end from public.subscriptions where id=$1', [raceSubscriptionId],
        )).rows[0].current_period_end;
        const expiredEnrollment = (await asServiceRole(
          'select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result',
          [raceSubscriptionId, payer, 'fake_recurring', 'renewal-mandate-en-v1', 25000,
            'UGX', 'month', racePeriodEnd],
        )).rows[0].result;
        nodeAssert.equal(expiredEnrollment.kind, 'started');
        await q(`update public.subscription_renewal_enrollment_sessions
          set expires_at=clock_timestamp()-interval '1 second' where id=$1`, [expiredEnrollment.enrollmentId]);

        const currentEnrollment = (await asServiceRole(
          'select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result',
          [raceSubscriptionId, payer, 'fake_recurring', 'renewal-mandate-en-v1', 25000,
            'UGX', 'month', racePeriodEnd],
        )).rows[0].result;
        nodeAssert.equal(currentEnrollment.kind, 'started');
        nodeAssert.equal((await q(`select status from public.subscription_renewal_enrollment_sessions
          where id=$1`, [expiredEnrollment.enrollmentId])).rows[0].status, 'expired');
        nodeAssert.equal((await asServiceRole(
          'select public.complete_subscription_renewal_mandate_enrollment($1,$2,$3,$4) result',
          [currentEnrollment.enrollmentId, payer, 'current-enrollment-reference', 'current-mandate-reference'],
        )).rows[0].result, 'completed');
        const currentAuthority = (await q(`select ra.mandate_reference,s.renewal_eligible
          from public.subscription_renewal_authorizations ra
          join public.subscriptions s on s.id=ra.subscription_id
          where s.id=$1 and ra.revoked_at is null`, [raceSubscriptionId])).rows[0];
        nodeAssert.deepEqual(currentAuthority,
          { mandate_reference: 'current-mandate-reference', renewal_eligible: true });

        const staleCallback = (await asServiceRole(
          'select public.enqueue_subscription_renewal_mandate_revocation($1,$2,$3,$4) result',
          [expiredEnrollment.enrollmentId, 'fake_recurring', 'late-stale-mandate', 'enrollment_stale'],
        )).rows[0].result;
        nodeAssert.equal(staleCallback.kind, 'queued');
        const blockedClaim = (await asServiceRole(
          'select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result',
          [raceSubscriptionId, racePeriodEnd, 'fake_recurring', 'current-mandate-reference',
            25000, 'UGX', 0, racePeriodEnd],
        )).rows[0].result;
        nodeAssert.deepEqual(blockedClaim, { kind: 'ineligible', reason: 'mandate_revocation_pending' },
          'a late old-provider mandate callback must block renewal even with a current local authorization');
        nodeAssert.equal((await q(`select count(*)::int n from public.subscription_renewal_attempts
          where subscription_id=$1`, [raceSubscriptionId])).rows[0].n, 0,
        'the unresolved old mandate left a new renewal claim behind');
      });

      await withSubscriptionsEnabled(async () => {
        const cancelledSubscriptionId = await newSubscription();
        const cancelledPeriodEnd = (await q(
          'select current_period_end from public.subscriptions where id=$1', [cancelledSubscriptionId],
        )).rows[0].current_period_end;
        const started = (await asServiceRole(
          'select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result',
          [cancelledSubscriptionId, payer, 'fake_recurring', 'renewal-mandate-en-v1', 25000,
            'UGX', 'month', cancelledPeriodEnd],
        )).rows[0].result;
        nodeAssert.equal((await asServiceRole(
          'select public.complete_subscription_renewal_mandate_enrollment($1,$2,$3,$4) result',
          [started.enrollmentId, payer, 'cancelled-enrollment-reference', 'cancelled-mandate-reference'],
        )).rows[0].result, 'completed');
        await committed(async () => {
          await q("select set_config('app.subscription_writer','on',true)");
          await q("update public.subscriptions set status='cancelled',cancelled_at=clock_timestamp() where id=$1",
            [cancelledSubscriptionId]);
        });
        const local = (await q(`select mandate_reference,revoked_at,revocation_reason
          from public.subscription_renewal_authorizations where subscription_id=$1`,
        [cancelledSubscriptionId])).rows[0];
        nodeAssert.equal(local.mandate_reference, null);
        nodeAssert.equal(local.revocation_reason, 'subscription_ended');
        const followup = (await q(`select mandate_reference,reason_code,status
          from public.subscription_renewal_mandate_revocation_followups
          where source_type='authorization' and subscription_id=$1`,
        [cancelledSubscriptionId])).rows[0];
        nodeAssert.equal(followup.mandate_reference, 'cancelled-mandate-reference');
        nodeAssert.equal(followup.reason_code, 'subscription_ended');
        nodeAssert.equal(followup.status, 'queued');
      });
    });
  } finally {
    // Test suites share this global code gate. Restore precisely what this suite read.
    const current = (await q(
      "select value_text from public.platform_settings where key='commerce.subscriptions'",
    )).rows[0].value_text;
    if (current !== subscriptionsGateBefore) await setSubscriptionsEnabled(subscriptionsGateBefore);
  }
}
