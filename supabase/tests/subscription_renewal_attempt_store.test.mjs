import nodeAssert from 'node:assert/strict';
import { recordSyntheticRenewalMandate } from './subscription_renewal_test_helpers.mjs';

// Durable, provider-neutral renewal-attempt persistence. The SQL functions
// are local-only groundwork: they never call a provider or settle a charge.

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

  await test('claim, status reconciliation and retry are durably serialized without exposing or charging', async () => {
    const admin = await bootstrapAdmin('renewal-attempt-admin@example.com');
    const payer = await newUser('renewal-attempt-payer@example.com');
    await newProfile(payer, 'Renewal Payer');
    const planCode = `renewal-attempt-${crypto.randomUUID().slice(0, 8)}`;
    const plan = (await asActor(admin,
      'select public.create_plan($1,$2,$3,$4) id',
      [planCode, 'Attempt-store test plan', 'Test terms', 'plus'])).rows[0].id;
    const version = (await asActor(admin,
      'select public.create_plan_version($1,$2,$3,$4,$5) id',
      [plan, 1, 1, 'month', 'Attempt-store test terms'])).rows[0].id;
    await asActor(admin,
      "select public.add_plan_entitlement($1,'feature',null,null,'offline_downloads')", [version]);
    const priceId = (await asActor(admin,
      "select public.set_plan_price($1,25000,'UGX',null) id", [version])).rows[0].id;
    await asActor(admin, 'select public.activate_plan_version($1)', [version]);

    const accountId = (await q(`insert into public.billing_accounts
      (display_name,billing_country,billing_currency,status,created_by)
      values ('Renewal attempt household','UG','UGX','active',$1) returning id`, [payer])).rows[0].id;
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
        returning id`, [accountId, plan, version]);
      const id = inserted.rows[0].id;
      await q(`insert into public.subscription_items(subscription_id,price_id,quantity,status)
        values ($1,$2,1,'active')`, [id, priceId]);
      return id;
    });

    await rejects(() => q('update public.prices set amount_minor=25001 where id=$1', [priceId]),
      /plan price used by a subscription order cannot be changed/i);

    const mandateReference = 'synthetic-attempt-store-mandate';
    await recordSyntheticRenewalMandate({ asActor, asServiceRole, withSubscriptionsEnabled }, {
      subscriptionId,
      consentingUserId: payer,
      provider: 'fake_recurring',
      mandateReference,
    });
    await committed(async () => {
      await q("select set_config('app.subscription_writer','on',true)");
      await q(`update public.subscriptions
        set current_period_end=clock_timestamp()-interval '25 hours'
        where id=$1`, [subscriptionId]);
    });
    const periodEnd = (await q(
      'select current_period_end from public.subscriptions where id=$1', [subscriptionId],
    )).rows[0].current_period_end;
    const periodEndPlusDay = (await q(
      "select $1::timestamptz + interval '24 hours' as due_at", [periodEnd],
    )).rows[0].due_at;

    // The migration preserves both the code gate and its default-off value.
    await setSubscriptionsEnabled('false');
    const disabled = (await asServiceRole(
      `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, periodEnd, 'fake_recurring', mandateReference, 25_000, 'UGX', 0, periodEnd],
    )).rows[0].result;
    nodeAssert.deepEqual(disabled, { kind: 'ineligible', reason: 'subscriptions_off' });
    check((await q(`select count(*)::int n from public.subscription_renewal_attempts
      where subscription_id=$1`, [subscriptionId])).rows[0].n === 0,
      'the disabled code gate left a charge attempt behind');

    const wrongProvider = (await withSubscriptionsEnabled(() => asServiceRole(
      `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, periodEnd, 'other_provider', mandateReference, 25_000, 'UGX', 0, periodEnd],
    ))).rows[0].result;
    nodeAssert.deepEqual(wrongProvider, { kind: 'ineligible', reason: 'provider_mismatch' });
    const oneOffReference = (await withSubscriptionsEnabled(() => asServiceRole(
      `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, periodEnd, 'fake_recurring', 'one-off-checkout-reference', 25_000, 'UGX', 0, periodEnd],
    ))).rows[0].result;
    nodeAssert.deepEqual(oneOffReference, { kind: 'ineligible', reason: 'mandate_missing' });
    const stalePriceSnapshot = (await withSubscriptionsEnabled(() => asServiceRole(
      `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, periodEnd, 'fake_recurring', mandateReference, 24_999, 'UGX', 0, periodEnd],
    ))).rows[0].result;
    nodeAssert.deepEqual(stalePriceSnapshot, { kind: 'stale' },
      'the database allowed a claim for an amount that differed from the loaded worker snapshot');
    check((await q(`select count(*)::int n from public.subscription_renewal_attempts
      where subscription_id=$1`, [subscriptionId])).rows[0].n === 0,
      'a provider mismatch, one-off reference or stale price snapshot left a charge attempt behind');

    const extraItemId = (await q(`insert into public.subscription_items
      (subscription_id,price_id,quantity,status) values ($1,$2,1,'active') returning id`,
    [subscriptionId, priceId])).rows[0].id;
    await rejects(() => withSubscriptionsEnabled(() => asServiceRole(
      `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, periodEnd, 'fake_recurring', mandateReference, 25_000, 'UGX', 0, periodEnd],
    )), /exactly one active pinned item/i);
    await q('delete from public.subscription_items where id=$1', [extraItemId]);

    const claimed = await withSubscriptionsEnabled(() => asServiceRole(
      `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, periodEnd, 'fake_recurring', mandateReference, 25_000, 'UGX', 0, periodEnd],
    )).then((result) => result.rows[0].result);
    check(claimed.kind === 'claimed', `expected one durable claim, got ${JSON.stringify(claimed)}`);
    check(claimed.attempt.attempt === 0 && claimed.attempt.status === 'pending');
    check(claimed.attempt.providerId === 'fake_recurring');
    check(typeof claimed.attempt.idempotencyKey === 'string' && claimed.attempt.idempotencyKey.startsWith('renewal-'));
    check(claimed.attempt.providerReference === null);

    const pinned = (await q(`select a.amount_minor::text amount_minor, a.currency_code::text currency_code,
        a.authorization_id,a.provider,ra.mandate_reference
      from public.subscription_renewal_attempts a
      join public.subscription_renewal_authorizations ra on ra.id=a.authorization_id
      where a.subscription_id=$1 and a.current_period_end=$2 and a.attempt_number=0`,
    [subscriptionId, periodEnd])).rows[0];
    check(pinned.amount_minor === '25000' && pinned.currency_code.trim() === 'UGX',
      'the attempt did not snapshot the exact subscription-item price');
    check(pinned.provider === 'fake_recurring' && pinned.mandate_reference === mandateReference,
      'the authorization association/provider was not recorded');

    const duplicate = (await withSubscriptionsEnabled(() => asServiceRole(
      `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, periodEnd, 'fake_recurring', mandateReference, 25_000, 'UGX', 0, periodEnd],
    ))).rows[0].result;
    nodeAssert.deepEqual(duplicate, { kind: 'already_claimed' });

    const attemptedIdempotencyKey = claimed.attempt.idempotencyKey;
    const record = (status, reference, code = null) => asServiceRole(
      `select public.record_subscription_renewal_attempt_outcome($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, periodEnd, 'fake_recurring', 0, attemptedIdempotencyKey,
        status, reference, code],
    ).then((result) => result.rows[0].result);

    nodeAssert.equal(await record('pending', 'provider-reference-one'), 'updated');
    nodeAssert.equal(await record('unknown', 'different-provider-reference', 'status_query_unavailable'),
      'provider_reference_mismatch', 'a changed provider reference was accepted');
    nodeAssert.equal(await record('unknown', null, 'status_query_unavailable'), 'updated');

    const afterLookupFailure = (await asServiceRole(
      'select public.read_subscription_renewal_attempts($1,$2) attempts',
      [subscriptionId, periodEnd],
    )).rows[0].attempts;
    nodeAssert.deepEqual(afterLookupFailure, [{
      attempt: 0,
      status: 'unknown',
      providerId: 'fake_recurring',
      idempotencyKey: attemptedIdempotencyKey,
      providerReference: 'provider-reference-one',
    }], 'a missing lookup reference erased the known provider reference');

    const blockedRetry = (await withSubscriptionsEnabled(() => asServiceRole(
      `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, periodEnd, 'fake_recurring', mandateReference, 25_000, 'UGX', 1, periodEndPlusDay],
    ))).rows[0].result;
    nodeAssert.deepEqual(blockedRetry, { kind: 'already_claimed' },
      'an unresolved attempt did not block the next scheduled claim');

    await rejects(() => record('succeeded', 'provider-reference-one'),
      /successful outcomes require the separate atomic settlement writer/i);
    nodeAssert.equal(await record('failed', 'provider-reference-one', 'declined'), 'updated');

    const retry = (await withSubscriptionsEnabled(() => asServiceRole(
      `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, periodEnd, 'fake_recurring', mandateReference, 25_000, 'UGX', 1, periodEndPlusDay],
    ))).rows[0].result;
    check(retry.kind === 'claimed', `confirmed failure did not permit its scheduled retry: ${JSON.stringify(retry)}`);
    check(retry.attempt.attempt === 1 && retry.attempt.status === 'pending');
    nodeAssert.notEqual(retry.attempt.idempotencyKey, attemptedIdempotencyKey,
      'a new scheduled attempt reused the prior attempt key');

    const wrongDueAt = (await q(
      "select $1::timestamptz + interval '4 days' due_at", [periodEnd],
    )).rows[0].due_at;
    await rejects(() => withSubscriptionsEnabled(() => asServiceRole(
      `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, periodEnd, 'fake_recurring', mandateReference, 25_000, 'UGX', 2, wrongDueAt],
    )), /renewal due time does not match the decided schedule/i);
    const periodEndPlus72Hours = (await q(
      "select $1::timestamptz + interval '72 hours' as due_at", [periodEnd],
    )).rows[0].due_at;
    const tooEarly = (await withSubscriptionsEnabled(() => asServiceRole(
      `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, periodEnd, 'fake_recurring', mandateReference, 25_000, 'UGX', 2, periodEndPlus72Hours],
    ))).rows[0].result;
    nodeAssert.deepEqual(tooEarly, { kind: 'stale' },
      'a valid later attempt was claimable before its scheduled database time');
    check((await q(`select count(*)::int n from public.subscription_renewal_attempts
      where subscription_id=$1 and current_period_end=$2`, [subscriptionId, periodEnd])).rows[0].n === 2,
      'a not-yet-due attempt was written');

    // Even a trusted caller presenting attempt zero at its original due time
    // cannot start a new request once the 168-hour grace has elapsed.
    await committed(async () => {
      await q("select set_config('app.subscription_writer','on',true)");
      await q(`update public.subscriptions
        set current_period_end=clock_timestamp()-interval '169 hours'
        where id=$1`, [subscriptionId]);
    });
    const latePeriodEnd = (await q(
      'select current_period_end from public.subscriptions where id=$1', [subscriptionId],
    )).rows[0].current_period_end;
    const lateClaim = (await withSubscriptionsEnabled(() => asServiceRole(
      `select public.claim_subscription_renewal_attempt($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, latePeriodEnd, 'fake_recurring', mandateReference, 25_000, 'UGX', 0, latePeriodEnd],
    ))).rows[0].result;
    nodeAssert.deepEqual(lateClaim, { kind: 'stale' },
      'the database allowed a new collection attempt after the 168-hour boundary');
    check((await q(`select count(*)::int n from public.subscription_renewal_attempts
      where subscription_id=$1 and current_period_end=$2`, [subscriptionId, latePeriodEnd])).rows[0].n === 0,
      'the late post-grace caller left a new attempt behind');
  });

  await test('attempt rows and worker-only RPCs are unavailable to browser and direct service-role SQL', async () => {
    for (const role of ['anon', 'authenticated', 'service_role']) {
      for (const right of ['SELECT', 'INSERT', 'UPDATE', 'DELETE']) {
        const allowed = (await q(
          'select has_table_privilege($1,$2,$3) allowed',
          [role, 'public.subscription_renewal_attempts', right],
        )).rows[0].allowed;
        check(allowed === false, `${role} has direct ${right} on renewal attempts`);
      }
    }
    const functions = [
      ['public.claim_subscription_renewal_attempt(uuid,timestamptz,text,text,bigint,text,smallint,timestamptz)', true],
      ['public.record_subscription_renewal_attempt_outcome(uuid,timestamptz,text,smallint,text,text,text,text)', true],
      ['public.read_subscription_renewal_attempts(uuid,timestamptz)', true],
    ];
    for (const [signature, serviceExpected] of functions) {
      check((await q("select has_function_privilege('anon',$1,'execute') allowed", [signature])).rows[0].allowed === false,
        `anon can execute ${signature}`);
      check((await q("select has_function_privilege('authenticated',$1,'execute') allowed", [signature])).rows[0].allowed === false,
        `authenticated can execute ${signature}`);
      check((await q("select has_function_privilege('service_role',$1,'execute') allowed", [signature])).rows[0].allowed === serviceExpected,
        `service_role execution grant is wrong for ${signature}`);
    }

    await rejects(() => asServiceRole(
      'select * from public.subscription_renewal_attempts limit 1',
    ), /permission denied for table subscription_renewal_attempts/i);
  });
}
