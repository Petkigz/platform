-- D4: the chosen retry grace changes access only when a subscription has a
-- current, explicit provider mandate and its recorded consent. Existing
-- one-off plan purchases are not renewal-eligible and retain the paid-period
-- boundary. This migration stores no payment credential or token and invokes
-- no provider, creates no charge, and runs no renewal worker.

alter table public.subscriptions
  add column if not exists renewal_eligible boolean not null default false;

-- Eligibility is derived from the private mandate/consent row. It is not a
-- browser-writable subscription term.
create or replace function public.guard_subscription_state_writer()
returns trigger
language plpgsql
as $$
declare
  v_trusted boolean := current_setting('app.subscription_writer', true) = 'on';
begin
  if not v_trusted then
    if tg_op = 'INSERT' then
      raise exception 'subscriptions are created by the checkout/payment workflow'
        using errcode='insufficient_privilege';
    end if;
    if row(new.billing_account_id,new.plan_id,new.plan_version_id,new.status,
           new.started_at,new.current_period_start,new.current_period_end,
           new.cancelled_at,new.cancel_reason,new.origin_order_item_id,
           new.renewal_eligible)
       is distinct from
       row(old.billing_account_id,old.plan_id,old.plan_version_id,old.status,
           old.started_at,old.current_period_start,old.current_period_end,
           old.cancelled_at,old.cancel_reason,old.origin_order_item_id,
           old.renewal_eligible) then
      raise exception 'subscription state changes must use the subscription workflow'
        using errcode='insufficient_privilege';
    end if;
  end if;
  return new;
end;
$$;

-- An opaque provider-issued reference is held separately from every payment
-- method, instrument, token, and transaction. It is not returned by any API.
-- Consent evidence is the account manager who agreed, when, and which consent
-- text/version was shown. Revocation erases the reference but retains that
-- minimal consent/revocation history. Only a trusted service-role writer can
-- create or revoke a mandate record; ordinary users cannot read this table.
create table public.subscription_renewal_authorizations (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null
    references public.subscriptions(id) on delete cascade,
  provider text not null
    check (provider = lower(btrim(provider))
       and provider ~ '^[a-z][a-z0-9_-]{0,63}$'),
  mandate_reference text,
  consented_by uuid references auth.users(id) on delete set null,
  consented_at timestamptz not null default now(),
  consent_version text not null
    check (length(btrim(consent_version)) between 1 and 120),
  revoked_at timestamptz,
  revoked_by uuid references auth.users(id) on delete set null,
  revocation_reason text
    check (revocation_reason is null or revocation_reason in
      ('user_opt_out', 'account_closed', 'subscription_ended', 'replaced', 'provider_revoked')),
  created_at timestamptz not null default now(),
  constraint subscription_renewal_authorization_reference_state check (
    (revoked_at is null and mandate_reference is not null
      and length(btrim(mandate_reference)) between 1 and 512
      and btrim(mandate_reference) = mandate_reference
      and mandate_reference !~ '[[:cntrl:]]'
      and revocation_reason is null)
    or
    (revoked_at is not null and mandate_reference is null
      and revocation_reason is not null)
  )
);

create unique index subscription_renewal_one_current_authorization
  on public.subscription_renewal_authorizations(subscription_id)
  where revoked_at is null;
create index subscription_renewal_authorizations_subscription_idx
  on public.subscription_renewal_authorizations(subscription_id, consented_at desc);

comment on table public.subscription_renewal_authorizations is
  'Restricted D4 record of an explicit provider recurring mandate: opaque provider reference plus the consenting account manager, time and consent-text version. No payment credential or token. Revocation erases the reference; not readable by API roles.';
comment on column public.subscription_renewal_authorizations.mandate_reference is
  'Opaque provider-issued mandate identifier only. Never a card/bank credential, reusable payment token, or one-off checkout reference. Cleared on revocation.';

alter table public.subscription_renewal_authorizations enable row level security;
revoke all on public.subscription_renewal_authorizations
  from public, anon, authenticated, service_role;

-- Phone-prompt consent is purpose-specific and deliberately stores no phone
-- number. Delivery would look up the person's current number in
-- user_contact_details and require a current consent row. Replacing or clearing
-- the number removes this consent so it cannot silently follow a new number.
create table public.subscription_renewal_prompt_consents (
  user_id uuid primary key references auth.users(id) on delete cascade,
  consented_at timestamptz not null default now(),
  consent_version text not null
    check (length(btrim(consent_version)) between 1 and 120),
  created_at timestamptz not null default now()
);

comment on table public.subscription_renewal_prompt_consents is
  'Purpose-specific opt-in for subscription renewal phone prompts. Stores consent time/version only, never the phone number; opt-out deletes this row and changing/clearing the contact number deletes it too.';

alter table public.subscription_renewal_prompt_consents enable row level security;
create policy subscription_renewal_prompt_consent_read_own
  on public.subscription_renewal_prompt_consents
  for select to authenticated
  using (user_id = public.current_user_id());
revoke all on public.subscription_renewal_prompt_consents
  from public, anon, authenticated, service_role;
grant select on public.subscription_renewal_prompt_consents to authenticated;

-- Once an order or subscription item references a plan price, keep its amount,
-- currency, interval and plan-version identity immutable. Renewal attempts and
-- the mandate were consented against the purchased terms, not a future edit of
-- the catalogue row; new prices belong on a new plan version.
create or replace function public.prevent_subscribed_plan_price_repricing()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
begin
  if old.plan_version_id is not null
     and row(new.plan_version_id, new.amount_minor, new.currency_code, new.billing_interval)
       is distinct from
         row(old.plan_version_id, old.amount_minor, old.currency_code, old.billing_interval)
     and (
       exists (
         select 1 from public.subscription_items si
          where si.price_id = old.id
            and si.status = 'active'
       )
       or exists (
         select 1 from public.order_items oi
          where oi.price_id = old.id
            and oi.plan_version_id is not null
       )
     ) then
    raise exception 'a plan price used by a subscription order cannot be changed; create a new plan version and price'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
revoke all on function public.prevent_subscribed_plan_price_repricing()
  from public, anon, authenticated, service_role;
create trigger prices_preserve_subscription_price_snapshot
  before update of plan_version_id, amount_minor, currency_code, billing_interval
  on public.prices
  for each row execute function public.prevent_subscribed_plan_price_repricing();

create or replace function public.subscription_access_until(p_subscription_id uuid)
returns timestamptz
language sql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select case
    when s.status in ('active', 'past_due') then
      s.current_period_end + case
        when s.renewal_eligible
         and exists (
           select 1 from public.subscription_renewal_authorizations ra
            where ra.subscription_id = s.id
              and ra.revoked_at is null
              and ra.mandate_reference is not null
              and ra.consented_by is not null
         )
        then interval '168 hours'
        else interval '0 hours'
      end
    when s.status = 'cancelled' then s.current_period_end
    when s.status in ('paused', 'expired') then now()
    else null
  end
    from public.subscriptions s
   where s.id = p_subscription_id
     and s.current_period_end is not null;
$$;
revoke all on function public.subscription_access_until(uuid)
  from public, anon, authenticated, service_role;

create or replace function public.refresh_subscription_access_window(p_subscription_id uuid)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_until timestamptz;
  v_now timestamptz := clock_timestamp();
begin
  v_until := public.subscription_access_until(p_subscription_id);
  if v_until is null then
    return;
  end if;

  -- Feature entitlements are also read directly by the offline-download path;
  -- keep their stored window in sync, not just the course access predicate.
  -- An expired boundary cannot be written onto an active grant (the grant
  -- table correctly rejects active grants whose end is already past), so mark
  -- such grants suspended instead. A later verified payment workflow would
  -- need to restore them explicitly; this migration is not that worker.
  -- Use wall-clock time rather than transaction start time here. A suspension
  -- transaction may begin just before +168h and acquire its subscription lock
  -- just after the boundary; the expiry RPC uses clock_timestamp() for its
  -- guard, so this projection must use the same notion of now.
  if v_until <= v_now then
    update public.entitlement_grants
       set status = 'suspended'
     where source_type = 'subscription'
       and source_id = p_subscription_id
       and status = 'active';

    update public.family_plan_allocations
       set status = 'expired',
           effective_until = greatest(effective_from, least(coalesce(effective_until, v_now), v_now))
     where subscription_id = p_subscription_id
       and status = 'active';
  else
    update public.entitlement_grants
       set effective_until = v_until
     where source_type = 'subscription'
       and source_id = p_subscription_id
       and status = 'active'
       and effective_until is distinct from v_until;

    update public.family_plan_allocations
       set effective_until = v_until
     where subscription_id = p_subscription_id
       and status = 'active'
       and effective_until is distinct from v_until;
  end if;
end;
$$;
revoke all on function public.refresh_subscription_access_window(uuid)
  from public, anon, authenticated, service_role;

create or replace function public.sync_subscription_renewal_eligibility()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_subscription_id uuid;
  v_eligible boolean;
  v_previous_writer text;
begin
  if tg_op = 'DELETE' then
    v_subscription_id := old.subscription_id;
  else
    v_subscription_id := new.subscription_id;
  end if;

  select exists (
    select 1 from public.subscription_renewal_authorizations ra
     where ra.subscription_id = v_subscription_id
       and ra.revoked_at is null
       and ra.mandate_reference is not null
       and ra.consented_by is not null
  ) into v_eligible;

  v_previous_writer := coalesce(current_setting('app.subscription_writer', true), '');
  perform set_config('app.subscription_writer', 'on', true);
  update public.subscriptions
     set renewal_eligible = v_eligible
   where id = v_subscription_id
     and renewal_eligible is distinct from v_eligible;
  perform set_config('app.subscription_writer', v_previous_writer, true);

  perform public.refresh_subscription_access_window(v_subscription_id);
  return null;
end;
$$;
revoke all on function public.sync_subscription_renewal_eligibility()
  from public, anon, authenticated, service_role;

create trigger subscription_renewal_authorization_sync
  after insert or update or delete on public.subscription_renewal_authorizations
  for each row execute function public.sync_subscription_renewal_eligibility();

create or replace function public.refresh_subscription_access_window_after_change()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
begin
  perform public.refresh_subscription_access_window(new.id);
  return null;
end;
$$;
revoke all on function public.refresh_subscription_access_window_after_change()
  from public, anon, authenticated, service_role;

create trigger subscription_renewal_access_window_refresh
  after update of renewal_eligible, current_period_end, status on public.subscriptions
  for each row execute function public.refresh_subscription_access_window_after_change();

-- A cancelled/expired plan is not eligible to retry. Clear its local reference
-- and retain only minimal consent/revocation metadata. Provider-side mandate
-- revocation is not attempted here because no recurring provider adapter exists.
create or replace function public.revoke_subscription_mandate_on_terminal_status()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
begin
  if new.status in ('cancelled', 'expired') then
    update public.subscription_renewal_authorizations
       set mandate_reference = null,
           revoked_at = now(),
           revoked_by = public.current_user_id(),
           revocation_reason = 'subscription_ended'
     where subscription_id = new.id
       and revoked_at is null;
  end if;
  return null;
end;
$$;
revoke all on function public.revoke_subscription_mandate_on_terminal_status()
  from public, anon, authenticated, service_role;

create trigger subscription_renewal_terminal_mandate_revoke
  after update of status on public.subscriptions
  for each row
  when (new.status in ('cancelled', 'expired') and old.status is distinct from new.status)
  execute function public.revoke_subscription_mandate_on_terminal_status();

create or replace function public.record_subscription_renewal_mandate(
  p_subscription_id uuid,
  p_provider text,
  p_mandate_reference text,
  p_consenting_user_id uuid,
  p_consent_version text
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_sub public.subscriptions;
  v_provider text := lower(btrim(coalesce(p_provider, '')));
  v_reference text := p_mandate_reference;
  v_consent_version text := nullif(btrim(coalesce(p_consent_version, '')), '');
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only a trusted provider integration may record a mandate'
      using errcode = 'insufficient_privilege';
  end if;
  if not public.setting_bool('commerce.subscriptions', false) then
    raise exception 'subscription renewals are not enabled'
      using errcode = 'feature_not_supported';
  end if;
  if p_subscription_id is null or p_consenting_user_id is null then
    raise exception 'subscription and consenting account manager are required'
      using errcode = 'invalid_parameter_value';
  end if;
  if v_provider !~ '^[a-z][a-z0-9_-]{0,63}$' then
    raise exception 'a valid provider name is required'
      using errcode = 'invalid_parameter_value';
  end if;
  if v_reference is null or length(btrim(v_reference)) not between 1 and 512
     or btrim(v_reference) <> v_reference or v_reference ~ '[[:cntrl:]]' then
    raise exception 'a provider-issued opaque mandate reference is required'
      using errcode = 'invalid_parameter_value';
  end if;
  if v_consent_version is null or length(v_consent_version) > 120 then
    raise exception 'the renewal consent text version is required'
      using errcode = 'invalid_parameter_value';
  end if;

  select * into v_sub
    from public.subscriptions
   where id = p_subscription_id
   for update;
  if not found or v_sub.status <> 'active'
     or v_sub.current_period_end is null
     or v_sub.current_period_end <= now() then
    raise exception 'only a paid, active subscription can receive renewal authorization'
      using errcode = 'check_violation';
  end if;
  if not exists (
    select 1 from public.billing_account_memberships bam
     where bam.billing_account_id = v_sub.billing_account_id
       and bam.user_id = p_consenting_user_id
       and bam.status = 'active'
       and bam.can_manage_payment_methods
  ) then
    raise exception 'the consenting person must manage payment methods for this billing account'
      using errcode = 'insufficient_privilege';
  end if;
  if exists (
    select 1 from public.subscription_renewal_authorizations ra
     where ra.subscription_id = p_subscription_id
       and ra.revoked_at is null
  ) then
    raise exception 'this subscription already has an active renewal authorization'
      using errcode = 'unique_violation';
  end if;

  insert into public.subscription_renewal_authorizations
    (subscription_id, provider, mandate_reference, consented_by, consented_at, consent_version)
  values
    (p_subscription_id, v_provider, v_reference, p_consenting_user_id, now(), v_consent_version);

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (p_consenting_user_id, 'subscription.renewal_authorized', 'subscription', p_subscription_id,
          jsonb_build_object('provider', v_provider, 'consentVersion', v_consent_version));
  return true;
end;
$$;
revoke all on function public.record_subscription_renewal_mandate(uuid, text, text, uuid, text)
  from public, anon, authenticated, service_role;
grant execute on function public.record_subscription_renewal_mandate(uuid, text, text, uuid, text)
  to service_role;

create or replace function public.revoke_subscription_renewal_mandate(p_subscription_id uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_actor uuid := public.current_user_id();
  v_sub public.subscriptions;
  v_changed integer := 0;
begin
  if v_actor is null then
    raise exception 'sign in to withdraw renewal consent'
      using errcode = 'insufficient_privilege';
  end if;
  select * into v_sub from public.subscriptions where id = p_subscription_id for update;
  if not found then
    raise exception 'subscription % not found', p_subscription_id
      using errcode = 'no_data_found';
  end if;
  if not public.is_privileged(v_actor) and not exists (
    select 1 from public.billing_account_memberships bam
     where bam.billing_account_id = v_sub.billing_account_id
       and bam.user_id = v_actor
       and bam.status = 'active'
       and bam.can_manage_payment_methods
  ) then
    raise exception 'you cannot manage renewal consent for this billing account'
      using errcode = 'insufficient_privilege';
  end if;

  update public.subscription_renewal_authorizations
     set mandate_reference = null,
         revoked_at = now(),
         revoked_by = v_actor,
         revocation_reason = 'user_opt_out'
   where subscription_id = p_subscription_id
     and revoked_at is null;
  get diagnostics v_changed = row_count;
  if v_changed = 0 then
    return false;
  end if;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (v_actor, 'subscription.renewal_consent_withdrawn', 'subscription', p_subscription_id,
          jsonb_build_object('reason', 'user_opt_out'));
  return true;
end;
$$;
revoke all on function public.revoke_subscription_renewal_mandate(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.revoke_subscription_renewal_mandate(uuid)
  to authenticated;

create or replace function public.set_my_renewal_prompt_consent(p_consent_version text)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_actor uuid := public.current_user_id();
  v_version text := nullif(btrim(coalesce(p_consent_version, '')), '');
  v_consented_at timestamptz := now();
begin
  if v_actor is null then
    raise exception 'sign in to choose renewal prompt consent'
      using errcode = 'insufficient_privilege';
  end if;
  if not public.setting_bool('platform.phone_format', false) then
    raise exception 'phone numbers are not being collected on this platform yet'
      using errcode = 'feature_not_supported';
  end if;
  if v_version is null or length(v_version) > 120 then
    raise exception 'the renewal prompt consent text version is required'
      using errcode = 'invalid_parameter_value';
  end if;
  if not exists (
    select 1 from public.user_contact_details ucd
     where ucd.user_id = v_actor
       and ucd.phone_e164 is not null
  ) then
    raise exception 'save a phone number before opting in to renewal prompts'
      using errcode = 'check_violation';
  end if;

  insert into public.subscription_renewal_prompt_consents(user_id, consented_at, consent_version)
  values (v_actor, v_consented_at, v_version)
  on conflict (user_id) do update
    set consented_at = excluded.consented_at,
        consent_version = excluded.consent_version;

  return jsonb_build_object(
    'optedIn', true,
    'consentedAt', v_consented_at,
    'consentVersion', v_version
  );
end;
$$;
revoke all on function public.set_my_renewal_prompt_consent(text)
  from public, anon, authenticated, service_role;
grant execute on function public.set_my_renewal_prompt_consent(text)
  to authenticated;

create or replace function public.clear_my_renewal_prompt_consent()
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_actor uuid := public.current_user_id();
begin
  if v_actor is null then
    raise exception 'sign in to withdraw renewal prompt consent'
      using errcode = 'insufficient_privilege';
  end if;
  delete from public.subscription_renewal_prompt_consents
   where user_id = v_actor;
  return found;
end;
$$;
revoke all on function public.clear_my_renewal_prompt_consent()
  from public, anon, authenticated, service_role;
grant execute on function public.clear_my_renewal_prompt_consent()
  to authenticated;

create or replace function public.clear_renewal_prompt_consent_on_phone_change()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
begin
  if old.phone_e164 is distinct from new.phone_e164
     or old.phone_country is distinct from new.phone_country then
    delete from public.subscription_renewal_prompt_consents
     where user_id = new.user_id;
  end if;
  return new;
end;
$$;
revoke all on function public.clear_renewal_prompt_consent_on_phone_change()
  from public, anon, authenticated, service_role;
create trigger user_contact_details_clear_renewal_prompt_consent
  before update of phone_e164, phone_country on public.user_contact_details
  for each row execute function public.clear_renewal_prompt_consent_on_phone_change();

-- Closing an account ends every personal renewal permission. Remove the phone
-- and phone-prompt consent, and revoke any mandate the person personally
-- authorized. The reference is erased while the minimum revocation history
-- remains; any already-claimed payment still has its separate attempt record
-- and must be reconciled rather than silently retried or dropped.
create or replace function public.clear_subscription_renewal_data_on_account_closure()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
begin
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
create trigger user_profiles_clear_subscription_renewal_data_on_close
  after update of account_status, deleted_at on public.user_profiles
  for each row
  when ((new.account_status = 'closed' and old.account_status is distinct from new.account_status)
     or (new.deleted_at is not null and old.deleted_at is null))
  execute function public.clear_subscription_renewal_data_on_account_closure();

-- A grant starts and remains within the paid period by default. Only a live,
-- consented mandate lets it run through the additional 168-hour retry window.
create or replace function public.grant_subscription_plan_entitlements(
  p_subscription_id uuid,
  p_learner_profile_id uuid
)
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_sub public.subscriptions;
  v_access_until timestamptz;
  v_count integer := 0;
  v_n integer;
begin
  select * into v_sub
    from public.subscriptions
   where id = p_subscription_id and status = 'active';
  if not found or v_sub.current_period_end is null then
    raise exception 'only an active subscription with a paid-through date can grant plan access'
      using errcode = 'check_violation';
  end if;
  v_access_until := public.subscription_access_until(p_subscription_id);
  if v_access_until is null then
    raise exception 'the subscription has no valid access window'
      using errcode = 'check_violation';
  end if;

  insert into public.entitlement_grants
    (learner_profile_id,scope_type,subject_area_id,source_type,source_id,status,effective_from,effective_until)
  select p_learner_profile_id,'subject',pe.subject_area_id,'subscription',p_subscription_id,
         'active',v_sub.current_period_start,v_access_until
    from public.plan_entitlements pe
   where pe.plan_version_id=v_sub.plan_version_id and pe.scope_type='catalogue'
     and not exists(select 1 from public.entitlement_grants eg where eg.learner_profile_id=p_learner_profile_id
       and eg.scope_type='subject' and eg.subject_area_id=pe.subject_area_id
       and eg.source_type='subscription' and eg.source_id=p_subscription_id and eg.status='active');
  get diagnostics v_n=row_count; v_count:=v_count+v_n;

  insert into public.entitlement_grants
    (learner_profile_id,scope_type,feature_code,source_type,source_id,status,effective_from,effective_until)
  select p_learner_profile_id,'feature',pe.feature_code,'subscription',p_subscription_id,
         'active',v_sub.current_period_start,v_access_until
    from public.plan_entitlements pe
   where pe.plan_version_id=v_sub.plan_version_id and pe.scope_type='feature'
     and not exists(select 1 from public.entitlement_grants eg where eg.learner_profile_id=p_learner_profile_id
       and eg.scope_type='feature' and eg.feature_code=pe.feature_code
       and eg.source_type='subscription' and eg.source_id=p_subscription_id and eg.status='active');
  get diagnostics v_n=row_count; v_count:=v_count+v_n;

  insert into public.entitlement_grants
    (learner_profile_id,scope_type,course_id,course_version_id,source_type,source_id,status,effective_from,effective_until)
  select p_learner_profile_id,'course_version',pcv.course_id,pcv.course_version_id,
         'subscription',p_subscription_id,'active',v_sub.current_period_start,v_access_until
    from public.plan_entitlements pe
    join public.product_course_versions pcv on pcv.product_id=pe.product_id
   where pe.plan_version_id=v_sub.plan_version_id and pe.scope_type='product'
     and not exists(select 1 from public.entitlement_grants eg where eg.learner_profile_id=p_learner_profile_id
       and eg.scope_type='course_version' and eg.course_version_id=pcv.course_version_id
       and eg.source_type='subscription' and eg.source_id=p_subscription_id and eg.status='active');
  get diagnostics v_n=row_count; v_count:=v_count+v_n;

  if v_count > 0 then
    insert into public.governance_audit_events(actor,action,target_type,target_id,detail)
    values(public.current_user_id(),'entitlement.granted','subscription',p_subscription_id,
      jsonb_build_object('learner_profile_id',p_learner_profile_id,'grants_created',v_count,
                         'effective_until',v_access_until));
  end if;
  return v_count;
end;
$$;
revoke all on function public.grant_subscription_plan_entitlements(uuid,uuid)
  from public, anon, authenticated;

-- New household allocations after mandate consent carry the same window;
-- additional learners still cannot be added after the paid period ends.
create or replace function public.allocate_subscription_learner(
  p_subscription_id uuid,
  p_learner_profile_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_actor uuid := public.current_user_id();
  v_sub public.subscriptions;
  v_access_until timestamptz;
  v_kind text;
  v_linked uuid;
  v_family uuid;
  v_allocation uuid;
begin
  if v_actor is null then
    raise exception 'sign in to allocate a learner' using errcode = 'insufficient_privilege';
  end if;
  select * into v_sub from public.subscriptions where id = p_subscription_id for update;
  if not found or v_sub.status <> 'active' or v_sub.current_period_end is null
     or v_sub.current_period_end <= now() then
    raise exception 'that subscription is not active' using errcode = 'check_violation';
  end if;
  if not public.is_billing_member(v_sub.billing_account_id) then
    raise exception 'you are not a member of this billing account' using errcode = 'insufficient_privilege';
  end if;

  select learner_type, linked_user_id, family_id into v_kind, v_linked, v_family
    from public.learner_profiles where id = p_learner_profile_id and status = 'active' and deleted_at is null;
  if not found then
    raise exception 'that learner profile is not available' using errcode = 'no_data_found';
  end if;
  if v_kind = 'adult' and v_linked is distinct from v_actor then
    raise exception 'an adult slot may only be assigned to your own learner profile'
      using errcode = 'insufficient_privilege';
  elsif v_kind = 'child' and not public.is_learner_family_member(p_learner_profile_id) then
    raise exception 'only an active family member may select this child'
      using errcode = 'insufficient_privilege';
  end if;

  if exists (select 1 from public.family_plan_allocations
              where subscription_id = p_subscription_id
                and learner_profile_id = p_learner_profile_id and status = 'active') then
    return (select id from public.family_plan_allocations
             where subscription_id = p_subscription_id
               and learner_profile_id = p_learner_profile_id and status = 'active' limit 1);
  end if;

  v_access_until := public.subscription_access_until(p_subscription_id);
  if v_access_until is null then
    raise exception 'the subscription has no valid access window' using errcode = 'check_violation';
  end if;
  insert into public.family_plan_allocations
    (subscription_id, learner_profile_id, slot_type, effective_from, effective_until, status)
  values (p_subscription_id, p_learner_profile_id,
          case when v_kind = 'child' then 'child' else 'adult' end,
          now(), v_access_until, 'active')
  returning id into v_allocation;

  perform public.grant_subscription_plan_entitlements(p_subscription_id, p_learner_profile_id);
  insert into public.governance_audit_events(actor,action,target_type,target_id,detail)
  values(v_actor,'subscription.learner_allocated','subscription',p_subscription_id,
    jsonb_build_object('learner_profile_id',p_learner_profile_id,'allocation_id',v_allocation,'family_id',v_family));
  return v_allocation;
end;
$$;
revoke all on function public.allocate_subscription_learner(uuid,uuid)
  from public, anon, authenticated;
grant execute on function public.allocate_subscription_learner(uuid,uuid)
  to authenticated;

-- Removing a learner is allowed through an eligible subscription's grace, so
-- the billing member can stop access for that learner. A non-renewing plan and
-- every cancelled plan still stop at the paid-period boundary.
create or replace function public.remove_subscription_learner(
  p_subscription_id uuid,
  p_learner_profile_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_actor uuid := public.current_user_id();
  v_sub public.subscriptions;
  v_allocation_id uuid;
  v_allocation_count integer := 0;
  v_grants_revoked integer := 0;
begin
  if v_actor is null then
    raise exception 'sign in to remove a learner' using errcode = 'insufficient_privilege';
  end if;
  select * into v_sub from public.subscriptions where id = p_subscription_id for update;
  if not found then
    raise exception 'subscription % not found', p_subscription_id using errcode = 'no_data_found';
  end if;
  if not public.is_billing_member(v_sub.billing_account_id) then
    raise exception 'you are not a member of this billing account' using errcode = 'insufficient_privilege';
  end if;
  if v_sub.status not in ('active', 'past_due', 'cancelled')
     or public.subscription_access_until(p_subscription_id) is null
     or public.subscription_access_until(p_subscription_id) <= now() then
    raise exception 'that subscription is not paid through' using errcode = 'check_violation';
  end if;

  select id into v_allocation_id
    from public.family_plan_allocations
   where subscription_id = p_subscription_id
     and learner_profile_id = p_learner_profile_id
     and status = 'active'
   for update;
  if found then
    update public.family_plan_allocations
       set status = 'released',
           effective_until = greatest(effective_from, least(coalesce(effective_until, now()), now()))
     where id = v_allocation_id and status = 'active';
    get diagnostics v_allocation_count = row_count;
  end if;

  update public.entitlement_grants
     set status = 'revoked',
         revoked_at = now(),
         revoked_by = v_actor,
         revocation_reason = 'Learner removed from this subscription by a billing account member.'
   where learner_profile_id = p_learner_profile_id
     and source_type = 'subscription'
     and source_id = p_subscription_id
     and status in ('active', 'suspended');
  get diagnostics v_grants_revoked = row_count;

  if v_allocation_count = 0 and v_grants_revoked = 0 then
    return false;
  end if;

  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
  values (v_actor, 'subscription.learner_removed', 'subscription', p_subscription_id,
    jsonb_build_object('learner_profile_id', p_learner_profile_id,
      'allocation_id', v_allocation_id, 'grants_revoked', v_grants_revoked,
      'paid_until', v_sub.current_period_end,
      'access_until', public.subscription_access_until(p_subscription_id)));
  return true;
end;
$$;
revoke all on function public.remove_subscription_learner(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.remove_subscription_learner(uuid, uuid)
  to authenticated;

comment on function public.remove_subscription_learner(uuid, uuid) is
  'Releases one learner while an active, consented renewal remains in its 168-hour grace or while the plan is paid through. Non-renewing and cancelled plans retain no grace. Revokes only this learner’s grants from the subscription; preserves other learners and sources. Idempotent and audited.';

-- Keep the existing API-role caller scope from 20261281179000 while making a
-- subscription grant obey both its stored window and the current subscription
-- state/authorization. This is the final access decision for course versions.
create or replace function public.can_access_course_version(
  p_learner_id uuid,
  p_version_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select (
    coalesce(pg_catalog.current_setting('role', true) = 'service_role', false)
    or coalesce(pg_catalog.current_setting('role', true) in ('none', 'postgres'), false)
    or public.can_access_learner(p_learner_id)
  ) and exists (
      select 1
        from public.course_versions cv
        join public.courses c on c.id = cv.course_id
       where cv.id = p_version_id
         and c.suspended_at is null
         and c.deleted_at is null
         and exists (
           select 1 from public.entitlement_grants eg
            where eg.learner_profile_id = p_learner_id
              and eg.status = 'active'
              and now() >= eg.effective_from
              and (eg.effective_until is null or eg.effective_until > now())
              and (
                eg.source_type <> 'subscription'
                or public.subscription_access_until(eg.source_id) > now()
              )
              and (
                eg.scope_type = 'course_version' and eg.course_version_id = p_version_id
                or eg.scope_type = 'course' and eg.course_id = cv.course_id
                or eg.scope_type = 'subject' and exists (
                  select 1 from public.course_version_subjects cvs
                   where cvs.course_version_id = p_version_id
                     and cvs.subject_area_id = eg.subject_area_id)
              )
         )
    );
$$;

-- The local gate stays off. Consent and grace are implemented as database
-- rules only; provider enrollment/revocation, a dependable worker, and live
-- charging remain unavailable and must be reviewed before any enablement.
set app.bypassing_code_flag = 'on';
update public.platform_settings
   set gate_type = 'code',
       preconditions = 'D4 owner policy: use an explicit, consented provider mandate only; a one-off payer-approved checkout prompt is not authorization. Retain phone prompts only with purpose-specific opt-in, opt-out and deletion; no payment credential or token. Attempt at period end, +24h, +72h and +120h; grant access through 168 hours only while a current consented provider mandate exists, otherwise stop at the paid-period end; cancel/refund stop at the paid boundary or earlier. Suspend at +168h if unpaid; no proration; apply plan changes at the paid-period boundary, including annual-to-monthly at annual term end; preserve purchased plan version/price and records on suspension. The local policy, access projection, restricted consent/reference storage and separate renewal-phone-prompt opt-in/withdrawal are implemented and tested; none authorizes a payment, collects a provider mandate, creates a renewal order or charges. No registered provider adapter supports recurring mandates; provider-side explicit mandate consent/enrollment/revocation and callback reconciliation are not integrated, and no reliable renewal worker is established. Keep code-gated until those provider and worker paths are implemented, end-to-end tested and separately approved; do not enable live renewals.'
 where key = 'commerce.subscriptions';
reset app.bypassing_code_flag;
