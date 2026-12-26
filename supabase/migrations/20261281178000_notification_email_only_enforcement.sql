-- The 2026-10-15 launch scope is in-app notifications plus outbound email.
-- The in-app centre is independent of this outbox. SMS and push are not enabled
-- channels for this launch. Preserve the existing queue contract for history,
-- but suppress new SMS rows and never lease legacy queued SMS rows to a worker.

-- Keep the old render/validation path intact, then mark SMS as deliberately
-- suppressed in the same transaction. This avoids making a future SMS template
-- capable of silently entering the provider queue, and does not raise inside a
-- payment/notification transaction.
alter function public.queue_message(text,text,text,text,jsonb)
  rename to queue_message_pre_email_only_scope;

create function public.queue_message(
  p_channel       text,
  p_template_code text,
  p_to            text,
  p_purpose       text,
  p_data          jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  v_id := public.queue_message_pre_email_only_scope(
    p_channel, p_template_code, p_to, p_purpose, p_data
  );

  if p_channel = 'sms' then
    update public.outbound_messages
       set status = 'suppressed',
           suppressed_reason = 'SMS is outside the email-only notification launch scope',
           claimed_at = null,
           claimed_until = null,
           claimed_by = null
     where id = v_id
       and status = 'queued';
  end if;

  return v_id;
end;
$$;

revoke all on function public.queue_message_pre_email_only_scope(text,text,text,text,jsonb)
  from public, anon, authenticated;
revoke all on function public.queue_message(text,text,text,text,jsonb)
  from public, anon;
grant execute on function public.queue_message(text,text,text,text,jsonb) to authenticated;
comment on function public.queue_message(text,text,text,text,jsonb) is
  'Render a named template into the outbox. Email may queue; SMS is retained as suppressed because it is outside the initial launch scope. Suppressed recipients and messages are recorded, never sent.';

-- Wrap the established lease function so a legacy queued SMS row can never be
-- delivered or retried. If the email-only flag is off, the old function still
-- returns without claiming anything. If it is on, any SMS rows encountered in
-- its bounded lease batch are atomically suppressed and omitted from the worker
-- response; email rows keep the original lease/backoff semantics.
alter function public.claim_outbound_messages(integer)
  rename to claim_outbound_messages_pre_email_only_scope;

create function public.claim_outbound_messages(p_limit integer default 20)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_result jsonb;
  v_claimed jsonb;
  v_email jsonb;
  v_sms_ids uuid[];
begin
  v_result := public.claim_outbound_messages_pre_email_only_scope(p_limit);
  if coalesce((v_result->>'disabled')::boolean, false) then
    return v_result;
  end if;

  v_claimed := coalesce(v_result->'claimed', '[]'::jsonb);
  select coalesce(
           array_agg((item.value->>'id')::uuid) filter (where item.value->>'channel' = 'sms'),
           '{}'::uuid[]
         )
    into v_sms_ids
    from jsonb_array_elements(v_claimed) as item(value);

  if cardinality(v_sms_ids) > 0 then
    update public.outbound_messages
       set status = 'suppressed',
           suppressed_reason = coalesce(
             suppressed_reason,
             'SMS is outside the email-only notification launch scope'
           ),
           claimed_at = null,
           claimed_until = null,
           claimed_by = null
     where id = any(v_sms_ids)
       and status = 'queued';
  end if;

  select coalesce(jsonb_agg(item.value order by item.ordinality), '[]'::jsonb)
    into v_email
    from jsonb_array_elements(v_claimed) with ordinality as item(value, ordinality)
   where item.value->>'channel' = 'email';

  return jsonb_set(v_result, '{claimed}', v_email, true);
end;
$$;

revoke all on function public.claim_outbound_messages_pre_email_only_scope(integer)
  from public, anon, authenticated;
revoke all on function public.claim_outbound_messages(integer)
  from public, anon;
grant execute on function public.claim_outbound_messages(integer) to authenticated;
comment on function public.claim_outbound_messages(integer) is
  'Lease email messages only when delivery.notifications is on. Legacy queued SMS rows are marked suppressed and never returned to a worker; no SMS provider is part of this launch.';
