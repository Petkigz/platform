import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

import type { SupabaseClient } from '@supabase/supabase-js';

import { AGE_BANDS, AUDIENCE_BANDS } from './audience.ts';
import { LOCALES, formatNumber, languageShownFor, translator } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { TCRS } from './i18n/messages/tcrs.ts';
import {
  ADULT_AGE,
  AUDIENCES,
  DESIGN_MAX,
  REASON_MAX,
  SETTING_NOTES,
  SETTING_NOTE_KEY,
  SETTING_REFUSALS,
  SETTING_REFUSAL_KEY,
  SUBJECTS_MAX,
  checkAppeal,
  checkAudience,
  checkCertificate,
  checkLanguage,
  checkSubjects,
  readCourse,
  settingOutcomeOf,
  settingRefusalOf,
  settingStatusOf,
  settingWords,
} from './course-settings.ts';
import type { SettingRefusal } from './course-settings.ts';
import { fileAppeal, saveAudience, saveCertificate, saveLanguage, saveSubjects } from './course-settings-store.ts';

// A teacher's page for one course (`/teach/[courseId]`), put into the
// reader's language on 2026-11-30: the frame, the five small forms, and the
// list of rejected versions. What this file holds to:
//
//   * every sentence is written in every language the page is served in, and
//     the thirteen an older part already says are that part's;
//   * a refusal is a name, chosen from what the five functions really raise;
//   * a reply that does not say what was done is nobody knowing, not a
//     failure and not a success;
//   * the five forms carry no sentence of their own, and the page says
//     nothing in English outside the block it marks as English.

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
const LIB = read('./course-settings.ts');
const STORE = read('./course-settings-store.ts');
const ROUTE = read('../app/api/teach/settings/route.ts');
const CARDS = read('../app/teach/[courseId]/course-settings.tsx');
const PAGE = read('../app/teach/[courseId]/page.tsx');

type Key = keyof typeof en;
const KEYS = (Object.keys(en) as Key[]).filter((key) => key.startsWith('tcrs.'));
const LANGUAGES = LOCALES.map((l) => l.code).filter((code) => code !== 'en' && !Object.hasOwn(HELD_FOR_REVIEW, code));

// The thirteen sentences an older part already says, and the part that says each.
const TWINS: [Key, Key][] = [
  ['tcrs.eyebrow', 'teach.eyebrow'],
  ['tcrs.version', 'policy.versionNo'],
  ['tcrs.saving', 'iadm.saving'],
  ['tcrs.audChild', 'audience.child'],
  ['tcrs.audAdult', 'audience.adult'],
  ['tcrs.lngField', 'language.title'],
  ['tcrs.apCancel', 'action.cancel'],
  ['tcrs.eSignedOut', 'apay.eSignedOut'],
  ['tcrs.eRefused', 'apay.eRefused'],
  ['tcrs.toAssignments', 'assign.heading'],
  ['tcrs.toLive', 'live.heading'],
  ['tcrs.scopeTechnical', 'vpan.scopeTechnical'],
  ['tcrs.scopeScholarly', 'vpan.scopeScholarly'],
];

// A word that is also the English one, as `<code> <key>`. There is none in this part.
const SAME = new Set<string>([]);

test('tcrs. is written in every language the page is served in', () => {
  assert.equal(KEYS.length, 94);
  assert.equal(LANGUAGES.length, 27);
  assert.deepEqual(Object.keys(TCRS).sort(), [...LANGUAGES].sort());
  for (const code of LANGUAGES) {
    const own = TCRS[code];
    assert.ok(own, code);
    assert.deepEqual(Object.keys(own).sort(), [...KEYS].sort(), code);
    for (const key of KEYS) {
      const value: string = own[key]!;
      assert.ok(value.trim() !== '' && value === value.trim(), `${code} ${key}`);
      assert.doesNotMatch(value, / {2}/u, `${code} ${key}`);
      assert.equal(blanks(value), blanks(en[key]), `${code} ${key} changed its gaps`);
      assert.equal(CATALOGUES[code]?.[key], value, `${code} ${key} is served`);
      if (!SAME.has(`${code} ${key}`)) assert.notEqual(value, en[key], `${code} ${key} is the English sentence`);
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
    assert.equal(languageShownFor(code, 'tcrs').code, code);
  }
  // A language held for review is shown the page in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'tcrs').code, 'en', code);
});

test('the thirteen sentences an older part already says are said as that part says them', () => {
  assert.equal(TWINS.length, 13);
  for (const [mine, theirs] of TWINS) assert.equal(en[mine], en[theirs], mine);
  for (const code of LANGUAGES) {
    // Copied, not borrowed: the key is this part's own, so a hold on the
    // older part cannot put an English word into this page.
    for (const [mine, theirs] of TWINS) assert.equal(TCRS[code]![mine], CATALOGUES[code]?.[theirs], `${code} ${mine}`);
  }
  // And no other sentence of the part is an older part's in English: it would have been copied too.
  const twins = new Set(TWINS.map(([mine]) => mine));
  // (The curriculum's part, `tcur.`, was written after this one and copies from it: it is not an older part.)
  const older = new Set((Object.keys(en) as Key[]).filter((key) => !key.startsWith('tcrs.') && !key.startsWith('tcur.')).map((key) => en[key]));
  const missed = KEYS.filter((key) => !twins.has(key) && older.has(en[key]));
  assert.deepEqual(missed, []);
});

test('a sentence that carries a count, a day or somebody\'s words ends with it, in every language', () => {
  const ending: [Key, string][] = [
    ['tcrs.versions', 'count'],
    ['tcrs.version', 'number'],
    ['tcrs.subFixed', 'count'],
    ['tcrs.nSubjects', 'count'],
    ['tcrs.rejScope', 'scope'],
    ['tcrs.rejOn', 'day'],
    ['tcrs.rejWhy', 'reason'],
  ];
  // Every sentence with a gap is in one list or the other.
  const limits: Key[] = ['tcrs.audChildHint', 'tcrs.audAdultHint', 'tcrs.eDesign', 'tcrs.eReason'];
  assert.deepEqual(KEYS.filter((key) => blanks(en[key]) !== '').sort(), [...ending.map(([key]) => key), ...limits].sort());
  for (const code of [...LANGUAGES, 'en'] as const) {
    const t = translator(code);
    for (const [key, gap] of ending) {
      // After a colon, so that no noun has to agree with a number and nobody's words sit inside a clause.
      assert.match(t(key), new RegExp(`[:：]\\s?\\{${gap}\\}$`, 'u'), `${code} ${key}`);
    }
    // A limit is a number the code fixes: it may stand inside the sentence, once.
    for (const key of limits) assert.equal([...t(key).matchAll(/\{(?:min|max)\}/gu)].length, 1, `${code} ${key}`);
  }
  for (const code of ['zh-hans', 'zh-hant'] as const) for (const [key, gap] of ending) assert.ok(translator(code)(key).endsWith(`：{${gap}}`), `${code} ${key}`);
});

test('one thing has one name, and things that differ are told apart', () => {
  const groups: Key[][] = [
    SETTING_REFUSALS.map((name) => SETTING_REFUSAL_KEY[name]),
    SETTING_NOTES.map((name) => SETTING_NOTE_KEY[name]),
    ['tcrs.audSave', 'tcrs.lngSave', 'tcrs.subSave', 'tcrs.certSave', 'tcrs.apFile'],
    ['tcrs.audTitle', 'tcrs.lngTitle', 'tcrs.subTitle', 'tcrs.certTitle', 'tcrs.rejTitle', 'tcrs.beforeTitle'],
    ['tcrs.certPublished', 'tcrs.certInReview', 'tcrs.certRetired'],
    ['tcrs.audChild', 'tcrs.audAdult', 'tcrs.audBoth'],
    ['tcrs.audChildHint', 'tcrs.audAdultHint', 'tcrs.audBothHint'],
    ['tcrs.unread', 'tcrs.versionsUnread', 'tcrs.editorUnread', 'tcrs.beforeUnread', 'tcrs.lngUnread', 'tcrs.subUnread', 'tcrs.certUnread', 'tcrs.rejUnread'],
    ['tcrs.toPublic', 'tcrs.toAssignments', 'tcrs.toCohorts', 'tcrs.toLive', 'tcrs.toReports', 'tcrs.back'],
    ['tcrs.scopeTechnical', 'tcrs.scopeScholarly'],
    // The button that opens the form and the heading of the form it opens.
    ['tcrs.apOpen', 'tcrs.apTitle', 'tcrs.apFile'],
    ['tcrs.subFixed', 'tcrs.subFixedNone'],
  ];
  for (const code of [...LANGUAGES, 'en'] as const) {
    const t = translator(code);
    for (const group of groups) {
      const said = group.map((key) => t(key));
      assert.equal(new Set(said).size, said.length, `${code}: ${said.join(' | ')}`);
    }
    // A heading, a label and a button carry no full stop.
    for (const key of ['tcrs.eyebrow', 'tcrs.rehearse', 'tcrs.beforeTitle', 'tcrs.audTitle', 'tcrs.audAges', 'tcrs.audSave', 'tcrs.lngTitle', 'tcrs.lngField', 'tcrs.lngSave',
      'tcrs.subTitle', 'tcrs.subGroup', 'tcrs.subSave', 'tcrs.certTitle', 'tcrs.certBox', 'tcrs.certDesign', 'tcrs.certSave', 'tcrs.rejTitle', 'tcrs.rejNoNumber', 'tcrs.apOpen',
      'tcrs.apTitle', 'tcrs.apFile', 'tcrs.apCancel', 'tcrs.apExample', 'tcrs.toPublic', 'tcrs.toAssignments', 'tcrs.toCohorts', 'tcrs.toLive', 'tcrs.toReports', 'tcrs.back'] as const) {
      assert.doesNotMatch(t(key), /[.。।۔:：]$/u, `${code} ${key}`);
    }
  }
});

test('every name has a sentence, and every sentence is asked for', () => {
  assert.deepEqual([...SETTING_REFUSALS], [
    'signedOut', 'notYours', 'gone', 'locked', 'audience', 'band', 'language', 'subjects', 'noSubject', 'design', 'held',
    'reason', 'notRejected', 'appealed', 'refused', 'unsure',
  ]);
  assert.deepEqual([...SETTING_NOTES], ['audience', 'language', 'subjects', 'certOn', 'certOff', 'same', 'appeal']);
  assert.deepEqual(Object.keys(SETTING_REFUSAL_KEY).sort(), [...SETTING_REFUSALS].sort());
  assert.deepEqual(Object.keys(SETTING_NOTE_KEY).sort(), [...SETTING_NOTES].sort());
  for (const key of [...Object.values(SETTING_REFUSAL_KEY), ...Object.values(SETTING_NOTE_KEY)]) assert.ok(Object.hasOwn(en, key), key);
  // Every `tcrs.e…` sentence is some refusal's and every `tcrs.n…` sentence some note's.
  assert.deepEqual(KEYS.filter((key) => /^tcrs\.e[A-Z]/u.test(key)).sort(), Object.values(SETTING_REFUSAL_KEY).sort());
  assert.deepEqual(KEYS.filter((key) => /^tcrs\.n[A-Z]/u.test(key)).sort(), Object.values(SETTING_NOTE_KEY).sort());

  // Every sentence of the part is one the page can say, and nothing asks for one it lacks.
  const sources = [PAGE, LIB].map(strip).join('\n');
  for (const key of KEYS) assert.ok(sources.includes(`'${key}'`), `${key} is said nowhere`);
  for (const [, key] of sources.matchAll(/'(tcrs\.[A-Za-z]+)'/gu)) assert.ok(Object.hasOwn(en, key!), key);
  // The scripts and the route hold no key at all.
  for (const source of [CARDS, ROUTE, STORE]) assert.doesNotMatch(strip(source), /'tcrs\./u);

  assert.deepEqual(SETTING_REFUSALS.map((name) => [name, settingStatusOf(name)]), [
    ['signedOut', 401], ['notYours', 403], ['gone', 404], ['locked', 409], ['audience', 422], ['band', 422], ['language', 422], ['subjects', 422],
    ['noSubject', 422], ['design', 422], ['held', 409], ['reason', 422], ['notRejected', 409], ['appealed', 409], ['refused', 422], ['unsure', 502],
  ]);
});

// ---------------------------------------------------------------------------
// What the database says
// ---------------------------------------------------------------------------

/** The last body the migrations give a function: the one the database runs. */
function lastBody(name: string): { file: string; body: string } {
  let found: { file: string; body: string } | null = null;
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort()) {
    const sql = readFileSync(new URL(file, MIGRATIONS), 'utf8');
    for (const m of sql.matchAll(new RegExp(`create (?:or replace )?function public\\.${name}\\(`, 'gu'))) {
      const rest = sql.slice(m.index);
      const end = /\$(?:fn|body|function)?\$;/u.exec(rest);
      assert.ok(end, `${name}: a body with no end in ${file}`);
      found = { file, body: rest.slice(0, end.index) };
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
  P0002: 'P0002',
};

/** Every sentence a function raises, with the state it raises it under. */
function raised(name: string): { sentence: string; state: string }[] {
  const { body } = lastBody(name);
  const found: { sentence: string; state: string }[] = [];
  for (const m of body.matchAll(/raise exception\s+'((?:[^']|'')*)'([\s\S]*?);/gu)) {
    const code = /using errcode = '([A-Za-z0-9_]+)'/u.exec(m[2] ?? '')?.[1];
    assert.ok(code, `${name}: "${m[1]}" names no state`);
    const state = STATE[code];
    assert.ok(state, `${name}: ${code} is a state this test does not know`);
    found.push({ sentence: (m[1] ?? '').replace(/''/gu, "'"), state });
  }
  // Nothing is raised any other way (a `raise` with a format on the next line would be missed above).
  assert.equal(found.length, [...body.matchAll(/raise exception/gu)].length, `${name}: a raise this test cannot read`);
  return found;
}

const VERSION = 'b0000000-0000-4000-8000-000000000002';

/** A sentence as the database would send it: each `%` is what the function puts there. */
const SENT: Record<string, string> = {
  'an audience is child, adult or both — not %': 'an audience is child, adult or both — not teen',
  '% is not a band the % audience may claim': '18+ is not a band the child audience may claim',
  'course version % not found': `course version ${VERSION} not found`,
  'no such subject area(s): %': 'no such subject area(s): alchemy, quran.nothing',
  'course version % is retired; it cannot change what it promises': `course version ${VERSION} is retired; it cannot change what it promises`,
  '% % already holding a certificate from this version; turning it off would withdraw what they were given':
    '3 learners are already holding a certificate from this version; turning it off would withdraw what they were given',
  'that decision was %, so there is nothing to appeal': 'that decision was approved, so there is nothing to appeal',
};
const sent = (sentence: string) => {
  if (!sentence.includes('%')) return sentence;
  const filled = SENT[sentence];
  assert.ok(filled, `"${sentence}" has a gap this test does not fill`);
  return filled;
};

// What each sentence means to a teacher at the page. A sentence the
// migrations raise and this table lacks fails the test; so does a sentence
// here that no function raises any more.
const MEANS: Record<string, Record<string, SettingRefusal>> = {
  set_course_audience: {
    'sign in to say who a course is for': 'signedOut',
    'no such course': 'gone',
    'only the author, the platform admin or a governance admin may change who a course is for': 'notYours',
    'an audience is child, adult or both — not %': 'audience',
    '% is not a band the % audience may claim': 'band',
  },
  set_course_language: {
    'language:not_signed_in': 'signedOut',
    'language:course_not_found': 'gone',
    'language:not_yours': 'notYours',
    'language:not_available': 'language',
  },
  set_version_subjects: {
    'sign in to tag a course': 'signedOut',
    'course version % not found': 'gone',
    'only the author may tag this course version': 'notYours',
    'a course needs at least one subject, or it can never be found in the catalogue': 'subjects',
    'no such subject area(s): %': 'noSubject',
  },
  set_course_certificate_policy: {
    'sign in to decide what a course finishes with': 'signedOut',
    'course version % not found': 'gone',
    'only the author of this version may decide what it finishes with': 'notYours',
    'course version % is retired; it cannot change what it promises': 'locked',
    'a certificate needs the name of the design it was made from': 'design',
    'a certificate template name is at most 80 characters': 'design',
    '% % already holding a certificate from this version; turning it off would withdraw what they were given': 'held',
  },
  appeal_review_decision: {
    'sign in to appeal a decision': 'signedOut',
    'review decision not found': 'gone',
    'only the author of that course may appeal this decision': 'notYours',
    'say what you are appealing': 'reason',
    'that decision was %, so there is nothing to appeal': 'notRejected',
  },
};

// The two refusals that are not a sentence of the five functions.
const LOCKED_BY_TRIGGER = `cannot modify subject mapping of course version ${VERSION}, which is published and therefore locked (D5)`;
const SECOND_APPEAL = 'duplicate key value violates unique constraint "ga_one_open_per_appellant"';

test('each sentence the five functions raise is read as what it means, and no pattern is left over', () => {
  const reached = new Set<SettingRefusal>();
  for (const [name, means] of Object.entries(MEANS)) {
    const sentences = raised(name);
    assert.deepEqual([...new Set(sentences.map((s) => s.sentence))].sort(), Object.keys(means).sort(), name);
    for (const { sentence, state } of sentences) {
      const got = settingRefusalOf({ message: sent(sentence), state });
      assert.deepEqual(got, { ok: false, code: means[sentence] }, `${name}: "${sentence}"`);
      reached.add(got.code);
    }
  }
  // One learner is said in the singular.
  assert.deepEqual(
    settingRefusalOf({ message: '1 learner is already holding a certificate from this version; turning it off would withdraw what they were given', state: '23514' }),
    { ok: false, code: 'held' },
  );
  assert.match(lastBody('set_course_certificate_policy').body, /case when v_held = 1 then 'learner is' else 'learners are' end/u);

  // Where each was last made.
  assert.equal(lastBody('set_course_audience').file, '20261274000100_course_age_bands.sql');
  assert.equal(lastBody('set_course_language').file, '20261281001300_course_language.sql');
  assert.equal(lastBody('set_version_subjects').file, '20261104000100_subject_tagging.sql');
  assert.equal(lastBody('set_course_certificate_policy').file, '20261281004200_course_certificate_policy.sql');
  assert.equal(lastBody('appeal_review_decision').file, '20261101000100_reports_and_appeals.sql');
  // What each answers when it does not raise is what the store waits for before it says "done".
  assert.match(lastBody('set_course_audience').body, /returns jsonb/u);
  assert.match(lastBody('set_course_audience').body, /'changed'/u);
  assert.match(lastBody('set_course_language').body, /returns jsonb/u);
  assert.match(lastBody('set_course_language').body, /'changed'/u);
  assert.match(lastBody('set_version_subjects').body, /returns integer/u);
  assert.match(lastBody('set_course_certificate_policy').body, /returns jsonb/u);
  for (const field of ["'enabled'", "'templateVersion'", "'changed'"]) assert.ok(lastBody('set_course_certificate_policy').body.includes(field), field);
  assert.match(lastBody('appeal_review_decision').body, /returns uuid/u);

  // The trigger that freezes the subjects of a version that is no longer a draft.
  const structure = readFileSync(new URL('20261016000500_structure.sql', MIGRATIONS), 'utf8');
  assert.match(structure, /'cannot modify subject mapping of course version %, which is % and therefore locked \(D5\)',\s+v_version, v_status\s+using errcode = 'insufficient_privilege';/u);
  assert.match(structure, /if v_status is null or v_status = 'draft' then\s+return coalesce\(new, old\);/u);
  const locked = settingRefusalOf({ message: LOCKED_BY_TRIGGER, state: '42501' });
  assert.deepEqual(locked, { ok: false, code: 'locked' });
  reached.add(locked.code);
  // The index that allows one open appeal to a person and a decision.
  const appeals = readFileSync(new URL('20261101000100_reports_and_appeals.sql', MIGRATIONS), 'utf8');
  assert.match(appeals, /create unique index if not exists ga_one_open_per_appellant\s+on public\.governance_appeals \(related_decision_id, submitted_by\)\s+where status in \('submitted', 'accepted_for_review', 'under_review'\);/u);
  const second = settingRefusalOf({ message: SECOND_APPEAL, state: '23505' });
  assert.deepEqual(second, { ok: false, code: 'appealed' });
  reached.add(second.code);

  // Every name that is read from the database is reached by something it really says.
  assert.deepEqual([...reached].sort(), ['appealed', 'audience', 'band', 'design', 'gone', 'held', 'language', 'locked', 'noSubject', 'notRejected', 'notYours', 'reason', 'signedOut', 'subjects']);
  // `refused` is what has no name, and `unsure` is no answer at all: no sentence of the database's means either.
  assert.deepEqual(SETTING_REFUSALS.filter((name) => !reached.has(name)), ['refused', 'unsure']);

  // Each pattern in the reader matches at least one thing above.
  const reader = LIB.slice(LIB.indexOf('export function settingRefusalOf'), LIB.indexOf('const count = '));
  const patterns = [...reader.matchAll(/if \(\/((?:[^/\\\n]|\\.)+)\/u\.test\(said\)\)/gu)].map((m) => new RegExp(m[1]!, 'u'));
  assert.equal(patterns.length, 18);
  const everything = [...Object.keys(MEANS).flatMap((name) => raised(name).map((s) => sent(s.sentence))), LOCKED_BY_TRIGGER];
  for (const pattern of patterns) assert.ok(everything.some((sentence) => pattern.test(sentence)), `${pattern} matches nothing the database says`);

  // The limit the page names for a design is the database's own. An appeal has none there but "say something".
  assert.match(lastBody('set_course_certificate_policy').body, new RegExp(`if length\\(v_template\\) > ${DESIGN_MAX} then`, 'u'));
  assert.equal(DESIGN_MAX, 80);
  assert.equal(REASON_MAX, 2000);
  assert.match(lastBody('appeal_review_decision').body, /if coalesce\(trim\(p_reason\), ''\) = '' then/u);
  assert.doesNotMatch(lastBody('appeal_review_decision').body, /length\(/u);
});

test('what is not a sentence of theirs is read by its state, and no state at all is nobody knowing', () => {
  // The same trigger on another table is not this page's, and has no name.
  assert.deepEqual(settingRefusalOf({ message: `cannot modify lessons of course version ${VERSION}, which is published and therefore locked (D5)`, state: '42501' }), { ok: false, code: 'notYours' });
  // A grant or a policy, in words that are nobody's sentence.
  assert.deepEqual(settingRefusalOf({ message: 'permission denied for function set_version_subjects', state: '42501' }), { ok: false, code: 'notYours' });
  // A session PostgREST would not read.
  assert.deepEqual(settingRefusalOf({ message: 'JWT expired', state: 'PGRST301' }), { ok: false, code: 'signedOut' });
  assert.deepEqual(settingRefusalOf({ message: 'anything', state: 'PGRST302' }), { ok: false, code: 'signedOut' });
  // A sentence is matched whole: one that only contains another is not it.
  assert.deepEqual(settingRefusalOf({ message: 'x no such course', state: 'P0002' }), { ok: false, code: 'refused' });
  assert.deepEqual(settingRefusalOf({ message: 'say what you are appealing, please', state: '23514' }), { ok: false, code: 'refused' });
  assert.deepEqual(settingRefusalOf({ message: 'language:not_available_here', state: '22023' }), { ok: false, code: 'refused' });
  // Another unique index is not "an appeal is already open".
  assert.deepEqual(settingRefusalOf({ message: 'duplicate key value violates unique constraint "courses_slug_key"', state: '23505' }), { ok: false, code: 'refused' });
  // And the index named under another state is not either.
  assert.deepEqual(settingRefusalOf({ message: SECOND_APPEAL, state: 'P0001' }), { ok: false, code: 'refused' });
  // Something else entirely.
  assert.deepEqual(settingRefusalOf({ message: 'deadlock detected', state: '40P01' }), { ok: false, code: 'refused' });
  // No state: no answer. A connection that failed is not an answer either, whatever it says.
  for (const error of [null, undefined, {}, { message: 'fetch failed' }, { message: 'no such course', state: '' }, { message: 'no such course', state: null }, { message: 'connection failure', state: '08006' }]) {
    assert.deepEqual(settingRefusalOf(error), { ok: false, code: 'unsure' }, JSON.stringify(error));
  }
});

// ---------------------------------------------------------------------------
// Checked before anybody is asked
// ---------------------------------------------------------------------------

const COURSE = 'a0000000-0000-4000-8000-000000000001';
const DECISION = 'd0000000-0000-4000-8000-000000000004';
const AUTHOR = 'c0000000-0000-4000-8000-000000000003';
const refused = (code: SettingRefusal) => ({ ok: false, code });

test('each form carries what it must before anybody is asked, and nothing too long is shortened', () => {
  // Who it is for.
  assert.deepEqual(checkAudience({ courseId: COURSE.toUpperCase(), audience: 'both', ageBands: ['18+', '5-7'] }),
    { ok: true, value: { courseId: COURSE, audience: 'both', ageBands: ['5-7', '18+'] } });
  assert.deepEqual(checkAudience({ courseId: COURSE, audience: 'adult', ageBands: [] }), { ok: true, value: { courseId: COURSE, audience: 'adult', ageBands: [] } });
  assert.deepEqual(checkAudience({ courseId: COURSE, audience: 'child', ageBands: ['5-7', '5-7'] }), { ok: true, value: { courseId: COURSE, audience: 'child', ageBands: ['5-7'] } });
  assert.deepEqual(checkAudience({ courseId: COURSE, audience: 'teen', ageBands: [] }), refused('audience'));
  assert.deepEqual(checkAudience({ courseId: COURSE, ageBands: [] }), refused('audience'));
  assert.deepEqual(checkAudience({ courseId: COURSE, audience: 'child', ageBands: ['18+'] }), refused('band'));
  assert.deepEqual(checkAudience({ courseId: COURSE, audience: 'adult', ageBands: ['14-17'] }), refused('band'));
  assert.deepEqual(checkAudience({ courseId: COURSE, audience: 'both', ageBands: ['3-4'] }), refused('band'));
  for (const raw of [null, 'x', [], {}, { courseId: 'x', audience: 'both', ageBands: [] }, { courseId: COURSE, audience: 'both' }, { courseId: COURSE, audience: 'both', ageBands: '5-7' },
    { courseId: COURSE, audience: 'both', ageBands: [5] }]) {
    assert.deepEqual(checkAudience(raw), refused('refused'), JSON.stringify(raw));
  }
  // The three audiences, and the ages each can have, are the ones the rest of the site has.
  assert.deepEqual([...AUDIENCES], ['child', 'adult', 'both']);
  assert.deepEqual(Object.keys(AUDIENCE_BANDS).sort(), [...AUDIENCES].sort());
  assert.equal(ADULT_AGE, 18);
  assert.ok(AGE_BANDS.includes(`${ADULT_AGE}+` as never));

  // The language.
  for (const code of ['ar', 'sw', 'fil', 'zh-Hans', 'fa-AF', 'zh-hant']) assert.deepEqual(checkLanguage({ courseId: COURSE, languageCode: code }), { ok: true, value: { courseId: COURSE, languageCode: code } });
  for (const code of ['', ' ', 'a', 'Arabic', 'ar ', '../x', 'ar;drop', 5, null, undefined]) assert.deepEqual(checkLanguage({ courseId: COURSE, languageCode: code }), refused('language'), String(code));
  assert.deepEqual(checkLanguage({ languageCode: 'ar' }), refused('refused'));

  // The subjects: the whole list, said once each, in the order they were ticked.
  assert.deepEqual(checkSubjects({ versionId: VERSION, codes: ['quran.tajweed', 'arabic', 'quran.tajweed'] }), { ok: true, value: { versionId: VERSION, codes: ['quran.tajweed', 'arabic'] } });
  assert.deepEqual(checkSubjects({ versionId: VERSION, codes: [] }), refused('subjects'));
  for (const raw of [{ codes: ['arabic'] }, { versionId: VERSION }, { versionId: VERSION, codes: 'arabic' }, { versionId: VERSION, codes: ['Arabic'] }, { versionId: VERSION, codes: ['.x'] },
    { versionId: VERSION, codes: ['arabic', 5] }, { versionId: VERSION, codes: ['a'.repeat(65)] }, { versionId: VERSION, codes: Array.from({ length: SUBJECTS_MAX + 1 }, (_, i) => `s${i}`) }]) {
    assert.deepEqual(checkSubjects(raw), refused('refused'), JSON.stringify(raw).slice(0, 80));
  }
  assert.equal(checkSubjects({ versionId: VERSION, codes: Array.from({ length: SUBJECTS_MAX }, (_, i) => `s${i}`) }).ok, true);
  // The register's own rule for a code is this one without the length.
  const register = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort().map((f) => readFileSync(new URL(f, MIGRATIONS), 'utf8')).join('\n');
  assert.ok(register.includes("'^[a-z0-9][a-z0-9_.-]*$'"), 'the register keeps another rule for a code');
  assert.match(LIB, /const SUBJECT_CODE = \/\^\[a-z0-9\]\[a-z0-9_\.-\]\{0,63\}\$\/u;/u);

  // What finishing earns.
  assert.deepEqual(checkCertificate({ versionId: VERSION, enabled: true, design: '  2026-a  ' }), { ok: true, value: { versionId: VERSION, enabled: true, design: '2026-a' } });
  assert.deepEqual(checkCertificate({ versionId: VERSION, enabled: false }), { ok: true, value: { versionId: VERSION, enabled: false, design: null } });
  assert.deepEqual(checkCertificate({ versionId: VERSION, enabled: true, design: null }), { ok: true, value: { versionId: VERSION, enabled: true, design: null } });
  assert.deepEqual(checkCertificate({ versionId: VERSION, enabled: true, design: '   ' }), { ok: true, value: { versionId: VERSION, enabled: true, design: null } });
  // Counted in characters, as the database counts, and not in the units a script holds them in.
  assert.equal(checkCertificate({ versionId: VERSION, enabled: true, design: '𝒜'.repeat(DESIGN_MAX) }).ok, true);
  assert.deepEqual(checkCertificate({ versionId: VERSION, enabled: true, design: 'x'.repeat(DESIGN_MAX + 1) }), refused('design'));
  for (const raw of [{ enabled: true }, { versionId: VERSION }, { versionId: VERSION, enabled: 'true' }, { versionId: VERSION, enabled: 1 }, { versionId: VERSION, enabled: true, design: 5 }]) {
    assert.deepEqual(checkCertificate(raw), refused('refused'), JSON.stringify(raw));
  }

  // The appeal.
  assert.deepEqual(checkAppeal({ decisionId: DECISION, reason: '  The citation is there.  ' }), { ok: true, value: { decisionId: DECISION, reason: 'The citation is there.' } });
  assert.equal(checkAppeal({ decisionId: DECISION, reason: 'ب'.repeat(REASON_MAX) }).ok, true);
  for (const reason of ['', '   ', 'x'.repeat(REASON_MAX + 1), 5, null, undefined]) assert.deepEqual(checkAppeal({ decisionId: DECISION, reason }), refused('reason'), String(reason).slice(0, 20));
  assert.deepEqual(checkAppeal({ reason: 'x' }), refused('refused'));
  assert.deepEqual(checkAppeal({ decisionId: 'not-an-id', reason: 'x' }), refused('refused'));
});

test('a reply is done only when it says so by name, and anything unreadable is nobody knowing', () => {
  for (const note of ['audience', 'language', 'certOff', 'same', 'appeal'] as const) assert.deepEqual(settingOutcomeOf(200, { ok: true, note }), { ok: true, note });
  assert.deepEqual(settingOutcomeOf(200, { ok: true, note: 'subjects', count: 3 }), { ok: true, note: 'subjects', count: 3 });
  assert.deepEqual(settingOutcomeOf(200, { ok: true, note: 'certOn', design: ' 2026-a ' }), { ok: true, note: 'certOn', design: '2026-a' });
  assert.deepEqual(settingOutcomeOf(200, { ok: true, note: 'certOn' }), { ok: true, note: 'certOn', design: null });
  assert.deepEqual(settingOutcomeOf(200, { ok: true, note: 'certOn', design: 'x'.repeat(DESIGN_MAX + 1) }), { ok: true, note: 'certOn', design: null });
  // Saved, and no count that can be said.
  for (const count of [undefined, null, 0, -1, 1.5, '3']) assert.deepEqual(settingOutcomeOf(200, { ok: true, note: 'subjects', count }), refused('unsure'), String(count));
  // A 2xx that does not say what was done.
  for (const json of [null, undefined, 'ok', [], {}, { ok: true }, { ok: true, note: 'done' }, { ok: 'true', note: 'same' }, { note: 'same' }, { ok: false, code: 'gone' }]) {
    assert.deepEqual(settingOutcomeOf(200, json), refused('unsure'), JSON.stringify(json));
  }
  // A refusal is a name this file knows, said with `ok: false`.
  for (const code of SETTING_REFUSALS) assert.deepEqual(settingOutcomeOf(settingStatusOf(code), { ok: false, code, message: 'SYNTHETIC' }), refused(code));
  for (const json of [null, '<html>Bad gateway</html>', {}, { ok: false }, { ok: false, code: 'nonsense' }, { code: 'gone' }, { ok: true, note: 'same' }, { ok: false, error: 'Sign in first.' }]) {
    assert.deepEqual(settingOutcomeOf(502, json), refused('unsure'), JSON.stringify(json));
    assert.deepEqual(settingOutcomeOf(401, json), refused('unsure'), JSON.stringify(json));
  }
  // Nothing the reply says beside its name reaches the page.
  assert.deepEqual(Object.keys(settingOutcomeOf(404, { ok: false, code: 'gone', message: 'SYNTHETIC', detail: 'x' })).sort(), ['code', 'ok']);
});

const course = (more: Record<string, unknown> = {}) => ({
  id: COURSE, slug: 'synthetic-course', title: ' مقدمة اصطناعية ', created_by: AUTHOR.toUpperCase(), audience: 'both', age_bands: ['18+', '5-7'], language_code: 'ar', ...more,
});

test('the course is read field by field, and one that cannot be read is not a course', () => {
  assert.deepEqual(readCourse(course()), {
    id: COURSE, slug: 'synthetic-course', title: 'مقدمة اصطناعية', createdBy: AUTHOR, audience: 'both', ageBands: ['5-7', '18+'], languageCode: 'ar',
  });
  assert.equal(readCourse(course({ language_code: null }))?.languageCode, null);
  assert.equal(readCourse(course({ language_code: '  ' }))?.languageCode, null);
  // A band nobody knows is left out; no bands is no bands.
  assert.deepEqual(readCourse(course({ age_bands: ['3-4', '8-10'] }))?.ageBands, ['8-10']);
  assert.deepEqual(readCourse(course({ age_bands: null }))?.ageBands, []);
  for (const more of [{ id: 'x' }, { id: null }, { created_by: null }, { created_by: 'x' }, { title: '' }, { title: '   ' }, { title: 5 }, { slug: '' }, { audience: 'teen' }, { audience: null }]) {
    assert.equal(readCourse(course(more)), null, JSON.stringify(more));
  }
  for (const raw of [null, undefined, 'x', [], {}]) assert.equal(readCourse(raw), null);
});

test('the words the page hands the scripts are whole, in its language and in its digits', () => {
  for (const code of [...LANGUAGES, 'en'] as const) {
    const words = settingWords(code, translator(code), (value) => formatNumber(code, value));
    assert.equal(words.code, code);
    const all: string[] = [];
    const walk = (value: unknown) => {
      if (typeof value === 'string') all.push(value);
      else if (value && typeof value === 'object') Object.values(value).forEach(walk);
    };
    walk(words);
    // 1 code + 1 saving + (2 + 6 + 2 + 5 + 1) + 6 + 7 + 11 + 7 + 7 notes + 16 refusals.
    assert.equal(all.length, 72, code);
    for (const sentence of all) assert.ok(sentence.trim() !== '' && !/undefined|tcrs\.|family\./u.test(sentence), `${code}: ${sentence}`);
    // Three sentences keep a gap for the script to fill, and no other does.
    const gapped = all.filter((sentence) => /[{}]/u.test(sentence));
    assert.deepEqual(gapped.sort(), [words.subjects.fixed, words.notes.subjects, words.certificate.version].sort(), code);
    assert.equal(blanks(words.subjects.fixed), 'count');
    assert.equal(blanks(words.notes.subjects), 'count');
    assert.equal(blanks(words.certificate.version), 'number');
    // The limits are said in the reader's digits.
    assert.ok(words.audience.options.child.hint.includes(formatNumber(code, ADULT_AGE)), code);
    assert.ok(words.audience.options.adult.hint.includes(formatNumber(code, ADULT_AGE)), code);
    assert.ok(words.refusals.design.includes(formatNumber(code, DESIGN_MAX)), code);
    assert.ok(words.refusals.reason.includes(formatNumber(code, REASON_MAX)), code);
    // A box for each of the five bands, each saying something of its own; the last is the word for adults.
    assert.deepEqual(Object.keys(words.audience.bands), [...AGE_BANDS]);
    assert.equal(new Set(Object.values(words.audience.bands)).size, 5, code);
    assert.equal(words.audience.bands['18+'], words.audience.options.adult.label);
    assert.ok(words.audience.bands['5-7'].includes(formatNumber(code, 5)) && words.audience.bands['5-7'].includes(formatNumber(code, 7)), code);
  }
  // Persian writes its own digits, and Arabic the Western ones.
  const fa = settingWords('fa', translator('fa'), (value) => formatNumber('fa', value));
  assert.match(fa.audience.options.child.hint, /۱۸/u);
  assert.match(fa.audience.bands['14-17'], /۱۴.*۱۷/u);
  const ar = settingWords('ar', translator('ar'), (value) => formatNumber('ar', value));
  assert.match(ar.audience.options.child.hint, /18/u);
  // The English page says what the old cards said about the ages.
  const english = settingWords('en', translator('en'), (value) => formatNumber('en', value));
  assert.equal(english.audience.options.child.hint, 'Under 18. Appears behind the young learners’ door.');
  assert.equal(english.audience.options.adult.hint, '18 and over. Appears behind the adults’ door.');
  assert.equal(english.refusals.design, 'Name the design the certificate is printed on, in no more than 80 characters.');
});

// ---------------------------------------------------------------------------
// Asked of the database
// ---------------------------------------------------------------------------

type Reply = { data: unknown; error: { code?: string; message: string } | null };

/** A database that answers each function with what the test gives it, and remembers what it was asked. */
function database(replies: Record<string, Reply | (() => never)>, version: Reply = { data: { version_status: 'draft' }, error: null }) {
  const asked: { name: string; args?: unknown }[] = [];
  const client = {
    rpc(name: string, args: unknown) {
      asked.push({ name, args });
      const reply = replies[name];
      if (typeof reply === 'function') return Promise.reject(new Error('fetch failed'));
      return Promise.resolve(reply ?? { data: null, error: { code: 'PGRST202', message: `no function ${name}` } });
    },
    from(table: string) {
      asked.push({ name: `read ${table}` });
      const chain = { select: () => chain, eq: () => chain, maybeSingle: () => Promise.resolve(version) };
      return chain;
    },
  } as unknown as SupabaseClient;
  return { client, asked };
}
const done = (data: unknown): Reply => ({ data, error: null });
const says = (code: string, message: string): Reply => ({ data: null, error: { code, message } });
const lost = (): never => { throw new Error('unreachable'); };

test('each of the five is checked, sent once, and answered by a name', async () => {
  const quiet = console.error;
  const logged: string[] = [];
  console.error = (...args: unknown[]) => { logged.push(args.join(' ')); };
  try {
    // Who it is for.
    let db = database({ set_course_audience: done({ ageBands: ['5-7'], changed: true }) });
    assert.deepEqual(await saveAudience(db.client, { courseId: COURSE, audience: 'child', ageBands: ['5-7'] }), { ok: true, note: 'audience' });
    assert.deepEqual(db.asked, [{ name: 'set_course_audience', args: { p_course_id: COURSE, p_audience: 'child', p_age_bands: ['5-7'] } }]);
    db = database({ set_course_audience: done({ ageBands: [], changed: false }) });
    assert.deepEqual(await saveAudience(db.client, { courseId: COURSE, audience: 'child', ageBands: [] }), { ok: true, note: 'same' });
    // Refused before anybody is asked.
    db = database({});
    assert.deepEqual(await saveAudience(db.client, { courseId: COURSE, audience: 'child', ageBands: ['18+'] }), refused('band'));
    assert.deepEqual(db.asked, []);
    // An answer that does not say whether anything changed.
    for (const data of [null, {}, { changed: 'yes' }, [], 'ok']) {
      db = database({ set_course_audience: done(data) });
      assert.deepEqual(await saveAudience(db.client, { courseId: COURSE, audience: 'both', ageBands: [] }), refused('unsure'), JSON.stringify(data));
    }
    db = database({ set_course_audience: says('P0002', 'no such course') });
    assert.deepEqual(await saveAudience(db.client, { courseId: COURSE, audience: 'both', ageBands: [] }), refused('gone'));
    // A request that never came back.
    db = database({ set_course_audience: lost });
    assert.deepEqual(await saveAudience(db.client, { courseId: COURSE, audience: 'both', ageBands: [] }), refused('unsure'));

    // The language.
    db = database({ set_course_language: done({ languageCode: 'sw', changed: true }) });
    assert.deepEqual(await saveLanguage(db.client, { courseId: COURSE, languageCode: 'sw' }), { ok: true, note: 'language' });
    assert.deepEqual(db.asked, [{ name: 'set_course_language', args: { p_course_id: COURSE, p_language: 'sw' } }]);
    db = database({ set_course_language: done({ languageCode: 'sw', changed: false }) });
    assert.deepEqual(await saveLanguage(db.client, { courseId: COURSE, languageCode: 'sw' }), { ok: true, note: 'same' });
    db = database({ set_course_language: says('22023', 'language:not_available') });
    assert.deepEqual(await saveLanguage(db.client, { courseId: COURSE, languageCode: 'sw' }), refused('language'));
    db = database({ set_course_language: done({ languageCode: 'sw' }) });
    assert.deepEqual(await saveLanguage(db.client, { courseId: COURSE, languageCode: 'sw' }), refused('unsure'));
    db = database({});
    assert.deepEqual(await saveLanguage(db.client, { courseId: COURSE, languageCode: 'Swahili' }), refused('language'));
    assert.deepEqual(db.asked, []);

    // The subjects: the count is the database's, not how many were sent.
    db = database({ set_version_subjects: done(2) });
    assert.deepEqual(await saveSubjects(db.client, { versionId: VERSION, codes: ['arabic', 'quran', 'arabic'] }), { ok: true, note: 'subjects', count: 2 });
    assert.deepEqual(db.asked, [{ name: 'set_version_subjects', args: { p_version_id: VERSION, p_subject_codes: ['arabic', 'quran'] } }]);
    for (const data of [null, 0, -1, 1.5, '2', { count: 2 }]) {
      db = database({ set_version_subjects: done(data) });
      assert.deepEqual(await saveSubjects(db.client, { versionId: VERSION, codes: ['arabic'] }), refused('unsure'), JSON.stringify(data));
    }
    db = database({ set_version_subjects: says('42501', LOCKED_BY_TRIGGER) });
    assert.deepEqual(await saveSubjects(db.client, { versionId: VERSION, codes: ['arabic'] }), refused('locked'));
    db = database({ set_version_subjects: says('P0002', 'no such subject area(s): alchemy') });
    assert.deepEqual(await saveSubjects(db.client, { versionId: VERSION, codes: ['alchemy'] }), refused('noSubject'));

    // What finishing earns: the state of the version is read first.
    db = database({ set_course_certificate_policy: done({ enabled: true, templateVersion: ' 2026-a ', changed: true }) });
    assert.deepEqual(await saveCertificate(db.client, { versionId: VERSION, enabled: true, design: '2026-a' }), { ok: true, note: 'certOn', design: '2026-a' });
    assert.deepEqual(db.asked, [{ name: 'read course_versions' }, { name: 'set_course_certificate_policy', args: { p_version_id: VERSION, p_enabled: true, p_template_version: '2026-a' } }]);
    // A rejected version may still change what it promises.
    db = database({ set_course_certificate_policy: done({ enabled: false, templateVersion: '2026-a', changed: true }) }, done({ version_status: 'rejected' }));
    assert.deepEqual(await saveCertificate(db.client, { versionId: VERSION, enabled: false }), { ok: true, note: 'certOff' });
    assert.deepEqual(db.asked[1]?.args, { p_version_id: VERSION, p_enabled: false, p_template_version: null });
    db = database({ set_course_certificate_policy: done({ enabled: true, templateVersion: null, changed: true }) });
    assert.deepEqual(await saveCertificate(db.client, { versionId: VERSION, enabled: true }), { ok: true, note: 'certOn', design: null });
    db = database({ set_course_certificate_policy: done({ enabled: true, templateVersion: '2026-a', changed: false }) });
    assert.deepEqual(await saveCertificate(db.client, { versionId: VERSION, enabled: true, design: '2026-a' }), { ok: true, note: 'same' });
    // Frozen: nothing is sent to be saved.
    for (const status of ['submitted', 'approved', 'published', 'retired', 'something-new']) {
      db = database({ set_course_certificate_policy: done({ enabled: true, changed: true }) }, done({ version_status: status }));
      assert.deepEqual(await saveCertificate(db.client, { versionId: VERSION, enabled: true, design: 'x' }), refused('locked'), status);
      assert.deepEqual(db.asked, [{ name: 'read course_versions' }], status);
    }
    // No such version, and a state that could not be read: nothing is sent either.
    db = database({}, done(null));
    assert.deepEqual(await saveCertificate(db.client, { versionId: VERSION, enabled: true, design: 'x' }), refused('gone'));
    assert.equal(db.asked.length, 1);
    db = database({}, says('57014', 'SYNTHETIC statement timeout'));
    assert.deepEqual(await saveCertificate(db.client, { versionId: VERSION, enabled: true, design: 'x' }), refused('refused'));
    assert.equal(db.asked.length, 1);
    // Saved as something other than what was asked, or not saying.
    for (const data of [{ enabled: false, changed: true }, { enabled: true }, { changed: true }, null, 'ok']) {
      db = database({ set_course_certificate_policy: done(data) });
      assert.deepEqual(await saveCertificate(db.client, { versionId: VERSION, enabled: true, design: 'x' }), refused('unsure'), JSON.stringify(data));
    }
    db = database({ set_course_certificate_policy: says('23514', '2 learners are already holding a certificate from this version; turning it off would withdraw what they were given') });
    assert.deepEqual(await saveCertificate(db.client, { versionId: VERSION, enabled: false }), refused('held'));
    db = database({ set_course_certificate_policy: lost });
    assert.deepEqual(await saveCertificate(db.client, { versionId: VERSION, enabled: false }), refused('unsure'));

    // The appeal.
    db = database({ appeal_review_decision: done('e0000000-0000-4000-8000-000000000005') });
    assert.deepEqual(await fileAppeal(db.client, { decisionId: DECISION, reason: ' The citation is there. ' }), { ok: true, note: 'appeal' });
    assert.deepEqual(db.asked, [{ name: 'appeal_review_decision', args: { p_decision_id: DECISION, p_reason: 'The citation is there.' } }]);
    for (const data of [null, '', 5, {}]) {
      db = database({ appeal_review_decision: done(data) });
      assert.deepEqual(await fileAppeal(db.client, { decisionId: DECISION, reason: 'x' }), refused('unsure'), JSON.stringify(data));
    }
    db = database({ appeal_review_decision: says('23505', SECOND_APPEAL) });
    assert.deepEqual(await fileAppeal(db.client, { decisionId: DECISION, reason: 'x' }), refused('appealed'));
    db = database({ appeal_review_decision: says('23514', 'that decision was approved, so there is nothing to appeal') });
    assert.deepEqual(await fileAppeal(db.client, { decisionId: DECISION, reason: 'x' }), refused('notRejected'));
    db = database({});
    assert.deepEqual(await fileAppeal(db.client, { decisionId: DECISION, reason: '  ' }), refused('reason'));
    assert.deepEqual(db.asked, []);
  } finally {
    console.error = quiet;
  }
  // What has a name is not a fault and is not logged; what has none is, with what the database said.
  assert.ok(logged.length > 0);
  for (const line of logged) assert.match(line, /^course settings: /u, line);
  assert.ok(!logged.some((line) => /no such course|language:not_available|already holding|ga_one_open_per_appellant|nothing to appeal|therefore locked/u.test(line)), logged.join('\n'));
  assert.ok(logged.some((line) => line.includes('SYNTHETIC statement timeout')));

  // Each function is asked for in one place, and each is asked once.
  const store = strip(STORE);
  for (const name of Object.keys(MEANS)) assert.equal(store.split(`.rpc('${name}'`).length - 1, 1, name);
  assert.equal(store.split('.rpc(').length - 1, 5);
  // The store never answers with what the database said.
  assert.doesNotMatch(store, /return \{[^}]*message/u);
  // It is read for its name in one place and written to the log in two, and that is all that is done with it.
  assert.equal(store.split('error.message').length - 1, 3);
  assert.match(store, /const OPEN_TO_CHANGE = \['draft', 'rejected'\];/u);
});

// ---------------------------------------------------------------------------
// The scripts, the route and the page
// ---------------------------------------------------------------------------

test('the five forms run in the browser and are handed everything they say', () => {
  const cards = strip(CARDS);
  assert.match(cards, /^'use client';/u);
  // No catalogue and no database in the browser: the words come from the page.
  assert.doesNotMatch(cards, /@\/lib\/i18n'|@\/lib\/i18n\/messages|@\/lib\/i18n\/index|useT\(|translator\(|@\/lib\/supabase|course-settings-store|@\/lib\/authoring|@\/lib\/governance|@\/lib\/certificates/u);
  assert.deepEqual(quotedIn(cards), []);
  assert.deepEqual(proseIn(cards), []);
  for (const attribute of ['title=', 'alt=']) assert.ok(!cards.includes(attribute), attribute);
  assert.match(cards, /placeholder=\{w\.example\}/u);
  assert.match(cards, /aria-label=\{w\.title\}/u);
  assert.equal(cards.split('placeholder=').length - 1, 1);
  assert.equal(cards.split('aria-label=').length - 1, 1);
  // One address, asked in one place.
  assert.equal(cards.split("fetch('/api/teach/settings'").length - 1, 1);
  assert.equal(cards.split('fetch(').length - 1, 1);
  // One press until it is answered; a request that never came back is nobody knowing, and is caught.
  assert.match(cards, /if \(inFlight\.current\) return null;/u);
  assert.match(cards, /\} catch \{\s+return \{ ok: false, code: 'unsure' \};/u);
  assert.match(cards, /return settingOutcomeOf\(response\.status, await response\.json\(\)\.catch\(\(\) => null\)\);/u);
  // Checked here before it is sent, with the same checks the route makes.
  for (const check of ['checkAudience(payload)', 'checkLanguage(payload)', 'checkSubjects(payload)', 'checkCertificate(payload)', 'checkAppeal(payload)']) assert.ok(cards.includes(check), check);
  // What was done and what was refused are said by name, and the page is read again after either was done.
  assert.match(cards, /role="alert" data-tcrs-refusal=\{said\.code\}>\{words\.refusals\[said\.code\]\}/u);
  assert.match(cards, /role="status" data-tcrs-done=\{said\.note\}>\{sentence\}/u);
  assert.match(cards, /if \(outcome\.ok\) startTransition\(\(\) => router\.refresh\(\)\);/u);
  // Nothing the route said beside a name is drawn.
  assert.doesNotMatch(cards, /\.message|\.error\b/u);
  // It does not take the keyboard when the page opens.
  assert.doesNotMatch(cards, /autoFocus/u);
  // Somebody's own words are laid out in their own direction: a subject's name twice, the design, the appeal.
  assert.equal(cards.split('dir="auto"').length - 1, 4);
  // A number is written in the language of the words.
  assert.equal(cards.split('formatNumber(words.code as LocaleCode,').length - 1, 3);
  assert.doesNotMatch(cards, /toLocale(Date)?String|Intl\./u);
  // The five forms, and the five the page draws.
  const page = strip(PAGE);
  for (const name of ['AudienceCard', 'LanguageCard', 'SubjectsCard', 'CertificateCard', 'AppealForm']) {
    assert.match(cards, new RegExp(`export function ${name}\\(`, 'u'), name);
    assert.ok(page.includes(`<${name}`), name);
    assert.match(page, new RegExp(`<${name}[^>]*words=\\{words\\}`, 'u'), name);
  }
  // Every word the page makes is one a form says.
  const words = settingWords('en', translator('en'), (value) => formatNumber('en', value));
  for (const [group, name] of [['audience', 'w'], ['language', 'w'], ['subjects', 'w'], ['certificate', 'w'], ['appeal', 'w']] as const) {
    for (const field of Object.keys(words[group])) assert.ok(cards.includes(`${name}.${field}`), `${group}.${field}`);
  }
  assert.ok(cards.includes('words.saving') && cards.includes('words.notes') && cards.includes('words.refusals') && cards.includes('words.code'));
  // The cards that were, and the route the appeal went to, are gone.
  for (const old of ['audience-picker.tsx', 'language-picker.tsx', 'subject-picker.tsx', 'certificate-policy.tsx', 'appeal-form.tsx']) {
    assert.equal(existsSync(new URL(`../app/teach/[courseId]/${old}`, import.meta.url)), false, old);
  }
  assert.equal(existsSync(new URL('../app/api/appeals/route.ts', import.meta.url)), false);
});

test('the route answers by name and never sends on what the database said', () => {
  const route = strip(ROUTE);
  // A sentence of its own for every name, and nothing else is ever sent as one.
  const said = route.slice(route.indexOf('const SAID'), route.indexOf('function fail'));
  for (const name of SETTING_REFUSALS) assert.match(said, new RegExp(`^  ${name}: '[^']+',$`, 'mu'), name);
  assert.equal([...said.matchAll(/^  [a-zA-Z]+: '/gmu)].length, SETTING_REFUSALS.length);
  assert.doesNotMatch(route, /error\.message|\.message\b(?! =)/u);
  assert.match(route, /NextResponse\.json\(\{ ok: false, code: failure\.code, message \}, \{ status \}\)/u);
  assert.match(route, /const answer = \(outcome: SettingOutcome\) => \(outcome\.ok \? NextResponse\.json\(outcome\) : fail\(outcome\)\);/u);
  // The limits it names in English are the ones the page names.
  assert.ok(said.includes(`${DESIGN_MAX} characters`) && said.includes(`${REASON_MAX} characters`));
  // Signed out is asked before anything is read, and five actions are all there are.
  assert.ok(route.indexOf("if (!user) return fail({ ok: false, code: 'signedOut' });") < route.indexOf("if (action === 'audience')"));
  assert.deepEqual([...route.matchAll(/if \(action === '([a-z]+)'\) return answer\(await ([A-Za-z]+)\(supabase, body\)\);/gu)].map((m) => [m[1], m[2]]), [
    ['audience', 'saveAudience'], ['language', 'saveLanguage'], ['subjects', 'saveSubjects'], ['certificate', 'saveCertificate'], ['appeal', 'fileAppeal'],
  ]);
  assert.match(route, /return fail\(MALFORMED, 'Unsupported action\.', 400\);/u);
  assert.match(route, /catch \{ return fail\(MALFORMED, 'Expected a JSON body\.', 400\); \}/u);
  assert.match(route, /if \(!isSupabaseConfigured\(\)\) return fail\(MALFORMED, 'Supabase is not configured on this deployment\.', 503\);/u);
  // It asks nobody's role: the database says who may.
  assert.doesNotMatch(route, /isStaff|fetchRoles|role_assignments|is_platform_admin/u);
  assert.doesNotMatch(route, /export async function (?:GET|PUT|PATCH|DELETE)/u);

  // The four actions of `/api/teach` that these replace are gone from it, with what they called.
  const teach = strip(read('../app/api/teach/route.ts'));
  for (const old of ['set_subjects', 'set_language', 'set_certificate_policy', 'set_audience', 'setSubjects', 'setLanguage', 'setCertificatePolicy']) assert.ok(!teach.includes(old), old);
  const authoring = strip(read('./authoring.ts'));
  for (const old of ['export async function setSubjects', 'export async function setLanguage', 'export async function fetchCourseAudience']) assert.ok(!authoring.includes(old), old);
  assert.ok(!strip(read('./certificates.ts')).includes('setCertificatePolicy'));
  assert.ok(!strip(read('./governance.ts')).includes('export async function appealDecision'));
});

test('the page is in the reader\'s language, and says so when it could not read', () => {
  const page = strip(PAGE);
  assert.match(page, /languageShownFor\(locale, 'tcrs'\)/u);
  assert.match(page, /const frame = shown\.code !== locale \? \{ lang: shown\.code, dir: shown\.dir \} : \{\};/u);
  // Both renders are framed.
  assert.equal([...page.matchAll(/className="container section tcrs-page" \{\.\.\.frame\}/gu)].length, 2);
  // The two panels have their own part of the catalogue, and their own frame when it differs.
  assert.match(page, /const panel = languageShownFor\(locale, 'vpan'\);/u);
  assert.match(page, /const panelFrame = panel\.code !== shown\.code \? \{ lang: panel\.code, dir: panel\.dir \} : \{\};/u);

  // What is left in English is in one block, and the block is marked and announced.
  const start = page.indexOf('<div lang="en" dir="ltr" data-tcrs-english>');
  const end = page.indexOf('<section className="tcrs-section" data-tcrs-section="before">');
  assert.ok(start > 0 && end > start);
  const outside = page.slice(page.indexOf('export default async function TeachCoursePage'), start) + page.slice(end);
  for (const component of ['<ImportOutline', '<LocalQuiz', '<AssessmentManager']) {
    assert.ok(page.slice(start, end).includes(component), component);
    assert.ok(!outside.includes(component), component);
  }
  // The curriculum left that block on 2026-11-30: it has a part of the catalogue of its own (`tcur.`),
  // is handed its words, and is framed in the language that part is shown in when it differs.
  assert.ok(!page.slice(start, end).includes('<Curriculum'));
  assert.ok(page.indexOf('<Curriculum') > 0 && page.indexOf('<Curriculum') < start);
  assert.match(page, /const built = languageShownFor\(locale, 'tcur'\);/u);
  assert.match(page, /const builderFrame = built\.code !== shown\.code \? \{ lang: built\.code, dir: built\.dir \} : \{\};/u);
  assert.match(page, /<div \{\.\.\.builderFrame\}>\s*<Curriculum[^>]*words=\{builderWords\}/u);
  assert.equal(en['tcrs.english'], 'The import, the quiz drafts and the assessments below are still written in English only.');
  assert.match(page, /\{shown\.code !== 'en' && <div className="notice" data-tcrs-english-note>\{t\('tcrs\.english'\)\}<\/div>\}/u);
  // Outside it, no text between tags and no quoted sentence but the log's.
  assert.deepEqual(proseIn(outside), []);
  // (Two quotation marks with markup between them are two keys on one line, not a sentence.)
  assert.deepEqual(quotedIn(outside).filter((text) => !LOGGED.includes(text) && !/[<{]/u.test(text)), []);
  // The check can see.
  assert.deepEqual(proseIn('<h2>Rejected versions</h2><p>\n  A rejection is not final\n  <b>'), ['Rejected versions', 'A rejection is not final']);
  assert.deepEqual(quotedIn("x ? 'Appeal this rejection' : 'container section'"), ['Appeal this rejection']);
  for (const attribute of ['placeholder=', 'aria-label=', 'title=']) assert.ok(!outside.includes(attribute), attribute);

  // Somebody's own words are printed as written, in their own direction.
  assert.match(page, /<h1 dir="auto">\{row\.title\}<\/h1>/u);
  assert.match(page, /<bdi dir="ltr" className="meta">\/\{row\.slug\}<\/bdi>/u);
  assert.match(page, /<Ending words=\{t\('tcrs\.rejWhy'\)\} gap="reason" value=\{r\.rationale\.trim\(\)\} \/>/u);
  assert.match(page, /<Ending words=\{t\('tcrs\.rejOn'\)\} gap="day" value=\{day\} \/>/u);
  // Numbers and days are the reader's.
  assert.match(page, /const n = \(value: number\) => formatNumber\(shown\.code, value\);/u);
  assert.match(page, /formatDay\(shown\.code, r\.decided_at\)/u);
  assert.doesNotMatch(page, /toLocale(Date)?String|Intl\./u);
  // A kind of review nobody has a word for is not named, and is not printed raw.
  assert.match(page, /const scope = Object\.hasOwn\(SCOPE_KEY, r\.review_scope\) \? t\(SCOPE_KEY\[r\.review_scope as keyof typeof SCOPE_KEY\]\) : null;/u);
  assert.doesNotMatch(page, /\{r\.review_scope\}/u);

  // Somebody else's course is no course, and so is an address that is not an id.
  assert.match(page, /if \(row\.createdBy !== user\.id\.toLowerCase\(\)\) notFound\(\);/u);
  assert.match(page, /if \(found\.error\?\.code === '22P02'\) notFound\(\);/u);
  assert.match(page, /if \(!found\.error && !found\.data\) notFound\(\);/u);
  assert.ok(page.indexOf('if (row.createdBy !== user.id.toLowerCase()) notFound();') < page.indexOf('fetchVersions(supabase, row.id)'));
  // The course unread is a page that says so, and every other read stands on its own.
  assert.match(page, /data-tcrs="unread">/u);
  assert.equal(page.split("readOrNull('").length - 1, 9);
  for (const what of ['versions', 'editor', 'before', 'rejections']) assert.ok(page.includes(`data-tcrs-unread="${what}"`), what);
  assert.doesNotMatch(page, /throw new Error\((?!error\.message\))/u);
  // The appeals read failing is a failure of the list, not "no appeal is open".
  assert.match(strip(read('./governance.ts')), /if \(aErr\) throw new Error\(aErr\.message\);/u);
  // The public page is linked by its address, however the slug is written.
  assert.match(page, /<Link href=\{coursePath\(row\.slug\)\}>/u);
  assert.doesNotMatch(page, /`\/courses\/\$\{/u);
  // Subjects are offered while the version is a draft, which is when the database takes them.
  assert.match(page, /editable=\{current\.status === 'draft'\}/u);
});

// What the page writes to the server's log, in English, for whoever reads it there.
const LOGGED = [
  'it was answered in a shape this page does not read',
  'the versions',
  'the rejections',
  'the languages',
  'the subject register',
  'the subjects of the version',
  'what the version finishes with',
  'what the version needs',
  'the subjects a requirement can name',
  'the curriculum and the assessments',
  'code, native_name, english_name, direction',
  'id, slug, title, created_by, audience, age_bands, language_code',
];
