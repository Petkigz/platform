import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

import type { SupabaseClient } from '@supabase/supabase-js';

import { LOCALES, formatNumber, languageShownFor, translator } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { TASG } from './i18n/messages/tasg.ts';
import {
  ASSIGNMENT_EDIT_NOTES,
  ASSIGNMENT_EDIT_NOTE_KEY,
  ASSIGNMENT_EDIT_REFUSALS,
  ASSIGNMENT_EDIT_REFUSAL_KEY,
  ASSIGNMENT_INSTRUCTIONS_MAX,
  ASSIGNMENT_MARK_FEEDBACK_MAX,
  ASSIGNMENT_MOVES,
  ASSIGNMENT_MOVE_NOTE,
  ASSIGNMENT_POINTS_MAX,
  ASSIGNMENT_STATUSES,
  ASSIGNMENT_TITLE_MAX,
  ASSIGNMENT_WHOLE_MAX,
  WORK_STATUSES,
  assignmentEditOutcomeOf,
  assignmentEditRefusalOf,
  assignmentEditStatusOf,
  assignmentEditWords,
  assignmentMovesFrom,
  assignmentRuleIsSettable,
  checkAssignmentEdit,
  checkAssignmentMove,
  checkMark,
  checkNewAssignment,
  checkRevisingRule,
  dueWithinClass,
  isAssignmentStatus,
  isWorkStatus,
} from './assignment-edit.ts';
import type { AssignmentEditRefusal } from './assignment-edit.ts';
import { editAssignment, makeAssignment, markWork, moveAssignment, ruleAssignment } from './assignment-edit-store.ts';

// A teacher's assignments for one course (`/teach/[courseId]/assignments`),
// put into the reader's language on 2026-11-30. What this file holds to:
//
//   * every sentence is written in every language the page is served in, and
//     what a learner's page or the teacher's course page already says is
//     asked for there and has no copy here;
//   * a refusal is a name, chosen from what the database really raises: the
//     five functions, and the one marking hands on to, are read from the
//     migrations;
//   * a reply that does not say what was done is nobody knowing, not a
//     failure and not a success;
//   * the list carries no sentence of its own, neither route asks anybody's
//     role, and the route learners use takes no teacher's action any more;
//   * a draft is the learner's until it is handed in: its words and its
//     files are not read into the teacher's page.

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
const LIB = read('./assignment-edit.ts');
const STORE = read('./assignment-edit-store.ts');
const ROUTE = read('../app/api/teach/assignments/route.ts');
const OLD_ROUTE = read('../app/api/assignments/route.ts');
const OLD_LIB = read('./course-assignments.ts');
const MANAGER = read('../app/teach/[courseId]/assignments/assignment-manager.tsx');
const PAGE = read('../app/teach/[courseId]/assignments/page.tsx');

type Key = keyof typeof en;
const KEYS = (Object.keys(en) as Key[]).filter((key) => key.startsWith('tasg.'));
const LANGUAGES = LOCALES.map((l) => l.code).filter((code) => code !== 'en' && !Object.hasOwn(HELD_FOR_REVIEW, code));

// What the list asks for under the name it already has: five refusals and
// five words of the teacher's course page and list of classes, the quiz's
// "{earned} of {possible}", and what a learner reads of the same assignment
// (its deadline, the states of a piece of work, its version, its mark, its
// files).
const BORROWED: Key[] = [
  'tcrs.eSignedOut', 'tcrs.eNotYours', 'tcrs.eGone', 'tcrs.eRefused', 'tcrs.eUnsure', 'tcrs.saving', 'tcrs.version',
  'tcls.fVersion', 'tcls.clock', 'tcls.keep',
  'assess.score',
  'assign.selfPaced', 'assign.due', 'assign.noDeadline', 'assign.lateAccepted',
  'assign.statusDraft', 'assign.statusSubmitted', 'assign.marked',
  'assign.version', 'assign.late', 'assign.earlierOne', 'assign.earlierOther', 'assign.markedOn', 'assign.score',
  'assign.files', 'assign.fileUnnamed', 'assign.fileKindImage', 'assign.fileKindAudio', 'assign.fileKindOther',
  'assign.fileStatusPending', 'assign.fileStatusHeld', 'assign.fileStatusUnavailable',
  'assign.fileListUnknown', 'assign.fileErrListChanged', 'assign.fileShowing', 'assign.fileShowMore',
  'assign.fileRevisionNote', 'assign.fileRevisionOpen', 'assign.fileRevisionInvalid',
];
// And what the page says around the list.
const PAGE_BORROWED: Key[] = ['assign.heading', 'tcrs.eyebrow', 'tcrs.unread', 'tcrs.back', 'tcrs.toPublic', 'live.backToCourse'];

/** The seven sentences that end with what the list puts there. */
const ENDS_WITH: [Key, string][] = [
  ['tasg.dueDays', '{count}'], ['tasg.revLimit', '{count}'], ['tasg.work', '{code}'], ['tasg.handedIn', '{date}'],
  ['tasg.fileClearOn', '{date}'], ['tasg.fileConcernOn', '{date}'], ['tasg.fScore', '{points}'],
];

test('tasg. is written in every language the page is served in', () => {
  assert.equal(KEYS.length, 86);
  assert.equal(LANGUAGES.length, 27);
  assert.deepEqual(Object.keys(TASG).sort(), [...LANGUAGES].sort());
  for (const code of LANGUAGES) {
    const own = TASG[code];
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
    // No two sentences of the part are one sentence in a language: each says its own thing.
    assert.equal(new Set(Object.values(own)).size, KEYS.length, code);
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
    assert.equal(languageShownFor(code, 'tasg').code, code);
    // What is borrowed is written in that language too, so no English word stands on the page.
    for (const key of [...BORROWED, ...PAGE_BORROWED]) {
      const value = CATALOGUES[code]?.[key];
      assert.ok(typeof value === 'string' && value.trim() !== '', `${code} ${key}`);
    }
  }
  // A language held for review is shown the page in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'tasg').code, 'en', code);
});

test('nothing an older part already says is said again, and a sentence that carries a count, a moment or a code ends with it', () => {
  const older = new Set((Object.keys(en) as Key[]).filter((key) => !key.startsWith('tasg.')).map((key) => en[key]));
  assert.deepEqual(KEYS.filter((key) => older.has(en[key])), []);
  assert.equal(new Set(KEYS.map((key) => en[key])).size, KEYS.length);
  assert.equal(BORROWED.length, 39);
  assert.equal(new Set(BORROWED).size, BORROWED.length);

  // Ten sentences have a gap: seven end with what the list fills, three name a limit the check holds.
  assert.deepEqual(KEYS.filter((key) => blanks(en[key]) !== '').sort(), [
    'tasg.dueDays', 'tasg.eFeedback', 'tasg.eInstructions', 'tasg.eTitle', 'tasg.fScore', 'tasg.fileClearOn', 'tasg.fileConcernOn', 'tasg.handedIn', 'tasg.revLimit',
    'tasg.work',
  ]);
  for (const key of ['tasg.eTitle', 'tasg.eInstructions', 'tasg.eFeedback'] as const) assert.equal(blanks(en[key]), 'max');
  for (const [key, gap] of ENDS_WITH) {
    assert.equal(blanks(en[key]), gap.slice(1, -1), key);
    assert.ok(en[key].endsWith(gap), key);
    for (const code of LANGUAGES) assert.ok(TASG[code]![key]!.endsWith(gap), `${code} ${key}`);
  }
  // The page says "class" and never the database's word for one, and "learner" and never "student".
  for (const key of KEYS) assert.doesNotMatch(en[key], /cohort|student|submission/iu, key);
});

test('every name has a sentence, and every sentence is asked for', () => {
  const lib = strip(LIB);
  const page = strip(PAGE);
  // Two sentences are the page's own (what the page is, and that it could not be read); the list's words are handed to it.
  const ofThePage: Key[] = ['tasg.lede', 'tasg.unread'];
  for (const key of ofThePage) assert.ok(page.includes(`'${key}'`), `${key} is said nowhere`);
  assert.deepEqual([...new Set([...page.matchAll(/'(tasg\.[A-Za-z]+)'/gu)].map((m) => m[1]))].sort(), [...ofThePage].sort());
  assert.deepEqual([...new Set([...lib.matchAll(/'(tasg\.[A-Za-z]+)'/gu)].map((m) => m[1]))].sort(), KEYS.filter((key) => !ofThePage.includes(key)).sort());
  for (const source of [MANAGER, ROUTE, STORE]) assert.doesNotMatch(strip(source), /'tasg\./u);
  // What the lib asks for under an older name is exactly the list above: nothing borrowed goes unnamed here.
  const asked = [...new Set([...lib.matchAll(/'((?!tasg\.)[a-z]+\.[A-Za-z]+)'/gu)].map((m) => m[1]!))].filter((key) => Object.hasOwn(en, key));
  assert.deepEqual(asked.sort(), [...BORROWED].sort());
  for (const key of BORROWED) assert.ok(typeof en[key] === 'string' && String(en[key]).trim().length > 0, key);
  for (const key of PAGE_BORROWED) assert.ok(page.includes(`'${key}'`), key);

  // One sentence to a name, and no two names share one.
  assert.deepEqual(Object.keys(ASSIGNMENT_EDIT_REFUSAL_KEY), [...ASSIGNMENT_EDIT_REFUSALS]);
  assert.deepEqual(Object.keys(ASSIGNMENT_EDIT_NOTE_KEY), [...ASSIGNMENT_EDIT_NOTES]);
  const said = [...Object.values(ASSIGNMENT_EDIT_REFUSAL_KEY), ...Object.values(ASSIGNMENT_EDIT_NOTE_KEY)];
  assert.equal(said.length, 29);
  assert.equal(new Set(said).size, said.length);
  assert.equal(new Set(said.map((key) => en[key])).size, said.length);
  assert.deepEqual(Object.keys(ASSIGNMENT_MOVE_NOTE), [...ASSIGNMENT_MOVES]);
  assert.deepEqual(Object.values(ASSIGNMENT_MOVE_NOTE), ['opened', 'closed', 'cancelled']);

  assert.deepEqual(ASSIGNMENT_EDIT_REFUSALS.map((name) => [name, assignmentEditStatusOf(name)]), [
    ['signedOut', 401], ['notYours', 403], ['inactive', 403], ['gone', 404], ['off', 409], ['classesOff', 409], ['version', 409], ['classShut', 409],
    ['title', 422], ['instructions', 422], ['days', 422], ['dueRange', 409], ['pastDue', 409], ['points', 422], ['moved', 409], ['limit', 422],
    ['notWaiting', 409], ['score', 422], ['emptyMark', 422], ['feedback', 422], ['refused', 422], ['unsure', 502],
  ]);
});

// ---------------------------------------------------------------------------
// What the database says
// ---------------------------------------------------------------------------

const FILES = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort();
const sqlOf = (file: string) => readFileSync(new URL(file, MIGRATIONS), 'utf8');

/** Every body the migrations give a function, oldest first. */
function bodies(name: string): { file: string; body: string }[] {
  const found: { file: string; body: string }[] = [];
  for (const file of FILES) {
    const sql = sqlOf(file);
    for (const m of sql.matchAll(new RegExp(`create (?:or replace )?function public\\.${name}\\(`, 'gu'))) {
      const rest = sql.slice(m.index);
      const open = /\bas\s+(\$[a-z_]*\$)/iu.exec(rest);
      assert.ok(open, `${name}: a body with no start in ${file}`);
      const from = open.index + open[0].length;
      const end = rest.indexOf(open[1]!, from);
      assert.ok(end > from, `${name}: a body with no end in ${file}`);
      found.push({ file, body: rest.slice(0, end) });
    }
  }
  return found;
}

/** The last body the migrations give a function: the one the database runs. */
function lastBody(name: string): { file: string; body: string } {
  const found = bodies(name).at(-1);
  assert.ok(found, `${name} is in no migration`);
  return found;
}

/**
 * What marking hands on to. `mark_assignment_submission()` as it was first
 * written was renamed `mark_assignment_submission_internal` (20261281047000)
 * and a new function of the old name was put in front of it: the one a
 * teacher calls asks who is asking, and the old body does the marking and
 * raises the rest. No migration has written the inner one again.
 */
const MARKING = 'the marking that function hands on to';
function markingBody(): { file: string; body: string } {
  const all = bodies('mark_assignment_submission');
  assert.deepEqual(all.map((b) => b.file), [
    '20261201000100_course_assignments.sql', '20261281047000_assignment_write_authority.sql', '20261281059000_coursework_inactive_actor_boundary.sql',
  ]);
  assert.match(sqlOf('20261281047000_assignment_write_authority.sql'), /alter function public\.mark_assignment_submission\(uuid, numeric, text\) rename to mark_assignment_submission_internal;/u);
  assert.deepEqual(bodies('mark_assignment_submission_internal'), []);
  assert.match(all[2]!.body, /perform public\.mark_assignment_submission_internal\(p_submission_id, p_score, p_feedback\);/u);
  return all[0]!;
}
const bodyOf = (name: string) => (name === MARKING ? markingBody() : lastBody(name));

const STATE: Record<string, string> = {
  insufficient_privilege: '42501',
  invalid_parameter_value: '22023',
  no_data_found: 'P0002',
  check_violation: '23514',
};

/** Every sentence a function raises, with the state it raises it under. */
function raised(name: string): { sentence: string; state: string }[] {
  const { body: whole } = bodyOf(name);
  const found: { sentence: string; state: string }[] = [];
  for (const m of whole.matchAll(/raise exception\s+'((?:[^']|'')*)'([\s\S]*?);/gu)) {
    const code = /using errcode\s*=\s*'([A-Za-z0-9_]+)'/u.exec(m[2] ?? '')?.[1];
    assert.ok(code, `${name}: "${m[1]}" names no state`);
    const state = STATE[code];
    assert.ok(state, `${name}: ${code} is a state this test does not know`);
    found.push({ sentence: (m[1] ?? '').replace(/''/gu, "'"), state });
  }
  // Nothing is raised any other way.
  assert.equal(found.length, [...whole.matchAll(/raise exception/gu)].length, `${name}: a raise this test cannot read`);
  assert.ok(found.length > 0, name);
  return found;
}

/** A sentence as the database would send it: each `%` is what the function puts there. */
const SENT: Record<string, string[]> = {
  'an assignment cannot move from % to %': [
    'an assignment cannot move from closed to open', 'an assignment cannot move from cancelled to closed', 'an assignment cannot move from open to draft',
  ],
};
const sent = (sentence: string): string[] => {
  if (!sentence.includes('%')) return [sentence];
  const filled = SENT[sentence];
  assert.ok(filled, `"${sentence}" has a gap this test does not fill`);
  return filled;
};

/** What a draft's words are refused with, by the function that makes one and the one that changes one alike. */
const WORDS_MEAN: Record<string, AssignmentEditRefusal> = {
  'assignment title must be between 1 and 200 characters': 'title',
  'assignment instructions cannot exceed 10000 characters': 'instructions',
  'a relative deadline must be at least one day after enrolment': 'days',
  // The form sends a tick or no tick, and one clock: not reached from the page.
  'choose whether late work is accepted': 'refused',
  'points possible must be greater than zero': 'points',
  'self-paced work uses a relative deadline, not an absolute date': 'refused',
  'cohort work uses an absolute date, not a relative deadline': 'refused',
  'cohort assignments need learning.cohorts enabled': 'classesOff',
  'the due date cannot be before the cohort starts': 'dueRange',
  'the due date cannot be after the cohort ends': 'dueRange',
};

// What each sentence means to a teacher at the page. A sentence the
// migrations raise and this table lacks fails the test; so does a sentence
// here that nothing raises any more.
const MEANS: Record<string, Record<string, AssignmentEditRefusal>> = {
  create_course_assignment: {
    'sign in to create an assignment': 'signedOut',
    'assignments are not enabled (learning.assignments is off)': 'off',
    ...WORDS_MEAN,
    'course version not found': 'gone',
    'course not found': 'gone',
    'only the course author can create this assignment': 'notYours',
    'an assignment needs an active course and a published version': 'version',
    // The class the page offered is not this version's any more.
    'cohort not found for this course version': 'gone',
    'a cohort assignment needs an open cohort': 'classShut',
  },
  update_course_assignment_draft: {
    'sign in to edit an assignment': 'signedOut',
    'assignment not found': 'gone',
    'only the course author can edit this assignment': 'notYours',
    // Opened or cancelled in another window since the page was drawn.
    'only a draft assignment can be edited': 'moved',
    ...WORDS_MEAN,
    'the assignment cohort is no longer open': 'classShut',
  },
  set_course_assignment_status: {
    'sign in to change an assignment': 'signedOut',
    // The route sends one of three states: not reached from the page.
    'unknown assignment status': 'refused',
    'assignment not found': 'gone',
    'only the course author can change this assignment': 'notYours',
    'an assignment cannot move from % to %': 'moved',
    'assignments are not enabled (learning.assignments is off)': 'off',
    'an assignment needs an active course and a published version': 'version',
    'cohort assignments need learning.cohorts enabled': 'classesOff',
    'the assignment cohort is no longer open': 'classShut',
    'the due date cannot be after the cohort ends': 'dueRange',
    'this assignment is already past its due date': 'pastDue',
  },
  set_assignment_revision_policy: {
    'sign in to change this assignment': 'signedOut',
    // The form sends a tick or no tick: not reached from the page.
    'choose whether revisions are allowed': 'refused',
    'a revision limit must be at least one version': 'limit',
    'assignment not found': 'gone',
    'only the course author can change this assignment': 'notYours',
    'a closed or cancelled assignment cannot be changed': 'moved',
  },
  mark_assignment_submission: {
    'sign in to mark this assignment': 'signedOut',
    'assignment submission not found': 'gone',
    'only the course author assigned to this work can mark it': 'notYours',
    'only an active account can mark this assignment': 'inactive',
  },
  [MARKING]: {
    'sign in to mark this assignment': 'signedOut',
    'assignment submission not found': 'gone',
    'only the course author can mark this work': 'notYours',
    'only submitted work can be marked': 'notWaiting',
    // Work that gets feedback and no score has no field for a score, and the list sends none.
    'this assignment is feedback-only and does not have a score': 'refused',
    'the score must be between zero and the points possible': 'score',
    'provide a score or written feedback': 'emptyMark',
    'feedback cannot exceed 5000 characters': 'feedback',
  },
};

/** What Postgres says of a constraint, in its own words: the constraint is named in quotation marks. */
const CONSTRAINT: Record<string, [string, AssignmentEditRefusal]> = {
  title: ['new row for relation "course_assignments" violates check constraint "course_assignments_title_check"', 'title'],
  instructions: ['new row for relation "course_assignments" violates check constraint "course_assignments_instructions_check"', 'instructions'],
  days: ['new row for relation "course_assignments" violates check constraint "course_assignments_due_after_days_check"', 'days'],
  points: ['new row for relation "course_assignments" violates check constraint "course_assignments_points_possible_check"', 'points'],
  limit: ['new row for relation "course_assignments" violates check constraint "course_assignments_revision_limit_check"', 'limit'],
  score: ['new row for relation "assignment_submissions" violates check constraint "assignment_submissions_score_earned_check"', 'score'],
  feedback: ['new row for relation "assignment_submissions" violates check constraint "assignment_submissions_feedback_check"', 'feedback'],
};

/** The text of a table as it was made, from `create table` to the line that closes it. */
function tableOf(sql: string, name: string): string {
  const from = sql.indexOf(`create table public.${name} (`);
  assert.ok(from >= 0, name);
  return sql.slice(from, sql.indexOf('\n);', from));
}

test('each sentence the five functions raise is read as what it means, and no pattern is left over', () => {
  const reached = new Set<AssignmentEditRefusal>();
  for (const [name, means] of Object.entries(MEANS)) {
    const sentences = raised(name);
    assert.deepEqual([...new Set(sentences.map((s) => s.sentence))].sort(), Object.keys(means).sort(), name);
    for (const { sentence, state } of sentences) {
      for (const message of sent(sentence)) {
        const got = assignmentEditRefusalOf({ message, state });
        assert.deepEqual(got, { ok: false, code: means[sentence] }, `${name}: "${message}"`);
        reached.add(got.code);
      }
    }
  }
  // The store calls these five and no other function, and the file learners' writes go through names none of them.
  const called = Object.keys(MEANS).filter((name) => name !== MARKING);
  assert.equal(called.length, 5);
  assert.deepEqual([...strip(STORE).matchAll(/\.rpc\('([a-z_]+)'/gu)].map((m) => m[1]).sort(), [...called].sort());
  for (const name of called) assert.ok(!OLD_LIB.includes(`'${name}'`), `${name} is still asked for by lib/course-assignments.ts`);

  // Where each was last made, and what each answers when it does not raise: what the store waits for before it says "done".
  assert.equal(lastBody('create_course_assignment').file, '20261201000100_course_assignments.sql');
  assert.equal(lastBody('update_course_assignment_draft').file, '20261201000100_course_assignments.sql');
  assert.equal(lastBody('set_course_assignment_status').file, '20261201000100_course_assignments.sql');
  assert.equal(lastBody('set_assignment_revision_policy').file, '20261204000100_assignment_revisions.sql');
  assert.equal(lastBody('mark_assignment_submission').file, '20261281059000_coursework_inactive_actor_boundary.sql');
  assert.match(lastBody('create_course_assignment').body, /returns uuid/u);
  for (const name of called.filter((n) => n !== 'create_course_assignment')) assert.match(lastBody(name).body, /returns void/u, name);

  // A constraint is read by its name.
  for (const [message, code] of Object.values(CONSTRAINT)) {
    const got = assignmentEditRefusalOf({ message, state: '23514' });
    assert.deepEqual(got, { ok: false, code }, message);
    reached.add(got.code);
  }
  // Those constraints are the database's: an unnamed check on a column is named `<table>_<column>_check`.
  const first = sqlOf('20261201000100_course_assignments.sql');
  const assignments = tableOf(first, 'course_assignments');
  assert.match(assignments, /^\s+title text not null check \(length\(trim\(title\)\) between 1 and 200\),$/mu);
  assert.match(assignments, /^\s+instructions text not null default ''\n\s+check \(length\(instructions\) <= 10000\),$/mu);
  assert.match(assignments, /^\s+due_after_days integer check \(due_after_days is null or due_after_days > 0\),$/mu);
  assert.match(assignments, /^\s+points_possible numeric\(7,2\)\n\s+check \(points_possible is null or points_possible > 0\),$/mu);
  assert.match(sqlOf('20261204000100_assignment_revisions.sql'), /add column revision_limit integer\n\s+check \(revision_limit is null or revision_limit >= 1\);/u);
  const work = tableOf(first, 'assignment_submissions');
  assert.match(work, /^\s+score_earned numeric\(7,2\) check \(score_earned is null or score_earned >= 0\),$/mu);
  assert.match(work, /^\s+feedback text check \(feedback is null or length\(feedback\) <= 5000\),$/mu);
  // The limits this file checks first are the tables'.
  assert.equal(ASSIGNMENT_TITLE_MAX, 200);
  assert.equal(ASSIGNMENT_INSTRUCTIONS_MAX, 10_000);
  assert.equal(ASSIGNMENT_MARK_FEEDBACK_MAX, 5_000);
  assert.equal(ASSIGNMENT_WHOLE_MAX, 2 ** 31 - 1);
  assert.equal(ASSIGNMENT_POINTS_MAX, 99_999.99);
  // And the states are the tables' lists, in their order.
  const listIn = (table: string) => /status text not null default 'draft'\s+check \(status in \(([^)]+)\)\)/u.exec(table)?.[1]?.split(',').map((s) => s.trim().replace(/'/gu, ''));
  assert.deepEqual(listIn(assignments), [...ASSIGNMENT_STATUSES]);
  assert.deepEqual(listIn(work), [...WORK_STATUSES]);

  // Every name that is read from the database is reached by something it really says.
  assert.deepEqual([...reached].sort(), [
    'classShut', 'classesOff', 'days', 'dueRange', 'emptyMark', 'feedback', 'gone', 'inactive', 'instructions', 'limit', 'moved', 'notWaiting', 'notYours', 'off',
    'pastDue', 'points', 'refused', 'score', 'signedOut', 'title', 'version',
  ]);
  // `unsure` is no answer at all: no sentence of the database's means it.
  assert.deepEqual(ASSIGNMENT_EDIT_REFUSALS.filter((name) => !reached.has(name)), ['unsure']);

  // Each pattern in the reader matches at least one thing above, and each that reads a sentence reads it whole.
  const reader = LIB.slice(LIB.indexOf('export function assignmentEditRefusalOf'), LIB.indexOf('export function assignmentEditOutcomeOf'));
  const patterns = [...reader.matchAll(/\bis\(\/((?:[^/\\\n]|\\.)+)\/u\)/gu)].map((m) => new RegExp(m[1]!, 'u'));
  // Thirty that read a sentence, and seven that read a constraint's name.
  assert.equal(patterns.length, 37);
  assert.equal(patterns.filter((pattern) => pattern.source.startsWith('"')).length, 7);
  const everything = [...Object.keys(MEANS).flatMap((name) => raised(name).flatMap((s) => sent(s.sentence))), ...Object.values(CONSTRAINT).map(([message]) => message)];
  for (const pattern of patterns) {
    assert.ok(everything.some((sentence) => pattern.test(sentence)), `${pattern} matches nothing the database says`);
    if (!pattern.source.startsWith('"')) assert.ok(pattern.source.startsWith('^') && pattern.source.endsWith('$'), String(pattern));
  }
});

test('the moves the page offers are the moves the database allows', () => {
  // `set_course_assignment_status()` holds the table of moves; this reads it.
  const { body } = lastBody('set_course_assignment_status');
  for (const from of ASSIGNMENT_STATUSES) {
    for (const to of ASSIGNMENT_MOVES) {
      const allowed = new RegExp(`v_current = '${from}'\\s+and p_status (?:= '${to}'|in \\([^)]*'${to}'[^)]*\\))`, 'u').test(body);
      assert.equal(assignmentMovesFrom(from).includes(to), allowed, `${from} to ${to}`);
    }
  }
  assert.deepEqual(assignmentMovesFrom('draft'), ['open', 'cancelled']);
  assert.deepEqual(assignmentMovesFrom('open'), ['closed', 'cancelled']);
  for (const stuck of ['closed', 'cancelled', null] as const) assert.deepEqual(assignmentMovesFrom(stuck), []);
  // Only opening asks whether assignments are switched on: closing and cancelling work with them off, as the page says.
  const opening = body.slice(body.indexOf("if p_status = 'open' then"));
  assert.ok(opening.includes('assignments are not enabled'));
  assert.ok(!body.slice(0, body.indexOf("if p_status = 'open' then")).includes('assignments are not enabled'));
  // Whether marked work may be revised is there while the function would take it.
  assert.deepEqual(ASSIGNMENT_STATUSES.filter((status) => assignmentRuleIsSettable(status)), ['draft', 'open']);
  assert.equal(assignmentRuleIsSettable(null), false);
  assert.match(lastBody('set_assignment_revision_policy').body, /v_status not in \('draft', 'open'\)/u);
  assert.equal(isAssignmentStatus('open'), true);
  for (const other of ['archived', '', null, 4, 'Open']) assert.equal(isAssignmentStatus(other), false);
  assert.equal(isWorkStatus('graded'), true);
  for (const other of ['marked', '', null, 4, 'Draft']) assert.equal(isWorkStatus(other), false);
});

test('what is not a sentence of theirs is read by its state, and no state at all is nobody knowing', () => {
  // A grant or a policy, in words that are nobody's sentence.
  assert.deepEqual(assignmentEditRefusalOf({ message: 'permission denied for function create_course_assignment', state: '42501' }), { ok: false, code: 'notYours' });
  assert.deepEqual(assignmentEditRefusalOf({ message: 'new row violates row-level security policy for table "course_assignments"', state: '42501' }), { ok: false, code: 'notYours' });
  // A class that is another version's: the composite key says so before any sentence does.
  assert.deepEqual(
    assignmentEditRefusalOf({ message: 'insert or update on table "course_assignments" violates foreign key constraint "course_assignments_cohort_matches_version"', state: '23503' }),
    { ok: false, code: 'gone' },
  );
  // A session PostgREST would not read.
  assert.deepEqual(assignmentEditRefusalOf({ message: 'JWT expired', state: 'PGRST301' }), { ok: false, code: 'signedOut' });
  assert.deepEqual(assignmentEditRefusalOf({ message: 'anything', state: 'PGRST302' }), { ok: false, code: 'signedOut' });
  // A sentence is matched whole: one that only contains another is not it.
  assert.deepEqual(assignmentEditRefusalOf({ message: 'x assignment not found', state: 'P0002' }), { ok: false, code: 'refused' });
  assert.deepEqual(assignmentEditRefusalOf({ message: 'only submitted work can be marked twice', state: '23514' }), { ok: false, code: 'refused' });
  // A learner's refusal is not the teacher's: handing work in is another route's.
  for (const message of ['this assignment is not open for submissions', 'this assignment deadline has passed', 'only marked work can be revised', 'this assignment allows 2 versions and this is version 2']) {
    assert.deepEqual(assignmentEditRefusalOf({ message, state: '23514' }), { ok: false, code: 'refused' }, message);
  }
  // Another check has no name, and a constraint named under another state is not it.
  assert.deepEqual(
    assignmentEditRefusalOf({ message: 'new row for relation "course_assignments" violates check constraint "course_assignments_clock_matches_scope"', state: '23514' }),
    { ok: false, code: 'refused' },
  );
  assert.deepEqual(assignmentEditRefusalOf({ message: CONSTRAINT.title![0], state: 'P0001' }), { ok: false, code: 'refused' });
  assert.deepEqual(assignmentEditRefusalOf({ message: 'deadlock detected', state: '40P01' }), { ok: false, code: 'refused' });
  // A number the column cannot hold: the check stops it first, and if it did not, it has no name.
  assert.deepEqual(assignmentEditRefusalOf({ message: 'numeric field overflow', state: '22003' }), { ok: false, code: 'refused' });
  // No state: no answer. A connection that failed is not an answer either, whatever it says.
  for (const error of [null, undefined, {}, { message: 'fetch failed' }, { message: 'assignment not found', state: '' }, { message: 'assignment not found', state: null }, { message: 'connection failure', state: '08006' }]) {
    assert.deepEqual(assignmentEditRefusalOf(error), { ok: false, code: 'unsure' }, JSON.stringify(error));
  }
});

// ---------------------------------------------------------------------------
// Checked before anybody is asked
// ---------------------------------------------------------------------------

const VERSION = 'b0000000-0000-4000-8000-000000000002';
const CLASS = 'c0000000-0000-4000-8000-000000000003';
const ASSIGNMENT = 'd0000000-0000-4000-8000-000000000004';
const WORK = 'e0000000-0000-4000-8000-000000000005';
const DUE = '2027-02-01T09:00:00.000Z';
const refused = (code: AssignmentEditRefusal) => ({ ok: false, code });
const long = (n: number) => 'م'.repeat(n);
type Kept<T> = { ok: true; value: T };

test('a draft is checked before the database is asked, and nothing is cut or rounded to fit', () => {
  const ownPace = { versionId: VERSION, classId: null, title: '  Write a reflection ', instructions: ' Use your own words. ', days: '7', dueAt: null, late: false, points: '10' };
  assert.deepEqual(checkNewAssignment(ownPace), {
    ok: true,
    value: { versionId: VERSION, classId: null, title: 'Write a reflection', instructions: 'Use your own words.', days: 7, dueAt: null, late: false, points: 10 },
  });
  // For a class: one moment for everybody, written one way, and no count of days.
  const forClass = { versionId: VERSION, classId: CLASS, title: 'Recite', instructions: '', days: null, dueAt: '2027-02-01T12:00:00+03:00', late: true, points: null };
  assert.deepEqual(checkNewAssignment(forClass), {
    ok: true,
    value: { versionId: VERSION, classId: CLASS, title: 'Recite', instructions: '', days: null, dueAt: DUE, late: true, points: null },
  });
  // Nothing but a title is needed: no deadline, no points, no words about it.
  assert.deepEqual(checkNewAssignment({ versionId: VERSION, title: 'Recite', late: false }), {
    ok: true,
    value: { versionId: VERSION, classId: null, title: 'Recite', instructions: '', days: null, dueAt: null, late: false, points: null },
  });
  for (const classId of ['', '  ', null, undefined]) assert.equal((checkNewAssignment({ ...ownPace, classId }) as Kept<{ classId: unknown }>).value.classId, null, JSON.stringify(classId));

  // A title is counted in characters, as the database counts it, and is needed.
  assert.equal(checkNewAssignment({ ...ownPace, title: long(ASSIGNMENT_TITLE_MAX) }).ok, true);
  for (const title of ['', '   ', long(ASSIGNMENT_TITLE_MAX + 1), undefined, 7]) assert.deepEqual(checkNewAssignment({ ...ownPace, title }), refused('title'), String(title).slice(0, 20));
  assert.equal(checkNewAssignment({ ...ownPace, instructions: long(ASSIGNMENT_INSTRUCTIONS_MAX) }).ok, true);
  assert.deepEqual(checkNewAssignment({ ...ownPace, instructions: long(ASSIGNMENT_INSTRUCTIONS_MAX + 1) }), refused('instructions'));
  for (const instructions of ['', '  ', null, undefined]) assert.equal((checkNewAssignment({ ...ownPace, instructions }) as Kept<{ instructions: unknown }>).value.instructions, '');

  // Days: empty is no deadline, a whole number of one or more is that many, typed in any digits.
  for (const days of ['', '  ', null, undefined]) assert.equal((checkNewAssignment({ ...ownPace, days }) as Kept<{ days: unknown }>).value.days, null, JSON.stringify(days));
  for (const [days, kept] of [['1', 1], [14, 14], [' 30 ', 30], ['۱۴', 14], ['١٤', 14], ['१४', 14], ['১৪', 14], ['௧௪', 14], ['๑๔', 14], ['１４', 14], [ASSIGNMENT_WHOLE_MAX, ASSIGNMENT_WHOLE_MAX]] as const) {
    assert.equal((checkNewAssignment({ ...ownPace, days }) as Kept<{ days: unknown }>).value.days, kept, String(days));
  }
  for (const days of ['0', 0, '-3', -3, '1.5', 1.5, 'seven', '1e3', '7 days', ASSIGNMENT_WHOLE_MAX + 1, '99999999999', true, {}]) {
    assert.deepEqual(checkNewAssignment({ ...ownPace, days }), refused('days'), JSON.stringify(days));
  }

  // Points: empty is feedback with no score; a number above zero with up to two places after the point, and the point a keyboard types.
  for (const points of ['', '  ', null, undefined]) assert.equal((checkNewAssignment({ ...ownPace, points }) as Kept<{ points: unknown }>).value.points, null, JSON.stringify(points));
  for (const [points, kept] of [['10', 10], [20, 20], ['7.5', 7.5], ['7,5', 7.5], ['۷٫۵', 7.5], ['٧٫٥', 7.5], ['0.25', 0.25], [' 100 ', 100], ['99999.99', ASSIGNMENT_POINTS_MAX], [2.5, 2.5]] as const) {
    assert.equal((checkNewAssignment({ ...ownPace, points }) as Kept<{ points: unknown }>).value.points, kept, String(points));
  }
  // A third place is refused and not rounded; so are a sixth digit, zero, a sign, a second point and words.
  for (const points of ['0', 0, '0.00', '-1', -1, '7.555', 7.555, '100000', 100000, '1,234.5', '1.2.3', 'ten', '1e2', '10 points', '.5', '5.', true, {}, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.deepEqual(checkNewAssignment({ ...ownPace, points }), refused('points'), JSON.stringify(points));
  }

  // Something no form of the page sends: both clocks, the wrong clock, no tick, a moment that is none, words that are not text.
  for (const bad of [
    null, [], 'x', {},
    { ...ownPace, versionId: 'x' }, { ...ownPace, versionId: undefined }, { ...ownPace, classId: 'x' },
    { ...ownPace, dueAt: DUE }, { ...ownPace, days: null, dueAt: DUE }, { ...forClass, days: '7' }, { ...forClass, days: '7', dueAt: null },
    { ...forClass, dueAt: 'next week' }, { ...forClass, dueAt: 7 },
    { ...ownPace, late: 'yes' }, { ...ownPace, late: undefined }, { ...ownPace, late: 1 },
    { ...ownPace, instructions: 7 },
  ]) assert.deepEqual(checkNewAssignment(bad), refused('refused'), JSON.stringify(bad));
  // A deadline for a class is not needed.
  assert.equal((checkNewAssignment({ ...forClass, dueAt: '' }) as Kept<{ dueAt: unknown }>).value.dueAt, null);

  // A draft, changed: which version and who it is for are not sent, and either clock is taken; the database knows which is its own.
  assert.deepEqual(checkAssignmentEdit({ assignmentId: ASSIGNMENT, title: ' Recite ', instructions: 'Slowly', days: '۳', late: true, points: '5' }), {
    ok: true,
    value: { assignmentId: ASSIGNMENT, title: 'Recite', instructions: 'Slowly', days: 3, dueAt: null, late: true, points: 5 },
  });
  assert.equal((checkAssignmentEdit({ assignmentId: ASSIGNMENT, title: 'Recite', dueAt: DUE, late: false }) as Kept<{ dueAt: unknown }>).value.dueAt, DUE);
  // What is not asked for is not carried: a version or a class sent with a change goes nowhere.
  assert.deepEqual(Object.keys((checkAssignmentEdit({ assignmentId: ASSIGNMENT, versionId: VERSION, classId: CLASS, title: 'Recite', late: false }) as Kept<object>).value).sort(), [
    'assignmentId', 'days', 'dueAt', 'instructions', 'late', 'points', 'title',
  ]);
  assert.deepEqual(checkAssignmentEdit({ assignmentId: ASSIGNMENT, title: '', late: false }), refused('title'));
  assert.deepEqual(checkAssignmentEdit({ assignmentId: ASSIGNMENT, title: 'Recite', late: false, days: '0' }), refused('days'));
  assert.deepEqual(checkAssignmentEdit({ assignmentId: ASSIGNMENT, title: 'Recite', late: false, points: '0' }), refused('points'));
  for (const bad of [null, { title: 'Recite', late: false }, { assignmentId: 'x', title: 'Recite', late: false }, { assignmentId: ASSIGNMENT, title: 'Recite', late: false, days: '3', dueAt: DUE }]) {
    assert.deepEqual(checkAssignmentEdit(bad), refused('refused'), JSON.stringify(bad));
  }
});

test('a move, the revising rule and a mark are checked before the database is asked', () => {
  // A move.
  for (const to of ASSIGNMENT_MOVES) assert.deepEqual(checkAssignmentMove({ assignmentId: ASSIGNMENT, to }), { ok: true, value: { assignmentId: ASSIGNMENT, to } });
  for (const bad of [{ assignmentId: ASSIGNMENT, to: 'draft' }, { assignmentId: ASSIGNMENT, to: 'reopened' }, { assignmentId: 'x', to: 'open' }, { assignmentId: ASSIGNMENT }, null]) {
    assert.deepEqual(checkAssignmentMove(bad), refused('refused'), JSON.stringify(bad));
  }

  // Whether marked work may be revised. Empty is no limit; with revising off there is no number, whatever was typed.
  assert.deepEqual(checkRevisingRule({ assignmentId: ASSIGNMENT, allowed: true, versions: '3' }), { ok: true, value: { assignmentId: ASSIGNMENT, allowed: true, versions: 3 } });
  assert.deepEqual(checkRevisingRule({ assignmentId: ASSIGNMENT, allowed: true, versions: '۲' }), { ok: true, value: { assignmentId: ASSIGNMENT, allowed: true, versions: 2 } });
  for (const versions of ['', '  ', null, undefined]) assert.deepEqual(checkRevisingRule({ assignmentId: ASSIGNMENT, allowed: true, versions }), { ok: true, value: { assignmentId: ASSIGNMENT, allowed: true, versions: null } });
  for (const versions of ['5', 'lots', '0', null]) assert.deepEqual(checkRevisingRule({ assignmentId: ASSIGNMENT, allowed: false, versions }), { ok: true, value: { assignmentId: ASSIGNMENT, allowed: false, versions: null } });
  for (const versions of ['0', 0, '1.5', 'lots', '-2', ASSIGNMENT_WHOLE_MAX + 1]) assert.deepEqual(checkRevisingRule({ assignmentId: ASSIGNMENT, allowed: true, versions }), refused('limit'), String(versions));
  for (const bad of [null, { allowed: true }, { assignmentId: 'x', allowed: true }, { assignmentId: ASSIGNMENT }, { assignmentId: ASSIGNMENT, allowed: 'true' }]) {
    assert.deepEqual(checkRevisingRule(bad), refused('refused'), JSON.stringify(bad));
  }

  // A mark: a score, written feedback, or both.
  assert.deepEqual(checkMark({ workId: WORK, score: '8.5', feedback: ' Well done. ' }), { ok: true, value: { workId: WORK, score: 8.5, feedback: 'Well done.' } });
  assert.deepEqual(checkMark({ workId: WORK, score: null, feedback: 'Read it again.' }), { ok: true, value: { workId: WORK, score: null, feedback: 'Read it again.' } });
  assert.deepEqual(checkMark({ workId: WORK, score: '۸٫۵' }), { ok: true, value: { workId: WORK, score: 8.5, feedback: '' } });
  // Nought is a score, and is not the same as none.
  assert.deepEqual(checkMark({ workId: WORK, score: '0', feedback: '' }), { ok: true, value: { workId: WORK, score: 0, feedback: '' } });
  assert.deepEqual(checkMark({ workId: WORK, score: 0 }), { ok: true, value: { workId: WORK, score: 0, feedback: '' } });
  // A score that is not a number is said, and not dropped as the old page dropped it.
  for (const score of ['eight', '8.555', '-1', -1, '1e1', '100000', '8 of 10', true, {}]) assert.deepEqual(checkMark({ workId: WORK, score, feedback: 'x' }), refused('score'), JSON.stringify(score));
  for (const empty of [{ workId: WORK }, { workId: WORK, score: '', feedback: '   ' }, { workId: WORK, score: null, feedback: null }]) assert.deepEqual(checkMark(empty), refused('emptyMark'), JSON.stringify(empty));
  assert.equal(checkMark({ workId: WORK, feedback: long(ASSIGNMENT_MARK_FEEDBACK_MAX) }).ok, true);
  assert.deepEqual(checkMark({ workId: WORK, feedback: long(ASSIGNMENT_MARK_FEEDBACK_MAX + 1) }), refused('feedback'));
  for (const bad of [null, { score: 3 }, { workId: 'x', score: 3 }, { workId: WORK, score: 3, feedback: 7 }]) assert.deepEqual(checkMark(bad), refused('refused'), JSON.stringify(bad));
});

test('a deadline outside its class is known before it is sent, and dates nobody knows decide nothing', () => {
  const starts = '2027-01-10T08:00:00.000Z';
  const ends = '2027-03-10T08:00:00.000Z';
  assert.equal(dueWithinClass(DUE, starts, ends), true);
  assert.equal(dueWithinClass(starts, starts, ends), true);
  assert.equal(dueWithinClass(ends, starts, ends), true);
  assert.equal(dueWithinClass('2027-01-09T08:00:00.000Z', starts, ends), false);
  assert.equal(dueWithinClass('2027-03-11T08:00:00.000Z', starts, ends), false);
  // A class with no end takes any deadline after its start.
  assert.equal(dueWithinClass('2030-01-01T00:00:00.000Z', starts, null), true);
  // No deadline, and dates that could not be read, are the database's to judge.
  assert.equal(dueWithinClass(null, starts, ends), true);
  assert.equal(dueWithinClass('nonsense', starts, ends), true);
  assert.equal(dueWithinClass('2020-01-01T00:00:00.000Z', null, null), true);
  assert.equal(dueWithinClass('2020-01-01T00:00:00.000Z', 'nonsense', 'nonsense'), true);
  // The same two edges the database holds, and the same way round.
  const { body } = lastBody('create_course_assignment');
  assert.match(body, /p_due_at < v_starts_at/u);
  assert.match(body, /p_due_at > v_ends_at/u);
});

test('a reply is done only when it says so by name, and anything unreadable is nobody knowing', () => {
  for (const note of ASSIGNMENT_EDIT_NOTES) assert.deepEqual(assignmentEditOutcomeOf(200, { ok: true, note }), { ok: true, note });
  // The old route's "done" (`{ ok: true, id }`) is not this page's: it names nothing.
  for (const reply of [null, undefined, '', 'ok', [], {}, { ok: true }, { ok: true, id: ASSIGNMENT }, { ok: true, note: 'saved' }, { ok: 'true', note: 'made' }, { ok: false, note: 'made' }, { note: 'made' }]) {
    assert.deepEqual(assignmentEditOutcomeOf(200, reply), refused('unsure'), JSON.stringify(reply));
  }
  for (const code of ASSIGNMENT_EDIT_REFUSALS) assert.deepEqual(assignmentEditOutcomeOf(assignmentEditStatusOf(code), { ok: false, code, message: 'x' }), refused(code));
  // A gateway's page, a reply with no name, and the old route's names, which are not this page's.
  for (const reply of [null, '<html>Bad gateway</html>', {}, { ok: false }, { ok: false, code: 'teapot' }, { code: 'moved' }, { ok: true, code: 'moved' }, { ok: false, code: 'rejected', message: 'only submitted work can be marked' }, { ok: false, code: 'not_allowed' }]) {
    assert.deepEqual(assignmentEditOutcomeOf(502, reply), refused('unsure'), JSON.stringify(reply));
    assert.deepEqual(assignmentEditOutcomeOf(409, reply), refused('unsure'), JSON.stringify(reply));
  }
  assert.deepEqual(assignmentEditOutcomeOf(200, { ok: false, code: 'moved' }), refused('unsure'));
  assert.deepEqual(assignmentEditOutcomeOf(409, { ok: true, note: 'made' }), refused('unsure'));
  assert.deepEqual(assignmentEditOutcomeOf(302, { ok: true, note: 'made' }), refused('unsure'));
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

/** The names a function takes, as the migrations declare them. */
function parametersOf(name: string): string[] {
  const { body } = lastBody(name);
  const list = body.slice(body.indexOf('(') + 1, body.indexOf(')'));
  return [...list.matchAll(/\b(p_[a-z_]+)\s/gu)].map((m) => m[1]!).sort();
}

const DRAFT = { title: ' Recite ', instructions: ' Slowly ', days: '7', dueAt: null, late: false, points: '10' };

test('each of the five sends what the function takes and no actor, and says done only on the answer that function gives', async () => {
  // A new assignment: the database answers the assignment it made.
  const made = database({ data: ASSIGNMENT });
  assert.deepEqual(await makeAssignment(made.client, { versionId: VERSION, classId: null, ...DRAFT }), { ok: true, note: 'made' });
  assert.deepEqual(made.calls, [{
    name: 'create_course_assignment',
    args: {
      p_course_version_id: VERSION, p_cohort_id: null, p_title: 'Recite', p_instructions: 'Slowly', p_due_after_days: 7, p_due_at: null, p_accept_late: false,
      p_points_possible: 10,
    },
  }]);
  const forClass = database({ data: ASSIGNMENT });
  assert.equal((await makeAssignment(forClass.client, { versionId: VERSION, classId: CLASS, title: 'Recite', days: null, dueAt: DUE, late: true, points: '' })).ok, true);
  assert.deepEqual(forClass.calls[0]?.args, {
    p_course_version_id: VERSION, p_cohort_id: CLASS, p_title: 'Recite', p_instructions: '', p_due_after_days: null, p_due_at: DUE, p_accept_late: true,
    p_points_possible: null,
  });

  // A draft, changed: the function answers nothing, and is not told the version or the class.
  const edited = database({ data: null });
  assert.deepEqual(await editAssignment(edited.client, { assignmentId: ASSIGNMENT, versionId: VERSION, classId: CLASS, ...DRAFT }), { ok: true, note: 'edited' });
  assert.deepEqual(edited.calls, [{
    name: 'update_course_assignment_draft',
    args: { p_assignment_id: ASSIGNMENT, p_title: 'Recite', p_instructions: 'Slowly', p_due_after_days: 7, p_due_at: null, p_accept_late: false, p_points_possible: 10 },
  }]);

  // A move: the function answers nothing.
  const moves: Call[] = [];
  for (const to of ASSIGNMENT_MOVES) {
    const moved = database({ data: null });
    assert.deepEqual(await moveAssignment(moved.client, { assignmentId: ASSIGNMENT, to }), { ok: true, note: ASSIGNMENT_MOVE_NOTE[to] });
    assert.deepEqual(moved.calls, [{ name: 'set_course_assignment_status', args: { p_assignment_id: ASSIGNMENT, p_status: to } }]);
    moves.push(...moved.calls);
  }
  // PostgREST answers a `void` with nothing, written either way.
  assert.equal((await moveAssignment(database({ data: '' }).client, { assignmentId: ASSIGNMENT, to: 'open' })).ok, true);

  // Whether marked work may be revised.
  const ruled = database({ data: null });
  assert.deepEqual(await ruleAssignment(ruled.client, { assignmentId: ASSIGNMENT, allowed: true, versions: '2' }), { ok: true, note: 'rule' });
  assert.deepEqual(ruled.calls, [{ name: 'set_assignment_revision_policy', args: { p_assignment_id: ASSIGNMENT, p_revisions_allowed: true, p_revision_limit: 2 } }]);
  const once = database({ data: null });
  assert.equal((await ruleAssignment(once.client, { assignmentId: ASSIGNMENT, allowed: false, versions: '5' })).ok, true);
  assert.deepEqual(once.calls[0]?.args, { p_assignment_id: ASSIGNMENT, p_revisions_allowed: false, p_revision_limit: null });

  // A mark.
  const marked = database({ data: null });
  assert.deepEqual(await markWork(marked.client, { workId: WORK, score: '8,5', feedback: ' Well done. ' }), { ok: true, note: 'marked' });
  assert.deepEqual(marked.calls, [{ name: 'mark_assignment_submission', args: { p_submission_id: WORK, p_score: 8.5, p_feedback: 'Well done.' } }]);
  const written = database({ data: null });
  assert.equal((await markWork(written.client, { workId: WORK, score: null, feedback: 'Read it again.' })).ok, true);
  assert.deepEqual(written.calls[0]?.args, { p_submission_id: WORK, p_score: null, p_feedback: 'Read it again.' });

  // Each sends the names its function declares, all of them and no other, and none says who is asking: the database reads that from the session.
  for (const call of [...made.calls, ...edited.calls, ...moves, ...ruled.calls, ...marked.calls]) {
    assert.deepEqual(Object.keys(call.args).sort(), parametersOf(call.name), call.name);
    assert.deepEqual(Object.keys(call.args).filter((key) => /actor|user|teacher|created_by|marked_by/u.test(key)), []);
  }

  // What fails the check is never sent.
  const unsent = database({ data: ASSIGNMENT });
  assert.deepEqual(await makeAssignment(unsent.client, { versionId: VERSION, ...DRAFT, title: '' }), refused('title'));
  assert.deepEqual(await editAssignment(unsent.client, { assignmentId: ASSIGNMENT, ...DRAFT, points: '0' }), refused('points'));
  assert.deepEqual(await moveAssignment(unsent.client, { assignmentId: ASSIGNMENT, to: 'draft' }), refused('refused'));
  assert.deepEqual(await ruleAssignment(unsent.client, { assignmentId: ASSIGNMENT, allowed: true, versions: '0' }), refused('limit'));
  assert.deepEqual(await markWork(unsent.client, { workId: WORK, score: '', feedback: '' }), refused('emptyMark'));
  assert.deepEqual(await markWork(unsent.client, { workId: WORK, score: 'eight', feedback: 'x' }), refused('score'));
  assert.equal(unsent.calls.length, 0);
});

test('an answer that is not that function\'s is nobody knowing, and a refusal is its name with the sentence left in the log', async () => {
  const good = { versionId: VERSION, classId: null, ...DRAFT };

  const unsureOf = async (run: () => Promise<unknown>, what: string) => {
    const { value, logged } = await quietly(run);
    assert.deepEqual(value, refused('unsure'), what);
    assert.equal(logged.length, 1, what);
  };
  // A 2xx with something else in it: a gateway, another function.
  for (const data of [null, undefined, '', 'ok', 12, { id: ASSIGNMENT }, [ASSIGNMENT]]) await unsureOf(() => makeAssignment(database({ data }).client, good), `make ${JSON.stringify(data)}`);
  for (const data of ['done', true, { ok: true }, 0, ASSIGNMENT]) {
    await unsureOf(() => editAssignment(database({ data }).client, { assignmentId: ASSIGNMENT, ...DRAFT }), `edit ${JSON.stringify(data)}`);
    await unsureOf(() => moveAssignment(database({ data }).client, { assignmentId: ASSIGNMENT, to: 'open' }), `move ${JSON.stringify(data)}`);
    await unsureOf(() => ruleAssignment(database({ data }).client, { assignmentId: ASSIGNMENT, allowed: true, versions: null }), `rule ${JSON.stringify(data)}`);
    await unsureOf(() => markWork(database({ data }).client, { workId: WORK, score: 3, feedback: '' }), `mark ${JSON.stringify(data)}`);
  }
  // A request that never arrived.
  await unsureOf(() => makeAssignment(database('throws').client, good), 'make throws');
  await unsureOf(() => editAssignment(database('throws').client, { assignmentId: ASSIGNMENT, ...DRAFT }), 'edit throws');
  await unsureOf(() => moveAssignment(database('throws').client, { assignmentId: ASSIGNMENT, to: 'cancelled' }), 'move throws');
  await unsureOf(() => ruleAssignment(database('throws').client, { assignmentId: ASSIGNMENT, allowed: false }), 'rule throws');
  await unsureOf(() => markWork(database('throws').client, { workId: WORK, score: 3 }), 'mark throws');

  // A refusal with a name is that name, and is nothing to write down.
  const named = await quietly(() => markWork(database({ error: { code: '23514', message: 'only submitted work can be marked' } }).client, { workId: WORK, score: 3 }));
  assert.deepEqual(named.value, refused('notWaiting'));
  assert.deepEqual(named.logged, []);
  const off = await quietly(() => moveAssignment(database({ error: { code: '23514', message: 'assignments are not enabled (learning.assignments is off)' } }).client, { assignmentId: ASSIGNMENT, to: 'open' }));
  assert.deepEqual(off.value, refused('off'));
  assert.deepEqual(off.logged, []);
  const inactive = await quietly(() => markWork(database({ error: { code: '42501', message: 'only an active account can mark this assignment' } }).client, { workId: WORK, score: 3 }));
  assert.deepEqual(inactive.value, refused('inactive'));
  assert.deepEqual(inactive.logged, []);
  // One with no name is `refused`, and its sentence is in the log and nowhere else.
  const nameless = await quietly(() => makeAssignment(database({ error: { code: '40P01', message: 'deadlock detected' } }).client, good));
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
    'form.versionOption': 'number', version: 'number', due: 'date', dueDays: 'count', 'rule.limit': 'count',
    'work.piece': 'code', 'work.version': 'number', 'work.handedIn': 'date', 'work.markedOn': 'date', 'work.score': 'earned', 'work.scoreOf': 'earned,possible',
    'work.scoreField': 'points',
    'files.clearOn': 'date', 'files.concernOn': 'date', 'files.showing': 'shown,total', 'files.earlier.open': 'number', 'files.earlier.invalid': 'number',
  };

  for (const code of ['en', ...LANGUAGES] as const) {
    const t = translator(code);
    const words = assignmentEditWords(code, t, (value) => formatNumber(code, value));
    assert.equal(words.code, code);
    const all = leaves(words).filter(([path]) => path !== 'code');
    // 84 sentences of its own (the page says the other two), and 39 asked for under their older name, one of them twice.
    assert.equal(all.length, 124, code);
    for (const [path, value] of all) {
      assert.ok(value.trim() !== '', `${code} ${path}`);
      assert.equal(blanks(value), OPEN[path] ?? '', `${code} ${path}`);
    }
    for (const path of Object.keys(OPEN)) assert.ok(all.some(([at]) => at === path), path);
    assert.deepEqual(Object.keys(words.statuses), [...ASSIGNMENT_STATUSES]);
    assert.deepEqual(Object.keys(words.moves), [...ASSIGNMENT_MOVES]);
    assert.deepEqual(Object.keys(words.sure), ['closed', 'cancelled']);
    assert.deepEqual(Object.keys(words.work.statuses), [...WORK_STATUSES]);
    assert.deepEqual(Object.keys(words.notes), [...ASSIGNMENT_EDIT_NOTES]);
    assert.deepEqual(Object.keys(words.refusals), [...ASSIGNMENT_EDIT_REFUSALS]);

    // A limit is written in the reader's digits, and is the limit the check holds.
    for (const [name, max] of [['title', ASSIGNMENT_TITLE_MAX], ['instructions', ASSIGNMENT_INSTRUCTIONS_MAX], ['feedback', ASSIGNMENT_MARK_FEEDBACK_MAX]] as const) {
      assert.equal(words.refusals[name], t(ASSIGNMENT_EDIT_REFUSAL_KEY[name], { max: formatNumber(code, max) }), `${code} ${name}`);
      assert.ok(words.refusals[name].includes(formatNumber(code, max)), `${code} ${name}`);
    }
    // One thing under one word: what a learner reads of the same assignment, and what the teacher's other pages say.
    assert.equal(words.work.statuses.submitted, t('assign.statusSubmitted'));
    assert.equal(words.noDeadline, t('assign.noDeadline'));
    assert.equal(words.files.listUnknown, t('assign.fileListUnknown'));
    assert.equal(words.refusals.unsure, t('tcrs.eUnsure'));
    assert.equal(words.keep, t('tcls.keep'));
    assert.equal(words.form.versionOption, words.version);
    if (code !== 'en') assert.notEqual(words.none, en['tasg.none'], code);
  }
  assert.equal(assignmentEditWords('fa', translator('fa'), (value) => formatNumber('fa', value)).refusals.title.includes('۲۰۰'), true);
  assert.equal(assignmentEditWords('en', translator('en'), (value) => formatNumber('en', value)).refusals.instructions, 'Keep what the learner is asked to do to no more than 10,000 characters.');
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
  assert.deepEqual(quotedIn(page).filter((text) => !text.startsWith('teach assignments: ') && text !== 'it was answered in a shape this page does not read'), []);
  // Nothing the old manager did by itself.
  assert.doesNotMatch(manager, /window\.confirm|confirm\(|alert\(|toLocaleString|toLocaleDateString|json\.message|result\.message|\.message\b|Saved\./u);
  assert.doesNotMatch(manager, /ASSIGNMENT_STATUS_LABEL|SUBMISSION_STATUS_LABEL|revisionPolicyLabel|\{assignment\.status\}/u);
  assert.match(manager, /fetch\('\/api\/teach\/assignments'/u);
  // The route learners use is asked for one thing only: the next page of a piece of work's files.
  assert.deepEqual([...manager.matchAll(/fetch\(([^,)]+)/gu)].map((m) => m[1]), ["'/api/teach/assignments'", '`/api/assignments?${query}`']);
  assert.match(manager, /new URLSearchParams\(\{ submission: workId, page: '1', after: page\.nextCursor \}\)/u);
  assert.match(manager, /assignmentEditOutcomeOf\(/u);
  assert.match(manager, /router\.refresh\(\)/u);
  // A moment is written on the reader's own clock, by the piece that does that everywhere.
  assert.match(manager, /<LocalTime /u);
  assert.doesNotMatch(page, /new Date\([^)]+\)\.to/u);
  // One request at a time: every button that asks is off while one is out, and a second press before the page has drawn again goes nowhere.
  const buttons = [...manager.matchAll(/<button\b[^>]*>/gu)].map((m) => m[0]);
  assert.equal(buttons.length, 11);
  for (const button of buttons) assert.match(button, /disabled=\{[^}]*edit\.busy !== null/u, button);
  assert.match(manager, /if \(inFlight\.current\) return null;/u);
  // Closing and cancelling cannot be undone: each is asked about first, and neither is sent by the button that asks.
  for (const ask of ['ask-closed', 'ask-cancelled']) assert.match(manager, new RegExp(`data-tasg-act="${ask}"[^>]*onClick=\\{\\(\\) => setAsking\\('${ask.slice(4)}'\\)\\}`, 'u'), ask);
  assert.match(manager, /data-tasg-act=\{asking\}/u);
  // A refusal is an alert under the place it was pressed, and what was done is a status.
  assert.match(manager, /role="alert"[^>]*data-tasg-refusal=|data-tasg-refusal=[^>]*role="alert"/u);
  assert.match(manager, /role="status"[^>]*data-tasg-done=|data-tasg-done=[^>]*role="status"/u);
  // What a learner or a teacher typed is drawn in its own direction: two fields of the draft, the feedback field, and the four
  // places typed words are read back (the instructions, the work, the mark's feedback, an earlier version's).
  assert.equal([...manager.matchAll(/dir="auto"/gu)].length, 7);
  // A title and the name of a class are kept apart from the sentence around them.
  assert.match(manager, /<h3 className="tasg-name"><bdi>\{card\.title\}<\/bdi><\/h3>/u);
  assert.match(manager, /<bdi>\{card\.className\}<\/bdi>/u);

  // The page: this reader's language, a frame when that is not the one they chose, and no throw on a read that failed.
  assert.match(page, /languageShownFor\(locale, 'tasg'\)/u);
  assert.match(page, /\{\.\.\.frame\}/u);
  assert.doesNotMatch(page, /throw new Error\((?!error\.message\))/u);
  assert.match(page, /course\.created_by !== user\.id\) notFound\(\)/u);
  // It hands over work and never a person: no profile, no enrolment and no name of a learner is read here.
  assert.doesNotMatch(page, /learner_profiles|user_profiles|course_enrolments|display_name|learnerProfileId|learner_profile_id/u);
  // Work that could not be read is not shown as no work.
  assert.match(page, /work: submissions === null \? null : workOf\.get\(a\.id\) \?\? \[\],/u);
  assert.match(manager, /card\.work === null \? \(\s+<p className="notice warn" role="alert">\{words\.work\.unread\}<\/p>/u);

  // A draft is the learner's until it is handed in: its words, its score and its files do not reach the script.
  assert.match(page, /const handedIn = \(submissions \?\? \[\]\)\.filter\(\(s\) => s\.status !== 'draft'\);/u);
  assert.match(page, /const named = await mapConcurrent\(handedIn, 8, /u);
  assert.match(page, /const shownToTeacher = status === 'submitted' \|\| status === 'graded';/u);
  for (const field of ['handedInAt: shownToTeacher ? submission.submittedAt : null', 'text: shownToTeacher ? submission.bodyText : null', 'score: shownToTeacher ? submission.scoreEarned : null', 'feedback: shownToTeacher ? submission.feedback : null']) {
    assert.ok(page.includes(field), field);
  }
  assert.equal([...page.matchAll(/submission\.bodyText/gu)].length, 1);
  assert.match(manager, /work\.filesAsked \? <WorkFiles /u);
  assert.match(manager, /work\.status === 'draft' \? \(\s+<p className="muted" data-tasg-drafting="">\{words\.work\.drafting\}<\/p>/u);
});

test('the route answers by name and asks nobody\'s role, and the old route takes no teacher\'s action', () => {
  const route = strip(ROUTE);
  for (const action of ['make', 'edit', 'move', 'rule', 'mark']) assert.ok(route.includes(`action === '${action}'`), action);
  assert.equal([...route.matchAll(/action === '/gu)].length, 5);
  // Its English is its own, one sentence to a name, and none of it is the database's.
  for (const name of ASSIGNMENT_EDIT_REFUSALS) assert.match(route, new RegExp(`\\b${name}: '[^']+'`, 'u'), name);
  assert.doesNotMatch(route, /error\.message|cohort|submission/u);
  assert.doesNotMatch(route, /role|is_privileged|user_profiles|service_role|createAdminClient/u);
  assert.doesNotMatch(strip(STORE), /role|is_privileged|user_profiles|service_role|\.from\(/u);
  // Every reply about an assignment is private and not to be stored.
  assert.match(route, /const privateJson = \(body: unknown, init\?: ResponseInit\) => privateNoStore\(NextResponse\.json\(body, init\)\);/u);
  assert.equal([...route.matchAll(/NextResponse\.json\(/gu)].length, 1);
  // The sentence the database said is in the log and is never returned.
  assert.doesNotMatch(strip(STORE), /return \{[^}]*message/u);
  assert.match(strip(STORE), /console\.error\(`assignments: \$\{what\} was \$\{failure\.code\}: \$\{error\.message\}`\)/u);

  // What a learner or a guardian does stays where it was, and nothing a teacher does is left there.
  const old = strip(OLD_ROUTE);
  assert.deepEqual([...new Set([...old.matchAll(/action === '([a-z_]+)'/gu)].map((m) => m[1]))], ['save_draft', 'remove_file', 'submit', 'reopen', 'attach_asset', 'remove_asset']);
  assert.doesNotMatch(old, /create_course_assignment|update_course_assignment_draft|set_course_assignment_status|set_assignment_revision_policy|mark_assignment_submission/u);
  assert.doesNotMatch(old, /createCourseAssignment|updateCourseAssignmentDraft|setCourseAssignmentStatus|setAssignmentRevisionPolicy|markAssignmentSubmission|validateAssignmentInput|validateRevisionPolicy/u);
  // The file those writes went through has lost the five writers, their two checks and the three English labels the old list printed.
  assert.doesNotMatch(OLD_LIB, /createCourseAssignment|updateCourseAssignmentDraft|setCourseAssignmentStatus|setAssignmentRevisionPolicy|markAssignmentSubmission|validateAssignmentInput|validateRevisionPolicy/u);
  assert.doesNotMatch(OLD_LIB, /ASSIGNMENT_STATUS_LABEL|SUBMISSION_STATUS_LABEL|revisionPolicyLabel/u);
  // And nobody else sends the old route a teacher's action.
  // (The learner's own page sends through `postLearnerAssignmentAction()` in `coursework.ts`.)
  const senders: [string, RegExp][] = [
    ['../app/learn/[enrolmentId]/assignment/[assignmentId]/assignment-work.tsx', /postLearnerAssignmentAction\(/u],
    ['../app/learn/[enrolmentId]/assignment/[assignmentId]/assignment-files.tsx', /\/api\/assignments/u],
    ['./coursework.ts', /doFetch\('\/api\/assignments'/u],
  ];
  for (const [file, sends] of senders) {
    const source = read(file);
    assert.match(source, sends, file);
    assert.doesNotMatch(source, /action: '(?:create|update_draft|set_status|set_revision_policy|mark)'/u, file);
  }
});
