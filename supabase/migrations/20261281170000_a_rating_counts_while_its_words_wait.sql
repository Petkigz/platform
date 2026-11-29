-- A learner's rating counts from the moment it is given. Only the words wait.
--
-- WHY THIS EXISTS
-- ---------------
-- Decided by the owner on 2026-11-29: "Go with your recommendation for item
-- 7", item 7 being the last of the list in docs/remaining.md ("A learner's
-- rating waits with their words"), and the recommendation being this.
--
-- Until now `course_review_summary()` counted a review only once it was
-- `visible`. A rating sent with no words is `visible` at once. A rating sent
-- with words is `pending` until a member of staff has read the words, and
-- was in neither the average nor the count until then. So:
--
--   * two learners who gave the same four stars on the same day were treated
--     differently, and the one who took the trouble to say why was the one
--     whose rating was left out;
--   * a learner whose rating already counted, and who then added a sentence
--     to it, took their own rating out of the average until staff got to it;
--   * a queue nobody had read for a week held a week of ratings as well as
--     a week of words.
--
-- What is held is held because somebody has to read it before the public
-- does. A number from one to five has nothing to read: the first migration
-- for reviews says so itself ("a rating with no text has nothing to
-- moderate"). The person who may give it is decided when it is written (an
-- enrolment of their own, not the author), and that is the same whether or
-- not words came with it.
--
-- WHAT THIS DOES
-- --------------
-- `course_review_summary()` counts a review that is `visible` or `pending`.
-- The average, the count and the one-to-five rows are taken from the same
-- rows, as before. Nothing else changes:
--
--   * the words of a `pending` review are shown to nobody but their writer
--     and staff, exactly as before: the policy on the table is not touched;
--   * a `withdrawn` review counts for nothing, exactly as before.
--
-- WHAT FOLLOWS FROM IT, AND IS NOT CHANGED HERE
-- ---------------------------------------------
--   * Withdrawing is still the whole review. When staff withdraw a review
--     that waits, its rating leaves an average it was already in; until now
--     it had never been in it. The reason is written, the learner reads it,
--     and the decision is in the audit trail. The other rule, that staff
--     refuse the words and the rating stays, needs a fourth state and a
--     second kind of decision, and is not made here.
--   * A learner whose review was withdrawn may write again. With words, the
--     new review waits and its rating counts at once. Without words it
--     always did.
--   * Publishing a review that waits no longer moves the average: the words
--     appear, and that is all.
--   * The count on a course page can be larger than the number of reviews a
--     visitor can read there. It could before (a rating with no words is
--     counted and has nothing to read); it now also can because words are
--     waiting.
--
-- WHAT IT DOES NOT DO
-- -------------------
--   * It writes no row and changes no table, column, index, policy, trigger
--     or grant. The function keeps its argument list, what it returns, its
--     owner and who may call it: it is replaced where it stands.
--   * It does not look back. A review that is `pending` on the day this is
--     applied begins to count on that day.

create or replace function public.course_review_summary(p_course_id uuid)
returns table (average_rating numeric, review_count bigint, rating_rows jsonb)
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce(round(avg(cr.rating)::numeric, 1), 0)::numeric(3,1),
    count(*),
    coalesce(
      (select jsonb_object_agg(d.rating, d.n)
         from (
           select c.rating, count(*)::int as n
             from public.course_reviews c
            where c.course_id = p_course_id
              and c.visibility_state in ('visible', 'pending')
            group by c.rating
         ) d),
      '{}'::jsonb
    )
  from public.course_reviews cr
  where cr.course_id = p_course_id
    and cr.visibility_state in ('visible', 'pending');
$$;

comment on function public.course_review_summary(uuid) is
  'Every rating that has not been withdrawn: mean, count, and the 1-5 distribution. A review whose words wait for staff is counted; its words are shown to nobody else until they are published. A withdrawn review is in neither number.';

comment on table public.course_reviews is
  'Learner satisfaction, not scholarly approval. Requires an enrolment; a rating counts at once, text is moderated before it appears; one review per learner per course.';
comment on column public.course_reviews.visibility_state is
  'visible counts and is public; pending counts, and its text is held from the public until a person has read it; withdrawn is staff-removed with a reason and counts for nothing.';
