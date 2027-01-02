import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

import { LOCALES, formatNumber, languageShownFor, translator } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { APAY } from './i18n/messages/apay.ts';
import {
  DESK_LISTED,
  DESK_NOTES,
  DESK_NOTE_KEY,
  DESK_REFUSALS,
  DESK_REFUSAL_KEY,
  DESK_STATES,
  DESK_STATE_KEY,
  FAILED_MAX,
  FAILED_MIN,
  HOLD_MAX,
  HOLD_MIN,
  SENT_MAX,
  SENT_MIN,
  WHY_MAX,
  checkCancelled,
  checkFailed,
  checkPaid,
  checkPolicy,
  compareMinor,
  deskOutcomeOf,
  deskRefusalOf,
  deskStateOf,
  deskStatusOf,
  deskWords,
  isWaiting,
  readDesk,
  readOwed,
  standingOf,
} from './payout-desk.ts';
import type { DeskRefusal } from './payout-desk.ts';

// ---------------------------------------------------------------------------
// Finance's payout desk (`/admin/payouts`, its scripts and the route
// `/api/admin/payouts`), put into the reader's language on 2026-11-30. What
// is worth holding still:
//
//   * a refusal is a name, chosen from what the four functions really raise,
//     and the database's sentence goes no further than the log
//   * an answer nobody could read is never called a refusal, and never done:
//     a payment may have been recorded as sent
//   * what the two reads answer is read field by field; a row that is not
//     what it should be unreads the whole list rather than leaving it out of
//     a list money is paid from; an amount is never a `Number`
//   * the page offers no payment of an amount it cannot name
//   * the scripts run in the browser and are handed their words: no
//     catalogue is sent with them
//   * every sentence that carries an amount, a day or somebody's words ends
//     with it, because the page cuts the sentence where the gap is
//
// None of this is the database: who is finance, what is payable and the
// trigger that keeps one earning to one payout are tried in `supabase/tests/`.
// ---------------------------------------------------------------------------

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/^\s*\/\/.*$/gmu, '');
const blanks = (text: string) => [...text.matchAll(/\{([a-zA-Z]+)\}/gu)].map((m) => m[1]).sort().join(',');

const MIGRATIONS = new URL('../../../supabase/migrations/', import.meta.url);
const LIB = read('./payout-desk.ts');
const MUTATIONS = read('./payouts.ts');
const ROUTE = read('../app/api/admin/payouts/route.ts');
const SCRIPTS = read('../app/admin/payouts/payout-desk.tsx');
const PAGE = read('../app/admin/payouts/page.tsx');

type Key = keyof typeof en;
const KEYS = (Object.keys(en) as Key[]).filter((key) => key.startsWith('apay.'));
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
  invalid_parameter_value: '22023',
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
const sent = (sentence: string) => sentence.replace(/%/gu, 'completed');

// What each sentence means to finance at the desk. A sentence the migrations
// raise and this table lacks fails the test; so does a sentence here that no
// function raises any more.
const MEANS: Record<string, Record<string, DeskRefusal>> = {
  complete_instructor_payout: {
    'sign in to record a payout': 'signedOut',
    'only a finance admin or platform admin may record a payout': 'notStaff',
    'a payout needs the provider that sent it and the reference it was sent under, or it cannot be checked later': 'provider',
    'that payout does not exist': 'gone',
    'a payout that is already % cannot be completed': 'notWaiting',
    'nothing is payable on this request any more; cancel it and let the teacher ask again': 'nothing',
  },
  fail_instructor_payout: {
    'sign in to record a failed payout': 'signedOut',
    'only a finance admin or platform admin may record a failed payout': 'notStaff',
    'say why the payout failed; the teacher will read it': 'reason',
    'that payout does not exist': 'gone',
    'a payout that is already % cannot be marked failed': 'notWaiting',
  },
  cancel_instructor_payout: {
    'sign in to cancel a payout': 'signedOut',
    'that payout does not exist': 'gone',
    // Asked by somebody who neither made the request nor is staff: at this desk, that is "not staff".
    'that payout is not yours': 'notStaff',
    'a payout that is already % cannot be cancelled here': 'notWaiting',
  },
  set_payout_policy: {
    'sign in to change the payout policy': 'signedOut',
    'only a finance admin or platform admin may change the payout policy': 'notStaff',
    'the refund hold must be between 0 and 365 days': 'days',
    'a written reason is required to change the payout policy': 'why',
    // Nothing a person at the page can put right, and nothing was saved.
    'the payout hold setting is missing or is not an integer setting': 'refused',
  },
};

test('apay. is written in every language the dashboard is', () => {
  assert.equal(KEYS.length, 93);
  assert.deepEqual(Object.keys(APAY).sort(), [...LANGUAGES].sort());
  assert.equal(LANGUAGES.length, 27);
  for (const code of LANGUAGES) {
    const own = APAY[code];
    assert.ok(own, code);
    assert.deepEqual(Object.keys(own).sort(), [...KEYS].sort(), code);
    for (const key of KEYS) {
      const value: string = own[key]!;
      assert.ok(value.trim() !== '' && value === value.trim() && !value.includes('  '), `${code} ${key}`);
      assert.equal(blanks(value), blanks(en[key]), `${code} ${key} changed its gaps`);
      assert.equal(CATALOGUES[code]?.[key], value, `${code} ${key} is served`);
      // French writes "Administration" as English does; nothing else is the English sentence.
      if (!(code === 'fr' && key === 'apay.eyebrow')) assert.notEqual(value, en[key], `${code} ${key} is the English sentence`);
      // Nothing a reader would have to look up: no name the database spells with an underscore, no identifier,
      // and no straight apostrophe, which no language here writes.
      assert.doesNotMatch(value, /[a-z]_[a-z]|[0-9a-f]{8}-[0-9a-f]{4}|['`]/u, `${code} ${key}`);
    }
    if (code.startsWith('zh')) assert.ok(!Object.values(own).join('').includes('您'), code);
    assert.equal(languageShownFor(code, 'apay').code, code);
  }
  // A language held for review is shown the desk in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'apay').code, 'en', code);
  // French puts a no-break space before a colon, a semicolon and a question mark; Thai has no full stop; Uzbek no apostrophe.
  for (const key of KEYS) {
    assert.doesNotMatch(APAY.fr![key]!, /[^\u00a0][:;?]/u, `fr ${key}`);
    assert.doesNotMatch(APAY.th![key]!, /\./u, `th ${key}`);
    assert.doesNotMatch(APAY.uz![key]!, /['‘’`]/u, `uz ${key}`);
  }
});

test('a sentence that carries a figure or somebody\'s words ends with it, in every language', () => {
  // `Ending`, `Amount` and the scripts print the words up to the gap and then the value: whatever a language put
  // after the gap would be cut off, and a word before it that had to agree with a number would be wrong.
  const ending = KEYS.filter((key) => /: \{[a-z]+\}$/u.test(en[key]));
  assert.deepEqual(ending.map((key) => key.slice('apay.'.length)), [
    'waiting', 'hold', 'latest', 'owed', 'owedNow', 'owedHeld', 'owedTeachers', 'owedAsked', 'owedPaid', 'owedReversed',
    'total', 'totalAsOf', 'totalMissing', 'asked', 'askedOn', 'owesToday', 'sendTo', 'payConfirm', 'sentBy',
    'underReference', 'paidOn', 'cancelledOn', 'why', 'nPaidAmount', 'nPaidCount', 'nPolicy',
  ]);
  for (const key of ending) {
    const gap = /\{([a-z]+)\}$/u.exec(en[key])![1];
    for (const code of LANGUAGES) {
      assert.match(APAY[code]![key]!, new RegExp(`[:：][\\s\\u00a0]?\\{${gap}\\}$`, 'u'), `${code} ${key}`);
    }
  }
  // The only gaps anywhere else are limits, which the translator fills before anything reaches the browser.
  const elsewhere = KEYS.filter((key) => blanks(en[key]) !== '' && !ending.includes(key));
  assert.deepEqual(elsewhere, ['apay.daysHint', 'apay.eProvider', 'apay.eReason', 'apay.eDays', 'apay.eWhy']);
  assert.deepEqual(elsewhere.map((key) => blanks(en[key])), ['max,min', 'max,min', 'max,min', 'max,min', 'max']);

  // Every sentence the page hands to `Ending` or `Amount` is one of those.
  const cut = new Set<string>();
  for (const m of strip(PAGE).matchAll(/<(?:Ending|Amount) words=\{t\('(apay\.[A-Za-z]+)'\)\}/gu)) cut.add(m[1]!);
  assert.ok(cut.size >= 16, `only ${cut.size} sentences are cut at their gap`);
  for (const key of cut) assert.ok(ending.includes(key as Key), `${key} is cut at its gap and does not end with it`);
  // The two the scripts cut themselves are among them too.
  const scripts = strip(SCRIPTS);
  assert.deepEqual([...scripts.matchAll(/lead\(words\.([a-zA-Z]+), 'amount'\)/gu)].map((m) => m[1]).sort(), ['paidAmount', 'payConfirm']);
  assert.match(LIB, /payConfirm: t\('apay\.payConfirm'\),/u);
  assert.match(LIB, /paidAmount: t\('apay\.nPaidAmount'\),/u);
  // And every other one is filled whole, with a count in the reader's digits.
  for (const key of ['apay.hold', 'apay.latest', 'apay.waiting', 'apay.owedTeachers'] as const) {
    assert.match(PAGE, new RegExp(`t\\('${key.replace('.', '\\.')}', \\{ count: n\\(`, 'u'), key);
  }
  assert.match(scripts, /fill\(words\.paidCount, \{ count: formatNumber\(words\.code as LocaleCode, done\.entries\) \}\)/u);
  assert.match(scripts, /fill\(words\.notes\.policy, \{ count: n\(saved\) \}\)/u);
  assert.match(scripts, /fill\(words\.holdNow, \{ count: n\(days\) \}\)/u);
});

test('twenty-seven sentences are what older parts already say, in every language', () => {
  const copies: [Key, Key][] = [
    ['apay.eyebrow', 'rasg.eyebrow'], ['apay.title', 'staff.lPayouts'], ['apay.hold', 'tmon.payHold'],
    ['apay.amountUnread', 'tmon.amountUnread'], ['apay.stOther', 'tmon.stOther'], ['apay.latest', 'tmon.latest'],
    ['apay.working', 'tmon.working'], ['apay.owedHeld', 'tmon.payHeld'], ['apay.owedReversed', 'tmon.earnReversed'],
    ['apay.totalRate', 'staff.lRates'], ['apay.askedOn', 'tmon.payAsked'], ['apay.sendTo', 'tmon.reqTo'],
    ['apay.cancel', 'tmon.cancel'], ['apay.psProcessing', 'tmon.psProcessing'], ['apay.psCompleted', 'tmon.paid'],
    ['apay.psFailed', 'tmon.psFailed'], ['apay.psCancelled', 'tmon.psCancelled'], ['apay.underReference', 'tmon.reqReference'],
    ['apay.paidOn', 'tmon.reqPaidOn'], ['apay.cancelledOn', 'tmon.reqCancelledOn'], ['apay.why', 'tmon.reqWhy'],
    ['apay.nPaidCount', 'tmon.reqCount'], ['apay.eSignedOut', 'tmon.eSignedOut'], ['apay.eGone', 'tmon.eGone'],
    ['apay.eRefused', 'tmon.eRefused'], ['apay.toReport', 'staff.lMoneyReport'], ['apay.toRefunds', 'staff.lRefunds'],
  ];
  assert.equal(copies.length, 27);
  for (const [here, there] of copies) {
    assert.equal(typeof en[there], 'string', there);
    assert.equal(en[here], en[there], `${here} is not what ${there} says`);
    for (const code of LANGUAGES) {
      assert.equal(APAY[code]![here], CATALOGUES[code]?.[there], `${code}: ${here} is not what ${there} says`);
    }
  }
  // "Waiting to be sent" is not the teacher's "Waiting for finance": the same state, read from the other side.
  assert.notEqual(en['apay.psScheduled'], en['tmon.psScheduled']);
  for (const code of LANGUAGES) assert.notEqual(APAY[code]!['apay.psScheduled'], CATALOGUES[code]?.['tmon.psScheduled'], code);
});

test('every state and every name has a sentence, and every sentence is asked for', () => {
  const said = en as Record<string, string>;
  for (const [names, keys] of [
    [[...DESK_STATES, 'other'], DESK_STATE_KEY],
    [DESK_REFUSALS, DESK_REFUSAL_KEY],
    [DESK_NOTES, DESK_NOTE_KEY],
  ] as [readonly string[], Record<string, string>][]) {
    assert.deepEqual(Object.keys(keys).sort(), [...names].sort());
    for (const name of names) assert.ok(said[keys[name]!], `${name} has no sentence`);
    assert.equal(new Set(Object.values(keys)).size, names.length, 'two names share a sentence');
  }
  // The states are the ones the table allows.
  const tables = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort().map((f) => readFileSync(new URL(f, MIGRATIONS), 'utf8')).join('\n');
  for (const state of DESK_STATES) assert.ok(tables.includes(`'${state}'`), `${state} is in no migration`);
  // A word the database has and this file does not is said as "a state this page has no word for", never printed.
  assert.equal(deskStateOf('scheduled'), 'scheduled');
  assert.equal(deskStateOf('on_hold'), 'other');
  assert.equal(deskStateOf(null), 'other');
  assert.deepEqual(['scheduled', 'processing', 'completed', 'failed', 'cancelled', 'other'].map((s) => isWaiting(s as never)), [true, true, false, false, false, false]);

  // No key is written and then never read, and none is read that was never written.
  const asked = new Set<string>();
  for (const source of [LIB, PAGE]) {
    for (const m of strip(source).matchAll(/'(apay\.[A-Za-z]+)'/gu)) asked.add(m[1]!);
  }
  assert.deepEqual([...asked].sort(), [...KEYS].sort());
});

test('each sentence the four functions raise is read as what it means, and no pattern is left over', () => {
  const reached = new Set<DeskRefusal>();
  for (const [name, means] of Object.entries(MEANS)) {
    const sentences = raised(name);
    assert.deepEqual([...new Set(sentences.map((s) => s.sentence))].sort(), Object.keys(means).sort(), name);
    for (const { sentence, state } of sentences) {
      const got = deskRefusalOf({ message: sent(sentence), state });
      assert.deepEqual(got, { ok: false, code: means[sentence] }, `${name}: "${sentence}"`);
      reached.add(got.code);
    }
  }
  // The three that touch a request were made again when notices began to carry facts; the hold is where it was made.
  for (const name of ['complete_instructor_payout', 'fail_instructor_payout', 'cancel_instructor_payout']) {
    assert.match(lastBody(name).file, /^20261281148000_/u, name);
  }
  assert.equal(lastBody('set_payout_policy').file, '20261259000100_instructor_payout_requests.sql');
  // What each answers when it does not raise is what `payouts.ts` waits for before it says "done".
  assert.match(lastBody('complete_instructor_payout').body, /return jsonb_build_object\('id', p_payout_id, 'status', 'completed',\s+'amountMinor', v_total::text, 'entries', v_count\);/u);
  assert.match(lastBody('fail_instructor_payout').body, /return jsonb_build_object\('id', p_payout_id, 'status', 'failed'\);/u);
  assert.match(lastBody('cancel_instructor_payout').body, /return jsonb_build_object\('id', p_payout_id, 'status', 'cancelled'\);/u);
  assert.match(lastBody('set_payout_policy').body, /returns integer/u);

  // Every name that is read from a sentence is reached by a sentence the database really raises.
  assert.deepEqual([...reached].sort(), ['days', 'gone', 'notStaff', 'notWaiting', 'nothing', 'provider', 'reason', 'refused', 'signedOut', 'why']);
  // `unsure` is no answer at all, and no sentence of the database's means it.
  assert.deepEqual(DESK_REFUSALS.filter((name) => !reached.has(name)), ['unsure']);
  // Each pattern in the reader matches at least one sentence above.
  const reader = LIB.slice(LIB.indexOf('export function deskRefusalOf'), LIB.indexOf('export function deskOutcomeOf'));
  const patterns = [...reader.matchAll(/if \(\/((?:[^/\\\n]|\\.)+)\/u\.test\(said\)\)/gu)].map((m) => new RegExp(m[1]!, 'u'));
  assert.equal(patterns.length, 11);
  const everything = Object.keys(MEANS).flatMap((name) => raised(name).map((s) => sent(s.sentence)));
  for (const pattern of patterns) assert.ok(everything.some((sentence) => pattern.test(sentence)), `${pattern} matches nothing the database says`);

  // The limits the page names are the database's own where it has any.
  assert.match(lastBody('set_payout_policy').body, new RegExp(`p_hold_days < ${HOLD_MIN} or p_hold_days > ${HOLD_MAX}\\b`, 'u'));
  assert.match(en['apay.eDays'], /\{min\} to \{max\}/u);
  // The queue is asked for no more than it will give.
  const limit = /if p_limit is null or p_limit < 1 or p_limit > (\d+) then/u.exec(lastBody('instructor_payout_queue').body)?.[1];
  assert.ok(limit && DESK_LISTED >= 1 && DESK_LISTED <= Number(limit), `the queue gives at most ${limit}`);
});

test('what is not a sentence of theirs is read by its state, and no state at all is nobody knowing', () => {
  // The trigger that keeps one earning to one payout, should a function not catch it first: not recorded, by no name of its own.
  for (const sentence of [
    'earnings entry e0000000-0000-4000-8000-000000000001 has already been paid out',
    'earnings entry e0000000-0000-4000-8000-000000000001 belongs to somebody, not to the payout recipient',
    'payout item 5 does not match the net earning of 7',
  ]) assert.deepEqual(deskRefusalOf({ message: sentence, state: 'P0001' }), { ok: false, code: 'refused' }, sentence);
  // A grant or a policy, in words that are nobody's sentence.
  assert.deepEqual(deskRefusalOf({ message: 'permission denied for function complete_instructor_payout', state: '42501' }), { ok: false, code: 'notStaff' });
  assert.deepEqual(deskRefusalOf({ message: 'whether an account is staff is answered to that account only', state: '42501' }), { ok: false, code: 'notStaff' });
  // A session PostgREST would not read.
  assert.deepEqual(deskRefusalOf({ message: 'JWT expired', state: 'PGRST301' }), { ok: false, code: 'signedOut' });
  assert.deepEqual(deskRefusalOf({ message: 'anything', state: 'PGRST302' }), { ok: false, code: 'signedOut' });
  // A sentence is matched whole: one that only contains another is not it.
  assert.deepEqual(deskRefusalOf({ message: 'x that payout does not exist', state: 'P0002' }), { ok: false, code: 'refused' });
  assert.deepEqual(deskRefusalOf({ message: 'sign in to do something else', state: '42501' }), { ok: false, code: 'notStaff' });
  assert.deepEqual(deskRefusalOf({ message: 'the refund hold must be between 0 and 365 days, or so', state: '23514' }), { ok: false, code: 'refused' });
  // Something else entirely.
  assert.deepEqual(deskRefusalOf({ message: 'deadlock detected', state: '40P01' }), { ok: false, code: 'refused' });
  // No state: no answer. A connection that failed is not an answer either, whatever it says.
  for (const error of [null, undefined, {}, { message: 'fetch failed' }, { message: 'that payout does not exist', state: '' }, { message: 'that payout does not exist', state: null }, { message: 'connection failure', state: '08006' }]) {
    assert.deepEqual(deskRefusalOf(error), { ok: false, code: 'unsure' }, JSON.stringify(error));
  }

  assert.deepEqual(DESK_REFUSALS.map((name) => [name, deskStatusOf(name)]), [
    ['signedOut', 401], ['notStaff', 403], ['provider', 422], ['reason', 422], ['days', 422], ['why', 422],
    ['gone', 404], ['notWaiting', 409], ['nothing', 409], ['refused', 422], ['unsure', 502],
  ]);
});

const ID = 'c0000000-0000-4000-8000-000000000001';

test('each action carries what it must before anybody is asked, and nothing too long is shortened', () => {
  // Paid: an id, who sent it and the reference.
  assert.deepEqual(checkPaid({ payoutId: ID.toUpperCase(), provider: '  Synthetic MoMo ', reference: ' REF-1 ' }), { ok: true, value: { payoutId: ID, provider: 'Synthetic MoMo', reference: 'REF-1' } });
  assert.deepEqual(checkPaid({ payoutId: ID, provider: 'xy', reference: 'x'.repeat(SENT_MAX) }), { ok: true, value: { payoutId: ID, provider: 'xy', reference: 'x'.repeat(SENT_MAX) } });
  for (const bad of [
    { provider: 'x', reference: 'REF-1' }, { provider: 'Synthetic', reference: ' x ' }, { provider: 'Synthetic' }, { reference: 'REF-1' },
    { provider: 'x'.repeat(SENT_MAX + 1), reference: 'REF-1' }, { provider: 'Synthetic', reference: 'x'.repeat(SENT_MAX + 1) },
    { provider: 7, reference: 'REF-1' }, { provider: 'Synthetic', reference: ['REF-1'] }, { provider: '  ', reference: '  ' },
  ]) assert.deepEqual(checkPaid({ payoutId: ID, ...bad }), { ok: false, code: 'provider' }, JSON.stringify(bad));
  // A length is counted in letters, not in the units a script stores them in.
  assert.equal(checkPaid({ payoutId: ID, provider: '😀'.repeat(SENT_MAX), reference: 'م'.repeat(SENT_MIN) }).ok, true);
  // Text that is not an id did not come from the page: refused before anything else is looked at.
  for (const payoutId of ['', 'SYNTHETIC', `${ID} `, `${ID}' or 1=1`, 'c0000000-0000-4000-8000-00000000000g', '00000000-0000-0000-0000-000000000000', null, 7, undefined, [ID]]) {
    assert.deepEqual(checkPaid({ payoutId, provider: 'Synthetic', reference: 'REF-1' }), { ok: false, code: 'refused' }, String(payoutId));
    assert.deepEqual(checkFailed({ payoutId, reason: 'Synthetic reason' }), { ok: false, code: 'refused' }, String(payoutId));
    assert.deepEqual(checkCancelled({ payoutId }), { ok: false, code: 'refused' }, String(payoutId));
  }
  for (const raw of [null, undefined, 'text', 7, [], [{ payoutId: ID }]]) {
    assert.deepEqual(checkPaid(raw), { ok: false, code: 'refused' });
    assert.deepEqual(checkFailed(raw), { ok: false, code: 'refused' });
    assert.deepEqual(checkCancelled(raw), { ok: false, code: 'refused' });
    assert.deepEqual(checkPolicy(raw), { ok: false, code: 'days' });
  }

  // Did not go through: what happened, for the teacher.
  assert.deepEqual(checkFailed({ payoutId: ID, reason: '  The number was wrong.  ' }), { ok: true, value: { payoutId: ID, reason: 'The number was wrong.' } });
  assert.equal(checkFailed({ payoutId: ID, reason: 'x'.repeat(FAILED_MIN) }).ok, true);
  assert.equal(checkFailed({ payoutId: ID, reason: 'x'.repeat(FAILED_MAX) }).ok, true);
  for (const reason of ['', ' no ', 'x'.repeat(FAILED_MAX + 1), null, 7, undefined]) {
    assert.deepEqual(checkFailed({ payoutId: ID, reason }), { ok: false, code: 'reason' }, String(reason));
  }
  // The database asks only that something was written; the page asks for enough to be a reason, so nothing it
  // lets through is refused there for being short.
  assert.match(lastBody('fail_instructor_payout').body, /v_reason := nullif\(btrim\(coalesce\(p_reason, ''\)\), ''\);\s+if v_reason is null then/u);
  assert.ok(FAILED_MIN >= 1 && SENT_MIN >= 1);

  // Cancelled: the id and nothing else.
  assert.deepEqual(checkCancelled({ payoutId: ID.toUpperCase(), reason: 'ignored' }), { ok: true, value: { payoutId: ID } });

  // The hold: a whole number of days and nothing that only looks like one.
  for (const holdDays of [HOLD_MIN, 14, HOLD_MAX]) {
    assert.deepEqual(checkPolicy({ holdDays, reason: ' why ' }), { ok: true, value: { holdDays, reason: 'why' } });
  }
  for (const holdDays of ['14', 14.5, -1, HOLD_MAX + 1, null, undefined, Number.NaN, Number.POSITIVE_INFINITY, [14], true, '']) {
    assert.deepEqual(checkPolicy({ holdDays, reason: 'why' }), { ok: false, code: 'days' }, String(holdDays));
  }
  for (const reason of ['', '   ', 'x'.repeat(WHY_MAX + 1), null, 7, undefined]) {
    assert.deepEqual(checkPolicy({ holdDays: 14, reason }), { ok: false, code: 'why' }, String(reason));
  }
  assert.equal(checkPolicy({ holdDays: 14, reason: 'x'.repeat(WHY_MAX) }).ok, true);
  // The days are looked at first: a form with both wrong is told about the number.
  assert.deepEqual(checkPolicy({ holdDays: 999, reason: '' }), { ok: false, code: 'days' });
});

test('a reply is done only when it says so by name, and anything unreadable is nobody knowing', () => {
  assert.deepEqual(deskOutcomeOf(200, { ok: true, note: 'paid', amountMinor: '60000', entries: 2 }), { ok: true, note: 'paid', amountMinor: '60000', entries: 2 });
  // Paid, with figures that are not figures: still paid, and the page says no amount rather than a wrong one.
  assert.deepEqual(deskOutcomeOf(200, { ok: true, note: 'paid', amountMinor: '60000.5', entries: -1 }), { ok: true, note: 'paid', amountMinor: null, entries: null });
  assert.deepEqual(deskOutcomeOf(200, { ok: true, note: 'paid' }), { ok: true, note: 'paid', amountMinor: null, entries: null });
  assert.deepEqual(deskOutcomeOf(200, { ok: true, note: 'failed', amountMinor: '1' }), { ok: true, note: 'failed' });
  assert.deepEqual(deskOutcomeOf(201, { ok: true, note: 'cancelled' }), { ok: true, note: 'cancelled' });
  assert.deepEqual(deskOutcomeOf(200, { ok: true, note: 'policy', days: 21 }), { ok: true, note: 'policy', days: 21 });
  assert.deepEqual(deskOutcomeOf(200, { ok: true, note: 'policy', days: 0 }), { ok: true, note: 'policy', days: 0 });
  // Saved at a number the reply does not hold, or one no hold can be: read the page again.
  for (const days of [undefined, null, -1, 21.5, HOLD_MAX + 1, 'many']) {
    assert.deepEqual(deskOutcomeOf(200, { ok: true, note: 'policy', days }), { ok: false, code: 'unsure' }, String(days));
  }
  // A 2xx that does not say what was done, in any way.
  for (const json of [null, undefined, '', 'ok', [], {}, { ok: true }, { ok: true, note: 'requested' }, { ok: 'true', note: 'paid' }, { note: 'paid' }, { ok: false, code: 'gone' }, [{ ok: true, note: 'paid' }]]) {
    assert.deepEqual(deskOutcomeOf(200, json), { ok: false, code: 'unsure' }, JSON.stringify(json));
  }
  // A refusal is a name this file knows, on a status that is not 2xx.
  for (const code of DESK_REFUSALS) assert.deepEqual(deskOutcomeOf(deskStatusOf(code), { ok: false, code, message: 'English' }), { ok: false, code });
  // Anything else: a gateway's page, a name from somewhere else, "done" on an error status.
  for (const [status, json] of [[502, null], [500, '<html>'], [422, { ok: false, code: 'tooLate' }], [422, { ok: false }], [404, {}], [409, { code: 'gone' }], [500, { ok: true, note: 'paid' }], [302, { ok: true, note: 'paid' }], [199, { ok: true, note: 'paid' }]] as [number, unknown][]) {
    assert.deepEqual(deskOutcomeOf(status, json), { ok: false, code: 'unsure' }, `${status} ${JSON.stringify(json)}`);
  }
});

const request = (more: Record<string, unknown> = {}) => ({
  id: ID, teacherName: ' Synthetic Teacher ', currency: 'UGX', amountMinor: '100000', eligibleNowMinor: '60000', status: 'scheduled',
  requestedAt: '2026-11-20T09:00:00+00:00', destination: ' Synthetic wallet ', provider: null, providerReference: null,
  completedAt: null, cancelledAt: null, failureReason: null, ...more,
});

test('the queue is read field by field, and a request that cannot be read unreads the list', () => {
  const desk = readDesk({ payoutsEnabled: false, holdDays: 14, payouts: [request(), request({ id: ID.replace(/1$/u, '2').toUpperCase(), status: 'on_hold', teacherName: '  ', destination: 7, requestedAt: 'yesterday', eligibleNowMinor: undefined, amountMinor: 250 })] });
  assert.deepEqual(desk, {
    payoutsEnabled: false,
    holdDays: 14,
    rows: [
      { id: ID, teacherName: 'Synthetic Teacher', currency: 'UGX', amountMinor: '100000', owedNowMinor: '60000', state: 'scheduled', requestedAt: '2026-11-20T09:00:00+00:00', destination: 'Synthetic wallet', provider: null, providerReference: null, completedAt: null, cancelledAt: null, failureReason: null },
      { id: ID.replace(/1$/u, '2'), teacherName: null, currency: 'UGX', amountMinor: '250', owedNowMinor: null, state: 'other', requestedAt: null, destination: null, provider: null, providerReference: null, completedAt: null, cancelledAt: null, failureReason: null },
    ],
  });
  // Whether payouts are on, and the hold, are said only when the answer said them.
  assert.deepEqual(readDesk({ payouts: [] }), { payoutsEnabled: null, holdDays: null, rows: [] });
  assert.deepEqual(readDesk({ payouts: [], payoutsEnabled: 'false', holdDays: -1 }), { payoutsEnabled: null, holdDays: null, rows: [] });
  assert.equal(readDesk({ payouts: [], holdDays: '21' })?.holdDays, 21);
  assert.equal(readDesk({ payouts: [], holdDays: 0 })?.holdDays, 0);
  // Not a queue at all.
  for (const raw of [null, undefined, '', 7, [], [request()], {}, { payouts: null }, { payouts: {} }, { payouts: 'none' }]) assert.equal(readDesk(raw), null, JSON.stringify(raw));
  // One request that cannot be read: no list, rather than a list with somebody missing from it.
  for (const bad of [
    { id: 'SYNTHETIC' }, { id: null }, { id: 7 }, { currency: 'shillings' }, { currency: 'ugx' }, { currency: null },
    { amountMinor: null }, { amountMinor: '100.5' }, { amountMinor: '-100' }, { amountMinor: 100.5 }, { amountMinor: -1 }, { amountMinor: '' }, { amountMinor: '1e5' }, { amountMinor: '1'.repeat(19) },
  ]) assert.equal(readDesk({ payouts: [request(), request(bad)] }), null, JSON.stringify(bad));
  assert.equal(readDesk({ payouts: [request(), null] }), null);
  assert.equal(readDesk({ payouts: [request(), 'row'] }), null);
  // An amount stays the digits it arrived as: one too large for a `Number` is not rounded.
  assert.equal(readDesk({ payouts: [request({ amountMinor: '900719925474099312' })] })?.rows[0]?.amountMinor, '900719925474099312');
  assert.equal(readDesk({ payouts: [request({ amountMinor: ' 100 ' })] })?.rows[0]?.amountMinor, '100');
  // What the ledger owes today that is not a whole number is not said, and is not nought.
  for (const eligibleNowMinor of [null, undefined, '-5', '1.5', 'none', -1, 1.5, {}]) {
    assert.equal(readDesk({ payouts: [request({ eligibleNowMinor })] })?.rows[0]?.owedNowMinor, null, String(eligibleNowMinor));
  }
  assert.equal(readDesk({ payouts: [request({ eligibleNowMinor: 0 })] })?.rows[0]?.owedNowMinor, '0');

  // What recording it as paid would record, beside what was asked for.
  assert.equal(standingOf({ amountMinor: '100000', owedNowMinor: '100000' }), 'same');
  assert.equal(standingOf({ amountMinor: '100000', owedNowMinor: '99999' }), 'less');
  assert.equal(standingOf({ amountMinor: '100000', owedNowMinor: '100001' }), 'more');
  assert.equal(standingOf({ amountMinor: '100000', owedNowMinor: '0' }), 'nothing');
  assert.equal(standingOf({ amountMinor: '100000', owedNowMinor: '000' }), 'nothing');
  assert.equal(standingOf({ amountMinor: '100000', owedNowMinor: null }), 'unread');
  // Compared as whole numbers of any length: by digits these two would be the other way round, and as `Number`s they are equal.
  assert.equal(standingOf({ amountMinor: '900719925474099312', owedNowMinor: '900719925474099313' }), 'more');
  assert.equal(standingOf({ amountMinor: '99', owedNowMinor: '100' }), 'more');
  assert.deepEqual([compareMinor('9', '10'), compareMinor('10', '9'), compareMinor('010', '10')], [-1, 1, 0]);
  assert.doesNotMatch(strip(LIB), /Number\(r\.|parseInt|parseFloat|Number\((?:a|b|request)/u);
});

const total = (more: Record<string, unknown> = {}) => ({
  currency: 'UGX', owedMinor: '300000', inHoldMinor: '50000', payableNowMinor: '250000', requestedMinor: '300000', openRequests: 3,
  paidMinor: '50000', reversedMinor: '25000', teachers: 3, reportingAmountMinor: '8100', ...more,
});

test('what is owed is read field by field, and a total with a figure missing is not a total', () => {
  const owed = readOwed({ asOf: '2026-11-30T06:00:00+00:00', holdDays: 14, reportingCurrency: 'USD', byCurrency: [total(), total({ currency: 'USD', openRequests: '0', teachers: 1 })], convertedTotalMinor: '11099', unconverted: [] });
  assert.deepEqual(owed, {
    totals: [
      { currency: 'UGX', owedMinor: '300000', inHoldMinor: '50000', payableNowMinor: '250000', requestedMinor: '300000', openRequests: 3, paidMinor: '50000', reversedMinor: '25000', teachers: 3 },
      { currency: 'USD', owedMinor: '300000', inHoldMinor: '50000', payableNowMinor: '250000', requestedMinor: '300000', openRequests: 0, paidMinor: '50000', reversedMinor: '25000', teachers: 1 },
    ],
    converted: { amountMinor: '11099', currency: 'USD' },
    unconverted: [],
    asOf: '2026-11-30T06:00:00+00:00',
    holdDays: 14,
  });
  // Nothing owed is an answer: an empty list, and no total of nothing.
  assert.deepEqual(readOwed({ byCurrency: [], convertedTotalMinor: '0', reportingCurrency: 'USD' }), { totals: [], converted: null, unconverted: [], asOf: null, holdDays: null });
  // Not that answer at all.
  for (const raw of [null, undefined, '', 7, [], {}, { byCurrency: null }, { byCurrency: {} }]) assert.equal(readOwed(raw), null, JSON.stringify(raw));
  // One figure missing from one currency: the whole answer is unread, not one currency quietly gone.
  for (const field of ['currency', 'owedMinor', 'inHoldMinor', 'payableNowMinor', 'requestedMinor', 'openRequests', 'paidMinor', 'reversedMinor', 'teachers']) {
    assert.equal(readOwed({ byCurrency: [total(), total({ [field]: undefined })] }), null, `${field} missing`);
    assert.equal(readOwed({ byCurrency: [total({ [field]: '-1' })] }), null, `${field} below nought`);
    assert.equal(readOwed({ byCurrency: [total({ [field]: 1.5 })] }), null, `${field} not whole`);
  }
  assert.equal(readOwed({ byCurrency: [null] }), null);
  // A total is a total of everything: with a currency left out, or no currency to be in, there is none.
  const base = { reportingCurrency: 'USD', byCurrency: [total()], convertedTotalMinor: '8100' };
  assert.deepEqual(readOwed(base)?.converted, { amountMinor: '8100', currency: 'USD' });
  assert.equal(readOwed({ ...base, unconverted: ['UGX'] })?.converted, null);
  assert.equal(readOwed({ ...base, convertedTotalMinor: null })?.converted, null);
  assert.equal(readOwed({ ...base, convertedTotalMinor: '81.5' })?.converted, null);
  assert.equal(readOwed({ ...base, reportingCurrency: 'dollars' })?.converted, null);
  assert.equal(readOwed({ ...base, reportingCurrency: undefined })?.converted, null);
  // Only codes are named as having no rate: nothing else the answer put in that list reaches the page.
  assert.deepEqual(readOwed({ ...base, unconverted: ['UGX', 'relation "x"', 7, null, ' KES ', 'usd'] })?.unconverted, ['UGX', 'KES']);
  assert.deepEqual(readOwed({ ...base, unconverted: 'UGX' })?.unconverted, []);
  assert.equal(readOwed({ ...base, asOf: 'now' })?.asOf, null);
  assert.equal(readOwed({ ...base, holdDays: 14.5 })?.holdDays, null);
});

test('the words the page hands the scripts are whole, in its language and in its digits', () => {
  for (const code of ['en', 'ar', 'fa', 'bn', 'fr', 'th'] as const) {
    const t = translator(code);
    const n = (value: number) => formatNumber(code, value);
    const words = deskWords(code, t, n);
    const flat: [string, string][] = [];
    const walk = (at: string, value: unknown) => {
      if (typeof value === 'string') flat.push([at, value]);
      else for (const [k, v] of Object.entries(value as object)) walk(`${at}.${k}`, v);
    };
    walk('words', words);
    assert.equal(flat.length, 28 + DESK_NOTES.length + DESK_REFUSALS.length);
    // The scripts fill four gaps themselves, each at the end of its sentence; no other gap reaches the browser.
    const kept: Record<string, string> = { 'words.payConfirm': 'amount', 'words.paidAmount': 'amount', 'words.paidCount': 'count', 'words.holdNow': 'count', 'words.notes.policy': 'count' };
    for (const [at, value] of flat) {
      assert.ok(value.trim() !== '', `${code} ${at} is empty`);
      assert.doesNotMatch(value, /^apay\./u, `${code} ${at} is a key`);
      assert.equal(blanks(value), kept[at] ?? '', `${code} ${at}`);
      if (kept[at]) assert.ok(value.endsWith(`{${kept[at]}}`), `${code} ${at} does not end with its gap`);
    }
    assert.equal(words.code, code);
    // The limits are filled in already, in the reader's digits.
    for (const [sentence, limits] of [
      [words.refusals.provider, [SENT_MIN, SENT_MAX]], [words.refusals.reason, [FAILED_MIN, FAILED_MAX]],
      [words.refusals.days, [HOLD_MIN, HOLD_MAX]], [words.refusals.why, [WHY_MAX]], [words.daysHint, [HOLD_MIN, HOLD_MAX]],
    ] as [string, number[]][]) for (const limit of limits) assert.ok(sentence.includes(n(limit)), `${code}: ${sentence}`);
    assert.equal(words.refusals.unsure, t('apay.eUnsure'));
    assert.equal(words.notes.paid, t('apay.nPaid'));
  }
  assert.equal(formatNumber('fa', 365) === formatNumber('en', 365), false, 'the test compared nothing: Persian digits are the English ones');
  assert.equal(formatNumber('bn', 365) === formatNumber('en', 365), false, 'the test compared nothing: Bengali digits are the English ones');
  // The English the route sends beside a name states the same limits as the file that enforces them.
  const said = strip(ROUTE);
  assert.match(said, new RegExp(`provider: '[^']*each in ${SENT_MIN} to ${SENT_MAX} characters\\.'`, 'u'));
  assert.match(said, new RegExp(`reason: '[^']*in ${FAILED_MIN} to ${FAILED_MAX} characters\\.'`, 'u'));
  assert.match(said, new RegExp(`days: '[^']*from ${HOLD_MIN} to ${HOLD_MAX}\\.'`, 'u'));
  assert.match(said, new RegExp(`why: '[^']*no more than ${WHY_MAX} characters\\.'`, 'u'));
});

test('the scripts run in the browser and are handed everything they say', () => {
  assert.match(SCRIPTS, /^'use client';/u);
  const bare = strip(SCRIPTS);
  // No catalogue and no translator: a client file that imports one sends every sentence to the browser.
  assert.doesNotMatch(bare, /@\/lib\/i18n'|@\/lib\/i18n\/index|translator|useT\(|apay\./u);
  // Nothing that asks the database either.
  assert.deepEqual([...bare.matchAll(/from '([^']+)'/gu)].map((m) => m[1]), ['react', 'next/navigation', '@/lib/i18n/format', '@/lib/i18n/locales', '@/lib/sponsorship-outcome', '@/lib/revenue-share', '@/lib/payout-desk']);
  assert.deepEqual([...strip(LIB).matchAll(/^import (type )?.*$/gmu)].map((m) => m[0]), ["import type { MessageKey } from './i18n/messages/en.ts';"]);
  // What came back is read by name, and a request that could not be made is nobody knowing.
  assert.match(bare, /deskOutcomeOf\(response\.status, await response\.json\(\)\.catch\(\(\) => null\)\)/u);
  assert.match(bare, /catch \{\s+return \{ ok: false, code: 'unsure' \};/u);
  assert.equal([...bare.matchAll(/fetch\(/gu)].length, 1);
  // A refusal is the reader's sentence for its name, never what the route wrote.
  assert.equal([...bare.matchAll(/words\.refusals\[refusal\]/gu)].length, 2);
  assert.match(bare, /words\.notes\[done\.note\]/u);
  assert.doesNotMatch(bare, /\.message\b|\.error\b/u);
  // What a person can put right is said before anybody is asked.
  assert.match(bare, /if \(!checked\.ok\) \{\s+setRefusal\(checked\.code\);\s+return;\s+\}\s+inFlight\.current = true;/u);
  assert.match(bare, /void act\(pay, checkPaid\(pay\)\)/u);
  assert.match(bare, /void act\(fail, checkFailed\(fail\)\)/u);
  assert.match(bare, /const checked = checkPolicy\(payload\);/u);
  // The guard is a ref and not the state that greys the button: two presses in one instant both see the old state.
  assert.equal([...bare.matchAll(/if \(inFlight\.current\) return;/gu)].length, 3);
  assert.doesNotMatch(bare, /if \(busy\b/u);
  // It is set before anything is awaited and let go when the answer is in, whatever the answer.
  assert.equal([...bare.matchAll(/inFlight\.current = true;\s+setBusy\(true\);\s+const outcome = await send\(payload\);\s+inFlight\.current = false;\s+setBusy\(false\);/gu)].length, 2);
  // No amount is finance's to send: the database records what the ledger owes.
  assert.match(bare, /const pay = \{ action: 'complete', payoutId, provider, reference \};/u);
  assert.match(bare, /const fail = \{ action: 'fail', payoutId, reason \};/u);
  assert.match(bare, /void act\(\{ action: 'cancel', payoutId \}, \{ ok: true \}\)/u);
  assert.doesNotMatch(bare, /amountMinor:|amount:/u);
  // A payment is offered only with an amount the button can name, and cancelling only where the page says it may be.
  assert.match(bare, /\{today && \(\s+<button className="btn tiny" type="button" onClick=\{\(\) => open\('pay'\)\}/u);
  assert.match(bare, /\{mode === 'pay' && today && \(/u);
  assert.match(bare, /\{mode === 'cancel' && canCancel && \(/u);
  // What was done is said where it outlives the row it was done in, and the page is read again.
  assert.match(bare, /say\(\{ who, currency, done: outcome \}\);\s+setMode\('idle'\);\s+startTransition\(\(\) => router\.refresh\(\)\);/u);
  assert.match(bare, /<div className="notice" role="status" data-apay-done=\{done\.note\}>/u);
  // Nobody knowing, and somebody else having changed it, are both answered by reading the page again.
  assert.match(bare, /if \(outcome\.code === 'unsure' \|\| outcome\.code === 'gone' \|\| outcome\.code === 'notWaiting' \|\| outcome\.code === 'nothing'\) \{\s+startTransition\(\(\) => router\.refresh\(\)\);/u);
  // The days are read in any digits the site writes, and only as a short whole number.
  assert.match(bare, /const digits = readDigits\(typed\);\s+const holdDays = digits !== null && \/\^\\d\{1,3\}\$\/u\.test\(digits\) \? Number\(digits\) : Number\.NaN;/u);
  // No English of its own: every text between tags is a word it was handed.
  const text = [...bare.matchAll(/>\s*([A-Z][a-z]+(?: [a-z]+)+[.:]?)\s*</gu)].map((m) => m[1]);
  assert.deepEqual(text, []);
  assert.doesNotMatch(bare, /(?:placeholder|aria-label|title)="[A-Za-z]/u);
  // What somebody types is in their own direction; a reference and an amount read left to right.
  assert.equal([...bare.matchAll(/dir="auto"/gu)].length, 4);
  assert.match(bare, /<input id=\{`\$\{id\}-reference`\}[^\n]*dir="ltr"/u);
  assert.equal([...bare.matchAll(/<bdi dir="ltr">/gu)].length, 2);
});

test('the route answers by name and never sends on what the database said', () => {
  const bare = strip(ROUTE);
  // Every name has this route's own English beside it, for somebody reading the reply by hand.
  const said = /const SAID: Record<DeskRefusal, string> = \{([\s\S]*?)\n\};/u.exec(bare)?.[1] ?? '';
  assert.deepEqual([...said.matchAll(/^\s+([a-zA-Z]+): '/gmu)].map((m) => m[1]).sort(), [...DESK_REFUSALS].sort());
  // The reply is built in two places only, and neither is handed an error's own words.
  assert.equal([...bare.matchAll(/NextResponse\.json\(/gu)].length, 2);
  assert.match(bare, /NextResponse\.json\(\{ ok: false, code: failure\.code, message \}, \{ status \}\)/u);
  assert.match(bare, /NextResponse\.json\(outcome\)/u);
  assert.doesNotMatch(bare, /String\(error|details|hint/u);
  // The one error it reads is the role question's, and that goes to the log.
  assert.deepEqual([...bare.matchAll(/[^\n]*\.message[^\n]*/gu)].map((m) => m[0].trim()), ['console.error(`payout desk: who is asking could not be read: ${(platform.error ?? finance.error)?.message}`);']);
  // Signed out, then the role, then the action: nobody reaches a payout function without both.
  const order = ["if (!user) return fail({ ok: false, code: 'signedOut' });", "return fail({ ok: false, code: 'notStaff' });", 'const action = body.action;', 'setPayoutPolicy(supabase', 'completePayout(supabase', 'failPayout(supabase', 'cancelPayoutAsStaff(supabase'].map((needle) => bare.indexOf(needle));
  assert.ok(order.every((at) => at > 0), 'a step of the route is missing');
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  // A role that could not be read is not "you are not staff".
  assert.match(bare, /if \(platform\.data !== true && finance\.data !== true\) \{[\s\S]*?if \(platform\.error \|\| finance\.error\) \{[\s\S]*?return fail\(MALFORMED, 'Who is asking could not be read\. Nothing was recorded\.', 503\);\s+\}\s+return fail\(\{ ok: false, code: 'notStaff' \}\);/u);
  // Text that is not an id is refused before any payout function is called.
  assert.ok(bare.indexOf("return fail(MALFORMED, 'A valid payout id is required.', 400);") < bare.indexOf('completePayout(supabase'));

  // The four writes read the database's sentence to choose a name, log it, and return the name alone.
  const desk = strip(MUTATIONS.slice(MUTATIONS.indexOf("// Finance's side")));
  assert.match(desk, /const failure = deskRefusalOf\(\{ message: error\.message, state: error\.code \}\);/u);
  assert.match(desk, /console\.error\(`payout desk: \$\{what\} was \$\{failure\.code\}: \$\{error\.message\}`\);/u);
  // The sentence goes to two places, the reader of names and the log, and what is returned has no room for it.
  assert.equal([...desk.matchAll(/error\.message/gu)].length, 2);
  assert.doesNotMatch(desk, /mapPayoutError\(|message: String|PayoutOutcome|describePayoutStatus/u);
  assert.doesNotMatch(strip(MUTATIONS), /mapPayoutError|PayoutOutcome|describePayoutStatus/u);
  // A request that never came back has no state, so it is nobody knowing; so is "done" that does not say what was done.
  assert.equal([...desk.matchAll(/\.then\(\(r\) => r, unanswered\)/gu)].length, 4);
  assert.equal([...desk.matchAll(/if \(error\) return deskRefusedBy\(/gu)].length, 4);
  assert.match(desk, /if \(reply\.status !== 'completed'\) \{[\s\S]*?return \{ ok: false, code: 'unsure' \};/u);
  assert.match(desk, /if \(answerOf\(data\)\.status !== 'failed'\) \{[\s\S]*?return \{ ok: false, code: 'unsure' \};/u);
  assert.match(desk, /if \(answerOf\(data\)\.status !== 'cancelled'\) \{[\s\S]*?return \{ ok: false, code: 'unsure' \};/u);
  assert.match(desk, /if \(data !== checked\.value\.holdDays\) \{[\s\S]*?return \{ ok: false, code: 'unsure' \};/u);
  assert.equal([...desk.matchAll(/return \{ ok: false, code: 'unsure' \};/gu)].length, 4);
  // Each is checked before the database is asked, and no amount is ever sent to it.
  for (const check of ['checkPaid', 'checkFailed', 'checkCancelled', 'checkPolicy']) assert.match(desk, new RegExp(`const checked = ${check}\\(raw\\);\\s+if \\(!checked\\.ok\\) return checked;`, 'u'), check);
  assert.doesNotMatch(desk, /p_amount/u);
  assert.deepEqual([...desk.matchAll(/supabase\.rpc\('([a-z_]+)'/gu)].map((m) => m[1]), ['complete_instructor_payout', 'fail_instructor_payout', 'cancel_instructor_payout', 'set_payout_policy']);
});

test('the page is in the reader\'s language, and says so when it could not read', () => {
  const bare = strip(PAGE);
  assert.match(bare, /languageShownFor\(locale, 'apay'\)/u);
  assert.match(bare, /const frame = shown\.code !== locale \? \{ lang: shown\.code, dir: shown\.dir \} : \{\};/u);
  // Money is written by the file every translated page uses, never by the English formatter.
  assert.doesNotMatch(bare, /formatMinor|@\/lib\/money'|toLocaleString|Intl\.|formatDateTime/u);
  assert.match(bare, /formatDay\(shown\.code, /u);
  assert.match(bare, /const n = \(value: number\) => formatNumber\(shown\.code, value\);/u);
  // No English of its own between tags, and none in an attribute a reader hears.
  const text = [...bare.matchAll(/>\s*([A-Z][a-z]+(?: [a-z]+)+[.:]?)\s*</gu)].map((m) => m[1]);
  assert.deepEqual(text, []);
  assert.doesNotMatch(bare, /(?:placeholder|aria-label|title)="[A-Za-z]/u);
  // Finance and the owner, and nobody else; the page that says the site broke is not what finance gets when a read fails.
  assert.match(bare, /if \(finance !== true && platform !== true\) redirect\('\/admin'\);/u);
  assert.doesNotMatch(bare, /throw /u);
  assert.equal([...bare.matchAll(/readOrNull\('/gu)].length, 2);
  // Each read fails on its own, is said to be unread, and neither is drawn as nought.
  assert.match(bare, /owed === null \? \(\s+<div className="notice error" role="alert" data-apay-state="owed-unread">\{t\('apay\.owedUnread'\)\}<\/div>\s+\) : owed\.totals\.length === 0 \? \(/u);
  assert.match(bare, /desk === null \? \(\s+<div className="notice error" role="alert" data-apay-state="queue-unread">\{t\('apay\.queueUnread'\)\}<\/div>\s+\) : waiting\.length === 0 \? \(/u);
  assert.match(bare, /\{desk !== null && <li data-apay-waiting=\{waiting\.length\}>/u);
  // "Payouts are off" is said when the answer said so, and at no other time.
  assert.match(bare, /\{desk\?\.payoutsEnabled === false && \(/u);
  // The hold is whichever read said it, and no figure when neither did.
  assert.match(bare, /const holdDays = desk\?\.holdDays \?\? owed\?\.holdDays \?\? null;/u);
  assert.doesNotMatch(bare, /\?\? 14|\|\| 14|\?\? 0\b/u);
  // What recording a payment would record is written out, or no payment is offered.
  assert.match(bare, /const today = r\.owedNowMinor !== null && standing !== 'nothing' \? amountText\(r\.owedNowMinor, r\.currency\) : null;/u);
  assert.match(bare, /canCancel=\{r\.state === 'scheduled'\}/u);
  for (const standing of ['less', 'more', 'nothing']) assert.match(bare, new RegExp(`\\{standing === '${standing}' && <p className="notice warn" data-apay-notice="${standing}">`, 'u'), standing);
  // The list is said to be cut short when it is as long as what was asked for.
  assert.match(bare, /supabase\.rpc\('instructor_payout_queue', \{ p_limit: DESK_LISTED \}\)/u);
  assert.match(bare, /\{desk !== null && desk\.rows\.length >= DESK_LISTED && <li data-apay-latest>/u);
  // A line of nought is not drawn, asked of the digits and not of a `Number`.
  assert.match(bare, /const some = \(minor: string\) => compareMinor\(minor, '0'\) > 0;/u);
  // What was done is said above the waiting list, inside the one place every row's script can reach.
  assert.ok(bare.indexOf('<PayoutDesk>') < bare.indexOf('<DeskSaid words={words} />') && bare.indexOf('<DeskSaid words={words} />') < bare.indexOf('<PayoutActions'));
  // The hold is not a row that leaves: its form says what it saved itself, and is handed the days the page read.
  assert.ok(bare.indexOf('</PayoutDesk>') < bare.indexOf('<HoldForm days={holdDays} words={words} />'));
  // A currency code is a heading read left to right; somebody's name is in its own direction.
  assert.match(bare, /className="tmon-code"><bdi dir="ltr">/u);
  assert.equal([...bare.matchAll(/<strong dir="auto">\{r\.teacherName\}<\/strong>/gu)].length, 2);
});
