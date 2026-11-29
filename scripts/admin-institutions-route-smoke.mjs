// The real Next /admin/institutions page and the staff half of
// /api/institution, against an entirely synthetic loopback Auth/REST API.
// This is not evidence about hosted Supabase, RLS, or what the seven
// functions behind the page do: the stand-in answers whatever it is asked, no
// institution was opened and no order was recorded. What the database does is
// `supabase/tests/institutions.test.mjs` and `institution_seats.test.mjs`;
// what its refusals are called, and how a price is read, is
// `web/src/lib/institution-staff.test.ts`.
//
// Written 2026-11-29, when this page was found to have no check of any kind:
// the form that records what a school bought had been imported and never
// rendered for a month, and nothing failed. What it shows: that the owner is
// given all four forms and governance the one the database lets it use; the
// page in English and in other languages, and in English in a marked frame
// for a language held for review; that a name, a short name, a domain and the
// record to look for keep their own direction and are never markup; that a
// list which could not be read is said to be unread, and that what was bought
// is never said to be switched off because it could not be read; and what the
// route answers by name, with none of the database's words, asking the
// database nothing it can refuse for itself and looking before it writes an
// order down. The expected sentences are typed here rather than imported, so
// this fails if a catalogue changes without anybody looking at the page.
//
// No browser is opened: no button was pressed. What a form makes of a reply
// is `staffOutcomeOf()` in the unit tests.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { resolve } from 'node:path';

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const user = { id: '0ca318e2-8b44-4a64-9b58-2af31ab941c7', aud: 'authenticated', role: 'authenticated', email: 'probe@example.invalid', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
const exp = Math.floor(Date.now() / 1000) + 3600;
const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: user.id, role: 'authenticated', exp })}.fake`;
const session = { access_token: token, refresh_token: 'fake-refresh', token_type: 'bearer', expires_in: 3600, expires_at: exp, user };
const cookie = `sb-127-auth-token=base64-${encode(session)}`;

const uuid = (n) => `aaaaaaaa-0000-4000-8000-${String(n).padStart(12, '0')}`;
const I1 = uuid(1); const I2 = uuid(2); const D1 = uuid(11); const C1 = uuid(21); const C2 = uuid(22);
const HEAD = uuid(31); const OTHER = uuid(32);
const RECORD = 'ayahspring-site-verification=0123456789abcdef0123456789abcdef';
const directory = () => ({
  institutions: [
    { id: I1, code: 'alnoor-madrasah', name: 'مدرسة النور', type: 'madrasah', status: 'active', members: 12, admins: 2, domains: 1, waitingDomains: 1 },
    { id: I2, code: 'bright-school', name: 'Bright <b>School</b>', type: 'school', status: 'suspended', members: 3, admins: 1, domains: 0, waitingDomains: 0 },
  ],
  waitingDomains: [{ id: D1, domain: 'alnoor.example', institution: 'مدرسة النور', claimToken: RECORD, claimedAt: '2026-11-20T08:00:00Z' }],
});
const seats = () => ({ enabled: true, institutions: [{ institutionId: I1, name: 'مدرسة النور', code: 'alnoor-madrasah', orders: 2, seats: 45, claimed: 7 }] });
const courses = () => [{ id: C1, title: 'أحكام التجويد' }, { id: C2, title: 'Arabic <i>one</i>' }];

const state = { platform: true, governance: false, directory: directory(), seats: seats(), courses: courses(), candidate: 'ok', write: 'ok', answer: null, database: 'new' };
const REFUSALS = {
  notAllowed: [403, { code: '42501', message: 'institution:not_allowed' }],
  noAccount: [404, { code: 'P0002', message: 'institution:admin_not_found' }],
  noDomain: [404, { code: 'P0002', message: 'institution:domain_not_found' }],
  decided: [400, { code: '23514', message: 'institution:already_decided' }],
  notMember: [404, { code: 'P0002', message: 'institution:not_a_member' }],
  lastAdmin: [400, { code: '23514', message: 'institution:last_admin' }],
  closed: [400, { code: '0A000', message: 'institution:seats_closed' }],
  noInstitution: [404, { code: 'P0002', message: 'institution:not_found' }],
  notPublished: [400, { code: '23514', message: 'institution:not_published' }],
  taken: [409, { code: '23505', message: 'duplicate key value violates unique constraint "institutions_code_active_key"' }],
  other: [400, { code: '23514', message: 'SYNTHETIC new row violates a check' }],
  expired: [401, { code: 'PGRST301', message: 'SYNTHETIC JWT expired' }],
  // What 20261281169000 raises when the count the page saw is not the count there is. The request server answers 500 to SQLSTATE class 55 (PostgREST 16.6, Error.hs).
  changed: [500, { code: '55000', message: 'institution:orders_changed' }],
};
const WRITES = ['create_institution', 'verify_institution_domain', 'set_institution_admin', 'record_institution_seat_order'];
const calls = [];
const fake = createServer(async (req, res) => {
  res.setHeader('access-control-allow-origin', '*');
  res.setHeader('access-control-allow-headers', '*');
  res.setHeader('access-control-allow-methods', 'GET,POST,OPTIONS');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
  res.setHeader('content-type', 'application/json');
  let body = ''; for await (const chunk of req) body += chunk;
  if (req.url === '/auth/v1/user') {
    if (req.headers.authorization !== `Bearer ${token}`) { res.writeHead(401); res.end('{"message":"not authenticated"}'); return; }
    res.end(JSON.stringify(user)); return;
  }
  if (!req.url?.startsWith('/rest/v1/')) { res.writeHead(401); res.end('{}'); return; }
  const signedIn = req.headers.authorization === `Bearer ${token}`;
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;
  const payload = body ? JSON.parse(body) : null;
  const query = Object.fromEntries(url.searchParams);
  calls.push({ method: req.method, path, payload, query, signedIn });
  const send = (value) => res.end(JSON.stringify(value));
  const broken = () => { res.writeHead(500); return send({ code: 'XX000', message: 'SYNTHETIC failure', details: null, hint: null }); };
  const refuse = (name) => { const [status, error] = REFUSALS[name]; res.writeHead(status); return send({ ...error, details: null, hint: null }); };
  const fn = path.startsWith('/rest/v1/rpc/') ? path.slice('/rest/v1/rpc/'.length) : null;
  if (fn === 'has_role') return send(signedIn && (payload?.p_role_code === 'platform_admin' ? state.platform : payload?.p_role_code === 'governance_admin' ? state.governance : false));
  if (fn === 'institution_directory') return state.directory === 'broken' ? broken() : send(state.directory);
  if (fn === 'institution_seat_directory') return state.seats === 'broken' ? broken() : typeof state.seats === 'string' ? refuse(state.seats) : send(state.seats);
  if (path === '/rest/v1/courses') return state.courses === 'broken' ? broken() : send(state.courses);
  if (fn === 'institution_admin_candidate') return state.candidate === 'ok' ? send({ userId: HEAD, name: 'Synthetic head' }) : refuse(state.candidate);
  if (fn && WRITES.includes(fn)) {
    if (state.write === 'gateway') { res.writeHead(502, { 'content-type': 'text/html' }); return res.end('<html>SYNTHETIC gateway</html>'); }
    if (fn === 'record_institution_seat_order' && payload && 'p_seen' in payload) {
      // A database without 20261281169000 has no function that takes `p_seen`, and the request server says so before anything runs.
      if (state.database === 'old') {
        res.writeHead(404);
        return send({ code: 'PGRST202', details: 'SYNTHETIC searched for the function with those parameters', hint: null, message: 'Could not find the function public.record_institution_seat_order(p_course, p_institution, p_seen) in the schema cache' });
      }
      // One that has it compares, after everything else it refuses: how many orders the institution has, none if it is not listed.
      if (state.write === 'ok') {
        const listed = Array.isArray(state.seats?.institutions) ? state.seats.institutions.find((row) => row.institutionId === payload.p_institution) : undefined;
        if (payload.p_seen !== (listed?.orders ?? 0)) return refuse('changed');
      }
    }
    if (state.write !== 'ok') return refuse(state.write);
    if (state.answer !== null) return send(state.answer);
    if (fn === 'create_institution') return send({ institutionId: uuid(99) });
    if (fn === 'verify_institution_domain') return send({ status: payload.p_verified ? 'verified' : 'rejected' });
    if (fn === 'set_institution_admin') return send({ role: payload.p_make_admin ? 'admin' : 'member' });
    return send({ orderId: uuid(98), courseVersionId: uuid(97), seats: payload.p_seats });
  }
  if (path === '/rest/v1/user_profiles') return send(signedIn ? [{ display_name: 'Synthetic staff', account_status: 'active', deleted_at: null, preferred_language: 'en', timezone: null }] : []);
  if (fn === 'notification_badge') return send(0);
  if (fn) return send(false);
  return send([]);
});
await new Promise((r) => fake.listen(0, '127.0.0.1', r));
const reservation = createServer(); await new Promise((r) => reservation.listen(0, '127.0.0.1', r));
const port = reservation.address().port; await new Promise((r) => reservation.close(r));
const root = resolve(import.meta.dirname, '..');
const next = spawn(process.execPath, [resolve(root, 'node_modules/next/dist/bin/next'), 'dev', '-H', '0.0.0.0', '-p', String(port)], {
  cwd: resolve(root, 'web'), detached: true,
  env: { PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR, NEXT_TELEMETRY_DISABLED: '1', NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${fake.address().port}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'fake-anon' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let logs = '';
try {
  await new Promise((resolveReady, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Next startup timed out\n${logs}`)), 60000);
    const receive = (chunk) => { logs += chunk.toString(); if (logs.includes('Ready in')) { clearTimeout(timeout); resolveReady(); } };
    next.stdout.on('data', receive); next.stderr.on('data', receive);
    next.once('error', (e) => { clearTimeout(timeout); reject(e); });
    next.once('exit', (code) => { clearTimeout(timeout); reject(new Error(`Next exited ${code}\n${logs}`)); });
  });
  const origin = `http://localhost:${port}`;
  const request = (path, headers = {}) => fetch(`${origin}${path}`, { headers, redirect: 'manual', signal: AbortSignal.timeout(90000) });
  const htmlRoot = (html) => html.match(/<html[^>]*>/)?.[0] ?? '';
  const inner = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<script[\s\S]*?<\/script>/g, '').replaceAll('&#x27;', '’').replaceAll('<!-- -->', '');
  const page = async (path, headers) => { const response = await request(path, headers); assert.equal(response.status, 200, `${path}\n${logs.slice(-2000)}`); return response.text(); };
  const has = (html, sentences, label) => { for (const s of sentences) assert.ok(html.includes(s), `${label} lacks "${s}"\n${html.slice(0, 9000)}`); };
  const lacks = (html, sentences, label) => { for (const s of sentences) assert.ok(!html.includes(s), `${label} says "${s}"`); };
  const asked = (fn) => calls.filter((c) => c.path === `/rest/v1/rpc/${fn}`);
  const FSI = '\u2068'; const PDI = '\u2069';
  const PAGE = '/admin/institutions';
  const view = async (language) => inner(await page(PAGE, { cookie, 'accept-language': language }));

  if (process.env.SMOKE_DUMP) { console.log(await view(process.env.SMOKE_DUMP === '1' ? 'en' : process.env.SMOKE_DUMP)); }

  // Signed out: to sign-in, and the database is not asked for the list.
  let response = await request(PAGE, { 'accept-language': 'en' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/sign-in?next=/admin/institutions');
  assert.equal(asked('institution_directory').length, 0);
  // Signed in with neither role: sent to the console, and the list is not asked for.
  state.platform = false;
  response = await request(PAGE, { cookie, 'accept-language': 'en' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/admin');
  assert.equal(asked('institution_directory').length, 0);
  state.platform = true;

  // The owner, in English: all four forms.
  let full = await page(PAGE, { cookie, 'accept-language': 'en' });
  let en = inner(full);
  has(en, [
    '<div class="container section pcon-page idir-page" data-idir-role="owner">', '<p class="eyebrow"><a href="/admin">Administration</a></p>', '<h1>Institutions</h1>',
    '<p class="lede">A madrasah, a school, a mosque or an organisation with a page of its own. Its administrators set how it looks, claim its domain and read counts of its own people. They cannot do anything a staff role does.</p>',
    '<div class="notice"><p><strong>What an institution is not</strong></p><p>It is not a way to see learners: what an institution reads is counts, with no name and no learner’s number. It is not a checkout: a school pays outside this site, and what it bought is written down on this page.</p><p>An institution proves that it controls a domain, and an account whose address is at that domain may then ask to join. Signing in with a school’s own account is not connected, and no page offers it.</p></div>',
    // Opening one.
    '<section class="card pcon-open" data-idir-card="open"><h2>Open an institution</h2><p class="muted">The first administrator can set how the institution looks, claim its domain and make keys for its own systems. No administrator of an institution can publish a course, appoint a teacher or see a learner’s name.</p><form class="pcon-fields" data-idir-form="open" noValidate="">',
    '<label for="idir-code">Short name</label><input id="idir-code" maxLength="40" dir="ltr" autoCapitalize="none" spellCheck="false" aria-describedby="idir-code-hint" value=""/><p class="muted pcon-small" id="idir-code-hint">Small Latin letters, figures and hyphens, 3 to 40 of them. It is how the institution is told apart in lists, and this page cannot change it afterwards.</p>',
    '<option value="madrasah" selected="">Madrasah</option><option value="school">School</option><option value="mosque">Mosque</option><option value="organisation">Organisation</option>',
    '<label for="idir-admin">Email address of the first administrator</label>', 'The account must exist already. The institution is there for them the next time they open this site.',
    '<label for="idir-why">Why is it being opened?</label>', 'Kept in the record of what staff decided.', '<button type="submit" class="btn">Open it</button>',
    // A claim that is waiting, and the record to look for exactly as the administrator was given it.
    '<section class="card pcon-panel" data-idir-card="domains"><h2>Domains waiting to be checked</h2><p class="muted">An administrator says the institution controls a domain and has been given a record to publish there. Look the record up yourself, then write what you found. Nobody joins by a domain until somebody here has checked it.</p><div class="idir-claims" data-idir-form="domains">',
    `<li data-idir-claim="${D1}"><div class="pcon-fields"><p><strong><bdi dir="ltr">alnoor.example</bdi></strong></p><p class="muted pcon-small">Claimed by: ${FSI}مدرسة النور${PDI}</p><p class="muted pcon-small">Claimed: Nov 20, 2026, 8:00 AM UTC</p><p>The TXT record to look for at the domain:</p><pre class="idir-record" dir="ltr">TXT  @  ${RECORD}</pre>`,
    `<label for="idir-finding-${D1}">What did you find?</label><input id="idir-finding-${D1}" maxLength="1000" dir="auto" aria-describedby="idir-finding-hint-${D1}" value=""/><p class="muted pcon-small" id="idir-finding-hint-${D1}">Kept on the claim, and shown to the institution’s administrators.</p><div class="pcon-buttons"><button type="button" class="btn">It is there. Let them join.</button><button type="button" class="btn secondary">It is not there. Refuse the claim.</button></div>`,
    // Every institution: a name in its own direction, the short name as typed, counts after a colon.
    `<section class="card pcon-panel" data-idir-card="list"><h2>Every institution</h2><ul class="pcon-rows"><li data-idir-institution="${I1}"><p><strong><bdi>مدرسة النور</bdi></strong> <span class="badge neutral">Madrasah</span></p><p class="muted pcon-small"><bdi dir="ltr">alnoor-madrasah</bdi></p><p class="muted panel-facts"><span>Members: 12</span><span>Administrators: 2</span><span>Domains checked: 1</span><span>Domains waiting: 1</span></p><details class="idir-change" data-idir-form="admin"><summary>Change an administrator</summary>`,
    'The account must already be a member of this institution.', `<label for="idir-member-${I1}">The member’s email address</label>`, `<label for="idir-member-why-${I1}">Why?</label>`,
    '<button type="button" class="btn secondary">Make them an administrator</button><button type="button" class="btn secondary">Make them a member only</button>',
    // What somebody typed as a name is text, never markup; a state that is not "active" is said.
    `<li data-idir-institution="${I2}"><p><strong><bdi>Bright &lt;b&gt;School&lt;/b&gt;</bdi></strong> <span class="badge neutral">School</span> <span class="badge neutral">Suspended</span></p>`,
    // What schools have bought: the form that was never drawn, and the counts.
    '<section class="card pcon-panel" data-idir-card="orders"><h2>What schools have bought</h2><p class="muted">No payment is taken on this site. A school pays by bank transfer or against an invoice, and the owner writes the order down here with the invoice’s reference. Then the school’s administrators make one code for each learner. Nothing on this page charges anybody, and nothing on it can give money back.</p><div class="idir-order"><h3>Record an order</h3><form class="pcon-fields" data-idir-form="order" noValidate="">',
    `<label for="idir-order-institution">Institution</label><select id="idir-order-institution"><option value="${I1}" selected="">مدرسة النور</option><option value="${I2}">Bright &lt;b&gt;School&lt;/b&gt;</option></select>`,
    `<label for="idir-order-course">Course</label><select id="idir-order-course" aria-describedby="idir-order-course-hint"><option value="${C1}" selected="">أحكام التجويد</option><option value="${C2}">Arabic &lt;i&gt;one&lt;/i&gt;</option></select><p class="muted pcon-small" id="idir-order-course-hint">The newest published version is what is bought. A course with nothing published is refused.</p>`,
    '<label for="idir-order-count">How many learners?</label>', 'From 1 to 500 in one order.', '<label for="idir-order-invoice">Invoice or transfer reference</label>', 'Shown to the school’s administrators.',
    '<label for="idir-order-price">Price for one learner (optional)</label>', '<label for="idir-order-currency">Currency, as three letters</label>', 'Leave both empty for a bursary or a trial. A zero would say that a price of nothing was agreed.',
    '<label for="idir-order-note">Note for the school (optional)</label>', '<label for="idir-order-why">Why?</label>', 'Kept in the record of what staff decided, and not shown to the school.', '<button type="submit" class="btn">Record the order</button>',
    `<div class="idir-order"><h3>Orders so far</h3><ul class="pcon-rows"><li data-idir-orders="${I1}"><p><strong><bdi>مدرسة النور</bdi></strong></p><p class="muted pcon-small"><bdi dir="ltr">alnoor-madrasah</bdi></p><p class="muted panel-facts"><span>Orders: 2</span><span>Codes bought: 45</span><span>Codes in use: 7</span></p></li></ul></div>`,
    '<p class="muted pcon-foot">An institution’s administrators manage their own page here: <a href="/institution"><bdi dir="ltr">/institution</bdi></a></p>',
  ], 'English page, owner');
  lacks(en, ['data-idir-state=', '<b>School</b>', '<i>one</i>', 'commerce.institutions', 'not a way to buy seats', 'SYNTHETIC', 'placeholder='], 'English page, owner');
  assert.equal(en.split('data-idir-form="admin"').length - 1, 2);
  assert.match(htmlRoot(full), /lang="en"/);
  assert.ok(full.includes('<title>Institutions'), 'the tab is not named');
  // The form is handed how many orders each institution had: two for the first, none for the second.
  assert.ok(full.includes(`\\"id\\":\\"${I1}\\",\\"name\\":\\"مدرسة النور\\",\\"orders\\":2`) && full.includes(`\\"orders\\":0`), 'the form was not handed what the page saw');
  // Active courses only, by title; nothing a draft could be chosen from.
  const offered = calls.filter((c) => c.path === '/rest/v1/courses').at(-1);
  assert.deepEqual(offered.query, { select: 'id,title', status: 'eq.active', deleted_at: 'is.null', order: 'title.asc' });

  // Governance, in English: the one form the database lets it use, and the rest to read.
  state.platform = false; state.governance = true;
  const coursesBefore = calls.filter((c) => c.path === '/rest/v1/courses').length;
  const gov = await view('en');
  has(gov, [
    '<div class="container section pcon-page idir-page" data-idir-role="governance">',
    '<p class="lede muted" data-idir-state="governance">Opening an institution, changing its administrators and recording an order are the owner’s work. Checking a domain is yours too.</p>',
    'data-idir-form="domains"', `<label for="idir-finding-${D1}">What did you find?</label>`, '<button type="button" class="btn">It is there. Let them join.</button>',
    `<li data-idir-institution="${I1}">`, '<span>Members: 12</span>', '<h3>Orders so far</h3>', '<span>Codes bought: 45</span>',
  ], 'English page, governance');
  lacks(gov, ['data-idir-form="open"', 'data-idir-form="admin"', 'data-idir-form="order"', 'data-idir-card="open"', 'Record an order', 'Open an institution', 'Change an administrator'], 'English page, governance');
  // Courses are read only for whoever has the form.
  assert.equal(calls.filter((c) => c.path === '/rest/v1/courses').length, coursesBefore);
  state.platform = true; state.governance = false;

  // The same page in other languages: whole, with nothing left in English.
  const ENGLISH = ['Administration', 'Institutions', 'What an institution is not', 'Open an institution', 'Short name', 'Madrasah', 'Mosque', 'Organisation', 'Email address', 'Open it', 'Domains waiting', 'Claimed by', 'What did you find', 'Let them join', 'Refuse the claim', 'Every institution', 'Members:', 'Administrators:', 'Suspended', 'Change an administrator', 'Make them', 'What schools have bought', 'Record an order', 'Institution', 'Course', 'How many learners', 'Invoice', 'Price for one learner', 'Currency', 'Note for the school', 'Why?', 'Record the order', 'Orders so far', 'Orders:', 'Codes bought', 'Codes in use', 'manage their own page'];
  full = await page(PAGE, { cookie, 'accept-language': 'ar' });
  const ar = inner(full);
  assert.match(htmlRoot(full), /lang="ar"/); assert.match(htmlRoot(full), /dir="rtl"/);
  const AR = (d) => new Intl.NumberFormat('ar').format(Number(d));
  has(ar, [
    '<div class="container section pcon-page idir-page" data-idir-role="owner">', '<a href="/admin">الإدارة</a>', '<h1>المؤسسات</h1>', '<strong>ما ليست عليه المؤسسة</strong>',
    `<p class="muted pcon-small" id="idir-code-hint">حروف لاتينية صغيرة وأرقام وشرطات، من ${AR(3)} إلى ${AR(40)}. به تُميَّز المؤسسة في القوائم، ولا تستطيع هذه الصفحة تغييره بعد ذلك.</p>`,
    // A madrasah and a school are two kinds, in a language where one word would do for both.
    '<option value="madrasah" selected="">مدرسة شرعية</option><option value="school">مدرسة</option><option value="mosque">مسجد</option><option value="organisation">منظمة</option>',
    // The domain, the record and the short name stay left to right inside a page that runs right to left.
    `<p><strong><bdi dir="ltr">alnoor.example</bdi></strong></p><p class="muted pcon-small">المطالِب به: ${FSI}مدرسة النور${PDI}</p>`, `<p>سجل TXT الذي تبحث عنه في النطاق:</p><pre class="idir-record" dir="ltr">TXT  @  ${RECORD}</pre>`,
    '<button type="button" class="btn">إنه موجود. اسمح لهم بالانضمام.</button><button type="button" class="btn secondary">ليس موجودًا. ارفض المطالبة.</button>',
    `<strong><bdi>مدرسة النور</bdi></strong> <span class="badge neutral">مدرسة شرعية</span></p><p class="muted pcon-small"><bdi dir="ltr">alnoor-madrasah</bdi></p><p class="muted panel-facts"><span>الأعضاء: ${AR(12)}</span><span>المسؤولون: ${AR(2)}</span><span>نطاقات تم التحقق منها: ${AR(1)}</span><span>نطاقات تنتظر: ${AR(1)}</span></p>`,
    '<span class="badge neutral">مدرسة</span> <span class="badge neutral">موقوفة</span>', '<summary>تغيير مسؤول</summary>',
    '<h2>ما اشترته المدارس</h2>', '<h3>تسجيل طلب</h3>', '<label for="idir-order-count">كم متعلّمًا؟</label>', `من ${AR(1)} إلى ${AR(500)} في الطلب الواحد.`, '<button type="submit" class="btn">سجّل الطلب</button>',
    `<span>الطلبات: ${AR(2)}</span><span>الرموز المشتراة: ${AR(45)}</span><span>الرموز المستخدمة حاليًا: ${AR(7)}</span>`,
    'مسؤولو المؤسسة يديرون صفحتهم من هنا: <a href="/institution"><bdi dir="ltr">/institution</bdi></a>',
  ], 'Arabic page');
  lacks(ar, ENGLISH, 'Arabic page');
  assert.ok(full.includes('<title>المؤسسات'), 'the tab is not named in Arabic');

  const fa = await view('fa');
  has(fa, ['<h1>مؤسسه‌ها</h1>', '<span>اعضا: ۱۲</span><span>مدیران: ۲</span><span>دامنه‌های بررسی‌شده: ۱</span><span>دامنه‌های در انتظار: ۱</span>', 'از ۱ تا ۵۰۰ در یک سفارش.', '<span>سفارش‌ها: ۲</span>', '<option value="madrasah" selected="">مدرسهٔ دینی</option><option value="school">مدرسه</option>'], 'Persian page');
  lacks(fa, ENGLISH, 'Persian page');
  // Dari has its own word for a school, and the plain one for a madrasah.
  has(await view('fa-AF'), ['<option value="madrasah" selected="">مدرسه</option><option value="school">مکتب</option>', '<span>فرمایش‌ها: ۲</span>'], 'Dari page');
  const fr = await view('fr');
  has(fr, ['<h1>Établissements</h1>', '<h2>Ouvrir un établissement</h2>', '<label for="idir-why">Pourquoi l’ouvre-t-on\u00a0?</label>', '<span>Membres\u00a0: 12</span><span>Administrateurs\u00a0: 2</span>', '<h2>Ce que les écoles ont acheté</h2>', '<span>Commandes\u00a0: 2</span>', '<button type="submit" class="btn">Enregistrer la commande</button>'], 'French page');
  lacks(fr, ENGLISH.filter((word) => !['Administration', 'Organisation', 'Institution'].includes(word)), 'French page');
  const sw = await view('sw');
  has(sw, ['<h1>Taasisi</h1>', '<h2>Fungua taasisi</h2>', '<span>Wanachama: 12</span><span>Wasimamizi: 2</span>', '<h3>Andika agizo</h3>', '<span>Maagizo: 2</span>', '<button type="button" class="btn">Ipo. Waruhusu wajiunge.</button>'], 'Swahili page');
  lacks(sw, ENGLISH, 'Swahili page');
  const uz = await view('uz');
  has(uz, ['<h1>Muassasalar</h1>', '<span>Aʼzolar: 12</span><span>Maʼmurlar: 2</span>', '<label for="idir-code">Qisqa nom</label>', '<button type="submit" class="btn">Buyurtmani yozib qoʻyish</button>'], 'Uzbek page');
  lacks(uz, ENGLISH, 'Uzbek page');
  const th = await view('th');
  has(th, ['<h1>สถาบัน</h1>', '<span>สมาชิก: 12</span><span>ผู้ดูแล: 2</span>', '<button type="submit" class="btn">บันทึกคำสั่งซื้อนี้</button>'], 'Thai page');
  lacks(th, ENGLISH, 'Thai page');
  // A language held for review is given English in a frame that says so.
  has(await view('ha'), ['<div class="container section pcon-page idir-page" data-idir-role="owner" lang="en" dir="ltr">', '<h1>Institutions</h1>', '<h3>Record an order</h3>'], 'held-language page');
  console.log('Institutions page: signed out goes to sign-in and an account with neither role to the console, the list not asked for either time; the owner is given four forms and governance one, with the rest to read and no course asked for; English, Arabic, Persian, French, Swahili, Uzbek and Thai each whole; counts in Persian digits; a madrasah and a school are two words in Arabic, Persian and Dari; a name, a short name, a domain and the record each in its own direction and never markup; the order form is drawn; a held language is given English in a marked frame.');


  // What could not be read is said, each separately, with none of the database's words.
  state.directory = 'broken';
  en = await view('en');
  has(en, ['<div class="notice error" role="alert" data-idir-state="unread">The list of institutions could not be read. Nothing was changed. Open this page again.</div>', 'What an institution is not', '<p class="muted pcon-foot">'], 'English page, list unread');
  lacks(en, ['data-idir-form', 'data-idir-card', 'SYNTHETIC', 'No institution has been opened yet'], 'English page, list unread');
  state.directory = directory();

  state.seats = 'broken';
  en = await view('en');
  has(en, ['<div class="notice error" role="alert" data-idir-state="orders-unread">What has been bought could not be read, so no order can be recorded from this page now. Open this page again.</div>', 'data-idir-form="open"', 'data-idir-form="domains"'], 'English page, orders unread');
  lacks(en, ['data-idir-form="order"', 'data-idir-state="orders-off"', 'commerce.institutions', 'Nothing has been bought yet', 'SYNTHETIC'], 'English page, orders unread');

  // Switched off: said, with the switch's name as it is typed, and no form the database would refuse.
  state.seats = { enabled: false, institutions: [] };
  en = await view('en');
  has(en, ['<div class="notice warn" data-idir-state="orders-off">Recording an order is switched off: <code dir="ltr">commerce.institutions</code> is off, and an order would be refused. The owner switches it on from the staff console.</div>', '<p class="muted" data-idir-state="no-orders">Nothing has been bought yet.</p>'], 'English page, orders off');
  lacks(en, ['data-idir-form="order"', 'Record an order', 'orders-unread'], 'English page, orders off');
  state.seats = seats();

  state.courses = 'broken';
  en = await view('en');
  has(en, ['<h3>Record an order</h3><div class="notice error" role="alert" data-idir-state="courses-unread">The courses could not be read, so no order can be recorded now. Open this page again.</div>'], 'English page, courses unread');
  lacks(en, ['data-idir-form="order"', 'order-no-course', 'SYNTHETIC'], 'English page, courses unread');
  state.courses = [];
  en = await view('en');
  has(en, ['<h3>Record an order</h3><p class="muted" data-idir-state="order-no-course">No course is active, so there is nothing to buy yet.</p>'], 'English page, no course');
  lacks(en, ['data-idir-form="order"', 'courses-unread'], 'English page, no course');
  state.courses = courses();

  state.directory = { institutions: [], waitingDomains: [] }; state.seats = { enabled: true, institutions: [] };
  en = await view('en');
  has(en, [
    '<p class="muted" data-idir-state="no-claims">No domain is waiting.</p>', '<p class="muted" data-idir-state="no-institutions">No institution has been opened yet.</p>',
    '<h3>Record an order</h3><p class="muted" data-idir-state="order-no-institution">Open an institution first. An order belongs to one.</p>', '<p class="muted" data-idir-state="no-orders">Nothing has been bought yet.</p>', 'data-idir-form="open"',
  ], 'English page, nothing yet');
  lacks(en, ['data-idir-form="order"', 'data-idir-form="admin"', 'data-idir-claim='], 'English page, nothing yet');
  // A kind this page has no word for is shown as the database holds it, and marked as such.
  state.directory = { institutions: [{ id: I1, code: 'x-y-z', name: 'N', type: 'guild', status: 'archived', members: 0, admins: 0, domains: 0, waitingDomains: 0 }], waitingDomains: [] };
  en = await view('en');
  has(en, ['<span class="badge neutral"><bdi dir="ltr">guild</bdi></span> <span class="badge neutral">Archived</span>'], 'English page, a kind with no word');
  state.directory = directory(); state.seats = seats();
  console.log('Institutions states: a list that could not be read is unread with no form drawn; what was bought and could not be read says so and is not said to be switched off; switched off names the switch as it is typed and offers no form; courses that could not be read, no course, no institution, no claim and no order each have their own sentence; none of the database’s words anywhere.');

  // The route.
  const count = () => Object.fromEntries(['institution_admin_candidate', 'institution_seat_directory', ...WRITES].map((fn) => [fn, asked(fn).length]));
  const post = async (body, headers = { cookie }) => {
    const before = count();
    const res = await fetch(`${origin}/api/institution`, { method: 'POST', headers: { 'content-type': 'application/json', origin, ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(90000) });
    const text = await res.text();
    let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
    const after = count();
    const did = Object.fromEntries(Object.keys(after).map((fn) => [fn, after[fn] - before[fn]]).filter(([, n]) => n > 0));
    return { status: res.status, json, text, did };
  };
  const named = (reply, status, code, label) => {
    assert.equal(reply.status, status, `${label}: ${reply.text}`);
    assert.equal(reply.json?.ok, false, label); assert.equal(reply.json?.code, code, `${label}: ${reply.text}`);
    assert.ok(!reply.text.includes('SYNTHETIC') && !reply.text.includes('institution:') && !reply.text.includes('duplicate key'), `${label}: the database’s words were sent on: ${reply.text}`);
  };
  const nothingAsked = (reply, label) => assert.deepEqual(reply.did, {}, label);

  // Opening an institution.
  const open = { action: 'create', code: ' Alnoor-Madrasah ', name: '  مدرسة النور ', type: 'madrasah', adminEmail: ' head@school.example ', reason: ' Asked by the head teacher. ' };
  let reply = await post(open, {});
  assert.equal(reply.status, 401); assert.equal(reply.json?.code, 'not_signed_in'); nothingAsked(reply, 'signed out');
  reply = await post({ ...open, userId: OTHER, adminUserId: OTHER, p_admin_user_id: OTHER });
  assert.equal(reply.status, 200, reply.text); assert.deepEqual(reply.json, { ok: true });
  assert.deepEqual(reply.did, { institution_admin_candidate: 1, create_institution: 1 });
  assert.deepEqual(asked('institution_admin_candidate').at(-1).payload, { p_email: 'head@school.example' });
  // The short name in small letters, the rest with its ends trimmed, and the account the address resolved to: never an id from the browser.
  assert.deepEqual(asked('create_institution').at(-1).payload, { p_code: 'alnoor-madrasah', p_name: 'مدرسة النور', p_type: 'madrasah', p_admin_user_id: HEAD, p_reason: 'Asked by the head teacher.' });
  for (const [label, over, code] of [
    ['a short name with a blank', { code: 'al noor' }, 'code'], ['a short name of two', { code: 'ab' }, 'code'], ['a short name in another script', { code: 'النور' }, 'code'],
    ['a name of one', { name: 'N' }, 'name'], ['a name of 161', { name: 'x'.repeat(161) }, 'name'],
    ['the site’s own kind', { type: 'default' }, 'kind'], ['no kind', { type: undefined }, 'kind'],
    ['not an address', { adminEmail: 'head' }, 'email'], ['no reason', { reason: '   ' }, 'reason'], ['a reason of 501', { reason: 'x'.repeat(501) }, 'reason'],
  ]) {
    reply = await post({ ...open, ...over });
    named(reply, 422, code, label); nothingAsked(reply, label);
  }
  state.candidate = 'noAccount';
  reply = await post(open);
  named(reply, 404, 'account_not_found', 'no account has the address'); assert.deepEqual(reply.did, { institution_admin_candidate: 1 });
  state.candidate = 'notAllowed';
  reply = await post(open);
  named(reply, 403, 'not_allowed', 'not the owner'); assert.deepEqual(reply.did, { institution_admin_candidate: 1 });
  state.candidate = 'expired';
  reply = await post(open);
  named(reply, 401, 'not_signed_in', 'a session the request server refused'); assert.deepEqual(reply.did, { institution_admin_candidate: 1 });
  state.candidate = 'ok';
  for (const [write, status, code] of [['taken', 409, 'code_taken'], ['notAllowed', 403, 'not_allowed'], ['other', 500, 'refused'], ['gateway', 502, 'unconfirmed']]) {
    state.write = write;
    reply = await post(open);
    named(reply, status, code, `opening, database: ${write}`); assert.equal(reply.did.create_institution, 1, write);
  }
  state.write = 'ok';

  // Deciding a domain claim.
  const check = { action: 'verifyDomain', domainId: D1, verified: true, reason: ' TXT record present and matches. ' };
  reply = await post(check);
  assert.equal(reply.status, 200, reply.text); assert.deepEqual(reply.json, { ok: true, status: 'verified' });
  assert.deepEqual(reply.did, { verify_institution_domain: 1 });
  assert.deepEqual(asked('verify_institution_domain').at(-1).payload, { p_domain_id: D1, p_verified: true, p_reason: 'TXT record present and matches.' });
  reply = await post({ ...check, verified: false });
  assert.deepEqual(reply.json, { ok: true, status: 'rejected' }); assert.equal(asked('verify_institution_domain').at(-1).payload.p_verified, false);
  // A finding may be twice as long as a reason: the column holds a thousand.
  reply = await post({ ...check, reason: 'x'.repeat(1000) });
  assert.equal(reply.status, 200, reply.text); assert.equal(asked('verify_institution_domain').at(-1).payload.p_reason.length, 1000);
  for (const [label, over, status, code] of [
    ['not an id', { domainId: 'd1' }, 404, 'domain_not_found'], ['no finding', { reason: '' }, 422, 'finding'], ['a finding of 1001', { reason: 'x'.repeat(1001) }, 422, 'finding'],
    // "It is there" is said plainly or not at all: a word is not a yes.
    ['a decision that is a word', { verified: 'true' }, 500, 'refused'], ['no decision', { verified: undefined }, 500, 'refused'],
  ]) {
    reply = await post({ ...check, ...over });
    named(reply, status, code, label); nothingAsked(reply, label);
  }
  for (const [write, status, code] of [['noDomain', 404, 'domain_not_found'], ['decided', 409, 'already_decided'], ['notAllowed', 403, 'not_allowed'], ['gateway', 502, 'unconfirmed']]) {
    state.write = write;
    reply = await post(check);
    named(reply, status, code, `deciding, database: ${write}`);
  }
  state.write = 'ok';
  // The database answered with the other decision, or with none: not reported as made.
  state.answer = { status: 'rejected' };
  named(await post(check), 502, 'unconfirmed', 'the other decision came back');
  state.answer = {};
  named(await post(check), 502, 'unconfirmed', 'no decision came back');
  state.answer = null;

  // Changing an administrator.
  const change = { action: 'setAdmin', institutionId: I1, email: 'member@school.example', makeAdmin: true, reason: 'The head teacher retired.' };
  reply = await post({ ...change, userId: OTHER });
  assert.equal(reply.status, 200, reply.text); assert.deepEqual(reply.json, { ok: true, role: 'admin' });
  assert.deepEqual(asked('set_institution_admin').at(-1).payload, { p_institution: I1, p_user_id: HEAD, p_make_admin: true, p_reason: 'The head teacher retired.' });
  reply = await post({ ...change, makeAdmin: false });
  assert.deepEqual(reply.json, { ok: true, role: 'member' });
  for (const [label, over, status, code] of [
    ['not an id', { institutionId: 'i1' }, 404, 'institution_not_found'], ['not an address', { email: 'member' }, 422, 'email'], ['no reason', { reason: undefined }, 422, 'reason'], ['a role that is a word', { makeAdmin: 'yes' }, 500, 'refused'],
  ]) {
    reply = await post({ ...change, ...over });
    named(reply, status, code, label); nothingAsked(reply, label);
  }
  for (const [write, status, code] of [['notMember', 409, 'not_a_member'], ['lastAdmin', 409, 'last_admin'], ['gateway', 502, 'unconfirmed']]) {
    state.write = write;
    reply = await post(change);
    named(reply, status, code, `changing, database: ${write}`);
  }
  state.write = 'ok';
  state.answer = { role: 'member' };
  named(await post(change), 502, 'unconfirmed', 'the other role came back');
  state.answer = null;

  // Recording an order: every field refused here, then one question, which carries how many orders the page saw.
  // The database compares that under the institution's lock (20261281169000); the stand-in compares it the same way.
  const order = { action: 'recordSeats', institutionId: I1, courseId: C1, seats: '30', invoiceReference: ' BR-2026-0041 ', unitPrice: '50000', currency: 'ugx', note: ' For class 4. ', reason: ' Paid by transfer on the 28th. ', seen: 2 };
  reply = await post(order);
  assert.equal(reply.status, 200, reply.text); assert.deepEqual(reply.json, { ok: true, seats: 30 });
  assert.deepEqual(reply.did, { record_institution_seat_order: 1 }, 'the list was read before the order: two statements again');
  // A shilling has nothing smaller: fifty thousand is fifty thousand, as text, and was five million until 2026-11-29.
  assert.deepEqual(asked('record_institution_seat_order').at(-1).payload, { p_institution: I1, p_course: C1, p_seats: 30, p_invoice_reference: 'BR-2026-0041', p_reason: 'Paid by transfer on the 28th.', p_unit_price_minor: '50000', p_currency: 'UGX', p_note: 'For class 4.', p_seen: 2 });
  reply = await post({ ...order, unitPrice: '15.50', currency: 'USD', seats: '٣٠' });
  assert.deepEqual(reply.json, { ok: true, seats: 30 });
  assert.equal(asked('record_institution_seat_order').at(-1).payload.p_unit_price_minor, '1550');
  reply = await post({ ...order, unitPrice: '', currency: '', note: '' });
  assert.equal(reply.status, 200, reply.text);
  const free = asked('record_institution_seat_order').at(-1).payload;
  assert.equal(free.p_unit_price_minor, null); assert.equal(free.p_currency, null); assert.equal(free.p_note, null);
  // An institution with no order yet is not in the list: none, and the page saw none.
  reply = await post({ ...order, institutionId: I2, seen: 0 });
  assert.equal(reply.status, 200, reply.text); assert.equal(asked('record_institution_seat_order').at(-1).payload.p_seen, 0);
  for (const [label, over, status, code] of [
    ['an institution that is not an id', { institutionId: 'i1' }, 404, 'institution_not_found'], ['a course that is not an id', { courseId: 'c1' }, 409, 'not_published'],
    ['no learners', { seats: '0' }, 422, 'seats'], ['501 learners', { seats: '501' }, 422, 'seats'], ['one and a half learners', { seats: '1.5' }, 422, 'seats'],
    ['an invoice of two', { invoiceReference: '41' }, 422, 'invoice'], ['an invoice of 201', { invoiceReference: 'x'.repeat(201) }, 422, 'invoice'],
    ['a price with a comma', { unitPrice: '1,500', currency: 'USD' }, 422, 'price'], ['half a shilling', { unitPrice: '50000.50' }, 422, 'price'], ['a price that is a fraction', { unitPrice: 15.5, currency: 'USD' }, 422, 'price'],
    ['a price with no currency', { currency: '' }, 422, 'currency'], ['a currency with no price', { unitPrice: '' }, 422, 'currency'], ['a currency of two letters', { currency: 'UG' }, 422, 'currency'],
    ['a note of 501', { note: 'x'.repeat(501) }, 422, 'note'], ['no reason', { reason: '' }, 422, 'reason'],
    ['nothing said of what the page saw', { seen: undefined }, 500, 'refused'], ['what the page saw as a word', { seen: '2' }, 500, 'refused'],
  ]) {
    reply = await post({ ...order, ...over });
    named(reply, status, code, label); nothingAsked(reply, label);
  }
  // An order was recorded since the page was read: the database's answer, by name and without its words, and asked once.
  for (const [label, over] of [['one fewer than there are', { seen: 1 }], ['one more than there are', { seen: 3 }], ['none where there are two', { seen: 0 }], ['one where there are none', { institutionId: I2, seen: 1 }]]) {
    reply = await post({ ...order, ...over });
    named(reply, 409, 'changed', label); assert.deepEqual(reply.did, { record_institution_seat_order: 1 }, label);
    assert.ok(!reply.text.includes('orders_changed'), `${label}: the database’s name for it was sent on: ${reply.text}`);
  }
  for (const [write, status, code] of [['changed', 409, 'changed'], ['closed', 409, 'closed'], ['notPublished', 409, 'not_published'], ['noInstitution', 404, 'institution_not_found'], ['notAllowed', 403, 'not_allowed'], ['other', 500, 'refused'], ['gateway', 502, 'unconfirmed']]) {
    state.write = write;
    reply = await post(order);
    named(reply, status, code, `recording, database: ${write}`); assert.deepEqual(reply.did, { record_institution_seat_order: 1 }, write);
  }
  state.write = 'ok';
  state.answer = { orderId: uuid(98), seats: 3 };
  named(await post(order), 502, 'unconfirmed', 'another number came back');
  state.answer = null;

  // A database that does not have the migration yet. The request server says it has no such function, and the
  // order is recorded as it was before: the list read, the count compared here, then the old question asked.
  state.database = 'old';
  reply = await post(order);
  assert.equal(reply.status, 200, reply.text); assert.deepEqual(reply.json, { ok: true, seats: 30 });
  assert.deepEqual(reply.did, { institution_seat_directory: 1, record_institution_seat_order: 2 });
  assert.equal(asked('record_institution_seat_order').at(-2).payload.p_seen, 2);
  assert.deepEqual(asked('record_institution_seat_order').at(-1).payload, { p_institution: I1, p_course: C1, p_seats: 30, p_invoice_reference: 'BR-2026-0041', p_reason: 'Paid by transfer on the 28th.', p_unit_price_minor: '50000', p_currency: 'UGX', p_note: 'For class 4.' });
  assert.ok(logs.includes('migration 20261281169000 is not on this database'), 'falling back to two statements was not said in the log');
  reply = await post({ ...order, institutionId: I2, seen: 0 });
  assert.equal(reply.status, 200, reply.text);
  // An order was recorded since the page was read: looked at, and not written.
  for (const [label, over] of [['one fewer than there are', { seen: 1 }], ['one more than there are', { seen: 3 }], ['none where there are two', { seen: 0 }], ['one where there are none', { institutionId: I2, seen: 1 }]]) {
    reply = await post({ ...order, ...over });
    named(reply, 409, 'changed', `old database: ${label}`); assert.deepEqual(reply.did, { institution_seat_directory: 1, record_institution_seat_order: 1 }, label);
    assert.ok('p_seen' in asked('record_institution_seat_order').at(-1).payload, `${label}: the order was asked for without the count`);
  }
  // A look that was refused, or that could not be made, writes nothing.
  for (const [look, status, code] of [['notAllowed', 403, 'not_allowed'], ['broken', 500, 'refused']]) {
    state.seats = look;
    reply = await post(order);
    named(reply, status, code, `old database, the look: ${look}`); assert.deepEqual(reply.did, { institution_seat_directory: 1, record_institution_seat_order: 1 }, look);
  }
  state.seats = { enabled: true };
  reply = await post(order);
  named(reply, 500, 'refused', 'old database: a look that came back without the list'); assert.deepEqual(reply.did, { institution_seat_directory: 1, record_institution_seat_order: 1 });
  state.seats = seats();
  for (const [write, status, code] of [['closed', 409, 'closed'], ['notPublished', 409, 'not_published'], ['noInstitution', 404, 'institution_not_found'], ['notAllowed', 403, 'not_allowed'], ['other', 500, 'refused'], ['gateway', 502, 'unconfirmed']]) {
    state.write = write;
    reply = await post(order);
    // An answer nobody could read is not "no such function": the order may have been written, and is not asked for again.
    named(reply, status, code, `old database, recording: ${write}`); assert.equal(reply.did.record_institution_seat_order, write === 'gateway' ? 1 : 2, write);
  }
  state.write = 'ok'; state.database = 'new';
  console.log('Institutions route: signed out refused with nothing asked; opening, deciding a claim, changing an administrator and recording an order each asked with exactly what was typed, the account taken from the address and never from the request; every field refused by name before the database is asked; a price in shillings sent as it was typed, in cents for a dollar, and as nothing when there is none; an order asked for once, with the number of orders the page saw, and refused by name when the database says the number has moved; a database without the migration looked at first and then asked as before; every refusal the database gave and a gateway’s page answered by name with none of the database’s words; an answer that does not say what was recorded is not reported as done.');

  console.log('Institutions HTTP smoke passed. Not real Auth, RLS or any of the seven functions; nothing was opened, decided or recorded, no button was pressed in a browser, that the database compares the count under a lock is shown by its own tests and not here, and no speaker has read the translations.');
} catch (e) { console.error(logs.slice(-4000)); throw e; }
finally {
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
