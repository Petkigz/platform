// A teacher's dated classes on the real Next /teach/[courseId]/cohorts page,
// and the /api/teach/classes route, against an entirely synthetic loopback
// Auth/REST API. This is not evidence about hosted Supabase, JWT validation,
// RLS, or the rules inside create_cohort(), set_cohort_status(),
// set_cohort_join_window() or set_cohort_capacity(): the stand-in does what
// it is asked, and refuses only when this script tells it to, in a sentence
// this script hands it. No real teacher, course, class or learner is in it;
// every name and sentence here is invented.
//
// What it does show: the page in English, in Arabic, in Persian digits, and
// in English for a language held for review; that nothing in it is English
// for an Arabic reader but a name and what somebody typed; what is drawn and
// what is offered for each state a class can be in, with dated classes
// switched on and off; what is said when a read fails, in place of the page
// that says the site broke; what the route sends for each of its four
// actions and what it answers to each refusal, by name, with none of the
// database's words in the reply; and, in a browser, that a phone 320 wide
// shows all of it with names that have no place to break, that one press
// sends one request, that closing and cancelling ask first, and that a
// refusal leaves what was typed where it was.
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
const DATABASE_SENTENCE = 'SYNTHETIC-DATABASE relation "cohorts" is locked';
const GATEWAY = '<html>SYNTHETIC-DATABASE gateway</html>';
const id = (n) => `c0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const COURSE = id(1);
const DRAFT = id(12);
const PUBLISHED = id(11);
const OLDER = id(10);
const SPRING = id(301);
const AUTUMN = id(302);
const PAST = id(303);
const DROPPED = id(304);
const NOBODYS = id(999);
const TITLE = 'Synthetic course مقرّر اصطناعي';
const SOMEBODY_ELSE = '7a000000-0000-4000-8000-000000000007';

const fresh = () => ({
  course: { id: COURSE, slug: 'synthetic-course', title: TITLE, created_by: user.id },
  // Newest first, as the page asks for them.
  versions: [
    { id: DRAFT, version_number: 4, version_status: 'draft' },
    { id: PUBLISHED, version_number: 3, version_status: 'published' },
    { id: OLDER, version_number: 2, version_status: 'published' },
  ],
  classes: [
    // Not open yet, no end, no limit, joining closes when it starts.
    { id: SPRING, course_id: COURSE, course_version_id: PUBLISHED, title: 'Synthetic spring class', description: 'Synthetic words about the spring class.', starts_at: '2031-03-01T09:00:00+00:00', ends_at: null, capacity: null, status: 'draft', join_closes_at: '2031-03-01T09:00:00+00:00' },
    // Open, with an end, a limit, and joining that closes after it starts.
    { id: AUTUMN, course_id: COURSE, course_version_id: OLDER, title: 'Synthetic autumn class', description: null, starts_at: '2031-09-01T09:00:00+00:00', ends_at: '2031-12-01T09:00:00+00:00', capacity: 12, status: 'open', join_closes_at: '2031-09-15T09:00:00+00:00' },
    // Closed to new joiners long ago, and full.
    { id: PAST, course_id: COURSE, course_version_id: OLDER, title: 'صف اصطناعي', description: null, starts_at: '2026-01-10T09:00:00+00:00', ends_at: '2026-06-01T09:00:00+00:00', capacity: 5, status: 'closed', join_closes_at: '2026-01-10T09:00:00+00:00' },
    { id: DROPPED, course_id: COURSE, course_version_id: PUBLISHED, title: 'Synthetic dropped class', description: null, starts_at: '2031-05-01T09:00:00+00:00', ends_at: null, capacity: null, status: 'cancelled', join_closes_at: '2031-05-01T09:00:00+00:00' },
  ],
  members: [
    ...[1, 2, 3].map(() => ({ cohort_id: AUTUMN, status: 'active' })), { cohort_id: AUTUMN, status: 'left' },
    ...[1, 2, 3, 4, 5].map(() => ({ cohort_id: PAST, status: 'active' })),
  ],
  // Whether the site has dated classes switched on.
  enabled: true,
  // Reads that answer a gateway's page: table and function names.
  down: new Set(),
  // What each write answers, by function: nothing here means it is done. 'gateway', [status, body] for a refusal,
  // { value } for an answer in a shape of this script's choosing, or a list of those, one for each time asked.
  write: {},
  delay: 0,
  made: 900,
});
let state = fresh();

const calls = [];
const refusal = (status, code, message) => [status, { code, message, details: null, hint: null }];
const raised = (message) => refusal(400, 'P0001', message);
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
  // What a write answers: what this script said it would, or what `apply` makes once it has done it.
  const answer = async (apply) => {
    if (state.delay) await new Promise((r) => setTimeout(r, state.delay));
    let what = state.write[name];
    if (Array.isArray(what) && what.length && !(typeof what[0] === 'number' && what.length === 2 && what[1] && typeof what[1] === 'object' && 'code' in what[1])) what = what.shift();
    if (what === undefined || what === 'ok') {
      const made = apply();
      // A function that returns nothing answers with no body at all.
      if (made === undefined) { res.writeHead(204); return res.end(); }
      return send(made);
    }
    if (what === 'gateway') return gateway();
    if (Array.isArray(what)) { res.writeHead(what[0]); return send(what[1]); }
    return send(what.value);
  };
  if (path === '/rest/v1/rpc/setting_bool') {
    if (state.down.has('setting_bool')) return gateway();
    return send(payload?.p_key === 'learning.cohorts' ? state.enabled : false);
  }
  if (!signedIn) { res.writeHead(401); res.end('{}'); return; }
  if (state.down.has(name)) return gateway();
  if (path === '/rest/v1/rpc/has_role') return send(false);
  if (path === '/rest/v1/rpc/notification_badge') return send(0);

  // ------------------------------------------------------------- the reads
  if (req.method === 'GET') {
    if (name === 'courses') {
      // An address that is not an id is refused by the database in its own way.
      if (eq('id') === 'not-an-id') { res.writeHead(400); return send({ code: '22P02', message: 'SYNTHETIC-DATABASE invalid input syntax for type uuid: "not-an-id"', details: null, hint: null }); }
      return send(state.course && eq('id') === state.course.id ? [state.course] : []);
    }
    if (name === 'course_versions') return send(state.versions);
    if (name === 'cohorts') return send(state.classes.filter((c) => c.course_id === eq('course_id')).sort((a, b) => a.starts_at.localeCompare(b.starts_at)));
    if (name === 'cohort_members') return send(state.members.filter((m) => (among('cohort_id') ?? []).includes(m.cohort_id)));
    if (name === 'languages') return send([{ code: 'en', native_name: 'English', english_name: 'English', direction: 'ltr' }]);
    return send([]);
  }

  // ------------------------------------------------------------ the writes
  if (name === 'create_cohort') {
    return answer(() => {
      const row = { id: id(state.made += 1), course_id: payload.p_course_id, course_version_id: payload.p_course_version_id, title: payload.p_title, description: payload.p_description, starts_at: payload.p_starts_at, ends_at: payload.p_ends_at, capacity: payload.p_capacity, status: 'draft', join_closes_at: payload.p_join_closes_at ?? payload.p_starts_at };
      state.classes.push(row);
      return row.id;
    });
  }
  if (name === 'set_cohort_status') {
    return answer(() => { state.classes.find((c) => c.id === payload.p_cohort_id).status = payload.p_status; });
  }
  if (name === 'set_cohort_join_window') {
    return answer(() => {
      // The database writes a moment its own way: the same instant, spelt differently.
      const at = new Date(payload.p_join_closes_at).toISOString().replace('.000Z', '+00:00');
      state.classes.find((c) => c.id === payload.p_cohort_id).join_closes_at = at;
      return at;
    });
  }
  if (name === 'set_cohort_capacity') {
    return answer(() => { state.classes.find((c) => c.id === payload.p_cohort_id).capacity = payload.p_capacity; return payload.p_capacity; });
  }
  if (path.startsWith('/rest/v1/rpc/')) return send({});
  res.writeHead(404); res.end('{}');
});
await new Promise((r) => fake.listen(0, '127.0.0.1', r));
const root = resolve(import.meta.dirname, '..');
const asked = (name) => calls.filter((c) => c.name === name);
const WRITES = ['create_cohort', 'set_cohort_status', 'set_cohort_join_window', 'set_cohort_capacity', 'join_cohort', 'leave_cohort'];
const written = () => calls.filter((c) => WRITES.includes(c.name) || (c.method !== 'GET' && !c.path.startsWith('/rest/v1/rpc/')));

const reservation = createServer(); await new Promise((r) => reservation.listen(0, '127.0.0.1', r));
const port = reservation.address().port; await new Promise((r) => reservation.close(r));
const next = spawn(process.execPath, [resolve(root, 'node_modules/next/dist/bin/next'), 'dev', '-H', '0.0.0.0', '-p', String(port)], {
  cwd: resolve(root, 'web'), detached: true,
  env: { PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR, NEXT_TELEMETRY_DISABLED: '1', NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${fake.address().port}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'fake-anon' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
const seen = { logs: '' };
const origin = `http://localhost:${port}`;
const PAGE = `/teach/${COURSE}/cohorts`;

// The page itself: its one <div class="… tcls-page">, without the comments
// React puts between two pieces of text, or the entities it writes an
// apostrophe and a quotation mark as.
const tidy = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '').replaceAll('<!-- -->', '').replaceAll('&#x27;', '\'').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
const pageOf = (html) => { const from = html.indexOf('<div class="container section tcls-page"'); const to = html.indexOf('</main>', from); return from < 0 ? '' : html.slice(from, to < 0 ? undefined : to); };
const has = (html, sentences, what) => { for (const sentence of sentences) assert.ok(html.includes(sentence), `${what} lacks "${sentence}"\n${html.slice(0, 16000)}`); };
const lacks = (html, sentences, what) => { for (const sentence of sentences) assert.ok(!html.includes(sentence), `${what} still says "${sentence}"\n${html.slice(0, 16000)}`); };
const count = (html, piece) => html.split(piece).length - 1;
const cardOf = (html, which) => { const from = html.indexOf(`<article class="card tcls-card" data-tcls-class="${which}"`); return from < 0 ? '' : html.slice(from, html.indexOf('</article>', from) + '</article>'.length); };

// The route's own English, for somebody reading a reply by hand. The page prints none of it.
const SAID = {
  signedOut: 'Sign in first.',
  notYours: 'Only the author of this course can do that.',
  gone: 'That is no longer there.',
  off: 'Dated classes are switched off, so a class cannot be made or opened.',
  version: 'A class needs an active course and a published version of it.',
  name: 'Give the class a name, in no more than 120 characters.',
  about: 'Keep the words about the class to no more than 2000 characters.',
  starts: 'A class starts later than now.',
  ends: 'A class ends after it starts.',
  places: 'Places are a whole number, one or more, or nothing for no limit.',
  tooSmall: 'There are already more people in the class than that.',
  joinBy: 'Joining closes later than now, and no later than the class ends.',
  moved: 'That class is not in the state this was asked for.',
  late: 'That class was due to start already and cannot be opened.',
  refused: 'It was not recorded.',
  unsure: 'The answer could not be read.',
};
const HTTP = { signedOut: 401, notYours: 403, gone: 404, off: 409, version: 409, tooSmall: 409, moved: 409, late: 409, unsure: 502, name: 422, about: 422, starts: 422, ends: 422, places: 422, joinBy: 422, refused: 422 };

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
  const page = async (code = 'en') => {
    const response = await get(PAGE, code);
    assert.equal(response.status, 200, `${PAGE} in ${code}\n${seen.logs.slice(-2000)}`);
    const html = tidy(await response.text());
    const classes = pageOf(html);
    if (process.env.SMOKE_DUMP === `page:${code}`) console.log(classes);
    return { html, classes };
  };
  const send = async (body, headers = { cookie }) => {
    const response = await fetch(`${origin}/api/teach/classes`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(120000) });
    const text = await response.text();
    let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
    return { status: response.status, json, text };
  };

  // What is left of the page when everything that is a name or was typed by somebody is taken out: the course's
  // title, a class's name and the words about it.
  const words = (html) => {
    const said = [...html.matchAll(/(?:aria-label|placeholder)="([^"]*)"/g)].map((m) => m[1]).join(' ');
    return `${html.replace(/<bdi[^>]*>[\s\S]*?<\/bdi>/g, ' ').replace(/<textarea[^>]*>[\s\S]*?<\/textarea>/g, ' ').replace(/<[^>]+>/g, ' ')} ${said}`;
  };
  // A page in a script that is not Latin has, outside those, no word in Latin letters at all but the name of a
  // time zone, which is the same in every language: the server writes a moment in UTC and says so.
  const noEnglish = (html, what) => {
    const text = words(html).replace(/\bUTC\b/g, ' ');
    const found = text.match(/[A-Za-z]{2,}[A-Za-z' ]*/g) ?? [];
    assert.deepEqual(found, [], `${what} says something in Latin letters\n${text.replace(/\s+/g, ' ').slice(0, 6000)}`);
  };
  // Nothing of the database's, and nothing JavaScript makes of a value that is not there.
  const clean = (html, what) => {
    lacks(html, ['SYNTHETIC-DATABASE', 'undefined', 'NaN', '[object', 'null', 'Something went wrong', '{number}', '{count}', '{date}', '{max}', 'Invalid Date'], what);
    // Nor a sentence's key where the sentence should be, from this part or from one it borrows a word of.
    assert.equal(/\b(?:tcls|tcrs|cparts|course|live)\.[a-z][A-Za-z]/.test(html), false, `${what} shows a key of the catalogue`);
  };

  // --------------------------------------------------------------- the page
  {
    state = fresh(); calls.length = 0;
    const { html, classes: en } = await page();
    has(en, [
      `<div class="container section tcls-page" data-tcls="page"><p class="eyebrow"><a href="/teach/${COURSE}">Teaching · <bdi>${TITLE}</bdi></a></p><h1>Dated classes</h1><p class="lede">A dated class studies one published version of this course together, from a day you choose. This page shows how many people are in each class and not who they are.</p><div class="tcls" data-tcls="classes" data-tcls-enabled="on"><form class="card tcls-card tcls-form" data-tcls-form="new" noValidate=""><h2>Make a class</h2><p class="muted">A learner, or a guardian for a child, chooses to join a class. You cannot put anybody into one.</p>`,
      // Only a published version can have a class: the draft is not offered. Newest first.
      `>Published version</label><select id="`, `<option value="${PUBLISHED}" selected="">Version: 3</option><option value="${OLDER}">Version: 2</option></select>`,
      '>Name of the class</label>', 'dir="auto" maxLength="120" value=""/>', '>A few words about it (optional)</label>', 'dir="auto" rows="3" maxLength="2000"></textarea>',
      '>Starts</label>', '>Ends</label>', '>Left empty, the class has no end date.</p>', '>Places</label>', 'class="tcls-number" inputMode="numeric"', '>Left empty, there is no limit.</p>',
      '>Joining closes</label>', '>Left empty, joining closes when the class starts. It can be moved later, until the class is closed or cancelled.</p>',
      '<p class="muted">The times you type here are on the clock of this device.</p><div class="tcls-acts"><button type="submit" class="btn" data-tcls-act="make">Make the class</button></div></form>',
      // The foot: the public page by its slug, and the way back.
      '<ul class="tcls-foot"><li><a href="/courses/synthetic-course">View the public page</a></li>', `<li><a href="/teach/${COURSE}">Back to the course</a></li></ul></div>`,
    ], 'the page');
    clean(en, 'the page');
    lacks(en, ['role="alert"', 'role="status"', 'data-tcls-refusal', 'data-tcls-done', 'data-tcls-asking', 'data-tcls-off', 'data-tcls-empty', 'data-tcls-form="none"', 'lang="en"', 'data-tcls-count="unread"'], 'the page');
    assert.equal(count(en, 'data-tcls-class="'), 4);
    assert.equal(count(en, 'type="datetime-local"'), 3 + 2, 'three moments in the form, and one for each class that can still be joined');
    // The server knows no reader's clock: a field for a moment is empty until the page is in a browser.
    assert.equal(count(en, 'type="datetime-local" value=""') + count(en, 'type="datetime-local" aria-describedby='), 5);
    assert.equal(/type="datetime-local"[^>]*value="[^"]/.test(en), false, 'a moment was written into a field by the server');
    // Earliest first, as the database hands them over.
    assert.deepEqual([...en.matchAll(/data-tcls-class="([^"]+)"/g)].map((m) => m[1]), [PAST, SPRING, DROPPED, AUTUMN]);

    // Not open yet: opened at one press, cancelled after being asked; its places and its day can be set.
    const spring = cardOf(en, SPRING);
    has(spring, [
      'data-tcls-status="draft"><div class="tcls-row"><h3 class="tcls-name"><bdi>Synthetic spring class</bdi></h3><span class="badge neutral">Not open yet</span></div><p class="tcls-about"><bdi>Synthetic words about the spring class.</bdi></p>',
      '<ul class="tcls-facts"><li>Version: 3</li><li>Starts <time dateTime="2031-03-01T09:00:00+00:00">Mar 1, 2031, 9:00 AM UTC</time></li><li>No end date</li><li data-tcls-window="atStart">Registration closes when the class starts</li><li data-tcls-count="0">In the class now: 0</li><li>No place limit</li></ul>',
      `<div class="tcls-acts"><a class="btn secondary" href="/teach/${COURSE}/cohorts/${SPRING}">How the class is getting on</a><button type="button" class="btn" data-tcls-act="open">Open for joining</button><button type="button" class="btn secondary" data-tcls-act="ask-cancelled">Cancel the class</button></div>`,
      '<form class="tcls-set" data-tcls-set="size" noValidate="">', 'value=""/><button type="submit" class="btn secondary" data-tcls-act="size" disabled="">Change the places</button>',
      '>Left empty, there is no limit. The places cannot go below the number of people already in the class: nobody is taken out to make a number true. Learners are shown how many places are taken, and a class with none left is shown as full.</p>',
      '<form class="tcls-set" data-tcls-set="window" noValidate="">', 'data-tcls-act="window" disabled="">Move the date</button>',
      '>Moving it later lets in somebody who came too late. It cannot be later than the end of the class. The times you type here are on the clock of this device.</p></form></article>',
    ], 'a class that is not open yet');
    lacks(spring, ['data-tcls-act="ask-closed"', 'Have left'], 'a class that is not open yet');

    // Open: closed or cancelled after being asked; who is in it as two numbers; its limit in the field.
    const autumn = cardOf(en, AUTUMN);
    has(autumn, [
      'data-tcls-status="open"><div class="tcls-row"><h3 class="tcls-name"><bdi>Synthetic autumn class</bdi></h3><span class="badge ">Open</span></div><ul class="tcls-facts"><li>Version: 2</li>',
      '<li>Ends <time dateTime="2031-12-01T09:00:00+00:00">Dec 1, 2031, 9:00 AM UTC</time></li><li data-tcls-window="at">Registration closes <time dateTime="2031-09-15T09:00:00+00:00">Sep 15, 2031, 9:00 AM UTC</time></li><li data-tcls-count="3">In the class now: 3</li><li>Have left: 1</li><li>Place limit: 12</li></ul>',
      'How the class is getting on</a><button type="button" class="btn secondary" data-tcls-act="ask-closed">Close to new joiners</button><button type="button" class="btn secondary" data-tcls-act="ask-cancelled">Cancel the class</button></div>',
      'value="12"/><button type="submit" class="btn secondary" data-tcls-act="size" disabled="">Change the places</button>',
    ], 'an open class');
    lacks(autumn, ['data-tcls-act="open"', 'tcls-about'], 'an open class');

    // Closed and cancelled: read, and nothing left to do but look at how it is getting on.
    const past = cardOf(en, PAST);
    has(past, [
      'data-tcls-status="closed"><div class="tcls-row"><h3 class="tcls-name"><bdi>صف اصطناعي</bdi></h3><span class="badge neutral">Closed</span></div>',
      '<li data-tcls-window="closed">Registration has closed</li><li data-tcls-count="5">In the class now: 5</li><li>Place limit: 5</li></ul>',
      `<div class="tcls-acts"><a class="btn secondary" href="/teach/${COURSE}/cohorts/${PAST}">How the class is getting on</a></div></article>`,
    ], 'a closed class');
    const dropped = cardOf(en, DROPPED);
    has(dropped, [
      'data-tcls-status="cancelled"><div class="tcls-row"><h3 class="tcls-name"><bdi>Synthetic dropped class</bdi></h3><span class="badge neutral">Cancelled</span></div>',
      // Nothing is said of joining a class that will not start.
      '<li>No end date</li><li data-tcls-count="0">In the class now: 0</li><li>No place limit</li></ul>',
      'How the class is getting on</a></div></article>',
    ], 'a cancelled class');
    for (const [card, what] of [[past, 'a closed class'], [dropped, 'a cancelled class']]) lacks(card, ['<button', '<form', '<input', 'data-tcls-set'], what);
    lacks(dropped, ['data-tcls-window', 'Registration'], 'a cancelled class');
    // A class closed before its day says it has closed, whatever its dates say.
    state = fresh(); state.classes.find((c) => c.id === AUTUMN).status = 'closed';
    has(cardOf((await page()).classes, AUTUMN), ['<li data-tcls-window="closed">Registration has closed</li>'], 'a class closed before its day');
    lacks(cardOf((await page()).classes, AUTUMN), ['data-tcls-window="at"', 'Registration closes'], 'a class closed before its day');

    // The check the other languages are held to has teeth: the English page fails it.
    assert.throws(() => noEnglish(en, 'the page in English'), /says something in Latin letters/);
    // Reading the page writes nothing, and reads no person: two columns of the members' table and no other.
    assert.deepEqual(written(), [], 'a page that was only read wrote something');
    const members = asked('cohort_members');
    assert.ok(members.length >= 1 && members.every((c) => c.query.includes('select=cohort_id%2Cstatus')), `the members were read as more than a class and a state: ${members.map((c) => c.query).join(' ')}`);
    assert.equal(calls.some((c) => /profiles|learner/.test(c.name)), false, 'the page read a person');
    assert.ok(html.includes('<title>'), 'the page has a title');

    // No class yet, and no published version: said, and no form that could only be refused.
    state = fresh(); state.classes = []; state.members = [];
    const none = (await page()).classes;
    has(none, ['<p class="empty" data-tcls-empty="">No classes yet.</p>', 'data-tcls-form="new"'], 'a course with no class');
    assert.equal(count(none, 'data-tcls-class="'), 0);
    state = fresh(); state.classes = []; state.versions = state.versions.slice(0, 1);
    const unpublished = (await page()).classes;
    has(unpublished, ['<div class="card tcls-card" data-tcls-form="none"><h2>Make a class</h2><p class="muted">A class needs a published version, and this course has none yet.</p></div><p class="empty" data-tcls-empty="">No classes yet.</p>'], 'a course with nothing published');
    lacks(unpublished, ['<form', '<input', '<button'], 'a course with nothing published');

    // Dated classes switched off: said once; nothing is made or opened; what still works is still offered.
    state = fresh(); state.enabled = false;
    const off = (await page()).classes;
    has(off, [
      '<div class="tcls" data-tcls="classes" data-tcls-enabled="off"><div class="notice warn" data-tcls-off="">Dated classes are switched off on this site now. A class cannot be made or opened for joining, and nobody can join one. A class can still be closed or cancelled, and people already in one can still see it and leave it.</div><article',
      '<button type="button" class="btn" data-tcls-act="open" disabled="">Open for joining</button>',
      'data-tcls-act="ask-closed">Close to new joiners</button>', 'data-tcls-act="ask-cancelled">Cancel the class</button>',
    ], 'the page with dated classes off');
    lacks(off, ['data-tcls-form', 'Make a class', 'data-tcls-act="make"'], 'the page with dated classes off');
    // A switch that cannot be read is treated as off: nothing is offered that would then be refused.
    state = fresh(); state.down.add('setting_bool');
    has((await page()).classes, ['data-tcls-enabled="off"', 'data-tcls-off=""'], 'the page with a switch that cannot be read');

    // What could not be read is said where it would have been, and the rest of the page is drawn.
    for (const table of ['course_versions', 'cohorts']) {
      state = fresh(); state.down.add(table);
      const unread = (await page()).classes;
      has(unread, ['<h1>Dated classes</h1>', '<div class="notice warn" role="alert" data-tcls="classes-unread">The classes of this course could not be read just now. Nothing was changed. Load the page again.</div><ul class="tcls-foot">'], `the page with ${table} unread`);
      lacks(unread, ['data-tcls="classes"', '<form', 'data-tcls-class', 'No classes yet'], `the page with ${table} unread`);
      clean(unread, `the page with ${table} unread`);
    }
    state = fresh(); state.down.add('cohort_members');
    const uncounted = (await page()).classes;
    assert.equal(count(uncounted, '<li data-tcls-count="unread">How many people are in it could not be read just now.</li>'), 4);
    lacks(uncounted, ['In the class now', 'Have left'], 'the page with the counts unread');
    has(uncounted, ['data-tcls-act="ask-closed"', 'data-tcls-form="new"', 'value="12"/>'], 'the page with the counts unread');
    clean(uncounted, 'the page with the counts unread');
    state = fresh(); state.down.add('courses');
    const lost = pageOf(tidy(await (await get(PAGE)).text()));
    has(lost, ['<div class="container section tcls-page" data-tcls="unread"><p class="eyebrow"><a href="/teach">Teaching</a></p><div class="notice warn" role="alert">This course could not be read just now. Nothing was changed. Load the page again.</div><p class="tcls-foot"><a href="/teach">Back to my courses</a></p></div>'], 'the page with the course unread');
    clean(lost, 'the page with the course unread');

    // Somebody else's course, a course that is not there and an address that is no id: no page. Signed out: sent to sign in.
    state = fresh(); state.course.created_by = SOMEBODY_ELSE; calls.length = 0;
    const theirs = await get(PAGE);
    assert.equal(theirs.status, 404, 'somebody else’s course');
    lacks(await theirs.text(), ['Synthetic spring class', 'tcls-page'], 'somebody else’s course');
    assert.equal(asked('cohorts').length, 0, 'the classes of somebody else’s course were read');
    state = fresh();
    assert.equal((await get(`/teach/${NOBODYS}/cohorts`)).status, 404, 'a course that is not there');
    assert.equal((await get('/teach/not-an-id/cohorts')).status, 404, 'an address that is no id');
    const out = await get(PAGE, 'en', {});
    assert.equal(out.status, 307);
    assert.equal(out.headers.get('location'), `/sign-in?next=/teach/${COURSE}/cohorts`);
    console.log('Teach classes page: the form with only the published versions, newest first; a class not open yet, open, closed and cancelled, each with what can still be done to it and nothing else; a class closed early says so and a cancelled one says nothing of joining; counts and no person; no moment written into a field by the server; no class and no published version said; dated classes off said once with nothing made or opened and closing still offered, and an unreadable switch treated as off; versions, classes, counts and the course unread each said in place, with no error page; 404 for somebody else’s course, a missing one and a bad address; signed out sent to sign in.');
  }

  // -------------------------------------------------------- other languages
  {
    state = fresh();
    const { html, classes: ar } = await page('ar');
    has(html, ['<html lang="ar" dir="rtl"'], 'the page in Arabic');
    has(ar, [
      `<div class="container section tcls-page" data-tcls="page"><p class="eyebrow"><a href="/teach/${COURSE}">التدريس · <bdi>${TITLE}</bdi></a></p><h1>صفوف محدَّدة بتاريخ</h1><p class="lede">يدرس الصف المحدَّد بتاريخ إصدارًا منشورًا واحدًا من هذه الدورة معًا، ابتداءً من يوم تختاره. تعرض هذه الصفحة عدد من في كل صف ولا تعرض من هم.</p>`,
      '<h2>أنشئ صفًّا</h2><p class="muted">المتعلّم، أو وليّه إن كان طفلًا، هو من يختار الانضمام إلى صف. لا تستطيع أن تضع أحدًا في صف.</p>',
      '>الإصدار المنشور</label>', '>الإصدار: 3</option>', '>اسم الصف</label>', '>كلمات قليلة عنه (اختياري)</label>', '>يبدأ</label>', '>ينتهي</label>', '>المقاعد</label>', '>يُغلق الانضمام</label>',
      '<p class="muted">الأوقات التي تكتبها هنا هي بحسب ساعة هذا الجهاز.</p>', 'data-tcls-act="make">أنشئ الصف</button>',
      '<span class="badge neutral">لم يُفتح بعد</span>', '<span class="badge ">مفتوح</span>', '<span class="badge neutral">مغلق</span>', '<span class="badge neutral">ملغى</span>',
      '<li>يبدأ: <time dateTime="2031-03-01T09:00:00+00:00">1 مارس 2031، 9:00 ص UTC</time></li><li>بلا تاريخ انتهاء</li><li data-tcls-window="atStart">يُغلق التسجيل عند بدء الصف</li><li data-tcls-count="0">في الصف الآن: 0</li><li>بلا حد للمقاعد</li>',
      '<li data-tcls-window="at">يُغلق التسجيل: <time dateTime="2031-09-15T09:00:00+00:00">15 سبتمبر 2031، 9:00 ص UTC</time></li><li data-tcls-count="3">في الصف الآن: 3</li><li>غادروا: 1</li><li>الحد الأقصى للمقاعد: 12</li>',
      '<li data-tcls-window="closed">أُغلق التسجيل</li>',
      '>كيف يسير الصف</a>', 'data-tcls-act="open">افتحه للانضمام</button>', 'data-tcls-act="ask-closed">أغلقه أمام المنضمّين الجدد</button>', 'data-tcls-act="ask-cancelled">ألغِ الصف</button>',
      'data-tcls-act="size" disabled="">غيّر المقاعد</button>', 'data-tcls-act="window" disabled="">انقل التاريخ</button>',
      '>إن تُرك فارغًا فلا حد. لا يمكن أن تقلّ المقاعد عن عدد من هم في الصف الآن: لا يُخرَج أحد ليصحّ رقم. يُعرض على المتعلّمين عدد المقاعد المشغولة، والصف الذي لم يبقَ فيه مقعد يُعرض ممتلئًا.</p>',
      '<li><a href="/courses/synthetic-course">اعرض الصفحة العامة</a></li>', '>العودة إلى الدورة</a></li>',
    ], 'the page in Arabic');
    clean(ar, 'the page in Arabic');
    noEnglish(ar, 'the page in Arabic');
    lacks(ar, ['lang="en"', 'dir="ltr"'], 'the page in Arabic');

    // Every other thing it can say, in Arabic and with nothing in Latin letters.
    state = fresh(); state.enabled = false;
    const off = (await page('ar')).classes;
    has(off, ['<div class="notice warn" data-tcls-off="">الصفوف المحدَّدة بتاريخ متوقفة في هذا الموقع الآن. لا يمكن إنشاء صف ولا فتحه للانضمام، ولا يستطيع أحد أن ينضم إلى صف.'], 'the page in Arabic with dated classes off');
    noEnglish(off, 'the page in Arabic with dated classes off');
    state = fresh(); state.classes = []; state.versions = state.versions.slice(0, 1);
    const bare = (await page('ar')).classes;
    has(bare, ['<p class="muted">يحتاج الصف إلى إصدار منشور، وليس لهذه الدورة إصدار منشور بعد.</p>', '<p class="empty" data-tcls-empty="">لا صفوف بعد.</p>'], 'the page in Arabic with nothing published');
    noEnglish(bare, 'the page in Arabic with nothing published');
    state = fresh(); state.down.add('cohorts');
    const unread = (await page('ar')).classes;
    has(unread, ['data-tcls="classes-unread">تعذّرت قراءة صفوف هذه الدورة الآن. لم يتغيّر شيء. حمّل الصفحة من جديد.</div>'], 'the page in Arabic with the classes unread');
    noEnglish(unread, 'the page in Arabic with the classes unread');
    state = fresh(); state.down.add('cohort_members');
    const uncounted = (await page('ar')).classes;
    has(uncounted, ['<li data-tcls-count="unread">تعذّرت الآن قراءة عدد من فيه.</li>'], 'the page in Arabic with the counts unread');
    noEnglish(uncounted, 'the page in Arabic with the counts unread');
    state = fresh(); state.down.add('courses');
    const lost = pageOf(tidy(await (await get(PAGE, 'ar')).text()));
    has(lost, ['<a href="/teach">التدريس</a>', 'role="alert">تعذّرت قراءة هذه الدورة الآن. لم يتغيّر شيء. حمّل الصفحة من جديد.</div>', '>العودة إلى دوراتي</a>'], 'the page in Arabic with the course unread');
    noEnglish(lost, 'the page in Arabic with the course unread');

    // Persian: every number in its own digits, the version's, the counts and the limit; and no Latin digit outside a moment's own markup.
    state = fresh();
    const fa = (await page('fa')).classes;
    has(fa, ['data-tcls-count="3">', '۱۲</li>', '>نسخه'], 'the page in Persian');
    const faText = words(fa.replace(/<time[^>]*>/g, '<time>'));
    assert.equal(/[0-9]/.test(faText), false, `the page in Persian has a Latin digit in what it says: ${(faText.match(/[^\s]*[0-9][^\s]*/g) ?? []).slice(0, 8).join(' ')}`);
    assert.ok(/[۰-۹]/.test(faText));
    noEnglish(fa, 'the page in Persian');

    // A language held for review: the page in English, and marked as English for whoever reads it aloud.
    const held = await page('ha');
    has(held.classes, ['<div class="container section tcls-page" lang="en" dir="ltr" data-tcls="page">', '<h1>Dated classes</h1>', '<h2>Make a class</h2>', 'data-tcls-act="open">Open for joining</button>'], 'the page for a language held for review');
    console.log('Teach classes in other languages: every sentence of the page in Arabic with nothing in Latin letters left but a name, the words about a class and the zone of a moment, for the list, for dated classes off, nothing published, and the classes, the counts and the course unread; Persian in its own digits throughout; a language held for review reads it in English, marked as English.');
  }

  // ------------------------------------------------------------ the route
  {
    const done = async (body, note, what) => {
      const reply = await send(body);
      assert.equal(reply.status, 200, `${what}: ${reply.text}`);
      assert.deepEqual(reply.json, { ok: true, note }, what);
      return reply;
    };
    const refusedAs = async (body, code, what, status = HTTP[code], message = SAID[code]) => {
      const reply = await send(body);
      assert.equal(reply.status, status, `${what}: ${reply.text}`);
      assert.deepEqual(reply.json, { ok: false, code, message }, what);
      assert.equal(reply.text.includes('SYNTHETIC'), false, `${what}: the reply has the database’s words in it`);
      return reply;
    };
    const last = (name) => calls.filter((c) => c.name === name).at(-1);
    const day = 86_400_000;
    const soon = (days) => new Date(Date.now() + days * day).toISOString();
    const make = (over = {}) => ({ action: 'make', courseId: COURSE, versionId: PUBLISHED, name: 'Synthetic new class', about: '', startsAt: soon(10), endsAt: null, places: null, joinBy: null, ...over });

    // ---- each of the four, done: what is sent to the database, and the name it is answered with.
    state = fresh(); calls.length = 0;
    const starts = soon(10); const ends = soon(40); const joinBy = soon(12);
    await done(make({ courseId: COURSE.toUpperCase(), name: '  Synthetic new class  ', about: '  Synthetic words.  ', startsAt: starts, endsAt: ends, places: ' 20 ', joinBy }), 'made', 'a class with everything');
    assert.deepEqual(last('create_cohort').payload, { p_course_id: COURSE, p_course_version_id: PUBLISHED, p_title: 'Synthetic new class', p_description: 'Synthetic words.', p_starts_at: starts, p_ends_at: ends, p_capacity: 20, p_join_closes_at: joinBy }, 'a class is sent trimmed, with its places as a number');
    const plain = make();
    await done(plain, 'made', 'a class with only a name and a start');
    assert.deepEqual(last('create_cohort').payload, { p_course_id: COURSE, p_course_version_id: PUBLISHED, p_title: 'Synthetic new class', p_description: null, p_starts_at: plain.startsAt, p_ends_at: null, p_capacity: null, p_join_closes_at: null }, 'what was left empty is sent as nothing, not as an empty word or a nought');
    // A name of exactly the limit, counted in characters and not in what a script stores them as; and places typed in a reader's own digits.
    await done(make({ name: 'ق'.repeat(120) }), 'made', 'a name of 120 Arabic letters');
    await done(make({ name: '😀'.repeat(120) }), 'made', 'a name of 120 characters outside the first plane');
    await done(make({ places: '۲۵' }), 'made', 'places in Persian digits');
    assert.equal(last('create_cohort').payload.p_capacity, 25);
    await done(make({ places: '٣٠' }), 'made', 'places in Arabic digits');
    assert.equal(last('create_cohort').payload.p_capacity, 30);

    await done({ action: 'move', classId: SPRING, to: 'open' }, 'opened', 'a class opened');
    assert.deepEqual(last('set_cohort_status').payload, { p_cohort_id: SPRING, p_status: 'open' });
    await done({ action: 'move', classId: SPRING, to: 'closed' }, 'closed', 'a class closed');
    assert.deepEqual(last('set_cohort_status').payload, { p_cohort_id: SPRING, p_status: 'closed' });
    await done({ action: 'move', classId: AUTUMN, to: 'cancelled' }, 'cancelled', 'a class cancelled');
    assert.deepEqual(last('set_cohort_status').payload, { p_cohort_id: AUTUMN, p_status: 'cancelled' });
    // An older gateway answers a function that returns nothing with the word null.
    state = fresh(); state.write.set_cohort_status = { value: null };
    await done({ action: 'move', classId: SPRING, to: 'open' }, 'opened', 'a class opened, answered with null');

    state = fresh();
    const moved = soon(20);
    await done({ action: 'window', classId: AUTUMN, joinBy: moved }, 'window', 'the day joining closes moved');
    assert.deepEqual(last('set_cohort_join_window').payload, { p_cohort_id: AUTUMN, p_join_closes_at: moved });
    await done({ action: 'size', classId: AUTUMN, places: '15' }, 'size', 'the places changed');
    assert.deepEqual(last('set_cohort_capacity').payload, { p_cohort_id: AUTUMN, p_capacity: 15 });
    await done({ action: 'size', classId: AUTUMN, places: null }, 'size', 'the limit taken off');
    assert.deepEqual(last('set_cohort_capacity').payload, { p_cohort_id: AUTUMN, p_capacity: null });
    await done({ action: 'size', classId: AUTUMN, places: '' }, 'size', 'the limit taken off with an empty field');
    assert.deepEqual(last('set_cohort_capacity').payload, { p_cohort_id: AUTUMN, p_capacity: null });

    // ---- refused by the route's own check: by name, with nothing sent.
    state = fresh(); calls.length = 0;
    for (const [body, code, what] of [
      [make({ name: '   ' }), 'name', 'a class with no name'],
      [make({ name: 'x'.repeat(121) }), 'name', 'a name of 121 characters'],
      [make({ about: 'x'.repeat(2001) }), 'about', 'words about it of 2001 characters'],
      [make({ startsAt: '' }), 'starts', 'a class with no start'],
      [make({ startsAt: soon(-1) }), 'starts', 'a class that started yesterday'],
      [make({ startsAt: 'next week' }), 'starts', 'a start that is no moment'],
      [make({ endsAt: soon(5) }), 'ends', 'a class that ends before it starts'],
      [make({ places: '0' }), 'places', 'no places at all'],
      [make({ places: '-3' }), 'places', 'fewer than no places'],
      [make({ places: '2.5' }), 'places', 'half a place'],
      [make({ places: 'many' }), 'places', 'places that are no number'],
      [make({ joinBy: soon(-1) }), 'joinBy', 'joining that closed yesterday'],
      [make({ endsAt: soon(30), joinBy: soon(31) }), 'joinBy', 'joining that closes after the class ends'],
      [{ action: 'window', classId: AUTUMN, joinBy: '' }, 'joinBy', 'no day to move joining to'],
      [{ action: 'window', classId: AUTUMN, joinBy: soon(-2) }, 'joinBy', 'joining moved into the past'],
      [{ action: 'size', classId: AUTUMN, places: '0' }, 'places', 'a limit of none'],
      [{ action: 'size', classId: AUTUMN, places: 'ten' }, 'places', 'a limit that is no number'],
      // What no page of ours sends: an id that is none, a state that is none, a body that is no object.
      [make({ courseId: 'not-an-id' }), 'refused', 'a course that is no id'],
      [make({ versionId: null }), 'refused', 'no version'],
      [make({ about: 7 }), 'refused', 'words about it that are a number'],
      [{ action: 'move', classId: SPRING, to: 'draft' }, 'refused', 'a move back to not open yet'],
      [{ action: 'move', classId: SPRING, to: 'deleted' }, 'refused', 'a move to a state that is none'],
      [{ action: 'move', classId: 'x', to: 'open' }, 'refused', 'a move of no class'],
      [{ action: 'size', places: '5' }, 'refused', 'places for no class'],
    ]) await refusedAs(body, code, what);
    await refusedAs('{', 'refused', 'a body that is not JSON', 400, 'Expected a JSON body.');
    await refusedAs({ action: 'delete', classId: SPRING }, 'refused', 'an action this route has not got', 400, 'Unsupported action.');
    await refusedAs({ action: 'create', courseId: COURSE }, 'refused', 'the old route’s word for making a class', 400, 'Unsupported action.');
    await refusedAs([], 'refused', 'a list', 400, 'Unsupported action.');
    assert.deepEqual(written(), [], 'something refused by the route’s own check was sent to the database');

    // ---- signed out: by name, before anything is read.
    calls.length = 0;
    const nobody = await send(make(), {});
    assert.equal(nobody.status, 401);
    assert.deepEqual(nobody.json, { ok: false, code: 'signedOut', message: SAID.signedOut });
    assert.deepEqual(written(), []);
    assert.equal(calls.some((c) => c.path.startsWith('/rest/v1/')), false, 'somebody signed out had something read for them');

    // ---- what the database refuses, each sentence it raises as the name it means, with none of its words in the reply.
    const P = { raise: 'P0001', denied: '42501', invalid: '22023', missing: 'P0002', check: '23514' };
    for (const [fn, body, raises] of [
      ['create_cohort', make(), [
        ['sign in to open a cohort', P.denied, 'signedOut'],
        ['cohorts are not enabled (learning.cohorts is off)', P.check, 'off'],
        ['course not found', P.missing, 'gone'],
        ['only the course author can open a cohort for this course', P.denied, 'notYours'],
        ['a cohort needs an active course', P.check, 'version'],
        ['course version not found', P.missing, 'gone'],
        ['a cohort needs a published course version', P.check, 'version'],
        ['a cohort needs a start date', P.invalid, 'starts'],
        ['a cohort must start now or later', P.invalid, 'starts'],
        ['a cohort must end after it starts', P.invalid, 'ends'],
        ['capacity must be at least one', P.invalid, 'places'],
        ['the join window must close later than now; leave it blank to close it when the cohort starts', P.invalid, 'joinBy'],
        ['the join window cannot close after the cohort ends', P.invalid, 'joinBy'],
        // The table's own checks, named by the constraint.
        ['new row for relation "cohorts" violates check constraint "cohorts_title_check"', P.check, 'name'],
        ['new row for relation "cohorts" violates check constraint "cohorts_description_check"', P.check, 'about'],
        ['new row for relation "cohorts" violates check constraint "cohorts_capacity_check"', P.check, 'places'],
        ['new row for relation "cohorts" violates check constraint "cohorts_dates_agree"', P.check, 'ends'],
        ['new row for relation "cohorts" violates check constraint "cohorts_join_window_fits_the_class"', P.check, 'joinBy'],
      ]],
      ['set_cohort_status', { action: 'move', classId: SPRING, to: 'open' }, [
        ['sign in to change a cohort', P.denied, 'signedOut'],
        ['cohort not found', P.missing, 'gone'],
        ['only the teacher who opened this cohort can change it', P.denied, 'notYours'],
        ['cohorts are not enabled (learning.cohorts is off)', P.check, 'off'],
        ['a cohort cannot move from closed to open', P.check, 'moved'],
        ['a cohort cannot move from cancelled to closed', P.check, 'moved'],
        ['a cohort needs an active course and a published course version', P.check, 'version'],
        ['this cohort was due to start already; open a new one', P.check, 'late'],
        ['this cohort was due to end already', P.check, 'late'],
        ['unknown cohort status', P.invalid, 'refused'],
      ]],
      ['set_cohort_join_window', { action: 'window', classId: AUTUMN, joinBy: soon(20) }, [
        ['sign in to change a cohort', P.denied, 'signedOut'],
        ['choose when the cohort stops accepting joiners', P.invalid, 'joinBy'],
        ['cohort not found', P.missing, 'gone'],
        ['only the teacher who opened this cohort can change it', P.denied, 'notYours'],
        ['a closed cohort is not accepting joiners, so its window cannot move', P.check, 'moved'],
        ['the join window must close later than now', P.invalid, 'joinBy'],
        ['the join window cannot close after the cohort ends', P.invalid, 'joinBy'],
      ]],
      ['set_cohort_capacity', { action: 'size', classId: AUTUMN, places: '2' }, [
        ['sign in to change a cohort', P.denied, 'signedOut'],
        ['capacity must be at least one', P.invalid, 'places'],
        ['cohort not found', P.missing, 'gone'],
        ['only the teacher who opened this cohort can change it', P.denied, 'notYours'],
        ['a cancelled cohort is not accepting joiners, so its size cannot change', P.check, 'moved'],
        ['this class already has 3 learners, so its limit cannot go below that', P.check, 'tooSmall'],
        ['this class already has 1 learner, so its limit cannot go below that', P.check, 'tooSmall'],
      ]],
    ]) {
      for (const [sentence, sqlstate, code] of raises) {
        state = fresh(); state.write[fn] = refusal(400, sqlstate, sentence);
        const reply = await refusedAs(body, code, `${fn}: "${sentence}"`);
        assert.equal(reply.text.includes(sentence), false, `${fn}: the reply repeats "${sentence}"`);
      }
      // What it says with no name: a state by itself where there is one, and otherwise not recorded, or nobody can say.
      for (const [answer, code, what] of [
        [refusal(403, '42501', DATABASE_SENTENCE), 'notYours', 'refused by a policy'],
        [refusal(409, '23503', DATABASE_SENTENCE), 'gone', 'something it points at is gone'],
        [refusal(401, 'PGRST301', DATABASE_SENTENCE), 'signedOut', 'a session that ran out'],
        [refusal(400, 'P0001', DATABASE_SENTENCE), 'refused', 'a sentence nobody has named'],
        [refusal(400, '40P01', DATABASE_SENTENCE), 'refused', 'a state nobody has named'],
        [refusal(503, '08006', DATABASE_SENTENCE), 'unsure', 'a connection that broke'],
        ['gateway', 'unsure', 'a gateway’s page'],
        [{ value: { ok: true } }, 'unsure', 'an answer in a shape nobody reads'],
      ]) {
        state = fresh(); state.write[fn] = answer;
        await refusedAs(body, code, `${fn}: ${what}`);
      }
    }
    // An answer that is the right shape and the wrong thing: another moment, another number.
    state = fresh(); state.write.set_cohort_join_window = { value: '2031-01-01T00:00:00+00:00' };
    await refusedAs({ action: 'window', classId: AUTUMN, joinBy: soon(20) }, 'unsure', 'a window answered with another moment');
    state = fresh(); state.write.set_cohort_capacity = { value: 99 };
    await refusedAs({ action: 'size', classId: AUTUMN, places: '15' }, 'unsure', 'places answered with another number');
    state = fresh(); state.write.create_cohort = { value: 'made' };
    await refusedAs(make(), 'unsure', 'a class answered with no id');
    // The server's log has the database's sentence where a refusal had no name, and the reply never has.
    assert.ok(seen.logs.includes(`classes: making a class was refused: ${DATABASE_SENTENCE}`), 'a refusal with no name was not written to the log');
    assert.ok(seen.logs.includes('classes: moving a class to open was unsure: '), 'an answer nobody could read was not written to the log');
    assert.equal(seen.logs.includes('classes: making a class was notYours'), false, 'a refusal with a name was written to the log');

    // ---- the old address takes none of this any more, and still takes a learner's two.
    for (const action of ['create', 'set_status', 'set_join_window', 'set_capacity']) {
      state = fresh(); calls.length = 0;
      const old = await fetch(`${origin}/api/cohorts`, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ action, courseId: COURSE, courseVersionId: PUBLISHED, cohortId: SPRING, title: 'Synthetic', startsAt: soon(10), status: 'open', capacity: 5, joinClosesAt: soon(12) }), signal: AbortSignal.timeout(120000) });
      assert.equal(old.status, 400, `/api/cohorts ${action}`);
      assert.deepEqual(written(), [], `/api/cohorts ${action} wrote something`);
    }
    console.log('Teach classes route: making, opening, closing, cancelling, moving the day and changing the places each sent as asked, trimmed, with what was left empty sent as nothing and places read in Latin, Arabic and Persian digits; a function that returns nothing read whether it answers with no body or with null; 28 requests refused by the route’s own check with nothing sent; signed out refused before anything is read; every sentence the four functions raise and every constraint of the table answered by its name with the route’s own English and none of the database’s; a policy, a missing row, a session that ran out, a nameless sentence, a broken connection, a gateway’s page and an answer of the wrong shape or the wrong value each answered as what they are; the old address takes none of the four.');
  }

  // ----------------------------------------------------------- in a browser
  if (process.env.RESPONSIVE_PLAYWRIGHT && process.env.RESPONSIVE_CHROME) {
    const { chromium } = await import(pathToFileURL(process.env.RESPONSIVE_PLAYWRIGHT).href);
    browser = await chromium.launch({ executablePath: process.env.RESPONSIVE_CHROME, headless: true, args: ['--no-sandbox'] });
    // The device is three hours ahead of the server, so a moment typed or drawn on the wrong clock is seen to be.
    const ZONE = 'Africa/Kampala';
    const visit = async (code, width) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'en', timezoneId: ZONE });
      await context.addCookies([
        { name: 'sb-127-auth-token', value: `base64-${encode(session)}`, url: origin },
        { name: 'ayahspring_locale', value: code, url: origin },
      ]);
      const tab = await context.newPage();
      const errors = []; tab.on('pageerror', (e) => errors.push(String(e)));
      // A refused request is said on the console, and this script refuses on purpose. A page that does not match what
      // the server sent is said there too, and is an error here.
      tab.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 400)); });
      // The list asks in the page, in the reader's language: a browser's own box would be in the browser's.
      tab.on('dialog', (d) => { errors.push(`a browser dialog: ${d.message()}`); d.dismiss().catch(() => {}); });
      const sent = []; tab.on('request', (r) => { if (r.method() === 'POST' && r.url().endsWith('/api/teach/classes')) sent.push(r.postDataJSON()); });
      // Nothing in the browser talks to the database itself, or to the address a learner's page uses.
      const direct = []; tab.on('request', (r) => { if (r.url().includes('/rest/v1/') || r.url().includes('/auth/v1/') || r.url().endsWith('/api/cohorts')) direct.push(r.url()); });
      await tab.goto(`${origin}${PAGE}`, { waitUntil: 'networkidle' });
      return { context, tab, errors, sent, direct };
    };
    // For a person to look at, when asked: TEACH_CLASSES_SHOTS names a directory.
    const shots = process.env.TEACH_CLASSES_SHOTS;
    const shoot = async (tab, name) => { if (shots) await tab.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); };
    // Nothing on the page is wider than its window. A word too long for its box sticks out of it without making
    // the box, or always the page, any wider, so every run of text is measured as well as the page; what sticks
    // out is named, so the failure says where to look. A field and a button are boxes of their own.
    const fits = async (tab, what) => {
      const { scroll, width, out, wide } = await tab.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const page = document.querySelector('.tcls-page');
        const found = []; const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT); const range = document.createRange();
        for (let node = walker.nextNode(); node && found.length < 6; node = walker.nextNode()) {
          if (!node.textContent.trim()) continue;
          // What a list shows of itself when it is closed is the browser's to cut short, and what a field holds scrolls inside it.
          if (node.parentElement.tagName === 'OPTION' || node.parentElement.tagName === 'TEXTAREA') continue;
          range.selectNodeContents(node);
          for (const box of range.getClientRects()) {
            if (box.width > 0 && (box.right > limit + 1 || box.left < -1)) { found.push(`${node.parentElement.tagName.toLowerCase()}.${String(node.parentElement.className)} "${node.textContent.trim().slice(0, 40)}" ${Math.round(box.left)}..${Math.round(box.right)}`); break; }
          }
        }
        for (const field of page.querySelectorAll('input, textarea, button, select, a')) {
          const box = field.getBoundingClientRect();
          if (box.width > 0 && (box.right > limit + 1 || box.left < -1)) found.push(`${field.tagName.toLowerCase()}#${field.id} ${Math.round(box.left)}..${Math.round(box.right)}`);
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
    const list = (tab) => tab.locator('[data-tcls="classes"]');
    const card = (tab, which) => tab.locator(`[data-tcls-class="${which}"]`);
    const form = (tab) => tab.locator('[data-tcls-form="new"]');
    // The reply to the next press. It is waited for after the press: if the press itself fails, this is left
    // unanswered when the browser closes, and that must not be what ends the script before it has stopped Next.
    const answered = (tab) => { const reply = tab.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/api/teach/classes')); reply.catch(() => {}); return reply; };
    const refusedAt = (tab, code, at) => tab.locator(`[role="alert"][data-tcls-refusal="${code}"][data-tcls-at="${at}"]`);
    const doneAt = (tab, note, at) => tab.locator(`[role="status"][data-tcls-done="${note}"][data-tcls-at="${at}"]`);
    // Names and words with no place to break, in Latin letters and in Arabic ones.
    const long = (s) => {
      s.course.title = `Synthetic ${'courseTitleWithNoPlaceToBreak'.repeat(4)}`;
      s.classes[0].title = `Synthetic ${'classNameWithNoPlaceToBreak'.repeat(4)}`;
      s.classes[0].description = `Synthetic ${'wordsAboutItWithNoPlaceToBreak'.repeat(30)}`;
      s.classes[1].title = 'صف'.repeat(60);
      s.classes[1].description = 'كلمات'.repeat(200);
      s.classes[1].capacity = 2000000000;
    };

    // The page at a phone's width, in Arabic and in English: as it is first drawn, then with a refusal under the
    // form, a class being asked about and a refusal under a class's places.
    for (const code of ['ar', 'en']) {
      state = fresh(); long(state);
      const { context, tab, errors, sent, direct } = await visit(code, 320);
      await fits(tab, `the page in ${code} at 320`);
      await shoot(tab, `list-${code}-320`);
      assert.equal(await tab.evaluate(() => document.documentElement.dir), code === 'ar' ? 'rtl' : 'ltr');
      assert.equal(await list(tab).evaluate((e) => getComputedStyle(e).direction), code === 'ar' ? 'rtl' : 'ltr', 'the list is laid out as its reader reads');
      // A finger finds each thing that can be pressed or typed into.
      const small = await tab.locator('.tcls-page button, .tcls-page a.btn, .tcls-page input, .tcls-page select').evaluateAll((all) => all.map((e) => ({ box: e.getBoundingClientRect(), what: `${e.tagName.toLowerCase()} ${e.getAttribute('data-tcls-act') ?? e.id ?? ''}` })).filter(({ box }) => box.height < 44 || box.width < 44).map(({ box, what }) => `${what} ${Math.round(box.width)}x${Math.round(box.height)}`));
      assert.deepEqual(small, [], 'something to press is smaller than a finger');
      // A moment is on the reader's clock once the page is in a browser: in the facts, and in the field that moves it.
      await tab.waitForFunction(() => [...document.querySelectorAll('.tcls-facts time')].every((t) => !/UTC/.test(t.textContent)));
      assert.equal(await card(tab, AUTUMN).locator('[data-tcls-set="window"] input').inputValue(), '2031-09-15T12:00', 'the field holds the moment on the device’s clock');
      assert.equal(await card(tab, SPRING).locator('[data-tcls-set="window"] input').inputValue(), '2031-03-01T12:00');
      assert.match(await card(tab, AUTUMN).locator('[data-tcls-window="at"] time').textContent(), code === 'ar' ? /12:00/ : /12:00\sPM/);
      // Nothing changed yet, so there is nothing to save.
      assert.equal(await card(tab, AUTUMN).locator('[data-tcls-act="window"]').isDisabled(), true);
      assert.equal(await card(tab, AUTUMN).locator('[data-tcls-act="size"]').isDisabled(), true);

      // A class with nothing typed: refused where it was asked, in the reader's language, and nothing sent.
      await form(tab).locator('[data-tcls-act="make"]').click();
      const unnamed = refusedAt(tab, 'name', 'new'); await unnamed.waitFor();
      assert.equal(await unnamed.textContent(), code === 'ar' ? 'اكتب اسمًا للصف، بما لا يزيد على 120 حرفًا.' : 'Give the class a name, in no more than 120 characters.');
      const typed = `Synthetic ${'typedNameWithNoPlaceToBreak'.repeat(4)}`;
      await form(tab).locator('input[id$="-name"]').fill(typed);
      await form(tab).locator('textarea').fill('كلمات'.repeat(60));
      await form(tab).locator('[data-tcls-act="make"]').click();
      const unstarted = refusedAt(tab, 'starts', 'new'); await unstarted.waitFor();
      assert.equal(await unstarted.textContent(), code === 'ar' ? 'اختر متى يبدأ الصف، في وقت بعد الآن.' : 'Choose when the class starts, later than now.');
      assert.equal(await form(tab).locator('input[id$="-name"]').inputValue(), typed);
      // An end before its start, places that are no number, and joining that closes after the end: each by its name.
      await form(tab).locator('input[id$="-starts"]').fill('2032-01-05T10:00');
      await form(tab).locator('input[id$="-ends"]').fill('2032-01-04T10:00');
      await form(tab).locator('[data-tcls-act="make"]').click();
      await refusedAt(tab, 'ends', 'new').waitFor();
      await form(tab).locator('input[id$="-ends"]').fill('2032-03-05T10:00');
      await form(tab).locator('input[id$="-places"]').fill('many');
      await form(tab).locator('[data-tcls-act="make"]').click();
      await refusedAt(tab, 'places', 'new').waitFor();
      await form(tab).locator('input[id$="-places"]').fill('12');
      await form(tab).locator('input[id$="-join"]').fill('2032-04-01T10:00');
      await form(tab).locator('[data-tcls-act="make"]').click();
      await refusedAt(tab, 'joinBy', 'new').waitFor();
      await fits(tab, `the page in ${code} at 320 with a refusal under the form`);

      // Closing is asked about first, in the page, and "no" sends nothing.
      await card(tab, AUTUMN).locator('[data-tcls-act="ask-closed"]').click();
      const asking = card(tab, AUTUMN).locator('[data-tcls-asking="closed"]'); await asking.waitFor();
      assert.equal(await asking.locator('p').textContent(), code === 'ar' ? 'هل تغلق هذا الصف أمام المنضمّين الجدد؟ يستمر لمن هم فيه، ولا يمكن فتحه للانضمام مرة أخرى.' : 'Close this class to new joiners? It goes on for the people in it, and it cannot be opened for joining again.');
      assert.equal(await asking.locator('[data-tcls-act="keep"]').textContent(), code === 'ar' ? 'لا، اتركه كما هو' : 'No, leave it as it is');
      // While it is asked, neither of the two that ask can be pressed again.
      assert.equal(await card(tab, AUTUMN).locator('[data-tcls-act="ask-closed"]').isDisabled(), true);
      assert.equal(await card(tab, AUTUMN).locator('[data-tcls-act="ask-cancelled"]').isDisabled(), true);
      // What was refused under the form is still said: asking is no answer, and only an answer takes its place.
      assert.equal(await tab.locator('.tcls-page [role="alert"]').count(), 1);
      await fits(tab, `the page in ${code} at 320 with a class being asked about`);
      await shoot(tab, `asking-${code}-320`);
      await asking.locator('[data-tcls-act="keep"]').click();
      await asking.waitFor({ state: 'detached' });
      await card(tab, SPRING).locator('[data-tcls-act="ask-cancelled"]').click();
      const dropping = card(tab, SPRING).locator('[data-tcls-asking="cancelled"]'); await dropping.waitFor();
      assert.equal(await dropping.locator('p').textContent(), code === 'ar' ? 'هل تلغي هذا الصف؟ الصف الملغى لا يمكن فتحه من جديد.' : 'Cancel this class? A cancelled class cannot be opened again.');
      await dropping.locator('[data-tcls-act="keep"]').click();

      // Fewer places than people: said under the places before anybody is asked, and what was typed stays.
      const size = card(tab, AUTUMN).locator('[data-tcls-set="size"]');
      await size.locator('input').fill('2');
      await size.locator('[data-tcls-act="size"]').click();
      const tooSmall = refusedAt(tab, 'tooSmall', `size:${AUTUMN}`); await tooSmall.waitFor();
      assert.equal(await tooSmall.textContent(), code === 'ar' ? 'في هذا الصف الآن أكثر من ذلك، ولا يمكن أن تقلّ المقاعد عنهم. لم يتغيّر شيء.' : 'There are already more people in this class than that, and the places cannot go below them. Nothing was changed.');
      assert.equal(await size.locator('input').inputValue(), '2');
      assert.equal(await tab.locator('.tcls-page [role="alert"]').count(), 1, 'the last press is the one that is answered');
      await fits(tab, `the page in ${code} at 320 with a refusal under a class`);
      await shoot(tab, `refused-${code}-320`);
      assert.deepEqual(sent, [], 'something refused by its own check, or only asked about, was sent');
      assert.deepEqual(direct, [], 'the browser asked the database itself');
      assert.deepEqual(errors, []);
      await context.close();

      // Dated classes off, and a course with nothing published.
      state = fresh(); long(state); state.enabled = false;
      const off = await visit(code, 320);
      await fits(off.tab, `the page in ${code} at 320 with dated classes off`);
      await shoot(off.tab, `off-${code}-320`);
      assert.equal(await card(off.tab, SPRING).locator('[data-tcls-act="open"]').isDisabled(), true);
      assert.equal(await card(off.tab, AUTUMN).locator('[data-tcls-act="ask-closed"]').isDisabled(), false);
      assert.deepEqual(off.errors, []);
      await off.context.close();
    }
    for (const width of [768, 1280]) {
      state = fresh(); long(state);
      const { context, tab, errors } = await visit('ar', width);
      await fits(tab, `the page in ar at ${width}`);
      await shoot(tab, `list-ar-${width}`);
      assert.deepEqual(errors, []);
      await context.close();
    }

    // What it does, in Arabic at a phone's width.
    {
      state = fresh();
      const { context, tab, errors, sent, direct } = await visit('ar', 320);
      // Opening: pressed twice while the first is on its way, sent once; the button says so meanwhile and nothing
      // else can be pressed; then said under the class, and the page read again.
      state.delay = 500;
      let reply = answered(tab);
      await card(tab, SPRING).locator('[data-tcls-act="open"]').dblclick();
      await tab.waitForFunction((which) => document.querySelector(`[data-tcls-class="${which}"] [data-tcls-act="open"]`)?.textContent === 'جارٍ الحفظ…', SPRING);
      assert.equal(await tab.locator('.tcls-page button:not(:disabled)').count(), 0, 'something can still be pressed while a request is on its way');
      await reply; state.delay = 0;
      const opened = doneAt(tab, 'opened', `class:${SPRING}`); await opened.waitFor();
      assert.equal(await opened.textContent(), 'الصف مفتوح للانضمام.');
      assert.deepEqual(sent, [{ action: 'move', classId: SPRING, to: 'open' }], 'two presses sent two requests');
      await tab.locator(`[data-tcls-class="${SPRING}"][data-tcls-status="open"]`).waitFor();
      assert.equal(await card(tab, SPRING).locator('.badge').textContent(), 'مفتوح');
      assert.equal(await card(tab, SPRING).locator('[data-tcls-act="open"]').count(), 0);
      assert.equal(await card(tab, SPRING).locator('[data-tcls-act="ask-closed"]').count(), 1);

      // Closing: asked, answered yes, sent once; then the class has nothing left to set.
      sent.length = 0;
      await card(tab, AUTUMN).locator('[data-tcls-act="ask-closed"]').click();
      reply = answered(tab); await card(tab, AUTUMN).locator('[data-tcls-asking="closed"] [data-tcls-act="closed"]').click(); await reply;
      const closed = doneAt(tab, 'closed', `class:${AUTUMN}`); await closed.waitFor();
      assert.equal(await closed.textContent(), 'أُغلق الصف أمام المنضمّين الجدد.');
      assert.deepEqual(sent, [{ action: 'move', classId: AUTUMN, to: 'closed' }]);
      await tab.locator(`[data-tcls-class="${AUTUMN}"][data-tcls-status="closed"]`).waitFor();
      assert.equal(await card(tab, AUTUMN).locator('button, input, form, [data-tcls-asking]').count(), 0);
      assert.equal(await card(tab, AUTUMN).locator('[data-tcls-window="closed"]').textContent(), 'أُغلق التسجيل');
      // What was said about the first class went when the second was answered.
      assert.equal(await tab.locator('.tcls-page [role="status"]').count(), 1);

      // Cancelling, refused by the database because the class moved meanwhile: by name, in Arabic, under the class.
      sent.length = 0;
      state.write.set_cohort_status = refusal(400, '23514', 'a cohort cannot move from closed to cancelled');
      await card(tab, SPRING).locator('[data-tcls-act="ask-cancelled"]').click();
      reply = answered(tab); await card(tab, SPRING).locator('[data-tcls-asking="cancelled"] [data-tcls-act="cancelled"]').click(); await reply;
      const movedOn = refusedAt(tab, 'moved', `class:${SPRING}`); await movedOn.waitFor();
      assert.equal(await movedOn.textContent(), 'لم يعد هذا الصف كما عرضته هذه الصفحة. لم يتغيّر شيء. حمّل الصفحة من جديد.');
      // A reply nobody can read: nobody can say, and it says that rather than that it failed.
      state.write.set_cohort_status = 'gateway';
      await card(tab, SPRING).locator('[data-tcls-act="ask-cancelled"]').click();
      reply = answered(tab); await card(tab, SPRING).locator('[data-tcls-asking="cancelled"] [data-tcls-act="cancelled"]').click(); await reply;
      const unsure = refusedAt(tab, 'unsure', `class:${SPRING}`); await unsure.waitFor();
      assert.equal(await unsure.textContent(), 'لا أحد يستطيع أن يقول هل حُفظ ذلك. حمّل الصفحة من جديد وانظر ما تعرضه قبل أن تفعله مرة ثانية.');
      // And done.
      delete state.write.set_cohort_status;
      await card(tab, SPRING).locator('[data-tcls-act="ask-cancelled"]').click();
      reply = answered(tab); await card(tab, SPRING).locator('[data-tcls-asking="cancelled"] [data-tcls-act="cancelled"]').click(); await reply;
      const cancelled = doneAt(tab, 'cancelled', `class:${SPRING}`); await cancelled.waitFor();
      assert.equal(await cancelled.textContent(), 'أُلغي الصف.');
      assert.deepEqual(sent, [1, 2, 3].map(() => ({ action: 'move', classId: SPRING, to: 'cancelled' })));
      await tab.locator(`[data-tcls-class="${SPRING}"][data-tcls-status="cancelled"]`).waitFor();
      assert.equal(await card(tab, SPRING).locator('[data-tcls-window]').count(), 0);
      assert.equal((await tab.locator('.tcls-page').textContent()).includes('SYNTHETIC'), false, 'the database’s words are on the page');
      await fits(tab, 'the page in ar at 320 after a class was opened, closed and cancelled');
      assert.deepEqual(direct, []);
      assert.deepEqual(errors, []);
      await context.close();
    }

    // The places and the day, in English: sent as typed on the device's clock, said under where it was pressed, and
    // the page read again.
    {
      state = fresh();
      const { context, tab, errors, sent } = await visit('en', 320);
      const size = card(tab, AUTUMN).locator('[data-tcls-set="size"]');
      await size.locator('input').fill('15');
      let reply = answered(tab); await size.locator('[data-tcls-act="size"]').click(); await reply;
      const sized = doneAt(tab, 'size', `size:${AUTUMN}`); await sized.waitFor();
      assert.equal(await sized.textContent(), 'The places are changed.');
      assert.deepEqual(sent, [{ action: 'size', classId: AUTUMN, places: '15' }]);
      await tab.waitForFunction((which) => [...document.querySelectorAll(`[data-tcls-class="${which}"] .tcls-facts li`)].some((li) => li.textContent === 'Place limit: 15'), AUTUMN);
      assert.equal(await size.locator('[data-tcls-act="size"]').isDisabled(), true, 'what was saved is no longer a change');
      // The limit taken off by emptying the field.
      await size.locator('input').fill('');
      reply = answered(tab); await size.locator('[data-tcls-act="size"]').click(); await reply;
      await doneAt(tab, 'size', `size:${AUTUMN}`).waitFor();
      assert.deepEqual(sent.at(-1), { action: 'size', classId: AUTUMN, places: null });
      await tab.waitForFunction((which) => [...document.querySelectorAll(`[data-tcls-class="${which}"] .tcls-facts li`)].some((li) => li.textContent === 'No place limit'), AUTUMN);
      // Refused by the database, which counted somebody who joined meanwhile: what was typed stays.
      state.write.set_cohort_capacity = refusal(400, '23514', 'this class already has 4 learners, so its limit cannot go below that');
      await size.locator('input').fill('3');
      reply = answered(tab); await size.locator('[data-tcls-act="size"]').click(); await reply;
      const full = refusedAt(tab, 'tooSmall', `size:${AUTUMN}`); await full.waitFor();
      assert.equal(await full.textContent(), 'There are already more people in this class than that, and the places cannot go below them. Nothing was changed.');
      assert.equal(await size.locator('input').inputValue(), '3');
      delete state.write.set_cohort_capacity;

      // The day joining closes: typed as 12:00 on a device three hours ahead, sent as 09:00 UTC.
      sent.length = 0;
      const window = card(tab, AUTUMN).locator('[data-tcls-set="window"]');
      await window.locator('input').fill('2031-09-20T12:00');
      assert.equal(await window.locator('[data-tcls-act="window"]').isDisabled(), false);
      reply = answered(tab); await window.locator('[data-tcls-act="window"]').click(); await reply;
      const movedDay = doneAt(tab, 'window', `window:${AUTUMN}`); await movedDay.waitFor();
      assert.equal(await movedDay.textContent(), 'The day joining closes is moved.');
      assert.deepEqual(sent, [{ action: 'window', classId: AUTUMN, joinBy: '2031-09-20T09:00:00.000Z' }]);
      await tab.waitForFunction((which) => /Sep 20, 2031, 12:00\sPM/.test(document.querySelector(`[data-tcls-class="${which}"] [data-tcls-window="at"] time`)?.textContent ?? ''), AUTUMN);
      assert.equal(await window.locator('input').inputValue(), '2031-09-20T12:00');
      await tab.waitForFunction((which) => document.querySelector(`[data-tcls-class="${which}"] [data-tcls-act="window"]`)?.disabled === true, AUTUMN);
      // A day in the past: by name, with nothing sent.
      sent.length = 0;
      await window.locator('input').fill('2020-01-01T12:00');
      await window.locator('[data-tcls-act="window"]').click();
      const past = refusedAt(tab, 'joinBy', `window:${AUTUMN}`); await past.waitFor();
      assert.equal(await past.textContent(), 'Joining has to close later than now, and no later than the class ends.');
      assert.equal(await window.locator('input').inputValue(), '2020-01-01T12:00');
      assert.deepEqual(sent, [], 'a day in the past was sent');
      await fits(tab, 'the page in en at 320 after the places and the day were changed');
      assert.deepEqual(errors, []);
      await context.close();
    }

    // Making a class, in Persian: its places typed in Persian digits, its start on the device's clock; refused by the
    // database with everything typed left where it was; then made, the form emptied and the class in the list.
    {
      state = fresh();
      const { context, tab, errors, sent } = await visit('fa', 320);
      const name = 'کلاس ساختگی تازه';
      await form(tab).locator('select').selectOption(OLDER);
      await form(tab).locator('input[id$="-name"]').fill(name);
      await form(tab).locator('textarea').fill('چند کلمه ساختگی');
      await form(tab).locator('input[id$="-starts"]').fill('2032-01-05T10:00');
      await form(tab).locator('input[id$="-ends"]').fill('2032-03-05T10:00');
      await form(tab).locator('input[id$="-places"]').fill('۱۲');
      await form(tab).locator('input[id$="-join"]').fill('2032-01-12T10:00');
      state.write.create_cohort = refusal(400, '23514', 'cohorts are not enabled (learning.cohorts is off)');
      let reply = answered(tab); await form(tab).locator('[data-tcls-act="make"]').click(); await reply;
      const off = refusedAt(tab, 'off', 'new'); await off.waitFor();
      assert.equal(/[A-Za-z0-9]/.test(await off.textContent()), false, 'a refusal in Persian has Latin letters or digits in it');
      assert.equal(await form(tab).locator('input[id$="-name"]').inputValue(), name);
      assert.equal(await form(tab).locator('input[id$="-places"]').inputValue(), '۱۲');
      assert.equal(await form(tab).locator('input[id$="-starts"]').inputValue(), '2032-01-05T10:00');
      assert.equal(await tab.locator('[data-tcls-class]').count(), 4);
      delete state.write.create_cohort;
      reply = answered(tab); await form(tab).locator('[data-tcls-act="make"]').click(); await reply;
      const made = doneAt(tab, 'made', 'new'); await made.waitFor();
      assert.equal(/[A-Za-z0-9]/.test(await made.textContent()), false);
      const expected = { action: 'make', courseId: COURSE, versionId: OLDER, name, about: 'چند کلمه ساختگی', startsAt: '2032-01-05T07:00:00.000Z', endsAt: '2032-03-05T07:00:00.000Z', places: '۱۲', joinBy: '2032-01-12T07:00:00.000Z' };
      assert.deepEqual(sent, [expected, expected]);
      assert.deepEqual(calls.filter((c) => c.name === 'create_cohort').at(-1).payload, { p_course_id: COURSE, p_course_version_id: OLDER, p_title: name, p_description: 'چند کلمه ساختگی', p_starts_at: '2032-01-05T07:00:00.000Z', p_ends_at: '2032-03-05T07:00:00.000Z', p_capacity: 12, p_join_closes_at: '2032-01-12T07:00:00.000Z' });
      await tab.waitForFunction(() => document.querySelectorAll('[data-tcls-class]').length === 5);
      for (const field of ['-name', '-starts', '-ends', '-places', '-join']) assert.equal(await form(tab).locator(`input[id$="${field}"]`).inputValue(), '', `the field ${field} was not emptied`);
      assert.equal(await form(tab).locator('textarea').inputValue(), '');
      const added = tab.locator('[data-tcls-class][data-tcls-status="draft"]').filter({ hasText: name });
      assert.equal(await added.count(), 1);
      // Its limit in Persian digits, and its day on the device's clock.
      assert.match(await added.locator('.tcls-facts').textContent(), /۱۲/);
      assert.equal(await added.locator('[data-tcls-set="window"] input').inputValue(), '2032-01-12T10:00');
      assert.equal(await added.locator('[data-tcls-set="size"] input').inputValue(), '12');
      await fits(tab, 'the page in fa at 320 with a new class');
      await shoot(tab, 'made-fa-320');
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log('Teach classes in a browser: nothing of the page outside a window of 320 in Arabic or English with names and words that cannot break, in Latin letters and in Arabic ones, with a refusal under the form, a class being asked about and a refusal under its places, nor with dated classes off, nor at 768 or 1280; everything to press 44 high at least; on a device three hours ahead every moment drawn and typed on its clock and sent as the same instant; a class with no name, no start, an end before its start, places that are no number and joining after its end each refused by name with nothing sent; closing and cancelling asked about in the page, and "no" sends nothing; two presses send one request and nothing else can be pressed meanwhile; a class opened, closed, refused as moved on, answered by a gateway, and cancelled; places changed, taken off and refused with what was typed kept; the day moved; a class made in Persian with places in Persian digits, refused first with everything typed kept; no browser dialog, no page that does not match its server, no request from the browser to the database.');
  } else {
    console.log('Teach classes in a browser: SKIPPED (RESPONSIVE_PLAYWRIGHT and RESPONSIVE_CHROME are not set).');
  }
  console.log('Teach classes HTTP smoke passed. Not real Auth, RLS or the database’s own rules; every course, class, count and answer in it is invented, and no speaker of any language but English has read a sentence of it.');
} catch (e) { console.error(seen.logs.slice(-4000)); throw e; }
finally {
  if (browser) await browser.close();
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
