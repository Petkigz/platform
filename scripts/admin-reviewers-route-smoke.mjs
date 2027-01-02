// The real Next /admin/reviewers page and its route, /api/admin/reviewers,
// against an entirely synthetic loopback Auth/REST API. This is not evidence
// about hosted Supabase, RLS, or what `set_reviewer_status()`,
// `verify_reviewer_qualification()`, `set_reviewer_authorization()` and
// `assess_reviewer_conflict()` do: the stand-in answers whatever it is asked,
// nobody was verified, no subject was granted and no declaration was heard.
// What the database does is `supabase/tests/reviewer_desk.test.mjs` and
// `reviewer_register.test.mjs`; what its refusals are called is
// `web/src/lib/reviewer-desk.test.ts`.
//
// What it does show (written 2026-11-29, when the page was put into the
// reader's language): the page in English and in Arabic, and in English in a
// marked frame for a language held for review; that a person's name, their
// biography, a qualification's title, a subject and what a declaration says
// keep their own direction; that counts are in the reader's digits; that a
// grant the register calls granted is listed under "May review" only while
// it is in force, and says why when it is not; that a qualification which
// names no subject is not said to have lost one; that governance staff are
// handed no control over a qualification and a board member nothing else;
// that a register which could not be read is said to be unread rather than
// thrown; that a word the database sends which the page does not know is not
// printed; what the route answers by name, and that it asks the database
// nothing it can refuse for itself; and, with a browser, that every control
// fits at 320 pixels, that nothing is chosen beforehand, that each refusal is
// said in the reader's language, that an answer nobody could read is not
// called a refusal, and what each control sends. The expected sentences are
// typed here rather than imported, so this fails if a catalogue changes
// without anybody looking at the page.
import assert from 'node:assert/strict';
import { copyFileSync, rmSync } from 'node:fs';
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
const uuid = (letter, n) => `${letter.repeat(8)}-0000-4000-8000-${String(n).padStart(12, '0')}`;
const R = [null, uuid('a', 1), uuid('a', 2), uuid('a', 3), uuid('a', 4), uuid('a', 5)];
const Q = [null, uuid('b', 1), uuid('b', 2), uuid('b', 3), uuid('b', 4), uuid('b', 5), uuid('b', 6), uuid('b', 7)];
const G = [null, uuid('c', 1), uuid('c', 2), uuid('c', 3), uuid('c', 4), uuid('c', 5), uuid('c', 6)];
const C = [null, uuid('d', 1), uuid('d', 2), uuid('d', 3), uuid('d', 4)];
const S1 = '11111111-1111-4111-8111-111111111111';
const S2 = '22222222-2222-4222-8222-222222222222';
// A subject some rows still name and the list no longer has.
const S_GONE = '33333333-3333-4333-8333-333333333333';
// Somebody who decided something and whose name this reader is not given.
const NAMELESS = uuid('e', 1);
// Days that are over and days that are not, whenever this runs.
const OVER = '2020-01-31T23:59:59.999Z';
const AHEAD = '2099-03-31T23:59:59.999Z';

const register = () => ({
  reviewers: [
    { id: R[1], user_id: uuid('f', 1), reviewer_status: 'active', public_bio: 'درّست الفقه عشرين سنة.', verified_at: '2026-11-02T08:00:00Z', verified_by: user.id, created_at: '2026-11-01T08:00:00Z', user_profiles: { display_name: 'عائشة بنت أحمد' } },
    { id: R[2], user_id: uuid('f', 2), reviewer_status: 'applicant', public_bio: null, verified_at: null, verified_by: null, created_at: '2026-11-03T08:00:00Z', user_profiles: { display_name: `Applicant ${LONG}` } },
    { id: R[3], user_id: uuid('f', 3), reviewer_status: 'suspended', public_bio: null, verified_at: '2026-10-05T08:00:00Z', verified_by: NAMELESS, created_at: '2026-10-01T08:00:00Z', user_profiles: { display_name: 'Yusuf' } },
    { id: R[4], user_id: uuid('f', 4), reviewer_status: 'inactive', public_bio: null, verified_at: '2026-09-05T08:00:00Z', verified_by: null, created_at: '2026-09-01T08:00:00Z', user_profiles: { display_name: null } },
    { id: R[5], user_id: uuid('f', 5), reviewer_status: 'pending_verification', public_bio: `Reads ${LONG}`, verified_at: null, verified_by: null, created_at: '2026-11-04T08:00:00Z', user_profiles: { display_name: 'Dr Synthetic' } },
  ],
  qualifications: [
    { id: Q[1], reviewer_profile_id: R[1], qualification_type: 'ijazah', qualification_title: 'إجازة في الفقه', issuing_institution: 'دار العلوم', subject_area_id: S1, verification_status: 'verified', verified_at: '2026-11-02T08:00:00Z', verified_by: user.id, valid_until: AHEAD },
    { id: Q[2], reviewer_profile_id: R[1], qualification_type: 'degree', qualification_title: `Doctorate ${LONG}`, issuing_institution: null, subject_area_id: S2, verification_status: 'pending', verified_at: null, verified_by: null, valid_until: null },
    // Checked once, and its last day is over: the row still says verified.
    { id: Q[3], reviewer_profile_id: R[1], qualification_type: 'certificate', qualification_title: 'Tafsir certificate', issuing_institution: 'Synthetic College', subject_area_id: S2, verification_status: 'verified', verified_at: '2019-02-01T08:00:00Z', verified_by: NAMELESS, valid_until: OVER },
    // One that names no subject at all.
    { id: Q[4], reviewer_profile_id: R[1], qualification_type: 'experience', qualification_title: 'Ten years of teaching', issuing_institution: null, subject_area_id: null, verification_status: 'rejected', verified_at: '2026-11-02T08:00:00Z', verified_by: user.id, valid_until: null },
    // A kind this page has no word for, no title, and a subject the list no longer has.
    { id: Q[5], reviewer_profile_id: R[1], qualification_type: 'synthetic_kind', qualification_title: null, issuing_institution: null, subject_area_id: S_GONE, verification_status: 'pending', verified_at: null, verified_by: null, valid_until: null },
    { id: Q[6], reviewer_profile_id: R[3], qualification_type: 'degree', qualification_title: 'Fiqh degree', issuing_institution: null, subject_area_id: S1, verification_status: 'verified', verified_at: '2026-10-05T08:00:00Z', verified_by: user.id, valid_until: null },
    { id: Q[7], reviewer_profile_id: R[5], qualification_type: 'institutional_affiliation', qualification_title: 'Lecturer', issuing_institution: 'Synthetic University', subject_area_id: S1, verification_status: 'pending', verified_at: null, verified_by: null, valid_until: null },
  ],
  grants: [
    { id: G[1], reviewer_profile_id: R[1], subject_area_id: S1, review_scope: 'scholarly', status: 'active', approver: user.id, approved_at: '2026-11-02T09:00:00Z', effective_from: '2026-11-02T09:00:00Z', effective_until: AHEAD },
    // Granted, and the only qualification in the subject has lapsed.
    { id: G[2], reviewer_profile_id: R[1], subject_area_id: S2, review_scope: 'technical', status: 'active', approver: user.id, approved_at: '2026-11-02T09:00:00Z', effective_from: '2026-11-02T09:00:00Z', effective_until: null },
    // Granted, and its last day is over.
    { id: G[3], reviewer_profile_id: R[1], subject_area_id: S1, review_scope: 'technical', status: 'active', approver: NAMELESS, approved_at: '2019-02-01T09:00:00Z', effective_from: '2019-02-01T09:00:00Z', effective_until: OVER },
    { id: G[4], reviewer_profile_id: R[1], subject_area_id: S2, review_scope: 'scholarly', status: 'suspended', approver: user.id, approved_at: '2026-11-02T09:00:00Z', effective_from: '2026-11-02T09:00:00Z', effective_until: null },
    { id: G[5], reviewer_profile_id: R[1], subject_area_id: S_GONE, review_scope: 'scholarly', status: 'pending', approver: null, approved_at: null, effective_from: null, effective_until: null },
    // Granted to somebody who has since been suspended.
    { id: G[6], reviewer_profile_id: R[3], subject_area_id: S1, review_scope: 'scholarly', status: 'active', approver: user.id, approved_at: '2026-10-05T09:00:00Z', effective_from: '2026-10-05T09:00:00Z', effective_until: null },
  ],
  conflicts: [
    { id: C[1], reviewer_profile_id: R[1], course_version_id: null, conflict_type: 'financial', description: 'أملك حصة في دار النشر.', status: 'declared', assessed_by: null, assessed_at: null, resolution_notes: null },
    { id: C[2], reviewer_profile_id: R[1], course_version_id: uuid('9', 1), conflict_type: 'authorship', description: `I wrote ${LONG}`, status: 'disqualifying', assessed_by: user.id, assessed_at: '2026-11-10T08:00:00Z', resolution_notes: 'كتب الدورة التي تُراجَع.' },
    // A kind this page has no word for; heard, and no longer a bar.
    { id: C[3], reviewer_profile_id: R[1], course_version_id: null, conflict_type: 'synthetic_tie', description: 'An old colleague.', status: 'accepted', assessed_by: user.id, assessed_at: '2026-11-11T08:00:00Z', resolution_notes: 'Heard on the eleventh.' },
    { id: C[4], reviewer_profile_id: R[3], course_version_id: null, conflict_type: 'family', description: 'My brother teaches here.', status: 'resolved', assessed_by: NAMELESS, assessed_at: '2026-10-06T08:00:00Z', resolution_notes: null },
  ],
});
const SUBJECTS = [{ id: S1, code: 'fiqh', name: 'Fiqh' }, { id: S2, code: 'tafsir', name: 'التفسير' }];
// The database's own words. None of these may reach a reader.
const DATABASE_WORDS = ['SYNTHETIC', 'synthetic_', 'pending_verification', 'under_assessment', 'disqualifying', 'institutional_affiliation', 'teacher_student', 'permission denied', 'governance admin', 'authoris', 'reviewer profile', 'undefined', 'null'];
// What each function says when it refuses, as the migrations write it, and the state PostgREST sends with it.
const REFUSALS = {
  notYours: [403, { code: '42501', message: 'only a governance admin may change who is a reviewer' }],
  ownerOnly: [403, { code: '42501', message: 'only the platform owner, or the scholarly board while it is active, may check a reviewer qualification' }],
  denied: [403, { code: '42501', message: 'SYNTHETIC permission denied for table reviewer_profiles' }],
  choose: [400, { code: '22023', message: 'a qualification is verified or rejected; synthetic_word is neither' }],
  reason: [400, { code: '23514', message: 'say why this reviewer is being suspended' }],
  long: [400, { code: '23514', message: 'a note must be 1000 characters or fewer' }],
  longNotes: [400, { code: '23514', message: 'assessment notes must be 2000 characters or fewer' }],
  past: [400, { code: '23514', message: 'a validity window that closed on 2020-01-31 23:59:59.999+00 cannot be recorded' }],
  gone: [404, { code: 'P0002', message: `no reviewer profile ${R[1]}` }],
  closed: [400, { code: '55000', message: `reviewer profile ${R[1]} is closed` }],
  subjectGone: [404, { code: 'P0002', message: `no subject area ${S_GONE}` }],
  notVerified: [400, { code: '55000', message: 'this reviewer is suspended; verify them before authorising a subject' }],
  noQualification: [400, { code: '55000', message: 'this reviewer has no verified qualification in that subject, so they cannot be authorised for it' }],
  refused: [500, { code: 'XX000', message: 'SYNTHETIC something this page has no name for' }],
};
const WRITES = ['set_reviewer_status', 'verify_reviewer_qualification', 'set_reviewer_authorization', 'assess_reviewer_conflict'];

const state = {
  // Who is asking.
  signedIn: true, governance: false, owner: true, board: false, convened: false,
  // What the four tables answer: 'full', 'empty', 'broken', or 'board' (what
  // the read policies give a board member who is not staff: verified
  // reviewers, no qualification and no declaration).
  register: 'full', rows: register(),
  // What `subject_areas` answers: 'ok' or 'broken'.
  subjects: 'ok',
  // What a write does: 'ok', 'same', a key of REFUSALS, 'gateway' or 'cut'.
  write: 'ok',
  // How long a write takes to answer, in milliseconds.
  delay: 0,
};
const calls = [];
const fake = createServer(async (req, res) => {
  res.setHeader('content-type', 'application/json');
  let body = ''; for await (const chunk of req) body += chunk;
  const bearer = req.headers.authorization === `Bearer ${token}`;
  if (req.url === '/auth/v1/user') {
    if (!bearer || !state.signedIn) { res.writeHead(401); res.end('{"message":"not authenticated"}'); return; }
    res.end(JSON.stringify(user)); return;
  }
  if (!req.url?.startsWith('/rest/v1/')) { res.writeHead(401); res.end('{}'); return; }
  const signedIn = bearer && state.signedIn;
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;
  const payload = body ? JSON.parse(body) : null;
  calls.push({ method: req.method, path, payload, signedIn, query: Object.fromEntries(url.searchParams.entries()) });
  const send = (value) => res.end(JSON.stringify(value));
  const broken = (what) => { res.writeHead(500); return send({ code: 'XX000', message: `SYNTHETIC ${what} failure`, details: null, hint: null }); };
  const name = path.startsWith('/rest/v1/rpc/') ? path.slice('/rest/v1/rpc/'.length) : null;
  if (name === 'is_privileged') return send(signedIn && (state.governance || state.owner));
  if (name === 'has_role') return send(signedIn && ({ governance_admin: state.governance, platform_admin: state.owner, scholarly_panel_member: state.board }[payload?.p_role_code] ?? false));
  if (name === 'setting_bool') return send(payload?.p_key === 'governance.scholar_board_active' ? state.convened : false);
  if (name && WRITES.includes(name)) {
    if (state.delay) await new Promise((r) => setTimeout(r, state.delay));
    if (state.write === 'gateway') { res.writeHead(502, { 'content-type': 'text/html' }); return res.end('<html>SYNTHETIC gateway</html>'); }
    if (state.write === 'cut') { req.socket.destroy(); return; }
    if (state.write !== 'ok' && state.write !== 'same') { const [status, error] = REFUSALS[state.write]; res.writeHead(status); return send({ details: null, hint: null, ...error }); }
    const changed = state.write === 'ok';
    const rows = state.rows;
    if (name === 'set_reviewer_status') {
      if (changed) for (const r of rows.reviewers) if (r.id === payload.p_reviewer_profile_id) r.reviewer_status = payload.p_status;
      return send({ reviewerProfileId: payload.p_reviewer_profile_id, status: payload.p_status, changed, note: payload.p_note });
    }
    if (name === 'verify_reviewer_qualification') {
      if (changed) for (const q of rows.qualifications) if (q.id === payload.p_qualification_id) { q.verification_status = payload.p_decision; q.verified_by = user.id; q.valid_until = payload.p_valid_until; }
      return send({ qualificationId: payload.p_qualification_id, verificationStatus: payload.p_decision, changed, validUntil: payload.p_valid_until });
    }
    if (name === 'set_reviewer_authorization') {
      if (changed) rows.grants.push({ id: uuid('c', rows.grants.length + 1), reviewer_profile_id: payload.p_reviewer_profile_id, subject_area_id: payload.p_subject_area_id, review_scope: payload.p_review_scope, status: payload.p_status, approver: user.id, approved_at: '2026-11-29T08:00:00Z', effective_from: '2026-11-29T08:00:00Z', effective_until: payload.p_effective_until });
      return send({ authorizationId: uuid('c', rows.grants.length), status: payload.p_status, changed, effectiveUntil: payload.p_effective_until });
    }
    if (changed) for (const c of rows.conflicts) if (c.id === payload.p_declaration_id) { c.status = payload.p_status; c.resolution_notes = payload.p_resolution_notes; c.assessed_by = user.id; }
    return send({ declarationId: payload.p_declaration_id, status: payload.p_status, changed });
  }
  const table = path.slice('/rest/v1/'.length);
  const shown = state.register === 'board' ? state.rows.reviewers.filter((r) => r.reviewer_status === 'active') : state.rows.reviewers;
  const ofShown = (rows) => rows.filter((row) => shown.some((r) => r.id === row.reviewer_profile_id));
  if (name === 'reviewer_authorization_register') {
    if (!signedIn) {
      res.writeHead(401);
      return send({ code: '42501', message: 'SYNTHETIC sign-in required for the private authorization register', details: null, hint: null });
    }
    if (state.register === 'broken') return broken('authorization register');
    const requested = Array.isArray(payload?.p_reviewer_profile_ids)
      ? payload.p_reviewer_profile_ids
      : null;
    const privilegedReader = state.owner || state.governance;
    const visibleProfiles = new Set(state.rows.reviewers
      .filter((reviewer) => (requested === null || requested.includes(reviewer.id))
        && (privilegedReader || reviewer.user_id === user.id))
      .map((reviewer) => reviewer.id));
    // The SECURITY DEFINER RPC filters rows by caller; an ordinary signed-in
    // reader gets an empty list, not boolean false and not a permission error.
    return send(state.register === 'empty' ? [] : state.rows.grants
      .filter((grant) => visibleProfiles.has(grant.reviewer_profile_id)));
  }
  if (table === 'reviewer_profiles') {
    if (state.register === 'broken') return broken('register');
    return send(state.register === 'empty' ? [] : shown);
  }
  if (table === 'reviewer_qualifications') return send(state.register === 'full' ? ofShown(state.rows.qualifications) : []);
  if (table === 'reviewer_subject_authorizations') {
    const selected = url.searchParams.get('select');
    if (selected !== 'reviewer_profile_id, subject_area_id, review_scope') {
      res.writeHead(403);
      return send({ code: '42501', message: 'SYNTHETIC only authorization identifiers may be selected', details: null, hint: null });
    }
    const publicRows = state.register === 'empty' ? [] : ofShown(state.rows.grants).filter((grant) => {
      const reviewer = state.rows.reviewers.find((row) => row.id === grant.reviewer_profile_id);
      const from = Date.parse(grant.effective_from ?? '');
      const until = grant.effective_until ? Date.parse(grant.effective_until) : Infinity;
      return reviewer?.reviewer_status === 'active'
        && grant.status === 'active'
        && Number.isFinite(from) && from <= Date.now()
        && until > Date.now();
    }).map(({ reviewer_profile_id, subject_area_id, review_scope }) => ({
      reviewer_profile_id, subject_area_id, review_scope,
    }));
    return send(publicRows);
  }
  if (table === 'reviewer_conflict_declarations') return send(state.register === 'full' ? ofShown(state.rows.conflicts) : []);
  if (table === 'subject_areas') {
    if (state.subjects === 'broken') return broken('subjects');
    // The names of the subjects some rows point at, or the list a grant is chosen from.
    const ids = url.searchParams.get('id');
    return send(ids ? SUBJECTS.filter((s) => ids.includes(s.id)).map(({ id, name: n }) => ({ id, name: n })) : SUBJECTS);
  }
  if (table === 'user_profiles') {
    // The names of whoever decided something, or the reader's own profile for the menu.
    const ids = url.searchParams.get('user_id') ?? '';
    if (ids.startsWith('in.')) return send(ids.includes(user.id) ? [{ user_id: user.id, display_name: 'Synthetic owner' }] : []);
    return send(signedIn ? [{ display_name: 'Synthetic owner', account_status: 'active', deleted_at: null, preferred_language: 'en', timezone: null }] : []);
  }
  if (name === 'notification_badge') return send(0);
  if (name) return send(false);
  return send([]);
});
await new Promise((r) => fake.listen(0, '127.0.0.1', r));
const reservation = createServer(); await new Promise((r) => reservation.listen(0, '127.0.0.1', r));
const port = reservation.address().port; await new Promise((r) => reservation.close(r));
const root = resolve(import.meta.dirname, '..');
const smokeDistDir = `.next-smoke-reviewers-${process.pid}`;
const smokeTsconfig = `tsconfig.smoke-${process.pid}.json`;
copyFileSync(resolve(root, 'web/tsconfig.json'), resolve(root, 'web', smokeTsconfig));
const next = spawn(process.execPath, [resolve(root, 'node_modules/next/dist/bin/next'), 'dev', '-H', '0.0.0.0', '-p', String(port)], {
  cwd: resolve(root, 'web'), detached: true,
  env: { PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR, NEXT_TELEMETRY_DISABLED: '1', AYAHSPRING_NEXT_DIST_DIR: smokeDistDir, AYAHSPRING_NEXT_TSCONFIG_PATH: smokeTsconfig, NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${fake.address().port}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'fake-anon' },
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
  const read = (table) => calls.filter((c) => c.path === `/rest/v1/${table}`);
  // One reviewer's card, from its opening tag to the next card's.
  const card = (html, who) => { const at = html.indexOf(who); assert.ok(at > 0, `no card for ${who}`); const from = html.lastIndexOf('<section', at); const to = html.indexOf('<section', at); return html.slice(from, to < 0 ? undefined : to); };

  const ENGLISH = ['Reviewer register', 'Administration', 'Waiting to be checked', 'Verified reviewer', 'Barred by', 'Subjects:', 'Everybody', 'Suspended', 'No longer reviewing', 'Applied', 'Checked', 'May review', 'Decide their status', 'Record it', 'Qualifications:', 'Degree', 'Not accepted', 'Expired', 'Decided by', 'Valid until', 'Last day', 'In force', 'Granted', 'Scholarly', 'Technical', 'Declarations:', 'Could profit', 'About every course', 'Assessed by', 'Reason recorded', 'Choose one', 'Assign reviews', 'Untitled', 'Unnamed', 'Not yet'];

  // Signed out: to the sign-in page, and the register is not read.
  let response = await request('/admin/reviewers', { 'accept-language': 'en' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/sign-in?next=/admin/reviewers');
  assert.equal(read('reviewer_profiles').length, 0);
  // A support agent, who is staff and runs no part of this: back to the staff page, register not read.
  state.owner = false;
  response = await request('/admin/reviewers', { cookie, 'accept-language': 'en' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/admin');
  // A member of a board the owner has not convened: the same.
  state.board = true;
  response = await request('/admin/reviewers', { cookie, 'accept-language': 'en' });
  assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/admin');
  assert.equal(read('reviewer_profiles').length, 0);
  state.board = false; state.owner = true;

  // --------------------------------------------------------------- the owner
  let full = await page('/admin/reviewers', { cookie, 'accept-language': 'en' });
  let en = inner(full);
  if (process.env.SMOKE_DUMP) (await import('node:fs')).writeFileSync(process.env.SMOKE_DUMP, en);
  assert.ok(htmlRoot(full).includes('lang="en"') && htmlRoot(full).includes('dir="ltr"'));
  assert.ok(full.includes('<title>Reviewer register'), 'the English title');
  has(en, [
    '<div class="container section pcon-page rreg-page">', '<p class="eyebrow"><a href="/admin">Administration</a></p>', '<h1>Reviewer register</h1>',
    '<p class="lede">Who may review, what each person is qualified for, and what each has to stand aside from. Verifying a person here is what lets a review be assigned to them, and a reviewer’s approval is what lets a course be published.</p>',
    // Counts follow a colon. One person is barred, by two declarations.
    '<div class="notice" data-rreg-state="read"><p class="panel-facts"><strong>Waiting to be checked: 2</strong><span>Verified reviewers: 1</span><span>Barred by a declaration: 1</span><span>Subjects: 2</span></p></div>',
    '<ul class="muted pcon-small rreg-rules"><li>Recording somebody as a verified reviewer is what checking them means.',
    // What a suspension does is said before anybody chooses it (migration 375).
    '<li data-rreg-rule="suspends">Suspending somebody cancels the reviews they have open, closes the courses they were assigned, and sets aside every approval they gave: those courses need a fresh review by another reviewer before they can be published. A course already published stays published. Reinstating them later does not bring any of this back.</li>',
    '<li>The document behind a qualification is not shown on any screen.', '<li>A subject can be granted only to a verified reviewer who has a checked qualification in it.', '<li>Two answers let this reviewer be assigned again:',
    '<nav class="rreg-groups" aria-label="Reviewer register"><a class="btn tiny " aria-current="page" data-rreg-group="all" href="/admin/reviewers">Everybody</a><a class="btn tiny ghost" data-rreg-group="waiting" href="/admin/reviewers?show=waiting">Waiting to be checked</a><a class="btn tiny ghost" data-rreg-group="verified" href="/admin/reviewers?show=verified">Verified</a><a class="btn tiny ghost" data-rreg-group="closed" href="/admin/reviewers?show=closed">Suspended or no longer reviewing</a></nav>',
    '<p class="panel-facts pcon-foot"><a href="/admin/reviews">Assign reviews</a><a href="/admin">Administration</a></p>',
  ], 'English register');
  const privateRegisterRead = asked('reviewer_authorization_register').at(-1);
  assert.deepEqual(privateRegisterRead?.payload, { p_reviewer_profile_ids: R.slice(1) },
    'the owner did not use the caller-scoped private authorization register');
  assert.equal(read('reviewer_subject_authorizations').length, 0,
    'the owner read private authorization details directly from the table');
  assert.equal(count(en, '<section class="card pcon-panel" data-rreg-reviewer='), 5);
  // The owner is told nothing about what they cannot do, and with one verified reviewer nothing about there being none.
  lacks(en, ['data-rreg-reader', 'data-rreg-why="none-verified"', 'data-rreg-state="none"', 'data-rreg-state="unread"'], 'English register');

  // A verified reviewer: a name and a biography in their own direction, and one subject in force of the three the register calls granted.
  const aisha = card(en, 'عائشة بنت أحمد');
  has(aisha, [
    '<section class="card pcon-panel" data-rreg-reviewer="active"><h2 dir="auto">عائشة بنت أحمد</h2><p class="muted panel-facts"><strong data-rreg-status="true">Verified reviewer</strong></p>',
    '<dl class="facts"><div><dt>Applied</dt><dd>Nov 1, 2026</dd></div><div><dt>Checked</dt><dd>Nov 2, 2026</dd></div><div><dt>Checked by</dt><dd dir="auto">Synthetic owner</dd></div><div><dt>May review</dt><dd data-rreg-may="1"><span class="panel-facts"><span><bdi>Fiqh</bdi> (Scholarly)</span></span></dd></div></dl>',
    '<p class="muted" dir="auto">درّست الفقه عشرين سنة.</p>',
    '<div class="notice warn" data-rreg-barred="2">A declaration below bars this reviewer from being assigned, to every course or to one, until it is heard. Declarations that bar: 2</div>',
    // Their status: nothing chosen, and not the status they have.
    '<div class="pcon-act" data-rreg="status"><form class="pcon-fields" noValidate="">', '>Decide their status</label>', '<option value="" selected="">Choose one</option><option value="suspended">Suspended</option><option value="inactive">No longer reviewing</option></select>',
    '>Why. Required to suspend them or to end their reviewing.</label>', 'type="text" dir="auto" autoComplete="off" maxLength="1000" value=""/><button type="submit" class="btn secondary">Record it</button>',
    '<div class="pcon-cases" data-rreg-part="qualifications"><h3>Qualifications: 5</h3>',
    '<li data-rreg-qualification="verified"><p dir="auto"><strong>إجازة في الفقه</strong></p><p class="muted panel-facts"><strong>Checked</strong><span>Ijazah</span><span><bdi>دار العلوم</bdi></span><span><bdi>Fiqh</bdi></span></p><p class="muted panel-facts"><span>Decided by: \u2068Synthetic owner\u2069</span><span>Valid until: Mar 31, 2099</span></p></li>',
    // One that waits has the control, with no day filled in.
    `<li data-rreg-qualification="pending"><p dir="auto"><strong>Doctorate ${LONG}</strong></p><p class="muted panel-facts"><strong>Waiting to be checked</strong><span>Degree</span><span><bdi>التفسير</bdi></span></p><div class="pcon-act" data-rreg="qualification">`,
    '>Last day it is valid (optional)</label>', 'type="date" dir="ltr" value=""/><div class="pcon-buttons"><button type="button" class="btn" data-rreg-decide="verified">Record it as checked</button><button type="button" class="btn secondary" data-rreg-decide="rejected">Record it as not accepted</button></div>',
    // The row says verified and the day is over: expired, with the day it was valid until, and no control.
    '<li data-rreg-qualification="expired"><p dir="auto"><strong>Tafsir certificate</strong></p><p class="muted panel-facts"><strong>Expired</strong><span>Certificate</span><span><bdi>Synthetic College</bdi></span><span><bdi>التفسير</bdi></span></p><p class="muted panel-facts"><span>Valid until: Jan 31, 2020</span></p></li>',
    // One that names no subject says nothing about a subject.
    '<li data-rreg-qualification="rejected"><p dir="auto"><strong>Ten years of teaching</strong></p><p class="muted panel-facts"><strong>Not accepted</strong><span>Experience</span></p><p class="muted panel-facts"><span>Decided by: \u2068Synthetic owner\u2069</span></p></li>',
    // No title, a kind the page has no word for, and a subject the list no longer has.
    '<li data-rreg-qualification="pending"><p dir="auto"><strong>Untitled</strong></p><p class="muted panel-facts"><strong>Waiting to be checked</strong><span><bdi>A subject that is no longer listed</bdi></span></p><div class="pcon-act" data-rreg="qualification">',
    // Five grants, one in force.
    '<div class="pcon-cases" data-rreg-part="grants"><h3>What they may review. In force: 1</h3>',
    '<li data-rreg-grant="inForce"><p class="panel-facts"><strong><bdi>Fiqh</bdi></strong><span>Scholarly</span><strong>In force</strong></p><p class="muted panel-facts"><span>Granted by: \u2068Synthetic owner\u2069</span><span>Valid until: Mar 31, 2099</span></p></li>',
    '<li data-rreg-grant="qualification"><p class="panel-facts"><strong><bdi>التفسير</bdi></strong><span>Technical</span><strong>Granted, not in force</strong></p><p class="muted panel-facts"><span>Granted by: \u2068Synthetic owner\u2069</span></p><p class="muted pcon-small" data-rreg-why="qualification">Not in force: they have no checked qualification in this subject that is still valid.</p></li>',
    '<li data-rreg-grant="ended"><p class="panel-facts"><strong><bdi>Fiqh</bdi></strong><span>Technical</span><strong>Granted, not in force</strong></p><p class="muted panel-facts"><span>Valid until: Jan 31, 2020</span></p><p class="muted pcon-small" data-rreg-why="ended">Not in force: its last day has passed.</p></li>',
    '<li data-rreg-grant="held"><p class="panel-facts"><strong><bdi>التفسير</bdi></strong><span>Scholarly</span><strong>Suspended</strong></p><p class="muted panel-facts"><span>Granted by: \u2068Synthetic owner\u2069</span></p></li>',
    '<li data-rreg-grant="held"><p class="panel-facts"><strong><bdi>A subject that is no longer listed</bdi></strong><span>Scholarly</span><strong>Not yet granted</strong></p></li>',
    // A grant: three lists with nothing chosen in any, and a day nobody typed.
    `<div class="pcon-act" data-rreg="grant"><form class="pcon-fields" noValidate="">`, `<option value="" selected="">Choose one</option><option value="${S1}">Fiqh</option><option value="${S2}">التفسير</option></select>`,
    '>Kind of review</label>', '<option value="" selected="">Choose one</option><option value="scholarly">Scholarly</option><option value="technical">Technical</option></select>',
    '>What becomes of it</label>', '<option value="" selected="">Choose one</option><option value="pending">Not yet granted</option><option value="active">Granted</option><option value="suspended">Suspended</option><option value="revoked">Revoked</option></select>',
    // Three declarations. The two that bar can be heard; the one that bars already is not offered "bars" again.
    '<div class="pcon-cases" data-rreg-part="declarations"><h3>Declarations: 3</h3>',
    '<li data-rreg-declaration="declared"><p class="panel-facts"><strong>Declared, waiting to be assessed</strong><span>Could profit from it</span><span>About every course</span></p><p dir="auto">أملك حصة في دار النشر.</p><div class="pcon-act" data-rreg="conflict">',
    '<option value="" selected="">Choose one</option><option value="under_assessment">Being assessed</option><option value="accepted">Heard, and not a barrier</option><option value="disqualifying">Bars the assignment</option><option value="resolved">Resolved</option></select>',
    `<li data-rreg-declaration="disqualifying"><p class="panel-facts"><strong>Bars the assignment</strong><span>Wrote it</span><span>About one course version</span></p><p dir="auto">I wrote ${LONG}</p><p class="muted">Assessed by: \u2068Synthetic owner\u2069</p><p class="muted">Reason recorded: \u2068كتب الدورة التي تُراجَع.\u2069</p><div class="pcon-act" data-rreg="conflict">`,
    '<option value="" selected="">Choose one</option><option value="under_assessment">Being assessed</option><option value="accepted">Heard, and not a barrier</option><option value="resolved">Resolved</option></select>',
    '>Why. Required to say it is not a barrier, or that it bars them.</label>',
    // Heard, and no longer a bar: no control, and no word for a kind the page does not know.
    '<li data-rreg-declaration="accepted"><p class="panel-facts"><strong>Heard, and not a barrier</strong><span>About every course</span></p><p dir="auto">An old colleague.</p><p class="muted">Assessed by: \u2068Synthetic owner\u2069</p><p class="muted">Reason recorded: \u2068Heard on the eleventh.\u2069</p></li>',
  ], 'English card of a verified reviewer');
  assert.equal(count(aisha, 'data-rreg="qualification"'), 2, 'a control for each qualification that waits, and for no other');
  assert.equal(count(aisha, 'data-rreg="conflict"'), 2, 'a control for each declaration that bars, and for no other');
  assert.equal(count(aisha, 'data-rreg="status"'), 1); assert.equal(count(aisha, 'data-rreg="grant"'), 1);
  // Nothing is chosen or filled in anywhere on the page.
  assert.equal(count(en, 'selected=""'), count(en, '<option value="" selected="">Choose one</option>'), 'something other than "Choose one" is selected');
  assert.equal(count(en, 'value=""/>'), count(en, '<input '), 'a box was filled in beforehand');
  // An applicant: nothing recorded, and nothing said about what they could be assigned.
  const applicant = card(en, `Applicant ${LONG}`);
  has(applicant, [
    `<section class="card pcon-panel" data-rreg-reviewer="applicant"><h2 dir="auto">Applicant ${LONG}</h2><p class="muted panel-facts"><strong data-rreg-status="true">Applicant</strong></p><dl class="facts"><div><dt>Applied</dt><dd>Nov 3, 2026</dd></div><div><dt>Checked</dt><dd>Not yet</dd></div><div><dt>May review</dt><dd data-rreg-may="0">Not yet</dd></div></dl>`,
    '<option value="" selected="">Choose one</option><option value="active">Verified reviewer</option><option value="suspended">Suspended</option><option value="inactive">No longer reviewing</option></select>',
    '<h3>Qualifications: 0</h3><p class="muted">Nothing recorded yet.</p>', '<h3>What they may review. In force: 0</h3><p class="muted">Nothing recorded yet.</p>', '<h3>Declarations: 0</h3><p class="muted">Nothing declared.</p>',
  ], 'English card of an applicant');
  lacks(applicant, ['can be assigned only', 'data-rreg-barred', 'Checked by'], 'English card of an applicant');
  // Somebody suspended: the grant still says granted, is not in force, and says why. "May review" promises nothing.
  const yusuf = card(en, '>Yusuf<');
  has(yusuf, [
    '<strong data-rreg-status="true">Suspended</strong>', '<div><dt>Checked</dt><dd>Oct 5, 2026</dd></div><div><dt>May review</dt><dd data-rreg-may="0">—</dd></div></dl>',
    '<option value="" selected="">Choose one</option><option value="active">Verified reviewer</option><option value="inactive">No longer reviewing</option></select>',
    '<h3>What they may review. In force: 0</h3><ul class="pcon-rows"><li data-rreg-grant="status"><p class="panel-facts"><strong><bdi>Fiqh</bdi></strong><span>Scholarly</span><strong>Granted, not in force</strong></p><p class="muted panel-facts"><span>Granted by: \u2068Synthetic owner\u2069</span></p><p class="muted pcon-small" data-rreg-why="status">Not in force: this person is not a verified reviewer now.</p></li></ul>',
    '<li data-rreg-declaration="resolved"><p class="panel-facts"><strong>Resolved</strong><span>Family</span><span>About every course</span></p><p dir="auto">My brother teaches here.</p></li>',
  ], 'English card of a suspended reviewer');
  // Whoever checked them is not somebody this reader is given a name for: no line, rather than an empty one.
  lacks(yusuf, ['Checked by', 'Assessed by', 'data-rreg="conflict"', 'data-rreg="qualification"'], 'English card of a suspended reviewer');
  has(card(en, 'Unnamed reviewer'), ['data-rreg-reviewer="inactive"><h2 dir="auto">Unnamed reviewer</h2>', '<strong data-rreg-status="true">No longer reviewing</strong>', '<dd data-rreg-may="0">—</dd>', '<option value="active">Verified reviewer</option><option value="suspended">Suspended</option></select>'], 'English card of somebody who no longer reviews');
  has(card(en, 'Dr Synthetic'), ['data-rreg-reviewer="pending_verification"', '<strong data-rreg-status="true">Waiting to be checked</strong>', `<p class="muted" dir="auto">Reads ${LONG}</p>`, '<strong>Waiting to be checked</strong><span>Institutional affiliation</span><span><bdi>Synthetic University</bdi></span><span><bdi>Fiqh</bdi></span></p><div class="pcon-act" data-rreg="qualification">'], 'English card of somebody waiting');
  lacks(en, DATABASE_WORDS.filter((w) => !['under_assessment', 'disqualifying', 'pending_verification', 'null'].includes(w)), 'English register');
  // Three of the database's words are on the page only as values a control sends or as marks for a test, never as text.
  const text = (html) => html.replace(/<[^>]*>/g, ' ');
  lacks(text(en), DATABASE_WORDS, 'the text of the English register');

  // Which group is shown.
  const groups = async (show) => { const html = inner(await page(`/admin/reviewers?show=${show}`, { cookie, 'accept-language': 'en' })); return [...html.matchAll(/data-rreg-reviewer="([a-z_]+)"/g)].map((m) => m[1]); };
  assert.deepEqual(await groups('waiting'), ['applicant', 'pending_verification']);
  assert.deepEqual(await groups('verified'), ['active']);
  assert.deepEqual(await groups('closed'), ['suspended', 'inactive']);
  assert.deepEqual(await groups('synthetic_group'), ['active', 'applicant', 'suspended', 'inactive', 'pending_verification']);
  has(inner(await page('/admin/reviewers?show=closed', { cookie, 'accept-language': 'en' })), ['<a class="btn tiny ghost" data-rreg-group="all" href="/admin/reviewers">Everybody</a>', '<a class="btn tiny " aria-current="page" data-rreg-group="closed" href="/admin/reviewers?show=closed">Suspended or no longer reviewing</a>', '<strong>Waiting to be checked: 2</strong><span>Verified reviewers: 1</span>'], 'the closed group');

  // ------------------------------------------------------------------ Arabic
  full = await page('/admin/reviewers', { cookie, 'accept-language': 'ar' });
  const ar = inner(full);
  if (process.env.SMOKE_DUMP) (await import('node:fs')).writeFileSync(`${process.env.SMOKE_DUMP}.ar`, ar);
  assert.ok(htmlRoot(full).includes('lang="ar"') && htmlRoot(full).includes('dir="rtl"'));
  assert.ok(full.includes('<title>سجلّ المراجعين'), 'the Arabic title');
  has(ar, [
    '<div class="container section pcon-page rreg-page">', '<p class="eyebrow"><a href="/admin">الإدارة</a></p>', '<h1>سجلّ المراجعين</h1>',
    '<p class="panel-facts"><strong>بانتظار التحقق: 2</strong><span>المراجعون الموثَّقون: 1</span><span>ممنوعون بسبب إفصاح: 1</span><span>المواد: 2</span></p>',
    '<nav class="rreg-groups" aria-label="سجلّ المراجعين"><a class="btn tiny " aria-current="page" data-rreg-group="all" href="/admin/reviewers">الجميع</a>', 'href="/admin/reviewers?show=closed">الموقوفون أو من لم يعودوا يراجعون</a>',
    '<h2 dir="auto">عائشة بنت أحمد</h2><p class="muted panel-facts"><strong data-rreg-status="true">مراجع موثَّق</strong></p>',
    '<dt>تاريخ التقدّم</dt><dd>1 نوفمبر 2026</dd>', '<dt>المتحقِّق</dt><dd dir="auto">Synthetic owner</dd>', '<dt>يحق له مراجعة</dt><dd data-rreg-may="1"><span class="panel-facts"><span><bdi>Fiqh</bdi> (علمية)</span></span></dd>',
    '<div class="notice warn" data-rreg-barred="2">إفصاح أدناه يمنع تكليف هذا المراجع، في كل الدورات أو في دورة واحدة، إلى أن يُنظر فيه. الإفصاحات المانعة: 2</div>',
    '>قرّر حالته</label>', '<option value="" selected="">اختر واحدًا</option><option value="suspended">موقوف</option><option value="inactive">لم يعد يراجع</option></select>', '>سجّله</button>',
    '<h3>المؤهلات: 5</h3>', '<strong>تم التحقق</strong><span>إجازة</span><span><bdi>دار العلوم</bdi></span><span><bdi>Fiqh</bdi></span></p><p class="muted panel-facts"><span>قرّره: \u2068Synthetic owner\u2069</span><span>صالح حتى: 31 مارس 2099</span></p>',
    `<strong>Doctorate ${LONG}</strong></p><p class="muted panel-facts"><strong>بانتظار التحقق</strong><span>درجة علمية</span>`, '>آخر يوم لصلاحيته (اختياري)</label>', 'data-rreg-decide="verified">سجّله متحقَّقًا منه</button>', 'data-rreg-decide="rejected">سجّله غير مقبول</button>',
    '<strong>منتهي الصلاحية</strong><span>شهادة</span>', '<strong>غير مقبول</strong><span>خبرة</span></p>', '<strong>بلا عنوان</strong></p><p class="muted panel-facts"><strong>بانتظار التحقق</strong><span><bdi>مادة لم تعد في القائمة</bdi></span></p>',
    '<h3>ما يحق له مراجعته. الساري: 1</h3>', '<span>علمية</span><strong>سارية</strong></p><p class="muted panel-facts"><span>منحها: \u2068Synthetic owner\u2069</span>',
    '<span>تقنية</span><strong>ممنوحة، غير سارية</strong>', 'data-rreg-why="qualification">غير سارية: ليس له مؤهل متحقَّق منه في هذه المادة ما زال صالحًا.</p>', 'data-rreg-why="ended">غير سارية: انقضى آخر يوم لها.</p>', 'data-rreg-why="status">غير سارية: هذا الشخص ليس مراجعًا موثَّقًا الآن.</p>',
    '<span>علمية</span><strong>موقوف</strong>', '<strong>لم تُمنح بعد</strong>', '>المادة</label>', '>نوع المراجعة</label>', '>ما يصير إليه</label>',
    '<option value="pending">لم تُمنح بعد</option><option value="active">ممنوحة</option><option value="suspended">موقوف</option><option value="revoked">ملغاة</option>',
    '<h3>الإفصاحات: 3</h3>', '<strong>أُفصح عنه، بانتظار التقييم</strong><span>قد يربح منها</span><span>عن كل الدورات</span></p><p dir="auto">أملك حصة في دار النشر.</p>',
    '<strong>يمنع التكليف</strong><span>هو من كتبها</span><span>عن إصدار واحد من دورة</span>', '<p class="muted">قيّمه: \u2068Synthetic owner\u2069</p><p class="muted">السبب المسجَّل: \u2068كتب الدورة التي تُراجَع.\u2069</p>',
    '<option value="under_assessment">قيد التقييم</option><option value="accepted">سُمع، وليس مانعًا</option><option value="resolved">تم الحل</option></select>',
    '<h2 dir="auto">مراجع بلا اسم</h2>', '<strong data-rreg-status="true">متقدّم</strong>', '<dt>تم التحقق</dt><dd>ليس بعد</dd>', '<h3>الإفصاحات: 0</h3><p class="muted">لم يُفصَح عن شيء.</p>',
    '<a href="/admin/reviews">إسناد المراجعات</a><a href="/admin">الإدارة</a>',
    '<li data-rreg-rule="suspends">إيقاف شخص يُلغي المراجعات المفتوحة لديه، ويُغلق أمامه الدورات التي كُلِّف بها، ويُنحّي كل موافقة أعطاها: تحتاج تلك الدورات إلى مراجعة جديدة من مراجع آخر قبل أن تُنشر. الدورة المنشورة من قبل تبقى منشورة. وإعادته لاحقًا لا تُرجع شيئًا من ذلك.</li>',
  ], 'Arabic register');
  lacks(text(ar), [...ENGLISH, ...DATABASE_WORDS], 'the text of the Arabic register');

  // Counts in the reader's own digits, and a day in their calendar.
  const fa = inner(await page('/admin/reviewers', { cookie, 'accept-language': 'fa' }));
  assert.match(fa, /<p class="panel-facts"><strong>[^<]*: ۲<\/strong><span>[^<]*: ۱<\/span><span>[^<]*: ۱<\/span><span>[^<]*: ۲<\/span><\/p>/u, 'Persian digits in the counts');
  has(fa, ['<dd>۱۰ آبان ۱۴۰۵</dd>', '۱۲ فروردین ۱۴۷۸', 'data-rreg-barred="2">', 'maxLength="1000"'], 'Persian register');
  assert.match(fa, /<h3>[^<]*: ۵<\/h3>/u, 'Persian digits in a heading');
  const bn = inner(await page('/admin/reviewers', { cookie, 'accept-language': 'bn' }));
  assert.match(bn, /<p class="panel-facts"><strong>[^<]*: ২<\/strong><span>[^<]*: ১<\/span>/u, 'Bengali digits in the counts');
  has(bn, ['<dd>১ নভে, ২০২৬</dd>'], 'Bengali register');
  for (const html of [fa, bn]) lacks(text(html), [...ENGLISH.filter((w) => !['Administration'].includes(w)), ...DATABASE_WORDS], 'a register in another language');

  // A language held for review is given the page in English, marked as English.
  has(inner(await page('/admin/reviewers', { cookie, 'accept-language': 'ha' })), ['<div class="container section pcon-page rreg-page" lang="en" dir="ltr">', '<h1>Reviewer register</h1>', '>Record it</button>'], 'held-language register');

  // -------------------------------------------------------- governance staff
  state.owner = false; state.governance = true;
  en = inner(await page('/admin/reviewers', { cookie, 'accept-language': 'en' }));
  has(en, [
    '<p data-rreg-reader="governance">Qualifications are checked by the owner, or by the scholarly board while the owner has it convened. You can still verify the person and grant the subjects they may review.</p>',
    'data-rreg="status"', 'data-rreg="grant"', 'data-rreg="conflict"', '<strong>Waiting to be checked</strong><span>Degree</span>',
  ], 'English register for governance staff');
  // No control over a qualification, and nothing the owner alone is told.
  lacks(en, ['data-rreg="qualification"', 'data-rreg-decide', 'Record it as checked', 'Record it as not accepted', 'data-rreg-reader="board"'], 'English register for governance staff');
  assert.equal(count(en, '<li>'), 4, 'governance staff are told the four rules');
  const sw = inner(await page('/admin/reviewers', { cookie, 'accept-language': 'sw' }));
  has(sw, ['<p data-rreg-reader="governance">', 'data-rreg="status"'], 'Swahili register for governance staff');
  lacks(sw, ['data-rreg="qualification"'], 'Swahili register for governance staff');
  lacks(text(sw), [...ENGLISH, ...DATABASE_WORDS], 'the text of the Swahili register');

  // ------------------------------------------ a member of the convened board
  // The private register RPC filters to owners/governance; this board reader gets
  // an empty array, and never reads authorization columns from the table.
  const privateReadsBeforeBoard = asked('reviewer_authorization_register').length;
  const directAuthorizationReadsBeforeBoard = read('reviewer_subject_authorizations').length;
  const qualificationReadsBeforeBoard = read('reviewer_qualifications').length;
  const conflictReadsBeforeBoard = read('reviewer_conflict_declarations').length;
  state.governance = false; state.board = true; state.convened = true; state.register = 'board';
  en = inner(await page('/admin/reviewers', { cookie, 'accept-language': 'en' }));
  has(en, [
    '<p data-rreg-reader="board">As a member of the convened scholarly board, you may check a qualification. This page cannot show you the qualifications that are waiting: only the owner and the governance team can read them.</p>',
    '<strong>Waiting to be checked: 0</strong><span>Verified reviewers: 1</span><span>Barred by a declaration: 0</span><span>Subjects: 2</span>',
    '<ul class="muted pcon-small rreg-rules"><li>The document behind a qualification is not shown on any screen. Checking one is a judgement made from a document held outside this site, recorded with who made it and when.</li></ul>',
    '<h3>Qualifications: 0</h3><p class="muted">Nothing recorded yet.</p>', '<h3>Declarations: 0</h3><p class="muted">Nothing declared.</p>',
    // The private RPC returns no rows to this role; it must not fabricate a grant standing.
    '<dd data-rreg-may="0">Not yet</dd>', '<h3>What they may review. In force: 0</h3>',
    '<p class="muted">No subject has been granted. Until one is, this reviewer can be assigned only to a course version that names no subject to review.</p>',
  ], 'English register for a board member');
  assert.equal(count(en, 'data-rreg-reviewer='), 1);
  lacks(en, ['data-rreg="status"', 'data-rreg="grant"', 'data-rreg="conflict"', 'data-rreg="qualification"', 'data-rreg-grant=', 'data-rreg-declaration=', 'Decide their status', 'data-rreg-reader="governance"', 'data-rreg-why="none-verified"', '<button'], 'English register for a board member');
  assert.equal(asked('reviewer_authorization_register').length, privateReadsBeforeBoard + 1,
    'the board register did not use the caller-scoped private RPC');
  const boardAuthorizationRead = asked('reviewer_authorization_register').at(-1);
  assert.equal(boardAuthorizationRead?.signedIn, true);
  assert.deepEqual(boardAuthorizationRead?.payload, { p_reviewer_profile_ids: [R[1]] });
  assert.equal(read('reviewer_subject_authorizations').length, directAuthorizationReadsBeforeBoard,
    'the board queried authorization rows directly instead of using the private-register boundary');
  assert.equal(read('reviewer_qualifications').length, qualificationReadsBeforeBoard + 1,
    'the board did not exercise its RLS-limited qualification read');
  assert.equal(read('reviewer_conflict_declarations').length, conflictReadsBeforeBoard + 1,
    'the board did not exercise the conflict read policy');
  state.board = false; state.convened = false; state.owner = true; state.register = 'full';

  // ------------------------------------------------------------ nobody yet
  state.register = 'empty';
  en = inner(await page('/admin/reviewers', { cookie, 'accept-language': 'en' }));
  has(en, [
    '<strong>Waiting to be checked: 0</strong><span>Verified reviewers: 0</span><span>Barred by a declaration: 0</span><span>Subjects: 2</span></p><p data-rreg-why="none-verified">Nobody is a verified reviewer yet, so no review can be assigned and no course can be published. A person applies for themselves, on their own review page; staff cannot make somebody else a reviewer. The application is then checked here.</p>',
    '<p class="muted" data-rreg-state="none">Nobody has applied to review yet. A person applies for themselves, on their own review page; staff cannot make somebody else a reviewer.</p>',
  ], 'English register with nobody in it');
  lacks(en, ['data-rreg-reviewer', 'rreg-groups', '<button', 'data-rreg-state="empty-group"'], 'English register with nobody in it');
  // Somebody in the register and nobody in the group that was asked for.
  state.register = 'full';
  const everybody = state.rows.reviewers; state.rows.reviewers = everybody.slice(0, 1);
  en = inner(await page('/admin/reviewers?show=closed', { cookie, 'accept-language': 'en' }));
  has(en, ['<p class="muted" data-rreg-state="empty-group">Nobody in this group.</p>', 'rreg-groups'], 'English register, an empty group');
  lacks(en, ['data-rreg-reviewer', 'data-rreg-state="none"'], 'English register, an empty group');
  state.rows.reviewers = everybody;

  // ------------------------------------- a register that could not be read
  state.register = 'broken';
  const fr = inner(await page('/admin/reviewers', { cookie, 'accept-language': 'fr' }));
  has(fr, ['<div class="container section pcon-page rreg-page">', '<a href="/admin">Administration</a>', '<div class="notice error" role="alert" data-rreg-state="unread">'], 'French register, unread');
  // Not "nobody has applied": nobody knows that. And no control to press against a register nobody read.
  lacks(fr, ['data-rreg-state="none"', 'data-rreg-state="read"', 'data-rreg-reviewer', '<button', 'SYNTHETIC', 'could not be read', 'data-rreg-why'], 'French register, unread');
  en = inner(await page('/admin/reviewers', { cookie, 'accept-language': 'en' }));
  has(en, ['<h1>Reviewer register</h1>', '<div class="notice error" role="alert" data-rreg-state="unread">The register could not be read just now. Nothing was changed. Try again in a moment.</div><p><a href="/admin">Administration</a></p>'], 'English register, unread');
  state.register = 'full';
  assert.ok(logs.includes('admin/reviewers: the register could not be read: SYNTHETIC register failure'), 'the failure was not logged');
  // The subjects alone could not be read: a grant cannot be offered without them, so the page says the same.
  state.subjects = 'broken';
  en = inner(await page('/admin/reviewers', { cookie, 'accept-language': 'en' }));
  has(en, ['data-rreg-state="unread">The register could not be read just now.'], 'English register, subjects unread');
  lacks(en, ['data-rreg-reviewer', 'SYNTHETIC'], 'English register, subjects unread');
  state.subjects = 'ok';
  // Nothing was written by reading.
  for (const name of WRITES) assert.equal(asked(name).length, 0, `${name} was called by a page load`);

  console.log('Admin reviewers page: signed out goes to sign-in, and a support agent and a member of a board that is not convened go back to the staff page, with the register not read; English and Arabic each whole; counts and days in Persian and Bengali; a held language is given English in a marked frame; a grant the register calls granted is listed under "May review" only while it is in force and says why when it is not; a qualification that names no subject says nothing about one; nothing is chosen beforehand; governance staff are handed no control over a qualification and a board member no other; the three groups; an empty register, an empty group, and a register or a list of subjects that could not be read.');

  // ------------------------------------------------------------- the route
  const post = async (body, { signedIn = true, raw = false } = {}) => {
    const reply = await fetch(`${origin}/api/admin/reviewers`, { method: 'POST', headers: { 'content-type': 'application/json', ...(signedIn ? { cookie } : {}) }, body: raw ? body : JSON.stringify(body), signal: AbortSignal.timeout(60000) });
    return { status: reply.status, body: await reply.json() };
  };
  const written = () => calls.filter((c) => WRITES.some((name) => c.path === `/rest/v1/rpc/${name}`));
  const refusal = async (body, status, code, label, extra = {}) => {
    const before = written().length;
    const reply = await post(body);
    assert.equal(reply.status, status, `${label}: ${JSON.stringify(reply.body)}`);
    assert.equal(reply.body.ok, false, label); assert.equal(reply.body.code, code, label);
    for (const [key, value] of Object.entries(extra)) assert.equal(reply.body[key], value, `${label}: ${key}`);
    assert.equal(typeof reply.body.message, 'string');
    for (const words of ['SYNTHETIC', 'governance admin may', 'authoris', 'no reviewer profile', 'is closed', 'no subject area', 'validity window', 'synthetic_']) assert.ok(!reply.body.message.includes(words), `${label}: the reply carries the database’s sentence: ${reply.body.message}`);
    return written().length - before;
  };
  const status = (over = {}) => ({ action: 'status', reviewerProfileId: R[2], status: 'active', note: null, ...over });
  const verify = (over = {}) => ({ action: 'verify-qualification', qualificationId: Q[2], decision: 'verified', validUntil: null, ...over });
  const grant = (over = {}) => ({ action: 'authorization', reviewerProfileId: R[1], subjectAreaId: S1, scope: 'scholarly', status: 'active', effectiveUntil: null, ...over });
  const assess = (over = {}) => ({ action: 'assess-conflict', declarationId: C[1], status: 'resolved', notes: null, ...over });

  // Who may ask. Nobody who may not is passed on to the database.
  let reply = await post(status(), { signedIn: false });
  assert.deepEqual([reply.status, reply.body.ok, reply.body.code], [401, false, 'signedOut']);
  state.owner = false;
  for (const body of [status(), verify(), grant(), assess()]) assert.equal(await refusal(body, 403, 'notYours', `a support agent, ${body.action}`), 0);
  // A board member: one thing, and only while the board is convened.
  state.board = true;
  assert.equal(await refusal(verify(), 403, 'notYours', 'a board that is not convened'), 0);
  state.convened = true;
  for (const body of [status(), grant(), assess()]) assert.equal(await refusal(body, 403, 'notYours', `a board member, ${body.action}`), 0);
  state.write = 'same';
  reply = await post(verify());
  assert.deepEqual([reply.status, reply.body], [200, { ok: true, verificationStatus: 'verified', changed: false }]);
  assert.deepEqual(asked('verify_reviewer_qualification').at(-1).payload, { p_qualification_id: Q[2], p_decision: 'verified', p_valid_until: null });
  state.board = false; state.convened = false; state.owner = true;

  // What the route refuses for itself: the database is asked nothing.
  reply = await post('{', { raw: true });
  assert.deepEqual([reply.status, reply.body.code], [400, 'refused']);
  for (const [body, label] of [[{ action: 'synthetic_action' }, 'an action nobody wrote'], [status({ reviewerProfileId: 'r1' }), 'no id'], [verify({ qualificationId: null }), 'no qualification'], [grant({ reviewerProfileId: '' }), 'no reviewer'], [assess({ declarationId: 12 }), 'a number for an id']]) {
    assert.equal(await refusal(body, 400, 'refused', label), 0, label);
  }
  for (const [body, code, label, extra] of [
    [status({ status: '' }), 'choose', 'no status chosen'], [status({ status: 'applicant' }), 'choose', 'back to applicant'], [status({ status: 'synthetic_status' }), 'choose', 'a status nobody wrote'],
    [status({ status: 'suspended' }), 'reason', 'suspended without a reason'], [status({ status: 'inactive', note: '   ' }), 'reason', 'ended with a reason of spaces'],
    [status({ status: 'suspended', note: 'x'.repeat(1001) }), 'long', 'a reason of 1001 letters', { max: 1000 }],
    [verify({ decision: 'pending' }), 'choose', 'a decision that is not one'], [verify({ validUntil: '31/01/2099' }), 'date', 'a day the wrong way round'], [verify({ validUntil: '2099-02-30' }), 'date', 'the thirtieth of February'],
    [verify({ validUntil: '2020-01-31' }), 'past', 'a last day that is over'], [verify({ decision: 'rejected', validUntil: '2020-01-31' }), 'past', 'not accepted, with a last day that is over'],
    [grant({ subjectAreaId: '' }), 'choose', 'no subject'], [grant({ scope: '' }), 'choose', 'no kind of review'], [grant({ scope: 'panel' }), 'choose', 'a kind nobody wrote'], [grant({ status: '' }), 'choose', 'no outcome'],
    [grant({ effectiveUntil: 'tomorrow' }), 'date', 'a day in words'], [grant({ effectiveUntil: '2020-01-31' }), 'past', 'a grant whose last day is over'],
    [assess({ status: '' }), 'choose', 'no assessment'], [assess({ status: 'declared' }), 'choose', 'back to declared'], [assess({ status: 'accepted' }), 'reason', 'not a barrier, without a reason'], [assess({ status: 'disqualifying', notes: '' }), 'reason', 'bars, without a reason'],
    [assess({ status: 'accepted', notes: 'x'.repeat(2001) }), 'long', 'a reason of 2001 letters', { max: 2000 }],
  ]) assert.equal(await refusal(body, 422, code, label, extra ?? {}), 0, `${label}: the database was asked`);

  // What is sent on. A day is sent as the last moment of that day.
  state.write = 'ok';
  reply = await post(status({ status: 'suspended', note: '  Stopped answering.  ' }));
  assert.deepEqual([reply.status, reply.body], [200, { ok: true, status: 'suspended', changed: true }]);
  assert.deepEqual(asked('set_reviewer_status').at(-1).payload, { p_reviewer_profile_id: R[2], p_status: 'suspended', p_note: 'Stopped answering.' });
  reply = await post(verify({ validUntil: '2099-03-31' }));
  assert.deepEqual([reply.status, reply.body], [200, { ok: true, verificationStatus: 'verified', changed: true }]);
  assert.deepEqual(asked('verify_reviewer_qualification').at(-1).payload, { p_qualification_id: Q[2], p_decision: 'verified', p_valid_until: '2099-03-31T23:59:59.999Z' });
  reply = await post(grant({ effectiveUntil: '2099-03-31', scope: 'technical' }));
  assert.deepEqual([reply.status, reply.body], [200, { ok: true, status: 'active', changed: true }]);
  assert.deepEqual(asked('set_reviewer_authorization').at(-1).payload, { p_reviewer_profile_id: R[1], p_subject_area_id: S1, p_review_scope: 'technical', p_status: 'active', p_effective_until: '2099-03-31T23:59:59.999Z' });
  reply = await post(assess({ status: 'accepted', notes: ' Heard. ' }));
  assert.deepEqual([reply.status, reply.body], [200, { ok: true, status: 'accepted', changed: true }]);
  assert.deepEqual(asked('assess_reviewer_conflict').at(-1).payload, { p_declaration_id: C[1], p_status: 'accepted', p_resolution_notes: 'Heard.' });
  // What the register already held: said, not passed off as a change.
  state.write = 'same';
  reply = await post(status());
  assert.deepEqual([reply.status, reply.body], [200, { ok: true, status: 'active', changed: false }]);

  // What the database refuses, by name; its own sentence stays where it was said.
  for (const [write, body, httpStatus, code, extra] of [
    ['notYours', status(), 403, 'notYours'], ['ownerOnly', verify(), 403, 'notYours'], ['denied', grant(), 403, 'notYours'],
    ['choose', verify(), 422, 'choose'], ['reason', status({ status: 'suspended', note: 'x' }), 422, 'reason'],
    ['long', status(), 422, 'long', { max: 1000 }], ['longNotes', assess(), 422, 'long', { max: 2000 }],
    ['past', verify(), 422, 'past'], ['gone', status(), 422, 'gone'], ['closed', grant(), 422, 'gone'], ['subjectGone', grant(), 422, 'subjectGone'],
    ['notVerified', grant(), 422, 'notVerified'], ['noQualification', grant(), 422, 'noQualification'], ['refused', assess(), 422, 'refused'],
    // No answer anybody could read: not a refusal. Nobody knows whether it was recorded.
    ['gateway', status(), 502, 'unsure'], ['cut', grant(), 502, 'unsure'],
  ]) {
    state.write = write;
    assert.equal(await refusal(body, httpStatus, code, `the database: ${write}`, extra ?? {}), 1, `${write}: the database was not asked once`);
  }
  state.write = 'ok'; state.rows = register();
  console.log('Admin reviewers route: signed out, a support agent, and a board member outside the one thing a convened board may do are turned away before the database is asked; 6 requests it cannot read and 22 it can refuse for itself are answered by name with the database not asked; a day is sent on as the last moment of that day; what the register already held is answered as no change; 14 refusals of the database are answered by name without its sentence, and a gateway’s page and a connection that went as "unsure", not as a refusal.');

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
      await tab.goto(`${origin}/admin/reviewers`, { waitUntil: 'networkidle' });
      return { context, tab, errors };
    };
    const fits = async (tab, width, label) => {
      const scroll = await tab.evaluate(() => document.documentElement.scrollWidth);
      // Name what sticks out, so the failure says where to look.
      const wide = scroll <= width + 1 ? [] : await tab.evaluate((limit) => [...document.querySelectorAll('main *')].filter((el) => { const r = el.getBoundingClientRect(); return r.right > limit + 1 || r.left < -1; }).map((el) => `${el.tagName.toLowerCase()}.${el.className} "${(el.textContent ?? '').slice(0, 30)}"`).slice(0, 6), width);
      assert.ok(scroll <= width + 1, `${label}: the page scrolls sideways (${scroll}): ${wide.join(' | ')}`);
      const spill = await tab.evaluate(() => [...document.querySelectorAll('main .card, main .pcon-rows > li, main .rreg-groups, main .facts > div')].filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => (el.textContent ?? '').slice(0, 40)));
      assert.deepEqual(spill, [], `${label}: something's contents are wider than it is`);
      // No button, box or list to choose from sticks out of its card, and none is squeezed to nothing.
      const out = await tab.evaluate(() => [...document.querySelectorAll('main .pcon-desk button, main .pcon-desk input, main .pcon-desk select, main .rreg-groups a')].filter((el) => {
        const box = el.closest('.card') ?? el.closest('.rreg-page'); if (!box) return false;
        const a = el.getBoundingClientRect(); const b = box.getBoundingClientRect();
        return a.width > 0 && (a.left < b.left - 1 || a.right > b.right + 1 || a.width < 40);
      }).map((el) => `${el.tagName.toLowerCase()}#${el.id} "${(el.textContent ?? '').slice(0, 30)}"`));
      assert.deepEqual(out, [], `${label}: a control sticks out of its card or is squeezed`);
    };
    const SIZES = [[320, null], [320, 'v1.larger.normal.system.dyslexic'], [390, null], [1440, null]];
    const HEADING = { en: 'Reviewer register', ar: 'سجلّ المراجعين' };
    for (const code of ['en', 'ar', 'fr', 'ta']) {
      for (const [width, a11y] of SIZES) {
        const label = `${code} ${width}${a11y ? ' largest text and the dyslexia font' : ''}`;
        const { context, tab, errors } = await open(code, width, a11y);
        assert.equal(await tab.evaluate(() => document.documentElement.lang), code);
        if (HEADING[code]) assert.equal(await tab.getByRole('heading', { name: HEADING[code], exact: true, level: 1 }).count(), 1, `${label}: heading`);
        assert.equal(await tab.locator('[data-rreg-reviewer]').count(), 5, `${label}: five cards`);
        await fits(tab, width, `${label} /admin/reviewers`);
        // On an Arabic page everything stands on the Arabic side (the owner's decision, 2026-11-29): an
        // English name or title keeps the order of its letters and starts at the right like everything
        // else there, and so does the box a reason is typed in. An English page is as it was: each on the
        // side its own letters start.
        const sides = await tab.evaluate(() => [...document.querySelectorAll('main .pcon-panel > h2, main .pcon-panel > p[dir="auto"], main .pcon-rows p[dir="auto"], main .facts dd[dir="auto"], main .pcon-desk input[type="text"]')].map((el) => { const style = getComputedStyle(el); return { text: (el.textContent ?? '').slice(0, 12), letters: style.direction, side: style.textAlign }; }));
        assert.ok(sides.length >= 20, `${label}: ${sides.length} typed things were found`);
        const expected = (side) => (code === 'ar' || side.letters === 'rtl' ? 'right' : 'left');
        assert.deepEqual(sides.filter((side) => !['start', expected(side)].includes(side.side) || (code === 'ar' && side.side !== 'right')), [], `${label}: something typed is not on its side`);
        assert.ok(sides.some((side) => side.letters === 'rtl') && sides.some((side) => side.letters === 'ltr'), `${label}: the typed things do not keep their own letters' order`);
        // A day is typed left to right whatever the page.
        assert.deepEqual(await tab.evaluate(() => [...new Set([...document.querySelectorAll('main input[type="date"]')].map((el) => getComputedStyle(el).direction))]), ['ltr'], `${label}: a date box`);
        // Every kind of control with something said under it: the widest the page gets.
        const first = tab.locator('[data-rreg-reviewer="active"]');
        state.write = 'noQualification';
        await first.locator('[data-rreg="status"] button[type="submit"]').click();
        await first.locator('[data-rreg="status"]').getByRole('alert').waitFor();
        await first.locator('[data-rreg="conflict"] button[type="submit"]').first().click();
        await first.locator('[data-rreg="conflict"]').first().getByRole('alert').waitFor();
        await first.locator('[data-rreg="qualification"] input[type="date"]').first().fill('2020-01-31');
        await first.locator('[data-rreg-decide="rejected"]').first().click();
        await first.locator('[data-rreg="qualification"]').first().getByRole('alert').waitFor();
        const granting = first.locator('[data-rreg="grant"]');
        await granting.locator('select').nth(0).selectOption(S2);
        await granting.locator('select').nth(1).selectOption('scholarly');
        await granting.locator('select').nth(2).selectOption('active');
        await granting.locator('button[type="submit"]').click();
        await granting.getByRole('alert').waitFor();
        assert.equal(await tab.locator('[data-rreg-said="error"]').count(), 4, `${label}: four things said`);
        await fits(tab, width, `${label} /admin/reviewers with something said under every kind of control`);
        // The two buttons of a qualification are whole: neither is squeezed to a sliver beside the other.
        const slivers = await tab.evaluate(() => [...document.querySelectorAll('.pcon-buttons .btn')].filter((el) => el.getBoundingClientRect().height > 4.5 * parseFloat(getComputedStyle(el).lineHeight)).map((el) => el.textContent));
        if (!a11y) assert.deepEqual(slivers, [], `${label}: a button is broken over many lines`);
        state.write = 'ok';
        assert.deepEqual(errors, [], `${label}: page errors`);
        if (process.env.RESPONSIVE_SCREENSHOTS && width !== 1440) await tab.screenshot({ path: `${process.env.RESPONSIVE_SCREENSHOTS}/admin-reviewers-${code}-${width}${a11y ? '-dys' : ''}.png`, fullPage: true });
        if (process.env.RESPONSIVE_SCREENSHOTS && width === 1440 && code === 'en') await tab.screenshot({ path: `${process.env.RESPONSIVE_SCREENSHOTS}/admin-reviewers-en-1440.png`, fullPage: true });
        await context.close();
      }
      console.log(`Synthetic admin reviewers page in ${code}: fits at 320, 390 and 1440px, and at 320px with the largest text and the dyslexia font, with something said under every kind of control too.`);
    }

    // ---------------------------------------------- every control, in Arabic
    {
      state.rows = register();
      const { context, tab, errors } = await open('ar', 390, null);
      const main = tab.locator('main');
      const clean = async (label) => { const seen = await main.innerText(); for (const words of DATABASE_WORDS) assert.ok(!seen.includes(words), `${label}: the page says "${words}"`); };
      const said = async (within, sentence, label, role = 'alert') => {
        await within.getByRole(role).filter({ hasText: sentence }).waitFor();
        assert.equal(await within.locator('[data-rreg-said]').count(), 1, `${label}: two notices`);
        assert.equal((await within.locator('[data-rreg-said]').innerText()).trim(), sentence, label);
        await clean(label);
      };
      const before = () => written().length;
      const last = (name) => asked(name).at(-1).payload;

      // Nothing is chosen beforehand, anywhere: one press records nothing.
      assert.deepEqual(await tab.evaluate(() => [...new Set([...document.querySelectorAll('main select')].map((el) => el.value))]), ['']);
      assert.deepEqual(await tab.evaluate(() => [...new Set([...document.querySelectorAll('main input')].map((el) => el.value))]), ['']);

      // ---- a status
      const applicant = tab.locator('[data-rreg-reviewer="applicant"]');
      const standing = applicant.locator('[data-rreg="status"]');
      const record = standing.getByRole('button', { name: 'سجّله', exact: true });
      let sent = before();
      await record.click();
      await said(standing, 'اختر واحدًا أولًا.', 'no status chosen');
      await standing.locator('select').selectOption('suspended');
      await record.click();
      await said(standing, 'اذكر السبب كتابةً.', 'suspended with no reason');
      await standing.locator('input').fill('   ');
      await record.click();
      await said(standing, 'اذكر السبب كتابةً.', 'suspended with a reason of spaces');
      // The box holds a thousand letters; one more, put there by something that does not type, is refused in words.
      await standing.locator('input').evaluate((el) => { el.removeAttribute('maxlength'); });
      await standing.locator('input').fill('س'.repeat(1001));
      await record.click();
      await said(standing, 'هذا طويل جدًا. أقصى عدد من الأحرف: 1,000', 'a reason of 1001 letters');
      assert.equal(before(), sent, 'the database was asked about something the control refuses for itself');
      // What the database refuses, each by its name, and its own sentence nowhere.
      await standing.locator('input').fill('  لم يعد يجيب.  ');
      for (const [write, sentence] of [
        ['notYours', 'هذا القرار ليس لك.'], ['denied', 'هذا القرار ليس لك.'], ['reason', 'اذكر السبب كتابةً.'], ['long', 'هذا طويل جدًا. أقصى عدد من الأحرف: 1,000'],
        ['gone', 'لم يعد هذا في السجل. أعد تحميل الصفحة.'], ['closed', 'لم يعد هذا في السجل. أعد تحميل الصفحة.'], ['refused', 'لم يُسجَّل. أعد تحميل الصفحة لترى ما في السجل.'],
        // No answer anybody could read is not called a refusal.
        ['gateway', 'لا أحد يستطيع أن يقول هل سُجّل ذلك. أعد تحميل الصفحة وانظر قبل أن ترسله من جديد.'], ['cut', 'لا أحد يستطيع أن يقول هل سُجّل ذلك. أعد تحميل الصفحة وانظر قبل أن ترسله من جديد.'],
      ]) {
        state.write = write;
        await record.click();
        await said(standing, sentence, `the database: ${write}`);
        // What was typed is still there to be sent again.
        assert.equal(await standing.locator('select').inputValue(), 'suspended', `${write}: the choice was thrown away`);
        assert.equal(await standing.locator('input').inputValue(), '  لم يعد يجيب.  ', `${write}: the reason was thrown away`);
      }
      assert.deepEqual(last('set_reviewer_status'), { p_reviewer_profile_id: R[2], p_status: 'suspended', p_note: 'لم يعد يجيب.' });
      // What the register already held: said so, not passed off as a change.
      state.write = 'same';
      await record.click();
      await said(standing, 'لم يتغيّر شيء: السجل يقول ذلك من قبل.', 'a decision the register already held', 'status');
      // While an answer is on its way the button says so and cannot be pressed again.
      state.write = 'ok'; state.delay = 600;
      await standing.locator('select').selectOption('active');
      sent = before();
      await record.click();
      await standing.getByRole('button', { name: 'جارٍ العمل…', exact: true }).waitFor();
      assert.equal(await standing.locator('button[type="submit"]').isDisabled(), true, 'the button could be pressed twice');
      assert.equal(await standing.locator('select').isDisabled(), true);
      const verifiedNow = tab.locator(`[data-rreg-reviewer="active"]:has-text("Applicant ${LONG}")`);
      await verifiedNow.waitFor();
      state.delay = 0;
      assert.equal(before(), sent + 1, 'one press, one request');
      assert.deepEqual(last('set_reviewer_status'), { p_reviewer_profile_id: R[2], p_status: 'active', p_note: null });
      // The page was read again: the card says verified, the control says recorded and is empty again.
      await said(verifiedNow.locator('[data-rreg="status"]'), 'سُجِّل.', 'verified', 'status');
      assert.equal((await verifiedNow.locator('[data-rreg-status]').innerText()).trim(), 'مراجع موثَّق');
      assert.equal(await verifiedNow.locator('[data-rreg="status"] select').inputValue(), '');
      assert.equal(await verifiedNow.locator('[data-rreg="status"] input').inputValue(), '');
      assert.deepEqual(await verifiedNow.locator('[data-rreg="status"] option').allInnerTexts(), ['اختر واحدًا', 'موقوف', 'لم يعد يراجع']);
      await main.locator('.panel-facts', { hasText: 'المراجعون الموثَّقون: 2' }).first().waitFor();

      // ---- a qualification
      const aisha = tab.locator('[data-rreg-reviewer="active"]', { hasText: 'عائشة بنت أحمد' });
      const waitingRow = aisha.locator('[data-rreg-qualification="pending"]', { hasText: 'Doctorate' });
      const checking = waitingRow.locator('[data-rreg="qualification"]');
      sent = before();
      await checking.locator('input[type="date"]').fill('2020-01-31');
      await checking.locator('[data-rreg-decide="verified"]').click();
      await said(checking, 'هذا اليوم قد مضى. اختر يومًا بعده، أو اتركه فارغًا.', 'a last day that is over');
      await checking.locator('[data-rreg-decide="rejected"]').click();
      await said(checking, 'هذا اليوم قد مضى. اختر يومًا بعده، أو اتركه فارغًا.', 'not accepted, with a last day that is over');
      assert.equal(before(), sent);
      await checking.locator('input[type="date"]').fill('2099-03-31');
      for (const [write, sentence] of [['ownerOnly', 'هذا القرار ليس لك.'], ['past', 'هذا اليوم قد مضى. اختر يومًا بعده، أو اتركه فارغًا.'], ['choose', 'اختر واحدًا أولًا.'], ['gone', 'لم يعد هذا في السجل. أعد تحميل الصفحة.']]) {
        state.write = write;
        await checking.locator('[data-rreg-decide="verified"]').click();
        await said(checking, sentence, `the database: ${write}`);
      }
      // The day typed is sent as the last moment of that day, so it is valid for the whole of it.
      assert.deepEqual(last('verify_reviewer_qualification'), { p_qualification_id: Q[2], p_decision: 'verified', p_valid_until: '2099-03-31T23:59:59.999Z' });
      state.write = 'ok';
      await checking.locator('[data-rreg-decide="verified"]').click();
      // The row says checked, with the day; nothing is left to decide about it, and the grant that waited for it is in force.
      const checkedRow = aisha.locator('[data-rreg-qualification="verified"]', { hasText: 'Doctorate' });
      await checkedRow.waitFor();
      assert.match(await checkedRow.innerText(), /تم التحقق[\s\S]*صالح حتى: 31 مارس 2099/u);
      assert.equal(await checkedRow.locator('button').count(), 0);
      await aisha.locator('[data-rreg-may="2"]').waitFor();
      assert.equal(await aisha.locator('[data-rreg-grant="qualification"]').count(), 0, 'the grant still says its qualification is missing');
      // The other one that waits, with no day: not accepted.
      const untitled = aisha.locator('[data-rreg-qualification="pending"]');
      assert.equal(await untitled.count(), 1);
      await untitled.locator('[data-rreg-decide="rejected"]').click();
      await aisha.locator('[data-rreg-qualification="rejected"]', { hasText: 'بلا عنوان' }).waitFor();
      assert.deepEqual(last('verify_reviewer_qualification'), { p_qualification_id: Q[5], p_decision: 'rejected', p_valid_until: null });
      await clean('after two qualifications');

      // ---- a grant
      const granting = aisha.locator('[data-rreg="grant"]');
      const grantDo = granting.getByRole('button', { name: 'سجّله', exact: true });
      sent = before();
      await grantDo.click();
      await said(granting, 'اختر واحدًا أولًا.', 'nothing chosen');
      await granting.locator('select').nth(0).selectOption(S2);
      await grantDo.click();
      await said(granting, 'اختر واحدًا أولًا.', 'a subject and nothing else');
      await granting.locator('select').nth(1).selectOption('technical');
      await grantDo.click();
      await said(granting, 'اختر واحدًا أولًا.', 'no outcome');
      await granting.locator('select').nth(2).selectOption('active');
      await granting.locator('input[type="date"]').fill('2020-01-31');
      await grantDo.click();
      await said(granting, 'هذا اليوم قد مضى. اختر يومًا بعده، أو اتركه فارغًا.', 'a grant whose last day is over');
      assert.equal(before(), sent);
      await granting.locator('input[type="date"]').fill('2099-03-31');
      for (const [write, sentence] of [
        ['notVerified', 'هذا الشخص ليس مراجعًا موثَّقًا. وثّقه أولًا ثم امنحه المادة.'], ['noQualification', 'ليس له مؤهل متحقَّق منه في تلك المادة ما زال صالحًا، فلا يمكن منحها.'],
        ['subjectGone', 'هذه المادة لم تعد في القائمة. أعد تحميل الصفحة واختر غيرها.'], ['notYours', 'هذا القرار ليس لك.'],
      ]) {
        state.write = write;
        await grantDo.click();
        await said(granting, sentence, `the database: ${write}`);
      }
      assert.deepEqual(last('set_reviewer_authorization'), { p_reviewer_profile_id: R[1], p_subject_area_id: S2, p_review_scope: 'technical', p_status: 'active', p_effective_until: '2099-03-31T23:59:59.999Z' });
      state.write = 'ok';
      const rows = await aisha.locator('[data-rreg-grant]').count();
      await grantDo.click();
      await said(granting, 'سُجِّل.', 'a grant', 'status');
      await aisha.locator('[data-rreg-grant]').nth(rows).waitFor();
      // The three lists and the day are empty again: a second press records nothing.
      assert.deepEqual(await granting.locator('select').evaluateAll((all) => all.map((el) => el.value)), ['', '', '']);
      assert.equal(await granting.locator('input[type="date"]').inputValue(), '');

      // ---- a declaration
      const declared = aisha.locator('[data-rreg-declaration="declared"]');
      const hearing = declared.locator('[data-rreg="conflict"]');
      const hearDo = hearing.getByRole('button', { name: 'سجّله', exact: true });
      sent = before();
      await hearDo.click();
      await said(hearing, 'اختر واحدًا أولًا.', 'no assessment');
      for (const choice of ['accepted', 'disqualifying']) {
        await hearing.locator('select').selectOption(choice);
        await hearDo.click();
        await said(hearing, 'اذكر السبب كتابةً.', `${choice} with no reason`);
      }
      assert.equal(before(), sent);
      await hearing.locator('input').fill('  يملك نصف الدار.  ');
      state.write = 'longNotes';
      await hearDo.click();
      await said(hearing, 'هذا طويل جدًا. أقصى عدد من الأحرف: 2,000', 'the database: a reason too long');
      state.write = 'ok';
      await hearDo.click();
      assert.deepEqual(last('assess_reviewer_conflict'), { p_declaration_id: C[1], p_status: 'disqualifying', p_resolution_notes: 'يملك نصف الدار.' });
      // Recorded as barring: it still bars, so it can still be heard, and is not offered "bars" again.
      const barring = aisha.locator('[data-rreg-declaration="disqualifying"]', { hasText: 'أملك حصة في دار النشر.' });
      await barring.waitFor();
      assert.match(await barring.innerText(), /يمنع التكليف[\s\S]*السبب المسجَّل: \u2068?يملك نصف الدار\.\u2069?/u);
      assert.deepEqual(await barring.locator('option').allInnerTexts(), ['اختر واحدًا', 'قيد التقييم', 'سُمع، وليس مانعًا', 'تم الحل']);
      await aisha.locator('[data-rreg-barred="2"]').waitFor();
      // Resolved needs no reason, and ends the bar: no control is left on it.
      await barring.locator('select').selectOption('resolved');
      await barring.getByRole('button', { name: 'سجّله', exact: true }).click();
      const resolved = aisha.locator('[data-rreg-declaration="resolved"]', { hasText: 'أملك حصة في دار النشر.' });
      await resolved.waitFor();
      assert.equal(await resolved.locator('button').count(), 0);
      assert.deepEqual(last('assess_reviewer_conflict'), { p_declaration_id: C[1], p_status: 'resolved', p_resolution_notes: null });
      await aisha.locator('[data-rreg-barred="1"]').waitFor();
      await clean('after two declarations');

      // A session that ended while the page was open: the answer is "sign in", and reading the page again leads there.
      state.signedIn = false;
      await aisha.locator('[data-rreg="status"] select').selectOption('inactive');
      await aisha.locator('[data-rreg="status"] input').fill('انتهى');
      sent = before();
      await aisha.locator('[data-rreg="status"] button[type="submit"]').click();
      await tab.waitForURL(`${origin}/sign-in?next=/admin/reviewers`);
      assert.equal(before(), sent, 'somebody signed out was passed on to the database');
      state.signedIn = true;
      assert.deepEqual(errors, [], 'page errors');
      if (process.env.RESPONSIVE_SCREENSHOTS) await tab.screenshot({ path: `${process.env.RESPONSIVE_SCREENSHOTS}/admin-reviewers-ar-signed-out.png` });
      await context.close();
      console.log('Synthetic owner in Arabic: nothing chosen beforehand; each of the four kinds of control refuses for itself without asking, says 16 refusals of the database by one of ten names, an unreadable answer as unreadable and an unchanged register as unchanged; a day is sent as its last moment; the button cannot be pressed twice; after each decision the page shows what the register holds; a session that ended leads to sign-in.');
    }

    // ------------------------------ governance staff and a board member, in English
    {
      state.rows = register(); state.owner = false; state.governance = true;
      const { context, tab, errors } = await open('en', 390, null);
      assert.equal(await tab.locator('[data-rreg="qualification"]').count(), 0, 'governance staff are offered a qualification to decide');
      assert.equal(await tab.locator('[data-rreg="status"]').count(), 5);
      assert.equal(await tab.locator('[data-rreg="grant"]').count(), 5);
      assert.equal(await tab.locator('[data-rreg="conflict"]').count(), 2);
      const standing = tab.locator('[data-rreg-reviewer="pending_verification"] [data-rreg="status"]');
      await standing.locator('select').selectOption('active');
      state.write = 'notYours';
      await standing.getByRole('button', { name: 'Record it', exact: true }).click();
      await standing.getByRole('alert').filter({ hasText: 'That is not yours to decide.' }).waitFor();
      state.write = 'ok';
      await standing.getByRole('button', { name: 'Record it', exact: true }).click();
      await standing.getByRole('status').filter({ hasText: 'Recorded.' }).waitFor();
      await tab.locator('[data-rreg-reviewer="active"]', { hasText: 'Dr Synthetic' }).waitFor();
      assert.deepEqual(errors, []);
      await context.close();
      state.governance = false; state.board = true; state.convened = true; state.register = 'board'; state.rows = register();
      const board = await open('en', 390, null);
      assert.equal(await board.tab.locator('main button, main select, main input').count(), 0, 'a board member is handed a control');
      assert.equal(await board.tab.locator('[data-rreg-reader="board"]').count(), 1);
      await fits(board.tab, 390, 'a board member at 390');
      assert.deepEqual(board.errors, []);
      await board.context.close();
      state.board = false; state.convened = false; state.register = 'full'; state.owner = true;
      console.log('Synthetic governance staff in English: a status, a grant and a declaration offered and no qualification; "not yours" said by its name. A member of the convened board: the page, one sentence about what it cannot show, and no control.');
    }
  }
  console.log('Admin reviewers HTTP smoke passed. Not real Auth, RLS, or any of the four functions that decide; nobody was verified, no subject was granted and no declaration was heard, and no speaker has read the translations.');
} catch (e) { console.error(logs.slice(-4000)); throw e; }
finally {
  if (browser) await browser.close();
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
  try { rmSync(resolve(root, 'web', smokeDistDir), { recursive: true, force: true }); } catch { /* temp build output only */ }
  try { rmSync(resolve(root, 'web', smokeTsconfig), { force: true }); } catch { /* temp TypeScript config only */ }
}
