#!/usr/bin/env node
// A teacher's live classes for one course, and /api/teach/live, against a
// synthetic loopback Auth/REST API. This never calls hosted Supabase and uses
// no real course, teacher, learner, class, room or recording address. The
// stand-in does what the route asks and refuses only when this script tells it
// to; this is not evidence about JWT validation, RLS or the SQL functions.
//
// It checks the rendered page in English, Arabic, Persian and a held language;
// independent read failures; the five named actions, their exact RPC inputs,
// closed outcomes, cache policy and private recording address; and, when a
// browser is supplied, one-press actions, RTL and narrow-phone layout.
//
//   node scripts/teach-live-route-smoke.mjs
//   RESPONSIVE_PLAYWRIGHT=... RESPONSIVE_CHROME=... node scripts/teach-live-route-smoke.mjs
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const USER_ID = '0ca318e2-8b44-4a64-9b58-2af31ab941c7';
const user = { id: USER_ID, aud: 'authenticated', role: 'authenticated', email: 'probe@synthetic.example', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
const exp = Math.floor(Date.now() / 1000) + 3600;
const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: user.id, role: 'authenticated', exp })}.fake`;
const authSession = { access_token: token, refresh_token: 'fake-refresh', token_type: 'bearer', expires_in: 3600, expires_at: exp, user };
const authCookie = (locale = 'en') => `sb-127-auth-token=base64-${encode(authSession)}; ayahspring_locale=${locale}`;

const id = (n) => `c0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const COURSE = id(1);
const SCHEDULED = id(601);
const IN_PROGRESS = id(602);
const ENDED = id(603);
const CANCELLED = id(604);
const CREATED = id(605);
const TITLE = 'Synthetic course';
const RECORDING_URL = 'https://video.example/synthetic-private-key';
const DATABASE_SENTENCE = 'SYNTHETIC-DATABASE live_session_recordings is locked';
const GATEWAY = '<html>SYNTHETIC-GATEWAY</html>';
const LIVE_RPCS = ['schedule_live_session', 'live_session_audience', 'cancel_live_session', 'attach_live_recording', 'remove_live_recording'];
const time = (hours) => new Date(Date.now() + hours * 60 * 60_000).toISOString();

const liveSession = (sessionId, title, status, startsAt, endsAt, over = {}) => ({
  id: sessionId,
  title,
  description: `Synthetic description for ${title}.`,
  starts_at: startsAt,
  ends_at: endsAt,
  scheduled_zone: 'Africa/Kampala',
  status,
  cancelled_reason: status === 'cancelled' ? 'Synthetic power cut.' : null,
  room_slug: 'abcd-efgh-ijkl',
  ...over,
});

const fresh = () => ({
  course: { id: COURSE, slug: 'synthetic-course', title: TITLE, created_by: user.id },
  sessions: [
    liveSession(SCHEDULED, 'Synthetic scheduled class', 'scheduled', time(26), time(27)),
    liveSession(IN_PROGRESS, 'Synthetic class in progress', 'live', time(-1), time(1)),
    liveSession(ENDED, 'Synthetic ended class', 'ended', time(-3), time(-2)),
    liveSession(CANCELLED, 'Synthetic cancelled class', 'cancelled', time(-28), time(-27)),
  ],
  profile: { timezone: 'Africa/Kampala' },
  liveEnabled: true,
  roomBase: 'https://rooms.synthetic.example',
  // The address belongs only to this server-side stand-in. The RPC exposed to
  // the page returns session ids, never this value.
  recordings: new Map([[ENDED, RECORDING_URL]]),
  audience: { learners: 245, people: 240, cap: 200, willTell: 200, capped: true },
  notified: 200,
  down: new Set(),
  rpcAnswers: {},
  delay: 0,
  nextSession: 700,
});
let state = fresh();
const calls = [];

function json(res, status, value) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(value));
}
function restError(res, status, code, message) {
  json(res, status, { code, message, details: null, hint: null });
}
function gateway(res) {
  res.writeHead(502, { 'content-type': 'text/html' });
  res.end(GATEWAY);
}
function failure(res, status, code, message) {
  restError(res, status, code, message);
}

const fake = createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  const path = new URL(req.url ?? '/', 'http://127.0.0.1').pathname;

  if (path === '/auth/v1/user') {
    if (req.headers.authorization !== `Bearer ${token}`) return failure(res, 401, 'PGRST301', 'not authenticated');
    return json(res, 200, user);
  }
  if (!path.startsWith('/rest/v1/')) return failure(res, 404, 'NOT_FOUND', 'synthetic endpoint not found');

  const url = new URL(req.url, 'http://127.0.0.1');
  const name = path.replace('/rest/v1/rpc/', '').replace('/rest/v1/', '');
  const payload = body ? JSON.parse(body) : null;
  const signedIn = req.headers.authorization === `Bearer ${token}`;
  calls.push({ method: req.method, path, name, query: url.search, payload, signedIn });

  const noAnswer = () => gateway(res);
  if (state.down.has(name)) return noAnswer();
  if (path.startsWith('/rest/v1/rpc/')) {
    if (!signedIn && name !== 'setting_bool' && name !== 'setting_text') return failure(res, 401, 'PGRST301', 'not authenticated');

    const scripted = state.rpcAnswers[name];
    if (scripted) {
      if (scripted.kind === 'gateway') return noAnswer();
      if (scripted.kind === 'drop') return req.socket.destroy();
      if (scripted.kind === 'error') return failure(res, scripted.status ?? 400, scripted.code, scripted.message);
      if (scripted.kind === 'value') return json(res, scripted.status ?? 200, scripted.value);
      if (scripted.kind === 'empty') { res.writeHead(204); return res.end(); }
    }

    if (name === 'setting_bool') return json(res, 200, payload?.p_key === 'delivery.live_classes' ? state.liveEnabled : false);
    if (name === 'setting_text') return json(res, 200, payload?.p_key === 'delivery.live_room_base' ? state.roomBase : '');
    if (name === 'has_role') return json(res, 200, false);
    if (name === 'notification_badge') return json(res, 200, 0);
    if (name === 'teacher_live_recordings') {
      return json(res, 200, [...state.recordings.keys()].map((sessionId) => ({ session_id: sessionId })));
    }
    if (name === 'live_session_audience') {
      const session = state.sessions.find((row) => row.id === payload?.p_session_id);
      if (!session) return failure(res, 404, 'P0002', 'that class does not exist');
      if (!['scheduled', 'live'].includes(session.status)) {
        return json(res, 200, {
          title: session.title, status: session.status, ...state.audience,
          cancellable: false,
        });
      }
      return json(res, 200, {
        title: session.title, status: session.status, ...state.audience,
        cancellable: true,
      });
    }
    if (name === 'schedule_live_session') {
      const sessionId = id(++state.nextSession);
      const row = liveSession(
        sessionId,
        payload.p_title,
        'scheduled',
        payload.p_starts_at,
        payload.p_ends_at,
        { description: payload.p_description, scheduled_zone: payload.p_timezone },
      );
      state.sessions.push(row);
      return json(res, 200, { id: sessionId, status: 'scheduled' });
    }
    if (name === 'cancel_live_session') {
      const row = state.sessions.find((session) => session.id === payload?.p_session_id);
      if (!row) return failure(res, 404, 'P0002', 'that class does not exist');
      row.status = 'cancelled';
      row.cancelled_reason = payload.p_reason;
      return json(res, 200, {
        id: row.id,
        status: 'cancelled',
        notified: state.notified,
        people: state.audience.people,
        capped: state.audience.people > 200,
      });
    }
    if (name === 'attach_live_recording') {
      const replaced = state.recordings.has(payload?.p_session_id);
      state.recordings.set(payload.p_session_id, payload.p_url);
      const announced = payload.p_announce === true;
      const people = announced ? state.audience.people : 0;
      const notified = announced ? Math.min(state.notified, people, 200) : 0;
      return json(res, 200, {
        sessionId: payload.p_session_id,
        availableAt: new Date().toISOString(),
        announced,
        notified,
        people,
        capped: people > 200,
        replaced,
      });
    }
    if (name === 'remove_live_recording') {
      if (!state.recordings.has(payload?.p_session_id)) return failure(res, 404, 'P0002', 'there is no recording on that class to remove');
      state.recordings.delete(payload.p_session_id);
      return json(res, 200, { removed: true, sessionId: payload.p_session_id, reason: payload.p_reason });
    }
    return json(res, 200, {});
  }

  if (!signedIn) return failure(res, 401, 'PGRST301', 'not authenticated');
  if (req.method !== 'GET') return failure(res, 405, 'METHOD_NOT_ALLOWED', 'read only stand-in');
  const eq = (key) => {
    const value = url.searchParams.get(key) ?? '';
    return value.startsWith('eq.') ? value.slice(3) : null;
  };
  if (name === 'courses') {
    if (eq('id') === 'not-a-uuid') return failure(res, 400, '22P02', 'SYNTHETIC-DATABASE invalid course id');
    return json(res, 200, state.course && eq('id') === state.course.id ? [state.course] : []);
  }
  if (name === 'live_sessions') {
    const rows = state.sessions
      .filter((row) => row.course_id === undefined || row.course_id === COURSE)
      .slice()
      .sort((a, b) => b.starts_at.localeCompare(a.starts_at));
    return json(res, 200, rows);
  }
  if (name === 'user_profiles') return json(res, 200, state.profile ? [state.profile] : []);
  if (name === 'languages') return json(res, 200, [{ code: 'en', native_name: 'English', english_name: 'English', direction: 'ltr' }]);
  return json(res, 200, []);
});

await new Promise((resolveListen, reject) => {
  fake.once('error', reject);
  fake.listen(0, '127.0.0.1', resolveListen);
});

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const appRoot = resolve(root, 'web');
const reservation = createServer();
await new Promise((resolveListen, reject) => {
  reservation.once('error', reject);
  reservation.listen(0, '127.0.0.1', resolveListen);
});
const port = reservation.address().port;
await new Promise((resolveClose, reject) => reservation.close((error) => error ? reject(error) : resolveClose()));
const next = spawn(process.execPath, [resolve(root, 'node_modules/next/dist/bin/next'), 'dev', '-H', '0.0.0.0', '-p', String(port)], {
  cwd: appRoot,
  detached: true,
  env: {
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    TMPDIR: process.env.TMPDIR,
    NEXT_TELEMETRY_DISABLED: '1',
    NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${fake.address().port}`,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'fake-anon',
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});
const seen = { logs: '' };
const origin = `http://localhost:${port}`;
const PAGE = `/teach/${COURSE}/live`;
const tidy = (html) => html
  .replace(/<script[\s\S]*?<\/script>/g, '')
  .replaceAll('<!-- -->', '')
  .replaceAll('&#x27;', "'")
  .replaceAll('&quot;', '"')
  .replaceAll('&amp;', '&');
const pagePart = (html) => {
  const from = html.indexOf('<div class="container section tliv-page');
  const to = html.indexOf('</main>', from);
  return from < 0 ? '' : html.slice(from, to < 0 ? undefined : to);
};
const has = (text, pieces, where) => {
  for (const piece of pieces) assert.ok(text.includes(piece), `${where} lacks "${piece}"\n${text.slice(0, 14000)}`);
};
const lacks = (text, pieces, where) => {
  for (const piece of pieces) assert.ok(!text.includes(piece), `${where} still contains "${piece}"\n${text.slice(0, 14000)}`);
};
const writes = () => calls.filter((call) => LIVE_RPCS.includes(call.name));
const named = (name) => calls.filter((call) => call.name === name);
let browser;

try {
  await new Promise((resolveReady, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Next startup timed out\n${seen.logs.slice(-5000)}`)), 90_000);
    const receive = (chunk) => {
      seen.logs += chunk.toString();
      if (seen.logs.includes('Ready in')) { clearTimeout(timeout); resolveReady(); }
    };
    next.stdout.on('data', receive);
    next.stderr.on('data', receive);
    next.once('error', (error) => { clearTimeout(timeout); reject(error); });
    next.once('exit', (code) => { clearTimeout(timeout); reject(new Error(`Next exited ${code}\n${seen.logs.slice(-5000)}`)); });
  });

  const getPage = async (locale = 'en', query = '', signedIn = true) => {
    const headers = signedIn ? { cookie: authCookie(locale) } : { cookie: `ayahspring_locale=${locale}` };
    const response = await fetch(`${origin}${PAGE}${query}`, {
      headers,
      redirect: 'manual',
      signal: AbortSignal.timeout(120_000),
    });
    return { response, html: tidy(await response.text()) };
  };
  const page = async (locale = 'en', query = '') => {
    const result = await getPage(locale, query);
    assert.equal(result.response.status, 200, `${PAGE} (${locale})\n${seen.logs.slice(-2500)}`);
    const main = pagePart(result.html);
    assert.ok(main, `${PAGE} did not render its live page\n${result.html.slice(0, 4000)}`);
    return { ...result, main };
  };
  const send = async (body, { signedIn = true } = {}) => {
    const response = await fetch(`${origin}/api/teach/live`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(signedIn ? { cookie: authCookie() } : {}),
      },
      body: typeof body === 'string' ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(120_000),
    });
    const text = await response.text();
    let value = null;
    try { value = JSON.parse(text); } catch { /* checked below */ }
    return { response, status: response.status, value, text };
  };
  const privateReply = (result, where) => {
    assert.match(result.response.headers.get('cache-control') ?? '', /private,\s*no-store/u, `${where} was cacheable`);
  };
  const clean = (main, where) => {
    lacks(main, ['SYNTHETIC-DATABASE', 'SYNTHETIC-GATEWAY', 'undefined', 'NaN', '[object', 'Invalid Date', 'tliv.', 'tcls.', 'live.'], where);
  };

  // ------------------------------------------------------------- the page
  state = fresh(); calls.length = 0;
  {
    const { html, main } = await page('en');
    has(main, [
      'data-tliv="page"',
      '<h1>Live classes</h1>',
      'Schedule a live class for learners enrolled in this course.',
      'Schedule a live class',
      'Synthetic scheduled class',
      'Synthetic class in progress',
      'Synthetic ended class',
      'Synthetic cancelled class',
      'Scheduled',
      'In progress now',
      'This class has ended',
      'Cancelled class',
      'Replace the recording',
      'Remove the recording',
      'The recording',
    ], 'the English live page');
    clean(main, 'the English live page');
    lacks(main, [RECORDING_URL, 'data-tliv-sessions-unread', 'data-tliv-recordings-unread', 'data-tliv-settings-unread'], 'the English live page');
    assert.match(html, /<html lang="en" dir="ltr"/u);
    const sessionReads = named('live_sessions');
    assert.equal(sessionReads.length, 1);
    assert.match(sessionReads[0].query, /select=id%2Ctitle%2Cdescription%2Cstarts_at%2Cends_at%2Cscheduled_zone%2Cstatus%2Ccancelled_reason%2Croom_slug/u);
    assert.doesNotMatch(sessionReads[0].query, /recording_reference|recording_available_at/u);
    assert.equal(calls.some((call) => call.name === 'live_session_recordings'), false, 'the page selected recording rows or addresses');
    assert.deepEqual(named('teacher_live_recordings').map((call) => call.payload), [{ p_course_id: COURSE }]);
    assert.equal(html.includes(RECORDING_URL), false, 'the private recording address reached the page response');
  }
  {
    const { html, main } = await page('ar');
    has(main, [
      'جدولة حصة مباشرة للمتعلمين المسجلين في هذه الدورة.',
      'جدولة حصة مباشرة',
      'مجدولة',
      'جارية الآن',
      'انتهت هذه الحصة',
      'حصة ملغاة',
    ], 'the Arabic live page');
    clean(main, 'the Arabic live page');
    assert.match(html, /<html lang="ar" dir="rtl"/u);
    lacks(main, ['Schedule a live class for learners enrolled in this course.', 'Schedule this class'], 'the Arabic live page');
  }
  {
    const { html, main } = await page('fa');
    has(main, ['زمان‌بندی کلاس زنده', 'زمان‌بندی کلاس زنده', 'کلاس زنده'], 'the Persian live page');
    assert.match(html, /<html lang="fa" dir="rtl"/u);
  }
  {
    const { html, main } = await page('ha');
    has(main, ['Schedule a live class for learners enrolled in this course.', 'Schedule this class'], 'the held Hausa live page');
    assert.match(main, /<div class="container section tliv-page" lang="en" dir="ltr" data-tliv="page"/u);
    assert.match(html, /<html lang="ha" dir="ltr"/u);
  }

  // Every independent read has its own state: a missing list does not hide
  // the scheduler, a lost recording list hides only recording actions, and
  // settings or a time-zone read do not turn a good class list into an error.
  for (const [failedRead, expected, absent] of [
    ['live_sessions', ['data-tliv-sessions-unread', 'Schedule a live class'], ['Synthetic scheduled class']],
    ['teacher_live_recordings', ['data-tliv-recordings-unread', 'Synthetic scheduled class'], ['data-tliv-form="attach-recording"']],
    ['user_profiles', ['data-tliv-zone-unread', 'value="UTC"', 'Synthetic scheduled class'], ['data-tliv-sessions-unread']],
    ['setting_bool', ['data-tliv-settings-unread', 'Synthetic scheduled class'], ['data-tliv-sessions-unread']],
    ['setting_text', ['data-tliv-settings-unread', 'Synthetic scheduled class'], ['data-tliv-sessions-unread']],
  ]) {
    state = fresh(); state.down.add(failedRead); calls.length = 0;
    const { main } = await page('en');
    has(main, expected, `${failedRead} read failure`);
    lacks(main, absent, `${failedRead} read failure`);
  }
  state = fresh(); state.down.add('courses'); calls.length = 0;
  {
    const { main } = await page('en');
    has(main, ['data-tliv="unread-course"', 'The live classes for this course could not be read just now.'], 'course read failure');
    lacks(main, ['data-tliv-schedule', 'Synthetic scheduled class'], 'course read failure');
  }
  state = fresh(); state.liveEnabled = false; state.roomBase = ''; calls.length = 0;
  {
    const { main } = await page('en');
    has(main, ['data-tliv-setup', 'Schedule a live class'], 'live-room setup warning');
  }

  // --------------------------------------------------------------- the route
  state = fresh(); calls.length = 0;
  {
    const result = await send({
      action: 'schedule', courseId: COURSE, title: '  Tajweed circle  ', date: '2040-03-05',
      time: '19:15', minutes: '30', zone: 'Africa/Kampala', description: '  A short lesson.  ',
    });
    assert.equal(result.status, 200, result.text);
    assert.deepEqual(result.value, { ok: true, note: 'scheduled' });
    privateReply(result, 'scheduling reply');
    assert.deepEqual(writes().map(({ name, payload }) => ({ name, payload })), [{
      name: 'schedule_live_session',
      payload: {
        p_course_id: COURSE,
        p_title: 'Tajweed circle',
        p_starts_at: '2040-03-05T16:15:00.000Z',
        p_ends_at: '2040-03-05T16:45:00.000Z',
        p_timezone: 'Africa/Kampala',
        p_description: 'A short lesson.',
        p_cohort_id: null,
      },
    }]);
    assert.equal(writes()[0].signedIn, true);
  }
  {
    state = fresh(); calls.length = 0;
    const invalid = await send({ action: 'schedule', courseId: COURSE, title: 'A class', date: '2040-02-30', time: '19:15', minutes: '30', zone: 'Africa/Kampala', description: '' });
    assert.equal(invalid.status, 422);
    assert.deepEqual(invalid.value, { ok: false, code: 'clock', message: 'Choose a real date and time in the selected time zone.' });
    privateReply(invalid, 'invalid schedule reply');
    assert.deepEqual(writes(), [], 'a refused wall clock reached an RPC');
  }
  {
    state = fresh(); calls.length = 0;
    state.rpcAnswers.schedule_live_session = { kind: 'error', status: 400, code: '42501', message: 'only the course author may schedule a live class for it' };
    const refused = await send({ action: 'schedule', courseId: COURSE, title: 'A class', date: '2040-03-05', time: '19:15', minutes: '30', zone: 'Africa/Kampala', description: '' });
    assert.equal(refused.status, 403);
    assert.deepEqual(refused.value, { ok: false, code: 'notYours', message: 'Only the teacher of this course or class can do that.' });
    assert.equal(refused.text.includes('only the course author'), false);
    privateReply(refused, 'database refusal reply');
  }
  {
    state = fresh(); calls.length = 0;
    const result = await send({ action: 'audience', sessionId: SCHEDULED });
    assert.equal(result.status, 200, result.text);
    assert.deepEqual(result.value, {
      ok: true,
      audience: {
        title: 'Synthetic scheduled class', status: 'scheduled', learners: 245,
        people: 240, cap: 200, willTell: 200, capped: true, cancellable: true,
      },
    });
    privateReply(result, 'audience reply');
    assert.deepEqual(writes().map(({ name, payload }) => ({ name, payload })), [{ name: 'live_session_audience', payload: { p_session_id: SCHEDULED } }]);
  }
  {
    state = fresh(); calls.length = 0;
    const result = await send({ action: 'audience', sessionId: 'not-a-session' });
    assert.equal(result.status, 400);
    assert.deepEqual(result.value, { ok: false, code: 'refused', message: 'The request was not recorded.' });
    assert.deepEqual(writes(), [], 'an invalid audience id reached an RPC');
  }
  {
    state = fresh(); calls.length = 0;
    state.rpcAnswers.live_session_audience = { kind: 'value', value: { title: 'Synthetic', status: 'scheduled', learners: 4, people: 250, cap: 200, willTell: 199, capped: true, cancellable: true } };
    const result = await send({ action: 'audience', sessionId: SCHEDULED });
    assert.equal(result.status, 502);
    assert.deepEqual(result.value, { ok: false, code: 'unsure', message: 'Nobody can say whether that was saved. Load the page and check before trying again.' });
  }
  {
    state = fresh(); calls.length = 0;
    const result = await send({ action: 'cancel', sessionId: SCHEDULED, reason: '  power cut  ' });
    assert.equal(result.status, 200, result.text);
    assert.deepEqual(result.value, { ok: true, note: 'cancelled', receipt: { notified: 200, people: 240, capped: true } });
    assert.equal(result.text.includes('power cut'), false);
    privateReply(result, 'cancellation reply');
    assert.deepEqual(writes().map(({ name, payload }) => ({ name, payload })), [{
      name: 'cancel_live_session', payload: { p_session_id: SCHEDULED, p_reason: 'power cut' },
    }]);
    const receipt = await page('en', `?cancelled=${SCHEDULED}&notified=200&people=240&capped=1`);
    has(receipt.main, ['data-tliv-receipt', 'Messages sent: 200; people expected: 240.', 'The 200-person message limit was reached.'], 'cancellation receipt on the page');
  }
  {
    state = fresh(); calls.length = 0;
    const result = await send({ action: 'cancel', sessionId: SCHEDULED, reason: '  ' });
    assert.equal(result.status, 422);
    assert.equal(result.value.code, 'reason');
    assert.deepEqual(writes(), [], 'a blank cancellation reason reached an RPC');
  }
  {
    state = fresh(); calls.length = 0;
    state.rpcAnswers.cancel_live_session = { kind: 'error', status: 400, code: '22023', message: 'that class was already ended or cancelled' };
    const result = await send({ action: 'cancel', sessionId: SCHEDULED, reason: 'power cut' });
    assert.equal(result.status, 409);
    assert.deepEqual(result.value, { ok: false, code: 'moved', message: 'That class has already ended or been cancelled.' });
    assert.equal(result.text.includes('already ended or cancelled'), false);
  }
  {
    state = fresh(); calls.length = 0;
    const result = await send({ action: 'attach', sessionId: ENDED, url: RECORDING_URL, announce: true });
    assert.equal(result.status, 200, result.text);
    assert.deepEqual(result.value, {
      ok: true, note: 'attached',
      receipt: { announced: true, notified: 200, people: 240, capped: true, replaced: true },
    });
    assert.equal(result.text.includes(RECORDING_URL), false, 'the private recording address was returned');
    assert.equal(result.text.includes('availableAt'), false, 'the storage timestamp was returned');
    privateReply(result, 'recording reply');
    assert.deepEqual(writes().map(({ name, payload }) => ({ name, payload })), [{
      name: 'attach_live_recording', payload: { p_session_id: ENDED, p_url: RECORDING_URL, p_announce: true },
    }]);
  }
  {
    state = fresh(); calls.length = 0;
    const result = await send({ action: 'attach', sessionId: ENDED, url: 'http://video.example/unsafe', announce: false });
    assert.equal(result.status, 422);
    assert.equal(result.value.code, 'url');
    assert.deepEqual(writes(), [], 'an unsafe URL reached an RPC');
  }
  {
    state = fresh(); calls.length = 0;
    const result = await send({ action: 'attach', sessionId: ENDED, url: RECORDING_URL, announce: false });
    assert.equal(result.status, 200, result.text);
    assert.deepEqual(result.value, {
      ok: true, note: 'attached',
      receipt: { announced: false, notified: 0, people: 0, capped: false, replaced: true },
    });
    assert.equal(result.text.includes(RECORDING_URL), false);
  }
  {
    state = fresh(); calls.length = 0;
    state.rpcAnswers.attach_live_recording = { kind: 'error', status: 400, code: '23514', message: 'that class was cancelled, so there is nothing to attach' };
    const result = await send({ action: 'attach', sessionId: ENDED, url: RECORDING_URL, announce: false });
    assert.equal(result.status, 409);
    assert.equal(result.value.code, 'cancelled');
    assert.equal(result.text.includes('there is nothing to attach'), false);
  }
  {
    state = fresh(); calls.length = 0;
    const result = await send({ action: 'remove', sessionId: ENDED, reason: '  link retired  ' });
    assert.equal(result.status, 200, result.text);
    assert.deepEqual(result.value, { ok: true, note: 'removed' });
    assert.equal(result.text.includes('link retired'), false);
    assert.equal(result.text.includes(RECORDING_URL), false);
    privateReply(result, 'recording removal reply');
    assert.deepEqual(writes().map(({ name, payload }) => ({ name, payload })), [{
      name: 'remove_live_recording', payload: { p_session_id: ENDED, p_reason: 'link retired' },
    }]);
  }
  {
    state = fresh(); calls.length = 0;
    const result = await send({ action: 'remove', sessionId: ENDED, reason: 'x' });
    assert.equal(result.status, 422);
    assert.equal(result.value.code, 'reason');
    assert.deepEqual(writes(), [], 'a short removal reason reached an RPC');
  }
  {
    state = fresh(); calls.length = 0;
    state.rpcAnswers.remove_live_recording = { kind: 'error', status: 404, code: 'P0002', message: 'there is no recording on that class to remove' };
    const result = await send({ action: 'remove', sessionId: ENDED, reason: 'link retired' });
    assert.equal(result.status, 409);
    assert.equal(result.value.code, 'noRecording');
    assert.equal(result.text.includes('there is no recording'), false);
  }
  {
    state = fresh(); calls.length = 0;
    const noCookie = await send({ action: 'schedule' }, { signedIn: false });
    assert.equal(noCookie.status, 401);
    assert.equal(noCookie.value.code, 'signedOut');
    assert.deepEqual(writes(), [], 'a signed-out request reached a live RPC');
    assert.equal(calls.some((call) => call.path.startsWith('/rest/v1/')), false, 'a signed-out request read the database');
  }
  {
    state = fresh(); calls.length = 0;
    const malformed = await send('{');
    assert.equal(malformed.status, 400);
    assert.equal(malformed.value.code, 'refused');
    assert.equal(malformed.value.message, 'Expected a JSON body.');
    const unsupported = await send({ action: 'delete', sessionId: ENDED });
    assert.equal(unsupported.status, 400);
    assert.equal(unsupported.value.message, 'Unsupported action.');
    assert.deepEqual(writes(), [], 'a malformed or unknown action reached an RPC');
  }
  {
    state = fresh(); calls.length = 0;
    state.rpcAnswers.schedule_live_session = { kind: 'gateway' };
    const result = await send({ action: 'schedule', courseId: COURSE, title: 'A class', date: '2040-03-05', time: '19:15', minutes: '30', zone: 'Africa/Kampala', description: '' });
    assert.equal(result.status, 502);
    assert.equal(result.value.code, 'unsure');
    assert.equal(result.text.includes('SYNTHETIC-GATEWAY'), false);
    privateReply(result, 'unknown schedule result');
  }
  {
    state = fresh(); calls.length = 0;
    state.rpcAnswers.schedule_live_session = { kind: 'value', value: { id: 'not-a-uuid', status: 'scheduled' } };
    const result = await send({ action: 'schedule', courseId: COURSE, title: 'A class', date: '2040-03-05', time: '19:15', minutes: '30', zone: 'Africa/Kampala', description: '' });
    assert.equal(result.status, 502);
    assert.equal(result.value.code, 'unsure');
    assert.equal(result.value.note, undefined, 'a malformed result was described as success');
  }
  {
    state = fresh(); calls.length = 0;
    state.rpcAnswers.schedule_live_session = { kind: 'error', status: 400, code: 'P0001', message: DATABASE_SENTENCE };
    const result = await send({ action: 'schedule', courseId: COURSE, title: 'A class', date: '2040-03-05', time: '19:15', minutes: '30', zone: 'Africa/Kampala', description: '' });
    assert.equal(result.status, 400);
    assert.equal(result.value.code, 'refused');
    assert.equal(result.text.includes(DATABASE_SENTENCE), false);
    assert.ok(seen.logs.includes(DATABASE_SENTENCE), 'the unknown database refusal was not retained in server logs');
  }

  // ---------------------------------------------------------- browser smoke
  if (process.env.RESPONSIVE_PLAYWRIGHT && process.env.RESPONSIVE_CHROME) {
    const { chromium } = await import(pathToFileURL(process.env.RESPONSIVE_PLAYWRIGHT).href);
    browser = await chromium.launch({ executablePath: process.env.RESPONSIVE_CHROME, headless: true, args: ['--no-sandbox'] });

    const visit = async (locale, width) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, locale, timezoneId: 'Africa/Kampala' });
      await context.addCookies([
        { name: 'sb-127-auth-token', value: `base64-${encode(authSession)}`, url: origin },
        { name: 'ayahspring_locale', value: locale, url: origin },
      ]);
      const tab = await context.newPage();
      const errors = [];
      const direct = [];
      const sent = [];
      tab.on('pageerror', (error) => errors.push(String(error)));
      tab.on('console', (message) => {
        if (message.type() === 'error' && !/Failed to load resource/u.test(message.text())) errors.push(message.text().slice(0, 400));
      });
      tab.on('request', (request) => {
        const address = request.url();
        if (address.includes('/rest/v1/') || address.includes('/auth/v1/')) direct.push(address);
        if (request.method() === 'POST' && address.endsWith('/api/teach/live')) sent.push(request.postDataJSON());
      });
      await tab.goto(`${origin}${PAGE}`, { waitUntil: 'networkidle', timeout: 120_000 });
      await tab.locator('[data-tliv="page"]').waitFor();
      return { context, tab, errors, direct, sent };
    };
    const fits = async (tab, what) => {
      const { width, scroll, out } = await tab.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const page = document.querySelector('.tliv-page');
        const overflow = [];
        const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        for (let node = walker.nextNode(); node && overflow.length < 8; node = walker.nextNode()) {
          if (!node.textContent.trim()) continue;
          if (node.parentElement.closest('textarea, input, option, select')) continue;
          range.selectNodeContents(node);
          for (const rect of range.getClientRects()) {
            if (rect.width > 0 && (rect.right > limit + 1 || rect.left < -1)) {
              overflow.push(`${node.parentElement.tagName.toLowerCase()} "${node.textContent.trim().slice(0, 36)}" ${Math.round(rect.left)}..${Math.round(rect.right)}`);
              break;
            }
          }
        }
        for (const control of page.querySelectorAll('input, textarea, button, select, a')) {
          const rect = control.getBoundingClientRect();
          if (rect.width > 0 && (rect.right > limit + 1 || rect.left < -1)) overflow.push(`${control.tagName.toLowerCase()}#${control.id} ${Math.round(rect.left)}..${Math.round(rect.right)}`);
        }
        return { width: limit, scroll: document.documentElement.scrollWidth, out: overflow };
      });
      assert.ok(scroll <= width + 1, `${what}: page scrolls ${scroll}px inside a ${width}px window`);
      assert.deepEqual(out, [], `${what}: text or control extends beyond the ${width}px window`);
    };

    // Two writing directions at a phone, tablet and desktop width.
    for (const locale of ['en', 'ar']) {
      for (const width of [320, 768, 1280]) {
        state = fresh(); calls.length = 0;
        const run = await visit(locale, width);
        try {
          await fits(run.tab, `teacher live page (${locale}, ${width}px)`);
          assert.deepEqual(run.direct, [], 'a browser request spoke directly to Supabase');
          assert.deepEqual(run.errors, [], `browser errors (${locale}, ${width}px)`);
        } finally {
          await run.context.close();
        }
      }
    }

    state = fresh(); calls.length = 0;
    {
      const run = await visit('en', 320);
      try {
        const tab = run.tab;
        const schedule = tab.locator('[data-tliv-form="schedule"]');
        await schedule.locator('#tliv-title').fill('Browser-made class');
        await schedule.locator('#tliv-date').fill('2040-03-05');
        await schedule.locator('#tliv-time').fill('19:15');
        await schedule.locator('#tliv-length').fill('30');
        await schedule.locator('#tliv-zone').fill('Africa/Kampala');
        const scheduleReply = tab.waitForResponse((response) => response.request().method() === 'POST' && response.url().endsWith('/api/teach/live'));
        await schedule.locator('[data-tliv-act="schedule"]').click();
        assert.equal((await scheduleReply).status(), 200);
        await tab.locator('[data-tliv-done="schedule"]').waitFor();
        assert.equal(run.sent.length, 1, 'one schedule press sent more than one request');
        assert.equal(run.sent[0].action, 'schedule');
        assert.deepEqual(writes().map((call) => call.name), ['schedule_live_session']);
        await fits(tab, 'teacher live schedule form after submission');

        const scheduled = tab.locator(`[data-tliv-session="${SCHEDULED}"]`);
        await scheduled.locator('[data-tliv-act="ask-cancel"]').click();
        const audience = scheduled.locator('[data-tliv-audience]');
        await audience.waitFor();
        await fits(tab, 'teacher live cancellation preview');
        await scheduled.locator('textarea').fill('Browser test power cut');
        const cancelReply = tab.waitForResponse((response) => response.request().method() === 'POST' && response.url().endsWith('/api/teach/live'));
        await scheduled.locator('[data-tliv-act="confirm-cancel"]').click();
        assert.equal((await cancelReply).status(), 200);
        await tab.locator('[data-tliv-receipt]').waitFor();
        assert.equal(run.sent.length, 3, 'audience check and cancellation did not make exactly two requests');
        assert.equal(run.sent[1].action, 'audience');
        assert.equal(run.sent[2].action, 'cancel');
        assert.match(await tab.locator('[data-tliv-receipt]').textContent(), /Messages sent: 200; people expected: 240/u);
        await fits(tab, 'teacher live cancellation receipt');

        const ended = tab.locator(`[data-tliv-session="${ENDED}"]`);
        await ended.locator('[data-tliv-act="open-recording"]').click();
        const attach = ended.locator('[data-tliv-form="attach-recording"]');
        await attach.waitFor();
        await attach.locator('input[type="url"]').fill(RECORDING_URL);
        const attachReply = tab.waitForResponse((response) => response.request().method() === 'POST' && response.url().endsWith('/api/teach/live'));
        await attach.locator('[data-tliv-act="attach-recording"]').click();
        assert.equal((await attachReply).status(), 200);
        await tab.locator('[data-tliv-done="recording"]').waitFor();
        assert.equal(run.sent.length, 4, 'one attach press sent more than one request');
        assert.equal(run.sent[3].action, 'attach');
        assert.equal(await tab.locator('[data-tliv-done="recording"]').textContent().then((text) => text.includes(RECORDING_URL)), false);
        await fits(tab, 'teacher live recording receipt');

        await ended.locator('[data-tliv-act="open-remove-recording"]').click();
        const remove = ended.locator('[data-tliv-form="remove-recording"]');
        await remove.waitFor();
        await remove.locator('textarea').fill('Browser test link retired');
        const removeReply = tab.waitForResponse((response) => response.request().method() === 'POST' && response.url().endsWith('/api/teach/live'));
        await remove.locator('[data-tliv-act="remove-recording"]').click();
        assert.equal((await removeReply).status(), 200);
        await tab.locator('[data-tliv-done="recording"]').waitFor();
        assert.equal(run.sent.length, 5, 'one removal press sent more than one request');
        assert.equal(run.sent[4].action, 'remove');
        assert.equal((await tab.locator('[data-tliv-done="recording"]').textContent()).includes('Browser test link retired'), false);
        assert.deepEqual(run.direct, [], 'a browser request spoke directly to Supabase');
        assert.deepEqual(run.errors, [], 'browser action errors');
        await fits(tab, 'teacher live removal receipt');
      } finally {
        await run.context.close();
      }
    }
  }

  console.log('Teacher live route: rendered the English, Arabic, Persian and held-language page; checked four statuses, the separate read-failure states and no recording address in page HTML; exercised schedule, audience, cancel, attach and remove through the authenticated route, with exact RPC arguments, bounded receipts, named refusals, no-store replies and no database sentence or private recording URL in replies; signed-out, malformed, invalid and unanswered requests did not claim success.' +
    (process.env.RESPONSIVE_PLAYWRIGHT && process.env.RESPONSIVE_CHROME ? ' Browser smoke: English and Arabic at 320, 768 and 1280 pixels; scheduling, the audience check, cancellation, attaching and removing each sent one action.' : ' Browser smoke skipped (RESPONSIVE_PLAYWRIGHT and RESPONSIVE_CHROME are not both set).'));
} finally {
  if (browser) await browser.close();
  if (next.pid) {
    try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
    await new Promise((resolveWait) => setTimeout(resolveWait, 1000));
    try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  }
  if (fake.listening) await new Promise((resolveClose) => fake.close(() => resolveClose()));
}
