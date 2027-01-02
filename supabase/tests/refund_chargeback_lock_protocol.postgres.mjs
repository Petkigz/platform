// Optional real-PostgreSQL race test for refund approval/settlement versus a
// provider-confirmed chargeback. PGlite is one connection and cannot demonstrate
// that the order-row locks serialize these paths. This script applies the local
// migration chain only to an explicitly named, empty local scratch database.
// Never point it at a hosted project.
import { Client } from 'pg';
import { readFile, readdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';

const database = 'ayahspring_refund_chargeback_lock_test';
if (process.env.REFUND_CHARGEBACK_LOCK_TEST !== '1' ||
    !process.env.PGHOST?.startsWith('/') || process.env.PGDATABASE !== database) {
  throw new Error(`Use REFUND_CHARGEBACK_LOCK_TEST=1, a local Unix PGHOST and empty PGDATABASE=${database}`);
}

const a = new Client();
const b = new Client();
const observer = new Client();
try {
  await Promise.all([a.connect(), b.connect(), observer.connect()]);
  await Promise.all([
    a.query("set lock_timeout = '10s'"),
    b.query("set lock_timeout = '10s'"),
    observer.query("set lock_timeout = '10s'"),
  ]);

  const existing = await a.query(
    "select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace " +
    "where n.nspname in ('public','auth') and c.relkind in ('r','p','v','m','S') limit 1",
  );
  if (existing.rowCount) throw new Error('Database is not empty; refusing to run');

  await a.query(await readFile(new URL('harness.sql', import.meta.url), 'utf8'));
  const migrations = new URL('../migrations/', import.meta.url);
  for (const file of (await readdir(migrations)).filter((name) => name.endsWith('.sql')).sort()) {
    await a.query(await readFile(new URL(file, migrations), 'utf8'));
  }

  const owner = randomUUID();
  const finance = randomUUID();
  const payer = randomUUID();
  for (const [id, label] of [[owner, 'owner'], [finance, 'finance'], [payer, 'payer']]) {
    await a.query('insert into auth.users(id,email) values($1,$2)',
      [id, `${label}-${id}@example.test`]);
    await a.query(
      `insert into public.user_profiles(user_id,display_name,country_code,timezone)
       values($1,$2,'UG','Africa/Kampala')
       on conflict (user_id) do update set display_name=excluded.display_name`,
      [id, `Synthetic ${label}`],
    );
  }

  // These are fixture identities, not production roles. Suppress only the
  // assignment guard while installing them; the functions under test run with
  // ordinary authenticated-role claims after this setup.
  await a.query("set session_replication_role = 'replica'");
  await a.query(
    `insert into public.user_role_assignments(user_id,role_id,assigned_by)
     select $1,r.id,$1 from public.roles r where r.code='platform_admin'`, [owner],
  );
  await a.query(
    `insert into public.user_role_assignments(user_id,role_id,assigned_by)
     select $1,r.id,$2 from public.roles r where r.code='finance_admin'`, [finance, owner],
  );
  await a.query("set session_replication_role = 'origin'");
  await a.query('select public.bootstrap_refund_approval_owner($1)', [owner]);
  await a.query("update public.platform_settings set value_text='true' where key='commerce.refunds'");

  async function beginAs(client, actor) {
    await client.query('begin');
    await client.query("select set_config('request.jwt.claims',$1,true)",
      [JSON.stringify({ sub: actor, role: 'authenticated' })]);
    await client.query('set local role authenticated');
  }

  async function as(actor, sql, params = []) {
    await beginAs(observer, actor);
    try {
      const result = await observer.query(sql, params);
      await observer.query('commit');
      return result;
    } catch (error) {
      await observer.query('rollback');
      throw error;
    }
  }

  // Hold the shared order lock as the local database operator, then switch to
  // the authenticated actor for the real SECURITY DEFINER writer. This avoids
  // granting finance access to a payer's order just to orchestrate the race.
  async function beginHoldingOrder(client, actor, orderId) {
    await client.query('begin');
    await client.query('select id from public.orders where id=$1 for update', [orderId]);
    await client.query("select set_config('request.jwt.claims',$1,true)",
      [JSON.stringify({ sub: actor, role: 'authenticated' })]);
    await client.query('set local role authenticated');
  }

  async function waitUntilBlocked(waiter, blocker) {
    for (let attempt = 0; attempt < 100; attempt += 1) {
      const blockers = (await observer.query('select pg_blocking_pids($1) ids',
        [waiter.processID])).rows[0].ids;
      if (blockers.includes(blocker.processID)) return;
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    throw new Error(`expected PostgreSQL backend ${waiter.processID} to wait for ${blocker.processID}`);
  }

  async function createScenario(label) {
    const suffix = randomUUID().slice(0, 12);
    const account = (await a.query(
      `insert into public.billing_accounts(display_name,billing_country,billing_currency,status,created_by)
       values($1,'UG','UGX','active',$2) returning id`, [`Synthetic ${label} account`, payer],
    )).rows[0].id;
    await a.query(
      `insert into public.billing_account_memberships
        (billing_account_id,user_id,can_view_invoices,status,granted_by)
       values($1,$2,true,'active',$3)
       on conflict (billing_account_id,user_id) do nothing`, [account, payer, owner],
    );
    const product = (await a.query(
      `insert into public.products(product_type,name,status,created_by)
       values('course',$1,'active',$2) returning id`, [`Synthetic ${label} product`, owner],
    )).rows[0].id;
    const order = (await a.query(
      `insert into public.orders
        (billing_account_id,currency_code,subtotal_minor,discount_minor,tax_minor,total_minor,status)
       values($1,'UGX',10000,0,0,10000,'pending_payment') returning id`, [account],
    )).rows[0].id;
    await a.query(
      `insert into public.order_items
        (order_id,product_id,quantity,unit_price_minor,currency_code,discount_minor,line_total_minor,item_snapshot)
       values($1,$2,1,10000,'UGX',0,10000,$3)`,
      [order, product, JSON.stringify({ title: `Synthetic ${label} course` })],
    );
    await a.query(
      `select id from public.record_payment_success($1,$2,'manual',$3,null,$4)`,
      [order, owner, `CAP-${suffix}`, `Synthetic ${label} capture evidence`],
    );
    const capture = (await a.query(
      `select id,provider_reference from public.financial_transactions
       where order_id=$1 and transaction_type='capture' and status='settled'`, [order],
    )).rows[0];
    if (!capture) throw new Error(`no settled capture was created for ${label}`);

    const requestId = (await as(payer,
      'select public.request_refund($1,6000,$2) id', [order, `Synthetic ${label} refund request`])).rows[0].id;
    const disputeId = (await as(finance,
      `select public.open_payment_dispute($1,$2,'chargeback',6000,'UGX',$3) id`,
      [capture.id, order, capture.provider_reference])).rows[0].id;
    await as(finance,
      "select public.update_payment_dispute($1,'under_review',$2)", [disputeId, `${label}: review`]);
    await as(finance,
      "select public.update_payment_dispute($1,'lost',$2)", [disputeId, `${label}: provider confirmed outcome`]);
    return { order, requestId, disputeId, suffix };
  }

  async function approveRequest(scenario) {
    await as(owner, 'select public.decide_refund_request($1,true,$2)',
      [scenario.requestId, 'Synthetic owner approval before settlement race']);
    return (await a.query(
      'select id from public.refund_transactions where refund_request_id=$1', [scenario.requestId],
    )).rows[0].id;
  }

  async function raceCall(client, actor, sql, params) {
    await beginAs(client, actor);
    return client.query(sql, params);
  }

  function assertRejected(outcome, pattern, description) {
    assert.ok(outcome.error, `${description} unexpectedly succeeded`);
    assert.match(outcome.error.message, pattern);
    assert.equal(outcome.error.code, '23514', `${description} used an unexpected SQLSTATE`);
  }

  // Chargeback commits first while approval is already waiting on the same
  // order row. The refund trigger must re-read the now-reduced ledger balance,
  // reject the pending refund, and roll its request status back to requested.
  const chargebackFirst = await createScenario('chargeback first');
  await beginHoldingOrder(a, finance, chargebackFirst.order);
  await a.query(
    `select public.record_payment_chargeback($1,6000,$2,$3,$4,true)`,
    [chargebackFirst.disputeId, `CB-${chargebackFirst.suffix}`,
      `evidence/${chargebackFirst.suffix}`, 'Synthetic provider-confirmed chargeback'],
  );
  const approvalAfterChargeback = raceCall(b, owner,
    'select public.decide_refund_request($1,true,$2)',
    [chargebackFirst.requestId, 'Synthetic owner approval']);
  const approvalOutcome = approvalAfterChargeback.then(
    () => ({ error: null }), (error) => ({ error }),
  );
  await waitUntilBlocked(b, a);
  await a.query('commit');
  const approvalResult = await approvalOutcome;
  await b.query('rollback');
  assertRejected(approvalResult, /refund of 6000 exceeds the refundable balance of 4000/i,
    'refund approval after chargeback');
  const firstState = (await observer.query(
    `select r.status,
       (select count(*)::int from public.refund_transactions rt where rt.refund_request_id=r.id) refunds,
       (select coalesce(sum(ft.amount_minor),0)::int from public.financial_transactions ft
         where ft.order_id=r.order_id and ft.transaction_type='chargeback' and ft.status='settled') chargebacks
     from public.refund_requests r where r.id=$1`, [chargebackFirst.requestId],
  )).rows[0];
  assert.equal(firstState.status, 'requested', 'the rejected approval left the request approved');
  assert.equal(firstState.refunds, 0, 'a refund transaction survived the rejected approval');
  assert.equal(firstState.chargebacks, 6000, 'the confirmed chargeback was not recorded');

  // Approval commits first while the chargeback writer is waiting on the same
  // order row. Its balance check must see the pending refund reservation and
  // refuse a second 6,000-unit return against a 10,000-unit capture.
  const refundFirst = await createScenario('refund first');
  await beginHoldingOrder(a, owner, refundFirst.order);
  await a.query('select public.decide_refund_request($1,true,$2)',
    [refundFirst.requestId, 'Synthetic owner approval']);
  const chargebackAfterRefund = raceCall(b, finance,
    'select public.record_payment_chargeback($1,6000,$2,$3,$4,true)',
    [refundFirst.disputeId, `CB-${refundFirst.suffix}`,
      `evidence/${refundFirst.suffix}`, 'Synthetic provider-confirmed chargeback']);
  const chargebackOutcome = chargebackAfterRefund.then(
    () => ({ error: null }), (error) => ({ error }),
  );
  await waitUntilBlocked(b, a);
  await a.query('commit');
  const chargebackResult = await chargebackOutcome;
  await b.query('rollback');
  assertRejected(chargebackResult,
    /chargeback amount plus pending refunds cannot exceed the remaining settled capture balance/i,
    'chargeback after pending refund approval');
  const secondState = (await observer.query(
    `select r.status,
       (select coalesce(sum(rt.amount_minor),0)::int from public.refund_transactions rt
         where rt.refund_request_id=r.id and rt.status='pending') pending_refunds,
       (select count(*)::int from public.financial_transactions ft
         where ft.order_id=r.order_id and ft.transaction_type='chargeback' and ft.status='settled') chargebacks
     from public.refund_requests r where r.id=$1`, [refundFirst.requestId],
  )).rows[0];
  assert.equal(secondState.status, 'approved', 'the owner-approved request did not remain approved');
  assert.equal(secondState.pending_refunds, 6000, 'the pending refund reservation was lost');
  assert.equal(secondState.chargebacks, 0, 'the refused chargeback left a ledger movement');

  // A chargeback that gets the order lock first may use only the balance left
  // after reserving an approved pending refund. Settlement must then see the
  // chargeback in the ledger and complete without exceeding the capture.
  const chargebackBeforeSettlement = await createScenario('chargeback before settlement');
  const pendingRefund = await approveRequest(chargebackBeforeSettlement);
  await beginHoldingOrder(a, finance, chargebackBeforeSettlement.order);
  await a.query(
    'select public.record_payment_chargeback($1,4000,$2,$3,$4,true)',
    [chargebackBeforeSettlement.disputeId, `CB-${chargebackBeforeSettlement.suffix}`,
      `evidence/${chargebackBeforeSettlement.suffix}`, 'Synthetic provider-confirmed chargeback'],
  );
  const settlementAfterChargeback = raceCall(b, finance,
    'select public.complete_refund($1,$2,$3,null::uuid)',
    [pendingRefund, `REF-${chargebackBeforeSettlement.suffix}`, finance]);
  const settlementOutcome = settlementAfterChargeback.then(
    () => ({ error: null }), (error) => ({ error }),
  );
  await waitUntilBlocked(b, a);
  await a.query('commit');
  const settlementResult = await settlementOutcome;
  assert.equal(settlementResult.error, null, 'settlement failed after the reserved chargeback committed');
  await b.query('commit');
  const combinedState = (await observer.query(
    `select r.status,
       (select coalesce(sum(ft.amount_minor),0)::int from public.financial_transactions ft
         where ft.order_id=r.order_id and ft.transaction_type in ('refund','chargeback')
           and ft.status='settled') returned,
       (select count(*)::int from public.financial_transactions ft
         where ft.order_id=r.order_id and ft.transaction_type='chargeback'
           and ft.status='settled') chargebacks,
       (select status from public.orders o where o.id=r.order_id) order_status
     from public.refund_requests r where r.id=$1`, [chargebackBeforeSettlement.requestId],
  )).rows[0];
  assert.equal(combinedState.status, 'completed', 'the in-flight refund did not settle');
  assert.equal(combinedState.returned, 10000, 'refund plus chargeback exceeded or undershot the capture');
  assert.equal(combinedState.chargebacks, 1, 'the first chargeback did not commit exactly once');
  assert.equal(combinedState.order_status, 'refunded', 'the completed combined return did not close the order balance');

  // Settlement gets the order lock first. Once its ledger trigger commits, the
  // chargeback writer must use the reduced balance and refuse the stale amount.
  const settlementBeforeChargeback = await createScenario('settlement before chargeback');
  const refundToSettle = await approveRequest(settlementBeforeChargeback);
  await beginHoldingOrder(a, finance, settlementBeforeChargeback.order);
  await a.query('select public.complete_refund($1,$2,$3,null::uuid)',
    [refundToSettle, `REF-${settlementBeforeChargeback.suffix}`, finance]);
  const chargebackAfterSettlement = raceCall(b, finance,
    'select public.record_payment_chargeback($1,6000,$2,$3,$4,true)',
    [settlementBeforeChargeback.disputeId, `CB-${settlementBeforeChargeback.suffix}`,
      `evidence/${settlementBeforeChargeback.suffix}`, 'Synthetic provider-confirmed chargeback']);
  const settlementFirstOutcome = chargebackAfterSettlement.then(
    () => ({ error: null }), (error) => ({ error }),
  );
  await waitUntilBlocked(b, a);
  await a.query('commit');
  const settlementFirstResult = await settlementFirstOutcome;
  await b.query('rollback');
  assertRejected(settlementFirstResult,
    /chargeback amount plus pending refunds cannot exceed the remaining settled capture balance/i,
    'chargeback after refund settlement');
  const settledState = (await observer.query(
    `select r.status,
       (select coalesce(sum(ft.amount_minor),0)::int from public.financial_transactions ft
         where ft.order_id=r.order_id and ft.transaction_type='refund' and ft.status='settled') refunds,
       (select count(*)::int from public.financial_transactions ft
         where ft.order_id=r.order_id and ft.transaction_type='chargeback' and ft.status='settled') chargebacks,
       (select status from public.orders o where o.id=r.order_id) order_status
     from public.refund_requests r where r.id=$1`, [settlementBeforeChargeback.requestId],
  )).rows[0];
  assert.equal(settledState.status, 'completed', 'settled refund request was not completed');
  assert.equal(settledState.refunds, 6000, 'settled refund did not reach the ledger');
  assert.equal(settledState.chargebacks, 0, 'the refused chargeback left a ledger movement');
  assert.equal(settledState.order_status, 'partially_refunded', 'the order balance after refund is incorrect');

  console.log('PostgreSQL passed four refund/chargeback interleavings: approval and settlement first in either order, without exceeding the settled capture.');
} finally {
  await Promise.all([a.end().catch(() => {}), b.end().catch(() => {}), observer.end().catch(() => {})]);
}
