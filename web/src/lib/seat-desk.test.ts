import assert from 'node:assert/strict';
import { randomInt } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

import { LOCALES, formatDateTime, formatDay, formatNumber, languageShownFor, translator } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { SEAT } from './i18n/messages/seat.ts';
import { readDigits } from './revenue-share.ts';
import {
  BATCH_MAX,
  BATCH_MIN,
  SEAT_ENGLISH,
  SEAT_OUTCOMES,
  batchOf,
  codeStateOf,
  isSeatId,
  isShownCode,
  seatOutcomeOf,
  seatReasonOf,
  seatStatusOf,
  shownCodesOf,
} from './seat-desk.ts';
import { formatSeatCode, generateSeatCode } from './seats.ts';

// The desk an institution's administrators make and withdraw codes at, on
// `/institution/seats`: put into the reader's language on 2026-11-28, and its
// two writes answered by name.

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const LANGUAGES = LOCALES.map((l) => l.code).filter((code) => code !== 'en' && !Object.hasOwn(HELD_FOR_REVIEW, code));
const blanks = (text: string) => [...text.matchAll(/\{([a-zA-Z]+)\}/gu)].map((m) => m[1]).sort().join(',');
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/^\s*\/\/.*$/gmu, '');
/** Prose written straight into the markup: words between a tag's end and the next tag's start. */
const proseIn = (source: string) =>
  [...source.matchAll(/>\s*([A-Za-z][A-Za-z ,.'’:—-]*[A-Za-z.:])\s*(?=<|\{)/gu)].map((m) => m[1]!.trim()).filter((text) => /[A-Za-z]{3,}/u.test(text));
/** A quoted sentence: two words or more, which no class name, key or address is. */
const quotedIn = (source: string) =>
  [...source.matchAll(/["']([^"'\n]*[A-Za-z]+ [A-Za-z]+[^"'\n]*)["']/gu)].map((m) => m[1]!).filter((text) => text !== 'use client' && !/^[a-z0-9 -]+$/u.test(text));

const PAGE = read('../app/institution/seats/page.tsx');
const DESK = read('../app/institution/seats/seats-desk.tsx');
const READER = read('../app/institution/reader.ts');
const ROUTE = read('../app/api/institution/route.ts');
const SQL = read('../../../supabase/migrations/20261281002600_institution_seats.sql');
type Key = keyof typeof en;
const KEYS = (Object.keys(en) as Key[]).filter((key) => key.startsWith('seat.'));
// A word that is also the English one: "Invoice" in Filipino.
const SAME = new Set(['fil seat.oInvoice']);
const COUNTS = ['seat.tBought', 'seat.tUsed', 'seat.tLeft', 'seat.oMade', 'seat.oUsed', 'seat.oWithdrawn'] as const;
const STATES = ['seat.cUnused', 'seat.cUsed', 'seat.cWithdrawn', 'seat.cWithdrawnUsed'] as const;
const REASONS = [
  'seat.eSignedOut', 'seat.eNotAdmin', 'seat.eClosed', 'seat.eOrderGone', 'seat.eCodeGone', 'seat.eNotEnough', 'seat.eCount',
  'seat.eReason', 'seat.eRefused', 'seat.eUnsureIssue', 'seat.eUnsureVoid',
] as const;

test('seat. is written in every language the institution pages are', () => {
  assert.equal(KEYS.length, 59);
  assert.deepEqual(Object.keys(SEAT).sort(), [...LANGUAGES].sort());
  for (const code of LANGUAGES) {
    const own = SEAT[code];
    assert.ok(own, code);
    assert.deepEqual(Object.keys(own).sort(), [...KEYS].sort(), code);
    for (const key of KEYS) {
      const value: string = own[key]!;
      assert.ok(value.trim() !== '' && value === value.trim(), `${code} ${key}`);
      assert.equal(blanks(value), blanks(en[key]), `${code} ${key} changed its gaps`);
      assert.equal(CATALOGUES[code]?.[key], value, `${code} ${key} is served`);
      if (!SAME.has(`${code} ${key}`)) assert.notEqual(value, en[key], `${code} ${key} is the English sentence`);
    }
    if (code.startsWith('zh')) assert.ok(!Object.values(own).join('').includes('您'), code);
    // Written wherever the rest of the page is, so the page is one language.
    assert.equal(languageShownFor(code, 'seat').code, code);
    assert.equal(languageShownFor(code, 'inst').code, code);
  }
  // A language held for review is shown the page in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'seat').code, 'en', code);
});

test('the five sentences an older part already says are said as that part says them', () => {
  const twins: [Key, Key][] = [
    ['seat.oVersion', 'panel.version'],
    ['seat.wCancel', 'action.cancel'],
    ['seat.eSignedOut', 'iadm.eSignedOut'],
    ['seat.eNotAdmin', 'iadm.eNotAdmin'],
    ['seat.eRefused', 'iadm.eRefused'],
  ];
  for (const [mine, theirs] of twins) assert.equal(en[mine], en[theirs], mine);
  for (const code of LANGUAGES) {
    // Copied, not borrowed: the key is this part's own, so a hold on the
    // older part cannot put an English word onto the desk.
    for (const [mine, theirs] of twins) assert.equal(SEAT[code]![mine], CATALOGUES[code]?.[theirs], `${code} ${mine}`);
  }
});

test('one thing has one name, and things that differ are told apart', () => {
  for (const code of [...LANGUAGES, 'en'] as const) {
    const t = translator(code);
    const all = (keys: readonly Key[]) => keys.map((key) => t(key));
    assert.equal(new Set(all(COUNTS)).size, 6, `${code}: ${all(COUNTS).join(' | ')}`);
    assert.equal(new Set(all(STATES)).size, 4, `${code}: ${all(STATES).join(' | ')}`);
    assert.equal(new Set(all(REASONS)).size, REASONS.length, code);
    assert.notEqual(t('seat.iDo'), t('seat.iDoing'), code);
    assert.notEqual(t('seat.nCopy'), t('seat.nCopied'), code);
    // The button that opens the box and the button that withdraws.
    assert.notEqual(t('seat.wOpen'), t('seat.wDo'), code);
    // Withdrawn, withdrawn with the course taken away, and withdrawn already.
    assert.equal(new Set(all(['seat.wDone', 'seat.wDoneUsed', 'seat.wAlready'])).size, 3, code);
    // What withdrawing does to a code nobody used and to one somebody did.
    assert.notEqual(t('seat.wUnused'), t('seat.wUsed'), code);
    assert.equal(new Set(all(['seat.nTitle', 'seat.cTitle', 'seat.bTitle'])).size, 3, code);
  }
});

test('a sentence is shaped for the place the desk puts it', () => {
  for (const code of [...LANGUAGES, 'en'] as const) {
    const t = translator(code);
    // A count, a day, a moment and a reference follow a colon, so that no word has to agree with a number or a date.
    for (const key of COUNTS) assert.match(t(key), /[:：]\s?\{count\}$/u, `${code} ${key}`);
    for (const key of ['seat.cMade', 'seat.cUsedOn'] as const) assert.match(t(key), /[:：]\s?\{when\}$/u, `${code} ${key}`);
    assert.match(t('seat.oRecorded'), /[:：]\s?\{day\}$/u, code);
    assert.match(t('seat.oInvoice'), /[:：]\s?\{reference\}$/u, code);
    // Followed by what somebody typed.
    assert.match(t('seat.cWhy'), /[:：]$/u, code);
    // A question is asked as one. (Thai asks with a word and no mark.)
    if (code !== 'th') for (const key of ['seat.iLabel', 'seat.wLabel'] as const) assert.match(t(key), /[?？؟]$/u, `${code} ${key}`);
    // A heading, a label, a button and a badge carry no full stop.
    for (const key of [
      'seat.iLabel', 'seat.iDo', 'seat.nTitle', 'seat.nCopy', 'seat.nCopied', 'seat.nPrint', 'seat.cTitle', 'seat.wOpen', 'seat.wLabel',
      'seat.wDo', 'seat.wCancel', 'seat.bTitle', ...STATES,
    ] as const) {
      assert.doesNotMatch(t(key), /[.。।۔]$/u, `${code} ${key}`);
    }
    for (const key of KEYS) {
      // No number is spelt in digits and no address is spelt out: the page puts those in.
      assert.doesNotMatch(t(key), /\p{Nd}/u, `${code} ${key}`);
      assert.doesNotMatch(t(key), /@|https?:|ayahspring/iu, `${code} ${key}`);
    }
  }
  // Nothing is called a seat: a school buys, makes and gives out codes.
  for (const key of KEYS) assert.doesNotMatch(en[key], /\bseats?\b|\bissu|\bvoid|\bclaim|\bredeem/iu, key);
  // French puts a no-break space before a colon, a semicolon and a question mark.
  for (const value of Object.values(SEAT.fr!)) assert.doesNotMatch(value!, /[^\u00a0][:;?!]/u, value!);
  // Uzbek writes its two apostrophes with U+02BB and U+02BC, never a quotation mark.
  for (const value of Object.values(SEAT.uz!)) assert.doesNotMatch(value!, /['’‘`]/u, value!);
  // Thai has no full stops.
  for (const value of Object.values(SEAT.th!)) assert.doesNotMatch(value!, /\./u, value!);
});

test('every answer has a name, a status of its own kind, and an English sentence', () => {
  assert.equal(SEAT_OUTCOMES.length, 10);
  for (const name of SEAT_OUTCOMES) {
    assert.ok(seatStatusOf(name) >= 400, name);
    assert.ok(SEAT_ENGLISH[name].length > 10, name);
  }
  assert.equal(seatStatusOf('not_signed_in'), 401);
  assert.equal(seatStatusOf('not_an_admin'), 403);
  assert.equal(seatStatusOf('order_not_found'), 404);
  assert.equal(seatStatusOf('code_not_found'), 404);
  assert.equal(seatStatusOf('closed'), 409);
  assert.equal(seatStatusOf('not_enough'), 409);
  assert.equal(seatStatusOf('count'), 422);
  assert.equal(seatStatusOf('reason'), 422);
  assert.equal(seatStatusOf('refused'), 500);
  assert.equal(seatStatusOf('unconfirmed'), 502);
  // The English beside a name says what the reader's sentence says.
  assert.equal(SEAT_ENGLISH.not_an_admin, en['seat.eNotAdmin']);
  assert.equal(SEAT_ENGLISH.closed, en['seat.eClosed']);
  assert.equal(SEAT_ENGLISH.order_not_found, en['seat.eOrderGone']);
  assert.equal(SEAT_ENGLISH.code_not_found, en['seat.eCodeGone']);
  assert.equal(SEAT_ENGLISH.reason, en['seat.eReason']);
  assert.equal(SEAT_ENGLISH.refused, en['seat.eRefused']);
  // Not knowing is never said as nothing having happened.
  assert.doesNotMatch(SEAT_ENGLISH.unconfirmed, /Nothing was|No code was/u);
  for (const key of ['seat.eUnsureIssue', 'seat.eUnsureVoid'] as const) assert.doesNotMatch(en[key], /Nothing was|No code was/u, key);
});

test('what the two functions raise is named, and what is not an answer is not called a refusal', () => {
  const raised = (message: string, code = '42501') => seatReasonOf({ code, message });
  assert.equal(raised('institution:not_signed_in'), 'not_signed_in');
  assert.equal(raised('institution:not_an_admin'), 'not_an_admin');
  assert.equal(raised('institution:seats_closed', '0A000'), 'closed');
  assert.equal(raised('institution:order_not_found', 'P0002'), 'order_not_found');
  assert.equal(raised('institution:code_not_found', 'P0002'), 'code_not_found');
  assert.equal(raised('institution:not_enough_seats', '23514'), 'not_enough');
  assert.equal(raised('institution:codes_out_of_range', '22023'), 'count');
  assert.equal(raised('institution:reason_required', '23514'), 'reason');
  // The route sent something that is not a list of fingerprints: nothing an administrator can put right.
  assert.equal(raised('institution:no_codes', '22023'), 'refused');
  assert.equal(raised('institution:bad_code', '22023'), 'refused');
  // Two codes with one fingerprint: the batch was rolled back.
  assert.equal(raised('duplicate key value violates unique constraint "institution_seat_codes_code_hash_key"', '23505'), 'refused');
  // A name inside a longer sentence is not that name, and nor is one from another part.
  assert.equal(raised('something about institution:not_an_admin'), 'refused');
  assert.equal(raised('institution:code_voided', '23514'), 'refused');
  assert.equal(raised('constructor'), 'refused');
  // No SQLSTATE, or a lost connection: nobody can say whether it was done.
  assert.equal(seatReasonOf({ code: '', message: 'the request could not be made' }), 'unconfirmed');
  assert.equal(seatReasonOf({ message: 'institution:not_an_admin' }), 'unconfirmed');
  assert.equal(seatReasonOf({ code: null, message: null }), 'unconfirmed');
  assert.equal(seatReasonOf({ code: '08006', message: 'connection failure' }), 'unconfirmed');
  assert.equal(seatReasonOf({ code: 'PGRST301', message: 'JWT expired' }), 'unconfirmed');

  // Every name the two functions raise on purpose is one this file was written against.
  const migrations = new URL('../../../supabase/migrations/', import.meta.url);
  const bodyOf = (fn: string) => {
    const at = SQL.indexOf(`create or replace function public.${fn}(`);
    assert.notEqual(at, -1, fn);
    return SQL.slice(at, SQL.indexOf('\n$$;', at));
  };
  const namesIn = (fn: string) => [...new Set([...bodyOf(fn).matchAll(/raise exception '(institution:[a-z_]+)'/gu)].map((m) => m[1]!))].sort();
  assert.deepEqual(namesIn('issue_institution_seat_codes'), [
    'institution:bad_code', 'institution:codes_out_of_range', 'institution:no_codes', 'institution:not_an_admin',
    'institution:not_enough_seats', 'institution:not_signed_in', 'institution:order_not_found', 'institution:seats_closed',
  ]);
  assert.deepEqual(namesIn('void_institution_seat_code'), [
    'institution:code_not_found', 'institution:not_an_admin', 'institution:not_signed_in', 'institution:reason_required',
  ]);
  for (const fn of ['issue_institution_seat_codes', 'void_institution_seat_code']) {
    for (const name of namesIn(fn)) {
      const named = raised(name);
      assert.equal(named === 'refused', name === 'institution:no_codes' || name === 'institution:bad_code', name);
    }
  }
  // What the sentences say of the two functions is what the functions do.
  // A batch is 1 to 200, and what is left is what was bought less every code made, withdrawn ones included.
  assert.match(bodyOf('issue_institution_seat_codes'), /if v_want < 1 or v_want > 200 then/u);
  assert.match(bodyOf('issue_institution_seat_codes'), /select count\(\*\) into v_issued\s+from public\.institution_seat_codes where order_id = p_order;\s+if v_issued \+ v_want > v_order\.seats then/u);
  assert.match(SQL, /'remaining', o\.seats - coalesce\(sc\.issued, 0\)/u);
  // Withdrawing a code that was used takes the course away, and withdrawing twice is not an error.
  assert.match(bodyOf('void_institution_seat_code'), /if v_code\.claimed_at is not null then\s+update public\.entitlement_grants\s+set status = 'revoked'/u);
  assert.match(bodyOf('void_institution_seat_code'), /'alreadyVoided', v_code\.voided_at is not null/u);
  // Only a fingerprint and four characters of a code are kept.
  assert.match(bodyOf('issue_institution_seat_codes'), /insert into public\.institution_seat_codes \(order_id, code_hash, code_tail, issued_by\)/u);
  // No later migration writes either again without this test being looked at.
  for (const file of readdirSync(migrations).filter((name) => name > '20261281002600_institution_seats.sql')) {
    const later = readFileSync(new URL(file, migrations), 'utf8');
    for (const fn of ['issue_institution_seat_codes', 'void_institution_seat_code', 'institution_seat_summary']) {
      assert.ok(!later.includes(`function public.${fn}(`), `${file} rewrites ${fn}`);
    }
  }
});

test('the desk believes a name only when it arrives with that name’s status', () => {
  for (const name of SEAT_OUTCOMES) assert.equal(seatOutcomeOf(seatStatusOf(name), name), name);
  assert.equal(seatOutcomeOf(500, 'not_an_admin'), 'unconfirmed');
  assert.equal(seatOutcomeOf(404, 'closed'), 'unconfirmed');
  assert.equal(seatOutcomeOf(409, 'seats_closed'), 'unconfirmed');
  assert.equal(seatOutcomeOf(400, undefined), 'unconfirmed');
  assert.equal(seatOutcomeOf(422, 'constructor'), 'unconfirmed');
  assert.equal(seatOutcomeOf(502, null), 'unconfirmed');
});

test('a number of codes, an id and a code are known before the database is asked', () => {
  assert.equal(BATCH_MIN, 1);
  assert.equal(BATCH_MAX, 200);
  // A number as the route may be sent one, and as the desk's field holds one.
  for (const [typed, count] of [[1, 1], [200, 200], ['1', 1], [' 20 ', 20], ['200', 200], ['007', 7], ['٢٠', 20], ['۲۰', 20], ['२०', 20], ['২০', 20], ['௨௦', 20], ['๒๐', 20], ['２０', 20]] as const) {
    assert.equal(batchOf(typed), count, String(typed));
  }
  for (const typed of [0, 201, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, '', '   ', '0', '201', '٢٠١', '1.5', '1,5', '+3', '-3', '3 0', 'ten', '1e2', '0x10', '2000', null, undefined, true, [3], { count: 3 }]) {
    assert.equal(batchOf(typed), null, String(typed));
  }
  // Whatever the page writes a number as, the field reads it back: the count shown above the field can be typed into it.
  for (const code of [...LANGUAGES, 'en'] as const) {
    for (const value of [1, 20, 137, 200]) assert.equal(batchOf(formatNumber(code, value)), value, `${code} ${String(value)}`);
  }
  assert.equal(readDigits(' ۴۰ '), '40');
  assert.equal(readDigits('4 0'), null);
  assert.equal(readDigits(''), '');

  assert.equal(isSeatId('6c9f7c1f-7c67-4a1b-8e6f-2d0b63b1d002'), true);
  assert.equal(isSeatId('6C9F7C1F-7C67-4A1B-8E6F-2D0B63B1D002'), true);
  assert.equal(isSeatId('6c9f7c1f'), false);
  assert.equal(isSeatId('6c9f7c1f-7c67-4a1b-8e6f-2d0b63b1d002x'), false);
  assert.equal(isSeatId("x' or 1=1"), false);

  // Every code the route can make is one the desk will draw, and nothing else is.
  for (let i = 0; i < 500; i += 1) {
    const code = formatSeatCode(generateSeatCode((max) => randomInt(max)));
    assert.equal(isShownCode(code), true, code);
  }
  for (const not of ['ABCDEFGHJK', 'ABCDE-FGHJ', 'ABCDE-FGHJKM', 'abcde-fghjk', 'ABCDE-FGHJO', 'ABCDE-FGHJI', 'ABCDE-FGHJL', 'ABCDE-FGHJ0', 'ABCDE-FGHJ1', 'ABCDE FGHJK', ' ABCDE-FGHJK', 7, null, undefined, ['ABCDE-FGHJK']]) {
    assert.equal(isShownCode(not), false, String(not));
  }
  assert.deepEqual(shownCodesOf(['ABCDE-FGHJK', '23456-789AB']), ['ABCDE-FGHJK', '23456-789AB']);
  // No list, an empty one, more than a batch, or anything in it that is not a code: not known to have been shown.
  for (const not of [undefined, null, 'ABCDE-FGHJK', {}, [], ['ABCDE-FGHJK', 'a sentence'], ['ABCDE-FGHJK', null], Array.from({ length: 201 }, () => 'ABCDE-FGHJK')]) {
    assert.equal(shownCodesOf(not), null, JSON.stringify(not)?.slice(0, 60));
  }
  assert.equal(shownCodesOf(Array.from({ length: 200 }, () => 'ABCDE-FGHJK'))?.length, 200);

  assert.equal(codeStateOf({ claimed: false, voided: false }), 'unused');
  assert.equal(codeStateOf({ claimed: true, voided: false }), 'used');
  assert.equal(codeStateOf({ claimed: false, voided: true }), 'withdrawn');
  assert.equal(codeStateOf({ claimed: true, voided: true }), 'withdrawn-used');
});

test('the route answers the two writes by name, and never with the database’s sentence', () => {
  const at = ROUTE.indexOf('const refuseSeat');
  const end = ROUTE.indexOf("if (action === 'join' || action === 'leave')");
  assert.ok(at !== -1 && end > at);
  const block = strip(ROUTE.slice(at, end));
  for (const action of ['issueSeats', 'voidSeat']) assert.ok(block.includes(`if (action === '${action}')`), action);
  assert.doesNotMatch(block, /fail\(|institutionRefusal|message: asked\.error|error\.message \}|\.\.\.\(data as object\)|\.\.\.data/u);
  assert.match(block, /seatReasonOf\(asked\.error\)/u);
  assert.match(block, /status: seatStatusOf\(code\)/u);
  // A call that throws is an answer nobody got, not a crash.
  assert.match(block, /\.rpc\(fn, args\)\s*\.then\(\(r\) => r, \(\) => \(\{ data: null, error: \{ code: '', message: 'the request could not be made' \} \}\)\)/u);
  // Each is refused here before the database is asked, and before a code is made.
  assert.match(block, /isSeatId\(orderId\)\) return refuseSeat\('order_not_found'\);\s*const count = batchOf\(body\.count\);\s*if \(count === null\) return refuseSeat\('count'\);[\s\S]*generateSeatCode[\s\S]*askSeat\('issue_institution_seat_codes'/u);
  assert.match(block, /isSeatId\(codeId\)\) return refuseSeat\('code_not_found'\);[\s\S]*if \(!reason\) return refuseSeat\('reason'\);[\s\S]*askSeat\('void_institution_seat_code'/u);
  // Only a fingerprint and the last four characters are sent, and the codes go back once, as a person reads them.
  assert.match(block, /p_codes: codes\.map\(\(code\) => \(\{\s*hash: createHash\('sha256'\)\.update\(code\)\.digest\('hex'\),\s*tail: seatCodeTail\(code\),\s*\}\)\),/u);
  assert.match(block, /codes: codes\.map\(formatSeatCode\),/u);
  // The staff half of the same route is answered by name too (`institution-staff.test.ts`).
  assert.match(ROUTE, /if \(action === 'recordSeats'\) \{[\s\S]*askStaff\('record_institution_seat_order'/u);
});

test('the desk holds no sentence of its own and is handed every word', () => {
  assert.match(DESK, /^'use client';/u);
  assert.doesNotMatch(DESK, /supabase|i18n|translator|toLocaleString|Intl\./u);
  const code = strip(DESK);
  // No word is written into the markup, no sentence is quoted, and nothing is styled in place.
  assert.deepEqual(proseIn(code), []);
  assert.deepEqual(quotedIn(code), []);
  assert.doesNotMatch(code, /style=\{|out\.message|json\?\.message|seatCodeLine/u);
  // One request at a time, and no answer is not a failure to connect.
  assert.match(code, /if \(inFlight\.current\) return null;\s*inFlight\.current = true;/u);
  assert.match(code, /status >= 400 \? seatOutcomeOf\(status, json\?\.code\) : 'unconfirmed'/u);
  assert.match(code, /named === 'unconfirmed' \? words\.unsure\[write\] : words\.reasons\[named\]/u);
  // With no answer at all the page is not read again: with no connection that puts the browser's own page in its place.
  assert.match(code, /catch \{\s*answered = false;\s*\}/u);
  assert.match(code, /if \(behind && answered\) startTransition\(\(\) => router\.refresh\(\)\);/u);
  // The page is read again in five places, and making codes is not one of them: the codes are hidden first.
  assert.equal(code.split('router.refresh()').length - 1, 5);
  const make = code.slice(code.indexOf('async function make('), code.indexOf('function hide()'));
  assert.match(make, /const codes = shownCodesOf\(out\.codes\);\s*if \(!codes\) \{\s*setSaid\(\{ where, tone: 'warn', text: words\.unsure\.issue \}\);\s*startTransition\(\(\) => router\.refresh\(\)\);\s*return;\s*\}/u);
  assert.equal(make.split('router.refresh()').length - 1, 1);
  assert.match(code, /function hide\(\) \{\s*setFresh\(null\);\s*setCopied\('no'\);\s*startTransition\(\(\) => router\.refresh\(\)\);\s*\}/u);
  // While the codes are on the screen nothing else can be pressed, and closing the tab asks first.
  assert.match(code, /const showing = fresh !== null;\s*const locked = busy !== null \|\| pending \|\| showing;/u);
  assert.match(code, /if \(inFlight\.current \|\| showing\) return;/u);
  assert.match(code, /window\.addEventListener\('beforeunload', hold\);\s*return \(\) => window\.removeEventListener\('beforeunload', hold\);/u);
  // A withdrawal that does not say it happened is not called one.
  assert.match(code, /if \(out\.voided !== true\) \{\s*setSaid\(\{ where, tone: 'warn', text: words\.unsure\.withdraw \}\);/u);
  // What somebody typed stands apart from the sentence around it, and a code reads left to right.
  for (const typedBy of ['{order.courseTitle === \'\' ? words.untitled : order.courseTitle}', '{order.invoiceReference}', '{order.note}', '{code.voidedReason}']) {
    assert.ok(code.includes(`<bdi>${typedBy}</bdi>`), typedBy);
  }
  assert.match(code, /<pre dir="ltr" className="inst-pre seat-sheet">/u);
  assert.match(code, /<code dir="ltr" id=\{`tail-\$\{code\.id\}`\}>/u);
  assert.match(code, /dir=\{ownWay\(reason\)\}/u);

  // The page hands the words over in the language this part is shown in, and marks the block only when that differs.
  assert.match(PAGE, /const desk = languageShownFor\(locale, 'seat'\);/u);
  assert.match(PAGE, /<SeatDesk orders=\{orders\} words=\{seatWords\(td, desk\.code, orders\)\} \/>/u);
  assert.match(PAGE, /desk\.code !== shown\.code \? \{ lang: desk\.code, dir: desk\.dir \} : \{\}/u);
  // Drawn for an administrator only.
  assert.match(PAGE, /!seats\.isAdmin \?[\s\S]*data-inst-admin[\s\S]*\{\.\.\.deskFrame\}[\s\S]*<SeatDesk /u);
  const page = strip(PAGE);
  assert.doesNotMatch(page, /inst\.adminEnglish|inst-english|SEAT_NOTICE|SEAT_PAYMENT_NOTICE|seatsHeadline|style=\{/u);
  assert.deepEqual(proseIn(page), []);
  // The address is the one place it is kept, marked left to right.
  assert.match(page, /<a href=\{`mailto:\$\{PRIVACY_CONTACT\}`\} dir="ltr">\s*\{PRIVACY_CONTACT\}\s*<\/a>/u);
  // Every key of the part is used, by the page or by the words handed over.
  for (const key of KEYS) assert.ok(PAGE.includes(`'${key}'`) || READER.includes(`'${key}'`), `${key} is used nowhere`);
  // The sentence that said the administrator's half was in English is drawn by no page now.
  for (const file of ['../app/institution/page.tsx', '../app/institution/seats/page.tsx', '../app/institution/claim/page.tsx']) {
    assert.doesNotMatch(read(file), /inst\.adminEnglish/u, file);
  }
});

test('a sentence for every name, in every language, with every gap filled in that language’s digits', () => {
  const reasons: Record<Exclude<(typeof SEAT_OUTCOMES)[number], 'unconfirmed'>, Key> = {
    not_signed_in: 'seat.eSignedOut', not_an_admin: 'seat.eNotAdmin', closed: 'seat.eClosed', order_not_found: 'seat.eOrderGone',
    code_not_found: 'seat.eCodeGone', not_enough: 'seat.eNotEnough', count: 'seat.eCount', reason: 'seat.eReason', refused: 'seat.eRefused',
  };
  const block = READER.slice(READER.indexOf('export function seatWords'));
  for (const [name, key] of Object.entries(reasons)) assert.match(block, new RegExp(`\\b${name}: t\\('${key}'`, 'u'), name);
  assert.match(block, /unsure: \{ issue: t\('seat\.eUnsureIssue'\), withdraw: t\('seat\.eUnsureVoid'\) \}/u);
  // A moment is written in UTC and a stored day as it was stored.
  assert.match(block, /formatDateTime\(code, one\.issuedAt, 'UTC'\)/u);
  assert.match(block, /formatDateTime\(code, one\.claimedAt, 'UTC'\)/u);
  assert.match(block, /formatDay\(code, order\.purchasedOn\)/u);
  assert.doesNotMatch(block, /toLocaleString|new Date\(|\.slice\(0, 10\)/u);
  for (const code of [...LANGUAGES, 'en'] as const) {
    const t = translator(code);
    const n = (value: number) => formatNumber(code, value);
    const said = t('seat.eCount', { min: n(BATCH_MIN), max: n(BATCH_MAX) });
    assert.doesNotMatch(said, /\{/u, code);
    assert.ok(said.includes(n(BATCH_MAX)) && said.includes(n(BATCH_MIN)), code);
    assert.ok(t('seat.iHelp', { max: n(BATCH_MAX) }).includes(n(BATCH_MAX)), code);
    for (const key of COUNTS) assert.ok(t(key, { count: n(137) }).endsWith(n(137)), `${code} ${key}`);
    const day = formatDay(code, '2026-11-02');
    const when = formatDateTime(code, '2026-11-04T21:30:00+00:00', 'UTC');
    assert.ok(day !== '' && when !== '', code);
    assert.ok(t('seat.oRecorded', { day }).endsWith(day), code);
    assert.ok(t('seat.cUsedOn', { when }).endsWith(when), code);
  }
  assert.ok(translator('fa')('seat.eCount', { min: formatNumber('fa', 1), max: formatNumber('fa', 200) }).includes('۲۰۰'));
});
