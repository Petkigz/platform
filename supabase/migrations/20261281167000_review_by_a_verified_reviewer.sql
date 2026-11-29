-- A review is given to, and decided by, somebody the register holds as a
-- verified, active reviewer.
--
-- WHY THIS EXISTS
-- ---------------
-- Found on 2026-11-29 while the staff page for the reviewer register was being
-- read for translation, and measured on a database built from the 373
-- migrations before this one (so the hosted test project behaves the same
-- until this is applied there).
--
-- `validate_review_assignment()` asked two things of the reviewer an
-- assignment names: an authorisation for every subject the course version
-- wrote down as a requirement, and no unheard conflict. It never read
-- `reviewer_profiles.reviewer_status`. For a version with requirements that
-- made no difference, because `is_authorised_reviewer()` asks for an active
-- reviewer. For a version that names NO subject there is nothing to be
-- authorised for, and so nothing was asked at all:
--
--   1. A governance administrator assigned a scholarly review to an
--      APPLICANT: somebody who had filled in the registration form and whom
--      nobody had verified.
--   2. The applicant accepted and recorded `approved`.
--   3. `enforce_publication_gate()` found no open requirement and one
--      scholarly approval (`governance.min_approvals` is 1), and the version
--      was published.
--
-- The page staff assign from offers only active reviewers, so nobody was led
-- to this; the route behind it and the table took any profile id. A reviewer
-- suspended AFTER being assigned could likewise still record a decision.
--
-- 20261221000100 says what was meant: where a version names no subject, "any
-- verified reviewer" fits it. This makes the database hold that.
--
-- WHAT THIS DOES
-- --------------
--   * An assignment is refused unless the profile it names is `active` and has
--     not been removed. Every scope, scholarly and technical: an assignment is
--     a review by a registered reviewer.
--   * A decision is refused unless the reviewer its assignment names is still
--     `active` at that moment. This is asked with or without a session, like
--     the question about a declared conflict beside it.
--   * `validate_review_assignment()` now runs with its owner's rights, as
--     `validate_review_decision()` has since 20261281164000, so that what it
--     reads of the register does not depend on which member of staff makes the
--     assignment. It still only refuses or lets through; it writes nothing.
--     Everything it asked before, it asks unchanged and in the same order.
--
-- WHAT IT DOES NOT DO
-- -------------------
-- It adds no table, column, policy or grant and changes no row. It does not
-- revisit a decision already recorded: an approval given by somebody who was
-- active when they gave it still counts after they are suspended or withdraw,
-- for the reason 20261221000100 gives for never reopening a requirement by
-- itself (a version would stop being publishable for a reason nobody chose).
-- It does not undo an approval recorded through this hole; `SELECT`ing for
-- one is in docs/deploy/README.md. It does not ask for a subject
-- authorisation where a version names no subject: whether such a version
-- should be publishable at all is the owner's decision, not this file's.
-- It does not stop a suspended reviewer accepting an offer or reading the
-- version they were assigned; they cannot decide it.

-- ---------------------------------------------------------------------------
-- 1. Who may be given a review
-- ---------------------------------------------------------------------------
create or replace function public.validate_review_assignment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_version_author  uuid;
  v_reviewer_user   uuid;
  v_reviewer_status text;
  v_reviewer_gone   timestamptz;
  v_reviewer_found  boolean;
  v_subject         uuid;
begin
  select cv.created_by into v_version_author
    from public.course_versions cv where cv.id = new.course_version_id;

  select rp.user_id, rp.reviewer_status, rp.deleted_at
    into v_reviewer_user, v_reviewer_status, v_reviewer_gone
    from public.reviewer_profiles rp where rp.id = new.reviewer_profile_id;
  v_reviewer_found := found;

  -- Recorded decision: the author may do limited technical checks, but cannot
  -- be the required scholarly approver of their own course.
  if v_reviewer_user = v_version_author and new.review_scope = 'scholarly' then
    raise exception
      'the author of course version % may not be assigned as its scholarly reviewer',
      new.course_version_id
      using errcode = 'insufficient_privilege';
  end if;

  -- The register must hold them as verified and active. A profile id that
  -- names nobody is left to the foreign key, which says so in its own words.
  if v_reviewer_found
     and (v_reviewer_status is distinct from 'active' or v_reviewer_gone is not null) then
    raise exception
      'reviewer % is not an active reviewer (the register holds them as %); a review is given to somebody verified and active',
      new.reviewer_profile_id,
      case when v_reviewer_gone is not null then 'removed' else v_reviewer_status end
      using errcode = 'insufficient_privilege';
  end if;

  -- The reviewer must hold a live authorisation for every subject this version
  -- requires, at the scope being assigned.
  for v_subject in
    select distinct crr.subject_area_id
      from public.content_review_requirements crr
     where crr.course_version_id = new.course_version_id
       and crr.review_scope = new.review_scope
  loop
    if not public.is_authorised_reviewer(v_reviewer_user, v_subject, new.review_scope) then
      raise exception
        'reviewer % holds no active % authorisation for subject %',
        new.reviewer_profile_id, new.review_scope, v_subject
        using errcode = 'insufficient_privilege';
    end if;
  end loop;

  -- A disqualifying, unresolved conflict blocks the assignment outright.
  if exists (
    select 1 from public.reviewer_conflict_declarations rcd
     where rcd.reviewer_profile_id = new.reviewer_profile_id
       and (rcd.course_version_id = new.course_version_id or rcd.course_version_id is null)
       and rcd.status in ('declared', 'under_assessment', 'disqualifying')
  ) then
    raise exception
      'reviewer % has an unresolved conflict declaration against course version %',
      new.reviewer_profile_id, new.course_version_id
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;
revoke all on function public.validate_review_assignment() from public, anon, authenticated;

comment on function public.validate_review_assignment() is
  'An assignment names an active reviewer who is not the author of a version they would approve, who is authorised for every subject the version requires at that scope, and who has no conflict unheard or found disqualifying.';

-- ---------------------------------------------------------------------------
-- 2. Who may decide one
-- ---------------------------------------------------------------------------
-- The body of 20261281164000 with one question added, marked below.
create or replace function public.validate_review_decision()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_assignment public.content_review_assignments;
  v_reviewer_user uuid;
  v_reviewer_status text;
  v_reviewer_gone timestamptz;
  v_caller uuid := public.current_user_id();
begin
  -- Locked, so that two decisions sent at once are judged one after the
  -- other and the second sees the assignment the first one completed.
  select * into v_assignment from public.content_review_assignments
   where id = new.review_assignment_id
     for update;

  if v_assignment.course_version_id <> new.course_version_id
     or v_assignment.review_scope <> new.review_scope then
    raise exception
      'decision % does not match the version and scope of its assignment', new.id
      using errcode = 'check_violation';
  end if;

  select rp.user_id, rp.reviewer_status, rp.deleted_at
    into v_reviewer_user, v_reviewer_status, v_reviewer_gone
    from public.reviewer_profiles rp where rp.id = v_assignment.reviewer_profile_id;

  if v_reviewer_user <> new.decided_by then
    raise exception
      'decisions must be recorded by the assigned reviewer, not by %', new.decided_by
      using errcode = 'insufficient_privilege';
  end if;

  -- Added by this migration. Whoever was active when the review was given may
  -- have been suspended, or have withdrawn, since. Asked whoever is calling.
  if v_reviewer_status is distinct from 'active' or v_reviewer_gone is not null then
    raise exception
      'reviewer % is not an active reviewer (the register holds them as %); no decision is recorded in their name',
      v_assignment.reviewer_profile_id,
      case when v_reviewer_gone is not null then 'removed' else coalesce(v_reviewer_status, 'unknown') end
      using errcode = 'insufficient_privilege';
  end if;

  -- An offer nobody accepted, a review that was declined or cancelled, and a
  -- review already decided are not open. With no session (the server's own
  -- key) the state is not asked about, as it was not before.
  if v_caller is not null
     and v_assignment.assignment_status not in ('accepted', 'in_progress') then
    raise exception
      'a decision is recorded on a review that was accepted and is still open; this one is %',
      v_assignment.assignment_status
      using errcode = 'check_violation';
  end if;

  -- The same question that is asked when an assignment is made, asked again
  -- when it is decided: a conflict declared since then bars the decision.
  if exists (
    select 1 from public.reviewer_conflict_declarations rcd
     where rcd.reviewer_profile_id = v_assignment.reviewer_profile_id
       and (rcd.course_version_id = new.course_version_id or rcd.course_version_id is null)
       and rcd.status in ('declared', 'under_assessment', 'disqualifying')
  ) then
    raise exception
      'reviewer % has an unresolved conflict declaration against course version %; no decision is recorded until it is heard',
      v_assignment.reviewer_profile_id, new.course_version_id
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;
revoke all on function public.validate_review_decision() from public, anon, authenticated;

comment on function public.validate_review_decision() is
  'A decision comes from the reviewer its assignment names, who is still an active reviewer, on that version and scope, while the review is accepted and open, and not while a conflict they declared is unheard or disqualifying.';
