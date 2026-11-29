import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

import { en } from './i18n/messages/en.ts';
import { IDIR } from './i18n/messages/idir.ts';
import {
  CODE_INDEX,
  CODE_MAX,
  CODE_MIN,
  FINDING_MAX,
  INSTITUTION_KINDS,
  INVOICE_MAX,
  INVOICE_MIN,
  NAME_MAX,
  NOTE_MAX,
  SEATS_MAX,
  STAFF_ENGLISH,
  STAFF_OUTCOMES,
  NO_SUCH_FUNCTION,
  OLD_DATABASE_NOTE,
  STAFF_RAISED,
  STAFF_REASON_MAX,
  STAFF_REFUSAL_KEY,
  STALE,
  codeOf,
  emailOf,
  invoiceOf,
  isInstitutionKind,
  isRowId,
  nameOf,
  noteOf,
  reasonOf,
  seatPriceOf,
  seatsOf,
  seenOf,
  staffOutcomeOf,
  staffReasonOf,
  staffStatusOf,
} from './institution-staff.ts';

// ---------------------------------------------------------------------------
// The staff desk for institutions. What is worth holding still:
//
//   * the form that records what a school bought is drawn (for a month it was
//     imported and not rendered), and governance has the form for the one
//     thing the database lets it decide
//   * a price is a whole number of the currency's own smallest unit, read from
//     what was typed and never from a fraction
//   * an order is not written down twice because an answer was lost: the
//     route looks at how many there are before it writes
//   * a refusal is a name, chosen from what the database really says, and an
//     answer nobody could read is never called a refusal
//
// None of this is the database: `supabase/tests/institutions.test.mjs` and
// `institution_seats.test.mjs` are. And the look before an order is a second
// statement, so two orders milliseconds apart can still both be written;
// nothing here shows otherwise.
// ---------------------------------------------------------------------------

const MIGRATIONS = new URL('../../../supabase/migrations/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/^\s*\/\/.*$/gmu, '');
const ROUTE = read('../app/api/institution/route.ts');
const PAGE = read('../app/admin/institutions/page.tsx');
const DESK = read('../app/admin/institutions/institutions-desk.tsx');

/** The migration that made `record_institution_seat_order()` again, to compare a count under a lock. */
const REWRITTEN = '20261281169000_compare_what_was_read_under_the_lock.sql';

/** The seven functions the page and its four actions call. */
const FUNCTIONS = [
  'create_institution',
  'verify_institution_domain',
  'set_institution_admin',
  'institution_directory',
  'institution_admin_candidate',
  'record_institution_seat_order',
  'institution_seat_directory',
];

function bodies(): Record<string, string> {
  const found: Record<string, string[]> = {};
  for (const file of readdirSync(MIGRATIONS).filter((name) => name.endsWith('.sql')).sort()) {
    const sql = readFileSync(new URL(file, MIGRATIONS), 'utf8');
    for (const name of FUNCTIONS) {
      const made = new RegExp(`^create (?:or replace )?function public\\.${name}\\(`, 'mu').exec(sql);
      if (!made) continue;
      const at = made.index;
      const end = sql.indexOf('\n$$;', at);
      assert.ok(end > at, `${name} in ${file} has no end`);
      (found[name] ??= []).push(sql.slice(at, end));
      if (found[name]!.length > 1) assert.equal(file, REWRITTEN, `${name} is written again in ${file}`);
    }
  }
  return Object.fromEntries(
    FUNCTIONS.map((name) => {
      // Written once and never replaced, but for the one 20261281169000
      // dropped and made again with a count to compare: what is read here is
      // what is in force.
      assert.equal(found[name]?.length, name === 'record_institution_seat_order' ? 2 : 1, `${name} is written in ${String(found[name]?.length ?? 0)} migrations`);
      return [name, found[name]!.at(-1)!];
    }),
  );
}

test('every name has a status, an English sentence and a sentence in the catalogue', () => {
  assert.equal(new Set(STAFF_OUTCOMES).size, STAFF_OUTCOMES.length);
  for (const name of STAFF_OUTCOMES) {
    const status = staffStatusOf(name);
    assert.ok(status >= 400 && status <= 502, name);
    assert.ok(STAFF_ENGLISH[name].length > 10, name);
    const key = `idir.${STAFF_REFUSAL_KEY[name]}`;
    assert.ok(Object.hasOwn(en, key), key);
  }
  // Two names never share a sentence: each says something the reader can act on.
  assert.equal(new Set(Object.values(STAFF_REFUSAL_KEY)).size, STAFF_OUTCOMES.length);
  // Only not knowing is a 502, and only "could not be done" a 500.
  assert.deepEqual(STAFF_OUTCOMES.filter((name) => staffStatusOf(name) === 502), ['unconfirmed']);
  assert.deepEqual(STAFF_OUTCOMES.filter((name) => staffStatusOf(name) === 500), ['refused']);
  // Signed out is the only 401 and not allowed the only 403: a page that reads one for the other sends a signed-in reader to sign in.
  assert.deepEqual(STAFF_OUTCOMES.filter((name) => staffStatusOf(name) === 401), ['not_signed_in']);
  assert.deepEqual(STAFF_OUTCOMES.filter((name) => staffStatusOf(name) === 403), ['not_allowed']);
  assert.deepEqual(STAFF_OUTCOMES.filter((name) => staffStatusOf(name) === 404), ['account_not_found', 'institution_not_found', 'domain_not_found']);
  // A field typed wrongly never makes the page read again.
  for (const name of STALE) assert.notEqual(staffStatusOf(name), 422, name);
  assert.ok(STALE.includes('changed') && STALE.includes('unconfirmed') && STALE.includes('already_decided'));
});

test('what the seven functions raise on purpose is exactly what has a name', () => {
  const raised = new Set<string>();
  for (const [name, sql] of Object.entries(bodies())) {
    const found = [...sql.matchAll(/raise exception '([^']+)'/gu)].map((m) => m[1]!);
    assert.ok(found.length > 0, `${name} raises nothing`);
    for (const sentence of found) raised.add(sentence);
  }
  assert.deepEqual([...raised].sort(), [...STAFF_RAISED].sort());
});

test('who may do which is as the page draws it', () => {
  const sql = bodies();
  const both = /has_role\(v_actor, 'platform_admin'\)\s*or public\.has_role\(v_actor, 'governance_admin'\)/u;
  // Governance reads both lists and decides a domain claim.
  for (const name of ['institution_directory', 'institution_seat_directory', 'verify_institution_domain']) assert.match(sql[name]!, both, name);
  // The owner alone opens, changes an administrator, looks an address up and records an order.
  for (const name of ['create_institution', 'set_institution_admin', 'institution_admin_candidate', 'record_institution_seat_order']) {
    assert.doesNotMatch(sql[name]!, /governance_admin/u, name);
    assert.match(sql[name]!, /not public\.has_role\(v_actor, 'platform_admin'\)/u, name);
  }
  const page = strip(PAGE);
  // The domain form is outside every `owner &&`; the other three are inside one.
  assert.match(page, /<DomainChecks claims=\{claims\} words=\{words\} own=\{domainWords\} \/>/u);
  assert.match(page, /\{owner && \(\s*<section className="card pcon-open" data-idir-card="open">[\s\S]*?<OpenInstitution /u);
  assert.match(page, /\{owner && <AdminChange /u);
  assert.match(page, /\{owner && seats\.enabled && \(\s*<div className="idir-order">[\s\S]*?<RecordOrder\s/u);
  // Nothing in the database stops an order being written twice, which is why the route looks first.
  assert.doesNotMatch(sql.record_institution_seat_order!, /invoice_reference\s*=|on conflict|for update/u);
});

test('a database error becomes a name, and an answer nobody got is never a refusal', () => {
  const raised: Record<string, string> = {
    'institution:not_allowed': 'not_allowed',
    'institution:reason_required': 'reason',
    'institution:admin_not_found': 'account_not_found',
    'institution:domain_not_found': 'domain_not_found',
    'institution:already_decided': 'already_decided',
    'institution:not_a_member': 'not_a_member',
    'institution:last_admin': 'last_admin',
    'institution:seats_closed': 'closed',
    'institution:invoice_required': 'invoice',
    'institution:seats_out_of_range': 'seats',
    'institution:not_found': 'institution_not_found',
    'institution:not_published': 'not_published',
    'institution:money_incomplete': 'currency',
    'institution:orders_changed': 'changed',
  };
  assert.deepEqual(Object.keys(raised).sort(), [...STAFF_RAISED].sort());
  for (const [sentence, name] of Object.entries(raised)) {
    assert.equal(staffReasonOf({ code: '23514', message: sentence }), name, sentence);
    // The same words with no state are not the database's answer.
    assert.equal(staffReasonOf({ message: sentence }), 'unconfirmed', sentence);
    assert.equal(staffReasonOf({ code: '', message: sentence }), 'unconfirmed', sentence);
  }
  // The short name already taken: the index says so, and nothing was opened.
  const taken = `duplicate key value violates unique constraint "${CODE_INDEX}"`;
  assert.equal(staffReasonOf({ code: '23505', message: taken }), 'code_taken');
  assert.equal(staffReasonOf({ code: '23505', message: 'duplicate key value violates unique constraint "another_index"' }), 'refused');
  assert.equal(staffReasonOf({ code: '23514', message: taken }), 'refused');
  // The index is the one the migration makes.
  assert.match(read('../../../supabase/migrations/20261015000200_institutions.sql'), new RegExp(`create unique index ${CODE_INDEX}\\s+on public\\.institutions \\(code\\)`, 'u'));
  // Anything else the database said is its answer, and nothing was changed.
  assert.equal(staffReasonOf({ code: '23514', message: 'new row violates check constraint' }), 'refused');
  assert.equal(staffReasonOf({ code: '22P02', message: 'invalid input syntax for type uuid' }), 'refused');
  // A lost connection, a gateway's page, a call that threw: nobody knows.
  assert.equal(staffReasonOf({ code: '08006', message: 'connection failure' }), 'unconfirmed');
  assert.equal(staffReasonOf({ code: null, message: 'fetch failed' }), 'unconfirmed');
  assert.equal(staffReasonOf({}), 'unconfirmed');
  // The request server refusing the session asked the database nothing.
  for (const code of ['PGRST301', 'PGRST302', 'PGRST303']) assert.equal(staffReasonOf({ code, message: 'JWT expired' }), 'not_signed_in');
  assert.equal(staffReasonOf({ code: 'PGRST116', message: 'no rows' }), 'unconfirmed');
});

test('a form believes a name only when it arrives with that name’s own status', () => {
  for (const name of STAFF_OUTCOMES) {
    assert.equal(staffOutcomeOf(staffStatusOf(name), name), name);
    assert.equal(staffOutcomeOf(staffStatusOf(name) === 418 ? 400 : 418, name), 'unconfirmed', name);
  }
  assert.equal(staffOutcomeOf(409, 'reason'), 'unconfirmed');
  assert.equal(staffOutcomeOf(500, undefined), 'unconfirmed');
  assert.equal(staffOutcomeOf(502, null), 'unconfirmed');
  assert.equal(staffOutcomeOf(404, 'not_found'), 'unconfirmed');
  assert.equal(staffOutcomeOf(200, 'refused'), 'unconfirmed');
  assert.equal(staffOutcomeOf(403, { toString: () => 'not_allowed' }), 'unconfirmed');
});

test('what may be typed: a short name, a name, an address, a reason', () => {
  assert.equal(codeOf(' Alnoor-Madrasah '), 'alnoor-madrasah');
  assert.equal(codeOf('abc'), 'abc');
  assert.equal(codeOf('a1-b2-c3'), 'a1-b2-c3');
  for (const bad of ['ab', '', '   ', 'al noor', 'alnoor_madrasah', '-alnoor', 'alnoor-', 'al--noor', 'النور', 'école', 'a'.repeat(CODE_MAX + 1), null, 12, undefined]) {
    assert.equal(codeOf(bad), null, String(bad));
  }
  assert.equal(codeOf('a'.repeat(CODE_MAX)), 'a'.repeat(CODE_MAX));
  assert.equal(CODE_MIN, 3);

  assert.equal(nameOf('  مدرسة النور  '), 'مدرسة النور');
  assert.equal(nameOf('A'), null);
  assert.equal(nameOf('x'.repeat(NAME_MAX)), 'x'.repeat(NAME_MAX));
  assert.equal(nameOf('x'.repeat(NAME_MAX + 1)), null);
  assert.equal(nameOf(null), null);

  assert.equal(emailOf(' head@school.example '), 'head@school.example');
  for (const bad of ['head', 'head@', '@school.example', 'head @school.example', 'a@b@c', '', null, `${'a'.repeat(250)}@b.cd`]) assert.equal(emailOf(bad), null, String(bad));

  assert.equal(reasonOf('  Asked by the head teacher.  ', STAFF_REASON_MAX), 'Asked by the head teacher.');
  assert.equal(reasonOf('   ', STAFF_REASON_MAX), null);
  assert.equal(reasonOf('x'.repeat(STAFF_REASON_MAX + 1), STAFF_REASON_MAX), null);
  assert.equal(reasonOf('x'.repeat(FINDING_MAX), FINDING_MAX), 'x'.repeat(FINDING_MAX));
  assert.equal(reasonOf(undefined, STAFF_REASON_MAX), null);
  // The claim's note holds a thousand characters in the database.
  assert.match(read('../../../supabase/migrations/20261281001200_institutions.sql'), /note text check \(note is null or length\(note\) <= 1000\)/u);
  assert.equal(FINDING_MAX, 1000);

  assert.ok(isRowId('0ca318e2-8b44-4a64-9b58-2af31ab941c7'));
  for (const bad of ['', 'abc', '0ca318e2-8b44-4a64-9b58-2af31ab941c7 ', null, 7]) assert.ok(!isRowId(bad), String(bad));

  assert.deepEqual([...INSTITUTION_KINDS], ['madrasah', 'school', 'mosque', 'organisation']);
  assert.ok(isInstitutionKind('mosque'));
  // The site's own row is never opened from the form.
  for (const bad of ['default', 'Madrasah', '', null]) assert.ok(!isInstitutionKind(bad), String(bad));
  // The four are the database's, with `default` beside them.
  assert.match(read('../../../supabase/migrations/20261015000200_institutions.sql'), /\('default','madrasah','school','mosque','organisation'\)/u);
});

test('what may be typed: how many, an invoice, a note, what the page saw', () => {
  assert.equal(seatsOf('30'), 30);
  assert.equal(seatsOf(' ٣٠ '), 30);
  assert.equal(seatsOf('۵۰۰'), 500);
  assert.equal(seatsOf(1), 1);
  for (const bad of ['0', '501', '1.5', '-3', '3e2', '', 'thirty', 0, 501, 1.5, Number.NaN, null, undefined, '1000']) assert.equal(seatsOf(bad), null, String(bad));
  // No more than three figures are read as a count: a pasted reference that happens to end in a small number is not one.
  for (const bad of ['0005', '0000000000000000000000030']) assert.equal(seatsOf(bad), null, bad);
  assert.equal(seatsOf('030'), 30);
  assert.equal(SEATS_MAX, 500);
  const seatsSql = read('../../../supabase/migrations/20261281002600_institution_seats.sql');
  assert.match(seatsSql, /seats integer not null check \(seats between 1 and 500\)/u);
  assert.match(seatsSql, /check \(length\(btrim\(invoice_reference\)\) between 3 and 200\)/u);
  assert.match(seatsSql, /note text check \(note is null or length\(btrim\(note\)\) <= 500\)/u);

  assert.equal(invoiceOf('  BR-2026-0041 '), 'BR-2026-0041');
  assert.equal(invoiceOf('41'), null);
  assert.equal(invoiceOf('x'.repeat(INVOICE_MAX)), 'x'.repeat(INVOICE_MAX));
  assert.equal(invoiceOf('x'.repeat(INVOICE_MAX + 1)), null);
  assert.equal(INVOICE_MIN, 3);

  assert.deepEqual(noteOf(undefined), { note: null });
  assert.deepEqual(noteOf('   '), { note: null });
  assert.deepEqual(noteOf(' For class 4. '), { note: 'For class 4.' });
  assert.equal(noteOf('x'.repeat(NOTE_MAX + 1)), null);
  assert.equal(noteOf(7), null);

  assert.equal(seenOf(0), 0);
  assert.equal(seenOf(12), 12);
  for (const bad of [-1, 1.5, '2', null, undefined, Number.NaN]) assert.equal(seenOf(bad), null, String(bad));
});

test('a price is a whole number of the currency’s own smallest unit, read from what was typed', () => {
  const priced = (amount: unknown, currency: unknown) => {
    const out = seatPriceOf(amount, currency);
    return out.ok ? (out.price === null ? 'none' : `${out.price.minor} ${out.price.currency}`) : out.fault;
  };
  // No price at all is an arrangement, not a zero.
  assert.equal(priced('', ''), 'none');
  assert.equal(priced(undefined, undefined), 'none');
  assert.equal(priced(null, '  '), 'none');
  // Half a price is not a record.
  assert.equal(priced('15', ''), 'currency');
  assert.equal(priced('', 'USD'), 'currency');
  assert.equal(priced('15', 'US'), 'currency');
  assert.equal(priced('15', 'US$'), 'currency');
  assert.equal(priced('15', 'dollars'), 'currency');
  // Cents.
  assert.equal(priced('15', 'usd'), '1500 USD');
  assert.equal(priced('15.5', 'USD'), '1550 USD');
  assert.equal(priced(' 15.50 ', ' USD '), '1550 USD');
  assert.equal(priced('0.07', 'USD'), '7 USD');
  assert.equal(priced('0', 'USD'), '0 USD');
  // A shilling has nothing smaller. This was recorded as 5000000 until 2026-11-29.
  assert.equal(priced('50000', 'UGX'), '50000 UGX');
  assert.equal(priced('50000.50', 'UGX'), 'price');
  assert.equal(priced('1500', 'JPY'), '1500 JPY');
  // A dinar has a thousand.
  assert.equal(priced('1.250', 'KWD'), '1250 KWD');
  assert.equal(priced('1.2505', 'KWD'), 'price');
  // More of the smaller part than the currency has is refused, not rounded.
  assert.equal(priced('15.505', 'USD'), 'price');
  // The digits this site's languages write, and the Arabic decimal mark.
  assert.equal(priced('١٥٫٥٠', 'USD'), '1550 USD');
  assert.equal(priced('۱۵.۵', 'USD'), '1550 USD');
  // A comma is never guessed at.
  assert.equal(priced('1,500', 'USD'), 'price');
  assert.equal(priced('15,50', 'EUR'), 'price');
  assert.equal(priced('1,500', 'KWD'), 'price');
  for (const bad of ['-1', '+1', '1e3', '1 500', '15.', '.5', '1.2.3', 'fifteen', '15 USD', '١٥ ٫٥', '15. 5']) assert.equal(priced(bad, 'USD'), 'price', bad);
  // A fraction is never taken: the amount is text or it is nothing.
  assert.equal(priced(15.5, 'USD'), 'price');
  assert.equal(priced(15, 'USD'), 'price');
  assert.equal(priced('15', 840), 'currency');
  // More than any school pays.
  assert.equal(priced('999999999999', 'UGX'), '999999999999 UGX');
  assert.equal(priced('1000000000000', 'UGX'), 'price');
  assert.equal(priced('0000000000015', 'USD'), '1500 USD');
});

test('the route answers staff by name, and an order carries how many the page saw', () => {
  const at = ROUTE.indexOf('const refuseStaff');
  const end = ROUTE.indexOf('const refuseSeat');
  assert.ok(at !== -1 && end > at);
  const block = strip(ROUTE.slice(at, end));
  for (const action of ['create', 'verifyDomain', 'setAdmin', 'recordSeats']) assert.ok(block.includes(`if (action === '${action}')`), action);
  // Never the database's sentence, never whatever it returned spread into the answer.
  assert.doesNotMatch(block, /fail\(|institutionRefusal|message: asked\.error|error\.message \}|\.\.\.\(data as object\)|\.\.\.data/u);
  assert.match(block, /staffReasonOf\(asked\.error\)/u);
  assert.match(block, /status: staffStatusOf\(code\)/u);
  // A call that throws is an answer nobody got, not a crash.
  assert.match(block, /\.rpc\(fn, args\)\s*\.then\(\(r\) => r, \(\) => \(\{ data: null, error: \{ code: '', message: 'the request could not be made' \} \}\)\)/u);
  // The price is never a fraction.
  assert.doesNotMatch(block, /Math\.round|\* 100|Number\(body\.unitPrice\)|parseFloat/u);
  assert.match(block, /const price = seatPriceOf\(body\.unitPrice, body\.currency\);\s*if \(!price\.ok\) return refuseStaff\(price\.fault\);/u);
  assert.match(block, /p_unit_price_minor: price\.price === null \? null : price\.price\.minor,\s*p_currency: price\.price === null \? null : price\.price\.currency,/u);
  // Every field is refused here before the database is asked anything.
  const record = block.slice(block.indexOf("if (action === 'recordSeats')"));
  const firstAsk = record.search(/askStaff(?:OrMissing)?\(/u);
  for (const fault of ['institution_not_found', 'not_published', 'seats', 'invoice', 'note', 'reason']) {
    const where = record.indexOf(`refuseStaff('${fault}')`);
    assert.ok(where !== -1 && where < firstAsk, fault);
  }
  // The database is asked first, with the count, and compares it under its lock (20261281169000).
  const asked = record.indexOf("askStaffOrMissing('record_institution_seat_order', { ...order, p_seen: seen })");
  assert.ok(asked !== -1 && asked === firstAsk, 'the first thing asked is the order, with what the page saw');
  // Only the request server saying it has no such function is taken for a database without the migration.
  assert.match(block, /if \(asked\.error\?\.code === NO_SUCH_FUNCTION\) return \{ missing: true as const \};/u);
  assert.equal(NO_SUCH_FUNCTION, 'PGRST202');
  // Then, and only then, as before: the look, the comparison, the write, and a line in the log.
  const old = record.indexOf('if (compared.missing) {');
  const said = record.indexOf('console.warn(`institution: ${OLD_DATABASE_NOTE}`);');
  const look = record.indexOf("askStaff('institution_seat_directory')");
  const compare = record.indexOf("if (now !== seen) return refuseStaff('changed');");
  const write = record.indexOf("askStaff('record_institution_seat_order', order)");
  const otherwise = record.indexOf('} else {', write);
  assert.ok(asked < old && old < said && said < look && look < compare && compare < write && write < otherwise, 'asked; if missing: said, look, compare, write');
  assert.match(OLD_DATABASE_NOTE, /20261281169000 is not on this database/u);
  // The order without the count is the same order.
  assert.doesNotMatch(record.slice(record.indexOf('const order = {'), record.indexOf('};', record.indexOf('const order = {'))), /p_seen/u);
  // An institution with no order is not in the list: that is none, not unknown.
  assert.match(record, /const now = row === undefined \? 0 : row\.orders;/u);
  // The address is resolved here, and the id is never taken from the browser.
  assert.doesNotMatch(block, /body\.userId|body\.adminUserId/u);
  assert.match(block, /askStaff\('institution_admin_candidate', \{ p_email: email \}\)/u);
  // A decision the database did not confirm is not reported as made.
  assert.match(block, /\(status === 'verified'\) !== body\.verified\) \{[\s\S]*?return refuseStaff\('unconfirmed'\);/u);
  assert.match(block, /\(role === 'admin'\) !== body\.makeAdmin\) \{[\s\S]*?return refuseStaff\('unconfirmed'\);/u);
  assert.match(block, /if \(data\.seats !== seats\) \{[\s\S]*?return refuseStaff\('unconfirmed'\);/u);
});

test('the forms hold no sentence of their own, and send what the page saw', () => {
  assert.match(DESK, /^'use client';/u);
  assert.doesNotMatch(DESK, /supabase|translator|messages\/|toLocaleString|Intl\./u);
  const code = strip(DESK);
  assert.doesNotMatch(code, /style=\{|json\?\.message|\.message\b|placeholder=/u);
  // No English between tags: every word arrives in `words` or `own`.
  const between = [...code.matchAll(/>\s*([A-Za-z][A-Za-z ,.'’]{3,})\s*</gu)].map((m) => m[1]);
  assert.deepEqual(between, []);
  // One request at a time, and not knowing when nothing answered.
  assert.match(code, /if \(inFlight\.current\) return null;\s*inFlight\.current = true;/u);
  assert.match(code, /\} catch \{\s*answer = \{ ok: false, code: 'unconfirmed' \};\s*answered = false;/u);
  assert.match(code, /res\.status === 200 && json !== null && json\.ok === true/u);
  assert.match(code, /if \(answered && \(answer\.ok \|\| STALE\.includes\(answer\.code\)\)\) startTransition\(\(\) => router\.refresh\(\)\);/u);
  // How many orders the institution had when the page was read goes with the order.
  assert.match(code, /seen: institutions\.find\(\(row\) => row\.id === institutionId\)\?\.orders \?\? 0,/u);
  // The price and the count are sent as they were typed.
  assert.match(code, /unitPrice: price,\s*currency,/u);
  assert.doesNotMatch(code, /\bNumber\(|parseFloat|parseInt/u);
  // Where an order was being recorded, not knowing has its own sentence.
  assert.match(code, /<Refusal code=\{refusal\} words=\{words\} unsure=\{words\.unsureOrder\} \/>/u);
});

test('the page says what it could not read, and prints nothing the database wrote', () => {
  const page = strip(PAGE);
  assert.doesNotMatch(page, /style=\{|SSO_NOTICE|SEAT_PAYMENT_NOTICE/u);
  // The database's sentence goes to the log and nowhere else.
  const said = page.split('\n').filter((line) => line.includes('.message'));
  assert.equal(said.length, 3);
  for (const line of said) assert.match(line, /^\s*if \((listed|bought|offered)\.error\) console\.error\(`admin\/institutions: /u);
  assert.match(page, /directory === null \? \(\s*<div className="notice error" role="alert" data-idir-state="unread">/u);
  assert.match(page, /seats === null \? \(\s*<div className="notice error" role="alert" data-idir-state="orders-unread">/u);
  assert.match(page, /courses === null \? \(\s*<div className="notice error" role="alert" data-idir-state="courses-unread">/u);
  // What was bought and could not be read is never passed to the parser, which would call it switched off.
  assert.match(page, /bought\.error \|\| !bought\.data \|\| typeof bought\.data !== 'object' \|\| Array\.isArray\(bought\.data\)\s*\? null\s*: parseSeatDirectory\(bought\.data\)/u);
  // The form is not offered while the database would refuse every order.
  assert.match(page, /\{owner && seats\.enabled && \(/u);
});

test('every language says each refusal, and says no two of them the same way', () => {
  const parts = Object.entries(IDIR) as [string, Record<string, string>][];
  assert.equal(parts.length, 27);
  for (const [code, part] of parts) {
    const said = STAFF_OUTCOMES.map((name) => part[`idir.${STAFF_REFUSAL_KEY[name]}`]);
    for (const [i, sentence] of said.entries()) assert.ok(sentence && sentence.length > 0, `${code} ${STAFF_OUTCOMES[i]}`);
    assert.equal(new Set(said).size, STAFF_OUTCOMES.length, code);
    // Not knowing whether an order was recorded sends the reader to the list, and is not the general sentence.
    const order = part['idir.eUnsureOrder'];
    assert.ok(order && !said.includes(order), code);
    // The off notice names the switch; the kinds are four different words.
    assert.ok(part['idir.seatOff']?.includes('{flag}'), code);
    assert.equal(new Set(INSTITUTION_KINDS.map((kind) => part[`idir.k${kind[0]!.toUpperCase()}${kind.slice(1)}`])).size, 4, code);
  }
});
