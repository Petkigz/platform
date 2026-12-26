/**
 * The last part of a course's address, `/courses/<slug>`.
 *
 * Until 2026-11-29 the address took `a-z`, `0-9` and hyphens, so a title in
 * Arabic, Bengali, Chinese, Tamil or Russian was given an address nobody
 * chose (`course-3f9a2c1b0d`). The owner's decision that day: a title that is
 * not in Latin letters stays in its own language. So the address now carries
 * the title's own letters (`/courses/مقدمة-في-التجويد`), and the column's
 * check was widened to take them (migration 20261281166000).
 *
 * No Supabase and no React in this file: the pages that read an address and
 * the library that makes one both use it.
 */

/**
 * What the column refuses, apart from an empty slug and a misplaced hyphen.
 * The same list, character for character, as the check in migration
 * 20261281166000 (`course-address.test.ts` compares the two): everything a
 * Latin keyboard types except `a-z`, `0-9` and `-`, and what cannot be seen
 * or sets the direction of text.
 */
export const SLUG_REFUSED =
  /[\u0001-\u002c\u002e\u002f\u003a-\u0060\u007b-\u00a0\u00ad\u034f\u061c\u115f\u1160\u1680\u17b4\u17b5\u180b-\u180f\u2000-\u200b\u200e\u200f\u2028-\u202f\u205f-\u206f\u3000\u3164\ue000-\uf8ff\ufe00-\ufe0f\ufeff\uffa0\ufff0-\uffff\u{e0000}-\u{e0fff}]/u;

/** Whether the column would take this slug (the check, not the unique index). */
export function isCourseSlug(slug: string): boolean {
  return slug !== '' && !slug.includes('\u0000') && !/^-|-$|--/u.test(slug) && !SLUG_REFUSED.test(slug);
}

/** The form every address had before 2026-11-29, and that a title in Latin letters still has. */
export function isPlainSlug(slug: string): boolean {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/u.test(slug);
}

/** The longest an address made here is, counted in characters and not in bytes. */
export const COURSE_SLUG_MAX = 60;

/**
 * The slug of a title, in the title's own letters.
 *
 * A title in Latin letters gives what it always gave: lower case, the accents
 * taken off, a hyphen for everything between words (`Introducción al tajwid`
 * is `introduccion-al-tajwid`). Any other letter is kept as written, in lower
 * case where its script has one. An accent comes off a Latin letter only: on a
 * Cyrillic or Greek letter it is part of the spelling (й is not и), and the
 * vowel marks of Arabic and the vowel signs of the Indic scripts are letters
 * to the people who read them.
 *
 * What is left out: every character that is not a letter, a digit or a mark
 * on one; marks with no letter to stand on; what cannot be seen. The two
 * zero-width joiners stay only between letters, where Persian and several
 * Indic scripts spell with them.
 *
 * `''` when the title has no letter and no digit (`???`, an emoji).
 */
export function courseSlug(title: string): string {
  const slug = [...title
    .normalize('NFKD')
    .toLowerCase()
    .replace(/([a-z])[\u0300-\u036f]+/gu, '$1')
    .normalize('NFC')
    // What cannot be seen is taken out without breaking the word it is in.
    .replace(/(?![\u200c\u200d])\p{Cf}/gu, '')
    .replace(/[\u034f\u115f\u1160\u17b4\u17b5\u180b-\u180f\u3164\ufe00-\ufe0f\uffa0\u{e0100}-\u{e01ef}]/gu, '')
    .replace(/[^\p{L}\p{N}\p{M}\u200c\u200d]+/gu, '-')
    .replace(/[\u200c\u200d]+/gu, (run) => run.charAt(0))
    .replace(/(^|-)[\p{M}\u200c\u200d]+/gu, '$1')
    .replace(/(?<![\p{L}\p{M}])[\u200c\u200d]|[\u200c\u200d](?!\p{L})/gu, '')
    .replace(/^-+|-+$/gu, '')]
    // By character: a cut by UTF-16 unit could leave half of one.
    .slice(0, COURSE_SLUG_MAX)
    .join('')
    // The cut can land on a hyphen or leave a joiner with nothing after it.
    .replace(/[-\u200c\u200d]+$/gu, '');
  // A character this function has no rule for and the column refuses would be
  // a refusal the teacher cannot act on; the caller gives such a title an
  // address nobody chose instead.
  return slug === '' || isCourseSlug(slug) ? slug : '';
}

/** Ten letters and digits nobody chose. */
function spareTail(): string {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 10);
}

/**
 * The address nobody chose, for the one case left that needs it: a database
 * that has not yet taken migration 20261281166000 refuses an address in other
 * letters, and the course is created all the same. `course-3f9a2c1b0d` when
 * the title has no Latin letter, `tajweed-3f9a2c1b0d` when it has some.
 */
export function spareCourseSlug(title: string, tail: () => string = spareTail): string {
  const kept = title
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/gu, '')
    .replace(/[^a-z0-9]+/gu, '-')
    .replace(/^-+|-+$/gu, '')
    .slice(0, 49)
    .replace(/-+$/gu, '');
  return `${kept === '' ? 'course' : kept}-${tail()}`;
}

/**
 * The slug a page was asked for. The framework hands a page the segment as
 * the browser sent it, which for any letter outside ASCII is percent-encoded
 * (measured 2026-11-29: the page's metadata and the page itself were handed
 * two different forms of one address). A slug holds no `%`, so decoding one
 * that was already decoded changes nothing; one that cannot be decoded is
 * left as it came and finds no course.
 */
export function slugFromAddress(segment: string): string {
  try {
    return decodeURIComponent(segment).normalize('NFC');
  } catch {
    return segment;
  }
}

/** A course's path, safe to put in a redirect or a header as well as in a link. */
export function coursePath(slug: string, rest = ''): string {
  return `/courses/${encodeURIComponent(slug)}${rest}`;
}
