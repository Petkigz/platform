-- Free-preview media is a signed-in benefit. Public course and lesson metadata
-- may remain discoverable, but lesson resources (including external media URLs)
-- must never be readable to an anonymous session, even while the preview flag is
-- on. The page and media-byte routes also require a signed-in account; this RLS
-- boundary protects direct PostgREST access and future routes.

drop policy if exists lesson_resources_read on public.lesson_resources;
create policy lesson_resources_read on public.lesson_resources
  for select to authenticated
  using (
    public.current_user_id() is not null
    and exists (
      select 1
        from public.lessons l
        join public.course_sections cs on cs.id=l.section_id
       where l.id=lesson_resources.lesson_id
         and (public.can_read_version(cs.course_version_id)
              or public.can_review_version(cs.course_version_id))
         and (
           public.can_author_version(cs.course_version_id)
           or public.can_review_version(cs.course_version_id)
           or public.can_access_lesson_entitlement_now(l.id)
           or (
             lesson_resources.access_classification='public_preview'
             and l.is_preview
             and public.setting_bool('learning.previews',false)
           )
         )
    )
  );

revoke select on public.lesson_resources from anon;
grant select on public.lesson_resources to authenticated;

comment on policy lesson_resources_read on public.lesson_resources is
  'Signed-in callers only. Public-preview resources bypass course payment only when the preview flag is enabled; anonymous sessions never receive resource rows or their media URLs.';
