-- D4 local-only atomic settlement of a provider-confirmed renewal success.
--
-- A success is not an attempt-status update. It is one transaction that links
-- the persisted attempt to its paid order and settled capture, advances the
-- existing subscription from its paid-through boundary, refreshes allocated
-- access, and marks the attempt succeeded. If user cancellation races a request
-- already claimed by the worker, a confirmed capture is still recorded and the
-- newly paid term is honored while the subscription remains cancelled (with no
-- further renewal grace). It does not contact a provider, charge an account,
-- run a worker, or enable commerce.subscriptions.
--
-- Claims remain the code-gated point before any future provider request. This
-- writer is service-role-only and records an already-confirmed result; it is
-- intentionally able to account for a result that arrives after the renewal
-- switch is turned off.

alter table public.subscription_renewal_attempts
  add column settled_order_id uuid
    references public.orders(id) on delete restrict,
  add column financial_transaction_id uuid
    references public.financial_transactions(id) on delete restrict,
  add column settled_at timestamptz,
  add constraint subscription_renewal_attempt_settlement_agrees check (
    (status = 'succeeded'
      and settled_order_id is not null
      and financial_transaction_id is not null
      and settled_at is not null)
    or
    (status <> 'succeeded'
      and settled_order_id is null
      and financial_transaction_id is null
      and settled_at is null)
  );

create unique index subscription_renewal_attempt_settled_order_key
  on public.subscription_renewal_attempts(settled_order_id)
  where settled_order_id is not null;
create unique index subscription_renewal_attempt_settled_transaction_key
  on public.subscription_renewal_attempts(financial_transaction_id)
  where financial_transaction_id is not null;
create unique index subscription_renewal_one_success_per_cycle
  on public.subscription_renewal_attempts(subscription_id, current_period_end)
  where status = 'succeeded';

comment on column public.subscription_renewal_attempts.settled_order_id is
  'The immutable paid renewal order created in the same transaction as the settled capture and period/access extension.';
comment on column public.subscription_renewal_attempts.financial_transaction_id is
  'The settled capture for this attempt. Direct ledger and attempt-table writes remain unavailable to API roles.';
comment on column public.subscription_renewal_attempts.settled_at is
  'Database time at which order, capture, subscription period/access and successful attempt status committed together.';

-- The normal checkout trigger activates a pending subscription when its initial
-- plan order becomes paid. A renewal order also has a pinned plan-version line,
-- but it extends the already-existing subscription in the settlement writer;
-- it must not be mistaken for a second checkout activation.
create or replace function public.activate_paid_plan_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sub public.subscriptions;
  v_item record;
  v_start timestamptz;
  v_end timestamptz;
  v_learner uuid;
  v_kind text;
  v_alloc uuid;
begin
  if new.status <> 'paid' or old.status = 'paid' then
    return new;
  end if;

  for v_item in
    select oi.id, oi.plan_version_id, oi.item_snapshot, oi.order_id
      from public.order_items oi
     where oi.order_id = new.id
       and oi.plan_version_id is not null
       and coalesce(oi.item_snapshot ->> 'kind', '') <> 'subscription_renewal'
  loop
    select * into v_sub
      from public.subscriptions
     where origin_order_item_id = v_item.id
     for update;
    if not found then
      raise exception 'plan order item % has no pending subscription', v_item.id
        using errcode = 'check_violation';
    end if;
    if v_sub.status <> 'pending' then
      raise exception 'plan subscription % is %, not pending', v_sub.id, v_sub.status
        using errcode = 'check_violation';
    end if;

    v_start := coalesce(new.paid_at, now());
    select case pv.billing_interval
      when 'week' then v_start + interval '1 week'
      when 'month' then v_start + interval '1 month'
      when 'quarter' then v_start + interval '3 months'
      when 'year' then v_start + interval '1 year'
      else null
    end
      into v_end
      from public.plan_versions pv
     where pv.id = v_sub.plan_version_id;
    if v_end is null then
      raise exception 'plan version % has no supported recurring interval', v_sub.plan_version_id
        using errcode = 'check_violation';
    end if;

    perform set_config('app.subscription_writer', 'on', true);
    update public.subscriptions
       set status = 'active',
           started_at = v_start,
           current_period_start = v_start,
           current_period_end = v_end
     where id = v_sub.id;

    v_learner := nullif(v_item.item_snapshot ->> 'learner_profile_id', '')::uuid;
    if v_learner is null then
      raise exception 'the paid plan order does not identify its first learner'
        using errcode = 'check_violation';
    end if;
    select learner_type into v_kind
      from public.learner_profiles
     where id = v_learner;
    insert into public.family_plan_allocations
      (subscription_id, learner_profile_id, slot_type, effective_from, effective_until, status)
    values
      (v_sub.id, v_learner, case when v_kind = 'child' then 'child' else 'adult' end,
       v_start, v_end, 'active')
    returning id into v_alloc;
    perform public.grant_subscription_plan_entitlements(v_sub.id, v_learner);

    insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
    values (new.payment_confirmed_by, 'subscription.activated', 'subscription', v_sub.id,
      jsonb_build_object('order_id', new.id, 'learner_profile_id', v_learner,
        'period_start', v_start, 'period_end', v_end, 'allocation_id', v_alloc));
  end loop;
  return new;
end;
$$;

comment on function public.activate_paid_plan_order() is
  'Activates initial pending plan checkouts only. subscription_renewal lines are settled by settle_subscription_renewal(), which advances an existing subscription atomically.';

create or replace function public.settle_subscription_renewal(
  p_subscription_id uuid,
  p_current_period_end timestamptz,
  p_provider text,
  p_attempt smallint,
  p_idempotency_key text,
  p_provider_reference text,
  p_amount_minor bigint,
  p_currency_code text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_subscription public.subscriptions;
  v_attempt public.subscription_renewal_attempts;
  v_plan_interval text;
  v_price_id uuid;
  v_price_amount bigint;
  v_price_currency text;
  v_price_interval text;
  v_active_items integer;
  v_order public.orders;
  v_transaction public.financial_transactions;
  v_next_start timestamptz;
  v_next_end timestamptz;
  v_access_until timestamptz;
  v_now timestamptz := clock_timestamp();
  v_previous_writer text;
  v_allocations_restored integer := 0;
  v_grants_restored integer := 0;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only a trusted renewal worker may settle a successful attempt'
      using errcode = 'insufficient_privilege';
  end if;
  if p_subscription_id is null or p_current_period_end is null
     or p_provider is null or p_attempt is null or p_idempotency_key is null
     or p_provider_reference is null or p_amount_minor is null or p_currency_code is null then
    raise exception 'subscription, cycle, provider, attempt, idempotency key, provider reference and amount are required'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_provider <> lower(btrim(p_provider))
     or p_provider !~ '^[a-z][a-z0-9_-]{0,63}$' then
    raise exception 'a valid canonical provider id is required'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_attempt not between 0 and 3 then
    raise exception 'renewal attempt must be between zero and three'
      using errcode = 'invalid_parameter_value';
  end if;
  if length(btrim(p_idempotency_key)) not between 1 and 160
     or btrim(p_idempotency_key) <> p_idempotency_key
     or p_idempotency_key ~ '[[:cntrl:]]' then
    raise exception 'the persisted idempotency key is malformed'
      using errcode = 'invalid_parameter_value';
  end if;
  if length(btrim(p_provider_reference)) not between 1 and 512
     or btrim(p_provider_reference) <> p_provider_reference
     or p_provider_reference ~ '[[:cntrl:]]' then
    raise exception 'the provider reference is malformed'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_amount_minor <= 0 or p_currency_code !~ '^[A-Z]{3}$' then
    raise exception 'a positive whole-unit amount and uppercase ISO currency are required'
      using errcode = 'invalid_parameter_value';
  end if;

  -- Keep the same lock order as the claim writer: subscription, then attempt.
  -- A second delivery will therefore observe the first transaction's committed
  -- succeeded row and return already_settled rather than extending twice.
  select * into v_subscription
    from public.subscriptions s
   where s.id = p_subscription_id
   for update;
  if not found then
    return jsonb_build_object('kind', 'stale');
  end if;

  select * into v_attempt
    from public.subscription_renewal_attempts a
   where a.subscription_id = p_subscription_id
     and a.current_period_end = p_current_period_end
     and a.provider = p_provider
     and a.attempt_number = p_attempt
     and a.idempotency_key = p_idempotency_key
   for update;
  if not found then
    return jsonb_build_object('kind', 'stale');
  end if;

  if not exists (
    select 1
      from public.subscription_renewal_authorizations ra
     where ra.id = v_attempt.authorization_id
       and ra.subscription_id = p_subscription_id
       and ra.provider = p_provider
  ) then
    raise exception 'the persisted attempt authorization does not match this subscription and provider'
      using errcode = 'check_violation';
  end if;
  if p_amount_minor is distinct from v_attempt.amount_minor
     or p_currency_code is distinct from v_attempt.currency_code::text then
    raise exception 'provider-confirmed amount does not match the persisted attempt amount and currency'
      using errcode = 'check_violation';
  end if;
  if v_attempt.provider_reference is not null
     and v_attempt.provider_reference is distinct from p_provider_reference then
    raise exception 'provider reference does not match the persisted attempt reference'
      using errcode = 'check_violation';
  end if;

  if v_attempt.status = 'succeeded' then
    if v_attempt.settled_at is null
       or v_attempt.settled_order_id is null
       or v_attempt.financial_transaction_id is null
       or not exists (
         select 1
           from public.orders o
           join public.financial_transactions ft
             on ft.id = v_attempt.financial_transaction_id
            and ft.order_id = o.id
           join public.order_items oi
             on oi.order_id = o.id
            and oi.plan_version_id = v_subscription.plan_version_id
          where o.id = v_attempt.settled_order_id
            and o.billing_account_id = v_subscription.billing_account_id
            and o.status in ('paid', 'partially_refunded', 'refunded')
            and o.total_minor = v_attempt.amount_minor
            and o.currency_code::text = v_attempt.currency_code::text
            and ft.billing_account_id = v_subscription.billing_account_id
            and ft.transaction_type = 'capture'
            and ft.direction = 'credit'
            and ft.amount_minor = v_attempt.amount_minor
            and ft.currency_code::text = v_attempt.currency_code::text
            and ft.provider = p_provider
            and ft.provider_reference = p_provider_reference
            and ft.status = 'settled'
            and oi.quantity = 1
            and oi.line_total_minor = v_attempt.amount_minor
            and oi.currency_code::text = v_attempt.currency_code::text
            and oi.item_snapshot ->> 'kind' = 'subscription_renewal'
            and oi.item_snapshot ->> 'subscription_id' = p_subscription_id::text
            and oi.item_snapshot ->> 'attempt_id' = v_attempt.id::text
            and exists (
              select 1
                from public.transaction_provider_references tpr
               where tpr.financial_transaction_id = ft.id
                 and tpr.provider = p_provider
                 and tpr.reference_type = 'transaction'
                 and tpr.reference_value = p_provider_reference
            )
       ) then
      raise exception 'successful renewal attempt does not have its matching order and settled capture'
        using errcode = 'check_violation';
    end if;
    return jsonb_build_object(
      'kind', 'already_settled',
      'orderId', v_attempt.settled_order_id,
      'financialTransactionId', v_attempt.financial_transaction_id
    );
  end if;

  if v_attempt.status not in ('pending', 'requires_action', 'processing', 'unknown') then
    return jsonb_build_object('kind', 'stale');
  end if;
  if v_subscription.current_period_end is distinct from p_current_period_end
     or v_subscription.status not in ('active', 'past_due', 'cancelled')
     or v_subscription.current_period_start is null then
    return jsonb_build_object('kind', 'stale');
  end if;
  if exists (
    select 1
      from public.subscription_renewal_attempts a
     where a.subscription_id = p_subscription_id
       and a.current_period_end = p_current_period_end
       and a.status = 'succeeded'
       and a.id <> v_attempt.id
  ) then
    return jsonb_build_object('kind', 'stale');
  end if;

  select pv.billing_interval
    into v_plan_interval
    from public.plan_versions pv
   where pv.id = v_subscription.plan_version_id
     and pv.plan_id = v_subscription.plan_id
     and pv.billing_interval in ('week', 'month', 'quarter', 'year')
   for share;
  if not found then
    raise exception 'the subscription plan version has no supported recurring interval'
      using errcode = 'check_violation';
  end if;

  select count(*)::integer
    into v_active_items
    from public.subscription_items si
   where si.subscription_id = p_subscription_id
     and si.status = 'active';
  if v_active_items <> 1 then
    raise exception 'the subscription does not have exactly one active pinned price'
      using errcode = 'check_violation';
  end if;

  select pr.id, pr.amount_minor, upper(btrim(pr.currency_code::text)), pr.billing_interval
    into v_price_id, v_price_amount, v_price_currency, v_price_interval
    from public.subscription_items si
    join public.prices pr on pr.id = si.price_id
   where si.subscription_id = p_subscription_id
     and si.status = 'active'
     and si.quantity = 1
     and pr.plan_version_id = v_subscription.plan_version_id
   for share of si, pr;
  if not found
     or v_price_amount is null or v_price_amount <= 0
     or v_price_currency is null or v_price_currency !~ '^[A-Z]{3}$'
     or v_price_interval is distinct from v_plan_interval then
    raise exception 'the subscription does not have one valid pinned recurring price'
      using errcode = 'check_violation';
  end if;
  if v_price_amount is distinct from v_attempt.amount_minor
     or v_price_currency is distinct from v_attempt.currency_code::text then
    raise exception 'the pinned subscription price no longer matches the persisted attempt amount'
      using errcode = 'check_violation';
  end if;

  v_next_start := p_current_period_end;
  v_next_end := v_next_start + case v_plan_interval
    when 'week' then interval '1 week'
    when 'month' then interval '1 month'
    when 'quarter' then interval '3 months'
    when 'year' then interval '1 year'
  end;
  if v_next_end <= v_next_start then
    raise exception 'the next subscription period is invalid'
      using errcode = 'check_violation';
  end if;

  -- Create the renewal order as pending, attach its single immutable line, and
  -- only then mark it paid. Existing order-part validation and status history
  -- therefore run; the initial-plan activation trigger skips this marked line.
  insert into public.orders
    (billing_account_id, currency_code, subtotal_minor, discount_minor, tax_minor,
     fee_minor, total_minor, status, placed_at, payment_evidence)
  values
    (v_subscription.billing_account_id, v_attempt.currency_code, v_attempt.amount_minor,
     0, 0, 0, v_attempt.amount_minor, 'pending_payment', v_now, null)
  returning * into v_order;

  insert into public.order_items
    (order_id, product_id, plan_version_id, price_id, quantity,
     unit_price_minor, currency_code, discount_minor, line_total_minor, item_snapshot)
  values
    (v_order.id, null, v_subscription.plan_version_id, v_price_id, 1,
     v_attempt.amount_minor, v_attempt.currency_code, 0, v_attempt.amount_minor,
     jsonb_build_object(
       'kind', 'subscription_renewal',
       'title', 'Subscription renewal',
       'subscription_id', p_subscription_id,
       'plan_version_id', v_subscription.plan_version_id,
       'price_id', v_price_id,
       'current_period_end', p_current_period_end,
       'attempt_id', v_attempt.id,
       'attempt', p_attempt
     ));

  insert into public.financial_transactions
    (order_id, billing_account_id, transaction_type, direction,
     amount_minor, currency_code, provider, provider_reference, status, occurred_at)
  values
    (v_order.id, v_subscription.billing_account_id, 'capture', 'credit',
     v_attempt.amount_minor, v_attempt.currency_code, p_provider, p_provider_reference,
     'settled', v_now)
  returning * into v_transaction;

  insert into public.transaction_provider_references
    (financial_transaction_id, provider, reference_type, reference_value)
  values
    (v_transaction.id, p_provider, 'transaction', p_provider_reference);

  update public.orders
     set status = 'paid',
         paid_at = v_now,
         payment_evidence = 'subscription_renewal:' || p_provider || ':' || p_provider_reference
   where id = v_order.id
  returning * into v_order;

  v_previous_writer := coalesce(current_setting('app.subscription_writer', true), '');
  perform set_config('app.subscription_writer', 'on', true);
  update public.subscriptions
     set status = case when v_subscription.status = 'cancelled' then 'cancelled' else 'active' end,
         current_period_start = v_next_start,
         current_period_end = v_next_end
   where id = p_subscription_id;
  perform set_config('app.subscription_writer', v_previous_writer, true);

  -- The subscription update trigger refreshes existing active windows. If the
  -- old grace window had already expired, it will have suspended grants and
  -- expired allocations; a newly confirmed paid period restores only learners
  -- who still occupy a non-released slot on this subscription.
  v_access_until := public.subscription_access_until(p_subscription_id);
  if v_access_until is null then
    raise exception 'the settled subscription has no valid access window'
      using errcode = 'check_violation';
  end if;
  if v_access_until > v_now then
    update public.family_plan_allocations
       set status = 'active',
           effective_until = v_access_until
     where subscription_id = p_subscription_id
       and status in ('active', 'expired')
       and effective_from <= v_access_until;
    get diagnostics v_allocations_restored = row_count;

    update public.entitlement_grants eg
       set status = 'active',
           effective_until = v_access_until
     where eg.source_type = 'subscription'
       and eg.source_id = p_subscription_id
       and eg.status in ('active', 'suspended')
       and eg.effective_from <= v_access_until
       and exists (
         select 1
           from public.family_plan_allocations fpa
          where fpa.subscription_id = p_subscription_id
            and fpa.learner_profile_id = eg.learner_profile_id
            and fpa.status = 'active'
       );
    get diagnostics v_grants_restored = row_count;
  end if;

  update public.subscription_renewal_attempts
     set status = 'succeeded',
         provider_reference = p_provider_reference,
         safe_error_code = null,
         last_observed_at = v_now,
         updated_at = v_now,
         resolved_at = v_now,
         settled_order_id = v_order.id,
         financial_transaction_id = v_transaction.id,
         settled_at = v_now
   where id = v_attempt.id;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (null, 'subscription.renewal_settled', 'subscription', p_subscription_id,
    jsonb_build_object(
      'order_id', v_order.id,
      'financial_transaction_id', v_transaction.id,
      'attempt', p_attempt,
      'provider', p_provider,
      'amount_minor', v_attempt.amount_minor,
      'currency_code', v_attempt.currency_code,
      'period_start', v_next_start,
      'period_end', v_next_end,
      'access_until', v_access_until,
      'allocations_restored', v_allocations_restored,
      'grants_restored', v_grants_restored
    ));

  return jsonb_build_object(
    'kind', 'settled',
    'orderId', v_order.id,
    'financialTransactionId', v_transaction.id,
    'currentPeriodStart', v_next_start,
    'currentPeriodEnd', v_next_end,
    'accessUntil', v_access_until
  );
end;
$$;

revoke all on function public.settle_subscription_renewal(uuid,timestamptz,text,smallint,text,text,bigint,text)
  from public, anon, authenticated, service_role;
grant execute on function public.settle_subscription_renewal(uuid,timestamptz,text,smallint,text,text,bigint,text)
  to service_role;

comment on function public.settle_subscription_renewal(uuid,timestamptz,text,smallint,text,text,bigint,text) is
  'Service-role-only local success settlement. Requires an exact unresolved persisted cycle/provider/attempt/idempotency key and pinned amount/currency; atomically creates the paid renewal order and settled capture, advances the existing subscription from its previous paid-through boundary, refreshes/restores occupied learner access, and marks the attempt succeeded. If cancellation raced a previously claimed request, it honors the confirmed paid term while preserving cancelled status and no renewal grace. Idempotent on the same confirmed success. Does not call a provider, initiate a payment, run a worker or turn on commerce.subscriptions.';
