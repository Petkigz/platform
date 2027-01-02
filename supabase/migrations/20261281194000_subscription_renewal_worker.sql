-- D4 local-only worker plumbing: page due renewal cycles and expire access after
-- the decided grace window. These service-only RPCs do not schedule work,
-- contact a provider, register a recurring adapter, or enable subscriptions.

create or replace function public.load_due_subscription_renewal_cycles(
  p_now timestamptz,
  p_limit integer,
  p_after_current_period_end timestamptz default null,
  p_after_subscription_id uuid default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_page jsonb;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only a trusted renewal worker may load cycle snapshots'
      using errcode = 'insufficient_privilege';
  end if;
  if p_now is null or p_limit is null or p_limit not between 1 and 100 then
    raise exception 'a valid worker time and a page size from 1 to 100 are required'
      using errcode = 'invalid_parameter_value';
  end if;
  if (p_after_current_period_end is null) <> (p_after_subscription_id is null) then
    raise exception 'both renewal page cursor fields must be present together'
      using errcode = 'invalid_parameter_value';
  end if;

  with candidate as materialized (
    select s.id,
           s.status,
           s.current_period_end,
           s.plan_id,
           s.plan_version_id,
           s.billing_account_id,
           s.renewal_eligible
      from public.subscriptions s
      join public.plan_versions pv
        on pv.id = s.plan_version_id
       and pv.plan_id = s.plan_id
       and pv.billing_interval in ('week', 'month', 'quarter', 'year')
     where s.current_period_end is not null
       and s.current_period_end <= p_now
       and (p_after_current_period_end is null
         or (s.current_period_end, s.id) > (p_after_current_period_end, p_after_subscription_id))
       and not exists (
         select 1
           from public.subscription_renewal_attempts a
          where a.subscription_id = s.id
            and a.current_period_end = s.current_period_end
            and a.status = 'succeeded'
       )
       and (
         (
           s.status in ('active', 'past_due')
           and (
             exists (
               select 1
                 from public.subscription_renewal_attempts a
                where a.subscription_id = s.id
                  and a.current_period_end = s.current_period_end
                  and a.status in ('pending', 'requires_action', 'processing', 'unknown')
             )
             or (
               s.renewal_eligible is true
               and (
                 p_now >= s.current_period_end + interval '168 hours'
                 or p_now >= s.current_period_end + case (
                   select count(*)::integer
                     from public.subscription_renewal_attempts a
                    where a.subscription_id = s.id
                      and a.current_period_end = s.current_period_end
                 )
                   when 0 then interval '0 hours'
                   when 1 then interval '24 hours'
                   when 2 then interval '72 hours'
                   when 3 then interval '120 hours'
                   else interval '100 years'
                 end
               )
             )
           )
         )
         or (
           s.status = 'cancelled'
           and exists (
             select 1
               from public.subscription_renewal_attempts a
              where a.subscription_id = s.id
                and a.current_period_end = s.current_period_end
                and a.status in ('pending', 'requires_action', 'processing', 'unknown')
           )
         )
       )
     order by s.current_period_end, s.id
     limit p_limit + 1
  ),
  page as materialized (
    select * from candidate
     order by current_period_end, id
     limit p_limit
  ),
  page_state as (
    select count(*) > p_limit as has_more from candidate
  ),
  serialized as (
    select p.id,
           p.current_period_end,
           jsonb_build_object(
             'subscriptionId', p.id,
             'status', p.status,
             'currentPeriodEnd', p.current_period_end,
             'amountMinor', case when price.active_item_count = 1
                                  and price.item_count = 1
                                  and price.amount_minor > 0
                                  and price.currency_code ~ '^[A-Z]{3}$'
                                  and price.billing_interval = pv.billing_interval
                             then price.amount_minor::text else null end,
             'currency', case when price.active_item_count = 1
                               and price.item_count = 1
                               and price.amount_minor > 0
                               and price.currency_code ~ '^[A-Z]{3}$'
                               and price.billing_interval = pv.billing_interval
                          then price.currency_code else null end,
             'renewalEligible', p.renewal_eligible,
             'authorization', auth.snapshot,
             'attempts', attempt_list.attempts,
             'subscriptionsEnabled', public.setting_bool('commerce.subscriptions', false)
           ) as cycle
      from page p
      join public.plan_versions pv
        on pv.id = p.plan_version_id
       and pv.plan_id = p.plan_id
      cross join lateral (
        select count(*)::integer as active_item_count,
               count(*) filter (where si.quantity = 1
                                  and pr.plan_version_id = p.plan_version_id)::integer as item_count,
               max(pr.amount_minor) filter (where si.quantity = 1
                                              and pr.plan_version_id = p.plan_version_id)::bigint as amount_minor,
               max(upper(btrim(pr.currency_code::text))) filter (where si.quantity = 1
                                                                   and pr.plan_version_id = p.plan_version_id) as currency_code,
               max(pr.billing_interval) filter (where si.quantity = 1
                                                  and pr.plan_version_id = p.plan_version_id) as billing_interval
          from public.subscription_items si
          left join public.prices pr on pr.id = si.price_id
         where si.subscription_id = p.id
           and si.status = 'active'
      ) price
      cross join lateral (
        select case when ra.id is null then null else jsonb_build_object(
          'providerId', ra.provider,
          'mandateReference', ra.mandate_reference,
          'consentedBy', ra.consented_by,
          'consentedAt', ra.consented_at,
          'consentVersion', ra.consent_version,
          'revokedAt', ra.revoked_at
        ) end as snapshot
          from (select 1) anchor
          left join lateral (
            select r.*
              from public.subscription_renewal_authorizations r
             where r.subscription_id = p.id
             order by (r.revoked_at is null) desc, r.created_at desc, r.id desc
             limit 1
          ) ra on true
      ) auth
      cross join lateral (
        select coalesce(jsonb_agg(jsonb_build_object(
          'attempt', a.attempt_number,
          'providerId', a.provider,
          'status', a.status,
          'idempotencyKey', a.idempotency_key,
          'providerReference', a.provider_reference
        ) order by a.attempt_number), '[]'::jsonb) as attempts
          from public.subscription_renewal_attempts a
         where a.subscription_id = p.id
           and a.current_period_end = p.current_period_end
      ) attempt_list
  )
  select jsonb_build_object(
    'cycles', coalesce((
      select jsonb_agg(s.cycle order by s.current_period_end, s.id)
        from serialized s
    ), '[]'::jsonb),
    'nextCursor', case when (select has_more from page_state) then (
      select jsonb_build_object(
        'subscriptionId', p.id,
        'currentPeriodEnd', p.current_period_end
      )
        from page p
       order by p.current_period_end desc, p.id desc
       limit 1
    ) else null end
  ) into v_page;

  return v_page;
end;
$$;

revoke all on function public.load_due_subscription_renewal_cycles(timestamptz,integer,timestamptz,uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.load_due_subscription_renewal_cycles(timestamptz,integer,timestamptz,uuid)
  to service_role;

comment on function public.load_due_subscription_renewal_cycles(timestamptz,integer,timestamptz,uuid) is
  'Service-role-only, keyset-paginated read of due local renewal cycle snapshots. Includes cancelled cycles only when they have an unresolved claimed attempt, so a request already in flight can still be reconciled; those cycles cannot create new claims. Includes the current consent/reference and persisted attempt history only for a trusted worker; it performs no provider operation, claim, order write or charge.';

create or replace function public.suspend_subscription_renewal_cycle(
  p_subscription_id uuid,
  p_current_period_end timestamptz,
  p_suspended_at timestamptz
)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_subscription public.subscriptions;
  v_expected_suspension timestamptz;
  v_period_end_epoch_us bigint;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'only a trusted renewal worker may expire retry-grace access'
      using errcode = 'insufficient_privilege';
  end if;
  if p_subscription_id is null or p_current_period_end is null or p_suspended_at is null then
    raise exception 'subscription, paid-through boundary and suspension time are required'
      using errcode = 'invalid_parameter_value';
  end if;

  select * into v_subscription
    from public.subscriptions s
   where s.id = p_subscription_id
   for update;
  if not found
     or v_subscription.current_period_end is distinct from p_current_period_end
     or v_subscription.status not in ('active', 'past_due') then
    return 'stale';
  end if;

  v_expected_suspension := v_subscription.current_period_end + interval '168 hours';
  if p_suspended_at - v_expected_suspension < interval '-1 millisecond'
     or p_suspended_at - v_expected_suspension > interval '1 millisecond' then
    raise exception 'suspension time does not match the decided 168-hour grace boundary'
      using errcode = 'invalid_parameter_value';
  end if;
  if clock_timestamp() < v_expected_suspension then
    return 'stale';
  end if;
  if exists (
    select 1
      from public.subscription_renewal_attempts a
     where a.subscription_id = p_subscription_id
       and a.current_period_end = p_current_period_end
       and (a.status = 'succeeded'
         or a.status in ('pending', 'requires_action', 'processing', 'unknown'))
  ) then
    return 'stale';
  end if;

  v_period_end_epoch_us := floor(extract(epoch from v_subscription.current_period_end) * 1000000)::bigint;
  if exists (
    select 1
      from public.governance_audit_events e
     where e.actor is null
       and e.action = 'subscription.renewal_access_suspended'
       and e.target_type = 'subscription'
       and e.target_id = p_subscription_id
       and e.detail ->> 'period_end_epoch_us' = v_period_end_epoch_us::text
  ) then
    return 'already_suspended';
  end if;

  -- This writer records the expiry only after every attempt is terminal. The
  -- refresh function suspends grants and expires occupied allocations using
  -- the database clock; a late, still-unresolved result must reconcile first.
  perform public.refresh_subscription_access_window(p_subscription_id);

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (null, 'subscription.renewal_access_suspended', 'subscription', p_subscription_id,
    jsonb_build_object(
      'period_end_epoch_us', v_period_end_epoch_us,
      'suspended_at', v_expected_suspension,
      'reason', 'retry_window_elapsed'
    ));

  return 'suspended';
end;
$$;

revoke all on function public.suspend_subscription_renewal_cycle(uuid,timestamptz,timestamptz)
  from public, anon, authenticated, service_role;
grant execute on function public.suspend_subscription_renewal_cycle(uuid,timestamptz,timestamptz)
  to service_role;

comment on function public.suspend_subscription_renewal_cycle(uuid,timestamptz,timestamptz) is
  'Service-role-only, idempotent expiry of occupied learner access after the 168-hour renewal grace. Requires the exact current cycle, database time at/after grace end, and no succeeded or unresolved attempt; records one audit event. Does not change the paid-through term or charge a payer.';
