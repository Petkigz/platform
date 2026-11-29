import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { LOCALES, formatNumber, languageShownFor, translator } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { PCON } from './i18n/messages/pcon.ts';
import {
  PANEL_DESK_REFUSAL_KEY,
  PANEL_NAME_MIN,
  PANEL_QUORUM_MAX,
  PANEL_QUORUM_MIN,
  PANEL_REASON_MIN,
  PANEL_SUMMARY_MIN,
} from './panels.ts';

// The staff page for scholarly panels (`/admin/panels`), put into the reader's language on 2026-11-29.

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const LANGUAGES = LOCALES.map((l) => l.code).filter((code) => code !== 'en' && !Object.hasOwn(HELD_FOR_REVIEW, code));
const blanks = (text: string) => [...text.matchAll(/\{([a-zA-Z]+)\}/gu)].map((m) => m[1]).sort().join(',');
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/^\s*\/\/.*$/gmu, '');

const PAGE = read('../app/admin/panels/page.tsx');
const DESK = read('../app/admin/panels/panel-console.tsx');
const LIB = read('./panels.ts');
const KEYS = (Object.keys(en) as (keyof typeof en)[]).filter((key) => key.startsWith('pcon.'));
type Key = keyof typeof en;
// A word that is also the English one: "Administration" in French, "Draft" in Filipino.
const SAME_AS_ENGLISH = ['fr pcon.eyebrow', 'fil pcon.vDraft'];

test('pcon. is written in every language the dashboard is', () => {
  assert.equal(KEYS.length, 99);
  assert.deepEqual(Object.keys(PCON).sort(), [...LANGUAGES].sort());
  for (const code of LANGUAGES) {
    const own = PCON[code];
    assert.ok(own, code);
    assert.deepEqual(Object.keys(own).sort(), [...KEYS].sort(), code);
    for (const key of KEYS) {
      const value: string = own[key]!;
      assert.ok(value.trim() !== '' && value === value.trim(), `${code} ${key}`);
      assert.equal(blanks(value), blanks(en[key]), `${code} ${key} changed its gaps`);
      assert.equal(CATALOGUES[code]?.[key], value, `${code} ${key} is served`);
      if (!SAME_AS_ENGLISH.includes(`${code} ${key}`)) assert.notEqual(value, en[key], `${code} ${key} is the English sentence`);
      // Nothing a member of staff would have to look up: no key of a control, no name the database gives a refusal.
      assert.doesNotMatch(value, /governance\.|panel:|panel_required|[a-z]_[a-z]/u, `${code} ${key}`);
    }
    if (code.startsWith('zh')) assert.ok(!Object.values(own).join('').includes('您'), code);
    assert.equal(languageShownFor(code, 'pcon').code, code);
  }
  // A language held for review is shown the page in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'pcon').code, 'en', code);
  // French puts a no-break space before a colon, a semicolon and a question mark; Thai has no full stop.
  for (const key of KEYS) {
    assert.doesNotMatch(PCON.fr![key]!, /[^\u00a0][:;?]/u, `fr ${key}`);
    assert.doesNotMatch(PCON.th![key]!, /\./u, `th ${key}`);
    assert.doesNotMatch(PCON.uz![key]!, /['‘’`]/u, `uz ${key}`);
  }
});

test('one thing has one name, here and on the pages beside this one', () => {
  // The sentence here, and the older one it is a copy of.
  const copies: [Key, Key][] = [
    ['pcon.eyebrow', 'staff.eyebrow'],
    ['pcon.title', 'staff.lPanels'],
    ['pcon.controls', 'staff.lControls'],
    ['pcon.register', 'staff.lReviewers'],
    ['pcon.working', 'auth.working'],
    ['pcon.cancel', 'action.cancel'],
    ['pcon.sConvened', 'panel.convened'],
    ['pcon.sNotConvened', 'panel.notConvened'],
    ['pcon.sDissolved', 'panel.dissolved'],
    ['pcon.quorum', 'panel.quorum'],
    ['pcon.rChair', 'panel.chair'],
    ['pcon.rMember', 'panel.member'],
    ['pcon.version', 'panel.version'],
    ['pcon.vDraft', 'teach.stDraft'],
    ['pcon.vPublished', 'teach.published'],
    ['pcon.vRetired', 'teach.stRetired'],
    ['pcon.vRejected', 'review.decRejected'],
    ['pcon.csApproved', 'panel.outcomeApproved'],
    ['pcon.csRejected', 'panel.outcomeRejected'],
    ['pcon.csWithdrawn', 'panel.outcomeWithdrawn'],
    ['pcon.qMet', 'panel.quorumMet'],
    ['pcon.qWaiting', 'panel.quorumWaiting'],
    ['pcon.tally', 'panel.tally'],
    ['pcon.eSignedOut', 'iadm.eSignedOut'],
    ['pcon.eDecided', 'panel.alreadyDecided'],
    ['pcon.eRefused', 'iadm.eRefused'],
    ['pcon.eUnsure', 'iadm.eUnsure'],
  ];
  assert.equal(copies.length, 27);
  for (const [here, there] of copies) assert.equal(en[here], en[there], `${here} is not what ${there} says`);
  const apart: string[][] = [
    ['sConvened', 'sNotConvened', 'sDissolved'],
    ['rChair', 'rMember'],
    ['mSteppedDown', 'mRemoved'],
    ['vDraft', 'vSubmitted', 'vApproved', 'vPublished', 'vRetired', 'vRejected'],
    ['csOpen', 'csApproved', 'csRejected', 'csWithdrawn'],
    // "Approved" of a case and "approved, not published" of a version are two things.
    ['vApproved', 'csApproved'],
    ['qMet', 'qWaiting'],
    ['required', 'notRequired'],
    ['cPanels', 'cConvened', 'cWaiting', 'quorum', 'seated'],
    // Every button says a different thing, and every "done" too.
    ['oDo', 'seatDo', 'rmOpen', 'convene', 'adjourn', 'dissolve', 'dOpen', 'ocDo', 'cancel'],
    ['oDone', 'seatDone', 'rmDone', 'conveneDone', 'adjournDone', 'dissolveDone', 'dDone', 'ocDone'],
    Object.values(PANEL_DESK_REFUSAL_KEY).map((key) => key.slice('pcon.'.length)),
  ];
  for (const code of LANGUAGES) {
    const all = CATALOGUES[code]!;
    for (const [here, there] of copies) assert.equal(all[here], all[there], `${code}: ${here} is not what ${there} says`);
    for (const set of apart) {
      const said = set.map((key) => all[`pcon.${key}` as Key]!);
      assert.equal(new Set(said).size, said.length, `${code}: ${said.filter((text, i) => said.indexOf(text) !== i).join(' | ')}`);
    }
    // "It was not done" and "nobody can say" are two sentences, and both differ from "you are signed out".
    assert.notEqual(all['pcon.eRefused'], all['pcon.eUnsure'], code);
  }
});

test('the page says everything from the catalogue and nothing the database wrote', () => {
  const page = strip(PAGE);
  const desk = strip(DESK);
  const lib = strip(LIB);
  // Every key is said: by the page, or through the names in `panels.ts`.
  for (const key of KEYS) assert.ok(page.includes(`'${key}'`) || lib.includes(`'${key}'`), `${key} is said nowhere`);
  // No sentence is typed, in the page or in a control.
  for (const [name, source] of [['page', page], ['desk', desk]] as const) {
    assert.doesNotMatch(source, />\s*[A-Z][a-z]+ [a-z]+[^<{]*</u, `a sentence is written in the ${name}`);
    assert.doesNotMatch(source, /(?:placeholder|aria-label|title)="[A-Z]/u, name);
    assert.doesNotMatch(source, /&rsquo;|&mdash;| — | · \{'/u, name);
    assert.doesNotMatch(source, /describePanelError|panelStatusLabel|panelMemberRole|quorumSentence|tallySentence|versionLabel|outcomeProblem\(/u, name);
  }
  for (const typed of ['Scholarly panels', 'Open a panel', 'Seat somebody', 'Remove', 'Convene the panel', 'Close the panel', 'Dissolve', 'Cases', 'Record the decision', 'governance.panel_required', 'Fiqh judgements panel']) {
    assert.ok(!page.includes(`>${typed}`) && !desk.includes(`>${typed}`) && !desk.includes(`'${typed}`) && !desk.includes(`"${typed}`), `"${typed}" is still typed`);
  }
  // `panels.ts` makes no sentence any more.
  assert.doesNotMatch(lib, /return '[A-Z][a-z]+ [a-z]/u);
  assert.doesNotMatch(lib, /export function (?:describePanelError|panelStatusLabel|panelMemberRole|voteLabel|quorumSentence|tallySentence|versionLabel|outcomeProblem)\(/u);

  // The frame, the reader's digits, the title.
  assert.match(page, /languageShownFor\(locale, 'pcon'\)/u);
  assert.match(page, /const frame = shown\.code !== locale \? \{ lang: shown\.code, dir: shown\.dir \} : \{\};/u);
  assert.equal(page.match(/<div className="container section pcon-page" \{\.\.\.frame\}>/gu)?.length, 2);
  assert.match(page, /return \{ title: translator\(shown\.code\)\('pcon\.title'\) \};/u);
  // Every number goes through the reader's digits, and so does every limit.
  const filled = [...page.matchAll(/, \{ ([a-z]+: [^}]+) \}\)/gu)].flatMap((m) => m[1]!.split(/, (?=[a-z]+: )/u));
  assert.equal(filled.length, 12);
  for (const pair of filled) assert.match(pair, /^[a-z]+: n\(/u, pair);
  for (const limit of ['n(PANEL_NAME_MIN)', 'n(PANEL_QUORUM_MIN)', 'n(PANEL_QUORUM_MAX)', 'n(PANEL_REASON_MIN)', 'n(PANEL_SUMMARY_MIN)']) assert.ok(page.includes(limit), limit);
  // (A number handed to a control as a property is not a number drawn.)
  assert.doesNotMatch(page, /(?<!=)\{(?:panel\.quorum|panel\.activeMembers|row\.versionNumber|row\.tally\.[a-z]+|register\.counts\.[a-zA-Z]+)\}/u);

  // What somebody typed sets its own direction.
  assert.match(page, /<h2 dir="auto">\{panel\.name\}<\/h2>/u);
  assert.match(page, /<p className="muted" dir="auto">\{panel\.description\}<\/p>/u);
  // Inside a <span>: the dot between two facts is drawn by the fact, and a bare <bdi> of the other direction drew it on its far side.
  assert.match(page, /<span><bdi>\{panel\.subject\}<\/bdi><\/span>/u);
  assert.doesNotMatch(page, /<\/span>\s*<bdi>|\? <bdi>/u);
  assert.match(page, /<bdi>\{member\.name\}<\/bdi>/u);
  assert.match(page, /<h4 dir="auto">\{row\.courseTitle\}<\/h4>/u);
  assert.match(page, /<p dir="auto">\{row\.outcomeSummary\}<\/p>/u);
  // A title inside a line to choose from is isolated, because an <option> holds no markup.
  assert.match(page, /const isolated = \(text: string\) => `\\u2068\$\{text\}\\u2069`;/u);
  assert.match(page, /\$\{isolated\(row\.courseTitle\)\}/u);

  // A register that could not be read is said to be unread, not thrown; staff the database turns away are sent back.
  assert.doesNotMatch(page, /throw new Error/u);
  assert.match(page, /role="alert" data-pcon-state="unread">\{t\('pcon\.unread'\)\}/u);
  assert.match(page, /if \(registerResult\.error\?\.message\?\.includes\('panel:not_allowed'\)\) redirect\('\/admin'\);/u);
  // The database's sentence goes to the log and nowhere else.
  assert.equal(page.match(/\.error\.message/gu)?.length, 2);
  for (const line of page.split('\n').filter((l) => l.includes('.error.message'))) assert.match(line, /console\.error\(/u, line);

  // A word the database sends reaches the page only through a name this page knows.
  assert.doesNotMatch(page, /\{member\.status\}|\{row\.status\}|\{panel\.status\}|\{row\.versionStatus\}|\{member\.memberRole\}/u);
  for (const through of ['panelDeskStatusKey(status)', 'panelDeskSeatKey(member.memberRole)', 'panelLeftKey(member.status)', 'panelCaseKey(row.status)', 'panelVersionKey(row.versionStatus)']) {
    assert.ok(page.includes(through), through);
  }
  // No button the database is known to refuse: the sentence that says why stands there instead.
  assert.match(page, /status === 'inactive' && !enough && \(\s*<p className="muted pcon-small" data-pcon-why="not-enough">\{t\('pcon\.eNotEnough'\)\}/u);
  assert.match(page, /live && waiting && \(\s*<p className="muted pcon-small" data-pcon-why="open-cases">\{t\('pcon\.eOpenCases'\)\}/u);
  assert.match(page, /canConvene=\{enough\} canDissolve=\{!waiting\}/u);
  assert.match(page, /canDecide=\{waits && status === 'active' && met\}/u);
  // Only the owner is handed the owner's controls.
  for (const control of ['<OpenPanel ', '<MemberRemoval ', '<SeatMember ', '<PanelState ']) {
    const at = page.indexOf(control);
    assert.ok(at > 0, control);
    assert.match(page.slice(Math.max(0, at - 80), at), /isOwner &&[^<]*$/u, control);
  }
});

test('a control is handed its words, asks once, and prints nothing the database said', () => {
  const desk = strip(DESK);
  assert.match(DESK, /^'use client';/u);
  assert.doesNotMatch(desk, /@\/lib\/i18n|useT\(/u);
  // What the database answered is told by its name; its text is never read here.
  assert.doesNotMatch(desk, /\.message|\.hint|\.details/u);
  assert.match(desk, /if \(error\) refusal = panelDeskRefusalOf\(error\);/u);
  assert.match(desk, /catch \{\s*refusal = 'unsure';/u);
  assert.match(desk, /setAbout\(refusal \? \{ tone: 'error', text: words!\.refusals\[refusal\] \} : \{ tone: 'done', text: done \}\);/u);
  // A second press while the first is out is dropped, and the page is read again after any answer.
  assert.match(desk, /if \(inFlight\.current\) return false;\s*inFlight\.current = true;/u);
  assert.match(desk, /setAbout\([^\n]+\);\s*router\.refresh\(\);\s*return refusal === null;/u);
  // The one place the database is asked from.
  assert.equal(desk.match(/createClient\(\)/gu)?.length, 1);
  assert.equal(desk.match(/supabase\.rpc\('/gu)?.length, 7);
  for (const fn of ['open_panel', 'add_panel_member', 'remove_panel_member', 'set_panel_status', 'decide_panel_case', 'open_panel_case']) {
    assert.ok(desk.includes(`supabase.rpc('${fn}'`), fn);
  }
  // No quorum is suggested, no outcome is chosen beforehand, and no reason is written for the owner.
  assert.match(desk, /useState\(\{ name: '', what: '', subject: '', quorum: '' \}\)/u);
  assert.match(desk, /useState<PanelDeskOutcome \| ''>\(''\)/u);
  assert.doesNotMatch(desk, /Dissolved from the panel console/u);
  assert.match(desk, /p_status: 'dissolved',\s*p_reason: reason\.trim\(\),/u);
  // The quorum is read in whatever digits it was typed in.
  assert.match(desk, /const digits = readDigits\(draft\.quorum\);/u);
  assert.doesNotMatch(desk, /type="number"/u);
  // What is said is said to a screen reader as well.
  assert.match(desk, /role=\{about\.tone === 'error' \? 'alert' : 'status'\}/u);
  // What somebody types sets its own direction.
  assert.equal(desk.match(/dir="auto"/gu)?.length, 5);
});

test('every limit a sentence states is the one the control holds, in the reader’s digits', () => {
  assert.deepEqual([PANEL_NAME_MIN, PANEL_QUORUM_MIN, PANEL_QUORUM_MAX, PANEL_REASON_MIN, PANEL_SUMMARY_MIN], [3, 1, 25, 3, 10]);
  // The database's own limits, read from the migration that holds them.
  const sql = read('../../../supabase/migrations/20261281001600_panels_workflow.sql');
  assert.match(sql, /length\(v_name\) < 3/u);
  assert.match(sql, /p_quorum_size < 1 or p_quorum_size > 25/u);
  assert.match(sql, /length\(v_summary\) < 10/u);
  assert.match(sql, /length\(v_reason\) < 3/u);
  for (const code of ['ar', 'fa', 'hi', 'bn', 'ta', 'th', 'ne'] as const) {
    const t = translator(code);
    const said = t('pcon.eQuorum', { min: formatNumber(code, PANEL_QUORUM_MIN), max: formatNumber(code, PANEL_QUORUM_MAX) });
    assert.ok(said.includes(formatNumber(code, 25)), `${code}: ${said}`);
    assert.doesNotMatch(said, /\{|\}/u, code);
  }
  // Arabic is shown Latin digits by this site; Persian, Bengali and Nepali their own.
  assert.equal(translator('ar')('pcon.eName', { min: formatNumber('ar', PANEL_NAME_MIN) }).includes('3'), true);
  assert.equal(translator('fa')('pcon.eSummary', { min: formatNumber('fa', PANEL_SUMMARY_MIN) }).includes('۱۰'), true);
  assert.equal(translator('bn')('pcon.eReason', { min: formatNumber('bn', PANEL_REASON_MIN) }).includes('৩'), true);
  assert.equal(translator('ne')('pcon.eQuorum', { min: formatNumber('ne', PANEL_QUORUM_MIN), max: formatNumber('ne', PANEL_QUORUM_MAX) }).includes('२५'), true);
});
