-- Suspending a reviewer sets their approvals aside and ends their access.
--
-- WHY THIS EXISTS
-- ---------------
-- The owner's decisions of 2026-11-29, answering what 20261281167000 left
-- open:
--
--   "if a reviewer is suspended their approvals require re review from the
--    active reviewers. a suspended reviewer gets access revoked"
--
-- Before this migration a suspension changed one word on the register and
-- nothing else. Every approval the reviewer had given still counted towards
-- publication; a review they had accepted stayed theirs; they could still
-- read every course version they had ever been assigned and play its
-- lessons; and, because a reviewer may set their own status to anything but
-- `active` and `suspended`, they could end the suspension themselves by
-- writing `inactive` over it.
--
-- WHAT THIS DOES
-- --------------
-- When a profile becomes `suspended`, in the same transaction:
--
--   * Every approval the reviewer has given is SET ASIDE: a row in
--     `review_approvals_set_aside` names the decision, the reviewer and the
--     moment. An approval set aside is not counted by the publication gate
--     and not by the recount of what a version needs. The decision itself is
--     not touched; decisions stay append-only and the record of what was said
--     stays whole.
--   * Every review they hold that is offered, accepted or in progress is
--     cancelled, so staff see the version free to be given to somebody else.
--   * Every requirement their approval had satisfied is opened again unless
--     enough approvals still stand without it (from reviewers authorised for
--     that subject today: see WHAT IT DOES NOT DO). Each reopening is in the
--     audit log, and one entry says what the suspension did in all.
--
-- Nothing is undone when the reviewer is reinstated, or moved on to
-- `inactive`: an approval set aside stays set aside. What replaces it is a
-- fresh review, given by staff to an active reviewer in the ordinary way; a
-- reinstated reviewer may be that reviewer, and what they decide afterwards
-- stands (until they are suspended again).
--
-- The rule is a row per decision and not a comparison of dates, because
-- `content_review_decisions.decided_at` is written by whoever inserts the
-- decision and two clocks would have had to agree.
--
-- A decision and a suspension that arrive together are judged one after the
-- other: recording a decision now holds the reviewer's row on the register
-- until it commits. Either the suspension is first and the decision is
-- refused (20261281167000), or the decision is first and the suspension
-- sets it aside.
--
-- Access, for anybody the register does not hold as active (suspended,
-- no longer reviewing, removed):
--
--   * `can_review_version()` and `may_review_version_media()` answer no, so
--     the text, lessons and media of a version under review are closed to
--     them, whatever assignments they once held.
--   * `can_see_review_of()` answers no, so the review records of those
--     versions are closed too: what was decided and why, by them or by
--     anybody else, and who else was asked. They still see the list of
--     reviews that were given to them.
--   * A suspended reviewer cannot change their own status.
--
-- `versions_awaiting_re_review()` lists, for staff, the versions that hold an
-- approval set aside and are short of what publication asks for.
--
-- WHAT IT DOES NOT DO
-- -------------------
--   * It does not unpublish anything. A course version already published on
--     an approval that is now set aside STAYS PUBLISHED and is listed as
--     awaiting a fresh review. Taking a course away from the people learning
--     from it is a decision for a person, and the owner has not asked for it
--     to be automatic.
--   * It does not move an approved, unpublished version back to submitted.
--     The gate refuses to publish it and says why.
--   * It does not take away the `reviewer` ROLE, which is given and taken by
--     staff on its own and is not part of the register. What that role still
--     allows somebody suspended is written in NEXT.md.
--   * When it reopens a requirement it counts the other reviewers' approvals
--     the way the recount always has, by who is authorised today. So a
--     requirement can reopen because the suspended reviewer's approval is
--     gone AND another reviewer's authorisation has lapsed since they
--     approved. That errs towards asking for a review.
--   * It does not look back: the approvals of a reviewer suspended before
--     this migration stand until they are suspended again. (The hosted
--     project holds no reviewer at all on 2026-11-29.)
--   * It cancels nothing and sets nothing aside when a reviewer becomes
--     `inactive`; that is not what the owner decided. Somebody inactive can
--     still accept an offer made before, and can neither read nor decide it.

-- ---------------------------------------------------------------------------
-- 1. The approvals that were set aside
-- ---------------------------------------------------------------------------
create table public.review_approvals_set_aside (
  decision_id uuid primary key
    references public.content_review_decisions (id) on delete cascade,

  reviewer_profile_id uuid not null
    references public.reviewer_profiles (id) on delete cascade,

  course_version_id uuid not null
    references public.course_versions (id) on delete cascade,

  -- Who suspended the reviewer; null when it was done with no session.
  set_aside_by uuid references public.user_profiles (user_id) on delete set null,
  set_aside_at timestamptz not null default now()
);

create index review_approvals_set_aside_reviewer_idx
  on public.review_approvals_set_aside (reviewer_profile_id);
create index review_approvals_set_aside_version_idx
  on public.review_approvals_set_aside (course_version_id);
create index review_approvals_set_aside_by_idx
  on public.review_approvals_set_aside (set_aside_by);

comment on table public.review_approvals_set_aside is
  'An approval whose reviewer was suspended after giving it. It no longer counts towards publication or a requirement; the decision itself is unchanged. Written only by the suspension trigger, never removed by a reinstatement.';

alter table public.review_approvals_set_aside enable row level security;

-- Staff read it, and so does the author of the version, for their own
-- versions only: the gate already tells an author who asks to publish that an
-- approval was set aside because the reviewer was suspended, and a course that
-- was approved yesterday and cannot be published today owes its author the
-- reason before they ask. The reviewer, an enrolled learner and everybody else
-- read nothing here. Nobody writes it from a session: the trigger that does
-- runs with its owner's rights.
create policy review_approvals_set_aside_read on public.review_approvals_set_aside
  for select to authenticated
  using (public.is_privileged(public.current_user_id())
         or public.can_author_version(course_version_id));

revoke all on public.review_approvals_set_aside from public, anon, authenticated;
grant select on public.review_approvals_set_aside to authenticated;

-- The rule, stated once.
create or replace function public.review_approval_stands(p_decision_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not exists (
    select 1 from public.review_approvals_set_aside sa
     where sa.decision_id = p_decision_id);
$$;
revoke all on function public.review_approval_stands(uuid) from public, anon, authenticated;

comment on function public.review_approval_stands(uuid) is
  'An approval stands unless its reviewer was suspended after giving it.';

-- ---------------------------------------------------------------------------
-- 2. The recount of what a version needs
-- ---------------------------------------------------------------------------
-- The body of 20261221000100 with one condition added, marked below.
create or replace function public.refresh_review_requirements(
  p_course_version_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_requirement record;
  v_approvals   integer;
  v_satisfied   integer := 0;
  v_open        integer := 0;
  v_rows        jsonb := '[]'::jsonb;
begin
  for v_requirement in
    select crr.id, crr.subject_area_id, crr.review_scope,
           crr.required_approval_count, crr.requirement_status
      from public.content_review_requirements crr
     where crr.course_version_id = p_course_version_id
     order by crr.created_at
  loop
    if v_requirement.requirement_status = 'waived' then
      -- A waiver is a decision, not a count. Recounting past it would undo it.
      v_rows := v_rows || jsonb_build_object(
        'requirementId', v_requirement.id,
        'subjectAreaId', v_requirement.subject_area_id,
        'reviewScope', v_requirement.review_scope,
        'status', 'waived',
        'approvals', null::integer,
        'required', v_requirement.required_approval_count);
      continue;
    end if;

    select count(distinct crd.review_assignment_id) into v_approvals
      from public.content_review_decisions crd
      join public.content_review_assignments cra
        on cra.id = crd.review_assignment_id
      join public.reviewer_profiles rp
        on rp.id = cra.reviewer_profile_id
     where crd.course_version_id = p_course_version_id
       and crd.review_scope = v_requirement.review_scope
       and crd.decision = 'approved'
       -- Added by this migration.
       and public.review_approval_stands(crd.id)
       and public.is_authorised_reviewer(
             rp.user_id, v_requirement.subject_area_id, v_requirement.review_scope);

    if v_approvals >= v_requirement.required_approval_count
       and v_requirement.requirement_status = 'open' then
      update public.content_review_requirements
         set requirement_status = 'satisfied'
       where id = v_requirement.id;

      insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
      values (public.current_user_id(), 'review.requirement_satisfied',
              'content_review_requirement', v_requirement.id,
              jsonb_build_object('approvals', v_approvals,
                                 'required', v_requirement.required_approval_count,
                                 'review_scope', v_requirement.review_scope));
      v_satisfied := v_satisfied + 1;
    else
      v_open := v_open + 1;
    end if;

    v_rows := v_rows || jsonb_build_object(
      'requirementId', v_requirement.id,
      'subjectAreaId', v_requirement.subject_area_id,
      'reviewScope', v_requirement.review_scope,
      'status', case when v_approvals >= v_requirement.required_approval_count
                       and v_requirement.requirement_status = 'open'
                     then 'satisfied' else v_requirement.requirement_status end,
      'approvals', v_approvals,
      'required', v_requirement.required_approval_count);
  end loop;

  return jsonb_build_object(
    'courseVersionId', p_course_version_id,
    'satisfiedNow', v_satisfied,
    'stillOpen', v_open,
    'requirements', v_rows);
end;
$$;

comment on function public.refresh_review_requirements(uuid) is
  'Recounts what a version needs from the approvals that still stand: satisfies open requirements whose approvals have arrived, and never reopens one. Runs on every approval and whenever a requirement changes. A suspension reopens requirements itself.';

-- ---------------------------------------------------------------------------
-- 3. The publication gate
-- ---------------------------------------------------------------------------
-- The body of 20261018000400, counting only approvals that stand, and saying
-- so when some do not. It now runs with its owner's rights on a fixed path,
-- because the count reads a table only staff may read, and should not depend
-- on which decisions the person publishing happens to see.
create or replace function public.enforce_publication_gate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_open_requirements integer;
  v_approvals         integer;
  v_set_aside         integer;
  v_min_approvals     integer;
  v_panel_ok          boolean;
begin
  if new.version_status <> 'published' or old.version_status = 'published' then
    return new;
  end if;

  select count(*) into v_open_requirements
    from public.content_review_requirements crr
   where crr.course_version_id = new.id
     and crr.requirement_status = 'open';

  if v_open_requirements > 0 then
    raise exception
      'course version % cannot be published: % review requirement(s) still open',
      new.id, v_open_requirements
      using errcode = 'check_violation';
  end if;

  select coalesce(
    (select value_text::integer from public.platform_settings
      where key = 'governance.min_approvals'), 1)
    into v_min_approvals;

  select count(distinct crd.review_assignment_id)
           filter (where public.review_approval_stands(crd.id)),
         count(distinct crd.review_assignment_id)
           filter (where not public.review_approval_stands(crd.id))
    into v_approvals, v_set_aside
    from public.content_review_decisions crd
    join public.content_review_assignments cra on cra.id = crd.review_assignment_id
    join public.reviewer_profiles rp on rp.id = cra.reviewer_profile_id
   where crd.course_version_id = new.id
     and crd.review_scope = 'scholarly'
     and crd.decision = 'approved';

  if v_approvals < v_min_approvals then
    raise exception
      'course version % has % scholarly approval(s); % required%',
      new.id, v_approvals, v_min_approvals,
      case when v_set_aside > 0
           then format(' (%s more set aside because the reviewer was suspended; it needs a fresh review)', v_set_aside)
           else '' end
      using errcode = 'check_violation';
  end if;

  -- P6: only enforced when the setting says so.
  if public.setting_bool('governance.panel_required', false) then
    select exists (
      select 1 from public.scholarly_panel_cases spc
       where spc.course_version_id = new.id and spc.status = 'approved'
    ) into v_panel_ok;

    if not coalesce(v_panel_ok, false) then
      raise exception
        'course version % cannot be published: governance.panel_required is on and no panel has approved it',
        new.id
        using errcode = 'check_violation';
    end if;
  end if;

  return new;
end;
$$;
revoke all on function public.enforce_publication_gate() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. What a suspension does
-- ---------------------------------------------------------------------------
-- Somebody suspended does not end the suspension themselves. Until this
-- migration they could write `inactive` over it, and `applicant` after that.
-- Scoped like protect_reviewer_verification(): it polices a person's write
-- to their own row and nothing else.
create or replace function public.hold_own_suspension()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_caller uuid := public.current_user_id();
begin
  if old.reviewer_status = 'suspended'
     and new.reviewer_status is distinct from old.reviewer_status
     and v_caller is not null
     and v_caller = old.user_id
     and not public.is_privileged(v_caller) then
    raise exception
      'a suspended reviewer does not change their own place on the register'
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;
revoke all on function public.hold_own_suspension() from public, anon, authenticated;

comment on function public.hold_own_suspension() is
  'Refuses a suspended reviewer who changes their own status. Staff, and writes with no session, are left alone.';

create trigger reviewer_profiles_hold_own_suspension
  before update of reviewer_status on public.reviewer_profiles
  for each row execute function public.hold_own_suspension();

create or replace function public.apply_reviewer_suspension()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cancelled   integer := 0;
  v_set_aside   integer := 0;
  v_reopened    integer := 0;
  v_requirement record;
  v_standing    integer;
begin
  -- Reviews in flight go back to staff.
  update public.content_review_assignments
     set assignment_status = 'cancelled',
         completed_at = now()
   where reviewer_profile_id = new.id
     and assignment_status in ('offered', 'accepted', 'in_progress');
  get diagnostics v_cancelled = row_count;

  -- Every approval of theirs not set aside already.
  insert into public.review_approvals_set_aside
    (decision_id, reviewer_profile_id, course_version_id, set_aside_by)
  select crd.id, new.id, crd.course_version_id, public.current_user_id()
    from public.content_review_decisions crd
    join public.content_review_assignments cra on cra.id = crd.review_assignment_id
   where cra.reviewer_profile_id = new.id
     and crd.decision = 'approved'
  on conflict (decision_id) do nothing;
  get diagnostics v_set_aside = row_count;

  -- Requirements this reviewer's approval may have satisfied: on a version
  -- and in a scope they approved. Each is counted again without them.
  for v_requirement in
    select crr.id, crr.course_version_id, crr.subject_area_id, crr.review_scope,
           crr.required_approval_count
      from public.content_review_requirements crr
     where crr.requirement_status = 'satisfied'
       and exists (
         select 1
           from public.content_review_decisions crd
           join public.content_review_assignments cra on cra.id = crd.review_assignment_id
          where cra.reviewer_profile_id = new.id
            and crd.course_version_id = crr.course_version_id
            and crd.review_scope = crr.review_scope
            and crd.decision = 'approved')
     order by crr.created_at
  loop
    select count(distinct crd.review_assignment_id) into v_standing
      from public.content_review_decisions crd
      join public.content_review_assignments cra on cra.id = crd.review_assignment_id
      join public.reviewer_profiles rp on rp.id = cra.reviewer_profile_id
     where crd.course_version_id = v_requirement.course_version_id
       and crd.review_scope = v_requirement.review_scope
       and crd.decision = 'approved'
       and public.review_approval_stands(crd.id)
       and public.is_authorised_reviewer(
             rp.user_id, v_requirement.subject_area_id, v_requirement.review_scope);

    if v_standing < v_requirement.required_approval_count then
      update public.content_review_requirements
         set requirement_status = 'open'
       where id = v_requirement.id;

      insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
      values (public.current_user_id(), 'review.requirement_reopened',
              'content_review_requirement', v_requirement.id,
              jsonb_build_object('because', 'reviewer_suspended',
                                 'reviewer_profile_id', new.id,
                                 'approvals_standing', v_standing,
                                 'required', v_requirement.required_approval_count,
                                 'review_scope', v_requirement.review_scope));
      v_reopened := v_reopened + 1;
    end if;
  end loop;

  insert into public.governance_audit_events (actor, action, target_type, target_id, detail)
  values (public.current_user_id(), 'reviewer.suspension_applied',
          'reviewer_profile', new.id,
          jsonb_build_object('reviews_cancelled', v_cancelled,
                             'approvals_set_aside', v_set_aside,
                             'requirements_reopened', v_reopened));

  return null;
end;
$$;
revoke all on function public.apply_reviewer_suspension() from public, anon, authenticated;

comment on function public.apply_reviewer_suspension() is
  'On a suspension: cancels the reviewer''s open reviews, sets their approvals aside, reopens the requirements those approvals satisfied unless enough still stand, and records what was done.';

create trigger reviewer_profiles_apply_suspension
  after update of reviewer_status on public.reviewer_profiles
  for each row
  when (new.reviewer_status = 'suspended' and old.reviewer_status is distinct from 'suspended')
  execute function public.apply_reviewer_suspension();

-- A decision and a suspension sent together are judged one after the other.
-- The name sorts before `crd_validate`, so the register's row is held before
-- 20261281167000 reads it, and in the order a suspension takes its locks
-- (the profile, then its assignments).
create or replace function public.hold_reviewer_while_deciding()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform 1
     from public.reviewer_profiles rp
    where rp.id = (select cra.reviewer_profile_id
                     from public.content_review_assignments cra
                    where cra.id = new.review_assignment_id)
      for share of rp;
  return new;
end;
$$;
revoke all on function public.hold_reviewer_while_deciding() from public, anon, authenticated;

comment on function public.hold_reviewer_while_deciding() is
  'Holds the reviewer''s row on the register while their decision is recorded, so a suspension either precedes the decision and refuses it, or follows it and sets it aside.';

create trigger crd_hold_reviewer
  before insert on public.content_review_decisions
  for each row execute function public.hold_reviewer_while_deciding();

-- ---------------------------------------------------------------------------
-- 5. Access to a version under review belongs to an active reviewer
-- ---------------------------------------------------------------------------
-- 20261021000100, with the register asked.
create or replace function public.can_review_version(p_version_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.content_review_assignments cra
      join public.reviewer_profiles rp on rp.id = cra.reviewer_profile_id
     where cra.course_version_id = p_version_id
       and rp.user_id = public.current_user_id()
       and rp.reviewer_status = 'active'
       and rp.deleted_at is null
  );
$$;

comment on function public.can_review_version(uuid) is
  'Assigned to review this version, and held by the register as an active reviewer. Grants read access to the content under review, never write access.';

-- 20261213000100, with the register asked.
create or replace function public.may_review_version_media(p_version_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select p_version_id is not null
     and public.current_user_id() is not null
     and exists (
    select 1
      from public.content_review_assignments cra
      join public.reviewer_profiles rp on rp.id = cra.reviewer_profile_id
     where cra.course_version_id = p_version_id
       and rp.user_id = public.current_user_id()
       and rp.reviewer_status = 'active'
       and rp.deleted_at is null
       -- Accepted or in progress, and nothing else: see 20261213000100.
       and cra.assignment_status in ('accepted', 'in_progress')
  );
$$;

comment on function public.may_review_version_media(uuid) is
  'Is the current session an active reviewer actively assigned to review this version? accepted or in_progress only, so a declined, completed or cancelled assignment stops granting media immediately, and so does leaving the register''s active state.';

-- The review records of a version (what it needs, who else was given it, what
-- was decided and why, the technical checks) were open to anybody ever
-- assigned to it. 20261018000500, with the register asked. The author and
-- the enrolled keep their way in; a reviewer who is not active keeps one
-- thing, through `cra_read`: the list of reviews that were given to THEM.
create or replace function public.can_see_review_of(p_version_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.can_author_version(p_version_id)
      or public.is_enrolled_in_version(p_version_id)
      or exists (
        select 1
          from public.content_review_assignments cra
          join public.reviewer_profiles rp on rp.id = cra.reviewer_profile_id
         where cra.course_version_id = p_version_id
           and rp.user_id = public.current_user_id()
           and rp.reviewer_status = 'active'
           and rp.deleted_at is null
      );
$$;

-- ---------------------------------------------------------------------------
-- 6. What staff are shown
-- ---------------------------------------------------------------------------
create or replace function public.versions_awaiting_re_review()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_caller uuid := public.current_user_id();
  v_min    integer;
  v_rows   jsonb;
begin
  if v_caller is null or not public.is_privileged(v_caller) then
    raise exception 'only platform staff see which versions await a fresh review'
      using errcode = 'insufficient_privilege';
  end if;

  select coalesce(
    (select value_text::integer from public.platform_settings
      where key = 'governance.min_approvals'), 1)
    into v_min;

  select coalesce(jsonb_agg(item order by (item ->> 'setAsideAt') desc, item ->> 'courseVersionId'), '[]'::jsonb)
    into v_rows
    from (
      select jsonb_build_object(
               'courseVersionId', cv.id,
               'courseTitle', c.title,
               'courseSlug', c.slug,
               'versionNumber', cv.version_number,
               'versionStatus', cv.version_status,
               'approvalsStanding', t.standing,
               'approvalsSetAside', t.set_aside,
               'approvalsRequired', v_min,
               'openRequirements', t.open_requirements,
               'openReviews', t.open_reviews,
               'decisionsAgainst', t.decisions_against,
               'setAsideAt', t.set_aside_at) as item
        from public.course_versions cv
        join public.courses c on c.id = cv.course_id
        join lateral (
          select count(distinct crd.review_assignment_id)
                   filter (where crd.review_scope = 'scholarly'
                             and public.review_approval_stands(crd.id)) as standing,
                 count(distinct crd.review_assignment_id)
                   filter (where not public.review_approval_stands(crd.id)) as set_aside,
                 (select max(sa.set_aside_at) from public.review_approvals_set_aside sa
                   where sa.course_version_id = cv.id) as set_aside_at,
                 (select count(*) from public.content_review_requirements crr
                   where crr.course_version_id = cv.id and crr.requirement_status = 'open') as open_requirements,
                 (select count(*) from public.content_review_assignments open_cra
                   where open_cra.course_version_id = cv.id
                     and open_cra.assignment_status in ('offered', 'accepted', 'in_progress')) as open_reviews,
                 -- A reviewer who returned or rejected it. On a version that is
                 -- approved or published this is what a fresh review found, and
                 -- nothing moves the version by itself.
                 (select count(*) from public.content_review_decisions against
                   where against.course_version_id = cv.id
                     and against.decision <> 'approved') as decisions_against
            from public.content_review_decisions crd
            join public.content_review_assignments cra on cra.id = crd.review_assignment_id
            join public.reviewer_profiles rp on rp.id = cra.reviewer_profile_id
           where crd.course_version_id = cv.id
             and crd.decision = 'approved'
        ) t on true
       where cv.version_status in ('submitted', 'approved', 'published')
         and t.set_aside > 0
         and (t.standing < v_min or t.open_requirements > 0)
    ) listed;

  return v_rows;
end;
$$;
revoke all on function public.versions_awaiting_re_review() from public, anon;
grant execute on function public.versions_awaiting_re_review() to authenticated;

comment on function public.versions_awaiting_re_review() is
  'For staff: versions submitted, approved or published that hold an approval set aside by a suspension and are short of the approvals or requirements publication asks for. A published version on this list is still published, and stays so even when a fresh review returns or rejects it: decisionsAgainst says that one did.';
