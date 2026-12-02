-- Attach a verified library asset to a draft lesson, alongside the existing
-- external-URL writer. The version row is the serialization point shared by
-- resource appends, course-content reordering and the transition to publication.
--
-- Eligibility is a database rule, not a filter in the picker. A lesson resource
-- may use only a currently available library-delivery asset with a confirmed,
-- type-matched rendition, and a teacher may attach only a file they can read
-- (their own or one visible to platform staff). Coursework, pending, quarantined,
-- withdrawn and another teacher's private assets all fail closed. The learner
-- reads only available renditions, and no transcode worker is deployed to make
-- a missing rendition later.

-- ---------------------------------------------------------------------------
-- Resource inserts share one lock before a position is chosen
-- ---------------------------------------------------------------------------

create or replace function public.lock_resource_of_locked_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lesson  uuid;
  v_version uuid;
  v_status  text;
begin
  if public.version_lock_active() then
    return coalesce(new, old);
  end if;

  v_lesson := case when tg_op = 'DELETE' then old.lesson_id
                   else new.lesson_id end;

  if tg_op = 'INSERT' then
    -- A new row has no child-row lock yet, so taking the parent lock here keeps
    -- the lock order version -> asset used by the library guard below. The two
    -- resource writers also take this lock before reading max(position).
    select cs.course_version_id, cv.version_status
      into v_version, v_status
      from public.lessons l
      join public.course_sections cs on cs.id = l.section_id
      join public.course_versions cv on cv.id = cs.course_version_id
     where l.id = v_lesson
     for update of cv;
  else
    select cs.course_version_id, cv.version_status
      into v_version, v_status
      from public.lessons l
      join public.course_sections cs on cs.id = l.section_id
      join public.course_versions cv on cv.id = cs.course_version_id
     where l.id = v_lesson;
  end if;

  if v_status is null or v_status = 'draft' then
    return coalesce(new, old);
  end if;

  raise exception
    'cannot modify lesson resources of course version %, which is % and therefore locked (D5)',
    v_version, v_status
    using errcode = 'insufficient_privilege';
end;
$$;
revoke all on function public.lock_resource_of_locked_version() from public, anon, authenticated;

-- PostgreSQL orders same-event triggers by name. This must run before
-- lesson_resources_library_only(), which locks the media row.
drop trigger if exists lesson_resources_lock on public.lesson_resources;
create trigger lesson_resources_00_lock
  before insert or update or delete on public.lesson_resources
  for each row execute function public.lock_resource_of_locked_version();

-- A direct INSERT must not be a way around the writer's asset checks. The
-- application picker is narrower still: it shows available audio/video assets,
-- the only media kinds the learner page can currently deliver.
create or replace function public.lesson_resource_library_only()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status      text;
  v_purpose     text;
  v_deleted_at  timestamptz;
  v_purged_at   timestamptz;
  v_uploaded_by uuid;
  v_mime_type   text;
  v_actor       uuid := public.current_user_id();
begin
  if new.media_asset_id is null then
    return new;
  end if;

  select ma.status, ma.purpose, ma.deleted_at, ma.purged_at,
         ma.uploaded_by, lower(trim(ma.mime_type))
    into v_status, v_purpose, v_deleted_at, v_purged_at,
         v_uploaded_by, v_mime_type
    from public.media_assets ma
   where ma.id = new.media_asset_id
   for update;

  if not found then
    raise exception 'media asset is not available for lesson use'
      using errcode = 'P0002';
  end if;

  -- Keep the existing distinction for the more serious cross-purpose case:
  -- coursework must never become lesson media, even if someone guessed its id.
  if v_purpose = 'coursework' or not public.is_library_delivery_asset(new.media_asset_id) then
    raise exception
      'a file handed in as coursework cannot be taught from; upload it to the media library instead'
      using errcode = 'check_violation';
  end if;

  -- Match the picker and attachment RPC. A media-backed lesson resource is
  -- currently playable only as audio or video; other labels would make the
  -- learner renderer take a path with no supported media rendition.
  if v_status is distinct from 'available'
     or v_deleted_at is not null
     or v_purged_at is not null
     or v_purpose is distinct from 'library'
     or new.resource_type not in ('video','audio')
     or (new.resource_type = 'video' and v_mime_type not like 'video/%')
     or (new.resource_type = 'audio' and v_mime_type not like 'audio/%') then
    raise exception 'media asset is not available for lesson use'
      using errcode = 'P0002';
  end if;

  -- A service-role/database maintenance write has no end-user id. For an
  -- authenticated caller, mirror media_assets_read: the uploader or privileged
  -- staff only. An ordinary teacher cannot attach a guessed UUID from another
  -- teacher's private library.
  if v_actor is not null and v_uploaded_by is distinct from v_actor
     and not public.is_privileged(v_actor) then
    raise exception 'media asset is not available for lesson use'
      using errcode = 'P0002';
  end if;

  -- The learner reads only available renditions. Match the current player path:
  -- video needs a playable picture profile and height, audio needs its audio
  -- profile, and neither can be rescued by a poster or manifest.
  if not exists (
    select 1 from public.media_renditions mr
     where mr.asset_id = new.media_asset_id
       and mr.status = 'available'
       and lower(trim(mr.mime_type)) like case
         when new.resource_type = 'video' then 'video/%'
         else 'audio/%'
       end
       and (
         (new.resource_type = 'video'
          and mr.profile in ('1080p','720p','480p','360p')
          and mr.height is not null)
         or (new.resource_type = 'audio' and mr.profile = 'audio')
       )
  ) then
    raise exception 'media asset is not available for lesson use'
      using errcode = 'P0002';
  end if;

  return new;
end;
$$;

-- The earlier guard listened only for a changed media_asset_id. Recreate it so
-- a direct UPDATE cannot relabel an attached video as a document (or vice versa).
drop trigger if exists lesson_resources_library_only on public.lesson_resources;
create trigger lesson_resources_library_only
  before insert or update of media_asset_id, resource_type on public.lesson_resources
  for each row execute function public.lesson_resource_library_only();

-- ---------------------------------------------------------------------------
-- The existing URL writer takes the same version lock before choosing a place
-- ---------------------------------------------------------------------------

create or replace function public.add_lesson_resource(
  p_lesson_id      uuid,
  p_resource_type  text,
  p_external_url   text,
  p_display_name   text,
  p_access         text default 'enrolled'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor    uuid;
  v_version  uuid;
  v_position integer;
  v_id       uuid;
begin
  v_actor := public.current_user_id();

  if v_actor is null then
    raise exception 'sign in to add lesson content'
      using errcode = 'insufficient_privilege';
  end if;

  if coalesce(trim(p_display_name), '') = '' then
    raise exception 'lesson content needs a name learners will see'
      using errcode = 'invalid_parameter_value';
  end if;

  select cs.course_version_id into v_version
    from public.lessons l
    join public.course_sections cs on cs.id = l.section_id
   where l.id = p_lesson_id;

  if v_version is null then
    raise exception 'lesson % not found', p_lesson_id
      using errcode = 'no_data_found';
  end if;

  -- Serialize this position read with library attachment and reordering.
  perform 1 from public.course_versions cv where cv.id = v_version for update;
  if not found then
    raise exception 'lesson % not found', p_lesson_id
      using errcode = 'no_data_found';
  end if;

  -- Authorship, not readability.
  if not public.can_author_version(v_version) then
    raise exception 'only the author may add content to this lesson'
      using errcode = 'insufficient_privilege';
  end if;

  if p_resource_type not in ('video','audio','document','worksheet','link','quiz','other') then
    raise exception 'unsupported resource type: %', p_resource_type
      using errcode = 'invalid_parameter_value';
  end if;

  if p_access not in ('public_preview','enrolled','guardian','restricted') then
    raise exception 'unsupported access classification: %', p_access
      using errcode = 'invalid_parameter_value';
  end if;

  if coalesce(trim(p_external_url), '') = '' then
    raise exception
      'lesson content needs an HTTPS URL'
      using errcode = 'invalid_parameter_value';
  end if;

  if p_external_url not like 'https://%' then
    raise exception
      'lesson content must be served over https, got %', left(p_external_url, 40)
      using errcode = 'invalid_parameter_value';
  end if;

  select coalesce(max(position), 0) + 1 into v_position
    from public.lesson_resources
   where lesson_id = p_lesson_id;

  insert into public.lesson_resources
    (lesson_id, resource_type, external_url, display_name, position, access_classification)
  values
    (p_lesson_id, p_resource_type, trim(p_external_url), trim(p_display_name),
     v_position, p_access)
  returning id into v_id;

  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
  values (v_actor, 'lesson.resource_added', 'lesson', p_lesson_id,
          jsonb_build_object('resource_type', p_resource_type,
                             'access', p_access,
                             'position', v_position));

  return v_id;
end;
$$;

revoke all on function public.add_lesson_resource(uuid, text, text, text, text) from public;
grant execute on function public.add_lesson_resource(uuid, text, text, text, text) to authenticated;
comment on function public.add_lesson_resource(uuid, text, text, text, text) is
  'Appends an HTTPS URL resource to a draft lesson. Author or privileged only; serializes resource positions on the course-version row.';

-- ---------------------------------------------------------------------------
-- A safe, picker-ready list. It returns names and MIME categories, never object
-- coordinates, and exposes no other teacher's private uploads.
-- ---------------------------------------------------------------------------

create function public.list_attachable_lesson_media()
returns table (
  asset_id uuid,
  display_name text,
  mime_type text
)
language sql
stable
security definer
set search_path = public
as $$
  select ma.id,
         coalesce(nullif(trim(ma.display_name), ''), ma.mime_type),
         lower(trim(ma.mime_type))
    from public.media_assets ma
   where public.current_user_id() is not null
     and (ma.uploaded_by = public.current_user_id()
          or public.is_privileged(public.current_user_id()))
     and ma.status = 'available'
     and ma.deleted_at is null
     and ma.purged_at is null
     and public.is_library_delivery_asset(ma.id)
     -- A verified master with no matching playable copy cannot be served today.
     -- The worker is not deployed, so listing such a file as attachable would
     -- invite a teacher to publish a lesson that stays in "preparing" forever.
     and (
       (lower(trim(ma.mime_type)) like 'video/%' and exists (
         select 1 from public.media_renditions mr
          where mr.asset_id = ma.id
            and mr.status = 'available'
            and mr.profile in ('1080p','720p','480p','360p')
            and mr.height is not null
            and lower(trim(mr.mime_type)) like 'video/%'
       ))
       or (lower(trim(ma.mime_type)) like 'audio/%' and exists (
         select 1 from public.media_renditions mr
          where mr.asset_id = ma.id
            and mr.status = 'available'
            and mr.profile = 'audio'
            and lower(trim(mr.mime_type)) like 'audio/%'
       ))
     )
   order by ma.created_at desc, ma.id desc;
$$;
revoke all on function public.list_attachable_lesson_media() from public, anon;
grant execute on function public.list_attachable_lesson_media() to authenticated;
comment on function public.list_attachable_lesson_media() is
  'The caller-visible, available audio and video library files a curriculum picker can offer. Names and MIME types only; no bucket or object key.';

-- ---------------------------------------------------------------------------
-- Attach one such asset and append it atomically with URL resources.
-- ---------------------------------------------------------------------------

create function public.attach_lesson_media_asset(
  p_lesson_id      uuid,
  p_asset_id       uuid,
  p_resource_type  text,
  p_display_name   text,
  p_access         text default 'enrolled'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor        uuid := public.current_user_id();
  v_version      uuid;
  v_position     integer;
  v_id           uuid;
  v_status       text;
  v_deleted_at   timestamptz;
  v_purged_at    timestamptz;
  v_purpose      text;
  v_uploaded_by  uuid;
  v_mime_type    text;
begin
  if v_actor is null then
    raise exception 'sign in to add lesson content'
      using errcode = 'insufficient_privilege';
  end if;

  if coalesce(trim(p_display_name), '') = '' then
    raise exception 'lesson content needs a name learners will see'
      using errcode = 'invalid_parameter_value';
  end if;

  select cs.course_version_id into v_version
    from public.lessons l
    join public.course_sections cs on cs.id = l.section_id
   where l.id = p_lesson_id;

  if v_version is null then
    raise exception 'lesson % not found', p_lesson_id
      using errcode = 'no_data_found';
  end if;

  -- This is the shared serialization point: a concurrent URL append, media
  -- append, reorder or status transition must finish before the next position
  -- is read or the draft can change state.
  select cv.version_status into v_status
    from public.course_versions cv
   where cv.id = v_version
   for update;
  if not found then
    raise exception 'lesson % not found', p_lesson_id
      using errcode = 'no_data_found';
  end if;

  if not public.can_author_version(v_version) then
    raise exception 'only the author may add content to this lesson'
      using errcode = 'insufficient_privilege';
  end if;

  if v_status <> 'draft' then
    raise exception
      'cannot modify lesson resources of course version %, which is % and therefore locked (D5)',
      v_version, v_status
      using errcode = 'insufficient_privilege';
  end if;

  if p_resource_type is null or p_resource_type not in ('video','audio') then
    raise exception 'unsupported resource type: %', p_resource_type
      using errcode = 'invalid_parameter_value';
  end if;

  if p_access is null or p_access not in ('public_preview','enrolled','guardian','restricted') then
    raise exception 'unsupported access classification: %', p_access
      using errcode = 'invalid_parameter_value';
  end if;

  -- Lock and validate the master in the same transaction as the attachment.
  -- The predicate is deliberately no more revealing than an unknown UUID.
  select ma.status, ma.deleted_at, ma.purged_at, ma.purpose, ma.uploaded_by, lower(trim(ma.mime_type))
    into v_status, v_deleted_at, v_purged_at, v_purpose, v_uploaded_by, v_mime_type
    from public.media_assets ma
   where ma.id = p_asset_id
   for update;

  if not found
     or v_status is distinct from 'available'
     or v_deleted_at is not null
     or v_purged_at is not null
     or v_purpose is distinct from 'library'
     or not public.is_library_delivery_asset(p_asset_id)
     or (v_uploaded_by is distinct from v_actor and not public.is_privileged(v_actor)) then
    raise exception 'media asset is not available for lesson use'
      using errcode = 'P0002';
  end if;

  if (p_resource_type = 'video' and v_mime_type not like 'video/%')
     or (p_resource_type = 'audio' and v_mime_type not like 'audio/%') then
    raise exception 'media asset is not available for lesson use'
      using errcode = 'P0002';
  end if;

  -- Match the list to the learner's current player path. The master row is
  -- locked above against quarantine/deletion; only a confirmed rendition of
  -- the correct kind counts as ready. A poster, manifest, pending encode or
  -- audio-only copy cannot stand in for a video resource (and vice versa).
  if not exists (
    select 1 from public.media_renditions mr
     where mr.asset_id = p_asset_id
       and mr.status = 'available'
       and lower(trim(mr.mime_type)) like case
         when p_resource_type = 'video' then 'video/%'
         else 'audio/%'
       end
       and (
         (p_resource_type = 'video'
          and mr.profile in ('1080p','720p','480p','360p')
          and mr.height is not null)
         or (p_resource_type = 'audio' and mr.profile = 'audio')
       )
  ) then
    raise exception 'media asset is not available for lesson use'
      using errcode = 'P0002';
  end if;

  select coalesce(max(position), 0) + 1 into v_position
    from public.lesson_resources
   where lesson_id = p_lesson_id;

  insert into public.lesson_resources
    (lesson_id, resource_type, media_asset_id, display_name, position, access_classification)
  values
    (p_lesson_id, p_resource_type, p_asset_id, trim(p_display_name), v_position, p_access)
  returning id into v_id;

  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
  values (v_actor, 'lesson.resource_added', 'lesson', p_lesson_id,
          jsonb_build_object('resource_type', p_resource_type,
                             'media_asset_id', p_asset_id,
                             'access', p_access,
                             'position', v_position));

  return v_id;
end;
$$;

revoke all on function public.attach_lesson_media_asset(uuid, uuid, text, text, text) from public, anon;
grant execute on function public.attach_lesson_media_asset(uuid, uuid, text, text, text) to authenticated;
comment on function public.attach_lesson_media_asset(uuid, uuid, text, text, text) is
  'Attaches an available, caller-visible library audio/video asset to an authored draft lesson and appends it under the course-version lock. Coursework and unavailable assets are refused; the event is audited.';
