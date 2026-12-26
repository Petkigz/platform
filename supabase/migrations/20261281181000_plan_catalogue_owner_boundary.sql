-- The subscription plan catalogue belongs to the platform admin.
--
-- `is_privileged()` is intentionally broad: it includes support, finance,
-- governance and the platform admin. The staff-role map gives plans and prices
-- to the platform owner and explicitly says support may not manage plans. The
-- screen and its API used the broad predicate, as did the plan writers and the
-- tables' write policies, so every privileged role could configure saleable
-- offers despite that boundary.
--
-- There are two database doors to close. The owner-only policies refuse direct
-- table writes. The owner-only row triggers also run inside the existing
-- SECURITY DEFINER writers, which execute as the function owner and therefore
-- do not rely on RLS to protect their updates. The trigger reads the actor from
-- the request session, never from a writer argument.

-- ---------------------------------------------------------------------------
-- Direct table writes: the plan catalogue and plan-version prices are
-- owner-only. Product prices remain a staff responsibility; the shared `prices`
-- table distinguishes those rows with `plan_version_id` versus `product_id`.
-- Reads remain as they were: active offers are public, and staff may read the
-- operational catalogue. Feature-tier rules are separately restricted to staff
-- by their reader functions below, matching feature_tier_requirements' RLS.
-- ---------------------------------------------------------------------------

drop policy if exists plans_write on public.plans;
create policy plans_write on public.plans
  for insert to authenticated
  with check (public.has_role(public.current_user_id(), 'platform_admin'));

drop policy if exists plans_update on public.plans;
create policy plans_update on public.plans
  for update to authenticated
  using (public.has_role(public.current_user_id(), 'platform_admin'))
  with check (public.has_role(public.current_user_id(), 'platform_admin'));

drop policy if exists plan_versions_write on public.plan_versions;
create policy plan_versions_write on public.plan_versions
  for insert to authenticated
  with check (public.has_role(public.current_user_id(), 'platform_admin'));

drop policy if exists plan_entitlements_write on public.plan_entitlements;
create policy plan_entitlements_write on public.plan_entitlements
  for insert to authenticated
  with check (public.has_role(public.current_user_id(), 'platform_admin'));

drop policy if exists prices_write on public.prices;
create policy prices_write on public.prices
  for insert to authenticated
  with check (
    public.has_role(public.current_user_id(), 'platform_admin')
    or (plan_version_id is null and public.is_privileged(public.current_user_id()))
  );

drop policy if exists prices_update on public.prices;
create policy prices_update on public.prices
  for update to authenticated
  using (
    public.has_role(public.current_user_id(), 'platform_admin')
    or (plan_version_id is null and public.is_privileged(public.current_user_id()))
  )
  with check (
    public.has_role(public.current_user_id(), 'platform_admin')
    or (plan_version_id is null and public.is_privileged(public.current_user_id()))
  );

-- ---------------------------------------------------------------------------
-- The database boundary for both direct DML and SECURITY DEFINER writers.
--
-- A null actor is the trusted database-maintenance path used by migrations and
-- fixtures. Every browser request has a session actor; plan-catalogue tables
-- enforce platform_admin, while product-price rows keep their existing
-- privileged-staff authority.
-- ---------------------------------------------------------------------------

create or replace function public.enforce_plan_catalogue_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_user_id();
begin
  if v_actor is null or public.has_role(v_actor, 'platform_admin') then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  raise exception
    'only the platform admin may manage subscription plans, plan prices, and feature tiers'
    using errcode = 'insufficient_privilege';
end;
$$;

revoke all on function public.enforce_plan_catalogue_owner() from public, anon, authenticated;

comment on function public.enforce_plan_catalogue_owner() is
  'Owner-only write boundary for plan identities, terms, entitlements and feature-tier rules, including writes made inside SECURITY DEFINER functions.';

drop trigger if exists plans_owner_guard on public.plans;
create trigger plans_owner_guard
  before insert or update or delete on public.plans
  for each row execute function public.enforce_plan_catalogue_owner();

drop trigger if exists plan_versions_owner_guard on public.plan_versions;
create trigger plan_versions_owner_guard
  before insert or update or delete on public.plan_versions
  for each row execute function public.enforce_plan_catalogue_owner();

drop trigger if exists plan_entitlements_owner_guard on public.plan_entitlements;
create trigger plan_entitlements_owner_guard
  before insert or update or delete on public.plan_entitlements
  for each row execute function public.enforce_plan_catalogue_owner();

create or replace function public.enforce_plan_price_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_user_id();
begin
  -- Keep product pricing with privileged staff. A row becomes owner-only as
  -- soon as either its old or new identity is attached to a plan version.
  if tg_op = 'INSERT' and new.plan_version_id is null then
    return new;
  elsif tg_op = 'DELETE' and old.plan_version_id is null then
    return old;
  elsif tg_op = 'UPDATE'
        and old.plan_version_id is null
        and new.plan_version_id is null then
    return new;
  end if;

  if v_actor is null or public.has_role(v_actor, 'platform_admin') then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  raise exception
    'only the platform admin may manage subscription plan prices'
    using errcode = 'insufficient_privilege';
end;
$$;

revoke all on function public.enforce_plan_price_owner() from public, anon, authenticated;

comment on function public.enforce_plan_price_owner() is
  'Owner-only write boundary for rows in prices that belong to plan versions; product prices remain privileged-staff managed.';

drop trigger if exists prices_owner_guard on public.prices;
create trigger prices_owner_guard
  before insert or update or delete on public.prices
  for each row execute function public.enforce_plan_price_owner();

drop trigger if exists feature_tier_requirements_owner_guard on public.feature_tier_requirements;
create trigger feature_tier_requirements_owner_guard
  before insert or update or delete on public.feature_tier_requirements
  for each row execute function public.enforce_plan_catalogue_owner();

-- ---------------------------------------------------------------------------
-- SECURITY DEFINER readers must not bypass the feature-rule table's staff RLS.
-- Any privileged staff may inspect the rules; only the platform admin may
-- change them.
-- ---------------------------------------------------------------------------

create or replace function public.plan_feature_requires_tier(p_feature_code text)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_user_id();
  v_tier text;
begin
  if v_actor is null or not public.is_privileged(v_actor) then
    raise exception 'only platform staff may read plan feature tiers'
      using errcode = 'insufficient_privilege';
  end if;

  select r.min_tier into v_tier
    from public.feature_tier_requirements r
   where r.feature_code = p_feature_code;

  return coalesce(v_tier, 'basic');
end;
$$;

revoke all on function public.plan_feature_requires_tier(text) from public, anon;
grant execute on function public.plan_feature_requires_tier(text) to authenticated;

comment on function public.plan_feature_requires_tier(text) is
  'The lowest plan tier that may carry a feature. Staff-only read; absence means basic.';

create or replace function public.plan_feature_tier_rules()
returns table (
  feature_code text,
  min_tier text,
  blocking_plans text
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_user_id();
begin
  if v_actor is null or not public.is_privileged(v_actor) then
    raise exception 'only platform staff may read plan feature tiers'
      using errcode = 'insufficient_privilege';
  end if;

  return query
  select c.code,
         public.plan_feature_requires_tier(c.code),
         (
           select string_agg(distinct p.code, ', ' order by p.code)
             from public.plan_entitlements pe
             join public.plan_versions pv on pv.id = pe.plan_version_id
             join public.plans p on p.id = pv.plan_id
            where pe.scope_type = 'feature'
              and pe.feature_code = c.code
              and p.tier = 'basic'
              and p.deleted_at is null
         )
    from unnest(public.plan_feature_codes()) as c(code)
   order by c.code;
end;
$$;

revoke all on function public.plan_feature_tier_rules() from public, anon;
grant execute on function public.plan_feature_tier_rules() to authenticated;

comment on function public.plan_feature_tier_rules() is
  'For privileged staff: every sellable feature, its minimum plan shelf, and the basic plans that would block raising it. Only the platform admin may change a rule.';
