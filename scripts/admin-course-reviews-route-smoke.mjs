// The real Next /admin/course-reviews page and its route,
// /api/admin/course-reviews, against an entirely synthetic loopback Auth/REST
// API. This is not evidence about hosted Supabase, RLS, or what
// `moderate_course_review()` does: the stand-in answers whatever it is asked,
// no review was published and none was withdrawn. What the database does is
// `supabase/tests/course_reviews.test.mjs`; what its refusals are called, and
// that a review changed since it was read is not decided, is
// `web/src/lib/review-queue.test.ts`.
//
// What it does show (written 2026-11-29, when the page was put into the
// reader's language): the page in English and in Arabic, and in English in a
// marked frame for a language held for review; that what a learner wrote, a
// learner's name and a course's title keep their own direction; that counts
// are in the reader's digits; that a queue which could not be read is said to
// be unread rather than thrown, and a switch which could not be read is not
// said to be off; that the page says when more wait than it shows; and what
// the route answers by name, with none of the database's words, asking the
// database nothing it can refuse for itself. The expected sentences are typed
// here rather than imported, so this fails if a catalogue changes without
// anybody looking at the page.
//
// No browser is opened: the two buttons were never pressed. What the form
// makes of a reply is `queueOutcomeOf()` in the unit tests.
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
const R1 = uuid(1); const R2 = uuid(2);
const READ1 = '2026-11-20T08:00:00.123456+00:00';
const READ2 = '2026-11-21T09:30:00.654321+00:00';
const LATER = '2026-11-29T10:05:00.000001+00:00';
const row = (n, over = {}) => ({
  id: uuid(n), course_id: 'c-1', course_version_id: 'v-1', rating: 4, body: `Synthetic review ${n}`, visibility_state: 'pending',
  written_by: 'u-1', withdrawn_reason: null, created_at: '2026-11-20T08:00:00Z', updated_at: READ1,
  reviewer: { display_name: `Learner ${n}` }, courses: { title: 'Tajwid basics', slug: 'tajwid-basics' }, ...over,
});
const two = () => [
  row(1, { rating: 2, body: 'الدرس الثالث سريع جدًا.\nSecond line.', reviewer: { display_name: 'يوسف' }, courses: { title: 'أحكام التجويد', slug: 'ahkam tajwid' } }),
  // A learner whose name this reader is not given, and a course that could not be read.
  row(2, { rating: 5, body: 'Clear and patient <b>teaching</b>.', created_at: '2026-11-21T09:30:00Z', updated_at: READ2, reviewer: null, courses: null }),
];

const state = { staff: true, flag: true, queue: two(), look: [{ visibility_state: 'pending', updated_at: READ1 }], rpc: 'ok', database: 'new' };
const REFUSALS = {
  notStaff: [403, { code: '42501', message: 'only staff may moderate a review' }],
  gone: [404, { code: 'P0002', message: 'review not found' }],
  reason: [400, { code: '23514', message: 'withdrawing a review needs a written reason' }],
  other: [400, { code: '23514', message: 'SYNTHETIC a review is published or withdrawn, not hidden' }],
  // What 20261281169000 raises when the clock that was read is not the row's.
  // The request server answers 500 to SQLSTATE class 55 (PostgREST 16.6, Error.hs): the name is in the code and the words, never the status.
  edited: [500, { code: '55000', message: 'course_review:edited' }],
  decided: [500, { code: '55000', message: 'course_review:decided' }],
};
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
  if (path === '/rest/v1/rpc/is_privileged') return send(signedIn && state.staff);
  if (path === '/rest/v1/rpc/setting_bool' && payload?.p_key === 'learning.reviews') return state.flag === 'broken' ? broken() : send(state.flag);
  if (path === '/rest/v1/course_reviews') {
    // The look before a decision asks for two columns of one row; the queue asks for the rest.
    if (query.select === 'visibility_state,updated_at') return state.look === 'broken' ? broken() : send(state.look);
    return state.queue === 'broken' ? broken() : send(state.queue.slice(0, Number(query.limit ?? 1000)));
  }
  if (path === '/rest/v1/rpc/moderate_course_review') {
    if (state.rpc === 'gateway') { res.writeHead(502, { 'content-type': 'text/html' }); return res.end('<html>SYNTHETIC gateway</html>'); }
    // A database without 20261281169000 has no function that takes `p_read`, and the request server says so before anything runs.
    if (state.database === 'old' && payload && 'p_read' in payload) {
      res.writeHead(404);
      return send({ code: 'PGRST202', details: 'SYNTHETIC searched for the function with those parameters', hint: null, message: 'Could not find the function public.moderate_course_review(p_note, p_read, p_review_id, p_state) in the schema cache' });
    }
    if (state.rpc !== 'ok') { const [status, error] = REFUSALS[state.rpc]; res.writeHead(status); return send({ ...error, details: null, hint: null }); }
    res.writeHead(204); return res.end();
  }
  if (path === '/rest/v1/user_profiles') return send(signedIn ? [{ display_name: 'Synthetic staff', account_status: 'active', deleted_at: null, preferred_language: 'en', timezone: null }] : []);
  if (path === '/rest/v1/rpc/notification_badge') return send(0);
  if (path.startsWith('/rest/v1/rpc/')) return send(false);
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
  const has = (html, sentences, label) => { for (const s of sentences) assert.ok(html.includes(s), `${label} lacks "${s}"\n${html.slice(0, 6000)}`); };
  const lacks = (html, sentences, label) => { for (const s of sentences) assert.ok(!html.includes(s), `${label} says "${s}"`); };
  const asked = (path) => calls.filter((c) => c.path === path);
  const queueReads = () => asked('/rest/v1/course_reviews').filter((c) => c.query.select !== 'visibility_state,updated_at');
  const looks = () => asked('/rest/v1/course_reviews').filter((c) => c.query.select === 'visibility_state,updated_at');
  const decided = () => asked('/rest/v1/rpc/moderate_course_review');
  const FSI = '\u2068'; const PDI = '\u2069';

  if (process.env.SMOKE_DUMP) { console.log(inner(await page('/admin/course-reviews', { cookie, 'accept-language': 'en' }))); }

  const ENGLISH = ['Administration', 'Learner reviews', 'waiting to be read', 'Waiting to be read', 'The oldest', 'Stars, out of', 'Course:', 'Written by', 'A learner', 'Sent:', 'What the learner wrote', 'Reason (', 'For example', 'Publish', 'Withdraw', 'Scholarly reviews', 'never decides', 'could not be read', 'Nothing is waiting'];

  // Signed out: to sign-in, and the database is not asked for the queue.
  let response = await request('/admin/course-reviews', { 'accept-language': 'en' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/sign-in?next=/admin/course-reviews');
  assert.equal(queueReads().length, 0);
  // Signed in and not staff: sent away, and the queue is not asked for.
  state.staff = false;
  response = await request('/admin/course-reviews', { cookie, 'accept-language': 'en' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/');
  assert.equal(queueReads().length, 0);
  state.staff = true;

  let full = await page('/admin/course-reviews', { cookie, 'accept-language': 'en' });
  let en = inner(full);
  has(en, [
    '<div class="container section pcon-page crq-page">', '<p class="eyebrow"><a href="/admin">Administration</a></p>', '<h1>Learner reviews waiting to be read</h1>',
    '<p class="lede">What enrolled learners wrote about a course, held until a member of staff has read it. A rating with no words is not held and is not here. This is what learners thought of a course. It is not a scholarly review.</p>',
    '<p class="lede muted">A review you publish is shown on the course page and its rating is counted. A review you withdraw is not shown and not counted, and the learner is shown your reason. Nobody can change what a learner wrote.</p>',
    '<p class="muted" data-crq-state="all">Waiting to be read: 2 The oldest is first.</p>',
    `<section class="card pcon-panel" data-crq-review="${R1}"><p class="muted panel-facts"><span><span aria-hidden="true">★★☆☆☆</span> Stars, out of 5: 2</span><span>Course: <a href="/courses/ahkam%20tajwid"><bdi>أحكام التجويد</bdi></a></span><span>Written by: ${FSI}يوسف${PDI}</span><span>Sent: Nov 20, 2026, 8:00 AM UTC</span></p>`,
    '<blockquote class="crq-words" dir="auto" aria-label="What the learner wrote">الدرس الثالث سريع جدًا.\nSecond line.</blockquote>',
    `<div class="crq-decide" data-crq-form="${R1}"><label for="note-${R1}">Reason (needed to withdraw; the learner reads it)</label><input id="note-${R1}" maxLength="2000" dir="auto" aria-describedby="note-hint-${R1}" value=""/><p class="muted" id="note-hint-${R1}">For example: it names another learner, or it advertises another service</p><div class="crq-buttons"><button type="button" class="btn">Publish</button><button type="button" class="btn secondary">Withdraw</button></div></div>`,
    `<section class="card pcon-panel" data-crq-review="${R2}"><p class="muted panel-facts"><span><span aria-hidden="true">★★★★★</span> Stars, out of 5: 5</span><span>The course could not be read</span><span>Written by: ${FSI}A learner${PDI}</span><span>Sent: Nov 21, 2026, 9:30 AM UTC</span></p>`,
    // What a learner typed is text, never markup.
    'Clear and patient &lt;b&gt;teaching&lt;/b&gt;.',
    '<p class="muted pcon-foot">A learner’s review never decides whether a course is published, and nothing on this page approves a course. <a href="/admin/reviews">Scholarly reviews</a></p>',
  ], 'English queue');
  lacks(en, ['data-crq-state="off"', 'data-crq-state="unread"', 'data-crq-state="none"', 'data-crq-state="more"', 'learning.reviews', '<b>teaching</b>', 'Unknown course'], 'English queue');
  assert.equal(en.split('data-crq-review=').length - 1, 2);
  assert.match(htmlRoot(full), /lang="en"/);
  assert.ok(full.includes('<title>Learner reviews waiting to be read'), 'the tab is not named');
  // One more than is shown is asked for, oldest first, and only what waits.
  const read = queueReads().at(-1);
  assert.equal(read.query.limit, '51'); assert.equal(read.query.order, 'created_at.asc'); assert.equal(read.query.visibility_state, 'eq.pending');
  assert.ok(read.query.select.includes('created_at,updated_at,'), read.query.select);
  // The clock each form sends back is the row's, as it was read.
  assert.ok(full.includes(READ1) && full.includes(READ2), 'the forms were not handed what was read');

  full = await page('/admin/course-reviews', { cookie, 'accept-language': 'ar' });
  const ar = inner(full);
  assert.match(htmlRoot(full), /lang="ar"/); assert.match(htmlRoot(full), /dir="rtl"/);
  const AR = (d) => new Intl.NumberFormat('ar').format(Number(d));
  has(ar, [
    '<div class="container section pcon-page crq-page">', '<a href="/admin">الإدارة</a>', '<h1>تقييمات المتعلّمين بانتظار القراءة</h1>',
    `<p class="muted" data-crq-state="all">بانتظار القراءة: ${AR(2)} الأقدم أولًا.</p>`,
    `<span aria-hidden="true">★★☆☆☆</span> النجوم، من ${AR(5)}: ${AR(2)}</span><span>الدورة: <a href="/courses/ahkam%20tajwid"><bdi>أحكام التجويد</bdi></a></span><span>كتبه: ${FSI}يوسف${PDI}</span>`,
    `<span>تعذّرت قراءة الدورة</span><span>كتبه: ${FSI}متعلّم${PDI}</span>`,
    '<blockquote class="crq-words" dir="auto" aria-label="ما كتبه المتعلّم">',
    `<label for="note-${R1}">السبب (لازم للسحب؛ ويقرؤه المتعلّم)</label>`, 'مثلًا: يذكر متعلّمًا آخر بالاسم، أو يروّج لخدمة أخرى',
    '<button type="button" class="btn">نشر</button><button type="button" class="btn secondary">سحب</button>',
    'تقييم المتعلّم لا يقرّر أبدًا هل تُنشر دورة، ولا شيء في هذه الصفحة يعتمد دورة. <a href="/admin/reviews">المراجعات العلمية</a>',
  ], 'Arabic queue');
  lacks(ar, ENGLISH, 'Arabic queue');
  assert.ok(full.includes('<title>تقييمات المتعلّمين بانتظار القراءة'), 'the tab is not named in Arabic');

  const fa = inner(await page('/admin/course-reviews', { cookie, 'accept-language': 'fa' }));
  has(fa, ['در انتظار خوانده شدن: ۲ قدیمی‌ترین اول است.', 'ستاره‌ها، از ۵: ۲', 'ستاره‌ها، از ۵: ۵', `نویسنده: ${FSI}یک یادگیرنده${PDI}`], 'Persian queue');
  lacks(fa, ENGLISH, 'Persian queue');
  const uz = inner(await page('/admin/course-reviews', { cookie, 'accept-language': 'uz' }));
  has(uz, ['<h1>Oʻqilishini kutayotgan oʻquvchilar fikrlari</h1>', 'Yulduzlar, 5 dan: 2', '<button type="button" class="btn">Nashr etish</button><button type="button" class="btn secondary">Olib qoʻyish</button>'], 'Uzbek queue');
  lacks(uz, ENGLISH, 'Uzbek queue');

  has(inner(await page('/admin/course-reviews', { cookie, 'accept-language': 'ha' })), ['<div class="container section pcon-page crq-page" lang="en" dir="ltr">', '<h1>Learner reviews waiting to be read</h1>'], 'held-language queue');
  console.log('Queue page: signed out goes to sign-in and somebody who is not staff is sent away, the queue not asked for either time; English and Arabic each whole; counts in Arabic and Persian digits; a name, a title and what was written each in its own direction and never markup; a course that could not be read and a learner with no name said in the reader’s language; a held language is given English in a marked frame.');

  // The switch: off is said, with its name as it is typed; unread is not said to be off.
  state.flag = false;
  has(inner(await page('/admin/course-reviews', { cookie, 'accept-language': 'en' })), ['<div class="notice warn" data-crq-state="off">The switch <code dir="ltr">learning.reviews</code> is off, so nobody can write a new review. What is already waiting can still be decided.</div>', `data-crq-form="${R1}"`], 'English queue, switch off');
  has(inner(await page('/admin/course-reviews', { cookie, 'accept-language': 'tr' })), ['<div class="notice warn" data-crq-state="off"><code dir="ltr">learning.reviews</code> anahtarı kapalı, bu yüzden kimse yeni değerlendirme yazamaz. Zaten bekleyenler hakkında yine de karar verilebilir.</div>'], 'Turkish queue, switch off');
  state.flag = 'broken';
  en = inner(await page('/admin/course-reviews', { cookie, 'accept-language': 'en' }));
  lacks(en, ['data-crq-state="off"', 'learning.reviews', 'SYNTHETIC'], 'English queue, switch unread');
  has(en, [`data-crq-form="${R1}"`], 'English queue, switch unread');
  state.flag = true;

  // A queue that could not be read is unread, not empty and not the page that says the site broke.
  state.queue = 'broken';
  const fr = inner(await page('/admin/course-reviews', { cookie, 'accept-language': 'fr' }));
  has(fr, ['<h1>Avis d’apprenants en attente de lecture</h1>', '<div class="notice error" role="alert" data-crq-state="unread">Les avis n’ont pas pu être lus pour l’instant. Rien n’a été modifié. Réessayez dans un instant.</div>', '<a href="/admin/reviews">Relectures par des savants</a>'], 'French queue, unread');
  lacks(fr, ['Rien n’attend d’être lu', 'data-crq-state="none"', 'data-crq-review', 'SYNTHETIC'], 'French queue, unread');
  state.queue = [];
  const sw = inner(await page('/admin/course-reviews', { cookie, 'accept-language': 'sw' }));
  has(sw, ['<h1>Maoni ya wanafunzi yanayosubiri kusomwa</h1>', '<p class="muted" data-crq-state="none">Hakuna kinachosubiri kusomwa.</p>'], 'Swahili queue, empty');
  lacks(sw, ['data-crq-review', 'data-crq-state="unread"', ...ENGLISH], 'Swahili queue, empty');

  // Fifty-one wait: fifty are shown, and the page says there are more.
  state.queue = Array.from({ length: 51 }, (_, i) => row(i + 1));
  en = inner(await page('/admin/course-reviews', { cookie, 'accept-language': 'en' }));
  has(en, ['<p class="muted" data-crq-state="more">More are waiting than this page shows. Shown here, the oldest: 50. Load the page again for the rest once these are decided. The oldest is first.</p>', `data-crq-review="${uuid(50)}"`], 'English queue, more than is shown');
  lacks(en, [`data-crq-review="${uuid(51)}"`, 'Waiting to be read: 5'], 'English queue, more than is shown');
  assert.equal(en.split('data-crq-review=').length - 1, 50);
  state.queue = Array.from({ length: 50 }, (_, i) => row(i + 1));
  en = inner(await page('/admin/course-reviews', { cookie, 'accept-language': 'en' }));
  has(en, ['<p class="muted" data-crq-state="all">Waiting to be read: 50 The oldest is first.</p>'], 'English queue, exactly as many as are shown');
  // A row that came without its clock is not offered for a decision.
  state.queue = [row(1, { updated_at: null })];
  en = inner(await page('/admin/course-reviews', { cookie, 'accept-language': 'en' }));
  has(en, [`data-crq-review="${R1}"`, 'data-crq-state="unread"'], 'English queue, a row without its clock');
  lacks(en, ['data-crq-form'], 'English queue, a row without its clock');
  state.queue = two();
  console.log('Queue states: a switch that is off is named as it is typed, in English and Turkish, and one that could not be read is not said to be off; a queue that could not be read is unread in French, with none of the database’s words, and an empty one is empty in Swahili; fifty-one waiting shows fifty and says more wait, fifty says fifty; a row with no clock is offered no decision.');

  // The route.
  const post = async (body, headers = { cookie }) => {
    const before = { looks: looks().length, decided: decided().length };
    const res = await fetch(`${origin}/api/admin/course-reviews`, { method: 'POST', headers: { 'content-type': 'application/json', origin, ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(90000) });
    const text = await res.text();
    let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
    return { status: res.status, json, text, looked: looks().length - before.looks, asked: decided().length - before.decided };
  };
  const good = { reviewId: R1, state: 'visible', read: READ1 };
  const named = (reply, status, code, label) => {
    assert.equal(reply.status, status, `${label}: ${reply.text}`);
    assert.equal(reply.json?.ok, false, label); assert.equal(reply.json?.code, code, label);
    assert.ok(!reply.text.includes('SYNTHETIC') && !reply.text.includes('only staff may') && !reply.text.includes('review not found'), `${label}: the database’s words were sent on: ${reply.text}`);
  };

  let reply = await post(good, {});
  named(reply, 401, 'signedOut', 'signed out'); assert.equal(reply.looked + reply.asked, 0);
  state.staff = false;
  reply = await post(good);
  named(reply, 403, 'notYours', 'not staff'); assert.equal(reply.looked + reply.asked, 0);
  state.staff = true;

  // A decision is one question, which carries the clock the page read: the database compares it under the row's lock.
  reply = await post(good);
  assert.equal(reply.status, 200, reply.text); assert.deepEqual(reply.json, { ok: true, state: 'visible' });
  assert.equal(reply.looked, 0, 'the row was looked at before the decision: two statements again'); assert.equal(reply.asked, 1);
  assert.deepEqual(decided().at(-1).payload, { p_review_id: R1, p_state: 'visible', p_note: null, p_read: READ1 });
  reply = await post({ ...good, state: 'withdrawn', note: '  Names another learner.  ' });
  assert.deepEqual(reply.json, { ok: true, state: 'withdrawn' });
  assert.deepEqual(decided().at(-1).payload, { p_review_id: R1, p_state: 'withdrawn', p_note: 'Names another learner.', p_read: READ1 });

  // What the route can refuse for itself, it does not ask about.
  reply = await post({ ...good, state: 'withdrawn', note: '   ' });
  named(reply, 422, 'reason', 'no reason'); assert.equal(reply.looked + reply.asked, 0);
  reply = await post({ ...good, state: 'withdrawn', note: 'x'.repeat(2001) });
  named(reply, 422, 'long', 'too long'); assert.equal(reply.json.max, 2000); assert.equal(reply.looked + reply.asked, 0);
  for (const [label, body] of [['no clock', { reviewId: R1, state: 'visible' }], ['not an id', { ...good, reviewId: 'r1' }], ['another state', { ...good, state: 'pending' }], ['not JSON', '{']]) {
    reply = await post(body);
    named(reply, 400, 'refused', label); assert.equal(reply.looked + reply.asked, 0, label);
  }

  // What the database answers, by name and without its words: the two it found under the lock first.
  for (const [rpc, status, code] of [['edited', 409, 'edited'], ['decided', 409, 'decided'], ['notStaff', 403, 'notYours'], ['gone', 404, 'gone'], ['reason', 422, 'reason'], ['other', 422, 'refused'], ['gateway', 502, 'unsure']]) {
    state.rpc = rpc;
    reply = await post(good);
    named(reply, status, code, `database: ${rpc}`); assert.equal(reply.asked, 1, rpc); assert.equal(reply.looked, 0, rpc);
    assert.ok(!reply.text.includes('course_review:'), `${rpc}: the database’s name for it was sent on: ${reply.text}`);
  }
  state.rpc = 'ok';

  // A database that does not have the migration yet. The request server says it has no such function, and the
  // decision is made as it was before: the row looked at, then the old question asked.
  state.database = 'old';
  reply = await post(good);
  assert.equal(reply.status, 200, reply.text); assert.deepEqual(reply.json, { ok: true, state: 'visible' });
  assert.equal(reply.looked, 1); assert.equal(reply.asked, 2);
  assert.deepEqual(looks().at(-1).query, { select: 'visibility_state,updated_at', id: `eq.${R1}`, limit: '1' });
  assert.deepEqual(decided().at(-2).payload, { p_review_id: R1, p_state: 'visible', p_note: null, p_read: READ1 });
  assert.deepEqual(decided().at(-1).payload, { p_review_id: R1, p_state: 'visible', p_note: null });
  assert.ok(logs.includes('migration 20261281169000 is not on this database'), 'falling back to two statements was not said in the log');
  // The learner changed it after it was read; somebody else decided it; it is not there.
  state.look = [{ visibility_state: 'pending', updated_at: LATER }];
  reply = await post(good);
  named(reply, 409, 'edited', 'old database: changed since it was read'); assert.equal(reply.looked, 1); assert.equal(reply.asked, 1);
  state.look = [{ visibility_state: 'withdrawn', updated_at: LATER }];
  reply = await post(good);
  named(reply, 409, 'decided', 'old database: decided by somebody else'); assert.equal(reply.asked, 1);
  state.look = [];
  reply = await post(good);
  named(reply, 404, 'gone', 'old database: no longer there'); assert.equal(reply.asked, 1);
  state.look = 'broken';
  reply = await post(good);
  named(reply, 422, 'refused', 'old database: a look that failed'); assert.equal(reply.asked, 1);
  state.look = [{ visibility_state: 'pending', updated_at: READ1 }];
  for (const [rpc, status, code] of [['notStaff', 403, 'notYours'], ['gone', 404, 'gone'], ['reason', 422, 'reason'], ['other', 422, 'refused'], ['gateway', 502, 'unsure']]) {
    state.rpc = rpc;
    reply = await post(good);
    // An answer nobody could read is not "no such function": the decision may have been made, and is not asked for again.
    named(reply, status, code, `old database: ${rpc}`); assert.equal(reply.asked, rpc === 'gateway' ? 1 : 2, rpc);
  }
  state.rpc = 'ok'; state.database = 'new';

  // Reading the queue through the route.
  response = await request('/api/admin/course-reviews');
  assert.equal(response.status, 401); assert.equal((await response.json()).code, 'signedOut');
  response = await request('/api/admin/course-reviews', { cookie });
  assert.equal(response.status, 200);
  const listed = await response.json();
  assert.equal(listed.queue.length, 2); assert.equal(listed.queue[0].updatedAt, READ1); assert.equal(listed.queue[1].courseTitle, null);
  state.queue = 'broken';
  response = await request('/api/admin/course-reviews', { cookie });
  assert.equal(response.status, 502);
  const unread = await response.text();
  assert.equal(JSON.parse(unread).code, 'unsure'); assert.ok(!unread.includes('SYNTHETIC'), unread);
  state.queue = two();
  console.log('Queue route: signed out and not staff refused by name with the database not asked; a decision is one question carrying the clock that was read, with exactly what was sent, and a database without the migration is looked at first and then asked as before; no reason, a reason too long and a malformed request refused without asking; a review changed since it was read and one already decided each refused by name as the database found them, and on the older database with no decision asked for; four database refusals and a gateway’s page each answered by name with none of the database’s words; a queue that could not be read is a 502, not an empty list.');

  console.log('Course review queue HTTP smoke passed. Not real Auth, RLS or `moderate_course_review()`; nothing was published or withdrawn, no button was pressed in a browser, that the database compares the clock under a lock is shown by its own tests and not here, and no speaker has read the translations.');
} catch (e) { console.error(logs.slice(-4000)); throw e; }
finally {
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
