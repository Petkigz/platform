-- What staff read is compared with what is there, under the row's lock.
--
-- WHY THIS EXISTS
-- ---------------
-- Asked for by the owner on 2026-11-29 ("do the migration"), after two staff
-- pages were found to act on what they had read some time ago:
--
--   * `/admin/course-reviews`. A learner may change a review while it waits
--     for staff; the row stays `pending` and keeps its place in the queue.
--     Somebody with the page open read one text, pressed Publish, and
--     published another. Two members of staff could decide one review
--     twice, the second undoing the first and its reason without a word.
--   * `/admin/institutions`. An order written down twice is twice the codes
--     a school can hand out, and nothing stops it: one invoice can honestly
--     pay for two courses, so nothing is unique on the reference.
--
-- The application has narrowed both since that day: the form sends what the
-- page read (a review's `updated_at`; how many orders the institution had),
-- and the route looks again before it asks. That is two statements. Between
-- the look and the write, a learner's change or a second press can still
-- arrive, and the route cannot hold a lock across two requests to the
-- database.
--
-- WHAT THIS DOES
-- --------------
-- Both functions take one more argument, which may be left out, and compare
-- it after taking a lock that makes two callers wait for one another:
--
--   * `moderate_course_review(..., p_read timestamptz default null)` locks
--     the review's row. When `p_read` is given and is not the row's
--     `updated_at`, nothing is written and the refusal says which of two
--     things happened: `course_review:edited` while the review still waits
--     (the learner changed it), `course_review:decided` once it does not
--     (somebody decided it). Both carry SQLSTATE 55000, "object not in
--     prerequisite state".
--   * `record_institution_seat_order(..., p_seen integer default null)`
--     locks the institution's row. When `p_seen` is given and is not the
--     number of orders the institution has, nothing is written and the
--     refusal is `institution:orders_changed`, with the same SQLSTATE.
--
-- The locks are FOR NO KEY UPDATE: two of these calls for the same row wait
-- for one another, a learner's change to the review waits for the decision
-- (and the other way round), and nothing that merely refers to the row by
-- its key (an enrolment naming the institution, say) waits at all. A caller
-- that waited reads the row as the caller before it left it, which is the
-- whole point.
--
-- A changed argument list is a new function to PostgreSQL, and two functions
-- of one name are an ambiguity to the request server. So the old ones are
-- dropped and the new ones made, in this one transaction, and the grants are
-- made again by name as 20261281144000 requires.
--
-- WHAT IT DOES NOT DO
-- -------------------
--   * It does not make the comparison compulsory. A caller that leaves the
--     argument out is answered exactly as before, apart from the lock. That
--     is what lets this be applied before or after the application that
--     sends the argument, and what the server's own callers (there are none
--     today) would get. Whether staff ever decide unread is then the route's
--     to guarantee, by always sending it.
--   * It does not stop an order being recorded twice ON PURPOSE: read the
--     page, record; read the page again, record again. Each press then
--     carries the right count. Nothing can tell that from two real orders.
--   * It does not notice a change that leaves `updated_at` as it was. The
--     trigger on `course_reviews` writes the moment the changing transaction
--     began, on every update, so two changes would have to begin in the same
--     microsecond.
--   * It writes no row and changes no table, index, policy or trigger.

-- ---------------------------------------------------------------------------
-- A decision about a learner's review
-- ---------------------------------------------------------------------------

drop function public.moderate_course_review(uuid, text, text);

create function public.moderate_course_review(
  p_review_id uuid,
  p_state     text,
  p_note      text default null,
  p_read      timestamptz default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor  uuid := public.current_user_id();
  v_review public.course_reviews;
begin
  if v_actor is null or not public.is_privileged(v_actor) then
    raise exception 'only staff may moderate a review'
      using errcode = 'insufficient_privilege';
  end if;

  -- The lock: a second decision, or the learner's own change, waits here and
  -- then reads the row as the first left it.
  select * into v_review
    from public.course_reviews
   where id = p_review_id
     for no key update;
  if v_review.id is null then
    raise exception 'review not found' using errcode = 'P0002';
  end if;

  if p_state not in ('visible', 'withdrawn') then
    raise exception 'a review is published or withdrawn, not %', coalesce(p_state, '(nothing)')
      using errcode = 'check_violation';
  end if;

  -- Withdrawing takes a rating out of the aggregate, which is a decision about
  -- somebody's published opinion. It needs a written reason.
  if p_state = 'withdrawn' and length(trim(coalesce(p_note, ''))) = 0 then
    raise exception 'withdrawing a review needs a written reason'
      using errcode = 'check_violation';
  end if;

  -- What the member of staff read is what is decided, or nothing is.
  if p_read is not null and v_review.updated_at is distinct from p_read then
    if v_review.visibility_state = 'pending' then
      raise exception 'course_review:edited'
        using errcode = 'object_not_in_prerequisite_state';
    end if;
    raise exception 'course_review:decided'
      using errcode = 'object_not_in_prerequisite_state';
  end if;

  update public.course_reviews
     set visibility_state = p_state,
         moderated_by = v_actor,
         moderated_at = now(),
         moderation_note = nullif(trim(coalesce(p_note, '')), ''),
         withdrawn_reason = case when p_state = 'withdrawn'
                                 then trim(p_note) else null end
   where id = p_review_id;

  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
  values (
    v_actor,
    case when p_state = 'visible' then 'course_review.published'
         else 'course_review.withdrawn' end,
    'course_review', p_review_id,
    jsonb_build_object('from_state', v_review.visibility_state, 'reason',
                       case when p_state = 'withdrawn' then trim(p_note) else null end)
  );
end;
$$;

revoke all on function public.moderate_course_review(uuid, text, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.moderate_course_review(uuid, text, text, timestamptz)
  to authenticated;

comment on function public.moderate_course_review(uuid, text, text, timestamptz) is
  'Staff publish a held review or withdraw one. Withdrawing requires the written reason the author can see. With p_read, the row''s updated_at as staff read it, a review changed or decided since is refused (course_review:edited, course_review:decided) under the row''s lock.';

-- ---------------------------------------------------------------------------
-- What a school bought
-- ---------------------------------------------------------------------------

drop function public.record_institution_seat_order(uuid, uuid, integer, text, text, bigint, text, uuid, text);

create function public.record_institution_seat_order(
  p_institution      uuid,
  p_course           uuid,
  p_seats            integer,
  p_invoice_reference text,
  p_reason           text,
  p_unit_price_minor bigint default null,
  p_currency         text default null,
  p_course_version   uuid default null,
  p_note             text default null,
  p_seen             integer default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor   uuid := public.current_user_id();
  v_reason  text := btrim(coalesce(p_reason, ''));
  v_invoice text := btrim(coalesce(p_invoice_reference, ''));
  v_version uuid;
  v_id      uuid;
  v_now     integer;
begin
  if v_actor is null or not public.has_role(v_actor, 'platform_admin') then
    raise exception 'institution:not_allowed'
      using errcode = 'insufficient_privilege';
  end if;
  if not public.setting_bool('commerce.institutions', false) then
    raise exception 'institution:seats_closed'
      using errcode = 'feature_not_supported';
  end if;
  if v_reason = '' then
    raise exception 'institution:reason_required'
      using errcode = 'check_violation';
  end if;
  if v_invoice = '' then
    raise exception 'institution:invoice_required'
      using errcode = 'check_violation';
  end if;
  if p_seats is null or p_seats < 1 or p_seats > 500 then
    raise exception 'institution:seats_out_of_range'
      using errcode = 'invalid_parameter_value';
  end if;

  -- The lock: a second order for the same institution waits here, and then
  -- counts the first among the orders it finds.
  perform 1
     from public.institutions
    where id = p_institution and deleted_at is null
      for no key update;
  if not found then
    raise exception 'institution:not_found'
      using errcode = 'no_data_found';
  end if;

  -- The version is resolved here rather than trusted from a caller: the newest
  -- published edition is what a school means when it buys "the course".
  if p_course_version is null then
    select cv.id into v_version
      from public.course_versions cv
     where cv.course_id = p_course
       and cv.version_status = 'published'
     order by cv.version_number desc
     limit 1;
  else
    select cv.id into v_version
      from public.course_versions cv
     where cv.id = p_course_version and cv.course_id = p_course;
  end if;

  if v_version is null then
    raise exception 'institution:not_published'
      using errcode = 'check_violation';
  end if;
  if (p_unit_price_minor is null) <> (p_currency is null) then
    raise exception 'institution:money_incomplete'
      using errcode = 'invalid_parameter_value';
  end if;

  -- How many orders the page showed for this institution is how many there
  -- are, or nothing is written: the count `institution_seat_directory()`
  -- gives, every order, whatever became of its codes.
  if p_seen is not null then
    select count(*)::int into v_now
      from public.institution_seat_orders o
     where o.institution_id = p_institution;
    if v_now <> p_seen then
      raise exception 'institution:orders_changed'
        using errcode = 'object_not_in_prerequisite_state';
    end if;
  end if;

  insert into public.institution_seat_orders
    (institution_id, course_id, course_version_id, seats,
     unit_price_minor, currency_code, invoice_reference, note, recorded_by)
  values
    (p_institution, p_course, v_version, p_seats,
     p_unit_price_minor, upper(p_currency), v_invoice,
     nullif(btrim(coalesce(p_note, '')), ''), v_actor)
  returning id into v_id;

  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
  values (v_actor, 'institution.seats_recorded', 'institution', p_institution,
          jsonb_build_object('orderId', v_id, 'courseId', p_course,
                             'courseVersionId', v_version, 'seats', p_seats,
                             'invoice', v_invoice, 'reason', v_reason));

  return jsonb_build_object('orderId', v_id, 'courseVersionId', v_version, 'seats', p_seats);
end;
$$;

revoke all on function public.record_institution_seat_order(uuid, uuid, integer, text, text, bigint, text, uuid, text, integer)
  from public, anon, authenticated;
grant execute on function public.record_institution_seat_order(uuid, uuid, integer, text, text, bigint, text, uuid, text, integer)
  to authenticated;

comment on function public.record_institution_seat_order(uuid, uuid, integer, text, text, bigint, text, uuid, text, integer) is
  'The owner records what a school bought against an invoice reference. With p_seen, how many orders the institution had when the page was read, an order recorded since is refused (institution:orders_changed) under the institution''s lock.';
