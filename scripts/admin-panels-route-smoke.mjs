// The real Next /admin/panels page against an entirely synthetic loopback
// Auth/REST API. This is not evidence about hosted Supabase, RLS, or what
// `panel_register()`, `open_panel()`, `add_panel_member()`,
// `remove_panel_member()`, `set_panel_status()`, `open_panel_case()` and
// `decide_panel_case()` do: the stand-in answers whatever it is asked, no
// panel sat, nobody was seated and nothing was decided.
//
// What it does show (written 2026-11-29, when the page was put into the
// reader's language): the page in English and in Arabic, and in English in a
// marked frame for a language held for review; that a panel's name, a
// person's name, a course's title and a recorded decision keep their own
// direction; that counts are in the reader's digits; that governance staff
// are handed none of the owner's controls; that a register which could not
// be read is said to be unread rather than thrown; that a word the database
// sends which the page does not know is not printed; and, with a browser,
// that every control fits at 320 pixels, that each refusal is said in the
// reader's language by its name, that what somebody typed stands on the
// page's side whichever way its letters run, that an answer nobody could read is not
// called a refusal, and what each control sends. The expected sentences are
// typed here rather than imported, so this fails if a catalogue changes
// without anybody looking at the page.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const user = { id: '0ca318e2-8b44-4a64-9b58-2af31ab941c7', aud: 'authenticated', role: 'authenticated', email: 'probe@example.invalid', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
const exp = Math.floor(Date.now() / 1000) + 3600;
const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: user.id, role: 'authenticated', exp })}.fake`;
const session = { access_token: token, refresh_token: 'fake-refresh', token_type: 'bearer', expires_in: 3600, expires_at: exp, user };
const cookie = `sb-127-auth-token=base64-${encode(session)}`;

const LONG = 'Synthetic0123456789012345678901234567890123456789012345';
const tally = (approve, reject, abstain) => ({ approve, reject, abstain, cast: approve + reject + abstain });
const register = () => ({
  panels: [
    {
      id: 'p1', name: 'مجلس الفقه', description: 'يبتّ في عرض الأحكام الخلافية.', status: 'active', quorum: 2, subject: 'الفقه', activeMembers: 3,
      members: [
        { id: 'm1', reviewerProfileId: 'r1', name: 'عائشة بنت أحمد', memberRole: 'chair', status: 'active', joinedAt: '2026-11-01T08:00:00Z', leftAt: null },
        { id: 'm2', reviewerProfileId: 'r2', name: `Scholar ${LONG}`, memberRole: 'member', status: 'active', joinedAt: '2026-11-02T08:00:00Z', leftAt: null },
        { id: 'm3', reviewerProfileId: 'r3', name: 'Yusuf', memberRole: 'member', status: 'active', joinedAt: '2026-11-03T08:00:00Z', leftAt: null },
        { id: 'm4', reviewerProfileId: 'r4', name: 'Left Member', memberRole: 'member', status: 'removed', joinedAt: '2026-10-01T08:00:00Z', leftAt: '2026-10-20T08:00:00Z' },
        // A seat and a way of leaving this page has no word for.
        { id: 'm5', reviewerProfileId: 'r5', name: 'Odd Member', memberRole: 'synthetic_seat', status: 'synthetic_left', joinedAt: '2026-10-02T08:00:00Z', leftAt: null },
      ],
      cases: [
        { id: 'c1', status: 'open', openedAt: '2026-11-20T08:00:00Z', closedAt: null, outcomeSummary: null, versionId: 'v9', versionNumber: 2, versionStatus: 'submitted', courseTitle: 'أحكام الطهارة', tally: tally(2, 1, 0) },
        { id: 'c2', status: 'deliberating', openedAt: '2026-11-19T08:00:00Z', closedAt: null, outcomeSummary: null, versionId: 'v8', versionNumber: 1, versionStatus: 'draft', courseTitle: `Reading fluently ${LONG}`, tally: tally(1, 0, 0) },
        { id: 'c3', status: 'approved', openedAt: '2026-11-10T08:00:00Z', closedAt: '2026-11-12T08:00:00Z', outcomeSummary: 'موافَق عليها بشرط تعديل الدرس الثالث.', versionId: 'v7', versionNumber: 4, versionStatus: 'published', courseTitle: 'Tajwid basics', tally: tally(2, 0, 1) },
        // A state of a case and of a version this page has no word for.
        { id: 'c4', status: 'synthetic_case', openedAt: '2026-11-01T08:00:00Z', closedAt: null, outcomeSummary: null, versionId: 'v6', versionNumber: 1, versionStatus: 'synthetic_version', courseTitle: 'Old course', tally: tally(0, 0, 0) },
      ],
    },
    {
      id: 'p2', name: `Tafsir board ${LONG}`, description: null, status: 'inactive', quorum: 3, subject: null, activeMembers: 1,
      members: [{ id: 'm6', reviewerProfileId: 'r1', name: 'عائشة بنت أحمد', memberRole: 'member', status: 'active', joinedAt: '2026-11-05T08:00:00Z', leftAt: null }],
      cases: [],
    },
    { id: 'p3', name: 'Closed board', description: null, status: 'dissolved', quorum: 2, subject: null, activeMembers: 0, members: [{ id: 'm7', reviewerProfileId: 'r2', name: 'Was Seated', memberRole: 'chair', status: 'stepped_down', joinedAt: '2026-09-01T08:00:00Z', leftAt: '2026-09-20T08:00:00Z' }], cases: [] },
    // Enough members and nothing waiting: it can be convened, and dissolved.
    {
      id: 'p4', name: 'Ready board', description: null, status: 'inactive', quorum: 1, subject: 'Hadith', activeMembers: 1,
      members: [{ id: 'm8', reviewerProfileId: 'r3', name: 'Yusuf', memberRole: 'chair', status: 'active', joinedAt: '2026-11-06T08:00:00Z', leftAt: null }],
      cases: [],
    },
  ],
  awaiting: [
    { versionId: 'v1', versionNumber: 3, versionStatus: 'draft', courseTitle: 'أحكام الصيام', hasOpenCase: false },
    { versionId: 'v9', versionNumber: 2, versionStatus: 'submitted', courseTitle: 'أحكام الطهارة', hasOpenCase: true },
    { versionId: 'v2', versionNumber: 1, versionStatus: 'approved', courseTitle: `Seerah ${LONG}`, hasOpenCase: false },
  ],
  candidates: [
    { reviewerProfileId: 'r1', name: 'عائشة بنت أحمد', appointed: true },
    { reviewerProfileId: 'r6', name: 'Dr Synthetic', appointed: true },
    { reviewerProfileId: 'r7', name: 'Not Appointed', appointed: false },
  ],
  counts: { panels: 4, convened: 1, openCases: 2 },
  panelRequired: false,
});
const EMPTY = { panels: [], awaiting: [], candidates: [], counts: { panels: 0, convened: 0, openCases: 0 }, panelRequired: true };
// The database's own words. None of these may reach a reader.
const DATABASE_WORDS = ['panel:', 'SYNTHETIC', 'synthetic_', 'stepped_down', 'deliberating', 'permission denied', 'governance.'];
const REFUSALS = {
  notAllowed: [403, { code: '42501', message: 'panel:not_allowed' }],
  signedOut: [403, { code: '42501', message: 'panel:not_signed_in' }],
  expired: [401, { code: 'PGRST301', message: 'JWT expired' }],
  name: [400, { code: '23514', message: 'panel:name_required' }],
  quorum: [400, { code: '23514', message: 'panel:quorum_invalid' }],
  gone: [404, { code: 'P0002', message: 'panel:not_found' }],
  subjectGone: [404, { code: 'P0002', message: 'panel:subject_not_found' }],
  dissolved: [400, { code: '23514', message: 'panel:dissolved' }],
  alreadySeated: [409, { code: '23505', message: 'panel:already_a_member' }],
  reason: [400, { code: '23514', message: 'panel:reason_required' }],
  notSeated: [400, { code: '23514', message: 'panel:not_a_member' }],
  belowQuorum: [400, { code: '23514', message: 'panel:below_quorum' }],
  notEnough: [400, { code: '23514', message: 'panel:not_enough_members', hint: 'SYNTHETIC 1 member(s) seated, 3 needed to convene' }],
  openCases: [400, { code: '23514', message: 'panel:open_cases' }],
  notConvened: [400, { code: '23514', message: 'panel:not_convened' }],
  published: [400, { code: '23514', message: 'panel:already_published' }],
  caseOpen: [409, { code: '23505', message: 'panel:case_open' }],
  decided: [400, { code: '23514', message: 'panel:already_decided' }],
  summary: [400, { code: '23514', message: 'panel:summary_required' }],
  quorumNotMet: [400, { code: '23514', message: 'panel:quorum_not_met' }],
  contradicts: [400, { code: '23514', message: 'panel:outcome_contradicts_votes' }],
  denied: [403, { code: '42501', message: 'SYNTHETIC permission denied for table scholarly_panels' }],
};
const WRITES = ['open_panel', 'add_panel_member', 'remove_panel_member', 'set_panel_status', 'open_panel_case', 'decide_panel_case'];

const state = {
  // What `panel_register()` answers: 'full', 'empty', 'broken' or 'notAllowed'.
  register: 'full', rows: register(),
  privileged: true, owner: true,
  // What `subject_areas` answers: 'ok' or 'broken'.
  subjects: 'ok',
  // What a write does: 'ok', a key of REFUSALS, or 'gateway'.
  write: 'ok',
};
const calls = [];
const fake = createServer(async (req, res) => {
  // The controls ask from the browser, from another origin.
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
  const path = new URL(req.url, 'http://localhost').pathname;
  const payload = body ? JSON.parse(body) : null;
  calls.push({ method: req.method, path, payload, signedIn });
  const send = (value) => res.end(JSON.stringify(value));
  const name = path.startsWith('/rest/v1/rpc/') ? path.slice('/rest/v1/rpc/'.length) : null;
  if (name === 'is_privileged') return send(signedIn && state.privileged);
  if (name === 'has_role') return send(signedIn && payload?.p_role_code === 'platform_admin' && state.owner);
  if (name === 'panel_register') {
    if (state.register === 'broken') { res.writeHead(500); return send({ code: 'XX000', message: 'SYNTHETIC failure', details: null, hint: null }); }
    if (state.register === 'notAllowed') { res.writeHead(403); return send({ code: '42501', message: 'panel:not_allowed', details: null, hint: null }); }
    return send(state.register === 'empty' ? EMPTY : state.rows);
  }
  if (name && WRITES.includes(name)) {
    if (state.write === 'gateway') { res.writeHead(502, { 'content-type': 'text/html' }); return res.end('<html>SYNTHETIC gateway</html>'); }
    if (state.write !== 'ok') { const [status, error] = REFUSALS[state.write]; res.writeHead(status); return send({ details: null, hint: null, ...error }); }
    const rows = state.rows;
    const panel = rows.panels.find((p) => p.id === payload?.p_panel_id);
    if (name === 'open_panel') {
      rows.panels.push({ id: `p${rows.panels.length + 1}`, name: payload.p_name, description: payload.p_description, status: 'inactive', quorum: payload.p_quorum_size, subject: payload.p_subject_area_id ? 'Tafsir' : null, activeMembers: 0, members: [], cases: [] });
      rows.counts.panels += 1;
    }
    if (name === 'add_panel_member') {
      const who = rows.candidates.find((c) => c.reviewerProfileId === payload.p_reviewer_profile_id);
      panel.members.push({ id: `n${panel.members.length}`, reviewerProfileId: who.reviewerProfileId, name: who.name, memberRole: payload.p_member_role, status: 'active', joinedAt: '2026-11-29T08:00:00Z', leftAt: null });
      panel.activeMembers += 1;
    }
    if (name === 'remove_panel_member') {
      for (const p of rows.panels) for (const m of p.members) if (m.id === payload.p_membership_id) { m.status = payload.p_status; p.activeMembers -= 1; }
    }
    if (name === 'set_panel_status') panel.status = payload.p_status;
    if (name === 'open_panel_case') {
      const version = rows.awaiting.find((v) => v.versionId === payload.p_version_id);
      version.hasOpenCase = true;
      panel.cases.unshift({ id: `k${panel.cases.length}`, status: 'open', openedAt: '2026-11-29T08:00:00Z', closedAt: null, outcomeSummary: null, versionId: version.versionId, versionNumber: version.versionNumber, versionStatus: version.versionStatus, courseTitle: version.courseTitle, tally: tally(0, 0, 0) });
    }
    if (name === 'decide_panel_case') {
      for (const p of rows.panels) for (const c of p.cases) if (c.id === payload.p_case_id) { c.status = payload.p_outcome; c.outcomeSummary = payload.p_summary; }
    }
    return send('00000000-0000-4000-8000-000000000001');
  }
  if (path === '/rest/v1/subject_areas') {
    if (state.subjects === 'broken') { res.writeHead(500); return send({ code: 'XX000', message: 'SYNTHETIC subjects failure', details: null, hint: null }); }
    return send([{ id: 's1', name: 'Fiqh' }, { id: 's2', name: 'التفسير' }]);
  }
  if (path === '/rest/v1/user_profiles') return send(signedIn ? [{ display_name: 'Synthetic owner', account_status: 'active', deleted_at: null, preferred_language: 'en', timezone: null }] : []);
  if (name === 'notification_badge') return send(0);
  if (name) return send(false);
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
let logs = ''; let browser;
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
  // The page itself: what is inside <main>, without the scripts Next adds.
  const inner = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<script[\s\S]*?<\/script>/g, '').replaceAll('&#x27;', '’').replaceAll('<!-- -->', '');
  const page = async (path, headers) => { const response = await request(path, headers); assert.equal(response.status, 200, `${path}\n${logs.slice(-2000)}`); return response.text(); };
  const has = (html, sentences, label) => { for (const s of sentences) assert.ok(html.includes(s), `${label} lacks "${s}"\n${process.env.SMOKE_DUMP ? html : html.slice(0, 3000)}`); };
  const lacks = (html, sentences, label) => { for (const s of sentences) assert.ok(!html.includes(s), `${label} says "${s}"`); };
  const count = (html, piece) => html.split(piece).length - 1;
  const asked = (name) => calls.filter((c) => c.path === `/rest/v1/rpc/${name}`);

  const ENGLISH = ['Scholarly panels', 'Administration', 'Panels:', 'Convened', 'Cases waiting', 'Publication', 'Open a panel', 'Name of the panel', 'Quorum', 'Members seated', '>Chair<', '>Member<', 'Removed', 'Remove from', 'Seat a member', 'Choose a', 'Adjourn', 'Dissolve', 'Cases', 'Version', 'Waiting', 'Votes cast', 'Approve', 'Record the decision', 'Open the case', 'Controls', 'Reviewer register', 'could not be read', 'Every subject'];

  // Signed out: to the sign-in page, and the database is not asked.
  let response = await request('/admin/panels', { 'accept-language': 'en' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/sign-in?next=/admin/panels');
  assert.equal(asked('panel_register').length, 0);
  // Not staff: sent home, and the register is not asked for.
  state.privileged = false;
  response = await request('/admin/panels', { cookie, 'accept-language': 'en' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/');
  assert.equal(asked('panel_register').length, 0);
  state.privileged = true;
  // Staff the database turns away from the register: back to the staff page, not an error.
  state.register = 'notAllowed';
  response = await request('/admin/panels', { cookie, 'accept-language': 'en' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/admin');
  state.register = 'full';

  // --------------------------------------------------------------- the owner
  let full = await page('/admin/panels', { cookie, 'accept-language': 'en' });
  let en = inner(full);
  if (process.env.SMOKE_DUMP) (await import('node:fs')).writeFileSync(process.env.SMOKE_DUMP, en);
  has(en, [
    '<div class="container section pcon-page">', '<p class="eyebrow"><a href="/admin">Administration</a></p>', '<h1>Scholarly panels</h1>',
    '<p class="lede">A panel of scholars decides a question that one reviewer should not settle alone. The owner opens a panel and sets its quorum; staff open a case about a version of a course that is not published; the members vote; the chair, governance staff or the owner records the decision.</p>',
    '<div class="notice" data-pcon-state="read"><p class="panel-facts"><strong>Panels: 4</strong><span>Convened: 1</span><span>Cases waiting: 2</span></p><p data-pcon-required="no">Publication does not wait for a panel’s decision yet.</p></div>',
    // Opening a panel: nothing is filled in beforehand, the quorum least of all.
    '<h2 id="pcon-open-title">Open a panel</h2>', '<label for="pcon-name">Name of the panel</label><input id="pcon-name" type="text" dir="auto" autoComplete="off" value=""/>',
    '<label for="pcon-what">What it decides, in a sentence (optional)</label>', '<label for="pcon-subject">Subject area</label>',
    '<option value="" selected="">Every subject</option><option value="s1">Fiqh</option><option value="s2">التفسير</option>',
    '<label for="pcon-quorum">Quorum: how many members must vote</label><input id="pcon-quorum" class="pcon-number" type="text" inputMode="numeric" autoComplete="off" aria-describedby="pcon-open-body" value=""/>',
    '>Open the panel</button>',
    // A convened panel.
    '<section class="card pcon-panel" data-pcon-panel="active"><h2 dir="auto">مجلس الفقه</h2><p class="muted panel-facts"><span>Convened</span><span>Quorum: 2</span><span><bdi>الفقه</bdi></span><span>Members seated: 3</span></p><p class="muted" dir="auto">يبتّ في عرض الأحكام الخلافية.</p>',
    '<li data-pcon-member="seated"><p class="panel-facts"><bdi>عائشة بنت أحمد</bdi><span class="muted">Chair</span></p><div class="pcon-act" data-pcon="removal"><button type="button" class="btn secondary tiny">Remove from the panel</button></div></li>',
    `<bdi>Scholar ${LONG}</bdi><span class="muted">Member</span>`,
    '<li data-pcon-member="left"><p class="panel-facts"><bdi>Left Member</bdi><span class="muted">Member</span><span class="muted">Removed</span></p><div class="pcon-act" data-pcon="removal"></div></li>',
    // A seat and a way of leaving with no word here: the cautious word for the seat, none for the leaving.
    '<li data-pcon-member="left"><p class="panel-facts"><bdi>Odd Member</bdi><span class="muted">Member</span></p><div class="pcon-act" data-pcon="removal"></div></li>',
    // Only somebody checked, appointed and not seated here is offered a seat.
    '<label for="pcon-seat-p1">Seat a member</label>', '<option value="" selected="">Choose a reviewer…</option><option value="r6">Dr Synthetic</option></select><label for="pcon-as-p1">Seat them as</label>',
    '<option value="member" selected="">Member</option><option value="chair">Chair</option>',
    '<p class="muted pcon-small">Only a reviewer who has been checked, and whom the owner has appointed to the board, can be seated. The owner makes the appointment on the roles page; governance staff check a reviewer on the reviewer register. <span class="panel-facts"><a href="/admin/roles">Roles and appointments</a><a href="/admin/reviewers">Reviewer register</a></span></p>',
    // Cases are waiting, so the panel cannot be dissolved, and the page says so where the button would be.
    '<p class="muted pcon-small" data-pcon-why="open-cases">This panel still has cases waiting. Record a decision on each before dissolving it.</p><div class="pcon-act" data-pcon="state"><div class="pcon-buttons"><button type="button" class="btn secondary" aria-busy="false">Adjourn the panel</button></div></div>',
    '<h3>Cases</h3>',
    // Quorum met: the decision can be recorded.
    '<li data-pcon-case="waiting"><h4 dir="auto">أحكام الطهارة</h4><p class="muted panel-facts"><span>Version 2</span><span>Submitted for review</span><strong>Waiting for a decision</strong></p><p class="muted">Quorum met. Votes cast: 3. Needed: 2</p><p class="muted">The votes so far. Approve: 2. Reject: 1. Abstain: 0</p><div class="pcon-act" data-pcon="decision"><button type="button" class="btn secondary">Record the decision</button></div></li>',
    // Quorum not met (and a state nothing sets yet, which still waits): no button, and why.
    `<li data-pcon-case="waiting"><h4 dir="auto">Reading fluently ${LONG}</h4><p class="muted panel-facts"><span>Version 1</span><span>Draft</span><strong>Waiting for a decision</strong></p><p class="muted">Waiting on quorum. Votes cast: 1. Needed: 2</p><p class="muted">The votes so far. Approve: 1. Reject: 0. Abstain: 0</p><p class="muted pcon-small" data-pcon-why="quorum">The panel has not reached its quorum. A decision cannot be recorded until enough members have voted.</p><div class="pcon-act" data-pcon="decision"></div></li>`,
    '<li data-pcon-case="closed"><h4 dir="auto">Tajwid basics</h4><p class="muted panel-facts"><span>Version 4</span><span>Published</span><strong>Approved</strong></p><p class="muted">Quorum met. Votes cast: 3. Needed: 2</p><p class="muted">The votes so far. Approve: 2. Reject: 0. Abstain: 1</p><p dir="auto">موافَق عليها بشرط تعديل الدرس الثالث.</p><div class="pcon-act" data-pcon="decision"></div></li>',
    // A state of a case and of a version with no word here: neither is printed, and nothing is offered.
    '<li data-pcon-case="closed"><h4 dir="auto">Old course</h4><p class="muted panel-facts"><span>Version 1</span></p><p class="muted">Waiting on quorum. Votes cast: 0. Needed: 2</p><div class="pcon-act" data-pcon="decision"></div></li>',
    // A version that has a case waiting is not offered another; a title keeps its direction inside the line.
    '<label for="pcon-case-p1">Open a case about a version</label>', `<option value="" selected="">Choose a version of a course…</option><option value="v1">\u2068أحكام الصيام\u2069 · Version 3 · Draft</option><option value="v2">\u2068Seerah ${LONG}\u2069 · Version 1 · Approved, not published</option></select>`,
    '>Open the case</button>',
    // Not convened, with fewer members than its quorum: no button to convene, and why; every subject; dissolving is offered.
    `<section class="card pcon-panel" data-pcon-panel="inactive"><h2 dir="auto">Tafsir board ${LONG}</h2><p class="muted panel-facts"><span>Not convened</span><span>Quorum: 3</span><span>Every subject</span><span>Members seated: 1</span></p>`,
    '<p class="muted pcon-small" data-pcon-why="not-enough">Fewer members are seated than the quorum. Seat at least as many as the quorum, then convene the panel.</p><div class="pcon-act" data-pcon="state"><div class="pcon-buttons"><button type="button" class="btn secondary">Dissolve the panel</button></div></div>',
    '<p class="muted">No case has been opened for this panel.</p><p class="muted pcon-small" data-pcon-why="not-convened">This panel is not convened. A case is opened, voted on and decided only while it is, and only the owner convenes it.</p><div data-pcon="open-case"></div>',
    // Enough members: it can be convened.
    '<div class="pcon-act" data-pcon="state"><div class="pcon-buttons"><button type="button" class="btn" aria-busy="false">Convene the panel</button><button type="button" class="btn secondary">Dissolve the panel</button></div></div>',
    // Dissolved: read, and nothing offered.
    '<section class="card pcon-panel" data-pcon-panel="dissolved"><h2 dir="auto">Closed board</h2><p class="muted panel-facts"><span>Dissolved</span><span>Quorum: 2</span><span>Every subject</span><span>Members seated: 0</span></p><ul class="pcon-rows"><li data-pcon-member="left"><p class="panel-facts"><bdi>Was Seated</bdi><span class="muted">Chair</span><span class="muted">Stepped down</span></p><div class="pcon-act" data-pcon="removal"></div></li></ul><div class="pcon-act" data-pcon="state"></div><div class="pcon-cases"><h3>Cases</h3><p class="muted">No case has been opened for this panel.</p></div></section>',
    '<p class="muted pcon-foot">A case is approved only when the panel has reached its quorum and more members voted to approve than to reject. While publication does not wait for a panel, none of this holds a publication up: a panel can be used before it is required. Whether publication waits is set on the controls page, with a written reason. <a href="/admin/settings">Controls</a></p>',
  ], 'English panels page');
  lacks(en, [...DATABASE_WORDS, 'Not Appointed', 'data-pcon-reader', 'data-pcon-state="unread"', 'data-pcon-state="none"', 'role="alert"'], 'English panels page');
  // Somebody already seated on a panel is not offered a seat on it, and is on another; nobody on a dissolved one.
  assert.equal(count(en, '<option value="r1">'), 1, 'who is offered a seat');
  assert.equal(count(en, '<option value="r6">'), 3, 'who is offered a seat');
  assert.equal(count(en, '>Record the decision</button>'), 1, 'a decision is offered where the database would refuse it');
  assert.equal(count(en, '>Convene the panel</button>'), 1, 'convening is offered where the database would refuse it');
  assert.equal(count(en, '>Remove from the panel</button>'), 5, 'removal is offered to somebody not seated');
  assert.match(htmlRoot(full), /lang="en"/);
  assert.ok(full.includes('<title>Scholarly panels'), 'the tab is not named');

  full = await page('/admin/panels', { cookie, 'accept-language': 'ar' });
  const ar = inner(full);
  assert.match(htmlRoot(full), /lang="ar"/); assert.match(htmlRoot(full), /dir="rtl"/);
  has(ar, [
    '<div class="container section pcon-page">', '<a href="/admin">الإدارة</a>', '<h1>الهيئات العلمية</h1>',
    '<strong>الهيئات: 4</strong><span>المنعقدة: 1</span><span>القضايا المنتظِرة: 2</span>', '<p data-pcon-required="no">النشر لا ينتظر قرار هيئة حتى الآن.</p>',
    '<h2 id="pcon-open-title">إنشاء هيئة</h2>', '<label for="pcon-name">اسم الهيئة</label>', '<label for="pcon-quorum">النصاب: كم عضوًا يجب أن يصوّت</label>', '>أنشئ الهيئة</button>',
    '<h2 dir="auto">مجلس الفقه</h2><p class="muted panel-facts"><span>منعقدة</span><span>النصاب: 2</span><span><bdi>الفقه</bdi></span><span>أصحاب المقاعد: 3</span></p>',
    '<bdi>عائشة بنت أحمد</bdi><span class="muted">رئيس</span>', '<bdi>Left Member</bdi><span class="muted">عضو</span><span class="muted">أُزيل</span>', '>أزِله من الهيئة</button>',
    '<label for="pcon-seat-p1">منح مقعد لعضو</label>', '<option value="" selected="">اختر مراجعًا…</option>', '<a href="/admin/roles">الأدوار والتعيينات</a><a href="/admin/reviewers">سجلّ المراجعين</a>',
    'data-pcon-why="open-cases">ما زالت لهذه الهيئة قضايا منتظِرة. سجّل قرارًا في كل منها قبل حلّها.</p>', '>ارفع انعقاد الهيئة</button>', '<h3>القضايا</h3>',
    '<span>الإصدار 2</span><span>مقدَّمة للمراجعة</span><strong>بانتظار قرار</strong>', 'اكتمل النصاب. الأصوات المدلى بها: 3. المطلوب: 2', 'الأصوات حتى الآن. موافقة: 2. رفض: 1. امتناع: 0', '>سجّل القرار</button>',
    'data-pcon-why="quorum">لم يكتمل نصاب الهيئة. لا يُسجَّل قرار حتى يصوّت عدد كافٍ من الأعضاء.</p>', '<span>منشورة</span><strong>تمت الموافقة</strong>',
    `<option value="v1">\u2068أحكام الصيام\u2069 · الإصدار 3 · مسودة</option><option value="v2">\u2068Seerah ${LONG}\u2069 · الإصدار 1 · موافَق عليها، غير منشورة</option>`, '>افتح القضية</button>',
    '<span>غير منعقدة</span><span>النصاب: 3</span><span>كل المواد</span><span>أصحاب المقاعد: 1</span>', 'data-pcon-why="not-enough">أصحاب المقاعد أقل من النصاب. امنح مقاعد بعدد النصاب على الأقل ثم اعقد الهيئة.</p>',
    '>اعقد الهيئة</button>', '>حُلَّ الهيئة</button>', '<span>منحلّة</span>', '<span class="muted">تنحّى</span>', '<a href="/admin/settings">الضوابط</a>',
  ], 'Arabic panels page');
  lacks(ar, [...ENGLISH, ...DATABASE_WORDS], 'Arabic panels page');
  assert.ok(full.includes('<title>الهيئات العلمية'), 'the tab is not named in Arabic');

  // Counts are in the reader's digits, in a line to choose from as well.
  const fa = inner(await page('/admin/panels', { cookie, 'accept-language': 'fa' }));
  has(fa, ['۴</strong>', '<span>حد نصاب: ۲</span>', '<span>نسخهٔ ۲</span>', 'رأی‌ها تا اینجا. موافق: ۲. مخالف: ۱. ممتنع: ۰', 'در انتظار حد نصاب. رأی‌های داده‌شده: ۱. لازم: ۲', '\u2068أحكام الصيام\u2069 · نسخهٔ ۳ · '], 'Persian panels page');
  lacks(fa, [...ENGLISH, 'Quorum: 2', ': 4<'], 'Persian panels page');
  const bn = inner(await page('/admin/panels', { cookie, 'accept-language': 'bn' }));
  has(bn, ['৪</strong>', 'কোরাম: ২</span>'], 'Bengali panels page');
  lacks(bn, ENGLISH, 'Bengali panels page');

  // A language held for review is given the page in English, marked as English.
  has(inner(await page('/admin/panels', { cookie, 'accept-language': 'ha' })), ['<div class="container section pcon-page" lang="en" dir="ltr">', '<h1>Scholarly panels</h1>', '>Open the panel</button>'], 'held-language panels page');

  // -------------------------------------------------------- governance staff
  state.owner = false;
  en = inner(await page('/admin/panels', { cookie, 'accept-language': 'en' }));
  has(en, [
    '<p data-pcon-reader="governance">You can read this page, open a case and record a decision. Only the owner opens a panel, seats its members, convenes it and dissolves it.</p>',
    '<bdi>عائشة بنت أحمد</bdi><span class="muted">Chair</span></p></li>', '>Record the decision</button>', '>Open the case</button>', 'Only a reviewer who has been checked',
    'data-pcon-why="quorum"', 'data-pcon-why="not-convened"',
  ], 'English panels page for governance staff');
  // None of the owner's controls, and none of the sentences that explain a missing one of them.
  lacks(en, ['data-pcon="open-panel"', 'data-pcon="removal"', 'data-pcon="seat"', 'data-pcon="state"', 'Open a panel', 'Remove from the panel', 'Seat a member', 'Convene the panel', 'Adjourn the panel', 'Dissolve the panel', 'data-pcon-why="not-enough"', 'data-pcon-why="open-cases"'], 'English panels page for governance staff');
  const sw = inner(await page('/admin/panels', { cookie, 'accept-language': 'sw' }));
  has(sw, ['<p data-pcon-reader="governance">'], 'Swahili panels page for governance staff');
  lacks(sw, [...ENGLISH, 'data-pcon="state"'], 'Swahili panels page for governance staff');
  state.owner = true;

  // ------------------------------------------------------------- no panel yet
  state.register = 'empty';
  en = inner(await page('/admin/panels', { cookie, 'accept-language': 'en' }));
  has(en, ['<strong>Panels: 0</strong><span>Convened: 0</span><span>Cases waiting: 0</span>', '<p data-pcon-required="yes">Publication waits for a panel’s decision.</p>', '<h2 id="pcon-open-title">Open a panel</h2>', '<p class="muted" data-pcon-state="none">No panel has been opened.</p>'], 'English panels page with no panel');
  lacks(en, ['data-pcon-panel', 'does not wait for a panel’s decision yet'], 'English panels page with no panel');
  // The subject areas could not be read: a panel is not opened without them, and that is said.
  state.subjects = 'broken';
  en = inner(await page('/admin/panels', { cookie, 'accept-language': 'en' }));
  has(en, ['<div class="notice error" role="alert" data-pcon-state="subjects-unread">The panels could not be read just now. Nothing was changed. Try again in a moment.</div>', 'data-pcon-state="none"'], 'English panels page, subjects unread');
  lacks(en, ['data-pcon="open-panel"', 'SYNTHETIC'], 'English panels page, subjects unread');
  state.subjects = 'ok';

  // ------------------------------------- a register that could not be read
  state.register = 'broken';
  const fr = inner(await page('/admin/panels', { cookie, 'accept-language': 'fr' }));
  has(fr, ['<div class="container section pcon-page">', '<a href="/admin">Administration</a>', '<div class="notice error" role="alert" data-pcon-state="unread">'], 'French panels page, unread');
  // Not "no panel has been opened": nobody knows that. And no control to press against a register nobody read.
  lacks(fr, ['data-pcon-state="none"', 'data-pcon-state="read"', 'data-pcon="open-panel"', 'SYNTHETIC', 'could not be read', 'data-pcon-required'], 'French panels page, unread');
  en = inner(await page('/admin/panels', { cookie, 'accept-language': 'en' }));
  has(en, ['<div class="notice error" role="alert" data-pcon-state="unread">The panels could not be read just now. Nothing was changed. Try again in a moment.</div>'], 'English panels page, unread');
  state.register = 'full';
  assert.ok(logs.includes('admin/panels: the register could not be read: SYNTHETIC failure'), 'the failure was not logged');
  // Nothing was written by reading.
  for (const name of WRITES) assert.equal(asked(name).length, 0, `${name} was called by a page load`);

  console.log('Admin panels page: signed out goes to sign-in and somebody who is not staff goes home, with the register not asked for; staff the database turns away go back to the staff page; English and Arabic each whole; counts in Persian and Bengali digits, in a line to choose from too; a held language is given English in a marked frame; governance staff are handed none of the owner’s controls; no button where the database is known to refuse; a state the page has no word for is not printed; a register or a subject list that could not be read is said to be unread.');

  if (process.env.RESPONSIVE_PLAYWRIGHT && process.env.RESPONSIVE_CHROME) {
    const { chromium } = await import(pathToFileURL(process.env.RESPONSIVE_PLAYWRIGHT).href);
    browser = await chromium.launch({ executablePath: process.env.RESPONSIVE_CHROME, headless: true, args: ['--no-sandbox'] });
    const open = async (code, width, a11y) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'en' });
      await context.addCookies([
        { name: 'sb-127-auth-token', value: `base64-${encode(session)}`, url: origin },
        { name: 'ayahspring_locale', value: code, url: origin },
        ...(a11y ? [{ name: 'ayahspring_a11y', value: a11y, url: origin }] : []),
      ]);
      const tab = await context.newPage();
      const errors = []; tab.on('pageerror', (e) => errors.push(String(e)));
      const sent = []; tab.on('request', (r) => { const name = r.url().split('/rest/v1/rpc/')[1]; if (name && WRITES.includes(name) && r.method() === 'POST') sent.push([name, r.postDataJSON()]); });
      await tab.goto(`${origin}/admin/panels`, { waitUntil: 'networkidle' });
      return { context, tab, errors, sent };
    };
    const fits = async (tab, width, label) => {
      const scroll = await tab.evaluate(() => document.documentElement.scrollWidth);
      // Name what sticks out, so the failure says where to look.
      const wide = scroll <= width + 1 ? [] : await tab.evaluate((limit) => [...document.querySelectorAll('main *')].filter((el) => { const r = el.getBoundingClientRect(); return r.right > limit + 1 || r.left < -1; }).map((el) => `${el.tagName.toLowerCase()}.${el.className} "${(el.textContent ?? '').slice(0, 30)}"`).slice(0, 6), width);
      assert.ok(scroll <= width + 1, `${label}: the page scrolls sideways (${scroll}): ${wide.join(' | ')}`);
      const spill = await tab.evaluate(() => [...document.querySelectorAll('main .card, main .pcon-rows > li')].filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => (el.textContent ?? '').slice(0, 40)));
      assert.deepEqual(spill, [], `${label}: a card's contents are wider than the card`);
      // No button, box or list to choose from sticks out of its card, and none is squeezed to nothing.
      const out = await tab.evaluate(() => [...document.querySelectorAll('main .pcon-desk button, main .pcon-desk input, main .pcon-desk select, main .pcon-desk textarea')].filter((el) => {
        const card = el.closest('.card'); if (!card) return false;
        const a = el.getBoundingClientRect(); const b = card.getBoundingClientRect();
        return a.width > 0 && (a.left < b.left - 1 || a.right > b.right + 1 || (el.type !== 'radio' && a.width < 40));
      }).map((el) => `${el.tagName.toLowerCase()}#${el.id} "${(el.textContent ?? '').slice(0, 30)}"`));
      assert.deepEqual(out, [], `${label}: a control sticks out of its card or is squeezed`);
    };
    const SIZES = [[320, null], [320, 'v1.larger.normal.system.dyslexic'], [390, null], [1440, null]];
    const WORDS = {
      en: { heading: 'Scholarly panels', open: 'Open the panel', decide: 'Record the decision', dissolve: 'Dissolve the panel', remove: 'Remove from the panel' },
      ar: { heading: 'الهيئات العلمية', open: 'أنشئ الهيئة', decide: 'سجّل القرار', dissolve: 'حُلَّ الهيئة', remove: 'أزِله من الهيئة' },
      fr: { heading: null, open: null, decide: null, dissolve: null, remove: null },
      ta: { heading: null, open: null, decide: null, dissolve: null, remove: null },
    };
    for (const code of ['en', 'ar', 'fr', 'ta']) {
      for (const [width, a11y] of SIZES) {
        const label = `${code} ${width}${a11y ? ' largest text and the dyslexia font' : ''}`;
        const { context, tab, errors } = await open(code, width, a11y);
        assert.equal(await tab.evaluate(() => document.documentElement.lang), code);
        const w = WORDS[code];
        if (w.heading) assert.equal(await tab.getByRole('heading', { name: w.heading, exact: true, level: 1 }).count(), 1, `${label}: heading`);
        await fits(tab, width, `${label} /admin/panels`);
        // On an Arabic page everything stands on the Arabic side (the owner's decision, 2026-11-29): an
        // English title or name keeps the order of its letters and starts at the right like everything
        // else there, and so does the box a name is typed in. An English page is as it was: each on the
        // side its own letters start.
        const sides = await tab.evaluate(() => [...document.querySelectorAll('main .pcon-panel > h2, main .pcon-rows h4, main .pcon-panel > p[dir="auto"], main .pcon-rows .panel-facts > bdi, main #pcon-name')].map((el) => { const style = getComputedStyle(el); return { text: (el.textContent ?? '').slice(0, 12), letters: style.direction, side: style.textAlign }; }));
        assert.ok(sides.length >= 17, `${label}: ${sides.length} typed things were found`);
        const expected = (s) => (code === 'ar' || s.letters === 'rtl' ? 'right' : 'left');
        assert.deepEqual(sides.filter((s) => !['start', expected(s)].includes(s.side) || (code === 'ar' && s.side !== 'right')), [], `${label}: something typed is not on its side`);
        assert.ok(sides.some((s) => s.letters === 'rtl') && sides.some((s) => s.letters === 'ltr'), `${label}: the typed things do not keep their own letters' order`);
        // Every form open at once, each with a refusal under it: the widest the page gets.
        state.write = 'belowQuorum';
        await tab.locator('[data-pcon="open-panel"] button[type="submit"]').click();
        await tab.locator('[data-pcon="open-panel"]').getByRole('alert').waitFor();
        await tab.locator('[data-pcon="decision"] button').first().click();
        await tab.locator('[data-pcon="decision"] input[type="radio"]').nth(1).check();
        await tab.locator('[data-pcon="decision"] [data-pcon-problem="contradicts"]').waitFor();
        await tab.locator('[data-pcon="removal"] button').first().click();
        await tab.locator('[data-pcon="removal"] input[type="text"]').first().fill('Synthetic reason');
        await tab.locator('[data-pcon="removal"] button[type="submit"]').first().click();
        await tab.locator('[data-pcon="removal"]').getByRole('alert').waitFor();
        await tab.locator('[data-pcon-panel="inactive"] [data-pcon="state"] button').last().click();
        await tab.locator('[data-pcon="state"] .notice.warn').waitFor();
        await fits(tab, width, `${label} /admin/panels with every form open`);
        // A decision's word is on one line: a radio button given the row's width would leave it a sliver.
        // Measured by height (the word is a box of its own in its row, so it has one rectangle however many
        // lines it takes). Not held at 320px with the largest text: a long word is wider than the card there
        // and breaks rather than widen the page.
        const broken = await tab.evaluate(() => [...document.querySelectorAll('.pcon-choice label span')].filter((el) => el.getBoundingClientRect().height > 1.5 * parseFloat(getComputedStyle(el).lineHeight)).map((el) => el.textContent));
        assert.equal(await tab.locator('.pcon-choice label span').count(), 3, `${label}: the three decisions`);
        if (!a11y) assert.deepEqual(broken, [], `${label}: a decision's word is broken across lines`);
        state.write = 'ok';
        assert.deepEqual(errors, [], `${label}: page errors`);
        if (process.env.RESPONSIVE_SCREENSHOTS && width !== 1440) await tab.screenshot({ path: `${process.env.RESPONSIVE_SCREENSHOTS}/admin-panels-${code}-${width}${a11y ? '-dys' : ''}.png`, fullPage: true });
        await context.close();
      }
      console.log(`Synthetic admin panels page in ${code}: fits at 320, 390 and 1440px, and at 320px with the largest text and the dyslexia font, with every form open and a refusal under it too.`);
    }

    // ---------------------------------------------- every control, in Arabic
    {
      const { context, tab, errors, sent } = await open('ar', 390, null);
      const main = tab.locator('main');
      const text = async () => main.innerText();
      const clean = async (label) => { const seen = await text(); for (const words of DATABASE_WORDS) assert.ok(!seen.includes(words), `${label}: the page says "${words}"`); };
      const opening = tab.locator('[data-pcon="open-panel"]');
      const openDo = opening.getByRole('button', { name: 'أنشئ الهيئة', exact: true });
      const said = async (within, sentence, label) => {
        await within.getByRole('alert').filter({ hasText: sentence }).waitFor();
        assert.equal(await within.getByRole('alert').count(), 1, `${label}: two notices`);
        await clean(label);
      };

      // What the control refuses for itself, before asking anybody.
      await openDo.click();
      await said(opening, 'أعطِ الهيئة اسمًا لا يقل عن 3 أحرف.', 'no name');
      await tab.locator('#pcon-name').fill('  مجلس التفسير  ');
      for (const typed of ['', '0', '26', '2.5', 'three', '-2', '1000']) {
        await tab.locator('#pcon-quorum').fill(typed);
        await openDo.click();
        await said(opening, 'النصاب عدد صحيح من الأعضاء، من 1 إلى 25.', `a quorum of "${typed}"`);
      }
      assert.equal(sent.length, 0, 'something was sent that the control should have refused');

      // Each refusal by its name. The quorum is read in the digits it was typed in.
      await tab.locator('#pcon-quorum').fill('٣');
      await tab.locator('#pcon-what').fill('   ');
      const NOTHING = ' لم يتغيّر شيء.';
      for (const [kind, sentence] of [
        ['notAllowed', 'المالك وحده يُنشئ الهيئة، ويمنح العضو مقعدًا أو يزيله، ويعقد الهيئة أو يرفع انعقادها أو يحلّها. ولفريق الحوكمة أن يفتح قضية ويسجّل قرارًا. لم يتغيّر شيء.'],
        ['signedOut', 'لقد سُجّل خروجك. سجّل الدخول وحاول مرة أخرى.'],
        ['expired', 'لقد سُجّل خروجك. سجّل الدخول وحاول مرة أخرى.'],
        ['name', 'أعطِ الهيئة اسمًا لا يقل عن 3 أحرف.'],
        ['quorum', 'النصاب عدد صحيح من الأعضاء، من 1 إلى 25.'],
        ['gone', `لم يعد ذلك موجودًا: الهيئة أو الشخص أو الإصدار أو القضية.${NOTHING}`],
        ['subjectGone', `لم يعد ذلك موجودًا: الهيئة أو الشخص أو الإصدار أو القضية.${NOTHING}`],
        ['dissolved', `هذه الهيئة منحلّة.${NOTHING}`],
        ['alreadySeated', 'لهذا الشخص مقعد في هذه الهيئة من قبل.'],
        ['reason', 'اكتب السبب، في ما لا يقل عن 3 أحرف. يُحفظ في السجلّ.'],
        ['notSeated', 'لم يعد لهذا الشخص مقعد في هذه الهيئة.'],
        ['belowQuorum', 'إزالة هذا العضو تترك هيئة منعقدة بأعضاء أقل من نصابها، فلا تستطيع أن تقرّر شيئًا. ارفع انعقاد الهيئة أولًا ثم أزِل العضو.'],
        ['notEnough', 'أصحاب المقاعد أقل من النصاب. امنح مقاعد بعدد النصاب على الأقل ثم اعقد الهيئة.'],
        ['openCases', 'ما زالت لهذه الهيئة قضايا منتظِرة. سجّل قرارًا في كل منها قبل حلّها.'],
        ['notConvened', 'هذه الهيئة غير منعقدة. لا تُفتح قضية ولا يُصوَّت عليها ولا يُبتّ فيها إلا والهيئة منعقدة، والمالك وحده يعقدها.'],
        ['published', 'هذا الإصدار منشور أو مسحوب من قبل. الهيئة تقرّر قبل النشر لا بعده.'],
        ['caseOpen', 'لهذا الإصدار قضية منتظِرة لدى هيئة من قبل.'],
        ['decided', 'هذه القضية حُسمت من قبل.'],
        ['summary', 'اكتب ما قرّرته الهيئة، في ما لا يقل عن 10 أحرف. القرار الذي لا يستطيع أحد قراءته ليس سجلًّا.'],
        ['quorumNotMet', 'لم يكتمل نصاب الهيئة. لا يُسجَّل قرار حتى يصوّت عدد كافٍ من الأعضاء.'],
        ['contradicts', 'هذا القرار يخالف الأصوات. اقرأ العدّ في القضية قبل أن تقرّر.'],
        ['denied', `تعذّر تنفيذ ذلك.${NOTHING}`],
      ]) {
        state.write = kind;
        await openDo.click();
        await said(opening, sentence, kind);
        // Spaces around a name are not part of it; a sentence of spaces is no sentence; no subject is no subject.
        assert.deepEqual(sent.at(-1), ['open_panel', { p_name: 'مجلس التفسير', p_description: null, p_subject_area_id: null, p_quorum_size: 3 }], kind);
        // What was typed is still there after a refusal.
        assert.equal(await tab.locator('#pcon-name').inputValue(), '  مجلس التفسير  ', kind);
        assert.equal(await tab.locator('#pcon-quorum').inputValue(), '٣', kind);
      }
      // Not refusals: nobody can say what happened, and the page does not say "nothing was changed".
      const UNSURE = 'لم نتمكّن من التأكّد من تنفيذ ذلك. افتح هذه الصفحة من جديد لترى.';
      state.write = 'gateway';
      await openDo.click();
      await said(opening, UNSURE, 'a gateway’s page');
      assert.ok(!(await opening.innerText()).includes('لم يتغيّر شيء'), 'a gateway’s page was called a refusal');
      await tab.route('**/rest/v1/rpc/open_panel', (route) => route.abort());
      await openDo.click();
      await said(opening, UNSURE, 'a lost connection');
      await tab.unroute('**/rest/v1/rpc/open_panel');

      // Opened: said so, the form emptied, and the new panel on the page, not convened.
      state.write = 'ok';
      await tab.locator('#pcon-what').fill('يبتّ في التفسير');
      await tab.locator('#pcon-subject').selectOption('s2');
      await openDo.click();
      await opening.getByRole('status').filter({ hasText: 'أُنشئت الهيئة ولم تُعقد بعد. امنح أعضاءها مقاعدهم ثم اعقدها.' }).waitFor();
      assert.deepEqual(sent.at(-1), ['open_panel', { p_name: 'مجلس التفسير', p_description: 'يبتّ في التفسير', p_subject_area_id: 's2', p_quorum_size: 3 }]);
      await tab.locator('[data-pcon-panel="inactive"]').filter({ hasText: 'مجلس التفسير' }).waitFor();
      assert.equal(await tab.locator('#pcon-name').inputValue(), '');
      assert.equal(await tab.locator('#pcon-quorum').inputValue(), '', 'a quorum is suggested after a panel was opened');
      assert.equal(await opening.getByRole('alert').count(), 0);

      // A seat: nothing is sent until somebody is chosen; then who, where and as what.
      const fiqh = tab.locator('[data-pcon-panel="active"]').filter({ hasText: 'مجلس الفقه' });
      const seat = fiqh.locator('[data-pcon="seat"]');
      const seatDo = seat.getByRole('button', { name: 'امنح المقعد', exact: true });
      assert.equal(await seatDo.isDisabled(), true);
      await seat.locator('#pcon-seat-p1').selectOption('r6');
      await seat.locator('#pcon-as-p1').selectOption('chair');
      state.write = 'alreadySeated';
      await seatDo.click();
      await said(seat, 'لهذا الشخص مقعد في هذه الهيئة من قبل.', 'already seated');
      state.write = 'ok';
      await seatDo.click();
      await seat.getByRole('status').filter({ hasText: 'مُنح المقعد. اعقد الهيئة حين يصير أصحاب المقاعد كافين.' }).waitFor();
      assert.deepEqual(sent.at(-1), ['add_panel_member', { p_panel_id: 'p1', p_reviewer_profile_id: 'r6', p_member_role: 'chair' }]);
      await fiqh.locator('[data-pcon-member="seated"]').filter({ hasText: 'Dr Synthetic' }).waitFor();
      // Nobody is left to seat on this panel, and that is said in place of an empty list.
      await seat.getByText('لا يمكن منح مقعد لأحد الآن: لم يبقَ بلا مقعد مراجع جرى التحقق منه وعُيّن في الهيئات العلمية.', { exact: true }).waitFor();

      // A removal: asks how and why first, refuses no reason for itself, and can be cancelled.
      const yusuf = fiqh.locator('[data-pcon-member="seated"]').filter({ hasText: 'Yusuf' });
      const before = sent.length;
      await yusuf.getByRole('button', { name: 'أزِله من الهيئة', exact: true }).click();
      assert.equal(await tab.evaluate(() => document.activeElement?.id), 'pcon-how-m3', 'the keyboard is not in the form that opened');
      await yusuf.getByRole('button', { name: 'إلغاء', exact: true }).click();
      assert.equal(await yusuf.locator('form').count(), 0);
      assert.equal(await tab.evaluate(() => document.activeElement?.textContent), 'أزِله من الهيئة', 'the keyboard is not back on the button after cancelling');
      await yusuf.getByRole('button', { name: 'أزِله من الهيئة', exact: true }).click();
      await yusuf.locator('#pcon-why-m3').fill(' a ');
      await yusuf.locator('button[type="submit"]').click();
      await said(yusuf, 'اكتب السبب، في ما لا يقل عن 3 أحرف. يُحفظ في السجلّ.', 'a removal with no reason');
      assert.equal(sent.length, before, 'a removal with no reason was sent');
      await yusuf.locator('#pcon-how-m3').selectOption('removed');
      await yusuf.locator('#pcon-why-m3').fill('  انتهت مدته  ');
      state.write = 'belowQuorum';
      await yusuf.locator('button[type="submit"]').click();
      await said(yusuf, 'إزالة هذا العضو تترك هيئة منعقدة بأعضاء أقل من نصابها', 'below quorum');
      assert.equal(await yusuf.locator('#pcon-why-m3').inputValue(), '  انتهت مدته  ');
      state.write = 'ok';
      await yusuf.locator('button[type="submit"]').click();
      const gone = fiqh.locator('[data-pcon-member="left"]').filter({ hasText: 'Yusuf' });
      await gone.getByRole('status').filter({ hasText: 'لم يعد لهذا العضو مقعد.' }).waitFor();
      assert.deepEqual(sent.at(-1), ['remove_panel_member', { p_membership_id: 'm3', p_reason: 'انتهت مدته', p_status: 'removed' }]);
      assert.equal(await gone.getByRole('button').count(), 0, 'somebody with no seat is still offered a removal');
      assert.ok((await gone.innerText()).includes('أُزيل'));
      // The form closed; what was said took the keyboard's place.
      assert.equal(await tab.evaluate(() => document.activeElement?.getAttribute('data-pcon-said')), 'done', 'the keyboard was dropped when the form closed');

      // A decision: nothing chosen beforehand; one the votes contradict is said to and cannot be sent.
      const tahara = fiqh.locator('[data-pcon-case="waiting"]').filter({ hasText: 'أحكام الطهارة' });
      await tahara.getByRole('button', { name: 'سجّل القرار', exact: true }).click();
      const decideDo = tahara.locator('button[type="submit"]');
      for (const word of ['تمت الموافقة', 'رُفضت', 'سُحبت']) assert.equal(await tahara.getByRole('radio', { name: word, exact: true }).isChecked(), false, `${word} is chosen beforehand`);
      assert.equal(await decideDo.isDisabled(), true, 'a decision can be sent with nothing chosen');
      await tahara.getByRole('radio', { name: 'رُفضت', exact: true }).check();
      await tahara.locator('[data-pcon-problem="contradicts"]').filter({ hasText: 'هذا القرار يخالف الأصوات. اقرأ العدّ في القضية قبل أن تقرّر.' }).waitFor();
      assert.equal(await decideDo.isDisabled(), true, 'a decision the votes contradict can be sent');
      await tahara.getByRole('radio', { name: 'تمت الموافقة', exact: true }).check();
      assert.equal(await tahara.locator('[data-pcon-problem]').count(), 0);
      const decisions = sent.length;
      await tahara.locator('#pcon-summary-c1').fill('  قصير  ');
      await decideDo.click();
      await said(tahara, 'اكتب ما قرّرته الهيئة، في ما لا يقل عن 10 أحرف. القرار الذي لا يستطيع أحد قراءته ليس سجلًّا.', 'a decision in four letters');
      assert.equal(sent.length, decisions, 'a decision with no sentence was sent');
      await tahara.locator('#pcon-summary-c1').fill('  موافَق عليها كما هي.  ');
      state.write = 'quorumNotMet';
      await decideDo.click();
      await said(tahara, 'لم يكتمل نصاب الهيئة. لا يُسجَّل قرار حتى يصوّت عدد كافٍ من الأعضاء.', 'quorum not met');
      state.write = 'ok';
      await decideDo.click();
      const closed = fiqh.locator('[data-pcon-case="closed"]').filter({ hasText: 'أحكام الطهارة' });
      await closed.getByRole('status').filter({ hasText: 'سُجّل القرار.' }).waitFor();
      assert.deepEqual(sent.at(-1), ['decide_panel_case', { p_case_id: 'c1', p_outcome: 'approved', p_summary: 'موافَق عليها كما هي.' }]);
      assert.equal(await closed.getByRole('button').count(), 0, 'a decided case is still offered a decision');
      assert.ok((await closed.innerText()).includes('موافَق عليها كما هي.'));

      // A case: nothing is sent until a version is chosen.
      const opener = fiqh.locator('[data-pcon="open-case"]');
      const caseDo = opener.getByRole('button', { name: 'افتح القضية', exact: true });
      assert.equal(await caseDo.isDisabled(), true);
      await opener.locator('#pcon-case-p1').selectOption('v1');
      state.write = 'caseOpen';
      await caseDo.click();
      await said(opener, 'لهذا الإصدار قضية منتظِرة لدى هيئة من قبل.', 'a case already open');
      state.write = 'ok';
      await caseDo.click();
      await opener.getByRole('status').filter({ hasText: 'فُتحت القضية. يستطيع أصحاب المقاعد التصويت عليها الآن.' }).waitFor();
      assert.deepEqual(sent.at(-1), ['open_panel_case', { p_panel_id: 'p1', p_version_id: 'v1' }]);
      await fiqh.locator('[data-pcon-case="waiting"]').filter({ hasText: 'أحكام الصيام' }).waitFor();
      // The version is not offered a second case.
      assert.equal(await opener.locator('option[value="v1"]').count(), 0);

      // Convening, adjourning, and dissolving with its warning and its reason.
      const ready = tab.locator('[data-pcon-panel]').filter({ hasText: 'Ready board' });
      state.write = 'notEnough';
      await ready.getByRole('button', { name: 'اعقد الهيئة', exact: true }).click();
      await said(ready.locator('[data-pcon="state"]'), 'أصحاب المقاعد أقل من النصاب. امنح مقاعد بعدد النصاب على الأقل ثم اعقد الهيئة.', 'not enough members');
      assert.deepEqual(sent.at(-1), ['set_panel_status', { p_panel_id: 'p4', p_status: 'active', p_reason: null }]);
      state.write = 'ok';
      await ready.getByRole('button', { name: 'اعقد الهيئة', exact: true }).click();
      await ready.getByRole('status').filter({ hasText: 'الهيئة منعقدة. يمكن فتح القضايا والإدلاء بالأصوات.' }).waitFor();
      await tab.locator('[data-pcon-panel="active"]').filter({ hasText: 'Ready board' }).waitFor();
      await ready.getByRole('button', { name: 'ارفع انعقاد الهيئة', exact: true }).click();
      await ready.getByRole('status').filter({ hasText: 'لم تعد الهيئة منعقدة. لا يمكن التصويت على شيء ولا البتّ فيه حتى تُعقد من جديد.' }).waitFor();
      assert.deepEqual(sent.at(-1), ['set_panel_status', { p_panel_id: 'p4', p_status: 'inactive', p_reason: null }]);
      await tab.locator('[data-pcon-panel="inactive"]').filter({ hasText: 'Ready board' }).waitFor();
      const statuses = sent.length;
      await ready.getByRole('button', { name: 'حُلَّ الهيئة', exact: true }).click();
      await ready.getByText('الهيئة المنحلّة لا تُعقد من جديد، ولا يُمنح أحد مقعدًا فيها. وتبقى قضاياها في السجلّ.', { exact: true }).waitFor();
      assert.equal(sent.length, statuses, 'a panel was dissolved by one press');
      await ready.locator('button[type="submit"].danger').click();
      await said(ready.locator('[data-pcon="state"]'), 'اكتب السبب، في ما لا يقل عن 3 أحرف. يُحفظ في السجلّ.', 'dissolving with no reason');
      assert.equal(sent.length, statuses, 'a panel was dissolved with no reason');
      await ready.locator('#pcon-end-p4').fill('  دُمجت في مجلس آخر  ');
      state.write = 'openCases';
      await ready.locator('button[type="submit"].danger').click();
      await said(ready.locator('[data-pcon="state"]'), 'ما زالت لهذه الهيئة قضايا منتظِرة. سجّل قرارًا في كل منها قبل حلّها.', 'open cases');
      state.write = 'ok';
      await ready.locator('button[type="submit"].danger').click();
      await ready.getByRole('status').filter({ hasText: 'حُلّت الهيئة. وتبقى قضاياها في السجلّ.' }).waitFor();
      assert.deepEqual(sent.at(-1), ['set_panel_status', { p_panel_id: 'p4', p_status: 'dissolved', p_reason: 'دُمجت في مجلس آخر' }]);
      await tab.locator('[data-pcon-panel="dissolved"]').filter({ hasText: 'Ready board' }).waitFor();
      // Nothing more is offered for the panel itself. Somebody still seated can be recorded as having left: the database allows that.
      assert.equal(await ready.locator('[data-pcon="state"]').getByRole('button').count(), 0, 'a dissolved panel is still offered something');
      assert.equal(await ready.locator('[data-pcon="seat"], [data-pcon="open-case"]').count(), 0, 'a dissolved panel is still offered a seat or a case');
      assert.equal(await ready.getByRole('button').count(), 1);
      assert.equal(await ready.getByRole('button', { name: 'أزِله من الهيئة', exact: true }).count(), 1);

      // A second press while the first is out is not a second request.
      const fresh = tab.locator('[data-pcon-panel="inactive"]').filter({ hasText: 'Tafsir board' });
      let release; const held = new Promise((r) => { release = r; });
      await tab.route('**/rest/v1/rpc/set_panel_status', async (route) => { await held; await route.continue(); });
      const twice = sent.length;
      await fresh.getByRole('button', { name: 'حُلَّ الهيئة', exact: true }).click();
      await fresh.locator('#pcon-end-p2').fill('لم تجتمع قط');
      await fresh.locator('[data-pcon="state"] form').evaluate((form) => { form.requestSubmit(); form.requestSubmit(); form.requestSubmit(); });
      await fresh.getByRole('button', { name: 'جارٍ العمل…', exact: true }).waitFor();
      release();
      await fresh.locator('[data-pcon="state"]').getByRole('status').waitFor();
      await tab.unroute('**/rest/v1/rpc/set_panel_status');
      assert.equal(sent.length, twice + 1, 'three presses were three requests');

      await clean('after every control');
      assert.deepEqual(errors, []);
      await context.close();
      state.rows = register();
      console.log('Synthetic controls in Arabic: a name and a quorum refused before asking; twenty-two answers of the database each said in Arabic by name, with none of its words, and what was typed kept; a gateway’s page and a lost connection said as "could not confirm"; a quorum typed in Arabic digits sent as a number; a seat, a removal with how and why, a decision with nothing chosen beforehand and one the votes contradict not sendable, a case, convening, adjourning and dissolving with a warning and a reason, each sending what it should and each shown on the page afterwards; three presses one request.');
    }

    // --------------------------------------------- governance staff, in English
    {
      state.owner = false;
      const { context, tab, errors, sent } = await open('en', 390, null);
      assert.equal(await tab.getByRole('button', { name: 'Record the decision', exact: true }).count(), 1);
      assert.equal(await tab.getByRole('button', { name: 'Open the case', exact: true }).count(), 1);
      for (const word of ['Open the panel', 'Seat', 'Remove from the panel', 'Convene the panel', 'Adjourn the panel', 'Dissolve the panel']) assert.equal(await tab.getByRole('button', { name: word, exact: true }).count(), 0, word);
      // The database's refusal of somebody who is not the owner, should a control be reached anyway.
      state.write = 'notAllowed';
      const opener = tab.locator('[data-pcon="open-case"]').first();
      await opener.locator('select').selectOption('v2');
      await opener.getByRole('button', { name: 'Open the case', exact: true }).click();
      await opener.getByRole('alert').filter({ hasText: 'Only the owner opens a panel, seats or removes a member, and convenes, adjourns or dissolves it. Governance staff may open a case and record a decision. Nothing was changed.' }).waitFor();
      assert.deepEqual(sent.at(-1), ['open_panel_case', { p_panel_id: 'p1', p_version_id: 'v2' }]);
      state.write = 'ok'; state.owner = true;
      assert.deepEqual(errors, []);
      await context.close();
      console.log('Synthetic governance staff in English: a decision and a case offered, none of the owner’s six controls; "not allowed" said by its name.');
    }
  }
  console.log('Admin panels HTTP smoke passed. Not real Auth, RLS, `panel_register()` or any of the six functions that write; no panel sat, nobody was seated and nothing was decided, and no speaker has read the translations.');
} catch (e) { console.error(logs.slice(-4000)); throw e; }
finally {
  if (browser) await browser.close();
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
