-- `commerce.refunds` was registered as admin + setup, but the writers ignored
-- it. The switch must stop new requests and new decisions at the table boundary,
-- not only hide a form. Do not block completion of an already-approved refund:
-- a verified provider response still has to settle and write its ledger entry if
-- the owner switches new refund work off while that response is in flight.

create function public.guard_refund_feature_flag()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_catalog
as $$
begin
  if public.setting_bool('commerce.refunds', false) then
    return new;
  end if;

  if tg_op = 'INSERT' then
    raise exception 'refunds are not enabled (commerce.refunds is off)'
      using errcode = 'check_violation';
  end if;

  -- `decide_refund_request()` can only approve or reject a row still waiting
  -- for a decision. Do not block a learner withdrawing their request, or
  -- unrelated metadata changes, just because new refund work is paused.
  if old.status = 'requested' and new.status in ('approved', 'rejected') then
    raise exception 'refunds are not enabled (commerce.refunds is off)'
      using errcode = 'check_violation';
  end if;

  -- `complete_refund()` advances an already-approved request to `completed`.
  -- That settles work approved earlier, not a new decision, and must remain
  -- possible so an in-flight provider confirmation is not stranded.
  return new;
end;
$$;
revoke all on function public.guard_refund_feature_flag()
  from public, anon, authenticated, service_role;

create trigger refund_requests_feature_enabled_insert
  before insert on public.refund_requests
  for each row execute function public.guard_refund_feature_flag();

create trigger refund_requests_feature_enabled_decision
  before update of status on public.refund_requests
  for each row execute function public.guard_refund_feature_flag();

comment on function public.guard_refund_feature_flag() is
  'Enforces commerce.refunds for new refund requests and decisions. Completing an already-approved refund remains allowed when the switch is off.';
