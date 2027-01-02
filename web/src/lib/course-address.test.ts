import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import {
  COURSE_SLUG_MAX, SLUG_REFUSED, coursePath, courseSlug, isCourseSlug, isPlainSlug, slugFromAddress, spareCourseSlug,
} from './course-address.ts';
import { safeNextPath } from './auth.ts';

// The owner's decision, 2026-11-29: a course whose title is not in Latin
// letters keeps it in its own language. The address carries those letters.

const migration = readFileSync(
  new URL('../../../supabase/migrations/20261281166000_course_address_in_its_own_letters.sql', import.meta.url),
  'utf8',
);

test('a title in Latin letters has the address it always had', () => {
  assert.equal(courseSlug('Introduction to Tajweed'), 'introduction-to-tajweed');
  assert.equal(courseSlug('Introducción al tajwid'), 'introduccion-al-tajwid');
  assert.equal(courseSlug('Việc học'), 'viec-hoc');
  assert.equal(courseSlug('  Fiqh: level 2!  '), 'fiqh-level-2');
  assert.equal(courseSlug('Ａ１'), 'a1');
  assert.equal(courseSlug('İstanbul'), 'istanbul');
  for (const title of ['Introduction to Tajweed', 'Việc học', 'x'.repeat(200), 'a '.repeat(100), `${'ab-'.repeat(19)}ab cd`, '1']) {
    assert.ok(isPlainSlug(courseSlug(title)), title);
  }
});

test('a title in other letters is its own address', () => {
  assert.equal(courseSlug('مقدمة في التجويد'), 'مقدمة-في-التجويد');
  assert.equal(courseSlug('তাজবিদ পরিচিতি'), 'তাজবিদ-পরিচিতি');
  assert.equal(courseSlug('泰吉威德入门'), '泰吉威德入门');
  assert.equal(courseSlug('தஜ்வீத் அறிமுகம்'), 'தஜ்வீத்-அறிமுகம்');
  // Lower case where the script has one; й keeps its mark, which is its spelling.
  assert.equal(courseSlug('Таджвид: Первый урок'), 'таджвид-первый-урок');
  assert.equal(courseSlug('Τατζουίντ'), 'τατζουίντ');
  // Both halves of a mixed title are kept.
  assert.equal(courseSlug('Tajweed مقدمة'), 'tajweed-مقدمة');
  assert.equal(courseSlug('تجويد 1'), 'تجويد-1');
  // A Latin letter with no plain form is kept as written; the accent beside it comes off as before.
  assert.equal(courseSlug('Başlangıç'), 'baslangıc');
  // The vowel marks of Arabic are kept, on the letters they stand on.
  assert.equal(courseSlug('تَجْوِيد'), 'تَجْوِيد');
  // A presentation form is the letters it draws.
  assert.equal(courseSlug('ﻻ'), 'لا');
  // Two courses with one title have one address, and the second is told the name is taken, as in English.
  assert.equal(courseSlug('مقدمة في التجويد'), courseSlug(' مقدمة  في التجويد! '));
});

test('what cannot be seen is not in an address, and the joiners stay only between letters', () => {
  // Persian spells with the zero-width non-joiner.
  assert.equal(courseSlug('می\u200cخواهم'), 'می\u200cخواهم');
  assert.equal(courseSlug('\u200cمی\u200c\u200cخواهم\u200c 1\u200c2'), 'می\u200cخواهم-12');
  // Marks that set direction, a soft hyphen, a zero-width space, a byte-order mark: gone, and the word is whole.
  assert.equal(courseSlug('\u202eab\u200ec\u00add\u200be\ufefff\u061cg\u2066h\u2069'), 'abcdefgh');
  // A mark with no letter to stand on, a variation selector, a filler.
  assert.equal(courseSlug('\u064eتجويد \u0301x'), 'تجويد-x');
  assert.equal(courseSlug('a\ufe0fb\u3164c\u034fd'), 'abcd');
  // Nothing with a letter or a digit in it: no address.
  for (const title of ['???', '—', '📖', '\u200c', '\u064e', ' \u202e ', '']) assert.equal(courseSlug(title), '', JSON.stringify(title));
});

test('every address made here passes the column’s check, however long or odd the title', () => {
  const titles = [
    'Introduction to Tajweed', 'مقدمة في التجويد', 'Tajweed مقدمة', 'x'.repeat(200), 'a '.repeat(100), 'Başlangıç', '1',
    'مقدمة '.repeat(40), '𠀀'.repeat(80), `${'ab'.repeat(29)}𠀀𠀀𠀀`, `${'a'.repeat(59)} b`, `${'می'.repeat(29)}م\u200cخ`,
    'a/b?c#d%e&f.g_h~i', 'A\tB\nC', 'ǅ ǈ ß ẞ', 'x\u0000y', '\ue000 private \uf8ff', 'tag\u{e0041}s', '한국어 강좌', 'ｶﾞｲﾄﾞ', 'ไทย๑๒๓',
  ];
  for (const title of titles) {
    const slug = courseSlug(title);
    assert.ok(isCourseSlug(slug), `${JSON.stringify(title)} → ${JSON.stringify(slug)}`);
    assert.ok([...slug].length <= COURSE_SLUG_MAX, title);
    assert.equal(slug, slug.normalize('NFC'), title);
    assert.doesNotMatch(slug, /[A-Z\s]/u, title);
    // Made again from itself it is itself: an address is not a title that still needs work.
    assert.equal(courseSlug(slug), slug, title);
  }
  // The cut is by character and never leaves a hyphen or half a character at the end.
  assert.equal(courseSlug(`${'a'.repeat(59)} b`), 'a'.repeat(59));
  assert.equal(courseSlug('𠀀'.repeat(80)), '𠀀'.repeat(60));
});

test('the check here is the check in the migration, character for character', () => {
  const inSql = /slug !~ '(\[[^']+\])'/u.exec(migration)?.[1];
  assert.ok(inSql, 'the migration holds the list');
  // PostgreSQL writes a character beyond the first plane as \UXXXXXXXX; this file as \u{X}.
  const asHere = inSql.replace(/\\U000([0-9a-f]{5})/gu, '\\u{$1}');
  assert.equal(SLUG_REFUSED.source, asHere);
  assert.match(migration, /slug <> ''\s+and slug !~ '\^-\|-\$\|--'/u);

  // Everything the old check took, the new one takes: no course that exists can fail it.
  for (const slug of ['a', '0', 'a-b', 'tajwid-for-beginners', 'course-3f9a2c1b0d', 'a1-b2-c3', 'x'.repeat(200)]) {
    assert.ok(isPlainSlug(slug) && isCourseSlug(slug), slug);
  }
  // Every character of the first 128 is taken exactly when the old check took it.
  for (let code = 1; code < 128; code += 1) {
    const ch = String.fromCharCode(code);
    assert.equal(isCourseSlug(`a${ch}b`), /[a-z0-9-]/u.test(ch), `U+${code.toString(16)}`);
  }
  for (const slug of ['', '-a', 'a-', 'a--b', '-', 'A', 'a b', 'a\u00a0b', 'a\u200bb', 'a\u202eb', 'a\u061cb', 'a\ufeffb', 'a\ufe0fb', 'a\ue000b', 'a\u{e0041}b', 'a\u3000b', 'a\u0000b']) {
    assert.equal(isCourseSlug(slug), false, JSON.stringify(slug));
  }
});

test('the address nobody chose is still made for a database that refuses the letters', () => {
  const tail = () => 'abcdef0123';
  assert.equal(spareCourseSlug('مقدمة في التجويد', tail), 'course-abcdef0123');
  assert.equal(spareCourseSlug('Tajweed مقدمة', tail), 'tajweed-abcdef0123');
  assert.equal(spareCourseSlug('Başlangıç', tail), 'baslang-c-abcdef0123');
  assert.equal(spareCourseSlug(`${'long'.repeat(20)} مقدمة`, tail).length, 60);
  for (const title of ['مقدمة', 'Tajweed مقدمة', `${'ab-'.repeat(19)}ab cd`, '???', 'İ']) assert.ok(isPlainSlug(spareCourseSlug(title)), title);
  assert.notEqual(spareCourseSlug('مقدمة'), spareCourseSlug('مقدمة'));
});

test('a page reads the slug it was asked for, in whichever form it was handed', () => {
  const slug = 'مقدمة-في-التجويد';
  assert.equal(slugFromAddress(encodeURIComponent(slug)), slug);
  assert.equal(slugFromAddress(slug), slug);
  assert.equal(slugFromAddress('tajwid-basics'), 'tajwid-basics');
  // A browser may send the letters decomposed; the stored slug is composed.
  assert.equal(slugFromAddress(encodeURIComponent('آ'.normalize('NFD'))), 'آ');
  // What cannot be decoded is left as it came, and finds nothing.
  assert.equal(slugFromAddress('%E0%A4%A'), '%E0%A4%A');
  assert.equal(slugFromAddress('100%'), '100%');
});

test('a course’s path can go in a link, a redirect and the way back after signing in', () => {
  assert.equal(coursePath('tajwid-basics'), '/courses/tajwid-basics');
  assert.equal(coursePath('تجويد', '/buy'), '/courses/%D8%AA%D8%AC%D9%88%D9%8A%D8%AF/buy');
  assert.match(coursePath('مقدمة-في-التجويد'), /^[\x21-\x7e]+$/u);
  // Sign-in is handed the path decoded once by the query string, and sends the reader back to the same course.
  assert.equal(safeNextPath('/courses/تجويد/buy'), coursePath('تجويد', '/buy'));
  assert.equal(safeNextPath(coursePath('تجويد', '/buy')), coursePath('تجويد', '/buy'));
});
