// Real Next /teach/earnings and /teach/payouts pages and the /api/teach/payouts
// route against an entirely synthetic loopback Auth/REST API. This is not
// evidence about hosted Supabase, JWT validation, RLS, or the rules inside
// my_earnings(), my_payout_options(), my_payouts(), request_instructor_payout()
// or cancel_instructor_payout(): the stand-in answers whatever it is asked,
// and refuses only when this script tells it to. No real teacher, sale,
// account number or payout is in it; every figure here is invented, and no
// money moves anywhere.
//
// What it does show: the two pages in English, in Arabic, in Persian digits
// and dates, and in English for a language held for review; that nothing on a
// translated page is English but an amount, a currency code and what somebody
// typed; what each page says when the database could not be read, and that it
// is a page and not the one that says the site broke; that no rate, no figure
// and no form is drawn from an answer that did not hold it; and what the
// route answers to each refusal the two functions raise, by name, with none
// of the database's words in the reply.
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
const PAYOUT = 'c0000000-0000-4000-8000-000000000001';
const NEW_PAYOUT = 'c0000000-0000-4000-8000-0000000000aa';
const DESTINATION = 'محفظة اصطناعية 0772 000 000';
const REASON = 'Synthetic reason: the number was not registered.';
const TITLE_AR = 'مقدمة اصطناعية في التجويد';

const entry = (n, more = {}) => ({
  id: `e0000000-0000-4000-8000-${String(n).padStart(12, '0')}`, accruedAt: '2026-11-02T08:00:00+00:00', currency: 'UGX',
  grossMinor: '100000', sharePercent: 50, netMinor: '50000', status: 'accrued', courseTitle: 'Synthetic Tajweed for beginners', ...more,
});
const STATEMENT = {
  payoutsEnabled: false,
  sharePercent: 62.5,
  byCurrency: [
    { currency: 'UGX', entries: 3, owedMinor: '150000', grossMinor: '300000', paidMinor: '50000', reversedMinor: '25000' },
    { currency: 'USD', entries: 1, owedMinor: '999', grossMinor: '1999', paidMinor: '0', reversedMinor: '0' },
  ],
  entries: [
    entry(1),
    entry(2, { courseTitle: TITLE_AR, status: 'reversed' }),
    entry(3, { currency: 'USD', grossMinor: '1999', netMinor: '999', status: 'paid', courseTitle: null }),
    // A state this page has no word for, and a date that is not one.
    entry(4, { status: 'SYNTHETIC_STATE', accruedAt: 'SYNTHETIC-DATE', sharePercent: null }),
  ],
};
const OPTIONS = {
  payoutsEnabled: false,
  holdDays: 14,
  currencies: [
    { currency: 'UGX', eligibleMinor: '100000', eligibleEntries: 2, heldMinor: '50000', heldEntries: 1, nextEligibleAt: '2026-12-10T00:00:00+00:00', openPayout: null },
    { currency: 'USD', eligibleMinor: '999', eligibleEntries: 1, heldMinor: '0', heldEntries: 0, nextEligibleAt: null, openPayout: null },
  ],
};
const payout = (n, status, more = {}) => ({
  id: `c0000000-0000-4000-8000-${String(n).padStart(12, '0')}`, amountMinor: '100000', currency: 'UGX', status,
  requestedAt: '2026-11-20T09:00:00+00:00', completedAt: null, cancelledAt: null, failureReason: null, destination: DESTINATION,
  provider: null, providerReference: null, itemCount: 2, ...more,
});
const PAYOUTS = [
  payout(1, 'scheduled'),
  payout(2, 'processing'),
  payout(3, 'completed', { completedAt: '2026-11-25T10:00:00+00:00', provider: 'manual', providerReference: 'SYN-REF-0001', currency: 'USD', amountMinor: '1999' }),
  payout(4, 'failed', { failureReason: REASON }),
  payout(5, 'cancelled', { cancelledAt: '2026-11-21T10:00:00+00:00' }),
  payout(6, 'SYNTHETIC_STATE'),
];

const fresh = () => ({
  roles: new Set(['instructor']),
  // What each read answers: a value, 'gateway', or [status, body].
  earnings: structuredClone(STATEMENT),
  options: structuredClone(OPTIONS),
  payouts: structuredClone(PAYOUTS),
  // What asking and cancelling answer: 'ok', 'gateway', 'empty', or [status, body].
  request: 'ok',
  cancel: 'ok',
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
  if (path === '/rest/v1/rpc/has_role') return send(state.roles.has(payload?.p_role_code));
  if (path === '/rest/v1/rpc/notification_badge') return send(0);
  if (path === '/rest/v1/rpc/my_earnings') return answer(state.earnings);
  if (path === '/rest/v1/rpc/my_payout_options') return answer(state.options);
  if (path === '/rest/v1/rpc/my_payouts') return answer(state.payouts);
  if (path === '/rest/v1/rpc/request_instructor_payout') {
    if (state.request === 'ok') {
      // What the database does: the request is written, and the currency now has one waiting.
      const option = state.options.currencies.find((c) => c.currency === payload.p_currency);
      if (option) option.openPayout = { id: NEW_PAYOUT, amountMinor: option.eligibleMinor, requestedAt: '2026-11-30T09:00:00+00:00', destination: payload.p_destination };
      state.payouts = [{ ...payout(170, 'scheduled'), id: NEW_PAYOUT, currency: payload.p_currency, destination: payload.p_destination, requestedAt: '2026-11-30T09:00:00+00:00' }, ...state.payouts];
    }
    return answer(state.request, NEW_PAYOUT);
  }
  if (path === '/rest/v1/rpc/cancel_instructor_payout') {
    if (state.cancel === 'ok') {
      const row = state.payouts.find((p) => p.id === payload.p_payout_id);
      if (row) { row.status = 'cancelled'; row.cancelledAt = '2026-11-30T10:00:00+00:00'; }
    }
    return answer(state.cancel, { id: payload.p_payout_id, status: 'cancelled' });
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
// English a translated page must not hold. A course's title and a reason begin "Synthetic" and are cut out above.
const ENGLISH_ONLY = ['Teaching', 'Back to', 'earned', 'Earned', 'Paid', 'paid', 'Sale', 'sale', 'Your share', 'To you', 'Ready to', 'Reversed', 'reversed', 'refund', 'Currencies', 'rate', 'Getting', 'Ask to', 'request', 'Request', 'Requested', 'Cancel', 'Waiting', 'Being sent', 'Did not', 'finance', 'Finance', 'statement', 'Nothing', 'nothing', 'Days', 'Still', 'payout', 'Payout', 'Currency', 'Where should', 'I understand', 'state this page', 'could not', 'Reload', 'Apply', 'the', 'and'];
const noEnglish = (html, what) => {
  const text = words(html);
  for (const word of ENGLISH_ONLY) assert.ok(!new RegExp(`(^|[^A-Za-z])${word}([^A-Za-z]|$)`).test(text), `${what} says "${word}" in English\n${text.replace(/\s+/g, ' ').slice(0, 6000)}`);
};
// Nothing of the database's, and nothing JavaScript makes of a value that is not there.
const clean = (html, what) => lacks(html, ['SYNTHETIC-DATABASE', 'SYNTHETIC_STATE', 'SYNTHETIC-DATE', 'undefined', 'NaN', 'Invalid Date', '[object', 'null', 'tmon.', 'Something went wrong'], what);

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
    const response = await fetch(`${origin}/api/teach/payouts`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(120000) });
    const text = await response.text();
    let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
    return { status: response.status, json, text };
  };

  // ------------------------------------------------------------ signed out
  for (const path of ['/teach/earnings', '/teach/payouts']) {
    calls.length = 0;
    const away = await request(path, { 'accept-language': 'en' });
    assert.equal(away.status, 307, path);
    assert.equal(away.headers.get('location'), `/sign-in?next=${path}`);
    assert.equal(calls.filter((c) => /my_earnings|my_payout|has_role/.test(c.path)).length, 0, `${path} asked the database for somebody signed out`);
  }

  // ------------------------------------------------------------- earnings
  {
    state = fresh();
    const en = await page('/teach/earnings');
    clean(en, 'earnings in English');
    has(en, [
      'data-tmon="earnings"',
      '<p class="eyebrow"><a href="/teach">Teaching</a></p><h1>What you have earned</h1>',
      'Every paid sale of a course of yours records your share at the rate in force that day.',
      '<p class="muted" data-tmon-rate="true">The rate today: <bdi>62.5%</bdi></p>',
      '<div class="notice warn" data-tmon-state="off"><p><strong>Nothing has been paid out yet, and this page cannot pay you.</strong></p>',
      '<section class="card pcon-panel" data-tmon-total="UGX"><h2 class="tmon-code"><bdi dir="ltr">UGX</bdi></h2><p class="tmon-figure">Earned and not reversed: <bdi dir="ltr">UGX 150000</bdi></p>',
      '<li>Sales counted: 3</li><li>The course sales it came from: <bdi dir="ltr">UGX 300000</bdi></li><li>Reversed by refunds: <bdi dir="ltr">UGX 25000</bdi></li><li>Paid to you: <bdi dir="ltr">UGX 50000</bdi></li>',
      // Nothing reversed and nothing paid in dollars: neither line is drawn as a nought.
      '<p class="tmon-figure">Earned and not reversed: <bdi dir="ltr">USD 9.99</bdi></p><ul class="muted tmon-facts"><li>Sales counted: 1</li><li>The course sales it came from: <bdi dir="ltr">USD 19.99</bdi></li></ul>',
      'Currencies are never added together.',
      'data-tmon-entries="4"',
      '<li data-tmon-entry="accrued"><p><strong dir="auto">Synthetic Tajweed for beginners</strong></p>',
      'Sale: <bdi dir="ltr">UGX 100000</bdi></span><span>Your share: <bdi>50%</bdi></span>',
      '<strong>To you: <bdi dir="ltr">UGX 50000</bdi></strong><span class="badge neutral">Earned</span>',
      `<li data-tmon-entry="reversed"><p><strong dir="auto">${TITLE_AR}</strong></p>`,
      '<span class="badge warn">Reversed by a refund</span>',
      // A sale whose course has no title is still a sale.
      '<li data-tmon-entry="paid"><p><strong dir="auto">A course sale</strong></p>',
      '<span class="badge neutral">Paid</span>',
      // A state with no word, a date that is not a date, and no rate on the entry: said, left out, left out.
      '<li data-tmon-entry="other">',
      '<span class="badge neutral">A state this page has no word for</span>',
      '<a href="/teach/payouts">Ask to be paid</a>',
      '<a href="/teach">Back to teaching</a>',
    ], 'earnings in English');
    // The one place the word is said, it is said not to be one.
    assert.equal(en.split(/balance/i).length - 1, 1, 'the statement is called a balance');
    has(en, ['so there is no balance to withdraw.'], 'earnings in English');
    lacks(en, ['data-tmon-latest', '/admin/', 'USD 0', 'lang="en"'], 'earnings in English');
    assert.equal(en.split('data-tmon-entry=').length - 1, 4);
    assert.equal(en.split('Your share:').length - 1, 3, 'an entry with no rate was given one');
    assert.deepEqual(asked('my_earnings').at(-1).payload, { p_limit: 50 });

    const ar = await page('/teach/earnings', 'ar');
    clean(ar, 'earnings in Arabic');
    noEnglish(ar, 'earnings in Arabic');
    has(ar, [
      '<p class="eyebrow"><a href="/teach">التدريس</a></p><h1>ما كسبته</h1>',
      // (The sign is written with the marks that keep it on the right side of its number.)
      '<p class="muted" data-tmon-rate="true">النسبة اليوم: <bdi>62.5',
      '<strong>لم يُدفع شيء بعد، وهذه الصفحة لا تستطيع أن تدفع لك.</strong>',
      // An amount is a code and a number, read left to right inside a line that reads the other way.
      '<p class="tmon-figure">المكتسب الذي لم يُعكس: <bdi dir="ltr">UGX 150000</bdi></p>',
      '<li>عمليات البيع المحسوبة: 3</li>',
      'ما عكسته عمليات الاسترداد: <bdi dir="ltr">UGX 25000</bdi>',
      'العملات لا تُجمع معًا أبدًا.',
      '<strong dir="auto">Synthetic Tajweed for beginners</strong>',
      '<span class="badge warn">عكسه استرداد</span>',
      '<span class="badge neutral">حالة لا تعرف هذه الصفحة لها اسمًا</span>',
      '<a href="/teach/payouts">اطلب استلام مستحقاتك</a>',
      '<a href="/teach">العودة إلى التدريس</a>',
    ], 'earnings in Arabic');

    // Persian: counts, the rate and the days in Persian digits; an amount stays as it is written everywhere.
    const fa = await page('/teach/earnings', 'fa');
    clean(fa, 'earnings in Persian');
    noEnglish(fa, 'earnings in Persian');
    has(fa, [
      '<h1>آنچه به دست آورده‌اید</h1>',
      'نرخ امروز: <bdi>۶۲٫۵٪</bdi>',
      '<li>فروش‌های شمرده‌شده: ۳</li>',
      'به‌دست‌آمده و برگشت‌نخورده: <bdi dir="ltr">UGX 150000</bdi>',
      'سهم شما: <bdi>۵۰٪</bdi>',
    ], 'earnings in Persian');
    const outside = words(fa);
    assert.ok(!/[0-9]/.test(outside), `earnings in Persian has a Latin digit outside an amount\n${outside.replace(/\s+/g, ' ').slice(0, 4000)}`);
    assert.ok(/[۰-۹]{4}/.test(outside), 'earnings in Persian shows no day in Persian digits');

    // A language held for review reads the page in English, and the page says which language that is.
    const held = await page('/teach/earnings', 'ha');
    has(held, ['class="container section pcon-page tmon-page" lang="en" dir="ltr" data-tmon="earnings"', '<h1>What you have earned</h1>'], 'earnings held for review');

    // Fifty entries is where the list stops: the page says these are the latest, in the reader's digits.
    state = fresh(); state.earnings.entries = Array.from({ length: 50 }, (_, i) => entry(i + 10));
    has(await page('/teach/earnings'), ['<p class="muted" data-tmon-latest="true">Only the latest are listed here: 50</p>', 'data-tmon-entries="50"'], 'fifty entries');
    has(await page('/teach/earnings', 'fa'), ['data-tmon-latest="true">اینجا فقط تازه‌ترین‌ها فهرست شده‌اند: ۵۰</p>'], 'fifty entries in Persian');

    // Nothing said the rate, or whether payouts are on: no rate is printed and nothing claims they are off.
    state = fresh(); delete state.earnings.sharePercent; delete state.earnings.payoutsEnabled;
    const silent = await page('/teach/earnings');
    lacks(silent, ['data-tmon-rate', 'The rate today', '50%</bdi></p><div', 'data-tmon-state="off"'], 'a statement that names no rate');
    has(silent, ['data-tmon-total="UGX"'], 'a statement that names no rate');

    // Nothing sold yet.
    state = fresh(); state.earnings = { payoutsEnabled: false, sharePercent: 50, byCurrency: [], entries: [] };
    const none = await page('/teach/earnings');
    has(none, ['<p class="muted" data-tmon-state="none">No sale has been recorded yet.</p>', 'data-tmon="earnings"'], 'no sales');
    lacks(none, ['data-tmon-total', 'data-tmon-entries'], 'no sales');

    // Unread, three ways: a gateway's page, a refusal, an answer in no shape this page reads. Each is a page that
    // says so in the reader's words, with no figure on it, and never the page that says the site broke.
    for (const [what, answer] of [
      ['a gateway', 'gateway'],
      ['a refusal', refusal(403, '42501', DATABASE_SENTENCE)],
      ['an answer that is not a statement', { rows: 3 }],
      ['a total with a figure missing', { ...STATEMENT, byCurrency: [{ ...STATEMENT.byCurrency[0], owedMinor: null }] }],
      ['an amount that is not a whole number', { ...STATEMENT, entries: [entry(1, { netMinor: '50000.5' })] }],
    ]) {
      state = fresh(); state.earnings = answer;
      const unread = await page('/teach/earnings', 'ar');
      clean(unread, `earnings with ${what}`);
      noEnglish(unread, `earnings with ${what}`);
      has(unread, ['<div class="notice error" role="alert" data-tmon-state="unread">تعذّرت الآن قراءة ما كسبته، فلم يُعرض أي رقم. لم يتغيّر شيء. حمّل الصفحة من جديد.</div>'], `earnings with ${what}`);
      lacks(unread, ['data-tmon-total', 'data-tmon-entries', 'data-tmon-rate', 'UGX', 'data-tmon="not-teacher"'], `earnings with ${what}`);
    }
    assert.ok(seen.logs.includes('teacher earnings: the statement could not be read'), 'an unread statement was not logged');
    assert.ok(seen.logs.includes('teacher earnings: the statement was answered in a shape this page does not read'), 'a misshapen statement was not logged');

    // Not a teacher, and nothing was ever earned: told how teaching starts, in the reader's language.
    state = fresh(); state.roles = new Set(); state.earnings = { payoutsEnabled: false, sharePercent: 50, byCurrency: [], entries: [] };
    const stranger = await page('/teach/earnings');
    has(stranger, ['data-tmon="not-teacher"', '<p class="notice warn">Nothing has been recorded as earned by you, and you do not teach here. Somebody who wants to teach applies first.</p>', '<a class="btn" href="/teach/apply">Apply to teach</a>'], 'somebody who does not teach');
    const strangerAr = await page('/teach/earnings', 'ar');
    noEnglish(strangerAr, 'somebody who does not teach, in Arabic');
    has(strangerAr, ['لم يُسجَّل لك أي ربح، وأنت لا تدرّس هنا. من يريد التدريس يتقدّم بطلب أولًا.', 'href="/teach/apply">التقدّم للتدريس</a>'], 'somebody who does not teach, in Arabic');
    // Somebody who no longer teaches is still owed what was earned: the statement is theirs.
    state = fresh(); state.roles = new Set();
    has(await page('/teach/earnings'), ['data-tmon="earnings"', 'data-tmon-total="UGX"'], 'somebody who has stopped teaching');
    // And somebody whose statement could not be read is not told they do not teach.
    state = fresh(); state.roles = new Set(); state.earnings = 'gateway';
    has(await page('/teach/earnings'), ['data-tmon="earnings"', 'data-tmon-state="unread"'], 'no role and no statement');
    console.log('Teacher earnings: signed out sent to sign in with nothing asked; the statement in English, Arabic and Persian (digits, rate and days Persian, amounts as written everywhere) and in English for a held language; a line of nought not drawn; a state with no word said so; fifty entries said to be the latest; no rate printed when none was answered; nothing sold; five ways of unread, each a page in Arabic with no figure; somebody who does not teach, who has stopped teaching, and whose statement was unread.');
  }

  // -------------------------------------------------------------- payouts
  {
    state = fresh();
    const off = await page('/teach/payouts');
    clean(off, 'payouts in English, off');
    has(off, [
      'data-tmon="payouts"',
      '<p class="eyebrow"><a href="/teach">Teaching</a></p><h1>Getting paid</h1>',
      '<p class="muted" data-tmon-hold="true">Days an earning waits: 14</p>',
      '<div class="notice warn" data-tmon-state="off"><p><strong>No money has ever been sent from this platform, and this page cannot send any.</strong></p>',
      '<section class="card pcon-panel" data-tmon-currency="UGX"><h3 class="tmon-code"><bdi dir="ltr">UGX</bdi></h3><p class="tmon-figure">Can be requested now: <bdi dir="ltr">UGX 100000</bdi></p>',
      '<li>Earnings out of the refund hold: 2</li><li>Still inside the refund hold: <bdi dir="ltr">UGX 50000</bdi></li><li>Earnings still held: 1</li><li>The next one leaves the hold on: <bdi>',
      // Nothing held in dollars: no line says nought is held.
      '<p class="tmon-figure">Can be requested now: <bdi dir="ltr">USD 9.99</bdi></p><ul class="muted tmon-facts"><li>Earnings out of the refund hold: 1</li></ul>',
      '<div class="tmon-form" data-tmon-form="off"><div class="notice warn"><p><strong>Requesting a payout is switched off.</strong></p><p>Until payouts are switched on, a form here would only collect promises, so there is none.</p></div></div>',
      '<h2 class="tmon-head">Your requests</h2>',
      'data-tmon-requests="6"',
      '<li data-tmon-request="scheduled"><p class="panel-facts"><strong><bdi dir="ltr">UGX 100000</bdi></strong><span class="badge neutral">Waiting for finance</span></p>',
      `<li>Earnings in it: 2</li><li>To be sent to: <bdi>${DESTINATION}</bdi></li>`,
      `<div class="pcon-act" data-tmon-cancel="${PAYOUT}"><button class="btn tiny ghost" type="button">Cancel the request</button></div>`,
      '<li data-tmon-request="processing">', '<span class="badge neutral">Being sent</span>',
      '<li data-tmon-request="completed"><p class="panel-facts"><strong><bdi dir="ltr">USD 19.99</bdi></strong><span class="badge ok">Paid</span></p>',
      'Sent under the reference: <bdi dir="ltr">SYN-REF-0001</bdi></li><li>Paid on: <bdi>',
      '<li data-tmon-request="failed">', '<span class="badge warn">Did not go through</span>',
      `<li data-tmon-why="true">What finance wrote: <bdi>${REASON}</bdi></li>`,
      '<li data-tmon-request="cancelled">', '<span class="badge neutral">Cancelled</span>', 'Cancelled on: <bdi>',
      '<li data-tmon-request="other">', '<span class="badge neutral">A state this page has no word for</span>',
      '<a href="/teach/earnings">The earnings statement</a>',
    ], 'payouts in English, off');
    lacks(off, ['<form', '<select', '/admin/payouts', 'data-tmon-form="open"', 'data-tmon-latest', 'USD 0', 'data-tmon-open'], 'payouts in English, off');
    // Only a request finance has not taken up can be cancelled from here.
    assert.equal(off.split('data-tmon-cancel=').length - 1, 1);
    assert.deepEqual(asked('my_payouts').at(-1).payload, { p_limit: 20 });

    // Switched on: the form, with each currency that has something out of its hold and nothing waiting.
    state = fresh(); state.options.payoutsEnabled = true;
    const on = await page('/teach/payouts');
    clean(on, 'payouts in English, on');
    has(on, [
      'data-tmon-form="open"', '<h2 class="tmon-head">Ask to be paid</h2>',
      '<option value="UGX" selected="">UGX 100000</option><option value="USD">USD 9.99</option>',
      'The amount is an estimate.',
      'Where should the money go?</label><textarea', 'rows="2" maxLength="300" dir="auto"',
      'I understand that declaring this income is my own responsibility in the country where I live, and that the platform is not withholding tax for me.',
      '<button class="btn" type="submit">Request a payout</button>',
    ], 'payouts in English, on');
    lacks(on, ['data-tmon-state="off"', 'data-tmon-form="off"', 'checked=""'], 'payouts in English, on');

    // One waiting in shillings: said in its panel, and the form no longer offers shillings.
    state = fresh(); state.options.payoutsEnabled = true;
    state.options.currencies[0].openPayout = { id: PAYOUT, amountMinor: '100000', requestedAt: '2026-11-20T09:00:00+00:00' };
    const waiting = await page('/teach/payouts');
    has(waiting, ['<li data-tmon-open="true"><strong>Already requested, and waiting: <bdi dir="ltr">UGX 100000</bdi></strong></li><li>Asked on: <bdi>', '<option value="USD" selected="">USD 9.99</option>'], 'one waiting');
    lacks(waiting, ['<option value="UGX"'], 'one waiting');
    // Both waiting, or nothing out of its hold: no form, and the reason.
    state.options.currencies[1].eligibleEntries = 0; state.options.currencies[1].eligibleMinor = '0';
    const nothing = await page('/teach/payouts');
    has(nothing, ['<div class="tmon-form" data-tmon-form="nothing"><p class="muted">Nothing can be requested right now.</p></div>'], 'nothing to ask for');
    lacks(nothing, ['<form', '<select'], 'nothing to ask for');

    // Arabic, switched on.
    state = fresh(); state.options.payoutsEnabled = true;
    const ar = await page('/teach/payouts', 'ar');
    clean(ar, 'payouts in Arabic');
    noEnglish(ar.replace(/<option[^>]*>[^<]*<\/option>/g, ''), 'payouts in Arabic');
    has(ar, [
      '<h1>استلام مستحقاتك</h1>',
      'data-tmon-hold="true">أيام انتظار الربح: 14</p>',
      'يمكن طلبه الآن: <bdi dir="ltr">UGX 100000</bdi>',
      '<h2 class="tmon-head">اطلب استلام مستحقاتك</h2>',
      'إلى أين يذهب المال؟</label>',
      'أفهم أن التصريح بهذا الدخل مسؤوليتي أنا في البلد الذي أعيش فيه، وأن المنصة لا تقتطع الضريبة عني.',
      '<button class="btn" type="submit">اطلب الدفع</button>',
      '<span class="badge neutral">ينتظر المالية</span>',
      `يُرسل إلى: <bdi>${DESTINATION}</bdi>`,
      'أُرسل بالمرجع: <bdi dir="ltr">SYN-REF-0001</bdi>',
      `ما كتبته المالية: <bdi>${REASON}</bdi>`,
      '<button class="btn tiny ghost" type="button">ألغِ الطلب</button>',
      '<span class="badge warn">لم يتم</span>',
    ], 'payouts in Arabic');
    // Persian digits for every count and day; the amounts and the reference as written.
    const fa = await page('/teach/payouts', 'fa');
    clean(fa, 'payouts in Persian');
    has(fa, ['data-tmon-hold="true">روزهای انتظار هر درآمد: ۱۴</p>', '<li>درآمدهای درون آن: ۲</li>'], 'payouts in Persian');
    const outside = words(fa.replace(/<option[^>]*>[^<]*<\/option>/g, ''));
    assert.ok(!/[0-9]/.test(outside), `payouts in Persian has a Latin digit outside an amount\n${outside.replace(/\s+/g, ' ').slice(0, 4000)}`);
    const held = await page('/teach/payouts', 'ha');
    has(held, ['class="container section pcon-page tmon-page" lang="en" dir="ltr" data-tmon="payouts"', '<h1>Getting paid</h1>'], 'payouts held for review');

    // What can be asked for is unread: no figure and no form, and the requests are still listed.
    for (const [what, answer] of [['a gateway', 'gateway'], ['a refusal', refusal(403, '42501', DATABASE_SENTENCE)], ['an answer that does not say whether payouts are on', { currencies: [] }], ['a waiting request with no amount', { ...OPTIONS, payoutsEnabled: true, currencies: [{ ...OPTIONS.currencies[0], openPayout: { id: PAYOUT } }] }]]) {
      state = fresh(); state.options = answer;
      const unread = await page('/teach/payouts', 'ar');
      clean(unread, `options with ${what}`);
      has(unread, ['<div class="notice error" role="alert" data-tmon-state="options-unread">تعذّرت الآن قراءة ما يمكن طلبه، فلم يُعرض أي رقم ولا يمكن طلب شيء. لم يتغيّر شيء. حمّل الصفحة من جديد.</div>', 'data-tmon-requests="6"', `data-tmon-cancel="${PAYOUT}"`], `options with ${what}`);
      lacks(unread, ['data-tmon-form', '<form', 'data-tmon-currency', 'data-tmon-hold', 'data-tmon-state="off"'], `options with ${what}`);
    }
    // The requests are unread: said so, and the form is still there.
    for (const [what, answer] of [['a gateway', 'gateway'], ['an answer that is not a list', { rows: [] }], ['a request whose id is not an id', [{ ...PAYOUTS[0], id: 'SYNTHETIC-ID' }]]]) {
      state = fresh(); state.options.payoutsEnabled = true; state.payouts = answer;
      const unread = await page('/teach/payouts', 'ar');
      clean(unread, `requests with ${what}`);
      has(unread, ['<div class="notice error" role="alert" data-tmon-state="requests-unread">تعذّرت الآن قراءة طلباتك، فلم يُعرض أي منها. حمّل الصفحة من جديد.</div>', 'data-tmon-form="open"', 'data-tmon-currency="UGX"'], `requests with ${what}`);
      lacks(unread, ['data-tmon-requests', 'data-tmon-cancel', 'SYNTHETIC-ID'], `requests with ${what}`);
    }
    assert.ok(seen.logs.includes('teacher payouts: what can be requested could not be read'), 'unread options were not logged');
    assert.ok(seen.logs.includes('teacher payouts: the requests could not be read'), 'unread requests were not logged');

    // Twenty requests is where the list stops.
    state = fresh(); state.payouts = Array.from({ length: 20 }, (_, i) => payout(i + 20, 'cancelled'));
    has(await page('/teach/payouts'), ['<p class="muted" data-tmon-latest="true">Only the latest are listed here: 20</p>', 'data-tmon-requests="20"'], 'twenty requests');
    // Nothing earned and nothing asked for.
    state = fresh(); state.options = { payoutsEnabled: false, holdDays: 14, currencies: [] }; state.payouts = [];
    has(await page('/teach/payouts'), ['<p class="muted" data-tmon-state="none">No earning has been recorded yet.</p>', '<p class="muted" data-tmon-requests="0">No payout has been requested yet.</p>', 'data-tmon="payouts"'], 'nothing earned');
    // The same, for somebody who does not teach.
    state.roles = new Set();
    has(await page('/teach/payouts', 'ar'), ['data-tmon="not-teacher"', 'لم يُسجَّل لك أي ربح، وأنت لا تدرّس هنا.', 'href="/teach/apply"'], 'payouts for somebody who does not teach');
    // Somebody who has stopped teaching still sees what was asked for; and nobody is told they do not teach by an unread answer.
    state = fresh(); state.roles = new Set();
    has(await page('/teach/payouts'), ['data-tmon="payouts"', 'data-tmon-requests="6"'], 'payouts for somebody who has stopped teaching');
    state = fresh(); state.roles = new Set(); state.options = 'gateway'; state.payouts = [];
    has(await page('/teach/payouts'), ['data-tmon="payouts"', 'data-tmon-state="options-unread"'], 'no role and unread options');
    console.log('Teacher payouts: off (no form, the reason), on (the form, each currency with its amount), one waiting (said, and not offered again), nothing to ask for; Arabic and Persian with nothing English but what was typed and what is an amount or a reference; held language in English; what can be asked for unread four ways (no form, requests kept) and the requests unread three ways (form kept); twenty said to be the latest; nothing earned; somebody who does not teach, has stopped teaching, or could not be read.');
  }

  // ---------------------------------------------------------------- route
  {
    const ask = { action: 'request', currency: 'UGX', destination: DESTINATION, acknowledgeTax: true };
    const named = (reply, status, code, what) => {
      assert.equal(reply.status, status, `${what}: ${reply.text}`);
      assert.deepEqual(Object.keys(reply.json).sort(), ['code', 'message', 'ok'], what);
      assert.equal(reply.json.ok, false, what);
      assert.equal(reply.json.code, code, what);
      // The sentence beside the name is the route's own English and never the database's.
      assert.ok(!reply.text.includes('SYNTHETIC') && !/payout_|instructor_|relation|constraint/.test(reply.text), `${what}: the reply holds the database's words: ${reply.text}`);
    };

    // Signed out: refused by name, and the database is not asked to write anything.
    state = fresh(); calls.length = 0;
    named(await send(ask, {}), 401, 'signedOut', 'signed out');
    assert.equal(asked('request_instructor_payout').length, 0);
    // Not JSON, and an action nobody has.
    named(await send('{not json'), 400, 'refused', 'not JSON');
    named(await send({ action: 'pay_me_now', currency: 'UGX' }), 400, 'refused', 'an unknown action');
    named(await send([ask]), 400, 'refused', 'a list');
    assert.equal(calls.filter((c) => /instructor_payout/.test(c.path)).length, 0);

    // What a person can put right is said before the database is asked.
    named(await send({ ...ask, currency: 'shillings' }), 422, 'currency', 'no currency');
    named(await send({ ...ask, destination: ' x ' }), 422, 'destination', 'a destination of one letter');
    named(await send({ ...ask, destination: 'x'.repeat(301) }), 422, 'destination', 'a destination too long');
    named(await send({ ...ask, acknowledgeTax: 'true' }), 422, 'acknowledge', 'agreement that is not the tick');
    named(await send({ action: 'request', currency: 'UGX', destination: DESTINATION }), 422, 'acknowledge', 'no agreement');
    assert.equal(asked('request_instructor_payout').length, 0, 'the database was asked for a request the form would have refused');

    // Done: the name of what was done, and nothing else. The amount is never the teacher's to send.
    const done = await send({ ...ask, currency: ' ugx ', amountMinor: '99999999', destination: `  ${DESTINATION}  ` });
    assert.equal(done.status, 200, done.text);
    assert.deepEqual(done.json, { ok: true, note: 'requested' });
    assert.deepEqual(asked('request_instructor_payout').at(-1).payload, { p_currency: 'UGX', p_destination: DESTINATION, p_acknowledge_tax: true });

    // Each sentence the function raises, by its name; the sentence itself goes no further than the log.
    for (const [status, code, state_, sentence] of [
      [403, 'off', '42501', 'payouts are not switched on yet: there is no provider, destination or tax treatment behind them'],
      [422, 'currency', '22023', 'choose the currency to be paid in'],
      [422, 'destination', '22023', 'say where the money should go, in enough detail for a human to act on'],
      [422, 'acknowledge', '23514', 'confirm that declaring this income is your own responsibility before requesting a payout'],
      [409, 'nothing', '23514', 'there is nothing to pay out in UGX yet: earnings inside the refund hold or already paid do not count'],
      [409, 'waiting', '23514', 'you already have a payout waiting in UGX; cancel it before asking again'],
      // Two at once: the second meets the index.
      [409, 'waiting', '23505', 'duplicate key value violates unique constraint "ip_one_open_per_currency"'],
      [401, 'signedOut', '42501', 'sign in to request a payout'],
      [401, 'signedOut', 'PGRST301', 'JWT expired'],
      [403, 'notYours', '42501', 'permission denied for function request_instructor_payout'],
      [422, 'refused', '55P03', DATABASE_SENTENCE],
    ]) {
      state = fresh(); state.request = refusal(400, state_, sentence);
      named(await send(ask), status, code, sentence);
    }
    assert.ok(seen.logs.includes(`teacher payouts: a request was refused: ${DATABASE_SENTENCE}`), 'a refusal with no name was not logged');
    // Nobody knows: a gateway's page, and "done" with no id. Neither is called a refusal and neither is called done.
    state = fresh(); state.request = 'gateway';
    named(await send(ask), 502, 'unsure', 'a gateway');
    state = fresh(); state.request = 'empty';
    named(await send(ask), 502, 'unsure', 'done with no id');

    // Cancelling. Text that is not an id never reaches the database.
    state = fresh(); calls.length = 0;
    for (const payoutId of ['SYNTHETIC-ID', '', null, 7, `${PAYOUT}' or 1=1`, 'c0000000-0000-4000-8000-00000000000g']) named(await send({ action: 'cancel', payoutId }), 400, 'refused', `cancel ${payoutId}`);
    named(await send({ action: 'cancel' }), 400, 'refused', 'cancel nothing');
    named(await send({ action: 'cancel', payoutId: PAYOUT }, {}), 401, 'signedOut', 'cancel signed out');
    assert.equal(asked('cancel_instructor_payout').length, 0);
    const cancelled = await send({ action: 'cancel', payoutId: PAYOUT.toUpperCase() });
    assert.equal(cancelled.status, 200, cancelled.text);
    assert.deepEqual(cancelled.json, { ok: true, note: 'cancelled' });
    assert.deepEqual(asked('cancel_instructor_payout').at(-1).payload, { p_payout_id: PAYOUT });
    for (const [status, code, state_, sentence] of [
      [404, 'gone', 'P0002', 'that payout does not exist'],
      [403, 'notYours', '42501', 'that payout is not yours'],
      [409, 'tooLate', '23514', 'a payout that is already processing cannot be cancelled here'],
      [401, 'signedOut', '42501', 'sign in to cancel a payout'],
      [422, 'refused', '55P03', DATABASE_SENTENCE],
    ]) {
      state = fresh(); state.cancel = refusal(400, state_, sentence);
      named(await send({ action: 'cancel', payoutId: PAYOUT }), status, code, sentence);
    }
    state = fresh(); state.cancel = 'gateway';
    named(await send({ action: 'cancel', payoutId: PAYOUT }), 502, 'unsure', 'cancel through a gateway');
    // An answer that does not say it was cancelled is not "cancelled".
    state = fresh(); state.cancel = { id: PAYOUT, status: 'processing' };
    named(await send({ action: 'cancel', payoutId: PAYOUT }), 502, 'unsure', 'an answer that is not cancelled');
    console.log('Teacher payouts route: signed out, not JSON, an unknown action; four things a person can put right, none of which reaches the database; done by name with the amount never sent; eleven answers of the database to a request and five to a cancellation, each by name with none of its words in the reply; a gateway, done with no id and a cancellation that did not say cancelled are nobody knowing; text that is not an id never reaches the database.');
  }

  // ---------------------------------------------------------- the browser
  if (process.env.RESPONSIVE_PLAYWRIGHT && process.env.RESPONSIVE_CHROME) {
    const { chromium } = await import(pathToFileURL(process.env.RESPONSIVE_PLAYWRIGHT).href);
    browser = await chromium.launch({ executablePath: process.env.RESPONSIVE_CHROME, headless: true, args: ['--no-sandbox'] });
    const visit = async (code, width, path) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'en' });
      await context.addCookies([
        { name: 'sb-127-auth-token', value: `base64-${encode(session)}`, url: origin },
        { name: 'ayahspring_locale', value: code, url: origin },
      ]);
      const tab = await context.newPage();
      const errors = []; tab.on('pageerror', (e) => errors.push(String(e)));
      // A refused request is said on the console, and this script refuses on purpose.
      tab.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 400)); });
      const sent = []; tab.on('request', (r) => { if (r.method() === 'POST' && r.url().endsWith('/api/teach/payouts')) sent.push(r.postDataJSON()); });
      // Nothing in the browser talks to the database itself.
      const direct = []; tab.on('request', (r) => { if (r.url().includes('/rest/v1/') || r.url().includes('/auth/v1/')) direct.push(r.url()); });
      await tab.goto(`${origin}${path}`, { waitUntil: 'networkidle' });
      return { context, tab, errors, sent, direct };
    };
    // For a person to look at, when asked: TEACH_MONEY_SHOTS names a directory.
    const shots = process.env.TEACH_MONEY_SHOTS;
    const shoot = async (tab, name) => { if (shots) await tab.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); };
    // Nothing on the page is wider than the page. A word too long for its box sticks out of it without making the
    // box, or always the page, any wider, so every run of text is measured as well as the page; what sticks out is
    // named, so the failure says where to look.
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
        return { scroll: document.documentElement.scrollWidth, width: limit, out: found };
      });
      assert.ok(scroll <= width + 1, `${what}: the page is ${scroll} wide in a window of ${width}`);
      assert.deepEqual(out, [], `${what}: text outside a window of ${width}`);
    };

    // The two pages at a phone's width, in Arabic and in English, with a title that has no place to break.
    for (const code of ['ar', 'en']) {
      state = fresh(); state.options.payoutsEnabled = true;
      state.earnings.entries[0].courseTitle = `Synthetic ${'courseTitleWithNoPlaceToBreak'.repeat(3)}`;
      state.payouts[0].destination = `Synthetic ${'destinationWithNoPlaceToBreak'.repeat(4)}`;
      for (const path of ['/teach/earnings', '/teach/payouts']) {
        const { context, tab, errors } = await visit(code, 320, path);
        await fits(tab, `${path} in ${code} at 320`);
        await shoot(tab, `${path.split('/').pop()}-${code}-320`);
        assert.equal(await tab.locator('main [data-tmon]').getAttribute('dir'), null, 'a page in its reader’s language marks no direction of its own');
        assert.equal(await tab.evaluate(() => document.documentElement.dir), code === 'ar' ? 'rtl' : 'ltr');
        assert.deepEqual(errors, [], `${path} in ${code}`);
        await context.close();
      }
    }

    // The form, in Arabic at 390.
    {
      state = fresh(); state.options.payoutsEnabled = true;
      const { context, tab, errors, sent, direct } = await visit('ar', 390, '/teach/payouts');
      calls.length = 0;
      const form = tab.locator('form[data-tmon-form="open"]');
      const refusalSays = async (code, sentence) => {
        const alert = form.locator(`[role="alert"][data-tmon-refusal="${code}"]`);
        await alert.waitFor();
        assert.equal((await alert.textContent()).trim(), sentence);
      };
      const submit = form.locator('button[type="submit"]');
      // A press that is sent waits for its answer, so that a sentence left by the press before is not taken for this one's.
      const press = async () => { await Promise.all([tab.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/api/teach/payouts')), submit.click()]); };
      // Nothing typed: said in Arabic, with the two limits filled in, and nothing sent.
      await submit.click();
      await refusalSays('destination', 'اكتب إلى أين يذهب المال، بما لا يقل عن 3 ولا يزيد على 300 حرفًا.');
      // Typed, and the box not ticked.
      await form.locator('textarea').fill(DESTINATION);
      await submit.click();
      await refusalSays('acknowledge', 'أكّد أولًا أن التصريح بهذا الدخل مسؤوليتك أنت.');
      assert.deepEqual(sent, [], 'a request the form refuses was sent');
      await form.locator('input[type="checkbox"]').check();

      // Nobody knows: a gateway's page. Said as that, and what was typed is kept.
      await context.route('**/api/teach/payouts', (r) => r.fulfill({ status: 502, contentType: 'text/html', body: GATEWAY }), { times: 1 });
      await press();
      await refusalSays('unsure', 'لا أحد يستطيع أن يقول هل سُجّل ذلك. حمّل الصفحة من جديد وانظر في طلباتك قبل أن تفعله مرة ثانية.');
      assert.equal(await form.locator('textarea').inputValue(), DESTINATION, 'what was typed was lost');
      // An answer in the old shape (a sentence and no name) is nobody knowing too, and its English is not printed.
      await context.route('**/api/teach/payouts', (r) => r.fulfill({ status: 403, contentType: 'application/json', body: JSON.stringify({ ok: false, message: 'SYNTHETIC English sentence' }) }), { times: 1 });
      await press();
      await refusalSays('unsure', 'لا أحد يستطيع أن يقول هل سُجّل ذلك. حمّل الصفحة من جديد وانظر في طلباتك قبل أن تفعله مرة ثانية.');
      assert.equal(sent.length, 2);
      assert.equal(asked('request_instructor_payout').length, 0, 'a request answered by the script reached the database');
      // The database refuses: its name, in Arabic.
      state.request = refusal(400, '23514', 'there is nothing to pay out in UGX yet: earnings inside the refund hold or already paid do not count');
      await press();
      await refusalSays('nothing', 'لا شيء يمكن دفعه بتلك العملة بعد. الربح الذي داخل مدة حجز الاسترداد، أو الذي دُفع من قبل، لا يُحسب.');
      assert.ok(!(await tab.locator('main').textContent()).includes('SYNTHETIC English'), 'the route’s English was printed');

      await fits(tab, 'the form with a refusal, in Arabic at 390');
      await shoot(tab, 'payouts-ar-390-refused');

      // Asked twice in one instant while the database works: one request. Then the page is read again, shillings
      // are waiting and no longer offered, and what was done is still said.
      state.request = 'ok'; state.delay = 700; sent.length = 0; calls.length = 0;
      await form.evaluate((f) => { f.requestSubmit(); f.requestSubmit(); });
      const said = tab.locator('[role="status"][data-tmon-done="requested"]');
      await said.waitFor();
      assert.equal((await said.textContent()).trim(), 'طُلب. لم يتحرك أي مال. ترى المالية الطلب في قائمة الانتظار، والمبلغ هو ما يستحقه السجل حين يُدفع.');
      assert.deepEqual(sent, [{ action: 'request', currency: 'UGX', destination: DESTINATION, acknowledgeTax: true }], 'asking twice sent two requests');
      assert.equal(asked('request_instructor_payout').length, 1, 'two requests were written');
      state.delay = 0;
      await tab.locator('[data-tmon-currency="UGX"] [data-tmon-open]').waitFor();
      assert.equal(await tab.locator('form[data-tmon-form="open"] option[value="UGX"]').count(), 0, 'a currency with a request waiting is still offered');
      assert.equal(await said.count(), 1, 'what was done was lost when the page was read again');
      assert.equal(await tab.locator('form[data-tmon-form="open"] textarea').inputValue(), '', 'the destination just sent is still in the box');
      assert.equal(await tab.locator('form[data-tmon-form="open"] input[type="checkbox"]').isChecked(), false, 'the tick outlived the request it was given for');

      // Cancel the one just made: its row says cancelled and its button is gone.
      const row = tab.locator(`[data-tmon-cancel="${NEW_PAYOUT}"]`);
      await row.waitFor();
      // First refused by the database: too late, said in Arabic under the button.
      state.cancel = refusal(400, '23514', 'a payout that is already processing cannot be cancelled here');
      await row.locator('button').click();
      const late = row.locator('[role="alert"][data-tmon-refusal="tooLate"]');
      await late.waitFor();
      assert.equal((await late.textContent()).trim(), 'ذلك الطلب لم يعد ينتظر، فلا يمكن إلغاؤه هنا. حمّل الصفحة من جديد لترى أين وصل.');
      state.cancel = 'ok';
      await row.locator('button').click();
      await tab.locator(`[data-tmon-cancel="${NEW_PAYOUT}"]`).waitFor({ state: 'detached' });
      assert.equal(await tab.locator('[data-tmon-request="cancelled"]').count(), 2);
      assert.deepEqual(sent.slice(1), [{ action: 'cancel', payoutId: NEW_PAYOUT }, { action: 'cancel', payoutId: NEW_PAYOUT }]);
      assert.deepEqual(direct, [], 'the browser talked to the database itself');
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log('Teacher money pages in a browser: both pages at 320 in Arabic and English with nothing wider than the page; the form in Arabic at 390: nothing typed and no tick refused in Arabic with nothing sent; a gateway’s page and an answer with no name both nobody knowing, with what was typed kept; the database’s refusal by its name; asked twice in one instant, one request, then the currency no longer offered and what was done still said; a cancellation refused as too late, then done, and its button gone.');
  }
  console.log('Teacher money HTTP smoke passed. Not real Auth, RLS or the database’s own rules; every teacher, sale, amount, destination and answer in it is invented, no money moved, and no speaker of any language but English has read a sentence of it.');
} catch (e) { console.error(seen.logs.slice(-4000)); throw e; }
finally {
  if (browser) await browser.close();
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
