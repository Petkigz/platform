-- A course's address may be written in the letters of its title.
--
-- WHY THIS EXISTS
-- ---------------
-- `courses.slug` is the last part of a course's address (`/courses/<slug>`).
-- Since 20261016000300 the column has taken `a-z`, `0-9` and single hyphens
-- and nothing else. A title in Arabic, Bengali, Chinese, Tamil, Thai or
-- Cyrillic has none of those, so since 2026-11-28 the application has given
-- such a course an address nobody chose (`course-3f9a2c1b0d`), on a platform
-- whose pages are written in those languages.
--
-- The owner's decision, 2026-11-29: a title that is not in Latin letters stays
-- in its own language. So the address may now carry the title's own letters:
-- `/courses/مقدمة-في-التجويد`. A browser shows that address as written and
-- sends it encoded; nothing else about a course changes.
--
-- WHAT IT CHANGES
-- ---------------
-- One check constraint on one column. No row, no function, no policy, no
-- privilege. Every slug the old check allowed is allowed by the new one (it is
-- tested on every form the old pattern can take), so no existing row can fail
-- it and no existing address changes.
--
-- WHAT THE NEW CHECK HOLDS
-- ------------------------
--   * Of the characters a keyboard in Latin letters types, still only `a-z`,
--     `0-9` and the hyphen: no capital, no space, and none of `/ ? # % & .`,
--     which mean something in an address.
--   * Hyphens still stand singly and between other characters.
--   * Any other character is allowed unless it is one nobody can see or one
--     that changes the order text is drawn in: the controls after U+007F, the
--     no-break and other spaces, the soft hyphen, the zero-width space, the
--     marks and overrides that set direction (the Arabic letter mark among
--     them), the line and paragraph separators, the invisible operators, the
--     fillers and joiners that draw nothing, the variation selectors, the
--     private-use characters (no two machines draw those alike), the
--     byte-order mark, the specials at the end of the plane and the tag
--     characters. Two addresses that look the same on a screen would
--     otherwise be two courses.
--   * This is a list of what was found to be invisible, not a proof that
--     nothing else is: two different addresses can still look alike (a Latin
--     `a` and a Cyrillic `а` do). The unique index keeps them two courses and
--     each title is on its page; nothing here decides which is the real one.
--   * The zero-width non-joiner and joiner (U+200C, U+200D) ARE allowed:
--     Persian and several Indic scripts spell ordinary words with them. The
--     application keeps them only between two letters.
--
-- The pattern names characters by their code, so it means the same whatever
-- locale the database was created with. It does not ask whether a character
-- is a letter (the application does, when it makes the address): what a
-- database calls a letter depends on its locale, and the hosted database and
-- the one the suites run on were not created with the same one.
--
-- It does not ask for lower case outside `A-Z` either, for the same reason;
-- the application lowers the title before it makes the address.
--
-- NOT DONE HERE
-- -------------
-- Courses that already have an address nobody chose keep it: an address that
-- has been given out is not changed under the people who hold it.
-- `learning_paths.slug`, `instructor_public_profiles.slug` and
-- `policy_documents.slug` are as they were; those are typed by the person,
-- not made from a title.

alter table public.courses drop constraint courses_slug_check;

alter table public.courses add constraint courses_slug_check check (
  slug <> ''
  and slug !~ '^-|-$|--'
  and slug !~ '[\u0001-\u002c\u002e\u002f\u003a-\u0060\u007b-\u00a0\u00ad\u034f\u061c\u115f\u1160\u1680\u17b4\u17b5\u180b-\u180f\u2000-\u200b\u200e\u200f\u2028-\u202f\u205f-\u206f\u3000\u3164\ue000-\uf8ff\ufe00-\ufe0f\ufeff\uffa0\ufff0-\uffff\U000e0000-\U000e0fff]'
);

comment on constraint courses_slug_check on public.courses is
  'The last part of a course''s address: a-z, 0-9 and single hyphens as before, and since 2026-11-29 any letters of the title''s own script. No space, no capital A-Z, no character that means something in an address, none that cannot be seen or that sets the direction of text.';
