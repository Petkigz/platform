-- A table-level SELECT grant cannot make columns private for ordinary signed-in
-- readers while still allowing reviewers and governance staff to read their own
-- full register. Keep direct API reads to the public identifier projection, and
-- put private register reads behind a caller-checked SECURITY DEFINER function.

revoke select on public.reviewer_subject_authorizations
  from public, anon, authenticated;
revoke select (id, reviewer_profile_id, subject_area_id, review_scope, status,
               approver, approved_at, effective_from, effective_until,
               created_at, updated_at)
  on public.reviewer_subject_authorizations
  from public, anon, authenticated;

grant select (reviewer_profile_id, subject_area_id, review_scope)
  on public.reviewer_subject_authorizations to anon, authenticated;

-- Full authorization detail is available only to the authorization owner or
-- the governance/platform administrators who run the register. A caller may
-- filter the requested profiles, but cannot broaden the row boundary.
create or replace function public.reviewer_authorization_register(
  p_reviewer_profile_ids uuid[] default null
)
returns table (
  id uuid,
  reviewer_profile_id uuid,
  subject_area_id uuid,
  review_scope text,
  status text,
  approver uuid,
  approved_at timestamptz,
  effective_from timestamptz,
  effective_until timestamptz,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select rsa.id,
         rsa.reviewer_profile_id,
         rsa.subject_area_id,
         rsa.review_scope,
         rsa.status,
         rsa.approver,
         rsa.approved_at,
         rsa.effective_from,
         rsa.effective_until,
         rsa.created_at
    from public.reviewer_subject_authorizations rsa
    join public.reviewer_profiles rp on rp.id = rsa.reviewer_profile_id
   where (p_reviewer_profile_ids is null
          or rsa.reviewer_profile_id = any(p_reviewer_profile_ids))
     and (
       public.has_role(public.current_user_id(), 'governance_admin')
       or public.has_role(public.current_user_id(), 'platform_admin')
       or rp.user_id = public.current_user_id()
     )
   order by rsa.created_at asc, rsa.id asc;
$$;

revoke all on function public.reviewer_authorization_register(uuid[])
  from public, anon, authenticated;
grant execute on function public.reviewer_authorization_register(uuid[])
  to authenticated;

comment on function public.reviewer_authorization_register(uuid[]) is
  'Returns full authorization-register rows only to their reviewer owner or governance/platform administrators; ordinary signed-in and anonymous readers use the identifier-only RLS projection.';

-- The page needs a count, not the underlying status and date columns. Reuse the
-- database's authoritative eligibility check so this cannot overcount a future
-- authorization or a reviewer whose verified subject qualification has lapsed.
create or replace function public.count_authorised_reviewers(
  p_subject_area_id uuid,
  p_scope text
)
returns integer
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_user_id();
begin
  if v_actor is null then
    raise exception 'sign in to count authorised reviewers'
      using errcode = 'insufficient_privilege';
  end if;

  if p_scope not in ('scholarly', 'technical') then
    raise exception 'invalid review scope'
      using errcode = 'check_violation';
  end if;

  return (
    select count(distinct rp.id)::integer
      from public.reviewer_profiles rp
     where public.is_authorised_reviewer(rp.user_id, p_subject_area_id, p_scope)
  );
end;
$$;

revoke all on function public.count_authorised_reviewers(uuid, text)
  from public, anon, authenticated;
grant execute on function public.count_authorised_reviewers(uuid, text)
  to authenticated;

comment on function public.count_authorised_reviewers(uuid, text) is
  'Returns only a count to signed-in callers, using is_authorised_reviewer() as the authority; no authorization status, timestamps, approver ids or qualification rows are returned.';
