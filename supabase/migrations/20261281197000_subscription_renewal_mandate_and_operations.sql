-- Local-only D4 payer authorization and private renewal operations.
--
-- This is provider-neutral scaffolding, not a live payment integration. No
-- provider is registered, no provider credentials or payment tokens are
-- stored, and commerce.subscriptions remains code-gated. A mandate is written
-- only from a short-lived payer-consented enrollment session after a trusted
-- provider confirms enrollment. The private operations RPCs are service-only;
-- a server route must first authenticate the finance/platform operator.

create table public.subscription_renewal_enrollment_sessions (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null
    references public.subscriptions(id) on delete restrict,
  consenting_user_id uuid references auth.users(id) on delete set null,
  provider text not null
    check (provider = lower(btrim(provider))
       and provider ~ '^[a-z][a-z0-9_-]{0,63}$'),
  amount_minor bigint not null check (amount_minor > 0),
  currency_code char(3) not null check (currency_code ~ '^[A-Z]{3}$'),
  billing_interval text not null
    check (billing_interval in ('week', 'month', 'quarter', 'year')),
  current_period_end timestamptz not null,
  consent_version text not null
    check (consent_version = 'renewal-mandate-en-v1'),
  consented_at timestamptz not null default clock_timestamp(),
  provider_enrollment_reference text
    check (provider_enrollment_reference is null or
      (length(btrim(provider_enrollment_reference)) between 1 and 512
       and btrim(provider_enrollment_reference) = provider_enrollment_reference
       and provider_enrollment_reference !~ '[[:cntrl:]]')),
  status text not null default 'starting'
    check (status in
      ('starting', 'requires_action', 'pending', 'unknown', 'succeeded',
       'failed', 'cancelled', 'expired')),
  safe_error_code text
    check (safe_error_code is null or safe_error_code ~ '^[a-z0-9_-]{1,80}$'),
  expires_at timestamptz not null default (clock_timestamp() + interval '30 minutes'),
  finished_at timestamptz,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  constraint subscription_renewal_enrollment_finish_state check (
    (status in ('starting', 'requires_action', 'pending', 'unknown'))
      = (finished_at is null)
  )
);

create unique index subscription_renewal_one_open_enrollment_per_subscription
  on public.subscription_renewal_enrollment_sessions(subscription_id)
  where status in ('starting', 'requires_action', 'pending', 'unknown');
create index subscription_renewal_enrollment_sessions_owner_idx
  on public.subscription_renewal_enrollment_sessions(consenting_user_id, created_at desc);

comment on table public.subscription_renewal_enrollment_sessions is
  'Private, expiring enrollment state created only after an explicit payer action. Stores the exact price/cadence/term offered, consent time/version and opaque provider setup reference; never a payment credential, reusable token, mandate reference, or provider response body.';

alter table public.subscription_renewal_enrollment_sessions enable row level security;
revoke all on public.subscription_renewal_enrollment_sessions
  from public, anon, authenticated, service_role;

alter table public.subscription_renewal_authorizations
  add column enrollment_session_id uuid
    references public.subscription_renewal_enrollment_sessions(id) on delete restrict;
create unique index subscription_renewal_authorization_enrollment_key
  on public.subscription_renewal_authorizations(enrollment_session_id)
  where enrollment_session_id is not null;
comment on column public.subscription_renewal_authorizations.enrollment_session_id is
  'The private payer-consented enrollment session that produced this provider-confirmed mandate. Null only for legacy trusted integrations.';

-- Retire the old service-only writer, which could record a mandate without a
-- payer-facing session or provider-enrollment proof. New code must use the
-- session RPCs below; the function owner retains it only for migration history.
revoke all on function public.record_subscription_renewal_mandate(uuid, text, text, uuid, text)
  from public, anon, authenticated, service_role;

create or replace function public.my_subscription_renewal_offer(p_subscription_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_actor uuid := public.current_user_id();
  v_subscription public.subscriptions;
  v_session public.subscription_renewal_enrollment_sessions;
  v_interval text;
  v_price_count integer;
  v_amount bigint;
  v_currency text;
begin
  if v_actor is null then
    raise exception 'sign in to review automatic renewal terms'
      using errcode = 'insufficient_privilege';
  end if;
  if p_subscription_id is null then
    raise exception 'subscription is required'
      using errcode = 'invalid_parameter_value';
  end if;
  if not public.setting_bool('commerce.subscriptions', false) then
    return jsonb_build_object('kind', 'unavailable', 'reason', 'subscriptions_off');
  end if;

  select * into v_subscription
    from public.subscriptions s
   where s.id = p_subscription_id;
  if not found or not exists (
    select 1 from public.billing_account_memberships bam
     where bam.billing_account_id = v_subscription.billing_account_id
       and bam.user_id = v_actor
       and bam.status = 'active'
       and bam.can_manage_payment_methods
  ) then
    return jsonb_build_object('kind', 'unavailable', 'reason', 'not_available');
  end if;
  if v_subscription.status <> 'active'
     or v_subscription.current_period_end is null
     or v_subscription.current_period_end <= clock_timestamp() then
    return jsonb_build_object('kind', 'unavailable', 'reason', 'subscription_not_eligible');
  end if;
  if exists (
    select 1 from public.subscription_renewal_authorizations ra
     where ra.subscription_id = p_subscription_id
       and ra.revoked_at is null
  ) then
    return jsonb_build_object('kind', 'already_authorized');
  end if;
  select * into v_session
    from public.subscription_renewal_enrollment_sessions es
   where es.subscription_id = p_subscription_id
     and es.consenting_user_id = v_actor
     and es.status in ('starting', 'requires_action', 'pending', 'unknown')
     and es.expires_at > clock_timestamp()
   order by es.created_at desc
   limit 1;
  if found then
    return jsonb_build_object('kind', 'enrollment_in_progress',
      'enrollmentId', v_session.id,
      'status', v_session.status);
  end if;

  select pv.billing_interval into v_interval
    from public.plan_versions pv
   where pv.id = v_subscription.plan_version_id
     and pv.plan_id = v_subscription.plan_id
     and pv.billing_interval in ('week', 'month', 'quarter', 'year');
  if not found then
    return jsonb_build_object('kind', 'unavailable', 'reason', 'pinned_price_unavailable');
  end if;

  select count(*)::integer,
         max(pr.amount_minor),
         max(upper(btrim(pr.currency_code::text)))
    into v_price_count, v_amount, v_currency
    from public.subscription_items si
    join public.prices pr on pr.id = si.price_id
   where si.subscription_id = p_subscription_id
     and si.status = 'active'
     and si.quantity = 1
     and pr.plan_version_id = v_subscription.plan_version_id
     and pr.billing_interval = v_interval;
  if v_price_count <> 1 or v_amount is null or v_amount <= 0
     or v_currency is null or v_currency !~ '^[A-Z]{3}$' then
    return jsonb_build_object('kind', 'unavailable', 'reason', 'pinned_price_unavailable');
  end if;

  return jsonb_build_object(
    'kind', 'offer',
    'subscriptionId', p_subscription_id,
    'amountMinor', v_amount::text,
    'currency', v_currency,
    'interval', v_interval,
    'firstAttemptAt', v_subscription.current_period_end
  );
end;
$$;
revoke all on function public.my_subscription_renewal_offer(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.my_subscription_renewal_offer(uuid)
  to authenticated;

create or replace function public.start_subscription_renewal_enrollment(
  p_subscription_id uuid,
  p_consenting_user_id uuid,
  p_provider text,
  p_consent_version text,
  p_expected_amount_minor bigint,
  p_expected_currency_code text,
  p_expected_interval text,
  p_expected_period_end timestamptz
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_subscription public.subscriptions;
  v_interval text;
  v_price_count integer;
  v_amount bigint;
  v_currency text;
  v_session public.subscription_renewal_enrollment_sessions;
  v_now timestamptz := clock_timestamp();
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted mandate-enrollment route may start setup'
      using errcode = 'insufficient_privilege';
  end if;
  if p_subscription_id is null or p_consenting_user_id is null
     or p_expected_amount_minor is null or p_expected_period_end is null then
    raise exception 'subscription, payer and exact displayed terms are required'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_provider is null or p_provider <> lower(btrim(p_provider))
     or p_provider !~ '^[a-z][a-z0-9_-]{0,63}$' then
    raise exception 'a registered recurring provider is required'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_consent_version is distinct from 'renewal-mandate-en-v1' then
    raise exception 'the payer must accept the current renewal authorization wording'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_expected_amount_minor <= 0 or p_expected_currency_code !~ '^[A-Z]{3}$'
     or p_expected_interval not in ('week', 'month', 'quarter', 'year') then
    raise exception 'the displayed recurring price or interval is malformed'
      using errcode = 'invalid_parameter_value';
  end if;
  if not public.setting_bool('commerce.subscriptions', false) then
    return jsonb_build_object('kind', 'unavailable', 'reason', 'subscriptions_off');
  end if;
  if not exists (
    select 1 from public.billing_account_memberships bam
     join public.subscriptions s on s.billing_account_id = bam.billing_account_id
     where s.id = p_subscription_id
       and bam.user_id = p_consenting_user_id
       and bam.status = 'active'
       and bam.can_manage_payment_methods
  ) then
    return jsonb_build_object('kind', 'unavailable', 'reason', 'not_available');
  end if;

  select * into v_subscription
    from public.subscriptions s
   where s.id = p_subscription_id
   for update;
  if not found or v_subscription.status <> 'active'
     or v_subscription.current_period_end is null
     or v_subscription.current_period_end <= v_now then
    return jsonb_build_object('kind', 'unavailable', 'reason', 'subscription_not_eligible');
  end if;
  if exists (
    select 1 from public.subscription_renewal_authorizations ra
     where ra.subscription_id = p_subscription_id
       and ra.revoked_at is null
  ) then
    return jsonb_build_object('kind', 'already_authorized');
  end if;

  -- Expire abandoned sessions while holding the subscription row lock so a
  -- stale enrollment cannot block a fresh, explicit payer choice forever.
  update public.subscription_renewal_enrollment_sessions
     set status = 'expired',
         safe_error_code = 'enrollment_expired',
         finished_at = v_now,
         updated_at = v_now
   where subscription_id = p_subscription_id
     and status in ('starting', 'requires_action', 'pending', 'unknown')
     and expires_at <= v_now;

  select pv.billing_interval into v_interval
    from public.plan_versions pv
   where pv.id = v_subscription.plan_version_id
     and pv.plan_id = v_subscription.plan_id
     and pv.billing_interval in ('week', 'month', 'quarter', 'year')
   for share;
  if not found then
    return jsonb_build_object('kind', 'unavailable', 'reason', 'pinned_price_unavailable');
  end if;

  -- Lock the exact purchased item/price while verifying the terms shown by the
  -- server-rendered page. A stale display never creates a consent record.
  perform 1
    from public.subscription_items si
    join public.prices pr on pr.id = si.price_id
   where si.subscription_id = p_subscription_id
     and si.status = 'active'
   for share of si, pr;
  select count(*)::integer,
         max(pr.amount_minor),
         max(upper(btrim(pr.currency_code::text)))
    into v_price_count, v_amount, v_currency
    from public.subscription_items si
    join public.prices pr on pr.id = si.price_id
   where si.subscription_id = p_subscription_id
     and si.status = 'active'
     and si.quantity = 1
     and pr.plan_version_id = v_subscription.plan_version_id
     and pr.billing_interval = v_interval;
  if v_price_count <> 1 or v_amount is null or v_amount <= 0
     or v_currency is null or v_currency !~ '^[A-Z]{3}$' then
    return jsonb_build_object('kind', 'unavailable', 'reason', 'pinned_price_unavailable');
  end if;
  if v_amount is distinct from p_expected_amount_minor
     or v_currency is distinct from p_expected_currency_code
     or v_interval is distinct from p_expected_interval
     or v_subscription.current_period_end is distinct from p_expected_period_end then
    return jsonb_build_object('kind', 'stale');
  end if;

  select * into v_session
    from public.subscription_renewal_enrollment_sessions es
   where es.subscription_id = p_subscription_id
     and es.status in ('starting', 'requires_action', 'pending', 'unknown')
     and es.expires_at > v_now
   for update;
  if found then
    if v_session.consenting_user_id = p_consenting_user_id
       and v_session.provider = p_provider
       and v_session.amount_minor = v_amount
       and upper(btrim(v_session.currency_code::text)) = v_currency
       and v_session.billing_interval = v_interval
       and v_session.current_period_end = v_subscription.current_period_end then
      return jsonb_build_object(
        'kind', 'already_open',
        'enrollmentId', v_session.id,
        'providerId', v_session.provider,
        'status', v_session.status,
        'consentedAt', v_session.consented_at
      );
    end if;
    return jsonb_build_object('kind', 'enrollment_in_progress');
  end if;

  insert into public.subscription_renewal_enrollment_sessions
    (subscription_id, consenting_user_id, provider, amount_minor, currency_code,
     billing_interval, current_period_end, consent_version, consented_at)
  values
    (p_subscription_id, p_consenting_user_id, p_provider, v_amount, v_currency,
     v_interval, v_subscription.current_period_end, p_consent_version, v_now)
  returning * into v_session;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (p_consenting_user_id, 'subscription.renewal_enrollment_started', 'subscription', p_subscription_id,
          jsonb_build_object('provider', p_provider,
                             'amountMinor', v_amount::text,
                             'currency', v_currency,
                             'interval', v_interval,
                             'firstAttemptAt', v_subscription.current_period_end,
                             'consentVersion', p_consent_version));

  return jsonb_build_object(
    'kind', 'started',
    'enrollmentId', v_session.id,
    'providerId', v_session.provider,
    'status', v_session.status,
    'amountMinor', v_session.amount_minor::text,
    'currency', upper(btrim(v_session.currency_code::text)),
    'interval', v_session.billing_interval,
    'firstAttemptAt', v_session.current_period_end,
    'consentedAt', v_session.consented_at,
    'consentVersion', v_session.consent_version
  );
exception
  when unique_violation then
    select * into v_session
      from public.subscription_renewal_enrollment_sessions es
     where es.subscription_id = p_subscription_id
       and es.status in ('starting', 'requires_action', 'pending', 'unknown')
       and es.expires_at > clock_timestamp();
    if found
       and v_session.consenting_user_id = p_consenting_user_id
       and v_session.provider = p_provider
       and v_session.amount_minor = p_expected_amount_minor
       and upper(btrim(v_session.currency_code::text)) = p_expected_currency_code
       and v_session.billing_interval = p_expected_interval
       and v_session.current_period_end = p_expected_period_end
       and v_session.consent_version = p_consent_version then
      return jsonb_build_object('kind', 'already_open', 'enrollmentId', v_session.id,
        'providerId', v_session.provider, 'status', v_session.status,
        'consentedAt', v_session.consented_at);
    end if;
    return jsonb_build_object('kind', 'enrollment_in_progress');
end;
$$;
revoke all on function public.start_subscription_renewal_enrollment(uuid,uuid,text,text,bigint,text,text,timestamptz)
  from public, anon, authenticated, service_role;
grant execute on function public.start_subscription_renewal_enrollment(uuid,uuid,text,text,bigint,text,text,timestamptz)
  to service_role;

create or replace function public.read_subscription_renewal_enrollment(
  p_enrollment_id uuid,
  p_consenting_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_session public.subscription_renewal_enrollment_sessions;
  v_now timestamptz := clock_timestamp();
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted mandate-enrollment route may read setup state'
      using errcode = 'insufficient_privilege';
  end if;
  if p_enrollment_id is null or p_consenting_user_id is null then
    raise exception 'enrollment and consenting payer are required'
      using errcode = 'invalid_parameter_value';
  end if;
  select * into v_session
    from public.subscription_renewal_enrollment_sessions es
   where es.id = p_enrollment_id
     and es.consenting_user_id = p_consenting_user_id
   for update;
  if not found then return null; end if;
  if v_session.status in ('starting', 'requires_action', 'pending', 'unknown')
     and v_session.expires_at <= v_now then
    update public.subscription_renewal_enrollment_sessions
       set status = 'expired', safe_error_code = 'enrollment_expired',
           finished_at = v_now, updated_at = v_now
     where id = v_session.id
     returning * into v_session;
  end if;
  return jsonb_build_object(
    'enrollmentId', v_session.id,
    'subscriptionId', v_session.subscription_id,
    'providerId', v_session.provider,
    'status', v_session.status,
    'providerEnrollmentReference', v_session.provider_enrollment_reference,
    'amountMinor', v_session.amount_minor::text,
    'currency', upper(btrim(v_session.currency_code::text)),
    'interval', v_session.billing_interval,
    'firstAttemptAt', v_session.current_period_end,
    'consentedAt', v_session.consented_at,
    'consentVersion', v_session.consent_version,
    'safeErrorCode', v_session.safe_error_code,
    'expiresAt', v_session.expires_at
  );
end;
$$;
revoke all on function public.read_subscription_renewal_enrollment(uuid,uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.read_subscription_renewal_enrollment(uuid,uuid)
  to service_role;

create or replace function public.record_subscription_renewal_enrollment_outcome(
  p_enrollment_id uuid,
  p_consenting_user_id uuid,
  p_status text,
  p_provider_enrollment_reference text default null,
  p_safe_error_code text default null
)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_session public.subscription_renewal_enrollment_sessions;
  v_now timestamptz := clock_timestamp();
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted mandate-enrollment route may record setup state'
      using errcode = 'insufficient_privilege';
  end if;
  if p_enrollment_id is null or p_consenting_user_id is null then
    raise exception 'enrollment and consenting payer are required'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_status not in ('requires_action', 'pending', 'unknown', 'failed', 'cancelled', 'expired') then
    raise exception 'unsupported enrollment outcome'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_provider_enrollment_reference is not null
     and (length(btrim(p_provider_enrollment_reference)) not between 1 and 512
       or btrim(p_provider_enrollment_reference) <> p_provider_enrollment_reference
       or p_provider_enrollment_reference ~ '[[:cntrl:]]') then
    raise exception 'provider enrollment reference is malformed'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_safe_error_code is not null and p_safe_error_code !~ '^[a-z0-9_-]{1,80}$' then
    raise exception 'safe error code is malformed'
      using errcode = 'invalid_parameter_value';
  end if;

  select * into v_session
    from public.subscription_renewal_enrollment_sessions es
   where es.id = p_enrollment_id
     and es.consenting_user_id = p_consenting_user_id
   for update;
  if not found then return 'stale'; end if;
  if v_session.status not in ('starting', 'requires_action', 'pending', 'unknown') then
    return 'already_terminal';
  end if;
  if v_session.expires_at <= v_now and p_status not in ('expired', 'failed', 'cancelled') then
    update public.subscription_renewal_enrollment_sessions
       set status = 'expired', safe_error_code = 'enrollment_expired',
           finished_at = v_now, updated_at = v_now
     where id = v_session.id;
    return 'expired';
  end if;
  if v_session.provider_enrollment_reference is not null
     and p_provider_enrollment_reference is not null
     and v_session.provider_enrollment_reference <> p_provider_enrollment_reference then
    return 'provider_reference_mismatch';
  end if;

  update public.subscription_renewal_enrollment_sessions
     set status = p_status,
         provider_enrollment_reference = coalesce(p_provider_enrollment_reference, provider_enrollment_reference),
         safe_error_code = p_safe_error_code,
         finished_at = case when p_status in ('failed', 'cancelled', 'expired') then v_now else null end,
         updated_at = v_now
   where id = v_session.id;
  return 'updated';
end;
$$;
revoke all on function public.record_subscription_renewal_enrollment_outcome(uuid,uuid,text,text,text)
  from public, anon, authenticated, service_role;
grant execute on function public.record_subscription_renewal_enrollment_outcome(uuid,uuid,text,text,text)
  to service_role;

create or replace function public.complete_subscription_renewal_mandate_enrollment(
  p_enrollment_id uuid,
  p_consenting_user_id uuid,
  p_provider_enrollment_reference text,
  p_mandate_reference text
)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_session public.subscription_renewal_enrollment_sessions;
  v_subscription public.subscriptions;
  v_interval text;
  v_active_item_count integer;
  v_valid_item_count integer;
  v_amount_minor bigint;
  v_currency text;
  v_price_interval text;
  v_now timestamptz := clock_timestamp();
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted provider integration may complete mandate setup'
      using errcode = 'insufficient_privilege';
  end if;
  if p_enrollment_id is null or p_consenting_user_id is null then
    raise exception 'enrollment and consenting payer are required'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_provider_enrollment_reference is null
     or length(btrim(p_provider_enrollment_reference)) not between 1 and 512
     or btrim(p_provider_enrollment_reference) <> p_provider_enrollment_reference
     or p_provider_enrollment_reference ~ '[[:cntrl:]]'
     or p_mandate_reference is null
     or length(btrim(p_mandate_reference)) not between 1 and 512
     or btrim(p_mandate_reference) <> p_mandate_reference
     or p_mandate_reference ~ '[[:cntrl:]]' then
    raise exception 'provider-confirmed enrollment and opaque mandate references are required'
      using errcode = 'invalid_parameter_value';
  end if;

  -- Use the subscription-before-enrollment lock order shared by cancellation
  -- and the enrollment-start path.
  select es.* into v_session
    from public.subscription_renewal_enrollment_sessions es
   where es.id = p_enrollment_id
     and es.consenting_user_id = p_consenting_user_id;
  if not found then return 'stale'; end if;
  select * into v_subscription
    from public.subscriptions s
   where s.id = v_session.subscription_id
   for update;
  if not found then return 'stale'; end if;
  select * into v_session
    from public.subscription_renewal_enrollment_sessions es
   where es.id = p_enrollment_id
     and es.consenting_user_id = p_consenting_user_id
   for update;
  if not found then return 'stale'; end if;

  if v_session.status = 'succeeded' and exists (
    select 1 from public.subscription_renewal_authorizations ra
     where ra.enrollment_session_id = v_session.id
  ) then
    return 'already_completed';
  end if;
  if v_session.status not in ('starting', 'requires_action', 'pending', 'unknown')
     or v_session.expires_at <= v_now then
    return 'stale';
  end if;
  if v_session.provider_enrollment_reference is not null
     and v_session.provider_enrollment_reference <> p_provider_enrollment_reference then
    return 'provider_reference_mismatch';
  end if;
  if not public.setting_bool('commerce.subscriptions', false)
     or v_subscription.status <> 'active'
     or v_subscription.current_period_end is distinct from v_session.current_period_end
     or v_subscription.current_period_end <= v_now
     or not exists (
       select 1 from public.billing_account_memberships bam
        where bam.billing_account_id = v_subscription.billing_account_id
          and bam.user_id = p_consenting_user_id
          and bam.status = 'active'
          and bam.can_manage_payment_methods
     ) then
    update public.subscription_renewal_enrollment_sessions
       set status = 'cancelled', safe_error_code = 'authorization_no_longer_eligible',
           finished_at = v_now, updated_at = v_now
     where id = v_session.id;
    return 'stale';
  end if;
  -- Enrollment may take minutes. Re-read and lock the current pinned plan
  -- terms before storing authority; a start-time snapshot is not sufficient
  -- after a concurrent plan/price change.
  select pv.billing_interval
    into v_interval
    from public.plan_versions pv
   where pv.id = v_subscription.plan_version_id
     and pv.plan_id = v_subscription.plan_id
     and pv.billing_interval in ('week', 'month', 'quarter', 'year')
   for share;
  if not found then
    update public.subscription_renewal_enrollment_sessions
       set status = 'cancelled', safe_error_code = 'terms_changed',
           finished_at = v_now, updated_at = v_now
     where id = v_session.id;
    return 'terms_changed';
  end if;

  perform 1
    from public.subscription_items si
    join public.prices pr on pr.id = si.price_id
   where si.subscription_id = v_subscription.id
     and si.status = 'active'
   for share of si, pr;
  select count(*)::integer,
         count(*) filter (where si.quantity = 1
                            and pr.plan_version_id = v_subscription.plan_version_id
                            and pr.billing_interval = v_interval)::integer,
         max(pr.amount_minor) filter (where si.quantity = 1
                                        and pr.plan_version_id = v_subscription.plan_version_id
                                        and pr.billing_interval = v_interval),
         max(upper(btrim(pr.currency_code::text))) filter (where si.quantity = 1
                                                            and pr.plan_version_id = v_subscription.plan_version_id
                                                            and pr.billing_interval = v_interval),
         max(pr.billing_interval) filter (where si.quantity = 1
                                            and pr.plan_version_id = v_subscription.plan_version_id
                                            and pr.billing_interval = v_interval)
    into v_active_item_count, v_valid_item_count, v_amount_minor, v_currency, v_price_interval
    from public.subscription_items si
    left join public.prices pr on pr.id = si.price_id
   where si.subscription_id = v_subscription.id
     and si.status = 'active';
  if v_active_item_count <> 1 or v_valid_item_count <> 1
     or v_amount_minor is distinct from v_session.amount_minor
     or v_currency is distinct from upper(btrim(v_session.currency_code::text))
     or v_interval is distinct from v_session.billing_interval
     or v_price_interval is distinct from v_session.billing_interval then
    update public.subscription_renewal_enrollment_sessions
       set status = 'cancelled', safe_error_code = 'terms_changed',
           finished_at = v_now, updated_at = v_now
     where id = v_session.id;
    return 'terms_changed';
  end if;

  if exists (
    select 1 from public.subscription_renewal_authorizations ra
     where ra.subscription_id = v_subscription.id
       and ra.revoked_at is null
  ) then
    update public.subscription_renewal_enrollment_sessions
       set status = 'cancelled', safe_error_code = 'authorization_already_exists',
           finished_at = v_now, updated_at = v_now
     where id = v_session.id;
    return 'already_authorized';
  end if;

  insert into public.subscription_renewal_authorizations
    (subscription_id, provider, mandate_reference, consented_by, consented_at,
     consent_version, enrollment_session_id)
  values
    (v_session.subscription_id, v_session.provider, p_mandate_reference,
     p_consenting_user_id, v_session.consented_at, v_session.consent_version, v_session.id);

  update public.subscription_renewal_enrollment_sessions
     set status = 'succeeded',
         provider_enrollment_reference = p_provider_enrollment_reference,
         safe_error_code = null,
         finished_at = v_now,
         updated_at = v_now
   where id = v_session.id;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (p_consenting_user_id, 'subscription.renewal_authorized', 'subscription', v_subscription.id,
          jsonb_build_object('provider', v_session.provider,
                             'amountMinor', v_session.amount_minor::text,
                             'currency', upper(btrim(v_session.currency_code::text)),
                             'interval', v_session.billing_interval,
                             'firstAttemptAt', v_session.current_period_end,
                             'consentVersion', v_session.consent_version));
  return 'completed';
exception
  when unique_violation then
    if exists (
      select 1 from public.subscription_renewal_authorizations ra
       where ra.enrollment_session_id = p_enrollment_id
    ) then
      return 'already_completed';
    end if;
    return 'already_authorized';
end;
$$;
revoke all on function public.complete_subscription_renewal_mandate_enrollment(uuid,uuid,text,text)
  from public, anon, authenticated, service_role;
grant execute on function public.complete_subscription_renewal_mandate_enrollment(uuid,uuid,text,text)
  to service_role;

create or replace function public.cancel_subscription_renewal_enrollments_on_terminal_status()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
begin
  update public.subscription_renewal_enrollment_sessions
     set status = 'cancelled',
         safe_error_code = 'subscription_terminal',
         finished_at = clock_timestamp(),
         updated_at = clock_timestamp()
   where subscription_id = new.id
     and status in ('starting', 'requires_action', 'pending', 'unknown');
  return new;
end;
$$;
revoke all on function public.cancel_subscription_renewal_enrollments_on_terminal_status()
  from public, anon, authenticated, service_role;
create trigger subscription_renewal_enrollment_terminal_cancel
  after update of status on public.subscriptions
  for each row
  when (new.status in ('cancelled', 'expired') and old.status is distinct from new.status)
  execute function public.cancel_subscription_renewal_enrollments_on_terminal_status();

create table public.subscription_renewal_review_cases (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null
    references public.subscription_renewal_attempts(id) on delete restrict,
  status text not null default 'open'
    check (status in ('open', 'in_review', 'resolved')),
  reason_code text not null
    check (reason_code in ('provider_unavailable', 'status_unknown', 'amount_mismatch',
                           'cancellation_race', 'callback_missing', 'operator_review', 'other')),
  private_note text
    check (private_note is null or length(private_note) <= 1200),
  opened_by uuid references auth.users(id) on delete set null,
  opened_at timestamptz not null default clock_timestamp(),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  resolved_by uuid references auth.users(id) on delete set null,
  resolved_at timestamptz,
  resolution_code text
    check (resolution_code is null or resolution_code in ('provider_terminal_outcome')),
  updated_at timestamptz not null default clock_timestamp(),
  constraint subscription_renewal_review_resolution_state check (
    (status = 'resolved') = (resolved_at is not null)
    and (resolved_at is null) = (resolution_code is null)
    and (reviewed_at is null) = (reviewed_by is null)
  )
);

create unique index subscription_renewal_one_open_review_per_attempt
  on public.subscription_renewal_review_cases(attempt_id)
  where status in ('open', 'in_review');
create index subscription_renewal_review_cases_queue_idx
  on public.subscription_renewal_review_cases(status, opened_at desc, id desc);

comment on table public.subscription_renewal_review_cases is
  'Private finance/platform-admin work queue for unresolved renewal attempts. A manual review never changes a charge outcome, settles money, authorizes a retry, or marks an attempt resolved.';

alter table public.subscription_renewal_review_cases enable row level security;
revoke all on public.subscription_renewal_review_cases
  from public, anon, authenticated, service_role;

create or replace function public.refresh_subscription_renewal_review_case()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_reason text;
begin
  if new.status = 'unknown' and (tg_op = 'INSERT' or old.status is distinct from new.status) then
    v_reason := coalesce(new.safe_error_code, 'status_unknown');
    if v_reason not in ('provider_unavailable', 'status_unknown', 'amount_mismatch',
                        'cancellation_race', 'callback_missing', 'operator_review', 'other') then
      v_reason := 'status_unknown';
    end if;
    insert into public.subscription_renewal_review_cases(attempt_id, reason_code)
      values (new.id, v_reason)
      on conflict (attempt_id) where status in ('open', 'in_review') do nothing;
  elsif new.status in ('succeeded', 'failed', 'cancelled', 'expired')
    and (tg_op = 'INSERT' or old.status is distinct from new.status) then
    update public.subscription_renewal_review_cases
       set status = 'resolved',
           resolution_code = 'provider_terminal_outcome',
           resolved_at = clock_timestamp(),
           updated_at = clock_timestamp()
     where attempt_id = new.id
       and status in ('open', 'in_review');
  end if;
  return new;
end;
$$;
revoke all on function public.refresh_subscription_renewal_review_case()
  from public, anon, authenticated, service_role;
create trigger subscription_renewal_review_case_from_attempt
  after insert or update of status on public.subscription_renewal_attempts
  for each row execute function public.refresh_subscription_renewal_review_case();

create or replace function public.list_subscription_renewal_attempt_operations(
  p_after_created_at timestamptz default null,
  p_after_attempt_id uuid default null,
  p_limit integer default 50
)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_result jsonb;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted finance operations route may list renewal attempts'
      using errcode = 'insufficient_privilege';
  end if;
  if (p_after_created_at is null) <> (p_after_attempt_id is null)
     or p_limit is null or p_limit not between 1 and 100 then
    raise exception 'a complete cursor and a limit from one to one hundred are required'
      using errcode = 'invalid_parameter_value';
  end if;

  with page as materialized (
    select a.id, a.subscription_id, a.current_period_end, a.attempt_number,
           a.provider, a.status, a.amount_minor, a.currency_code,
           a.idempotency_key, a.provider_reference, a.safe_error_code,
           a.claimed_at, a.last_observed_at, a.created_at,
           s.status as subscription_status,
           pl.name as plan_name,
           (select jsonb_build_object(
               'caseId', rc.id,
               'status', rc.status,
               'reasonCode', rc.reason_code,
               'privateNote', rc.private_note,
               'openedAt', rc.opened_at,
               'openedBy', rc.opened_by,
               'reviewedAt', rc.reviewed_at,
               'reviewedBy', rc.reviewed_by
             )
             from public.subscription_renewal_review_cases rc
            where rc.attempt_id = a.id
              and rc.status in ('open', 'in_review')
            order by rc.opened_at desc
            limit 1) as review_case
      from public.subscription_renewal_attempts a
      join public.subscriptions s on s.id = a.subscription_id
      left join public.plans pl on pl.id = s.plan_id
     where a.status in ('pending', 'requires_action', 'processing', 'unknown')
       and (p_after_created_at is null or (a.created_at, a.id) < (p_after_created_at, p_after_attempt_id))
     order by a.created_at desc, a.id desc
     limit p_limit + 1
  ), numbered as (
    select page.*, row_number() over (order by created_at desc, id desc) as row_number,
           count(*) over () as total_rows
      from page
  ), visible as (
    select * from numbered where row_number <= p_limit
  ), items as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'attemptId', id,
      'subscriptionId', subscription_id,
      'planName', plan_name,
      'subscriptionStatus', subscription_status,
      'currentPeriodEnd', current_period_end,
      'attempt', attempt_number,
      'providerId', provider,
      'status', status,
      'amountMinor', amount_minor::text,
      'currency', upper(btrim(currency_code::text)),
      'idempotencyKey', idempotency_key,
      'providerReference', provider_reference,
      'safeErrorCode', safe_error_code,
      'claimedAt', claimed_at,
      'lastObservedAt', last_observed_at,
      'createdAt', created_at,
      'review', review_case
    ) order by created_at desc, id desc), '[]'::jsonb) as value
      from visible
  ), cursor_row as (
    select created_at, id from numbered
     where row_number = p_limit and total_rows > p_limit
  )
  select jsonb_build_object(
    'attempts', items.value,
    'hasMore', coalesce((select max(total_rows) > p_limit from numbered), false),
    'nextCursor', (select jsonb_build_object('createdAt', created_at, 'attemptId', id) from cursor_row)
  ) into v_result from items;
  return v_result;
end;
$$;
revoke all on function public.list_subscription_renewal_attempt_operations(timestamptz,uuid,integer)
  from public, anon, authenticated, service_role;
grant execute on function public.list_subscription_renewal_attempt_operations(timestamptz,uuid,integer)
  to service_role;

create or replace function public.get_subscription_renewal_attempt_operation(p_attempt_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_attempt public.subscription_renewal_attempts;
  v_subscription public.subscriptions;
  v_review jsonb;
  v_attempts jsonb;
  v_plan_name text;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted finance operations route may read renewal attempts'
      using errcode = 'insufficient_privilege';
  end if;
  if p_attempt_id is null then
    raise exception 'attempt is required'
      using errcode = 'invalid_parameter_value';
  end if;
  select * into v_attempt
    from public.subscription_renewal_attempts a
   where a.id = p_attempt_id;
  if not found then return null; end if;
  select * into v_subscription
    from public.subscriptions s
   where s.id = v_attempt.subscription_id;
  select pl.name into v_plan_name
    from public.plans pl
   where pl.id = v_subscription.plan_id;
  v_attempts := public.read_subscription_renewal_attempts(
    v_attempt.subscription_id, v_attempt.current_period_end);
  select jsonb_build_object('caseId', rc.id, 'status', rc.status,
           'reasonCode', rc.reason_code, 'privateNote', rc.private_note,
           'openedAt', rc.opened_at, 'openedBy', rc.opened_by,
           'reviewedAt', rc.reviewed_at, 'reviewedBy', rc.reviewed_by)
    into v_review
    from public.subscription_renewal_review_cases rc
   where rc.attempt_id = p_attempt_id
     and rc.status in ('open', 'in_review')
   order by rc.opened_at desc limit 1;
  return jsonb_build_object(
    'attemptId', v_attempt.id,
    'subscriptionId', v_attempt.subscription_id,
    'planName', v_plan_name,
    'subscriptionStatus', v_subscription.status,
    'currentPeriodEnd', v_attempt.current_period_end,
    'attempt', v_attempt.attempt_number,
    'providerId', v_attempt.provider,
    'status', v_attempt.status,
    'amountMinor', v_attempt.amount_minor::text,
    'currency', upper(btrim(v_attempt.currency_code::text)),
    'idempotencyKey', v_attempt.idempotency_key,
    'providerReference', v_attempt.provider_reference,
    'safeErrorCode', v_attempt.safe_error_code,
    'claimedAt', v_attempt.claimed_at,
    'lastObservedAt', v_attempt.last_observed_at,
    'createdAt', v_attempt.created_at,
    'attempts', v_attempts,
    'review', v_review
  );
end;
$$;
revoke all on function public.get_subscription_renewal_attempt_operation(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.get_subscription_renewal_attempt_operation(uuid)
  to service_role;

create or replace function public.open_subscription_renewal_review(
  p_attempt_id uuid,
  p_actor_user_id uuid,
  p_action text,
  p_reason_code text,
  p_private_note text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_attempt public.subscription_renewal_attempts;
  v_case public.subscription_renewal_review_cases;
  v_action text := lower(btrim(coalesce(p_action, '')));
  v_reason text := lower(btrim(coalesce(p_reason_code, '')));
  v_note text := nullif(btrim(coalesce(p_private_note, '')), '');
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted finance operations route may update a renewal review'
      using errcode = 'insufficient_privilege';
  end if;
  if p_attempt_id is null or p_actor_user_id is null then
    raise exception 'attempt and reviewing staff member are required'
      using errcode = 'invalid_parameter_value';
  end if;
  if not (public.has_role(p_actor_user_id, 'platform_admin')
       or public.has_role(p_actor_user_id, 'finance_admin')) then
    raise exception 'only finance or platform admins may review renewal attempts'
      using errcode = 'insufficient_privilege';
  end if;
  if v_action not in ('open', 'acknowledge') then
    raise exception 'review action is unsupported'
      using errcode = 'invalid_parameter_value';
  end if;
  if v_reason not in ('provider_unavailable', 'status_unknown', 'amount_mismatch',
                       'cancellation_race', 'callback_missing', 'operator_review', 'other') then
    raise exception 'review reason is unsupported'
      using errcode = 'invalid_parameter_value';
  end if;
  if v_note is null or length(v_note) > 1200 then
    raise exception 'a private review note of at most 1,200 characters is required'
      using errcode = 'invalid_parameter_value';
  end if;

  select * into v_attempt
    from public.subscription_renewal_attempts a
   where a.id = p_attempt_id
   for update;
  if not found then return jsonb_build_object('kind', 'not_found'); end if;
  if v_attempt.status not in ('pending', 'requires_action', 'processing', 'unknown') then
    return jsonb_build_object('kind', 'already_terminal');
  end if;

  select * into v_case
    from public.subscription_renewal_review_cases rc
   where rc.attempt_id = p_attempt_id
     and rc.status in ('open', 'in_review')
   for update;
  if found then
    if v_action = 'open' then
      return jsonb_build_object('kind', 'already_open', 'caseId', v_case.id, 'status', v_case.status);
    end if;
    update public.subscription_renewal_review_cases
       set status = 'in_review',
           reason_code = v_reason,
           private_note = v_note,
           reviewed_by = p_actor_user_id,
           reviewed_at = clock_timestamp(),
           updated_at = clock_timestamp()
     where id = v_case.id
     returning * into v_case;
  else
    insert into public.subscription_renewal_review_cases
      (attempt_id, status, reason_code, private_note, opened_by,
       reviewed_by, reviewed_at)
    values
      (p_attempt_id, case when v_action = 'acknowledge' then 'in_review' else 'open' end,
       v_reason, v_note, p_actor_user_id,
       case when v_action = 'acknowledge' then p_actor_user_id else null end,
       case when v_action = 'acknowledge' then clock_timestamp() else null end)
    returning * into v_case;
  end if;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (p_actor_user_id, 'subscription.renewal_attempt_reviewed', 'subscription_renewal_attempt',
          p_attempt_id, jsonb_build_object('action', v_action, 'reasonCode', v_reason));
  return jsonb_build_object('kind', 'recorded', 'caseId', v_case.id, 'status', v_case.status);
exception
  when unique_violation then
    select * into v_case from public.subscription_renewal_review_cases rc
     where rc.attempt_id = p_attempt_id and rc.status in ('open', 'in_review');
    if found then
      return jsonb_build_object('kind', 'already_open', 'caseId', v_case.id, 'status', v_case.status);
    end if;
    raise;
end;
$$;
revoke all on function public.open_subscription_renewal_review(uuid,uuid,text,text,text)
  from public, anon, authenticated, service_role;
grant execute on function public.open_subscription_renewal_review(uuid,uuid,text,text,text)
  to service_role;

create or replace function public.record_subscription_renewal_reconcile_audit(
  p_attempt_id uuid,
  p_actor_user_id uuid,
  p_result_code text
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted finance operations route may audit reconciliation'
      using errcode = 'insufficient_privilege';
  end if;
  if p_attempt_id is null or p_actor_user_id is null
     or not (public.has_role(p_actor_user_id, 'platform_admin')
          or public.has_role(p_actor_user_id, 'finance_admin')) then
    raise exception 'a finance/platform actor and attempt are required'
      using errcode = 'insufficient_privilege';
  end if;
  if p_result_code is null or p_result_code not in
    ('provider_unavailable', 'status_unknown', 'amount_mismatch', 'settled',
     'failed', 'cancelled', 'expired', 'processing', 'pending', 'stale') then
    raise exception 'reconciliation result code is unsupported'
      using errcode = 'invalid_parameter_value';
  end if;
  if not exists (select 1 from public.subscription_renewal_attempts where id = p_attempt_id) then
    return false;
  end if;
  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (p_actor_user_id, 'subscription.renewal_attempt_reconciled', 'subscription_renewal_attempt',
          p_attempt_id, jsonb_build_object('result', p_result_code));
  return true;
end;
$$;
revoke all on function public.record_subscription_renewal_reconcile_audit(uuid,uuid,text)
  from public, anon, authenticated, service_role;
grant execute on function public.record_subscription_renewal_reconcile_audit(uuid,uuid,text)
  to service_role;

comment on function public.my_subscription_renewal_offer(uuid) is
  'Caller-scoped, read-only payer renewal offer. Returns only the exact pinned price, cadence and first-attempt boundary to the billing-account payment-method manager. It neither records consent nor charges.';
comment on function public.start_subscription_renewal_enrollment(uuid,uuid,text,text,bigint,text,text,timestamptz) is
  'Service-only creation of a short-lived, explicitly payer-consented enrollment session after a same-origin authenticated user action. Rechecks the exact displayed terms and never creates a mandate or charge.';
comment on function public.complete_subscription_renewal_mandate_enrollment(uuid,uuid,text,text) is
  'Service-only finalization after provider-confirmed mandate enrollment. Rechecks the payer, paid term, code gate and provider reference before recording the opaque mandate linked to its consent session.';
comment on function public.list_subscription_renewal_attempt_operations(timestamptz,uuid,integer) is
  'Service-only private operations queue for finance/platform routes. Returns unresolved attempt identity and provider reconciliation references, never mandate references, payment credentials or phones.';
comment on function public.open_subscription_renewal_review(uuid,uuid,text,text,text) is
  'Service-only finance/platform review queue action. It stores a private note and reviewer, but never changes provider outcome, settlement, access, retries or resolution.';
