-- Keep guardian consent changes behind the checked, audited SECURITY DEFINER RPCs.
--
-- The hosted metadata review found that `authenticated` still had direct
-- INSERT, UPDATE and DELETE on guardian_relationships. The `gr_insert` check
-- admitted privileged users or an active, non-billing member of the learner's
-- family, without binding guardian_user_id to the caller or requiring a pending
-- status; the UPDATE policy also admitted family/privileged actors. The only
-- relationship triggers were BEFORE UPDATE, so there was no INSERT trigger.
-- Constraints accepted caller-supplied active/verified_at/expiry values. With
-- family.guardian_verification enabled, this could create a current guardian
-- link outside the reviewed consent flow.
--
-- The application already writes through submit_guardian_consent(),
-- decide_guardian_consent() and revoke_guardian_consent(). Account lifecycle and
-- erasure writers are SECURITY DEFINER routines as well. Preserve authenticated
-- reads under gr_read, but make direct writes fail closed even if a permissive RLS
-- policy is added later.
revoke insert, update, delete on table public.guardian_relationships
  from public, anon, authenticated;

drop policy if exists gr_insert on public.guardian_relationships;
drop policy if exists gr_update on public.guardian_relationships;

-- The verification-case queue is also written through the reviewed RPCs. The old
-- ALL policy let governance/platform admins bypass decide_guardian_consent()'s
-- reason, lifetime and audit checks with a direct table update. Keep the existing
-- column-limited read projection, but make its RLS policy SELECT-only.
revoke insert, update, delete on table public.guardian_verification_cases
  from public, anon, authenticated;

drop policy if exists gvc_admin on public.guardian_verification_cases;
create policy gvc_read_admin on public.guardian_verification_cases
  for select to authenticated
  using (
    public.has_role(public.current_user_id(), 'governance_admin')
    or public.has_role(public.current_user_id(), 'platform_admin')
  );

comment on policy gvc_read_admin on public.guardian_verification_cases is
  'Governance/platform admins may read the column-limited queue; writes go through checked consent RPCs.';
