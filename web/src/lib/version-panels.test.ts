import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

import { LOCALES, formatNumber, languageShownFor, translator } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { VPAN } from './i18n/messages/vpan.ts';
import {
  CHANGE_CLASSES,
  CHANGE_CLASS_KEY,
  CHECK_EVIDENCE_MAX,
  MAX_APPROVALS,
  MIN_APPROVALS_SETTING,
  PANEL_NOTES,
  PANEL_NOTE_KEY,
  PANEL_REFUSALS,
  PANEL_REFUSAL_KEY,
  RATIONALE_MAX,
  REQUIREMENT_STATUSES,
  REQUIREMENT_STATUS_KEY,
  RISK_LEVELS,
  RISK_LEVEL_KEY,
  SCOPES,
  SCOPE_KEY,
  TECHNICAL_CHECK_KEY,
  TECHNICAL_CHECK_TYPES,
  WAIVER_REASON_MAX,
  panelOutcomeOf,
  panelRefusalOf,
  panelStatusOf,
  versionPanelWords,
} from './version-panels.ts';
import type { PanelRefusal } from './version-panels.ts';

// ---------------------------------------------------------------------------
// The two panels under a version of a course (what it needs before it can
// publish; what was checked and classified on it), put into the reader's
// language on 2026-11-29. They are one pair of panels on three pages. What is
// worth holding still:
//
//   * a refusal is a name, chosen from what the five functions really raise,
//     and the database's sentence goes no further than the log
//   * an answer nobody could read is never called a refusal, and never done
//   * the panels run in the browser and are handed their words: no catalogue
//     is sent with them
//   * nothing on the three pages says the panels are English any more
//
// None of this is the database: the functions, the constraint and the
// policies are tried in `supabase/tests/`.
// ---------------------------------------------------------------------------

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/^\s*\/\/.*$/gmu, '');
const blanks = (text: string) => [...text.matchAll(/\{([a-zA-Z]+)\}/gu)].map((m) => m[1]).sort().join(',');

const MIGRATIONS = new URL('../../../supabase/migrations/', import.meta.url);
const REQUIREMENT_PANEL = read('../app/_shared/requirement-panel.tsx');
const CHECKS_PANEL = read('../app/_shared/version-checks.tsx');
const ROUTE = read('../app/api/review/requirements/route.ts');
const LIB = read('./version-panels.ts');
const MUTATIONS = read('./review-requirements.ts');

type Key = keyof typeof en;
const KEYS = (Object.keys(en) as Key[]).filter((key) => key.startsWith('vpan.'));
const LANGUAGES = LOCALES.map((l) => l.code).filter((code) => code !== 'en' && !Object.hasOwn(HELD_FOR_REVIEW, code));

/** The last body the migrations give a function: the one the database runs. */
function lastBody(name: string): { file: string; body: string } {
  let found: { file: string; body: string } | null = null;
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort()) {
    const sql = readFileSync(new URL(file, MIGRATIONS), 'utf8');
    for (const m of sql.matchAll(new RegExp(`create (?:or replace )?function public\\.${name}\\(`, 'gu'))) {
      const rest = sql.slice(m.index);
      found = { file, body: rest.slice(0, rest.indexOf('$$;')) };
    }
  }
  assert.ok(found, `${name} is in no migration`);
  return found;
}

const STATE: Record<string, string> = {
  insufficient_privilege: '42501',
  no_data_found: 'P0002',
  check_violation: '23514',
};

/** Every sentence a function raises, with the state it raises it under. */
function raised(name: string): { sentence: string; state: string }[] {
  const { body } = lastBody(name);
  const found: { sentence: string; state: string }[] = [];
  for (const m of body.matchAll(/raise exception\s+'((?:[^']|'')*)'([\s\S]*?);/gu)) {
    const code = /using errcode = '([a-z_]+)'/u.exec(m[2] ?? '')?.[1];
    assert.ok(code, `${name}: "${m[1]}" names no state`);
    const state = STATE[code];
    assert.ok(state, `${name}: ${code} is a state this test does not know`);
    found.push({ sentence: (m[1] ?? '').replace(/''/gu, "'"), state });
  }
  // Nothing is raised any other way (a `raise` with a format on the next line would be missed above).
  assert.equal(found.length, [...body.matchAll(/raise exception/gu)].length, `${name}: a raise this test cannot read`);
  return found;
}

/** A sentence as the database would send it: each `%` is whatever the function put there. */
const sent = (sentence: string) => sentence.replace(/%/gu, '7f1e2d3c-4b5a-4c6d-8e7f-9a0b1c2d3e4f');

// What each sentence means to somebody at one of the forms. A sentence the
// migrations raise and this table lacks fails the test; so does a sentence
// here that no function raises any more.
const MEANS: Record<string, Record<string, PanelRefusal>> = {
  require_review: {
    'sign in first': 'signedOut',
    'no course version %': 'gone',
    'only the author of this version, or governance staff, may say what it needs reviewed': 'notYours',
    // The form offers two kinds: a third did not come from it.
    'a review is technical or scholarly; % is neither': 'refused',
    'a review needs at least one approval, not %': 'count',
    'no active subject area %': 'noSubject',
    'this requirement was waived by somebody else; only governance staff may reopen it': 'waivedByStaff',
  },
  waive_review_requirement: {
    'only a governance admin may waive a review requirement': 'notYours',
    'a waiver needs the reason in writing': 'reason',
    'a waiver reason must be 2000 characters or fewer': 'reason',
    'no review requirement %': 'gone',
  },
  record_technical_check: {
    'sign in first': 'signedOut',
    // The form offers the seven and sends a boolean: neither came from it.
    'a technical check is media_plays, captions_present, links_resolve, metadata_complete, quiz_answers_graded, accessibility or other; % is none of them': 'refused',
    'say whether the check passed': 'refused',
    'no course version %': 'gone',
    'only the author of this version, a reviewer assigned to it, or governance staff may record a technical check': 'notYours',
    'evidence for a check must be 2000 characters or fewer': 'evidence',
  },
  assess_content_change: {
    'sign in first': 'signedOut',
    'no course version %': 'gone',
    'only the author of this version, or governance staff, may classify what changed in it': 'notYours',
    // The form offers the six and the four, and locks the two fields of a material change.
    'a change is typographical, media_replacement, structural, content_minor, doctrinal or source_change; % is none of them': 'refused',
    'a risk is low, medium, high or critical; % is none of them': 'refused',
    'a % change is never low risk and always needs a fresh review': 'refused',
    'say whether this needs a fresh review': 'refused',
    'classify a change with the reason in writing': 'rationale',
    'the rationale must be 2000 characters or fewer': 'rationale',
    // The form offers only the other versions of this course.
    'a version did not change from itself': 'refused',
    'version % is not another version of the same course': 'refused',
  },
  // The recount raises nothing of its own: it answers a count, or a policy answers for it.
  refresh_review_requirements: {},
};

test('vpan. is written in every language the dashboard is', () => {
  assert.equal(KEYS.length, 101);
  assert.deepEqual(Object.keys(VPAN).sort(), [...LANGUAGES].sort());
  assert.equal(LANGUAGES.length, 27);
  for (const code of LANGUAGES) {
    const own = VPAN[code];
    assert.ok(own, code);
    assert.deepEqual(Object.keys(own).sort(), [...KEYS].sort(), code);
    for (const key of KEYS) {
      const value: string = own[key]!;
      assert.ok(value.trim() !== '' && value === value.trim() && !value.includes('  '), `${code} ${key}`);
      assert.equal(blanks(value), blanks(en[key]), `${code} ${key} changed its gaps`);
      assert.equal(CATALOGUES[code]?.[key], value, `${code} ${key} is served`);
      assert.notEqual(value, en[key], `${code} ${key} is the English sentence`);
      // Nothing a reader would have to look up: no name the database spells with an underscore, no identifier.
      assert.doesNotMatch(value, /[a-z]_[a-z]|[0-9a-f]{8}-[0-9a-f]{4}/u, `${code} ${key}`);
    }
    if (code.startsWith('zh')) assert.ok(!Object.values(own).join('').includes('您'), code);
    assert.equal(languageShownFor(code, 'vpan').code, code);
  }
  // A language held for review is shown the panels in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'vpan').code, 'en', code);
  // French puts a no-break space before a colon, a semicolon and a question mark; Thai has no full stop; Uzbek no apostrophe.
  for (const key of KEYS) {
    assert.doesNotMatch(VPAN.fr![key]!, /[^\u00a0][:;?]/u, `fr ${key}`);
    assert.doesNotMatch(VPAN.th![key]!, /\./u, `th ${key}`);
    assert.doesNotMatch(VPAN.uz![key]!, /['‘’`]/u, `uz ${key}`);
  }
  // A count follows a colon, in every language, so that no word has to agree with it.
  // ("Approvals: {have} of {need}" and "Checks passed: {passed} of {all}" are two figures in an
  // order each language chooses, so only their colon is held, not which figure follows it.)
  const counted = KEYS.filter((key) => /: \{[a-z]+\}/u.test(en[key]) && !/\{have\}|\{passed\}/u.test(en[key]));
  assert.deepEqual(counted.map((key) => key.slice('vpan.'.length)), [
    'needOpen', 'needBlocked', 'needUnstaffed', 'needSetAside', 'needCouldClose', 'nRecounted', 'chkAll',
  ]);
  for (const code of LANGUAGES) {
    for (const key of ['vpan.needApprovals', 'vpan.chkPassed'] as const) assert.match(VPAN[code]![key]!, /[:：]/u, `${code} ${key}`);
  }
  for (const code of LANGUAGES) {
    for (const key of counted) {
      const gaps = [...en[key].matchAll(/: \{([a-z]+)\}/gu)].map((m) => m[1]);
      for (const gap of gaps) assert.match(VPAN[code]![key]!, new RegExp(`[:：][\\s\\u00a0]*\\{${gap}\\}`, 'u'), `${code} ${key}`);
    }
  }
});

test('eleven sentences are what older parts already say, in every language', () => {
  const copies: [Key, Key][] = [
    ['vpan.scopeTechnical', 'rasg.scopeTechnical'],
    ['vpan.scopeScholarly', 'rasg.scopeScholarly'],
    ['vpan.requireScope', 'rasg.scope'],
    ['vpan.cancel', 'pcon.cancel'],
    ['vpan.working', 'rasg.working'],
    ['vpan.nRecorded', 'rreg.done'],
    ['vpan.eSignedOut', 'rasg.eSignedOut'],
    ['vpan.eRefused', 'guard.eRefused'],
    ['vpan.chkPassed', 'rasg.checks'],
    ['vpan.chkOther', 'review.ctOther'],
    ['vpan.chgVersion', 'rasg.version'],
  ];
  for (const [here, there] of copies) {
    assert.equal(typeof en[there], 'string', there);
    assert.equal(en[here], en[there], `${here} is not what ${there} says`);
    for (const code of LANGUAGES) {
      assert.equal(VPAN[code]![here], CATALOGUES[code]?.[there], `${code}: ${here} is not what ${there} says`);
    }
  }
});

test('every name the panels print has a sentence, and every sentence is asked for', () => {
  const said = en as Record<string, string>;
  for (const [names, keys] of [
    [SCOPES, SCOPE_KEY],
    [REQUIREMENT_STATUSES, REQUIREMENT_STATUS_KEY],
    [TECHNICAL_CHECK_TYPES, TECHNICAL_CHECK_KEY],
    [CHANGE_CLASSES, CHANGE_CLASS_KEY],
    [RISK_LEVELS, RISK_LEVEL_KEY],
    [PANEL_REFUSALS, PANEL_REFUSAL_KEY],
    [PANEL_NOTES, PANEL_NOTE_KEY],
  ] as [readonly string[], Record<string, string>][]) {
    assert.deepEqual(Object.keys(keys).sort(), [...names].sort());
    for (const name of names) assert.ok(said[keys[name]!], `${name} has no sentence`);
    assert.equal(new Set(Object.values(keys)).size, names.length, 'two names share a sentence');
  }
  // No key is written and then never read, and none is read that was never written.
  const asked = new Set([...LIB.matchAll(/'(vpan\.[A-Za-z]+)'/gu)].map((m) => m[1]));
  assert.deepEqual([...asked].sort(), [...KEYS].sort());
});

test('each sentence the five functions raise is read as what it means, and no pattern is left over', () => {
  const reached = new Set<PanelRefusal>();
  for (const [name, means] of Object.entries(MEANS)) {
    const sentences = raised(name);
    assert.deepEqual([...new Set(sentences.map((s) => s.sentence))].sort(), Object.keys(means).sort(), name);
    for (const { sentence, state } of sentences) {
      const read = panelRefusalOf({ message: sent(sentence), state });
      assert.deepEqual(read, { ok: false, code: means[sentence] }, `${name}: "${sentence}"`);
      reached.add(read.code);
    }
  }
  // The four functions an author can reach are in the migration that made them; the recount was made again later.
  assert.equal(lastBody('require_review').file, '20261221000100_review_requirements.sql');
  assert.match(lastBody('refresh_review_requirements').file, /^20261281168000_/u);

  // Every name that is read from a sentence is reached by a sentence the database really raises.
  assert.deepEqual(
    [...reached].sort(),
    ['count', 'evidence', 'gone', 'noSubject', 'notYours', 'rationale', 'reason', 'refused', 'signedOut', 'waivedByStaff'],
  );
  // `subject` is the form's own (nothing chosen), and `unsure` is no answer at all.
  assert.deepEqual(PANEL_REFUSALS.filter((name) => !reached.has(name)).sort(), ['subject', 'unsure']);
  // Each pattern in the reader matches at least one sentence above.
  const reader = LIB.slice(LIB.indexOf('export function panelRefusalOf'), LIB.indexOf('// What came of an action'));
  const patterns = [...reader.matchAll(/if \(\/((?:[^/\\\n]|\\.)+)\/u\.test\(text\)\)/gu)].map((m) => new RegExp(m[1]!, 'u'));
  assert.equal(patterns.length, 9);
  const everything = Object.keys(MEANS).flatMap((name) => raised(name).map((s) => sent(s.sentence)));
  for (const pattern of patterns) assert.ok(everything.some((sentence) => pattern.test(sentence)), `${pattern} matches nothing the database says`);

  // The lengths the forms allow are the lengths the database allows.
  assert.equal(WAIVER_REASON_MAX, 2000);
  assert.equal(CHECK_EVIDENCE_MAX, 2000);
  assert.equal(RATIONALE_MAX, 2000);
});

test('what is not a sentence of theirs is read by its state, and no state at all is nobody knowing', () => {
  // A policy or a missing grant: the caller may not.
  assert.deepEqual(panelRefusalOf({ message: 'new row violates row-level security policy for table "content_review_requirements"', state: '42501' }), { ok: false, code: 'notYours' });
  assert.deepEqual(panelRefusalOf({ message: 'permission denied for function refresh_review_requirements', state: '42501' }), { ok: false, code: 'notYours' });
  // The constraint itself, if a function ever let one through.
  assert.deepEqual(panelRefusalOf({ message: 'new row for relation "content_change_assessments" violates check constraint "cca_material_changes_are_risky"', state: '23514' }), { ok: false, code: 'refused' });
  // A session that ran out.
  assert.deepEqual(panelRefusalOf({ message: 'JWT expired', state: 'PGRST301' }), { ok: false, code: 'signedOut' });
  // Not an answer from the database: nobody can say whether it was recorded.
  for (const error of [null, undefined, {}, { message: 'fetch failed' }, { message: 'sign in first', state: '' }, { message: 'connection failure', state: '08006' }]) {
    assert.deepEqual(panelRefusalOf(error), { ok: false, code: 'unsure' });
  }
  // Their sentence said by something else (a longer sentence that only starts the same) is not taken for theirs.
  assert.deepEqual(panelRefusalOf({ message: 'sign in first, then try again', state: '23514' }), { ok: false, code: 'refused' });

  const status = Object.fromEntries(PANEL_REFUSALS.map((name) => [name, panelStatusOf(name)]));
  assert.deepEqual(status, {
    signedOut: 401, notYours: 403, waivedByStaff: 403, subject: 422, count: 422, noSubject: 404, gone: 404,
    reason: 422, evidence: 422, rationale: 422, refused: 422, unsure: 502,
  });
});

test('a reply is done only when it says so by name, and anything unreadable is nobody knowing', () => {
  for (const note of PANEL_NOTES) {
    assert.deepEqual(panelOutcomeOf(200, { ok: true, note }), { ok: true, note, met: 0, open: 0 });
  }
  assert.deepEqual(panelOutcomeOf(200, { ok: true, note: 'recounted', met: 2, open: 1 }), { ok: true, note: 'recounted', met: 2, open: 1 });
  // A count that is not a count is not printed as one.
  assert.deepEqual(panelOutcomeOf(200, { ok: true, note: 'recounted', met: '2', open: -1 }), { ok: true, note: 'recounted', met: 0, open: 0 });
  for (const code of PANEL_REFUSALS) {
    assert.deepEqual(panelOutcomeOf(panelStatusOf(code), { ok: false, code, message: 'whatever the route says in English' }), { ok: false, code });
  }
  const unsure = { ok: false, code: 'unsure' };
  // A 2xx that does not say it was done, or names nothing this file knows.
  assert.deepEqual(panelOutcomeOf(200, null), unsure);
  assert.deepEqual(panelOutcomeOf(200, {}), unsure);
  assert.deepEqual(panelOutcomeOf(200, { ok: true }), unsure);
  assert.deepEqual(panelOutcomeOf(200, { ok: true, note: 'published' }), unsure);
  assert.deepEqual(panelOutcomeOf(200, { ok: false, code: 'refused' }), unsure);
  assert.deepEqual(panelOutcomeOf(204, 'done'), unsure);
  // A refusal with no name, a gateway's page, a redirect to the sign-in page.
  assert.deepEqual(panelOutcomeOf(403, { ok: false, message: 'Only governance staff may waive a review.' }), unsure);
  assert.deepEqual(panelOutcomeOf(422, { ok: false, code: 'forbidden' }), unsure);
  assert.deepEqual(panelOutcomeOf(500, null), unsure);
  assert.deepEqual(panelOutcomeOf(502, '<html>Bad gateway</html>'), unsure);
  assert.deepEqual(panelOutcomeOf(403, { ok: true, code: 'notYours' }), unsure);
  assert.deepEqual(panelOutcomeOf(302, { ok: true, note: 'recorded' }), unsure);
});

test('the words a page hands the panels are whole, in its language and in its digits', () => {
  for (const code of ['en', 'ar', 'fa', 'bn', 'fr', 'th'] as const) {
    const t = translator(code);
    const n = (value: number) => formatNumber(code, value);
    const words = versionPanelWords(code, t, n);
    assert.equal(words.requirement.code, code);
    assert.equal(words.checks.code, code);

    // Nothing is missing and nothing is a key's name.
    const flat: [string, string][] = [];
    const walk = (at: string, value: unknown) => {
      if (typeof value === 'string') flat.push([at, value]);
      else for (const [k, v] of Object.entries(value as object)) walk(`${at}.${k}`, v);
    };
    walk('requirement', words.requirement);
    walk('checks', words.checks);
    for (const [at, value] of flat) {
      if (/\.(?:ledeAfter|waivedByBefore|waivedByAfter|ledeBefore)$/u.test(at)) continue;
      assert.ok(value.trim() !== '', `${code} ${at} is empty`);
      assert.doesNotMatch(value, /^vpan\./u, `${code} ${at} is a key`);
    }
    // The sentence around the setting's name, and around a person's name, is cut where the name goes.
    assert.equal(words.requirement.ledeBefore + '{setting}' + words.requirement.ledeAfter, t('vpan.needLede'));
    assert.equal(words.requirement.waivedByBefore + '{name}' + words.requirement.waivedByAfter, t('vpan.needWaivedBy'));
    assert.ok(words.requirement.ledeBefore !== '' && words.requirement.ledeAfter !== '', code);

    // The limits are filled in already, in the reader's digits; the gaps a row fills are left for the panel.
    assert.equal(blanks(words.requirement.refusals.count), '');
    assert.ok(words.requirement.refusals.count.includes(n(MAX_APPROVALS)), code);
    assert.ok(words.requirement.refusals.reason.includes(n(WAIVER_REASON_MAX)), code);
    assert.ok(words.checks.refusals.evidence.includes(n(CHECK_EVIDENCE_MAX)), code);
    assert.ok(words.checks.refusals.rationale.includes(n(RATIONALE_MAX)), code);
    assert.equal(blanks(words.requirement.open), 'count');
    assert.equal(blanks(words.requirement.approvals), 'have,need');
    assert.equal(blanks(words.requirement.notes.recounted), 'met,open');
    assert.equal(blanks(words.checks.passedOf), 'all,passed');
    assert.equal(blanks(words.checks.all), 'count');
    assert.equal(blanks(words.checks.version), 'number');
    // Every other word has no gap left for anybody to forget.
    const filledByThePanel = /\.(?:open|blocked|unstaffed|setAside|approvals|couldClose|recounted|passedOf|all|version)$/u;
    for (const [at, value] of flat) {
      if (!filledByThePanel.test(at)) assert.equal(blanks(value), '', `${code} ${at} keeps a gap`);
    }
  }
  assert.equal(formatNumber('fa', 2000) === formatNumber('en', 2000), false, 'the test compared nothing: Persian digits are the English ones');
  assert.equal(formatNumber('bn', 2000) === formatNumber('en', 2000), false, 'the test compared nothing: Bengali digits are the English ones');
  // The setting is named once, by the file that knows it, and never by a catalogue.
  assert.equal(MIN_APPROVALS_SETTING, 'governance.min_approvals');
  for (const code of LANGUAGES) assert.ok(!Object.values(VPAN[code]!).join(' ').includes('governance.'), code);
});

test('the panels run in the browser and are handed everything they say', () => {
  for (const [name, source] of [['requirement panel', REQUIREMENT_PANEL], ['checks panel', CHECKS_PANEL]] as const) {
    assert.match(source, /^'use client';/u, name);
    const bare = strip(source);
    // No catalogue and no translator: a client file that imports one sends every sentence to the browser.
    assert.doesNotMatch(bare, /@\/lib\/i18n(?:'|\/index|\/messages)|translator|useT\(|vpan\./u, name);
    assert.match(bare, /from '@\/lib\/i18n\/format'/u, name);
    // What came back is read by name, and a request that could not be made is nobody knowing.
    assert.match(bare, /panelOutcomeOf\(res\.status, await res\.json\(\)\.catch\(\(\) => null\)\)/u, name);
    assert.match(bare, /catch \{\s+outcome = \{ ok: false, code: 'unsure' \};/u, name);
    // A refusal is the reader's sentence for its name, never what the route wrote.
    assert.match(bare, /words\.refusals\[[a-zA-Z.]+\]/u, name);
    assert.doesNotMatch(bare, /\.message\b/u, name);
    // No English of its own: every text between tags is a word it was handed, or somebody's own words.
    const text = [...bare.matchAll(/>\s*([A-Z][a-z]+(?: [a-z]+)+[.:]?)\s*</gu)].map((m) => m[1]);
    assert.deepEqual(text, [], name);
    assert.doesNotMatch(bare, /(?:placeholder|aria-label|title)="[A-Za-z]/u, name);
  }
  // Somebody's own words keep their own direction.
  assert.match(REQUIREMENT_PANEL, /dir="auto"/u);
  assert.match(CHECKS_PANEL, /dir="auto"/u);
  // The setting's name is Latin letters in every language, and is set apart from the sentence around it.
  assert.match(strip(REQUIREMENT_PANEL), /\{words\.ledeBefore\}<code dir="ltr">\{MIN_APPROVALS_SETTING\}<\/code>\{words\.ledeAfter\}/u);
});

test('the route answers by name and keeps the database’s sentence to the log', () => {
  const bare = strip(ROUTE);
  // The route's English is for the log and for a caller that is not one of the panels.
  assert.match(bare, /const SAID: Record<PanelRefusal, string> = \{/u);
  assert.match(bare, /function fail\(failure: PanelFailure, message = SAID\[failure\.code\], status = panelStatusOf\(failure\.code\)\) \{\s+return NextResponse\.json\(\{ ok: false, code: failure\.code, message \}, \{ status \}\);/u);
  assert.match(bare, /function done\(note: PanelNote, counts: \{ met\?: number; open\?: number \} = \{\}\) \{\s+return NextResponse\.json\(\{ ok: true, note, \.\.\.counts \}\);/u);
  // Nothing the database or a thrown error said is put in a reply.
  assert.doesNotMatch(bare, /error\.message|\.message\b/u);
  // Every reply is one of those two.
  assert.equal([...bare.matchAll(/NextResponse\.json\(/gu)].length, 2);
  // Whoever is not signed in is told so by name, before anything is read.
  assert.match(bare, /if \(!user\) return fail\(\{ ok: false, code: 'signedOut' \}\);/u);
  // Waiving is asked of the database's own role check, and refused by name.
  assert.match(bare, /has_role/u);
  assert.match(bare, /return fail\(\{ ok: false, code: 'notYours' \}\)/u);

  // The mutations hand on a name: the sentence is logged only when the name does not already say it.
  const mutations = strip(MUTATIONS);
  assert.match(mutations, /panelRefusalOf\(\{ message: error\.message, state: error\.code \}\)/u);
  assert.match(mutations, /if \(failure\.code === 'refused' \|\| failure\.code === 'unsure'\) \{\s+console\.error\(/u);
  assert.doesNotMatch(mutations, /message: error\.message \}|message: `/u);
});

test('the three pages hand the panels their words, and none says they are English', () => {
  for (const [path, language] of [
    ['../app/admin/reviews/page.tsx', /versionPanelWords\(shown\.code, t, n\)/u],
    ['../app/review/[assignmentId]/page.tsx', /versionPanelWords\(shown\.code, t, n\)/u],
    // In the reader's language since 2026-11-30, as the page around them is. The panels have a part of the
    // catalogue of their own, so the page asks which language that part is shown in and frames them in it.
    ['../app/teach/[courseId]/page.tsx', /versionPanelWords\(panel\.code, translator\(panel\.code\), \(value\) => formatNumber\(panel\.code, value\)\)/u],
  ] as const) {
    const whole = strip(read(path));
    // The teacher's page still has a block that is English (the import, the quiz drafts and the assessments), marked as
    // English and announced by `tcrs.english`. The panels are below it and not inside it.
    const teacher = path === '../app/teach/[courseId]/page.tsx';
    const page = teacher ? whole.slice(whole.indexOf('<section className="tcrs-section" data-tcrs-section="before">')) : whole;
    if (teacher) {
      assert.ok(page.length > 0 && page.length < whole.length, path);
      assert.match(whole, /const panel = languageShownFor\(locale, 'vpan'\);/u);
      assert.match(page, /<div \{\.\.\.panelFrame\}>\s+<RequirementPanel/u);
    }
    assert.match(whole, language, path);
    assert.match(page, /<RequirementPanel[^>]*words=\{panelWords\.requirement\}\s*\/>/u, path);
    assert.match(page, /<VersionChecks\s[\s\S]{0,600}?words=\{panelWords\.checks\}\s*\/>/u, path);
    assert.match(page, /unstaffedRequirements=\{[a-zA-Z]+\.unstaffedRequirements\}/u, path);
    assert.match(page, /recountFailed=\{[a-zA-Z]+\.recountFailed\}/u, path);
    assert.doesNotMatch(page, /blockedBecause|recountError|\.english'|lang="en"/u, path);
  }
  assert.equal(Object.hasOwn(en, 'rasg.english'), false);
  assert.equal(Object.hasOwn(en, 'ra.english'), false);
});
