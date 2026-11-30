import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

import { LOCALES, formatNumber, languageShownFor, translator } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { TMON } from './i18n/messages/tmon.ts';
import {
  DESTINATION_MAX,
  DESTINATION_MIN,
  EARNINGS_LISTED,
  EARNING_STATES,
  EARNING_STATE_KEY,
  MONEY_NOTES,
  MONEY_NOTE_KEY,
  MONEY_REFUSALS,
  MONEY_REFUSAL_KEY,
  PAYOUTS_LISTED,
  PAYOUT_STATES,
  PAYOUT_STATE_KEY,
  checkPayoutAsk,
  checkPayoutCancel,
  earningStateOf,
  moneyOutcomeOf,
  moneyRefusalOf,
  moneyStatusOf,
  moneyWords,
  payoutStateOf,
  readEarnings,
  readPayoutOptions,
  readPayouts,
} from './teacher-money.ts';
import type { MoneyRefusal } from './teacher-money.ts';

// ---------------------------------------------------------------------------
// A teacher's money (`/teach/earnings`, `/teach/payouts`, the form and the
// route `/api/teach/payouts`), put into the reader's language on 2026-11-30.
// What is worth holding still:
//
//   * a refusal is a name, chosen from what the two functions really raise,
//     and the database's sentence goes no further than the log
//   * an answer nobody could read is never called a refusal, and never done:
//     a request for money may have been recorded
//   * what the three reads answer is read field by field, an amount is never
//     a `Number`, and a figure that is missing is not printed as nought
//   * the form runs in the browser and is handed its words: no catalogue is
//     sent with it
//   * every sentence that carries an amount, a day or somebody's words ends
//     with it, because the pages cut the sentence where the gap is
//
// None of this is the database: the functions, the hold and the one open
// request to a currency are tried in `supabase/tests/`.
// ---------------------------------------------------------------------------

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/^\s*\/\/.*$/gmu, '');
const blanks = (text: string) => [...text.matchAll(/\{([a-zA-Z]+)\}/gu)].map((m) => m[1]).sort().join(',');

const MIGRATIONS = new URL('../../../supabase/migrations/', import.meta.url);
const LIB = read('./teacher-money.ts');
const MUTATIONS = read('./payouts.ts');
const ROUTE = read('../app/api/teach/payouts/route.ts');
const FORM = read('../app/teach/payouts/payout-request-form.tsx');
const EARNINGS_PAGE = read('../app/teach/earnings/page.tsx');
const PAYOUTS_PAGE = read('../app/teach/payouts/page.tsx');
const MONEY = read('../app/teach/money.tsx');

type Key = keyof typeof en;
const KEYS = (Object.keys(en) as Key[]).filter((key) => key.startsWith('tmon.'));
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
const sent = (sentence: string) => sentence.replace(/%/gu, 'UGX');

// What each sentence means to the teacher at the form. A sentence the
// migrations raise and this table lacks fails the test; so does a sentence
// here that neither function raises any more.
const MEANS: Record<string, Record<string, MoneyRefusal>> = {
  request_instructor_payout: {
    'sign in to request a payout': 'signedOut',
    'payouts are not switched on yet: there is no provider, destination or tax treatment behind them': 'off',
    'choose the currency to be paid in': 'currency',
    'say where the money should go, in enough detail for a human to act on': 'destination',
    'confirm that declaring this income is your own responsibility before requesting a payout': 'acknowledge',
    'there is nothing to pay out in % yet: earnings inside the refund hold or already paid do not count': 'nothing',
    'you already have a payout waiting in %; cancel it before asking again': 'waiting',
  },
  cancel_instructor_payout: {
    'sign in to cancel a payout': 'signedOut',
    'that payout does not exist': 'gone',
    'that payout is not yours': 'notYours',
    'a payout that is already % cannot be cancelled here': 'tooLate',
  },
};

test('tmon. is written in every language the dashboard is', () => {
  assert.equal(KEYS.length, 87);
  assert.deepEqual(Object.keys(TMON).sort(), [...LANGUAGES].sort());
  assert.equal(LANGUAGES.length, 27);
  for (const code of LANGUAGES) {
    const own = TMON[code];
    assert.ok(own, code);
    assert.deepEqual(Object.keys(own).sort(), [...KEYS].sort(), code);
    for (const key of KEYS) {
      const value: string = own[key]!;
      assert.ok(value.trim() !== '' && value === value.trim() && !value.includes('  '), `${code} ${key}`);
      assert.equal(blanks(value), blanks(en[key]), `${code} ${key} changed its gaps`);
      assert.equal(CATALOGUES[code]?.[key], value, `${code} ${key} is served`);
      assert.notEqual(value, en[key], `${code} ${key} is the English sentence`);
      // Nothing a reader would have to look up: no name the database spells with an underscore, no identifier,
      // and no straight apostrophe, which no language here writes.
      assert.doesNotMatch(value, /[a-z]_[a-z]|[0-9a-f]{8}-[0-9a-f]{4}|['`]/u, `${code} ${key}`);
    }
    if (code.startsWith('zh')) assert.ok(!Object.values(own).join('').includes('您'), code);
    assert.equal(languageShownFor(code, 'tmon').code, code);
  }
  // A language held for review is shown the two pages in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'tmon').code, 'en', code);
  // French puts a no-break space before a colon, a semicolon and a question mark; Thai has no full stop; Uzbek no apostrophe.
  for (const key of KEYS) {
    assert.doesNotMatch(TMON.fr![key]!, /[^\u00a0][:;?]/u, `fr ${key}`);
    assert.doesNotMatch(TMON.th![key]!, /\./u, `th ${key}`);
    assert.doesNotMatch(TMON.uz![key]!, /['‘’`]/u, `uz ${key}`);
  }
});

test('a sentence that carries a figure or somebody\'s words ends with it, in every language', () => {
  // `Ending` and `Amount` print the words up to the gap and then the value: whatever a language put after
  // the gap would be cut off, and a word before it that had to agree with a number would be wrong.
  const ending = KEYS.filter((key) => /: \{[a-z]+\}$/u.test(en[key]));
  assert.deepEqual(ending.map((key) => key.slice('tmon.'.length)), [
    'latest', 'earnRate', 'earnOwed', 'earnSales', 'earnGross', 'earnReversed', 'earnPaid', 'earnSale', 'earnShare',
    'earnYours', 'payHold', 'payNow', 'payNowCount', 'payHeld', 'payHeldCount', 'payNext', 'payOpen', 'payAsked',
    'reqTo', 'reqCount', 'reqReference', 'reqPaidOn', 'reqCancelledOn', 'reqWhy',
  ]);
  for (const key of ending) {
    const gap = /\{([a-z]+)\}$/u.exec(en[key])![1];
    for (const code of LANGUAGES) {
      assert.match(TMON[code]![key]!, new RegExp(`[:：][\\s\\u00a0]?\\{${gap}\\}$`, 'u'), `${code} ${key}`);
    }
  }
  // The only gaps anywhere else are the two limits of a destination, which a translator fills.
  const elsewhere = KEYS.filter((key) => blanks(en[key]) !== '' && !ending.includes(key));
  assert.deepEqual(elsewhere, ['tmon.eDestination']);
  assert.equal(blanks(en['tmon.eDestination']), 'max,min');

  // Every sentence handed to `Ending` or `Amount` on the two pages is one of those.
  const cut = new Set<string>();
  for (const page of [EARNINGS_PAGE, PAYOUTS_PAGE]) {
    for (const m of strip(page).matchAll(/<(?:Ending|Amount) words=\{t\('(tmon\.[A-Za-z]+)'\)\}/gu)) cut.add(m[1]!);
  }
  assert.ok(cut.size >= 16, `only ${cut.size} sentences are cut at their gap`);
  for (const key of cut) assert.ok(ending.includes(key as Key), `${key} is cut at its gap and does not end with it`);
  // And every other one with a gap is filled by the translator, whole.
  for (const key of ending) {
    if (cut.has(key)) continue;
    const filled = new RegExp(`t\\('${key.replace('.', '\\.')}', \\{ count: n\\(`, 'u');
    assert.ok(filled.test(EARNINGS_PAGE) || filled.test(PAYOUTS_PAGE), `${key} is neither cut nor filled`);
  }
});

test('eight sentences are what older parts already say, in every language', () => {
  const copies: [Key, Key][] = [
    ['tmon.eyebrow', 'teach.eyebrow'],
    ['tmon.apply', 'teach.apply'],
    ['tmon.paid', 'orders.stPaid'],
    ['tmon.payTitle', 'teach.lPayouts'],
    ['tmon.working', 'rasg.working'],
    ['tmon.eSignedOut', 'rasg.eSignedOut'],
    ['tmon.eRefused', 'guard.eRefused'],
    ['tmon.psCancelled', 'orders.stCancelled'],
  ];
  for (const [here, there] of copies) {
    assert.equal(typeof en[there], 'string', there);
    assert.equal(en[here], en[there], `${here} is not what ${there} says`);
    for (const code of LANGUAGES) {
      assert.equal(TMON[code]![here], CATALOGUES[code]?.[there], `${code}: ${here} is not what ${there} says`);
    }
  }
});

test('every state and every name has a sentence, and every sentence is asked for', () => {
  const said = en as Record<string, string>;
  for (const [names, keys] of [
    [[...EARNING_STATES, 'other'], EARNING_STATE_KEY],
    [[...PAYOUT_STATES, 'other'], PAYOUT_STATE_KEY],
    [MONEY_REFUSALS, MONEY_REFUSAL_KEY],
    [MONEY_NOTES, MONEY_NOTE_KEY],
  ] as [readonly string[], Record<string, string>][]) {
    assert.deepEqual(Object.keys(keys).sort(), [...names].sort());
    for (const name of names) assert.ok(said[keys[name]!], `${name} has no sentence`);
    assert.equal(new Set(Object.values(keys)).size, names.length, 'two names share a sentence');
  }
  // The states are the ones the two tables allow.
  const tables = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort().map((f) => readFileSync(new URL(f, MIGRATIONS), 'utf8')).join('\n');
  for (const state of [...EARNING_STATES, ...PAYOUT_STATES]) assert.ok(tables.includes(`'${state}'`), `${state} is in no migration`);
  // A word the database has and this file does not is said as "a state this page has no word for", never printed.
  assert.equal(earningStateOf('accrued'), 'accrued');
  assert.equal(earningStateOf('written_off'), 'other');
  assert.equal(earningStateOf(null), 'other');
  assert.equal(payoutStateOf('scheduled'), 'scheduled');
  assert.equal(payoutStateOf('on_hold'), 'other');
  assert.equal(payoutStateOf(undefined), 'other');

  // No key is written and then never read, and none is read that was never written.
  const asked = new Set<string>();
  for (const source of [LIB, EARNINGS_PAGE, PAYOUTS_PAGE]) {
    for (const m of strip(source).matchAll(/'(tmon\.[A-Za-z]+)'/gu)) asked.add(m[1]!);
  }
  assert.deepEqual([...asked].sort(), [...KEYS].sort());
});

test('each sentence the two functions raise is read as what it means, and no pattern is left over', () => {
  const reached = new Set<MoneyRefusal>();
  for (const [name, means] of Object.entries(MEANS)) {
    const sentences = raised(name);
    assert.deepEqual([...new Set(sentences.map((s) => s.sentence))].sort(), Object.keys(means).sort(), name);
    for (const { sentence, state } of sentences) {
      const got = moneyRefusalOf({ message: sent(sentence), state });
      assert.deepEqual(got, { ok: false, code: means[sentence] }, `${name}: "${sentence}"`);
      reached.add(got.code);
    }
  }
  // Asking is in the migration that made it; cancelling was made again when notices began to carry facts.
  assert.equal(lastBody('request_instructor_payout').file, '20261259000100_instructor_payout_requests.sql');
  assert.match(lastBody('cancel_instructor_payout').file, /^20261281148000_/u);
  // What the two answer when they do not raise is what `payouts.ts` waits for before it says "done".
  assert.match(lastBody('request_instructor_payout').body, /returns uuid/u);
  assert.match(lastBody('cancel_instructor_payout').body, /return jsonb_build_object\('id', p_payout_id, 'status', 'cancelled'\);/u);

  // Every name that is read from a sentence is reached by a sentence the database really raises.
  assert.deepEqual(
    [...reached].sort(),
    ['acknowledge', 'currency', 'destination', 'gone', 'notYours', 'nothing', 'off', 'signedOut', 'tooLate', 'waiting'],
  );
  // `refused` is whatever else the database said, and `unsure` is no answer at all.
  assert.deepEqual(MONEY_REFUSALS.filter((name) => !reached.has(name)).sort(), ['refused', 'unsure']);
  // Each pattern in the reader matches at least one sentence above.
  const reader = LIB.slice(LIB.indexOf('export function moneyRefusalOf'), LIB.indexOf('export function moneyOutcomeOf'));
  const patterns = [...reader.matchAll(/if \(\/((?:[^/\\\n]|\\.)+)\/u\.test\(text\)\)/gu)].map((m) => new RegExp(m[1]!, 'u'));
  assert.equal(patterns.length, 10);
  const everything = Object.keys(MEANS).flatMap((name) => raised(name).map((s) => sent(s.sentence)));
  for (const pattern of patterns) assert.ok(everything.some((sentence) => pattern.test(sentence)), `${pattern} matches nothing the database says`);

  // The index that keeps one open request to a teacher and a currency is still called what the reader looks for.
  assert.match(tablesOf('20261259000100_instructor_payout_requests.sql'), /create unique index (?:if not exists )?ip_one_open_per_currency/u);
  // The shortest destination the form allows is the shortest the database allows.
  assert.match(lastBody('request_instructor_payout').body, new RegExp(`length\\(v_destination\\) < ${DESTINATION_MIN}\\b`, 'u'));
});

function tablesOf(file: string): string {
  return readFileSync(new URL(file, MIGRATIONS), 'utf8');
}

test('what is not a sentence of theirs is read by its state, and no state at all is nobody knowing', () => {
  // Two requests at once: the second meets the index, not the function's own check.
  assert.deepEqual(
    moneyRefusalOf({ message: 'duplicate key value violates unique constraint "ip_one_open_per_currency"', state: '23505' }),
    { ok: false, code: 'waiting' },
  );
  // Some other duplicate is not "a request is already waiting".
  assert.deepEqual(moneyRefusalOf({ message: 'duplicate key value violates unique constraint "instructor_payouts_pkey"', state: '23505' }), { ok: false, code: 'refused' });
  // A policy or a missing grant: the caller may not.
  assert.deepEqual(moneyRefusalOf({ message: 'permission denied for function request_instructor_payout', state: '42501' }), { ok: false, code: 'notYours' });
  // Text that is not an id, should the route's own check ever be passed.
  assert.deepEqual(moneyRefusalOf({ message: 'invalid input syntax for type uuid: "x"', state: '22P02' }), { ok: false, code: 'refused' });
  // A session that ran out.
  assert.deepEqual(moneyRefusalOf({ message: 'JWT expired', state: 'PGRST301' }), { ok: false, code: 'signedOut' });
  // Not an answer from the database: nobody can say whether a request for money was recorded.
  for (const error of [null, undefined, {}, { message: 'fetch failed' }, { message: 'that payout is not yours', state: '' }, { message: 'connection failure', state: '08006' }]) {
    assert.deepEqual(moneyRefusalOf(error), { ok: false, code: 'unsure' });
  }
  // Their sentence said by something else (a longer sentence that only starts the same) is not taken for theirs.
  assert.deepEqual(moneyRefusalOf({ message: 'that payout does not exist any more, or never did', state: '23514' }), { ok: false, code: 'refused' });
  assert.deepEqual(moneyRefusalOf({ message: 'choose the currency to be paid in, then try again', state: '22023' }), { ok: false, code: 'refused' });

  const status = Object.fromEntries(MONEY_REFUSALS.map((name) => [name, moneyStatusOf(name)]));
  assert.deepEqual(status, {
    signedOut: 401, off: 403, currency: 422, destination: 422, acknowledge: 422, nothing: 409, waiting: 409,
    gone: 404, notYours: 403, tooLate: 409, refused: 422, unsure: 502,
  });
});

test('a request needs a currency, somewhere a person could send it, and the tick itself', () => {
  assert.deepEqual(
    checkPayoutAsk({ currency: ' ugx ', destination: '  Mobile money 0772 000 000  ', acknowledgeTax: true }),
    { ok: true, value: { currency: 'UGX', destination: 'Mobile money 0772 000 000' } },
  );
  for (const currency of ['', 'UG', 'UGXX', 'U1X', 12, null, undefined]) {
    assert.deepEqual(checkPayoutAsk({ currency, destination: 'Bank 123', acknowledgeTax: true }), { ok: false, code: 'currency' });
  }
  for (const destination of ['', '  ', 'ab', 42, null, undefined]) {
    assert.deepEqual(checkPayoutAsk({ currency: 'UGX', destination, acknowledgeTax: true }), { ok: false, code: 'destination' });
  }
  // Silence, and anything that only looks like agreement, is not agreement.
  for (const acknowledgeTax of [false, undefined, null, 'true', 1, 'on']) {
    assert.deepEqual(checkPayoutAsk({ currency: 'UGX', destination: 'Bank 123', acknowledgeTax }), { ok: false, code: 'acknowledge' });
  }
  // The first thing wrong is the one said, in the order of the form.
  assert.deepEqual(checkPayoutAsk({}), { ok: false, code: 'currency' });
  assert.deepEqual(checkPayoutAsk(null), { ok: false, code: 'currency' });
  assert.deepEqual(checkPayoutAsk('UGX'), { ok: false, code: 'currency' });

  // A long destination is refused, not shortened: the end of an account number is not optional.
  assert.equal(DESTINATION_MIN, 3);
  assert.equal(DESTINATION_MAX, 300);
  const longest = 'x'.repeat(DESTINATION_MAX);
  assert.deepEqual(checkPayoutAsk({ currency: 'UGX', destination: longest, acknowledgeTax: true }), { ok: true, value: { currency: 'UGX', destination: longest } });
  assert.deepEqual(checkPayoutAsk({ currency: 'UGX', destination: `${longest}x`, acknowledgeTax: true }), { ok: false, code: 'destination' });
  // A letter is one character whatever it takes to store it.
  assert.equal(checkPayoutAsk({ currency: 'UGX', destination: '𞤀𞤁𞤂', acknowledgeTax: true }).ok, true);
  assert.equal(checkPayoutAsk({ currency: 'UGX', destination: 'بنك', acknowledgeTax: true }).ok, true);

  const id = '7F1E2D3C-4B5A-4C6D-8E7F-9A0B1C2D3E4F';
  assert.deepEqual(checkPayoutCancel({ payoutId: id }), { ok: true, value: { payoutId: id.toLowerCase() } });
  for (const payoutId of ['', 'not-an-id', `${id}x`, "7f1e2d3c-4b5a-4c6d-8e7f-9a0b1c2d3e4f' or 1=1", 7, null, undefined]) {
    assert.deepEqual(checkPayoutCancel({ payoutId }), { ok: false, code: 'refused' });
  }
  assert.deepEqual(checkPayoutCancel(null), { ok: false, code: 'refused' });
});

test('a reply is done only when it says so by name, and anything unreadable is nobody knowing', () => {
  for (const note of MONEY_NOTES) assert.deepEqual(moneyOutcomeOf(200, { ok: true, note }), { ok: true, note });
  for (const code of MONEY_REFUSALS) {
    assert.deepEqual(moneyOutcomeOf(moneyStatusOf(code), { ok: false, code, message: 'whatever the route says in English' }), { ok: false, code });
  }
  const unsure = { ok: false, code: 'unsure' };
  // A 2xx that does not say it was done, or names nothing this file knows.
  assert.deepEqual(moneyOutcomeOf(200, null), unsure);
  assert.deepEqual(moneyOutcomeOf(200, {}), unsure);
  assert.deepEqual(moneyOutcomeOf(200, { ok: true }), unsure);
  assert.deepEqual(moneyOutcomeOf(200, { ok: true, note: 'paid' }), unsure);
  assert.deepEqual(moneyOutcomeOf(200, { ok: 'true', note: 'requested' }), unsure);
  assert.deepEqual(moneyOutcomeOf(200, { ok: false, code: 'refused' }), unsure);
  assert.deepEqual(moneyOutcomeOf(204, 'done'), unsure);
  // What the route answered before 2026-11-30: a sentence and no name.
  assert.deepEqual(moneyOutcomeOf(200, { ok: true, message: 'Requested.' }), unsure);
  assert.deepEqual(moneyOutcomeOf(403, { ok: false, message: 'Payouts are not switched on yet.' }), unsure);
  // A refusal with a name nobody gave it, a gateway's page, a redirect to the sign-in page.
  assert.deepEqual(moneyOutcomeOf(422, { ok: false, code: 'forbidden' }), unsure);
  assert.deepEqual(moneyOutcomeOf(500, null), unsure);
  assert.deepEqual(moneyOutcomeOf(502, '<html>Bad gateway</html>'), unsure);
  assert.deepEqual(moneyOutcomeOf(403, { ok: true, code: 'notYours' }), unsure);
  assert.deepEqual(moneyOutcomeOf(302, { ok: true, note: 'requested' }), unsure);
});

test('what the database answers is read field by field, and a figure that is missing is not nought', () => {
  const total = { currency: 'UGX', entries: 3, owedMinor: '150000', grossMinor: '300000', paidMinor: '0', reversedMinor: '0' };
  const entry = {
    id: 'e1', accruedAt: '2026-11-02T08:00:00+00:00', currency: 'UGX', grossMinor: '100000', sharePercent: 50,
    netMinor: '50000', status: 'accrued', courseTitle: '  Tajwid for beginners  ',
  };
  const statement = readEarnings({ payoutsEnabled: false, sharePercent: '62.5', byCurrency: [total], entries: [entry] });
  assert.deepEqual(statement, {
    payoutsEnabled: false,
    sharePercent: 62.5,
    totals: [total],
    entries: [{
      id: 'e1', accruedAt: '2026-11-02T08:00:00+00:00', currency: 'UGX', grossMinor: '100000', netMinor: '50000',
      sharePercent: 50, state: 'accrued', courseTitle: 'Tajwid for beginners',
    }],
  });
  // An amount is the string it arrived as, however large: it is never made a `Number`.
  const large = readEarnings({ byCurrency: [{ ...total, owedMinor: '900719925474099312' }], entries: [] });
  assert.equal(large?.totals[0]?.owedMinor, '900719925474099312');
  assert.equal(readEarnings({ byCurrency: [{ ...total, owedMinor: 150000 }], entries: [] })?.totals[0]?.owedMinor, '150000');
  // Nothing said the rate or whether payouts are on: neither is guessed.
  assert.deepEqual(readEarnings({ byCurrency: [], entries: [] }), { payoutsEnabled: null, sharePercent: null, totals: [], entries: [] });
  assert.equal(readEarnings({ sharePercent: 150, byCurrency: [], entries: [] })?.sharePercent, null);
  assert.equal(readEarnings({ sharePercent: 'half', byCurrency: [], entries: [] })?.sharePercent, null);
  // A state this file has no word for, a date that is not one and a title of spaces are said as such, not printed.
  const odd = readEarnings({ byCurrency: [total], entries: [{ ...entry, status: 'written_off', accruedAt: 'soon', courseTitle: '   ', sharePercent: null }] });
  assert.deepEqual(odd?.entries[0], {
    id: 'e1', accruedAt: null, currency: 'UGX', grossMinor: '100000', netMinor: '50000', sharePercent: null, state: 'other', courseTitle: null,
  });
  // A statement with a figure missing is unread as a whole: one currency does not quietly go.
  for (const broken of [
    null, undefined, 'statement', [], {}, { byCurrency: [total] }, { entries: [] }, { byCurrency: {}, entries: [] },
    { byCurrency: [{ ...total, owedMinor: undefined }], entries: [] },
    { byCurrency: [{ ...total, owedMinor: '-5' }], entries: [] },
    { byCurrency: [{ ...total, owedMinor: '12.5' }], entries: [] },
    { byCurrency: [{ ...total, owedMinor: 1.5 }], entries: [] },
    { byCurrency: [{ ...total, owedMinor: '' }], entries: [] },
    { byCurrency: [{ ...total, currency: 'shillings' }], entries: [] },
    { byCurrency: [{ ...total, entries: -1 }], entries: [] },
    { byCurrency: [total, null], entries: [] },
    { byCurrency: [total], entries: [{ ...entry, netMinor: 'NaN' }] },
    { byCurrency: [total], entries: [{ ...entry, id: 7 }] },
    { byCurrency: [total], entries: ['e1'] },
  ]) {
    assert.equal(readEarnings(broken), null, JSON.stringify(broken));
  }

  const option = {
    currency: 'UGX', eligibleMinor: '100000', eligibleEntries: 2, heldMinor: '50000', heldEntries: 1,
    nextEligibleAt: '2026-12-10T00:00:00+00:00', openPayout: null,
  };
  assert.deepEqual(readPayoutOptions({ payoutsEnabled: true, holdDays: 14, currencies: [option] }), {
    payoutsEnabled: true,
    holdDays: 14,
    currencies: [{
      currency: 'UGX', eligibleMinor: '100000', eligibleEntries: 2, heldMinor: '50000', heldEntries: 1,
      nextEligibleAt: '2026-12-10T00:00:00+00:00', open: null,
    }],
  });
  const waiting = readPayoutOptions({
    payoutsEnabled: true, holdDays: 'a fortnight',
    currencies: [{ ...option, nextEligibleAt: null, openPayout: { id: 'p1', amountMinor: '100000', requestedAt: '2026-11-20T09:00:00+00:00' } }],
  });
  assert.equal(waiting?.holdDays, null);
  assert.deepEqual(waiting?.currencies[0]?.open, { amountMinor: '100000', requestedAt: '2026-11-20T09:00:00+00:00' });
  for (const broken of [
    null, {}, { payoutsEnabled: true }, { currencies: [] },
    // Whether payouts are on decides whether a form is drawn: an answer that does not say is not an answer.
    { payoutsEnabled: 'true', currencies: [] }, { payoutsEnabled: null, currencies: [] },
    { payoutsEnabled: true, currencies: [{ ...option, eligibleMinor: null }] },
    { payoutsEnabled: true, currencies: [{ ...option, eligibleEntries: '2 sales' }] },
    // Something is waiting and its amount cannot be said: the form must not offer that currency again.
    { payoutsEnabled: true, currencies: [{ ...option, openPayout: {} }] },
    { payoutsEnabled: true, currencies: [{ ...option, openPayout: 'p1' }] },
    { payoutsEnabled: true, currencies: [{ ...option, openPayout: { amountMinor: '-1' } }] },
  ]) {
    assert.equal(readPayoutOptions(broken), null, JSON.stringify(broken));
  }

  const id = '7f1e2d3c-4b5a-4c6d-8e7f-9a0b1c2d3e4f';
  const payout = {
    id, amountMinor: '100000', currency: 'UGX', status: 'failed', requestedAt: '2026-11-20T09:00:00+00:00',
    completedAt: null, cancelledAt: null, failureReason: ' The number was not registered. ', destination: 'MTN 0772 000 000',
    provider: 'manual', providerReference: '', itemCount: 2,
  };
  assert.deepEqual(readPayouts([payout]), [{
    id, currency: 'UGX', amountMinor: '100000', state: 'failed', requestedAt: '2026-11-20T09:00:00+00:00', completedAt: null,
    cancelledAt: null, failureReason: 'The number was not registered.', destination: 'MTN 0772 000 000', providerReference: null, itemCount: 2,
  }]);
  assert.deepEqual(readPayouts([]), []);
  assert.equal(readPayouts([{ ...payout, status: 'on_hold' }])?.[0]?.state, 'other');
  // A request whose id is not an id gets no cancel button, so the list is unread rather than half shown.
  for (const broken of [null, undefined, {}, 'none', [null], [{ ...payout, id: 'p1' }], [{ ...payout, amountMinor: undefined }], [{ ...payout, currency: 'ugx' }]]) {
    assert.equal(readPayouts(broken), null, JSON.stringify(broken));
  }

  // How many are asked for is how many the pages say they list.
  assert.equal(EARNINGS_LISTED, 50);
  assert.equal(PAYOUTS_LISTED, 20);
  assert.match(EARNINGS_PAGE, /rpc\('my_earnings', \{ p_limit: EARNINGS_LISTED \}\)/u);
  assert.match(PAYOUTS_PAGE, /rpc\('my_payouts', \{ p_limit: PAYOUTS_LISTED \}\)/u);
  assert.match(EARNINGS_PAGE, /statement\.entries\.length >= EARNINGS_LISTED/u);
  assert.match(PAYOUTS_PAGE, /payouts\.length >= PAYOUTS_LISTED/u);
  // No amount is turned into a number in the file that reads them.
  assert.doesNotMatch(strip(LIB), /Number\(r\??\.[a-zA-Z]*Minor|parseInt|parseFloat/u);
});

test('the words the page hands the form are whole, in its language and in its digits', () => {
  for (const code of ['en', 'ar', 'fa', 'bn', 'fr', 'th'] as const) {
    const t = translator(code);
    const n = (value: number) => formatNumber(code, value);
    const words = moneyWords(t, n);
    const flat: [string, string][] = [];
    const walk = (at: string, value: unknown) => {
      if (typeof value === 'string') flat.push([at, value]);
      else for (const [k, v] of Object.entries(value as object)) walk(`${at}.${k}`, v);
    };
    walk('words', words);
    assert.equal(flat.length, 12 + MONEY_NOTES.length + MONEY_REFUSALS.length);
    for (const [at, value] of flat) {
      // Nothing is missing, nothing is a key's name, and no gap is left for the form to forget.
      assert.ok(value.trim() !== '', `${code} ${at} is empty`);
      assert.doesNotMatch(value, /^tmon\./u, `${code} ${at} is a key`);
      assert.equal(blanks(value), '', `${code} ${at} keeps a gap`);
    }
    // The two limits are filled in already, in the reader's digits.
    assert.ok(words.refusals.destination.includes(n(DESTINATION_MIN)), code);
    assert.ok(words.refusals.destination.includes(n(DESTINATION_MAX)), code);
    assert.equal(words.refusals.unsure, t('tmon.eUnsure'));
    assert.equal(words.notes.requested, t('tmon.nRequested'));
  }
  assert.equal(formatNumber('fa', 300) === formatNumber('en', 300), false, 'the test compared nothing: Persian digits are the English ones');
  assert.equal(formatNumber('bn', 300) === formatNumber('en', 300), false, 'the test compared nothing: Bengali digits are the English ones');
});

test('the form runs in the browser and is handed everything it says', () => {
  assert.match(FORM, /^'use client';/u);
  const bare = strip(FORM);
  // No catalogue and no translator: a client file that imports one sends every sentence to the browser.
  assert.doesNotMatch(bare, /@\/lib\/i18n|translator|useT\(|tmon\./u);
  // Nothing that asks the database either: the one module it reads is the one that asks nobody anything.
  assert.deepEqual([...bare.matchAll(/from '([^']+)'/gu)].map((m) => m[1]), ['react', 'next/navigation', '@/lib/teacher-money']);
  assert.deepEqual([...strip(LIB).matchAll(/^import (type )?.*$/gmu)].map((m) => m[0]), ["import type { MessageKey } from './i18n/messages/en.ts';"]);
  // What came back is read by name, and a request that could not be made is nobody knowing.
  assert.match(bare, /moneyOutcomeOf\(response\.status, await response\.json\(\)\.catch\(\(\) => null\)\)/u);
  assert.match(bare, /catch \{\s+return \{ ok: false, code: 'unsure' \};/u);
  // A refusal is the reader's sentence for its name, never what the route wrote.
  assert.equal([...bare.matchAll(/words\.refusals\[refusal\]/gu)].length, 2);
  assert.match(bare, /words\.notes\[done\]/u);
  assert.doesNotMatch(bare, /\.message\b|\.error\b/u);
  // What a person can put right is said before anybody is asked, and a second press does nothing while the first is out.
  assert.match(bare, /const checked = checkPayoutAsk\(payload\);\s+if \(!checked\.ok\) \{\s+setRefusal\(checked\.code\);\s+return;/u);
  // The guard is a ref and not the state that greys the button: two presses in one instant both see the old state.
  assert.match(bare, /if \(inFlight\.current \|\| !chosen\) return;/u);
  assert.match(bare, /async function cancel\(\) \{\s+if \(inFlight\.current\) return;\s+inFlight\.current = true;/u);
  assert.doesNotMatch(bare, /if \(busy\b/u);
  // It is set before anything is awaited and let go when the answer is in, whatever the answer.
  assert.equal([...bare.matchAll(/inFlight\.current = true;\s+(?:setRefusal\(null\);\s+)?setBusy\(true\);\s+const outcome = await send\(/gu)].length, 2);
  assert.equal([...bare.matchAll(/const outcome = await send\([^\n]+\);\s+inFlight\.current = false;\s+setBusy\(false\);/gu)].length, 2);
  // Only `true` is sent as agreement, and it is the box's own state.
  assert.match(bare, /acknowledgeTax: acknowledge \}/u);
  // What was done stays above whatever the form has become: all three shapes of the form say it.
  assert.equal([...bare.matchAll(/\{said\}/gu)].length, 3);
  // No English of its own: every text between tags is a word it was handed.
  const text = [...bare.matchAll(/>\s*([A-Z][a-z]+(?: [a-z]+)+[.:]?)\s*</gu)].map((m) => m[1]);
  assert.deepEqual(text, []);
  assert.doesNotMatch(bare, /(?:placeholder|aria-label|title)="[A-Za-z]/u);
  // Where the money should go is somebody's own words, in their own direction; a currency code reads left to right.
  assert.match(bare, /<textarea[\s\S]*?dir="auto"/u);
  assert.match(bare, /<select id=\{`\$\{id\}-currency`\}[^\n]*dir="ltr"/u);
});

test('the route answers by name and never sends on what the database said', () => {
  const bare = strip(ROUTE);
  // Every name has this route's own English beside it, for somebody reading the reply by hand.
  const said = /const SAID: Record<MoneyRefusal, string> = \{([\s\S]*?)\n\};/u.exec(bare)?.[1] ?? '';
  assert.deepEqual([...said.matchAll(/^\s+([a-zA-Z]+): '/gmu)].map((m) => m[1]).sort(), [...MONEY_REFUSALS].sort());
  // The reply is built in two places only, and neither is handed an error's own words.
  assert.equal([...bare.matchAll(/NextResponse\.json\(/gu)].length, 2);
  assert.match(bare, /NextResponse\.json\(\{ ok: false, code: failure\.code, message \}, \{ status \}\)/u);
  assert.match(bare, /NextResponse\.json\(\{ ok: true, note \}\)/u);
  assert.doesNotMatch(bare, /error\.message|\.message\b|String\(error|details|hint/u);
  // Nobody signed out reaches the database, and the name for that is the one the form knows.
  assert.match(bare, /if \(!user\) return fail\(\{ ok: false, code: 'signedOut' \}\);/u);
  assert.ok(bare.indexOf("if (!user) return fail") < bare.indexOf('requestPayout(supabase'), 'the request is made before the session is read');

  // The two writes read the database's sentence to choose a name, log it, and return the name alone.
  const teacher = strip(MUTATIONS.slice(MUTATIONS.indexOf('const unanswered'), MUTATIONS.indexOf('export async function completePayout')));
  assert.match(teacher, /const failure = moneyRefusalOf\(\{ message: error\.message, state: error\.code \}\);/u);
  assert.match(teacher, /console\.error\(`teacher payouts: \$\{what\} was \$\{failure\.code\}: \$\{error\.message\}`\);/u);
  assert.match(teacher, /return failure;/u);
  // The sentence goes to two places, the reader of names and the log, and what is returned has no room for it.
  assert.equal([...teacher.matchAll(/error\.message/gu)].length, 2);
  assert.doesNotMatch(teacher, /mapPayoutError\(|message: String|PayoutOutcome/u);
  // A request that never came back has no state, so it is nobody knowing; so is "done" with no id.
  assert.match(teacher, /const unanswered = \(\) => \(\{ data: null, error: \{ code: '', message: 'the request could not be made' \} \}\);/u);
  assert.equal([...teacher.matchAll(/\.then\(\(r\) => r, unanswered\)/gu)].length, 2);
  assert.match(teacher, /if \(typeof data !== 'string' \|\| data === ''\) \{[\s\S]*?return \{ ok: false, code: 'unsure' \};/u);
  assert.match(teacher, /if \(reply\.status !== 'cancelled'\) \{[\s\S]*?return \{ ok: false, code: 'unsure' \};/u);
  // The teacher is never asked for an amount: the database works it out.
  assert.doesNotMatch(teacher, /p_amount|amountMinor/u);
  assert.match(teacher, /p_acknowledge_tax: true,/u);
});

test('the two pages are in the reader\'s language, and say so when they could not read', () => {
  for (const [name, source] of [['earnings', EARNINGS_PAGE], ['payouts', PAYOUTS_PAGE]] as const) {
    const bare = strip(source);
    assert.match(bare, /languageShownFor\(locale, 'tmon'\)/u, name);
    assert.match(bare, /const frame = shown\.code !== locale \? \{ lang: shown\.code, dir: shown\.dir \} : \{\};/u, name);
    // Money is written by the file every translated page uses, never by the English formatter.
    assert.doesNotMatch(bare, /formatMinor|@\/lib\/money'|toLocaleString|Intl\./u, name);
    // A day, a count and a rate are in the reader's own digits and calendar.
    assert.match(bare, /formatDay\(shown\.code, /u, name);
    assert.match(bare, /formatNumber\(shown\.code, value\)/u, name);
    // No English of its own between tags, and none in an attribute a reader hears.
    const text = [...bare.matchAll(/>\s*([A-Z][a-z]+(?: [a-z]+)+[.:]?)\s*</gu)].map((m) => m[1]);
    assert.deepEqual(text, [], name);
    assert.doesNotMatch(bare, /(?:placeholder|aria-label|title)="[A-Za-z]/u, name);
    // Nobody is turned away for the role they hold: the money is theirs whether or not they still teach.
    assert.doesNotMatch(bare, /redirect\('\/(?:dashboard|teach)'\)|notFound\(\)/u, name);
    assert.match(bare, /const teaches = instructor !== false \|\| owner !== false;/u, name);
    // The page that says the site broke is not what a teacher gets when a read fails.
    assert.doesNotMatch(bare, /throw /u, name);
    // A currency code is a heading read left to right.
    assert.match(bare, /className="tmon-code"><bdi dir="ltr">/u, name);
  }
  const earnings = strip(EARNINGS_PAGE);
  assert.match(earnings, /statement === null \? \(\s+<div className="notice error" role="alert" data-tmon-state="unread">/u);
  // The rate is printed when the database said it, and at no other time: nothing here writes a figure of its own.
  assert.match(earnings, /statement !== null && statement\.sharePercent !== null && \(/u);
  assert.doesNotMatch(earnings, /\?\? 50|\|\| 50|DEFAULT_SHARE/u);
  // "Paid" and "reversed" lines appear when there is something to say, asked of the digits.
  assert.match(earnings, /const positive = \(minor: string\) => \/\[1-9\]\/u\.test\(minor\);/u);

  const payouts = strip(PAYOUTS_PAGE);
  // The two reads fail apart: what can be asked for unread takes the form away, the history unread does not.
  assert.match(payouts, /options === null \? \(\s+<div className="notice error" role="alert" data-tmon-state="options-unread">/u);
  assert.match(payouts, /payouts === null \? \(\s+<div className="notice error" role="alert" data-tmon-state="requests-unread">/u);
  const unreadBranch = payouts.slice(payouts.indexOf('data-tmon-state="options-unread"'), payouts.indexOf("t('tmon.reqTitle')"));
  assert.equal([...payouts.matchAll(/<PayoutRequestForm /gu)].length, 1);
  assert.ok(unreadBranch.includes('<PayoutRequestForm '), 'the form is not in the branch that read what can be asked for');
  // A currency is offered only with something out of its hold, nothing already waiting, and an amount that can be written.
  assert.match(payouts, /return c\.eligibleEntries > 0 && c\.open === null && amount \? \[\{ currency: c\.currency, amount \}\] : \[\];/u);
  // Only a request finance has not taken up can be cancelled from here.
  assert.match(payouts, /\{p\.state === 'scheduled' && <CancelPayoutButton payoutId=\{p\.id\} words=\{cancelWords\} \/>\}/u);
  // A teacher is not sent to the desk where finance works the queue.
  assert.doesNotMatch(payouts, /\/admin\/payouts/u);
  assert.doesNotMatch(earnings, /\/admin\//u);

  // An amount that cannot be written is said to be unread, in the reader's words, and never printed as it arrived.
  assert.match(strip(MONEY), /amount \? <Ending words=\{words\} gap="amount" value=\{amount\} ltr \/> : <Ending words=\{words\} gap="amount" value=\{unread\} \/>/u);
  assert.doesNotMatch(strip(MONEY), /\{minor\}|\{currency\}<|formatMinor/u);
});
