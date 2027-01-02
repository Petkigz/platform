-- Reviewer authorization has a public purpose only while it is in force.
--
-- The original rsa_read policy deliberately admitted anon with USING (true),
-- but that made pending, expired, suspended and revoked rows public alongside
-- current approvals. It also exposed approver ids and internal timestamps.
-- Keep the public-verification use case, not the raw register: anon may read
-- only active, in-window authorizations held by an active, non-deleted
-- reviewer, and only the reviewer/subject/scope fields needed to identify it.
--
-- Authenticated reviewers retain their own complete register; governance and
-- platform administrators retain the complete register; other signed-in
-- readers retain only the same current public authorizations. Review decisions
-- still use is_authorised_reviewer(), which remains the authoritative check.

drop policy if exists rsa_read on public.reviewer_subject_authorizations;

create policy rsa_public_read on public.reviewer_subject_authorizations
  for select to anon
  using (
    status = 'active'
    and effective_from <= now()
    and (effective_until is null or effective_until > now())
    and exists (
      select 1
        from public.reviewer_profiles rp
       where rp.id = reviewer_subject_authorizations.reviewer_profile_id
         and rp.reviewer_status = 'active'
    )
  );

create policy rsa_authenticated_read on public.reviewer_subject_authorizations
  for select to authenticated
  using (
    public.has_role(public.current_user_id(), 'governance_admin')
    or public.has_role(public.current_user_id(), 'platform_admin')
    or exists (
      select 1
        from public.reviewer_profiles rp
       where rp.id = reviewer_subject_authorizations.reviewer_profile_id
         and rp.user_id = public.current_user_id()
    )
    or (
      status = 'active'
      and effective_from <= now()
      and (effective_until is null or effective_until > now())
      and exists (
        select 1
          from public.reviewer_profiles rp
         where rp.id = reviewer_subject_authorizations.reviewer_profile_id
           and rp.reviewer_status = 'active'
      )
    )
  );

comment on policy rsa_public_read on public.reviewer_subject_authorizations is
  'Public verification is limited to current authorizations of active reviewers; pending, expired and revoked register entries are private.';
comment on policy rsa_authenticated_read on public.reviewer_subject_authorizations is
  'Governance staff and the reviewer may read the full register; other signed-in readers see only current public authorizations.';

revoke select on public.reviewer_subject_authorizations from anon;
revoke select (id, reviewer_profile_id, subject_area_id, review_scope, status,
               approver, approved_at, effective_from, effective_until,
               created_at, updated_at)
  on public.reviewer_subject_authorizations from anon;

grant select (reviewer_profile_id, subject_area_id, review_scope)
  on public.reviewer_subject_authorizations to anon;
