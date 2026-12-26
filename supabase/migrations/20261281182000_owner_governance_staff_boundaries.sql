-- Role-surface follow-up: instructor grants and scholarly appeals have
-- narrower owners than the generic privileged-staff set.
--
-- The owner confirmed two boundaries:
--   * ordinary roles remain assignable by staff, except a manual instructor
--     appointment requires platform_admin or governance_admin; the teaching
--     application decision already has that same owner/governance gate;
--   * the appeal queue and appeal decisions belong to platform/governance.
--     Support and finance cannot read the queue or successfully decide through
--     the decision RPC.
--
-- The web layer is a courtesy. These checks are the database boundary.

-- Role rows are written through audited SECURITY DEFINER workflows only:
-- assign_role(), revoke_role(), and decide_teaching_application(). Leaving a
-- generic direct-DML policy would let staff bypass their role-specific gates,
-- the audit trail, and written reasons.
drop policy if exists ura_write_admin on public.user_role_assignments;

-- The platform-wide defaults grant ordinary table DML to authenticated users.
-- Role changes must use the audited RPCs, not direct PostgREST writes; the
-- roster remains readable under ura_read_own and its role-aware predicate.
revoke insert, update, delete on table public.user_role_assignments
  from public, anon, authenticated;

create or replace function public.assign_role(
  p_user_id   uuid,
  p_role_code text,
  p_reason    text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role       public.roles;
  v_existing   uuid;
  v_actor      uuid;
begin
  v_actor := public.current_user_id();

  if v_actor is null then
    raise exception 'sign in to assign a role'
      using errcode = 'insufficient_privilege';
  end if;

  if not public.is_privileged(v_actor) then
    raise exception 'only staff may assign roles'
      using errcode = 'insufficient_privilege';
  end if;

  if not exists (select 1 from public.user_profiles where user_id = p_user_id) then
    raise exception 'user % not found', p_user_id
      using errcode = 'no_data_found';
  end if;

  select * into v_role from public.roles where code = p_role_code;
  if not found then
    raise exception 'no such role: %', p_role_code
      using errcode = 'no_data_found';
  end if;

  -- A direct instructor grant is a teaching appointment, not a general
  -- ordinary-role assignment. Support and finance cannot bypass the application
  -- decision owned by platform/governance.
  if v_role.code = 'instructor'
     and not (public.has_role(v_actor, 'platform_admin')
              or public.has_role(v_actor, 'governance_admin')) then
    raise exception
      'only the platform admin or governance admin may grant the instructor role'
      using errcode = 'insufficient_privilege';
  end if;

  if v_role.is_privileged and coalesce(trim(p_reason), '') = '' then
    raise exception
      'granting the privileged role % requires a written reason', p_role_code
      using errcode = 'invalid_parameter_value';
  end if;

  if v_role.is_privileged
     and not public.has_role(v_actor, 'platform_admin') then
    raise exception
      'only the platform admin may grant the privileged role %', p_role_code
      using errcode = 'insufficient_privilege';
  end if;

  select id into v_existing
    from public.user_role_assignments
   where user_id = p_user_id and role_id = v_role.id and revoked_at is null;

  if v_existing is not null then
    return v_existing;
  end if;

  insert into public.user_role_assignments (user_id, role_id, assigned_by)
  values (p_user_id, v_role.id, v_actor)
  returning id into v_existing;

  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
  values (v_actor, 'role.assigned', 'user', p_user_id,
          jsonb_build_object('role', v_role.code,
                             'privileged', v_role.is_privileged,
                             'reason', nullif(trim(coalesce(p_reason, '')), '')));

  return v_existing;
end;
$$;

revoke all on function public.assign_role(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.assign_role(uuid, text, text) to authenticated;

comment on function public.assign_role(uuid, text, text) is
  'Grants an ordinary role to privileged staff, except instructor, which requires platform_admin or governance_admin. Only platform_admin may grant a privileged role, with a written reason. Idempotent.';

-- Keep an appellant's access to their own filing, but do not expose the staff
-- queue to support/finance or to an assignee outside governance/platform.
drop policy if exists ga_read on public.governance_appeals;
create policy ga_read on public.governance_appeals
  for select to authenticated
  using (
    -- An appellant keeps their own filing; the staff queue belongs only to
    -- platform/governance. Assignment to a staff user is not a read grant.
    submitted_by = public.current_user_id()
    or public.has_role(public.current_user_id(), 'platform_admin')
    or public.has_role(public.current_user_id(), 'governance_admin')
  );

-- Appeal filing and decisions go through their audited SECURITY DEFINER RPCs:
-- appeal_review_decision() checks author/rejection standing, while
-- decide_appeal() checks the session role and reviewer independence. Direct
-- table DML would bypass those checks or the audit trail.
drop policy if exists ga_insert on public.governance_appeals;
drop policy if exists ga_update on public.governance_appeals;
revoke insert, update, delete on table public.governance_appeals
  from public, anon, authenticated;

create or replace function public.decide_appeal(
  p_appeal_id uuid,
  p_outcome   text,
  p_summary   text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor    uuid := public.current_user_id();
  v_appeal   public.governance_appeals;
  v_decision public.content_review_decisions;
begin
  if v_actor is null
     or not (public.has_role(v_actor, 'platform_admin')
             or public.has_role(v_actor, 'governance_admin')) then
    raise exception
      'only the platform admin or governance admin may decide appeals'
      using errcode = 'insufficient_privilege';
  end if;

  select * into v_appeal from public.governance_appeals where id = p_appeal_id;
  if v_appeal.id is null then
    raise exception 'appeal not found' using errcode = 'P0002';
  end if;

  if v_appeal.status in ('upheld', 'overturned', 'withdrawn') then
    raise exception
      'that appeal is already %', v_appeal.status
      using errcode = 'check_violation';
  end if;

  if p_outcome not in ('upheld', 'overturned', 'withdrawn') then
    raise exception
      '% is not an appeal outcome', p_outcome
      using errcode = 'check_violation';
  end if;

  -- The reviewer whose decision is being appealed cannot decide the appeal.
  select * into v_decision from public.content_review_decisions
   where id = v_appeal.related_decision_id;
  if v_decision.decided_by = v_actor then
    raise exception
      'you cannot decide an appeal against your own decision'
      using errcode = 'insufficient_privilege';
  end if;

  if p_outcome = 'overturned' and coalesce(trim(p_summary), '') = '' then
    raise exception
      'overturning a decision needs a written summary'
      using errcode = 'check_violation';
  end if;

  update public.governance_appeals
     set status             = p_outcome,
         resolution_summary = coalesce(nullif(trim(p_summary), ''), resolution_summary),
         resolved_at        = now()
   where id = p_appeal_id;

  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
  values (
    v_actor,
    'appeal.' || p_outcome,
    'governance_appeal',
    p_appeal_id,
    jsonb_build_object(
      'decision_id',       v_appeal.related_decision_id,
      'course_version_id', v_decision.course_version_id
    )
  );
end;
$$;

revoke all on function public.decide_appeal(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.decide_appeal(uuid, text, text) to authenticated;

comment on function public.decide_appeal(uuid, text, text) is
  'Only the platform admin or governance admin may uphold, overturn or withdraw an appeal. The reviewer whose decision is appealed cannot decide it.';
