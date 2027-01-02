-- Draft-only curriculum edits and deliberately conservative removal.
--
-- A section or lesson can be renamed. A resource can have its learner-visible
-- name and HTTPS URL corrected, but its kind, access rule and media_asset_id
-- are not changed here. Removing one resource never deletes its master from the
-- media library, and is refused while a source citation or saved resource
-- position still points at it. A lesson must be empty of resources, transcript,
-- sources, assessments, completion requirements and learner records before it
-- can be removed. A section must have no lessons. Nothing cascades away by
-- surprise.

-- Direct UPDATE/DELETE on these tables would bypass the version-row lock and
-- the audited, dependency-aware writers below. Section and lesson INSERT stay
-- available for the existing append flow, but their new BEFORE INSERT triggers
-- take the same version-row lock before a parent can be removed. Resource
-- writes already go through their SECURITY DEFINER RPCs.
revoke update, delete on public.course_sections, public.lessons
  from public, anon, authenticated;
revoke insert, update, delete on public.lesson_resources
  from public, anon, authenticated;
grant insert on public.course_sections, public.lessons to authenticated;

drop policy if exists course_sections_update on public.course_sections;
drop policy if exists lessons_update on public.lessons;
drop policy if exists lesson_resources_insert on public.lesson_resources;
drop policy if exists lesson_resources_update on public.lesson_resources;
drop policy if exists lesson_resources_delete on public.lesson_resources;

-- Every writer locks the course-version row before it locks a child row, the
-- same order used by reordering and resource attachment. This serializes edits
-- with submit/review and with other writes to the same outline.
create function public.require_draft_curriculum_author(
  p_version_id uuid,
  p_action text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_user_id();
  v_status text;
begin
  if p_action not in ('edit', 'remove') then
    raise exception 'unsupported draft curriculum action'
      using errcode = 'invalid_parameter_value';
  end if;
  if v_actor is null then
    if p_action = 'edit' then
      raise exception 'sign in to edit draft course content'
        using errcode = 'insufficient_privilege';
    else
      raise exception 'sign in to remove draft course content'
        using errcode = 'insufficient_privilege';
    end if;
  end if;

  select cv.version_status into v_status
    from public.course_versions cv
    join public.courses c on c.id = cv.course_id
   where cv.id = p_version_id
     and c.deleted_at is null
   for update of cv;
  if not found then
    raise exception 'course version % not found', p_version_id
      using errcode = 'no_data_found';
  end if;
  if not public.can_author_version(p_version_id) then
    if p_action = 'edit' then
      raise exception 'only the course author may edit draft content'
        using errcode = 'insufficient_privilege';
    else
      raise exception 'only the course author may remove draft content'
        using errcode = 'insufficient_privilege';
    end if;
  end if;
  if v_status <> 'draft' then
    if p_action = 'edit' then
      raise exception 'only draft course content can be edited'
        using errcode = 'check_violation';
    else
      raise exception 'only draft course content can be removed'
        using errcode = 'check_violation';
    end if;
  end if;
end;
$$;
revoke all on function public.require_draft_curriculum_author(uuid, text)
  from public, anon, authenticated;

-- The existing add-section/add-lesson path inserts directly into these two
-- tables. Serialize that path with removals, transcript writes, resource writes,
-- reordering and submission before it takes the child-row foreign-key lock.
create function public.lock_section_insert_to_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
begin
  select cv.version_status into v_status
    from public.course_versions cv
   where cv.id = new.course_version_id
   for update;
  -- Leave a missing parent to the table's foreign-key constraint.
  return new;
end;
$$;
revoke all on function public.lock_section_insert_to_version()
  from public, anon, authenticated;
drop trigger if exists course_sections_00_version_lock on public.course_sections;
create trigger course_sections_00_version_lock
  before insert on public.course_sections
  for each row execute function public.lock_section_insert_to_version();

create function public.lock_lesson_insert_to_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
begin
  select cv.version_status into v_status
    from public.course_sections s
    join public.course_versions cv on cv.id = s.course_version_id
   where s.id = new.section_id
   for update of cv;
  -- Leave a missing parent to the table's foreign-key constraint.
  return new;
end;
$$;
revoke all on function public.lock_lesson_insert_to_version()
  from public, anon, authenticated;
drop trigger if exists lessons_00_version_lock on public.lessons;
create trigger lessons_00_version_lock
  before insert on public.lessons
  for each row execute function public.lock_lesson_insert_to_version();

create function public.set_draft_section_title(
  p_section_id uuid,
  p_title text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_version_id uuid;
  v_before text;
  v_title text := btrim(coalesce(p_title, ''));
begin
  if length(v_title) < 1 or length(v_title) > 120 then
    raise exception 'section title must be 1 to 120 characters'
      using errcode = 'invalid_parameter_value';
  end if;

  select s.course_version_id into v_version_id
    from public.course_sections s where s.id = p_section_id;
  if not found then
    raise exception 'section % not found', p_section_id
      using errcode = 'no_data_found';
  end if;
  perform public.require_draft_curriculum_author(v_version_id, 'edit');

  select s.title into v_before
    from public.course_sections s
   where s.id = p_section_id and s.course_version_id = v_version_id
   for update;
  if not found then
    raise exception 'section % not found', p_section_id
      using errcode = 'no_data_found';
  end if;
  if v_before = v_title then return false; end if;

  update public.course_sections set title = v_title where id = p_section_id;
  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (public.current_user_id(), 'course.section_renamed', 'section', p_section_id,
          jsonb_build_object('course_version_id', v_version_id,
                             'before', v_before, 'after', v_title));
  return true;
end;
$$;
revoke all on function public.set_draft_section_title(uuid, text)
  from public, anon;
grant execute on function public.set_draft_section_title(uuid, text)
  to authenticated;

create function public.set_draft_lesson_title(
  p_lesson_id uuid,
  p_title text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_version_id uuid;
  v_before text;
  v_title text := btrim(coalesce(p_title, ''));
begin
  if length(v_title) < 1 or length(v_title) > 120 then
    raise exception 'lesson title must be 1 to 120 characters'
      using errcode = 'invalid_parameter_value';
  end if;

  select s.course_version_id into v_version_id
    from public.lessons l
    join public.course_sections s on s.id = l.section_id
   where l.id = p_lesson_id;
  if not found then
    raise exception 'lesson % not found', p_lesson_id
      using errcode = 'no_data_found';
  end if;
  perform public.require_draft_curriculum_author(v_version_id, 'edit');

  select l.title into v_before
    from public.lessons l
    join public.course_sections s on s.id = l.section_id
   where l.id = p_lesson_id and s.course_version_id = v_version_id
   for update of l;
  if not found then
    raise exception 'lesson % not found', p_lesson_id
      using errcode = 'no_data_found';
  end if;
  if v_before = v_title then return false; end if;

  update public.lessons set title = v_title where id = p_lesson_id;
  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (public.current_user_id(), 'course.lesson_renamed', 'lesson', p_lesson_id,
          jsonb_build_object('course_version_id', v_version_id,
                             'before', v_before, 'after', v_title));
  return true;
end;
$$;
revoke all on function public.set_draft_lesson_title(uuid, text)
  from public, anon;
grant execute on function public.set_draft_lesson_title(uuid, text)
  to authenticated;

-- This writer preserves the resource's source type, kind and access class.
-- For a library-backed row the caller must keep external_url NULL, so there is
-- no path here that converts a library asset into an external URL or changes
-- its media-kind/rendition eligibility.
create function public.edit_draft_lesson_resource(
  p_resource_id uuid,
  p_display_name text,
  p_external_url text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_version_id uuid;
  v_before_name text;
  v_before_url text;
  v_asset_id uuid;
  v_name text := btrim(coalesce(p_display_name, ''));
  v_url text;
begin
  if length(v_name) < 1 or length(v_name) > 200 then
    raise exception 'lesson content needs a name learners will see'
      using errcode = 'invalid_parameter_value';
  end if;

  select s.course_version_id into v_version_id
    from public.lesson_resources r
    join public.lessons l on l.id = r.lesson_id
    join public.course_sections s on s.id = l.section_id
   where r.id = p_resource_id;
  if not found then
    raise exception 'resource % not found', p_resource_id
      using errcode = 'no_data_found';
  end if;
  perform public.require_draft_curriculum_author(v_version_id, 'edit');

  select r.display_name, r.external_url, r.media_asset_id
    into v_before_name, v_before_url, v_asset_id
    from public.lesson_resources r
    join public.lessons l on l.id = r.lesson_id
    join public.course_sections s on s.id = l.section_id
   where r.id = p_resource_id and s.course_version_id = v_version_id
   for update of r;
  if not found then
    raise exception 'resource % not found', p_resource_id
      using errcode = 'no_data_found';
  end if;

  if v_asset_id is not null then
    if p_external_url is not null then
      raise exception 'a media-library resource cannot be changed to an external URL here'
        using errcode = 'check_violation';
    end if;
    v_url := null;
  else
    v_url := btrim(coalesce(p_external_url, ''));
    if v_url = '' then
      raise exception 'lesson content needs an HTTPS URL'
        using errcode = 'invalid_parameter_value';
    end if;
    if v_url !~ '^https://[^[:space:]]+$' or length(v_url) > 2000 then
      raise exception 'lesson content must be served over https, got %', left(v_url, 40)
        using errcode = 'invalid_parameter_value';
    end if;
  end if;

  if v_before_name = v_name and v_before_url is not distinct from v_url then
    return false;
  end if;

  update public.lesson_resources
     set display_name = v_name,
         external_url = v_url
   where id = p_resource_id;
  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (public.current_user_id(), 'lesson.resource_edited', 'resource', p_resource_id,
          jsonb_build_object('course_version_id', v_version_id,
                             'display_name_before', v_before_name,
                             'display_name_after', v_name,
                             'external_url_changed', v_before_url is distinct from v_url,
                             'media_asset_id', v_asset_id));
  return true;
end;
$$;
revoke all on function public.edit_draft_lesson_resource(uuid, text, text)
  from public, anon;
grant execute on function public.edit_draft_lesson_resource(uuid, text, text)
  to authenticated;

create function public.remove_draft_lesson_resource(p_resource_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_version_id uuid;
  v_lesson_id uuid;
  v_position integer;
  v_display_name text;
  v_asset_id uuid;
begin
  select s.course_version_id into v_version_id
    from public.lesson_resources r
    join public.lessons l on l.id = r.lesson_id
    join public.course_sections s on s.id = l.section_id
   where r.id = p_resource_id;
  if not found then return false; end if;
  perform public.require_draft_curriculum_author(v_version_id, 'remove');

  select r.lesson_id, r.position, r.display_name, r.media_asset_id
    into v_lesson_id, v_position, v_display_name, v_asset_id
    from public.lesson_resources r
    join public.lessons l on l.id = r.lesson_id
    join public.course_sections s on s.id = l.section_id
   where r.id = p_resource_id and s.course_version_id = v_version_id
   for update of r;
  if not found then return false; end if;

  if exists (select 1 from public.content_source_links x where x.lesson_resource_id = p_resource_id)
     or exists (select 1 from public.lesson_resource_positions p where p.lesson_resource_id = p_resource_id) then
    raise exception 'lesson resource still has citations or saved learner positions'
      using errcode = 'check_violation';
  end if;

  delete from public.lesson_resources where id = p_resource_id;
  with ordered as (
    select r.id, row_number() over (order by r.position, r.id)::integer as next_position
      from public.lesson_resources r
     where r.lesson_id = v_lesson_id
  )
  update public.lesson_resources r
     set position = ordered.next_position
    from ordered
   where r.id = ordered.id and r.position <> ordered.next_position;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (public.current_user_id(), 'lesson.resource_removed', 'resource', p_resource_id,
          jsonb_build_object('course_version_id', v_version_id,
                             'lesson_id', v_lesson_id,
                             'position', v_position,
                             'display_name', v_display_name,
                             'media_asset_id_retained', v_asset_id));
  return true;
end;
$$;
revoke all on function public.remove_draft_lesson_resource(uuid)
  from public, anon;
grant execute on function public.remove_draft_lesson_resource(uuid)
  to authenticated;

create function public.remove_draft_lesson(p_lesson_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_version_id uuid;
  v_section_id uuid;
  v_position integer;
  v_title text;
begin
  select s.course_version_id into v_version_id
    from public.lessons l
    join public.course_sections s on s.id = l.section_id
   where l.id = p_lesson_id;
  if not found then return false; end if;
  perform public.require_draft_curriculum_author(v_version_id, 'remove');

  select l.section_id, l.position, l.title
    into v_section_id, v_position, v_title
    from public.lessons l
    join public.course_sections s on s.id = l.section_id
   where l.id = p_lesson_id and s.course_version_id = v_version_id
   for update of l;
  if not found then return false; end if;

  -- No implicit deletion of the things the lesson owns or points at. These
  -- checks also protect learner/history rows whose FKs would otherwise cascade
  -- or restrict the delete below.
  if exists (select 1 from public.lesson_resources r where r.lesson_id = p_lesson_id)
     or exists (select 1 from public.lesson_transcripts t where t.lesson_id = p_lesson_id)
     or exists (select 1 from public.content_source_links x where x.lesson_id = p_lesson_id)
     or exists (select 1 from public.assessments a where a.lesson_id = p_lesson_id)
     or exists (select 1 from public.course_completion_requirements r where r.target_lesson_id = p_lesson_id)
     or exists (select 1 from public.lesson_progress p where p.lesson_id = p_lesson_id)
     or exists (select 1 from public.lesson_notes n where n.lesson_id = p_lesson_id)
     or exists (select 1 from public.lesson_bookmarks b where b.lesson_id = p_lesson_id)
     or exists (select 1 from public.discussion_posts d where d.lesson_id = p_lesson_id)
     or exists (select 1 from public.offline_downloads d where d.lesson_id = p_lesson_id)
     or exists (select 1 from public.content_reports r where r.lesson_id = p_lesson_id) then
    raise exception 'lesson still has attached content, citations, transcript, assessments or learner records'
      using errcode = 'check_violation';
  end if;

  delete from public.lessons where id = p_lesson_id;
  with ordered as (
    select l.id, row_number() over (order by l.position, l.id)::integer as next_position
      from public.lessons l
     where l.section_id = v_section_id
  )
  update public.lessons l
     set position = ordered.next_position
    from ordered
   where l.id = ordered.id and l.position <> ordered.next_position;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (public.current_user_id(), 'course.lesson_removed', 'lesson', p_lesson_id,
          jsonb_build_object('course_version_id', v_version_id,
                             'section_id', v_section_id,
                             'position', v_position,
                             'title', v_title));
  return true;
end;
$$;
revoke all on function public.remove_draft_lesson(uuid)
  from public, anon;
grant execute on function public.remove_draft_lesson(uuid)
  to authenticated;

create function public.remove_draft_section(p_section_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_version_id uuid;
  v_position integer;
  v_title text;
begin
  select s.course_version_id into v_version_id
    from public.course_sections s where s.id = p_section_id;
  if not found then return false; end if;
  perform public.require_draft_curriculum_author(v_version_id, 'remove');

  select s.position, s.title into v_position, v_title
    from public.course_sections s
   where s.id = p_section_id and s.course_version_id = v_version_id
   for update;
  if not found then return false; end if;
  if exists (select 1 from public.lessons l where l.section_id = p_section_id) then
    raise exception 'section still contains lessons'
      using errcode = 'check_violation';
  end if;

  delete from public.course_sections where id = p_section_id;
  with ordered as (
    select s.id, row_number() over (order by s.position, s.id)::integer as next_position
      from public.course_sections s
     where s.course_version_id = v_version_id
  )
  update public.course_sections s
     set position = ordered.next_position
    from ordered
   where s.id = ordered.id and s.position <> ordered.next_position;

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
  values (public.current_user_id(), 'course.section_removed', 'section', p_section_id,
          jsonb_build_object('course_version_id', v_version_id,
                             'position', v_position,
                             'title', v_title));
  return true;
end;
$$;
revoke all on function public.remove_draft_section(uuid)
  from public, anon;
grant execute on function public.remove_draft_section(uuid)
  to authenticated;

comment on function public.set_draft_section_title(uuid, text) is
  'Renames a section only in the signed-in author’s locked draft version, and audits the change.';
comment on function public.set_draft_lesson_title(uuid, text) is
  'Renames a lesson only in the signed-in author’s locked draft version, and audits the change.';
comment on function public.edit_draft_lesson_resource(uuid, text, text) is
  'Edits only the name and HTTPS URL of draft lesson content; library asset identity, kind, access and rendition eligibility are unchanged.';
comment on function public.remove_draft_lesson_resource(uuid) is
  'Removes one uncited draft resource; its library master is retained and resource positions are compacted.';
comment on function public.remove_draft_lesson(uuid) is
  'Removes only an empty draft lesson, refusing any content, citations, transcript, assessment or learner/history dependency.';
comment on function public.remove_draft_section(uuid) is
  'Removes only an empty draft section; lessons must be removed separately first.';

-- The writers above perform the same checks after locking the version and the
-- target row. These BEFORE DELETE guards are the final no-cascade barrier: a
-- direct privileged DELETE or a racing insert cannot make a parent DELETE
-- discard attached curriculum or learner records through its ON DELETE rules.
create function public.guard_curriculum_resource_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.content_source_links x where x.lesson_resource_id = old.id)
     or exists (select 1 from public.lesson_resource_positions p where p.lesson_resource_id = old.id) then
    raise exception 'lesson resource still has citations or saved learner positions'
      using errcode = 'check_violation';
  end if;
  return old;
end;
$$;
revoke all on function public.guard_curriculum_resource_delete()
  from public, anon, authenticated;
drop trigger if exists lesson_resources_90_no_dependents on public.lesson_resources;
create trigger lesson_resources_90_no_dependents
  before delete on public.lesson_resources
  for each row execute function public.guard_curriculum_resource_delete();

create function public.guard_curriculum_lesson_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.lesson_resources r where r.lesson_id = old.id)
     or exists (select 1 from public.lesson_transcripts t where t.lesson_id = old.id)
     or exists (select 1 from public.content_source_links x where x.lesson_id = old.id)
     or exists (select 1 from public.assessments a where a.lesson_id = old.id)
     or exists (select 1 from public.course_completion_requirements r where r.target_lesson_id = old.id)
     or exists (select 1 from public.lesson_progress p where p.lesson_id = old.id)
     or exists (select 1 from public.lesson_notes n where n.lesson_id = old.id)
     or exists (select 1 from public.lesson_bookmarks b where b.lesson_id = old.id)
     or exists (select 1 from public.discussion_posts d where d.lesson_id = old.id)
     or exists (select 1 from public.offline_downloads d where d.lesson_id = old.id)
     or exists (select 1 from public.content_reports r where r.lesson_id = old.id) then
    raise exception 'lesson still has attached content, citations, transcript, assessments or learner records'
      using errcode = 'check_violation';
  end if;
  return old;
end;
$$;
revoke all on function public.guard_curriculum_lesson_delete()
  from public, anon, authenticated;
drop trigger if exists lessons_90_no_dependents on public.lessons;
create trigger lessons_90_no_dependents
  before delete on public.lessons
  for each row execute function public.guard_curriculum_lesson_delete();

create function public.guard_curriculum_section_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.lessons l where l.section_id = old.id) then
    raise exception 'section still contains lessons'
      using errcode = 'check_violation';
  end if;
  return old;
end;
$$;
revoke all on function public.guard_curriculum_section_delete()
  from public, anon, authenticated;
drop trigger if exists course_sections_90_no_dependents on public.course_sections;
create trigger course_sections_90_no_dependents
  before delete on public.course_sections
  for each row execute function public.guard_curriculum_section_delete();

-- A removal and a new dependency must take the version lock in the same order.
-- Resource and transcript writers already do this. Close the same race for
-- citations, assessments and lesson-targeted completion requirements; all
-- three otherwise insert a row whose foreign key would cascade on lesson
-- deletion. The existing dependency guards stay as the final check.
create or replace function public.guard_content_source_draft()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_version uuid;
  v_status text;
begin
  if tg_table_name = 'content_sources' then
    v_version := case when tg_op = 'DELETE' then old.course_version_id
                      else new.course_version_id end;
    if tg_op = 'INSERT' and public.current_user_id() is not null
       and new.created_by is distinct from public.current_user_id() then
      raise exception 'a source must record the signed-in author who added it'
        using errcode = 'insufficient_privilege';
    end if;
  else
    select cs.course_version_id into v_version
      from public.content_sources cs
     where cs.id = case when tg_op = 'DELETE' then old.content_source_id
                        else new.content_source_id end;
  end if;

  select cv.version_status into v_status
    from public.course_versions cv
   where cv.id = v_version
   for update;
  if v_status is distinct from 'draft' then
    raise exception 'content provenance is locked with its course version; create a draft version'
      using errcode = 'check_violation';
  end if;
  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$$;

-- Assessments may be lesson-scoped. Lock their version before the existing
-- D5 state guard and before the lesson foreign key is checked.
create function public.lock_assessment_write_to_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_version uuid;
begin
  v_version := case when tg_op = 'DELETE' then old.course_version_id
                    else new.course_version_id end;
  perform 1 from public.course_versions cv where cv.id = v_version for update;
  return coalesce(new, old);
end;
$$;
revoke all on function public.lock_assessment_write_to_version()
  from public, anon, authenticated;
drop trigger if exists assessments_00_version_lock on public.assessments;
create trigger assessments_00_version_lock
  before insert or update or delete on public.assessments
  for each row execute function public.lock_assessment_write_to_version();

-- A requirement can point directly at a lesson. Take its policy's version lock
-- before validating the target so adding a requirement cannot race removal.
create or replace function public.enforce_requirement_version_match()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_policy_version uuid;
  v_target_version uuid;
begin
  select ccp.course_version_id into v_policy_version
    from public.course_completion_policies ccp
    join public.course_versions cv on cv.id = ccp.course_version_id
   where ccp.id = new.completion_policy_id
   for update of cv;

  if new.target_lesson_id is not null then
    select cs.course_version_id into v_target_version
      from public.lessons l
      join public.course_sections cs on cs.id = l.section_id
     where l.id = new.target_lesson_id;
  elsif new.target_assessment_id is not null then
    select a.course_version_id into v_target_version
      from public.assessments a where a.id = new.target_assessment_id;
  else
    return new;
  end if;

  if v_target_version is distinct from v_policy_version then
    raise exception
      'completion requirement targets content in version %, but the policy belongs to version %',
      v_target_version, v_policy_version
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;
revoke all on function public.enforce_requirement_version_match()
  from public, anon, authenticated;

-- The submit button does a helpful preflight read, but only this check is
-- atomic with the version-row lock. If a removal takes the lock first, the
-- empty version cannot be submitted; if submission takes it first, removal
-- sees a non-draft version and is refused.
create function public.require_lesson_before_course_submission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.version_status = 'draft'
     and new.version_status = 'submitted'
     and not exists (
       select 1 from public.course_sections s
       join public.lessons l on l.section_id = s.id
       where s.course_version_id = old.id
     ) then
    raise exception 'course version % has no lessons and cannot be sent for review', old.id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
revoke all on function public.require_lesson_before_course_submission()
  from public, anon, authenticated;
drop trigger if exists course_versions_00_submission_lesson_guard on public.course_versions;
create trigger course_versions_00_submission_lesson_guard
  before update of version_status on public.course_versions
  for each row execute function public.require_lesson_before_course_submission();
comment on function public.require_lesson_before_course_submission() is
  'A draft cannot be submitted for review without a lesson; checked atomically with the locked version row so a concurrent final-lesson removal cannot bypass the route preflight.';
