-- Provider-confirmed chargeback ledger records.
--
-- A staff dispute outcome is not itself a money movement. Finance records a
-- chargeback only after confirming the provider settlement outside this app and
-- preserving a reference to that evidence. This migration makes the internal
-- ledger and payer statement reflect the confirmed event; it does not submit
-- evidence, call a provider, or move funds.

create table public.payment_dispute_chargebacks (
  id uuid primary key default gen_random_uuid(),
  payment_dispute_id uuid not null
    references public.payment_disputes (id) on delete restrict,
  financial_transaction_id uuid not null unique
    references public.financial_transactions (id) on delete restrict,
  provider text not null check (length(trim(provider)) between 1 and 80),
  provider_reference text not null
    check (length(trim(provider_reference)) between 1 and 300),
  evidence_reference text not null
    check (length(trim(evidence_reference)) between 1 and 500),
  amount_minor bigint not null check (amount_minor > 0),
  currency_code char(3) not null check (currency_code ~ '^[A-Z]{3}$'),
  reason text not null check (length(trim(reason)) between 1 and 1000),
  recorded_by uuid not null
    references public.user_profiles (user_id) on delete restrict,
  recorded_at timestamptz not null default now(),
  constraint payment_dispute_chargebacks_provider_reference_unique
    unique (provider, provider_reference)
);

create index payment_dispute_chargebacks_dispute_idx
  on public.payment_dispute_chargebacks (payment_dispute_id, recorded_at, id);

-- The older case-table policy exposed dispute references to every privileged
-- role and permitted direct staff inserts. Keep case reads with the finance
-- writers, and make the audited RPCs the only mutation path.
drop policy if exists pd_read on public.payment_disputes;
create policy pd_read on public.payment_disputes
  for select to authenticated using (
    public.has_role(public.current_user_id(), 'platform_admin')
    or public.has_role(public.current_user_id(), 'finance_admin')
  );
drop policy if exists pd_write on public.payment_disputes;
revoke all on table public.payment_disputes from public, anon, authenticated;
grant select on table public.payment_disputes to authenticated;

alter table public.payment_dispute_chargebacks enable row level security;
-- Provider/evidence references are narrower than general staff visibility:
-- only finance and platform administrators may read these records.
create policy payment_dispute_chargebacks_read on public.payment_dispute_chargebacks
  for select to authenticated using (
    public.has_role(public.current_user_id(), 'platform_admin')
    or public.has_role(public.current_user_id(), 'finance_admin')
  );

-- Do not let the event reference escape through the general staff policies on
-- the ledger or its reference index. Other transaction types keep their
-- existing visibility; chargeback movements/references are finance-only.
drop policy if exists ft_read on public.financial_transactions;
create policy ft_read on public.financial_transactions
  for select to authenticated using (
    public.staff_only()
    and (transaction_type <> 'chargeback'
         or public.has_role(public.current_user_id(), 'platform_admin')
         or public.has_role(public.current_user_id(), 'finance_admin'))
  );

drop policy if exists tpr_read on public.transaction_provider_references;
create policy tpr_read on public.transaction_provider_references
  for select to authenticated using (
    public.staff_only()
    and (
      public.has_role(public.current_user_id(), 'platform_admin')
      or public.has_role(public.current_user_id(), 'finance_admin')
      or (
        reference_type <> 'dispute'
        and exists (
          select 1 from public.financial_transactions ft
           where ft.id = public.transaction_provider_references.financial_transaction_id
        )
      )
    )
  );

-- Only the audited SECURITY DEFINER writer may add dispute references.
-- Other staff references remain writable for visible transactions, but a
-- mismatched type cannot be attached to a hidden chargeback ledger row.
drop policy if exists tpr_write on public.transaction_provider_references;
create policy tpr_write on public.transaction_provider_references
  for insert to authenticated with check (
    public.staff_only()
    and reference_type <> 'dispute'
    and exists (
      select 1 from public.financial_transactions ft
       where ft.id = public.transaction_provider_references.financial_transaction_id
    )
  );

revoke all on table public.payment_dispute_chargebacks from public, anon, authenticated;
grant select on table public.payment_dispute_chargebacks to authenticated;

create or replace function public.reject_payment_dispute_chargeback_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception
    'provider-confirmed chargeback records are append-only; record a separate event rather than editing history'
    using errcode = 'insufficient_privilege';
end;
$$;

create trigger payment_dispute_chargebacks_append_only
  before update or delete on public.payment_dispute_chargebacks
  for each row execute function public.reject_payment_dispute_chargeback_mutation();

create or replace function public.open_payment_dispute(
  p_financial_transaction_id uuid,
  p_order_id uuid,
  p_dispute_type text,
  p_disputed_amount_minor bigint,
  p_currency_code text,
  p_provider_reference text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_user_id();
  v_tx public.financial_transactions;
  v_reference text := nullif(btrim(coalesce(p_provider_reference, '')), '');
  v_id uuid;
begin
  if v_actor is null or not (
    public.has_role(v_actor, 'platform_admin') or public.has_role(v_actor, 'finance_admin')
  ) then
    raise exception 'only a finance admin or platform admin may open a payment dispute'
      using errcode = 'insufficient_privilege';
  end if;

  select * into v_tx
    from public.financial_transactions
   where id = p_financial_transaction_id;
  if not found then
    raise exception 'financial transaction % not found', p_financial_transaction_id
      using errcode = 'no_data_found';
  end if;
  if v_tx.transaction_type <> 'capture' or v_tx.status <> 'settled'
     or v_tx.direction <> 'credit' then
    raise exception 'a payment dispute must reference a settled capture transaction with credit direction'
      using errcode = 'check_violation';
  end if;
  if p_order_id is not null and v_tx.order_id is distinct from p_order_id then
    raise exception 'the financial transaction does not belong to the named order'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_dispute_type is null or p_dispute_type not in
    ('chargeback', 'fraud', 'unauthorised', 'not_received', 'other') then
    raise exception 'unsupported dispute type: %', p_dispute_type
      using errcode = 'invalid_parameter_value';
  end if;
  if p_disputed_amount_minor is null or p_disputed_amount_minor <= 0
     or p_disputed_amount_minor > v_tx.amount_minor then
    raise exception 'disputed amount must be greater than zero and no more than the transaction amount'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_currency_code is null or p_currency_code !~ '^[A-Z]{3}$'
     or p_currency_code <> v_tx.currency_code::text then
    raise exception 'dispute currency must match the transaction currency'
      using errcode = 'invalid_parameter_value';
  end if;
  if v_reference is not null and length(v_reference) > 300 then
    raise exception 'provider reference is too long'
      using errcode = 'invalid_parameter_value';
  end if;
  if v_reference is not null and v_tx.provider_reference is not null
     and v_reference <> v_tx.provider_reference then
    raise exception 'provider reference does not match the financial transaction'
      using errcode = 'invalid_parameter_value';
  end if;

  insert into public.payment_disputes
    (financial_transaction_id, order_id, dispute_type, provider, provider_reference,
     disputed_amount_minor, currency_code, status)
  values
    (p_financial_transaction_id, coalesce(p_order_id, v_tx.order_id), p_dispute_type,
     coalesce(v_tx.provider, 'manual'), v_reference, p_disputed_amount_minor,
     p_currency_code, 'open')
  returning id into v_id;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values(v_actor, 'payment.dispute_opened', 'payment_dispute', v_id,
    jsonb_build_object('financial_transaction_id', p_financial_transaction_id,
      'order_id', coalesce(p_order_id, v_tx.order_id), 'dispute_type', p_dispute_type,
      'amount_minor', p_disputed_amount_minor, 'currency_code', p_currency_code));
  return v_id;
end;
$$;
revoke all on function public.open_payment_dispute(uuid, uuid, text, bigint, text, text)
  from public, anon;
grant execute on function public.open_payment_dispute(uuid, uuid, text, bigint, text, text)
  to authenticated;

-- Resolution notes stay in the finance-only case row, not the audit stream
-- shared with support. Arbitrary provider/evidence details in those notes must
-- not escape through governance_audit_events.
create or replace function public.update_payment_dispute(
  p_dispute_id uuid,
  p_status text,
  p_resolution_notes text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_user_id();
  v_dispute public.payment_disputes;
  v_note text := nullif(btrim(coalesce(p_resolution_notes, '')), '');
  v_terminal boolean;
begin
  if v_actor is null or not (
    public.has_role(v_actor, 'platform_admin') or public.has_role(v_actor, 'finance_admin')
  ) then
    raise exception 'only a finance admin or platform admin may update a payment dispute'
      using errcode = 'insufficient_privilege';
  end if;

  select * into v_dispute
    from public.payment_disputes
   where id = p_dispute_id
   for update;
  if not found then
    raise exception 'payment dispute % not found', p_dispute_id
      using errcode = 'no_data_found';
  end if;
  if p_status is null or p_status not in
    ('under_review', 'evidence_submitted', 'won', 'lost', 'withdrawn') then
    raise exception 'unsupported dispute transition: %', p_status
      using errcode = 'invalid_parameter_value';
  end if;
  if v_note is null then
    raise exception 'a written dispute note is required'
      using errcode = 'invalid_parameter_value';
  end if;
  if v_dispute.status in ('won', 'lost', 'withdrawn') then
    if v_dispute.status = p_status then return false; end if;
    raise exception 'a resolved dispute cannot be changed'
      using errcode = 'check_violation';
  end if;
  if not (
    (v_dispute.status = 'open' and p_status in ('under_review', 'withdrawn'))
    or (v_dispute.status = 'under_review' and p_status in
      ('evidence_submitted', 'won', 'lost', 'withdrawn'))
    or (v_dispute.status = 'evidence_submitted' and p_status in
      ('won', 'lost', 'withdrawn'))
  ) then
    raise exception 'dispute cannot move from % to %', v_dispute.status, p_status
      using errcode = 'check_violation';
  end if;

  v_terminal := p_status in ('won', 'lost', 'withdrawn');
  update public.payment_disputes
     set status = p_status,
         resolved_at = case when v_terminal then now() else null end,
         resolution_notes = v_note
   where id = p_dispute_id;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values(v_actor, 'payment.dispute_status_changed', 'payment_dispute', p_dispute_id,
    jsonb_build_object('from_status', v_dispute.status, 'to_status', p_status));
  return true;
end;
$$;
revoke all on function public.update_payment_dispute(uuid, text, text)
  from public, anon;
grant execute on function public.update_payment_dispute(uuid, text, text)
  to authenticated;
comment on function public.update_payment_dispute(uuid, text, text) is
  'Advances finance-managed cases through documented transitions. Notes are retained on the finance-only case row and intentionally omitted from shared audit metadata.';

create or replace function public.record_payment_chargeback(
  p_dispute_id uuid,
  p_amount_minor bigint,
  p_provider_reference text,
  p_evidence_reference text,
  p_reason text,
  p_provider_confirmed boolean
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_user_id();
  v_dispute public.payment_disputes;
  v_capture public.financial_transactions;
  v_existing public.payment_dispute_chargebacks;
  v_provider_reference text := nullif(btrim(coalesce(p_provider_reference, '')), '');
  v_evidence_reference text := nullif(btrim(coalesce(p_evidence_reference, '')), '');
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_order_id uuid;
  v_billing_account_id uuid;
  v_prior_dispute_chargebacks numeric;
  v_prior_chargebacks numeric;
  v_pending_refunds numeric;
  v_available_balance numeric;
  v_transaction_id uuid;
  v_chargeback_id uuid;
begin
  if v_actor is null or not (
    public.has_role(v_actor, 'platform_admin') or public.has_role(v_actor, 'finance_admin')
  ) then
    raise exception 'only a finance admin or platform admin may record a payment chargeback'
      using errcode = 'insufficient_privilege';
  end if;
  if p_provider_confirmed is distinct from true then
    raise exception 'explicitly confirm that the provider recorded this chargeback before recording it'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_dispute_id is null then
    raise exception 'a dispute id is required'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_amount_minor is null or p_amount_minor <= 0 then
    raise exception 'chargeback amount must be a positive whole number of minor units'
      using errcode = 'invalid_parameter_value';
  end if;
  if v_provider_reference is null or length(v_provider_reference) > 300 then
    raise exception 'a provider chargeback reference under 300 characters is required'
      using errcode = 'invalid_parameter_value';
  end if;
  if v_evidence_reference is null or length(v_evidence_reference) > 500 then
    raise exception 'a reference to retained provider evidence under 500 characters is required'
      using errcode = 'invalid_parameter_value';
  end if;
  if v_reason is null or length(v_reason) > 1000 then
    raise exception 'a written reason under 1000 characters is required'
      using errcode = 'invalid_parameter_value';
  end if;

  select * into v_dispute
    from public.payment_disputes
   where id = p_dispute_id
   for update;
  if not found then
    raise exception 'payment dispute % not found', p_dispute_id
      using errcode = 'no_data_found';
  end if;
  if v_dispute.status <> 'lost' then
    raise exception 'a chargeback can be recorded only after the dispute is lost'
      using errcode = 'check_violation';
  end if;

  -- An exact provider event replay returns the same ledger id. A reused
  -- reference with different facts is a conflict, never a second movement.
  select * into v_existing
    from public.payment_dispute_chargebacks
   where provider = v_dispute.provider
     and provider_reference = v_provider_reference;
  if found then
    if v_existing.payment_dispute_id = v_dispute.id
       and v_existing.amount_minor = p_amount_minor
       and v_existing.currency_code::text = v_dispute.currency_code::text
       and v_existing.evidence_reference = v_evidence_reference
       and v_existing.reason = v_reason then
      return v_existing.financial_transaction_id;
    end if;
    raise exception 'provider chargeback reference is already recorded with different facts'
      using errcode = 'unique_violation';
  end if;

  -- Locking the capture serializes concurrent disputes against the same payment
  -- before the cumulative cap is checked.
  select * into v_capture
    from public.financial_transactions
   where id = v_dispute.financial_transaction_id
   for update;
  if not found or v_capture.transaction_type <> 'capture'
     or v_capture.direction <> 'credit' or v_capture.status <> 'settled' then
    raise exception 'the disputed transaction is not a settled credit capture'
      using errcode = 'check_violation';
  end if;
  if v_capture.currency_code::text <> v_dispute.currency_code::text then
    raise exception 'dispute currency no longer matches the settled capture'
      using errcode = 'check_violation';
  end if;
  if p_amount_minor > v_dispute.disputed_amount_minor then
    raise exception 'chargeback amount cannot exceed the amount under dispute'
      using errcode = 'invalid_parameter_value';
  end if;

  v_order_id := coalesce(v_dispute.order_id, v_capture.order_id);
  -- Refund approval takes this same order-row lock before creating its pending
  -- refund. Settlement changes the pending refund first; its ledger trigger
  -- writes the settled movement and updates this order row before commit. Until
  -- that transaction commits, this balance query still sees the refund as
  -- pending and reserves its amount. A chargeback that gets here first forces a
  -- later approval through the existing refund-ceiling check against the new
  -- ledger balance.
  select billing_account_id into v_billing_account_id
    from public.orders
   where id = v_order_id
   for update;
  if v_order_id is null or not found then
    v_billing_account_id := v_capture.billing_account_id;
  end if;
  if v_billing_account_id is null then
    raise exception 'the disputed payment has no payer billing account for its statement'
      using errcode = 'check_violation';
  end if;
  if v_provider_reference = coalesce(v_capture.provider_reference, '') then
    raise exception 'use the provider reference for the chargeback event, not the original capture'
      using errcode = 'invalid_parameter_value';
  end if;
  if exists (
    select 1 from public.financial_transactions ft
     where ft.provider = v_dispute.provider
       and ft.provider_reference = v_provider_reference
  ) or exists (
    select 1 from public.transaction_provider_references tpr
     where tpr.provider = v_dispute.provider
       and tpr.reference_type = 'dispute'
       and tpr.reference_value = v_provider_reference
  ) then
    raise exception 'provider reference already belongs to another financial transaction or dispute event'
      using errcode = 'unique_violation';
  end if;

  select coalesce(sum(pc.amount_minor), 0) into v_prior_dispute_chargebacks
    from public.payment_dispute_chargebacks pc
   where pc.payment_dispute_id = v_dispute.id;
  if v_prior_dispute_chargebacks + p_amount_minor > v_dispute.disputed_amount_minor then
    raise exception 'chargeback records for this dispute cannot exceed the disputed amount'
      using errcode = 'check_violation';
  end if;

  select coalesce(sum(pc.amount_minor), 0) into v_prior_chargebacks
    from public.payment_dispute_chargebacks pc
    join public.payment_disputes prior_d on prior_d.id = pc.payment_dispute_id
   where prior_d.financial_transaction_id = v_capture.id;
  if v_prior_chargebacks + p_amount_minor > v_capture.amount_minor then
    raise exception 'recorded chargebacks cannot exceed the original settled capture'
      using errcode = 'check_violation';
  end if;

  -- Refunds and chargebacks are both returned amounts. Do not record a
  -- chargeback against value already returned or reserved by an in-flight
  -- refund; otherwise the combined movements could exceed the payer's capture.
  if v_order_id is not null then
    select coalesce(sum(rt.amount_minor), 0) into v_pending_refunds
      from public.refund_transactions rt
     where rt.order_id = v_order_id
       and rt.status = 'pending';
    v_available_balance := public.refundable_amount(v_order_id);
    if v_pending_refunds + p_amount_minor > v_available_balance then
      raise exception 'chargeback amount plus pending refunds cannot exceed the remaining settled capture balance'
        using errcode = 'check_violation';
    end if;
  end if;

  insert into public.financial_transactions
    (order_id, payment_attempt_id, billing_account_id, transaction_type, direction,
     amount_minor, currency_code, provider, provider_reference, status, occurred_at)
  values
    (v_order_id, v_capture.payment_attempt_id, v_billing_account_id, 'chargeback', 'debit',
     p_amount_minor, v_dispute.currency_code, v_dispute.provider, v_provider_reference,
     'settled', now())
  returning id into v_transaction_id;

  insert into public.transaction_provider_references
    (financial_transaction_id, provider, reference_type, reference_value)
  values (v_transaction_id, v_dispute.provider, 'dispute', v_provider_reference);

  insert into public.payment_dispute_chargebacks
    (payment_dispute_id, financial_transaction_id, provider, provider_reference,
     evidence_reference, amount_minor, currency_code, reason, recorded_by)
  values
    (v_dispute.id, v_transaction_id, v_dispute.provider, v_provider_reference,
     v_evidence_reference, p_amount_minor, v_dispute.currency_code, v_reason, v_actor)
  returning id into v_chargeback_id;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values(v_actor, 'payment.chargeback_recorded', 'payment_dispute_chargeback', v_chargeback_id,
    jsonb_build_object('dispute_id', v_dispute.id,
      'capture_transaction_id', v_capture.id,
      'financial_transaction_id', v_transaction_id,
      'order_id', v_order_id,
      'amount_minor', p_amount_minor,
      'currency_code', v_dispute.currency_code));
  return v_transaction_id;
end;
$$;
revoke all on function public.record_payment_chargeback(uuid, bigint, text, text, text, boolean)
  from public, anon;
grant execute on function public.record_payment_chargeback(uuid, bigint, text, text, text, boolean)
  to authenticated;

comment on function public.record_payment_chargeback(uuid, bigint, text, text, text, boolean) is
  'Finance/platform admin only. Requires the operator to attest that the provider recorded the chargeback; records an append-only settled debit and an evidence reference. This attestation is not independently provider-verified; no provider request or funds transfer is performed.';

create or replace function public.my_statement(p_billing_account_id uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_actor      uuid := public.current_user_id();
  v_account    record;
  v_accounts   jsonb := '[]'::jsonb;
  v_currencies jsonb;
begin
  if v_actor is null then
    raise exception 'sign in to read what you have paid'
      using errcode = 'insufficient_privilege';
  end if;

  -- Rule 4. Asked for an account by name, and not on it, is an error rather
  -- than an empty answer — an empty statement and a refused one must not look
  -- the same.
  if p_billing_account_id is not null and not exists (
    select 1
      from public.billing_account_memberships m
     where m.billing_account_id = p_billing_account_id
       and m.user_id = v_actor
       and m.status = 'active'
  ) then
    raise exception 'you are not a member of that billing account'
      using errcode = 'insufficient_privilege';
  end if;

  for v_account in
    select a.id, a.display_name, a.billing_country, a.billing_currency
      from public.billing_accounts a
      join public.billing_account_memberships m
        on m.billing_account_id = a.id
       and m.user_id = v_actor
       and m.status = 'active'
     where a.deleted_at is null
       and (p_billing_account_id is null or a.id = p_billing_account_id)
     order by a.created_at
  loop
    with moved as (
      -- What the payer was charged: the order as it settled. The ledger's
      -- capture row says the same thing, but the order is the figure the payer
      -- can check against their own bank statement, and it is theirs to read.
      select 'charge'::text  as kind,
             o.paid_at       as occurred_at,
             o.id            as order_id,
             o.order_number::text as order_number,
             o.total_minor   as amount_minor,
             o.currency_code::text as currency_code,
             'out'::text     as direction,
             coalesce(
               (select oi.item_snapshot->>'title'
                  from public.order_items oi
                 where oi.order_id = o.id
                 order by oi.id
                 limit 1),
               'Order ' || coalesce(o.order_number::text, '')) as description,
             o.id::text      as tiebreak
        from public.orders o
       where o.billing_account_id = v_account.id
         and o.paid_at is not null
         and o.deleted_at is null
      union all
      -- What came back. Only a completed refund transaction is money, and the
      -- same row is what writes the ledger entry, so the two cannot disagree.
      select 'refund', rt.refunded_at, rt.order_id, o.order_number::text,
             rt.amount_minor, rt.currency_code::text, 'in',
             coalesce(
               (select oi.item_snapshot->>'title'
                  from public.order_items oi
                 where oi.order_id = o.id
                 order by oi.id
                 limit 1),
               'Order ' || coalesce(o.order_number::text, '')),
             rt.id::text
        from public.refund_transactions rt
        join public.orders o on o.id = rt.order_id
       where o.billing_account_id = v_account.id
         and rt.status = 'completed'
      union all
      -- A settled chargeback is money returned from the payer's perspective.
      -- The ledger row is included only after finance has recorded the provider
      -- confirmation; an unresolved/partial dispute remains in waiting_rows.
      select 'chargeback', ft.occurred_at, ft.order_id, o.order_number::text,
             ft.amount_minor, ft.currency_code::text, 'in',
             case when o.id is null then null
                  else coalesce(
                    (select oi.item_snapshot->>'title'
                       from public.order_items oi
                      where oi.order_id = o.id
                      order by oi.id
                      limit 1),
                    'Order ' || coalesce(o.order_number::text, ''))
             end,
             'chargeback:' || ft.id::text
        from public.financial_transactions ft
        left join public.orders o on o.id = ft.order_id
       where coalesce(o.billing_account_id, ft.billing_account_id) = v_account.id
         and ft.transaction_type = 'chargeback'
         and ft.status = 'settled'
    ),
    ranked as (
      select mv.*,
             sum(case when mv.direction = 'out' then mv.amount_minor
                      else -mv.amount_minor end)
               over (partition by mv.currency_code
                     order by mv.occurred_at, mv.tiebreak) as running
        from moved mv
    ),
    waiting_rows as (
      -- A request that already produced a refund transaction is represented by
      -- that transaction below, so it is not listed twice.
      --
      -- `decision_notes` is deliberately not carried. The admin form invites the
      -- decider to write down "what you checked", which is a note to colleagues
      -- rather than a letter to the customer; the same line separates internal
      -- support notes from the thread the requester reads. What the customer
      -- gets is the outcome and a pointer to Help, not somebody's working notes.
      select 'refund_request'::text as kind,
             r.created_at            as occurred_at,
             r.order_id              as order_id,
             o.order_number::text    as order_number,
             r.requested_amount_minor as amount_minor,
             r.currency_code::text   as currency_code,
             r.status                as status,
             r.reason                as reason,
             case r.status
               when 'requested' then 'Asked for. Nobody has decided yet.'
               when 'approved'  then 'Approved, but not sent. A refund is a transfer, not a click.'
               when 'rejected'  then 'Declined. Nothing was returned — Help can tell you why.'
               when 'withdrawn' then 'Withdrawn by whoever asked.'
             end as says
        from public.refund_requests r
        join public.orders o on o.id = r.order_id
       where o.billing_account_id = v_account.id
         and r.status in ('requested', 'approved', 'rejected', 'withdrawn')
         and not exists (
           select 1 from public.refund_transactions rt
            where rt.refund_request_id = r.id)
      union all
      select 'refund', rt.created_at, rt.order_id, o.order_number::text,
             rt.amount_minor, rt.currency_code::text, rt.status, null,
             case rt.status
               when 'pending' then 'Sent to the payment provider. Waiting for it to confirm.'
               when 'failed'  then 'The provider refused it. Nothing was returned.'
             end
        from public.refund_transactions rt
        join public.orders o on o.id = rt.order_id
       where o.billing_account_id = v_account.id
         and rt.status in ('pending', 'failed')
      union all
      select 'dispute', d.opened_at, d.order_id, o.order_number::text,
             case when d.status = 'lost' then
               greatest(d.disputed_amount_minor - coalesce((
                 select sum(pc.amount_minor)
                   from public.payment_dispute_chargebacks pc
                  where pc.payment_dispute_id = d.id), 0), 0)::bigint
               else d.disputed_amount_minor end,
             d.currency_code::text, d.status, null,
             case d.status
               when 'open'              then 'Your bank opened a case. Nothing has moved in this record.'
               when 'under_review'      then 'Your bank is reviewing it. Nothing has moved in this record.'
               when 'evidence_submitted' then 'Evidence has gone to your bank. Nothing has moved in this record.'
               when 'won'               then 'Decided in the platform''s favour, so nothing was returned.'
               when 'lost'              then 'Your bank decided in your favour. No chargeback is recorded for this amount, so it is not in the totals above.'
               when 'withdrawn'         then 'The case was withdrawn.'
             end
        from public.payment_disputes d
        join public.financial_transactions source_tx on source_tx.id = d.financial_transaction_id
        left join public.orders o on o.id = d.order_id
       where coalesce(o.billing_account_id, source_tx.billing_account_id) = v_account.id
         and (d.status <> 'lost' or d.disputed_amount_minor > coalesce((
           select sum(pc.amount_minor)
             from public.payment_dispute_chargebacks pc
            where pc.payment_dispute_id = d.id), 0))
    )
    select coalesce(
             jsonb_agg(
               jsonb_build_object(
                 'currencyCode',  k.currency_code,
                 'chargedMinor',  coalesce(r.charged, 0)::text,
                 'refundedMinor', coalesce(r.refunded, 0)::text,
                 'chargebackMinor', coalesce(r.chargeback, 0)::text,
                 'returnedMinor', (coalesce(r.refunded, 0) + coalesce(r.chargeback, 0))::text,
                 -- Rule 3. The balance is what moved, not what was asked for.
                 'netMinor',      (coalesce(r.charged, 0) - coalesce(r.refunded, 0) - coalesce(r.chargeback, 0))::text,
                 'moved',         coalesce(r.moved, '[]'::jsonb),
                 'notYetMoney',   coalesce(w.waiting, '[]'::jsonb)
               )
               order by k.currency_code
             ),
             '[]'::jsonb
           )
      into v_currencies
      from (
        select currency_code from ranked
        union
        select currency_code from waiting_rows
      ) k
      left join (
        select currency_code,
               coalesce(sum(amount_minor) filter (where kind = 'charge'), 0) as charged,
               coalesce(sum(amount_minor) filter (where kind = 'refund'), 0) as refunded,
               coalesce(sum(amount_minor) filter (where kind = 'chargeback'), 0) as chargeback,
               jsonb_agg(
                 jsonb_build_object(
                   'kind',         kind,
                   'occurredAt',   occurred_at,
                   'orderId',      order_id,
                   'orderNumber',  order_number,
                   'amountMinor',  amount_minor::text,
                   'direction',    direction,
                   'description',  description,
                   'runningMinor', running::text
                 )
                 order by occurred_at, tiebreak
               ) as moved
          from ranked
         group by currency_code
      ) r on r.currency_code = k.currency_code
      left join (
        select currency_code,
               jsonb_agg(
                 jsonb_build_object(
                   'kind',        kind,
                   'occurredAt',  occurred_at,
                   'orderId',     order_id,
                   'orderNumber', order_number,
                   'amountMinor', amount_minor::text,
                   'status',      status,
                   'reason',      reason,
                   'says',        says
                 )
                 order by occurred_at
               ) as waiting
          from waiting_rows
         group by currency_code
      ) w on w.currency_code = k.currency_code;

    v_accounts := v_accounts || jsonb_build_object(
      'billingAccountId', v_account.id,
      'displayName',      v_account.display_name,
      'billingCountry',   v_account.billing_country,
      'billingCurrency',  v_account.billing_currency,
      'currencies',       v_currencies);
  end loop;

  return jsonb_build_object(
    'generatedAt', now(),
    'accounts',    v_accounts);
end;
$$;

revoke all on function public.my_statement(uuid) from public, anon;
grant execute on function public.my_statement(uuid) to authenticated;

comment on function public.my_statement(uuid) is
  'What the signed-in payer has been charged and returned, per billing account and per currency. '
  'The running balance counts settled charges, refunds and provider-confirmed chargebacks only. '
  'Requests, pending refunds and unresolved or partly recorded disputes are listed separately. '
  'The caller''s own membership is checked here; there is no staff shortcut.';
