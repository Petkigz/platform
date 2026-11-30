import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

import type { SupabaseClient } from '@supabase/supabase-js';

import { LOCALES, formatNumber, languageShownFor, translator } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { TCLS } from './i18n/messages/tcls.ts';
import {
  CLASS_ABOUT_MAX,
  CLASS_EDIT_NOTES,
  CLASS_EDIT_NOTE_KEY,
  CLASS_EDIT_REFUSALS,
  CLASS_EDIT_REFUSAL_KEY,
  CLASS_MOVES,
  CLASS_MOVE_NOTE,
  CLASS_NAME_MAX,
  CLASS_PLACES_MAX,
  CLASS_STATUSES,
  checkClassMove,
  checkClassSize,
  checkClassWindow,
  checkNewClass,
  classEditOutcomeOf,
  classEditRefusalOf,
  classEditStatusOf,
  classEditWords,
  classIsSettable,
  classMovesFrom,
  isClassStatus,
  joinWindowOf,
  joinWindowShown,
  plainDigits,
} from './class-edit.ts';
import type { ClassEditRefusal } from './class-edit.ts';
import { makeClass, moveClass, moveClassWindow, sizeClass } from './class-edit-store.ts';

// A teacher's dated classes for one course (`/teach/[courseId]/cohorts`), put
// into the reader's language on 2026-11-30. What this file holds to:
//
//   * every sentence is written in every language the page is served in, and
//     what a learner's page or the teacher's course page already says is
//     asked for there and has no copy here;
//   * a refusal is a name, chosen from what the database really raises: the
//     four functions are read from the migrations;
//   * a reply that does not say what was done is nobody knowing, not a
//     failure and not a success;
//   * the list carries no sentence of its own, and neither route asks
//     anybody's role.

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/^\s*\/\/.*$/gmu, '');
const blanks = (text: string) => [...text.matchAll(/\{([a-zA-Z]+)\}/gu)].map((m) => m[1]).sort().join(',');
/** Prose written straight into the markup: words between a tag's end and the next tag's start. */
const proseIn = (source: string) =>
  [...source.matchAll(/>\s*([A-Za-z][A-Za-z ,.'’:—-]*[A-Za-z.:])\s*(?=<|\{)/gu)].map((m) => m[1]!.trim()).filter((text) => /[A-Za-z]{3,}/u.test(text));
/** A quoted sentence: two words or more, which no class name, key or address is. */
const quotedIn = (source: string) =>
  [...source.matchAll(/'([^'\n]*[A-Za-z]+ [A-Za-z]+[^'\n]*)'/gu)].map((m) => m[1]!).filter((text) => text !== 'use client' && !/^[a-z0-9 -]+$/u.test(text));

const MIGRATIONS = new URL('../../../supabase/migrations/', import.meta.url);
const LIB = read('./class-edit.ts');
const STORE = read('./class-edit-store.ts');
const ROUTE = read('../app/api/teach/classes/route.ts');
const OLD_ROUTE = read('../app/api/cohorts/route.ts');
const MANAGER = read('../app/teach/[courseId]/cohorts/class-manager.tsx');
const PAGE = read('../app/teach/[courseId]/cohorts/page.tsx');

type Key = keyof typeof en;
const KEYS = (Object.keys(en) as Key[]).filter((key) => key.startsWith('tcls.'));
const LANGUAGES = LOCALES.map((l) => l.code).filter((code) => code !== 'en' && !Object.hasOwn(HELD_FOR_REVIEW, code));

// What the list asks for under the name it already has: the five refusals and
// two words of the teacher's course page, and what a learner reads of a
// class (its four states, its two dates, its limit, when joining closes).
const BORROWED: Key[] = [
  'tcrs.eSignedOut', 'tcrs.eNotYours', 'tcrs.eGone', 'tcrs.eRefused', 'tcrs.eUnsure', 'tcrs.saving', 'tcrs.version',
  'course.cohortStatusDraft', 'course.cohortStatusOpen', 'course.cohortStatusClosed', 'course.cohortStatusCancelled',
  'course.cohortStarts', 'course.cohortEnds',
  'cparts.classNoEnd', 'cparts.classLimit', 'cparts.classNoLimit', 'cparts.regClosed', 'cparts.regAtStart', 'cparts.regCloses',
];
// And what the page says around the list.
const PAGE_BORROWED: Key[] = ['cparts.classesTitle', 'tcrs.eyebrow', 'tcrs.unread', 'tcrs.back', 'tcrs.toPublic', 'live.backToCourse'];

test('tcls. is written in every language the page is served in', () => {
  assert.equal(KEYS.length, 50);
  assert.equal(LANGUAGES.length, 27);
  assert.deepEqual(Object.keys(TCLS).sort(), [...LANGUAGES].sort());
  for (const code of LANGUAGES) {
    const own = TCLS[code];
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
    assert.equal(languageShownFor(code, 'tcls').code, code);
    // What is borrowed is written in that language too, so no English word stands on the page.
    for (const key of [...BORROWED, ...PAGE_BORROWED]) {
      const value = CATALOGUES[code]?.[key];
      assert.ok(typeof value === 'string' && value.trim() !== '', `${code} ${key}`);
    }
  }
  // A language held for review is shown the page in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'tcls').code, 'en', code);
});

test('nothing an older part already says is said again, and a sentence that carries a count ends with it', () => {
  const older = new Set((Object.keys(en) as Key[]).filter((key) => !key.startsWith('tcls.')).map((key) => en[key]));
  assert.deepEqual(KEYS.filter((key) => older.has(en[key])), []);
  assert.equal(new Set(KEYS.map((key) => en[key])).size, KEYS.length);
  assert.equal(BORROWED.length, 19);

  // Four sentences have a gap: two a count the list fills, two a limit the check holds.
  assert.deepEqual(KEYS.filter((key) => blanks(en[key]) !== '').sort(), ['tcls.eAbout', 'tcls.eName', 'tcls.left', 'tcls.members']);
  for (const key of ['tcls.eName', 'tcls.eAbout'] as const) assert.equal(blanks(en[key]), 'max');
  for (const key of ['tcls.members', 'tcls.left'] as const) {
    assert.ok(en[key].endsWith('{count}'), key);
    for (const code of LANGUAGES) assert.ok(TCLS[code]![key]!.endsWith('{count}'), `${code} ${key}`);
  }
  // The page says "class" and never the database's word for one.
  for (const key of KEYS) assert.doesNotMatch(en[key], /cohort/iu, key);
});

test('every name has a sentence, and every sentence is asked for', () => {
  const lib = strip(LIB);
  const page = strip(PAGE);
  // Two sentences are the page's own (what the page is, and that it could not be read); the list's words are handed to it.
  const ofThePage: Key[] = ['tcls.lede', 'tcls.unread'];
  for (const key of ofThePage) assert.ok(page.includes(`'${key}'`), `${key} is said nowhere`);
  assert.deepEqual([...new Set([...page.matchAll(/'(tcls\.[A-Za-z]+)'/gu)].map((m) => m[1]))].sort(), [...ofThePage].sort());
  assert.deepEqual([...new Set([...lib.matchAll(/'(tcls\.[A-Za-z]+)'/gu)].map((m) => m[1]))].sort(), KEYS.filter((key) => !ofThePage.includes(key)).sort());
  for (const source of [MANAGER, ROUTE, STORE]) assert.doesNotMatch(strip(source), /'tcls\./u);
  for (const key of BORROWED) {
    assert.ok(lib.includes(`'${key}'`), key);
    assert.ok(typeof en[key] === 'string' && String(en[key]).trim().length > 0, key);
  }
  for (const key of PAGE_BORROWED) assert.ok(page.includes(`'${key}'`), key);

  // One sentence to a name, and no two names share one.
  assert.deepEqual(Object.keys(CLASS_EDIT_REFUSAL_KEY), [...CLASS_EDIT_REFUSALS]);
  assert.deepEqual(Object.keys(CLASS_EDIT_NOTE_KEY), [...CLASS_EDIT_NOTES]);
  const said = [...Object.values(CLASS_EDIT_REFUSAL_KEY), ...Object.values(CLASS_EDIT_NOTE_KEY)];
  assert.equal(new Set(said).size, said.length);
  assert.equal(new Set(said.map((key) => en[key])).size, said.length);
  assert.deepEqual(Object.keys(CLASS_MOVE_NOTE), [...CLASS_MOVES]);

  assert.deepEqual(CLASS_EDIT_REFUSALS.map((name) => [name, classEditStatusOf(name)]), [
    ['signedOut', 401], ['notYours', 403], ['gone', 404], ['off', 409], ['version', 409], ['name', 422], ['about', 422], ['starts', 422], ['ends', 422],
    ['places', 422], ['tooSmall', 409], ['joinBy', 422], ['moved', 409], ['late', 409], ['refused', 422], ['unsure', 502],
  ]);
});

// ---------------------------------------------------------------------------
// What the database says
// ---------------------------------------------------------------------------

const FILES = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort();
const sqlOf = (file: string) => readFileSync(new URL(file, MIGRATIONS), 'utf8');

/** The last body the migrations give a function: the one the database runs. */
function lastBody(name: string): { file: string; body: string } {
  let found: { file: string; body: string } | null = null;
  for (const file of FILES) {
    const sql = sqlOf(file);
    for (const m of sql.matchAll(new RegExp(`create (?:or replace )?function public\\.${name}\\(`, 'gu'))) {
      const rest = sql.slice(m.index);
      const open = /\bas\s+(\$[a-z_]*\$)/iu.exec(rest);
      assert.ok(open, `${name}: a body with no start in ${file}`);
      const from = open.index + open[0].length;
      const end = rest.indexOf(open[1]!, from);
      assert.ok(end > from, `${name}: a body with no end in ${file}`);
      found = { file, body: rest.slice(0, end) };
    }
  }
  assert.ok(found, `${name} is in no migration`);
  return found;
}

const STATE: Record<string, string> = {
  insufficient_privilege: '42501',
  invalid_parameter_value: '22023',
  no_data_found: 'P0002',
  check_violation: '23514',
};

/** Every sentence a function raises, with the state it raises it under. */
function raised(name: string): { sentence: string; state: string }[] {
  const { body } = lastBody(name);
  const found: { sentence: string; state: string }[] = [];
  for (const m of body.matchAll(/raise exception\s+'((?:[^']|'')*)'([\s\S]*?);/gu)) {
    const code = /using errcode\s*=\s*'([A-Za-z0-9_]+)'/u.exec(m[2] ?? '')?.[1];
    assert.ok(code, `${name}: "${m[1]}" names no state`);
    const state = STATE[code];
    assert.ok(state, `${name}: ${code} is a state this test does not know`);
    found.push({ sentence: (m[1] ?? '').replace(/''/gu, "'"), state });
  }
  // Nothing is raised any other way.
  assert.equal(found.length, [...body.matchAll(/raise exception/gu)].length, `${name}: a raise this test cannot read`);
  return found;
}

/** A sentence as the database would send it: each `%` is what the function puts there. */
const SENT: Record<string, string[]> = {
  'a cohort cannot move from % to %': ['a cohort cannot move from closed to open', 'a cohort cannot move from cancelled to closed', 'a cohort cannot move from open to draft'],
  'a % cohort is not accepting joiners, so its window cannot move': ['a closed cohort is not accepting joiners, so its window cannot move', 'a cancelled cohort is not accepting joiners, so its window cannot move'],
  'a % cohort is not accepting joiners, so its size cannot change': ['a closed cohort is not accepting joiners, so its size cannot change', 'a cancelled cohort is not accepting joiners, so its size cannot change'],
  // One learner is written without the plural's letter.
  'this class already has % learner%, so its limit cannot go below that': [
    'this class already has 1 learner, so its limit cannot go below that',
    'this class already has 3 learners, so its limit cannot go below that',
    'this class already has 120 learners, so its limit cannot go below that',
  ],
};
const sent = (sentence: string): string[] => {
  if (!sentence.includes('%')) return [sentence];
  const filled = SENT[sentence];
  assert.ok(filled, `"${sentence}" has a gap this test does not fill`);
  return filled;
};

// What each sentence means to a teacher at the page. A sentence the
// migrations raise and this table lacks fails the test; so does a sentence
// here that nothing raises any more.
const MEANS: Record<string, Record<string, ClassEditRefusal>> = {
  create_cohort: {
    'sign in to open a cohort': 'signedOut',
    'cohorts are not enabled (learning.cohorts is off)': 'off',
    'course not found': 'gone',
    'only the course author can open a cohort for this course': 'notYours',
    'a cohort needs an active course': 'version',
    'course version not found': 'gone',
    'a cohort needs a published course version': 'version',
    'a cohort needs a start date': 'starts',
    'a cohort must start now or later': 'starts',
    'a cohort must end after it starts': 'ends',
    'capacity must be at least one': 'places',
    'the join window must close later than now; leave it blank to close it when the cohort starts': 'joinBy',
    'the join window cannot close after the cohort ends': 'joinBy',
  },
  set_cohort_status: {
    'sign in to change a cohort': 'signedOut',
    // The route sends one of three states: not reached from the page.
    'unknown cohort status': 'refused',
    'cohort not found': 'gone',
    'only the teacher who opened this cohort can change it': 'notYours',
    'cohorts are not enabled (learning.cohorts is off)': 'off',
    'a cohort cannot move from % to %': 'moved',
    'a cohort needs an active course and a published course version': 'version',
    'this cohort was due to start already; open a new one': 'late',
    'this cohort was due to end already': 'late',
  },
  set_cohort_join_window: {
    'sign in to change a cohort': 'signedOut',
    'choose when the cohort stops accepting joiners': 'joinBy',
    'cohort not found': 'gone',
    'only the teacher who opened this cohort can change it': 'notYours',
    'a % cohort is not accepting joiners, so its window cannot move': 'moved',
    'the join window must close later than now': 'joinBy',
    'the join window cannot close after the cohort ends': 'joinBy',
  },
  set_cohort_capacity: {
    'sign in to change a cohort': 'signedOut',
    'capacity must be at least one': 'places',
    'cohort not found': 'gone',
    'only the teacher who opened this cohort can change it': 'notYours',
    'a % cohort is not accepting joiners, so its size cannot change': 'moved',
    'this class already has % learner%, so its limit cannot go below that': 'tooSmall',
  },
};

/** What Postgres says of a constraint, in its own words: the constraint is named in quotation marks. */
const CONSTRAINT: Record<string, [string, ClassEditRefusal]> = {
  name: ['new row for relation "cohorts" violates check constraint "cohorts_title_check"', 'name'],
  about: ['new row for relation "cohorts" violates check constraint "cohorts_description_check"', 'about'],
  places: ['new row for relation "cohorts" violates check constraint "cohorts_capacity_check"', 'places'],
  dates: ['new row for relation "cohorts" violates check constraint "cohorts_dates_agree"', 'ends'],
  window: ['new row for relation "cohorts" violates check constraint "cohorts_join_window_fits_the_class"', 'joinBy'],
};

test('each sentence the four functions raise is read as what it means, and no pattern is left over', () => {
  const reached = new Set<ClassEditRefusal>();
  for (const [name, means] of Object.entries(MEANS)) {
    const sentences = raised(name);
    assert.deepEqual([...new Set(sentences.map((s) => s.sentence))].sort(), Object.keys(means).sort(), name);
    for (const { sentence, state } of sentences) {
      for (const message of sent(sentence)) {
        const got = classEditRefusalOf({ message, state });
        assert.deepEqual(got, { ok: false, code: means[sentence] }, `${name}: "${message}"`);
        reached.add(got.code);
      }
    }
  }
  // The store calls these four and no other function, and the old route calls none of them.
  assert.deepEqual([...strip(STORE).matchAll(/\.rpc\('([a-z_]+)'/gu)].map((m) => m[1]).sort(), Object.keys(MEANS).sort());
  for (const name of Object.keys(MEANS)) assert.ok(!read('./cohorts.ts').includes(`'${name}'`), `${name} is still asked for by lib/cohorts.ts`);

  // Where each was last made, and what each answers when it does not raise: what the store waits for before it says "done".
  assert.equal(lastBody('create_cohort').file, '20261206000100_cohort_join_window.sql');
  assert.equal(lastBody('set_cohort_status').file, '20261130000100_cohorts.sql');
  assert.equal(lastBody('set_cohort_join_window').file, '20261206000100_cohort_join_window.sql');
  assert.equal(lastBody('set_cohort_capacity').file, '20261217000100_cohort_capacity.sql');
  assert.match(lastBody('create_cohort').body, /returns uuid/u);
  assert.match(lastBody('set_cohort_status').body, /returns void/u);
  assert.match(lastBody('set_cohort_join_window').body, /returns timestamptz/u);
  assert.match(lastBody('set_cohort_capacity').body, /returns integer/u);
  // The last two answer what they were sent, which is what the store compares.
  assert.match(sqlOf('20261206000100_cohort_join_window.sql'), /return p_join_closes_at;/u);
  assert.match(sqlOf('20261217000100_cohort_capacity.sql'), /return p_capacity;/u);

  // A constraint is read by its name.
  for (const [message, code] of Object.values(CONSTRAINT)) {
    const got = classEditRefusalOf({ message, state: '23514' });
    assert.deepEqual(got, { ok: false, code }, message);
    reached.add(got.code);
  }
  // Those constraints are the database's: an unnamed check on a column is named `<table>_<column>_check`.
  const first = sqlOf('20261130000100_cohorts.sql');
  const from = first.indexOf('create table public.cohorts (');
  assert.ok(from >= 0);
  const table = first.slice(from, first.indexOf('\n);', from));
  assert.match(table, /^\s+title text not null check \(length\(trim\(title\)\) between 1 and 120\),$/mu);
  assert.match(table, /^\s+description text check \(description is null or length\(trim\(description\)\) <= 2000\),$/mu);
  assert.match(table, /^\s+capacity integer check \(capacity is null or capacity > 0\),$/mu);
  assert.match(table, /^\s+constraint cohorts_dates_agree check \(ends_at is null or ends_at > starts_at\)$/mu);
  assert.match(sqlOf('20261206000100_cohort_join_window.sql'), /add constraint cohorts_join_window_fits_the_class\s+check \(ends_at is null or join_closes_at <= ends_at\);/u);
  // The limits this file checks first are the table's.
  assert.equal(CLASS_NAME_MAX, 120);
  assert.equal(CLASS_ABOUT_MAX, 2000);
  assert.equal(CLASS_PLACES_MAX, 2 ** 31 - 1);
  // And the four states are the table's list, in its order.
  const states = /status text not null default 'draft'\s+check \(status in \(([^)]+)\)\)/u.exec(table)?.[1];
  assert.ok(states);
  assert.deepEqual(states.split(',').map((s) => s.trim().replace(/'/gu, '')), [...CLASS_STATUSES]);

  // Every name that is read from the database is reached by something it really says.
  assert.deepEqual([...reached].sort(), [
    'about', 'ends', 'gone', 'joinBy', 'late', 'moved', 'name', 'notYours', 'off', 'places', 'refused', 'signedOut', 'starts', 'tooSmall', 'version',
  ]);
  // `unsure` is no answer at all: no sentence of the database's means it.
  assert.deepEqual(CLASS_EDIT_REFUSALS.filter((name) => !reached.has(name)), ['unsure']);

  // Each pattern in the reader matches at least one thing above, and each that reads a sentence reads it whole.
  const reader = LIB.slice(LIB.indexOf('export function classEditRefusalOf'), LIB.indexOf('export function classEditOutcomeOf'));
  const patterns = [...reader.matchAll(/\bis\(\/((?:[^/\\\n]|\\.)+)\/u\)/gu)].map((m) => new RegExp(m[1]!, 'u'));
  assert.equal(patterns.length, 27);
  const everything = [...Object.keys(MEANS).flatMap((name) => raised(name).flatMap((s) => sent(s.sentence))), ...Object.values(CONSTRAINT).map(([message]) => message)];
  for (const pattern of patterns) {
    assert.ok(everything.some((sentence) => pattern.test(sentence)), `${pattern} matches nothing the database says`);
    if (!pattern.source.startsWith('"')) assert.ok(pattern.source.startsWith('^') && pattern.source.endsWith('$'), String(pattern));
  }
});

test('the moves the page offers are the moves the database allows', () => {
  // `set_cohort_status()` holds the table of moves; this reads it.
  const { body } = lastBody('set_cohort_status');
  for (const from of CLASS_STATUSES) {
    for (const to of CLASS_MOVES) {
      const allowed = new RegExp(`v_current = '${from}'\\s+and p_status (?:= '${to}'|in \\([^)]*'${to}'[^)]*\\))`, 'u').test(body);
      assert.equal(classMovesFrom(from).includes(to), allowed, `${from} to ${to}`);
    }
  }
  assert.deepEqual(classMovesFrom('draft'), ['open', 'cancelled']);
  assert.deepEqual(classMovesFrom('open'), ['closed', 'cancelled']);
  for (const stuck of ['closed', 'cancelled', null] as const) assert.deepEqual(classMovesFrom(stuck), []);
  // The two small forms are there while the functions would take them.
  assert.deepEqual(CLASS_STATUSES.filter((status) => classIsSettable(status)), ['draft', 'open']);
  assert.equal(classIsSettable(null), false);
  for (const name of ['set_cohort_join_window', 'set_cohort_capacity']) assert.match(lastBody(name).body, /v_status not in \('draft', 'open'\)/u, name);
  assert.equal(isClassStatus('open'), true);
  for (const other of ['archived', '', null, 4, 'Open']) assert.equal(isClassStatus(other), false);
});

test('what is not a sentence of theirs is read by its state, and no state at all is nobody knowing', () => {
  // A grant or a policy, in words that are nobody's sentence.
  assert.deepEqual(classEditRefusalOf({ message: 'permission denied for function create_cohort', state: '42501' }), { ok: false, code: 'notYours' });
  assert.deepEqual(classEditRefusalOf({ message: 'new row violates row-level security policy for table "cohorts"', state: '42501' }), { ok: false, code: 'notYours' });
  // A version that is another course's: the composite key says so before any sentence does.
  assert.deepEqual(classEditRefusalOf({ message: 'insert or update on table "cohorts" violates foreign key constraint "cohorts_version_belongs_to_course"', state: '23503' }), { ok: false, code: 'gone' });
  // A session PostgREST would not read.
  assert.deepEqual(classEditRefusalOf({ message: 'JWT expired', state: 'PGRST301' }), { ok: false, code: 'signedOut' });
  assert.deepEqual(classEditRefusalOf({ message: 'anything', state: 'PGRST302' }), { ok: false, code: 'signedOut' });
  // A sentence is matched whole: one that only contains another is not it.
  assert.deepEqual(classEditRefusalOf({ message: 'x cohort not found', state: 'P0002' }), { ok: false, code: 'refused' });
  assert.deepEqual(classEditRefusalOf({ message: 'this cohort is full', state: '23514' }), { ok: false, code: 'refused' });
  // A learner's refusal is not the teacher's: joining is another route's.
  assert.deepEqual(classEditRefusalOf({ message: 'this cohort stopped accepting joiners on 2027-01-02 09:00 EAT', state: '23514' }), { ok: false, code: 'refused' });
  // Another check has no name, and a constraint named under another state is not it.
  assert.deepEqual(classEditRefusalOf({ message: 'new row for relation "cohorts" violates check constraint "cohorts_status_check"', state: '23514' }), { ok: false, code: 'refused' });
  assert.deepEqual(classEditRefusalOf({ message: CONSTRAINT.name![0], state: 'P0001' }), { ok: false, code: 'refused' });
  assert.deepEqual(classEditRefusalOf({ message: 'deadlock detected', state: '40P01' }), { ok: false, code: 'refused' });
  // No state: no answer. A connection that failed is not an answer either, whatever it says.
  for (const error of [null, undefined, {}, { message: 'fetch failed' }, { message: 'cohort not found', state: '' }, { message: 'cohort not found', state: null }, { message: 'connection failure', state: '08006' }]) {
    assert.deepEqual(classEditRefusalOf(error), { ok: false, code: 'unsure' }, JSON.stringify(error));
  }
});

// ---------------------------------------------------------------------------
// Checked before anybody is asked
// ---------------------------------------------------------------------------

const COURSE = 'a0000000-0000-4000-8000-000000000001';
const VERSION = 'b0000000-0000-4000-8000-000000000002';
const CLASS = 'c0000000-0000-4000-8000-000000000003';
const NOW = new Date('2027-01-10T08:00:00.000Z');
const at = (days: number) => new Date(NOW.getTime() + days * 86_400_000).toISOString();
const refused = (code: ClassEditRefusal) => ({ ok: false, code });
const long = (n: number) => 'م'.repeat(n);

test('what is sent is checked before the database is asked, and nothing is cut or rounded to fit', () => {
  const good = { courseId: COURSE, versionId: VERSION, name: '  Tajweed, Saturdays ', startsAt: at(2) };
  assert.deepEqual(checkNewClass(good, NOW), {
    ok: true,
    value: { courseId: COURSE, versionId: VERSION, name: 'Tajweed, Saturdays', about: null, startsAt: at(2), endsAt: null, places: null, joinBy: null },
  });
  assert.deepEqual(checkNewClass({ ...good, about: ' Weekly practice ', endsAt: at(30), places: '12', joinBy: at(10) }, NOW), {
    ok: true,
    value: { courseId: COURSE, versionId: VERSION, name: 'Tajweed, Saturdays', about: 'Weekly practice', startsAt: at(2), endsAt: at(30), places: 12, joinBy: at(10) },
  });
  // A moment typed on the reader's clock is sent as the same moment, written one way.
  assert.equal((checkNewClass({ ...good, startsAt: '2027-01-12T11:00:00+03:00' }, NOW) as { value: { startsAt: string } }).value.startsAt, '2027-01-12T08:00:00.000Z');

  // A name is counted in characters, as the database counts it, and is needed.
  assert.equal(checkNewClass({ ...good, name: long(CLASS_NAME_MAX) }, NOW).ok, true);
  for (const name of ['', '   ', long(CLASS_NAME_MAX + 1), undefined, 7]) assert.deepEqual(checkNewClass({ ...good, name }, NOW), refused('name'), String(name).slice(0, 20));
  assert.equal(checkNewClass({ ...good, about: long(CLASS_ABOUT_MAX) }, NOW).ok, true);
  assert.deepEqual(checkNewClass({ ...good, about: long(CLASS_ABOUT_MAX + 1) }, NOW), refused('about'));
  // Words about it that say nothing are none.
  for (const about of ['', '  ', null, undefined]) assert.equal((checkNewClass({ ...good, about }, NOW) as { value: { about: unknown } }).value.about, null);

  // It starts later than now.
  for (const startsAt of [undefined, '', 'next week', NOW.toISOString(), at(-1), 7]) assert.deepEqual(checkNewClass({ ...good, startsAt }, NOW), refused('starts'), String(startsAt));
  // It ends after it starts, if it ends.
  for (const endsAt of [at(2), at(1), 'later']) assert.deepEqual(checkNewClass({ ...good, endsAt }, NOW), refused('ends'), endsAt);
  for (const endsAt of ['', null, undefined]) assert.equal(checkNewClass({ ...good, endsAt }, NOW).ok, true);

  // Places: empty is no limit, a whole number of one or more is that many.
  for (const places of ['', '  ', null, undefined]) assert.equal((checkNewClass({ ...good, places }, NOW) as { value: { places: unknown } }).value.places, null, JSON.stringify(places));
  for (const [places, kept] of [['1', 1], [12, 12], [' 40 ', 40], ['۱۲', 12], ['١٢', 12], ['१२', 12], ['১২', 12], ['௧௨', 12], ['๑๒', 12], ['１２', 12], [CLASS_PLACES_MAX, CLASS_PLACES_MAX]] as const) {
    assert.equal((checkNewClass({ ...good, places }, NOW) as { value: { places: unknown } }).value.places, kept, String(places));
  }
  for (const places of ['0', 0, '-3', -3, '1.5', 1.5, 'twelve', '1e3', '12 places', CLASS_PLACES_MAX + 1, '99999999999', true, {}]) {
    assert.deepEqual(checkNewClass({ ...good, places }, NOW), refused('places'), JSON.stringify(places));
  }
  assert.equal(plainDigits('۴۰ و 7'), '40 و 7');

  // Joining closes later than now and no later than the end; left empty it closes at the start, which is the database's to fill in.
  for (const joinBy of ['', null, undefined]) assert.equal((checkNewClass({ ...good, joinBy }, NOW) as { value: { joinBy: unknown } }).value.joinBy, null);
  assert.equal(checkNewClass({ ...good, endsAt: at(30), joinBy: at(30) }, NOW).ok, true);
  // After the start is allowed: that is somebody let in late.
  assert.equal(checkNewClass({ ...good, joinBy: at(5) }, NOW).ok, true);
  for (const joinBy of ['soon', NOW.toISOString(), at(-1)]) assert.deepEqual(checkNewClass({ ...good, joinBy }, NOW), refused('joinBy'), joinBy);
  assert.deepEqual(checkNewClass({ ...good, endsAt: at(30), joinBy: at(31) }, NOW), refused('joinBy'));

  // Something no form of the page sends.
  for (const bad of [null, [], 'x', {}, { ...good, courseId: 'x' }, { ...good, versionId: undefined }, { ...good, about: 7 }]) assert.deepEqual(checkNewClass(bad, NOW), refused('refused'));

  // A move.
  for (const to of CLASS_MOVES) assert.deepEqual(checkClassMove({ classId: CLASS, to }), { ok: true, value: { classId: CLASS, to } });
  for (const bad of [{ classId: CLASS, to: 'draft' }, { classId: CLASS, to: 'reopened' }, { classId: 'x', to: 'open' }, { classId: CLASS }, null]) assert.deepEqual(checkClassMove(bad), refused('refused'));

  // The moment joining closes: a moment, later than now. There is no "back to the default".
  assert.deepEqual(checkClassWindow({ classId: CLASS, joinBy: at(3) }, NOW), { ok: true, value: { classId: CLASS, joinBy: at(3) } });
  for (const joinBy of ['', null, undefined, 'soon', NOW.toISOString(), at(-2)]) assert.deepEqual(checkClassWindow({ classId: CLASS, joinBy }, NOW), refused('joinBy'), String(joinBy));
  assert.deepEqual(checkClassWindow({ classId: 'x', joinBy: at(3) }, NOW), refused('refused'));

  // How many places.
  assert.deepEqual(checkClassSize({ classId: CLASS, places: '20' }), { ok: true, value: { classId: CLASS, places: 20 } });
  for (const places of ['', null, undefined]) assert.deepEqual(checkClassSize({ classId: CLASS, places }), { ok: true, value: { classId: CLASS, places: null } });
  for (const places of ['0', '2.5', 'many']) assert.deepEqual(checkClassSize({ classId: CLASS, places }), refused('places'));
  assert.deepEqual(checkClassSize({ places: 3 }), refused('refused'));
});

test('when joining closes is one of three things to say, and an unreadable date is a closed door', () => {
  const startsAt = at(5);
  assert.equal(joinWindowOf({ startsAt, joinClosesAt: startsAt }, NOW), 'atStart');
  // The default is written by the database to the same moment; a few seconds apart is still the default.
  assert.equal(joinWindowOf({ startsAt, joinClosesAt: new Date(new Date(startsAt).getTime() + 30_000).toISOString() }, NOW), 'atStart');
  assert.equal(joinWindowOf({ startsAt, joinClosesAt: at(3) }, NOW), 'at');
  assert.equal(joinWindowOf({ startsAt, joinClosesAt: at(9) }, NOW), 'at');
  assert.equal(joinWindowOf({ startsAt, joinClosesAt: at(-1) }, NOW), 'closed');
  assert.equal(joinWindowOf({ startsAt: at(-3), joinClosesAt: at(-3) }, NOW), 'closed');
  assert.equal(joinWindowOf({ startsAt, joinClosesAt: 'nonsense' }, NOW), 'closed');
  // What is said of it depends on the state as well. A class closed early has closed, whatever its dates say; a
  // cancelled one, and one in a state the page has no word for, say nothing about joining.
  for (const window of ['closed', 'atStart', 'at'] as const) {
    assert.equal(joinWindowShown('draft', window), window);
    assert.equal(joinWindowShown('open', window), window);
    assert.equal(joinWindowShown('closed', window), 'closed');
    assert.equal(joinWindowShown('cancelled', window), null);
    assert.equal(joinWindowShown(null, window), null);
  }
  assert.equal(joinWindowOf({ startsAt: 'nonsense', joinClosesAt: at(2) }, NOW), 'at');
});

test('a reply is done only when it says so by name, and anything unreadable is nobody knowing', () => {
  for (const note of CLASS_EDIT_NOTES) assert.deepEqual(classEditOutcomeOf(200, { ok: true, note }), { ok: true, note });
  // The old route's "done" (`{ ok: true, id }`) is not this page's: it names nothing.
  for (const reply of [null, undefined, '', 'ok', [], {}, { ok: true }, { ok: true, id: CLASS }, { ok: true, note: 'saved' }, { ok: 'true', note: 'made' }, { ok: false, note: 'made' }, { note: 'made' }]) {
    assert.deepEqual(classEditOutcomeOf(200, reply), refused('unsure'), JSON.stringify(reply));
  }
  for (const code of CLASS_EDIT_REFUSALS) assert.deepEqual(classEditOutcomeOf(classEditStatusOf(code), { ok: false, code, message: 'x' }), refused(code));
  // A gateway's page, a reply with no name, and the old route's sentence with no name.
  for (const reply of [null, '<html>Bad gateway</html>', {}, { ok: false }, { ok: false, code: 'teapot' }, { code: 'moved' }, { ok: true, code: 'moved' }, { ok: false, message: 'this cohort is full' }]) {
    assert.deepEqual(classEditOutcomeOf(502, reply), refused('unsure'), JSON.stringify(reply));
    assert.deepEqual(classEditOutcomeOf(409, reply), refused('unsure'), JSON.stringify(reply));
  }
  assert.deepEqual(classEditOutcomeOf(200, { ok: false, code: 'moved' }), refused('unsure'));
  assert.deepEqual(classEditOutcomeOf(409, { ok: true, note: 'made' }), refused('unsure'));
  assert.deepEqual(classEditOutcomeOf(302, { ok: true, note: 'made' }), refused('unsure'));
});

// ---------------------------------------------------------------------------
// Asked of the database
// ---------------------------------------------------------------------------

type Call = { name: string; args: Record<string, unknown> };
type Reply = { data?: unknown; error?: { code?: string; message?: string } | null } | 'throws';

function database(reply: Reply) {
  const calls: Call[] = [];
  const client = {
    rpc(name: string, args: Record<string, unknown>) {
      calls.push({ name, args });
      if (reply === 'throws') return Promise.reject(new Error('fetch failed'));
      return Promise.resolve({ data: reply.data ?? null, error: reply.error ?? null });
    },
  } as unknown as SupabaseClient;
  return { client, calls };
}

/** The store writes one line to the log for what has no name; a test that expects that keeps the log quiet. */
async function quietly<T>(run: () => Promise<T>): Promise<{ value: T; logged: string[] }> {
  const logged: string[] = [];
  const original = console.error;
  console.error = (...parts: unknown[]) => { logged.push(parts.map(String).join(' ')); };
  try { return { value: await run(), logged }; }
  finally { console.error = original; }
}

test('each of the four sends what the function takes and no actor, and says done only on the answer that function gives', async () => {
  const soon = new Date(Date.now() + 3 * 86_400_000).toISOString();
  const later = new Date(Date.now() + 9 * 86_400_000).toISOString();

  // A new class: the database answers the class it made.
  const made = database({ data: CLASS });
  assert.deepEqual(await makeClass(made.client, { courseId: COURSE, versionId: VERSION, name: ' Tajweed ', startsAt: soon, places: '12' }), { ok: true, note: 'made' });
  assert.deepEqual(made.calls, [{
    name: 'create_cohort',
    args: {
      p_course_id: COURSE, p_course_version_id: VERSION, p_title: 'Tajweed', p_description: null, p_starts_at: soon, p_ends_at: null, p_capacity: 12,
      // Left empty: `null`, and the database closes joining at the start.
      p_join_closes_at: null,
    },
  }]);

  // A move: the function answers nothing.
  for (const to of CLASS_MOVES) {
    const moved = database({ data: null });
    assert.deepEqual(await moveClass(moved.client, { classId: CLASS, to }), { ok: true, note: CLASS_MOVE_NOTE[to] });
    assert.deepEqual(moved.calls, [{ name: 'set_cohort_status', args: { p_cohort_id: CLASS, p_status: to } }]);
  }
  // PostgREST answers a `void` with nothing, written either way.
  assert.equal((await moveClass(database({ data: '' }).client, { classId: CLASS, to: 'open' })).ok, true);

  // The moment joining closes: the database answers the moment it kept, in its own writing of it.
  const windowed = database({ data: later.replace('Z', '+00:00') });
  assert.deepEqual(await moveClassWindow(windowed.client, { classId: CLASS, joinBy: later }), { ok: true, note: 'window' });
  assert.deepEqual(windowed.calls, [{ name: 'set_cohort_join_window', args: { p_cohort_id: CLASS, p_join_closes_at: later } }]);

  // Places: the number kept, or nothing for no limit.
  const sized = database({ data: 20 });
  assert.deepEqual(await sizeClass(sized.client, { classId: CLASS, places: '20' }), { ok: true, note: 'size' });
  assert.deepEqual(sized.calls, [{ name: 'set_cohort_capacity', args: { p_cohort_id: CLASS, p_capacity: 20 } }]);
  const unlimited = database({ data: null });
  assert.deepEqual(await sizeClass(unlimited.client, { classId: CLASS, places: '' }), { ok: true, note: 'size' });
  assert.deepEqual(unlimited.calls[0]?.args, { p_cohort_id: CLASS, p_capacity: null });

  // No call names who is asking: the database reads that from the session.
  for (const { calls } of [made, windowed, sized]) for (const call of calls) assert.deepEqual(Object.keys(call.args).filter((key) => /actor|user|teacher|created_by/u.test(key)), []);

  // What fails the check is never sent.
  const unsent = database({ data: CLASS });
  assert.deepEqual(await makeClass(unsent.client, { courseId: COURSE, versionId: VERSION, name: '', startsAt: soon }), refused('name'));
  assert.deepEqual(await moveClass(unsent.client, { classId: CLASS, to: 'draft' }), refused('refused'));
  assert.deepEqual(await moveClassWindow(unsent.client, { classId: CLASS, joinBy: 'soon' }), refused('joinBy'));
  assert.deepEqual(await sizeClass(unsent.client, { classId: CLASS, places: '0' }), refused('places'));
  assert.equal(unsent.calls.length, 0);
});

test('an answer that is not that function\'s is nobody knowing, and a refusal is its name with the sentence left in the log', async () => {
  const soon = new Date(Date.now() + 3 * 86_400_000).toISOString();
  const good = { courseId: COURSE, versionId: VERSION, name: 'Tajweed', startsAt: soon };

  const unsureOf = async (run: () => Promise<unknown>, what: string) => {
    const { value, logged } = await quietly(run);
    assert.deepEqual(value, refused('unsure'), what);
    assert.equal(logged.length, 1, what);
  };
  // A 2xx with something else in it: a gateway, another function, a different moment, a different number.
  for (const data of [null, undefined, '', 'ok', 12, { id: CLASS }, [CLASS]]) await unsureOf(() => makeClass(database({ data }).client, good), `make ${JSON.stringify(data)}`);
  for (const data of ['done', true, { ok: true }, 0]) await unsureOf(() => moveClass(database({ data }).client, { classId: CLASS, to: 'open' }), `move ${JSON.stringify(data)}`);
  for (const data of [null, '', 'soon', new Date(Date.now() + 86_400_000).toISOString(), 7]) await unsureOf(() => moveClassWindow(database({ data }).client, { classId: CLASS, joinBy: soon }), `window ${JSON.stringify(data)}`);
  for (const data of [null, 19, '20', true]) await unsureOf(() => sizeClass(database({ data }).client, { classId: CLASS, places: 20 }), `size ${JSON.stringify(data)}`);
  for (const data of [0, 20, '']) await unsureOf(() => sizeClass(database({ data }).client, { classId: CLASS, places: null }), `no limit ${JSON.stringify(data)}`);
  // A request that never arrived.
  await unsureOf(() => makeClass(database('throws').client, good), 'make throws');
  await unsureOf(() => moveClass(database('throws').client, { classId: CLASS, to: 'cancelled' }), 'move throws');
  await unsureOf(() => moveClassWindow(database('throws').client, { classId: CLASS, joinBy: soon }), 'window throws');
  await unsureOf(() => sizeClass(database('throws').client, { classId: CLASS, places: 3 }), 'size throws');

  // A refusal with a name is that name, and is nothing to write down.
  const named = await quietly(() => sizeClass(database({ error: { code: '23514', message: 'this class already has 3 learners, so its limit cannot go below that' } }).client, { classId: CLASS, places: 2 }));
  assert.deepEqual(named.value, refused('tooSmall'));
  assert.deepEqual(named.logged, []);
  const off = await quietly(() => moveClass(database({ error: { code: '23514', message: 'cohorts are not enabled (learning.cohorts is off)' } }).client, { classId: CLASS, to: 'open' }));
  assert.deepEqual(off.value, refused('off'));
  assert.deepEqual(off.logged, []);
  // One with no name is `refused`, and its sentence is in the log and nowhere else.
  const nameless = await quietly(() => makeClass(database({ error: { code: '40P01', message: 'deadlock detected' } }).client, good));
  assert.deepEqual(nameless.value, refused('refused'));
  assert.equal(nameless.logged.length, 1);
  assert.match(nameless.logged[0]!, /deadlock detected/u);
  assert.equal(JSON.stringify(nameless.value).includes('deadlock'), false);
});

// ---------------------------------------------------------------------------
// What the page hands the list, and what the files say themselves
// ---------------------------------------------------------------------------

test('the words the page hands the list are whole, in its language and in its digits', () => {
  const leaves = (value: unknown, path = ''): [string, string][] =>
    typeof value === 'string' ? [[path, value]] : Object.entries(value as Record<string, unknown>).flatMap(([key, inner]) => leaves(inner, path ? `${path}.${key}` : key));
  // The gaps the list fills itself, and nothing else is left open.
  const OPEN: Record<string, string> = {
    'form.versionOption': 'number', version: 'number', starts: 'date', ends: 'date', 'window.at': 'date', members: 'count', left: 'count', limit: 'count',
  };

  for (const code of ['en', ...LANGUAGES] as const) {
    const t = translator(code);
    const words = classEditWords(code, t, (value) => formatNumber(code, value));
    assert.equal(words.code, code);
    const all = leaves(words).filter(([path]) => path !== 'code');
    // 48 sentences of its own (the page says the other two), two of them twice, and 20 asked for under their older name.
    assert.equal(all.length, 70, code);
    for (const [path, value] of all) {
      assert.ok(value.trim() !== '', `${code} ${path}`);
      assert.equal(blanks(value), OPEN[path] ?? '', `${code} ${path}`);
    }
    assert.deepEqual(Object.keys(words.statuses), [...CLASS_STATUSES]);
    assert.deepEqual(Object.keys(words.moves), [...CLASS_MOVES]);
    assert.deepEqual(Object.keys(words.sure), ['closed', 'cancelled']);
    assert.deepEqual(Object.keys(words.notes), [...CLASS_EDIT_NOTES]);
    assert.deepEqual(Object.keys(words.refusals), [...CLASS_EDIT_REFUSALS]);

    // A limit is written in the reader's digits, and is the limit the check holds.
    for (const [name, max] of [['name', CLASS_NAME_MAX], ['about', CLASS_ABOUT_MAX]] as const) {
      assert.equal(words.refusals[name], t(CLASS_EDIT_REFUSAL_KEY[name], { max: formatNumber(code, max) }), `${code} ${name}`);
      assert.ok(words.refusals[name].includes(formatNumber(code, max)), `${code} ${name}`);
    }
    // One thing under one word: what a learner reads of a class, and what the teacher's course page says.
    assert.equal(words.statuses.open, t('course.cohortStatusOpen'));
    assert.equal(words.window.atStart, t('cparts.regAtStart'));
    assert.equal(words.noLimit, t('cparts.classNoLimit'));
    assert.equal(words.refusals.unsure, t('tcrs.eUnsure'));
    assert.equal(words.form.versionOption, words.version);
    if (code !== 'en') assert.notEqual(words.none, en['tcls.none'], code);
  }
  assert.equal(classEditWords('fa', translator('fa'), (value) => formatNumber('fa', value)).refusals.name.includes('۱۲۰'), true);
  assert.equal(classEditWords('en', translator('en'), (value) => formatNumber('en', value)).refusals.about, 'Keep the words about it to no more than 2,000 characters.');
});

test('the list and its page carry no sentence of their own, and take one press at a time', () => {
  const manager = strip(MANAGER);
  const page = strip(PAGE);
  assert.match(MANAGER, /^'use client';/u);
  // No words typed into the markup, and none quoted.
  // (`=> Promise<…>` is an arrow's answer in a type, which reads like a tag's end and a word; it is no markup.)
  assert.deepEqual(proseIn(manager).filter((text) => text !== 'Promise'), []);
  // The page's markup starts where it has chosen its language; what is above is types.
  assert.deepEqual(proseIn(page.slice(page.indexOf('const { locale, shown } = await readerLanguage();'))), []);
  assert.deepEqual(quotedIn(manager), []);
  assert.deepEqual(quotedIn(page).filter((text) => !text.startsWith('teach classes: ') && text !== 'it was answered in a shape this page does not read'), []);
  // Nothing the old manager did by itself.
  assert.doesNotMatch(manager, /window\.confirm|confirm\(|alert\(|toLocaleString|toLocaleDateString|\/api\/cohorts|json\.message|result\.message|\.message\b/u);
  assert.match(manager, /fetch\('\/api\/teach\/classes'/u);
  assert.match(manager, /classEditOutcomeOf\(/u);
  assert.match(manager, /router\.refresh\(\)/u);
  // A moment is written on the reader's own clock, by the piece that does that everywhere.
  assert.match(manager, /<LocalTime /u);
  assert.doesNotMatch(page, /new Date\([^)]+\)\.to/u);
  // One request at a time: every button that asks is off while one is out.
  const buttons = [...manager.matchAll(/<button\b[^>]*>/gu)].map((m) => m[0]);
  assert.ok(buttons.length >= 8);
  for (const button of buttons) assert.match(button, /disabled=\{[^}]*edit\.busy !== null/u, button);
  // A refusal is an alert under the place it was pressed, and what was done is a status.
  assert.match(manager, /role="alert"[^>]*data-tcls-refusal=|data-tcls-refusal=[^>]*role="alert"/u);
  assert.match(manager, /role="status"[^>]*data-tcls-done=|data-tcls-done=[^>]*role="status"/u);

  // The page: this reader's language, a frame when that is not the one they chose, and no throw on a read that failed.
  assert.match(page, /languageShownFor\(locale, 'tcls'\)/u);
  assert.match(page, /\{\.\.\.frame\}/u);
  assert.doesNotMatch(page, /throw new Error\((?!error\.message\))/u);
  assert.match(page, /course\.created_by !== user\.id\) notFound\(\)/u);
  // It hands over counts and never a person: no table of members or profiles is read here.
  assert.doesNotMatch(page, /cohort_members|learner_profiles|user_profiles|display_name/u);
  assert.match(page, /fetchCohortMemberCounts\(/u);
});

test('the route answers by name and asks nobody\'s role, and the old route takes no teacher\'s action', () => {
  const route = strip(ROUTE);
  for (const action of ['make', 'move', 'window', 'size']) assert.ok(route.includes(`action === '${action}'`), action);
  assert.equal([...route.matchAll(/action === '/gu)].length, 4);
  // Its English is its own, one sentence to a name, and none of it is the database's.
  for (const name of CLASS_EDIT_REFUSALS) assert.match(route, new RegExp(`\\b${name}: '[^']+'`, 'u'), name);
  assert.doesNotMatch(route, /error\.message|cohort/u);
  assert.doesNotMatch(route, /role|is_privileged|user_profiles|service_role|createAdminClient/u);
  assert.doesNotMatch(strip(STORE), /role|is_privileged|user_profiles|service_role|\.from\(/u);
  // The sentence the database said is in the log and is never returned.
  assert.doesNotMatch(strip(STORE), /return \{[^}]*message/u);
  assert.match(strip(STORE), /console\.error\(`classes: \$\{what\} was \$\{failure\.code\}: \$\{error\.message\}`\)/u);

  const old = strip(OLD_ROUTE);
  assert.deepEqual([...new Set([...old.matchAll(/action === '([a-z_]+)'/gu)].map((m) => m[1]))], ['join', 'leave']);
  assert.doesNotMatch(old, /create_cohort|set_cohort|createCohort|setCohort|validateC/u);
  // And nobody else sends the old route a teacher's action.
  for (const file of ['../app/courses/[slug]/cohort-browser.tsx', '../app/learn/[enrolmentId]/cohort-memberships.tsx']) {
    const source = read(file);
    assert.match(source, /fetch\('\/api\/cohorts'/u, file);
    assert.doesNotMatch(source, /'create'|'set_status'|'set_join_window'|'set_capacity'/u, file);
  }
});
