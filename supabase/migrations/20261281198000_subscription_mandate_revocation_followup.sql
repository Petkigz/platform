-- D4 local-only durable follow-up for provider-side mandate revocation.
-- Local consent is withdrawn first and renewal eligibility is removed in the
-- same transaction. The opaque provider reference is then retained only in
-- this private queue until a provider confirms revocation. This migration
-- registers no provider, makes no provider call, schedules no work, and does
-- not enable commerce.subscriptions.

create table public.subscription_renewal_mandate_revocation_followups (
  id uuid primary key default gen_random_uuid(),
  source_type text not null
    check (source_type in ('authorization', 'enrollment')),
  source_id uuid not null,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  provider text not null
    check (provider = lower(btrim(provider))
       and provider ~ '^[a-z][a-z0-9_-]{0,63}$'),
  mandate_reference text,
  mandate_reference_fingerprint text not null
    check (mandate_reference_fingerprint ~ '^[0-9a-f]{64}$'),
  reason_code text not null
    check (reason_code in
      ('user_opt_out', 'account_closed', 'subscription_ended', 'replaced',
       'enrollment_stale', 'local_authorization_exists',
       'provider_reference_mismatch', 'terms_changed', 'prior_revocation_pending')),
  status text not null default 'queued'
    check (status in ('queued', 'pending', 'unknown', 'failed', 'revoked')),
  safe_result_code text
    check (safe_result_code is null or safe_result_code ~ '^[a-z0-9_-]{1,80}$'),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  last_attempted_at timestamptz,
  lease_token uuid,
  lease_expires_at timestamptz,
  private_note text
    check (private_note is null or (length(btrim(private_note)) between 1 and 1200)),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  constraint subscription_renewal_mandate_revocation_reference_state check (
    (status = 'revoked') = (mandate_reference is null)
    and (status = 'revoked') = (resolved_at is not null)
  ),
  constraint subscription_renewal_mandate_revocation_reference_shape check (
    mandate_reference is null or
      (length(btrim(mandate_reference)) between 1 and 512
       and btrim(mandate_reference) = mandate_reference
       and mandate_reference !~ '[[:cntrl:]]')
  ),
  constraint subscription_renewal_mandate_revocation_lease_state check (
    (lease_token is null) = (lease_expires_at is null)
    and (status <> 'revoked' or lease_token is null)
  )
);

create unique index subscription_renewal_mandate_revocation_source_key
  on public.subscription_renewal_mandate_revocation_followups
    (source_type, source_id, provider, mandate_reference_fingerprint);
create index subscription_renewal_mandate_revocation_queue
  on public.subscription_renewal_mandate_revocation_followups(created_at desc, id desc)
  where status <> 'revoked';

comment on table public.subscription_renewal_mandate_revocation_followups is
  'Private durable follow-up for provider-side mandate revocation. Local consent is already withdrawn; the opaque mandate reference is retained only while provider revocation is unresolved, then erased on provider-confirmed revocation. Manual review cannot mark the provider mandate revoked.';
comment on column public.subscription_renewal_mandate_revocation_followups.mandate_reference is
  'Opaque provider-issued mandate identifier held only until a provider confirms revocation; never a payment credential or reusable token.';
comment on column public.subscription_renewal_mandate_revocation_followups.mandate_reference_fingerprint is
  'SHA-256 fingerprint used only for idempotent duplicate detection after the provider reference is erased; it is not used for authentication or payment.';
comment on column public.subscription_renewal_mandate_revocation_followups.source_id is
  'Private local authorization-row or payer-consented enrollment-session UUID used to make follow-up creation idempotent per provider reference.';

alter table public.subscription_renewal_mandate_revocation_followups enable row level security;
revoke all on public.subscription_renewal_mandate_revocation_followups
  from public, anon, authenticated, service_role;

-- Capture the provider reference in the same transaction that withdraws the
-- local authorization. This runs for payer opt-out, account closure,
-- cancellation/expiry, and local replacement. A provider-confirmed revocation
-- is excluded because no follow-up is needed.
create or replace function public.queue_subscription_mandate_revocation_on_local_change()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_reason text;
begin
  if old.mandate_reference is not null
     and new.mandate_reference is distinct from old.mandate_reference then
    -- This AFTER UPDATE row trigger runs after the authorization row is locked.
    -- Every sanctioned writer must therefore already hold the parent lock:
    -- payer withdrawal, account closure's ordered parent locks, or a terminal
    -- subscription update that owns this row. Keep that order in future writers;
    -- this lock reuses it while the queue row is written atomically.
    perform 1 from public.subscriptions s where s.id = old.subscription_id for update;
  end if;

  if old.mandate_reference is not null
     and new.mandate_reference is distinct from old.mandate_reference
     and new.revocation_reason is distinct from 'provider_revoked' then
    v_reason := case
      when new.revocation_reason in ('user_opt_out', 'account_closed', 'subscription_ended', 'replaced')
        then new.revocation_reason
      else 'replaced'
    end;
    insert into public.subscription_renewal_mandate_revocation_followups
      (source_type, source_id, subscription_id, provider, mandate_reference,
       mandate_reference_fingerprint, reason_code)
    values
      ('authorization', old.id, old.subscription_id, old.provider, old.mandate_reference,
       encode(sha256(convert_to(old.mandate_reference, 'UTF8')), 'hex'), v_reason)
    on conflict (source_type, source_id, provider, mandate_reference_fingerprint) do nothing;
  end if;
  return new;
end;
$$;
revoke all on function public.queue_subscription_mandate_revocation_on_local_change()
  from public, anon, authenticated, service_role;
create trigger subscription_renewal_mandate_revocation_followup
  after update of mandate_reference on public.subscription_renewal_authorizations
  for each row execute function public.queue_subscription_mandate_revocation_on_local_change();

-- Account closure can revoke several mandates in one transaction and can race
-- an open enrollment. The membership scan includes rows just revoked earlier
-- in account erasure. Acquire every affected parent subscription lock first
-- (in stable order) before touching authority rows, matching the renewal-claim
-- and enrollment lock protocol and avoiding row-order deadlocks.
create or replace function public.clear_subscription_renewal_data_on_account_closure()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
begin
  perform s.id
    from public.subscriptions s
   where exists (
     select 1 from public.subscription_renewal_authorizations ra
      where ra.subscription_id = s.id
        and ra.consented_by = new.user_id
        and ra.revoked_at is null
   ) or exists (
     select 1 from public.subscription_renewal_enrollment_sessions es
      where es.subscription_id = s.id
        and es.consenting_user_id = new.user_id
        and es.status in ('starting', 'requires_action', 'pending', 'unknown')
   ) or exists (
     select 1 from public.billing_account_memberships bam
      where bam.billing_account_id = s.billing_account_id
        and bam.user_id = new.user_id
        and bam.can_manage_payment_methods
   )
   order by s.id
   for update of s;

  delete from public.subscription_renewal_prompt_consents
   where user_id = new.user_id;
  delete from public.user_contact_details
   where user_id = new.user_id;

  update public.subscription_renewal_authorizations
     set mandate_reference = null,
         revoked_at = clock_timestamp(),
         revoked_by = new.user_id,
         revocation_reason = 'account_closed'
   where consented_by = new.user_id
     and revoked_at is null;
  return null;
end;
$$;
revoke all on function public.clear_subscription_renewal_data_on_account_closure()
  from public, anon, authenticated, service_role;

-- Do not offer or start a second mandate while any older provider-side revoke
-- for the same subscription remains uncertain. The offer check is payer-scoped;
-- the insert trigger is authoritative against a race between offer and submit.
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
  if exists (
    select 1 from public.subscription_renewal_mandate_revocation_followups f
     where f.subscription_id = p_subscription_id
       and f.status <> 'revoked'
  ) then
    return jsonb_build_object('kind', 'unavailable', 'reason', 'revocation_pending');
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

create or replace function public.prevent_subscription_enrollment_with_open_mandate_revocation()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
begin
  -- Match the subscription-row serialization used by both setup start and
  -- durable follow-up insertion, including callers outside the public RPC.
  perform 1 from public.subscriptions s where s.id = new.subscription_id for update;
  if exists (
    select 1 from public.subscription_renewal_mandate_revocation_followups f
     where f.subscription_id = new.subscription_id
       and f.status <> 'revoked'
  ) then
    raise exception 'provider-side mandate revocation is unresolved; do not start another setup'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
revoke all on function public.prevent_subscription_enrollment_with_open_mandate_revocation()
  from public, anon, authenticated, service_role;
create trigger subscription_renewal_enrollment_blocks_open_revocation
  before insert on public.subscription_renewal_enrollment_sessions
  for each row execute function public.prevent_subscription_enrollment_with_open_mandate_revocation();

-- The enrollment cleanup path may receive provider-confirmed authority that
-- cannot be committed locally because the terms or eligibility changed. Queue
-- it before attempting provider-side cleanup; a process crash therefore leaves
-- a private, durable case instead of losing the only provider reference.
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
  -- The user profile or billing membership may have closed while this call was
  -- waiting for the parent lock. Recheck under the same lock as enrollment.
  if not exists (
    select 1 from public.user_profiles up
     where up.user_id = p_consenting_user_id
       and up.account_status = 'active'
       and up.deleted_at is null
  ) or not exists (
    select 1 from public.billing_account_memberships bam
     where bam.billing_account_id = v_subscription.billing_account_id
       and bam.user_id = p_consenting_user_id
       and bam.status = 'active'
       and bam.can_manage_payment_methods
  ) then
    return jsonb_build_object('kind', 'unavailable', 'reason', 'not_available');
  end if;
  if exists (
    select 1 from public.subscription_renewal_authorizations ra
     where ra.subscription_id = p_subscription_id
       and ra.revoked_at is null
  ) then
    return jsonb_build_object('kind', 'already_authorized');
  end if;
  if exists (
    select 1 from public.subscription_renewal_mandate_revocation_followups f
     where f.subscription_id = p_subscription_id
       and f.status <> 'revoked'
  ) then
    return jsonb_build_object('kind', 'revocation_pending');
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

create or replace function public.enqueue_subscription_renewal_mandate_revocation(
  p_enrollment_id uuid,
  p_provider text,
  p_mandate_reference text,
  p_reason_code text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_session public.subscription_renewal_enrollment_sessions;
  v_case public.subscription_renewal_mandate_revocation_followups;
  v_reference_fingerprint text := encode(sha256(convert_to(p_mandate_reference, 'UTF8')), 'hex');
  v_inserted integer := 0;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted mandate route may enqueue provider revocation'
      using errcode = 'insufficient_privilege';
  end if;
  if p_enrollment_id is null
     or p_provider is null or p_provider <> lower(btrim(p_provider))
     or p_provider !~ '^[a-z][a-z0-9_-]{0,63}$'
     or p_mandate_reference is null
     or length(btrim(p_mandate_reference)) not between 1 and 512
     or btrim(p_mandate_reference) <> p_mandate_reference
     or p_mandate_reference ~ '[[:cntrl:]]'
     or p_reason_code is null
     or p_reason_code not in
       ('enrollment_stale', 'local_authorization_exists',
        'provider_reference_mismatch', 'terms_changed', 'prior_revocation_pending') then
    raise exception 'valid enrollment revocation details are required'
      using errcode = 'invalid_parameter_value';
  end if;

  select * into v_session
    from public.subscription_renewal_enrollment_sessions es
   where es.id = p_enrollment_id;
  if not found then
    return jsonb_build_object('kind', 'not_found');
  end if;
  if v_session.provider <> p_provider then
    return jsonb_build_object('kind', 'provider_mismatch');
  end if;
  if v_session.subscription_id is not null then
    -- Serialize durable cleanup with a concurrent payer enrollment start. A
    -- later start will observe this queue row while holding the same lock.
    perform 1 from public.subscriptions s where s.id = v_session.subscription_id for update;
  end if;

  insert into public.subscription_renewal_mandate_revocation_followups
    (source_type, source_id, subscription_id, provider, mandate_reference,
     mandate_reference_fingerprint, reason_code)
  values
    ('enrollment', p_enrollment_id, v_session.subscription_id,
     p_provider, p_mandate_reference, v_reference_fingerprint, p_reason_code)
  on conflict (source_type, source_id, provider, mandate_reference_fingerprint) do nothing;
  get diagnostics v_inserted = row_count;

  select * into v_case
    from public.subscription_renewal_mandate_revocation_followups f
   where f.source_type = 'enrollment'
     and f.source_id = p_enrollment_id
     and f.provider = p_provider
     and f.mandate_reference_fingerprint = v_reference_fingerprint;
  if not found then
    return jsonb_build_object('kind', 'unavailable');
  end if;
  if v_case.provider <> p_provider then
    return jsonb_build_object('kind', 'provider_mismatch');
  end if;
  if v_case.status = 'revoked' then
    return jsonb_build_object('kind', 'already_revoked', 'followupId', v_case.id);
  end if;
  if v_case.mandate_reference is distinct from p_mandate_reference then
    return jsonb_build_object('kind', 'reference_conflict');
  end if;
  return jsonb_build_object(
    'kind', case when v_inserted = 1 then 'queued' else 'already_queued' end,
    'followupId', v_case.id
  );
end;
$$;
revoke all on function public.enqueue_subscription_renewal_mandate_revocation(uuid,text,text,text)
  from public, anon, authenticated, service_role;
grant execute on function public.enqueue_subscription_renewal_mandate_revocation(uuid,text,text,text)
  to service_role;

create or replace function public.list_subscription_renewal_mandate_revocation_followups(
  p_after_created_at timestamptz default null,
  p_after_id uuid default null,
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
    raise exception 'only the trusted finance operations route may list mandate revocations'
      using errcode = 'insufficient_privilege';
  end if;
  if (p_after_created_at is null) <> (p_after_id is null)
     or p_limit is null or p_limit not between 1 and 100 then
    raise exception 'a complete cursor and a limit from one to one hundred are required'
      using errcode = 'invalid_parameter_value';
  end if;

  with page as materialized (
    select f.id, f.source_type, f.subscription_id, f.provider, f.reason_code,
           f.status, f.safe_result_code, f.attempt_count, f.last_attempted_at,
           f.private_note, f.reviewed_at, f.created_at
      from public.subscription_renewal_mandate_revocation_followups f
     where f.status <> 'revoked'
       and (p_after_created_at is null or (f.created_at, f.id) < (p_after_created_at, p_after_id))
     order by f.created_at desc, f.id desc
     limit p_limit + 1
  ), numbered as (
    select page.*, row_number() over (order by created_at desc, id desc) as row_number,
           count(*) over () as total_rows
      from page
  ), visible as (
    select * from numbered where row_number <= p_limit
  ), items as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', id,
      'sourceType', source_type,
      'subscriptionId', subscription_id,
      'providerId', provider,
      'reasonCode', reason_code,
      'status', status,
      'safeResultCode', safe_result_code,
      'attemptCount', attempt_count,
      'lastAttemptedAt', last_attempted_at,
      'privateNote', private_note,
      'reviewedAt', reviewed_at,
      'createdAt', created_at
    ) order by created_at desc, id desc), '[]'::jsonb) as value
      from visible
  ), cursor_row as (
    select created_at, id from numbered
     where row_number = p_limit and total_rows > p_limit
  )
  select jsonb_build_object(
    'followups', items.value,
    'hasMore', coalesce((select max(total_rows) > p_limit from numbered), false),
    'nextCursor', (select jsonb_build_object('createdAt', created_at, 'id', id) from cursor_row)
  ) into v_result from items;
  return v_result;
end;
$$;
revoke all on function public.list_subscription_renewal_mandate_revocation_followups(timestamptz,uuid,integer)
  from public, anon, authenticated, service_role;
grant execute on function public.list_subscription_renewal_mandate_revocation_followups(timestamptz,uuid,integer)
  to service_role;

create or replace function public.get_subscription_renewal_mandate_revocation_followup(p_followup_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_case public.subscription_renewal_mandate_revocation_followups;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted finance operations route may read mandate revocations'
      using errcode = 'insufficient_privilege';
  end if;
  if p_followup_id is null then
    raise exception 'a mandate revocation follow-up is required'
      using errcode = 'invalid_parameter_value';
  end if;
  select * into v_case
    from public.subscription_renewal_mandate_revocation_followups f
   where f.id = p_followup_id;
  if not found then return null; end if;
  return jsonb_build_object(
    'id', v_case.id,
    'sourceType', v_case.source_type,
    'subscriptionId', v_case.subscription_id,
    'providerId', v_case.provider,
    'reasonCode', v_case.reason_code,
    'status', v_case.status,
    'safeResultCode', v_case.safe_result_code,
    'attemptCount', v_case.attempt_count,
    'lastAttemptedAt', v_case.last_attempted_at,
    'privateNote', v_case.private_note,
    'reviewedAt', v_case.reviewed_at,
    'createdAt', v_case.created_at
  );
end;
$$;
revoke all on function public.get_subscription_renewal_mandate_revocation_followup(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.get_subscription_renewal_mandate_revocation_followup(uuid)
  to service_role;

-- A short database lease prevents two finance users or a late cleanup request
-- from asking the provider to revoke the same mandate at once. The reference
-- is returned only to this service-role route, never to the browser queue.
create or replace function public.claim_subscription_renewal_mandate_revocation(
  p_followup_id uuid,
  p_actor_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_case public.subscription_renewal_mandate_revocation_followups;
  v_token uuid := gen_random_uuid();
  v_now timestamptz := clock_timestamp();
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted renewal operations route may claim a mandate revocation'
      using errcode = 'insufficient_privilege';
  end if;
  if p_followup_id is null or p_actor_user_id is null then
    raise exception 'a follow-up and authenticated actor are required'
      using errcode = 'invalid_parameter_value';
  end if;
  select * into v_case
    from public.subscription_renewal_mandate_revocation_followups f
   where f.id = p_followup_id
   for update;
  if not found then return jsonb_build_object('kind', 'not_found'); end if;
  if v_case.status = 'revoked' then return jsonb_build_object('kind', 'already_revoked'); end if;
  if v_case.lease_expires_at is not null and v_case.lease_expires_at > v_now then
    return jsonb_build_object('kind', 'busy');
  end if;

  update public.subscription_renewal_mandate_revocation_followups
     set lease_token = v_token,
         lease_expires_at = v_now + interval '2 minutes',
         attempt_count = attempt_count + 1,
         last_attempted_at = v_now,
         updated_at = v_now
   where id = p_followup_id
   returning * into v_case;
  return jsonb_build_object(
    'kind', 'claimed',
    'id', v_case.id,
    'leaseToken', v_case.lease_token,
    'providerId', v_case.provider,
    'mandateReference', v_case.mandate_reference,
    'reasonCode', v_case.reason_code
  );
end;
$$;
revoke all on function public.claim_subscription_renewal_mandate_revocation(uuid,uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.claim_subscription_renewal_mandate_revocation(uuid,uuid)
  to service_role;

create or replace function public.record_subscription_renewal_mandate_revocation_result(
  p_followup_id uuid,
  p_lease_token uuid,
  p_actor_user_id uuid,
  p_status text,
  p_safe_result_code text default null
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_case public.subscription_renewal_mandate_revocation_followups;
  v_now timestamptz := clock_timestamp();
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted renewal operations route may record provider revocation'
      using errcode = 'insufficient_privilege';
  end if;
  if p_followup_id is null or p_lease_token is null or p_actor_user_id is null
     or p_status is null or p_status not in ('revoked', 'pending', 'unknown', 'failed')
     or (p_safe_result_code is not null and p_safe_result_code !~ '^[a-z0-9_-]{1,80}$')
     or (p_status = 'revoked' and p_safe_result_code is not null) then
    raise exception 'a validated provider revocation result is required'
      using errcode = 'invalid_parameter_value';
  end if;
  select * into v_case
    from public.subscription_renewal_mandate_revocation_followups f
   where f.id = p_followup_id and f.lease_token = p_lease_token
   for update;
  if not found then return false; end if;
  if v_case.status = 'revoked' then return false; end if;

  update public.subscription_renewal_mandate_revocation_followups
     set status = p_status,
         safe_result_code = p_safe_result_code,
         mandate_reference = case when p_status = 'revoked' then null else mandate_reference end,
         resolved_at = case when p_status = 'revoked' then v_now else null end,
         lease_token = null,
         lease_expires_at = null,
         updated_at = v_now
   where id = p_followup_id;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (p_actor_user_id, 'subscription.mandate_revocation_reconciled',
          'subscription_mandate_revocation', p_followup_id,
          jsonb_build_object('reasonCode', v_case.reason_code,
                             'status', p_status,
                             'safeResultCode', p_safe_result_code));
  return true;
end;
$$;
revoke all on function public.record_subscription_renewal_mandate_revocation_result(uuid,uuid,uuid,text,text)
  from public, anon, authenticated, service_role;
grant execute on function public.record_subscription_renewal_mandate_revocation_result(uuid,uuid,uuid,text,text)
  to service_role;

create or replace function public.review_subscription_renewal_mandate_revocation(
  p_followup_id uuid,
  p_actor_user_id uuid,
  p_private_note text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_case public.subscription_renewal_mandate_revocation_followups;
  v_note text := nullif(btrim(coalesce(p_private_note, '')), '');
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted finance operations route may review mandate revocations'
      using errcode = 'insufficient_privilege';
  end if;
  if p_followup_id is null or p_actor_user_id is null
     or not (public.has_role(p_actor_user_id, 'platform_admin')
          or public.has_role(p_actor_user_id, 'finance_admin')) then
    raise exception 'a finance/platform actor and mandate revocation are required'
      using errcode = 'insufficient_privilege';
  end if;
  if v_note is null or length(v_note) > 1200 then
    raise exception 'a private note of one to twelve hundred characters is required'
      using errcode = 'invalid_parameter_value';
  end if;

  select * into v_case
    from public.subscription_renewal_mandate_revocation_followups f
   where f.id = p_followup_id
   for update;
  if not found then return jsonb_build_object('kind', 'not_found'); end if;
  if v_case.status = 'revoked' then return jsonb_build_object('kind', 'already_resolved'); end if;

  update public.subscription_renewal_mandate_revocation_followups
     set private_note = v_note,
         reviewed_by = p_actor_user_id,
         reviewed_at = clock_timestamp(),
         updated_at = clock_timestamp()
   where id = p_followup_id
   returning * into v_case;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (p_actor_user_id, 'subscription.mandate_revocation_reviewed',
          'subscription_mandate_revocation', p_followup_id,
          jsonb_build_object('reasonCode', v_case.reason_code, 'status', v_case.status));
  return jsonb_build_object('kind', 'recorded', 'status', v_case.status);
end;
$$;
revoke all on function public.review_subscription_renewal_mandate_revocation(uuid,uuid,text)
  from public, anon, authenticated, service_role;
grant execute on function public.review_subscription_renewal_mandate_revocation(uuid,uuid,text)
  to service_role;

-- A setup can finish after another durable revocation case was opened. Recheck
-- under the subscription lock; report the late provider mandate as unaccepted so
-- the route can queue and revoke it rather than create a second active authority.
-- Commit a private revocation follow-up in the same transaction whenever the
-- provider reports success but local eligibility no longer permits acceptance.
-- The route's later enqueue is idempotent and may perform immediate cleanup;
-- a crash between these steps still leaves the opaque mandate durable.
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
  v_followup_result jsonb;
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
    v_followup_result := public.enqueue_subscription_renewal_mandate_revocation(
      v_session.id, v_session.provider, p_mandate_reference, 'enrollment_stale');
    if coalesce(v_followup_result ->> 'kind', '') not in ('queued', 'already_queued', 'already_revoked') then
      raise exception 'could not persist provider mandate revocation follow-up'
        using errcode = 'check_violation';
    end if;
    if v_session.status in ('starting', 'requires_action', 'pending', 'unknown') then
      update public.subscription_renewal_enrollment_sessions
         set status = 'expired', safe_error_code = 'enrollment_stale',
             finished_at = v_now, updated_at = v_now
       where id = v_session.id;
    end if;
    return 'stale';
  end if;
  if v_session.provider_enrollment_reference is not null
     and v_session.provider_enrollment_reference <> p_provider_enrollment_reference then
    v_followup_result := public.enqueue_subscription_renewal_mandate_revocation(
      v_session.id, v_session.provider, p_mandate_reference, 'provider_reference_mismatch');
    if coalesce(v_followup_result ->> 'kind', '') not in ('queued', 'already_queued', 'already_revoked') then
      raise exception 'could not persist provider mandate revocation follow-up'
        using errcode = 'check_violation';
    end if;
    update public.subscription_renewal_enrollment_sessions
       set status = 'cancelled', safe_error_code = 'provider_reference_mismatch',
           finished_at = v_now, updated_at = v_now
     where id = v_session.id;
    return 'provider_reference_mismatch';
  end if;
  if exists (
    select 1 from public.subscription_renewal_mandate_revocation_followups f
     where f.subscription_id = v_subscription.id
       and f.status <> 'revoked'
  ) then
    v_followup_result := public.enqueue_subscription_renewal_mandate_revocation(
      v_session.id, v_session.provider, p_mandate_reference, 'prior_revocation_pending');
    if coalesce(v_followup_result ->> 'kind', '') not in ('queued', 'already_queued', 'already_revoked') then
      raise exception 'could not persist provider mandate revocation follow-up'
        using errcode = 'check_violation';
    end if;
    update public.subscription_renewal_enrollment_sessions
       set status = 'cancelled', safe_error_code = 'prior_revocation_pending',
           finished_at = v_now, updated_at = v_now
     where id = v_session.id;
    return 'revocation_pending';
  end if;
  if not public.setting_bool('commerce.subscriptions', false)
     or v_subscription.status <> 'active'
     or v_subscription.current_period_end is distinct from v_session.current_period_end
     or v_subscription.current_period_end <= v_now
     or not exists (
       select 1 from public.user_profiles up
        where up.user_id = p_consenting_user_id
          and up.account_status = 'active'
          and up.deleted_at is null
     )
     or not exists (
       select 1 from public.billing_account_memberships bam
        where bam.billing_account_id = v_subscription.billing_account_id
          and bam.user_id = p_consenting_user_id
          and bam.status = 'active'
          and bam.can_manage_payment_methods
     ) then
    v_followup_result := public.enqueue_subscription_renewal_mandate_revocation(
      v_session.id, v_session.provider, p_mandate_reference, 'enrollment_stale');
    if coalesce(v_followup_result ->> 'kind', '') not in ('queued', 'already_queued', 'already_revoked') then
      raise exception 'could not persist provider mandate revocation follow-up'
        using errcode = 'check_violation';
    end if;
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
    v_followup_result := public.enqueue_subscription_renewal_mandate_revocation(
      v_session.id, v_session.provider, p_mandate_reference, 'terms_changed');
    if coalesce(v_followup_result ->> 'kind', '') not in ('queued', 'already_queued', 'already_revoked') then
      raise exception 'could not persist provider mandate revocation follow-up'
        using errcode = 'check_violation';
    end if;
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
    v_followup_result := public.enqueue_subscription_renewal_mandate_revocation(
      v_session.id, v_session.provider, p_mandate_reference, 'terms_changed');
    if coalesce(v_followup_result ->> 'kind', '') not in ('queued', 'already_queued', 'already_revoked') then
      raise exception 'could not persist provider mandate revocation follow-up'
        using errcode = 'check_violation';
    end if;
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
    v_followup_result := public.enqueue_subscription_renewal_mandate_revocation(
      v_session.id, v_session.provider, p_mandate_reference, 'local_authorization_exists');
    if coalesce(v_followup_result ->> 'kind', '') not in ('queued', 'already_queued', 'already_revoked') then
      raise exception 'could not persist provider mandate revocation follow-up'
        using errcode = 'check_violation';
    end if;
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
    v_followup_result := public.enqueue_subscription_renewal_mandate_revocation(
      v_session.id, v_session.provider, p_mandate_reference, 'local_authorization_exists');
    if coalesce(v_followup_result ->> 'kind', '') not in ('queued', 'already_queued', 'already_revoked') then
      raise exception 'could not persist provider mandate revocation follow-up'
        using errcode = 'check_violation';
    end if;
    update public.subscription_renewal_enrollment_sessions
       set status = 'cancelled', safe_error_code = 'authorization_already_exists',
           finished_at = v_now, updated_at = v_now
     where id = v_session.id;
    return 'already_authorized';
end;
$$;
revoke all on function public.complete_subscription_renewal_mandate_enrollment(uuid,uuid,text,text)
  from public, anon, authenticated, service_role;
grant execute on function public.complete_subscription_renewal_mandate_enrollment(uuid,uuid,text,text)
  to service_role;

-- Do not create a renewal claim while any older provider mandate remains
-- unresolved. Existing pending attempts still use their reconciliation path.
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
  -- This parent-row lock serializes claim with durable enqueue. If a claim wins,
  -- it linearizes before the follow-up exists and remains an open attempt for
  -- reconciliation; otherwise the unresolved row prevents any new claim.
  if exists (
    select 1 from public.subscription_renewal_mandate_revocation_followups f
     where f.subscription_id = p_subscription_id
       and f.status <> 'revoked'
  ) then
    return jsonb_build_object('kind', 'ineligible', 'reason', 'mandate_revocation_pending');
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
