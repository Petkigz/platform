// The page of one class on the real Next /teach/[courseId]/cohorts/[cohortId]
// page, and the file it leads to, against an entirely synthetic loopback
// Auth/REST API. This is not evidence about hosted Supabase, JWT validation,
// RLS, or the rules inside cohort_learner_progress(),
// can_read_learner_course_progress() or log_cohort_roster_export(): the
// stand-in hands over the rows this script gives it, and refuses only when
// this script tells it to, in a sentence this script hands it. No real
// teacher, course, class, learner or child is in it; every name and number
// here is invented.
//
// What it does show: the page in English, in Arabic, in Persian digits, and
// in English for a language held for review; that nothing in it is English
// for an Arabic reader but a name; what is drawn for each place a learner can
// stand; what is said, in place of the page that says the site broke or of a
// class that looks as if nobody joined it, when the list is switched off,
// refused, unread, empty, or shorter than the class; that the people are not
// asked for while a switch is off; that the page writes nothing; that the
// file is English and is recorded before it is handed over; and, in a
// browser, that a phone 320 wide shows all of it with names that have no
// place to break, with every moment on the reader's own clock.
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
const DATABASE_SENTENCE = 'SYNTHETIC-DATABASE relation "cohort_members" is locked';
const GATEWAY = '<html>SYNTHETIC-DATABASE gateway</html>';
const id = (n) => `c0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const COURSE = id(1);
const VERSION = id(10);
const AUTUMN = id(302);
const SPRING = id(301);
const PAST = id(303);
const DROPPED = id(304);
const ELSEWHERE = id(999);
const TITLE = 'Synthetic course مقرّر اصطناعي';
const SOMEBODY_ELSE = '7a000000-0000-4000-8000-000000000007';
const [NOT_ENROLLED, QUIET, NOT_STARTED, WORKING, DONE] = [id(501), id(502), id(503), id(504), id(505)];
const ago = (days, hours = 1) => new Date(Date.now() - days * 86_400_000 - hours * 3_600_000).toISOString();

const fresh = () => ({
  course: { id: COURSE, title: TITLE, created_by: user.id },
  versions: [{ id: VERSION, version_number: 2 }],
  classes: [
    { id: SPRING, course_id: COURSE, course_version_id: VERSION, title: 'Synthetic spring class', description: null, starts_at: '2031-03-01T09:00:00+00:00', ends_at: null, capacity: null, status: 'draft', join_closes_at: '2031-03-01T09:00:00+00:00' },
    { id: AUTUMN, course_id: COURSE, course_version_id: VERSION, title: 'Synthetic autumn class', description: null, starts_at: '2026-09-01T09:00:00+00:00', ends_at: '2027-03-01T09:00:00+00:00', capacity: 12, status: 'open', join_closes_at: '2026-09-15T09:00:00+00:00' },
    { id: PAST, course_id: COURSE, course_version_id: VERSION, title: 'صف اصطناعي', description: null, starts_at: '2026-01-10T09:00:00+00:00', ends_at: '2026-06-01T09:00:00+00:00', capacity: 5, status: 'closed', join_closes_at: '2026-01-10T09:00:00+00:00' },
    { id: DROPPED, course_id: COURSE, course_version_id: VERSION, title: 'Synthetic dropped class', description: null, starts_at: '2031-05-01T09:00:00+00:00', ends_at: null, capacity: null, status: 'cancelled', join_closes_at: '2031-05-01T09:00:00+00:00' },
  ],
  // As the database hands them over: by name. The page puts first whoever may need a word.
  roster: [
    // Finished, a child of eight to ten.
    { learner_profile_id: DONE, display_name: 'Synthetic Amina', learner_type: 'child', age_band: '8-10', joined_at: '2026-09-02T09:00:00+00:00', enrolment_id: id(605), enrolment_status: 'completed', lessons_completed: 10, lessons_in_progress: 0, lessons_in_version: 10, last_seen_at: ago(2) },
    // Went quiet twenty days ago, an adult, with two lessons left open.
    { learner_profile_id: QUIET, display_name: 'Synthetic Bilal', learner_type: 'adult', age_band: '18+', joined_at: '2026-09-03T09:00:00+00:00', enrolment_id: id(602), enrolment_status: 'active', lessons_completed: 3, lessons_in_progress: 2, lessons_in_version: 10, last_seen_at: ago(20) },
    // In the class and not enrolled in its version, with a name in Arabic letters.
    { learner_profile_id: NOT_ENROLLED, display_name: 'متعلّم اصطناعي', learner_type: 'child', age_band: '11-13', joined_at: '2026-09-04T09:00:00+00:00', enrolment_id: null, enrolment_status: null, lessons_completed: 0, lessons_in_progress: 0, lessons_in_version: 0, last_seen_at: null },
    // Enrolled and nothing opened, an adult with no age band written down.
    { learner_profile_id: NOT_STARTED, display_name: 'Synthetic Dawud', learner_type: 'adult', age_band: null, joined_at: '2026-09-05T09:00:00+00:00', enrolment_id: id(603), enrolment_status: 'active', lessons_completed: 0, lessons_in_progress: 0, lessons_in_version: 10, last_seen_at: null },
    // Working through it, a child of five to seven, with an enrolment that was suspended.
    { learner_profile_id: WORKING, display_name: 'Synthetic Esa', learner_type: 'child', age_band: '5-7', joined_at: '2026-09-06T09:00:00+00:00', enrolment_id: id(604), enrolment_status: 'suspended', lessons_completed: 5, lessons_in_progress: 1, lessons_in_version: 10, last_seen_at: '2026-11-29T09:00:00+00:00' },
  ],
  // How many the class says it has: null means as many as the list.
  members: null,
  left: 1,
  // The two switches the list depends on.
  flags: { 'learning.cohorts': true, 'delivery.analytics': true },
  // Reads that answer a gateway's page: table and function names.
  down: new Set(),
  // What a function answers instead of doing what it does: [status, body].
  refuse: {},
});
let state = fresh();
// A learner last seen on a fixed day would be "working" today and "quiet" in a fortnight: keep that one recent.
const recent = (s) => { s.roster.find((r) => r.learner_profile_id === WORKING).last_seen_at = ago(1); return s; };
state = recent(state);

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
  const name = path.replace('/rest/v1/rpc/', '').replace('/rest/v1/', '');
  const q = (key) => url.searchParams.get(key);
  const eq = (key) => (q(key)?.startsWith('eq.') ? q(key).slice(3) : null);
  const among = (key) => (q(key)?.startsWith('in.(') ? q(key).slice(4, -1).split(',').map((value) => value.replaceAll('"', '')).filter(Boolean) : null);
  const payload = body ? JSON.parse(body) : null;
  calls.push({ method: req.method, path, name, query: url.search, payload, signedIn });
  const send = (value) => res.end(JSON.stringify(value));
  const gateway = () => { res.writeHead(502, { 'content-type': 'text/html' }); return res.end(GATEWAY); };
  if (path === '/rest/v1/rpc/setting_bool') {
    if (state.down.has('setting_bool')) return gateway();
    return send(state.flags[payload?.p_key] === true);
  }
  if (!signedIn) { res.writeHead(401); res.end('{}'); return; }
  if (state.down.has(name)) return gateway();
  if (state.refuse[name]) { res.writeHead(state.refuse[name][0]); return send(state.refuse[name][1]); }
  if (path === '/rest/v1/rpc/has_role') return send(false);
  if (path === '/rest/v1/rpc/notification_badge') return send(0);

  if (req.method === 'GET') {
    if (name === 'courses') return send(state.course && eq('id') === state.course.id ? [state.course] : []);
    if (name === 'course_versions') return send(state.versions.filter((v) => v.id === eq('id')));
    if (name === 'cohorts') return send(state.classes.filter((c) => c.course_id === eq('course_id')).sort((a, b) => a.starts_at.localeCompare(b.starts_at)));
    if (name === 'cohort_members') {
      const wanted = among('cohort_id') ?? [];
      if (!wanted.includes(AUTUMN)) return send([]);
      const active = state.members ?? state.roster.length;
      return send([...Array.from({ length: active }, () => ({ cohort_id: AUTUMN, status: 'active' })), ...Array.from({ length: state.left }, () => ({ cohort_id: AUTUMN, status: 'left' }))]);
    }
    if (name === 'languages') return send([{ code: 'en', native_name: 'English', english_name: 'English', direction: 'ltr' }]);
    return send([]);
  }
  // The people of one class: of the class this script fills, and of no other.
  if (name === 'cohort_learner_progress') return send(payload?.p_cohort_id === AUTUMN ? state.roster : []);
  // The one thing written, and only by the file: that a copy was made.
  if (name === 'log_cohort_roster_export') { res.writeHead(204); return res.end(); }
  if (path.startsWith('/rest/v1/rpc/')) return send({});
  res.writeHead(404); res.end('{}');
});
await new Promise((r) => fake.listen(0, '127.0.0.1', r));
const root = resolve(import.meta.dirname, '..');
const asked = (name) => calls.filter((c) => c.name === name);
// Anything that is not a read: a function that is not one of the page's four, or a table written to.
const READS = ['setting_bool', 'has_role', 'notification_badge', 'cohort_learner_progress'];
const written = () => calls.filter((c) => (c.path.startsWith('/rest/v1/rpc/') ? !READS.includes(c.name) : c.method !== 'GET'));

const reservation = createServer(); await new Promise((r) => reservation.listen(0, '127.0.0.1', r));
const port = reservation.address().port; await new Promise((r) => reservation.close(r));
const next = spawn(process.execPath, [resolve(root, 'node_modules/next/dist/bin/next'), 'dev', '-H', '0.0.0.0', '-p', String(port)], {
  cwd: resolve(root, 'web'), detached: true,
  env: { PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR, NEXT_TELEMETRY_DISABLED: '1', NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${fake.address().port}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'fake-anon' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
const seen = { logs: '' };
const origin = `http://localhost:${port}`;
const pathOf = (which = AUTUMN, course = COURSE) => `/teach/${course}/cohorts/${which}`;
const PAGE = pathOf();
const FILE = `/api/teach/courses/${COURSE}/cohorts/${AUTUMN}/roster`;

// The page itself: its one <div class="… tros-page">, without the comments
// React puts between two pieces of text, or the entities it writes an
// apostrophe and a quotation mark as.
const tidy = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '').replaceAll('<!-- -->', '').replaceAll('&#x27;', '\'').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
const pageOf = (html) => { const from = html.indexOf('<div class="container section tros-page"'); const to = html.indexOf('</main>', from); return from < 0 ? '' : html.slice(from, to < 0 ? undefined : to); };
const has = (html, sentences, what) => { for (const sentence of sentences) assert.ok(html.includes(sentence), `${what} lacks "${sentence}"\n${html.slice(0, 16000)}`); };
const lacks = (html, sentences, what) => { for (const sentence of sentences) assert.ok(!html.includes(sentence), `${what} still says "${sentence}"\n${html.slice(0, 16000)}`); };
const count = (html, piece) => html.split(piece).length - 1;
const cardOf = (html, which) => { const from = html.indexOf(`<li class="card tros-card" data-tros-learner="${which}"`); if (from < 0) return ''; const to = html.indexOf('<li class="card tros-card"', from + 10); return html.slice(from, to < 0 ? html.indexOf('</ul><div class="notice">', from) : to); };
const NAMES = ['Synthetic Amina', 'Synthetic Bilal', 'متعلّم اصطناعي', 'Synthetic Dawud', 'Synthetic Esa'];

let browser;
try {
  await new Promise((resolveReady, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Next startup timed out\n${seen.logs}`)), 60000);
    const receive = (chunk) => { seen.logs += chunk.toString(); if (seen.logs.includes('Ready in')) { clearTimeout(timeout); resolveReady(); } };
    next.stdout.on('data', receive); next.stderr.on('data', receive);
    next.once('error', (e) => { clearTimeout(timeout); reject(e); });
    next.once('exit', (code) => { clearTimeout(timeout); reject(new Error(`Next exited ${code}\n${seen.logs}`)); });
  });

  const get = (path, code = 'en', headers = { cookie }) => fetch(`${origin}${path}`, { headers: { ...headers, 'accept-language': code }, redirect: 'manual', signal: AbortSignal.timeout(120000) });
  const page = async (code = 'en', path = PAGE) => {
    const response = await get(path, code);
    assert.equal(response.status, 200, `${path} in ${code}\n${seen.logs.slice(-2000)}`);
    const html = tidy(await response.text());
    const roster = pageOf(html);
    if (process.env.SMOKE_DUMP === `page:${code}`) console.log(roster);
    return { html, roster };
  };

  // What is left of the page when every name is taken out: the course's title, the class's name and a learner's.
  const words = (html) => html.replace(/<bdi[^>]*>[\s\S]*?<\/bdi>/g, ' ').replace(/<[^>]+>/g, ' ');
  // A page in a script that is not Latin has, outside those, no word in Latin letters at all but the name of a
  // time zone, which is the same in every language: the server writes a moment in UTC and says so.
  const noEnglish = (html, what) => {
    const text = words(html).replace(/\bUTC\b/g, ' ');
    const found = text.match(/[A-Za-z]{2,}[A-Za-z' ]*/g) ?? [];
    assert.deepEqual(found, [], `${what} says something in Latin letters\n${text.replace(/\s+/g, ' ').slice(0, 6000)}`);
  };
  // Nothing of the database's, nothing JavaScript makes of a value that is not there, and no name the code has for a switch.
  const clean = (html, what) => {
    lacks(html, ['SYNTHETIC-DATABASE', 'undefined', 'NaN', '[object', 'null', 'Something went wrong', '{number}', '{count}', '{date}', '{status}', '{done}', '{from}', 'Invalid Date', 'learning.cohorts', 'delivery.analytics'], what);
    // Nor a sentence's key where the sentence should be, from this part or from one it borrows a word of.
    assert.equal(/\b(?:tros|tcls|tcrs|cparts|course|live|learn|family)\.[a-z][A-Za-z]/.test(html), false, `${what} shows a key of the catalogue`);
  };
  // Nobody in the class is on the page: no name, no card, no number about them and no door to the file.
  const nobody = (html, what) => {
    lacks(html, [...NAMES, 'tros-card', 'tros-stats', 'data-tros="sheet"', '/roster"'], what);
  };

  // --------------------------------------------------------------- the page
  {
    state = recent(fresh()); calls.length = 0;
    const { html, roster: en } = await page();
    has(en, [
      `<div class="container section tros-page" data-tros="page"><p class="eyebrow"><a href="/teach/${COURSE}">Teaching · <bdi>${TITLE}</bdi></a> · <a href="/teach/${COURSE}/cohorts">Dated classes</a></p><h1><bdi>Synthetic autumn class</bdi></h1><p class="lede">Who is in this class, and how far each of them has got in the version the class studies.</p>`,
      '<ul class="tros-facts"><li><span class="badge neutral" data-tros-status="open">Open</span></li><li>Version: 2</li><li>Starts <time dateTime="2026-09-01T09:00:00+00:00">Sep 1, 2026, 9:00 AM UTC</time></li><li>Ends <time dateTime="2027-03-01T09:00:00+00:00">Mar 1, 2027, 9:00 AM UTC</time></li></ul>',
      // Five people: one finished, one working, and three who may need a word (not enrolled, gone quiet, not started).
      // Four are enrolled, at 100, 30, 0 and 50 in a hundred.
      '<dl class="tros-stats"><div data-tros-stat="in"><dt>In the class</dt><dd>5</dd></div><div data-tros-stat="finished"><dt>Has finished</dt><dd>1</dd></div><div data-tros-stat="working"><dt>Working through it</dt><dd>1</dd></div><div data-tros-stat="nudge"><dt>May need a reminder</dt><dd>3</dd></div><div data-tros-stat="average"><dt>Completed on average</dt><dd>45%</dd></div></dl>',
      `<div class="tros-sheet"><a class="btn secondary" href="${FILE}" download="" data-tros="sheet">Download this list as a spreadsheet</a><p class="muted">The same rows as on this page and nothing more. The file is in English.</p></div>`,
      '<div class="notice">This page shows the names and the lesson progress of the people in this class, in the version the class studies, while they are in it. It does not show the family, the account or the contact details of a learner. Somebody who leaves the class leaves this page with it, and a learner who took the course without a class is not here at all.</div>',
      '<p class="muted tros-copy">A copy that has left the site stays where you put it, so treat the file as you would a paper register. Every copy is recorded against your account, with the date and how many learners it held.</p>',
      `<ul class="tros-foot"><li><a href="/teach/${COURSE}/cohorts">Back to the classes</a></li><li><a href="/teach/${COURSE}">Back to the course</a></li></ul></div>`,
    ], 'the page');
    clean(en, 'the page');
    lacks(en, ['role="alert"', 'role="status"', 'data-tros-unshown', 'data-tros="none"', 'data-tros="fewer"', 'lang="en"', '<code>', 'Child'], 'the page');
    assert.match(html, /<title>How the class is getting on/);
    // Whoever may need a word first: not enrolled, gone quiet, not started, working, finished.
    assert.deepEqual([...en.matchAll(/data-tros-learner="([^"]+)" data-tros-pace="([^"]+)"/g)].map((m) => `${m[1]} ${m[2]}`), [`${NOT_ENROLLED} notEnrolled`, `${QUIET} stalled`, `${NOT_STARTED} notStarted`, `${WORKING} inProgress`, `${DONE} finished`]);

    has(cardOf(en, NOT_ENROLLED), [
      '<div class="tros-row"><h2 class="tros-name"><bdi>متعلّم اصطناعي</bdi></h2><span class="badge neutral">Not enrolled yet</span></div>',
      '<ul class="tros-facts"><li>Ages 11–13</li><li>Joined: <time dateTime="2026-09-04T09:00:00+00:00">Sep 4, 2026, 9:00 AM UTC</time></li></ul><p>Not enrolled in the version this class studies</p><p class="muted">No lesson opened yet</p></li>',
    ], 'somebody not enrolled');
    lacks(cardOf(en, NOT_ENROLLED), ['class="progress"', 'lessons ·', 'Enrolment:'], 'somebody not enrolled');
    has(cardOf(en, QUIET), [
      '<h2 class="tros-name"><bdi>Synthetic Bilal</bdi></h2><span class="badge neutral">Days with no activity: 20</span>',
      '<ul class="tros-facts"><li>Adult</li><li>Joined: <time dateTime="2026-09-03T09:00:00+00:00">Sep 3, 2026, 9:00 AM UTC</time></li></ul><p>3 of 10 lessons · 30%</p><div class="progress" aria-hidden="true"><span style="width:30%"></span></div><p class="muted">Lessons begun and not finished: 2</p><p class="muted">Last opened a lesson: <time dateTime="',
    ], 'somebody gone quiet');
    has(cardOf(en, NOT_STARTED), [
      '<h2 class="tros-name"><bdi>Synthetic Dawud</bdi></h2><span class="badge neutral">Has not started</span>',
      // An adult with no age band written down is still said to be one.
      '<ul class="tros-facts"><li>Adult</li><li>Joined: <time dateTime="2026-09-05T09:00:00+00:00">Sep 5, 2026, 9:00 AM UTC</time></li></ul><p>0 of 10 lessons · 0%</p><div class="progress" aria-hidden="true"><span style="width:0%"></span></div><p class="muted">No lesson opened yet</p></li>',
    ], 'somebody who has not started');
    has(cardOf(en, WORKING), [
      '<h2 class="tros-name"><bdi>Synthetic Esa</bdi></h2><span class="badge neutral">Working through it</span>',
      // An enrolment that is not the ordinary one is said, in the words a learner reads for it.
      '<li>Ages 5–7</li><li>Joined: <time dateTime="2026-09-06T09:00:00+00:00">Sep 6, 2026, 9:00 AM UTC</time></li><li>Enrolment: Suspended</li></ul><p>5 of 10 lessons · 50%</p>',
      '<p class="muted">Lessons begun and not finished: 1</p><p class="muted">Last opened a lesson: <time dateTime="',
    ], 'somebody working through it');
    has(cardOf(en, DONE), [
      '<h2 class="tros-name"><bdi>Synthetic Amina</bdi></h2><span class="badge">Has finished</span>',
      '<li>Ages 8–10</li><li>Joined: <time dateTime="2026-09-02T09:00:00+00:00">Sep 2, 2026, 9:00 AM UTC</time></li><li>Enrolment: Completed</li></ul><p>10 of 10 lessons · 100%</p><div class="progress" aria-hidden="true"><span style="width:100%"></span></div><p class="muted">Last opened a lesson: <time dateTime="',
    ], 'somebody who has finished');
    lacks(cardOf(en, DONE), ['Lessons begun and not finished'], 'somebody who has finished');

    // What was asked for: the people of this class once, by the class's id; each switch once; and nothing written.
    assert.deepEqual(asked('cohort_learner_progress').map((c) => c.payload), [{ p_cohort_id: AUTUMN }]);
    for (const key of ['learning.cohorts', 'delivery.analytics']) assert.equal(asked('setting_bool').filter((c) => c.payload.p_key === key).length, 1, `${key} was not asked for once`);
    assert.deepEqual(written(), [], 'the page wrote something');
    assert.equal(asked('log_cohort_roster_export').length, 0, 'the page recorded a copy nobody took');

    // The class's other states and a class with no end, each in the learner's words.
    for (const [which, word, end] of [[SPRING, 'Not open yet', '<li>No end date</li>'], [PAST, 'Closed', '<li>Ends <time dateTime="2026-06-01T09:00:00+00:00">Jun 1, 2026, 9:00 AM UTC</time></li>'], [DROPPED, 'Cancelled', '<li>No end date</li>']]) {
      const other = (await page('en', pathOf(which))).roster;
      has(other, [`data-tros-status="${state.classes.find((c) => c.id === which).status}">${word}</span>`, end, '<p class="empty" data-tros="none">Nobody is in this class yet. A learner joins it themselves, or a guardian joins a child. You cannot put anybody into it.</p>'], `the class that is ${word}`);
      nobody(other, `the class that is ${word}`);
      clean(other, `the class that is ${word}`);
    }

    // A version with no lessons in it, and a state of an enrolment this page has no word for: said, and left unsaid.
    state = recent(fresh());
    Object.assign(state.roster.find((r) => r.learner_profile_id === NOT_STARTED), { lessons_in_version: 0 });
    Object.assign(state.roster.find((r) => r.learner_profile_id === WORKING), { enrolment_status: 'something_new' });
    const odd = (await page()).roster;
    has(cardOf(odd, NOT_STARTED), ['</ul><p>This version has no lessons</p><p class="muted">No lesson opened yet</p>'], 'a version with no lessons');
    lacks(cardOf(odd, NOT_STARTED), ['class="progress"', 'of 0 lessons'], 'a version with no lessons');
    lacks(cardOf(odd, WORKING), ['Enrolment:', 'something_new'], 'an enrolment in a state with no word');
    clean(odd, 'the odd page');
    console.log('Teach roster page: the class, its state, version and dates; five numbers; a learner not enrolled, gone quiet, not started, working and finished, in that order, each with an age band, the day joined, lessons done, lessons left open and the last lesson opened; an enrolment that is not the ordinary one said in the learner’s words and an unknown one left unsaid; a version with no lessons; the people asked for once and nothing written.');
  }

  // ------------------------------------- what is said when there is no list
  {
    // Either switch off: said, and the people are not asked for at all.
    for (const key of ['learning.cohorts', 'delivery.analytics']) {
      state = recent(fresh()); state.flags[key] = false; calls.length = 0;
      const off = (await page()).roster;
      has(off, ['<div class="notice warn" role="status" data-tros-unshown="off">This list is switched off on this site now, so nobody in this class is shown here. The dates and the state above belong to the class and do not depend on it.</div>', 'data-tros-status="open">Open</span>', '<li>Version: 2</li>', '>Back to the classes</a>'], `the page with ${key} off`);
      nobody(off, `the page with ${key} off`);
      clean(off, `the page with ${key} off`);
      lacks(off, ['Nobody is in this class yet'], `the page with ${key} off`);
      assert.equal(asked('cohort_learner_progress').length, 0, `the people were asked for with ${key} off`);
      assert.equal(asked('cohort_members').length, 0);
    }
    // A switch that could not be read is treated as off: nobody is shown on the strength of a guess.
    state = recent(fresh()); state.down.add('setting_bool'); calls.length = 0;
    const guess = (await page()).roster;
    has(guess, ['data-tros-unshown="off">'], 'the page with the switches unread');
    nobody(guess, 'the page with the switches unread');
    assert.equal(asked('cohort_learner_progress').length, 0);

    // The people could not be read: a gateway's page, a sentence of the database's, a broken answer.
    for (const [what, set] of [
      ['a gateway', (s) => s.down.add('cohort_learner_progress')],
      ['a raised sentence', (s) => { s.refuse.cohort_learner_progress = refusal(400, 'P0001', DATABASE_SENTENCE); }],
      ['a session that ran out', (s) => { s.refuse.cohort_learner_progress = refusal(401, 'PGRST301', 'SYNTHETIC-DATABASE JWT expired'); }],
    ]) {
      state = recent(fresh()); set(state); calls.length = 0;
      const unread = (await page()).roster;
      has(unread, ['<div class="notice error" role="alert" data-tros-unshown="unread">The people in this class could not be read just now. Nothing was changed. Load the page again.</div>', '<h1><bdi>Synthetic autumn class</bdi></h1>'], `the page with ${what}`);
      nobody(unread, `the page with ${what}`);
      clean(unread, `the page with ${what}`);
      lacks(unread, ['Nobody is in this class yet', 'This class could not be read. Try again in a moment.'], `the page with ${what}`);
    }
    // What the database said is in the server's log, for whoever looks after the site, and nowhere else.
    has(seen.logs, [`teach class roster: the people in the class were refused: ${DATABASE_SENTENCE}`], 'the server log');
    // Refused by a policy: not this reader's to see, and none of the database's words.
    state = recent(fresh()); state.refuse.cohort_learner_progress = refusal(403, '42501', 'SYNTHETIC-DATABASE permission denied for function cohort_learner_progress');
    const refused = (await page()).roster;
    has(refused, ['<div class="notice error" role="alert" data-tros-unshown="notYours">Only the teacher who made this class is shown who is in it.</div>'], 'the page refused');
    nobody(refused, 'the page refused');
    clean(refused, 'the page refused');
    lacks(refused, ['You cannot see this class.'], 'the page refused');

    // Nobody in the class, and the class says so too.
    state = recent(fresh()); state.roster = [];
    const empty = (await page()).roster;
    has(empty, ['<p class="empty" data-tros="none">Nobody is in this class yet. A learner joins it themselves, or a guardian joins a child. You cannot put anybody into it.</p>'], 'an empty class');
    nobody(empty, 'an empty class');
    // No rows, and the class counts three people: not called empty.
    state = recent(fresh()); state.roster = []; state.members = 3;
    const hidden = (await page()).roster;
    has(hidden, ['<div class="notice warn" role="status" data-tros="fewer">People in this class who are not shown here: 3</div>'], 'a class whose people are not shown');
    lacks(hidden, ['Nobody is in this class yet'], 'a class whose people are not shown');
    nobody(hidden, 'a class whose people are not shown');
    // Five rows, and the class counts seven: the five are shown and the two are said.
    state = recent(fresh()); state.members = 7;
    const short = (await page()).roster;
    has(short, ['</dl><div class="notice warn" role="status" data-tros="fewer">People in this class who are not shown here: 2</div><div class="tros-sheet">', '<dd>5</dd>'], 'a list shorter than the class');
    assert.equal(count(short, 'data-tros-learner="'), 5);
    // Somebody who left is not somebody missing.
    state = recent(fresh()); state.left = 4;
    lacks((await page()).roster, ['data-tros="fewer"'], 'a class four people left');
    // A count that could not be read claims nothing, and the list is drawn.
    state = recent(fresh()); state.down.add('cohort_members');
    const uncounted = (await page()).roster;
    lacks(uncounted, ['data-tros="fewer"', 'role="alert"'], 'the page with the count unread');
    assert.equal(count(uncounted, 'data-tros-learner="'), 5);
    clean(uncounted, 'the page with the count unread');
    state = recent(fresh()); state.roster = []; state.down.add('cohort_members');
    has((await page()).roster, ['data-tros="none">Nobody is in this class yet.'], 'an empty class with the count unread');

    // The version's number could not be read: left out, and everything else is there.
    state = recent(fresh()); state.down.add('course_versions');
    const unversioned = (await page()).roster;
    has(unversioned, ['data-tros-status="open">Open</span></li><li>Starts <time'], 'the page with the version unread');
    assert.equal(count(unversioned, 'data-tros-learner="'), 5);
    clean(unversioned, 'the page with the version unread');

    // The classes could not be read: said, with the way back, and the people are not asked for.
    state = recent(fresh()); state.down.add('cohorts'); calls.length = 0;
    const lost = (await page()).roster;
    has(lost, [`<div class="container section tros-page" data-tros="classes-unread"><p class="eyebrow"><a href="/teach/${COURSE}">Teaching · <bdi>${TITLE}</bdi></a> · <a href="/teach/${COURSE}/cohorts">Dated classes</a></p><div class="notice warn" role="alert">The classes of this course could not be read just now. Nothing was changed. Load the page again.</div><ul class="tros-foot">`], 'the page with the classes unread');
    nobody(lost, 'the page with the classes unread');
    clean(lost, 'the page with the classes unread');
    assert.equal(asked('cohort_learner_progress').length, 0);
    // The course could not be read: said, and nothing else is asked for.
    state = recent(fresh()); state.down.add('courses'); calls.length = 0;
    const gone = (await page()).roster;
    has(gone, ['<div class="container section tros-page" data-tros="unread"><p class="eyebrow"><a href="/teach">Teaching</a></p><div class="notice warn" role="alert">This course could not be read just now. Nothing was changed. Load the page again.</div><ul class="tros-foot"><li><a href="/teach">Back to my courses</a></li></ul></div>'], 'the page with the course unread');
    clean(gone, 'the page with the course unread');
    assert.equal(asked('cohorts').length + asked('cohort_learner_progress').length, 0);
    lacks(seen.logs.slice(-6000), ['⨯ Error'], 'the server log');

    // Not there, for each way of not being there, and the people are never asked for.
    calls.length = 0;
    state = recent(fresh());
    assert.equal((await get(pathOf(ELSEWHERE))).status, 404, 'a class that is not this course’s');
    assert.equal((await get(pathOf(AUTUMN, ELSEWHERE))).status, 404, 'a course that is not there');
    assert.equal((await get(pathOf('not-an-id'))).status, 404, 'an address that is no id');
    state.course.created_by = SOMEBODY_ELSE;
    assert.equal((await get(PAGE)).status, 404, 'somebody else’s course');
    assert.equal(asked('cohort_learner_progress').length, 0, 'the people were asked for on a page that is not there');
    // Signed out: sent to sign in, to come back here, with nothing read.
    state = recent(fresh()); calls.length = 0;
    const out = await get(PAGE, 'en', {});
    assert.ok([302, 303, 307].includes(out.status), `signed out answered ${out.status}`);
    assert.equal(new URL(out.headers.get('location'), origin).pathname + new URL(out.headers.get('location'), origin).search, `/sign-in?next=/teach/${COURSE}/cohorts/${AUTUMN}`);
    assert.equal(asked('courses').length + asked('cohort_learner_progress').length, 0);
    console.log('Teach roster with no list: either switch off, or unread, said without asking for the people; a gateway, a raised sentence and a session that ran out said as unread and a policy as not the reader’s, with none of the database’s words; an empty class; a class that counts people the list does not show, said by how many and never called empty; a count or a version that could not be read claims nothing; the classes and the course unread said in place; four ways of not being there answered 404; signed out sent to sign in.');
  }

  // ------------------------------------------------------- other languages
  {
    state = recent(fresh());
    const ar = (await page('ar')).roster;
    has(ar, [
      `<div class="container section tros-page" data-tros="page"><p class="eyebrow"><a href="/teach/${COURSE}">التدريس · <bdi>${TITLE}</bdi></a> · <a href="/teach/${COURSE}/cohorts">صفوف محدَّدة بتاريخ</a></p><h1><bdi>Synthetic autumn class</bdi></h1><p class="lede">من في هذا الصف، وإلى أين وصل كل واحد منهم في الإصدار الذي يدرسه الصف.</p>`,
      'data-tros-status="open">مفتوح</span></li><li>الإصدار: 2</li><li>يبدأ: <time dateTime="2026-09-01T09:00:00+00:00">',
      '<dt>في الصف</dt><dd>5</dd>', '<dt>أنهى الدروس</dt><dd>1</dd>', '<dt>يتقدّم في الدروس</dt><dd>1</dd>', '<dt>قد يحتاجون إلى تذكير</dt><dd>3</dd>', '<dt>متوسط الإنجاز</dt><dd>',
      'data-tros="sheet">نزّل هذه القائمة كجدول بيانات</a><p class="muted">السطور نفسها التي في هذه الصفحة ولا شيء غيرها. الملف بالإنجليزية.</p>',
      '<span class="badge neutral">غير مسجّل بعد</span>', '<p>غير مسجّل في الإصدار الذي يدرسه هذا الصف</p><p class="muted">لم يُفتح أي درس بعد</p>',
      '<span class="badge neutral">أيام بلا نشاط: 20</span>', '<p class="muted">دروس بُدئت ولم تكتمل: 2</p><p class="muted">آخر مرة فُتح فيها درس: <time',
      '<span class="badge neutral">لم يبدأ بعد</span>', '<span class="badge neutral">يتقدّم في الدروس</span>', '<span class="badge">أنهى الدروس</span>',
      '<li>انضم: <time dateTime="2026-09-04T09:00:00+00:00">', '<li>التسجيل: ',
      '<div class="notice">تعرض هذه الصفحة أسماء من في هذا الصف وتقدّمهم في الدروس،', '<p class="muted tros-copy">النسخة التي خرجت من الموقع تبقى حيث وضعتها،',
      '>العودة إلى الصفوف</a></li>', '>العودة إلى الدورة</a></li>',
    ], 'the page in Arabic');
    clean(ar, 'the page in Arabic');
    noEnglish(ar, 'the page in Arabic');
    lacks(ar, ['lang="en"', 'dir="ltr"'], 'the page in Arabic');
    // The same check does find English where there is some.
    assert.throws(() => noEnglish('<p>Who is in this class</p>', 'a sentence in English'), /says something in Latin letters/);

    // Every other thing it can say, in Arabic and with nothing in Latin letters.
    for (const [what, set, sentence] of [
      ['the list off', (s) => { s.flags['delivery.analytics'] = false; }, 'data-tros-unshown="off">هذه القائمة متوقفة في هذا الموقع الآن، فلا يُعرض هنا أحد ممن في هذا الصف. التواريخ والحالة أعلاه تخص الصف نفسه ولا تتوقف على هذه القائمة.</div>'],
      ['the people unread', (s) => s.down.add('cohort_learner_progress'), 'data-tros-unshown="unread">تعذّرت الآن قراءة من في هذا الصف. لم يتغيّر شيء. حمّل الصفحة من جديد.</div>'],
      ['the people refused', (s) => { s.refuse.cohort_learner_progress = refusal(403, '42501', 'SYNTHETIC-DATABASE permission denied'); }, 'data-tros-unshown="notYours">لا يُعرض من في هذا الصف إلا للمعلّم الذي أنشأه.</div>'],
      ['nobody in it', (s) => { s.roster = []; }, 'data-tros="none">لا أحد في هذا الصف بعد. المتعلّم ينضم إليه بنفسه، أو يضم الوليّ طفله إليه. لا تستطيع أن تضع أحدًا فيه.</p>'],
      ['people not shown', (s) => { s.roster = []; s.members = 3; }, 'data-tros="fewer">في هذا الصف ولا يُعرضون هنا: 3</div>'],
      ['a version with no lessons', (s) => { s.roster.find((r) => r.learner_profile_id === NOT_STARTED).lessons_in_version = 0; }, '<p>ليس في هذا الإصدار دروس</p>'],
      ['the classes unread', (s) => s.down.add('cohorts'), 'role="alert">تعذّرت قراءة صفوف هذه الدورة الآن. لم يتغيّر شيء. حمّل الصفحة من جديد.</div>'],
      ['the course unread', (s) => s.down.add('courses'), 'role="alert">تعذّرت قراءة هذه الدورة الآن. لم يتغيّر شيء. حمّل الصفحة من جديد.</div>'],
    ]) {
      state = recent(fresh()); set(state);
      const other = (await page('ar')).roster;
      has(other, [sentence], `the page in Arabic with ${what}`);
      clean(other, `the page in Arabic with ${what}`);
      noEnglish(other, `the page in Arabic with ${what}`);
    }
    // A class with no end, and one in each other state.
    state = recent(fresh());
    for (const [which, word] of [[SPRING, 'لم يُفتح بعد'], [PAST, 'مغلق'], [DROPPED, 'ملغى']]) {
      const other = (await page('ar', pathOf(which))).roster;
      has(other, [`">${word}</span>`], `the class ${which} in Arabic`);
      noEnglish(other, `the class ${which} in Arabic`);
    }
    has((await page('ar', pathOf(SPRING))).roster, ['<li>بلا تاريخ انتهاء</li>'], 'a class with no end in Arabic');

    // Persian: every number in its own digits, and no Latin digit outside a moment's own markup.
    state = recent(fresh());
    const fa = (await page('fa')).roster;
    has(fa, ['<dd>۵</dd>', '<dd>۳</dd>', '۲۰</span>', '>نسخه'], 'the page in Persian');
    const faText = words(fa.replace(/<time[^>]*>/g, '<time>').replace(/style="[^"]*"/g, ''));
    assert.equal(/[0-9]/.test(faText), false, `the page in Persian has a Latin digit in what it says: ${(faText.match(/[^\s]*[0-9][^\s]*/g) ?? []).slice(0, 8).join(' ')}`);
    assert.ok(/[۰-۹]/.test(faText));
    noEnglish(fa, 'the page in Persian');

    // A language held for review: the page in English, and marked as English for whoever reads it aloud.
    const held = (await page('ha')).roster;
    has(held, ['<div class="container section tros-page" lang="en" dir="ltr" data-tros="page">', '<dt>In the class</dt>', '<span class="badge neutral">Has not started</span>', 'data-tros="sheet">Download this list as a spreadsheet</a>'], 'the page for a language held for review');
    console.log('Teach roster in other languages: every sentence of the page in Arabic with nothing in Latin letters left but a name and the zone of a moment, for the list, for the list off, unread, refused, empty, shorter than the class, a version with no lessons, and the classes and the course unread; Persian in its own digits throughout; a language held for review reads it in English, marked as English.');
  }

  // ---------------------------------------------------------------- the file
  {
    // The page says the file is English and holds the same rows: it is, and it does, whatever language asks.
    state = recent(fresh()); calls.length = 0;
    const file = await get(FILE, 'ar');
    assert.equal(file.status, 200);
    assert.match(file.headers.get('content-type'), /^text\/csv/);
    assert.match(file.headers.get('content-disposition'), /^attachment; filename="[^"]+\.csv"$/);
    const csv = await file.text();
    has(csv, ['Learner', 'Adult or child', 'Where they are', 'Not enrolled yet', 'No activity for 20 days', 'Not started', 'In progress', 'Finished', ...NAMES], 'the file');
    assert.equal(/[\u0600-\u06FF]/.test(csv.replaceAll('متعلّم اصطناعي', '').replaceAll(TITLE, '')), false, 'the file has Arabic in it that is not a name');
    // Recorded once, before it was handed over.
    assert.deepEqual(asked('log_cohort_roster_export').map((c) => c.payload), [{ p_cohort_id: AUTUMN }]);
    // A copy that could not be recorded is not made.
    state = recent(fresh()); state.refuse.log_cohort_roster_export = refusal(400, 'P0001', DATABASE_SENTENCE);
    const unrecorded = await get(FILE);
    assert.equal(unrecorded.status, 409);
    const told = await unrecorded.text();
    lacks(told, ['SYNTHETIC-DATABASE', ...NAMES], 'the file that was not made');
    // Signed out, the list off, and an empty class: no file, and nothing recorded.
    calls.length = 0;
    state = recent(fresh());
    assert.equal((await get(FILE, 'en', {})).status, 401);
    state.roster = [];
    assert.equal((await get(FILE)).status, 404);
    assert.equal(asked('log_cohort_roster_export').length, 0, 'a copy that was not made was recorded');
    console.log('Teach roster file: English headings and English words for where a learner stands whatever language asks, with every name on the page in it; recorded once before it is handed over; not made when it cannot be recorded, and none of the database’s words said; nothing made or recorded signed out or for an empty class.');
  }

  // ----------------------------------------------------------- in a browser
  if (process.env.RESPONSIVE_PLAYWRIGHT && process.env.RESPONSIVE_CHROME) {
    const { chromium } = await import(pathToFileURL(process.env.RESPONSIVE_PLAYWRIGHT).href);
    browser = await chromium.launch({ executablePath: process.env.RESPONSIVE_CHROME, headless: true, args: ['--no-sandbox'] });
    // The device is three hours ahead of the server, so a moment drawn on the wrong clock is seen to be.
    const ZONE = 'Africa/Kampala';
    const visit = async (code, width, path = PAGE) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'en', timezoneId: ZONE, acceptDownloads: true });
      await context.addCookies([
        { name: 'sb-127-auth-token', value: `base64-${encode(session)}`, url: origin },
        { name: 'ayahspring_locale', value: code, url: origin },
      ]);
      const tab = await context.newPage();
      const errors = []; tab.on('pageerror', (e) => errors.push(String(e)));
      // A page that does not match what the server sent is said on the console, and is an error here.
      // What the server wrote in its own log about a read this script broke on purpose is passed on to the
      // browser's console by the development server, and is not the page's.
      tab.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|teach class roster: /.test(m.text())) errors.push(m.text().slice(0, 400)); });
      tab.on('dialog', (d) => { errors.push(`a browser dialog: ${d.message()}`); d.dismiss().catch(() => {}); });
      // The page changes nothing: it sends nothing but reads, and nothing in the browser talks to the database itself.
      const sent = []; tab.on('request', (r) => { if (r.method() !== 'GET') sent.push(`${r.method()} ${r.url()}`); });
      const direct = []; tab.on('request', (r) => { if (r.url().includes('/rest/v1/') || r.url().includes('/auth/v1/')) direct.push(r.url()); });
      await tab.goto(`${origin}${path}`, { waitUntil: 'networkidle' });
      return { context, tab, errors, sent, direct };
    };
    // For a person to look at, when asked: TEACH_ROSTER_SHOTS names a directory.
    const shots = process.env.TEACH_ROSTER_SHOTS;
    const shoot = async (tab, name) => { if (shots) await tab.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); };
    // Nothing on the page is wider than its window. A word too long for its box sticks out of it without making
    // the box, or always the page, any wider, so every run of text is measured as well as the page; what sticks
    // out is named, so the failure says where to look.
    const fits = async (tab, what) => {
      const { scroll, width, out, wide } = await tab.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const page = document.querySelector('.tros-page');
        const found = []; const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT); const range = document.createRange();
        for (let node = walker.nextNode(); node && found.length < 6; node = walker.nextNode()) {
          if (!node.textContent.trim()) continue;
          range.selectNodeContents(node);
          for (const box of range.getClientRects()) {
            if (box.width > 0 && (box.right > limit + 1 || box.left < -1)) { found.push(`${node.parentElement.tagName.toLowerCase()}.${String(node.parentElement.className)} "${node.textContent.trim().slice(0, 40)}" ${Math.round(box.left)}..${Math.round(box.right)}`); break; }
          }
        }
        for (const field of page.querySelectorAll('a, .progress, .badge')) {
          const box = field.getBoundingClientRect();
          if (box.width > 0 && (box.right > limit + 1 || box.left < -1)) found.push(`${field.tagName.toLowerCase()}.${String(field.className)} ${Math.round(box.left)}..${Math.round(box.right)}`);
        }
        // Whatever else makes the page wider than its window, wherever it is: the innermost boxes that stick out.
        const wide = [];
        const outside = (e) => { const box = e.getBoundingClientRect(); return box.width > 0 && (box.right > limit + 1 || box.left < -1); };
        for (const e of document.querySelectorAll('main *')) {
          if (wide.length >= 6) break;
          if (outside(e) && ![...e.children].some(outside)) wide.push(`${e.tagName.toLowerCase()}.${String(e.className)} "${e.textContent.trim().slice(0, 30)}" ${Math.round(e.getBoundingClientRect().left)}..${Math.round(e.getBoundingClientRect().right)}`);
        }
        return { scroll: document.documentElement.scrollWidth, width: limit, out: found, wide };
      });
      assert.deepEqual(out, [], `${what}: outside a window of ${width}`);
      assert.ok(scroll <= width + 1, `${what}: the page is ${scroll} wide in a window of ${width}; outside it: ${wide.join(' | ')}`);
    };
    const card = (tab, which) => tab.locator(`[data-tros-learner="${which}"]`);
    // Names with no place to break, in Latin letters and in Arabic ones, and numbers as long as they get.
    const long = (s) => {
      s.course.title = `Synthetic ${'courseTitleWithNoPlaceToBreak'.repeat(4)}`;
      s.classes.find((c) => c.id === AUTUMN).title = `Synthetic ${'classNameWithNoPlaceToBreak'.repeat(4)}`;
      s.roster.find((r) => r.learner_profile_id === QUIET).display_name = `Synthetic ${'learnerNameWithNoPlaceToBreak'.repeat(4)}`;
      s.roster.find((r) => r.learner_profile_id === NOT_ENROLLED).display_name = 'متعلّم'.repeat(40);
      Object.assign(s.roster.find((r) => r.learner_profile_id === WORKING), { lessons_completed: 123456, lessons_in_progress: 98765, lessons_in_version: 234567 });
      // The class counts more people than the list shows. (The stand-in sends a row for each, so not millions.)
      s.members = 1239;
      return s;
    };

    // The page at a phone's width, in Arabic and in English.
    for (const code of ['ar', 'en']) {
      state = long(recent(fresh()));
      const { context, tab, errors, sent, direct } = await visit(code, 320);
      await fits(tab, `the page in ${code} at 320`);
      await shoot(tab, `roster-${code}-320`);
      assert.equal(await tab.evaluate(() => document.documentElement.dir), code === 'ar' ? 'rtl' : 'ltr');
      assert.equal(await tab.locator('.tros-list').evaluate((e) => getComputedStyle(e).direction), code === 'ar' ? 'rtl' : 'ltr', 'the list is laid out as its reader reads');
      assert.equal(await tab.locator('[data-tros-learner]').count(), 5);
      await tab.locator('[data-tros="fewer"]').waitFor();
      // A finger finds the one thing there is to press.
      const small = await tab.locator('.tros-page button, .tros-page a.btn, .tros-page input, .tros-page select').evaluateAll((all) => all.map((e) => ({ box: e.getBoundingClientRect(), what: `${e.tagName.toLowerCase()} ${e.getAttribute('data-tros') ?? ''}` })).filter(({ box }) => box.height < 44 || box.width < 44).map(({ box, what }) => `${what} ${Math.round(box.width)}x${Math.round(box.height)}`));
      assert.deepEqual(small, [], 'something to press is smaller than a finger');
      assert.equal(await tab.locator('.tros-page a.btn').count(), 1);
      // A moment is on the reader's clock once the page is in a browser: the class's two, the day joined, the last lesson.
      await tab.waitForFunction(() => [...document.querySelectorAll('.tros-page time')].every((t) => !/UTC/.test(t.textContent)));
      assert.equal(await tab.locator('.tros-page time').count(), 2 + 5 + 3, 'the class’s two moments, five days joined and three last lessons');
      assert.match(await tab.locator('.tros-page > .tros-facts time').first().textContent(), code === 'ar' ? /12:00/ : /12:00\sPM/);
      assert.match(await card(tab, DONE).locator('.tros-facts time').textContent(), code === 'ar' ? /12:00/ : /Sep 2, 2026, 12:00\sPM/);
      // The bar is as long as the share done, and no longer than its card.
      const bar = await card(tab, QUIET).locator('.progress').evaluate((e) => ({ whole: e.getBoundingClientRect().width, done: e.firstElementChild.getBoundingClientRect().width }));
      assert.ok(Math.abs(bar.done / bar.whole - 0.3) < 0.02, `the bar of somebody 30 in a hundred through is ${bar.done} of ${bar.whole}`);
      assert.deepEqual(errors, []);
      assert.deepEqual(sent, [], 'the page sent something that is not a read');
      assert.deepEqual(direct, [], 'the browser talked to the database itself');
      await context.close();
    }

    // The other things the page can be, at a phone's width in Arabic: the list off, unread, empty, and shorter than the class with nobody shown.
    for (const [what, set, mark] of [
      ['off', (s) => { s.flags['learning.cohorts'] = false; }, '[data-tros-unshown="off"]'],
      ['unread', (s) => s.down.add('cohort_learner_progress'), '[data-tros-unshown="unread"]'],
      ['empty', (s) => { s.roster = []; s.members = null; }, '[data-tros="none"]'],
      ['hidden', (s) => { s.roster = []; }, '[data-tros="fewer"]'],
      ['classes-unread', (s) => s.down.add('cohorts'), '[data-tros="classes-unread"]'],
    ]) {
      state = long(recent(fresh())); set(state);
      const { context, tab, errors } = await visit('ar', 320);
      await tab.locator(mark).waitFor();
      await fits(tab, `the page in ar at 320, ${what}`);
      await shoot(tab, `roster-${what}-ar-320`);
      assert.equal(await tab.locator('[data-tros-learner]').count(), 0);
      assert.deepEqual(errors, []);
      await context.close();
    }

    // A tablet and a desk, in English: nothing outside the window, and the numbers side by side.
    for (const width of [768, 1280]) {
      state = long(recent(fresh()));
      const { context, tab, errors } = await visit('en', width);
      await fits(tab, `the page in en at ${width}`);
      await shoot(tab, `roster-en-${width}`);
      const tops = await tab.locator('[data-tros-stat]').evaluateAll((all) => all.map((e) => Math.round(e.getBoundingClientRect().top)));
      assert.ok(new Set(tops).size < tops.length, `at ${width} the five numbers are each on a line of their own`);
      assert.deepEqual(errors, []);
      await context.close();
    }

    // The door to the file: one press, one file, recorded once, and the page still there.
    {
      state = recent(fresh()); calls.length = 0;
      const { context, tab, errors, sent, direct } = await visit('ar', 320);
      const [download] = await Promise.all([tab.waitForEvent('download'), tab.locator('[data-tros="sheet"]').click()]);
      assert.match(download.suggestedFilename(), /\.csv$/);
      await download.path();
      assert.equal(asked('log_cohort_roster_export').length, 1, 'one copy, recorded once');
      assert.equal(await tab.locator('[data-tros-learner]').count(), 5);
      assert.deepEqual(errors, []);
      assert.deepEqual(sent, []);
      assert.deepEqual(direct, []);
      await context.close();
    }
    console.log('Teach roster in a browser: nothing of the page outside a window of 320 in Arabic or English with a course, a class and learners whose names cannot break, in Latin letters and in Arabic ones, and numbers as long as they get, nor with the list off, unread, empty, hidden or the classes unread, nor at 768 or 1280; the one thing to press 44 high at least; on a device three hours ahead every moment on its clock; a bar as long as the share done; one press of the door downloads one file, recorded once; nothing sent that is not a read, no browser dialog, no page that does not match its server, no request from the browser to the database.');
  } else {
    console.log('Teach roster in a browser: SKIPPED (RESPONSIVE_PLAYWRIGHT and RESPONSIVE_CHROME are not set).');
  }
  console.log('Teach roster HTTP smoke passed. Not real Auth, RLS or the database’s own rules; every course, class, learner, number and answer in it is invented, and no speaker of any language but English has read a sentence of it.');
} catch (e) { console.error(seen.logs.slice(-4000)); throw e; }
finally {
  if (browser) await browser.close();
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
