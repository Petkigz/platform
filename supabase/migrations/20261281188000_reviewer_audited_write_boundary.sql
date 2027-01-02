-- Local-only reviewer write-boundary candidate. This migration has not been
-- applied to Supabase. Do not include it in a hosted apply without a separate
-- owner approval and a newly reviewed, exact migration plan.
--
-- Direct INSERT/UPDATE/DELETE grants let any authenticated SQL role reach the
-- reviewer tables under the table's RLS policies. Those policies are broader
-- than the governance/platform role checks in the audited reviewer RPCs. Remove
-- the browser roles' direct DML paths, including column-level grants, so every
-- reviewer-register write goes through a caller-checked, audited function.
-- SELECT projections and the existing SECURITY DEFINER writers are unchanged.
--
-- Self-service remains supported: an active reviewer can withdraw through
-- withdraw_as_reviewer(), which records the action before clearing their
-- verification fields. The suspended-reviewer hold and verification triggers
-- remain in force. Applicants and unverified inactive reviewers can update
-- their public biography through update_my_reviewer_bio().

do $reviewer_dml_boundary$
declare
  v_table record;
  v_columns text;
  v_seen integer := 0;
begin
  for v_table in
    select c.oid, n.nspname, c.relname
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public'
       and c.relname = any(array[
         'reviewer_profiles',
         'reviewer_qualifications',
         'reviewer_subject_authorizations',
         'reviewer_conflict_declarations'
       ])
       and c.relkind in ('r', 'p')
     order by c.relname
  loop
    v_seen := v_seen + 1;

    select string_agg(format('%I', a.attname), ', ' order by a.attnum)
      into v_columns
      from pg_attribute a
     where a.attrelid = v_table.oid
       and a.attnum > 0
       and not a.attisdropped;

    execute format(
      'revoke insert, update, delete on table %I.%I from public, anon, authenticated',
      v_table.nspname, v_table.relname);

    -- A table-level REVOKE does not remove separately granted column ACLs.
    -- Revoke INSERT/UPDATE from every current column as well; future columns
    -- inherit no per-column grant from this migration.
    if v_columns is not null then
      execute format(
        'revoke insert (%1$s), update (%1$s) on table %2$I.%3$I from public, anon, authenticated',
        v_columns, v_table.nspname, v_table.relname);
    end if;
  end loop;

  if v_seen <> 4 then
    raise exception 'expected the four reviewer-register tables, found %', v_seen;
  end if;
end
$reviewer_dml_boundary$;

-- A reviewer may edit the public biography before verification (or while
-- inactive without retained verification). The old column grant is replaced
-- by this audited, caller-bound path; the text itself is not duplicated in the
-- governance audit log.
create or replace function public.update_my_reviewer_bio(p_public_bio text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_user_id();
  v_bio text := nullif(btrim(coalesce(p_public_bio, '')), '');
  v_profile record;
begin
  if v_actor is null then
    raise exception 'sign in to update your reviewer biography'
      using errcode = 'insufficient_privilege';
  end if;

  if v_bio is not null and length(v_bio) > 2000 then
    raise exception 'a reviewer biography must be 2000 characters or fewer'
      using errcode = 'check_violation';
  end if;

  select rp.id, rp.reviewer_status, rp.public_bio,
         rp.verified_at, rp.verified_by, rp.deleted_at
    into v_profile
    from public.reviewer_profiles rp
   where rp.user_id = v_actor
   for update;

  if not found then
    raise exception 'you do not have a reviewer profile'
      using errcode = 'no_data_found';
  end if;

  if v_profile.deleted_at is not null then
    raise exception 'your reviewer profile is closed'
      using errcode = 'object_not_in_prerequisite_state';
  end if;

  if v_profile.reviewer_status not in ('applicant', 'pending_verification', 'inactive')
     or v_profile.verified_at is not null
     or v_profile.verified_by is not null then
    raise exception 'your reviewer biography cannot be changed in the current register state'
      using errcode = 'object_not_in_prerequisite_state';
  end if;

  if v_profile.public_bio is not distinct from v_bio then
    return jsonb_build_object(
      'reviewerProfileId', v_profile.id,
      'changed', false,
      'hasBio', v_bio is not null,
      'note', 'your reviewer biography is already up to date');
  end if;

  update public.reviewer_profiles
     set public_bio = v_bio
   where id = v_profile.id;

  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
  values (v_actor, 'reviewer.bio_updated', 'reviewer_profile', v_profile.id,
          jsonb_build_object(
            'reviewer_status', v_profile.reviewer_status,
            'had_bio', v_profile.public_bio is not null,
            'has_bio', v_bio is not null));

  return jsonb_build_object(
    'reviewerProfileId', v_profile.id,
    'changed', true,
    'hasBio', v_bio is not null);
end;
$$;

revoke all on function public.update_my_reviewer_bio(text) from public, anon;
grant execute on function public.update_my_reviewer_bio(text) to authenticated;

comment on function public.update_my_reviewer_bio(text) is
  'Updates the caller''s public biography only while an applicant, pending verification, or inactive without a retained verification. Audits each change without copying the biography text into the audit log.';

-- An active reviewer may leave the register, but may not use this path to
-- escape a suspension. The audit preserves the verifier and timestamp that
-- the legacy self-service withdrawal clears from the live profile row.
create or replace function public.withdraw_as_reviewer(p_note text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_user_id();
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_profile record;
  v_changed boolean;
begin
  if v_actor is null then
    raise exception 'sign in to withdraw as a reviewer'
      using errcode = 'insufficient_privilege';
  end if;

  if v_note is not null and length(v_note) > 1000 then
    raise exception 'a withdrawal note must be 1000 characters or fewer'
      using errcode = 'check_violation';
  end if;

  select rp.id, rp.reviewer_status, rp.verified_at, rp.verified_by, rp.deleted_at
    into v_profile
    from public.reviewer_profiles rp
   where rp.user_id = v_actor
   for update;

  if not found then
    raise exception 'you do not have a reviewer profile'
      using errcode = 'no_data_found';
  end if;

  if v_profile.deleted_at is not null then
    raise exception 'your reviewer profile is closed'
      using errcode = 'object_not_in_prerequisite_state';
  end if;

  if v_profile.reviewer_status = 'suspended' then
    raise exception 'a suspended reviewer cannot withdraw themselves from the register'
      using errcode = 'insufficient_privilege';
  end if;

  v_changed := v_profile.reviewer_status is distinct from 'inactive'
    or v_profile.verified_at is not null
    or v_profile.verified_by is not null;

  if v_changed then
    update public.reviewer_profiles
       set reviewer_status = 'inactive',
           verified_at = null,
           verified_by = null
     where id = v_profile.id;

    insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
    values (v_actor, 'reviewer.self_withdrew', 'reviewer_profile', v_profile.id,
            jsonb_build_object(
              'from_status', v_profile.reviewer_status,
              'to_status', 'inactive',
              'note', v_note,
              'verification_cleared', v_profile.verified_at is not null
                or v_profile.verified_by is not null,
              'previous_verified_by', v_profile.verified_by,
              'previous_verified_at', v_profile.verified_at));
  end if;

  return jsonb_build_object(
    'reviewerProfileId', v_profile.id,
    'status', 'inactive',
    'changed', v_changed,
    'note', case when v_changed then null else 'you are already inactive' end);
end;
$$;

revoke all on function public.withdraw_as_reviewer(text) from public, anon;
grant execute on function public.withdraw_as_reviewer(text) to authenticated;

comment on function public.withdraw_as_reviewer(text) is
  'Allows the caller to withdraw their own reviewer profile to inactive, clears the active verification fields, refuses a suspended profile, and audits the withdrawal together with any cleared verification identity and timestamp.';
