-- Reviewer profiles have one public read path: the safe public projection.
--
-- The original table-level SELECT grant to anon also exposed internal_notes
-- on every active reviewer profile. RLS limits rows, not columns. Revoke that
-- wide grant and grant only the fields intended for public verification.
revoke select on public.reviewer_profiles from anon;
revoke select (id, user_id, reviewer_status, public_bio, internal_notes,
               verified_at, verified_by, created_at, updated_at, deleted_at)
  on public.reviewer_profiles from anon;

grant select (id, reviewer_status, public_bio, verified_at)
  on public.reviewer_profiles to anon;
