-- A person can save a phone number and separately opt in to renewal phone
-- prompts. Those are private personal data, not authentication credentials, and
-- both must travel with the one copy returned by export_my_data(). The consent
-- row has no phone number; export its time and wording version, never a mandate
-- reference, payment credential or provider token.
--
-- This is the active wrapper from 20261281156000, extended at its final
-- definition rather than editing an older base export that later migrations
-- replace. The existing format version and lists are unchanged; contact fields
-- are additive and the restore path continues to ignore non-restorable data.

create or replace function public.export_my_data()
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  v_actor uuid := public.current_user_id();
  v_status text;
  v_deleted timestamptz;
  v_result jsonb;
  v_positions jsonb;
  v_contact jsonb;
  v_prompt_consent jsonb;
  v_count bigint;
  v_cap constant integer := 1000;
begin
  if v_actor is null then return public.export_my_data_before_closed_boundary(); end if;
  select account_status, deleted_at into v_status, v_deleted
    from public.user_profiles where user_id=v_actor for update;
  if not found then raise exception 'support:account_closed_or_missing' using errcode='insufficient_privilege'; end if;
  v_result := public.export_my_data_before_closed_boundary();
  if v_status='closed' or v_deleted is not null then
    v_result := jsonb_set(v_result,'{support}','[]'::jsonb);
    v_result := jsonb_set(v_result,'{notIncluded}',coalesce(v_result->'notIncluded','[]'::jsonb) ||
      jsonb_build_array(jsonb_build_object('what','Support cases after account closure',
        'why','Support case content is not available to a closed session; contact privacy@ayahspring.com about a data request.')));
    v_result := jsonb_set(v_result,'{meta,note}',to_jsonb(
      'Support case content is omitted after account closure. ' ||
      case when v_result#>>'{meta,note}'='Every list is complete.' then 'Other returned lists are complete.'
           else coalesce(v_result#>>'{meta,note}','') end));
  end if;

  -- Count and list share one statement snapshot. Tie-break on immutable IDs,
  -- so the limit is deterministic even when timestamps coincide. Neither
  -- learning entitlement nor current pin is required to export retained data.
  with eligible as materialized (
    select rp.lesson_progress_id, rp.lesson_resource_id, rp.seconds, rp.updated_at,
      lp.display_name as learner, c.title as course, l.title as lesson, r.display_name as recording,
      ce.id as enrolment_id, l.id as lesson_id
    from public.lesson_resource_positions rp
    join public.lesson_progress p on p.id=rp.lesson_progress_id
    join public.course_enrolments ce on ce.id=p.course_enrolment_id
    join public.learner_profiles lp on lp.id=ce.learner_profile_id
    join public.courses c on c.id=ce.course_id
    join public.lessons l on l.id=p.lesson_id
    join public.lesson_resources r on r.id=rp.lesson_resource_id and r.lesson_id=l.id
    where public.can_export_learner(lp.id)
  ), numbered as (
    select *, row_number() over (order by updated_at, lesson_progress_id, lesson_resource_id) as rn
    from eligible
  )
  select count(*), coalesce(jsonb_agg(jsonb_build_object(
    'learner', learner, 'course', course, 'lesson', lesson, 'recording', recording,
    'enrolmentId', enrolment_id, 'lessonId', lesson_id, 'resourceId', lesson_resource_id,
    'seconds', seconds, 'updatedAt', updated_at) order by rn) filter (where rn <= v_cap), '[]'::jsonb)
    into v_count, v_positions from numbered;

  v_result := jsonb_set(v_result, '{resourcePositions}', v_positions, true);
  v_result := jsonb_set(v_result, '{meta,counts,resourcePositions}', to_jsonb(v_count), true);
  if v_count > v_cap then
    v_result := jsonb_set(v_result, '{meta,truncated}',
      coalesce(v_result#>'{meta,truncated}', '[]'::jsonb) || jsonb_build_array('resourcePositions'));
    v_result := jsonb_set(v_result, '{meta,note}', to_jsonb(
      coalesce(v_result#>>'{meta,note}', '') || ' Recording positions were cut at the 1,000-row limit.'));
  end if;
  -- Board posts are left out, and the file says so (owner decision,
  -- 2026-11-25). Nothing about the boards is read here: not a post, not a
  -- username, not whether this account has either.
  v_result := jsonb_set(v_result, '{notIncluded}', coalesce(v_result->'notIncluded', '[]'::jsonb) ||
    jsonb_build_array(jsonb_build_object(
      'what', 'What you wrote on the discussion boards',
      'why', 'A post on a board is written under a username so that it does not carry your name. A file that sets those posts beside your name and address, and is then saved, kept and passed on, would undo that. They stay on the board, where you can read them and take one back.')), true);

  -- This one statement gives the contact and consent sections a consistent
  -- snapshot. Null fields explicitly say no contact row/number is stored; a
  -- missing consent row is an opt-out, not an unknown permission.
  select
    coalesce(
      (select jsonb_build_object(
          'phoneE164', ucd.phone_e164,
          'phoneCountry', ucd.phone_country,
          'updatedAt', ucd.updated_at)
         from public.user_contact_details ucd
        where ucd.user_id = v_actor),
      jsonb_build_object('phoneE164', null, 'phoneCountry', null, 'updatedAt', null)
    ),
    (select jsonb_build_object(
        'consentedAt', pc.consented_at,
        'consentVersion', pc.consent_version)
       from public.subscription_renewal_prompt_consents pc
      where pc.user_id = v_actor)
    into v_contact, v_prompt_consent;

  v_result := jsonb_set(v_result, '{contact}', v_contact, true);
  v_result := jsonb_set(v_result, '{renewalPromptConsent}', coalesce(v_prompt_consent, 'null'::jsonb), true);

  -- The underlying export has already logged its ordinary sections. Record
  -- only presence counts, never the phone or consent values, to complete the
  -- audit without putting new personal data in the audit stream.
  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
    values (v_actor, 'data.contact_exported', 'user_profile', v_actor,
      jsonb_build_object(
        'phoneIncluded', v_contact->>'phoneE164' is not null,
        'promptConsentIncluded', v_prompt_consent is not null));

  -- The underlying export has already logged its ordinary sections. Record the
  -- added count separately, without recording any positions, and in the same
  -- transaction so a failed audit cannot produce an apparently successful file.
  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
    values (v_actor, 'data.resource_positions_exported', 'user_profile', v_actor,
      jsonb_build_object('count', v_count, 'truncated', v_count > v_cap));
  return v_result;
end;
$$;

revoke all on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;

comment on function public.export_my_data() is
  'The caller’s data and currently authorized learner study records, including the stored contact phone and purpose-specific renewal phone-prompt consent. Format 2 remains additive: sign-in credentials and provider mandate data are never included.';
