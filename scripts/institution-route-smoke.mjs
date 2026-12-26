// Real Next /institution page and the join and leave actions of the
// /api/institution route against an entirely synthetic loopback Auth/REST
// API. This is not evidence about hosted Supabase, JWT validation, RLS, or
// the rules inside my_institution(), join_institution(), leave_institution()
// or institution_report(): the stand-in answers whatever it is asked, and
// refuses only when this script tells it to. No real institution is in it;
// every name, course and number here is invented.
//
// What it does show: the page somebody who is not a member is sent, for an
// address that could join, for one that could not, and with joining closed;
// that joining says the family is counted before the button; the page a
// member is sent and the page an administrator is sent, in English, in
// Arabic and in English for a language held for review; that the fields an
// administrator fills in are drawn for nobody else and are in the page's own
// language, with each state of a domain's claim and of a key; what the route
// answers to saving how the institution looks, claiming a domain, creating a
// key and revoking one, by each of the thirteen names it has and that name's
// own status, with what is refused before the database is asked; that a key is
// shown once and is gone when the page is opened again;
// that an institution or counts that could not be read are said as unread at
// status 200 and are neither "not in an institution" nor "nobody enrolled";
// that two dates the database would refuse are named without asking it; the
// name and status the route gives each refusal of joining and leaving; and
// that the database's own sentences reach nobody. The expected sentences are
// typed here rather than imported, so this fails if a catalogue changes
// without anybody looking at the page.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const user = { id: '0ca318e2-8b44-4a64-9b58-2af31ab941c7', aud: 'authenticated', role: 'authenticated', email: 'probe@synthetic.example', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
const exp = Math.floor(Date.now() / 1000) + 3600;
const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: user.id, role: 'authenticated', exp })}.fake`;
const session = { access_token: token, refresh_token: 'fake-refresh', token_type: 'bearer', expires_in: 3600, expires_at: exp, user };
const cookie = `sb-127-auth-token=base64-${encode(session)}`;

// A sentence only the database would write. It must reach no reader.
const DATABASE_SENTENCE = 'SYNTHETIC-DATABASE permission denied for table institution_memberships';
const INSTITUTION = '5b8f6b0e-6b56-4f0a-9d5e-1c9a52a0c001';
const JOINED_AT = '2026-11-20T09:14:00+00:00';
const FLAGS = { branding: true, reporting: true, api: true, sso: true };
const outside = (joinable, flags = FLAGS) => ({ joined: false, joinable, flags: { ...flags } });
const inside = (role, flags = FLAGS) => ({
  joined: true,
  joinable: false,
  institution: { id: INSTITUTION, code: 'synthetic', name: 'Synthetic Madrasah', type: 'madrasah', status: 'active' },
  role,
  joinedAt: JOINED_AT,
  branding: { displayName: 'Synthetic Display Name', tagline: 'Synthetic line about it', accent: 'green', logoUrl: null, updatedAt: JOINED_AT },
  // The database gives a member neither.
  domains: role === 'admin' ? [{ id: 'd-1', domain: 'synthetic.example', status: 'verified', claimToken: null, note: null, verifiedAt: JOINED_AT }] : [],
  keys: [],
  flags: { ...flags },
});
// Everything an administrator's three cards can draw at once.
const KEY_USED = 'c0000000-0000-4000-8000-000000000001';
const KEY_NEW = 'c0000000-0000-4000-8000-000000000002';
const KEY_REVOKED = 'c0000000-0000-4000-8000-000000000003';
const KEY_NO_REASON = 'c0000000-0000-4000-8000-000000000004';
const KEY_MADE = 'c0000000-0000-4000-8000-000000000009';
const DOMAIN_MADE = 'd0000000-0000-4000-8000-000000000009';
const USED_AT = '2026-11-21T07:05:00+00:00';
const TOKEN = 'ayahspring-verify=synthetic0token0with0no0place0to0break0at0all0in0it';
const LOGO = 'https://synthetic.example/logo.png';
const LONG_KEY_NAME = `Synthetic ${'keyNameWithNoPlaceToBreak'.repeat(2)}`;
const key = (id, name, prefix, more = {}) => ({ id, name, prefix, createdAt: JOINED_AT, lastUsedAt: null, revokedAt: null, revokedReason: null, ...more });
const full = (flags = FLAGS) => ({
  ...inside('admin', flags),
  branding: { displayName: 'Synthetic Display Name', tagline: 'Synthetic line about it', accent: 'teal', logoUrl: LOGO, updatedAt: JOINED_AT },
  domains: [
    { id: 'd-1', domain: 'synthetic.example', status: 'verified', claimToken: null, note: null, verifiedAt: JOINED_AT },
    { id: 'd-2', domain: 'synthetic-school.example', status: 'claimed', claimToken: TOKEN, note: null, verifiedAt: null },
    { id: 'd-3', domain: 'synthetic-old.example', status: 'rejected', claimToken: null, note: 'Synthetic note from staff', verifiedAt: null },
    { id: 'd-4', domain: 'synthetic-gone.example', status: 'released', claimToken: null, note: null, verifiedAt: null },
  ],
  keys: [
    key(KEY_USED, 'Synthetic nightly export', '0a1b2c3d4e5f', { lastUsedAt: USED_AT }),
    key(KEY_NEW, LONG_KEY_NAME, '1a1b2c3d4e5f'),
    key(KEY_REVOKED, 'Synthetic old laptop', '2a1b2c3d4e5f', { revokedAt: USED_AT, revokedReason: 'Synthetic reason typed' }),
    key(KEY_NO_REASON, 'Synthetic older still', '3a1b2c3d4e5f', { revokedAt: USED_AT }),
  ],
});
// The four functions an administrator's cards reach.
const WRITERS = { branding: 'update_institution_branding', claim: 'claim_institution_domain', createKey: 'create_institution_api_key', revokeKey: 'revoke_institution_api_key' };
const REPORT = {
  institutionId: INSTITUTION,
  totals: { members: 12, learners: 31, enrolments: 1204, completions: 9, certificates: 4 },
  courses: [
    { course: 'Synthetic Tajwid', learnerProfiles: 20, enrolments: 1180, completions: 5 },
    // A title a spreadsheet would run, and one with no place to break.
    { course: '=Synthetic("formula")', learnerProfiles: 3, enrolments: 4, completions: 0 },
    { course: 'Synthetic-course-with-a-very-long-title-that-has-no-place-to-break-and-would-widen-a-narrow-screen', learnerProfiles: 8, enrolments: 20, completions: 4 },
  ],
  months: [{ month: '2026-10', enrolments: 1204 }],
};

const fresh = () => ({
  // What my_institution() answers.
  board: inside('member'),
  // What institution_report() answers.
  report: REPORT,
  // Paths that answer with a database error.
  broken: new Set(),
  // Paths that answer with something that is not what was asked for.
  nonsense: new Set(),
  // What the two writers answer: 'ok', or [status, body].
  join: 'ok',
  leave: 'ok',
  // What the administrator's four answer, by action: 'ok', 'gateway', or [status, body].
  admin: {},
  // What any other writer answers.
  other: [200, {}],
  // How long a writer takes.
  delay: 0,
});
let state = fresh();

const calls = [];
const fake = createServer(async (req, res) => {
  res.setHeader('content-type', 'application/json');
  let body = ''; for await (const chunk of req) body += chunk;
  if (req.url === '/auth/v1/user') {
    if (req.headers.authorization !== `Bearer ${token}`) { res.writeHead(401); res.end('{"message":"not authenticated"}'); return; }
    res.end(JSON.stringify(user)); return;
  }
  const signedIn = req.headers.authorization === `Bearer ${token}`;
  if (!req.url?.startsWith('/rest/v1/')) { res.writeHead(401); res.end('{}'); return; }
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;
  const payload = body ? JSON.parse(body) : null;
  calls.push({ method: req.method, path, payload, query: url.search, signedIn });
  const send = (value) => res.end(JSON.stringify(value));
  if (state.broken.has(path)) { res.writeHead(500); send({ code: 'XX000', message: DATABASE_SENTENCE }); return; }
  if (state.nonsense.has(path)) { send({ SYNTHETIC: 'not what was asked for' }); return; }
  if (path === '/rest/v1/rpc/setting_bool') { send(false); return; }
  if (!signedIn) { res.writeHead(401); res.end('{}'); return; }
  if (path === '/rest/v1/rpc/my_institution') send(state.board);
  else if (path === '/rest/v1/rpc/institution_report') send({ ...state.report, from: payload.p_from, to: payload.p_to });
  else if (path === '/rest/v1/rpc/join_institution' || path === '/rest/v1/rpc/leave_institution') {
    const joining = path.endsWith('join_institution');
    const answer = joining ? state.join : state.leave;
    if (state.delay) await new Promise((r) => setTimeout(r, state.delay));
    if (answer === 'ok') {
      // What the writer would leave behind, so the page read again shows it.
      state.board = joining ? inside('member') : outside(true);
      send(joining ? { institutionId: INSTITUTION, role: 'member', domain: 'synthetic.example' } : { status: 'left' });
    } else { res.writeHead(answer[0]); send(answer[1]); }
  }
  else if (Object.values(WRITERS).some((name) => path === `/rest/v1/rpc/${name}`)) {
    const action = Object.keys(WRITERS).find((name) => path === `/rest/v1/rpc/${WRITERS[name]}`);
    const answer = state.admin[action] ?? 'ok';
    if (state.delay) await new Promise((r) => setTimeout(r, state.delay));
    if (answer === 'gateway') { res.writeHead(502, { 'content-type': 'text/html' }); res.end('<html>SYNTHETIC-DATABASE gateway</html>'); }
    else if (answer !== 'ok') { res.writeHead(answer[0]); send(answer[1]); }
    // What each would leave behind, so the page read again shows it.
    else if (action === 'branding') {
      state.board = { ...state.board, branding: { displayName: payload.p_display_name, tagline: payload.p_tagline, accent: payload.p_accent ?? 'green', logoUrl: payload.p_logo_url, updatedAt: JOINED_AT } };
      send({ status: 'saved' });
    } else if (action === 'claim') {
      state.board = { ...state.board, domains: [...state.board.domains, { id: DOMAIN_MADE, domain: payload.p_domain, status: 'claimed', claimToken: TOKEN, note: null, verifiedAt: null }] };
      send({ id: DOMAIN_MADE, domain: payload.p_domain, claimToken: TOKEN, status: 'claimed' });
    } else if (action === 'createKey') {
      state.board = { ...state.board, keys: [key(KEY_MADE, payload.p_name, payload.p_prefix), ...state.board.keys] };
      send({ id: KEY_MADE, prefix: payload.p_prefix });
    } else {
      state.board = { ...state.board, keys: state.board.keys.map((k) => (k.id === payload.p_key_id ? { ...k, revokedAt: USED_AT, revokedReason: payload.p_reason } : k)) };
      send({ status: 'revoked' });
    }
  }
  else if (path === '/rest/v1/rpc/notification_badge') send(0);
  else if (path === '/rest/v1/rpc/has_role') send(false);
  else if (path.startsWith('/rest/v1/rpc/')) { res.writeHead(state.other[0]); send(state.other[1]); }
  else { res.writeHead(404); res.end('{}'); }
});
await new Promise((r) => fake.listen(0, '127.0.0.1', r));
const root = resolve(import.meta.dirname, '..');
const rpcs = (name) => calls.filter((c) => c.path === `/rest/v1/rpc/${name}`);
const refusal = (status, code, message) => [status, { code, message, details: null, hint: null }];
const noAnswer = [503, { message: 'SYNTHETIC-DATABASE upstream connect error' }];

const reservation = createServer(); await new Promise((r) => reservation.listen(0, '127.0.0.1', r));
const port = reservation.address().port; await new Promise((r) => reservation.close(r));
const next = spawn(process.execPath, [resolve(root, 'node_modules/next/dist/bin/next'), 'dev', '-H', '0.0.0.0', '-p', String(port)], {
  cwd: resolve(root, 'web'), detached: true,
  // The server keeps a clock that is not UTC, as a machine anywhere may: a moment the page writes "UTC" beside is then UTC because the page asked for it.
  env: { PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR, TZ: 'Asia/Kolkata', NEXT_TELEMETRY_DISABLED: '1', NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${fake.address().port}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'fake-anon' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
const seen = { logs: '' };
const origin = `http://localhost:${port}`;

// The page itself: what is inside <main>, without the scripts Next adds, the
// comments React puts between two pieces of text, or the entity it writes an
// apostrophe as.
const inner = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<script[\s\S]*?<\/script>/g, '').replaceAll('<!-- -->', '').replaceAll('&#x27;', '\'').replaceAll('&quot;', '"');
const has = (html, sentences, what) => { for (const sentence of sentences) assert.ok(html.includes(sentence), `${what} lacks "${sentence}"\n${html.slice(0, 9000)}`); };
const hasNot = (html, sentences, what) => { for (const sentence of sentences) assert.ok(!html.includes(sentence), `${what} still says "${sentence}"`); };
const moment = (code, iso) => new Intl.DateTimeFormat(code, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short', timeZone: 'UTC' }).format(new Date(iso));
const num = (code, value) => new Intl.NumberFormat(code).format(value);
// The value one of the two date fields was sent with, wherever React put it in the tag.
const dateIn = (html, id) => { const tag = new RegExp(`<input[^>]*id="${id}"[^>]*>`).exec(html)?.[0] ?? ''; assert.match(tag, /type="date"/, `no date field ${id}`); return /value="([^"]*)"/.exec(tag)?.[1]; };
const isoDay = (at) => new Date(at).toISOString().slice(0, 10);
const TODAY = isoDay(Date.now());
const YEAR_AGO = isoDay(Date.parse(`${TODAY}T00:00:00Z`) - 365 * 86400000);
// English a translated page must not hold. What an institution typed about
// itself and what a teacher called a course all begin "Synthetic" here.
const ENGLISH_ONLY = ['Institutions', 'Your institution', 'could not be read', 'You are not', 'Your email address', 'Joining', 'Join this', 'No institution', 'Do you have', 'Use a code', 'You are a member', 'You joined', 'What its people', 'These are numbers', '>From<', '>To<', 'Show these', 'Download', 'Accounts that', 'Learners', 'Enrolments', 'Courses finished', 'Certificates', 'By course', '>Course<', 'Finished', 'Nobody enrolled', 'Choose', 'Leaving', 'Leave this', 'Account settings', 'Working', 'The headings'];
// What only an administrator is shown.
const ADMIN_ONLY = ['data-inst-admin', 'data-iadm', 'How it looks', 'Your domain', 'Keys for your own systems', 'href="/institution/seats"', 'No domain has been claimed', 'synthetic.example', 'brand-name', 'claim-domain', 'key-name'];
// English an administrator's translated cards must not hold. What stays in
// Latin letters on every page is not in it: a domain, the record, the address
// that answers, "TXT" and "UTC".
const ADMIN_ENGLISH = ['Courses the', 'the codes', 'How it looks', 'Your name', 'colour picker', 'Display name', 'One line', 'Quran and', 'Tone', 'Green', 'Teal', 'Olive', 'Plum', 'Slate', 'Address of', 'It begins', 'Leave it', 'The institution', 'Save', 'Your domain', 'Prove that', 'Single sign-on', 'Domain', 'Claim', 'No domain', 'Waiting', 'Checked', 'Refused', 'Released', 'Add this', 'Note from', 'Keys for', 'One address', 'A key is', 'Name of', 'Nightly', 'Create', 'No keys', 'Active', 'Revoked', 'Last used', 'Never used', 'Why', 'No reason', 'Laptop', 'Revoke'];
// What the database calls things. None of it is a sentence.
const STORED = ['SYNTHETIC', 'institution:', 'no_verified_domain', 'last_admin', '>member<', '>admin<', 'madrasah<', INSTITUTION];
const UNREAD = 'Your institution could not be read just now. This does not mean you are not in one. Try again in a moment.';
const MEANS = 'Joining adds you and the learners in your family to that institution’s numbers: how many of its people enrolled in each course and how many finished. Its members are shown those numbers. No name is shown. A small number can still point at somebody.';
const WHAT = 'These are numbers, not records. They count the accounts that joined, the learners in those accounts’ families, the courses those learners enrolled in between the two dates, the courses finished and the certificates issued. No name and no email address is shown. A learner with no account in this institution is not counted. A number as small as one can still point at somebody, so treat a small number as you would a name.';
const CODE = '<p class="muted inst-code">Do you have a code from a school? It is used on another page. <a href="/institution/claim">Use a code</a></p>';
const CRUMBS = '<nav class="crumbs"><a href="/account">Account settings</a><span aria-hidden="true">›</span><span>Institutions</span></nav>';

let browser;
try {
  await new Promise((resolveReady, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Next startup timed out\n${seen.logs}`)), 60000);
    const receive = (chunk) => { seen.logs += chunk.toString(); if (seen.logs.includes('Ready in')) { clearTimeout(timeout); resolveReady(); } };
    next.stdout.on('data', receive); next.stderr.on('data', receive);
    next.once('error', (e) => { clearTimeout(timeout); reject(e); });
    next.once('exit', (code) => { clearTimeout(timeout); reject(new Error(`Next exited ${code}\n${seen.logs}`)); });
  });

  const request = (path, headers = {}) => fetch(`${origin}${path}`, { headers, redirect: 'manual', signal: AbortSignal.timeout(90000) });
  const whole = async (path, headers = {}, status = 200) => { const response = await request(path, headers); assert.equal(response.status, status, `${path}\n${seen.logs.slice(-2000)}`); return response.text(); };
  const page = async (path = '/institution', code = 'en') => {
    const html = inner(await whole(path, { cookie, 'accept-language': code }));
    // Whatever the page says, it never says it in the database's words.
    hasNot(html, STORED, `${path} in ${code}`);
    return html;
  };
  const send = async (body, headers = { cookie }) => {
    const response = await fetch(`${origin}/api/institution`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(90000) });
    const text = await response.text();
    assert.equal(text.includes('SYNTHETIC'), false, `the route passed on a sentence that is not its own: ${text}`);
    return { status: response.status, json: JSON.parse(text) };
  };
  const expect = (answer, status, code, what) => {
    assert.equal(answer.status, status, `${what}: ${JSON.stringify(answer)}`);
    assert.equal(answer.json.ok, false, what);
    assert.equal(answer.json.code, code, `${what}: ${JSON.stringify(answer)}`);
    assert.equal(typeof answer.json.message, 'string', what);
    assert.deepEqual(Object.keys(answer.json).sort(), ['code', 'message', 'ok'], what);
  };

  // --------------------------------------------------------- not a member
  // Signed out: sent to sign in, and nothing is asked of the database.
  calls.length = 0;
  const away = await request('/institution', { 'accept-language': 'en' });
  assert.equal(away.status, 307);
  assert.equal(away.headers.get('location'), '/sign-in?next=/institution');
  assert.equal(rpcs('my_institution').length, 0);

  // An address that could join: what joining counts is said before the button.
  state.board = outside(true);
  calls.length = 0;
  const html = await whole('/institution', { cookie, 'accept-language': 'en' });
  assert.match(html, /<title>Institutions[^<]*<\/title>/);
  let en = inner(html);
  assert.equal(rpcs('my_institution').length, 1);
  assert.equal(rpcs('institution_report').length, 0, 'the counts were asked for somebody who is not a member');
  has(en, [
    `<div class="page inst-page">${CRUMBS}<div class="page-head"><h1>Institutions</h1></div>`,
    '<section class="card inst-card" data-inst-state="joinable"><h2>You are not in an institution</h2><p>Your email address is at a domain that an institution has shown is its own, so you may join it. Nothing happens by itself: you join by pressing the button.</p>',
    `<p class="muted">${MEANS}</p><div class="inst-ask" data-inst-ask="join"><button type="button" class="btn" aria-busy="false" data-inst-button="join">Join this institution</button></div></section>${CODE}`,
  ], 'the page for an address that could join');
  hasNot(en, [...ADMIN_ONLY, 'data-inst-leave', 'data-inst-report', 'No institution has', 'not open at the moment'], 'the page for an address that could join');
  // An address no institution has checked: why, and nothing to press.
  state.board = outside(false);
  en = await page();
  has(en, [`<section class="card inst-card" data-inst-state="no-match"><h2>You are not in an institution</h2><p class="muted">No institution has a checked email domain that matches your address. If your school or madrasah should be here, ask its administrator.</p></section>${CODE}`], 'the page for an address that could not join');
  hasNot(en, ['<button', 'Your email address is at a domain', MEANS], 'the page for an address that could not join');
  // Joining by address switched off is a different sentence from no match.
  state.board = outside(false, { ...FLAGS, sso: false });
  en = await page();
  has(en, ['<section class="card inst-card" data-inst-state="closed"><h2>You are not in an institution</h2><p class="muted">Joining an institution with an email address is not open at the moment. An institution’s administrators are named by the platform.</p></section>'], 'the page with joining closed');
  hasNot(en, ['<button', 'No institution has a checked'], 'the page with joining closed');

  // Not read is not "not in an institution": one sentence, at status 200.
  const unreadAs = async (what) => {
    const unread = await page();
    has(unread, [`<div class="page inst-page">${CRUMBS}<div class="page-head"><h1>Institutions</h1></div><div class="notice error" role="alert" data-inst-state="unread">${UNREAD}</div>${CODE}`], what);
    hasNot(unread, ['You are not in an institution', '<button', 'data-inst-leave', 'data-inst-report', ...ADMIN_ONLY], what);
  };
  state = fresh(); state.broken = new Set(['/rest/v1/rpc/my_institution']);
  await unreadAs('the page with the institution unread');
  // A reply that does not say whether this account has joined.
  state = fresh(); state.nonsense = new Set(['/rest/v1/rpc/my_institution']);
  await unreadAs('the page with a reply that is not an answer');
  state = fresh(); state.board = {};
  await unreadAs('the page with an empty reply');
  // A reply that says it has, and does not name what.
  state = fresh(); state.board = { ...inside('member'), institution: null };
  await unreadAs('the page with a membership of nothing');
  state = fresh(); state.broken = new Set(['/rest/v1/rpc/my_institution']);
  has(await page('/institution', 'ar'), ['<div class="notice error" role="alert" data-inst-state="unread">تعذّرت قراءة مؤسستك الآن. هذا لا يعني أنك لست في مؤسسة. حاول مرة أخرى بعد قليل.</div>'], 'the unread page in Arabic');
  state = fresh();
  console.log('Institution page, not a member: signed out is sent to sign in; an address that could join is told its family is counted before the button; no match and joining closed are two sentences with nothing to press; unread, four ways, is said at 200 and is not "not in an institution".');

  // --------------------------------------------------------------- a member
  calls.length = 0;
  en = await page();
  // The 365 days ending today, asked for once.
  assert.deepEqual(rpcs('institution_report').map((c) => c.payload), [{ p_from: YEAR_AGO, p_to: TODAY }]);
  has(en, [
    `<div class="page wide inst-page">${CRUMBS}<div class="page-head" data-inst-state="joined" data-inst-role="member"><p class="eyebrow">Your institution</p><h1><bdi>Synthetic Display Name</bdi></h1><p class="muted" dir="auto">Synthetic line about it</p></div>`,
    `<ul class="inst-facts"><li>You are a member of this institution. Its administrators manage it. You can leave at any time.</li><li>You joined on: <bdi>${moment('en', JOINED_AT)}</bdi></li></ul>`,
    `<section class="card inst-card" data-inst-report="read"><h2>What its people studied</h2><p class="muted">${WHAT}</p><form class="inst-dates" method="get"><label for="inst-from">From</label>`,
    '<label for="inst-to">To</label>', '<button type="submit" class="btn secondary">Show these dates</button></form>',
    `<ul class="inst-totals"><li>Accounts that joined: <strong>12</strong></li><li>Learners in their families: <strong>31</strong></li><li>Enrolments between the two dates: <strong>1,204</strong></li><li>Courses finished between the two dates: <strong>9</strong></li><li>Certificates issued between the two dates: <strong>4</strong></li></ul><h3>By course</h3>`,
    '<thead><tr><th scope="col">Course</th><th scope="col">Learners</th><th scope="col">Enrolments</th><th scope="col">Finished</th></tr></thead>',
    '<tr><th scope="row" dir="auto">Synthetic Tajwid</th><td>20</td><td>1,180</td><td>5</td></tr>',
    // A title is text on the page, whatever a spreadsheet would make of it.
    '<tr><th scope="row" dir="auto">=Synthetic("formula")</th><td>3</td><td>4</td><td>0</td></tr>',
    `data-inst-file="institution-report-${YEAR_AGO}-to-${TODAY}.csv">Download as a file</button></div></section>`,
    '<section class="card inst-card" data-inst-leave="true"><h2>Leaving</h2><p class="muted">Leaving ends your membership, and you and your family are no longer counted in its numbers. It does not delete your account or anything you have learned.</p><div class="inst-ask" data-inst-ask="leave"><button type="button" class="btn secondary" aria-busy="false" data-inst-button="leave">Leave this institution</button></div></section>',
  ], 'the member’s page');
  assert.equal(moment('en', JOINED_AT), 'Nov 20, 2026, 9:14 AM UTC');
  assert.equal(dateIn(en, 'inst-from'), YEAR_AGO); assert.equal(dateIn(en, 'inst-to'), TODAY);
  // A member is shown nothing an administrator fills in, and nothing about a
  // domain the database did not give them. The English page does not say the
  // file is in English, and no number is a record.
  hasNot(en, [...ADMIN_ONLY, 'The headings inside the file', 'The parts below', 'You are not in an institution', 'Nobody enrolled', 'data-inst-button="join"'], 'the member’s page');
  // The institution's own name when it has set no other.
  state.board = { ...inside('member'), branding: null };
  en = await page();
  has(en, ['<p class="eyebrow">Your institution</p><h1><bdi>Synthetic Madrasah</bdi></h1></div>'], 'the page of an institution with no branding');

  // Two real dates are asked for as given.
  state = fresh(); calls.length = 0;
  en = await page('/institution?from=2026-01-01&to=2026-03-31');
  assert.deepEqual(rpcs('institution_report').map((c) => c.payload), [{ p_from: '2026-01-01', p_to: '2026-03-31' }]);
  assert.equal(dateIn(en, 'inst-from'), '2026-01-01'); assert.equal(dateIn(en, 'inst-to'), '2026-03-31');
  has(en, ['data-inst-report="read"', 'data-inst-file="institution-report-2026-01-01-to-2026-03-31.csv"'], 'the page for two dates');
  // A date that is not a day is not asked for: the default is read instead.
  calls.length = 0;
  en = await page('/institution?from=2026-02-31&to=soon');
  assert.deepEqual(rpcs('institution_report').map((c) => c.payload), [{ p_from: YEAR_AGO, p_to: TODAY }]);
  // A start after the end, and more than two years: named, and the database is not asked.
  calls.length = 0;
  en = await page('/institution?from=2026-04-01&to=2026-03-31');
  assert.equal(rpcs('institution_report').length, 0, 'the database was asked for a start after the end');
  has(en, ['<section class="card inst-card" data-inst-report="bad_window">', '</form><div class="notice warn" role="alert">Choose a start date that is not after the end date.</div></section>'], 'the page for a start after the end');
  assert.equal(dateIn(en, 'inst-from'), '2026-04-01');
  hasNot(en, ['inst-totals', 'data-inst-file', 'could not be read'], 'the page for a start after the end');
  en = await page('/institution?from=2024-01-01&to=2026-03-31');
  assert.equal(rpcs('institution_report').length, 0, 'the database was asked for more than two years');
  has(en, ['data-inst-report="window_too_long"', '<div class="notice warn" role="alert">Choose two dates no more than two years apart.</div>'], 'the page for more than two years');

  // Counts not read are not nought: said, with the dates still there to change.
  for (const how of ['broken', 'nonsense']) {
    state = fresh(); state[how] = new Set(['/rest/v1/rpc/institution_report']);
    en = await page();
    has(en, ['data-inst-report="unread"', '</form><div class="notice error" role="alert">The numbers could not be read just now. This does not mean there are none. Try again in a moment.</div></section>', 'data-inst-leave="true"', '<h1><bdi>Synthetic Display Name</bdi></h1>'], `the page with the counts ${how}`);
    hasNot(en, ['inst-totals', 'Nobody enrolled', 'data-inst-file', '<strong>0</strong>'], `the page with the counts ${how}`);
  }
  // Nobody enrolled is a sentence, with the totals above it.
  state = fresh(); state.report = { ...REPORT, totals: { members: 2, learners: 3, enrolments: 0, completions: 0, certificates: 0 }, courses: [], months: [] };
  en = await page();
  has(en, ['<li>Enrolments between the two dates: <strong>0</strong></li>', '<h3>By course</h3><p class="empty">Nobody enrolled in anything between these dates.</p>', 'data-inst-file='], 'the page with nobody enrolled');
  hasNot(en, ['<table'], 'the page with nobody enrolled');
  // Reporting switched off: no card, and nothing asked.
  state = fresh(); state.board = inside('member', { ...FLAGS, reporting: false }); calls.length = 0;
  en = await page();
  assert.equal(rpcs('institution_report').length, 0);
  has(en, ['data-inst-leave="true"', 'You are a member of this institution.'], 'the page with reporting off');
  hasNot(en, ['data-inst-report', 'What its people studied'], 'the page with reporting off');
  state = fresh();
  console.log('Institution page, a member: the name, when they joined on a named clock, five totals and a row per course; nothing an administrator fills in; two dates asked as given, a date that is not a day ignored, a start after the end and more than two years named with the database not asked; counts unread are not nought; nobody enrolled is a sentence; reporting off draws no card.');

  // ------------------------------------------------------- an administrator
  state.board = inside('admin');
  en = await page();
  has(en, [
    'data-inst-state="joined" data-inst-role="admin"',
    `<ul class="inst-facts"><li>You joined on: <bdi>${moment('en', JOINED_AT)}</bdi></li></ul>`,
    '<div class="inst-admin" data-inst-admin="true"><p class="muted"><a href="/institution/seats">Courses the institution bought</a> — the codes to hand out and which have been used;',
    'How it looks', 'Your domain', '<strong><bdi dir="ltr">synthetic.example</bdi></strong>', 'Keys for your own systems', 'No keys yet.',
    'data-inst-leave="true"', 'data-inst-report="read"',
  ], 'the administrator’s page');
  // An administrator may not be able to leave, so the page does not say they can.
  hasNot(en, ['You are a member of this institution', 'The parts below', 'lang="en"'], 'the administrator’s page');
  // Each card behind its own switch.
  state.board = inside('admin', { branding: false, reporting: false, api: false, sso: false });
  en = await page();
  has(en, ['<a href="/institution/seats">Courses the institution bought</a>', 'data-inst-leave="true"'], 'the administrator’s page with every switch off');
  hasNot(en, ['How it looks', 'Your domain', 'Keys for your own systems', 'data-inst-report'], 'the administrator’s page with every switch off');
  state = fresh();
  console.log('Institution page, an administrator: the three cards and the seats link, each card behind its own switch, and no sentence saying they can leave at any time.');

  // ------------------------------------------- an administrator's three cards
  // A sentence with a name in a gap, as the page draws it.
  const SCHEME = '<code dir="ltr">https://</code>';
  const ENDPOINT = '<code dir="ltr">GET /api/institution/v1/report?from=&amp;to=</code>';
  const HEADER = '<code dir="ltr">Authorization: Bearer ayi_…</code>';
  const RECORD = `<pre dir="ltr" class="inst-pre">TXT  @  ${TOKEN}</pre>`;
  // One tag of the page, by its id, with its attributes in whatever order React wrote them.
  const tag = (html, id) => { const found = new RegExp(`<(?:input|select)[^>]*id="${id}"[^>]*>`).exec(html)?.[0]; assert.ok(found, `no field ${id}`); return found; };
  const cards = (w) => [
    `<div class="inst-admin" data-inst-admin="true"><p class="muted"><a href="/institution/seats">${w.lSeats}</a> — ${w.nSeats}</p><div class="stack"><section class="card" data-iadm-card="branding"><h2>${w.bTitle}</h2><p class="muted">${w.bBody}</p><img src="${LOGO}" alt="${w.bLogoAlt}" class="inst-logo"/><form class="inst-fields" data-iadm-form="branding"><label for="brand-name">${w.bName}</label>`,
    `<label for="brand-tagline">${w.bTagline}</label>`, `placeholder="${w.bTaglineExample}"`,
    `<label for="brand-accent">${w.bTone}</label>`,
    `<option value="green">${w.tones[0]}</option><option value="teal" selected="">${w.tones[1]}</option><option value="olive">${w.tones[2]}</option><option value="plum">${w.tones[3]}</option><option value="slate">${w.tones[4]}</option></select><label for="brand-logo">${w.bLogo}</label>`,
    `<p class="muted" id="brand-logo-help">${w.bLogoHelp.replace('{scheme}', SCHEME)}</p><button type="submit" class="btn" aria-busy="false">${w.save}</button></form></section><section class="card" data-iadm-card="domain"><h2>${w.dTitle}</h2><p class="muted">${w.dBody}</p><form class="inst-fields" data-iadm-form="claim"><label for="claim-domain">${w.dLabel}</label>`,
    // Nothing to claim until something is typed.
    `<button type="submit" class="btn secondary" disabled="" aria-busy="false">${w.dClaim}</button></form><div class="stack inst-rows"><div class="card" data-iadm-domain="verified"><div class="outline-h"><strong><bdi dir="ltr">synthetic.example</bdi></strong><span class="badge ok">${w.dStVerified}</span></div></div>`,
    // The record to publish, only while the claim waits; what staff wrote, as they wrote it.
    `<div class="card" data-iadm-domain="claimed"><div class="outline-h"><strong><bdi dir="ltr">synthetic-school.example</bdi></strong><span class="badge neutral">${w.dStClaimed}</span></div><p class="muted">${w.dRecord}</p>${RECORD}</div>`,
    `<div class="card" data-iadm-domain="rejected"><div class="outline-h"><strong><bdi dir="ltr">synthetic-old.example</bdi></strong><span class="badge neutral">${w.dStRejected}</span></div><p class="muted">${w.dNote} <bdi>Synthetic note from staff</bdi></p></div>`,
    `<div class="card" data-iadm-domain="released"><div class="outline-h"><strong><bdi dir="ltr">synthetic-gone.example</bdi></strong><span class="badge neutral">${w.dStReleased}</span></div></div></div></section><section class="card" data-iadm-card="keys"><h2>${w.kTitle}</h2><p class="muted">${w.kBody.replace('{endpoint}', ENDPOINT).replace('{header}', HEADER)}</p><form class="inst-fields" data-iadm-form="createKey"><label for="key-name">${w.kName}</label>`,
    `placeholder="${w.kNameExample}"`,
    `<button type="submit" class="btn secondary" disabled="" aria-busy="false">${w.kCreate}</button></form><div class="stack inst-rows"><div class="card" data-iadm-row="active"><div class="outline-h"><strong><bdi>Synthetic nightly export</bdi></strong><span class="badge ok">${w.kActive}</span></div><p class="meta"><code dir="ltr">ayi_0a1b2c3d4e5f_…</code></p><p class="meta">${w.used}</p><form class="inst-fields" data-iadm-form="revokeKey"><label for="revoke-${KEY_USED}">${w.kWhy}</label>`,
    `placeholder="${w.kWhyExample}"`,
    `<button type="submit" class="btn secondary" aria-busy="false">${w.kRevoke}</button></form></div><div class="card" data-iadm-row="active"><div class="outline-h"><strong><bdi>${LONG_KEY_NAME}</bdi></strong><span class="badge ok">${w.kActive}</span></div><p class="meta"><code dir="ltr">ayi_1a1b2c3d4e5f_…</code></p><p class="meta">${w.kNeverUsed}</p><form`,
    // A revoked key has nothing to press, and says why, or that nobody wrote why.
    `</form></div><div class="card" data-iadm-row="revoked"><div class="outline-h"><strong><bdi>Synthetic old laptop</bdi></strong><span class="badge neutral">${w.kRevoked}</span></div><p class="meta"><code dir="ltr">ayi_2a1b2c3d4e5f_…</code></p><p class="meta">${w.kNeverUsed}</p><p class="muted">${w.kRevokedWhy} <bdi>Synthetic reason typed</bdi></p></div><div class="card" data-iadm-row="revoked"><div class="outline-h"><strong><bdi>Synthetic older still</bdi></strong><span class="badge neutral">${w.kRevoked}</span></div><p class="meta"><code dir="ltr">ayi_3a1b2c3d4e5f_…</code></p><p class="meta">${w.kNeverUsed}</p><p class="muted">${w.kRevokedWhy} <bdi>${w.kNoReason}</bdi></p></div></div></section></div></div><section class="card inst-card" data-inst-leave="true">`,
  ];
  const EN = {
    lSeats: 'Courses the institution bought', nSeats: 'the codes to hand out and which have been used; one code is one learner for one course, and the institution sees when a code was used, never who used it',
    bTitle: 'How it looks', bBody: 'Your name, a line about you, a tone and a logo. The tone is one of five, because this platform is white and green on purpose: there is no colour picker. There is no upload either: the logo is the address of a file you already host.',
    bLogoAlt: 'The institution’s logo', bName: 'Display name', bTagline: 'One line about the institution', bTaglineExample: 'Quran and Arabic, every evening', bTone: 'Tone',
    tones: ['Green, the platform’s own', 'Teal', 'Olive', 'Plum', 'Slate'], bLogo: 'Address of the logo', bLogoHelp: 'It begins with {scheme} and has no spaces. Leave it empty for no logo.', save: 'Save',
    dTitle: 'Your domain', dBody: 'Prove that you control a domain, and an account whose email address is at that domain may ask to join. That is all there is. Single sign-on is not connected: it needs an identity provider this platform does not have, so there is no “sign in with your school account” button anywhere.',
    dLabel: 'Domain', dClaim: 'Claim this domain', dNone: 'No domain has been claimed.', dStVerified: 'Checked: accounts at this domain may join', dStClaimed: 'Waiting for staff to check the record', dStRejected: 'Refused: the record was not found', dStReleased: 'Released',
    dRecord: 'Add this as a TXT record at your domain, then ask the platform’s staff to check it:', dNote: 'Note from staff:',
    kTitle: 'Keys for your own systems', kBody: 'One address answers: {endpoint}, asked with {header}. It returns exactly the numbers on this page. A key is shown once: only a fingerprint of it is kept, so it cannot be shown again. It stops working the moment you revoke it. Nothing here can call your systems.',
    kName: 'Name of the key', kNameExample: 'Nightly export', kCreate: 'Create a key', kNone: 'No keys yet.', kActive: 'Active', kRevoked: 'Revoked', used: 'Last used: Nov 21, 2026, 7:05 AM UTC', kNeverUsed: 'Never used',
    kRevokedWhy: 'Why it was revoked:', kNoReason: 'No reason was recorded.', kWhy: 'Why is this key being revoked?', kWhyExample: 'Laptop lost', kRevoke: 'Revoke this key',
  };
  const AR = {
    lSeats: 'الدورات التي اشترتها المؤسسة', nSeats: 'الرموز التي تُوزَّع وأيُّها استُخدم؛ الرمز الواحد متعلّم واحد لدورة واحدة، وترى المؤسسة متى استُخدم الرمز ولا ترى أبدًا مَن استخدمه',
    bTitle: 'كيف تظهر', bName: 'الاسم المعروض', bLogo: 'عنوان الشعار', save: 'حفظ', dTitle: 'نطاقك', dLabel: 'النطاق', dClaim: 'طالِب بهذا النطاق', dNone: 'لم يُطالَب بأي نطاق.',
    dStVerified: 'تم التحقق: يجوز للحسابات على هذا النطاق أن تنضم', dStClaimed: 'بانتظار أن يتحقق فريق العمل من السجل',
    dRecord: 'أضِف هذا كسجل TXT في نطاقك، ثم اطلب من موظفي المنصة التحقق منه:', dNote: 'ملاحظة من فريق العمل:',
    kTitle: 'مفاتيح لأنظمتك أنت', kName: 'اسم المفتاح', kCreate: 'أنشئ مفتاحًا', kNone: 'لا مفاتيح بعد.', kActive: 'يعمل', kRevoked: 'ملغى', used: 'آخر استخدام: 21 نوفمبر 2026، 7:05 ص UTC', kNeverUsed: 'لم يُستخدم قط',
    kRevokedWhy: 'سبب إلغائه:', kNoReason: 'لم يُسجَّل سبب.', kWhy: 'لماذا يُلغى هذا المفتاح؟', kRevoke: 'ألغِ هذا المفتاح',
  };
  state = fresh(); state.board = full();
  en = await page();
  has(en, cards(EN), 'the administrator’s cards');
  // What is held is in each field, and each field is as long as its column and no longer.
  for (const [id, wanted] of [
    ['brand-name', ['value="Synthetic Display Name"', 'maxLength="120"']], ['brand-tagline', ['value="Synthetic line about it"', 'maxLength="200"']],
    ['brand-logo', [`value="${LOGO}"`, 'maxLength="500"', 'dir="ltr"', 'aria-describedby="brand-logo-help"', 'placeholder="https://"']],
    ['claim-domain', ['dir="ltr"', 'placeholder="school.example"', 'value=""']], ['key-name', ['maxLength="80"', 'value=""']], [`revoke-${KEY_USED}`, ['maxLength="500"', 'value=""']],
  ]) for (const attribute of wanted) assert.ok(tag(en, id).includes(attribute), `${id} lacks ${attribute}: ${tag(en, id)}`);
  // Nothing an administrator reads is the name the database keeps for it.
  hasNot(en, ['>claimed<', '>verified<', '>rejected<', '>released<', '>teal<', '>green<', 'lang="en"', '{', 'undefined'], 'the administrator’s cards');
  // Nothing claimed and no key: a sentence each, and no list.
  state.board = { ...full(), domains: [], keys: [], branding: null };
  en = await page();
  has(en, [
    '</form><p class="muted" data-iadm-none="domains">No domain has been claimed.</p></section>', '</form><p class="muted" data-iadm-none="keys">No keys yet.</p></section>',
    // With nothing saved the tone is the platform's own.
    '<option value="green" selected="">Green, the platform’s own</option>',
  ], 'the administrator’s cards with nothing in them');
  hasNot(en, ['inst-rows', '<img', 'data-iadm-key'], 'the administrator’s cards with nothing in them');
  // A logo's address the browser could not read is not drawn.
  state.board = { ...full(), branding: { ...full().branding, logoUrl: 'javascript:alert(1)' } };
  hasNot(await page(), ['<img', 'javascript:alert(1)" alt'], 'a logo that is no address');
  // Each card behind its own switch, one at a time.
  for (const [off, gone] of [['branding', 'data-iadm-card="branding"'], ['sso', 'data-iadm-card="domain"'], ['api', 'data-iadm-card="keys"']]) {
    state.board = full({ ...FLAGS, [off]: false });
    en = await page();
    hasNot(en, [gone], `the administrator’s cards with ${off} off`);
    assert.equal((en.match(/data-iadm-card=/g) ?? []).length, 2, `the administrator’s cards with ${off} off`);
  }
  // The same board for a member the database (wrongly) gave everything: no card is drawn for a member.
  state.board = { ...full(), role: 'member' };
  hasNot(await page(), ['data-iadm', 'data-inst-admin', TOKEN, 'ayi_0a1b2c3d4e5f', 'Synthetic note from staff'], 'a member’s page with an administrator’s board');

  // In Arabic: the same cards, and no English but what an administrator or staff typed.
  state.board = full();
  let arabic = await page('/institution', 'ar');
  has(arabic, [
    `<div class="inst-admin" data-inst-admin="true"><p class="muted"><a href="/institution/seats">${AR.lSeats}</a> — ${AR.nSeats}</p><div class="stack"><section class="card" data-iadm-card="branding"><h2>${AR.bTitle}</h2>`,
    `<label for="brand-name">${AR.bName}</label>`, `<label for="brand-logo">${AR.bLogo}</label>`, `<button type="submit" class="btn" aria-busy="false">${AR.save}</button>`,
    `<section class="card" data-iadm-card="domain"><h2>${AR.dTitle}</h2>`, `<label for="claim-domain">${AR.dLabel}</label>`, `<button type="submit" class="btn secondary" disabled="" aria-busy="false">${AR.dClaim}</button>`,
    `<strong><bdi dir="ltr">synthetic.example</bdi></strong><span class="badge ok">${AR.dStVerified}</span>`,
    `<span class="badge neutral">${AR.dStClaimed}</span></div><p class="muted">${AR.dRecord}</p>${RECORD}</div>`,
    `<p class="muted">${AR.dNote} <bdi>Synthetic note from staff</bdi></p>`,
    `<section class="card" data-iadm-card="keys"><h2>${AR.kTitle}</h2>`, ENDPOINT, HEADER, `<label for="key-name">${AR.kName}</label>`,
    `<button type="submit" class="btn secondary" disabled="" aria-busy="false">${AR.kCreate}</button>`,
    `<strong><bdi>Synthetic nightly export</bdi></strong><span class="badge ok">${AR.kActive}</span></div><p class="meta"><code dir="ltr">ayi_0a1b2c3d4e5f_…</code></p><p class="meta">${AR.used}</p><form class="inst-fields" data-iadm-form="revokeKey"><label for="revoke-${KEY_USED}">${AR.kWhy}</label>`,
    `<button type="submit" class="btn secondary" aria-busy="false">${AR.kRevoke}</button>`,
    `<span class="badge neutral">${AR.kRevoked}</span></div><p class="meta"><code dir="ltr">ayi_2a1b2c3d4e5f_…</code></p><p class="meta">${AR.kNeverUsed}</p><p class="muted">${AR.kRevokedWhy} <bdi>Synthetic reason typed</bdi></p>`,
    `<p class="muted">${AR.kRevokedWhy} <bdi>${AR.kNoReason}</bdi></p>`,
  ], 'the administrator’s cards in Arabic');
  // Outside what was typed, and the names of things that are the same in every language.
  const block = (html) => html.slice(html.indexOf('<div class="inst-admin"'), html.indexOf('data-inst-leave'));
  const typedAway = (html) => block(html).replace(/Synthetic[A-Za-z ]*/g, '').replace(/ (?:class|id|for|data-[a-z-]+|aria-[a-z-]+|inputMode|autoCapitalize|type|value|href|src)="[^"]*"/g, '');
  hasNot(typedAway(arabic), [...ADMIN_ENGLISH, ...ENGLISH_ONLY, 'lang="en"', '{', 'undefined', 'Invalid'], 'the administrator’s cards in Arabic');
  state.board = { ...full(), domains: [], keys: [] };
  arabic = await page('/institution', 'ar');
  has(arabic, [`<p class="muted" data-iadm-none="domains">${AR.dNone}</p>`, `<p class="muted" data-iadm-none="keys">${AR.kNone}</p>`], 'the administrator’s empty cards in Arabic');
  // Persian writes when a key was last used in its own calendar and digits, on a clock it names.
  state.board = full();
  has(await page('/institution', 'fa'), ['<h2>ظاهر آن</h2>', '<p class="meta">آخرین استفاده: ۳۰ آبان ۱۴۰۵، ۷:۰۵ (UTC)</p>', '<span class="badge ok">فعال</span>', '<span class="badge neutral">باطل‌شده</span>'], 'the administrator’s cards in Persian');
  // A language held for review reads them in English, inside the page's one mark.
  const held = await page('/institution', 'ha');
  has(held, [`<div class="page wide inst-page" lang="en" dir="ltr">${CRUMBS}`, ...cards(EN)], 'the administrator’s cards for a held language');
  assert.equal((held.match(/lang="en"/g) ?? []).length, 1, 'the administrator’s block is marked a second time');
  state = fresh();
  console.log('Institution page, an administrator’s cards: the three drawn whole in English with what is held in each field and each field as long as its column; the four states of a claim, the record only while it waits, what staff wrote as they wrote it; a key used, never used, revoked with a reason and with none; nothing claimed and no key a sentence each; a logo that is no address not drawn; each card behind its own switch; none for a member; in Arabic with no English but what was typed; Persian in its own calendar and digits; a held language in English under the page’s one mark.');

  // --------------------------------------------------------------- in Arabic
  state.board = outside(true);
  let ar = await page('/institution', 'ar');
  has(ar, [
    '<nav class="crumbs"><a href="/account">إعدادات الحساب</a><span aria-hidden="true">›</span><span>المؤسسات</span></nav><div class="page-head"><h1>المؤسسات</h1></div>',
    '<h2>لست عضوًا في مؤسسة</h2><p>بريدك الإلكتروني على نطاق أثبتت مؤسسة أنه نطاقها، فيمكنك الانضمام إليها. لا شيء يحدث تلقائيًا: تنضم بالضغط على الزر.</p>',
    '<p class="muted">الانضمام يضيفك أنت والمتعلّمين في عائلتك إلى أعداد تلك المؤسسة: كم من أفرادها سجّل في كل دورة وكم أتمّها. تُعرض هذه الأعداد على أعضائها. لا يُعرض أي اسم. والعدد الصغير قد يدلّ على شخص بعينه.</p>',
    'data-inst-button="join">انضم إلى هذه المؤسسة</button>',
    '<p class="muted inst-code">هل لديك رمز من مدرسة؟ يُستخدم في صفحة أخرى. <a href="/institution/claim">استخدم رمزًا</a></p>',
  ], 'the page for an address that could join, in Arabic');
  hasNot(ar, ENGLISH_ONLY, 'the page for an address that could join, in Arabic');
  state.board = outside(false);
  has(await page('/institution', 'ar'), ['<p class="muted">لا توجد مؤسسة لها نطاق بريد متحقَّق منه يطابق عنوانك. إن كان ينبغي أن تكون مدرستك هنا، فاسأل مسؤولها.</p>'], 'no match in Arabic');
  state.board = outside(false, { ...FLAGS, sso: false });
  has(await page('/institution', 'ar'), ['<p class="muted">الانضمام إلى مؤسسة بالبريد الإلكتروني غير متاح حاليًا. مسؤولو المؤسسة تسمّيهم المنصة.</p>'], 'joining closed in Arabic');
  state = fresh();
  ar = await page('/institution', 'ar');
  has(ar, [
    '<p class="eyebrow">مؤسستك</p><h1><bdi>Synthetic Display Name</bdi></h1><p class="muted" dir="auto">Synthetic line about it</p>',
    `<ul class="inst-facts"><li>أنت عضو في هذه المؤسسة. يديرها مسؤولوها. يمكنك المغادرة في أي وقت.</li><li>انضممت في: <bdi>${moment('ar', JOINED_AT)}</bdi></li></ul>`,
    '<h2>ما درسه أفرادها</h2><p class="muted">هذه أعداد وليست سجلات. تَعُدّ الحسابات التي انضمت، والمتعلّمين في عائلات تلك الحسابات، والدورات التي سجّل فيها هؤلاء المتعلّمون بين التاريخين، والدورات المُتمَّة والشهادات الصادرة. لا يُعرض أي اسم ولا أي عنوان بريد. المتعلّم الذي لا حساب له في هذه المؤسسة لا يُعَدّ. والعدد الصغير حتى الواحد قد يدلّ على شخص بعينه، فعامِل العدد الصغير كما تعامل الاسم.</p>',
    '<label for="inst-from">من</label>', '<label for="inst-to">إلى</label>', '<button type="submit" class="btn secondary">اعرض هذه التواريخ</button>',
    `<ul class="inst-totals"><li>الحسابات التي انضمت: <strong>${num('ar', 12)}</strong></li><li>المتعلّمون في عائلاتها: <strong>${num('ar', 31)}</strong></li><li>التسجيلات بين التاريخين: <strong>${num('ar', 1204)}</strong></li><li>الدورات المُتمَّة بين التاريخين: <strong>${num('ar', 9)}</strong></li><li>الشهادات الصادرة بين التاريخين: <strong>${num('ar', 4)}</strong></li></ul><h3>حسب الدورة</h3>`,
    '<thead><tr><th scope="col">الدورة</th><th scope="col">المتعلّمون</th><th scope="col">التسجيلات</th><th scope="col">المُتمَّة</th></tr></thead>',
    `<tr><th scope="row" dir="auto">Synthetic Tajwid</th><td>${num('ar', 20)}</td><td>${num('ar', 1180)}</td><td>${num('ar', 5)}</td></tr>`,
    // The file's headings are English, and the Arabic page says so.
    '>نزّل كملف</button><p class="muted">العناوين داخل الملف بالإنجليزية.</p></div></section>',
    '<h2>المغادرة</h2><p class="muted">المغادرة تنهي عضويتك، ولا تُعَدّ أنت وعائلتك بعدها ضمن أعدادها. لا تحذف حسابك ولا شيئًا مما تعلّمته.</p>',
    'data-inst-button="leave">غادر هذه المؤسسة</button>',
  ], 'the member’s page in Arabic');
  hasNot(ar, [...ENGLISH_ONLY, ...ADMIN_ONLY], 'the member’s page in Arabic');
  assert.match(await whole('/institution', { cookie, 'accept-language': 'ar' }), /<title>المؤسسات[^<]*<\/title>/);
  has(await page('/institution?from=2026-04-01&to=2026-03-31', 'ar'), ['<div class="notice warn" role="alert">اختر تاريخ بداية لا يأتي بعد تاريخ النهاية.</div>'], 'a start after the end in Arabic');
  has(await page('/institution?from=2024-01-01&to=2026-03-31', 'ar'), ['<div class="notice warn" role="alert">اختر تاريخين لا يفصل بينهما أكثر من سنتين.</div>'], 'more than two years in Arabic');
  state.broken = new Set(['/rest/v1/rpc/institution_report']);
  has(await page('/institution', 'ar'), ['<div class="notice error" role="alert">تعذّرت قراءة الأعداد الآن. هذا لا يعني أنه لا توجد أعداد. حاول مرة أخرى بعد قليل.</div>'], 'counts unread in Arabic');
  state = fresh(); state.report = { ...REPORT, courses: [] };
  has(await page('/institution', 'ar'), ['<p class="empty">لم يسجّل أحد في أي شيء بين هذين التاريخين.</p>'], 'nobody enrolled in Arabic');
  // An administrator: what they fill in is Arabic too, in a block that is not marked as another language.
  state = fresh(); state.board = inside('admin');
  ar = await page('/institution', 'ar');
  has(ar, ['<div class="inst-admin" data-inst-admin="true"><p class="muted"><a href="/institution/seats">الدورات التي اشترتها المؤسسة</a> — الرموز التي تُوزَّع وأيُّها استُخدم؛', '<h2>كيف تظهر</h2>', '<h2>نطاقك</h2>', '<h2>مفاتيح لأنظمتك أنت</h2>'], 'the administrator’s page in Arabic');
  hasNot(ar, [...ENGLISH_ONLY, 'inst-english', 'lang="en"', 'How it looks', 'Your domain', 'Keys for your own systems', 'Courses the institution'], 'the administrator’s page in Arabic');
  state = fresh();
  // A language held for review reads this part in English, and the page says so.
  const ha = await page('/institution', 'ha');
  has(ha, [`<div class="page wide inst-page" lang="en" dir="ltr">${CRUMBS}`, '<h2>What its people studied</h2>', 'Leave this institution'], 'the page for a held language');
  hasNot(ha, ['The headings inside the file'], 'the page for a held language');
  // And an administrator's block with it, inside the same mark and with none of its own.
  state.board = inside('admin');
  has(await page('/institution', 'ha'), ['<div class="inst-admin" data-inst-admin="true"><p class="muted"><a href="/institution/seats">Courses the institution bought</a>', '<h2>How it looks</h2>'], 'the administrator’s page for a held language');
  state = fresh();
  console.log('Institution page in Arabic: joining, no match, closed, the member’s page, both date refusals, counts unread and nobody enrolled all in Arabic with no other English and no stored word; the administrator’s block in Arabic with no mark of another language; a held language reads the page in English, marked, the administrator’s block with it.');

  // ---------------------------------------------------------------- the route
  // Signed out: named, and no writer is asked.
  calls.length = 0;
  for (const action of ['join', 'leave']) expect(await send({ action }, {}), 401, 'not_signed_in', `${action}, signed out`);
  assert.equal(calls.filter((c) => c.path.includes('_institution')).length, 0, 'a writer was asked for somebody signed out');
  // Each sentence the two writers raise, by name and by that name's own status.
  for (const [action, raised, sqlstate, status] of [
    ['join', 'already_joined', '23505', 409], ['join', 'no_verified_domain', 'P0002', 403], ['join', 'not_signed_in', '42501', 401],
    ['leave', 'not_a_member', '42501', 409], ['leave', 'last_admin', '23514', 409], ['leave', 'not_signed_in', '42501', 401],
  ]) {
    state[action] = refusal(400, sqlstate, `institution:${raised}`);
    expect(await send({ action }), status, raised, `${action} refused as ${raised}`);
    state = fresh();
  }
  for (const action of ['join', 'leave']) {
    // A refusal nobody named, one that belongs to another part of the console, and no answer at all.
    state[action] = refusal(403, '42501', DATABASE_SENTENCE);
    expect(await send({ action }), 500, 'refused', `${action}, an unnamed refusal`);
    state[action] = refusal(400, '42501', 'institution:not_an_admin');
    expect(await send({ action }), 500, 'refused', `${action}, a name that is not its own`);
    state[action] = noAnswer;
    expect(await send({ action }), 502, 'unconfirmed', `${action}, no answer`);
    state = fresh();
  }
  // Done: what the writer answered, and nothing else.
  state.board = outside(true); calls.length = 0;
  let answer = await send({ action: 'join' });
  assert.equal(answer.status, 200); assert.deepEqual(answer.json, { ok: true, institutionId: INSTITUTION, role: 'member', domain: 'synthetic.example' });
  assert.deepEqual(rpcs('join_institution').map((c) => c.payload), [{}]);
  answer = await send({ action: 'leave' });
  assert.equal(answer.status, 200); assert.deepEqual(answer.json, { ok: true, status: 'left' });
  assert.equal(rpcs('leave_institution').length, 1);
  // ------------------------------------ the route: an administrator's four
  const KEY_PATTERN = /^ayi_([0-9a-f]{12})_([A-Za-z0-9_-]{43})$/;
  const GOOD = {
    branding: { action: 'branding', displayName: '  Synthetic Name  ', tagline: ' Synthetic line ', accent: 'teal', logoUrl: ` ${LOGO} ` },
    claim: { action: 'claim', domain: '  HTTPS://Synthetic-School.Example/path?x=1  ' },
    createKey: { action: 'createKey', name: '  Synthetic export  ' },
    revokeKey: { action: 'revokeKey', keyId: KEY_USED, reason: '  Synthetic reason  ' },
  };
  const written = () => calls.filter((c) => Object.values(WRITERS).some((name) => c.path === `/rest/v1/rpc/${name}`));
  const named = new Set();
  const refused = (answer, status, code, what) => { expect(answer, status, code, what); named.add(code); };
  // Signed out: named, and no writer is asked.
  calls.length = 0;
  for (const action of Object.keys(WRITERS)) refused(await send(GOOD[action], {}), 401, 'not_signed_in', `${action}, signed out`);
  assert.equal(written().length, 0, 'a writer was asked for somebody signed out');
  // What the table would refuse with no name of its own is named here, and the database is not asked.
  state = fresh(); state.board = full(); calls.length = 0;
  for (const [body, status, code] of [
    [{ ...GOOD.branding, displayName: 'S' }, 422, 'name'],
    [{ ...GOOD.branding, displayName: 'S'.repeat(121) }, 422, 'name'],
    // Characters as the database counts them: 121 letters outside the first plane are 242 to JavaScript.
    [{ ...GOOD.branding, displayName: '𝒜'.repeat(121) }, 422, 'name'],
    [{ ...GOOD.branding, logoUrl: 'http://synthetic.example/logo.png' }, 422, 'logo'],
    [{ ...GOOD.branding, logoUrl: 'https://synthetic.example/a logo.png' }, 422, 'logo'],
    [{ ...GOOD.branding, logoUrl: 'javascript:alert(1)' }, 422, 'logo'],
    // An address the table would keep and no browser could read.
    [{ ...GOOD.branding, logoUrl: 'https://%' }, 422, 'logo'],
    [{ ...GOOD.branding, logoUrl: `https://synthetic.example/${'a'.repeat(480)}` }, 422, 'logo'],
    [{ action: 'claim' }, 422, 'domain'], [{ action: 'claim', domain: '   ' }, 422, 'domain'], [{ action: 'claim', domain: 7 }, 422, 'domain'],
    [{ action: 'claim', domain: 'synthetic' }, 422, 'domain'], [{ action: 'claim', domain: 'synthetic_school.example' }, 422, 'domain'],
    [{ action: 'claim', domain: 'probe@synthetic.example' }, 422, 'domain'],
    // A Cyrillic letter that looks like a Latin one.
    [{ action: 'claim', domain: 'ѕynthetic.example' }, 422, 'domain'],
    [{ action: 'createKey' }, 422, 'key_name'], [{ action: 'createKey', name: ' S ' }, 422, 'key_name'], [{ action: 'createKey', name: 'S'.repeat(81) }, 422, 'key_name'],
    [{ action: 'revokeKey', reason: 'Synthetic reason' }, 404, 'key_not_found'], [{ action: 'revokeKey', keyId: 'd-1', reason: 'Synthetic reason' }, 404, 'key_not_found'],
    [{ action: 'revokeKey', keyId: KEY_USED }, 422, 'reason'], [{ action: 'revokeKey', keyId: KEY_USED, reason: '   ' }, 422, 'reason'],
  ]) refused(await send(body), status, code, `refused before the database: ${JSON.stringify(body).slice(0, 90)}`);
  assert.equal(written().length, 0, 'the database was asked for something this app could already refuse');
  // Each sentence the four functions raise on purpose, by name and by that name's own status.
  for (const [action, raised, sqlstate, status, code] of [
    ['branding', 'not_signed_in', '42501', 401, 'not_signed_in'], ['branding', 'not_an_admin', '42501', 403, 'not_an_admin'], ['branding', 'branding_closed', '0A000', 409, 'closed'],
    ['claim', 'not_an_admin', '42501', 403, 'not_an_admin'], ['claim', 'domains_closed', '0A000', 409, 'closed'], ['claim', 'domain_required', '22023', 422, 'domain'],
    ['createKey', 'not_an_admin', '42501', 403, 'not_an_admin'], ['createKey', 'api_closed', '0A000', 409, 'closed'],
    ['revokeKey', 'not_an_admin', '42501', 403, 'not_an_admin'], ['revokeKey', 'api_closed', '0A000', 409, 'closed'], ['revokeKey', 'reason_required', '22023', 422, 'reason'],
    ['revokeKey', 'key_not_found', 'P0002', 404, 'key_not_found'], ['revokeKey', 'already_revoked', '23505', 409, 'already_revoked'],
  ]) {
    state = fresh(); state.board = full(); state.admin[action] = refusal(400, sqlstate, `institution:${raised}`);
    refused(await send(GOOD[action]), status, code, `${action} refused as ${raised}`);
  }
  // A domain somebody already claimed has no name in the database: it is the index refusing the row.
  state = fresh(); state.board = full(); state.admin.claim = refusal(409, '23505', 'duplicate key value violates unique constraint "institution_domains_live"');
  refused(await send(GOOD.claim), 409, 'domain_taken', 'a domain already claimed');
  // Another index refusing a row is not that.
  state.admin.createKey = refusal(409, '23505', 'duplicate key value violates unique constraint "institution_api_keys_prefix_key"');
  refused(await send(GOOD.createKey), 500, 'refused', 'a key whose prefix exists');
  for (const action of Object.keys(WRITERS)) {
    state = fresh(); state.board = full();
    // A refusal nobody named, a table's own rule, a name from another part, and three ways of no answer.
    state.admin[action] = refusal(403, '42501', DATABASE_SENTENCE);
    refused(await send(GOOD[action]), 500, 'refused', `${action}, an unnamed refusal`);
    state.admin[action] = refusal(400, '23514', 'SYNTHETIC-DATABASE new row for relation violates check constraint');
    refused(await send(GOOD[action]), 500, 'refused', `${action}, a table’s own rule`);
    state.admin[action] = refusal(400, '23514', 'institution:last_admin');
    refused(await send(GOOD[action]), 500, 'refused', `${action}, a name that is not its own`);
    state.admin[action] = noAnswer;
    refused(await send(GOOD[action]), 502, 'unconfirmed', `${action}, no answer`);
    state.admin[action] = 'gateway';
    refused(await send(GOOD[action]), 502, 'unconfirmed', `${action}, a gateway’s page`);
    state.admin[action] = refusal(503, '08006', 'SYNTHETIC-DATABASE connection failure');
    refused(await send(GOOD[action]), 502, 'unconfirmed', `${action}, a lost connection`);
  }
  // Every name the route has was answered at least once.
  assert.deepEqual([...named].sort(), ['already_revoked', 'closed', 'domain', 'domain_taken', 'key_name', 'key_not_found', 'logo', 'name', 'not_an_admin', 'not_signed_in', 'reason', 'refused', 'unconfirmed']);
  // The English beside a name is for a caller with no words of its own, and is this app's.
  state = fresh(); state.board = full(); state.admin.branding = refusal(400, '0A000', 'institution:branding_closed');
  assert.deepEqual((await send(GOOD.branding)).json, { ok: false, code: 'closed', message: 'This part is switched off at the moment. Nothing was changed.' });

  // Done. How it looks: what was typed without the blanks at its ends, and empty as nothing.
  state = fresh(); state.board = full(); calls.length = 0;
  answer = await send(GOOD.branding);
  assert.equal(answer.status, 200); assert.deepEqual(answer.json, { ok: true });
  answer = await send({ action: 'branding', displayName: '', tagline: '   ', accent: 'green', logoUrl: '' });
  assert.equal(answer.status, 200);
  // 120 characters as the database counts them is a name, whatever JavaScript makes of its length.
  answer = await send({ ...GOOD.branding, displayName: '𝒜'.repeat(120) });
  assert.equal(answer.status, 200);
  assert.deepEqual(rpcs(WRITERS.branding).map((c) => c.payload), [
    { p_display_name: 'Synthetic Name', p_tagline: 'Synthetic line', p_accent: 'teal', p_logo_url: LOGO },
    { p_display_name: null, p_tagline: null, p_accent: 'green', p_logo_url: null },
    { p_display_name: '𝒜'.repeat(120), p_tagline: 'Synthetic line', p_accent: 'teal', p_logo_url: LOGO },
  ]);
  // A domain: sent as the database would keep it, and answered with the record to publish.
  answer = await send(GOOD.claim);
  assert.equal(answer.status, 200); assert.deepEqual(answer.json, { ok: true, id: DOMAIN_MADE, domain: 'synthetic-school.example', claimToken: TOKEN, status: 'claimed' });
  assert.deepEqual(rpcs(WRITERS.claim).map((c) => c.payload), [{ p_domain: 'synthetic-school.example' }]);
  // A key: the whole of it in the answer once, and only its prefix and a fingerprint sent to the database.
  answer = await send(GOOD.createKey);
  assert.equal(answer.status, 200);
  assert.deepEqual(Object.keys(answer.json).sort(), ['id', 'key', 'ok', 'prefix', 'shownOnce']);
  const [, prefix, secret] = KEY_PATTERN.exec(answer.json.key) ?? [];
  assert.ok(prefix && secret, `not a key: ${answer.json.key}`);
  assert.deepEqual([answer.json.id, answer.json.prefix, answer.json.shownOnce], [KEY_MADE, prefix, true]);
  assert.deepEqual(rpcs(WRITERS.createKey).map((c) => c.payload), [{ p_name: 'Synthetic export', p_prefix: prefix, p_hash: createHash('sha256').update(secret).digest('hex') }]);
  assert.equal(JSON.stringify(calls).includes(secret), false, 'the secret half of a key was sent to the database');
  // A second key is another key.
  const second = await send(GOOD.createKey);
  assert.match(second.json.key, KEY_PATTERN); assert.notEqual(second.json.key, answer.json.key);
  // Revoking: which key, and why.
  answer = await send(GOOD.revokeKey);
  assert.equal(answer.status, 200); assert.deepEqual(answer.json, { ok: true });
  assert.deepEqual(rpcs(WRITERS.revokeKey).map((c) => c.payload), [{ p_key_id: KEY_USED, p_reason: 'Synthetic reason' }]);
  state = fresh();
  console.log(`Institution route, an administrator’s four: signed out reaches no writer; 22 things refused by name before the database is asked (a name counted as the database counts it, a logo no browser could read, a letter that only looks Latin); each of the 13 sentences the four functions raise answered by name and status; a claimed domain named from the index that refused it and another index not; unnamed, a table’s rule and a name from another part 500; no answer, a gateway’s page and a lost connection 502; all ${named.size} names answered; done, with what was typed trimmed, a domain as the database would keep it, and a key whose secret half went to nobody but the caller.`);

  // The staff desk is answered by name too since 2026-11-29, each name with its own status
  // (`scripts/admin-institutions-route-smoke.mjs` walks all of it). Here: that an administrator
  // who sends a staff action is refused by the database's rule, by name, and that a claim
  // which is not an id is refused before the database is asked.
  state = fresh(); state.other = refusal(400, '42501', 'institution:not_allowed');
  answer = await send({ action: 'verifyDomain', domainId: '00000000-0000-4000-8000-0000000000d1', verified: true, reason: 'Synthetic reason' });
  assert.equal(answer.status, 403); assert.equal(answer.json.ok, false); assert.equal(answer.json.code, 'not_allowed');
  assert.equal(JSON.stringify(answer.json).includes('institution:'), false, 'the database’s own words were sent to the browser');
  answer = await send({ action: 'verifyDomain', domainId: 'd-1', verified: true, reason: 'Synthetic reason' });
  assert.equal(answer.status, 404); assert.equal(answer.json.code, 'domain_not_found');
  answer = await send({ action: 'verifyDomain' });
  assert.equal(answer.status, 404); assert.equal(answer.json.code, 'domain_not_found');
  answer = await send({ action: 'SYNTHETIC-ACTION' });
  assert.equal(answer.status, 400); assert.deepEqual(answer.json, { ok: false, message: 'Unknown action.' });
  answer = await send('{not json');
  assert.equal(answer.status, 400);
  state = fresh();
  console.log('Institution route, joining and leaving: signed out reaches no writer; each of the five sentences joining and leaving raise answered by name and status; an unnamed refusal and a name from another part 500, no answer 502, with nothing of the database’s in any reply; the staff desk’s actions answered as before.');

  // ----------------------------------------------------------- in a browser
  if (process.env.RESPONSIVE_PLAYWRIGHT && process.env.RESPONSIVE_CHROME) {
    const { chromium } = await import(pathToFileURL(process.env.RESPONSIVE_PLAYWRIGHT).href);
    browser = await chromium.launch({ executablePath: process.env.RESPONSIVE_CHROME, headless: true, args: ['--no-sandbox'] });
    // A picture of one dot, so no page here asks the internet for a logo.
    const DOT = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
    const visit = async (path, code, width, a11y = null) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'en', acceptDownloads: true });
      await context.addCookies([
        { name: 'sb-127-auth-token', value: `base64-${encode(session)}`, url: origin }, { name: 'ayahspring_locale', value: code, url: origin },
        ...(a11y ? [{ name: 'ayahspring_a11y', value: a11y, url: origin }] : []),
      ]);
      await context.route('https://synthetic.example/**', (r) => r.fulfill({ status: 200, contentType: 'image/png', body: DOT }));
      const tab = await context.newPage();
      const errors = []; tab.on('pageerror', (e) => errors.push(String(e)));
      // A refused request is said on the console, and this script refuses on purpose.
      tab.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 400)); });
      const sent = []; tab.on('request', (r) => { if (r.url().includes('/api/institution')) sent.push(r.postDataJSON()); });
      // Nothing in the browser talks to the database itself.
      const direct = []; tab.on('request', (r) => { if (r.url().includes('/rest/v1/') || r.url().includes('/auth/v1/')) direct.push(r.url()); });
      await tab.goto(`${origin}${path}`, { waitUntil: 'networkidle' });
      return { context, tab, errors, sent, direct };
    };
    // The caret is left alone: hiding it writes a style on each field, and on a
    // page that has just been loaded React reports that as a mismatch.
    const shot = async (tab, name) => { if (process.env.RESPONSIVE_SCREENSHOTS) await tab.screenshot({ path: `${process.env.RESPONSIVE_SCREENSHOTS}/${name}.png`, fullPage: true, caret: 'initial' }); };
    const fits = (tab) => tab.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    const direction = (tab, selector) => tab.evaluate((s) => getComputedStyle(document.querySelector(s)).direction, selector);
    // Not wider than the screen, and when it is, what sticks out: a word too
    // long for its box sticks out of it without making the box any wider, so
    // the words are measured as well as the boxes.
    const fitsNamed = async (tab, width, label) => {
      const scroll = await tab.evaluate(() => document.documentElement.scrollWidth);
      if (scroll <= width + 1) return;
      const found = await tab.evaluate((limit) => {
        const words = []; const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); const range = document.createRange();
        for (let node = walker.nextNode(); node && words.length < 6; node = walker.nextNode()) {
          if (!node.textContent.trim()) continue;
          range.selectNodeContents(node);
          if ([...range.getClientRects()].some((r) => r.right > limit + 1 || r.left < -1)) words.push(`${node.parentElement.tagName.toLowerCase()}.${node.parentElement.className} "${node.textContent.trim().slice(0, 40)}"`);
        }
        const boxes = [...document.querySelectorAll('main *')].filter((el) => { const r = el.getBoundingClientRect(); return r.right > limit + 1 || r.left < -1; }).map((el) => `${el.tagName.toLowerCase()}.${el.className}`).slice(0, 6);
        return { words, boxes };
      }, width);
      assert.fail(`${label}: the page scrolls sideways (${scroll}): boxes ${found.boxes.join(' | ') || 'none'}; words ${found.words.join(' | ') || 'none'}`);
    };
    const LARGEST = 'v1.larger.normal.system.dyslexic';

    for (const [code, title, dir] of [['en', 'Institutions', 'ltr'], ['ar', 'المؤسسات', 'rtl'], ['ta', 'நிறுவனங்கள்', 'ltr']]) {
      for (const width of [320, 390, 1440]) {
        // Somebody whose address could join.
        state = fresh(); state.board = outside(true);
        let { context, tab, errors } = await visit('/institution', code, width);
        assert.equal(await tab.evaluate(() => document.documentElement.lang), code);
        assert.equal(await tab.getByRole('heading', { name: title, exact: true, level: 1 }).count(), 1, `${code} ${width}: heading`);
        assert.equal(await direction(tab, 'main h1'), dir);
        assert.equal(await tab.locator('[data-inst-button="join"]').count(), 1);
        assert.ok(await fits(tab), `${code} ${width}: the page for joining is wider than the screen`);
        if ([390, 1440].includes(width)) await shot(tab, `institution-join-${code}-${width}`);
        assert.deepEqual(errors, [], `${code} ${width}`);
        await context.close();
        // A member: a course title with no place to break does not widen the page.
        state = fresh();
        ({ context, tab, errors } = await visit('/institution', code, width));
        assert.equal(await tab.getByRole('heading', { name: 'Synthetic Display Name', exact: true, level: 1 }).count(), 1);
        assert.equal(await direction(tab, 'main .inst-card h2'), dir);
        assert.equal(await tab.locator('main tbody tr').count(), 3);
        // Two labelled dates, and a button for each thing that can be done.
        assert.equal(await tab.locator('main input[type="date"]').count(), 2);
        assert.equal(await tab.locator('main form.inst-dates label').count(), 2);
        assert.equal(await tab.locator('[data-inst-button="leave"]').count(), 1);
        assert.equal(await tab.locator('[data-inst-admin]').count(), 0);
        assert.ok(await fits(tab), `${code} ${width}: the member’s page is wider than the screen`);
        if ([390, 1440].includes(width)) await shot(tab, `institution-member-${code}-${width}`);
        assert.deepEqual(errors, [], `${code} ${width}`);
        await context.close();
        // An administrator: the block is the page's language and reads as the page does.
        state = fresh(); state.board = inside('admin');
        ({ context, tab, errors } = await visit('/institution', code, width));
        assert.equal(await direction(tab, '[data-inst-admin] h2'), dir);
        assert.equal(await direction(tab, '[data-inst-leave] h2'), dir);
        assert.equal(await tab.locator('[data-inst-admin]').getAttribute('lang'), null);
        assert.ok(await fits(tab), `${code} ${width}: the administrator’s page is wider than the screen`);
        assert.deepEqual(errors, [], `${code} ${width}`);
        await context.close();
        // An administrator with everything the three cards can draw.
        state = fresh(); state.board = full();
        ({ context, tab, errors } = await visit('/institution', code, width));
        assert.equal(await tab.locator('[data-iadm-card]').count(), 3, `${code} ${width}: cards`);
        // Every field has a label of its own.
        assert.deepEqual(await tab.locator('[data-inst-admin] input, [data-inst-admin] select').evaluateAll((all) => all.filter((el) => !document.querySelector(`label[for="${el.id}"]`)?.textContent.trim()).map((el) => el.id)), [], `${code} ${width}: a field with no label`);
        // A domain, an address, the record and a key's prefix read left to right on any page; what was typed takes its own direction.
        for (const selector of ['[data-iadm-domain] strong bdi', '#brand-logo', '#claim-domain', '.inst-pre', '[data-iadm-row] code']) assert.equal(await direction(tab, selector), 'ltr', `${code} ${width}: ${selector}`);
        assert.equal(await direction(tab, '[data-iadm-card="keys"] h2'), dir, `${code} ${width}`);
        // A name typed in English reads left to right on any page; an empty box stands as the page does, so its example reads the right way.
        assert.equal(await direction(tab, '#brand-name'), 'ltr', `${code} ${width}: a name typed in English`);
        assert.equal(await direction(tab, '#key-name'), dir, `${code} ${width}: an empty box`);
        // The record is longer than a phone, and is shown whole: broken where its box ends, not cut off at its edge.
        assert.deepEqual(await tab.locator('.inst-pre').first().evaluate((el) => { const range = document.createRange(); range.selectNodeContents(el); return [el.scrollWidth <= el.clientWidth, new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1]; }), [true, width < 1440], `${code} ${width}: the record`);
        // The page opens at its top with the caret nowhere.
        assert.equal(await tab.evaluate(() => document.activeElement?.id ?? ''), '', `${code} ${width}: the page opened with the caret in a form`);
        assert.equal(await tab.evaluate(() => window.scrollY), 0, `${code} ${width}: the page opened scrolled down`);
        await fitsNamed(tab, width, `${code} ${width}, an administrator’s cards`);
        if ([320, 390].includes(width)) await shot(tab, `institution-admin-${code}-${width}`);
        if (width === 1440 && code !== 'ta') await shot(tab, `institution-admin-${code}-${width}`);
        assert.deepEqual(errors, [], `${code} ${width}`);
        await context.close();
      }
    }
    // Every language the cards are written in, at their widest: a word longer
    // than a phone is found by drawing it, and by nothing else.
    const WRITTEN = ['ar', 'ur', 'fa', 'fa-af', 'tr', 'id', 'ms', 'bn', 'hi', 'fr', 'es', 'pt', 'sw', 'af', 'zh-hans', 'zh-hant', 'vi', 'th', 'fil', 'uz', 'kk', 'az', 'tg', 'ky', 'tk', 'ta', 'ne'];
    for (const code of ['en', ...WRITTEN]) {
      state = fresh(); state.board = full();
      const { context, tab, errors } = await visit('/institution', code, 320, LARGEST);
      assert.equal(await tab.evaluate(() => document.documentElement.lang), code, code);
      assert.equal(await tab.locator('[data-iadm-card]').count(), 3, code);
      // The cards are in this language and not English given in its place.
      assert.equal(await tab.locator('[data-inst-admin]').getAttribute('lang'), null, `${code}: the cards are framed as another language`);
      assert.equal(await tab.locator('.inst-page').getAttribute('lang'), null, `${code}: the page is framed as another language`);
      if (code !== 'en') assert.notEqual(await tab.locator('[data-iadm-card="keys"] h2').textContent(), 'Keys for your own systems', `${code}: the cards are English`);
      await fitsNamed(tab, 320, `${code} 320 largest text, an administrator’s cards`);
      if (['en', 'ar', 'ta', 'th', 'kk'].includes(code)) await shot(tab, `institution-admin-${code}-320-largest`);
      assert.deepEqual(errors, [], code);
      await context.close();
    }
    console.log(`Institution page in a browser, an administrator’s cards: English, Arabic and Tamil at 320, 390 and 1440 and English with each of the ${WRITTEN.length} languages the cards are written in at 320 with the largest text in the dyslexia font, none wider than the screen with a key’s name and a record that have no place to break; every field labelled; a domain, an address, the record and a key’s prefix left to right on every page; the page opens at its top with the caret nowhere.`);
    console.log('Institution page in a browser: English, Arabic and Tamil at 320, 390 and 1440; joining, a member and an administrator, nothing wider than the screen, the administrator’s block reading as the page does.');

    // Joining, in Arabic.
    {
      state = fresh(); state.board = outside(true);
      const { context, tab, errors, sent, direct } = await visit('/institution', 'ar', 390);
      const box = tab.locator('[data-inst-ask="join"]');
      const join = box.getByRole('button', { name: 'انضم إلى هذه المؤسسة', exact: true });
      const says = (text) => box.locator('[data-inst-refusal]').filter({ hasText: text }).waitFor();

      // Refusals: each said in Arabic, and the button comes back.
      state.join = refusal(400, 'P0002', 'institution:no_verified_domain');
      await join.click();
      await says('لا يوجد نطاق بريد متحقَّق منه يطابق عنوانك، فلم تُضَف.');
      await shot(tab, 'institution-join-ar-390-refused');
      state.join = refusal(403, '42501', DATABASE_SENTENCE);
      await join.click();
      await says('تعذّر تنفيذ ذلك. لم يتغيّر شيء.');
      state.join = noAnswer;
      await join.click();
      await says('لم نتمكّن من التأكّد من تنفيذ ذلك. افتح هذه الصفحة من جديد لترى.');
      assert.equal(await join.isEnabled(), true);
      state.join = refusal(400, '42501', 'institution:not_signed_in');
      await join.click();
      await says('لقد سُجّل خروجك. سجّل الدخول وحاول مرة أخرى.');
      // The connection goes: the button says so and comes back to life.
      await context.setOffline(true);
      await join.click();
      await says('تعذّر الوصول إلى الخادم. تحقّق من اتصالك وحاول مرة أخرى.');
      assert.equal(await join.isEnabled(), true, 'the button stays busy for good when the request cannot be made');
      await context.setOffline(false);
      const text = await tab.locator('main').textContent();
      for (const sentence of ['SYNTHETIC-DATABASE', 'could not', 'institution:', 'permission denied', 'No checked']) assert.equal(text.includes(sentence), false, `a refusal is said in English or in the database's words: ${sentence}`);
      assert.equal(state.board.joined, false);

      // Pressed twice while the writer works: one request, and the page draws the member's half.
      state.join = 'ok'; state.delay = 700;
      sent.length = 0; calls.length = 0;
      await join.dblclick();
      await tab.getByRole('heading', { name: 'Synthetic Display Name', exact: true, level: 1 }).waitFor();
      assert.deepEqual(sent, [{ action: 'join' }], 'pressing twice sent two requests');
      assert.equal(rpcs('join_institution').length, 1);
      await tab.locator('[data-inst-button="join"]').waitFor({ state: 'detached' });
      await tab.getByText('أنت عضو في هذه المؤسسة. يديرها مسؤولوها. يمكنك المغادرة في أي وقت.').waitFor();
      assert.ok(await fits(tab));
      state.delay = 0;

      // The file: what the page drew, with a title a spreadsheet would run made text.
      const [download] = await Promise.all([tab.waitForEvent('download'), tab.getByRole('button', { name: 'نزّل كملف', exact: true }).click()]);
      assert.equal(download.suggestedFilename(), `institution-report-${YEAR_AGO}-to-${TODAY}.csv`);
      const file = await readFile(await download.path());
      // A byte-order mark, so Excel reads a title in any script.
      assert.deepEqual([...file.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
      assert.equal(file.subarray(3).toString('utf8'), [
        '"Course","Learner profiles","Enrolments","Completions"',
        '"Synthetic Tajwid","20","1180","5"',
        '"\'=Synthetic(""formula"")","3","4","0"',
        '"Synthetic-course-with-a-very-long-title-that-has-no-place-to-break-and-would-widen-a-narrow-screen","8","20","4"',
        '',
        '"Month","Enrolments"',
        '"2026-10",1204',
        '',
      ].join('\n'));

      // Leaving: the only administrator is told why not, in Arabic, and stays.
      const leaving = tab.locator('[data-inst-ask="leave"]');
      const leave = leaving.getByRole('button', { name: 'غادر هذه المؤسسة', exact: true });
      state.leave = refusal(400, '23514', 'institution:last_admin');
      await leave.click();
      await leaving.locator('[data-inst-refusal]').filter({ hasText: 'أنت مسؤولها الوحيد. يجب أن يُعيَّن شخص آخر مسؤولًا قبل أن تغادر.' }).waitFor();
      assert.equal(state.board.joined, true);
      await shot(tab, 'institution-leave-ar-390-last-admin');
      // Left: the page draws the other half again.
      state.leave = 'ok'; sent.length = 0; calls.length = 0;
      await leave.click();
      await tab.getByRole('heading', { name: 'لست عضوًا في مؤسسة', exact: true, level: 2 }).waitFor();
      assert.deepEqual(sent, [{ action: 'leave' }]);
      assert.equal(rpcs('leave_institution').length, 1);
      await tab.locator('[data-inst-button="leave"]').waitFor({ state: 'detached' });
      assert.ok(await fits(tab));
      // Both buttons asked this app's route and nothing else.
      assert.deepEqual(direct, [], 'the browser talked to the database itself');
      assert.deepEqual(errors, []);
      await context.close();
    }
    // The page was behind: somebody who has already left presses Leave.
    {
      state = fresh();
      const { context, tab, errors } = await visit('/institution', 'ar', 390);
      state.board = outside(false); state.leave = refusal(400, '42501', 'institution:not_a_member');
      await tab.getByRole('button', { name: 'غادر هذه المؤسسة', exact: true }).click();
      // It is read again, and says where they stand now.
      await tab.getByRole('heading', { name: 'لست عضوًا في مؤسسة', exact: true, level: 2 }).waitFor();
      assert.deepEqual(errors, []);
      await context.close();
    }
    // The two dates, changed in the page and sent with its own button.
    {
      state = fresh();
      const { context, tab, errors } = await visit('/institution', 'ar', 390);
      await tab.locator('#inst-from').fill('2026-04-01');
      await tab.locator('#inst-to').fill('2026-03-31');
      await tab.getByRole('button', { name: 'اعرض هذه التواريخ', exact: true }).click();
      await tab.getByText('اختر تاريخ بداية لا يأتي بعد تاريخ النهاية.').waitFor();
      await tab.waitForLoadState('networkidle');
      assert.equal(new URL(tab.url()).search, '?from=2026-04-01&to=2026-03-31');
      assert.equal(await tab.locator('#inst-from').inputValue(), '2026-04-01');
      assert.ok(await fits(tab));
      await shot(tab, 'institution-member-ar-390-bad-dates');
      assert.deepEqual(errors, []);
      await context.close();
    }
    // ------------------------------------------- an administrator's cards, used
    const SAID = {
      name: 'الاسم المعروض بين 2 و120 حرفًا. اتركه فارغًا لاستخدام اسم المؤسسة نفسه.',
      logo: 'هذا ليس عنوانًا يمكن قراءة شعار منه. يبدأ بـ https:// ولا مسافات فيه.',
      domain: 'هذا ليس نطاقًا. اكتب ما يأتي بعد علامة @ في عنوان بريد إلكتروني، مثل school.example.',
      domain_taken: 'هذا النطاق مُطالَب به من قبل، من هذه المؤسسة أو من غيرها. لم يتغيّر شيء.',
      key_name: 'أعطِ المفتاح اسمًا بين 2 و80 حرفًا تعرفه به لاحقًا.',
      reason: 'اكتب السبب. يُحفظ السبب مع المفتاح.',
      key_not_found: 'تعذّر العثور على ذلك المفتاح. افتح هذه الصفحة من جديد.',
      already_revoked: 'ذلك المفتاح أُلغي من قبل.',
      not_an_admin: 'لا يستطيع فعل ذلك إلا مسؤول في هذه المؤسسة. لم يتغيّر شيء.',
      closed: 'هذا الجزء موقوف الآن. لم يتغيّر شيء.',
      refused: 'تعذّر تنفيذ ذلك. لم يتغيّر شيء.',
      unconfirmed: 'لم نتمكّن من التأكّد من تنفيذ ذلك. افتح هذه الصفحة من جديد لترى.',
      not_signed_in: 'لقد سُجّل خروجك. سجّل الدخول وحاول مرة أخرى.',
      saved: 'تم الحفظ.',
      claimed: 'سُجّلت المطالبة. انشر السجل أدناه، وسيتحقق منه أحد أفراد فريق العمل. إلى أن يفعل، لا يستطيع أحد الانضمام عبر هذا النطاق.',
      created: 'أُنشئ المفتاح. انسخه الآن: لن يُعرض مرة أخرى.',
      once: 'هذه هي المرة الوحيدة التي يُعرض فيها المفتاح.',
      revoked: 'أُلغي. توقف عن العمل الآن.',
    };
    {
      state = fresh(); state.board = full();
      const { context, tab, errors, sent, direct } = await visit('/institution', 'ar', 390);
      // What a card said: the one sentence on the page, inside the box it is about, in the tone and the role it has.
      const says = async (inside, tone, text) => {
        const box = tab.locator(inside).locator('[data-iadm-said]');
        await box.filter({ hasText: text }).waitFor();
        assert.equal(await tab.locator('[data-iadm-said]').count(), 1, `${text}: something else is still said`);
        assert.deepEqual([await box.getAttribute('data-iadm-said'), await box.getAttribute('role'), (await box.textContent()).trim()], [tone, tone === 'error' ? 'alert' : 'status', text]);
        return box;
      };
      const reads = () => rpcs('my_institution').length;
      // Wait until a refusal that reads the page again has read it.
      // Wait until nothing is being asked and every button is back: a page read again has been drawn.
      const idle = () => tab.waitForFunction(() => document.querySelector('[data-iadm-form="branding"] button[type="submit"]')?.disabled === false);
      const readAgain = async (before) => { for (let i = 0; i < 100 && reads() === before; i += 1) await tab.waitForTimeout(50); assert.ok(reads() > before, 'the page was not read again'); };

      // ---- how it looks
      const look = tab.locator('[data-iadm-form="branding"]');
      const save = look.getByRole('button', { name: 'حفظ', exact: true });
      // One letter is not a name: the route says so, the database is not asked, and what was typed stays.
      calls.length = 0;
      await tab.locator('#brand-name').fill('S');
      await save.click();
      await says('[data-iadm-form="branding"]', 'error', SAID.name);
      await tab.locator('#brand-name').fill('اسم اصطناعي');
      assert.equal(await direction(tab, '#brand-name'), 'rtl');
      await tab.locator('#brand-name').fill('Synthetic new name');
      assert.equal(await direction(tab, '#brand-name'), 'ltr');
      await tab.locator('#brand-logo').fill('http://synthetic.example/logo.png');
      await save.click();
      const logo = await says('[data-iadm-form="branding"]', 'error', SAID.logo);
      // The name in the sentence's gap reads left to right inside an Arabic sentence.
      assert.deepEqual(await logo.locator('code').evaluate((el) => [el.textContent, el.getAttribute('dir')]), ['https://', 'ltr']);
      assert.equal(written().length, 0, 'the database was asked for what this app could refuse');
      await shot(tab, 'institution-admin-ar-390-logo-refused');
      await tab.locator('#brand-logo').fill('https://synthetic.example/new.png');
      // Switched off since the page was drawn: said as a warning, and the page is read again.
      let before = reads();
      state.admin.branding = refusal(400, '0A000', 'institution:branding_closed');
      await save.click();
      await says('[data-iadm-form="branding"]', 'warn', SAID.closed);
      await readAgain(before);
      state.admin.branding = refusal(400, '42501', 'institution:not_an_admin');
      await save.click();
      await says('[data-iadm-form="branding"]', 'error', SAID.not_an_admin);
      // The database refuses in its own words: none of them reaches the page.
      state.admin.branding = refusal(403, '42501', DATABASE_SENTENCE);
      await save.click();
      await says('[data-iadm-form="branding"]', 'warn', SAID.refused);
      // Nobody can say: no answer, a gateway's page, an answer that is not the route's, a name with another name's status, and no connection.
      state.admin.branding = noAnswer; before = reads();
      await save.click();
      await says('[data-iadm-form="branding"]', 'warn', SAID.unconfirmed);
      await readAgain(before);
      state.admin.branding = 'gateway';
      await save.click();
      await says('[data-iadm-form="branding"]', 'warn', SAID.unconfirmed);
      state.admin.branding = 'ok';
      await context.route('**/api/institution', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html>SYNTHETIC not the route</html>' }), { times: 1 });
      await save.click();
      await says('[data-iadm-form="branding"]', 'warn', SAID.unconfirmed);
      await context.route('**/api/institution', (r) => r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ ok: false, code: 'name', message: 'SYNTHETIC not this name’s status' }) }), { times: 1 });
      await save.click();
      await says('[data-iadm-form="branding"]', 'warn', SAID.unconfirmed);
      // A reply that says it was done and is not the route's is not "Saved."
      await context.route('**/api/institution', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"SYNTHETIC":true}' }), { times: 1 });
      await save.click();
      await says('[data-iadm-form="branding"]', 'warn', SAID.unconfirmed);
      // No connection: said, with the page left where it is. Reading it again
      // with nothing to read it from puts the browser's own page in its place.
      await idle();
      before = reads();
      await context.setOffline(true);
      await save.click();
      await says('[data-iadm-form="branding"]', 'warn', SAID.unconfirmed);
      await tab.waitForTimeout(1500);
      assert.equal(tab.url(), `${origin}/institution`, 'with no connection the page was replaced by the browser’s own');
      assert.equal(await save.isEnabled(), true, 'the button stays busy for good when the request cannot be made');
      assert.equal(await tab.locator('#brand-name').inputValue(), 'Synthetic new name', 'what was typed was lost with the connection');
      await context.setOffline(false);
      assert.equal(reads(), before, 'the page was read again with no connection');
      // Signed out while the page was open.
      await context.route('**/api/institution', (r) => r.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ ok: false, code: 'not_signed_in', message: 'Sign in first.' }) }), { times: 1 });
      await save.click();
      await says('[data-iadm-form="branding"]', 'error', SAID.not_signed_in);
      assert.equal(await tab.locator('#brand-name').inputValue(), 'Synthetic new name', 'what was typed was lost');
      // Sent twice in one instant and pressed again while busy: one request, and the page's own heading changes.
      state.delay = 700; sent.length = 0; calls.length = 0;
      await look.evaluate((f) => { f.requestSubmit(); f.requestSubmit(); });
      await look.getByRole('button', { name: 'جارٍ الحفظ…', exact: true }).waitFor();
      assert.equal(await look.locator('button[type="submit"]').isDisabled(), true);
      // Every other button waits too.
      assert.equal(await tab.locator('[data-inst-admin] button:not([disabled])').count(), 0, 'a second thing can be asked while the first is being answered');
      await says('[data-iadm-form="branding"]', 'ok', SAID.saved);
      await tab.getByRole('heading', { name: 'Synthetic new name', exact: true, level: 1 }).waitFor();
      assert.deepEqual(sent, [{ action: 'branding', displayName: 'Synthetic new name', tagline: 'Synthetic line about it', accent: 'teal', logoUrl: 'https://synthetic.example/new.png' }], 'asking twice sent two requests');
      assert.equal(rpcs(WRITERS.branding).length, 1);
      state.delay = 0;

      // ---- a domain
      const claimBox = tab.locator('#claim-domain');
      const claim = tab.locator('[data-iadm-form="claim"]').getByRole('button', { name: 'طالِب بهذا النطاق', exact: true });
      // Nothing typed, or blanks: nothing to press.
      assert.equal(await claim.isDisabled(), true);
      await claimBox.fill('   ');
      assert.equal(await claim.isDisabled(), true);
      calls.length = 0;
      await claimBox.fill('synthetic');
      await claim.click();
      const notDomain = await says('[data-iadm-form="claim"]', 'error', SAID.domain);
      assert.deepEqual(await notDomain.locator('bdi').evaluate((el) => [el.textContent, el.getAttribute('dir')]), ['school.example', 'ltr']);
      // What was said about how it looks is gone: one thing is said at a time.
      assert.equal(await look.locator('[data-iadm-said]').count(), 0);
      assert.equal(written().length, 0);
      await claimBox.fill('synthetic.example');
      state.admin.claim = refusal(409, '23505', 'duplicate key value violates unique constraint "institution_domains_live"');
      await claim.click();
      await says('[data-iadm-form="claim"]', 'error', SAID.domain_taken);
      assert.equal(await claimBox.inputValue(), 'synthetic.example', 'what was typed was lost');
      // Claimed: as the database keeps it, with the record to publish, and the box emptied.
      state.admin.claim = 'ok'; sent.length = 0;
      await claimBox.fill('  HTTPS://Synthetic-New.Example/about  ');
      await claim.click();
      await says('[data-iadm-form="claim"]', 'ok', SAID.claimed);
      await tab.locator('[data-iadm-domain="claimed"]').filter({ hasText: 'synthetic-new.example' }).locator('.inst-pre').filter({ hasText: `TXT  @  ${TOKEN}` }).waitFor();
      assert.deepEqual(sent, [{ action: 'claim', domain: '  HTTPS://Synthetic-New.Example/about  ' }]);
      assert.deepEqual(rpcs(WRITERS.claim).at(-1).payload, { p_domain: 'synthetic-new.example' });
      assert.equal(await claimBox.inputValue(), '');
      await fitsNamed(tab, 390, 'a domain claimed');
      await shot(tab, 'institution-admin-ar-390-claimed');

      // ---- a key
      const make = tab.locator('[data-iadm-form="createKey"]');
      const nameBox = tab.locator('#key-name');
      assert.equal(await make.locator('button[type="submit"]').isDisabled(), true);
      calls.length = 0;
      await nameBox.fill('S');
      await make.getByRole('button', { name: 'أنشئ مفتاحًا', exact: true }).click();
      await says('[data-iadm-form="createKey"]', 'error', SAID.key_name);
      assert.equal(written().length, 0);
      assert.equal(await tab.locator('[data-iadm-key]').count(), 0);
      // Said to be done with no key in the answer: a key may exist that nobody was shown, so the card does not say "created".
      await context.route('**/api/institution', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, id: KEY_MADE }) }), { times: 1 });
      await nameBox.fill('Synthetic export');
      await make.getByRole('button', { name: 'أنشئ مفتاحًا', exact: true }).click();
      await says('[data-iadm-form="createKey"]', 'warn', SAID.unconfirmed);
      assert.equal(await tab.locator('[data-iadm-key]').count(), 0);
      // Sent twice in one instant: one request, one key, shown once.
      state.delay = 700; sent.length = 0; calls.length = 0;
      await make.evaluate((f) => { f.requestSubmit(); f.requestSubmit(); });
      await make.getByRole('button', { name: 'جارٍ الإنشاء…', exact: true }).waitFor();
      await says('[data-iadm-form="createKey"]', 'ok', SAID.created);
      state.delay = 0;
      assert.deepEqual(sent, [{ action: 'createKey', name: 'Synthetic export' }], 'asking twice sent two requests');
      assert.equal(rpcs(WRITERS.createKey).length, 1, 'two keys were made');
      const shown = tab.locator('[data-iadm-key]');
      assert.equal((await shown.locator('strong').textContent()).trim(), SAID.once);
      const whole = (await shown.locator('pre').textContent()).trim();
      const [, madePrefix, madeSecret] = KEY_PATTERN.exec(whole) ?? [];
      assert.ok(madePrefix && madeSecret, `not a key: ${whole}`);
      assert.equal(await direction(tab, '[data-iadm-key] pre'), 'ltr');
      // Its row is in the list by its prefix, and the secret half is nowhere but the one box.
      await tab.locator('[data-iadm-row="active"]').filter({ hasText: `ayi_${madePrefix}_…` }).filter({ hasText: 'Synthetic export' }).waitFor();
      assert.equal(await tab.evaluate((secret) => document.documentElement.outerHTML.split(secret).length - 1, madeSecret), 1, 'the secret half of the key is on the page twice');
      assert.equal(await nameBox.inputValue(), '');
      await fitsNamed(tab, 390, 'a key shown');
      await shot(tab, 'institution-admin-ar-390-key-shown');

      // ---- revoking
      const row = tab.locator('[data-iadm-row]').filter({ hasText: 'ayi_0a1b2c3d4e5f_…' });
      const other = tab.locator('[data-iadm-row]').filter({ hasText: 'ayi_1a1b2c3d4e5f_…' });
      const revoke = row.getByRole('button', { name: 'ألغِ هذا المفتاح', exact: true });
      const here = `[data-iadm-row]:has(#revoke-${KEY_USED})`;
      // No reason: said in this key's own box and in no other's.
      calls.length = 0;
      await revoke.click();
      await says(here, 'error', SAID.reason);
      assert.equal(await other.locator('[data-iadm-said]').count(), 0);
      assert.equal(written().length, 0);
      await tab.locator(`#revoke-${KEY_USED}`).fill('Synthetic reason in the browser');
      // The page was behind: somebody else revoked it. Said, and the page is read again.
      state.admin.revokeKey = refusal(400, '23505', 'institution:already_revoked'); before = reads();
      await revoke.click();
      await says(here, 'error', SAID.already_revoked);
      await readAgain(before);
      state.admin.revokeKey = refusal(400, 'P0002', 'institution:key_not_found'); before = reads();
      await revoke.click();
      await says(here, 'error', SAID.key_not_found);
      await readAgain(before);
      // Revoked: its row says so with the reason, and has nothing left to press.
      state.admin.revokeKey = 'ok'; sent.length = 0;
      await revoke.click();
      const done = tab.locator('[data-iadm-row="revoked"]').filter({ hasText: 'ayi_0a1b2c3d4e5f_…' });
      await done.locator('[data-iadm-said="ok"]').filter({ hasText: SAID.revoked }).waitFor();
      await done.getByText('Synthetic reason in the browser').waitFor();
      assert.equal(await done.locator('button').count(), 0);
      assert.deepEqual(sent, [{ action: 'revokeKey', keyId: KEY_USED, reason: 'Synthetic reason in the browser' }]);
      // The other key's reason was never this one's.
      assert.equal(await tab.locator(`#revoke-${KEY_NEW}`).inputValue(), '');
      // The new key is still in its box: nothing but opening the page again takes it away.
      assert.equal((await shown.locator('pre').textContent()).trim(), whole);

      // Nothing any card said was English or the database's.
      const text = await tab.locator('[data-inst-admin]').textContent();
      for (const sentence of ['SYNTHETIC', 'institution:', 'duplicate key', 'Nothing was', 'Sign in', 'could not', 'That ', 'Saved', 'Revoked']) assert.equal(text.includes(sentence), false, `a card says "${sentence}"`);
      // Opened again, the key is gone for good: it is in no page the server sends.
      await tab.reload({ waitUntil: 'networkidle' });
      assert.equal(await tab.locator('[data-iadm-key]').count(), 0, 'the key is shown a second time');
      assert.equal((await tab.content()).includes(madeSecret), false, 'the secret half of the key came back from the server');
      assert.equal(await tab.locator('[data-iadm-said]').count(), 0);
      // Every card asked this app's route and nothing else.
      assert.deepEqual(direct, [], 'the browser talked to the database itself');
      assert.deepEqual(errors, []);
      await context.close();
    }
    // In English and in Persian: the same refusal, with the two numbers in the reader's digits.
    for (const [code, press, sentence] of [
      ['en', 'Save', 'A display name has between 2 and 120 characters. Leave it empty to use the institution’s own name.'],
      ['fa', 'ذخیره', 'نام نمایشی بین ۲ تا ۱۲۰ نویسه دارد. برای استفاده از نام خودِ مؤسسه آن را خالی بگذارید.'],
    ]) {
      state = fresh(); state.board = full();
      const { context, tab, errors } = await visit('/institution', code, 390);
      await tab.locator('#brand-name').fill('S');
      await tab.locator('[data-iadm-form="branding"]').getByRole('button', { name: press, exact: true }).click();
      const box = tab.locator('[data-iadm-form="branding"] [role="alert"][data-iadm-said="error"]');
      await box.waitFor();
      assert.equal((await box.textContent()).trim(), sentence, code);
      assert.deepEqual(errors, [], code);
      await context.close();
    }
    console.log('Institution cards in Arabic at 390: a name of one letter and a logo that is no address refused with the database not asked and what was typed kept; switched off, not an administrator, the database’s own refusal, six ways of nobody knowing (no answer, a gateway’s page, an answer not the route’s, a name with another’s status, “done” from something that is not the route, no connection) and signed out, each said in Arabic inside its own card and one at a time; saved twice in one instant, one request, and the page’s heading changes; a domain refused, taken, then claimed as the database keeps it with its record; a key’s name refused, “done” with no key not called created, made twice in one instant and one key shown once, its secret half on the page once and gone when the page is opened again; revoking with no reason, a key already revoked and one not found said in that key’s own box, then revoked with its reason. The same refusal in English and in Persian digits. The browser asked only this app.');
    console.log('Institution buttons in Arabic at 390: five refusals of joining said in Arabic with nothing of the database’s; pressed twice, one request, and the page draws the member’s half; the file is what the page drew with a formula made text; the only administrator is told why they cannot leave; leaving draws the other half; a page that was behind is read again; two dates changed in the page are refused in Arabic; the browser asked only this app.');
  }
  console.log('Institution HTTP smoke passed. Not real Auth, RLS or the database’s own rules; every institution, course and number in it is invented.');
} catch (e) { console.error(seen.logs.slice(-4000)); throw e; }
finally {
  if (browser) await browser.close();
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
