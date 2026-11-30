// Real Next /teach/[courseId] page and the /api/teach/settings route against
// an entirely synthetic loopback Auth/REST API. This is not evidence about
// hosted Supabase, JWT validation, RLS, or the rules inside
// set_course_audience(), set_course_language(), set_version_subjects(),
// set_course_certificate_policy() or appeal_review_decision(): the stand-in
// answers whatever it is asked, and refuses only when this script tells it
// to. No real teacher, course, reviewer or appeal is in it; every name and
// sentence here is invented.
//
// What it does show: the page in English, in Arabic, in Persian digits and
// dates, and in English for a language held for review; that nothing in the
// translated part of the page is English but a name, an address and what
// somebody typed, and that the part still written in English is marked as
// English and said to be; what the page says when each of its reads could not
// be answered, and that it is a page and not the one that says the site
// broke; that a course somebody else wrote is not found; and what the route
// answers to each refusal the five functions raise, by name, with none of
// the database's words in the reply.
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
const DATABASE_SENTENCE = 'SYNTHETIC-DATABASE relation "courses" is locked';
const GATEWAY = '<html>SYNTHETIC-DATABASE gateway</html>';
const id = (n) => `c0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const COURSE = id(1);
const DRAFT = id(12);
const PUBLISHED = id(11);
const REJECTED = id(10);
const SOMEBODY_ELSE = id(99);
const TITLE = 'Synthetic course مقرّر اصطناعي';
const RATIONALE = 'Synthetic rationale: the second lesson cites nothing.';

const LANGUAGES = [
  { code: 'en', native_name: 'English', english_name: 'English', direction: 'ltr' },
  { code: 'ar', native_name: 'العربية', english_name: 'Arabic', direction: 'rtl' },
  { code: 'sw', native_name: 'Kiswahili', english_name: 'Swahili', direction: 'ltr' },
];
const SUBJECTS = [
  { id: id(201), code: 'arabic', name: 'Synthetic Arabic', parent_subject_id: null },
  { id: id(202), code: 'quran', name: 'Synthetic Quran', parent_subject_id: null },
  { id: id(203), code: 'quran.tajweed', name: 'Synthetic Tajweed & recitation', parent_subject_id: id(202) },
];

const fresh = () => ({
  // The course row: a row, `null` for none, or 'gateway'.
  course: { id: COURSE, slug: 'synthetic-course', title: TITLE, created_by: user.id, audience: 'child', age_bands: ['8-10'], language_code: 'en' },
  // Newest first, as the page asks for them.
  versions: [
    { id: DRAFT, version_number: 3, version_status: 'draft' },
    { id: PUBLISHED, version_number: 2, version_status: 'published' },
    { id: REJECTED, version_number: 1, version_status: 'rejected' },
  ],
  languages: structuredClone(LANGUAGES),
  subjects: structuredClone(SUBJECTS),
  // The codes each version is filed under.
  filed: { [DRAFT]: ['quran'] },
  // What each version finishes with.
  policy: {},
  decisions: [
    { id: id(301), course_version_id: REJECTED, review_scope: 'scholarly', rationale: RATIONALE, decided_at: '2026-11-20T09:00:00+00:00', decided_by: id(98), decision: 'rejected' },
    { id: id(302), course_version_id: REJECTED, review_scope: 'technical', rationale: null, decided_at: '2026-11-21T09:00:00+00:00', decided_by: id(98), decision: 'rejected' },
  ],
  appeals: [{ id: id(401), related_decision_id: id(302), status: 'submitted' }],
  // Reads that answer a gateway's page: table and function names.
  down: new Set(),
  // What each write answers: 'ok', 'gateway', 'empty', a value, or [status, body].
  audience: 'ok',
  language: 'ok',
  tags: 'ok',
  certificate: 'ok',
  appeal: 'ok',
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
  const name = path.replace('/rest/v1/rpc/', '').replace('/rest/v1/', '');
  const q = (key) => url.searchParams.get(key);
  const eq = (key) => (q(key)?.startsWith('eq.') ? q(key).slice(3) : null);
  const payload = body ? JSON.parse(body) : null;
  calls.push({ method: req.method, path, name, query: url.search, payload, signedIn });
  const send = (value) => res.end(JSON.stringify(value));
  const gateway = () => { res.writeHead(502, { 'content-type': 'text/html' }); return res.end(GATEWAY); };
  const answer = async (what, made) => {
    if (state.delay) await new Promise((r) => setTimeout(r, state.delay));
    if (what === 'ok') return send(made);
    if (what === 'empty') return send(null);
    if (what === 'gateway') return gateway();
    if (Array.isArray(what) && typeof what[0] === 'number' && what.length === 2 && what[1] && typeof what[1] === 'object' && 'code' in what[1]) { res.writeHead(what[0]); return send(what[1]); }
    return send(what);
  };
  if (path === '/rest/v1/rpc/setting_bool') return send(false);
  if (!signedIn) { res.writeHead(401); res.end('{}'); return; }
  if (state.down.has(name)) return gateway();
  if (path === '/rest/v1/rpc/has_role') return send(false);
  if (path === '/rest/v1/rpc/notification_badge') return send(0);

  // ------------------------------------------------------------- the reads
  if (req.method === 'GET') {
    if (name === 'courses') {
      if (state.course === 'gateway') return gateway();
      // An address that is not an id is refused by the real thing in its own words.
      if (eq('id') !== null && !/^[0-9a-f-]{36}$/.test(eq('id'))) { res.writeHead(400); return send({ code: '22P02', message: `invalid input syntax for type uuid: "${eq('id')}"`, details: null, hint: null }); }
      return send(state.course && eq('id') === state.course.id ? [state.course] : []);
    }
    if (name === 'languages') return send(state.languages);
    if (name === 'course_versions') {
      if (eq('id')) return send(state.versions.filter((v) => v.id === eq('id')).map((v) => ({ version_status: v.version_status })));
      if (eq('version_status')) return send(state.versions.filter((v) => v.version_status === eq('version_status')).map((v) => ({ id: v.id, version_number: v.version_number, course_id: COURSE })));
      return send(state.versions);
    }
    if (name === 'course_sections') return send(eq('course_version_id') === DRAFT ? [{ id: id(501), title: 'Synthetic section', position: 1 }] : []);
    if (name === 'lessons') return send(q('section_id')?.includes(id(501)) ? [{ id: id(601), section_id: id(501), title: 'Synthetic lesson', position: 1, is_preview: false, description: null, duration_seconds: null }] : []);
    if (name === 'content_review_decisions') return send(state.decisions);
    if (name === 'governance_appeals') return send(state.appeals);
    if (name === 'subject_areas') return send(state.subjects);
    if (name === 'course_version_subjects') return send((state.filed[eq('course_version_id')] ?? []).map((code) => ({ subject_area_id: state.subjects.find((s) => s.code === code)?.id ?? id(299), subject: { code } })));
    if (name === 'course_completion_policies') { const policy = state.policy[eq('course_version_id')]; return send(policy ? [policy] : []); }
    return send([]);
  }

  // ------------------------------------------------------------ the writes
  if (path === '/rest/v1/rpc/set_course_audience') {
    const same = state.course.audience === payload.p_audience && JSON.stringify(state.course.age_bands) === JSON.stringify(payload.p_age_bands);
    if (state.audience === 'ok') Object.assign(state.course, { audience: payload.p_audience, age_bands: payload.p_age_bands });
    return answer(state.audience, { courseId: payload.p_course_id, audience: payload.p_audience, ageBands: payload.p_age_bands, changed: !same });
  }
  if (path === '/rest/v1/rpc/set_course_language') {
    const same = state.course.language_code === payload.p_language;
    if (state.language === 'ok') state.course.language_code = payload.p_language;
    return answer(state.language, { languageCode: payload.p_language, changed: !same });
  }
  if (path === '/rest/v1/rpc/set_version_subjects') {
    if (state.tags === 'ok') state.filed[payload.p_version_id] = [...payload.p_subject_codes];
    return answer(state.tags, payload.p_subject_codes.length);
  }
  if (path === '/rest/v1/rpc/set_course_certificate_policy') {
    const before = state.policy[payload.p_version_id] ?? { certificate_enabled: false, certificate_template_version: null };
    // What the database does: a design already chosen is kept when none is sent.
    const design = payload.p_template_version ?? before.certificate_template_version;
    const same = before.certificate_enabled === payload.p_enabled && before.certificate_template_version === design;
    if (state.certificate === 'ok') state.policy[payload.p_version_id] = { certificate_enabled: payload.p_enabled, certificate_template_version: design };
    return answer(state.certificate, { enabled: payload.p_enabled, templateVersion: design, changed: !same });
  }
  if (path === '/rest/v1/rpc/appeal_review_decision') {
    if (state.appeal === 'ok') state.appeals.push({ id: id(402), related_decision_id: payload.p_decision_id, status: 'submitted' });
    return answer(state.appeal, id(402));
  }
  if (path === '/rest/v1/rpc/list_pending_manual_assessment_responses') return send([]);
  if (path.startsWith('/rest/v1/rpc/')) return send({});
  res.writeHead(404); res.end('{}');
});
await new Promise((r) => fake.listen(0, '127.0.0.1', r));
const root = resolve(import.meta.dirname, '..');
const asked = (name) => calls.filter((c) => c.name === name);
const WRITES = ['set_course_audience', 'set_course_language', 'set_version_subjects', 'set_course_certificate_policy', 'appeal_review_decision'];
const written = () => calls.filter((c) => WRITES.includes(c.name));

const reservation = createServer(); await new Promise((r) => reservation.listen(0, '127.0.0.1', r));
const port = reservation.address().port; await new Promise((r) => reservation.close(r));
const next = spawn(process.execPath, [resolve(root, 'node_modules/next/dist/bin/next'), 'dev', '-H', '0.0.0.0', '-p', String(port)], {
  cwd: resolve(root, 'web'), detached: true,
  env: { PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR, NEXT_TELEMETRY_DISABLED: '1', NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${fake.address().port}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'fake-anon' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
const seen = { logs: '' };
const origin = `http://localhost:${port}`;
const PAGE = `/teach/${COURSE}`;

// The page itself: what is inside <main>, without the scripts Next adds, the
// comments React puts between two pieces of text, or the entities it writes
// an apostrophe and a quotation mark as.
const inner = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<script[\s\S]*?<\/script>/g, '').replaceAll('<!-- -->', '').replaceAll('&#x27;', '\'').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
const has = (html, sentences, what) => { for (const sentence of sentences) assert.ok(html.includes(sentence), `${what} lacks "${sentence}"\n${html.slice(0, 16000)}`); };
const lacks = (html, sentences, what) => { for (const sentence of sentences) assert.ok(!html.includes(sentence), `${what} still says "${sentence}"\n${html.slice(0, 16000)}`); };
// The part of the page that is still English for every reader, and the rest.
const englishPart = (html) => { const from = html.indexOf('<div lang="en" dir="ltr" data-tcrs-english'); const to = html.indexOf('<section class="tcrs-section" data-tcrs-section="before"'); return from < 0 || to < 0 ? '' : html.slice(from, to); };
const translatedPart = (html) => html.replace(englishPart(html), ' ');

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
  const page = async (path = PAGE, code = 'en') => {
    const response = await request(path, { cookie, 'accept-language': code });
    assert.equal(response.status, 200, `${path} in ${code}\n${seen.logs.slice(-2000)}`);
    const html = inner(await response.text());
    if (process.env.SMOKE_DUMP === `page:${code}`) console.log(html);
    return html;
  };
  const send = async (body, headers = { cookie }) => {
    const response = await fetch(`${origin}/api/teach/settings`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(120000) });
    const text = await response.text();
    let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
    return { status: response.status, json, text };
  };

  // What is left of a page when everything that is a name or was typed by somebody is taken out: the course's
  // title, a subject's name, a language's own name, an address, a day, a reviewer's words and a setting's name.
  const words = (html) => {
    // An arrow in the builder is named for what it moves, which is a title somebody typed; a link's field shows how a link begins.
    const said = [...html.matchAll(/(?:aria-label|placeholder)="([^"]*)"/g)].map((m) => m[1]).filter((value) => value !== 'https://').join(' ').replaceAll('Synthetic section', ' ').replaceAll('Synthetic lesson', ' ');
    return `${html.replace(/<bdi[^>]*>[\s\S]*?<\/bdi>/g, ' ').replace(/<h1 dir="auto">[\s\S]*?<\/h1>/g, ' ').replace(/<span[^>]* dir="auto"[^>]*>[\s\S]*?<\/span>/g, ' ').replace(/<option[^>]* lang="[^"]*"[^>]*>[\s\S]*?<\/option>/g, ' ').replace(/<option value="c0000000-[^>]*>Synthetic [^<]*<\/option>/g, ' ').replace(/<code dir="ltr">[\s\S]*?<\/code>/g, ' ').replace(/<[^>]+>/g, ' ')} ${said}`;
  };
  // A page in a script that is not Latin has, outside those, no word in Latin letters at all.
  const noEnglish = (html, what) => {
    const text = words(translatedPart(html));
    const found = text.match(/[A-Za-z]{2,}[A-Za-z' ]*/g) ?? [];
    assert.deepEqual(found, [], `${what} says something in Latin letters\n${text.replace(/\s+/g, ' ').slice(0, 6000)}`);
  };
  // Nothing of the database's, and nothing JavaScript makes of a value that is not there.
  const clean = (html, what) => lacks(translatedPart(html), ['SYNTHETIC-DATABASE', 'undefined', 'NaN', 'Invalid Date', '[object', 'null', 'tcrs.', 'vpan.', 'Something went wrong'], what);
  const count = (html, piece) => html.split(piece).length - 1;

  // ------------------------------------------- who may see it, and what is there
  {
    // Signed out: sent to sign in, and back here afterwards. Nothing is read for nobody.
    calls.length = 0;
    const signedOut = await request(PAGE);
    assert.equal(signedOut.status, 307);
    assert.equal(new URL(signedOut.headers.get('location'), origin).pathname + new URL(signedOut.headers.get('location'), origin).search, `/sign-in?next=/teach/${COURSE}`);
    assert.deepEqual(asked('courses'), []);

    // A course somebody else wrote is not found, and nothing else about it is read.
    state = fresh(); state.course.created_by = SOMEBODY_ELSE; calls.length = 0;
    const theirs = await request(PAGE, { cookie });
    assert.equal(theirs.status, 404);
    assert.equal(asked('courses').length >= 1, true);
    assert.equal(asked('courses').every((c) => c.query.includes(`id=eq.${COURSE}`) && c.query.includes('deleted_at=is.null')), true, 'the course is asked for by its address, and not when it is deleted');
    for (const name of ['course_versions', 'content_review_decisions', 'governance_appeals', 'subject_areas', 'course_version_subjects', 'course_completion_policies', 'lesson_transcripts', 'assessments']) assert.deepEqual(asked(name), [], `${name} was read for a course somebody else wrote`);
    const theirsText = await theirs.text();
    lacks(theirsText, [TITLE, 'data-tcrs-card', RATIONALE], 'the page for a course somebody else wrote');

    // No such course, and an address that is not a course's at all.
    state = fresh(); state.course = null;
    assert.equal((await request(PAGE, { cookie })).status, 404);
    state = fresh();
    assert.equal((await request('/teach/not-a-course', { cookie })).status, 404);

    // The course itself unread: a page that says so, in the reader's language, and not the one that says the site broke.
    for (const [what, set] of [['a gateway’s page', (s) => { s.course = 'gateway'; }], ['a row in a shape nobody reads', (s) => { s.course = { id: COURSE, slug: 7, title: null }; }]]) {
      state = fresh(); set(state);
      const unread = await page();
      has(unread, ['<div class="container section tcrs-page" data-tcrs="unread"><p class="eyebrow"><a href="/teach">Teaching</a></p><div class="notice warn" role="alert">This course could not be read just now. Nothing was changed. Load the page again.</div><p class="tcrs-foot"><a href="/teach">Back to my courses</a></p></div>'], `the course unread (${what})`);
      clean(unread, `the course unread (${what})`);
      const unreadAr = await page(PAGE, 'ar');
      has(unreadAr, ['<div class="notice warn" role="alert">تعذّرت قراءة هذه الدورة الآن. لم يتغيّر شيء. حمّل الصفحة من جديد.</div><p class="tcrs-foot"><a href="/teach">العودة إلى دوراتي</a></p>'], `the course unread in Arabic (${what})`);
      noEnglish(unreadAr, `the course unread in Arabic (${what})`);
    }
    console.log('Teach course, who may see it: signed out goes to sign in and comes back here; a course somebody else wrote is not found and nothing else of it is read; no such course and an address that is no course’s are not found; a course that cannot be read is a page that says so.');
  }

  // ------------------------------------------------------------ the page
  {
    state = fresh(); calls.length = 0;
    const en = await page();
    has(en, [
      '<div class="container section tcrs-page" data-tcrs="course"><p class="eyebrow"><a href="/teach">Teaching</a></p>',
      `<h1 dir="auto">${TITLE}</h1><ul class="muted tcrs-facts" data-tcrs-figures="true"><li data-tcrs-versions="3">Versions: 3</li><li><bdi dir="ltr" class="meta">/synthetic-course</bdi></li></ul>`,
      `<div class="tcrs-rehearse"><a class="btn" href="/teach/${COURSE}/preview">Rehearse the whole version</a><span class="muted">Every lesson, the way a learner meets it: what is empty, and what has nothing to play. These are notes and not a gate; submitting is still done on this page.</span></div>`,
      // Who it is for: the audience it has, the ages that audience can have, and the one it has ticked.
      '<div class="card tcrs-card" data-tcrs-card="audience"><h2 class="eyebrow">Who this is for</h2><p class="muted">Which shelf the course stands on, and the ages inside it. Every change is recorded against your name, so the answer to “who decided this?” is always a person.</p><div class="tcrs-choices" role="radiogroup" aria-label="Who this is for">',
      'checked="" value="child"/><span><strong>Young learners</strong><span class="muted">Under 18. Appears behind the young learners’ door.</span></span></label>',
      'value="adult"/><span><strong>Adults</strong><span class="muted">18 and over. Appears behind the adults’ door.</span></span></label>',
      'value="both"/><span><strong>Both</strong><span class="muted">Written to be taught to either. Appears behind both doors.</span></span></label></div>',
      '<fieldset class="tcrs-set"><legend class="eyebrow">Ages</legend><div class="tcrs-boxes"><label class="tcrs-box"><input type="checkbox" value="5-7"/><span>Ages 5–7</span></label><label class="tcrs-box"><input type="checkbox" checked="" value="8-10"/><span>Ages 8–10</span></label><label class="tcrs-box"><input type="checkbox" value="11-13"/><span>Ages 11–13</span></label><label class="tcrs-box"><input type="checkbox" value="14-17"/><span>Ages 14–17</span></label></div></fieldset>',
      // Nothing has been changed yet, so there is nothing to save.
      '<div><button type="button" class="btn" data-tcrs-save="true" disabled="">Save who it is for</button></div></div>',
      '<div class="card tcrs-card tcrs-narrow" data-tcrs-card="language"><h2 class="eyebrow">What language it is taught in</h2><p class="muted">One language for the whole course. It appears on the course page and in the catalogue filter. It does not translate anything: the course stays in the language you teach it in.</p>',
      '>Language</label>', '<option value="en" dir="auto" lang="en" selected="">English</option><option value="ar" dir="auto" lang="ar">Arabic — العربية</option><option value="sw" dir="auto" lang="sw">Swahili — Kiswahili</option></select><div><button type="button" class="btn" data-tcrs-save="true" disabled="">Save the language</button></div></div>',
      '<div class="card tcrs-card" data-tcrs-card="subjects"><h2 class="eyebrow">Subjects</h2><p class="muted">This is how learners find the course. Pick at least one: a course with no subject never appears under any.</p><fieldset class="tcrs-set"><div class="tcrs-boxes"><label class="tcrs-box"><input type="checkbox" value="arabic"/><span dir="auto">Synthetic Arabic</span></label><label class="tcrs-box"><input type="checkbox" checked="" value="quran"/><span dir="auto">Synthetic Quran</span></label></div></fieldset><fieldset class="tcrs-set"><legend class="eyebrow">Subdivisions</legend><div class="tcrs-boxes"><label class="tcrs-box"><input type="checkbox" value="quran.tajweed"/><span dir="auto">Synthetic Tajweed & recitation</span></label></div></fieldset><div><button type="button" class="btn" data-tcrs-save="true" disabled="">Save the subjects</button></div></div>',
      '<div class="card tcrs-card tcrs-narrow" data-tcrs-card="certificate"><h2 class="eyebrow">What finishing this means</h2><p class="muted">Version: 3</p><p class="muted">A certificate is a record that a named learner finished this version of this course. It is issued by staff once, cannot be edited afterwards, and anyone holding its number can check it without signing in.</p><label class="tcrs-box"><input type="checkbox"/><span>Learners who finish this version earn a certificate</span></label><div><button type="button" class="btn" data-tcrs-save="true" disabled="">Save what it promises</button></div></div>',
      // The builder is the reader's with the rest of the page (teach-curriculum-route-smoke.mjs is the one that reads it).
      '<div><section class="tcrs-section tcur" data-tcur="builder" data-tcur-status="draft"><h2>Curriculum</h2><div class="tcur-head"><p class="tcur-version"><strong>Version: 3</strong> <span class="badge neutral">Draft</span></p>',
      // The part that is English for everybody, marked as English; in English nobody is told so.
      '</section></div><div lang="en" dir="ltr" data-tcrs-english="true"><section class="card" style="margin-bottom:1.5rem"><h2 style="margin-top:0">Import an outline from a spreadsheet</h2>',
      '<section class="tcrs-section" data-tcrs-section="before"><h2>Before this can publish</h2><div><div class="card" data-vpan="needs">', '<h3 style="margin:0">What this version needs before it can publish</h3>', '<div class="tcrs-checks"><div class="stack" data-vpan="checks">',
      '<section class="tcrs-section" data-tcrs-section="rejected"><h2>Rejected versions</h2><p class="muted">A rejection is not final. If the review missed something, appeal it: someone other than the reviewer who rejected it will decide.</p>',
      `<ul class="tcrs-rejections"><li data-tcrs-rejection="${id(301)}"><p><strong>Version: 1</strong></p><ul class="muted tcrs-facts"><li>Kind of review: Scholarly</li><li>Decided on: <bdi>Nov 20, 2026</bdi></li><li>What the reviewer wrote: <bdi>${RATIONALE}</bdi></li></ul><div class="tcrs-appeal" data-tcrs-card="appeal"><button type="button" class="btn ghost" data-tcrs-open="true">Appeal this rejection</button></div></li>`,
      // One with an appeal already open has no button that could only be refused, and one with nothing written has no line for it.
      `<li data-tcrs-rejection="${id(302)}"><p><strong>Version: 1</strong></p><ul class="muted tcrs-facts"><li>Kind of review: Technical</li><li>Decided on: <bdi>Nov 21, 2026</bdi></li></ul><p class="muted" data-tcrs-appealed="true">An appeal has been filed and is waiting for a decision.</p></li></ul></section>`,
      `<ul class="tcrs-foot" data-tcrs-links="true"><li><a href="/courses/synthetic-course">View the public page</a></li><li><a href="/teach/${COURSE}/assignments">Assignments</a></li><li><a href="/teach/${COURSE}/cohorts">Cohorts</a></li><li><a href="/teach/${COURSE}/live">Live classes</a></li><li><a href="/teach/${COURSE}/reports">Reports</a></li><li><a href="/teach">Back to my courses</a></li></ul></div>`,
    ], 'the page');
    clean(en, 'the page');
    // The check the other languages are held to has teeth: the English page fails it.
    assert.throws(() => noEnglish(en, 'the page in English'), /says something in Latin letters/);
    lacks(en, ['data-tcrs-english-note', 'data-tcrs-unread', 'data-tcrs-state', 'role="alert"', 'data-tcrs-refusal', 'data-tcrs-done', 'data-tcrs-all-ages', 'data-tcrs-rtl', 'data-tcrs-fixed', 'data-tcrs-frozen'], 'the page');
    // A page in its reader's language marks no language of its own; only the English part does, and only once.
    assert.equal(count(en, 'lang="en" dir="ltr"'), 1);
    assert.equal(count(en, 'data-tcrs-card="'), 5, 'four cards and one appeal');
    assert.equal(count(en, 'data-tcrs-rejection="'), 2);
    // Reading the page writes nothing.
    assert.deepEqual(written(), [], 'a page that was only read wrote something');
    assert.equal(asked('languages').every((c) => c.query.includes('is_available=eq.true')), true);
    assert.equal(asked('course_completion_policies').every((c) => c.query.includes(`course_version_id=eq.${DRAFT}`)), true, 'what the draft promises is what is read, not what another version does');

    // No version at all: said, and none of what a version is needed for is drawn or read.
    state = fresh(); state.versions = []; state.decisions = []; calls.length = 0;
    const none = await page();
    has(none, ['<li data-tcrs-versions="0">Versions: 0</li>', '<div class="empty" data-tcrs-state="no-version">This course has no version yet, so it has nowhere to hold content.</div><ul class="tcrs-foot" data-tcrs-links="true">'], 'a course with no version');
    lacks(none, ['data-tcrs-card', 'data-tcrs-section', 'data-tcrs-english', 'Rehearse', 'data-tcrs-unread'], 'a course with no version');
    for (const name of ['subject_areas', 'course_version_subjects', 'course_completion_policies', 'lesson_transcripts']) assert.deepEqual(asked(name), [], `${name} was read with no version to read it for`);

    // No draft: the newest version is shown, and what cannot be changed on it is said and not offered.
    state = fresh(); state.versions = state.versions.slice(1); state.filed[PUBLISHED] = ['quran', 'quran.tajweed']; state.policy[PUBLISHED] = { certificate_enabled: true, certificate_template_version: 'synthetic-design-1' };
    const frozen = await page();
    has(frozen, [
      '<div class="notice" data-tcrs-state="no-draft">There is no draft version. Creating one is how you make changes without touching what learners are already studying.</div>',
      '<div class="card tcrs-card" data-tcrs-card="subjects" data-tcrs-fixed="true"><h2 class="eyebrow">Subjects</h2><p class="muted">These are fixed, because this version is no longer a draft. Subjects it is filed under: 2</p><div class="tcrs-boxes"><span class="badge neutral" dir="auto">Synthetic Quran</span><span class="badge neutral" dir="auto">Synthetic Tajweed & recitation</span></div></div>',
      '<div class="card tcrs-card tcrs-narrow" data-tcrs-card="certificate" data-tcrs-frozen="published"><h2 class="eyebrow">What finishing this means</h2><p class="muted">Version: 2</p>',
      '<label class="tcrs-box"><input type="checkbox" disabled="" checked=""/><span>Learners who finish this version earn a certificate</span></label>',
      '>Design it is printed on</label>', 'disabled="" aria-describedby=', 'value="synthetic-design-1"/>',
      '>A name, kept with the certificate. It says which design was used, so a change of design later does not rewrite certificates already given.</p></div>',
      '<p class="muted" data-tcrs-why-frozen="true">This version is published and frozen. A new version is how you change what a course promises.</p></div>',
      // The builder says which version this is and offers the one thing that can be done to it; an import into it is not offered.
      '<section class="tcrs-section tcur" data-tcur="builder" data-tcur-status="published"><h2>Curriculum</h2><div class="tcur-head"><p class="tcur-version"><strong>Version: 2</strong> <span class="badge neutral">Published</span></p>',
      '</section></div><div lang="en" dir="ltr" data-tcrs-english="true"><section class="card" style="padding:1.25rem;margin-top:1rem"><h2>Draft quiz questions</h2>',
    ], 'a course with no draft');
    lacks(frozen, ['Import an outline'], 'a course with no draft');
    clean(frozen, 'a course with no draft');
    // Who it is for and the language are the course's and not a version's: they can still be changed.
    assert.equal(count(frozen, 'data-tcrs-save="true"'), 2, 'a frozen version offers a save for its subjects or for what it promises');
    // (The six states are the database's own list, held by a check on the table.)
    for (const [status, sentence] of [['submitted', 'This version has been sent for review. What it promises is part of what is being reviewed.'], ['approved', 'This version has been sent for review. What it promises is part of what is being reviewed.'], ['retired', 'This version is retired. It cannot change what it promises.']]) {
      state = fresh(); state.versions = [{ id: PUBLISHED, version_number: 2, version_status: status }]; state.decisions = [];
      const other = await page();
      has(other, [`data-tcrs-card="certificate" data-tcrs-frozen="${status}">`, `<p class="muted" data-tcrs-why-frozen="true">${sentence}</p></div>`, '<p class="muted">This version has no subjects and is no longer a draft, so it cannot be filed under any. A new version is how that is put right.</p></div>'], `a version that is ${status}`);
      lacks(other, ['data-tcrs-section="rejected"'], `a version that is ${status}`);
    }
    // A rejected version is the one state besides a draft in which what it promises may still be changed; its subjects may not.
    state = fresh(); state.versions = state.versions.slice(2);
    const rejected = await page();
    has(rejected, ['data-tcrs-card="subjects" data-tcrs-fixed="true">', '<div class="card tcrs-card tcrs-narrow" data-tcrs-card="certificate"><h2 class="eyebrow">What finishing this means</h2><p class="muted">Version: 1</p>', 'data-tcrs-save="true" disabled="">Save what it promises</button>'], 'a rejected version');
    lacks(rejected, ['data-tcrs-frozen', 'data-tcrs-why-frozen'], 'a rejected version');

    // What the cards open with: every age, a script read from right to left, a language that has left the list, a design.
    state = fresh(); Object.assign(state.course, { audience: 'both', age_bands: [], language_code: 'ar' }); state.policy[DRAFT] = { certificate_enabled: true, certificate_template_version: 'synthetic-design-1' };
    const other = await page();
    has(other, [
      'checked="" value="both"/>', '<label class="tcrs-box"><input type="checkbox" value="18+"/><span>Adults</span></label></div>',
      '<p class="muted" data-tcrs-all-ages="true">Nothing ticked means every age this audience allows, which is what every course meant before this question was asked.</p></fieldset>',
      '<option value="ar" dir="auto" lang="ar" selected="">Arabic — العربية</option>',
      '<p class="muted" data-tcrs-rtl="true">This script reads right to left. Titles and descriptions are laid out to follow the text itself, so they display the right way round without you changing anything.</p>',
      '<label class="tcrs-box"><input type="checkbox" checked=""/><span>Learners who finish this version earn a certificate</span></label>', 'maxLength="80" dir="auto" autoComplete="off"', 'value="synthetic-design-1"/>',
    ], 'the cards with other answers');
    // Both audiences have the five ages between them, and none is ticked.
    for (const band of ['5-7', '8-10', '11-13', '14-17', '18+']) has(other, [`<label class="tcrs-box"><input type="checkbox" value="${band}"/>`], 'the cards with other answers');
    state = fresh(); state.course.language_code = 'xx-gone'; state.course.audience = 'adult'; state.course.age_bands = ['18+'];
    const gone = await page();
    has(gone, ['<option value="xx-gone" dir="ltr" selected="">xx-gone</option><option value="en" dir="auto" lang="en">English</option>', 'checked="" value="adult"/>', '<div class="tcrs-boxes"><label class="tcrs-box"><input type="checkbox" checked="" value="18+"/><span>Adults</span></label></div></fieldset>'], 'a language that has left the list');
    state = fresh(); state.course.language_code = null;
    has(await page(), ['<option value="" dir="ltr" selected=""></option><option value="en" dir="auto" lang="en">English</option>'], 'a course with no language');

    // The rejections: none is no section; a kind of review this page has no word for is not named; a day that is none is not said.
    state = fresh(); state.decisions = []; state.appeals = [];
    lacks(await page(), ['data-tcrs-section="rejected"', 'data-tcrs-rejection', 'data-tcrs-unread'], 'a course nobody rejected');
    state = fresh(); state.decisions = [{ id: id(303), course_version_id: REJECTED, review_scope: 'synthetic_scope', rationale: '   ', decided_at: 'SYNTHETIC-DATE', decided_by: id(98), decision: 'rejected' }]; state.appeals = [];
    const odd = await page();
    has(odd, [`<li data-tcrs-rejection="${id(303)}"><p><strong>Version: 1</strong></p><ul class="muted tcrs-facts"></ul><div class="tcrs-appeal" data-tcrs-card="appeal">`], 'a rejection with nothing this page can say about it');
    lacks(odd.slice(odd.indexOf('data-tcrs-section="rejected"')), ['synthetic_scope', 'SYNTHETIC-DATE', 'Invalid Date', 'Kind of review', 'Decided on', 'What the reviewer wrote'], 'a rejection with nothing this page can say about it');
    console.log('Teach course page: the title, the count of versions, the four cards opened with what the course says today and nothing to save until something is changed, the English part marked as English, the two panels, each rejection with what was written and an appeal offered only where none is open, and the links; no version; no draft, with subjects fixed and the promise frozen and why, for each state; every age, a right-to-left script, a language off the list, a design; rejections with nothing to say.');
  }

  // ------------------------------------------------------ what could not be read
  {
    // Each read that failed is said where it would have been, and the rest of the page is drawn.
    const ALL = ['versions', 'editor', 'before', 'rejections', 'languages', 'subjects', 'certificate'];
    const SENTENCE = {
      versions: '<div class="notice warn" role="alert" data-tcrs-unread="versions">The versions of this course could not be read just now, so nothing of it is shown. Nothing was changed. Load the page again.</div>',
      editor: '<div class="notice warn" role="alert" data-tcrs-unread="editor">The curriculum and the assessments could not be read just now, so they are not shown. Nothing was changed. Load the page again.</div>',
      before: '<div class="notice warn" role="alert" data-tcrs-unread="before">What this version needs before it can publish could not be read just now. Load the page again.</div>',
      rejections: '<div class="notice warn" role="alert" data-tcrs-unread="rejections">Whether a version was rejected could not be read just now. Load the page again.</div>',
      languages: '<div class="notice warn" data-tcrs-unread="languages">The list of languages could not be read just now, so the language cannot be changed here. Load the page again.</div>',
      subjects: '<div class="notice warn" data-tcrs-unread="subjects">The subjects could not be read just now. Load the page again.</div>',
      certificate: '<div class="notice warn" data-tcrs-unread="certificate">What this version promises could not be read just now. Load the page again.</div>',
    };
    const AR = {
      versions: 'تعذّرت قراءة إصدارات هذه الدورة الآن، فلا يُعرض منها شيء. لم يتغيّر شيء. حمّل الصفحة من جديد.',
      editor: 'تعذّرت قراءة المنهج والتقييمات الآن، فلا تُعرض. لم يتغيّر شيء. حمّل الصفحة من جديد.',
      before: 'تعذّرت الآن قراءة ما يحتاجه هذا الإصدار قبل أن يُنشر. حمّل الصفحة من جديد.',
      rejections: 'تعذّرت الآن قراءة هل رُفض إصدار. حمّل الصفحة من جديد.',
      languages: 'تعذّرت قراءة قائمة اللغات الآن، فلا يمكن تغيير اللغة هنا. حمّل الصفحة من جديد.',
      subjects: 'تعذّرت قراءة المواد الآن. حمّل الصفحة من جديد.',
      certificate: 'تعذّرت الآن قراءة ما يعد به هذا الإصدار. حمّل الصفحة من جديد.',
    };
    // The table or function that does not answer, and what is unread because of it.
    const CASES = [
      // The versions are read twice: for the page, and for which of them were rejected.
      ['course_versions', ['versions', 'rejections']],
      ['content_review_decisions', ['rejections']],
      // Until 2026-11-30 this one failed in silence, and every rejection got a button that could only be refused.
      ['governance_appeals', ['rejections']],
      ['languages', ['languages']],
      // The register of subjects is what the boxes are, and what a requirement can name.
      ['subject_areas', ['subjects', 'before']],
      ['course_version_subjects', ['subjects']],
      ['course_completion_policies', ['certificate']],
      // A recount that failed is the panel's own to say, and it says it; the panel is drawn.
      ['refresh_review_requirements', []],
      ['content_review_requirements', ['before']],
      ['technical_review_checks', ['before']],
      ['content_change_assessments', ['before']],
      // How many approvals were set aside is a line the panel leaves out when it cannot count them.
      ['review_approvals_set_aside', []],
      ['lesson_transcripts', ['editor']],
      ['content_source_links', ['editor']],
      ['assessments', ['editor']],
      ['list_pending_manual_assessment_responses', ['editor']],
    ];
    for (const [name, unread] of CASES) {
      state = fresh(); state.down.add(name); seen.logs = '';
      const html = await page();
      for (const part of ALL) {
        if (unread.includes(part)) has(html, [SENTENCE[part]], `the page with ${name} unanswered`);
        else lacks(html, [`data-tcrs-unread="${part}"`], `the page with ${name} unanswered`);
      }
      clean(html, `the page with ${name} unanswered`);
      has(html, ['data-tcrs="course"', `<h1 dir="auto">${TITLE}</h1>`, 'data-tcrs-links="true"', 'data-tcrs-card="audience"'].slice(0, unread.includes('versions') ? 3 : 4), `the page with ${name} unanswered`);
      // What the database said is in the log, for whoever looks after the site, and nowhere on the page.
      if (unread.length) assert.match(seen.logs, /teach course: [a-z ]+ could not be read: /, `nothing was logged when ${name} did not answer`);
      if (name === 'refresh_review_requirements') has(html, ['<div class="notice error" data-vpan-recount="failed">'], `the page with ${name} unanswered`);
      else lacks(html, ['data-vpan-recount="failed"'], `the page with ${name} unanswered`);
      // A list that could not be read is not drawn as an empty one, and a button that could only be refused is not offered.
      if (unread.includes('rejections')) lacks(html, ['data-tcrs-section="rejected"', 'data-tcrs-open', 'data-tcrs-appealed'], `the page with ${name} unanswered`);
      if (unread.includes('languages')) lacks(html, ['<option value="en" dir="auto" lang="en"', 'Save the language'], `the page with ${name} unanswered`);
      if (unread.includes('subjects')) lacks(html, ['Save the subjects', 'data-tcrs-fixed', 'Subdivisions'], `the page with ${name} unanswered`);
      if (unread.includes('certificate')) lacks(html, ['Save what it promises', 'Learners who finish this version earn a certificate'], `the page with ${name} unanswered`);
      if (unread.includes('before')) lacks(html, ['data-vpan='], `the page with ${name} unanswered`);
      if (unread.includes('editor')) lacks(html, ['data-tcrs-english', 'data-tcur', 'Import an outline'], `the page with ${name} unanswered`);
      if (unread.includes('versions')) lacks(html, ['data-tcrs-versions', 'data-tcrs-state', 'data-tcrs-card', 'data-tcrs-section'], `the page with ${name} unanswered`);

      const ar = await page(PAGE, 'ar');
      for (const part of unread) has(ar, [`data-tcrs-unread="${part}">${AR[part]}</div>`], `the page in Arabic with ${name} unanswered`);
      noEnglish(ar, `the page in Arabic with ${name} unanswered`);
      clean(ar, `the page in Arabic with ${name} unanswered`);
    }
    // Everything at once but the course itself: still a page, with the course's name on it and the way back.
    state = fresh(); for (const [name] of CASES) state.down.add(name);
    const all = await page();
    has(all, [`<h1 dir="auto">${TITLE}</h1>`, SENTENCE.versions, SENTENCE.rejections, '<a href="/teach">Back to my courses</a>'], 'the page with nothing answered');
    clean(all, 'the page with nothing answered');
    // The two flags are not reads the page waits on: unanswered, each is off.
    state = fresh(); state.down.add('setting_bool');
    lacks(await page(), ['data-tcrs-unread'], 'the page with the flags unanswered');
    console.log(`Teach course, what could not be read: ${CASES.length} tables and functions unanswered one at a time, each said where it would have been (in English and in Arabic) with the rest of the page drawn, nothing of the database’s on the page and its sentence in the log; all of them at once is still a page.`);
  }

  // ------------------------------------------------------------ languages
  {
    // Arabic: every sentence, with nothing in Latin letters but a name, an address and what somebody typed.
    state = fresh();
    const ar = await page(PAGE, 'ar');
    has(ar, [
      '<div class="container section tcrs-page" data-tcrs="course"><p class="eyebrow"><a href="/teach">التدريس</a></p>',
      `<h1 dir="auto">${TITLE}</h1><ul class="muted tcrs-facts" data-tcrs-figures="true"><li data-tcrs-versions="3">عدد الإصدارات: 3</li><li><bdi dir="ltr" class="meta">/synthetic-course</bdi></li></ul>`,
      `<div class="tcrs-rehearse"><a class="btn" href="/teach/${COURSE}/preview">جرّب الإصدار كله</a><span class="muted">كل درس كما يلقاه المتعلّم: ما هو فارغ، وما ليس فيه شيء يُشغَّل. هذه ملاحظات لا حاجز؛ والإرسال ما زال يتم من هذه الصفحة.</span></div>`,
      '<div class="card tcrs-card" data-tcrs-card="audience"><h2 class="eyebrow">لمن هذه الدورة</h2><p class="muted">على أي رفّ تقف الدورة، والأعمار التي تشملها. كل تغيير يُسجَّل باسمك، فجواب «من قرّر هذا؟» شخص دائمًا.</p><div class="tcrs-choices" role="radiogroup" aria-label="لمن هذه الدورة">',
      '<strong>متعلّمون صغار</strong><span class="muted">دون 18. تظهر خلف باب المتعلّمين الصغار.</span>', '<strong>بالغون</strong><span class="muted">18 فما فوق. تظهر خلف باب البالغين.</span>', '<strong>كلاهما</strong><span class="muted">كُتبت لتُدرَّس لأيٍّ منهما. تظهر خلف البابين.</span>',
      '<legend class="eyebrow">الأعمار</legend>', '<span>الأعمار 5–7</span>', '<span>الأعمار 8–10</span>', '<span>الأعمار 11–13</span>', '<span>الأعمار 14–17</span>', 'disabled="">احفظ لمن هي</button>',
      '<h2 class="eyebrow">بأي لغة تُدرَّس</h2><p class="muted">لغة واحدة للدورة كلها. تظهر في صفحة الدورة وفي تصفية قائمة الدورات. لا تترجم شيئًا: تبقى الدورة باللغة التي تدرّسها بها.</p>', '>اللغة</label>', 'disabled="">احفظ اللغة</button>',
      // A language's name is the register's, in English and in its own writing, for every reader.
      '<option value="ar" dir="auto" lang="ar">Arabic — العربية</option>',
      '<h2 class="eyebrow">المواد</h2><p class="muted">هكذا يجد المتعلّمون الدورة. اختر مادة واحدة على الأقل: الدورة التي بلا مادة لا تظهر تحت أي مادة.</p>', '<legend class="eyebrow">الفروع</legend>', 'disabled="">احفظ المواد</button>',
      '<h2 class="eyebrow">ماذا يعني إتمام هذا</h2><p class="muted">الإصدار: 3</p><p class="muted">الشهادة سجلّ بأن متعلّمًا مسمًّى أتمّ هذا الإصدار من هذه الدورة. يصدرها فريق العمل مرة واحدة، ولا تُعدَّل بعدها، ويستطيع كل من يحمل رقمها أن يتحقق منها دون تسجيل الدخول.</p>',
      '<span>المتعلّمون الذين يتمّون هذا الإصدار ينالون شهادة</span>', 'disabled="">احفظ ما يعد به</button>',
      // What is still English is said to be, in the reader's language, and marked as English for the browser.
      '<section class="tcrs-section tcur" data-tcur="builder" data-tcur-status="draft"><h2>المنهج</h2>',
      '</section></div><div class="notice" data-tcrs-english-note="true">الاستيراد ومسودات الاختبارات والتقييمات أدناه ما زالت مكتوبة بالإنجليزية فقط.</div><div lang="en" dir="ltr" data-tcrs-english="true">',
      // The two panels have their own part of the catalogue, which Arabic has: they are in Arabic with the page.
      '<section class="tcrs-section" data-tcrs-section="before"><h2>قبل أن يُنشر هذا</h2><div><div class="card" data-vpan="needs">', '<h3 style="margin:0">ما تحتاج إليه هذه النسخة قبل أن تُنشر</h3>', '<h3 style="margin:0">الفحوص على هذه النسخة</h3>',
      '<section class="tcrs-section" data-tcrs-section="rejected"><h2>الإصدارات المرفوضة</h2><p class="muted">الرفض ليس نهائيًا. إن فات المراجعة شيء فتظلّم منه: سيقرّر شخص غير المراجع الذي رفضه.</p>',
      `<p><strong>الإصدار: 1</strong></p><ul class="muted tcrs-facts"><li>نوع المراجعة: علمية</li><li>تاريخ القرار: <bdi>20 نوفمبر 2026</bdi></li><li>ما كتبه المراجع: <bdi>${RATIONALE}</bdi></li></ul><div class="tcrs-appeal" data-tcrs-card="appeal"><button type="button" class="btn ghost" data-tcrs-open="true">تظلّم من هذا الرفض</button></div></li>`,
      '<li>نوع المراجعة: تقنية</li><li>تاريخ القرار: <bdi>21 نوفمبر 2026</bdi></li></ul><p class="muted" data-tcrs-appealed="true">قُدّم تظلّم وهو ينتظر قرارًا.</p></li>',
      `<ul class="tcrs-foot" data-tcrs-links="true"><li><a href="/courses/synthetic-course">اعرض الصفحة العامة</a></li><li><a href="/teach/${COURSE}/assignments">الواجبات</a></li><li><a href="/teach/${COURSE}/cohorts">الأفواج</a></li><li><a href="/teach/${COURSE}/live">الحصص المباشرة</a></li><li><a href="/teach/${COURSE}/reports">التقارير</a></li><li><a href="/teach">العودة إلى دوراتي</a></li></ul></div>`,
    ], 'the page in Arabic');
    noEnglish(ar, 'the page in Arabic');
    clean(ar, 'the page in Arabic');
    // The English part is there, whole, and is the only thing marked as English.
    assert.equal(count(ar, 'lang="en" dir="ltr"'), 1);
    has(englishPart(ar), ['Import an outline from a spreadsheet', 'Create assessment'], 'the English part of the page in Arabic');
    // The builder is not in it any more.
    lacks(englishPart(ar), ['data-tcur', 'Curriculum'], 'the English part of the page in Arabic');
    assert.equal(/[\u0600-\u06FF]/.test(englishPart(ar).replace(/<option[^>]*>[^<]*<\/option>/g, '')), false, 'the part marked as English has Arabic in it');

    // The other states, in Arabic: none of them falls back to English.
    state = fresh(); state.versions = []; state.decisions = [];
    const noneAr = await page(PAGE, 'ar');
    has(noneAr, ['<li data-tcrs-versions="0">عدد الإصدارات: 0</li>', '<div class="empty" data-tcrs-state="no-version">ليس لهذه الدورة إصدار بعد، فليس فيها مكان يحمل المحتوى.</div>'], 'a course with no version in Arabic');
    noEnglish(noneAr, 'a course with no version in Arabic');
    state = fresh(); state.versions = state.versions.slice(1); state.filed[PUBLISHED] = ['quran', 'quran.tajweed']; state.policy[PUBLISHED] = { certificate_enabled: true, certificate_template_version: 'synthetic-design-1' };
    Object.assign(state.course, { audience: 'both', age_bands: [], language_code: 'ar' });
    const frozenAr = await page(PAGE, 'ar');
    has(frozenAr, [
      '<div class="notice" data-tcrs-state="no-draft">لا يوجد إصدار مسودة. إنشاء واحد هو طريقتك لإجراء التغييرات دون المساس بما يدرسه المتعلّمون الآن.</div>',
      '<p class="muted">هذه ثابتة، لأن هذا الإصدار لم يعد مسودة. المواد المصنَّف تحتها: 2</p>',
      '<p class="muted" data-tcrs-why-frozen="true">هذا الإصدار منشور ومجمَّد. إصدار جديد هو طريقتك لتغيير ما تعد به الدورة.</p>',
      '>التصميم الذي تُطبع عليه</label>', '>اسم يُحفظ مع الشهادة. يبيّن أي تصميم استُعمل، فلا يعيد تغيير التصميم لاحقًا كتابة شهادات مُنحت من قبل.</p>',
      'value="18+"/><span>بالغون</span>', '<p class="muted" data-tcrs-all-ages="true">عدم اختيار شيء يعني كل الأعمار التي يسمح بها هذا الجمهور، وهو ما كانت تعنيه كل دورة قبل أن يُطرح هذا السؤال.</p>',
      '<p class="muted" data-tcrs-rtl="true">هذا الخط يُقرأ من اليمين إلى اليسار. العناوين والأوصاف تُرتَّب بحسب النص نفسه، فتظهر في اتجاهها الصحيح دون أن تغيّر شيئًا.</p>',
    ], 'a course with no draft in Arabic');
    // The design's name is what the teacher typed, and is in a field.
    noEnglish(frozenAr.replace('value="synthetic-design-1"', ''), 'a course with no draft in Arabic');
    for (const [status, sentence] of [['submitted', 'أُرسل هذا الإصدار للمراجعة. ما يعد به جزء مما يُراجَع.'], ['retired', 'هذا الإصدار متقاعد. لا يمكن تغيير ما يعد به.']]) {
      state = fresh(); state.versions = [{ id: PUBLISHED, version_number: 2, version_status: status }]; state.decisions = [];
      const other = await page(PAGE, 'ar');
      has(other, [`<p class="muted" data-tcrs-why-frozen="true">${sentence}</p>`, '<p class="muted">هذا الإصدار بلا مواد ولم يعد مسودة، فلا يمكن تصنيفه تحت أي مادة. إصدار جديد هو ما يصلح ذلك.</p>'], `a version that is ${status} in Arabic`);
      noEnglish(other, `a version that is ${status} in Arabic`);
    }

    // Persian: its own digits for a count and a version's number, its own calendar for a day, and an age as it writes one.
    state = fresh();
    const fa = await page(PAGE, 'fa');
    has(fa, [
      '<p class="eyebrow"><a href="/teach">تدریس</a></p>', '<li data-tcrs-versions="3">شمار نسخه‌ها: ۳</li>', '<p class="muted">نسخه: ۳</p>',
      '<h2>نسخه‌های ردشده</h2>', '<p><strong>نسخه: ۱</strong></p><ul class="muted tcrs-facts"><li>نوع بازبینی: علمی</li><li>تاریخ تصمیم: <bdi>۲۹ آبان ۱۴۰۵</bdi></li>', '<li>نوع بازبینی: فنی</li><li>تاریخ تصمیم: <bdi>۳۰ آبان ۱۴۰۵</bdi></li>',
      '<div class="notice" data-tcrs-english-note="true">درون‌ریزی، پیش‌نویس آزمونک‌ها و آزمون‌های زیر هنوز فقط به انگلیسی نوشته شده‌اند.</div>',
      '<li><a href="/teach">بازگشت به دوره‌های من</a></li>',
    ], 'the page in Persian');
    noEnglish(fa, 'the page in Persian');
    clean(fa, 'the page in Persian');
    // What a script reads stays in the digits a script reads, and so does what is sent.
    has(fa, ['data-tcrs-versions="3"', 'value="8-10"', 'value="14-17"'], 'the page in Persian');
    lacks(translatedPart(fa).replace(/<[^>]+>/g, ' '), ['Nov ', '2026', '18', ' 3 '], 'what the page in Persian says');

    // French: a no-break space before a colon, and the typographic apostrophe.
    const fr = await page(PAGE, 'fr');
    has(fr, [
      '<p class="eyebrow"><a href="/teach">Enseignement</a></p>', '<li data-tcrs-versions="3">Nombre de versions\u00a0: 3</li>', '<p class="muted">Version\u00a0: 3</p>',
      '<li>Type de relecture\u00a0: Savante</li><li>Décidé le\u00a0: <bdi>20 nov. 2026</bdi></li>', 'data-tcrs-open="true">Former un recours contre ce rejet</button>',
      '<div class="notice" data-tcrs-english-note="true">L’import, les brouillons de quiz et les évaluations ci-dessous ne sont encore rédigés qu’en anglais.</div>',
      'disabled="">Enregistrer ce qu’elle promet</button>',
    ], 'the page in French');
    lacks(translatedPart(fr), [' : ', 'Versions: 3', 'Rejected versions', 'Who this is for', '\''], 'the page in French');
    clean(fr, 'the page in French');

    // A language held for review: the page in English, marked as English and left to right, inside a document that is neither.
    const ha = await page(PAGE, 'ha');
    has(ha, [
      '<div class="container section tcrs-page" lang="en" dir="ltr" data-tcrs="course"><p class="eyebrow"><a href="/teach">Teaching</a></p>', '<li data-tcrs-versions="3">Versions: 3</li>',
      '<h2>Rejected versions</h2>', '<bdi>Nov 20, 2026</bdi>', '<li><a href="/teach">Back to my courses</a></li>',
    ], 'the page for a language held for review');
    // Nobody is told that part of an English page is English.
    lacks(ha, ['data-tcrs-english-note'], 'the page for a language held for review');
    clean(ha, 'the page for a language held for review');
    state = fresh(); state.course = 'gateway';
    has(await page(PAGE, 'ha'), ['<div class="container section tcrs-page" lang="en" dir="ltr" data-tcrs="unread">'], 'the course unread for a language held for review');
    console.log('Teach course in other languages: every sentence of the translated part in Arabic with nothing in Latin letters left but a name, an address and what somebody typed, and the same with no version, with no draft and for a version in review or retired; the part still in English said to be, marked as English, and with no Arabic in it; Persian digits and dates with what a script reads left alone; French spacing; a language held for review gets the page in English, marked as English.');
  }

  // ---------------------------------------------------------------- route
  {
    const named = (reply, status, code, what) => {
      assert.equal(reply.status, status, `${what}: ${reply.text}`);
      assert.deepEqual(Object.keys(reply.json).sort(), ['code', 'message', 'ok'], `${what}: ${reply.text}`);
      assert.equal(reply.json.ok, false, what);
      assert.equal(reply.json.code, code, `${what}: ${reply.text}`);
      // The sentence beside the name is the route's own, and never the database's.
      lacks(reply.text, ['SYNTHETIC-DATABASE', 'gateway', 'language:', 'course version', 'ga_one_open', 'duplicate key'], what);
    };
    const done = (reply, expected, what) => {
      assert.equal(reply.status, 200, `${what}: ${reply.text}`);
      assert.deepEqual(reply.json, expected, what);
    };
    const AUDIENCE = { action: 'audience', courseId: COURSE, audience: 'adult', ageBands: ['18+'] };
    const LANGUAGE = { action: 'language', courseId: COURSE, languageCode: 'sw' };
    const TAGS = { action: 'subjects', versionId: DRAFT, codes: ['quran', 'quran.tajweed'] };
    const CERTIFICATE = { action: 'certificate', versionId: DRAFT, enabled: true, design: 'synthetic-design-1' };
    const APPEAL = { action: 'appeal', decisionId: id(301), reason: 'Synthetic appeal: the citation is in the second footnote.' };

    // Nobody signed in, and a body that is not one: refused before anybody is asked.
    state = fresh(); calls.length = 0;
    named(await send(AUDIENCE, {}), 401, 'signedOut', 'signed out');
    named(await send('{not json'), 400, 'refused', 'a body that is not JSON');
    named(await send({ action: 'synthetic_action', courseId: COURSE }), 400, 'refused', 'an action there is none of');
    named(await send([AUDIENCE]), 400, 'refused', 'a list where a body goes');
    // The four that this route took over are not answered at their old address under their old names.
    for (const action of ['set_audience', 'set_language', 'set_subjects', 'set_certificate_policy']) named(await send({ ...AUDIENCE, action }), 400, 'refused', `the old name ${action}`);
    assert.deepEqual(written(), [], 'something was written for a request that was refused before it was sent');
    const appeals = await fetch(`${origin}/api/appeals`, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ decisionId: id(301), reason: 'Synthetic' }) });
    assert.equal(appeals.status, 404, 'the old address for an appeal still answers');
    for (const action of ['set_audience', 'set_language', 'set_subjects', 'set_certificate_policy']) {
      const old = await fetch(`${origin}/api/teach`, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ action, courseId: COURSE, versionId: DRAFT, audience: 'adult', ageBands: [], languageCode: 'sw', subjectCodes: ['quran'], enabled: true }) });
      assert.equal(old.status >= 400 && old.status < 500, true, `the old route still does ${action}: ${old.status}`);
    }
    assert.deepEqual(written(), [], 'the old route still writes one of the five');

    // Done: each is sent once, with what was asked and nothing else, and answered by the name of what was done.
    state = fresh(); calls.length = 0;
    done(await send(AUDIENCE), { ok: true, note: 'audience' }, 'who it is for');
    assert.deepEqual(asked('set_course_audience').map((c) => c.payload), [{ p_course_id: COURSE, p_audience: 'adult', p_age_bands: ['18+'] }]);
    // The same again changes nothing, and is said as that and not as a refusal.
    done(await send(AUDIENCE), { ok: true, note: 'same' }, 'who it is for, again');
    // Ages are sent in the site's order whatever order they were ticked in, and none at all is an answer.
    done(await send({ ...AUDIENCE, audience: 'both', ageBands: ['18+', '5-7', '11-13'] }), { ok: true, note: 'audience' }, 'ages out of order');
    assert.deepEqual(asked('set_course_audience').at(-1).payload, { p_course_id: COURSE, p_audience: 'both', p_age_bands: ['5-7', '11-13', '18+'] });
    done(await send({ ...AUDIENCE, audience: 'child', ageBands: [] }), { ok: true, note: 'audience' }, 'no age at all');
    assert.deepEqual(asked('set_course_audience').at(-1).payload, { p_course_id: COURSE, p_audience: 'child', p_age_bands: [] });

    done(await send(LANGUAGE), { ok: true, note: 'language' }, 'the language');
    assert.deepEqual(asked('set_course_language').map((c) => c.payload), [{ p_course_id: COURSE, p_language: 'sw' }]);
    done(await send(LANGUAGE), { ok: true, note: 'same' }, 'the language, again');

    // The count is the database's, not how many were sent; a code said twice is sent once.
    done(await send({ ...TAGS, codes: ['quran', 'quran.tajweed', 'quran'] }), { ok: true, note: 'subjects', count: 2 }, 'the subjects');
    assert.deepEqual(asked('set_version_subjects').map((c) => c.payload), [{ p_version_id: DRAFT, p_subject_codes: ['quran', 'quran.tajweed'] }]);
    state.tags = 7;
    done(await send(TAGS), { ok: true, note: 'subjects', count: 7 }, 'the subjects, counted by the database');
    state.tags = 'ok';

    calls.length = 0;
    done(await send(CERTIFICATE), { ok: true, note: 'certOn', design: 'synthetic-design-1' }, 'a certificate');
    // The version's state is read first, and then it is sent once.
    assert.equal(asked('course_versions').length, 1);
    assert.equal(asked('course_versions')[0].query.includes(`id=eq.${DRAFT}`), true);
    assert.deepEqual(asked('set_course_certificate_policy').map((c) => c.payload), [{ p_version_id: DRAFT, p_enabled: true, p_template_version: 'synthetic-design-1' }]);
    done(await send(CERTIFICATE), { ok: true, note: 'same' }, 'a certificate, again');
    // Switched off, no design is sent; switched on again with none, the one kept from before is what the reply names.
    done(await send({ ...CERTIFICATE, enabled: false, design: '   ' }), { ok: true, note: 'certOff' }, 'no certificate');
    assert.deepEqual(asked('set_course_certificate_policy').at(-1).payload, { p_version_id: DRAFT, p_enabled: false, p_template_version: null });
    done(await send({ action: 'certificate', versionId: DRAFT, enabled: true }), { ok: true, note: 'certOn', design: 'synthetic-design-1' }, 'a certificate with the design kept');
    // A rejected version may still change what it promises.
    done(await send({ ...CERTIFICATE, versionId: REJECTED }), { ok: true, note: 'certOn', design: 'synthetic-design-1' }, 'a certificate on a rejected version');

    done(await send({ ...APPEAL, reason: `  ${APPEAL.reason}\n` }), { ok: true, note: 'appeal' }, 'an appeal');
    assert.deepEqual(asked('appeal_review_decision').map((c) => c.payload), [{ p_decision_id: id(301), p_reason: APPEAL.reason }]);
    // The appeal's id is nobody's business on the page, and is not in the reply.
    console.log('Teach settings route, done: each of the five sent once with what was asked, answered by the name of what was done; the same again is "same"; ages in the site’s order; the count of subjects is the database’s; a certificate reads the version’s state first, keeps the design, and may be changed on a rejected version; the four old action names and the old appeals address no longer do anything.');

    // Refused by the page's own check: nobody is asked.
    state = fresh(); calls.length = 0;
    for (const [body, status, code, what] of [
      [{ ...AUDIENCE, courseId: 'not-an-id' }, 422, 'refused', 'who it is for, for no course'],
      [{ ...AUDIENCE, audience: 'everyone' }, 422, 'audience', 'an audience there is none of'],
      [{ ...AUDIENCE, audience: 'child', ageBands: ['18+'] }, 422, 'band', 'an age a child cannot have'],
      [{ ...AUDIENCE, ageBands: ['SYNTHETIC'] }, 422, 'band', 'an age there is none of'],
      [{ ...AUDIENCE, ageBands: '18+' }, 422, 'refused', 'ages that are not a list'],
      [{ ...LANGUAGE, languageCode: '' }, 422, 'language', 'no language'],
      [{ ...LANGUAGE, languageCode: 'English; drop table' }, 422, 'language', 'a language that is not a code'],
      [{ ...TAGS, codes: [] }, 422, 'subjects', 'no subject'],
      [{ ...TAGS, codes: ['Synthetic Subject'] }, 422, 'refused', 'a subject that is not a code'],
      [{ ...TAGS, codes: Array.from({ length: 201 }, (_, i) => `synthetic-${i}`) }, 422, 'refused', 'more subjects than there are'],
      [{ ...CERTIFICATE, enabled: 'yes' }, 422, 'refused', 'a certificate that is neither on nor off'],
      [{ ...CERTIFICATE, design: 'd'.repeat(81) }, 422, 'design', 'a design with a name too long'],
      [{ ...CERTIFICATE, design: 7 }, 422, 'refused', 'a design that is not a name'],
      [{ ...APPEAL, reason: '   ' }, 422, 'reason', 'an appeal that says nothing'],
      [{ ...APPEAL, reason: 'r'.repeat(2001) }, 422, 'reason', 'an appeal too long'],
      [{ ...APPEAL, decisionId: null }, 422, 'refused', 'an appeal against nothing'],
    ]) named(await send(body), status, code, what);
    assert.deepEqual(calls.filter((c) => c.name !== 'has_role' && c.name !== 'setting_bool'), [], 'the database was asked about something the page refused itself');
    // Exactly at each limit is sent.
    done(await send({ ...CERTIFICATE, design: 'd'.repeat(80) }), { ok: true, note: 'certOn', design: 'd'.repeat(80) }, 'a design of 80 characters');
    done(await send({ ...APPEAL, reason: 'ر'.repeat(2000) }), { ok: true, note: 'appeal' }, 'an appeal of 2000 characters');

    // A certificate on a version that is no longer a draft: the route's own rule, asked of the version first.
    for (const status of ['submitted', 'approved', 'published', 'retired']) {
      state = fresh(); state.versions[0].version_status = status; calls.length = 0;
      named(await send(CERTIFICATE), 409, 'locked', `a certificate on a version that is ${status}`);
      assert.deepEqual(written(), [], `a certificate was sent for a version that is ${status}`);
    }
    state = fresh(); calls.length = 0;
    named(await send({ ...CERTIFICATE, versionId: id(77) }), 404, 'gone', 'a certificate on no version');
    state.down.add('course_versions');
    // Nothing was sent, so nothing was saved: a refusal, and not "nobody can say".
    named(await send(CERTIFICATE), 422, 'refused', 'a certificate when the version cannot be read');
    assert.deepEqual(written(), []);

    // Refused by the database: each sentence it can raise, with its state, answered by name.
    const P = { denied: '42501', none: 'P0002', value: '22023', check: '23514', unique: '23505' };
    const RAISED = [
      ['audience', AUDIENCE, 'sign in to say who a course is for', P.denied, 401, 'signedOut'],
      ['audience', AUDIENCE, 'no such course', P.none, 404, 'gone'],
      ['audience', AUDIENCE, 'only the author, the platform admin or a governance admin may change who a course is for', P.denied, 403, 'notYours'],
      ['audience', AUDIENCE, 'an audience is child, adult or both — not everyone', P.value, 422, 'audience'],
      ['audience', AUDIENCE, '18+ is not a band the child audience may claim', P.check, 422, 'band'],
      ['language', LANGUAGE, 'language:not_signed_in', P.denied, 401, 'signedOut'],
      ['language', LANGUAGE, 'language:course_not_found', P.none, 404, 'gone'],
      ['language', LANGUAGE, 'language:not_yours', P.denied, 403, 'notYours'],
      ['language', LANGUAGE, 'language:not_available', P.value, 422, 'language'],
      ['tags', TAGS, 'sign in to tag a course', P.denied, 401, 'signedOut'],
      ['tags', TAGS, `course version ${DRAFT} not found`, P.none, 404, 'gone'],
      ['tags', TAGS, 'only the author may tag this course version', P.denied, 403, 'notYours'],
      ['tags', TAGS, 'a course needs at least one subject, or it can never be found in the catalogue', P.value, 422, 'subjects'],
      ['tags', TAGS, 'no such subject area(s): quran.tajweed', P.none, 422, 'noSubject'],
      // Not the function's but a trigger's: the version stopped being a draft while the page was open.
      ['tags', TAGS, `cannot modify subject mapping of course version ${DRAFT}, which is submitted and therefore locked (D5)`, P.denied, 409, 'locked'],
      ['certificate', CERTIFICATE, 'sign in to decide what a course finishes with', P.denied, 401, 'signedOut'],
      ['certificate', CERTIFICATE, `course version ${DRAFT} not found`, P.none, 404, 'gone'],
      ['certificate', CERTIFICATE, 'only the author of this version may decide what it finishes with', P.denied, 403, 'notYours'],
      ['certificate', CERTIFICATE, `course version ${DRAFT} is retired; it cannot change what it promises`, P.check, 409, 'locked'],
      ['certificate', CERTIFICATE, 'a certificate needs the name of the design it was made from', P.value, 422, 'design'],
      ['certificate', CERTIFICATE, 'a certificate template name is at most 80 characters', P.value, 422, 'design'],
      ['certificate', CERTIFICATE, '1 learner is already holding a certificate from this version; turning it off would withdraw what they were given', P.check, 409, 'held'],
      ['certificate', CERTIFICATE, '12 learners are already holding a certificate from this version; turning it off would withdraw what they were given', P.check, 409, 'held'],
      ['appeal', APPEAL, 'sign in to appeal a decision', P.denied, 401, 'signedOut'],
      ['appeal', APPEAL, 'review decision not found', P.none, 404, 'gone'],
      ['appeal', APPEAL, 'only the author of that course may appeal this decision', P.denied, 403, 'notYours'],
      ['appeal', APPEAL, 'say what you are appealing', P.check, 422, 'reason'],
      ['appeal', APPEAL, 'that decision was approved, so there is nothing to appeal', P.check, 409, 'notRejected'],
      // Not the function's but an index's: one open appeal to a person and a decision.
      ['appeal', APPEAL, 'duplicate key value violates unique constraint "ga_one_open_per_appellant"', P.unique, 409, 'appealed'],
    ];
    for (const [key, body, sentence, sqlstate, status, code] of RAISED) {
      state = fresh(); state[key] = refusal(400, sqlstate, sentence);
      const reply = await send(body);
      named(reply, status, code, `the database saying "${sentence}"`);
      assert.equal(reply.text.includes(sentence), false, `the reply repeats the database: ${reply.text}`);
    }
    // What nobody has a name for: a refusal with a state is "not recorded", and one without is "nobody can say".
    for (const [key, body] of [['audience', AUDIENCE], ['language', LANGUAGE], ['tags', TAGS], ['certificate', CERTIFICATE], ['appeal', APPEAL]]) {
      state = fresh(); state[key] = refusal(400, '23514', DATABASE_SENTENCE); seen.logs = '';
      named(await send(body), 422, 'refused', `${key} refused in words nobody has a name for`);
      // The sentence is in the log, for whoever looks after the site.
      assert.equal(seen.logs.includes(`was refused: ${DATABASE_SENTENCE}`), true, `nothing was logged when ${key} was refused`);
      state = fresh(); state[key] = refusal(403, '42501', DATABASE_SENTENCE);
      named(await send(body), 403, 'notYours', `${key} refused by a grant or a policy`);
      state = fresh(); state[key] = refusal(401, 'PGRST301', 'JWT expired');
      named(await send(body), 401, 'signedOut', `${key} with a session that ran out`);
      state = fresh(); state[key] = 'gateway';
      named(await send(body), 502, 'unsure', `${key} answered by a gateway`);
      // Answered, and not with what was done.
      state = fresh(); state[key] = 'empty';
      named(await send(body), 502, 'unsure', `${key} answered with nothing`);
      state = fresh(); state[key] = { synthetic: true };
      named(await send(body), 502, 'unsure', `${key} answered with something else`);
    }
    // A certificate saved as something other than what was asked is not something anybody has a sentence for.
    state = fresh(); state.certificate = { enabled: false, templateVersion: null, changed: true };
    named(await send(CERTIFICATE), 502, 'unsure', 'a certificate saved as the opposite');
    state = fresh(); state.tags = 0;
    named(await send(TAGS), 502, 'unsure', 'subjects filed under none');
    console.log(`Teach settings route, refused: 16 requests the page refuses itself with nobody asked; a certificate on a version that is submitted, approved, published or retired is "locked" with nothing sent, on no version "gone", and with the version unread "refused"; ${RAISED.length} sentences the database, a trigger and an index can raise, each by name with none of its words in the reply; and for each of the five a refusal nobody named, a grant, a session that ran out, a gateway, and an answer that does not say what was done.`);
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
      const sent = []; tab.on('request', (r) => { if (r.method() === 'POST' && r.url().endsWith('/api/teach/settings')) sent.push(r.postDataJSON()); });
      // Nothing in the browser talks to the database itself.
      const direct = []; tab.on('request', (r) => { if (r.url().includes('/rest/v1/') || r.url().includes('/auth/v1/')) direct.push(r.url()); });
      await tab.goto(`${origin}${PAGE}`, { waitUntil: 'networkidle' });
      return { context, tab, errors, sent, direct };
    };
    // For a person to look at, when asked: TEACH_COURSE_SHOTS names a directory.
    const shots = process.env.TEACH_COURSE_SHOTS;
    const shoot = async (tab, name) => { if (shots) await tab.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); };
    // Nothing in the translated part of the page is wider than the page. A word too long for its box sticks out of
    // it without making the box, or always the page, any wider, so every run of text is measured as well as the
    // page; what sticks out is named, so the failure says where to look. A field is a box of its own and is
    // measured too. The part still written in English is another unit's, and is not measured here.
    const fits = async (tab, what) => {
      const { scroll, width, out, wide } = await tab.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const english = document.querySelector('[data-tcrs-english]');
        const mine = (node) => !english || !english.contains(node);
        const found = []; const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); const range = document.createRange();
        for (let node = walker.nextNode(); node && found.length < 6; node = walker.nextNode()) {
          if (!node.textContent.trim() || !mine(node)) continue;
          // What a list shows of itself when it is closed is the browser's to cut short.
          if (node.parentElement.tagName === 'OPTION') continue;
          range.selectNodeContents(node);
          for (const box of range.getClientRects()) {
            if (box.width > 0 && (box.right > limit + 1 || box.left < -1)) { found.push(`${node.parentElement.tagName.toLowerCase()}.${String(node.parentElement.className)} "${node.textContent.trim().slice(0, 40)}" ${Math.round(box.left)}..${Math.round(box.right)}`); break; }
          }
        }
        for (const field of document.querySelectorAll('main input, main textarea, main button, main select')) {
          if (!mine(field)) continue;
          const box = field.getBoundingClientRect();
          if (box.width > 0 && (box.right > limit + 1 || box.left < -1)) found.push(`${field.tagName.toLowerCase()} ${Math.round(box.left)}..${Math.round(box.right)}`);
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
      return wide;
    };
    const card = (tab, name) => tab.locator(`[data-tcrs-card="${name}"]`).first();
    const answered = (tab) => tab.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/api/teach/settings'));
    const long = (s) => {
      s.course.title = `Synthetic ${'courseTitleWithNoPlaceToBreak'.repeat(4)}`;
      s.subjects[0].name = `Synthetic ${'subjectWithNoPlaceToBreak'.repeat(4)}`;
      s.languages[2].english_name = `Synthetic ${'languageWithNoPlaceToBreak'.repeat(3)}`;
      s.decisions[0].rationale = `Synthetic ${'rationaleWithNoPlaceToBreak'.repeat(6)}`;
      s.policy[DRAFT] = { certificate_enabled: true, certificate_template_version: 'd'.repeat(80) };
      s.filed[DRAFT] = ['arabic', 'quran'];
    };

    // The page at a phone's width, in Arabic and in English, with a title, a subject, a language, a design and a
    // reviewer's words that have no place to break; then with the appeal open and a refusal under each form.
    for (const code of ['ar', 'en']) {
      state = fresh(); long(state);
      const { context, tab, errors, sent, direct } = await visit(code, 320);
      await fits(tab, `the page in ${code} at 320`);
      await shoot(tab, `page-${code}-320`);
      assert.equal(await tab.locator('main [data-tcrs="course"]').getAttribute('dir'), null, 'a page in its reader’s language marks no direction of its own');
      assert.equal(await tab.evaluate(() => document.documentElement.dir), code === 'ar' ? 'rtl' : 'ltr');
      assert.equal(await tab.locator('[data-tcrs-english]').evaluate((e) => getComputedStyle(e).direction), 'ltr', 'the English part is laid out as the page around it');
      // Each form refused by its own check, all at once: nothing is sent, and what is said fits.
      for (const code of ['arabic', 'quran']) await card(tab, 'subjects').locator(`input[value="${code}"]`).uncheck();
      await card(tab, 'subjects').locator('[data-tcrs-save]').click();
      await card(tab, 'subjects').locator('[role="alert"][data-tcrs-refusal="subjects"]').waitFor();
      await card(tab, 'certificate').locator('input[dir="auto"]').fill('');
      await card(tab, 'certificate').locator('[data-tcrs-save]').click();
      await card(tab, 'certificate').locator('[role="alert"][data-tcrs-refusal="design"]').waitFor();
      await card(tab, 'appeal').locator('[data-tcrs-open]').click();
      await card(tab, 'appeal').locator('textarea').waitFor();
      await card(tab, 'appeal').locator('[data-tcrs-save]').click();
      await card(tab, 'appeal').locator('[role="alert"][data-tcrs-refusal="reason"]').waitFor();
      await card(tab, 'appeal').locator('textarea').fill(`Synthetic ${'appealWithNoPlaceToBreak'.repeat(8)}`);
      await fits(tab, `the page in ${code} at 320 with three refusals and the appeal open`);
      await shoot(tab, `refused-${code}-320`);
      assert.deepEqual(sent, [], 'something refused by the page’s own check was sent');
      assert.deepEqual(direct, [], 'the browser talked to the database itself');
      assert.deepEqual(errors, []);
      await context.close();
    }
    for (const width of [768, 1280]) {
      state = fresh(); long(state);
      const { context, tab, errors } = await visit('ar', width);
      await fits(tab, `the page in ar at ${width}`);
      await shoot(tab, `page-ar-${width}`);
      assert.deepEqual(errors, []);
      await context.close();
    }

    // What each form does, in Arabic: what is sent, what is said, and what the page shows afterwards.
    {
      state = fresh(); calls.length = 0;
      const { context, tab, errors, sent, direct } = await visit('ar', 390);
      const says = async (name, kind, value, sentence) => {
        const said = card(tab, name).locator(kind === 'done' ? `[role="status"][data-tcrs-done="${value}"]` : `[role="alert"][data-tcrs-refusal="${value}"]`);
        await said.waitFor();
        assert.equal(await said.textContent(), sentence);
      };

      // Who it is for. Nothing changed: nothing to save. Adults cannot have a child's ages, so the tick goes with the choice.
      const audience = card(tab, 'audience'); const saveAudience = audience.locator('[data-tcrs-save]');
      assert.equal(await saveAudience.isDisabled(), true);
      await audience.locator('input[value="adult"]').check();
      assert.deepEqual(await audience.locator('input[type="checkbox"]').evaluateAll((boxes) => boxes.map((b) => `${b.value}:${b.checked}`)), ['18+:false']);
      await audience.locator('[data-tcrs-all-ages]').waitFor();
      let reply = answered(tab); await saveAudience.click(); await reply;
      await says('audience', 'done', 'audience', 'حُفظ. هذا ما يراه المتعلّمون حين يصلون إلى الدورة.');
      assert.deepEqual(sent, [{ action: 'audience', courseId: COURSE, audience: 'adult', ageBands: [] }]);
      // The page is read again, so what was saved is what it opens with, and there is nothing to save.
      await tab.waitForFunction(() => document.querySelector('[data-tcrs-card="audience"] [data-tcrs-save]').disabled);
      // Changing the answer takes the sentence about the last one away.
      await audience.locator('input[value="18+"]').check();
      assert.equal(await audience.locator('[data-tcrs-done]').count(), 0);

      // Asked three times while the database works: one request.
      state.delay = 700; sent.length = 0; calls.length = 0;
      await saveAudience.evaluate((b) => { b.click(); b.click(); });
      await audience.getByRole('button', { name: 'جارٍ الحفظ…', exact: true }).waitFor();
      await saveAudience.click({ force: true });
      assert.equal(await saveAudience.isDisabled(), true);
      assert.equal(await audience.locator('input[value="child"]').isDisabled(), true, 'the answer can be changed while it is being saved');
      await says('audience', 'done', 'audience', 'حُفظ. هذا ما يراه المتعلّمون حين يصلون إلى الدورة.');
      assert.deepEqual(sent, [{ action: 'audience', courseId: COURSE, audience: 'adult', ageBands: ['18+'] }], 'asking three times sent more than one request');
      assert.equal(asked('set_course_audience').length, 1);
      state.delay = 0;

      // Refused by the database, by name, in Arabic; then nobody can say; then no connection at all.
      await audience.locator('input[value="both"]').check();
      state.audience = refusal(403, '42501', 'only the author, the platform admin or a governance admin may change who a course is for');
      reply = answered(tab); await saveAudience.click(); await reply;
      await says('audience', 'refusal', 'notYours', 'لا يستطيع فعل ذلك إلا مؤلف هذه الدورة. لم يتغيّر شيء.');
      assert.equal(await saveAudience.isEnabled(), true, 'a refusal leaves nothing to press');
      state.audience = 'gateway';
      reply = answered(tab); await saveAudience.click(); await reply;
      await says('audience', 'refusal', 'unsure', 'لا أحد يستطيع أن يقول هل حُفظ ذلك. حمّل الصفحة من جديد وانظر ما تعرضه قبل أن تفعله مرة ثانية.');
      await context.setOffline(true);
      await saveAudience.click();
      await says('audience', 'refusal', 'unsure', 'لا أحد يستطيع أن يقول هل حُفظ ذلك. حمّل الصفحة من جديد وانظر ما تعرضه قبل أن تفعله مرة ثانية.');
      assert.equal(await saveAudience.isEnabled(), true, 'the button stays busy for good when the request cannot be made');
      await context.setOffline(false);
      assert.equal(await audience.locator('input[value="both"]').isChecked(), true, 'what was chosen was lost');
      // Signed out while the page was open.
      await context.route('**/api/teach/settings', (r) => r.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ ok: false, code: 'signedOut', message: 'Sign in first.' }) }), { times: 1 });
      await saveAudience.click();
      await says('audience', 'refusal', 'signedOut', 'سجّل الدخول من جديد أولًا.');
      // A reply that names nothing this page knows is not printed: nobody can say.
      await context.route('**/api/teach/settings', (r) => r.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ ok: false, code: 'synthetic_code', message: DATABASE_SENTENCE }) }), { times: 1 });
      await saveAudience.click();
      await says('audience', 'refusal', 'unsure', 'لا أحد يستطيع أن يقول هل حُفظ ذلك. حمّل الصفحة من جديد وانظر ما تعرضه قبل أن تفعله مرة ثانية.');
      assert.equal((await tab.locator('main').textContent()).includes('SYNTHETIC-DATABASE'), false, 'the page printed what a reply said');
      state.audience = 'ok';

      // The language: a script read from right to left is said to be as soon as it is chosen.
      const language = card(tab, 'language'); sent.length = 0;
      assert.equal(await language.locator('[data-tcrs-save]').isDisabled(), true);
      await language.locator('select').selectOption('ar');
      await language.locator('[data-tcrs-rtl]').waitFor();
      reply = answered(tab); await language.locator('[data-tcrs-save]').click(); await reply;
      await says('language', 'done', 'language', 'حُفظ. هذا ما يقرؤه المتعلّم قبل أن يفتح الدورة.');
      assert.deepEqual(sent, [{ action: 'language', courseId: COURSE, languageCode: 'ar' }]);
      await language.locator('select').selectOption('sw');
      assert.equal(await language.locator('[data-tcrs-rtl]').count(), 0);
      state.language = refusal(400, '22023', 'language:not_available');
      reply = answered(tab); await language.locator('[data-tcrs-save]').click(); await reply;
      await says('language', 'refusal', 'language', 'اختر لغة من القائمة. إن كانت التي اخترتها قد زالت منها فحمّل الصفحة من جديد.');

      // The subjects: with none ticked the button still answers, and says why not, with nothing sent.
      const subjects = card(tab, 'subjects'); sent.length = 0;
      await subjects.locator('input[value="quran"]').uncheck();
      await subjects.locator('[data-tcrs-save]').click();
      await says('subjects', 'refusal', 'subjects', 'اختر مادة واحدة على الأقل، وإلا لن يُعثر على الدورة أبدًا.');
      assert.deepEqual(sent, []);
      await subjects.locator('input[value="quran.tajweed"]').check();
      await subjects.locator('input[value="arabic"]').check();
      reply = answered(tab); await subjects.locator('[data-tcrs-save]').click(); await reply;
      await says('subjects', 'done', 'subjects', 'حُفظ. المواد المصنَّف تحتها: 2');
      assert.deepEqual(sent, [{ action: 'subjects', versionId: DRAFT, codes: ['quran.tajweed', 'arabic'] }]);
      // The version stopped being a draft while the page was open.
      await subjects.locator('input[value="quran"]').check();
      state.tags = refusal(403, '42501', `cannot modify subject mapping of course version ${DRAFT}, which is submitted and therefore locked (D5)`);
      reply = answered(tab); await subjects.locator('[data-tcrs-save]').click(); await reply;
      await says('subjects', 'refusal', 'locked', 'ذلك الإصدار لم يعد يمكن تغييره هنا، لأنه لم يعد مسودة. لم يتغيّر شيء. حمّل الصفحة من جديد لترى أين وصل.');

      // What finishing means: a certificate needs the name of its design before anybody is asked.
      const certificate = card(tab, 'certificate'); sent.length = 0;
      assert.equal(await certificate.locator('input[dir="auto"]').count(), 0);
      await certificate.locator('input[type="checkbox"]').check();
      await certificate.locator('[data-tcrs-save]').click();
      await says('certificate', 'refusal', 'design', 'سمِّ التصميم الذي تُطبع عليه الشهادة، بما لا يزيد على 80 حرفًا.');
      assert.deepEqual(sent, []);
      await certificate.locator('input[dir="auto"]').fill('  تصميم اصطناعي 1  ');
      reply = answered(tab); await certificate.locator('[data-tcrs-save]').click(); await reply;
      await says('certificate', 'done', 'certOn', 'حُفظ. يمكن منح شهادة للمتعلّمين الذين يتمّون هذا الإصدار.');
      assert.deepEqual(sent, [{ action: 'certificate', versionId: DRAFT, enabled: true, design: 'تصميم اصطناعي 1' }]);
      assert.equal(await certificate.locator('input[dir="auto"]').inputValue(), 'تصميم اصطناعي 1', 'the field does not show what was saved');
      await tab.waitForFunction(() => document.querySelector('[data-tcrs-card="certificate"] [data-tcrs-save]').disabled);
      // Somebody already holds one: it cannot be switched off, and the page says why.
      await certificate.locator('input[type="checkbox"]').uncheck();
      state.certificate = refusal(400, '23514', '1 learner is already holding a certificate from this version; turning it off would withdraw what they were given');
      reply = answered(tab); await certificate.locator('[data-tcrs-save]').click(); await reply;
      await says('certificate', 'refusal', 'held', 'هناك من يحمل شهادة من هذا الإصدار، فلا يمكنه أن يكفّ عن الوعد بها. لم يتغيّر شيء.');
      state.certificate = 'ok';
      reply = answered(tab); await certificate.locator('[data-tcrs-save]').click(); await reply;
      await says('certificate', 'done', 'certOff', 'حُفظ. هذا الإصدار لم يعد يعد بشهادة.');

      // The appeal: opened, closed again with nothing sent, refused empty with nothing sent, refused by the index, then filed.
      const appeal = card(tab, 'appeal'); sent.length = 0;
      await appeal.locator('[data-tcrs-open]').click();
      assert.equal(await appeal.locator('h3').textContent(), 'التظلّم من الرفض');
      assert.equal(await appeal.locator('label').textContent(), 'مِمَّ تتظلّم؟');
      assert.equal(await appeal.locator('textarea').getAttribute('placeholder'), 'الاستشهاد في الحاشية الثانية؛ والصياغة مطابقة لطبعة المدينة');
      assert.equal(await appeal.locator('textarea').getAttribute('maxlength'), '2000');
      await appeal.getByRole('button', { name: 'إلغاء', exact: true }).click();
      await appeal.locator('[data-tcrs-open]').click();
      await appeal.locator('textarea').fill('   ');
      await appeal.locator('[data-tcrs-save]').click();
      await says('appeal', 'refusal', 'reason', 'قل مِمَّ تتظلّم، بما لا يزيد على 2,000 حرفًا.');
      assert.deepEqual(sent, []);
      await appeal.locator('textarea').fill('تظلّم اصطناعي: الاستشهاد في الحاشية الثانية.');
      state.appeal = refusal(409, '23505', 'duplicate key value violates unique constraint "ga_one_open_per_appellant"');
      reply = answered(tab); await appeal.locator('[data-tcrs-save]').click(); await reply;
      await says('appeal', 'refusal', 'appealed', 'هناك تظلّم مفتوح على هذا القرار من قبل.');
      assert.equal(await appeal.locator('textarea').inputValue(), 'تظلّم اصطناعي: الاستشهاد في الحاشية الثانية.', 'what was typed was lost');
      state.appeal = 'ok'; state.delay = 700; sent.length = 0; calls.length = 0;
      await appeal.locator('[data-tcrs-save]').evaluate((b) => { b.click(); b.click(); });
      // Filed: the page is read again, and the rejection now says an appeal is waiting, with no button.
      await tab.locator(`[data-tcrs-rejection="${id(301)}"] [data-tcrs-appealed]`).waitFor();
      assert.deepEqual(sent, [{ action: 'appeal', decisionId: id(301), reason: 'تظلّم اصطناعي: الاستشهاد في الحاشية الثانية.' }], 'asking twice filed two appeals');
      assert.equal(asked('appeal_review_decision').length, 1);
      assert.equal(await tab.locator('[data-tcrs-appealed]').count(), 2);
      assert.equal(await tab.locator('[data-tcrs-open]').count(), 0);
      state.delay = 0;

      // Nothing any of that said was in Latin letters, but for what was typed and the database's own names.
      const text = await tab.locator('main').evaluate((main) => { const copy = main.cloneNode(true); for (const e of copy.querySelectorAll('[data-tcrs-english], bdi, h1, option, code, [dir="auto"]')) e.remove(); return copy.textContent; });
      assert.deepEqual(text.match(/[A-Za-z]{2,}/g) ?? [], [], 'the page in Arabic says something in Latin letters after all that');
      assert.deepEqual(direct, [], 'the browser talked to the database itself');
      assert.deepEqual(errors, []);
      await shoot(tab, 'after-ar-390');
      await context.close();
    }

    // Persian: what is said after a save is in Persian digits, and what is sent is not.
    {
      state = fresh();
      const { context, tab, errors, sent } = await visit('fa', 390);
      const subjects = card(tab, 'subjects');
      await subjects.locator('input[value="arabic"]').check();
      await subjects.locator('input[value="quran.tajweed"]').check();
      const reply = answered(tab); await subjects.locator('[data-tcrs-save]').click(); await reply;
      const said = subjects.locator('[role="status"][data-tcrs-done="subjects"]'); await said.waitFor();
      assert.match(await said.textContent(), /۳$/);
      assert.deepEqual(sent, [{ action: 'subjects', versionId: DRAFT, codes: ['quran', 'arabic', 'quran.tajweed'] }]);
      const certificate = card(tab, 'certificate');
      await certificate.locator('input[type="checkbox"]').check();
      await certificate.locator('[data-tcrs-save]').click();
      const refused = certificate.locator('[role="alert"][data-tcrs-refusal="design"]'); await refused.waitFor();
      assert.match(await refused.textContent(), /۸۰/);
      assert.equal(await certificate.locator('input[dir="auto"]').getAttribute('maxlength'), '80');
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log('Teach course in a browser: nothing in the translated part outside a window of 320 in Arabic or English with a title, a subject, a language, a design and a reviewer’s words that cannot break, nor with three refusals and the appeal open, nor at 768 or 1280; each of the five forms sends what was chosen once however often it is pressed, says what was done or the refusal by name in Arabic, keeps what was typed when refused, and opens with what was saved once the page is read again; an appeal filed leaves no button; Persian digits in what is said and not in what is sent; the browser never talks to the database itself.');
  } else {
    console.log('Teach course in a browser: SKIPPED (RESPONSIVE_PLAYWRIGHT and RESPONSIVE_CHROME are not set).');
  }
  console.log('Teach course HTTP smoke passed. Not real Auth, RLS or the database’s own rules; every course, version, subject, reviewer, rejection and answer in it is invented, and no speaker of any language but English has read a sentence of it.');
} catch (e) { console.error(seen.logs.slice(-4000)); throw e; }
finally {
  if (browser) await browser.close();
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
