-- Coursework hand-ins must be scanned before any participant receives a file
-- URL. The application server is the only writer: it downloads the exact object,
-- verifies its SHA-256 against the pre-upload declaration, tests the local ClamAV
-- endpoint, and passes the measured receipt to these RPCs. This migration does
-- not configure a scanner, R2, a worker, or a feature flag.

create table public.coursework_upload_scan_results (
  id bigint generated always as identity primary key,
  asset_id uuid not null references public.media_assets(id) on delete cascade,
  storage_backend text not null check (storage_backend = 'r2'),
  master_bucket text not null check (length(trim(master_bucket)) > 0),
  master_key text not null check (length(trim(master_key)) > 0),
  declared_checksum text not null check (declared_checksum ~ '^[a-f0-9]{64}$'),
  scanned_sha256 text not null check (scanned_sha256 ~ '^[a-f0-9]{64}$'),
  scanned_bytes bigint not null check (scanned_bytes > 0 and scanned_bytes <= 26214400),
  outcome text not null check (outcome in ('clean', 'infected', 'integrity_mismatch')),
  scanner text not null check (scanner = 'clamd-instream'),
  scanned_at timestamptz not null default clock_timestamp(),
  check (
    outcome = 'infected'
    or (outcome = 'clean' and scanned_sha256 = declared_checksum)
    or (outcome = 'integrity_mismatch' and scanned_sha256 <> declared_checksum)
  )
);

create index coursework_upload_scan_results_latest_idx
  on public.coursework_upload_scan_results(asset_id, id desc);

alter table public.coursework_upload_scan_results enable row level security;
revoke all on public.coursework_upload_scan_results from public, anon, authenticated, service_role;
revoke all on sequence public.coursework_upload_scan_results_id_seq from public, anon, authenticated, service_role;
create trigger coursework_upload_scan_results_append_only
  before update or delete on public.coursework_upload_scan_results
  for each row execute function public.reject_event_mutation();

comment on table public.coursework_upload_scan_results is
  'Private append-only ClamAV scan receipts for coursework uploads. A clean receipt binds the exact SHA-256, byte size, bucket and object key; it is not a guarantee that a file is harmless or signatures are current.';

create function public.coursework_upload_scan_is_clean(p_asset_id uuid)
returns boolean language sql stable security definer set search_path = public, pg_catalog as $$
  with latest as (
    select r.*
      from public.coursework_upload_scan_results r
     where r.asset_id = p_asset_id
     order by r.id desc
     limit 1
  )
  select p_asset_id is not null and exists (
    select 1
      from public.media_assets ma
      join latest r on r.asset_id = ma.id
     where ma.id = p_asset_id
       and ma.purpose = 'coursework'
       and ma.storage_backend = r.storage_backend
       and ma.master_bucket = r.master_bucket
       and ma.master_key = r.master_key
       and ma.byte_size = r.scanned_bytes
       and ma.checksum = r.declared_checksum
       and ma.checksum = r.scanned_sha256
       and r.outcome = 'clean'
  );
$$;
revoke all on function public.coursework_upload_scan_is_clean(uuid) from public, anon, authenticated, service_role;
comment on function public.coursework_upload_scan_is_clean(uuid) is
  'True only when the latest append-only receipt is clean and still matches the coursework asset’s current bucket, key, declared checksum and byte size.';

-- Recheck the current authenticated uploader and submission before the server
-- spends bandwidth fetching a private file. This RPC returns coordinates only
-- to the service-role server; it does not create a storage URL.
create function public.coursework_upload_scan_target_from_server(p_actor uuid, p_asset_id uuid)
returns table (
  asset_id uuid,
  storage_backend text,
  master_bucket text,
  master_key text,
  declared_bytes bigint,
  checksum text,
  status text
)
language plpgsql security definer set search_path = public, pg_catalog as $$
declare
  v_claims text := current_setting('request.jwt.claims', true);
  v_asset public.media_assets;
  v_submission uuid;
  v_declared uuid;
  v_learner uuid;
  v_submission_status text;
  v_assignment_status text;
begin
  if p_actor is null or p_asset_id is null then
    raise exception 'the upload cannot be checked' using errcode = 'insufficient_privilege';
  end if;

  perform set_config('request.jwt.claims', jsonb_build_object('sub', p_actor, 'role', 'authenticated')::text, true);
  if not public.coursework_active_actor() then
    raise exception 'the upload cannot be checked' using errcode = 'insufficient_privilege';
  end if;

  select ma.* into v_asset
    from public.media_assets ma
   where ma.id = p_asset_id
   for share;
  if not found or v_asset.purpose <> 'coursework'
     or v_asset.uploaded_by is distinct from p_actor
     or v_asset.status not in ('pending', 'available')
     or v_asset.deleted_at is not null or v_asset.purged_at is not null then
    raise exception 'this upload is not available for confirmation' using errcode = 'insufficient_privilege';
  end if;

  select d.submission_id, d.declared_by, s.learner_profile_id, s.status, a.status
    into v_submission, v_declared, v_learner, v_submission_status, v_assignment_status
    from public.coursework_upload_declarations d
    join public.assignment_submissions s on s.id = d.submission_id
    join public.course_assignments a on a.id = s.assignment_id and a.deleted_at is null
   where d.asset_id = p_asset_id
   for share of d, s, a;
  if not found or v_declared is distinct from p_actor
     or not public.coursework_hand_in_authorized(v_learner) then
    raise exception 'this upload is not available for confirmation' using errcode = 'insufficient_privilege';
  end if;

  if v_asset.status = 'pending' and (v_submission_status <> 'draft' or v_assignment_status <> 'open') then
    raise exception 'files can only be sent to an open draft' using errcode = 'check_violation';
  end if;
  if v_asset.status = 'available' and not exists (
    select 1 from public.assignment_submission_assets asa
     where asa.media_asset_id = p_asset_id and asa.submission_id = v_submission
  ) then
    raise exception 'this upload is not available for confirmation' using errcode = 'check_violation';
  end if;

  perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
  return query select v_asset.id, v_asset.storage_backend, v_asset.master_bucket,
                       v_asset.master_key, v_asset.byte_size, v_asset.checksum, v_asset.status;
end;
$$;
revoke all on function public.coursework_upload_scan_target_from_server(uuid, uuid) from public, anon, authenticated;
grant execute on function public.coursework_upload_scan_target_from_server(uuid, uuid) to service_role;
comment on function public.coursework_upload_scan_target_from_server(uuid, uuid) is
  'Service-role-only preflight for scanning an uploader’s pending coursework file or an idempotent attached retry. Returns only server-side object coordinates and declared facts after rechecking account, guardian and draft authority.';

-- Remove the former size-only server door. No authenticated role or service-role
-- caller may confirm coursework through the old five-argument function.
drop function public.confirm_coursework_upload_from_server(uuid, uuid, text, text, bigint);

create function public.confirm_coursework_upload_from_server(
  p_actor uuid,
  p_asset_id uuid,
  p_bucket text,
  p_key text,
  p_bytes bigint,
  p_scanned_sha256 text
)
returns uuid language plpgsql security definer set search_path = public, pg_catalog as $$
declare
  v_claims text := current_setting('request.jwt.claims', true);
  v_asset public.media_assets;
  v_result uuid;
begin
  if p_actor is null or p_asset_id is null or p_scanned_sha256 is null
     or p_scanned_sha256 !~ '^[a-f0-9]{64}$' then
    raise exception 'the scan result could not be verified' using errcode = 'check_violation';
  end if;

  perform set_config('request.jwt.claims', jsonb_build_object('sub', p_actor, 'role', 'authenticated')::text, true);
  select ma.* into v_asset from public.media_assets ma where ma.id = p_asset_id for update;
  if not found then
    raise exception 'the upload record or scanned bytes changed; check it again' using errcode = 'check_violation';
  end if;
  if v_asset.purpose <> 'coursework' then
    raise exception 'that file was not handed in as coursework' using errcode = 'check_violation';
  end if;
  if v_asset.uploaded_by is distinct from p_actor then
    raise exception 'only the uploader can confirm this file' using errcode = 'insufficient_privilege';
  end if;
  if v_asset.status = 'quarantined' then
    raise exception 'this file is held for review and cannot be confirmed' using errcode = 'check_violation';
  end if;
  if v_asset.storage_backend <> 'r2'
     or v_asset.master_bucket is distinct from p_bucket
     or v_asset.master_key is distinct from p_key
     or v_asset.byte_size is distinct from p_bytes
     or v_asset.checksum is distinct from p_scanned_sha256
     or v_asset.status not in ('pending', 'available')
     or v_asset.deleted_at is not null or v_asset.purged_at is not null then
    raise exception 'the upload record or scanned bytes changed; check it again' using errcode = 'check_violation';
  end if;

  insert into public.coursework_upload_scan_results (
    asset_id, storage_backend, master_bucket, master_key,
    declared_checksum, scanned_sha256, scanned_bytes, outcome, scanner
  ) values (
    v_asset.id, v_asset.storage_backend, v_asset.master_bucket, v_asset.master_key,
    v_asset.checksum, p_scanned_sha256, p_bytes, 'clean', 'clamd-instream'
  );

  -- This existing transition rechecks the uploader/guardian and draft state,
  -- attaches the file in the same transaction, and is intentionally inaccessible
  -- to API roles. Any refusal rolls the scan receipt back with it.
  v_result := public.confirm_coursework_upload(p_asset_id);
  perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
  return v_result;
end;
$$;
revoke all on function public.confirm_coursework_upload_from_server(uuid, uuid, text, text, bigint, text) from public, anon, authenticated;
grant execute on function public.confirm_coursework_upload_from_server(uuid, uuid, text, text, bigint, text) to service_role;
comment on function public.confirm_coursework_upload_from_server(uuid, uuid, text, text, bigint, text) is
  'Service-role-only clean-scan confirmation. Rechecks the exact object identity and caller, records the measured hash/size, then invokes the existing atomic coursework attachment transition. A matching hash is not a safety guarantee.';

create function public.quarantine_coursework_upload_from_server(
  p_actor uuid,
  p_asset_id uuid,
  p_bucket text,
  p_key text,
  p_bytes bigint,
  p_scanned_sha256 text,
  p_outcome text
)
returns boolean language plpgsql security definer set search_path = public, pg_catalog as $$
declare
  v_claims text := current_setting('request.jwt.claims', true);
  v_asset public.media_assets;
  v_submission uuid;
  v_declared uuid;
  v_learner uuid;
  v_submission_status text;
  v_assignment_status text;
  v_scan_id bigint;
  v_reason text;
  v_transition text := current_setting('app.media_status_transition', true);
begin
  if p_actor is null or p_asset_id is null or p_bytes is null
     or p_bytes < 1 or p_bytes > 26214400
     or p_outcome is null or p_outcome not in ('infected', 'integrity_mismatch')
     or p_scanned_sha256 is null or p_scanned_sha256 !~ '^[a-f0-9]{64}$' then
    raise exception 'the scan result could not be recorded' using errcode = 'check_violation';
  end if;

  perform set_config('request.jwt.claims', jsonb_build_object('sub', p_actor, 'role', 'authenticated')::text, true);
  select ma.* into v_asset from public.media_assets ma where ma.id = p_asset_id for update;
  if not found or v_asset.purpose <> 'coursework'
     or v_asset.storage_backend <> 'r2'
     or v_asset.master_bucket is distinct from p_bucket
     or v_asset.master_key is distinct from p_key
     or v_asset.byte_size is distinct from p_bytes
     or v_asset.uploaded_by is distinct from p_actor
     or v_asset.status not in ('pending', 'available')
     or v_asset.deleted_at is not null or v_asset.purged_at is not null then
    raise exception 'the upload record or scanned bytes changed; check it again' using errcode = 'check_violation';
  end if;
  if (p_outcome = 'integrity_mismatch' and v_asset.checksum = p_scanned_sha256)
     or (p_outcome = 'infected' and p_scanned_sha256 is null) then
    raise exception 'the scan result could not be recorded' using errcode = 'check_violation';
  end if;

  select d.submission_id, d.declared_by, s.learner_profile_id, s.status, a.status
    into v_submission, v_declared, v_learner, v_submission_status, v_assignment_status
    from public.coursework_upload_declarations d
    join public.assignment_submissions s on s.id = d.submission_id
    join public.course_assignments a on a.id = s.assignment_id and a.deleted_at is null
   where d.asset_id = p_asset_id
   for share of d, s, a;
  if not found or v_declared is distinct from p_actor
     or not public.coursework_hand_in_authorized(v_learner)
     or (v_asset.status = 'pending' and (v_submission_status <> 'draft' or v_assignment_status <> 'open')) then
    raise exception 'the upload is not available for this account' using errcode = 'insufficient_privilege';
  end if;

  insert into public.coursework_upload_scan_results (
    asset_id, storage_backend, master_bucket, master_key,
    declared_checksum, scanned_sha256, scanned_bytes, outcome, scanner
  ) values (
    v_asset.id, v_asset.storage_backend, v_asset.master_bucket, v_asset.master_key,
    v_asset.checksum, p_scanned_sha256, p_bytes, p_outcome, 'clamd-instream'
  ) returning id into v_scan_id;

  v_reason := case p_outcome
    when 'infected' then 'Automated malware scan flagged this upload; held for manual review.'
    else 'The scanned bytes did not match the declared file checksum; held for manual review.'
  end;

  perform set_config('app.media_status_transition', 'on', true);
  update public.media_assets set status = 'quarantined'
   where id = p_asset_id and status in ('pending', 'available');
  perform set_config('app.media_status_transition', coalesce(v_transition, ''), true);

  insert into public.governance_audit_events(actor, action, target_type, target_id, detail)
    values (null, 'media.upload_quarantined', 'media_asset', p_asset_id,
      jsonb_build_object('reason', v_reason, 'scan_result_id', v_scan_id, 'scan_outcome', p_outcome));

  perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
  return true;
end;
$$;
revoke all on function public.quarantine_coursework_upload_from_server(uuid, uuid, text, text, bigint, text, text) from public, anon, authenticated;
grant execute on function public.quarantine_coursework_upload_from_server(uuid, uuid, text, text, bigint, text, text) to service_role;
comment on function public.quarantine_coursework_upload_from_server(uuid, uuid, text, text, bigint, text, text) is
  'Service-role-only path for recording infected or integrity-mismatched coursework scans and moving the file into the existing owner-only quarantine queue. It never releases the file or creates an attachment.';

-- Hold every normal coursework reader behind the latest clean receipt. The
-- named safeguarding owner keeps the existing private incident-review access;
-- quarantine state still blocks learners, guardians and course staff. This also
-- makes legacy unscanned files fail closed for non-owner byte access.
create or replace function public.may_read_coursework_master(p_asset_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  with contexts as (
    select d.submission_id from public.coursework_upload_declarations d where d.asset_id = p_asset_id
    union
    select a.submission_id from public.assignment_submission_assets a where a.media_asset_id = p_asset_id
    union
    select r.submission_id from public.assignment_submission_revisions r
     where r.asset_ids @> jsonb_build_array(p_asset_id::text)
  )
  select public.coursework_active_actor() and (
    (public.has_role(public.current_user_id(), 'platform_admin') and exists (
      select 1 from public.safeguarding_owner so
       where so.singleton and so.owner_user_id = public.current_user_id()
    ))
    or (
      (select count(*) from contexts) = 1
      and exists (select 1 from public.media_assets held
                   where held.id = p_asset_id and held.status <> 'quarantined')
      and public.coursework_upload_scan_is_clean(p_asset_id)
      and exists (
        select 1 from contexts c
        join public.assignment_submissions s on s.id = c.submission_id
        join public.learner_profiles lp on lp.id = s.learner_profile_id
        join public.course_assignments ca on ca.id = s.assignment_id
        join public.media_assets ma on ma.id = p_asset_id
        where (
          lp.linked_user_id = public.current_user_id()
          or exists (
            select 1 from public.guardian_relationships gr
             where gr.learner_profile_id = lp.id
               and gr.guardian_user_id = public.current_user_id()
               and gr.status = 'active' and gr.deleted_at is null
               and gr.verified_at is not null and gr.verified_at <= now() and gr.can_view_progress
               and gr.consent_expires_at is not null and gr.consent_expires_at > now()
          )
          or (
            ca.created_by = public.current_user_id() and ma.status = 'available'
            and (exists (select 1 from public.assignment_submission_assets asa
                          where asa.media_asset_id = ma.id and asa.submission_id = s.id)
                 or exists (select 1 from public.assignment_submission_revisions r
                             where r.submission_id = s.id and r.asset_ids @> jsonb_build_array(ma.id::text)))
          )
        )
      )
    )
  );
$$;
comment on function public.may_read_coursework_master(uuid) is
  'Normal learner, verified guardian and assignment-author access requires a latest clean scan receipt bound to the current object key, bucket, SHA-256 and size. The named safeguarding owner retains the existing private review exception. Quarantined files remain unavailable to normal readers.';
