-- D4 local-only groundwork: store the durable claim and non-success outcomes
-- for one subscription renewal attempt. This migration does not register a
-- recurring provider, settle a successful charge, extend a term, run a worker,
-- create an order, or authorize a payment.
--
-- The claim is serialized on the subscription row. A cycle/attempt is unique,
-- and an unresolved attempt is unique per cycle, so another claim cannot turn
-- a timeout or pending result into a second charge. The opaque mandate itself
-- remains only in subscription_renewal_authorizations; this table keeps its
-- authorization row id, not its reference or any payment credential.

create table public.subscription_renewal_attempts (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null
    references public.subscriptions(id) on delete restrict,
  current_period_end timestamptz not null,
  authorization_id uuid not null
    references public.subscription_renewal_authorizations(id) on delete restrict,
  provider text not null
    check (provider = lower(btrim(provider))
       and provider ~ '^[a-z][a-z0-9_-]{0,63}$'),
  attempt_number smallint not null
    check (attempt_number between 0 and 3),
  amount_minor bigint not null check (amount_minor > 0),
  currency_code char(3) not null check (currency_code ~ '^[A-Z]{3}$'),
  idempotency_key text not null unique
    check (length(btrim(idempotency_key)) between 1 and 160
       and btrim(idempotency_key) = idempotency_key
       and idempotency_key !~ '[[:cntrl:]]'),
  provider_reference text
    check (provider_reference is null or
      (length(btrim(provider_reference)) between 1 and 512
       and btrim(provider_reference) = provider_reference
       and provider_reference !~ '[[:cntrl:]]')),
  status text not null default 'pending'
    check (status in
      ('pending', 'requires_action', 'processing', 'unknown', 'succeeded',
       'failed', 'cancelled', 'expired')),
  safe_error_code text
    check (safe_error_code is null or safe_error_code ~ '^[a-z0-9_-]{1,80}$'),
  claimed_at timestamptz not null default clock_timestamp(),
  last_observed_at timestamptz not null default clock_timestamp(),
  resolved_at timestamptz,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  constraint subscription_renewal_attempt_cycle_number_key
    unique (subscription_id, current_period_end, attempt_number),
  constraint subscription_renewal_attempt_resolution_agrees check (
    (status in ('pending', 'requires_action', 'processing', 'unknown'))
      = (resolved_at is null)
  )
);

create unique index subscription_renewal_one_open_attempt_per_cycle
  on public.subscription_renewal_attempts(subscription_id, current_period_end)
  where status in ('pending', 'requires_action', 'processing', 'unknown');

create index subscription_renewal_attempts_cycle_order
  on public.subscription_renewal_attempts(subscription_id, current_period_end, attempt_number);

comment on table public.subscription_renewal_attempts is
  'Restricted local D4 attempt ledger. A claim is persisted before a future provider call; only provider-confirmed non-success outcomes can be recorded here. Successful settlement, order/ledger movement, term extension, and a worker are not implemented by this table.';
comment on column public.subscription_renewal_attempts.authorization_id is
  'The consented authorization row used when this attempt was claimed. It remains as a foreign key after revocation; no mandate reference is duplicated.';
comment on column public.subscription_renewal_attempts.idempotency_key is
  'Stable opaque key generated once for this persisted cycle/attempt. It must be reused for provider reconciliation, never regenerated after an uncertain result.';
comment on column public.subscription_renewal_attempts.provider_reference is
  'Opaque provider charge reference only; retained when a later status query does not return it.';

alter table public.subscription_renewal_attempts enable row level security;
revoke all on public.subscription_renewal_attempts
  from public, anon, authenticated, service_role;

create or replace function public.claim_subscription_renewal_attempt(
  p_subscription_id uuid,
  p_current_period_end timestamptz,
  p_provider text,
  p_mandate_reference text,
  p_expected_amount_minor bigint,
  p_expected_currency_code text,
  p_attempt smallint,
  p_due_at timestamptz
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_subscription public.subscriptions;
  v_authorization public.subscription_renewal_authorizations;
  v_expected_due timestamptz;
  v_attempt_count integer;
  v_max_attempt integer;
  v_active_item_count integer;
  v_amount_count integer;
  v_amount_minor bigint;
  v_currency text;
  v_plan_interval text;
  v_price_interval text;
  v_idempotency_key text;
  v_claim_now timestamptz;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only a trusted renewal worker may claim an attempt'
      using errcode = 'insufficient_privilege';
  end if;
  if not public.setting_bool('commerce.subscriptions', false) then
    return jsonb_build_object('kind', 'ineligible', 'reason', 'subscriptions_off');
  end if;
  if p_subscription_id is null or p_current_period_end is null
     or p_provider is null or p_expected_amount_minor is null
     or p_expected_currency_code is null or p_attempt is null or p_due_at is null then
    raise exception 'subscription, cycle, provider, expected amount/currency, attempt and due time are required'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_expected_amount_minor <= 0 or p_expected_currency_code !~ '^[A-Z]{3}$' then
    raise exception 'a positive expected amount and uppercase ISO currency are required'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_attempt not between 0 and 3 then
    raise exception 'renewal attempt must be between zero and three'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_provider <> lower(btrim(p_provider))
     or p_provider !~ '^[a-z][a-z0-9_-]{0,63}$' then
    raise exception 'a valid provider id is required'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_mandate_reference is null
     or length(btrim(p_mandate_reference)) not between 1 and 512
     or btrim(p_mandate_reference) <> p_mandate_reference
     or p_mandate_reference ~ '[[:cntrl:]]' then
    raise exception 'an opaque mandate reference is required'
      using errcode = 'invalid_parameter_value';
  end if;

  select * into v_subscription
    from public.subscriptions s
   where s.id = p_subscription_id
   for update;
  if not found
     or v_subscription.current_period_end is distinct from p_current_period_end then
    return jsonb_build_object('kind', 'stale');
  end if;
  if v_subscription.status not in ('active', 'past_due') then
    return jsonb_build_object('kind', 'ineligible', 'reason', 'subscription_state');
  end if;
  if v_subscription.renewal_eligible is not true then
    return jsonb_build_object('kind', 'ineligible', 'reason', 'renewal_not_eligible');
  end if;
  select pv.billing_interval
    into v_plan_interval
    from public.plan_versions pv
   where pv.id = v_subscription.plan_version_id
     and pv.plan_id = v_subscription.plan_id
     and pv.billing_interval in ('week', 'month', 'quarter', 'year')
   for share;
  if not found then
    return jsonb_build_object('kind', 'ineligible', 'reason', 'renewal_not_eligible');
  end if;

  select * into v_authorization
    from public.subscription_renewal_authorizations ra
   where ra.subscription_id = p_subscription_id
     and ra.revoked_at is null
   for share;
  if not found then
    if exists (
      select 1 from public.subscription_renewal_authorizations ra
       where ra.subscription_id = p_subscription_id
         and ra.revoked_at is not null
    ) then
      return jsonb_build_object('kind', 'ineligible', 'reason', 'mandate_revoked');
    end if;
    return jsonb_build_object('kind', 'ineligible', 'reason', 'mandate_missing');
  end if;
  if v_authorization.provider is distinct from p_provider then
    return jsonb_build_object('kind', 'ineligible', 'reason', 'provider_mismatch');
  end if;
  if v_authorization.mandate_reference is distinct from p_mandate_reference then
    return jsonb_build_object('kind', 'ineligible', 'reason', 'mandate_missing');
  end if;
  if v_authorization.consented_by is null or v_authorization.consent_version is null then
    return jsonb_build_object('kind', 'ineligible', 'reason', 'consent_missing');
  end if;

  v_expected_due := v_subscription.current_period_end + case p_attempt
    when 0 then interval '0 hours'
    when 1 then interval '24 hours'
    when 2 then interval '72 hours'
    when 3 then interval '120 hours'
  end;
  -- JavaScript dates have millisecond precision; PostgreSQL timestamps may
  -- carry microseconds. Check that the caller selected the same policy instant
  -- within that serialization tolerance, then use the database's exact value.
  if abs(extract(epoch from (p_due_at - v_expected_due))) > 0.001 then
    raise exception 'renewal due time does not match the decided schedule'
      using errcode = 'invalid_parameter_value';
  end if;
  v_claim_now := clock_timestamp();
  if v_claim_now < v_expected_due
     or v_claim_now >= v_subscription.current_period_end + interval '168 hours' then
    -- Do not start a new charge after the decided grace boundary, even if a
    -- delayed or misconfigured caller presents an earlier scheduled due time.
    -- Existing open attempts remain eligible for reconciliation, not a retry.
    return jsonb_build_object('kind', 'stale');
  end if;

  if exists (
    select 1 from public.subscription_renewal_attempts a
     where a.subscription_id = p_subscription_id
       and a.current_period_end = v_subscription.current_period_end
       and a.status in ('pending', 'requires_action', 'processing', 'unknown')
  ) then
    return jsonb_build_object('kind', 'already_claimed');
  end if;

  select count(*)::integer, max(a.attempt_number)::integer
    into v_attempt_count, v_max_attempt
    from public.subscription_renewal_attempts a
   where a.subscription_id = p_subscription_id
     and a.current_period_end = v_subscription.current_period_end;
  if exists (
    select 1 from public.subscription_renewal_attempts a
     where a.subscription_id = p_subscription_id
       and a.current_period_end = v_subscription.current_period_end
       and a.status = 'succeeded'
  ) then
    return jsonb_build_object('kind', 'stale');
  end if;
  if v_attempt_count <> p_attempt
     or (p_attempt > 0 and v_max_attempt <> p_attempt - 1)
     or exists (
       select 1 from public.subscription_renewal_attempts a
        where a.subscription_id = p_subscription_id
          and a.current_period_end = v_subscription.current_period_end
          and a.status not in ('failed', 'cancelled', 'expired')
     ) then
    return jsonb_build_object('kind', 'stale');
  end if;

  select count(*)::integer
    into v_active_item_count
    from public.subscription_items si
   where si.subscription_id = p_subscription_id
     and si.status = 'active';
  if v_active_item_count <> 1 then
    raise exception 'the subscription does not have exactly one active pinned item'
      using errcode = 'check_violation';
  end if;

  -- Lock the item and price rows through the claim transaction so a concurrent
  -- catalogue edit cannot change the snapshot between validation and insert.
  perform 1
    from public.subscription_items si
    join public.prices pr on pr.id = si.price_id
   where si.subscription_id = p_subscription_id
     and si.status = 'active'
   for share of si, pr;

  select count(*)::integer,
         max(pr.amount_minor),
         max(upper(btrim(pr.currency_code::text))),
         max(pr.billing_interval)
    into v_amount_count, v_amount_minor, v_currency, v_price_interval
    from public.subscription_items si
    join public.prices pr on pr.id = si.price_id
   where si.subscription_id = p_subscription_id
     and si.status = 'active'
     and si.quantity = 1
     and pr.plan_version_id = v_subscription.plan_version_id;
  if v_amount_count <> 1 or v_amount_minor is null or v_amount_minor <= 0
     or v_currency is null or v_currency !~ '^[A-Z]{3}$'
     or v_price_interval is distinct from v_plan_interval then
    raise exception 'the subscription does not have one valid pinned recurring price'
      using errcode = 'check_violation';
  end if;
  if v_amount_minor is distinct from p_expected_amount_minor
     or v_currency is distinct from p_expected_currency_code then
    -- The due-cycle page may be stale if the pinned item changed after it was
    -- read. Do not create a claim whose amount differs from what the worker
    -- would send to the provider; load a fresh cycle before making any request.
    return jsonb_build_object('kind', 'stale');
  end if;

  -- The row, rather than a deterministic provider-specific key format, is the
  -- authority for idempotency. A claim conflict never hands a second caller a
  -- key with permission to issue another request.
  v_idempotency_key := 'renewal-' || gen_random_uuid()::text;
  insert into public.subscription_renewal_attempts
    (subscription_id, current_period_end, authorization_id, provider,
     attempt_number, amount_minor, currency_code, idempotency_key, status)
  values
    (p_subscription_id, v_subscription.current_period_end, v_authorization.id,
     p_provider, p_attempt, v_amount_minor, v_currency, v_idempotency_key, 'pending');

  return jsonb_build_object(
    'kind', 'claimed',
    'attempt', jsonb_build_object(
      'attempt', p_attempt,
      'status', 'pending',
      'providerId', p_provider,
      'idempotencyKey', v_idempotency_key,
      'providerReference', null
    )
  );
exception
  when unique_violation then
    -- A competing transaction may have inserted the same cycle/attempt after
    -- this transaction read the history. The unique index is the final guard.
    return jsonb_build_object('kind', 'already_claimed');
end;
$$;
revoke all on function public.claim_subscription_renewal_attempt(uuid,timestamptz,text,text,bigint,text,smallint,timestamptz)
  from public, anon, authenticated, service_role;
grant execute on function public.claim_subscription_renewal_attempt(uuid,timestamptz,text,text,bigint,text,smallint,timestamptz)
  to service_role;

create or replace function public.record_subscription_renewal_attempt_outcome(
  p_subscription_id uuid,
  p_current_period_end timestamptz,
  p_provider text,
  p_attempt smallint,
  p_idempotency_key text,
  p_status text,
  p_provider_reference text default null,
  p_safe_error_code text default null
)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_attempt public.subscription_renewal_attempts;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only a trusted renewal worker may record an attempt outcome'
      using errcode = 'insufficient_privilege';
  end if;
  if p_subscription_id is null or p_current_period_end is null
     or p_provider is null or p_attempt is null
     or p_idempotency_key is null then
    raise exception 'subscription, cycle, provider, attempt and idempotency key are required'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_status not in ('pending', 'requires_action', 'processing', 'unknown',
                       'failed', 'cancelled', 'expired') then
    raise exception 'successful outcomes require the separate atomic settlement writer'
      using errcode = 'check_violation';
  end if;
  if p_provider_reference is not null
     and (length(btrim(p_provider_reference)) not between 1 and 512
       or btrim(p_provider_reference) <> p_provider_reference
       or p_provider_reference ~ '[[:cntrl:]]') then
    raise exception 'provider reference is malformed'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_safe_error_code is not null
     and p_safe_error_code !~ '^[a-z0-9_-]{1,80}$' then
    raise exception 'safe error code is malformed'
      using errcode = 'invalid_parameter_value';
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
    return 'stale';
  end if;
  if v_attempt.provider_reference is not null
     and p_provider_reference is not null
     and v_attempt.provider_reference <> p_provider_reference then
    return 'provider_reference_mismatch';
  end if;
  if v_attempt.status not in ('pending', 'requires_action', 'processing', 'unknown') then
    if v_attempt.status = p_status then
      return 'already_recorded';
    end if;
    return 'conflict';
  end if;

  update public.subscription_renewal_attempts
     set status = p_status,
         provider_reference = coalesce(p_provider_reference, provider_reference),
         safe_error_code = p_safe_error_code,
         last_observed_at = clock_timestamp(),
         updated_at = clock_timestamp(),
         resolved_at = case
           when p_status in ('failed', 'cancelled', 'expired') then clock_timestamp()
           else null
         end
   where id = v_attempt.id;
  return 'updated';
end;
$$;
revoke all on function public.record_subscription_renewal_attempt_outcome(uuid,timestamptz,text,smallint,text,text,text,text)
  from public, anon, authenticated, service_role;
grant execute on function public.record_subscription_renewal_attempt_outcome(uuid,timestamptz,text,smallint,text,text,text,text)
  to service_role;

create or replace function public.read_subscription_renewal_attempts(
  p_subscription_id uuid,
  p_current_period_end timestamptz
)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_attempts jsonb;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only a trusted renewal worker may read attempt state'
      using errcode = 'insufficient_privilege';
  end if;
  if p_subscription_id is null or p_current_period_end is null then
    raise exception 'subscription and cycle are required'
      using errcode = 'invalid_parameter_value';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
      'attempt', a.attempt_number,
      'status', a.status,
      'providerId', a.provider,
      'idempotencyKey', a.idempotency_key,
      'providerReference', a.provider_reference
    ) order by a.attempt_number), '[]'::jsonb)
    into v_attempts
    from public.subscription_renewal_attempts a
   where a.subscription_id = p_subscription_id
     and a.current_period_end = p_current_period_end;
  return v_attempts;
end;
$$;
revoke all on function public.read_subscription_renewal_attempts(uuid,timestamptz)
  from public, anon, authenticated, service_role;
grant execute on function public.read_subscription_renewal_attempts(uuid,timestamptz)
  to service_role;
