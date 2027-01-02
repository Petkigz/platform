-- A changed acceptance-required policy is already shown to previous accepters
-- by the in-app notice on their next opening. Queue the same notice in the
-- existing email outbox when an owner publishes the new version.
--
-- Audience: accounts that accepted any earlier version of this same policy,
-- using their current confirmed email address. Never-asked accounts remain on
-- the existing in-app waiting notice. The outbox's suppression list is still
-- authoritative; queue_message() records suppressed rows without raising.
--
-- Timing: publication. The existing RPC makes a version `in_force` in the
-- publication transaction (even when its recorded effective date is later),
-- so the email is queued in that same transaction and states the chosen date.
-- Queueing is not delivery: only the existing dispatcher/provider may send.

insert into public.message_templates
  (code, channel, purpose, subject_template, body_template, description)
values
  ('policy_change_email', 'email', 'account',
   'An AyahSpring policy you accepted has changed',
   E'Assalamu alaikum,\n\nAn AyahSpring policy you previously accepted has changed.\n\nPolicy: {{title}}\nVersion: {{version}}\nEffective date: {{effective_date}}\n\nWhat changed: {{change_note}}\n\nReview the current policy and accept the new version if asked: {{policy_url}}\n\nThis service email is about an acceptance-required policy you previously accepted.',
   'Queued on publication for confirmed email addresses that accepted an earlier version of the same acceptance-required policy. Suppression and delivery use the existing outbox.');

-- The internal implementation accepts the application-configured public origin
-- solely to form a link in the email. It does not use a request Host header.
-- With no valid configured origin, it uses the same-site policy path; normal
-- admin publication passes siteOrigin() from NEXT_PUBLIC_SITE_URL.
create function public.approve_policy_version_core(
  p_version_id  uuid,
  p_effective   date,
  p_reason      text,
  p_site_origin text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor        uuid := public.current_user_id();
  v_reason       text := btrim(coalesce(p_reason, ''));
  v_row          public.policy_versions;
  v_doc          public.policy_documents;
  v_document_id  uuid;
  v_open         integer;
  v_prev         uuid;
  v_origin       text := nullif(btrim(coalesce(p_site_origin, '')), '');
  v_port         integer;
  v_policy_url   text;
  v_recipient    record;
  v_notice_rows  integer := 0;
begin
  if v_actor is null or not public.has_role(v_actor, 'platform_admin') then
    raise exception 'policy:not_allowed'
      using errcode = 'insufficient_privilege';
  end if;
  if v_reason = '' then
    raise exception 'policy:reason_required'
      using errcode = 'check_violation';
  end if;

  -- Serialise all publication attempts for this document. This keeps two
  -- admins from publishing the same draft and queuing duplicate notices, and
  -- preserves the one-live-version rule when two different drafts are open.
  select document_id into v_document_id
    from public.policy_versions
   where id = p_version_id;
  if not found then
    raise exception 'policy:not_found'
      using errcode = 'no_data_found';
  end if;

  perform 1
    from public.policy_documents
   where id = v_document_id
   for update;
  if not found then
    raise exception 'policy:not_found'
      using errcode = 'no_data_found';
  end if;

  select * into v_row
    from public.policy_versions
   where id = p_version_id
   for update;
  if not found then
    raise exception 'policy:not_found'
      using errcode = 'no_data_found';
  end if;
  if v_row.status <> 'draft' then
    raise exception 'policy:already_decided'
      using errcode = 'check_violation';
  end if;

  v_open := public.policy_open_decisions(v_row.body);
  if v_open > 0 then
    raise exception 'policy:decisions_open'
      using errcode = 'check_violation',
            hint = format('%s owner decision(s) are still marked in the text', v_open);
  end if;

  select * into v_doc from public.policy_documents where id = v_row.document_id;

  select id into v_prev
    from public.policy_versions
   where document_id = v_row.document_id and status = 'in_force'
   limit 1
   for update;

  if v_prev is not null then
    update public.policy_versions set status = 'retired' where id = v_prev;
  end if;

  update public.policy_versions
     set status = 'in_force',
         effective_at = coalesce(p_effective, current_date),
         approved_by = v_actor,
         approved_at = now(),
         approval_reason = v_reason
   where id = p_version_id;

  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
  values (v_actor, 'policy.in_force', 'policy_version', p_version_id,
          jsonb_build_object('slug', v_doc.slug,
                             'versionNumber', v_row.version_number,
                             'replaced', v_prev,
                             'effectiveAt', coalesce(p_effective, current_date),
                             'reason', v_reason));

  -- Match changedSince(): a prior acceptance for this slug, but not an
  -- acceptance of the version just published. Requiring a confirmed address
  -- avoids sending account notices to an unverified mailbox. GROUP BY prevents
  -- multiple emails when the same account accepted several historical versions.
  if v_doc.acceptance_required then
    if v_origin is not null then
      v_port := nullif(substring(v_origin from ':([0-9]+)$'), '')::integer;
      if v_origin !~* '^https?://[a-z0-9][a-z0-9.-]*(:[0-9]{1,5})?$'
         or (v_port is not null and (v_port < 1 or v_port > 65535)) then
        v_origin := null;
      end if;
    end if;

    v_policy_url := coalesce(v_origin, '') || '/policies/' || v_doc.slug;

    for v_recipient in
      select u.email
        from public.policy_acceptances a
        join public.policy_versions prior on prior.id = a.policy_version_id
        join auth.users u on u.id = a.user_id
       where prior.document_id = v_doc.id
         and prior.status = 'retired'
         and u.email is not null
         and btrim(u.email) <> ''
         and u.email_confirmed_at is not null
       group by u.id, u.email
       order by u.email, u.id
    loop
      perform public.queue_message(
        'email',
        'policy_change_email',
        v_recipient.email,
        'account',
        jsonb_build_object(
          'slug', v_doc.slug,
          'title', v_doc.title,
          'version', v_row.version_number,
          'effective_date', coalesce(p_effective, current_date)::text,
          'change_note', v_row.change_note,
          'policy_url', v_policy_url
        )
      );
      v_notice_rows := v_notice_rows + 1;
    end loop;
  end if;

  return jsonb_build_object('status', 'in_force', 'slug', v_doc.slug,
                            'versionNumber', v_row.version_number,
                            'replaced', v_prev,
                            'emailNoticeRows', v_notice_rows);
end;
$$;

revoke all on function public.approve_policy_version_core(uuid, date, text, text)
  from public, anon, authenticated, service_role;

-- Keep the established three-argument publication RPC for non-web callers.
-- It shares the same database checks and queues to the path-only fallback.
create or replace function public.approve_policy_version(
  p_version_id uuid,
  p_effective  date,
  p_reason     text
)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select public.approve_policy_version_core(p_version_id, p_effective, p_reason, null);
$$;

-- The admin editor passes the validated configured public origin so the email
-- contains a navigable URL. It still uses the same owner check and transaction.
create function public.approve_policy_version_with_origin(
  p_version_id  uuid,
  p_effective   date,
  p_reason      text,
  p_site_origin text
)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select public.approve_policy_version_core(p_version_id, p_effective, p_reason, p_site_origin);
$$;

revoke all on function public.approve_policy_version(uuid, date, text) from public, anon;
revoke all on function public.approve_policy_version_with_origin(uuid, date, text, text) from public, anon;
grant execute on function public.approve_policy_version(uuid, date, text) to authenticated;
grant execute on function public.approve_policy_version_with_origin(uuid, date, text, text) to authenticated;

comment on function public.approve_policy_version(uuid, date, text) is
  'Put a complete draft in force. Queues a service email for confirmed accounts that accepted an earlier version of an acceptance-required policy; the outbox, not this function, sends it.';
comment on function public.approve_policy_version_with_origin(uuid, date, text, text) is
  'The policy editor publication RPC. The configured HTTP(S) origin is used only to form the policy link; recipient checks, suppression and queueing are shared with approve_policy_version().';
