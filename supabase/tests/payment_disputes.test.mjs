// Staff-managed payment dispute case writer and status workflow.
// This tracks a case and resolution internally; it does not claim to submit
// evidence to a provider.

export async function run(ctx){
  const {q,test,assert,rejects,bootstrapAdmin,newUser,newProfile,grantRole}=ctx;
  const platform=await bootstrapAdmin('dispute-platform@example.com');
  const finance=await newUser('dispute-finance@example.com');await newProfile(finance,'Finance');await grantRole(finance,'finance_admin',platform);
  const support=await newUser('dispute-support@example.com');await newProfile(support,'Support');await grantRole(support,'support_agent',platform);
  const governance=await newUser('dispute-governance@example.com');await newProfile(governance,'Governance');await grantRole(governance,'governance_admin',platform);
  const ordinary=await newUser('dispute-user@example.com');await newProfile(ordinary,'User');

  async function asActor(actor,sql,params=[]){await q('begin');await q("select set_config('request.jwt.claims',$1,true)",[JSON.stringify({sub:actor,role:'authenticated'})]);await q('set local role authenticated');try{const r=await q(sql,params);await q('commit');return r;}catch(e){await q('rollback');throw e;}}
  let i=0;
  async function transaction({amount=10000,currency='UGX',reference=null,type='capture',status='settled',direction='credit'}={}){
    i++;const ref=reference??`DISP-${i}`;
    const r=await q(`insert into public.financial_transactions
      (transaction_type,direction,amount_minor,currency_code,provider,provider_reference,status)
      values($4,$6,$1,$2,'mockpay',$3,$5) returning id`,[amount,currency,ref,type,status,direction]);
    return {id:r.rows[0].id,reference:ref,amount,currency};
  }

  async function payerCapture({amount=10000,currency='UGX'}={}){
    i++;
    const buyer=await newUser(`dispute-payer-${i}@example.com`);await newProfile(buyer,`Payer ${i}`);
    const account=(await q(`insert into public.billing_accounts
      (display_name,billing_country,billing_currency,status,created_by)
      values($1,'UG',$2,'active',$3) returning id`,[`Dispute account ${i}`,currency,buyer])).rows[0].id;
    const order=(await q(`insert into public.orders
      (billing_account_id,currency_code,subtotal_minor,discount_minor,tax_minor,total_minor,status)
      values($1,$2,$3,0,0,$3,'pending_payment') returning id`,[account,currency,amount])).rows[0].id;
    const reference=`DISPUTE-CAPTURE-${i}`;
    const tx=(await q(`insert into public.financial_transactions
      (order_id,billing_account_id,transaction_type,direction,amount_minor,currency_code,provider,provider_reference,status)
      values($1,$2,'capture','credit',$3,$4,'mockpay',$5,'settled') returning id`,[order,account,amount,currency,reference])).rows[0].id;
    return {buyer,account,order,transactionId:tx,reference,amount,currency};
  }

  async function openCase(financialTransactionId,orderId,amount=10000,reference=null){
    i++;
    return (await asActor(finance,
      "select public.open_payment_dispute($1,$2,'chargeback',$3,'UGX',$4) id",
      [financialTransactionId,orderId,amount,reference])).rows[0].id;
  }

  const recordChargeback=(actor,disputeId,amount,reference,evidence='provider-case/export.pdf',reason='Provider confirmed the settled chargeback',providerConfirmed=true)=>
    asActor(actor,'select public.record_payment_chargeback($1,$2,$3,$4,$5,$6) id',
      [disputeId,amount,reference,evidence,reason,providerConfirmed]).then((r)=>r.rows[0].id);

  await test('only finance/platform admins may open a dispute',async()=>{
    const txn=await transaction();
    await rejects(()=>asActor(ordinary,
      "select public.open_payment_dispute($1,null,'fraud',5000,'UGX',$2)",[txn.id,txn.reference]),
      /only a finance admin or platform admin/i);
    await rejects(()=>asActor(support,
      "select public.open_payment_dispute($1,null,'fraud',5000,'UGX',$2)",[txn.id,txn.reference]),
      /only a finance admin or platform admin/i);
    const id=(await asActor(finance,
      "select public.open_payment_dispute($1,null,'fraud',5000,'UGX',$2) id",[txn.id,txn.reference])).rows[0].id;
    const row=(await q('select financial_transaction_id,dispute_type,provider,provider_reference,disputed_amount_minor,status from public.payment_disputes where id=$1',[id])).rows[0];
    assert(row.financial_transaction_id===txn.id && row.dispute_type==='fraud');
    assert(row.provider==='mockpay' && row.provider_reference===txn.reference);
    assert(Number(row.disputed_amount_minor)===5000 && row.status==='open');
    const financeReads=(await asActor(finance,
      'select count(*)::int n from public.payment_disputes where id=$1',[id])).rows[0].n;
    const supportReads=(await asActor(support,
      'select count(*)::int n from public.payment_disputes where id=$1',[id])).rows[0].n;
    const governanceReads=(await asActor(governance,
      'select count(*)::int n from public.payment_disputes where id=$1',[id])).rows[0].n;
    assert(financeReads===1&&supportReads===0&&governanceReads===0,
      'payment dispute rows were not scoped to finance/platform admins');
    const directInsert=`insert into public.payment_disputes
      (financial_transaction_id,dispute_type,provider,provider_reference,
       disputed_amount_minor,currency_code)
      values($1,'fraud','mockpay',$2,1000,'UGX')`;
    await rejects(()=>asActor(finance,directInsert,[txn.id,txn.reference]),/permission denied/i);
    await rejects(()=>asActor(support,directInsert,[txn.id,txn.reference]),/permission denied/i);
    await rejects(()=>asActor(finance,
      "update public.payment_disputes set status='lost' where id=$1",[id]),/permission denied/i);
    await rejects(()=>asActor(support,
      "delete from public.payment_disputes where id=$1",[id]),/permission denied/i);
  });

  await test('disputed amount is positive and cannot exceed transaction amount',async()=>{
    const txn=await transaction({amount:5000});
    await rejects(()=>asActor(finance,
      "select public.open_payment_dispute($1,null,'chargeback',0,'UGX',$2)",[txn.id,txn.reference]),
      /greater than zero and no more than/i);
    await rejects(()=>asActor(finance,
      "select public.open_payment_dispute($1,null,'chargeback',5001,'UGX',$2)",[txn.id,txn.reference]),
      /greater than zero and no more than/i);
  });

  await test('provider reference and currency must agree with the transaction',async()=>{
    const txn=await transaction({currency:'UGX'});
    await rejects(()=>asActor(finance,
      "select public.open_payment_dispute($1,null,'chargeback',1000,'USD',$2)",[txn.id,txn.reference]),
      /currency must match/i);
    await rejects(()=>asActor(finance,
      "select public.open_payment_dispute($1,null,'chargeback',1000,'UGX','OTHER-REF')",[txn.id]),
      /provider reference does not match/i);
  });

  await test('order, when supplied, must be the transaction order',async()=>{
    const buyer=await newUser('dispute-buyer@example.com');await newProfile(buyer,'Buyer');
    const acct=(await q(`insert into public.billing_accounts(display_name,billing_country,billing_currency,status,created_by)
      values('Dispute account','UG','UGX','active',$1) returning id`,[buyer])).rows[0].id;
    const makeOrder=async()=> (await q(`insert into public.orders
      (billing_account_id,currency_code,subtotal_minor,discount_minor,tax_minor,total_minor,status)
      values($1,'UGX',10000,0,0,10000,'draft') returning id`,[acct])).rows[0].id;
    const a=await makeOrder();const b=await makeOrder();
    const tx=await q(`insert into public.financial_transactions(order_id,transaction_type,direction,amount_minor,currency_code,provider,status)
      values($1,'capture','credit',10000,'UGX','mockpay','settled') returning id`,[a]);
    await rejects(()=>asActor(finance,
      "select public.open_payment_dispute($1,$2,'chargeback',5000,'UGX',null)",[tx.rows[0].id,b]),
      /does not belong to the named order/i);
  });

  await test('dispute lifecycle requires written notes and only permits recorded transitions',async()=>{
    const txn=await transaction();
    const id=(await asActor(finance,
      "select public.open_payment_dispute($1,null,'not_received',1000,'UGX',$2) id",[txn.id,txn.reference])).rows[0].id;
    await rejects(()=>asActor(finance,
      "select public.update_payment_dispute($1,'evidence_submitted','submitted')",[id]),
      /cannot move from open/i);
    await rejects(()=>asActor(finance,
      "select public.update_payment_dispute($1,'under_review','  ')",[id]),
      /written dispute note/i);
    const review=(await asActor(finance,
      "select public.update_payment_dispute($1,'under_review','Finance is reviewing the provider notice') changed",[id])).rows[0].changed;
    assert(review===true);
    const evidence=(await asActor(finance,
      "select public.update_payment_dispute($1,'evidence_submitted','Provider portal receipt stored') changed",[id])).rows[0].changed;
    assert(evidence===true);
    const resolved=(await asActor(finance,
      "select public.update_payment_dispute($1,'won','Provider reversed the chargeback') changed",[id])).rows[0].changed;
    assert(resolved===true);
    const row=(await q('select status,resolved_at,resolution_notes from public.payment_disputes where id=$1',[id])).rows[0];
    assert(row.status==='won'&&row.resolved_at!==null&&row.resolution_notes==='Provider reversed the chargeback');
    await rejects(()=>asActor(finance,
      "select public.update_payment_dispute($1,'lost','change outcome')",[id]),/resolved dispute cannot be changed/i);
  });

  await test('a dispute can be withdrawn before outcome and then is terminal',async()=>{
    const txn=await transaction();
    const id=(await asActor(finance,
      "select public.open_payment_dispute($1,null,'other',1000,'UGX',$2) id",[txn.id,txn.reference])).rows[0].id;
    await asActor(finance,"select public.update_payment_dispute($1,'withdrawn','Provider corrected its record')",[id]);
    await rejects(()=>asActor(finance,
      "select public.update_payment_dispute($1,'under_review','reopen')",[id]),/resolved dispute cannot be changed/i);
  });

  await test('same terminal state is idempotent',async()=>{
    const txn=await transaction();
    const id=(await asActor(finance,
      "select public.open_payment_dispute($1,null,'other',1000,'UGX',$2) id",[txn.id,txn.reference])).rows[0].id;
    await asActor(finance,"select public.update_payment_dispute($1,'under_review','Review')",[id]);
    await asActor(finance,"select public.update_payment_dispute($1,'lost','Provider upheld dispute')",[id]);
    const again=(await asActor(finance,"select public.update_payment_dispute($1,'lost','Still upheld') changed",[id])).rows[0].changed;
    assert(again===false);
  });

  await test('dispute opening and status changes are audited',async()=>{
    const txn=await transaction();
    const id=(await asActor(finance,
      "select public.open_payment_dispute($1,null,'chargeback',1000,'UGX',$2) id",[txn.id,txn.reference])).rows[0].id;
    const privateNote='Evidence ref: finance-only/provider-case.pdf; reason: internal finance review';
    await asActor(finance,"select public.update_payment_dispute($1,'under_review',$2)",[id,privateNote]);
    const actions=(await q(`select action from public.governance_audit_events
      where target_type='payment_dispute' and target_id=$1 order by occurred_at`,[id])).rows.map(x=>x.action);
    assert(actions.join(',')==='payment.dispute_opened,payment.dispute_status_changed',`actions were ${actions.join(',')}`);
    const shared=(await asActor(support,`select detail from public.governance_audit_events
      where action='payment.dispute_status_changed' and target_id=$1`,[id])).rows[0]?.detail;
    assert(shared&&shared.from_status==='open'&&shared.to_status==='under_review');
    assert(!('notes' in shared)&&!JSON.stringify(shared).includes(privateNote),
      'shared audit metadata exposed finance-only dispute notes');
  });

  await test('only a settled capture can be the subject of a payment dispute',async()=>{
    const pending=await transaction({status:'pending'});
    await rejects(()=>asActor(finance,
      "select public.open_payment_dispute($1,null,'chargeback',1000,'UGX',$2)",[pending.id,pending.reference]),
      /must reference a settled capture/i);
    const refund=await transaction({type:'refund'});
    await rejects(()=>asActor(finance,
      "select public.open_payment_dispute($1,null,'chargeback',1000,'UGX',$2)",[refund.id,refund.reference]),
      /must reference a settled capture/i);
    const debitCapture=await transaction({direction:'debit'});
    await rejects(()=>asActor(finance,
      "select public.open_payment_dispute($1,null,'chargeback',1000,'UGX',$2)",[debitCapture.id,debitCapture.reference]),
      /must reference a settled capture/i);
  });

  await test('chargeback writer rechecks legacy disputes against settled credit captures',async()=>{
    const invalidCaptures=[
      ['debit',await transaction({direction:'debit'})],
      ['pending',await transaction({status:'pending'})],
      ['refund',await transaction({type:'refund'})],
    ];
    for(const [label,source] of invalidCaptures){
      const disputeId=(await q(`insert into public.payment_disputes
        (financial_transaction_id,dispute_type,provider,disputed_amount_minor,currency_code,
         status,resolved_at,resolution_notes)
        values($1,'chargeback','mockpay',1000,'UGX','lost',now(),'Legacy status row') returning id`,
        [source.id])).rows[0].id;
      await rejects(()=>recordChargeback(finance,disputeId,500,`CB-${label.toUpperCase()}-LEGACY`),
        /not a settled credit capture/i);
    }
  });

  await test('a lost dispute needs provider evidence before an idempotent chargeback ledger entry',async()=>{
    const payer=await payerCapture({amount:10000,currency:'UGX'});
    const disputeId=(await asActor(finance,
      "select public.open_payment_dispute($1,$2,'chargeback',8000,'UGX',$3) id",
      [payer.transactionId,payer.order,payer.reference])).rows[0].id;

    await rejects(()=>recordChargeback(ordinary,disputeId,6000,'CB-EVENT-1'),
      /only a finance admin or platform admin/i);
    await rejects(()=>recordChargeback(support,disputeId,6000,'CB-EVENT-1'),
      /only a finance admin or platform admin/i);
    await rejects(()=>recordChargeback(governance,disputeId,6000,'CB-EVENT-1'),
      /only a finance admin or platform admin/i);
    await rejects(()=>recordChargeback(finance,disputeId,6000,'CB-EVENT-1'),
      /only after the dispute is lost/i);
    await rejects(()=>recordChargeback(finance,disputeId,6000,'CB-EVENT-1',
      'provider-case/export.pdf','Provider settlement confirmed outside the platform',false),
      /explicitly confirm that the provider recorded this chargeback/i);
    await rejects(()=>recordChargeback(finance,disputeId,6000,'  '),
      /provider chargeback reference/i);
    await rejects(()=>recordChargeback(finance,disputeId,6000,'CB-EVENT-1','  '),
      /reference to retained provider evidence/i);
    await asActor(finance,"select public.update_payment_dispute($1,'under_review','Review started')",[disputeId]);
    await asActor(finance,"select public.update_payment_dispute($1,'lost','Provider confirmed the payer prevailed')",[disputeId]);
    await rejects(()=>recordChargeback(finance,disputeId,8001,'CB-EVENT-1'),
      /cannot exceed the amount under dispute/i);
    const id=await recordChargeback(finance,disputeId,6000,'CB-EVENT-1','provider-case/export.pdf');
    const row=(await q(`select transaction_type,direction,amount_minor,currency_code,provider,
        provider_reference,status,order_id,billing_account_id
      from public.financial_transactions where id=$1`,[id])).rows[0];
    assert(row.transaction_type==='chargeback'&&row.direction==='debit'&&row.status==='settled');
    assert(Number(row.amount_minor)===6000&&row.currency_code==='UGX'&&row.provider==='mockpay');
    assert(row.order_id===payer.order&&row.billing_account_id===payer.account);
    assert(row.provider_reference==='CB-EVENT-1');

    const recorded=(await q(`select payment_dispute_id,financial_transaction_id,provider_reference,
        evidence_reference,reason,amount_minor,currency_code,recorded_by
      from public.payment_dispute_chargebacks where financial_transaction_id=$1`,[id])).rows[0];
    assert(recorded.payment_dispute_id===disputeId&&recorded.financial_transaction_id===id);
    assert(recorded.evidence_reference==='provider-case/export.pdf'&&recorded.recorded_by===finance);
    assert(recorded.reason==='Provider confirmed the settled chargeback');
    assert(Number(recorded.amount_minor)===6000&&recorded.currency_code==='UGX');
    const providerReference=(await q(`select provider,reference_type,reference_value
      from public.transaction_provider_references where financial_transaction_id=$1`,[id])).rows[0];
    assert(providerReference.provider==='mockpay'&&providerReference.reference_type==='dispute');
    assert(providerReference.reference_value==='CB-EVENT-1');
    assert(await recordChargeback(finance,disputeId,6000,'CB-EVENT-1','provider-case/export.pdf')===id,
      'a replay did not return the existing ledger transaction');
    await rejects(()=>recordChargeback(finance,disputeId,6000,'CB-EVENT-1','provider-case/export.pdf',
      'A different explanation'),/already recorded with different facts/i);
    await rejects(()=>recordChargeback(finance,disputeId,7000,'CB-EVENT-1','provider-case/export.pdf'),
      /already recorded with different facts/i);
    const hidden=(await asActor(ordinary,
      `select count(*)::int n from public.payment_dispute_chargebacks where financial_transaction_id=$1`,[id])).rows[0].n;
    assert(hidden===0,'an ordinary account could read staff-only provider evidence');
    const visible=(await asActor(finance,
      `select count(*)::int n from public.payment_dispute_chargebacks where financial_transaction_id=$1`,[id])).rows[0].n;
    assert(visible===1,'finance staff could not read their recorded chargeback');
    const supportVisible=(await asActor(support,
      `select count(*)::int n from public.payment_dispute_chargebacks where financial_transaction_id=$1`,[id])).rows[0].n;
    const governanceVisible=(await asActor(governance,
      `select count(*)::int n from public.payment_dispute_chargebacks where financial_transaction_id=$1`,[id])).rows[0].n;
    assert(supportVisible===0&&governanceVisible===0,
      'non-finance privileged staff could read provider/evidence references');
    for(const nonFinance of [support,governance]){
      const related=(await asActor(nonFinance,
        `select
           (select count(*)::int from public.financial_transactions where id=$1) ledger_rows,
           (select count(*)::int from public.transaction_provider_references
             where financial_transaction_id=$1 and reference_type='dispute') reference_rows`,[id])).rows[0];
      assert(related.ledger_rows===0&&related.reference_rows===0,
        'non-finance privileged staff could read chargeback references through a related table');
    }
    await rejects(()=>asActor(finance,
      `insert into public.payment_dispute_chargebacks
        (payment_dispute_id,financial_transaction_id,provider,provider_reference,
         evidence_reference,amount_minor,currency_code,reason,recorded_by)
       values($1,$2,'mockpay','CB-DIRECT','evidence',1,'UGX','reason',$3)`,
      [disputeId,id,finance]),/permission denied/i);
    await rejects(()=>asActor(finance,
      `insert into public.financial_transactions
        (transaction_type,direction,amount_minor,currency_code,provider,provider_reference,status)
       values('chargeback','debit',1,'UGX','mockpay','CB-DIRECT-LEDGER','settled')`),
      /permission denied/i);
    const directLedgerUpdate=await asActor(finance,
      `update public.financial_transactions set amount_minor=1 where id=$1 returning id`,[id]);
    const directLedgerDelete=await asActor(finance,
      `delete from public.financial_transactions where id=$1 returning id`,[id]);
    assert(directLedgerUpdate.rows.length===0&&directLedgerDelete.rows.length===0,
      'finance staff could directly edit or delete an append-only ledger movement');
    await rejects(()=>asActor(finance,
      `insert into public.transaction_provider_references
        (financial_transaction_id,provider,reference_type,reference_value)
       values($1,'mockpay','dispute','FINANCE-DIRECT')`,[id]),
      /row-level security/i);
    for(const nonFinance of [support,governance]){
      for(const referenceType of ['dispute','webhook']){
        await rejects(()=>asActor(nonFinance,
          `insert into public.transaction_provider_references
            (financial_transaction_id,provider,reference_type,reference_value)
           values($1,'mockpay',$2,$3)`,[id,referenceType,`NON-FINANCE-${referenceType}`]),
          /row-level security/i);
      }
    }
    await rejects(()=>asActor(finance,
      `update public.payment_dispute_chargebacks set amount_minor=1 where financial_transaction_id=$1`,[id]),
      /permission denied/i);
    await rejects(()=>q(
      `update public.payment_dispute_chargebacks set amount_minor=1 where financial_transaction_id=$1`,[id]),
      /append-only/i);
    await rejects(()=>q(
      `delete from public.payment_dispute_chargebacks where financial_transaction_id=$1`,[id]),
      /append-only/i);

    const audit=(await q(`select target_id,action,detail from public.governance_audit_events
      where target_type='payment_dispute_chargeback' and target_id=(
        select id from public.payment_dispute_chargebacks where financial_transaction_id=$1)`,[id])).rows[0];
    assert(audit.action==='payment.chargeback_recorded');
    assert(audit.detail.financial_transaction_id===id&&audit.detail.dispute_id===disputeId);
    const supportAudit=(await asActor(support,
      `select detail from public.governance_audit_events
        where action='payment.chargeback_recorded' and target_id=$1`,[audit.target_id])).rows[0]?.detail;
    assert(supportAudit,'the generic audit event was not readable to support');
    for(const privateField of ['provider_reference','evidence_reference','reason']){
      assert(!(privateField in supportAudit),`the shared audit exposed ${privateField}`);
    }
  });

  await test('partial provider chargebacks cannot exceed the dispute or the original capture',async()=>{
    const payer=await payerCapture({amount:10000,currency:'UGX'});
    const first=(await asActor(finance,
      "select public.open_payment_dispute($1,$2,'chargeback',8000,'UGX',$3) id",
      [payer.transactionId,payer.order,payer.reference])).rows[0].id;
    await asActor(finance,"select public.update_payment_dispute($1,'under_review','Review')",[first]);
    await asActor(finance,"select public.update_payment_dispute($1,'lost','Provider upheld the chargeback')",[first]);
    await recordChargeback(finance,first,6000,'CB-FIRST');
    await rejects(()=>recordChargeback(finance,first,3000,'CB-OVER-DISPUTE'),
      /cannot exceed the disputed amount/i);

    const second=(await asActor(finance,
      "select public.open_payment_dispute($1,$2,'chargeback',6000,'UGX',$3) id",
      [payer.transactionId,payer.order,payer.reference])).rows[0].id;
    await asActor(finance,"select public.update_payment_dispute($1,'under_review','Review')",[second]);
    await asActor(finance,"select public.update_payment_dispute($1,'lost','Provider upheld the second chargeback')",[second]);
    await rejects(()=>recordChargeback(finance,second,5000,'CB-OVER-CAP'),
      /cannot exceed the original settled capture/i);
  });

  await test('chargebacks respect pending and completed refunds on the disputed order',async()=>{
    const payer=await payerCapture({amount:10000,currency:'UGX'});
    const disputeId=await openCase(payer.transactionId,payer.order,10000,payer.reference);
    await asActor(finance,"select public.update_payment_dispute($1,'under_review','Review')",[disputeId]);
    await asActor(finance,"select public.update_payment_dispute($1,'lost','Provider upheld the chargeback')",[disputeId]);

    const refundId=(await q(`insert into public.refund_transactions
      (order_id,capture_transaction_id,amount_minor,currency_code,status,provider,provider_reference)
      values($1,$2,3000,'UGX','pending','mockpay','REFUND-COMBINED-1') returning id`,
      [payer.order,payer.transactionId])).rows[0].id;
    await rejects(()=>recordChargeback(finance,disputeId,8000,'CB-COMBINED-PENDING'),
      /chargeback amount plus pending refunds/i);

    await q(`update public.refund_transactions set status='completed',refunded_at=now(),
      processed_by=$2 where id=$1`,[refundId,finance]);
    await rejects(()=>recordChargeback(finance,disputeId,8000,'CB-COMBINED-SETTLED'),
      /chargeback amount plus pending refunds/i);
    await recordChargeback(finance,disputeId,7000,'CB-COMBINED-REMAINDER');
    const returned=(await q(`select sum(amount_minor)::bigint amount
      from public.financial_transactions where order_id=$1 and status='settled'
       and transaction_type in ('refund','chargeback')`,[payer.order])).rows[0].amount;
    assert(Number(returned)===10000,'the combined completed refund and chargeback exceeded or undershot the capture');
  });

  await test('governance admin cannot alter finance-managed disputes',async()=>{
    const txn=await transaction();
    await rejects(()=>asActor(governance,
      "select public.open_payment_dispute($1,null,'chargeback',1000,'UGX',$2)",[txn.id,txn.reference]),
      /only a finance admin or platform admin/i);
  });
}
