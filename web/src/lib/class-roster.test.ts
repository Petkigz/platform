import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { LOCALES, languageShownFor } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { TROS } from './i18n/messages/tros.ts';
import {
  PACES,
  PACE_KEY,
  ROSTER_CLASS_STATUS_KEY,
  ROSTER_ENROLMENT_KEY,
  ROSTER_UNSHOWN,
  ROSTER_UNSHOWN_KEY,
  aroundGap,
  enrolmentKeyOf,
  rosterMissing,
  rosterUnshownOf,
} from './class-roster.ts';
import { CLASS_STATUSES } from './class-edit.ts';
import { STALL_DAYS, mapAnalyticsError, paceLabel, paceOf } from './cohort-analytics.ts';
import type { CohortLearnerProgress } from './cohort-analytics.ts';

// The page of one class for the teacher who made it
// (`/teach/[courseId]/cohorts/[cohortId]`), put into the reader's language
// on 2026-11-30. What this file holds to:
//
//   * every sentence is written in every language the page is served in, and
//     what a learner's page or the teacher's other pages already say is
//     asked for there and has no copy here;
//   * where a learner stands is a name, and the page and the file make
//     their own words from the same name;
//   * a list that could not be read is said to be unread, switched off or
//     not the reader's, in the reader's language, and nothing the database
//     said is printed;
//   * the page has no English of its own, draws no moment on the server's
//     clock, and throws nothing.

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/^\s*\/\/.*$/gmu, '');
const blanks = (text: string) => [...text.matchAll(/\{([a-zA-Z]+)\}/gu)].map((m) => m[1]).sort().join(',');
/** Prose written straight into the markup: words between a tag's end and the next tag's start. */
const proseIn = (source: string) =>
  [...source.matchAll(/>\s*([A-Z][a-z]+(?: [A-Za-z’']+)+[^<>{}]*)\s*</gu)].map((m) => m[1]!.trim());
/** A quoted sentence: two words or more, which no class name, key or address is. */
const quotedIn = (source: string) =>
  [...source.matchAll(/'([^'\n]*[A-Za-z]+ [A-Za-z]+[^'\n]*)'/gu)].map((m) => m[1]!).filter((text) => !/^[a-z0-9 -]+$/u.test(text));

const LIB = read('./class-roster.ts');
const PAGE = read('../app/teach/[courseId]/cohorts/[cohortId]/page.tsx');
const CSV = read('./cohort-csv.ts');

type Key = keyof typeof en;
const KEYS = (Object.keys(en) as Key[]).filter((key) => key.startsWith('tros.'));
const LANGUAGES = LOCALES.map((l) => l.code).filter((code) => code !== 'en' && !Object.hasOwn(HELD_FOR_REVIEW, code));

// What the page asks for under the name it already has.
const BORROWED: Key[] = [
  'course.cohortStatusDraft', 'course.cohortStatusOpen', 'course.cohortStatusClosed', 'course.cohortStatusCancelled',
  'learn.statusCompleted', 'learn.statusWithdrawn', 'learn.statusSuspended', 'learn.statusExpired',
];
const PAGE_BORROWED: Key[] = [
  'tcrs.eyebrow', 'tcrs.unread', 'tcrs.back', 'tcrs.version', 'cparts.classesTitle', 'cparts.classNoEnd',
  'course.cohortStarts', 'course.cohortEnds', 'tcls.unread', 'tcls.toRoster', 'live.backToCourse',
  'family.ages', 'family.bandAdult', 'learn.lessonsDone',
];
/** The sentences that end with what the page puts into them. */
const ENDS_WITH: Partial<Record<Key, string>> = {
  'tros.fewer': 'count',
  'tros.pStalled': 'count',
  'tros.open': 'count',
  'tros.joined': 'date',
  'tros.seen': 'date',
  'tros.enrolment': 'status',
};

const row = (over: Partial<CohortLearnerProgress> = {}): CohortLearnerProgress => ({
  learnerProfileId: 'a',
  displayName: 'Amina',
  learnerType: 'child',
  ageBand: '8-10',
  joinedAt: '2026-11-01T08:00:00Z',
  enrolmentId: 'e',
  enrolmentStatus: 'active',
  lessonsCompleted: 0,
  lessonsInProgress: 0,
  lessonsInVersion: 10,
  lastSeenAt: null,
  ...over,
});

test('tros. is written in every language the page is served in', () => {
  assert.equal(KEYS.length, 26);
  assert.equal(LANGUAGES.length, 27);
  assert.deepEqual(Object.keys(TROS).sort(), [...LANGUAGES].sort());
  for (const code of LANGUAGES) {
    const own = TROS[code];
    assert.ok(own, code);
    assert.deepEqual(Object.keys(own).sort(), [...KEYS].sort(), code);
    for (const key of KEYS) {
      const value: string = own[key]!;
      assert.ok(value.trim() !== '' && value === value.trim(), `${code} ${key}`);
      assert.doesNotMatch(value, / {2}/u, `${code} ${key}`);
      assert.equal(blanks(value), blanks(en[key]), `${code} ${key} changed its gaps`);
      assert.equal(CATALOGUES[code]?.[key], value, `${code} ${key} is served`);
      // No word of this part is also the English one, in any language.
      assert.notEqual(value, en[key], `${code} ${key} is the English sentence`);
    }
    const all = Object.values(own).join('\n');
    if (code.startsWith('zh')) assert.ok(!all.includes('您'), code);
    // Uzbek writes its two apostrophes with U+02BB and U+02BC, never a quotation mark.
    if (code === 'uz') assert.doesNotMatch(all, /['\u2018\u2019`]/u);
    // French puts a no-break space before a colon, a semicolon, a question mark and an exclamation mark.
    if (code === 'fr') for (const value of Object.values(own)) assert.doesNotMatch(value!, /[^\u00a0][:;?!]/u, value!);
    // Thai ends a sentence with a space, not a full stop.
    if (code === 'th') for (const value of Object.values(own)) assert.doesNotMatch(value!, /\.$/u, value!);
    // Nepali ends a sentence with a danda.
    if (code === 'ne') assert.doesNotMatch(all, /[^.…]\.(?:\s|$)/u);
    assert.equal(languageShownFor(code, 'tros').code, code);
    // What is borrowed is written in that language too, so no English word stands on the page.
    for (const key of [...BORROWED, ...PAGE_BORROWED]) {
      const value = CATALOGUES[code]?.[key];
      assert.ok(typeof value === 'string' && value.trim() !== '', `${code} ${key}`);
    }
  }
  // A language held for review is shown the page in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'tros').code, 'en', code);
});

test('nothing an older part already says is said again, and a sentence with a gap ends with it', () => {
  const older = new Set((Object.keys(en) as Key[]).filter((key) => !key.startsWith('tros.')).map((key) => en[key]));
  assert.deepEqual(KEYS.filter((key) => older.has(en[key])), []);
  assert.equal(new Set(KEYS.map((key) => en[key])).size, KEYS.length);

  assert.deepEqual(KEYS.filter((key) => blanks(en[key]) !== '').sort(), Object.keys(ENDS_WITH).sort());
  for (const [key, gap] of Object.entries(ENDS_WITH) as [Key, string][]) {
    assert.equal(blanks(en[key]), gap, key);
    assert.ok(en[key].endsWith(`{${gap}}`), key);
    for (const code of LANGUAGES) assert.ok(TROS[code]![key]!.endsWith(`{${gap}}`), `${code} ${key}`);
  }
  // The page says "class" and never the database's word for one, and names no switch by the name the code has for it.
  for (const key of KEYS) {
    assert.doesNotMatch(en[key], /cohort/iu, key);
    assert.doesNotMatch(en[key], /learning\.cohorts|delivery\.analytics|analytics/iu, key);
  }
  // The file is English whatever the page is in, and the page says so in every language.
  assert.match(en['tros.sheetNote'], /The file is in English\.$/u);
  for (const text of ['Learner', 'Adult or child', 'Where they are']) assert.ok(CSV.includes(`'${text}'`), text);
});

test('every name has a sentence, and every sentence is asked for', () => {
  const lib = strip(LIB);
  const page = strip(PAGE);
  const inLib = [...new Set([...lib.matchAll(/'(tros\.[A-Za-z]+)'/gu)].map((m) => m[1]))];
  const inPage = [...new Set([...page.matchAll(/'(tros\.[A-Za-z]+)'/gu)].map((m) => m[1]))];
  // The lib holds the sentences that go by a name; the page asks for the rest itself, and for none twice over.
  assert.deepEqual(inLib.sort(), [...new Set([...Object.values(PACE_KEY), ...Object.values(ROSTER_UNSHOWN_KEY)])].sort());
  assert.deepEqual([...new Set([...inLib, ...inPage])].sort(), [...KEYS].sort());
  // "Has finished" and "Working through it" head a number as well as standing beside a learner.
  assert.deepEqual(inLib.filter((key) => inPage.includes(key)).sort(), ['tros.pFinished', 'tros.pWorking']);

  for (const key of BORROWED) assert.ok(lib.includes(`'${key}'`), key);
  for (const key of PAGE_BORROWED) assert.ok(page.includes(`'${key}'`), key);
  for (const key of [...BORROWED, ...PAGE_BORROWED]) assert.ok(typeof en[key] === 'string' && String(en[key]).trim().length > 0, key);

  // One sentence to a name, and no two names share one.
  assert.deepEqual(Object.keys(PACE_KEY).sort(), [...PACES].sort());
  assert.equal(new Set(Object.values(PACE_KEY)).size, PACES.length);
  assert.deepEqual(Object.keys(ROSTER_UNSHOWN_KEY), [...ROSTER_UNSHOWN]);
  assert.equal(new Set(Object.values(ROSTER_UNSHOWN_KEY)).size, ROSTER_UNSHOWN.length);
  // A class has four states and each has the learner's word for it.
  assert.deepEqual(Object.keys(ROSTER_CLASS_STATUS_KEY), [...CLASS_STATUSES]);
});

test('the page has no English of its own, no clock of the server and nothing thrown', () => {
  const page = strip(PAGE);
  assert.deepEqual(proseIn(page), []);
  assert.deepEqual(quotedIn(page).filter((text) => !/^(teach class roster|container section|notice |badge |muted |btn |card |it was answered)/u.test(text) && !text.startsWith('@/')), []);
  assert.deepEqual(quotedIn(strip(LIB)), []);
  // A moment is drawn by the component that knows the reader's clock.
  assert.doesNotMatch(page, /toLocale(?:Date|Time)?String/u);
  assert.match(page, /<LocalTime iso=\{iso\} locale=\{code\} \/>/u);
  // What could not be read is said in place: the page throws only inside a read that is caught.
  assert.doesNotMatch(page, /throw new Error\(courseError/u);
  assert.equal([...page.matchAll(/throw new Error/gu)].length, 1);
  assert.match(page, /readOrNull\('the version', async \(\) => \{[\s\S]*?throw new Error\(error\.message\)/u);
  // The database's sentence goes to the log and never to the page.
  assert.doesNotMatch(page, /result\.message/u);
  assert.equal([...page.matchAll(/result\.said/gu)].length, 1);
  assert.match(page, /console\.error\(`teach class roster: the people in the class were refused: \$\{result\.said\}`\)/u);
  // No switch is named by the name the code has for it, and no layout is typed into the markup but the width of a bar.
  assert.doesNotMatch(page, /<code>/u);
  assert.equal([...page.matchAll(/style=\{\{/gu)].length, 1);
  assert.match(page, /<span style=\{\{ width: `\$\{percent\}%` \}\} \/>/u);
  // The people are asked for only while both switches are on, and the page asks nobody's role.
  assert.match(page, /if \(enabled\) \{[\s\S]*?fetchCohortProgress\(supabase, cohortId\)/u);
  assert.doesNotMatch(page, /user_roles|hasAnyRole|is_staff/u);
  assert.match(page, /languageShownFor\(locale, 'tros'\)/u);
});

test('a list that is not a list is called by one of three names', () => {
  assert.deepEqual([...ROSTER_UNSHOWN], ['off', 'notYours', 'unread']);
  // What the database's answer is made into, and what the page calls each.
  assert.equal(rosterUnshownOf(mapAnalyticsError({ code: '42501', message: 'permission denied' }).status), 'notYours');
  assert.equal(rosterUnshownOf(mapAnalyticsError({ code: 'XX000', message: 'boom' }).status), 'unread');
  assert.equal(rosterUnshownOf(mapAnalyticsError({}).status), 'unread');
  assert.equal(rosterUnshownOf(409), 'off');
  assert.equal(rosterUnshownOf(403), 'notYours');
  for (const status of [0, 400, 404, 500, 502, Number.NaN]) assert.equal(rosterUnshownOf(status), 'unread', String(status));
});

test('where a learner stands is a name, and the file says the same thing in English', () => {
  const now = new Date('2026-11-30T12:00:00Z');
  const cases: [Partial<CohortLearnerProgress>, string, number, string][] = [
    [{ enrolmentId: null }, 'notEnrolled', 0, 'Not enrolled yet'],
    [{ lessonsCompleted: 10 }, 'finished', 0, 'Finished'],
    [{ lessonsCompleted: 2, lastSeenAt: '2026-11-29T12:00:00Z' }, 'inProgress', 0, 'In progress'],
    [{ lessonsCompleted: 2, lastSeenAt: '2026-11-10T12:00:00Z' }, 'stalled', 20, 'No activity for 20 days'],
    [{}, 'notStarted', 0, 'Not started'],
  ];
  for (const [over, pace, days, label] of cases) {
    const found = paceOf(row(over), now);
    assert.equal(found.pace, pace, label);
    assert.equal(found.days, days, label);
    assert.equal(paceLabel(row(over), now), label);
    assert.ok(Object.hasOwn(PACE_KEY, found.pace));
  }
  // Somebody who went quiet exactly a fortnight ago is the first to be called quiet.
  const edge = paceOf(row({ lessonsCompleted: 1, lastSeenAt: new Date(now.getTime() - STALL_DAYS * 86_400_000).toISOString() }), now);
  assert.equal(edge.pace, 'stalled');
  assert.equal(edge.days, STALL_DAYS);
  // Only the one that carries a number of days has a gap for it.
  for (const pace of PACES) assert.equal(blanks(en[PACE_KEY[pace]]), pace === 'stalled' ? 'count' : '', pace);
});

test('an enrolment is said only when it is not the ordinary one and the page has a word for it', () => {
  assert.equal(enrolmentKeyOf(null), null);
  assert.equal(enrolmentKeyOf(''), null);
  assert.equal(enrolmentKeyOf('active'), null);
  assert.equal(enrolmentKeyOf('toString'), null);
  assert.equal(enrolmentKeyOf('something new'), null);
  assert.equal(enrolmentKeyOf('withdrawn'), 'learn.statusWithdrawn');
  // The four states the database allows besides the ordinary one.
  const migration = read('../../../supabase/migrations/20261017000100_enrolments.sql');
  const allowed = /check \(status in \(([^)]*)\)\)/u.exec(migration)?.[1]?.split(',').map((s) => s.trim().replace(/'/gu, '')) ?? [];
  assert.deepEqual(allowed.filter((status) => status !== 'active').sort(), Object.keys(ROSTER_ENROLMENT_KEY).sort());
});

test('people in the class and not on the page are counted, and an unread count claims nothing', () => {
  assert.equal(rosterMissing(3, 3), 0);
  assert.equal(rosterMissing(3, 1), 2);
  assert.equal(rosterMissing(3, 0), 3);
  assert.equal(rosterMissing(1, 3), 0);
  assert.equal(rosterMissing(null, 0), 0);
  assert.equal(rosterMissing(undefined, 2), 0);
  assert.equal(rosterMissing(Number.NaN, 0), 0);
});

test('a sentence is cut around its gap so that a moment can be drawn in it', () => {
  assert.deepEqual(aroundGap('Joined: {date}', 'date'), ['Joined: ', '']);
  assert.deepEqual(aroundGap('{date} joined', 'date'), ['', ' joined']);
  assert.deepEqual(aroundGap('a {date} b {date}', 'date'), ['a ', ' b {date}']);
  assert.equal(aroundGap('Joined', 'date'), null);
  assert.equal(aroundGap('Joined: {day}', 'date'), null);
});
