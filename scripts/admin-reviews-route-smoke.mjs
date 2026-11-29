// The real Next /admin/reviews page and its route, /api/admin/reviews,
// against an entirely synthetic loopback Auth/REST API. This is not evidence
// about hosted Supabase, RLS, the trigger `validate_review_assignment()` or
// the index that keeps one live review to a reviewer: the stand-in answers
// whatever it is asked, and no review was assigned to anybody. What the
// database does is `supabase/tests/`; what its refusals are called, from the
// sentences the migrations really have, is `web/src/lib/review-assign.test.ts`.
//
// What it does show (written 2026-11-29, when the page was put into the
// reader's language): the page in English and in Arabic, and in English in a
// marked frame for a language held for review; that a course's title and a
// reviewer's name keep their own direction; that counts are in the reader's
// digits; that each list which could not be read is said to be unread rather
// than thrown or shown as empty; who has each version open; that the two
// panels still in English are marked as English; and what the route answers
// by name, with none of the database's words, asking the database nothing it
// can refuse for itself. The expected sentences are typed here rather than
// imported, so this fails if a catalogue changes without anybody looking at
// the page.
//
// No browser is opened: the form was never opened and its button never
// pressed. What the form makes of a reply is `assignOutcomeOf()` in the unit
// tests.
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
// Two submitted versions, two set aside that are not submitted, two reviewers, one subject.
const V1 = uuid(1); const V2 = uuid(2); const V3 = uuid(3); const V4 = uuid(4);
const P1 = uuid(11); const P2 = uuid(12); const GONE = uuid(13);
const SUBJECT = uuid(21); const NEW = uuid(31);
const versions = () => [
  { id: V1, version_number: 3, created_by: 'u-1', courses: { title: 'أحكام التجويد', slug: 'ahkam-tajwid' } },
  // A course that could not be read: no title, no address.
  { id: V2, version_number: 1, created_by: 'u-2', courses: null },
];
const reviewers = () => [
  { id: P1, user_id: 'u-11', reviewer_status: 'active', user_profiles: { display_name: 'يوسف <b>القارئ</b>' } },
  { id: P2, user_id: 'u-12', reviewer_status: 'active', user_profiles: null },
];
const awaiting = () => [
  { courseVersionId: V3, versionNumber: 2, courseTitle: 'Fiqh of fasting', courseSlug: 'fiqh-of-fasting', versionStatus: 'published', approvalsStanding: 0, approvalsSetAside: 1, approvalsRequired: 1, openRequirements: 2, openReviews: 0, decisionsAgainst: 1, setAsideAt: '2026-11-28T10:00:00Z' },
  { courseVersionId: V4, versionNumber: 5, courseTitle: '', courseSlug: '', versionStatus: 'approved', approvalsStanding: 1, approvalsSetAside: 1, approvalsRequired: 2, openRequirements: 0, openReviews: 0, decisionsAgainst: 1, setAsideAt: '2026-11-28T11:00:00Z' },
  // Submitted as well: it is in the list below, with its own form.
  { courseVersionId: V1, versionNumber: 3, courseTitle: 'أحكام التجويد', courseSlug: 'ahkam-tajwid', versionStatus: 'submitted', approvalsStanding: 0, approvalsSetAside: 1, approvalsRequired: 1, openRequirements: 0, openReviews: 0, decisionsAgainst: 0, setAsideAt: '2026-11-28T12:00:00Z' },
];
const open = () => [
  { course_version_id: V1, reviewer_profile_id: P1, review_scope: 'scholarly', assignment_status: 'offered' },
  { course_version_id: V1, reviewer_profile_id: P2, review_scope: 'technical', assignment_status: 'in_progress' },
  // Somebody who is no longer in the list of verified reviewers still has it open.
  { course_version_id: V3, reviewer_profile_id: GONE, review_scope: 'scholarly', assignment_status: 'accepted' },
];

const state = { staff: true, versions: versions(), reviewers: reviewers(), awaiting: awaiting(), open: open(), needs: 'ok', insert: 'ok' };
// What the database says to an insert it refuses: PostgreSQL's words and the trigger's, as 20261281167000 wrote them.
const REFUSALS = {
  author: [403, { code: '42501', message: `the author of course version ${V1} may not be assigned as its scholarly reviewer` }],
  notActive: [403, { code: '42501', message: `reviewer ${P1} is not an active reviewer (the register holds them as suspended); a review is given to somebody verified and active` }],
  notAuthorised: [403, { code: '42501', message: `reviewer ${P1} holds no active scholarly authorisation for subject ${SUBJECT}` }],
  conflict: [400, { code: '23514', message: `reviewer ${P1} has an unresolved conflict declaration against course version ${V1}` }],
  already: [409, { code: '23505', message: 'duplicate key value violates unique constraint "cra_one_live_per_reviewer"' }],
  goneVersion: [409, { code: '23503', message: 'insert or update on table "content_review_assignments" violates foreign key constraint "content_review_assignments_course_version_id_fkey"' }],
  goneReviewer: [409, { code: '23503', message: 'insert or update on table "content_review_assignments" violates foreign key constraint "content_review_assignments_reviewer_profile_id_fkey"' }],
  policy: [403, { code: '42501', message: 'new row violates row-level security policy for table "content_review_assignments"' }],
  expired: [401, { code: 'PGRST301', message: 'JWT expired' }],
  other: [400, { code: '23502', message: 'SYNTHETIC null value in column "assigned_by" violates not-null constraint' }],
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
  const list = (value) => (value === 'broken' ? broken() : send(value));
  if (path === '/rest/v1/rpc/is_privileged') return send(signedIn && state.staff);
  if (path === '/rest/v1/rpc/has_role') return send(false);
  if (path === '/rest/v1/course_versions') return list(state.versions);
  if (path === '/rest/v1/reviewer_profiles') return list(state.reviewers);
  if (path === '/rest/v1/rpc/versions_awaiting_re_review') return list(state.awaiting);
  if (path === '/rest/v1/subject_areas') return send([{ id: SUBJECT, code: 'tajwid', name: 'Tajwid' }]);
  if (path === '/rest/v1/content_review_requirements') {
    if (state.needs === 'broken') return broken();
    // The first version wrote down one subject, still open; the second wrote down none.
    return send(query.course_version_id === `eq.${V1}` ? [{ id: uuid(41), subject_area_id: SUBJECT, review_scope: 'scholarly', required_approval_count: 1, requirement_status: 'open', waived_by: null, waived_reason: null }] : []);
  }
  if (path === '/rest/v1/technical_review_checks') {
    return send(query.course_version_id === `eq.${V1}` ? [
      { id: uuid(51), check_type: 'media_plays', passed: true, evidence: null, performed_by: null, performed_at: '2026-11-27T09:00:00Z' },
      { id: uuid(52), check_type: 'links_resolve', passed: false, evidence: 'Lesson 4 links to a page that is gone', performed_by: null, performed_at: '2026-11-27T09:05:00Z' },
    ] : []);
  }
  if (path === '/rest/v1/content_review_assignments') {
    if (req.method === 'GET') return list(state.open);
    if (state.insert === 'gateway') { res.writeHead(502, { 'content-type': 'text/html' }); return res.end('<html>SYNTHETIC gateway</html>'); }
    // Written, and the row did not come back.
    if (state.insert === 'empty') { res.writeHead(201); return send([]); }
    if (state.insert !== 'ok') { const [status, error] = REFUSALS[state.insert]; res.writeHead(status); return send({ ...error, details: 'SYNTHETIC details', hint: null }); }
    res.writeHead(201); return send([{ id: NEW }]);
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
  const has = (html, sentences, label) => { for (const s of sentences) assert.ok(html.includes(s), `${label} lacks "${s}"\n${html.slice(0, 9000)}`); };
  const lacks = (html, sentences, label) => { for (const s of sentences) assert.ok(!html.includes(s), `${label} says "${s}"`); };
  const asked = (path, method = 'GET') => calls.filter((c) => c.path === path && c.method === method);
  const inserts = () => asked('/rest/v1/content_review_assignments', 'POST');

  // SMOKE_DUMP=<language> prints the page in that language before anything is checked.
  if (process.env.SMOKE_DUMP) { console.log(inner(await page('/admin/reviews', { cookie, 'accept-language': process.env.SMOKE_DUMP }))); calls.length = 0; }

  // English sentences that must not be on a page written in another language. The two panels are English and are
  // cut out before looking: `outside()` is the page without them.
  const ENGLISH = ['Administration', 'Assign reviews', 'Courses waiting', 'Submitted for review', 'Verified reviewers', 'Waiting for a fresh review', 'was suspended', 'Published, and', 'Approved, not', 'Approvals', 'Review requirements', 'Reviewers who', 'still published', 'not been moved', 'Reviews assigned', 'Nobody has', 'could not be read', 'Checks passed', 'The two panels', 'Reviewer register', 'Assign a reviewer', 'Unnamed reviewer', 'Scholarly', 'Technical', 'Version '];
  const outside = (html) => html.replace(/<div lang="en" dir="ltr"><div class="card">[\s\S]*?<\/details>/g, '</details>');
  const pageReads = () => asked('/rest/v1/course_versions').length + asked('/rest/v1/reviewer_profiles').length + asked('/rest/v1/rpc/versions_awaiting_re_review', 'POST').length + asked('/rest/v1/content_review_assignments').length;

  // Signed out: to sign-in, and the database is asked for none of the lists.
  let response = await request('/admin/reviews', { 'accept-language': 'en' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/sign-in?next=/admin/reviews');
  assert.equal(pageReads(), 0);
  // Signed in and not staff: sent away, and none of the lists is asked for.
  state.staff = false;
  response = await request('/admin/reviews', { cookie, 'accept-language': 'en' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/');
  assert.equal(pageReads(), 0);
  state.staff = true;

  let full = await page('/admin/reviews', { cookie, 'accept-language': 'en' });
  let en = inner(full);
  has(en, [
    '<div class="container section pcon-page rasg-page">', '<p class="eyebrow"><a href="/admin">Administration</a></p>', '<h1>Assign reviews</h1>',
    '<p class="lede">Courses waiting for a reviewer. Assigning one is a decision for staff: a reviewer cannot take a course for themselves, and a teacher cannot choose who reviews theirs.</p>',
    '<p class="muted panel-facts" data-rasg-counts="true"><span>Submitted for review: 2</span><span>Verified reviewers: 2</span></p>',
    // Above: what was set aside and is not submitted, so has nowhere else to be assigned from.
    '<section data-rereview="list"><h2 class="rasg-head">Waiting for a fresh review: 3</h2><p class="muted">A reviewer who approved these was suspended afterwards, so that approval was set aside and no longer counts. Each needs a review by another verified reviewer. A course already published stays published meanwhile; taking it down is your decision, and no review does it.</p>',
    '<section class="card pcon-panel" data-rereview-version="published"><h3 dir="auto">Fiqh of fasting</h3><p class="muted panel-facts"><span>Version 2</span><strong>Published, and still published</strong><span dir="ltr">/fiqh-of-fasting</span></p>',
    '<ul class="muted rasg-list" data-rereview-facts="true"><li>Approvals set aside because the reviewer was suspended: 1</li><li>Approvals that still stand: 0. Needed: 1</li><li>Review requirements open again, each needing a reviewer who may review its subject: 2</li><li data-rereview-against="true"><strong>Reviewers who have returned or rejected this version: 1</strong> It is still published: nothing takes it down but you.</li></ul>',
    // Somebody who is not among the verified reviewers has it open: counted, and with no name to give.
    '<div data-rasg-open-reviews="1"><p class="muted">Reviews assigned and still open: 1</p><ul class="muted rasg-list"><li class="panel-facts"><bdi>Unnamed reviewer</bdi><span>Scholarly</span></li></ul></div>',
    `<div class="pcon-fields"><div><button type="button" class="btn secondary" data-rasg-open="${V3}">Assign a reviewer</button></div></div>`,
    // No title and no address: said, and no empty link.
    '<section class="card pcon-panel" data-rereview-version="approved"><h3 dir="auto">A course whose title could not be read</h3><p class="muted panel-facts"><span>Version 5</span><strong>Approved, not published</strong></p>',
    '<li>Approvals that still stand: 1. Needed: 2</li><li data-rereview-against="true"><strong>Reviewers who have returned or rejected this version: 1</strong> It has not been moved.</li></ul><p class="muted" data-rasg-open-reviews="none">Nobody has a review of this version open.</p>',
    '<p class="muted" data-rereview="below">Of these, submitted versions marked in the list below: 1</p></section><h2 class="rasg-head">Submitted for review</h2>',
    // Below: the submitted versions. A title keeps its own direction, an address reads left to right.
    `<section class="card pcon-panel" data-rasg-version="${V1}"><h3 dir="auto">أحكام التجويد</h3><p class="muted panel-facts"><span>Version 3</span><strong data-rasg-open-requirements="true">Review requirements still open: 1</strong><span dir="ltr">/ahkam-tajwid</span></p>`,
    // The submitted version that was set aside carries its facts here, and nothing about being moved: nothing decided against it.
    '<ul class="muted rasg-list" data-rereview-facts="true"><li>Approvals set aside because the reviewer was suspended: 1</li><li>Approvals that still stand: 0. Needed: 1</li></ul><div data-rasg-open-reviews="2"><p class="muted">Reviews assigned and still open: 2</p>',
    // A name somebody typed is text, never markup, and is isolated from the words around it.
    '<li class="panel-facts"><bdi>يوسف &lt;b&gt;القارئ&lt;/b&gt;</bdi><span>Scholarly</span></li><li class="panel-facts"><bdi>Unnamed reviewer</bdi><span>Technical</span></li>',
    `<button type="button" class="btn secondary" data-rasg-open="${V1}">Assign a reviewer</button>`,
    // The two panels are marked as English. An English reader is not told that they are.
    '<details class="rasg-needs"><summary><span class="panel-facts"><span>What this version needs, and what has been checked</span><span>Checks passed: 1 of 2</span></span></summary><div lang="en" dir="ltr"><div class="card">',
    `<section class="card pcon-panel" data-rasg-version="${V2}"><h3 dir="auto">A course whose title could not be read</h3><p class="muted panel-facts"><span>Version 1</span></p><p class="muted" data-rasg-open-reviews="none">Nobody has a review of this version open.</p>`,
    // No check has been made of the second: the count of checks is not printed as nought of nought.
    '<details class="rasg-needs"><summary><span class="panel-facts"><span>What this version needs, and what has been checked</span></span></summary>',
    '<p class="muted pcon-foot"><a href="/admin/reviewers">Reviewer register</a></p>',
  ], 'English page');
  lacks(en, ['data-rasg-state=', 'data-rereview="unread"', 'data-rasg-open-reviews="unread"', 'data-rasg-needs="unread"', '<b>القارئ</b>', 'Untitled course', 'Checks passed: 0', 'The two panels below are in English', 'data-rasg-form', 'data-rasg-done', 'data-rasg-refusal', '<span dir="ltr">/</span>'], 'English page');
  assert.equal(en.split('data-rereview-version=').length - 1, 2);
  assert.equal(en.split('data-rasg-version=').length - 1, 2);
  assert.equal(en.split('data-rasg-open=').length - 1, 4, 'each version, above and below, has its own form');
  assert.match(htmlRoot(full), /lang="en"/);
  assert.ok(full.includes('<title>Assign reviews'), 'the tab is not named');
  // Who has a version open was asked once, for the four versions on the page and for the states the index keeps to one.
  const openAsked = asked('/rest/v1/content_review_assignments');
  assert.equal(openAsked.length, 1);
  assert.equal(openAsked[0].query.assignment_status, 'in.(offered,accepted,in_progress)');
  assert.deepEqual(openAsked[0].query.course_version_id.slice(4, -1).split(',').sort(), [V1, V2, V3, V4]);
  // The words the form is handed are in the page that was served, with the names it may show, and with nobody's user id.
  has(full, ['Nobody can say whether that was assigned. Load the page again and look at who has this version open before assigning it again.', 'That reviewer wrote this version, and nobody is the scholarly reviewer of their own course. Choose another reviewer.', 'Assigned. The reviewer finds it on their review page, and may accept it or decline it.', P1, P2], 'English page, what the form is handed');
  lacks(full, ['u-11', 'u-12', 'reviewer_status'], 'English page, what the form is handed');
  console.log('Page, English: signed out goes to sign-in and somebody who is not staff is sent away, with no list asked for; two lists, the set-aside versions above and the submitted below; facts and counts; who has each version open, asked once for all four; a title in its own direction, a name as text; the English panels marked; the form handed its words and no user id.');

  // Arabic: every sentence outside the two panels, and nothing English there.
  full = await page('/admin/reviews', { cookie, 'accept-language': 'ar' });
  const ar = inner(full);
  has(ar, [
    '<div class="container section pcon-page rasg-page">', '<p class="eyebrow"><a href="/admin">الإدارة</a></p>', '<h1>إسناد المراجعات</h1>',
    '<p class="lede">دورات تنتظر مراجعًا. إسناد المراجعة قرار يتخذه الطاقم: لا يستطيع المراجع أن يأخذ دورة لنفسه، ولا يستطيع المعلّم أن يختار من يراجع دورته.</p>',
    '<span>مقدَّمة للمراجعة: 2</span><span>المراجعون الموثَّقون: 2</span>',
    '<h2 class="rasg-head">تنتظر مراجعة جديدة: 3</h2><p class="muted">مراجع وافق على هذه الإصدارات ثم أُوقف بعد ذلك، فنُحّيت موافقته ولم تعد تُحتسب. يحتاج كل منها إلى مراجعة من مراجع موثَّق آخر. الدورة المنشورة من قبل تبقى منشورة في هذه الأثناء؛ وسحبها قرارك أنت، ولا تفعله أي مراجعة.</p>',
    '<h3 dir="auto">Fiqh of fasting</h3><p class="muted panel-facts"><span>الإصدار 2</span><strong>منشورة، وما زالت منشورة</strong><span dir="ltr">/fiqh-of-fasting</span></p>',
    '<li>موافقات نُحّيت لأن المراجع أُوقف: 1</li><li>موافقات ما زالت قائمة: 0. المطلوب: 1</li><li>متطلبات مراجعة فُتحت من جديد، وكل منها يحتاج إلى مراجع يحق له مراجعة مادته: 2</li><li data-rereview-against="true"><strong>مراجعون أعادوا هذا الإصدار أو رفضوه: 1</strong> ما زال منشورًا: لا يسحبه أحد سواك.</li>',
    '<p class="muted">مراجعات أُسندت وما زالت مفتوحة: 1</p><ul class="muted rasg-list"><li class="panel-facts"><bdi>مراجع بلا اسم</bdi><span>علمية</span></li></ul>',
    '<h3 dir="auto">دورة تعذّرت قراءة عنوانها</h3><p class="muted panel-facts"><span>الإصدار 5</span><strong>موافَق عليها، غير منشورة</strong></p>',
    '</strong> لم يُحرَّك من مكانه.</li></ul><p class="muted" data-rasg-open-reviews="none">لا أحد لديه مراجعة مفتوحة لهذا الإصدار.</p>',
    '<p class="muted" data-rereview="below">منها إصدارات مقدَّمة للمراجعة، معلَّمة في القائمة أدناه: 1</p></section><h2 class="rasg-head">مقدَّمة للمراجعة</h2>',
    '<span>الإصدار 3</span><strong data-rasg-open-requirements="true">متطلبات مراجعة ما زالت مفتوحة: 1</strong><span dir="ltr">/ahkam-tajwid</span>',
    '<bdi>يوسف &lt;b&gt;القارئ&lt;/b&gt;</bdi><span>علمية</span></li><li class="panel-facts"><bdi>مراجع بلا اسم</bdi><span>تقنية</span>',
    `<button type="button" class="btn secondary" data-rasg-open="${V1}">أسنِد إلى مراجع</button>`,
    '<span>ما تحتاج إليه هذه النسخة، وما جرى التحقق منه</span><span>الفحوص الناجحة: 1 من 2</span></span></summary><p class="muted">اللوحتان التاليتان بالإنجليزية في الوقت الحاضر.</p><div lang="en" dir="ltr"><div class="card">',
    '<p class="muted pcon-foot"><a href="/admin/reviewers">سجلّ المراجعين</a></p>',
  ], 'Arabic page');
  lacks(outside(ar), ENGLISH, 'Arabic page, outside the two English panels');
  // The panels themselves are still English, inside their mark and nowhere else.
  has(ar, ['What this version needs before it can publish', 'Checks on this version'], 'Arabic page, the two panels');
  assert.match(htmlRoot(full), /lang="ar"/); assert.match(htmlRoot(full), /dir="rtl"/);
  assert.ok(full.includes('<title>إسناد المراجعات'), 'the Arabic tab is not named');
  has(full, ['لا أحد يستطيع أن يقول هل أُسندت.'], 'Arabic page, what the form is handed');
  lacks(full, ['Nobody can say whether that was assigned', 'Choose a reviewer first.'], 'Arabic page, what the form is handed');

  // Persian: every count and every version number in the reader's digits.
  const fa = inner(await page('/admin/reviews', { cookie, 'accept-language': 'fa' }));
  has(fa, [
    '<h1>واگذاری بازبینی‌ها</h1>', '<span>فرستاده‌شده برای بازبینی: ۲</span><span>بازبین‌های تأییدشده: ۲</span>', '<h2 class="rasg-head">منتظر بازبینی تازه: ۳</h2>',
    '<span>نسخهٔ ۵</span>', '<li>تأییدهایی که هنوز پابرجاست: ۱. لازم: ۲</li>', '<p class="muted">بازبینی‌های واگذارشده که هنوز بازند: ۲</p>',
    '<strong data-rasg-open-requirements="true">الزام‌های بازبینی که هنوز بازند: ۱</strong>', '<span>بررسی‌های موفق: ۱ از ۲</span>',
    '<h3 dir="auto">دوره‌ای که عنوانش خوانده نشد</h3>', '<bdi>بازبین بی‌نام</bdi>',
  ], 'Persian page');
  lacks(outside(fa), ENGLISH, 'Persian page, outside the two English panels');
  assert.doesNotMatch(outside(fa).replace(/<[^>]*>/g, ' ').replace(/\/[a-z-]+/g, ''), /[0-9]/, 'a Latin digit is written on the Persian page');

  // A language held for review is shown the page in English, in a marked frame.
  const held = inner(await page('/admin/reviews', { cookie, 'accept-language': 'ha' }));
  has(held, ['<div class="container section pcon-page rasg-page" lang="en" dir="ltr">', '<h1>Assign reviews</h1>'], 'held-language page');
  // The whole page is English for this reader, so nothing sets the panels apart.
  lacks(held, ['The two panels below are in English'], 'held-language page');
  console.log('Page, other languages: Arabic says every sentence outside the two panels in Arabic and marks the panels as English; Persian writes every number in its own digits; a language held for review gets English in a marked frame.');

  // Nobody is verified: said once at the top with the way to the register, and no form anywhere.
  state.reviewers = [];
  const sw = inner(await page('/admin/reviews', { cookie, 'accept-language': 'sw' }));
  has(sw, [
    '<h1>Panga ukaguzi</h1>', '<span>Yaliyowasilishwa kwa ukaguzi: 2</span><span>Wakaguzi waliothibitishwa: 0</span>',
    '<div class="notice warn" data-rasg-state="nobody"><p>Bado hakuna mkaguzi aliyethibitishwa, kwa hiyo hakuna chochote hapa chini kinachoweza kupangwa. Mtu huomba mwenyewe, kwenye ukurasa wake wa ukaguzi, na hukaguliwa kwenye rejista ya wakaguzi; wafanyakazi hawawezi kumfanya mtu mwingine kuwa mkaguzi.</p><p><a href="/admin/reviewers">Rejista ya wakaguzi</a></p></div>',
    `data-rasg-version="${V1}"`,
  ], 'Swahili page, nobody verified');
  lacks(sw, ['data-rasg-open=', 'data-rasg-form', 'data-rasg-state="register-unread"'], 'Swahili page, nobody verified');
  lacks(outside(sw), ENGLISH, 'Swahili page, outside the two English panels');
  // Nothing submitted and nothing set aside: said, and the list above is not drawn.
  state.reviewers = reviewers(); state.versions = []; state.awaiting = []; state.open = [];
  const none = inner(await page('/admin/reviews', { cookie, 'accept-language': 'sw' }));
  has(none, ['<span>Yaliyowasilishwa kwa ukaguzi: 0</span>', '<p class="muted" data-rasg-state="none">Hakuna kilichowasilishwa kwa ukaguzi.</p>'], 'Swahili page, nothing waiting');
  lacks(none, ['data-rereview=', 'data-rasg-version=', 'data-rasg-state="unread"', 'data-rasg-state="nobody"'], 'Swahili page, nothing waiting');
  state.versions = versions(); state.awaiting = awaiting(); state.open = open();

  // Each list that could not be read says so, in the reader's language, and the rest of the page stands.
  state.versions = 'broken';
  let fr = inner(await page('/admin/reviews', { cookie, 'accept-language': 'fr' }));
  has(fr, [
    '<h1>Attribuer les relectures</h1>',
    '<div class="notice error" role="alert" data-rasg-state="unread">Les cours soumis à la relecture n’ont pas pu être lus pour l’instant. Rien n’a été modifié. Réessayez dans un instant.</div>',
    // The other lists were read: the versions set aside are still above, each with its form.
    '<section data-rereview="list">', `data-rasg-open="${V3}"`, '<span>Relecteurs vérifiés\u00a0: 2</span>',
  ], 'French page, submitted versions unread');
  // A count that could not be read is not printed, and unread is not "nothing was submitted".
  lacks(fr, ['Soumis à la relecture\u00a0: ', 'data-rasg-state="none"', 'data-rasg-version=', 'Rien n’a été soumis', 'SYNTHETIC'], 'French page, submitted versions unread');
  state.versions = versions();

  state.reviewers = 'broken';
  fr = inner(await page('/admin/reviews', { cookie, 'accept-language': 'fr' }));
  has(fr, ['<div class="notice error" role="alert" data-rasg-state="register-unread">Le registre n’a pas pu être lu pour l’instant. Rien n’a été modifié. Réessayez dans un instant.</div>', '<span>Soumis à la relecture\u00a0: 2</span>', `data-rasg-version="${V1}"`], 'French page, register unread');
  // Unread is not "nobody is verified", no count of reviewers is printed, and no form is offered with nobody to choose.
  lacks(fr, ['data-rasg-state="nobody"', 'Relecteurs vérifiés', 'Personne n’est encore relecteur', 'data-rasg-open=', 'SYNTHETIC'], 'French page, register unread');
  state.reviewers = reviewers();

  state.awaiting = 'broken';
  fr = inner(await page('/admin/reviews', { cookie, 'accept-language': 'fr' }));
  has(fr, ['<div class="notice error" role="alert" data-rereview="unread">Impossible de lire si un cours attend une nouvelle relecture. Rechargez la page avant de tenir la liste ci-dessous pour complète.</div>', `data-rasg-version="${V1}"`, `data-rasg-open="${V1}"`], 'French page, set-aside versions unread');
  lacks(fr, ['data-rereview="list"', 'data-rereview-facts', 'En attente d’une nouvelle relecture', 'SYNTHETIC'], 'French page, set-aside versions unread');
  state.awaiting = awaiting();

  state.open = 'broken';
  fr = inner(await page('/admin/reviews', { cookie, 'accept-language': 'fr' }));
  has(fr, ['<p class="muted" data-rasg-open-reviews="unread">Impossible de lire pour l’instant qui a une relecture ouverte pour cette version.</p>', `data-rasg-open="${V1}"`], 'French page, open reviews unread');
  assert.equal(fr.split('data-rasg-open-reviews="unread"').length - 1, 4, 'every version says its open reviews are unread');
  // Unread is not "nobody has it".
  lacks(fr, ['data-rasg-open-reviews="none"', 'Personne n’a de relecture ouverte', 'SYNTHETIC'], 'French page, open reviews unread');
  state.open = open();

  state.needs = 'broken';
  const tr = inner(await page('/admin/reviews', { cookie, 'accept-language': 'tr' }));
  has(tr, ['<h1>Değerlendirme ata</h1>', '<div class="notice error" role="alert" data-rasg-needs="unread">Bu sürümün değerlendirme şartları şu anda okunamadı. Sayfayı yeniden yükleyin.</div>', `data-rasg-version="${V2}"`, `data-rasg-open="${V2}"`], 'Turkish page, a version’s requirements unread');
  assert.equal(tr.split('data-rasg-needs="unread"').length - 1, 2);
  // No panel is drawn from what was not read, and no count of requirements is printed.
  lacks(tr, ['<details', 'data-rasg-open-requirements', 'What this version needs before it can publish', 'SYNTHETIC'], 'Turkish page, a version’s requirements unread');
  state.needs = 'ok';
  assert.ok(logs.includes('admin reviews: the submitted versions could not be read: SYNTHETIC failure'), 'the reason a list was unread is not in the log');
  console.log('Page states: nobody verified is said once, in Swahili, with the way to the register and no form; nothing submitted is said; the submitted versions, the register, the set-aside versions and who has a version open are each unread in French without the others falling, with no count printed for what was not read and none of the database’s words; a version whose requirements could not be read says so in Turkish and draws no panel.');

  // The route.
  const post = async (body, headers = { cookie }) => {
    const before = inserts().length;
    const res = await fetch(`${origin}/api/admin/reviews`, { method: 'POST', headers: { 'content-type': 'application/json', origin, ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(90000) });
    const text = await res.text();
    let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
    return { status: res.status, json, text, asked: inserts().length - before };
  };
  const good = { versionId: V1, reviewerProfileId: P1, scope: 'technical' };
  const DATABASE_WORDS = ['SYNTHETIC', 'may not be assigned', 'is not an active reviewer', 'holds no active', 'unresolved conflict', 'duplicate key', 'cra_one_live', 'foreign key', '_fkey', 'row-level security', 'JWT', P1, V1, SUBJECT];
  const named = (reply, status, code, label) => {
    assert.equal(reply.status, status, `${label}: ${reply.text}`);
    assert.equal(reply.json?.ok, false, label); assert.equal(reply.json?.code, code, label);
    assert.deepEqual(Object.keys(reply.json).sort(), ['code', 'message', 'ok'], label);
    for (const words of DATABASE_WORDS) assert.ok(!reply.text.includes(words), `${label}: the database’s words were sent on: ${reply.text}`);
  };

  let reply = await post(good, {});
  named(reply, 401, 'signedOut', 'signed out'); assert.equal(reply.asked, 0);
  state.staff = false;
  reply = await post(good);
  named(reply, 403, 'notYours', 'not staff'); assert.equal(reply.asked, 0);
  state.staff = true;

  // An assignment is one insert: an offer, of the kind that was asked for, by whoever is signed in.
  reply = await post(good);
  assert.equal(reply.status, 201, reply.text); assert.deepEqual(reply.json, { ok: true, assignmentId: NEW }); assert.equal(reply.asked, 1);
  assert.deepEqual(inserts().at(-1).payload, { course_version_id: V1, reviewer_profile_id: P1, review_scope: 'technical', assigned_by: user.id, assignment_status: 'offered' });
  assert.equal(inserts().at(-1).signedIn, true);
  reply = await post({ ...good, scope: 'scholarly' });
  assert.equal(reply.status, 201, reply.text);
  assert.equal(inserts().at(-1).payload.review_scope, 'scholarly');
  // Who assigned it is never taken from what was sent.
  reply = await post({ ...good, assignedBy: uuid(99), assigned_by: uuid(99), assignment_status: 'accepted' });
  assert.equal(reply.status, 201, reply.text);
  assert.deepEqual(inserts().at(-1).payload, { course_version_id: V1, reviewer_profile_id: P1, review_scope: 'technical', assigned_by: user.id, assignment_status: 'offered' });

  // What the route can refuse for itself, it does not ask about.
  for (const reviewerProfileId of [undefined, null, '']) {
    reply = await post({ ...good, reviewerProfileId });
    named(reply, 422, 'choose', 'no reviewer'); assert.equal(reply.asked, 0);
  }
  for (const [label, body] of [
    // Neither kind, or a third: until this unit each of these was taken to mean a scholarly review.
    ['no kind', { versionId: V1, reviewerProfileId: P1 }], ['an empty kind', { ...good, scope: '' }], ['a third kind', { ...good, scope: 'editorial' }], ['a kind in capitals', { ...good, scope: 'Scholarly' }],
    ['no version', { reviewerProfileId: P1, scope: 'technical' }], ['a version that is not an id', { ...good, versionId: 'v1' }], ['a reviewer that is not an id', { ...good, reviewerProfileId: 'somebody' }],
    ['not JSON', '{'],
  ]) {
    reply = await post(body);
    assert.equal(reply.status, 400, `${label}: ${reply.text}`); assert.equal(reply.json?.ok, false, label); assert.equal(reply.json?.code, 'refused', label);
    assert.equal(reply.asked, 0, `${label}: the database was asked`);
  }

  // What the database answers, by name and without its words.
  for (const [insert, status, code] of [
    ['author', 422, 'author'], ['notActive', 422, 'notActive'], ['notAuthorised', 422, 'notAuthorised'], ['conflict', 422, 'conflict'],
    ['already', 409, 'already'], ['goneVersion', 404, 'gone'], ['goneReviewer', 404, 'gone'], ['policy', 403, 'notYours'], ['expired', 401, 'signedOut'], ['other', 422, 'refused'],
    // Nobody knows: a gateway's page, and a row that was written and did not come back. Neither is called a refusal.
    ['gateway', 502, 'unsure'], ['empty', 502, 'unsure'],
  ]) {
    state.insert = insert;
    reply = await post(good);
    named(reply, status, code, `database: ${insert}`); assert.equal(reply.asked, 1, `${insert}: asked ${reply.asked} times`);
  }
  state.insert = 'ok';
  // What nobody named is in the log, in the database's words, for whoever runs the site.
  assert.ok(logs.includes('admin reviews: an assignment was refused: SYNTHETIC null value in column'), 'an unnamed refusal left nothing in the log');
  assert.ok(logs.includes('admin reviews: an assignment was sent and no row came back'), 'a row that did not come back left nothing in the log');
  console.log('Route: signed out and not staff refused by name with the database not asked; an assignment is one insert, an offer of the kind asked for by whoever is signed in, whatever else was sent; no reviewer, no kind, a third kind and a malformed request refused without asking; the trigger’s four refusals, the index, both foreign keys, the policy, an expired session and an unnamed refusal each answered by name with none of the database’s words or identifiers; a gateway’s page and a row that did not come back are "nobody can say", not a refusal.');

  console.log('Assign-reviews HTTP smoke passed. Not real Auth, RLS, the trigger or the index; no review was assigned, the form was never opened and no button was pressed in a browser, the two shared panels are still English, and no speaker has read the translations.');
} catch (e) { console.error(logs.slice(-4000)); throw e; }
finally {
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
