-- PUBLIC gets EXECUTE on every PostgreSQL function unless the owner changes the
-- default. Supabase's named-role revoke in 20261281144000 did not remove that
-- grant: a function with `{=X/postgres}` is callable by anon and authenticated
-- even when neither appears in its ACL. Close the existing and future doors,
-- then restore only the explicit browser-role grants used by the app and RLS.
-- The API-role behavior is intentionally unchanged for functions already
-- granted by name; internal-only functions no longer inherit PUBLIC access.

-- The migration owner on the hosted project and in the harness is postgres.
-- This is a global default ACL because PostgreSQL schema-level default revokes
-- cannot subtract the global default EXECUTE grant to PUBLIC.
alter default privileges for role postgres
  revoke execute on functions from public;

revoke execute on all routines in schema public from public;

-- These helpers are intentionally available to API roles because RLS policies
-- execute as the requesting role. Each answers about the current caller or
-- public catalogue state; the caller-supplied identity helpers are tightened
-- below before they are exposed.
grant execute on function
  public.can_access_lesson_now(uuid),
  public.can_author_version(uuid),
  public.can_review_version(uuid),
  public.can_see_review_of(uuid),
  public.current_user_id(),
  public.has_published_version(uuid),
  public.is_enrolled_in_course(uuid),
  public.is_privileged(uuid),
  public.setting_bool(text, boolean)
  to anon, authenticated;

grant execute on function
  public.can_enrol_in_version(uuid, uuid),
  public.can_write_course(uuid),
  public.has_role(uuid, text),
  public.is_active_family_member(uuid, uuid),
  public.is_billing_member(uuid),
  public.is_enrolled_in_version(uuid),
  public.is_family_member_of(uuid, uuid),
  public.is_family_owner(uuid, uuid),
  public.is_learner_family_member(uuid),
  public.is_own_learner_profile(uuid),
  public.is_sold_version(uuid),
  public.staff_only(),
  public.can_access_course_version(uuid, uuid)
  to authenticated;

-- These helpers answer for a caller-supplied identity. RLS supplies the current
-- caller, but an RPC can supply somebody else; refuse those questions rather
-- than making family, institution or learner relationships an ID oracle.
create or replace function public.is_active_family_member(
  p_family_id uuid,
  p_user_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select (
    coalesce(pg_catalog.current_setting('role', true) = 'service_role', false)
    or p_user_id is not distinct from public.current_user_id()
  ) and exists (
    select 1
      from public.family_memberships fm
     where fm.family_id = p_family_id
       and fm.user_id = p_user_id
       and fm.status = 'active'
  );
$$;

create or replace function public.is_family_owner(
  p_family_id uuid,
  p_user_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select (
    coalesce(pg_catalog.current_setting('role', true) = 'service_role', false)
    or p_user_id is not distinct from public.current_user_id()
  ) and exists (
    select 1
      from public.family_memberships fm
     where fm.family_id = p_family_id
       and fm.user_id = p_user_id
       and fm.membership_type = 'owner'
       and fm.status = 'active'
  );
$$;

create or replace function public.is_family_member_of(
  p_family_id uuid,
  p_user_id uuid
) returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select (
    coalesce(pg_catalog.current_setting('role', true) = 'service_role', false)
    or p_user_id is not distinct from public.current_user_id()
  ) and p_family_id is not null
     and p_user_id is not null
     and exists (
           select 1 from public.family_memberships fm
            where fm.family_id = p_family_id
              and fm.user_id = p_user_id
              and fm.status = 'active'
              and fm.membership_type <> 'billing_manager');
$$;

create or replace function public.is_institution_admin(
  p_user_id uuid,
  p_institution_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select (
    coalesce(pg_catalog.current_setting('role', true) = 'service_role', false)
    or p_user_id is not distinct from public.current_user_id()
  ) and exists (
    select 1
      from public.institution_memberships m
     where m.institution_id = p_institution_id
       and m.user_id = p_user_id
       and m.role = 'admin'
       and m.status = 'active'
  );
$$;

-- The value belongs to the named learner, not the caller. It is an internal
-- precondition for child-account creation and has no browser caller.
revoke all on function public.has_declared_adult(uuid)
  from public, anon, authenticated;

-- Refund capacity is ledger metadata, not a client RPC. Trigger and definer
-- callers retain owner access; the server's named role remains explicitly
-- allowed for trusted backend workflows.
revoke all on function public.refundable_amount(uuid)
  from public, anon, authenticated;
grant execute on function public.refundable_amount(uuid) to service_role;

-- The client can ask whether its selected learner can open a course, but may
-- not use a supplied learner-profile ID as an entitlement oracle. Trusted
-- service-role workflows retain the server-side lookup.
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

-- The original implementations remain for trusted internal callers only.
-- Renaming preserves their audited logic while placing an authenticated,
-- learner-scoped wrapper at the public RPC name used by the application.
alter function public.enrolment_progress_summary(uuid)
  rename to enrolment_progress_summary_internal;
revoke all on function public.enrolment_progress_summary_internal(uuid)
  from public, anon, authenticated;
grant execute on function public.enrolment_progress_summary_internal(uuid)
  to service_role;

create function public.enrolment_progress_summary(p_enrolment_id uuid)
returns table (
  lessons_total bigint,
  lessons_done bigint,
  percent_complete numeric
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_learner_id uuid;
begin
  select ce.learner_profile_id into v_learner_id
    from public.course_enrolments ce
   where ce.id = p_enrolment_id;

  if not found or (
    not coalesce(pg_catalog.current_setting('role', true) = 'service_role', false)
    and not public.can_access_learner(v_learner_id)
  ) then
    raise exception 'enrolment is not accessible'
      using errcode = 'insufficient_privilege';
  end if;

  return query
    select * from public.enrolment_progress_summary_internal(p_enrolment_id);
end;
$$;

comment on function public.enrolment_progress_summary(uuid) is
  'Progress totals for a learner the current caller may access; service-role workflows may call the internal calculation directly.';

alter function public.evaluate_completion(uuid)
  rename to evaluate_completion_internal;
revoke all on function public.evaluate_completion_internal(uuid)
  from public, anon, authenticated;
grant execute on function public.evaluate_completion_internal(uuid)
  to service_role;

-- The original evaluator called the API-facing progress summary by name. That
-- is safe for a caller-visible evaluation, but internal staff workflows also
-- need the calculation for learners the staff actor cannot themselves access.
-- Keep the calculation on the private path after splitting the browser wrapper.
create or replace function public.evaluate_completion_internal(p_enrolment_id uuid)
returns table (
  is_complete        boolean,
  percent_complete   numeric,
  requirements_met   integer,
  requirements_total integer,
  blocking           text[]
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_policy      public.course_completion_policies;
  v_enrolment   public.course_enrolments;
  v_progress    record;
  v_blocking    text[] := '{}';
  v_met         integer := 0;
  v_total       integer := 0;
  v_req         record;
  v_done        boolean;
  v_best        numeric;
begin
  select * into v_enrolment
    from public.course_enrolments
   where id = p_enrolment_id;
  if not found then
    raise exception 'enrolment % not found', p_enrolment_id
      using errcode = 'no_data_found';
  end if;

  select * into v_progress
    from public.enrolment_progress_summary_internal(p_enrolment_id);

  select * into v_policy
    from public.course_completion_policies
   where course_version_id = v_enrolment.course_version_id;

  if not found then
    is_complete := (v_progress.lessons_total > 0
                    and v_progress.lessons_done = v_progress.lessons_total);
    percent_complete := v_progress.percent_complete;
    requirements_met := v_progress.lessons_done::integer;
    requirements_total := v_progress.lessons_total::integer;
    if not is_complete then
      blocking := array[format('%s of %s lessons completed',
                               v_progress.lessons_done, v_progress.lessons_total)];
    end if;
    return next;
    return;
  end if;

  percent_complete := v_progress.percent_complete;

  if v_policy.completion_mode = 'manual' then
    is_complete := false;
    requirements_met := 0;
    requirements_total := 0;
    blocking := array['completion is granted manually by staff'];
    return next;
    return;
  end if;

  if v_policy.minimum_progress_percent is not null
     and v_progress.percent_complete < v_policy.minimum_progress_percent then
    v_blocking := v_blocking || format('progress %s%% is below the required %s%%',
                                       v_progress.percent_complete,
                                       v_policy.minimum_progress_percent);
  end if;

  if v_policy.completion_mode = 'all_lessons' then
    if v_progress.lessons_total = 0
       or v_progress.lessons_done < v_progress.lessons_total then
      v_blocking := v_blocking || format('%s of %s lessons completed',
                                         v_progress.lessons_done, v_progress.lessons_total);
    end if;
    requirements_met := v_progress.lessons_done::integer;
    requirements_total := v_progress.lessons_total::integer;
    is_complete := (v_blocking = '{}');
    blocking := v_blocking;
    return next;
    return;
  end if;

  for v_req in
    select *
      from public.course_completion_requirements
     where completion_policy_id = v_policy.id
     order by position
  loop
    v_total := v_total + 1;
    v_done := false;

    case v_req.type
      when 'lesson_completion' then
        select exists (
          select 1
            from public.lesson_progress lp
           where lp.course_enrolment_id = p_enrolment_id
             and lp.lesson_id = v_req.target_lesson_id
             and lp.status = 'completed'
        ) into v_done;

      when 'assessment_submitted' then
        select exists (
          select 1
            from public.assessment_attempts aa
           where aa.course_enrolment_id = p_enrolment_id
             and aa.assessment_id = v_req.target_assessment_id
             and aa.status in ('submitted', 'awaiting_manual_grading', 'graded')
        ) into v_done;

      when 'assessment_passed' then
        select max(case when aa.passed
                        then 100.0 * aa.score_earned / nullif(aa.score_possible, 0) end)
          into v_best
          from public.assessment_attempts aa
         where aa.course_enrolment_id = p_enrolment_id
           and aa.assessment_id = v_req.target_assessment_id
           and aa.status = 'graded';
        v_done := (v_best is not null and v_best >= v_req.minimum_score);

      when 'minimum_progress' then
        v_done := (v_progress.percent_complete >= v_req.minimum_percent);
    end case;

    if v_done then
      v_met := v_met + 1;
    elsif v_req.is_required then
      v_blocking := v_blocking || format('unmet: %s', v_req.type);
    end if;
  end loop;

  requirements_met := v_met;
  requirements_total := v_total;
  is_complete := (v_blocking = '{}');
  blocking := v_blocking;
  return next;
end;
$$;

create function public.evaluate_completion(p_enrolment_id uuid)
returns table (
  is_complete boolean,
  percent_complete numeric,
  requirements_met integer,
  requirements_total integer,
  blocking text[]
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_learner_id uuid;
begin
  select ce.learner_profile_id into v_learner_id
    from public.course_enrolments ce
   where ce.id = p_enrolment_id;

  if not found or (
    not coalesce(pg_catalog.current_setting('role', true) = 'service_role', false)
    and not public.can_access_learner(v_learner_id)
  ) then
    raise exception 'enrolment is not accessible'
      using errcode = 'insufficient_privilege';
  end if;

  return query
    select * from public.evaluate_completion_internal(p_enrolment_id);
end;
$$;

comment on function public.evaluate_completion(uuid) is
  'Completion result for a learner the current caller may access; service-role workflows may call the internal calculation directly.';

grant execute on function
  public.enrolment_progress_summary(uuid),
  public.evaluate_completion(uuid)
  to authenticated, service_role;

grant execute on function
  public.can_access_course_version(uuid, uuid),
  public.can_enrol_in_version(uuid, uuid)
  to service_role;

-- Cohort staff can read learners in a class they manage and authored. Their
-- authorized roster is broader than can_access_learner(), which is the browser
-- wrapper's boundary, so use the internal calculation after the cohort checks.
create or replace function public.cohort_learner_progress(p_cohort_id uuid)
returns table (
  learner_profile_id  uuid,
  display_name        text,
  learner_type        text,
  age_band            text,
  joined_at           timestamptz,
  enrolment_id        uuid,
  enrolment_status    text,
  lessons_completed   integer,
  lessons_in_progress integer,
  lessons_in_version  integer,
  last_seen_at        timestamptz
)
language sql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select lp.id,
         lp.display_name,
         lp.learner_type,
         lp.age_band,
         m.joined_at,
         ce.id,
         ce.status,
         coalesce(s.lessons_done, 0)::integer,
         coalesce(p.in_progress, 0),
         coalesce(s.lessons_total, 0)::integer,
         p.last_seen
    from public.cohorts c
    join public.cohort_members m
      on m.cohort_id = c.id
     and m.status = 'active'
     and m.left_at is null
    join public.learner_profiles lp
      on lp.id = m.learner_profile_id
     and lp.deleted_at is null
    left join public.course_enrolments ce
      on ce.learner_profile_id = lp.id
     and ce.course_version_id = c.course_version_id
     and ce.deleted_at is null
    left join lateral public.enrolment_progress_summary_internal(ce.id) s on true
    left join lateral (
      select count(*) filter (where lpr.status = 'in_progress')::integer as in_progress,
             max(lpr.last_seen_at) as last_seen
        from public.lesson_progress lpr
       where lpr.course_enrolment_id = ce.id
    ) p on true
   where c.id = p_cohort_id
     and c.deleted_at is null
     and public.can_manage_cohort(p_cohort_id)
     and public.can_read_learner_course_progress(lp.id, c.course_version_id)
   order by lp.display_name, lp.id;
$$;

-- Certificate staff workflows intentionally evaluate many learners after their
-- own staff check. Keep those trusted paths on the internal calculation rather
-- than weakening the caller-scoped API wrapper above.
create or replace function public.issue_certificate(
  p_enrolment_id uuid,
  p_actor_id uuid,
  p_token_hash text default null
)
returns public.certificates
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_existing  public.certificates;
  v_enrolment public.course_enrolments;
  v_policy    public.course_completion_policies;
  v_version   public.course_versions;
  v_course    public.courses;
  v_learner   public.learner_profiles;
  v_eval      record;
  v_number    text;
  v_criteria  jsonb;
  v_result    public.certificates;
begin
  select * into v_existing
    from public.certificates
   where course_enrolment_id = p_enrolment_id;
  if found then
    return v_existing;
  end if;

  if not public.is_privileged(p_actor_id)
     and not public.has_role(p_actor_id, 'support_agent') then
    raise exception 'actor % may not issue certificates', p_actor_id
      using errcode = 'insufficient_privilege';
  end if;

  select * into v_enrolment
    from public.course_enrolments
   where id = p_enrolment_id;
  if not found then
    raise exception 'enrolment % not found', p_enrolment_id
      using errcode = 'no_data_found';
  end if;

  select * into v_policy
    from public.course_completion_policies
   where course_version_id = v_enrolment.course_version_id;
  if not found or not v_policy.certificate_enabled then
    raise exception 'course version % does not issue certificates', v_enrolment.course_version_id
      using errcode = 'check_violation';
  end if;

  select * into v_eval
    from public.evaluate_completion_internal(p_enrolment_id);
  if not v_eval.is_complete then
    raise exception 'enrolment % is not complete: %',
      p_enrolment_id, array_to_string(v_eval.blocking, '; ')
      using errcode = 'check_violation';
  end if;

  select * into v_version
    from public.course_versions
   where id = v_enrolment.course_version_id;
  select * into v_course
    from public.courses
   where id = v_enrolment.course_id;
  select * into v_learner
    from public.learner_profiles
   where id = v_enrolment.learner_profile_id;

  v_number := 'AS-' || to_char(v_enrolment.enrolled_at, 'YYYY') || '-'
              || lpad(nextval('public.certificate_number_seq')::text, 8, '0');

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'type', ccr.type,
        'minimum_score', ccr.minimum_score,
        'minimum_percent', ccr.minimum_percent,
        'is_required', ccr.is_required
      ) order by ccr.position
    ), '[]'::jsonb)
    into v_criteria
    from public.course_completion_requirements ccr
   where ccr.completion_policy_id = v_policy.id;

  insert into public.certificates
    (learner_profile_id, course_enrolment_id, certificate_number, issued_by,
     template_version, verification_token_hash,
     course_title, course_version_number, course_language,
     learner_display_name, criteria_snapshot)
  values
    (v_enrolment.learner_profile_id, p_enrolment_id, v_number, p_actor_id,
     v_policy.certificate_template_version, p_token_hash,
     v_course.title, v_version.version_number, v_version.language,
     v_learner.display_name, v_criteria)
  returning * into v_result;

  if v_enrolment.completed_at is null then
    perform set_config('app.bypassing_version_lock', 'on', true);
    update public.course_enrolments
       set status = 'completed', completed_at = now()
     where id = p_enrolment_id and status = 'active';
    perform set_config('app.bypassing_version_lock', 'off', true);
  end if;

  return v_result;
end;
$$;

create or replace function public.list_certificate_issuance_candidates()
returns table (
  enrolment_id uuid,
  course_title text,
  course_version_number integer,
  learner_display_name text
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_actor uuid := public.current_user_id();
begin
  if v_actor is null then
    raise exception 'sign in to view certificate candidates'
      using errcode = 'insufficient_privilege';
  end if;
  if not public.is_privileged(v_actor)
     and not public.has_role(v_actor, 'support_agent') then
    raise exception 'only platform staff may view certificate candidates'
      using errcode = 'insufficient_privilege';
  end if;

  return query
    select ce.id, c.title, cv.version_number, lp.display_name
      from public.course_enrolments ce
      join public.courses c on c.id = ce.course_id
      join public.course_versions cv on cv.id = ce.course_version_id
      join public.learner_profiles lp on lp.id = ce.learner_profile_id
      join public.course_completion_policies p on p.course_version_id = ce.course_version_id
      cross join lateral public.evaluate_completion_internal(ce.id) completion
     where ce.deleted_at is null
       and ce.status in ('active', 'completed')
       and p.certificate_enabled
       and completion.is_complete
       and not exists (
         select 1 from public.certificates cert
          where cert.course_enrolment_id = ce.id
       )
     order by c.title, lp.display_name, ce.enrolled_at;
end;
$$;

create or replace function public.certificate_shelf_standing()
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_actor      uuid := public.current_user_id();
  v_versions   integer;
  v_issuing    integer;
  v_waiting    integer;
  v_finished   integer;
  v_issued     integer;
  v_revoked    integer;
begin
  if v_actor is null then
    raise exception 'sign in to read the certificate shelf'
      using errcode = 'insufficient_privilege';
  end if;
  if not public.is_privileged(v_actor)
     and not public.has_role(v_actor, 'support_agent') then
    raise exception 'only platform staff may read the certificate shelf'
      using errcode = 'insufficient_privilege';
  end if;

  select count(*)::int into v_versions
    from public.course_versions cv
    join public.courses c on c.id = cv.course_id
   where cv.version_status = 'published'
     and c.deleted_at is null;

  select count(*)::int into v_issuing
    from public.course_versions cv
    join public.courses c on c.id = cv.course_id
    join public.course_completion_policies p on p.course_version_id = cv.id
   where cv.version_status = 'published'
     and c.deleted_at is null
     and p.certificate_enabled;

  select count(*)::int into v_waiting
    from public.list_certificate_issuance_candidates();

  select count(*)::int into v_finished
    from public.course_enrolments ce
    join public.course_versions cv on cv.id = ce.course_version_id
    cross join lateral public.evaluate_completion_internal(ce.id) done
   where ce.deleted_at is null
     and ce.status in ('active', 'completed')
     and done.is_complete
     and not exists (
       select 1 from public.course_completion_policies p
        where p.course_version_id = ce.course_version_id
          and p.certificate_enabled
     )
     and not exists (
       select 1 from public.certificates c
        where c.course_enrolment_id = ce.id
     );

  select count(*)::int into v_issued
    from public.certificates
   where status = 'issued';

  select count(*)::int into v_revoked
    from public.certificates
   where status = 'revoked';

  return jsonb_build_object(
    'publishedVersions', v_versions,
    'issuingVersions', v_issuing,
    'waiting', v_waiting,
    'finishedWithout', v_finished,
    'issued', v_issued,
    'revoked', v_revoked
  );
end;
$$;

-- A share lookup names the viewer as an argument. Only that viewer, or the
-- trusted server, may ask about the corresponding share; otherwise this helper
-- becomes an oracle for another account's private learning permissions.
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
  v_viewer uuid := coalesce(p_viewer, public.current_user_id());
begin
  if v_viewer is null then
    return false;
  end if;

  if not coalesce(pg_catalog.current_setting('role', true) = 'service_role', false)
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

-- RLS needs `is_privileged` for anonymous catalogue queries; the auth users
-- need it and has_role for the same-account role checks used by the UI. These
-- explicit grants replace, rather than rely on, the PostgreSQL PUBLIC default.
grant execute on function public.has_role(uuid, text) to authenticated;
grant execute on function public.is_privileged(uuid) to anon, authenticated;

-- Close grants inherited from PUBLIC on explicitly sensitive routines, and
-- grant only the clients which have a scoped, documented use.
revoke all on function public.enrolment_progress_summary_internal(uuid)
  from public, anon, authenticated;
revoke all on function public.evaluate_completion_internal(uuid)
  from public, anon, authenticated;
revoke all on function public.enrolment_progress_summary(uuid)
  from anon;
revoke all on function public.evaluate_completion(uuid)
  from anon;
revoke all on function public.can_access_course_version(uuid, uuid)
  from anon;
revoke all on function public.can_enrol_in_version(uuid, uuid)
  from anon;
revoke all on function public.is_family_owner(uuid, uuid)
  from anon;
