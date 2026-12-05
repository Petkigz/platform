-- The API boundary migration (20261281175000) correctly scopes browser-role
-- lookups to the selected caller, but it also changed long-standing trusted
-- SQL behavior: the migration owner and test harness call these helpers with
-- `role = none`, without a JWT. Preserve that trusted database context without
-- allowing anon/authenticated callers to supply another learner or viewer.
--
-- PostgREST sets `role` to anon, authenticated or service_role for a request.
-- A direct connection as the database owner normally has `role = none` (or
-- explicitly `postgres`). Only the latter and service_role bypass the
-- caller-scoping check; the browser roles still have to pass can_access_learner
-- or identify themselves as the share viewer.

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

create or replace function public.can_enrol_in_version(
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
        join public.learner_profiles lp on lp.id = p_learner_id
       where cv.id = p_version_id
         and cv.version_status = 'published'
         and c.suspended_at is null
         and c.deleted_at is null
         and (
           not public.is_sold_version(cv.id)
           or public.can_access_course_version(p_learner_id, cv.id)
         )
         and (
           not exists (
             select 1 from public.platform_settings ps
              where ps.key = 'family.guardian_verification'
                and lower(trim(ps.value_text)) in ('true', 'on', '1')
           )
           or lp.learner_type <> 'child'
           or exists (
             select 1 from public.guardian_relationships gr
              where gr.learner_profile_id = lp.id
                and gr.guardian_user_id = public.current_user_id()
                and gr.status = 'active'
                and gr.verified_at is not null
                and gr.can_manage_learning
                and gr.deleted_at is null
           )
         )
    );
$$;

create or replace function public.may_read_shared_learning(
  p_learner_profile_id uuid,
  p_kind text,
  p_viewer uuid default null
)
returns boolean
language plpgsql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_role text := pg_catalog.current_setting('role', true);
  v_viewer uuid := coalesce(p_viewer, public.current_user_id());
begin
  if v_viewer is null then
    return false;
  end if;

  if not coalesce(v_role in ('none', 'postgres', 'service_role'), false)
     and v_viewer is distinct from public.current_user_id() then
    return false;
  end if;

  if p_kind is null or p_kind not in ('progress', 'achievements') then
    return false;
  end if;

  return exists (
    select 1
      from public.adult_learning_shares als
     where als.learner_profile_id = p_learner_profile_id
       and als.grantee_user_id = v_viewer
       and als.status = 'active'
       and (als.expires_at is null or als.expires_at > now())
       and (als.scope = 'progress_and_achievements' or als.scope = p_kind)
  );
end;
$$;

-- has_role() has its own caller-scoping check and deliberately raises the same
-- 42501 refusal for anon/authenticated when the target is somebody else. Keep
-- anon's ability to ask about nobody (false) and receive that uniform refusal;
-- this is not a grant on the underlying account_has_role() lookup.
grant execute on function public.has_role(uuid, text) to anon;
