// A teacher's assignments on the real Next /teach/[courseId]/assignments
// page, and the /api/teach/assignments route, against an entirely synthetic
// loopback Auth/REST API. This is not evidence about hosted Supabase, JWT
// validation, RLS, or the rules inside create_course_assignment(),
// update_course_assignment_draft(), set_course_assignment_status(),
// set_assignment_revision_policy() or mark_assignment_submission(): the
// stand-in does what it is asked, and refuses only when this script tells it
// to, in a sentence this script hands it. No real teacher, course, class,
// learner or piece of work is in it; every name and sentence here is
// invented.
//
// What it does show: the page in English, in Arabic, in Persian digits, and
// in English for a language held for review; that nothing in it is English
// for an Arabic reader but a name and what somebody typed; what is drawn and
// what is offered for each state an assignment and a piece of work can be
// in, with assignments and dated classes switched on and off; that a draft
// a learner has not handed in is said to exist and that none of its words,
// and nobody's profile, is in what the browser is sent; what is said when a
// read fails, in place of the page that says the site broke; what the route
// sends for each of its five actions and what it answers to each refusal,
// by name, with none of the database's words in the reply; that the address
// learners use takes none of a teacher's actions any more; and, in a
// browser, that a phone 320 wide shows all of it with names that have no
// place to break, that one press sends one request, that closing and
// cancelling ask first, and that a refusal leaves what was typed where it
// was.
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
const DATABASE_SENTENCE = 'SYNTHETIC-DATABASE relation "course_assignments" is locked';
const GATEWAY = '<html>SYNTHETIC-DATABASE gateway</html>';
const id = (n) => `c0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const COURSE = id(1);
const DRAFT_VERSION = id(12);
const PUBLISHED = id(11);
const OLDER = id(10);
const OPEN_CLASS = id(301);
const SHUT_CLASS = id(302);
// The assignments, in the order they were made.
const ESSAY = id(401);      // a draft, at a learner's own pace
const RECITAL = id(402);    // open, for the open class, with work in every state
const REFLECTION = id(403); // open, own pace, feedback with no score
const CLOSED = id(404);
const DROPPED = id(405);
const STRANDED = id(406);   // a draft for a class that is not open
// The pieces of work. Each begins with letters of its own, which is what the page calls it by.
const work = (n) => `${String(n).repeat(8)}-0000-4000-8000-000000000${String(n).padStart(3, '0')}`;
const WAITING = work(1);
const DRAFTING = work(2);
const MARKED = work(3);
const WRITTEN = work(4);
const EARLIER = id(601);
const FILE = (n) => `f0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const LEARNER = (n) => `1ea00000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const NOBODYS = id(999);
const TITLE = 'Synthetic course مقرّر اصطناعي';
const SOMEBODY_ELSE = '7a000000-0000-4000-8000-000000000007';
// What a learner wrote and has not handed in. It must be in nothing the browser is sent.
const PRIVATE_DRAFT = 'SYNTHETIC-PRIVATE words of a draft nobody handed in';

const assignment = (which, n, over) => ({
  id: which, course_id: COURSE, course_version_id: PUBLISHED, cohort_id: null, title: 'Synthetic assignment', instructions: '', due_after_days: null, due_at: null,
  accept_late: false, points_possible: null, status: 'draft', revisions_allowed: false, revision_limit: null, created_at: `2026-02-0${n}T08:00:00+00:00`, ...over,
});
const handIn = (which, n, over) => ({
  id: which, assignment_id: RECITAL, learner_profile_id: LEARNER(n), course_enrolment_id: id(700 + n), body_text: '', status: 'submitted', submitted_at: `2026-03-0${n}T10:00:00+00:00`,
  is_late: false, score_earned: null, feedback: null, marked_at: null, revision_number: 1, ...over,
});
const file = (n, over = {}) => ({ attachmentId: id(800 + n), assetId: FILE(n), name: `synthetic-file-${n}.pdf`, mimeType: 'application/pdf', byteSize: '204800', status: 'available', uploadedAt: '2026-03-01T09:00:00+00:00', review: 'none', reviewedAt: null, ...over });

const fresh = () => ({
  course: { id: COURSE, slug: 'synthetic-course', title: TITLE, created_by: user.id },
  // Newest first, as the page asks for them.
  versions: [
    { id: DRAFT_VERSION, version_number: 4, version_status: 'draft' },
    { id: PUBLISHED, version_number: 3, version_status: 'published' },
    { id: OLDER, version_number: 2, version_status: 'published' },
  ],
  classes: [
    { id: OPEN_CLASS, course_id: COURSE, course_version_id: PUBLISHED, title: 'Synthetic spring class', description: null, starts_at: '2031-03-01T09:00:00+00:00', ends_at: '2031-06-01T09:00:00+00:00', capacity: null, status: 'open', join_closes_at: '2031-03-01T09:00:00+00:00' },
    { id: SHUT_CLASS, course_id: COURSE, course_version_id: PUBLISHED, title: 'صف اصطناعي', description: null, starts_at: '2031-09-01T09:00:00+00:00', ends_at: null, capacity: null, status: 'closed', join_closes_at: '2031-09-01T09:00:00+00:00' },
  ],
  assignments: [
    assignment(ESSAY, 1, { title: 'Synthetic essay', instructions: 'Synthetic words about the essay.', due_after_days: 7, points_possible: 10 }),
    assignment(RECITAL, 2, { title: 'Synthetic recital', instructions: 'تعليمات اصطناعية', cohort_id: OPEN_CLASS, due_at: '2031-04-01T09:00:00+00:00', accept_late: true, points_possible: 20, status: 'open', revisions_allowed: true, revision_limit: 3 }),
    assignment(REFLECTION, 3, { title: 'Synthetic reflection', course_version_id: OLDER, status: 'open', revisions_allowed: true }),
    assignment(CLOSED, 4, { title: 'Synthetic closed assignment', status: 'closed', due_after_days: 14, points_possible: 5 }),
    assignment(DROPPED, 5, { title: 'Synthetic dropped assignment', status: 'cancelled' }),
    assignment(STRANDED, 6, { title: 'واجب اصطناعي', cohort_id: SHUT_CLASS, due_at: '2031-10-01T09:00:00+00:00' }),
  ],
  work: [
    // Handed in late and waiting for a mark, with two files.
    handIn(WAITING, 1, { body_text: 'Synthetic answer that is waiting.', is_late: true }),
    // Begun and not handed in: the learner's own until it is.
    handIn(DRAFTING, 2, { body_text: PRIVATE_DRAFT, status: 'draft', submitted_at: null, score_earned: 3, feedback: 'SYNTHETIC-PRIVATE feedback on a draft' }),
    // Marked, as its second version; the first is kept as it was marked.
    handIn(MARKED, 3, { body_text: 'Synthetic second answer.', status: 'graded', score_earned: 15.5, feedback: 'Synthetic feedback on the second.', marked_at: '2026-03-05T10:00:00+00:00', revision_number: 2 }),
    // For the assignment that gets feedback and no score.
    handIn(WRITTEN, 4, { assignment_id: REFLECTION, body_text: 'تأمّل اصطناعي' }),
  ],
  revisions: [
    { id: EARLIER, submission_id: MARKED, revision_number: 1, body_text: 'Synthetic first answer.', asset_ids: [FILE(9), 'not-a-file'], score_earned: 12, feedback: 'Synthetic feedback on the first.', submitted_at: '2026-03-02T10:00:00+00:00', is_late: false, marked_at: '2026-03-03T10:00:00+00:00', reopened_at: '2026-03-04T10:00:00+00:00' },
  ],
  // The first page of each piece of work's files; work not named here has none.
  files: {
    [WAITING]: { files: [file(1, { review: 'clear', reviewedAt: '2026-03-02T09:00:00+00:00' }), file(2, { name: null, mimeType: 'audio/mpeg', byteSize: '3145728', status: 'quarantined', review: 'concern' })], attachedCount: 2, pendingCount: 0, nextCursor: null },
  },
  // What a later page answers, by the cursor it is asked after.
  later: {},
  // Whether the site has assignments, and dated classes, switched on.
  enabled: true,
  classesEnabled: true,
  // Reads that answer a gateway's page: table and function names.
  down: new Set(),
  // What each write answers, by function: nothing here means it is done. 'gateway', [status, body] for a refusal,
  // { value } for an answer in a shape of this script's choosing.
  write: {},
  delay: 0,
  made: 900,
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
  const name = path.replace('/rest/v1/rpc/', '').replace('/rest/v1/', '');
  const q = (key) => url.searchParams.get(key);
  const eq = (key) => (q(key)?.startsWith('eq.') ? q(key).slice(3) : null);
  const among = (key) => (q(key)?.startsWith('in.(') ? q(key).slice(4, -1).split(',').map((value) => value.replaceAll('"', '')).filter(Boolean) : null);
  const payload = body ? JSON.parse(body) : null;
  calls.push({ method: req.method, path, name, query: url.search, payload, signedIn });
  const send = (value) => res.end(JSON.stringify(value));
  // A list read with its count, as the page asks for the three it reads a page at a time.
  const counted = (rows) => { res.setHeader('content-range', rows.length ? `0-${rows.length - 1}/${rows.length}` : '*/0'); return send(rows); };
  const gateway = () => { res.writeHead(502, { 'content-type': 'text/html' }); return res.end(GATEWAY); };
  // What a write answers: what this script said it would, or what `apply` makes once it has done it.
  const answer = async (apply) => {
    if (state.delay) await new Promise((r) => setTimeout(r, state.delay));
    const what = state.write[name];
    if (what === undefined) {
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
    return send(payload?.p_key === 'learning.assignments' ? state.enabled : payload?.p_key === 'learning.cohorts' ? state.classesEnabled : false);
  }
  if (!signedIn) { res.writeHead(401); res.end('{}'); return; }
  if (state.down.has(name)) return gateway();
  if (path === '/rest/v1/rpc/has_role') return send(false);
  if (path === '/rest/v1/rpc/notification_badge') return send(0);
  if (name === 'assignment_submission_files_page') {
    if (state.down.has(`files:${payload.p_submission_id}`)) return gateway();
    if (payload.p_after !== null) return send(state.later[payload.p_after] ?? { value: 'no such page' });
    return send(state.files[payload.p_submission_id] ?? { files: [], attachedCount: 0, pendingCount: 0, nextCursor: null });
  }

  // ------------------------------------------------------------- the reads
  if (req.method === 'GET') {
    if (name === 'courses') {
      // An address that is not an id is refused by the database in its own way.
      if (eq('id') === 'not-an-id') { res.writeHead(400); return send({ code: '22P02', message: 'SYNTHETIC-DATABASE invalid input syntax for type uuid: "not-an-id"', details: null, hint: null }); }
      return send(state.course && eq('id') === state.course.id ? [state.course] : []);
    }
    if (name === 'course_versions') return send(state.versions);
    if (name === 'cohorts') return send(state.classes.filter((c) => c.course_id === eq('course_id')).sort((a, b) => a.starts_at.localeCompare(b.starts_at)));
    if (name === 'course_assignments') return counted(state.assignments.filter((a) => a.course_id === eq('course_id')).sort((a, b) => a.created_at.localeCompare(b.created_at)));
    if (name === 'assignment_submissions') return counted(state.work.filter((w) => (among('assignment_id') ?? []).includes(w.assignment_id)));
    if (name === 'assignment_submission_revisions') return counted(state.revisions.filter((r) => (among('submission_id') ?? []).includes(r.submission_id)));
    if (name === 'languages') return send([{ code: 'en', native_name: 'English', english_name: 'English', direction: 'ltr' }]);
    return send([]);
  }

  // ------------------------------------------------------------ the writes
  const one = (which) => state.assignments.find((a) => a.id === which);
  const words = () => ({ title: payload.p_title, instructions: payload.p_instructions, due_after_days: payload.p_due_after_days, due_at: payload.p_due_at, accept_late: payload.p_accept_late, points_possible: payload.p_points_possible });
  if (name === 'create_course_assignment') {
    return answer(() => {
      const row = assignment(id(state.made += 1), 9, { course_version_id: payload.p_course_version_id, cohort_id: payload.p_cohort_id, ...words() });
      state.assignments.push(row);
      return row.id;
    });
  }
  if (name === 'update_course_assignment_draft') return answer(() => { Object.assign(one(payload.p_assignment_id), words()); });
  if (name === 'set_course_assignment_status') return answer(() => { one(payload.p_assignment_id).status = payload.p_status; });
  if (name === 'set_assignment_revision_policy') return answer(() => { Object.assign(one(payload.p_assignment_id), { revisions_allowed: payload.p_revisions_allowed, revision_limit: payload.p_revision_limit }); });
  if (name === 'mark_assignment_submission') {
    return answer(() => { Object.assign(state.work.find((w) => w.id === payload.p_submission_id), { status: 'graded', score_earned: payload.p_score, feedback: payload.p_feedback || null, marked_at: '2026-03-09T10:00:00+00:00' }); });
  }
  res.writeHead(404); send({ code: 'PGRST202', message: `SYNTHETIC-DATABASE no function ${name}`, details: null, hint: null });
});
await new Promise((r) => fake.listen(0, '127.0.0.1', r));
const root = resolve(import.meta.dirname, '..');
const asked = (name) => calls.filter((c) => c.name === name);
const WRITES = ['create_course_assignment', 'update_course_assignment_draft', 'set_course_assignment_status', 'set_assignment_revision_policy', 'mark_assignment_submission', 'save_assignment_draft', 'submit_assignment', 'reopen_assignment_submission', 'attach_assignment_asset', 'remove_assignment_asset'];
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
const PAGE = `/teach/${COURSE}/assignments`;

// The page itself: its one <div class="… tasg-page">, without the comments
// React puts between two pieces of text, or the entities it writes an
// apostrophe and a quotation mark as.
const tidy = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '').replaceAll('<!-- -->', '').replaceAll('&#x27;', '\'').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
const pageOf = (html) => { const from = html.indexOf('<div class="container section tasg-page"'); const to = html.indexOf('</main>', from); return from < 0 ? '' : html.slice(from, to < 0 ? undefined : to); };
const has = (html, sentences, what) => { for (const sentence of sentences) assert.ok(html.includes(sentence), `${what} lacks "${sentence}"\n${html.slice(0, 24000)}`); };
const lacks = (html, sentences, what) => { for (const sentence of sentences) assert.ok(!html.includes(sentence), `${what} still says "${sentence}"\n${html.slice(0, 24000)}`); };
const count = (html, piece) => html.split(piece).length - 1;
const cardOf = (html, which) => { const from = html.indexOf(`<article class="card tasg-card" data-tasg-assignment="${which}"`); return from < 0 ? '' : html.slice(from, html.indexOf('</article>', from) + '</article>'.length); };
const workOf = (html, which) => { const from = html.indexOf(`<div class="tasg-work" data-tasg-work="${which}"`); const to = html.indexOf('<div class="tasg-work" data-tasg-work="', from + 10); const end = html.indexOf('</article>', from); return from < 0 ? '' : html.slice(from, to > 0 && to < end ? to : end); };

// The route's own English, for somebody reading a reply by hand. The page prints none of it.
const SAID = {
  signedOut: 'Sign in first.',
  notYours: 'Only the author of this course can do that.',
  inactive: 'Only an active account can mark work.',
  gone: 'That is no longer there.',
  off: 'Assignments are switched off, so one cannot be made or opened.',
  classesOff: 'Dated classes are switched off, so an assignment for a class cannot be made, changed or opened.',
  version: 'An assignment needs an active course and a published version of it.',
  classShut: 'An assignment for a class needs a class that is open.',
  title: 'Give the assignment a title, in no more than 200 characters.',
  instructions: 'Keep what the learner is asked to do to no more than 10000 characters.',
  days: 'Days are a whole number, one or more, or nothing for no deadline.',
  dueRange: 'The deadline falls between the start of the class and its end.',
  pastDue: 'The deadline has passed and late work is refused, so it cannot be opened.',
  points: 'Points are a number greater than zero, or nothing for feedback with no score.',
  moved: 'That assignment is not in the state this was asked for.',
  limit: 'Versions allowed are a whole number, one or more, or nothing for no limit.',
  notWaiting: 'That work is not waiting for a mark.',
  score: 'A score is a number from zero up to the points the work is marked out of.',
  emptyMark: 'A mark is a score, written feedback, or both.',
  feedback: 'Keep the feedback to no more than 5000 characters.',
  refused: 'It was not recorded.',
  unsure: 'The answer could not be read.',
};
const HTTP = { signedOut: 401, notYours: 403, inactive: 403, gone: 404, off: 409, classesOff: 409, version: 409, classShut: 409, dueRange: 409, pastDue: 409, moved: 409, notWaiting: 409, unsure: 502, title: 422, instructions: 422, days: 422, points: 422, limit: 422, score: 422, emptyMark: 422, feedback: 422, refused: 422 };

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
    const raw = await response.text();
    const html = tidy(raw);
    const list = pageOf(html);
    if (process.env.SMOKE_DUMP === `page:${code}`) console.log(list);
    return { raw, html, list };
  };
  const send = async (body, headers = { cookie }, address = '/api/teach/assignments') => {
    const response = await fetch(`${origin}${address}`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(120000) });
    const text = await response.text();
    let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
    return { status: response.status, json, text, headers: response.headers };
  };

  // What is left of the page when everything that is a name or was typed by somebody is taken out: the course's
  // title, an assignment's title and what it asks, the name of a class, a file's name, and a learner's and a
  // teacher's own words, which are drawn in their own direction.
  const words = (html) => {
    const said = [...html.matchAll(/(?:aria-label|placeholder)="([^"]*)"/g)].map((m) => m[1]).join(' ');
    return `${html.replace(/<bdi[^>]*>[\s\S]*?<\/bdi>/g, ' ').replace(/<textarea[^>]*>[\s\S]*?<\/textarea>/g, ' ').replace(/<(p|div)[^>]*dir="auto"[^>]*>[\s\S]*?<\/\1>/g, ' ')
      .replace(/<option value="[0-9a-f-]{36}">[^<]*<\/option>/g, (option) => (/Synthetic|اصطناعي/.test(option) ? ' ' : option)).replace(/<[^>]+>/g, ' ')} ${said}`;
  };
  // A page in a script that is not Latin has, outside those, no word in Latin letters at all but the name of a
  // time zone, the name of a kind of file and the unit a size is counted in, which are the same in every language.
  const noEnglish = (html, what) => {
    const text = words(html).replace(/\b(?:UTC|PDF|KB|MB|GB)\b/g, ' ');
    const found = text.match(/[A-Za-z]{2,}[A-Za-z' ]*/g) ?? [];
    assert.deepEqual(found, [], `${what} says something in Latin letters\n${text.replace(/\s+/g, ' ').slice(0, 6000)}`);
  };
  // Nothing of the database's, and nothing JavaScript makes of a value that is not there.
  const clean = (html, what) => {
    lacks(html, ['SYNTHETIC-DATABASE', 'SYNTHETIC-PRIVATE', 'undefined', 'NaN', '[object', 'null', 'Something went wrong', '{number}', '{count}', '{date}', '{max}', '{code}', '{points}', '{earned}', '{possible}', '{shown}', '{total}', 'Invalid Date'], what);
    // Nor a sentence's key where the sentence should be, from this part or from one it borrows a word of.
    assert.equal(/\b(?:tasg|tcls|tcrs|assign|assess|live)\.[a-z][A-Za-z]/.test(html), false, `${what} shows a key of the catalogue`);
  };

  // --------------------------------------------------------------- the page
  {
    state = fresh(); calls.length = 0;
    const { raw, html, list: en } = await page();
    has(en, [
      `<div class="container section tasg-page" data-tasg="page"><p class="eyebrow"><a href="/teach/${COURSE}">Teaching · <bdi>${TITLE}</bdi></a></p><h1>Assignments</h1><p class="lede">Work that a learner hands in and you mark, apart from the quizzes. Each assignment belongs to one published version of this course.</p><div class="tasg" data-tasg="assignments" data-tasg-enabled="on"><form id="tasg-form" class="card tasg-card tasg-form" data-tasg-form="new" noValidate=""><h2>Make an assignment</h2><p class="muted">It is made as a draft that no learner sees. Open it when it is ready: once it is open, its words, its deadline and its points can no longer be changed.</p>`,
      // Only a published version can have an assignment: the draft is not offered. Newest first.
      '>Published version</label><select id="', `<option value="${PUBLISHED}" selected="">Version: 3</option><option value="${OLDER}">Version: 2</option></select>`,
      // Who it is for: everybody at their own pace, or a class that is open and studies the version chosen. The closed class is not offered.
      `>Who it is for</label><select id="`, `<option value="" selected="">Everyone studying this version at their own pace</option><option value="${OPEN_CLASS}">Synthetic spring class</option></select>`,
      '>Days a learner has from the day they enrol (optional)</label>', 'class="tasg-number" inputMode="numeric"', '>Left empty, there is no deadline.</p>',
      '>Title of the assignment</label>', 'dir="auto" maxLength="200" value=""/>', '>What the learner is asked to do</label>', 'dir="auto" rows="4" maxLength="10000"></textarea>',
      '>Points it is marked out of (optional)</label>', 'class="tasg-number" inputMode="decimal"', '>Left empty, the work gets written feedback and no score.</p>',
      '<span>Take work that is handed in after the deadline, and mark it</span></label>', '>Unticked, work that comes after the deadline is refused.</p>',
      '<div class="tasg-acts"><button type="submit" class="btn" data-tasg-act="make">Make the draft</button></div><p class="muted">A learner can hand in writing and, where file storage is set up, files. Files are not currently scanned for malware.</p></form>',
      // The foot: the public page by its slug, and the way back.
      '<ul class="tasg-foot"><li><a href="/courses/synthetic-course">View the public page</a></li>', `<li><a href="/teach/${COURSE}">Back to the course</a></li></ul></div>`,
    ], 'the page');
    clean(en, 'the page');
    lacks(en, ['role="alert"', 'role="status"', 'data-tasg-refusal', 'data-tasg-done', 'data-tasg-asking', 'data-tasg-off', 'data-tasg-empty', 'data-tasg-form="none"', 'data-tasg-form="edit"', 'lang="en"', 'data-tasg-works="unread"', 'type="datetime-local"', SHUT_CLASS], 'the page');
    // In the order they were made.
    assert.deepEqual([...en.matchAll(/data-tasg-assignment="([^"]+)"/g)].map((m) => m[1]), [ESSAY, RECITAL, REFLECTION, CLOSED, DROPPED, STRANDED]);

    // A draft at a learner's own pace: changed, opened at one press, cancelled after being asked; its rule can be set.
    const essay = cardOf(en, ESSAY);
    has(essay, [
      'data-tasg-status="draft"><div class="tasg-row"><h3 class="tasg-name"><bdi>Synthetic essay</bdi></h3><span class="badge neutral">Draft, not open yet</span></div>',
      '<ul class="tasg-facts"><li>Version: 3</li><li>Self-paced</li><li data-tasg-due="">Days from enrolling to the deadline: 7</li><li>Late work refused</li><li data-tasg-rule="">Marked once, with no revising</li></ul><p class="tasg-text" dir="auto">Synthetic words about the essay.</p>',
      '<div class="tasg-acts"><button type="button" class="btn secondary" data-tasg-act="ask-edit">Change the draft</button><button type="button" class="btn" data-tasg-act="open">Open it to learners</button><button type="button" class="btn secondary" data-tasg-act="ask-cancelled">Cancel the assignment</button></div>',
      '<form class="tasg-set" data-tasg-set="rule" noValidate=""><h4>Revising after a mark</h4>', '<span>Let a learner revise the work after you mark it</span></label>', '>Versions allowed, counting the first</label>',
      // With revising off there is no number to type, and nothing changed is nothing to save.
      'inputMode="numeric" disabled="" aria-describedby="', 'value=""/><button type="submit" class="btn secondary" data-tasg-act="rule" disabled="">Save the rule for revising</button>',
      '>Left empty, a learner may revise as often as they like. Revising reopens the work as a draft and keeps the version you marked. After the deadline a learner can revise only if late work is taken.</p></form>',
      '<div class="tasg-works" data-tasg-works="0"><h4>Work from learners</h4><p class="muted">No learner has begun this work yet.</p></div></article>',
    ], 'a draft');
    lacks(essay, ['data-tasg-act="ask-closed"', 'data-tasg-shut', 'data-tasg-work='], 'a draft');

    // Open, for a class: its deadline is one moment; it is closed or cancelled after being asked, and not changed.
    const recital = cardOf(en, RECITAL);
    has(recital, [
      'data-tasg-status="open"><div class="tasg-row"><h3 class="tasg-name"><bdi>Synthetic recital</bdi></h3><span class="badge ">Open to learners</span></div>',
      '<ul class="tasg-facts"><li>Version: 3</li><li><bdi>Synthetic spring class</bdi></li><li data-tasg-due="">Due: <time dateTime="2031-04-01T09:00:00+00:00">Apr 1, 2031, 9:00 AM UTC</time></li><li>Late work accepted</li><li data-tasg-rule="">Versions a learner may hand in: 3</li></ul><p class="tasg-text" dir="auto">تعليمات اصطناعية</p>',
      '<div class="tasg-acts"><button type="button" class="btn secondary" data-tasg-act="ask-closed">Stop taking work</button><button type="button" class="btn secondary" data-tasg-act="ask-cancelled">Cancel the assignment</button></div>',
      'type="checkbox" checked=""/><span>Let a learner revise the work after you mark it</span>', 'value="3"/><button type="submit" class="btn secondary" data-tasg-act="rule" disabled="">Save the rule for revising</button>',
      '<div class="tasg-works" data-tasg-works="3"><h4>Work from learners</h4>',
    ], 'an open assignment');
    lacks(recital, ['data-tasg-act="open"', 'data-tasg-act="ask-edit"'], 'an open assignment');
    // Handed in first, first; what nobody handed in, last.
    assert.deepEqual([...recital.matchAll(/data-tasg-work="([^"]+)"/g)].map((m) => m[1]), [WAITING, MARKED, DRAFTING]);

    // Work waiting for a mark: called by the first letters of its own record and by no name; what was written; its files; the form.
    const waiting = workOf(en, WAITING);
    has(waiting, [
      'data-tasg-work-status="submitted"><ul class="tasg-facts"><li>Piece of work: <bdi dir="ltr">11111111</bdi></li><li>Waiting for marking</li><li>Late</li><li>Handed in: <time dateTime="2026-03-01T10:00:00+00:00">Mar 1, 2026, 10:00 AM UTC</time></li></ul><div class="tasg-text" dir="auto" data-tasg-text="">Synthetic answer that is waiting.</div>',
      '<div class="tasg-files" data-tasg-files="2"><h5>Files</h5><p class="notice warn">These files have not been scanned for malware. Take care when you open one.</p>',
      `<li><a href="/api/media/open?asset=${FILE(1)}" target="_blank" rel="noreferrer"><bdi>synthetic-file-1.pdf</bdi></a><span class="muted">PDF · 200 KB</span><span class="muted" data-tasg-review="clear">A review of this file was recorded: <time dateTime="2026-03-02T09:00:00+00:00">Mar 2, 2026, 9:00 AM UTC</time></span></li>`,
      // A file with no name, held back, with a concern and no day for it.
      `<li><a href="/api/media/open?asset=${FILE(2)}" target="_blank" rel="noreferrer"><bdi>Handed-in file</bdi></a><span class="muted">audio · 3.0 MB · held for review</span><span class="muted" data-tasg-review="concern">A concern about this file was noted</span></li></ul></div>`,
      '<form class="tasg-set" data-tasg-set="mark" noValidate="">', '>Score, out of 20</label>', 'class="tasg-number" inputMode="decimal" value=""/>', '>Feedback, for this learner and not for the class</label>', 'dir="auto" rows="3" maxLength="5000"',
      '<div class="tasg-acts"><button type="submit" class="btn" data-tasg-act="mark">Mark it and send it back</button></div>', '>Once it is sent back you cannot change the mark. If revising is allowed, the learner can hand in a new version for you to mark.</p></form>',
    ], 'work waiting for a mark');
    lacks(waiting, ['data-tasg-mark', 'data-tasg-drafting', 'data-tasg-earlier'], 'work waiting for a mark');

    // Marked work, as its second version: the first is kept with its mark, its feedback and its files; no form.
    const marked = workOf(en, MARKED);
    has(marked, [
      'data-tasg-work-status="graded"><ul class="tasg-facts"><li>Piece of work: <bdi dir="ltr">33333333</bdi></li><li>Marked</li><li>Version 2</li><li>Handed in: <time dateTime="2026-03-03T10:00:00+00:00">Mar 3, 2026, 10:00 AM UTC</time></li></ul>',
      '<div class="tasg-earlier" data-tasg-earlier="1"><h5>Earlier version</h5><div class="tasg-earlier-one"><ul class="tasg-facts"><li>Version 1</li><li>Score: 12 of 20</li><li>Marked: <time dateTime="2026-03-03T10:00:00+00:00">Mar 3, 2026, 10:00 AM UTC</time></li></ul><p class="tasg-text" dir="auto">Synthetic feedback on the first.</p>',
      '<p class="muted">Files recorded with this version. Opening a file checks your current access; a file may no longer be available.</p>',
      `<li><a href="/api/media/open?asset=${FILE(9)}" target="_blank" rel="noreferrer">Try opening file 1</a></li><li><span>File reference 2 is invalid and needs individual review.</span></li>`,
      '<div class="tasg-text" dir="auto" data-tasg-text="">Synthetic second answer.</div><div class="notice" data-tasg-mark=""><p><strong>Score: 15.5 of 20</strong></p><p class="tasg-text" dir="auto">Synthetic feedback on the second.</p></div>',
    ], 'marked work');
    lacks(marked, ['<form', '<button', '<textarea', 'data-tasg-files'], 'marked work');

    // Work a learner has begun and not handed in: that it exists, and none of it.
    const drafting = workOf(en, DRAFTING);
    has(drafting, ['data-tasg-work-status="draft"><ul class="tasg-facts"><li>Piece of work: <bdi dir="ltr">22222222</bdi></li><li>Draft, not submitted</li></ul><p class="muted" data-tasg-drafting="">The learner has not handed this in yet.</p></div>'], 'work not handed in');
    lacks(drafting, ['data-tasg-text', 'data-tasg-files', 'data-tasg-mark', '<form', '<button', 'Score', 'Handed in'], 'work not handed in');
    // Not in the markup, and not in what the page hands its script either; and its files were never asked for.
    lacks(raw, ['SYNTHETIC-PRIVATE'], 'everything the browser is sent');
    assert.equal(asked('assignment_submission_files_page').some((c) => c.payload.p_submission_id === DRAFTING), false, 'the files of a draft were asked for');
    assert.deepEqual(asked('assignment_submission_files_page').map((c) => c.payload).sort((a, b) => a.p_submission_id.localeCompare(b.p_submission_id)), [WAITING, MARKED, WRITTEN].map((which) => ({ p_submission_id: which, p_after: null, p_limit: 25 })));
    // The browser is sent work and never a person: no learner's profile and no enrolment, in the markup or the script.
    for (const n of [1, 2, 3, 4]) lacks(raw, [LEARNER(n), id(700 + n)], 'everything the browser is sent');

    // Feedback and no score: no field for a score, and no deadline said as no deadline.
    const reflection = cardOf(en, REFLECTION);
    has(reflection, ['<li>Version: 2</li><li>Self-paced</li><li data-tasg-due="">No deadline</li><li>Late work refused</li><li data-tasg-rule="">Revising allowed, with no limit</li>', 'data-tasg-work-status="submitted"', '<div class="tasg-text" dir="auto" data-tasg-text="">تأمّل اصطناعي</div><form class="tasg-set" data-tasg-set="mark" noValidate=""><label for="'], 'an assignment with no score');
    lacks(reflection, ['Score', 'inputMode="decimal"', 'data-tasg-files'], 'an assignment with no score');

    // Closed and cancelled: read, with the work still listed, and nothing left to do to the assignment itself.
    for (const [which, badge, what] of [[CLOSED, 'Closed to new work', 'a closed assignment'], [DROPPED, 'Assignment cancelled', 'a cancelled assignment']]) {
      const card = cardOf(en, which);
      has(card, [`<span class="badge neutral">${badge}</span>`, '<div class="tasg-works" data-tasg-works="0"><h4>Work from learners</h4><p class="muted">No learner has begun this work yet.</p></div></article>'], what);
      lacks(card, ['<button', '<form', '<input', 'data-tasg-set', 'tasg-acts'], what);
    }
    // A draft for a class that is not open: said, with only cancelling left.
    const stranded = cardOf(en, STRANDED);
    has(stranded, [
      '<li><bdi>صف اصطناعي</bdi></li><li data-tasg-due="">Due: <time dateTime="2031-10-01T09:00:00+00:00">Oct 1, 2031, 9:00 AM UTC</time></li>',
      'data-tasg-act="ask-edit" disabled="">Change the draft</button><button type="button" class="btn" data-tasg-act="open" disabled="">Open it to learners</button><button type="button" class="btn secondary" data-tasg-act="ask-cancelled">Cancel the assignment</button></div>',
      '<p class="muted" data-tasg-shut="">This draft is for a class that is not open, or dated classes are switched off, so it cannot be changed or opened. It can be cancelled.</p>',
    ], 'a draft for a class that is not open');
    assert.equal(count(en, 'data-tasg-shut'), 1);

    // The check the other languages are held to has teeth: the English page fails it.
    assert.throws(() => noEnglish(en, 'the page in English'), /says something in Latin letters/);
    // Reading the page writes nothing.
    assert.deepEqual(written(), [], 'a page that was only read wrote something');
    assert.equal(calls.some((c) => /profiles|enrolments|guardian/.test(c.name)), false, 'the page read a person');
    assert.ok(html.includes('<title>'), 'the page has a title');
    // Earlier versions are asked for only of work that has one.
    assert.ok(asked('assignment_submission_revisions').length >= 1 && asked('assignment_submission_revisions').every((c) => c.query.includes(MARKED) && !c.query.includes(WAITING)), 'earlier versions were asked for of work that has none');

    // Work whose earlier versions could not be read, and work whose files could not be listed: each said where it would have been.
    state = fresh(); state.down.add('assignment_submission_revisions'); state.down.add(`files:${WAITING}`);
    const partly = (await page()).list;
    has(workOf(partly, MARKED), ['<p class="notice warn" data-tasg-earlier="unread">The earlier versions of this work could not be read just now.</p>', 'data-tasg-mark=""'], 'marked work with its earlier versions unread');
    has(workOf(partly, WAITING), ['<p class="notice warn" data-tasg-files="unread">The file list could not be checked. Refresh before relying on it; do not assume there are no files.</p>', 'data-tasg-set="mark"'], 'work with its files unread');
    clean(partly, 'the page with earlier versions and a file list unread');
    // A list of files in a shape nobody reads is not an empty list.
    state = fresh(); state.files[WAITING] = { files: 'many', attachedCount: 2, pendingCount: 0, nextCursor: null };
    has(workOf((await page()).list, WAITING), ['data-tasg-files="unread"'], 'work with a file list in no shape');
    // Work that could not be read is not shown as no work.
    state = fresh(); state.down.add('assignment_submissions');
    const unworked = (await page()).list;
    assert.equal(count(unworked, '<div class="tasg-works" data-tasg-works="unread"><h4>Work from learners</h4><p class="notice warn" role="alert">The work handed in could not be read just now, so none of it is shown. That does not mean nothing was handed in. Load the page again.</p></div>'), 6);
    lacks(unworked, ['No learner has begun this work yet.', 'data-tasg-work='], 'the page with the work unread');
    has(unworked, ['data-tasg-act="ask-closed"', 'data-tasg-form="new"', 'data-tasg-set="rule"'], 'the page with the work unread');
    clean(unworked, 'the page with the work unread');

    // No assignment yet, and no published version: said, and no form that could only be refused.
    state = fresh(); state.assignments = []; state.work = [];
    const none = (await page()).list;
    has(none, ['<p class="empty" data-tasg-empty="">No assignments yet.</p>', 'data-tasg-form="new"'], 'a course with no assignment');
    assert.equal(count(none, 'data-tasg-assignment="'), 0);
    state = fresh(); state.assignments = []; state.work = []; state.versions = state.versions.slice(0, 1);
    const unpublished = (await page()).list;
    has(unpublished, ['<div class="card tasg-card" data-tasg-form="none"><h2>Make an assignment</h2><p class="muted">An assignment needs a published version, and this course has none yet.</p></div><p class="empty" data-tasg-empty="">No assignments yet.</p>'], 'a course with nothing published');
    lacks(unpublished, ['<form', '<input', '<button'], 'a course with nothing published');

    // Assignments switched off: said once; nothing is made or opened; closing, cancelling, the rule and marking are still offered.
    state = fresh(); state.enabled = false;
    const off = (await page()).list;
    has(off, [
      '<div class="tasg" data-tasg="assignments" data-tasg-enabled="off"><div class="notice warn" data-tasg-off="">Assignments are switched off on this site now. An assignment cannot be made or opened. One that is open can still be closed or cancelled, and work that was handed in can still be marked.</div><article',
      'data-tasg-act="open" disabled="">Open it to learners</button>', 'data-tasg-act="ask-closed">Stop taking work</button>', 'data-tasg-act="ask-cancelled">Cancel the assignment</button>', 'data-tasg-act="mark">Mark it and send it back</button>',
      // A draft can still be changed while assignments are off: changing one opens nothing.
      'data-tasg-act="ask-edit">Change the draft</button>',
    ], 'the page with assignments off');
    lacks(off, ['data-tasg-form', 'Make an assignment', 'data-tasg-act="make"'], 'the page with assignments off');
    // A switch that cannot be read is treated as off: nothing is offered that would then be refused.
    state = fresh(); state.down.add('setting_bool');
    const unswitched = (await page()).list;
    has(unswitched, ['data-tasg-enabled="off"', 'data-tasg-off=""'], 'the page with switches that cannot be read');
    // Dated classes off: no class is offered, and a draft for a class cannot be changed or opened.
    state = fresh(); state.classesEnabled = false;
    const classless = (await page()).list;
    lacks(classless, [`<option value="${OPEN_CLASS}">`], 'the page with dated classes off');
    assert.equal(count(classless, 'data-tasg-shut'), 1, 'the open assignment for a class says nothing of dated classes; the draft for one does');
    has(cardOf(classless, RECITAL), ['data-tasg-act="ask-closed">Stop taking work</button>', 'data-tasg-set="mark"'], 'an open assignment for a class with dated classes off');

    // What could not be read is said where it would have been, and the rest of the page is drawn.
    for (const table of ['course_versions', 'cohorts', 'course_assignments']) {
      state = fresh(); state.down.add(table);
      const unread = (await page()).list;
      has(unread, ['<h1>Assignments</h1>', '<div class="notice warn" role="alert" data-tasg="assignments-unread">The assignments of this course could not be read just now. Nothing was changed. Load the page again.</div><ul class="tasg-foot">'], `the page with ${table} unread`);
      lacks(unread, ['data-tasg="assignments"', '<form', 'data-tasg-assignment', 'No assignments yet'], `the page with ${table} unread`);
      clean(unread, `the page with ${table} unread`);
    }
    state = fresh(); state.down.add('courses');
    const lost = pageOf(tidy(await (await get(PAGE)).text()));
    has(lost, ['<div class="container section tasg-page" data-tasg="unread"><p class="eyebrow"><a href="/teach">Teaching</a></p><div class="notice warn" role="alert">This course could not be read just now. Nothing was changed. Load the page again.</div><p class="tasg-foot"><a href="/teach">Back to my courses</a></p></div>'], 'the page with the course unread');
    clean(lost, 'the page with the course unread');
    // What the database said of each read that failed is in the server's log, and was on no page.
    for (const what of ['the versions', 'the classes', 'the assignments', 'the work handed in', 'the earlier versions']) assert.ok(seen.logs.includes(`teach assignments: ${what} could not be read: `), `${what} unread was not written to the log`);
    assert.ok(seen.logs.includes('teach assignments: the files of a piece of work could not be read: '));
    assert.ok(seen.logs.includes('teach assignments: the course could not be read: '));

    // Somebody else's course, a course that is not there and an address that is no id: no page. Signed out: sent to sign in.
    state = fresh(); state.course.created_by = SOMEBODY_ELSE; calls.length = 0;
    const theirs = await get(PAGE);
    assert.equal(theirs.status, 404, 'somebody else’s course');
    lacks(await theirs.text(), ['Synthetic essay', 'Synthetic answer', 'tasg-page'], 'somebody else’s course');
    assert.equal(asked('course_assignments').length + asked('assignment_submissions').length, 0, 'the assignments of somebody else’s course were read');
    state = fresh();
    assert.equal((await get(`/teach/${NOBODYS}/assignments`)).status, 404, 'a course that is not there');
    assert.equal((await get('/teach/not-an-id/assignments')).status, 404, 'an address that is no id');
    const out = await get(PAGE, 'en', {});
    assert.equal(out.status, 307);
    assert.equal(out.headers.get('location'), `/sign-in?next=/teach/${COURSE}/assignments`);
    console.log('Teach assignments page: the form with only the published versions, newest first, and only the open class; a draft, an open assignment for a class, one with no score, a closed one, a cancelled one and a draft for a class that is not open, each with what can still be done to it and nothing else; work waiting for a mark with what was written, its files and whether each was reviewed; marked work with its earlier version, mark and files; work not handed in said to exist with none of its words, its score or its files in anything the browser is sent, and its files never asked for; no learner’s profile and no enrolment in anything the browser is sent; earlier versions, a file list and the work unread each said where it would have been, and work unread not shown as no work; no assignment and no published version said; assignments off said once with nothing made or opened and the rest still offered, an unreadable switch treated as off, dated classes off with no class offered; versions, classes, assignments and the course unread said in place of the page that says the site broke, with the database’s words in the log only; 404 for somebody else’s course, a course that is not there and an address that is no id; signed out sent to sign in; nothing written by reading.');
  }

  // -------------------------------------------------------- other languages
  {
    state = fresh();
    const { html, list: ar } = await page('ar');
    has(html, ['<html lang="ar" dir="rtl"'], 'the page in Arabic');
    has(ar, [
      `<div class="container section tasg-page" data-tasg="page"><p class="eyebrow"><a href="/teach/${COURSE}">التدريس · <bdi>${TITLE}</bdi></a></p><h1>الواجبات</h1><p class="lede">عمل يسلّمه المتعلّم وتصحّحه أنت، غير الاختبارات. كل واجب يتبع إصدارًا منشورًا واحدًا من هذه الدورة.</p>`,
      '<h2>أنشئ واجبًا</h2><p class="muted">يُنشأ مسودةً لا يراها أي متعلّم. افتحه حين يجهز: بعد فتحه لا يمكن تغيير نصه ولا موعده النهائي ولا نقاطه.</p>',
      '>الإصدار المنشور</label>', '>الإصدار: 3</option>', '>لمن هو</label>', '>كل من يدرس هذا الإصدار بوتيرته الذاتية</option>', '>عدد الأيام المتاحة للمتعلّم من يوم تسجيله (اختياري)</label>', '>إن تُرك فارغًا فلا موعد نهائي.</p>',
      '>عنوان الواجب</label>', '>ما يُطلب من المتعلّم أن يفعله</label>', '>النقاط التي يُصحَّح العمل من مجموعها (اختياري)</label>', '>إن تُرك فارغًا نال العمل ملاحظات مكتوبة بلا نتيجة.</p>',
      '<span>اقبل العمل الذي يُسلَّم بعد الموعد النهائي وصحّحه</span>', '>إن لم تُحدَّد هذه الخانة رُفض العمل الذي يأتي بعد الموعد النهائي.</p>', 'data-tasg-act="make">أنشئ المسودة</button>',
      '<p class="muted">يستطيع المتعلّم أن يسلّم نصًّا مكتوبًا، وملفات حيث يكون تخزين الملفات مُعدًّا. لا تُفحص الملفات حاليًّا بحثًا عن برمجيات خبيثة.</p>',
      '<span class="badge neutral">مسودة، لم تُفتح بعد</span>', '<span class="badge ">مفتوح للمتعلّمين</span>', '<span class="badge neutral">مغلق أمام أعمال جديدة</span>', '<span class="badge neutral">واجب ملغى</span>',
      '<li data-tasg-due="">الأيام من التسجيل إلى الموعد النهائي: 7</li><li>يُرفض العمل المتأخر</li><li data-tasg-rule="">يُصحَّح مرة واحدة، بلا مراجعة</li>',
      '<li data-tasg-rule="">النسخ التي يجوز للمتعلّم تسليمها: 3</li>', '<li data-tasg-rule="">المراجعة مسموحة، بلا حد</li>',
      'data-tasg-act="ask-edit">غيّر المسودة</button>', 'data-tasg-act="open">افتحه للمتعلّمين</button>', 'data-tasg-act="ask-closed">أوقف استلام الأعمال</button>', 'data-tasg-act="ask-cancelled">ألغِ الواجب</button>',
      '<h4>المراجعة بعد التصحيح</h4>', '<span>اسمح للمتعلّم بمراجعة العمل بعد أن تصحّحه</span>', '>عدد النسخ المسموح بها، مع احتساب الأولى</label>', 'data-tasg-act="rule" disabled="">احفظ قاعدة المراجعة</button>',
      '>إن تُرك فارغًا جاز للمتعلّم أن يراجع كلما شاء. المراجعة تعيد فتح العمل مسودةً وتُبقي النسخة التي صحّحتها. بعد الموعد النهائي لا يستطيع المتعلّم أن يراجع إلا إذا كان العمل المتأخر مقبولًا.</p>',
      '<h4>أعمال المتعلّمين</h4>', '<p class="muted">لم يبدأ أي متعلّم هذا العمل بعد.</p>', '<li>العمل: <bdi dir="ltr">11111111</bdi></li>', '<li>سُلّم في: <time dateTime="2026-03-01T10:00:00+00:00">',
      '<p class="notice warn">لم تُفحص هذه الملفات بحثًا عن برمجيات خبيثة. احترس حين تفتح أيًّا منها.</p>', 'data-tasg-review="clear">سُجّل تدقيق لهذا الملف في: <time', 'data-tasg-review="concern">دُوّن قلق بشأن هذا الملف</span>',
      '>النتيجة، من مجموع 20</label>', '>ملاحظات لهذا المتعلّم وحده لا للصف</label>', 'data-tasg-act="mark">صحّحه وأعِده</button>',
      '>بعد إعادته لا تستطيع تغيير التصحيح. إن كانت المراجعة مسموحة استطاع المتعلّم أن يسلّم نسخة جديدة لتصحّحها.</p>',
      '<p class="muted" data-tasg-drafting="">لم يسلّم المتعلّم هذا العمل بعد.</p>',
      '<p class="muted" data-tasg-shut="">هذه المسودة لصف غير مفتوح، أو أن الصفوف المحدَّدة بتاريخ متوقفة، فلا يمكن تغييرها ولا فتحها. يمكن إلغاؤها.</p>',
      '<li><a href="/courses/synthetic-course">اعرض الصفحة العامة</a></li>', '>العودة إلى الدورة</a></li>',
    ], 'the page in Arabic');
    clean(ar, 'the page in Arabic');
    noEnglish(ar, 'the page in Arabic');
    lacks(ar, ['lang="en"'], 'the page in Arabic');

    // Every other thing it can say, in Arabic and with nothing in Latin letters.
    state = fresh(); state.enabled = false;
    const off = (await page('ar')).list;
    has(off, ['<div class="notice warn" data-tasg-off="">الواجبات متوقفة في هذا الموقع الآن. لا يمكن إنشاء واجب ولا فتحه. ما زال ممكنًا إغلاق واجب مفتوح أو إلغاؤه، وما زال ممكنًا تصحيح ما سُلّم من أعمال.</div>'], 'the page in Arabic with assignments off');
    noEnglish(off, 'the page in Arabic with assignments off');
    state = fresh(); state.assignments = []; state.work = []; state.versions = state.versions.slice(0, 1);
    const bare = (await page('ar')).list;
    has(bare, ['<p class="muted">الواجب يحتاج إلى إصدار منشور، وليس لهذه الدورة إصدار منشور بعد.</p>', '<p class="empty" data-tasg-empty="">لا واجبات بعد.</p>'], 'the page in Arabic with nothing published');
    noEnglish(bare, 'the page in Arabic with nothing published');
    state = fresh(); state.down.add('course_assignments');
    const unread = (await page('ar')).list;
    has(unread, ['data-tasg="assignments-unread">تعذّرت الآن قراءة واجبات هذه الدورة. لم يتغيّر شيء. حمّل الصفحة من جديد.</div>'], 'the page in Arabic with the assignments unread');
    noEnglish(unread, 'the page in Arabic with the assignments unread');
    state = fresh(); state.down.add('assignment_submissions');
    const unworked = (await page('ar')).list;
    has(unworked, ['role="alert">تعذّرت الآن قراءة الأعمال المسلَّمة، فلا يُعرض منها شيء. هذا لا يعني أن شيئًا لم يُسلَّم. حمّل الصفحة من جديد.</p>'], 'the page in Arabic with the work unread');
    noEnglish(unworked, 'the page in Arabic with the work unread');
    state = fresh(); state.down.add('assignment_submission_revisions'); state.down.add(`files:${WAITING}`);
    const partly = (await page('ar')).list;
    has(partly, ['data-tasg-earlier="unread">تعذّرت الآن قراءة النسخ السابقة من هذا العمل.</p>', 'data-tasg-files="unread">'], 'the page in Arabic with earlier versions and a file list unread');
    noEnglish(partly, 'the page in Arabic with earlier versions and a file list unread');
    state = fresh(); state.down.add('courses');
    const lost = pageOf(tidy(await (await get(PAGE, 'ar')).text()));
    has(lost, ['<a href="/teach">التدريس</a>', 'role="alert">تعذّرت قراءة هذه الدورة الآن. لم يتغيّر شيء. حمّل الصفحة من جديد.</div>', '>العودة إلى دوراتي</a>'], 'the page in Arabic with the course unread');
    noEnglish(lost, 'the page in Arabic with the course unread');

    // Persian: every number in its own digits, the version's, the days, the points and a score; and no Latin digit
    // outside a moment's own markup and the letters a piece of work is called by.
    state = fresh();
    const fa = (await page('fa')).list;
    has(fa, ['۱۵٫۵', '۲۰', '>نسخه'], 'the page in Persian');
    const faText = words(fa.replace(/<time[^>]*>/g, '<time>'));
    assert.equal(/[0-9]/.test(faText), false, `the page in Persian has a Latin digit in what it says: ${(faText.match(/[^\s]*[0-9][^\s]*/g) ?? []).slice(0, 8).join(' ')}`);
    assert.ok(/[۰-۹]/.test(faText));
    noEnglish(fa, 'the page in Persian');
    // What a field holds is plain digits, which every keyboard can change.
    has(cardOf(fa, RECITAL), ['value="3"/>'], 'a field in Persian');

    // A language held for review: the page in English, and marked as English for whoever reads it aloud.
    const held = await page('ha');
    has(held.list, ['<div class="container section tasg-page" lang="en" dir="ltr" data-tasg="page">', '<h1>Assignments</h1>', '<h2>Make an assignment</h2>', 'data-tasg-act="open">Open it to learners</button>'], 'the page for a language held for review');
    console.log('Teach assignments in other languages: every sentence of the page in Arabic with nothing in Latin letters left but a name, what somebody typed, the zone of a moment, the kind of a file and the unit of its size, for the list, for assignments off, nothing published, and the assignments, the work, earlier versions, a file list and the course unread; Persian in its own digits throughout, with plain digits in a field; a language held for review reads it in English, marked as English.');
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
    const make = (over = {}) => ({ action: 'make', versionId: PUBLISHED, classId: null, title: 'Synthetic new assignment', instructions: '', days: null, dueAt: null, late: false, points: null, ...over });
    const change = (over = {}) => ({ action: 'edit', assignmentId: ESSAY, title: 'Synthetic essay, changed', instructions: '', days: null, dueAt: null, late: false, points: null, ...over });

    // ---- each of the five, done: what is sent to the database, and the name it is answered with.
    state = fresh(); calls.length = 0;
    const made = await done(make({ versionId: PUBLISHED.toUpperCase(), title: '  Synthetic new assignment  ', instructions: '  Synthetic words.  ', days: ' 7 ', late: true, points: '7,5' }), 'made', 'an assignment with everything');
    assert.deepEqual(last('create_course_assignment').payload, { p_course_version_id: PUBLISHED, p_cohort_id: null, p_title: 'Synthetic new assignment', p_instructions: 'Synthetic words.', p_due_after_days: 7, p_due_at: null, p_accept_late: true, p_points_possible: 7.5 }, 'an assignment is sent trimmed, with its days and its points as numbers');
    // Every reply about an assignment is private and not to be stored.
    assert.match(made.headers.get('cache-control') ?? '', /private/);
    assert.match(made.headers.get('cache-control') ?? '', /no-store/);
    await done(make(), 'made', 'an assignment with only a title');
    assert.deepEqual(last('create_course_assignment').payload, { p_course_version_id: PUBLISHED, p_cohort_id: null, p_title: 'Synthetic new assignment', p_instructions: '', p_due_after_days: null, p_due_at: null, p_accept_late: false, p_points_possible: null }, 'what was left empty is sent as nothing, not as a nought');
    await done(make({ classId: OPEN_CLASS, dueAt: '2031-04-01T12:00:00+03:00' }), 'made', 'an assignment for a class');
    assert.deepEqual(last('create_course_assignment').payload, { p_course_version_id: PUBLISHED, p_cohort_id: OPEN_CLASS, p_title: 'Synthetic new assignment', p_instructions: '', p_due_after_days: null, p_due_at: '2031-04-01T09:00:00.000Z', p_accept_late: false, p_points_possible: null }, 'a deadline is sent as one moment, written one way');
    // A title of exactly the limit, counted in characters and not in what a script stores them as; and numbers typed in a reader's own digits.
    await done(make({ title: 'ق'.repeat(200) }), 'made', 'a title of 200 Arabic letters');
    await done(make({ title: '😀'.repeat(200) }), 'made', 'a title of 200 characters outside the first plane');
    await done(make({ days: '۱۴', points: '۷٫۵' }), 'made', 'days and points in Persian digits');
    assert.equal(last('create_course_assignment').payload.p_due_after_days, 14);
    assert.equal(last('create_course_assignment').payload.p_points_possible, 7.5);
    await done(make({ days: '٣٠' }), 'made', 'days in Arabic digits');
    assert.equal(last('create_course_assignment').payload.p_due_after_days, 30);

    await done(change({ title: '  Synthetic essay, changed  ', days: '3', points: '12', late: true, versionId: OLDER, classId: OPEN_CLASS }), 'edited', 'a draft changed');
    // Which version a draft is of and who it is for are not the form's to change, and are not sent.
    assert.deepEqual(last('update_course_assignment_draft').payload, { p_assignment_id: ESSAY, p_title: 'Synthetic essay, changed', p_instructions: '', p_due_after_days: 3, p_due_at: null, p_accept_late: true, p_points_possible: 12 });

    await done({ action: 'move', assignmentId: ESSAY, to: 'open' }, 'opened', 'an assignment opened');
    assert.deepEqual(last('set_course_assignment_status').payload, { p_assignment_id: ESSAY, p_status: 'open' });
    await done({ action: 'move', assignmentId: ESSAY, to: 'closed' }, 'closed', 'an assignment closed');
    assert.deepEqual(last('set_course_assignment_status').payload, { p_assignment_id: ESSAY, p_status: 'closed' });
    await done({ action: 'move', assignmentId: RECITAL, to: 'cancelled' }, 'cancelled', 'an assignment cancelled');
    assert.deepEqual(last('set_course_assignment_status').payload, { p_assignment_id: RECITAL, p_status: 'cancelled' });
    // An older gateway answers a function that returns nothing with the word null.
    state = fresh(); state.write.set_course_assignment_status = { value: null };
    await done({ action: 'move', assignmentId: ESSAY, to: 'open' }, 'opened', 'an assignment opened, answered with null');

    state = fresh();
    await done({ action: 'rule', assignmentId: RECITAL, allowed: true, versions: '۵' }, 'rule', 'a limit on versions');
    assert.deepEqual(last('set_assignment_revision_policy').payload, { p_assignment_id: RECITAL, p_revisions_allowed: true, p_revision_limit: 5 });
    await done({ action: 'rule', assignmentId: RECITAL, allowed: true, versions: null }, 'rule', 'the limit taken off');
    assert.deepEqual(last('set_assignment_revision_policy').payload, { p_assignment_id: RECITAL, p_revisions_allowed: true, p_revision_limit: null });
    // With revising off there is no number, whatever was sent with it.
    await done({ action: 'rule', assignmentId: RECITAL, allowed: false, versions: '4' }, 'rule', 'revising switched off');
    assert.deepEqual(last('set_assignment_revision_policy').payload, { p_assignment_id: RECITAL, p_revisions_allowed: false, p_revision_limit: null });

    await done({ action: 'mark', workId: WAITING, score: '17,5', feedback: '  Synthetic feedback.  ' }, 'marked', 'work marked with a score and feedback');
    assert.deepEqual(last('mark_assignment_submission').payload, { p_submission_id: WAITING, p_score: 17.5, p_feedback: 'Synthetic feedback.' });
    await done({ action: 'mark', workId: WRITTEN, score: null, feedback: 'ملاحظات اصطناعية' }, 'marked', 'work marked with feedback only');
    assert.deepEqual(last('mark_assignment_submission').payload, { p_submission_id: WRITTEN, p_score: null, p_feedback: 'ملاحظات اصطناعية' });
    // Nought is a score, and is sent as one.
    state = fresh();
    await done({ action: 'mark', workId: WAITING, score: '0', feedback: '' }, 'marked', 'work marked nought');
    assert.equal(last('mark_assignment_submission').payload.p_score, 0);
    // Nobody is named as the one asking in any of the five: the database reads that from the session.
    for (const call of calls.filter((c) => WRITES.includes(c.name))) assert.deepEqual(Object.keys(call.payload).filter((key) => /actor|user|teacher|created_by|marked_by/.test(key)), [], call.name);

    // ---- refused by the route's own check: by name, with nothing sent.
    state = fresh(); calls.length = 0;
    const refusedHere = [
      [make({ title: '   ' }), 'title', 'an assignment with no title'],
      [make({ title: 'x'.repeat(201) }), 'title', 'a title of 201 characters'],
      [make({ instructions: 'x'.repeat(10001) }), 'instructions', 'instructions of 10001 characters'],
      [make({ days: '0' }), 'days', 'no days at all'],
      [make({ days: '-3' }), 'days', 'fewer than no days'],
      [make({ days: '2.5' }), 'days', 'half a day'],
      [make({ days: 'a week' }), 'days', 'days that are no number'],
      [make({ points: '0' }), 'points', 'no points at all'],
      [make({ points: '-1' }), 'points', 'fewer than no points'],
      [make({ points: '7.555' }), 'points', 'points to a third place'],
      [make({ points: '100000' }), 'points', 'more points than the column holds'],
      [make({ points: 'ten' }), 'points', 'points that are no number'],
      [change({ title: '' }), 'title', 'a draft changed to no title'],
      [change({ days: 'soon' }), 'days', 'a draft changed to days that are no number'],
      [{ action: 'rule', assignmentId: RECITAL, allowed: true, versions: '0' }, 'limit', 'a limit of no versions'],
      [{ action: 'rule', assignmentId: RECITAL, allowed: true, versions: 'many' }, 'limit', 'a limit that is no number'],
      [{ action: 'mark', workId: WAITING, score: 'eight', feedback: 'x' }, 'score', 'a score that is no number'],
      [{ action: 'mark', workId: WAITING, score: '-1', feedback: '' }, 'score', 'a score below nought'],
      [{ action: 'mark', workId: WAITING, score: '', feedback: '   ' }, 'emptyMark', 'a mark with nothing in it'],
      [{ action: 'mark', workId: WAITING, score: null, feedback: 'x'.repeat(5001) }, 'feedback', 'feedback of 5001 characters'],
      // What no page of ours sends: an id that is none, both clocks, the wrong clock, no tick, a state that is none.
      [make({ versionId: 'not-an-id' }), 'refused', 'a version that is no id'],
      [make({ versionId: null }), 'refused', 'no version'],
      [make({ classId: 'x' }), 'refused', 'a class that is no id'],
      [make({ dueAt: '2031-04-01T09:00:00Z' }), 'refused', 'a moment for work at a learner’s own pace'],
      [make({ classId: OPEN_CLASS, days: '7' }), 'refused', 'days for a class'],
      [make({ classId: OPEN_CLASS, dueAt: 'next week' }), 'refused', 'a deadline that is no moment'],
      [make({ late: 'yes' }), 'refused', 'a tick that is a word'],
      [make({ instructions: 7 }), 'refused', 'instructions that are a number'],
      [change({ assignmentId: 'x' }), 'refused', 'a change to no assignment'],
      [change({ days: '3', dueAt: '2031-04-01T09:00:00Z' }), 'refused', 'a change with both clocks'],
      [{ action: 'move', assignmentId: ESSAY, to: 'draft' }, 'refused', 'a move back to a draft'],
      [{ action: 'move', assignmentId: ESSAY, to: 'deleted' }, 'refused', 'a move to a state that is none'],
      [{ action: 'move', assignmentId: 'x', to: 'open' }, 'refused', 'a move of no assignment'],
      [{ action: 'rule', assignmentId: RECITAL }, 'refused', 'a rule with no tick'],
      [{ action: 'mark', score: '5' }, 'refused', 'a mark for no work'],
      [{ action: 'mark', workId: WAITING, score: '5', feedback: 7 }, 'refused', 'feedback that is a number'],
    ];
    for (const [body, code, what] of refusedHere) await refusedAs(body, code, what);
    await refusedAs('{', 'refused', 'a body that is not JSON', 400, 'Expected a JSON body.');
    await refusedAs({ action: 'delete', assignmentId: ESSAY }, 'refused', 'an action this route has not got', 400, 'Unsupported action.');
    // The old route's words for the same five are not this one's.
    for (const action of ['create', 'update_draft', 'set_status', 'set_revision_policy']) await refusedAs({ action, assignmentId: ESSAY, courseVersionId: PUBLISHED, title: 'Synthetic', status: 'open' }, 'refused', `the old route’s "${action}"`, 400, 'Unsupported action.');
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
    const P = { denied: '42501', invalid: '22023', missing: 'P0002', check: '23514' };
    const WORDS = [
      ['assignment title must be between 1 and 200 characters', P.check, 'title'],
      ['assignment instructions cannot exceed 10000 characters', P.check, 'instructions'],
      ['a relative deadline must be at least one day after enrolment', P.check, 'days'],
      ['choose whether late work is accepted', P.check, 'refused'],
      ['points possible must be greater than zero', P.check, 'points'],
      ['self-paced work uses a relative deadline, not an absolute date', P.check, 'refused'],
      ['cohort work uses an absolute date, not a relative deadline', P.check, 'refused'],
      ['cohort assignments need learning.cohorts enabled', P.check, 'classesOff'],
      ['the due date cannot be before the cohort starts', P.check, 'dueRange'],
      ['the due date cannot be after the cohort ends', P.check, 'dueRange'],
      // The table's own checks, named by the constraint.
      ['new row for relation "course_assignments" violates check constraint "course_assignments_title_check"', P.check, 'title'],
      ['new row for relation "course_assignments" violates check constraint "course_assignments_instructions_check"', P.check, 'instructions'],
      ['new row for relation "course_assignments" violates check constraint "course_assignments_due_after_days_check"', P.check, 'days'],
      ['new row for relation "course_assignments" violates check constraint "course_assignments_points_possible_check"', P.check, 'points'],
    ];
    let named = 0;
    for (const [fn, body, raises] of [
      ['create_course_assignment', make(), [
        ['sign in to create an assignment', P.denied, 'signedOut'],
        ['assignments are not enabled (learning.assignments is off)', P.check, 'off'],
        ...WORDS,
        ['course version not found', P.missing, 'gone'],
        ['course not found', P.missing, 'gone'],
        ['only the course author can create this assignment', P.denied, 'notYours'],
        ['an assignment needs an active course and a published version', P.check, 'version'],
        ['cohort not found for this course version', P.missing, 'gone'],
        ['a cohort assignment needs an open cohort', P.check, 'classShut'],
      ]],
      ['update_course_assignment_draft', change(), [
        ['sign in to edit an assignment', P.denied, 'signedOut'],
        ['assignment not found', P.missing, 'gone'],
        ['only the course author can edit this assignment', P.denied, 'notYours'],
        ['only a draft assignment can be edited', P.check, 'moved'],
        ...WORDS,
        ['the assignment cohort is no longer open', P.check, 'classShut'],
      ]],
      ['set_course_assignment_status', { action: 'move', assignmentId: ESSAY, to: 'open' }, [
        ['sign in to change an assignment', P.denied, 'signedOut'],
        ['unknown assignment status', P.invalid, 'refused'],
        ['assignment not found', P.missing, 'gone'],
        ['only the course author can change this assignment', P.denied, 'notYours'],
        ['an assignment cannot move from closed to open', P.check, 'moved'],
        ['an assignment cannot move from cancelled to closed', P.check, 'moved'],
        ['assignments are not enabled (learning.assignments is off)', P.check, 'off'],
        ['an assignment needs an active course and a published version', P.check, 'version'],
        ['cohort assignments need learning.cohorts enabled', P.check, 'classesOff'],
        ['the assignment cohort is no longer open', P.check, 'classShut'],
        ['the due date cannot be after the cohort ends', P.check, 'dueRange'],
        ['this assignment is already past its due date', P.check, 'pastDue'],
      ]],
      ['set_assignment_revision_policy', { action: 'rule', assignmentId: RECITAL, allowed: true, versions: '2' }, [
        ['sign in to change this assignment', P.denied, 'signedOut'],
        ['choose whether revisions are allowed', P.invalid, 'refused'],
        ['a revision limit must be at least one version', P.invalid, 'limit'],
        ['assignment not found', P.missing, 'gone'],
        ['only the course author can change this assignment', P.denied, 'notYours'],
        ['a closed or cancelled assignment cannot be changed', P.check, 'moved'],
        ['new row for relation "course_assignments" violates check constraint "course_assignments_revision_limit_check"', P.check, 'limit'],
      ]],
      ['mark_assignment_submission', { action: 'mark', workId: WAITING, score: '8', feedback: 'Synthetic' }, [
        ['sign in to mark this assignment', P.denied, 'signedOut'],
        ['assignment submission not found', P.missing, 'gone'],
        ['only the course author assigned to this work can mark it', P.denied, 'notYours'],
        ['only an active account can mark this assignment', P.denied, 'inactive'],
        // And what the marking it hands on to raises.
        ['only the course author can mark this work', P.denied, 'notYours'],
        ['only submitted work can be marked', P.check, 'notWaiting'],
        ['this assignment is feedback-only and does not have a score', P.check, 'refused'],
        ['the score must be between zero and the points possible', P.check, 'score'],
        ['provide a score or written feedback', P.check, 'emptyMark'],
        ['feedback cannot exceed 5000 characters', P.check, 'feedback'],
        ['new row for relation "assignment_submissions" violates check constraint "assignment_submissions_score_earned_check"', P.check, 'score'],
        ['new row for relation "assignment_submissions" violates check constraint "assignment_submissions_feedback_check"', P.check, 'feedback'],
      ]],
    ]) {
      for (const [sentence, sqlstate, code] of raises) {
        state = fresh(); state.write[fn] = refusal(400, sqlstate, sentence);
        const reply = await refusedAs(body, code, `${fn}: "${sentence}"`);
        assert.equal(reply.text.includes(sentence), false, `${fn}: the reply repeats "${sentence}"`);
        named += 1;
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
    // An answer that is the right kind and the wrong thing: a new assignment answered with no id, and a function that returns nothing answered with one.
    state = fresh(); state.write.create_course_assignment = { value: 'made' };
    await refusedAs(make(), 'unsure', 'an assignment answered with no id');
    state = fresh(); state.write.mark_assignment_submission = { value: WAITING };
    await refusedAs({ action: 'mark', workId: WAITING, score: '8', feedback: '' }, 'unsure', 'a mark answered with an id');
    // The server's log has the database's sentence where a refusal had no name, and the reply never has.
    assert.ok(seen.logs.includes(`was refused: ${DATABASE_SENTENCE}`), 'a refusal with no name was not written to the log');
    assert.ok(/assignments: [^\n]* was unsure: /.test(seen.logs), 'an answer nobody could read was not written to the log');
    assert.equal(/assignments: [^\n]* was (?:notYours|gone|moved|off|title|score)\b/.test(seen.logs), false, 'a refusal with a name was written to the log');

    // ---- the address learners use takes none of this any more, and still lists a piece of work's files.
    for (const action of ['create', 'update_draft', 'set_status', 'set_revision_policy', 'mark', 'make', 'edit', 'move', 'rule']) {
      state = fresh(); calls.length = 0;
      const old = await send({ action, courseVersionId: PUBLISHED, versionId: PUBLISHED, assignmentId: ESSAY, submissionId: WAITING, workId: WAITING, title: 'Synthetic', status: 'open', to: 'open', score: 8, feedback: 'Synthetic', revisionsAllowed: true, allowed: true }, { cookie }, '/api/assignments');
      assert.equal(old.status, 400, `/api/assignments ${action}: ${old.text}`);
      assert.deepEqual(written(), [], `/api/assignments ${action} wrote something`);
    }
    console.log(`Teach assignments route: making, changing a draft, opening, closing, cancelling, the rule for revising and marking each sent as asked, trimmed, with what was left empty sent as nothing, numbers read in Latin, Arabic and Persian digits and with a comma for a point, and nobody named as the one asking; a function that returns nothing read whether it answers with no body or with null; ${refusedHere.length + 7} requests refused by the route’s own check with nothing sent; signed out refused before anything is read; ${named} sentences the five functions and the tables raise each answered by the name it means with none of its words in the reply; a policy, a missing row, a session that ran out, a nameless refusal, a broken connection, a gateway’s page and an answer in no shape each read by what it is; every reply private and not to be stored; the learners’ address refuses all nine of a teacher’s words for these with nothing written.`);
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
      const sent = []; tab.on('request', (r) => { if (r.method() === 'POST' && r.url().endsWith('/api/teach/assignments')) sent.push(r.postDataJSON()); });
      // Nothing in the browser talks to the database itself, and the address learners use is only ever read from.
      const direct = []; tab.on('request', (r) => { if (r.url().includes('/rest/v1/') || r.url().includes('/auth/v1/') || (r.method() !== 'GET' && r.url().includes('/api/assignments'))) direct.push(`${r.method()} ${r.url()}`); });
      const listed = []; tab.on('request', (r) => { if (r.method() === 'GET' && r.url().includes('/api/assignments?')) listed.push(new URL(r.url()).search); });
      await tab.goto(`${origin}${PAGE}`, { waitUntil: 'networkidle' });
      return { context, tab, errors, sent, direct, listed };
    };
    // For a person to look at, when asked: TEACH_ASSIGNMENTS_SHOTS names a directory.
    const shots = process.env.TEACH_ASSIGNMENTS_SHOTS;
    const shoot = async (tab, name) => { if (shots) await tab.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); };
    // Nothing on the page is wider than its window. A word too long for its box sticks out of it without making
    // the box, or always the page, any wider, so every run of text is measured as well as the page; what sticks
    // out is named, so the failure says where to look. A field and a button are boxes of their own.
    const fits = async (tab, what) => {
      const { scroll, width, out, wide } = await tab.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const page = document.querySelector('.tasg-page');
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
    // A finger finds each thing that can be pressed or typed into. A tick is found by the line it sits in.
    const fingers = async (tab, what) => {
      const small = await tab.locator('.tasg-page button, .tasg-page a.btn, .tasg-page input:not([type="checkbox"]), .tasg-page select, .tasg-page textarea, .tasg-page label.tasg-tick, .tasg-files a, .tasg-earlier-one a')
        .evaluateAll((all) => all.map((e) => ({ box: e.getBoundingClientRect(), what: `${e.tagName.toLowerCase()} ${e.getAttribute('data-tasg-act') ?? e.id ?? ''}` })).filter(({ box }) => box.height < 44 || box.width < 44).map(({ box, what: name }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`));
      assert.deepEqual(small, [], `${what}: something to press is smaller than a finger`);
    };
    const card = (tab, which) => tab.locator(`[data-tasg-assignment="${which}"]`);
    const piece = (tab, which) => tab.locator(`[data-tasg-work="${which}"]`);
    const form = (tab) => tab.locator('#tasg-form');
    const field = (tab, name) => form(tab).locator(`[id$="-${name}"]`);
    // The reply to the next press. It is waited for after the press: if the press itself fails, this is left
    // unanswered when the browser closes, and that must not be what ends the script before it has stopped Next.
    const answered = (tab) => { const reply = tab.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/api/teach/assignments')); reply.catch(() => {}); return reply; };
    const refusedAt = (tab, code, at) => tab.locator(`[role="alert"][data-tasg-refusal="${code}"][data-tasg-at="${at}"]`);
    const doneAt = (tab, note, at) => tab.locator(`[role="status"][data-tasg-done="${note}"][data-tasg-at="${at}"]`);
    // Names and words with no place to break, in Latin letters and in Arabic ones.
    const long = (s) => {
      s.course.title = `Synthetic ${'courseTitleWithNoPlaceToBreak'.repeat(4)}`;
      s.classes[0].title = `Synthetic ${'classNameWithNoPlaceToBreak'.repeat(4)}`;
      s.assignments[0].title = `Synthetic ${'assignmentTitleWithNoPlaceToBreak'.repeat(4)}`;
      s.assignments[0].instructions = `Synthetic ${'wordsAboutItWithNoPlaceToBreak'.repeat(30)}`;
      s.assignments[1].title = 'واجب'.repeat(60);
      s.assignments[1].instructions = 'تعليمات'.repeat(200);
      s.assignments[1].revision_limit = 2000000000;
      s.assignments[1].points_possible = 99999.99;
      s.work[0].body_text = `Synthetic ${'answerWithNoPlaceToBreak'.repeat(40)}`;
      s.work[2].feedback = 'ملاحظات'.repeat(200);
      s.revisions[0].feedback = `Synthetic ${'feedbackWithNoPlaceToBreak'.repeat(20)}`;
      s.files[WAITING].files[0].name = `synthetic-${'fileNameWithNoPlaceToBreak'.repeat(8)}.pdf`;
    };

    // The page at a phone's width, in Arabic and in English: as it is first drawn, then with a refusal under the
    // form, an assignment being asked about and a refusal under a piece of work and under a rule.
    for (const code of ['ar', 'en']) {
      state = fresh(); long(state);
      const { context, tab, errors, sent, direct } = await visit(code, 320);
      const say = (ar, en) => (code === 'ar' ? ar : en);
      await fits(tab, `the page in ${code} at 320`);
      await shoot(tab, `list-${code}-320`);
      assert.equal(await tab.evaluate(() => document.documentElement.dir), code === 'ar' ? 'rtl' : 'ltr');
      assert.equal(await tab.locator('[data-tasg="assignments"]').evaluate((e) => getComputedStyle(e).direction), code === 'ar' ? 'rtl' : 'ltr', 'the list is laid out as its reader reads');
      await fingers(tab, `the page in ${code} at 320`);
      // A moment is on the reader's clock once the page is in a browser.
      await tab.waitForFunction(() => [...document.querySelectorAll('.tasg-page time')].every((t) => !/UTC/.test(t.textContent)));
      assert.match(await card(tab, RECITAL).locator('[data-tasg-due] time').textContent(), code === 'ar' ? /12:00/ : /12:00\sPM/);
      // Nothing changed yet, so there is no rule to save.
      assert.equal(await card(tab, RECITAL).locator('[data-tasg-act="rule"]').isDisabled(), true);

      // An assignment with nothing typed: refused where it was asked, in the reader's language, and nothing sent.
      await form(tab).locator('[data-tasg-act="make"]').click();
      const untitled = refusedAt(tab, 'title', 'new'); await untitled.waitFor();
      assert.equal(await untitled.textContent(), say('اكتب عنوانًا للواجب، بما لا يزيد على 200 حرفًا.', 'Give the assignment a title, in no more than 200 characters.'));
      const typed = `Synthetic ${'typedTitleWithNoPlaceToBreak'.repeat(4)}`;
      await field(tab, 'title').fill(typed);
      await field(tab, 'instructions').fill('تعليمات'.repeat(60));
      await field(tab, 'days').fill('a week');
      await form(tab).locator('[data-tasg-act="make"]').click();
      const undated = refusedAt(tab, 'days', 'new'); await undated.waitFor();
      assert.equal(await undated.textContent(), say('الأيام عدد صحيح، واحد أو أكثر. اتركه فارغًا إن لم يكن هناك موعد نهائي.', 'Days are a whole number, one or more. Leave it empty for no deadline.'));
      assert.equal(await field(tab, 'title').inputValue(), typed);
      await field(tab, 'days').fill('7');
      await field(tab, 'points').fill('0');
      await form(tab).locator('[data-tasg-act="make"]').click();
      const pointless = refusedAt(tab, 'points', 'new'); await pointless.waitFor();
      assert.equal(await pointless.textContent(), say('النقاط عدد أكبر من صفر. اتركه فارغًا لملاحظات بلا نتيجة.', 'Points are a number greater than zero. Leave it empty for feedback with no score.'));
      await field(tab, 'points').fill('');
      // For a class: one moment for everybody, typed on the device's clock; outside the class's own dates it is said here.
      await field(tab, 'for').selectOption(OPEN_CLASS);
      assert.equal(await field(tab, 'days').count(), 0, 'work for a class still asks for days');
      assert.equal(await form(tab).locator(`[id$="-due-hint"]`).textContent(), say('إن تُرك فارغًا فلا موعد نهائي. الأوقات التي تكتبها هنا هي بحسب ساعة هذا الجهاز.', 'Left empty, there is no deadline. The times you type here are on the clock of this device.'));
      await field(tab, 'due').fill('2031-07-01T10:00');
      await form(tab).locator('[data-tasg-act="make"]').click();
      const outside = refusedAt(tab, 'dueRange', 'new'); await outside.waitFor();
      assert.equal(await outside.textContent(), say('يجب أن يقع الموعد النهائي بين بداية الصف ونهايته. لم يتغيّر شيء.', 'The deadline has to fall between the start of the class and its end. Nothing was changed.'));
      await fits(tab, `the page in ${code} at 320 with a refusal under the form`);
      await fingers(tab, `the page in ${code} at 320 with a deadline for a class`);

      // Closing is asked about first, in the page, and "no" sends nothing.
      await card(tab, RECITAL).locator('[data-tasg-act="ask-closed"]').click();
      const asking = card(tab, RECITAL).locator('[data-tasg-asking="closed"]'); await asking.waitFor();
      assert.equal(await asking.locator('p').textContent(), say('هل توقف استلام الأعمال لهذا الواجب؟ لن يمكن تسليم شيء بعد ذلك، ولا يمكن فتحه من جديد. ما سُلّم من أعمال يبقى ممكنًا تصحيحه.', 'Stop taking work for this assignment? Nothing more can be handed in, and it cannot be opened again. Work already handed in can still be marked.'));
      assert.equal(await asking.locator('[data-tasg-act="keep"]').textContent(), say('لا، اتركه كما هو', 'No, leave it as it is'));
      // While it is asked, neither of the two that ask can be pressed again.
      assert.equal(await card(tab, RECITAL).locator('[data-tasg-act="ask-closed"]').isDisabled(), true);
      assert.equal(await card(tab, RECITAL).locator('[data-tasg-act="ask-cancelled"]').isDisabled(), true);
      // What was refused under the form is still said: asking is no answer, and only an answer takes its place.
      assert.equal(await tab.locator('.tasg-page [data-tasg-refusal]').count(), 1);
      await fits(tab, `the page in ${code} at 320 with an assignment being asked about`);
      await fingers(tab, `the page in ${code} at 320 with an assignment being asked about`);
      await shoot(tab, `asking-${code}-320`);
      await asking.locator('[data-tasg-act="keep"]').click();
      await asking.waitFor({ state: 'detached' });
      await card(tab, ESSAY).locator('[data-tasg-act="ask-cancelled"]').click();
      const dropping = card(tab, ESSAY).locator('[data-tasg-asking="cancelled"]'); await dropping.waitFor();
      assert.equal(await dropping.locator('p').textContent(), say('هل تلغي هذا الواجب؟ الواجب الملغى لا يمكن فتحه من جديد.', 'Cancel this assignment? A cancelled assignment cannot be opened again.'));
      await dropping.locator('[data-tasg-act="keep"]').click();

      // A score above what the work is marked out of, and a mark with nothing in it: said under the work, and what was typed stays.
      const marking = piece(tab, WAITING).locator('[data-tasg-set="mark"]');
      await marking.locator('input').fill('100000');
      await marking.locator('[data-tasg-act="mark"]').click();
      const over = refusedAt(tab, 'score', `work:${WAITING}`); await over.waitFor();
      assert.equal(await over.textContent(), say('النتيجة عدد من صفر إلى النقاط التي يُصحَّح العمل من مجموعها.', 'The score is a number from zero up to the points the work is marked out of.'));
      assert.equal(await marking.locator('input').inputValue(), '100000');
      await marking.locator('input').fill('');
      await marking.locator('[data-tasg-act="mark"]').click();
      const empty = refusedAt(tab, 'emptyMark', `work:${WAITING}`); await empty.waitFor();
      assert.equal(await empty.textContent(), say('ضع نتيجة أو اكتب ملاحظات قبل أن تعيده.', 'Give a score or write feedback before you send it back.'));
      // A limit of no versions: said under the rule.
      const rule = card(tab, RECITAL).locator('[data-tasg-set="rule"]');
      await rule.locator('input.tasg-number').fill('0');
      await rule.locator('[data-tasg-act="rule"]').click();
      const limitless = refusedAt(tab, 'limit', `rule:${RECITAL}`); await limitless.waitFor();
      assert.equal(await limitless.textContent(), say('عدد النسخ المسموح بها عدد صحيح، واحد أو أكثر. اتركه فارغًا إن لم يكن هناك حد.', 'Versions allowed are a whole number, one or more. Leave it empty for no limit.'));
      assert.equal(await rule.locator('input.tasg-number').inputValue(), '0');
      assert.equal(await tab.locator('.tasg-page [data-tasg-refusal]').count(), 1, 'the last press is the one that is answered');
      await fits(tab, `the page in ${code} at 320 with a refusal under a rule`);
      await shoot(tab, `refused-${code}-320`);
      assert.deepEqual(sent, [], 'something refused by its own check, or only asked about, was sent');
      assert.deepEqual(direct, [], 'the browser asked the database itself, or wrote to the address learners use');
      assert.deepEqual(errors, []);
      await context.close();

      // Assignments off, and a course with nothing published.
      state = fresh(); long(state); state.enabled = false;
      const off = await visit(code, 320);
      await fits(off.tab, `the page in ${code} at 320 with assignments off`);
      await fingers(off.tab, `the page in ${code} at 320 with assignments off`);
      await shoot(off.tab, `off-${code}-320`);
      assert.equal(await card(off.tab, ESSAY).locator('[data-tasg-act="open"]').isDisabled(), true);
      assert.equal(await card(off.tab, RECITAL).locator('[data-tasg-act="ask-closed"]').isDisabled(), false);
      assert.deepEqual(off.errors, []);
      await off.context.close();
      // The work unread, and a file list unread.
      state = fresh(); long(state); state.down.add('assignment_submission_revisions'); state.down.add(`files:${WAITING}`);
      const partly = await visit(code, 320);
      await fits(partly.tab, `the page in ${code} at 320 with earlier versions and a file list unread`);
      // In development React replays what the server logged on the browser's console, marked "Server"; a built
      // site does not. Those two lines are the server's log of what it could not read, and anything else is an error.
      const replayed = partly.errors.filter((e) => /^%c%s%c teach assignments: the (earlier versions|files of a piece of work) could not be read: .* Server\s*$/u.test(e));
      assert.deepEqual(partly.errors.filter((e) => !replayed.includes(e)), []);
      await partly.context.close();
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
      // else can be pressed; then said under the assignment, and the page read again.
      state.delay = 500;
      let reply = answered(tab);
      await card(tab, ESSAY).locator('[data-tasg-act="open"]').dblclick();
      await tab.waitForFunction((which) => document.querySelector(`[data-tasg-assignment="${which}"] [data-tasg-act="open"]`)?.textContent === 'جارٍ الحفظ…', ESSAY);
      assert.equal(await tab.locator('.tasg-page button:not(:disabled)').count(), 0, 'something can still be pressed while a request is on its way');
      await reply; state.delay = 0;
      const opened = doneAt(tab, 'opened', `assignment:${ESSAY}`); await opened.waitFor();
      assert.equal(await opened.textContent(), 'الواجب مفتوح للمتعلّمين.');
      assert.deepEqual(sent, [{ action: 'move', assignmentId: ESSAY, to: 'open' }], 'two presses sent two requests');
      await tab.locator(`[data-tasg-assignment="${ESSAY}"][data-tasg-status="open"]`).waitFor();
      assert.equal(await card(tab, ESSAY).locator('.badge').textContent(), 'مفتوح للمتعلّمين');
      assert.equal(await card(tab, ESSAY).locator('[data-tasg-act="open"], [data-tasg-act="ask-edit"]').count(), 0);
      assert.equal(await card(tab, ESSAY).locator('[data-tasg-act="ask-closed"]').count(), 1);

      // Closing: asked, answered yes, sent once; then the assignment has nothing left to set, and its work can still be marked.
      sent.length = 0;
      await card(tab, RECITAL).locator('[data-tasg-act="ask-closed"]').click();
      reply = answered(tab); await card(tab, RECITAL).locator('[data-tasg-asking="closed"] [data-tasg-act="closed"]').click(); await reply;
      const closed = doneAt(tab, 'closed', `assignment:${RECITAL}`); await closed.waitFor();
      assert.equal(await closed.textContent(), 'لم يعد الواجب يستلم أعمالًا.');
      assert.deepEqual(sent, [{ action: 'move', assignmentId: RECITAL, to: 'closed' }]);
      await tab.locator(`[data-tasg-assignment="${RECITAL}"][data-tasg-status="closed"]`).waitFor();
      assert.equal(await card(tab, RECITAL).locator('[data-tasg-set="rule"], [data-tasg-asking], [data-tasg-act^="ask-"]').count(), 0);
      assert.equal(await piece(tab, WAITING).locator('[data-tasg-act="mark"]').count(), 1);
      // What was said about the first assignment went when the second was answered.
      assert.equal(await tab.locator('.tasg-page [role="status"]').count(), 1);

      // Marking: a score with a comma for its point, and feedback; said under the work, which then shows its mark and no form.
      sent.length = 0;
      const marking = piece(tab, WAITING).locator('[data-tasg-set="mark"]');
      await marking.locator('input').fill('17,5');
      await marking.locator('textarea').fill('ملاحظات اصطناعية');
      reply = answered(tab); await marking.locator('[data-tasg-act="mark"]').click(); await reply;
      const marked = doneAt(tab, 'marked', `work:${WAITING}`); await marked.waitFor();
      assert.equal(await marked.textContent(), 'سُجّل التصحيح وعاد العمل إلى المتعلّم.');
      assert.deepEqual(sent, [{ action: 'mark', workId: WAITING, score: '17,5', feedback: 'ملاحظات اصطناعية' }]);
      assert.deepEqual(calls.filter((c) => c.name === 'mark_assignment_submission').at(-1).payload, { p_submission_id: WAITING, p_score: 17.5, p_feedback: 'ملاحظات اصطناعية' });
      await tab.locator(`[data-tasg-work="${WAITING}"][data-tasg-work-status="graded"]`).waitFor();
      assert.equal(await piece(tab, WAITING).locator('form, button, textarea').count(), 0);
      assert.match(await piece(tab, WAITING).locator('[data-tasg-mark] strong').textContent(), /17\.5/);
      assert.equal(await piece(tab, WAITING).locator('[data-tasg-mark] .tasg-text').textContent(), 'ملاحظات اصطناعية');

      // Cancelling, refused by the database because the assignment moved meanwhile: by name, in Arabic, under it.
      sent.length = 0;
      state.write.set_course_assignment_status = refusal(400, '23514', 'an assignment cannot move from closed to cancelled');
      await card(tab, ESSAY).locator('[data-tasg-act="ask-cancelled"]').click();
      reply = answered(tab); await card(tab, ESSAY).locator('[data-tasg-asking="cancelled"] [data-tasg-act="cancelled"]').click(); await reply;
      const movedOn = refusedAt(tab, 'moved', `assignment:${ESSAY}`); await movedOn.waitFor();
      assert.equal(await movedOn.textContent(), 'لم يعد هذا الواجب كما عرضته هذه الصفحة. لم يتغيّر شيء. حمّل الصفحة من جديد.');
      // A reply nobody can read: nobody can say, and it says that rather than that it failed.
      state.write.set_course_assignment_status = 'gateway';
      await card(tab, ESSAY).locator('[data-tasg-act="ask-cancelled"]').click();
      reply = answered(tab); await card(tab, ESSAY).locator('[data-tasg-asking="cancelled"] [data-tasg-act="cancelled"]').click(); await reply;
      const unsure = refusedAt(tab, 'unsure', `assignment:${ESSAY}`); await unsure.waitFor();
      assert.equal(await unsure.textContent(), 'لا أحد يستطيع أن يقول هل حُفظ ذلك. حمّل الصفحة من جديد وانظر ما تعرضه قبل أن تفعله مرة ثانية.');
      // And done.
      delete state.write.set_course_assignment_status;
      await card(tab, ESSAY).locator('[data-tasg-act="ask-cancelled"]').click();
      reply = answered(tab); await card(tab, ESSAY).locator('[data-tasg-asking="cancelled"] [data-tasg-act="cancelled"]').click(); await reply;
      const cancelled = doneAt(tab, 'cancelled', `assignment:${ESSAY}`); await cancelled.waitFor();
      assert.equal(await cancelled.textContent(), 'أُلغي الواجب.');
      assert.deepEqual(sent, [1, 2, 3].map(() => ({ action: 'move', assignmentId: ESSAY, to: 'cancelled' })));
      await tab.locator(`[data-tasg-assignment="${ESSAY}"][data-tasg-status="cancelled"]`).waitFor();
      assert.equal(await card(tab, ESSAY).locator('button, form').count(), 0);
      assert.equal((await tab.locator('.tasg-page').textContent()).includes('SYNTHETIC'), false, 'the database’s words are on the page');
      await fits(tab, 'the page in ar at 320 after an assignment was opened, closed and cancelled and work was marked');
      assert.deepEqual(direct, []);
      assert.deepEqual(errors, []);
      await context.close();
    }

    // A draft changed, the rule for revising, feedback with no score and more files, in English.
    {
      state = fresh();
      const CLASS_DRAFT = id(407);
      state.assignments.push(assignment(CLASS_DRAFT, 7, { title: 'Synthetic class draft', cohort_id: OPEN_CLASS, due_at: '2031-04-10T09:00:00+00:00' }));
      // The first two of three files, and the page after them.
      const cursor = `0:1:${FILE(2)}`;
      state.files[WAITING] = { files: [file(1), file(2)], attachedCount: 3, pendingCount: 0, nextCursor: cursor };
      state.later[cursor] = { files: [file(3)], attachedCount: 3, pendingCount: 0, nextCursor: null };
      const { context, tab, errors, sent, direct, listed } = await visit('en', 320);

      // The draft's words go into the form, which is brought into view; the assignment says it is being changed by offering nothing more.
      await card(tab, ESSAY).locator('[data-tasg-act="ask-edit"]').click();
      await tab.locator('#tasg-form[data-tasg-form="edit"]').waitFor();
      assert.equal(await form(tab).locator('h2').textContent(), 'Change this draft');
      assert.deepEqual(await form(tab).locator('.tasg-facts li').allTextContents(), ['Version: 3', 'Self-paced']);
      assert.equal(await form(tab).locator('select').count(), 0, 'a draft being changed offers another version or another class');
      assert.equal(await field(tab, 'title').inputValue(), 'Synthetic essay');
      assert.equal(await field(tab, 'instructions').inputValue(), 'Synthetic words about the essay.');
      assert.equal(await field(tab, 'days').inputValue(), '7');
      assert.equal(await field(tab, 'points').inputValue(), '10');
      assert.equal(await field(tab, 'late').isChecked(), false);
      assert.equal(await card(tab, ESSAY).locator('[data-tasg-act="ask-edit"]').isDisabled(), true);
      await tab.waitForFunction(() => { const box = document.getElementById('tasg-form').getBoundingClientRect(); return box.top < window.innerHeight && box.bottom > 0; });
      await fits(tab, 'the page in en at 320 with a draft in the form');
      await fingers(tab, 'the page in en at 320 with a draft in the form');
      // Refused by the database, which saw it opened in another window: said in the form, with what was typed left where it was.
      await field(tab, 'title').fill('Synthetic essay, changed');
      await field(tab, 'days').fill('10');
      await field(tab, 'late').check();
      state.write.update_course_assignment_draft = refusal(400, '23514', 'only a draft assignment can be edited');
      let reply = answered(tab); await form(tab).locator('[data-tasg-act="edit"]').click(); await reply;
      const movedOn = refusedAt(tab, 'moved', `edit:${ESSAY}`); await movedOn.waitFor();
      assert.equal(await movedOn.textContent(), 'This assignment is no longer as this page showed it. Nothing was changed. Load the page again.');
      assert.equal(await form(tab).locator('[data-tasg-refusal]').count(), 1, 'the refusal of a change is not said in the form');
      assert.equal(await field(tab, 'title').inputValue(), 'Synthetic essay, changed');
      delete state.write.update_course_assignment_draft;
      // Saved: the form goes back to making a new one, and it is said under the assignment, which shows the change.
      reply = answered(tab); await form(tab).locator('[data-tasg-act="edit"]').click(); await reply;
      const edited = doneAt(tab, 'edited', `edit:${ESSAY}`); await edited.waitFor();
      assert.equal(await edited.textContent(), 'The draft is saved.');
      const change = { action: 'edit', assignmentId: ESSAY, title: 'Synthetic essay, changed', instructions: 'Synthetic words about the essay.', days: '10', dueAt: null, late: true, points: '10' };
      assert.deepEqual(sent, [change, change]);
      assert.equal(await card(tab, ESSAY).locator('[data-tasg-done="edited"]').count(), 1, 'what came of the change is not said under the assignment');
      await tab.locator('#tasg-form[data-tasg-form="new"]').waitFor();
      assert.equal(await field(tab, 'title').inputValue(), '');
      await tab.waitForFunction((which) => document.querySelector(`[data-tasg-assignment="${which}"] .tasg-name`)?.textContent === 'Synthetic essay, changed', ESSAY);
      assert.deepEqual(await card(tab, ESSAY).locator('.tasg-facts').first().locator('li').allTextContents(), ['Version: 3', 'Self-paced', 'Days from enrolling to the deadline: 10', 'Late work accepted', 'Marked once, with no revising']);
      // Begun and stopped: nothing sent, and the form makes a new one again.
      sent.length = 0;
      await card(tab, ESSAY).locator('[data-tasg-act="ask-edit"]').click();
      await form(tab).locator('[data-tasg-act="stop"]').click();
      await tab.locator('#tasg-form[data-tasg-form="new"]').waitFor();
      assert.deepEqual(sent, []);

      // A draft for a class: its deadline is in the field on the device's clock, and is sent as the moment it is.
      await card(tab, CLASS_DRAFT).locator('[data-tasg-act="ask-edit"]').click();
      await tab.locator('#tasg-form[data-tasg-form="edit"]').waitFor();
      await tab.waitForFunction(() => document.querySelector('#tasg-form input[type="datetime-local"]')?.value === '2031-04-10T12:00');
      assert.deepEqual(await form(tab).locator('.tasg-facts li').allTextContents(), ['Version: 3', 'Synthetic spring class']);
      await field(tab, 'due').fill('2031-04-11T12:00');
      reply = answered(tab); await form(tab).locator('[data-tasg-act="edit"]').click(); await reply;
      await doneAt(tab, 'edited', `edit:${CLASS_DRAFT}`).waitFor();
      assert.deepEqual(sent, [{ action: 'edit', assignmentId: CLASS_DRAFT, title: 'Synthetic class draft', instructions: '', days: null, dueAt: '2031-04-11T09:00:00.000Z', late: false, points: null }]);
      await tab.waitForFunction((which) => /Apr 11, 2031, 12:00\sPM/.test(document.querySelector(`[data-tasg-assignment="${which}"] [data-tasg-due] time`)?.textContent ?? ''), CLASS_DRAFT);

      // The rule for revising: a limit typed, saved, shown; then revising switched off, which takes the number with it.
      sent.length = 0;
      const rule = card(tab, REFLECTION).locator('[data-tasg-set="rule"]');
      await rule.locator('input.tasg-number').fill('2');
      assert.equal(await rule.locator('[data-tasg-act="rule"]').isDisabled(), false);
      reply = answered(tab); await rule.locator('[data-tasg-act="rule"]').click(); await reply;
      const ruled = doneAt(tab, 'rule', `rule:${REFLECTION}`); await ruled.waitFor();
      assert.equal(await ruled.textContent(), 'The rule for revising is saved.');
      await tab.waitForFunction((which) => document.querySelector(`[data-tasg-assignment="${which}"] [data-tasg-rule]`)?.textContent === 'Versions a learner may hand in: 2', REFLECTION);
      await tab.waitForFunction((which) => document.querySelector(`[data-tasg-assignment="${which}"] [data-tasg-act="rule"]`)?.disabled === true, REFLECTION);
      await rule.locator('input[type="checkbox"]').uncheck();
      assert.equal(await rule.locator('input.tasg-number').isDisabled(), true);
      reply = answered(tab); await rule.locator('[data-tasg-act="rule"]').click(); await reply;
      await tab.waitForFunction((which) => document.querySelector(`[data-tasg-assignment="${which}"] [data-tasg-rule]`)?.textContent === 'Marked once, with no revising', REFLECTION);
      assert.deepEqual(sent, [{ action: 'rule', assignmentId: REFLECTION, allowed: true, versions: '2' }, { action: 'rule', assignmentId: REFLECTION, allowed: false, versions: null }]);

      // Feedback and no score: refused by the database because the learner took it back meanwhile, with what was written left where it was; then sent.
      sent.length = 0;
      const marking = piece(tab, WRITTEN).locator('[data-tasg-set="mark"]');
      assert.equal(await marking.locator('input').count(), 0, 'work that gets no score has a field for one');
      await marking.locator('textarea').fill('Synthetic written feedback.');
      state.write.mark_assignment_submission = refusal(400, '23514', 'only submitted work can be marked');
      reply = answered(tab); await marking.locator('[data-tasg-act="mark"]').click(); await reply;
      const taken = refusedAt(tab, 'notWaiting', `work:${WRITTEN}`); await taken.waitFor();
      assert.equal(await taken.textContent(), 'This work is not waiting for a mark any more. Nothing was changed. Load the page again.');
      assert.equal(await marking.locator('textarea').inputValue(), 'Synthetic written feedback.');
      delete state.write.mark_assignment_submission;
      reply = answered(tab); await marking.locator('[data-tasg-act="mark"]').click(); await reply;
      const marked = doneAt(tab, 'marked', `work:${WRITTEN}`); await marked.waitFor();
      assert.equal(await marked.textContent(), 'The mark is recorded and the work is back with the learner.');
      const mark = { action: 'mark', workId: WRITTEN, score: null, feedback: 'Synthetic written feedback.' };
      assert.deepEqual(sent, [mark, mark]);
      await tab.locator(`[data-tasg-work="${WRITTEN}"][data-tasg-work-status="graded"]`).waitFor();
      assert.equal(await piece(tab, WRITTEN).locator('[data-tasg-mark] strong').count(), 0, 'work marked with no score shows one');

      // More files than the first page holds: said, and the rest read from the address learners use, by reading only.
      const files = piece(tab, WAITING).locator('.tasg-files');
      assert.equal(await files.getAttribute('data-tasg-files'), '2');
      assert.equal(await files.locator('p.muted').textContent(), 'Showing 2 of 3. The list can change between pages; refresh to check again.');
      await fingers(tab, 'the page in en at 320 with more files to show');
      await files.locator('[data-tasg-act="more-files"]').click();
      await tab.locator(`[data-tasg-work="${WAITING}"] .tasg-files[data-tasg-files="3"]`).waitFor();
      assert.deepEqual(listed, [`?${new URLSearchParams({ submission: WAITING, page: '1', after: cursor })}`]);
      assert.equal(await files.locator('[data-tasg-act="more-files"]').count(), 0);
      assert.deepEqual(await files.locator('li bdi').allTextContents(), ['synthetic-file-1.pdf', 'synthetic-file-2.pdf', 'synthetic-file-3.pdf']);
      await fits(tab, 'the page in en at 320 after a draft, a rule and a mark were changed');
      assert.deepEqual(direct, []);
      assert.deepEqual(errors, []);
      await context.close();

      // A later page that does not follow the first: said, and the list is not made up from the two.
      state = fresh();
      state.files[WAITING] = { files: [file(1), file(2)], attachedCount: 3, pendingCount: 0, nextCursor: cursor };
      state.later[cursor] = { files: [file(3), file(4)], attachedCount: 4, pendingCount: 0, nextCursor: null };
      const changed = await visit('en', 320);
      await piece(changed.tab, WAITING).locator('[data-tasg-act="more-files"]').click();
      const moved = piece(changed.tab, WAITING).locator('[role="alert"][data-tasg-files="changed"]'); await moved.waitFor();
      assert.equal(await moved.textContent(), 'The file list changed or could not be checked. Refresh it before relying on it.');
      assert.equal(await piece(changed.tab, WAITING).locator('.tasg-files li').count(), 2);
      await fits(changed.tab, 'the page in en at 320 with a file list that changed');
      assert.deepEqual(changed.errors, []);
      await changed.context.close();
    }

    // Making an assignment, in Persian: its days and its points typed in Persian digits; refused by the database with
    // everything typed left where it was; then made, the form emptied and the assignment in the list. And one for a
    // class, with its deadline typed on the device's clock.
    {
      state = fresh();
      const { context, tab, errors, sent } = await visit('fa', 320);
      const title = 'تکلیف ساختگی تازه';
      await field(tab, 'version').selectOption(OLDER);
      // The open class studies the other version, so it is not offered for this one.
      assert.equal(await field(tab, 'for').locator('option').count(), 1);
      await field(tab, 'title').fill(title);
      await field(tab, 'instructions').fill('چند کلمه ساختگی');
      await field(tab, 'days').fill('۱۴');
      await field(tab, 'points').fill('۷٫۵');
      await field(tab, 'late').check();
      state.write.create_course_assignment = refusal(400, '23514', 'assignments are not enabled (learning.assignments is off)');
      let reply = answered(tab); await form(tab).locator('[data-tasg-act="make"]').click(); await reply;
      const off = refusedAt(tab, 'off', 'new'); await off.waitFor();
      assert.equal(/[A-Za-z0-9]/.test(await off.textContent()), false, 'a refusal in Persian has Latin letters or digits in it');
      assert.equal(await field(tab, 'title').inputValue(), title);
      assert.equal(await field(tab, 'days').inputValue(), '۱۴');
      assert.equal(await field(tab, 'points').inputValue(), '۷٫۵');
      assert.equal(await field(tab, 'late').isChecked(), true);
      assert.equal(await tab.locator('[data-tasg-assignment]').count(), 6);
      delete state.write.create_course_assignment;
      reply = answered(tab); await form(tab).locator('[data-tasg-act="make"]').click(); await reply;
      const made = doneAt(tab, 'made', 'new'); await made.waitFor();
      assert.equal(/[A-Za-z0-9]/.test(await made.textContent()), false);
      const expected = { action: 'make', versionId: OLDER, classId: null, title, instructions: 'چند کلمه ساختگی', days: '۱۴', dueAt: null, late: true, points: '۷٫۵' };
      assert.deepEqual(sent, [expected, expected]);
      assert.deepEqual(calls.filter((c) => c.name === 'create_course_assignment').at(-1).payload, { p_course_version_id: OLDER, p_cohort_id: null, p_title: title, p_instructions: 'چند کلمه ساختگی', p_due_after_days: 14, p_due_at: null, p_accept_late: true, p_points_possible: 7.5 });
      await tab.waitForFunction(() => document.querySelectorAll('[data-tasg-assignment]').length === 7);
      for (const name of ['title', 'instructions', 'days', 'points']) assert.equal(await field(tab, name).inputValue(), '', `the field ${name} was not emptied`);
      assert.equal(await field(tab, 'late').isChecked(), false);
      const added = tab.locator('[data-tasg-assignment][data-tasg-status="draft"]').filter({ hasText: title });
      assert.equal(await added.count(), 1);
      // Its days in Persian digits.
      assert.match(await added.locator('[data-tasg-due]').textContent(), /۱۴/);

      // For the class: 10:00 typed on a device three hours ahead is sent as 07:00 UTC.
      sent.length = 0;
      await field(tab, 'version').selectOption(PUBLISHED);
      await field(tab, 'for').selectOption(OPEN_CLASS);
      await field(tab, 'title').fill(title);
      await field(tab, 'due').fill('2031-04-05T10:00');
      reply = answered(tab); await form(tab).locator('[data-tasg-act="make"]').click(); await reply;
      await doneAt(tab, 'made', 'new').waitFor();
      assert.deepEqual(sent, [{ action: 'make', versionId: PUBLISHED, classId: OPEN_CLASS, title, instructions: '', days: null, dueAt: '2031-04-05T07:00:00.000Z', late: false, points: null }]);
      assert.deepEqual(calls.filter((c) => c.name === 'create_course_assignment').at(-1).payload, { p_course_version_id: PUBLISHED, p_cohort_id: OPEN_CLASS, p_title: title, p_instructions: '', p_due_after_days: null, p_due_at: '2031-04-05T07:00:00.000Z', p_accept_late: false, p_points_possible: null });
      await tab.waitForFunction(() => document.querySelectorAll('[data-tasg-assignment]').length === 8);
      await fits(tab, 'the page in fa at 320 with two new assignments');
      await shoot(tab, 'made-fa-320');
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log('Teach assignments in a browser: nothing of the page outside a window of 320 in Arabic or English with names and words that cannot break, in Latin letters and in Arabic ones, with a refusal under the form, an assignment being asked about and a refusal under a piece of work and under a rule, nor with assignments off, nor with earlier versions and a file list unread, nor at 768 or 1280; everything to press 44 high at least; on a device three hours ahead every moment drawn and typed on its clock and sent as the moment it is; a title, days, points, a deadline outside its class, a score above the points, an empty mark and a limit of none each refused where it was pressed with nothing sent and what was typed left; closing and cancelling asked about first, and "no" sends nothing; two presses send one request and nothing else can be pressed meanwhile; opening, closing, cancelling, marking, changing a draft, the rule for revising and making each sent once as typed and said under where it was pressed, with the page read again; a refusal by the database said by name in the reader’s language with none of its words; a reply nobody can read said as nobody knowing; a draft’s words put into the form and brought into view, a refusal of the change said in the form and its success under the assignment; more files read by reading only, and a later page that does not follow said and not shown; no browser dialog, no error on the console, and nothing sent from the browser to the database.');
  } else {
    console.log('Teach assignments in a browser: SKIPPED (RESPONSIVE_PLAYWRIGHT and RESPONSIVE_CHROME are not set).');
  }
  console.log('Teach assignments HTTP smoke passed. Not real Auth, RLS or the database’s own rules; every course, class, assignment, piece of work, file and answer in it is invented, and no speaker of any language but English has read a sentence of it.');
} catch (e) { console.error(seen.logs.slice(-4000)); throw e; }
finally {
  if (browser) await browser.close();
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
