// Real Next /admin/payouts page and the /api/admin/payouts route against an
// entirely synthetic loopback Auth/REST API. This is not evidence about
// hosted Supabase, JWT validation, RLS, or the rules inside
// instructor_payout_queue(), platform_teacher_liability(),
// complete_instructor_payout(), fail_instructor_payout(),
// cancel_instructor_payout() or set_payout_policy(): the stand-in answers
// whatever it is asked, and refuses only when this script tells it to. No
// real teacher, account number, provider or payout is in it; every figure
// here is invented, and no money moves anywhere.
//
// What it does show: the desk in English, in Arabic, in Persian digits and
// dates, and in English for a language held for review; that nothing on a
// translated page is English but an amount, a currency code and what somebody
// typed; what the page says when either read could not be answered, and that
// it is a page and not the one that says the site broke, with no figure drawn
// from an answer that did not hold it; that a request the ledger owes less,
// more or nothing on says so, and one it owes nothing on offers no payment;
// and what the route answers to each refusal the four functions raise, by
// name, with none of the database's words in the reply.
// The expected sentences are typed here rather than imported, so this fails
// if a catalogue changes without anybody looking at the page.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const user = { id: '0ca318e2-8b44-4a64-9b58-2af31ab941c7', aud: 'authenticated', role: 'authenticated', email: 'probe@synthetic.example', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
const exp = Math.floor(Date.now() / 1000) + 3600;
const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: user.id, role: 'authenticated', exp })}.fake`;
const session = { access_token: token, refresh_token: 'fake-refresh', token_type: 'bearer', expires_in: 3600, expires_at: exp, user };
const cookie = `sb-127-auth-token=base64-${encode(session)}`;

// A sentence only the database would write, and a page only a gateway would.
const DATABASE_SENTENCE = 'SYNTHETIC-DATABASE relation "instructor_payouts" is locked';
const GATEWAY = '<html>SYNTHETIC-DATABASE gateway</html>';
const id = (n) => `c0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const DESTINATION = 'محفظة اصطناعية 0772 000 000';
const REASON = 'Synthetic reason: the number was not registered.';
const TEACHER_AR = 'معلّمة اصطناعية';
const PROVIDER = 'Synthetic MoMo';

const payout = (n, status, more = {}) => ({
  id: id(n), teacherName: `Synthetic Teacher ${n}`, currency: 'UGX', amountMinor: '100000', eligibleNowMinor: '0', status,
  requestedAt: '2026-11-20T09:00:00+00:00', destination: DESTINATION, provider: null, providerReference: null,
  completedAt: null, cancelledAt: null, failureReason: null, ...more,
});
const QUEUE = {
  payoutsEnabled: false,
  holdDays: 14,
  payouts: [
    // The ledger owes what was asked for.
    payout(1, 'scheduled', { eligibleNowMinor: '100000' }),
    // Less: a refund landed since.
    payout(2, 'scheduled', { eligibleNowMinor: '60000', teacherName: TEACHER_AR }),
    // More, with no name on the account, and already being sent.
    payout(3, 'processing', { currency: 'USD', amountMinor: '1999', eligibleNowMinor: '2999', teacherName: null, destination: null }),
    // Nothing at all.
    payout(4, 'scheduled', { eligibleNowMinor: '0' }),
    payout(5, 'completed', { completedAt: '2026-11-25T10:00:00+00:00', provider: PROVIDER, providerReference: 'SYN-REF-0001', currency: 'USD', amountMinor: '1999' }),
    payout(6, 'failed', { failureReason: REASON }),
    payout(7, 'cancelled', { cancelledAt: '2026-11-21T10:00:00+00:00' }),
    // A state this page has no word for, and a date that is not one.
    payout(8, 'SYNTHETIC_STATE', { requestedAt: 'SYNTHETIC-DATE' }),
  ],
};
const OWED = {
  asOf: '2026-11-30T06:00:00+00:00',
  holdDays: 14,
  payoutsEnabled: false,
  reportingCurrency: 'USD',
  byCurrency: [
    { currency: 'UGX', owedMinor: '300000', inHoldMinor: '50000', payableNowMinor: '250000', requestedMinor: '300000', openRequests: 3, paidMinor: '50000', reversedMinor: '25000', teachers: 3, reportingAmountMinor: '8100' },
    { currency: 'USD', owedMinor: '2999', inHoldMinor: '0', payableNowMinor: '2999', requestedMinor: '0', openRequests: 0, paidMinor: '0', reversedMinor: '0', teachers: 1, reportingAmountMinor: '2999' },
  ],
  convertedTotalMinor: '11099',
  unconverted: [],
  rates: [],
};

const fresh = () => ({
  roles: new Set(['finance_admin']),
  // What asking who somebody is answers: 'ok' or 'gateway'.
  role: 'ok',
  // What each read answers: a value, 'gateway', or [status, body].
  queue: structuredClone(QUEUE),
  owed: structuredClone(OWED),
  // What each write answers: 'ok', 'gateway', 'empty', a value, or [status, body].
  complete: 'ok',
  fail: 'ok',
  cancel: 'ok',
  policy: 'ok',
  delay: 0,
});
let state = fresh();

const calls = [];
const refusal = (status, code, message) => [status, { code, message, details: null, hint: null }];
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
  calls.push({ method: req.method, path, payload, signedIn });
  const send = (value) => res.end(JSON.stringify(value));
  const answer = async (what, made) => {
    if (state.delay) await new Promise((r) => setTimeout(r, state.delay));
    if (what === 'ok') return send(made);
    if (what === 'empty') return send(null);
    if (what === 'gateway') { res.writeHead(502, { 'content-type': 'text/html' }); return res.end(GATEWAY); }
    if (Array.isArray(what) && typeof what[0] === 'number' && what.length === 2 && what[1] && typeof what[1] === 'object' && 'code' in what[1]) { res.writeHead(what[0]); return send(what[1]); }
    return send(what);
  };
  if (path === '/rest/v1/rpc/setting_bool') return send(false);
  if (!signedIn) { res.writeHead(401); res.end('{}'); return; }
  if (path === '/rest/v1/rpc/has_role') return state.role === 'gateway' ? answer('gateway') : send(state.roles.has(payload?.p_role_code));
  if (path === '/rest/v1/rpc/notification_badge') return send(0);
  if (path === '/rest/v1/rpc/instructor_payout_queue') return answer(state.queue);
  if (path === '/rest/v1/rpc/platform_teacher_liability') return answer(state.owed);
  const row = () => (Array.isArray(state.queue?.payouts) ? state.queue.payouts.find((p) => p.id === payload.p_payout_id) : undefined);
  if (path === '/rest/v1/rpc/complete_instructor_payout') {
    const found = row();
    const paid = found?.eligibleNowMinor ?? '100000';
    // What the database does: the request is paid at what the ledger owes, and leaves the waiting list.
    if (state.complete === 'ok' && found) Object.assign(found, { status: 'completed', amountMinor: paid, completedAt: '2026-11-30T10:00:00+00:00', provider: payload.p_provider, providerReference: payload.p_provider_reference });
    return answer(state.complete, { id: payload.p_payout_id, status: 'completed', amountMinor: paid, entries: 2 });
  }
  if (path === '/rest/v1/rpc/fail_instructor_payout') {
    const found = row();
    if (state.fail === 'ok' && found) Object.assign(found, { status: 'failed', failureReason: payload.p_reason });
    return answer(state.fail, { id: payload.p_payout_id, status: 'failed' });
  }
  if (path === '/rest/v1/rpc/cancel_instructor_payout') {
    const found = row();
    if (state.cancel === 'ok' && found) Object.assign(found, { status: 'cancelled', cancelledAt: '2026-11-30T10:00:00+00:00' });
    return answer(state.cancel, { id: payload.p_payout_id, status: 'cancelled' });
  }
  if (path === '/rest/v1/rpc/set_payout_policy') {
    if (state.policy === 'ok' && state.queue && typeof state.queue === 'object') state.queue.holdDays = payload.p_hold_days;
    return answer(state.policy, payload.p_hold_days);
  }
  if (path.startsWith('/rest/v1/rpc/')) return send({});
  if (req.method === 'GET') return send([]);
  res.writeHead(404); res.end('{}');
});
await new Promise((r) => fake.listen(0, '127.0.0.1', r));
const root = resolve(import.meta.dirname, '..');
const asked = (name) => calls.filter((c) => c.path === `/rest/v1/rpc/${name}`);

const reservation = createServer(); await new Promise((r) => reservation.listen(0, '127.0.0.1', r));
const port = reservation.address().port; await new Promise((r) => reservation.close(r));
const next = spawn(process.execPath, [resolve(root, 'node_modules/next/dist/bin/next'), 'dev', '-H', '0.0.0.0', '-p', String(port)], {
  cwd: resolve(root, 'web'), detached: true,
  env: { PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR, NEXT_TELEMETRY_DISABLED: '1', NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${fake.address().port}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'fake-anon' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
const seen = { logs: '' };
const origin = `http://localhost:${port}`;

// The page itself: what is inside <main>, without the scripts Next adds, the
// comments React puts between two pieces of text, or the entities it writes
// an apostrophe and a quotation mark as.
const inner = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<script[\s\S]*?<\/script>/g, '').replaceAll('<!-- -->', '').replaceAll('&#x27;', '\'').replaceAll('&quot;', '"');
const has = (html, sentences, what) => { for (const sentence of sentences) assert.ok(html.includes(sentence), `${what} lacks "${sentence}"\n${html.slice(0, 14000)}`); };
const lacks = (html, sentences, what) => { for (const sentence of sentences) assert.ok(!html.includes(sentence), `${what} still says "${sentence}"\n${html.slice(0, 14000)}`); };
// What a reader would see: the text between the tags, with what is isolated
// (an amount, a code, a day, somebody's own words) taken out first.
const words = (html) => html.replace(/<bdi[^>]*>[\s\S]*?<\/bdi>/g, ' ').replace(/<strong dir="auto">[\s\S]*?<\/strong>/g, ' ').replace(/<[^>]+>/g, ' ');
// English a translated page must not hold. A name, a reason and a provider begin "Synthetic" and are cut out above.
const ENGLISH_ONLY = ['Administration', 'Back to', 'Teacher', 'teacher', 'payouts', 'Payouts', 'Owed', 'owed', 'Paid', 'paid', 'refund', 'Reversed', 'Requested', 'Requests', 'request', 'Waiting', 'waiting', 'Asked', 'ledger', 'Finished', 'Being sent', 'Did not', 'Cancelled', 'Cancel', 'Record', 'Sent', 'finance', 'Nothing', 'nothing', 'Days', 'Still', 'Out of', 'hold', 'Why', 'Save', 'Money report', 'Refund', 'Exchange', 'state this page', 'could not', 'Load', 'the', 'and'];
const noEnglish = (html, what) => {
  const text = words(html);
  for (const word of ENGLISH_ONLY) assert.ok(!new RegExp(`(^|[^A-Za-z])${word}([^A-Za-z]|$)`).test(text), `${what} says "${word}" in English\n${text.replace(/\s+/g, ' ').slice(0, 6000)}`);
};
// Nothing of the database's, and nothing JavaScript makes of a value that is not there.
const clean = (html, what) => lacks(html, ['SYNTHETIC-DATABASE', 'SYNTHETIC_STATE', 'SYNTHETIC-DATE', 'undefined', 'NaN', 'Invalid Date', '[object', 'null', 'apay.', 'Something went wrong'], what);

let browser;
try {
  await new Promise((resolveReady, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Next startup timed out\n${seen.logs}`)), 60000);
    const receive = (chunk) => { seen.logs += chunk.toString(); if (seen.logs.includes('Ready in')) { clearTimeout(timeout); resolveReady(); } };
    next.stdout.on('data', receive); next.stderr.on('data', receive);
    next.once('error', (e) => { clearTimeout(timeout); reject(e); });
    next.once('exit', (code) => { clearTimeout(timeout); reject(new Error(`Next exited ${code}\n${seen.logs}`)); });
  });

  const request = (path, headers = {}) => fetch(`${origin}${path}`, { headers, redirect: 'manual', signal: AbortSignal.timeout(120000) });
  const page = async (path, code = 'en') => {
    const response = await request(path, { cookie, 'accept-language': code });
    assert.equal(response.status, 200, `${path} in ${code}\n${seen.logs.slice(-2000)}`);
    const html = inner(await response.text());
    if (process.env.SMOKE_DUMP === `${path}:${code}`) console.log(html);
    return html;
  };
  const send = async (body, headers = { cookie }) => {
    const response = await fetch(`${origin}/api/admin/payouts`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(120000) });
    const text = await response.text();
    let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
    return { status: response.status, json, text };
  };

  // ------------------------------------------------- signed out, not staff
  {
    calls.length = 0;
    const away = await request('/admin/payouts', { 'accept-language': 'en' });
    assert.equal(away.status, 307);
    assert.equal(away.headers.get('location'), '/sign-in?next=/admin/payouts');
    assert.equal(calls.filter((c) => /payout|liability|has_role/.test(c.path)).length, 0, 'the database was asked for somebody signed out');

    // Signed in and not finance: sent to the staff front page, and neither read is asked for.
    for (const roles of [[], ['instructor'], ['governance_admin']]) {
      state = fresh(); state.roles = new Set(roles); calls.length = 0;
      const turned = await request('/admin/payouts', { cookie, 'accept-language': 'en' });
      assert.equal(turned.status, 307, `roles ${roles}`);
      assert.equal(turned.headers.get('location'), '/admin');
      assert.equal(calls.filter((c) => /instructor_payout_queue|platform_teacher_liability/.test(c.path)).length, 0, 'the queue was read for somebody who is not finance');
    }
    // Who is asking could not be read: the same, and nothing is shown.
    state = fresh(); state.role = 'gateway'; calls.length = 0;
    const unanswered = await request('/admin/payouts', { cookie, 'accept-language': 'en' });
    assert.equal(unanswered.status, 307);
    assert.equal(calls.filter((c) => /instructor_payout_queue|platform_teacher_liability/.test(c.path)).length, 0);
    // The platform's owner is finance too.
    state = fresh(); state.roles = new Set(['platform_admin']);
    has(await page('/admin/payouts'), ['data-apay="desk"'], 'the owner');
    console.log('Payout desk, who may read it: signed out sent to sign in with nothing asked; three kinds of account that are not finance, and one whose role could not be read, sent to the staff front page with neither read asked for; finance and the owner get the desk.');
  }

  // ---------------------------------------------------------------- the desk
  {
    state = fresh(); calls.length = 0;
    const en = await page('/admin/payouts');
    assert.deepEqual(asked('instructor_payout_queue').at(-1).payload, { p_limit: 100 });
    has(en, [
      '<div class="container section pcon-page tmon-page" data-apay="desk"><p class="eyebrow"><a href="/admin">Administration</a></p><h1>Teacher payouts</h1>',
      '<p class="lede">What teachers have asked to be paid, and what the ledger owes them today. Recording a payout marks the earnings paid and keeps the reference it was sent under. Nothing on this page sends money, and no payment provider is connected.</p>',
      '<div class="notice warn" data-apay-state="off"><p><strong>Payouts are switched off, so no teacher can ask for one.</strong></p><p>This desk still works. When a payment provider, somewhere to send the money and a tax treatment exist, the owner switches payouts on and requests arrive here.</p></div>',
      '<li data-apay-waiting="4">Requests waiting: 4</li><li data-apay-hold="14">Days an earning waits: 14</li></ul>',
      // What is owed, a currency at a time.
      '<h2 class="tmon-head">Owed to teachers today</h2><p class="muted pcon-small tmon-note">What has been earned and neither reversed nor paid, and how much of it is still inside the refund hold. A request is shown beside it because it is the same money seen from the other side: asking does not change what is owed.</p>',
      '<section class="card pcon-panel" data-apay-total="UGX"><h3 class="tmon-code"><bdi dir="ltr">UGX</bdi></h3><p class="tmon-figure">Owed: <bdi dir="ltr">UGX 300000</bdi></p>',
      '<li>Out of the refund hold: <bdi dir="ltr">UGX 250000</bdi></li><li>Still inside the refund hold: <bdi dir="ltr">UGX 50000</bdi></li><li>Teachers owed: 3</li><li>Requested, and not yet sent: <bdi dir="ltr">UGX 300000</bdi></li><li>Requests waiting: 3</li><li>Paid so far: <bdi dir="ltr">UGX 50000</bdi></li><li>Reversed by refunds: <bdi dir="ltr">UGX 25000</bdi></li></ul>',
      // A line of nought is not drawn: dollars have nothing held, asked for, paid or reversed.
      '<p class="tmon-figure">Owed: <bdi dir="ltr">USD 29.99</bdi></p><ul class="muted tmon-facts"><li>Out of the refund hold: <bdi dir="ltr">USD 29.99</bdi></li><li>Teachers owed: 1</li></ul></section>',
      '<div class="tmon-note" data-apay-converted="USD"><p class="tmon-figure">All of it, converted: <bdi dir="ltr">USD 110.99</bdi></p><p class="muted pcon-small">At the rates recorded on: <bdi>Nov 30, 2026</bdi></p></div>',
      // Waiting: the ledger owes what was asked.
      '<h2 class="tmon-head">Waiting</h2><ul class="pcon-rows tmon-rows" data-apay-list="4"><li data-apay-request="scheduled" data-apay-standing="same"><p class="panel-facts"><strong dir="auto">Synthetic Teacher 1</strong><span class="badge neutral">Waiting to be sent</span></p>',
      `<li>Asked for: <bdi dir="ltr">UGX 100000</bdi></li><li>Asked on: <bdi>Nov 20, 2026</bdi></li><li data-apay-today="true">The ledger owes today: <bdi dir="ltr">UGX 100000</bdi></li><li>To be sent to: <bdi>${DESTINATION}</bdi></li></ul><div class="pcon-act" data-apay-actions="${id(1)}">`,
      '<button class="btn tiny" type="button" aria-expanded="false" data-apay-open="pay">Record as paid</button><button class="btn tiny ghost" type="button" aria-expanded="false" data-apay-open="fail">It did not go through</button><button class="btn tiny ghost" type="button" aria-expanded="false" data-apay-open="cancel">Cancel the request</button>',
      // Less.
      `<li data-apay-request="scheduled" data-apay-standing="less"><p class="panel-facts"><strong dir="auto">${TEACHER_AR}</strong>`,
      '<li data-apay-today="true">The ledger owes today: <bdi dir="ltr">UGX 60000</bdi></li>',
      '<p class="notice warn" data-apay-notice="less">The ledger owes less than was asked for: a refund or a reversal has landed since. Recording this as paid records today\'s figure, not the request\'s.</p>',
      // More, with no name, no destination, and already being sent: it cannot be cancelled.
      '<li data-apay-request="processing" data-apay-standing="more"><p class="panel-facts"><strong>A teacher with no name recorded</strong><span class="badge neutral">Being sent</span></p>',
      '<li>Asked for: <bdi dir="ltr">USD 19.99</bdi></li><li>Asked on: <bdi>Nov 20, 2026</bdi></li><li data-apay-today="true">The ledger owes today: <bdi dir="ltr">USD 29.99</bdi></li><li>No destination was written.</li></ul>',
      '<p class="notice warn" data-apay-notice="more">The ledger owes more than was asked for: more earnings have left the refund hold since. Recording this as paid records all of today\'s figure.</p>',
      `<div class="pcon-act" data-apay-actions="${id(3)}"><div class="pcon-buttons"><button class="btn tiny" type="button" aria-expanded="false" data-apay-open="pay">Record as paid</button><button class="btn tiny ghost" type="button" aria-expanded="false" data-apay-open="fail">It did not go through</button></div></div>`,
      // Nothing: no payment is offered.
      '<p class="notice warn" data-apay-notice="nothing">Nothing is payable on this request any more, so it cannot be recorded as paid. Cancel it, or record that it did not go through, and the teacher can ask again.</p>',
      `<div class="pcon-act" data-apay-actions="${id(4)}"><div class="pcon-buttons"><button class="btn tiny ghost" type="button" aria-expanded="false" data-apay-open="fail">It did not go through</button><button class="btn tiny ghost" type="button" aria-expanded="false" data-apay-open="cancel">Cancel the request</button></div></div>`,
      // Finished.
      '<h2 class="tmon-head">Finished</h2><ul class="pcon-rows tmon-rows" data-apay-finished="4"><li data-apay-request="completed"><p class="panel-facts"><strong dir="auto">Synthetic Teacher 5</strong><strong><bdi dir="ltr">USD 19.99</bdi></strong><span class="badge ok">Paid</span></p>',
      `<li>Asked on: <bdi>Nov 20, 2026</bdi></li><li>To be sent to: <bdi>${DESTINATION}</bdi></li><li>Sent by: <bdi>${PROVIDER}</bdi></li><li>Sent under the reference: <bdi dir="ltr">SYN-REF-0001</bdi></li><li>Paid on: <bdi>Nov 25, 2026</bdi></li></ul>`,
      `<span class="badge warn">Did not go through</span></p><ul class="muted tmon-facts"><li>Asked on: <bdi>Nov 20, 2026</bdi></li><li>To be sent to: <bdi>${DESTINATION}</bdi></li><li data-apay-why="true">What finance wrote: <bdi>${REASON}</bdi></li></ul>`,
      '<span class="badge neutral">Cancelled</span></p>', '<li>Cancelled on: <bdi>Nov 21, 2026</bdi></li>',
      // A state with no word and a date that is not one: said, and left out.
      `<li data-apay-request="other"><p class="panel-facts"><strong dir="auto">Synthetic Teacher 8</strong><strong><bdi dir="ltr">UGX 100000</bdi></strong><span class="badge neutral">A state this page has no word for</span></p><ul class="muted tmon-facts"><li>To be sent to: <bdi>${DESTINATION}</bdi></li></ul></li>`,
      // The hold.
      '<form class="card pcon-fields tmon-form" data-apay-form="hold" noValidate=""><h2 class="tmon-head">The refund hold</h2><p class="muted" data-apay-hold-now="14">Days an earning waits: 14</p><p class="muted pcon-small">How long an earning waits before a teacher may ask to be paid for it. It is there so that a refund lands before the money leaves: without it, the platform can pay a teacher for a sale it later has to give back.</p>',
      '>Days</label>', 'inputMode="numeric"', 'value="14"/>', '>A whole number from 0 to 365. It applies to every earning not yet paid, from the moment it is saved.</p>',
      '>Why is it changing?</label>', '>Kept in the audit trail.</p>', '<button class="btn" type="submit">Save the hold</button></form>',
      '<p class="pcon-foot"><a href="/admin/money-report">Money report</a></p><p><a href="/admin/refunds">Refund requests</a></p><p><a href="/admin">Back to administration</a></p></div>',
    ], 'the desk in English');
    clean(en, 'the desk in English');
    // Nothing has been done yet, no form is open, and nothing claims a list is cut short.
    lacks(en, ['data-apay-done', 'data-apay-refusal', 'data-apay-form="pay"', 'data-apay-form="fail"', 'data-apay-form="cancel"', 'data-apay-latest', 'data-apay-unconverted', 'USD 0', 'lang="en"', 'role="alert"'], 'the desk in English');
    assert.equal(en.split('data-apay-open="pay"').length - 1, 3, 'a payment is offered on a request with nothing payable');
    assert.equal(en.split('data-apay-open="cancel"').length - 1, 3, 'a request being sent is offered to be cancelled');

    // Payouts on: nothing says they are off. Neither read said: nothing says they are off either.
    state = fresh(); state.queue.payoutsEnabled = true;
    lacks(await page('/admin/payouts'), ['data-apay-state="off"'], 'payouts on');
    state = fresh(); delete state.queue.payoutsEnabled; delete state.queue.holdDays;
    const silent = await page('/admin/payouts');
    lacks(silent, ['data-apay-state="off"'], 'a queue that does not say');
    // The hold is taken from the other read.
    has(silent, ['<li data-apay-hold="14">Days an earning waits: 14</li>', 'value="14"/>'], 'a queue that does not say the hold');
    state = fresh(); delete state.queue.holdDays; delete state.owed.holdDays;
    const noHold = await page('/admin/payouts');
    lacks(noHold, ['data-apay-hold', 'Days an earning waits'], 'no hold said by either read');
    has(noHold, ['data-apay-form="hold"', 'value=""/>'], 'no hold said by either read');

    // A currency with no rate: no total, the currency named, and where to record one.
    state = fresh(); state.owed.convertedTotalMinor = null; state.owed.unconverted = ['UGX', 'SYNTHETIC-DATABASE', 7];
    const unconverted = await page('/admin/payouts');
    has(unconverted, ['<div class="muted pcon-small tmon-note" data-apay-unconverted="1"><p>No total is shown. A currency here has no recorded exchange rate, and adding the others without it would be a total that leaves money out.</p><p>No rate is recorded for: <bdi dir="ltr">UGX</bdi></p><p><a href="/admin/exchange-rates">Exchange rates</a></p></div>'], 'a currency with no rate');
    lacks(unconverted, ['data-apay-converted', 'All of it', 'USD 110.99'], 'a currency with no rate');
    clean(unconverted, 'a currency with no rate');
    // A total beside a currency left out of it is not a total, whatever the answer says.
    state = fresh(); state.owed.unconverted = ['UGX'];
    lacks(await page('/admin/payouts'), ['data-apay-converted', 'USD 110.99'], 'a total with a currency left out');

    // Nothing owed and nothing asked for.
    state = fresh(); state.queue.payouts = []; state.owed.byCurrency = []; state.owed.convertedTotalMinor = '0';
    const empty = await page('/admin/payouts');
    has(empty, [
      '<li data-apay-waiting="0">Requests waiting: 0</li>', '<p class="muted" data-apay-owed="0">Nothing is owed to any teacher.</p>',
      '<h2 class="tmon-head">Waiting</h2><p class="muted" data-apay-list="0">No request is waiting.</p><h2 class="tmon-head">Finished</h2><p class="muted" data-apay-finished="0">No request has finished yet.</p>',
    ], 'an empty desk');
    lacks(empty, ['data-apay-converted', 'data-apay-total', 'data-apay-actions', 'USD 0'], 'an empty desk');

    // A hundred requests: said to be only the latest, because an older one still waiting is not on the page.
    state = fresh(); state.queue.payouts = Array.from({ length: 100 }, (_, i) => payout(200 + i, i < 2 ? 'scheduled' : 'cancelled', { eligibleNowMinor: '100000' }));
    has(await page('/admin/payouts'), ['<li data-apay-latest="true">Only the latest are listed here: 100</li>', 'data-apay-list="2"', 'data-apay-finished="98"'], 'a hundred requests');

    // What the ledger owes on a request was not said: no figure, and no payment is offered on it.
    state = fresh(); delete state.queue.payouts[0].eligibleNowMinor; state.queue.payouts[1].eligibleNowMinor = '-5';
    const unsaid = await page('/admin/payouts');
    has(unsaid, [
      '<li data-apay-request="scheduled" data-apay-standing="unread"><p class="panel-facts"><strong dir="auto">Synthetic Teacher 1</strong>',
      '<li data-apay-today="true">The ledger owes today: <bdi>an amount that could not be read</bdi></li>',
      `<div class="pcon-act" data-apay-actions="${id(1)}"><div class="pcon-buttons"><button class="btn tiny ghost" type="button" aria-expanded="false" data-apay-open="fail">`,
    ], 'a request with no figure for today');
    assert.equal(unsaid.split('data-apay-open="pay"').length - 1, 1, 'a payment is offered of an amount nobody can name');
    clean(unsaid, 'a request with no figure for today');

    // The queue unread, each way: a page, the notice, no row and no figure from it; what is owed is still drawn.
    for (const [what, answer] of [
      ['a gateway', 'gateway'], ['a refusal', refusal(403, '42501', DATABASE_SENTENCE)], ['nothing', null], ['a list', []], ['no list of requests', { payoutsEnabled: false, holdDays: 14 }],
      ['a request with no amount', { ...QUEUE, payouts: [payout(1, 'scheduled', { amountMinor: null })] }],
      ['a request whose amount is not a whole number', { ...QUEUE, payouts: [payout(1, 'scheduled', { amountMinor: '100.5' })] }],
      ['a request with no currency', { ...QUEUE, payouts: [payout(1, 'scheduled'), payout(2, 'scheduled', { currency: 'shillings' })] }],
      ['a request whose id is not one', { ...QUEUE, payouts: [payout(1, 'scheduled', { id: 'SYNTHETIC-ID' })] }],
    ]) {
      state = fresh(); state.queue = answer;
      const unread = await page('/admin/payouts');
      has(unread, [
        '<h2 class="tmon-head">Waiting</h2><div class="notice error" role="alert" data-apay-state="queue-unread">The requests could not be read just now, so none is listed and nothing can be recorded. Nothing was changed. Load the page again.</div><form',
        'data-apay-total="UGX"', 'Owed: <bdi dir="ltr">UGX 300000</bdi>', '<li data-apay-hold="14">', 'data-apay-form="hold"',
      ], `the queue with ${what}`);
      lacks(unread, ['data-apay-list', 'data-apay-finished', 'data-apay-actions', 'data-apay-waiting', 'Requests waiting: 0', 'No request is waiting', 'Finished', 'data-apay-state="off"', 'Synthetic Teacher'], `the queue with ${what}`);
      clean(unread, `the queue with ${what}`);
    }
    assert.ok(seen.logs.includes(`payout desk: the queue could not be read: ${DATABASE_SENTENCE}`), 'the queue failing was not logged');
    assert.ok(seen.logs.includes('payout desk: the queue was answered in a shape this page does not read'), 'a queue in another shape was not logged');

    // What is owed unread, each way: said, with no figure, and not "nothing is owed"; the queue is still drawn.
    for (const [what, answer] of [
      ['a gateway', 'gateway'], ['a refusal', refusal(403, '42501', DATABASE_SENTENCE)], ['nothing', null], ['no list of currencies', { asOf: OWED.asOf }],
      ['a currency with a figure missing', { ...OWED, byCurrency: [{ ...OWED.byCurrency[0], paidMinor: undefined }] }],
      ['a currency with a figure below nought', { ...OWED, byCurrency: [{ ...OWED.byCurrency[0], payableNowMinor: '-1' }] }],
      ['a currency with no code', { ...OWED, byCurrency: [OWED.byCurrency[1], { ...OWED.byCurrency[0], currency: null }] }],
    ]) {
      state = fresh(); state.owed = answer;
      const unread = await page('/admin/payouts');
      has(unread, [
        '<div class="notice error" role="alert" data-apay-state="owed-unread">What is owed could not be read just now, so no figure is shown. Load the page again.</div><h2 class="tmon-head">Waiting</h2><ul class="pcon-rows tmon-rows" data-apay-list="4">',
        '<li data-apay-waiting="4">Requests waiting: 4</li>', 'data-apay-finished="4"',
      ], `what is owed with ${what}`);
      lacks(unread, ['Nothing is owed', 'data-apay-owed', 'data-apay-total', 'data-apay-converted', 'Owed: ', 'USD 110.99'], `what is owed with ${what}`);
      clean(unread, `what is owed with ${what}`);
    }
    // Both unread: still a page, and still the hold's form, with no days in it.
    state = fresh(); state.queue = 'gateway'; state.owed = 'gateway';
    const neither = await page('/admin/payouts');
    has(neither, ['data-apay-state="owed-unread"', 'data-apay-state="queue-unread"', 'data-apay-form="hold"', 'value=""/>'], 'both unread');
    lacks(neither, ['data-apay-figures', 'data-apay-hold'], 'both unread');
    clean(neither, 'both unread');
    console.log('Payout desk in English: what is owed in each currency with no line of nought, the total and its day, no total when a currency has no rate; four waiting requests the ledger owes the same, less, more and nothing on, each saying so, no payment offered on nothing or on a figure that was not said, no cancelling of one being sent; four finished; a state with no word said so; a hundred said to be the latest; the queue unread nine ways and what is owed unread seven, each a page with no figure from the read that failed and the other still drawn.');
  }

  // ------------------------------------------------------------ languages
  {
    // Arabic: every sentence, with nothing English but a name, an amount, a code and what somebody typed.
    state = fresh(); calls.length = 0;
    const ar = await page('/admin/payouts', 'ar');
    has(ar, [
      '<div class="container section pcon-page tmon-page" data-apay="desk"><p class="eyebrow"><a href="/admin">الإدارة</a></p><h1>مدفوعات المعلمين</h1><p class="lede">ما طلب المعلّمون أن يُدفع لهم، وما يستحقونه في السجل اليوم. تسجيل الدفعة يجعل الأرباح مدفوعة ويحفظ المرجع الذي أُرسلت به. لا شيء في هذه الصفحة يرسل مالًا، ولا مزوّد دفع موصول.</p>',
      '<div class="notice warn" data-apay-state="off"><p><strong>المدفوعات متوقفة، فلا يستطيع أي معلّم أن يطلب دفعة.</strong></p><p>هذا المكتب يعمل مع ذلك. حين يوجد مزوّد دفع، وجهة يُرسل إليها المال، ومعاملة ضريبية، يفعّل المالك المدفوعات وتصل الطلبات إلى هنا.</p></div>',
      '<li data-apay-waiting="4">طلبات تنتظر: 4</li><li data-apay-hold="14">أيام انتظار الربح: 14</li></ul>',
      '<h2 class="tmon-head">المستحق للمعلّمين اليوم</h2>',
      '<p class="tmon-figure">المستحق: <bdi dir="ltr">UGX 300000</bdi></p>',
      '<li>خرج من مدة حجز الاسترداد: <bdi dir="ltr">UGX 250000</bdi></li><li>ما زال داخل مدة حجز الاسترداد: <bdi dir="ltr">UGX 50000</bdi></li><li>معلّمون لهم مستحقات: 3</li><li>مطلوب ولم يُرسل بعد: <bdi dir="ltr">UGX 300000</bdi></li><li>طلبات تنتظر: 3</li><li>المدفوع حتى الآن: <bdi dir="ltr">UGX 50000</bdi></li><li>ما عكسته عمليات الاسترداد: <bdi dir="ltr">UGX 25000</bdi></li></ul>',
      '<p class="tmon-figure">الكل بعد التحويل: <bdi dir="ltr">USD 110.99</bdi></p><p class="muted pcon-small">بالأسعار المسجّلة في: <bdi>30 نوفمبر 2026</bdi></p>',
      '<h2 class="tmon-head">في الانتظار</h2><ul class="pcon-rows tmon-rows" data-apay-list="4"><li data-apay-request="scheduled" data-apay-standing="same"><p class="panel-facts"><strong dir="auto">Synthetic Teacher 1</strong><span class="badge neutral">ينتظر الإرسال</span></p>',
      `<li>المبلغ المطلوب: <bdi dir="ltr">UGX 100000</bdi></li><li>تاريخ الطلب: <bdi>20 نوفمبر 2026</bdi></li><li data-apay-today="true">المستحق في السجل اليوم: <bdi dir="ltr">UGX 100000</bdi></li><li>يُرسل إلى: <bdi>${DESTINATION}</bdi></li></ul>`,
      '<button class="btn tiny" type="button" aria-expanded="false" data-apay-open="pay">سجّله مدفوعًا</button><button class="btn tiny ghost" type="button" aria-expanded="false" data-apay-open="fail">الدفعة لم تتم</button><button class="btn tiny ghost" type="button" aria-expanded="false" data-apay-open="cancel">ألغِ الطلب</button>',
      `<strong dir="auto">${TEACHER_AR}</strong>`,
      '<p class="notice warn" data-apay-notice="less">المستحق في السجل أقل مما طُلب: وقع استرداد أو عكس منذ ذلك الحين. تسجيل هذا مدفوعًا يسجّل رقم اليوم لا رقم الطلب.</p>',
      '<strong>معلّم لم يُسجَّل له اسم</strong><span class="badge neutral">قيد الإرسال</span>', '<li>لم تُكتب أي وجهة.</li>',
      '<p class="notice warn" data-apay-notice="more">المستحق في السجل أكثر مما طُلب: خرجت أرباح أخرى من مدة حجز الاسترداد منذ ذلك الحين. تسجيل هذا مدفوعًا يسجّل رقم اليوم كله.</p>',
      '<p class="notice warn" data-apay-notice="nothing">لم يعد في هذا الطلب ما يمكن دفعه، فلا يمكن تسجيله مدفوعًا. ألغِه، أو سجّل أن الدفعة لم تتم، وللمعلّم أن يطلب من جديد.</p>',
      '<h2 class="tmon-head">المنتهية</h2>', '<span class="badge ok">مدفوع</span>', '<span class="badge warn">لم يتم</span>', '<span class="badge neutral">ملغى</span>', '<span class="badge neutral">حالة لا تعرف هذه الصفحة لها اسمًا</span>',
      `<li>المرسِل: <bdi>${PROVIDER}</bdi></li><li>أُرسل بالمرجع: <bdi dir="ltr">SYN-REF-0001</bdi></li><li>دُفع في: <bdi>25 نوفمبر 2026</bdi></li>`,
      `<li data-apay-why="true">ما كتبته المالية: <bdi>${REASON}</bdi></li>`, '<li>أُلغي في: <bdi>21 نوفمبر 2026</bdi></li>',
      '<h2 class="tmon-head">مدة حجز الاسترداد</h2><p class="muted" data-apay-hold-now="14">أيام انتظار الربح: 14</p><p class="muted pcon-small">كم ينتظر الربح قبل أن يجوز للمعلّم أن يطلب دفعه. وُضعت ليقع الاسترداد قبل أن يخرج المال: من دونها قد تدفع المنصة لمعلّم عن بيع تضطر لاحقًا إلى ردّه.</p>',
      '>الأيام</label>', 'value="14"/>', '>عدد صحيح من 0 إلى 365. يسري على كل ربح لم يُدفع بعد، من لحظة حفظه.</p>', '>لماذا تتغيّر؟</label>', '>يُحفظ في سجل التدقيق.</p>', '<button class="btn" type="submit">احفظ المدة</button></form>',
      '<p class="pcon-foot"><a href="/admin/money-report">تقرير المال</a></p><p><a href="/admin/refunds">طلبات الاسترداد</a></p><p><a href="/admin">العودة إلى الإدارة</a></p></div>',
    ], 'the desk in Arabic');
    noEnglish(ar, 'the desk in Arabic');
    clean(ar, 'the desk in Arabic');
    // A page in its reader's language marks no language of its own: the document's is right.
    lacks(ar, ['lang="en"', 'dir="ltr" data-apay'], 'the desk in Arabic');
    assert.equal(ar.split('data-apay-open="pay"').length - 1, 3);

    // What could not be read, and nothing at all, in Arabic.
    state = fresh(); state.queue = 'gateway'; state.owed = 'gateway';
    const unreadAr = await page('/admin/payouts', 'ar');
    has(unreadAr, ['<div class="notice error" role="alert" data-apay-state="owed-unread">', '<div class="notice error" role="alert" data-apay-state="queue-unread">'], 'both unread in Arabic');
    noEnglish(unreadAr, 'both unread in Arabic');
    clean(unreadAr, 'both unread in Arabic');
    state = fresh(); state.queue.payouts = []; state.owed.byCurrency = []; state.owed.convertedTotalMinor = '0';
    const emptyAr = await page('/admin/payouts', 'ar');
    has(emptyAr, ['<li data-apay-waiting="0">طلبات تنتظر: 0</li>', 'data-apay-owed="0">', 'data-apay-list="0">', '<p class="muted" data-apay-finished="0">لم ينتهِ أي طلب بعد.</p>'], 'an empty desk in Arabic');
    noEnglish(emptyAr, 'an empty desk in Arabic');
    state = fresh(); state.owed.convertedTotalMinor = null; state.owed.unconverted = ['UGX'];
    const noRateAr = await page('/admin/payouts', 'ar');
    has(noRateAr, ['data-apay-unconverted="1"', '<bdi dir="ltr">UGX</bdi></p><p><a href="/admin/exchange-rates">'], 'a currency with no rate in Arabic');
    noEnglish(noRateAr, 'a currency with no rate in Arabic');
    state = fresh(); delete state.queue.payouts[0].eligibleNowMinor;
    const unsaidAr = await page('/admin/payouts', 'ar');
    has(unsaidAr, ['<li data-apay-today="true">المستحق في السجل اليوم: <bdi>'], 'a request with no figure for today in Arabic');
    noEnglish(unsaidAr, 'a request with no figure for today in Arabic');
    clean(unsaidAr, 'a request with no figure for today in Arabic');

    // Persian: its own digits for a count, its own calendar for a day, and an amount left as it is written.
    state = fresh();
    const fa = await page('/admin/payouts', 'fa');
    has(fa, [
      '<h1>پرداخت‌ها به معلمان</h1>',
      '<li data-apay-waiting="4">درخواست‌های در انتظار: ۴</li><li data-apay-hold="14">روزهای انتظار هر درآمد: ۱۴</li></ul>',
      '<p class="tmon-figure">طلب: <bdi dir="ltr">UGX 300000</bdi></p>', '<li>مدرسانِ طلبکار: ۳</li>',
      '<p class="tmon-figure">همهٔ آن، پس از تبدیل: <bdi dir="ltr">USD 110.99</bdi></p><p class="muted pcon-small">با نرخ‌های ثبت‌شده در: <bdi>۹ آذر ۱۴۰۵</bdi></p>',
      '<li>مبلغ خواسته‌شده: <bdi dir="ltr">UGX 100000</bdi></li><li>تاریخ درخواست: <bdi>۲۹ آبان ۱۴۰۵</bdi></li>',
      '<li>با این شمارهٔ پیگیری فرستاده شد: <bdi dir="ltr">SYN-REF-0001</bdi></li><li>تاریخ پرداخت: <bdi>۴ آذر ۱۴۰۵</bdi></li>', '<li>تاریخ لغو: <bdi>۳۰ آبان ۱۴۰۵</bdi></li>',
      // The field opens with the days as the page writes them, and the limits are in the same digits.
      '<p class="muted" data-apay-hold-now="14">روزهای انتظار هر درآمد: ۱۴</p>', 'value="۱۴"/>', '>عددی صحیح از ۰ تا ۳۶۵. از لحظهٔ ذخیره، بر هر درآمدی که هنوز پرداخت نشده اعمال می‌شود.</p>',
      '>در سابقهٔ ممیزی نگه داشته می‌شود.</p>',
    ], 'the desk in Persian');
    noEnglish(fa, 'the desk in Persian');
    clean(fa, 'the desk in Persian');
    // What a script reads stays in the digits a script reads.
    has(fa, ['data-apay-waiting="4"', 'data-apay-hold="14"', 'data-apay-list="4"', 'data-apay-finished="4"', 'maxLength="5"'], 'the desk in Persian');
    lacks(fa, ['Nov ', '2026', 'value="14"'], 'the desk in Persian');

    // French: a no-break space before a colon and a question mark, and the typographic apostrophe.
    const fr = await page('/admin/payouts', 'fr');
    has(fr, [
      '<h1>Versements aux enseignants</h1>', '<li data-apay-waiting="4">Demandes en attente\u00a0: 4</li><li data-apay-hold="14">Jours d’attente d’un revenu\u00a0: 14</li>',
      '<p class="tmon-figure">Dû\u00a0: <bdi dir="ltr">UGX 300000</bdi></p>', '<li data-apay-today="true">Ce que le registre doit aujourd’hui\u00a0: <bdi dir="ltr">UGX 100000</bdi></li>',
      '<span class="badge neutral">En attente d’envoi</span>', '<h2 class="tmon-head">La retenue pour remboursement</h2>', '>Pourquoi change-t-elle\u00a0?</label>',
    ], 'the desk in French');
    lacks(fr, [' : ', ' ?<', 'Requests waiting', 'The ledger owes'], 'the desk in French');
    clean(fr, 'the desk in French');

    // A language held for review: the desk in English, marked as English and left to right, inside a page that is neither.
    const ha = await page('/admin/payouts', 'ha');
    has(ha, [
      '<div class="container section pcon-page tmon-page" lang="en" dir="ltr" data-apay="desk"><p class="eyebrow"><a href="/admin">Administration</a></p><h1>Teacher payouts</h1>',
      '<li data-apay-waiting="4">Requests waiting: 4</li><li data-apay-hold="14">Days an earning waits: 14</li></ul>', '<bdi>Nov 20, 2026</bdi>', 'value="14"/>', '<button class="btn" type="submit">Save the hold</button></form>',
    ], 'the desk for a language held for review');
    clean(ha, 'the desk for a language held for review');
    console.log('Payout desk in other languages: every sentence in Arabic, with nothing English left but a name, an amount, a code and what somebody typed, and the same when neither read answered, when nothing is owed, when a currency has no rate and when a figure is missing; Persian digits for every count and for the days in the field, Persian dates, amounts as they are written and attributes in the digits a script reads; French with its no-break spaces; a language held for review shown the desk in English and marked as English.');
  }

  // ---------------------------------------------------------------- route
  {
    const named = (reply, status, code, what) => {
      assert.equal(reply.status, status, `${what}: ${reply.text}`);
      assert.equal(reply.json?.ok, false, what);
      assert.equal(reply.json.code, code, what);
      // The sentence beside the name is the route's own English and never the database's.
      assert.ok(!reply.text.includes('SYNTHETIC') && !/payout_|instructor_|relation|constraint|earnings entry/.test(reply.text), `${what}: the reply holds the database's words: ${reply.text}`);
    };
    const writes = () => calls.filter((c) => /complete_instructor_payout|fail_instructor_payout|cancel_instructor_payout|set_payout_policy/.test(c.path));
    const pay = { action: 'complete', payoutId: id(1), provider: PROVIDER, reference: 'SYN-REF-0009' };
    const fail = { action: 'fail', payoutId: id(1), reason: REASON };
    const cancel = { action: 'cancel', payoutId: id(1) };
    const policy = { action: 'policy', holdDays: 21, reason: 'Synthetic reason for the hold' };

    // Signed out, and signed in without the role: refused by name, and the database is not asked to write anything.
    state = fresh(); calls.length = 0;
    for (const body of [pay, fail, cancel, policy]) named(await send(body, {}), 401, 'signedOut', `signed out, ${body.action}`);
    for (const roles of [[], ['instructor'], ['governance_admin']]) {
      state = fresh(); state.roles = new Set(roles);
      for (const body of [pay, fail, cancel, policy]) named(await send(body), 403, 'notStaff', `${roles} ${body.action}`);
    }
    // Who is asking could not be read: not "you are not staff", and nothing written.
    state = fresh(); state.role = 'gateway';
    named(await send(pay), 503, 'refused', 'a role that could not be read');
    assert.equal(writes().length, 0, 'the database was asked to write for somebody who is not finance');
    // Not JSON, a list, and an action nobody has.
    state = fresh();
    named(await send('{not json'), 400, 'refused', 'not JSON');
    named(await send([pay]), 400, 'refused', 'a list');
    named(await send({ action: 'pay_everybody' }), 400, 'refused', 'an unknown action');
    named(await send({ ...pay, action: 'request' }), 400, 'refused', 'the teacher’s action');
    // Text that is not an id never reaches the database.
    for (const action of ['complete', 'fail', 'cancel']) {
      for (const payoutId of ['SYNTHETIC-ID', '', null, 7, `${id(1)}' or 1=1`, 'c0000000-0000-4000-8000-00000000000g', undefined]) named(await send({ ...pay, ...fail, action, payoutId }), 400, 'refused', `${action} ${payoutId}`);
    }
    assert.equal(writes().length, 0);

    // A payment. What a person can put right is said before the database is asked.
    named(await send({ ...pay, provider: ' x ' }), 422, 'provider', 'a provider of one letter');
    named(await send({ ...pay, reference: undefined }), 422, 'provider', 'no reference');
    named(await send({ ...pay, reference: 7 }), 422, 'provider', 'a reference that is a number');
    named(await send({ ...pay, reference: 'x'.repeat(121) }), 422, 'provider', 'a reference too long');
    named(await send({ ...pay, provider: 'x'.repeat(121) }), 422, 'provider', 'a provider too long');
    assert.equal(writes().length, 0, 'the database was asked for a payment the page would have refused');
    // Done: what was done by name, with what the database recorded. No amount is finance's to send.
    const paid = await send({ ...pay, payoutId: id(2).toUpperCase(), provider: `  ${PROVIDER} `, reference: ' SYN-REF-0009 ', amountMinor: '99999999', currency: 'USD' });
    assert.equal(paid.status, 200, paid.text);
    assert.deepEqual(paid.json, { ok: true, note: 'paid', amountMinor: '60000', entries: 2 });
    assert.deepEqual(asked('complete_instructor_payout').at(-1).payload, { p_payout_id: id(2), p_provider: PROVIDER, p_provider_reference: 'SYN-REF-0009' });
    // Completed, and the answer holds no figures: done, with none.
    state = fresh(); state.complete = { id: id(1), status: 'completed', amountMinor: 100000.5, entries: 'two' };
    assert.deepEqual((await send(pay)).json, { ok: true, note: 'paid', amountMinor: null, entries: null });
    for (const [status, code, state_, sentence] of [
      [401, 'signedOut', '42501', 'sign in to record a payout'],
      [403, 'notStaff', '42501', 'only a finance admin or platform admin may record a payout'],
      [422, 'provider', '22023', 'a payout needs the provider that sent it and the reference it was sent under, or it cannot be checked later'],
      [404, 'gone', 'P0002', 'that payout does not exist'],
      [409, 'notWaiting', '23514', 'a payout that is already completed cannot be completed'],
      [409, 'nothing', '23514', 'nothing is payable on this request any more; cancel it and let the teacher ask again'],
      // The trigger that keeps one earning to one payout, should the function not catch it: no name, so it is "not recorded".
      [422, 'refused', 'P0001', 'earnings entry e0000000-0000-4000-8000-000000000001 has already been paid out'],
      [401, 'signedOut', 'PGRST301', 'JWT expired'],
      [403, 'notStaff', '42501', 'permission denied for function complete_instructor_payout'],
      [422, 'refused', '55P03', DATABASE_SENTENCE],
    ]) {
      state = fresh(); state.complete = refusal(400, state_, sentence);
      named(await send(pay), status, code, sentence);
    }
    assert.ok(seen.logs.includes(`payout desk: a payment was refused: ${DATABASE_SENTENCE}`), 'a refusal with no name was not logged');
    // Nobody knows: a gateway's page, no answer, and an answer that does not say it was completed.
    for (const [what, answer] of [['a gateway', 'gateway'], ['no answer', 'empty'], ['an answer that says "processing"', { id: id(1), status: 'processing' }], ['a list', [{ status: 'completed' }]]]) {
      state = fresh(); state.complete = answer;
      named(await send(pay), 502, 'unsure', `a payment answered by ${what}`);
    }

    // It did not go through.
    state = fresh(); calls.length = 0;
    named(await send({ ...fail, reason: ' no ' }), 422, 'reason', 'a reason of two letters');
    named(await send({ ...fail, reason: 'x'.repeat(501) }), 422, 'reason', 'a reason too long');
    named(await send({ action: 'fail', payoutId: id(1) }), 422, 'reason', 'no reason');
    assert.equal(writes().length, 0);
    const failed = await send({ ...fail, reason: `  ${REASON}  ` });
    assert.equal(failed.status, 200, failed.text);
    assert.deepEqual(failed.json, { ok: true, note: 'failed' });
    assert.deepEqual(asked('fail_instructor_payout').at(-1).payload, { p_payout_id: id(1), p_reason: REASON });
    for (const [status, code, state_, sentence] of [
      [401, 'signedOut', '42501', 'sign in to record a failed payout'],
      [403, 'notStaff', '42501', 'only a finance admin or platform admin may record a failed payout'],
      [422, 'reason', '22023', 'say why the payout failed; the teacher will read it'],
      [404, 'gone', 'P0002', 'that payout does not exist'],
      [409, 'notWaiting', '23514', 'a payout that is already cancelled cannot be marked failed'],
      [422, 'refused', '55P03', DATABASE_SENTENCE],
    ]) {
      state = fresh(); state.fail = refusal(400, state_, sentence);
      named(await send(fail), status, code, sentence);
    }
    for (const answer of ['gateway', 'empty', { id: id(1), status: 'scheduled' }]) {
      state = fresh(); state.fail = answer;
      named(await send(fail), 502, 'unsure', 'a failure nobody answered');
    }

    // Cancelling, which staff may do and no page asked for until now.
    state = fresh(); calls.length = 0;
    const cancelled = await send(cancel);
    assert.equal(cancelled.status, 200, cancelled.text);
    assert.deepEqual(cancelled.json, { ok: true, note: 'cancelled' });
    assert.deepEqual(asked('cancel_instructor_payout').at(-1).payload, { p_payout_id: id(1) });
    for (const [status, code, state_, sentence] of [
      [401, 'signedOut', '42501', 'sign in to cancel a payout'],
      [403, 'notStaff', '42501', 'that payout is not yours'],
      [404, 'gone', 'P0002', 'that payout does not exist'],
      [409, 'notWaiting', '23514', 'a payout that is already processing cannot be cancelled here'],
      [422, 'refused', '55P03', DATABASE_SENTENCE],
    ]) {
      state = fresh(); state.cancel = refusal(400, state_, sentence);
      named(await send(cancel), status, code, sentence);
    }
    for (const answer of ['gateway', 'empty', { id: id(1) }]) {
      state = fresh(); state.cancel = answer;
      named(await send(cancel), 502, 'unsure', 'a cancellation nobody answered');
    }

    // The hold. Days are a whole number and nothing else; the reason is written.
    state = fresh(); calls.length = 0;
    for (const holdDays of ['21', 21.5, -1, 366, null, undefined, Number.NaN, [21], true]) named(await send({ ...policy, holdDays }), 422, 'days', `a hold of ${JSON.stringify(holdDays)}`);
    named(await send({ ...policy, reason: '   ' }), 422, 'why', 'no reason for the hold');
    named(await send({ ...policy, reason: 'x'.repeat(501) }), 422, 'why', 'a reason for the hold too long');
    assert.equal(writes().length, 0);
    for (const holdDays of [0, 21, 365]) {
      const saved = await send({ ...policy, holdDays, reason: '  Synthetic reason for the hold ' });
      assert.equal(saved.status, 200, saved.text);
      assert.deepEqual(saved.json, { ok: true, note: 'policy', days: holdDays });
      assert.deepEqual(asked('set_payout_policy').at(-1).payload, { p_hold_days: holdDays, p_reason: 'Synthetic reason for the hold' });
    }
    for (const [status, code, state_, sentence] of [
      [401, 'signedOut', '42501', 'sign in to change the payout policy'],
      [403, 'notStaff', '42501', 'only a finance admin or platform admin may change the payout policy'],
      [422, 'days', '23514', 'the refund hold must be between 0 and 365 days'],
      [422, 'why', '23514', 'a written reason is required to change the payout policy'],
      // The setting itself is not there: nothing a person at the page can put right.
      [422, 'refused', '23514', 'the payout hold setting is missing or is not an integer setting'],
      [422, 'refused', '55P03', DATABASE_SENTENCE],
    ]) {
      state = fresh(); state.policy = refusal(400, state_, sentence);
      named(await send(policy), status, code, sentence);
    }
    // Saved at some other number, or no number: nobody knows what the hold is.
    for (const answer of ['gateway', 'empty', 20, '21', { days: 21 }]) {
      state = fresh(); state.policy = answer;
      named(await send(policy), 502, 'unsure', `a hold answered by ${JSON.stringify(answer)}`);
    }
    console.log('Payout desk route: signed out and three kinds of account that are not finance refused by name on all four actions with nothing written, a role that could not be read not called "not staff"; not JSON, a list, unknown actions and text that is not an id never reach the database; a payment, a failure, a cancellation and a hold each done by name with what was sent trimmed and no amount taken from the request; twenty-seven answers of the database, each by name with none of its words in the reply; a gateway, no answer and an answer that does not say it was done are nobody knowing.');
  }
  // ---------------------------------------------------------- the browser
  if (process.env.RESPONSIVE_PLAYWRIGHT && process.env.RESPONSIVE_CHROME) {
    const { chromium } = await import(pathToFileURL(process.env.RESPONSIVE_PLAYWRIGHT).href);
    browser = await chromium.launch({ executablePath: process.env.RESPONSIVE_CHROME, headless: true, args: ['--no-sandbox'] });
    const visit = async (code, width) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'en' });
      await context.addCookies([
        { name: 'sb-127-auth-token', value: `base64-${encode(session)}`, url: origin },
        { name: 'ayahspring_locale', value: code, url: origin },
      ]);
      const tab = await context.newPage();
      const errors = []; tab.on('pageerror', (e) => errors.push(String(e)));
      // A refused request is said on the console, and this script refuses on purpose.
      tab.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 400)); });
      const sent = []; tab.on('request', (r) => { if (r.method() === 'POST' && r.url().endsWith('/api/admin/payouts')) sent.push(r.postDataJSON()); });
      // Nothing in the browser talks to the database itself.
      const direct = []; tab.on('request', (r) => { if (r.url().includes('/rest/v1/') || r.url().includes('/auth/v1/')) direct.push(r.url()); });
      await tab.goto(`${origin}/admin/payouts`, { waitUntil: 'networkidle' });
      return { context, tab, errors, sent, direct };
    };
    // For a person to look at, when asked: ADMIN_PAYOUTS_SHOTS names a directory.
    const shots = process.env.ADMIN_PAYOUTS_SHOTS;
    const shoot = async (tab, name) => { if (shots) await tab.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); };
    // Nothing on the page is wider than the page. A word too long for its box sticks out of it without making the
    // box, or always the page, any wider, so every run of text is measured as well as the page; what sticks out is
    // named, so the failure says where to look. A field is a box of its own and is measured too.
    const fits = async (tab, what) => {
      const { scroll, width, out } = await tab.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const found = []; const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); const range = document.createRange();
        for (let node = walker.nextNode(); node && found.length < 6; node = walker.nextNode()) {
          if (!node.textContent.trim()) continue;
          range.selectNodeContents(node);
          for (const box of range.getClientRects()) {
            if (box.width > 0 && (box.right > limit + 1 || box.left < -1)) { found.push(`${node.parentElement.tagName.toLowerCase()}.${String(node.parentElement.className)} "${node.textContent.trim().slice(0, 40)}" ${Math.round(box.left)}..${Math.round(box.right)}`); break; }
          }
        }
        for (const field of document.querySelectorAll('main input, main textarea, main button')) {
          const box = field.getBoundingClientRect();
          if (box.width > 0 && (box.right > limit + 1 || box.left < -1)) found.push(`${field.tagName.toLowerCase()} ${Math.round(box.left)}..${Math.round(box.right)}`);
        }
        return { scroll: document.documentElement.scrollWidth, width: limit, out: found };
      });
      assert.ok(scroll <= width + 1, `${what}: the page is ${scroll} wide in a window of ${width}${out.length ? `; outside it: ${out.join(' | ')}` : ''}`);
      assert.deepEqual(out, [], `${what}: text outside a window of ${width}`);
    };
    const actions = (tab, n) => tab.locator(`[data-apay-actions="${id(n)}"]`);
    const answered = (tab) => tab.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/api/admin/payouts'));

    // The desk at a phone's width, in Arabic and in English, with a name, a destination, a reference and a reason
    // that have no place to break; then with all three forms open at once, and with a payment said to be recorded.
    for (const code of ['ar', 'en']) {
      state = fresh();
      state.queue.payouts[0].teacherName = `Synthetic ${'teacherNameWithNoPlaceToBreak'.repeat(3)}`;
      state.queue.payouts[0].destination = `Synthetic ${'destinationWithNoPlaceToBreak'.repeat(4)}`;
      state.queue.payouts[4].providerReference = `SYN-${'REFERENCEWITHNOPLACETOBREAK'.repeat(4)}`;
      state.queue.payouts[5].failureReason = `Synthetic ${'reasonWithNoPlaceToBreak'.repeat(5)}`;
      const { context, tab, errors } = await visit(code, 320);
      await fits(tab, `the desk in ${code} at 320`);
      await shoot(tab, `desk-${code}-320`);
      assert.equal(await tab.locator('main [data-apay="desk"]').getAttribute('dir'), null, 'a page in its reader’s language marks no direction of its own');
      assert.equal(await tab.evaluate(() => document.documentElement.dir), code === 'ar' ? 'rtl' : 'ltr');
      await actions(tab, 1).locator('[data-apay-open="pay"]').click();
      await actions(tab, 2).locator('[data-apay-open="fail"]').click();
      await actions(tab, 4).locator('[data-apay-open="cancel"]').click();
      for (const [n, form] of [[1, 'pay'], [2, 'fail'], [4, 'cancel']]) await actions(tab, n).locator(`form[data-apay-form="${form}"]`).waitFor();
      // Submitted with nothing typed: the refusal is drawn under the form, and it fits too.
      await actions(tab, 1).locator('form button[type="submit"]').click();
      await actions(tab, 1).locator('[role="alert"][data-apay-refusal="provider"]').waitFor();
      await fits(tab, `the desk in ${code} at 320 with three forms open`);
      await shoot(tab, `desk-${code}-320-forms`);
      await actions(tab, 1).locator('form input').nth(0).fill(`Synthetic ${'providerWithNoPlaceToBreak'.repeat(3)}`);
      await actions(tab, 1).locator('form input').nth(1).fill('SYN-REF-0320');
      await Promise.all([answered(tab), actions(tab, 1).locator('form button[type="submit"]').click()]);
      await tab.locator('[role="status"][data-apay-done="paid"]').waitFor();
      await actions(tab, 1).waitFor({ state: 'detached' });
      await fits(tab, `the desk in ${code} at 320 with a payment said`);
      await shoot(tab, `desk-${code}-320-paid`);
      assert.deepEqual(errors, [], `the desk in ${code} at 320`);
      await context.close();
    }

    // What finance does, in Arabic at 390.
    {
      state = fresh();
      const { context, tab, errors, sent, direct } = await visit('ar', 390);
      calls.length = 0;
      const UNSURE = 'لا أحد يستطيع أن يقول هل سُجّل ذلك. حمّل الصفحة من جديد وانظر ما تعرضه قبل أن تفعله مرة ثانية.';
      const refusalSays = async (n, code, sentence) => {
        const alert = actions(tab, n).locator(`[role="alert"][data-apay-refusal="${code}"]`);
        await alert.waitFor();
        assert.equal((await alert.textContent()).trim(), sentence);
      };
      const one = actions(tab, 1);
      const submit = one.locator('form button[type="submit"]');
      const press = async () => { await Promise.all([answered(tab), submit.click()]); };
      // Opened: the button says so, and the one that confirms names what will be recorded.
      await one.locator('[data-apay-open="pay"]').click();
      await one.locator('form[data-apay-form="pay"]').waitFor();
      assert.equal(await one.locator('[data-apay-open="pay"]').getAttribute('aria-expanded'), 'true');
      assert.equal((await submit.textContent()).trim(), 'أكّد أنه أُرسل: UGX 100000');
      assert.equal(await submit.locator('bdi[dir="ltr"]').textContent(), 'UGX 100000');
      assert.equal((await one.locator('form .notice.warn').textContent()).trim(), 'هذا يجعل الأرباح مدفوعة ويرسل إلى المعلّم إشعارًا بأن المال أُرسل. لا يمكن التراجع عنه في هذه الصفحة، فلا تسجّله إلا بعد خروج المال.');
      // Nothing typed, then only who sent it: said in Arabic with the two limits filled in, and nothing sent.
      await submit.click();
      await refusalSays(1, 'provider', 'اكتب من أرسلها والمرجع الذي أُرسلت به، كلًّا منهما بما لا يقل عن 2 ولا يزيد على 120 حرفًا. من دونهما لا يمكن التحقق من الدفعة لاحقًا.');
      await one.locator('form input').nth(0).fill(`  ${PROVIDER}  `);
      await submit.click();
      await refusalSays(1, 'provider', 'اكتب من أرسلها والمرجع الذي أُرسلت به، كلًّا منهما بما لا يقل عن 2 ولا يزيد على 120 حرفًا. من دونهما لا يمكن التحقق من الدفعة لاحقًا.');
      assert.deepEqual(sent, [], 'a payment the form refuses was sent');
      await one.locator('form input').nth(1).fill('SYN-REF-0002');

      // Nobody knows: a gateway's page. Said as that, the page is read again, and what was typed is kept.
      await context.route('**/api/admin/payouts', (r) => r.fulfill({ status: 502, contentType: 'text/html', body: GATEWAY }), { times: 1 });
      await press();
      await refusalSays(1, 'unsure', UNSURE);
      assert.equal(await one.locator('form input').nth(1).inputValue(), 'SYN-REF-0002', 'what was typed was lost');
      // An answer in the old shape (a sentence and no name) is nobody knowing too, and its English is not printed.
      await context.route('**/api/admin/payouts', (r) => r.fulfill({ status: 403, contentType: 'application/json', body: JSON.stringify({ ok: false, message: 'SYNTHETIC English sentence' }) }), { times: 1 });
      await press();
      await refusalSays(1, 'unsure', UNSURE);
      // "Done" that does not say what was done is not done.
      await context.route('**/api/admin/payouts', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }), { times: 1 });
      await press();
      await refusalSays(1, 'unsure', UNSURE);
      assert.equal(sent.length, 3);
      assert.equal(asked('complete_instructor_payout').length, 0, 'a request answered by the script reached the database');
      assert.equal(await tab.locator('[data-apay-done]').count(), 0, 'something was said to be done');
      // The database refuses: by its name, in Arabic, with neither its words nor the route's English.
      state.complete = refusal(400, '23514', 'a payout that is already completed cannot be completed');
      await press();
      await refusalSays(1, 'notWaiting', 'ذلك الطلب لم يعد ينتظر، فلم يُسجَّل شيء. حمّل الصفحة من جديد لترى أين وصل.');
      state.complete = refusal(400, 'P0001', DATABASE_SENTENCE);
      await press();
      await refusalSays(1, 'refused', 'لم يُسجَّل ذلك. لم يتغيّر شيء.');
      const shown = await tab.locator('main').textContent();
      assert.ok(!shown.includes('SYNTHETIC') && !shown.includes('already completed') && !shown.includes('could not be'), 'English from the route or the database was printed');
      await fits(tab, 'a refused payment, in Arabic at 390');
      await shoot(tab, 'desk-ar-390-refused');

      // Pressed twice in one instant while the database works: one request. Then the page is read again, the
      // request has left the waiting list, and what was done is still said, above it.
      state.complete = 'ok'; state.delay = 700; sent.length = 0; calls.length = 0;
      await one.locator('form').evaluate((f) => { f.requestSubmit(); f.requestSubmit(); });
      const said = tab.locator('[role="status"][data-apay-done="paid"]');
      await said.waitFor();
      state.delay = 0;
      assert.deepEqual(await said.locator('p').allTextContents(), [
        'Synthetic Teacher 1', 'سُجّل مدفوعًا. الأرباح التي فيه صارت مدفوعة، وأُرسل إشعار إلى المعلّم.', 'المبلغ المسجّل: UGX 100000', 'الأرباح التي فيه: 2',
      ]);
      assert.deepEqual(sent, [{ action: 'complete', payoutId: id(1), provider: `  ${PROVIDER}  `, reference: 'SYN-REF-0002' }], 'pressing twice sent two payments');
      assert.deepEqual(asked('complete_instructor_payout').map((c) => c.payload), [{ p_payout_id: id(1), p_provider: PROVIDER, p_provider_reference: 'SYN-REF-0002' }], 'two payments were recorded');
      await one.waitFor({ state: 'detached' });
      await tab.locator('[data-apay-list="3"]').waitFor();
      await tab.locator('[data-apay-finished="5"]').waitFor();
      assert.equal(await said.count(), 1, 'what was done was lost when the row left');
      assert.equal(await tab.locator('[data-apay-waiting="3"]').count(), 1);

      // It did not go through: a reason is asked for first, then the teacher's own name is said with what was done.
      const two = actions(tab, 2);
      await two.locator('[data-apay-open="fail"]').click();
      const failing = two.locator('form[data-apay-form="fail"]');
      await failing.waitFor();
      assert.equal((await failing.locator('p').textContent()).trim(), 'يقرأ المعلّم هذا. تبقى الأرباح مستحقة، وللمعلّم أن يطلب من جديد.');
      sent.length = 0;
      await failing.locator('button[type="submit"]').click();
      await refusalSays(2, 'reason', 'اكتب ما حدث، بما لا يقل عن 3 ولا يزيد على 500 حرفًا. يقرؤه المعلّم.');
      assert.deepEqual(sent, [], 'a failure with no reason was sent');
      await failing.locator('textarea').fill(REASON);
      await Promise.all([answered(tab), failing.locator('button[type="submit"]').click()]);
      const failed = tab.locator('[role="status"][data-apay-done="failed"]');
      await failed.waitFor();
      assert.deepEqual(await failed.locator('p').allTextContents(), [TEACHER_AR, 'سُجّل أن الدفعة لم تتم. الأرباح ما زالت مستحقة، وأُرسل إلى المعلّم إشعار يذكر السبب.']);
      // One thing is said at a time: the payment before it is no longer claimed.
      assert.equal(await tab.locator('[data-apay-done]').count(), 1);
      await two.waitFor({ state: 'detached' });
      assert.deepEqual(sent, [{ action: 'fail', payoutId: id(2), reason: REASON }]);

      // One being sent cannot be cancelled here; one still waiting can, after being told what cancelling does.
      assert.equal(await actions(tab, 3).locator('[data-apay-open="cancel"]').count(), 0);
      const four = actions(tab, 4);
      assert.equal(await four.locator('[data-apay-open="pay"]').count(), 0, 'a payment of nothing is offered');
      await four.locator('[data-apay-open="cancel"]').click();
      const cancelling = four.locator('form[data-apay-form="cancel"]');
      await cancelling.waitFor();
      assert.equal((await cancelling.locator('p').textContent()).trim(), 'يُرسل إلى المعلّم إشعار بأن المنصة ألغت الطلب. تبقى الأرباح مستحقة، وللمعلّم أن يطلب من جديد.');
      // Opening another closes this one, and pressing the same again closes it: one form to a row.
      await four.locator('[data-apay-open="fail"]').click();
      await four.locator('form[data-apay-form="fail"]').waitFor();
      assert.equal(await four.locator('form').count(), 1);
      await four.locator('[data-apay-open="cancel"]').click();
      await cancelling.waitFor();
      sent.length = 0;
      await Promise.all([answered(tab), cancelling.locator('button[type="submit"]').click()]);
      const cancelled = tab.locator('[role="status"][data-apay-done="cancelled"]');
      await cancelled.waitFor();
      assert.deepEqual(await cancelled.locator('p').allTextContents(), ['Synthetic Teacher 4', 'أُلغي. لم يكن أي مال قد تحرك، والأرباح ما زالت مستحقة، وأُرسل إشعار إلى المعلّم.']);
      await four.waitFor({ state: 'detached' });
      await tab.locator('[data-apay-list="1"]').waitFor();
      assert.deepEqual(sent, [{ action: 'cancel', payoutId: id(4) }]);
      assert.deepEqual(direct, [], 'the browser talked to the database itself');
      assert.deepEqual(errors, []);
      await context.close();
    }

    // The hold, in Persian at 390: the days in Persian digits, read as they are typed.
    {
      state = fresh();
      const { context, tab, errors, sent, direct } = await visit('fa', 390);
      calls.length = 0;
      const form = tab.locator('form[data-apay-form="hold"]');
      const days = form.locator('input.pcon-number');
      const why = form.locator('input[dir="auto"]');
      const refusalSays = async (code, sentence) => {
        const alert = form.locator(`[role="alert"][data-apay-refusal="${code}"]`);
        await alert.waitFor();
        assert.equal((await alert.textContent()).trim(), sentence);
      };
      assert.equal(await days.inputValue(), '۱۴');
      // Not a number, a number with a fraction, one too large, and nothing: each refused here, with nothing sent and nothing rounded.
      for (const typed of ['SYNTHETIC', '۲۱٫۵', '21.5', '۳۶۶', '-1', '']) {
        await days.fill(typed);
        await why.fill('Synthetic reason for the hold');
        await form.locator('button[type="submit"]').click();
        await refusalSays('days', 'نگه‌داشت عددی صحیح از روزهاست، از ۰ تا ۳۶۵.');
        assert.deepEqual(sent, [], `"${typed}" days were sent`);
      }
      // A number and no reason.
      await days.fill('۲۱'); await why.fill('   ');
      await form.locator('button[type="submit"]').click();
      await refusalSays('why', 'بنویسید چرا نگه‌داشت تغییر می‌کند، با حداکثر ۵۰۰ نویسه. در سابقهٔ ممیزی نگه داشته می‌شود.');
      assert.deepEqual(sent, []);
      // Saved at some other number than was asked: nobody knows what the hold is, and nothing claims it was saved.
      await why.fill('  Synthetic reason for the hold  ');
      state.policy = 20;
      await Promise.all([answered(tab), form.locator('button[type="submit"]').click()]);
      await refusalSays('unsure', 'هیچ‌کس نمی‌تواند بگوید آن ثبت شد یا نه. پیش از آنکه بار دوم انجامش دهید، صفحه را دوباره بار کنید و ببینید چه نشان می‌دهد.');
      assert.equal(await form.locator('[data-apay-done]').count(), 0);
      // Pressed twice while the database works: one request, with the days as a number; said in Persian digits.
      state.policy = 'ok'; state.delay = 700; sent.length = 0; calls.length = 0;
      await form.evaluate((f) => { f.requestSubmit(); f.requestSubmit(); });
      const saved = form.locator('[role="status"][data-apay-done="policy"]');
      await saved.waitFor();
      state.delay = 0;
      assert.equal((await saved.textContent()).trim(), 'ذخیره شد. روزهای انتظار هر درآمد از این پس: ۲۱');
      assert.deepEqual(sent, [{ action: 'policy', holdDays: 21, reason: '  Synthetic reason for the hold  ' }], 'pressing twice sent two changes');
      assert.deepEqual(asked('set_payout_policy').map((c) => c.payload), [{ p_hold_days: 21, p_reason: 'Synthetic reason for the hold' }]);
      // The page is read again and says the new hold everywhere; the reason is not kept for the next change.
      await tab.locator('[data-apay-hold-now="21"]').waitFor();
      assert.equal((await tab.locator('[data-apay-hold="21"]').textContent()).trim(), 'روزهای انتظار هر درآمد: ۲۱');
      assert.equal(await days.inputValue(), '۲۱');
      assert.equal(await why.inputValue(), '');
      assert.equal(await saved.count(), 1, 'what was saved was lost when the page was read again');
      // Arabic-Indic digits and ordinary ones are read as well.
      for (const [typed, number] of [['٣٠', 30], ['0', 0]]) {
        sent.length = 0;
        await days.fill(typed); await why.fill('Synthetic reason for the hold');
        await Promise.all([answered(tab), form.locator('button[type="submit"]').click()]);
        await tab.locator(`[data-apay-hold-now="${number}"]`).waitFor();
        assert.equal(sent[0].holdDays, number);
      }
      assert.equal((await saved.textContent()).trim(), 'ذخیره شد. روزهای انتظار هر درآمد از این پس: ۰');
      await fits(tab, 'the hold saved, in Persian at 390');
      await shoot(tab, 'desk-fa-390-hold');
      assert.deepEqual(direct, [], 'the browser talked to the database itself');
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log('Payout desk in a browser: at 320 in Arabic and English nothing wider than the page, with names, a destination, a reference and a reason that have no place to break, with three forms open and a refusal under one, and with a payment said; in Arabic at 390 a payment with nothing typed refused in Arabic with nothing sent, a gateway’s page, an answer with no name and "done" that does not say what was done all nobody knowing with what was typed kept, the database’s refusals by name with none of its words; pressed twice in one instant, one payment, and what was done still said after the request left the list; a failure asks for its reason first; one being sent cannot be cancelled and one owed nothing cannot be paid; the hold in Persian digits: six things that are not a number of days refused with nothing sent, a hold saved at another number nobody knowing, pressed twice one change, Persian, Arabic-Indic and ordinary digits all read; nothing in the browser asked the database itself.');
  } else {
    console.log('Payout desk in a browser: NOT RUN (RESPONSIVE_PLAYWRIGHT and RESPONSIVE_CHROME are not set). Nothing above pressed a button.');
  }
  console.log('Payout desk HTTP smoke passed. Not real Auth, RLS or the database’s own rules; every teacher, amount, destination, provider, reference and answer in it is invented, no money moved, and no speaker of any language but English has read a sentence of it.');
} catch (e) { console.error(seen.logs.slice(-4000)); throw e; }
finally {
  if (browser) await browser.close();
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
