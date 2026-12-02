-- Remove one learner from a paid subscription without ending the plan.
--
-- A subscription's grants are keyed by subscription and learner, not by the
-- allocation row. Releasing one place therefore revokes only that learner's
-- grants sourced from this subscription; other learners, other sources of
-- access, course progress and the paid period are left alone. A full refund is
-- a different operation and remains in 20261281150000_plan_refund_ends_plan.sql.
--
-- Allocation rows are an audit-bearing ledger. Authenticated callers must use
-- the allocation/release writers rather than editing a row and leaving its
-- entitlement grants behind.
revoke insert, update, delete on table public.family_plan_allocations
  from public, anon, authenticated;

drop policy if exists fpa_write on public.family_plan_allocations;
drop policy if exists fpa_update on public.family_plan_allocations;

create or replace function public.remove_subscription_learner(
  p_subscription_id uuid,
  p_learner_profile_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_user_id();
  v_sub public.subscriptions;
  v_allocation_id uuid;
  v_allocation_count integer := 0;
  v_grants_revoked integer := 0;
begin
  if v_actor is null then
    raise exception 'sign in to remove a learner'
      using errcode = 'insufficient_privilege';
  end if;

  -- Use the same lock as allocation and cancellation. A concurrent add,
  -- removal or cancellation cannot leave a slot and its grants disagreeing.
  select * into v_sub
    from public.subscriptions
   where id = p_subscription_id
   for update;
  if not found then
    raise exception 'subscription % not found', p_subscription_id
      using errcode = 'no_data_found';
  end if;
  if not public.is_billing_member(v_sub.billing_account_id) then
    raise exception 'you are not a member of this billing account'
      using errcode = 'insufficient_privilege';
  end if;
  -- Cancellation preserves paid access through this date, but a billing
  -- member may still remove one learner during that remaining paid period.
  if v_sub.status not in ('active', 'cancelled')
     or v_sub.current_period_end is null
     or v_sub.current_period_end <= now() then
    raise exception 'that subscription is not paid through'
      using errcode = 'check_violation';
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
           effective_until = greatest(
             effective_from,
             least(coalesce(effective_until, now()), now())
           )
     where id = v_allocation_id
       and status = 'active';
    get diagnostics v_allocation_count = row_count;
  end if;

  -- A learner may have grants from another plan or purchase. Only this
  -- subscription's active/suspended grants are ended; the trigger appends
  -- their entitlement-event history for each changed grant.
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

  -- Repeating the request is safe. It repairs legacy cases where a slot was
  -- released directly but its grants were left active, and otherwise changes
  -- nothing the second time.
  if v_allocation_count = 0 and v_grants_revoked = 0 then
    return false;
  end if;

  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
  values (
    v_actor,
    'subscription.learner_removed',
    'subscription',
    p_subscription_id,
    jsonb_build_object(
      'learner_profile_id', p_learner_profile_id,
      'allocation_id', v_allocation_id,
      'grants_revoked', v_grants_revoked,
      'paid_until', v_sub.current_period_end
    )
  );

  return true;
end;
$$;

revoke all on function public.remove_subscription_learner(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.remove_subscription_learner(uuid, uuid)
  to authenticated;

comment on function public.remove_subscription_learner(uuid, uuid) is
  'Releases one learner from a still-paid subscription, including a cancelled plan before its paid period ends. Revokes only that learner’s active/suspended grants sourced by this subscription; preserves other learners, other grant sources, progress and the plan period. Idempotent and audited.';
