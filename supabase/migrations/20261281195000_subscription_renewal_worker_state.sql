-- D4 local-only scheduler coordination. A durable keyset cursor lets a bounded
-- cron invocation resume after the last completely processed page instead of
-- restarting at the oldest due cycle and starving later subscriptions. A short
-- lease prevents overlapping schedulers from racing the checkpoint. Claims and
-- idempotency remain in the attempt table; this state never authorizes a charge.

create table public.subscription_renewal_worker_state (
  worker_key text primary key
    check (worker_key = 'subscription_renewals'),
  after_current_period_end timestamptz,
  after_subscription_id uuid,
  lease_token uuid,
  lease_expires_at timestamptz,
  updated_at timestamptz not null default clock_timestamp(),
  constraint subscription_renewal_worker_cursor_pair check (
    (after_current_period_end is null) = (after_subscription_id is null)
  ),
  constraint subscription_renewal_worker_lease_pair check (
    (lease_token is null) = (lease_expires_at is null)
  )
);

insert into public.subscription_renewal_worker_state(worker_key)
values ('subscription_renewals');

comment on table public.subscription_renewal_worker_state is
  'Private service-role-only Vercel cron coordination for bounded renewal paging. The cursor advances only after a page finishes; a short lease prevents overlapping schedulers. This row is not payment authorization.';

alter table public.subscription_renewal_worker_state enable row level security;
revoke all on public.subscription_renewal_worker_state
  from public, anon, authenticated, service_role;

create or replace function public.acquire_subscription_renewal_worker_lease(
  p_lease_seconds integer default 120
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_state public.subscription_renewal_worker_state;
  v_now timestamptz;
  v_token uuid;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted renewal scheduler may acquire its lease'
      using errcode = 'insufficient_privilege';
  end if;
  if p_lease_seconds is null or p_lease_seconds not between 30 and 300 then
    raise exception 'worker lease must be between 30 and 300 seconds'
      using errcode = 'invalid_parameter_value';
  end if;

  select * into v_state
    from public.subscription_renewal_worker_state
   where worker_key = 'subscription_renewals'
   for update;
  if not found then
    raise exception 'renewal worker state is missing'
      using errcode = 'check_violation';
  end if;

  v_now := clock_timestamp();
  if v_state.lease_token is not null and v_state.lease_expires_at > v_now then
    return jsonb_build_object('kind', 'busy');
  end if;

  v_token := gen_random_uuid();
  update public.subscription_renewal_worker_state
     set lease_token = v_token,
         lease_expires_at = v_now + make_interval(secs => p_lease_seconds),
         updated_at = v_now
   where worker_key = 'subscription_renewals';

  return jsonb_build_object(
    'kind', 'acquired',
    'token', v_token,
    'cursor', case when v_state.after_current_period_end is null then null else
      jsonb_build_object(
        'currentPeriodEnd', v_state.after_current_period_end,
        'subscriptionId', v_state.after_subscription_id
      ) end
  );
end;
$$;
revoke all on function public.acquire_subscription_renewal_worker_lease(integer)
  from public, anon, authenticated, service_role;
grant execute on function public.acquire_subscription_renewal_worker_lease(integer)
  to service_role;

create or replace function public.checkpoint_subscription_renewal_worker_lease(
  p_lease_token uuid,
  p_after_current_period_end timestamptz default null,
  p_after_subscription_id uuid default null,
  p_lease_seconds integer default 120
)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_state public.subscription_renewal_worker_state;
  v_now timestamptz;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted renewal scheduler may checkpoint its cursor'
      using errcode = 'insufficient_privilege';
  end if;
  if p_lease_token is null
     or ((p_after_current_period_end is null) <> (p_after_subscription_id is null)) then
    raise exception 'a lease token and a complete or empty keyset cursor are required'
      using errcode = 'invalid_parameter_value';
  end if;
  if p_lease_seconds is null or p_lease_seconds not between 30 and 300 then
    raise exception 'worker lease must be between 30 and 300 seconds'
      using errcode = 'invalid_parameter_value';
  end if;

  select * into v_state
    from public.subscription_renewal_worker_state
   where worker_key = 'subscription_renewals'
   for update;
  v_now := clock_timestamp();
  if not found or v_state.lease_token is distinct from p_lease_token
     or v_state.lease_expires_at is null or v_state.lease_expires_at <= v_now then
    return 'stale';
  end if;

  if p_after_current_period_end is null then
    update public.subscription_renewal_worker_state
       set after_current_period_end = null,
           after_subscription_id = null,
           lease_token = null,
           lease_expires_at = null,
           updated_at = v_now
     where worker_key = 'subscription_renewals';
    return 'released';
  end if;

  update public.subscription_renewal_worker_state
     set after_current_period_end = p_after_current_period_end,
         after_subscription_id = p_after_subscription_id,
         lease_expires_at = v_now + make_interval(secs => p_lease_seconds),
         updated_at = v_now
   where worker_key = 'subscription_renewals';
  return 'continued';
end;
$$;
revoke all on function public.checkpoint_subscription_renewal_worker_lease(uuid,timestamptz,uuid,integer)
  from public, anon, authenticated, service_role;
grant execute on function public.checkpoint_subscription_renewal_worker_lease(uuid,timestamptz,uuid,integer)
  to service_role;

create or replace function public.release_subscription_renewal_worker_lease(p_lease_token uuid)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_state public.subscription_renewal_worker_state;
  v_now timestamptz;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only the trusted renewal scheduler may release its lease'
      using errcode = 'insufficient_privilege';
  end if;
  if p_lease_token is null then
    raise exception 'a worker lease token is required'
      using errcode = 'invalid_parameter_value';
  end if;

  select * into v_state
    from public.subscription_renewal_worker_state
   where worker_key = 'subscription_renewals'
   for update;
  v_now := clock_timestamp();
  if not found or v_state.lease_token is distinct from p_lease_token
     or v_state.lease_expires_at is null or v_state.lease_expires_at <= v_now then
    return 'stale';
  end if;

  update public.subscription_renewal_worker_state
     set lease_token = null,
         lease_expires_at = null,
         updated_at = v_now
   where worker_key = 'subscription_renewals';
  return 'released';
end;
$$;
revoke all on function public.release_subscription_renewal_worker_lease(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.release_subscription_renewal_worker_lease(uuid)
  to service_role;

comment on function public.acquire_subscription_renewal_worker_lease(integer) is
  'Service-role-only acquisition of a short renewal-scheduler lease and its durable keyset cursor. Returns busy while an unexpired lease exists; it does not grant payment authority.';
comment on function public.checkpoint_subscription_renewal_worker_lease(uuid,timestamptz,uuid,integer) is
  'Service-role-only compare-and-set checkpoint after a complete bounded page. A null cursor resets the scan and releases the lease; a non-null cursor extends the lease for the next page.';
comment on function public.release_subscription_renewal_worker_lease(uuid) is
  'Service-role-only release after a load failure while preserving the last completed cursor. Expired or replaced lease tokens are stale.';
