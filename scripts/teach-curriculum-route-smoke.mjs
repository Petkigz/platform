// The curriculum builder on the real Next /teach/[courseId] page, and the
// /api/teach/curriculum route, against an entirely synthetic loopback
// Auth/REST API. This is not evidence about hosted Supabase, JWT validation,
// RLS, the lock triggers, or the rules inside move_course_content(),
// create_course_version_from(), set_lesson_preview(),
// set_course_version_status(), add_lesson_resource(),
// save_lesson_transcript(), add_content_source_for_lesson(),
// remove_content_source() or a draft edit/removal writer: the stand-in does what it is asked, and refuses
// only when this script tells it to, in a sentence this script hands it. No
// real teacher, course, lesson or source is in it; every name and sentence
// here is invented.
//
// What it does show: the builder in English, in Arabic, in Persian digits,
// and in English for a language held for review; that nothing in it is
// English for an Arabic reader but a name, an address and what somebody
// typed; what is drawn and what is offered for each state a version can be
// in; what the route sends for each of its eighteen writes, including the six
// draft edit/removal actions, and what it answers to each refusal, by name, with none of the database's words in
// the reply; and, in a browser, that a phone 320 wide shows all of it with
// titles that have no place to break, that one press sends one request, and
// that a refusal leaves what was typed where it was.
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
const DATABASE_SENTENCE = 'SYNTHETIC-DATABASE relation "lessons" is locked';
const GATEWAY = '<html>SYNTHETIC-DATABASE gateway</html>';
const id = (n) => `c0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const COURSE = id(1);
const DRAFT = id(12);
const PUBLISHED = id(11);
const REJECTED = id(10);
const S1 = id(501);
const S2 = id(502);
const L1 = id(601);
const L2 = id(602);
const R1 = id(701);
const R2 = id(702);
const R3 = id(703);
const SOURCE = id(801);
const VIDEO_ASSET = id(901);
const AUDIO_ASSET = id(902);
const NOBODYS = id(999);
const TITLE = 'Synthetic course مقرّر اصطناعي';

const fresh = () => ({
  course: { id: COURSE, slug: 'synthetic-course', title: TITLE, created_by: user.id, audience: 'adult', age_bands: [], language_code: 'en' },
  // Newest first, as the page asks for them.
  versions: [
    { id: DRAFT, version_number: 3, version_status: 'draft' },
    { id: PUBLISHED, version_number: 2, version_status: 'published' },
    { id: REJECTED, version_number: 1, version_status: 'rejected' },
  ],
  sections: [
    { id: S1, course_version_id: DRAFT, title: 'Synthetic section one', position: 1 },
    { id: S2, course_version_id: DRAFT, title: 'Synthetic section two', position: 2 },
  ],
  lessons: [
    { id: L1, section_id: S1, title: 'Synthetic lesson one', position: 1, is_preview: false, description: null, duration_seconds: null },
    { id: L2, section_id: S1, title: 'Synthetic lesson two', position: 2, is_preview: true, description: null, duration_seconds: null },
  ],
  resources: [
    { id: R1, lesson_id: L1, display_name: 'Synthetic recording', resource_type: 'video', external_url: 'https://media.synthetic.example/one', media_asset_id: null, access_classification: 'enrolled', position: 1 },
    { id: R2, lesson_id: L1, display_name: 'Synthetic worksheet', resource_type: 'worksheet', external_url: 'https://media.synthetic.example/two', media_asset_id: null, access_classification: 'enrolled', position: 2 },
    { id: R3, lesson_id: L2, display_name: 'Synthetic listening', resource_type: 'audio', external_url: 'https://media.synthetic.example/three', media_asset_id: null, access_classification: 'public_preview', position: 1 },
  ],
  sources: [
    { id: SOURCE, course_version_id: DRAFT, lesson_id: L1, anchor: null, source_type: 'hadith', title: 'Synthetic collection', author_or_compiler: null, edition_or_version: null, reference_locator: 'Synthetic number 7', url: null },
  ],
  transcripts: { [L2]: 'Synthetic transcript of the second lesson.' },
  // Whether the site shows free previews at all.
  previews: false,
  // Reads that answer a gateway's page: table and function names.
  down: new Set(),
  // What each write answers, by table or function: nothing here means it is done. 'gateway', [status, body] for a
  // refusal, { value } for an answer in a shape of this script's choosing, or a list of those, one for each time asked.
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
  const gateway = () => { res.writeHead(502, { 'content-type': 'text/html' }); return res.end(GATEWAY); };
  // What a write answers: what this script said it would, or `made` once `apply` has done it.
  const answer = async (apply) => {
    if (state.delay) await new Promise((r) => setTimeout(r, state.delay));
    let what = state.write[name];
    if (Array.isArray(what) && what.length && !(typeof what[0] === 'number' && what.length === 2 && what[1] && typeof what[1] === 'object' && 'code' in what[1])) what = what.shift();
    if (what === undefined || what === 'ok') return send(apply());
    if (what === 'gateway') return gateway();
    if (Array.isArray(what)) { res.writeHead(what[0]); return send(what[1]); }
    return send(what.value);
  };
  if (path === '/rest/v1/rpc/setting_bool') return send(payload?.p_key === 'learning.previews' ? state.previews : false);
  if (!signedIn) { res.writeHead(401); res.end('{}'); return; }
  if (state.down.has(name)) return gateway();
  if (path === '/rest/v1/rpc/has_role') return send(false);
  if (path === '/rest/v1/rpc/notification_badge') return send(0);
  if (name === 'list_attachable_lesson_media') return send([
    { asset_id: VIDEO_ASSET, display_name: 'Synthetic video', mime_type: 'video/mp4', master_key: 'must not reach the picker' },
    { asset_id: AUDIO_ASSET, display_name: 'Synthetic recitation', mime_type: 'audio/mp4', master_bucket: 'private' },
    { asset_id: id(903), display_name: 'Not media', mime_type: 'application/pdf' },
  ]);
  const ordered = (rows) => {
    const sorted = [...rows].sort((a, b) => a.position - b.position);
    if (q('order')?.endsWith('.desc')) sorted.reverse();
    return q('limit') ? sorted.slice(0, Number(q('limit'))) : sorted;
  };

  // ------------------------------------------------------------- the reads
  if (req.method === 'GET') {
    if (name === 'courses') return send(state.course && eq('id') === state.course.id ? [state.course] : []);
    if (name === 'course_versions') {
      if (eq('id')) return send(state.versions.filter((v) => v.id === eq('id')).map((v) => ({ version_status: v.version_status })));
      if (eq('version_status')) return send(state.versions.filter((v) => v.version_status === eq('version_status')).map((v) => ({ id: v.id, version_number: v.version_number, course_id: COURSE })));
      return send(state.versions);
    }
    if (name === 'course_sections') return send(ordered(state.sections.filter((s) => s.course_version_id === eq('course_version_id'))));
    // The lessons of several sections for the page, and of one for the end of its list.
    if (name === 'lessons') return send(ordered(state.lessons.filter((l) => (among('section_id') ?? [eq('section_id')]).includes(l.section_id))));
    if (name === 'lesson_resources') return send(ordered(state.resources.filter((r) => (among('lesson_id') ?? []).includes(r.lesson_id))));
    if (name === 'lesson_transcripts') return send((among('lesson_id') ?? []).filter((lesson) => state.transcripts[lesson]).map((lesson) => ({ lesson_id: lesson, body: state.transcripts[lesson] })));
    if (name === 'content_source_links') {
      const version = eq('content_sources.course_version_id');
      return send(state.sources.filter((s) => s.course_version_id === version).map(({ lesson_id: lesson, anchor, ...source }) => ({ lesson_id: lesson, anchor, content_sources: source })));
    }
    if (name === 'languages') return send([{ code: 'en', native_name: 'English', english_name: 'English', direction: 'ltr' }]);
    return send([]);
  }

  // ------------------------------------------------------------ the writes
  // A section and a lesson are rows; the rest are functions.
  if (req.method === 'POST' && (name === 'course_sections' || name === 'lessons')) {
    return answer(() => {
      const row = { id: id(state.made += 1), description: null, duration_seconds: null, ...payload };
      (name === 'lessons' ? state.lessons : state.sections).push(row);
      res.statusCode = 201;
      return { id: row.id };
    });
  }
  if (name === 'set_draft_section_title') {
    return answer(() => {
      const section = state.sections.find((s) => s.id === payload.p_section_id);
      if (!section) return false;
      const changed = section.title !== payload.p_title;
      section.title = payload.p_title;
      return changed;
    });
  }
  if (name === 'remove_draft_section') {
    return answer(() => {
      const section = state.sections.find((s) => s.id === payload.p_section_id);
      if (!section || state.lessons.some((l) => l.section_id === section.id)) return false;
      state.sections = state.sections.filter((s) => s.id !== section.id);
      state.sections.filter((s) => s.course_version_id === section.course_version_id)
        .sort((a, b) => a.position - b.position).forEach((s, i) => { s.position = i + 1; });
      return true;
    });
  }
  if (name === 'set_draft_lesson_title') {
    return answer(() => {
      const lesson = state.lessons.find((l) => l.id === payload.p_lesson_id);
      if (!lesson) return false;
      const changed = lesson.title !== payload.p_title;
      lesson.title = payload.p_title;
      return changed;
    });
  }
  if (name === 'remove_draft_lesson') {
    return answer(() => {
      const lesson = state.lessons.find((l) => l.id === payload.p_lesson_id);
      if (!lesson) return false;
      if (state.resources.some((r) => r.lesson_id === lesson.id)
          || state.sources.some((s) => s.lesson_id === lesson.id)
          || state.transcripts[lesson.id]) return false;
      state.lessons = state.lessons.filter((l) => l.id !== lesson.id);
      state.lessons.filter((l) => l.section_id === lesson.section_id)
        .sort((a, b) => a.position - b.position).forEach((l, i) => { l.position = i + 1; });
      return true;
    });
  }
  if (name === 'edit_draft_lesson_resource') {
    return answer(() => {
      const resource = state.resources.find((r) => r.id === payload.p_resource_id);
      if (!resource) return false;
      const changed = resource.display_name !== payload.p_display_name || resource.external_url !== payload.p_external_url;
      resource.display_name = payload.p_display_name;
      resource.external_url = payload.p_external_url;
      return changed;
    });
  }
  if (name === 'remove_draft_lesson_resource') {
    return answer(() => {
      const resource = state.resources.find((r) => r.id === payload.p_resource_id);
      if (!resource || state.sources.some((s) => s.lesson_id === resource.lesson_id && s.resource_id === resource.id)) return false;
      state.resources = state.resources.filter((r) => r.id !== resource.id);
      state.resources.filter((r) => r.lesson_id === resource.lesson_id)
        .sort((a, b) => a.position - b.position).forEach((r, i) => { r.position = i + 1; });
      return true;
    });
  }
  if (name === 'set_lesson_preview') {
    return answer(() => {
      const lesson = state.lessons.find((l) => l.id === payload.p_lesson_id);
      const changed = lesson.is_preview !== payload.p_is_preview;
      lesson.is_preview = payload.p_is_preview;
      // What the database does: a lesson that is no longer a preview holds nothing that is open to everyone.
      if (!payload.p_is_preview) for (const r of state.resources) if (r.lesson_id === lesson.id) r.access_classification = 'enrolled';
      return changed;
    });
  }
  if (name === 'add_lesson_resource') {
    return answer(() => {
      const place = state.resources.filter((r) => r.lesson_id === payload.p_lesson_id).length + 1;
      const row = { id: id(state.made += 1), lesson_id: payload.p_lesson_id, display_name: payload.p_display_name, resource_type: payload.p_resource_type, external_url: payload.p_external_url, media_asset_id: null, access_classification: payload.p_access, position: place };
      state.resources.push(row);
      return row.id;
    });
  }
  if (name === 'attach_lesson_media_asset') {
    return answer(() => {
      const place = state.resources.filter((r) => r.lesson_id === payload.p_lesson_id).length + 1;
      const row = { id: id(state.made += 1), lesson_id: payload.p_lesson_id, display_name: payload.p_display_name, resource_type: payload.p_resource_type, external_url: null, media_asset_id: payload.p_asset_id, access_classification: payload.p_access, position: place };
      state.resources.push(row);
      return row.id;
    });
  }
  if (name === 'move_course_content') {
    return answer(() => {
      const [list, parent] = payload.p_content_type === 'section' ? [state.sections, 'course_version_id'] : payload.p_content_type === 'lesson' ? [state.lessons, 'section_id'] : [state.resources, 'lesson_id'];
      const row = list.find((r) => r.id === payload.p_content_id);
      const other = list.find((r) => r[parent] === row[parent] && r.position === row.position + (payload.p_direction === 'up' ? -1 : 1));
      [row.position, other.position] = [other.position, row.position];
      return row.position;
    });
  }
  if (name === 'set_course_version_status') {
    return answer(() => {
      const version = state.versions.find((v) => v.id === payload.p_version_id);
      version.version_status = payload.p_new_status;
      return [{ ...version, course_id: COURSE }];
    });
  }
  if (name === 'create_course_version_from') {
    return answer(() => {
      const version = { id: id(state.made += 1), version_number: Math.max(...state.versions.map((v) => v.version_number)) + 1, version_status: 'draft' };
      state.versions.unshift(version);
      return [{ ...version, course_id: COURSE }];
    });
  }
  if (name === 'save_lesson_transcript') {
    return answer(() => {
      if (payload.p_body.trim()) state.transcripts[payload.p_lesson_id] = payload.p_body.trim(); else delete state.transcripts[payload.p_lesson_id];
      return true;
    });
  }
  if (name === 'add_content_source_for_lesson') {
    return answer(() => {
      const row = { id: id(state.made += 1), course_version_id: payload.p_course_version_id, lesson_id: payload.p_lesson_id, anchor: payload.p_anchor, source_type: payload.p_source_type, title: payload.p_title, author_or_compiler: payload.p_author_or_compiler, edition_or_version: payload.p_edition_or_version, reference_locator: payload.p_reference_locator, url: payload.p_url };
      state.sources.push(row);
      return row.id;
    });
  }
  if (name === 'remove_content_source') {
    return answer(() => {
      const before = state.sources.length;
      state.sources = state.sources.filter((s) => s.id !== payload.p_source_id);
      return state.sources.length < before;
    });
  }
  if (path === '/rest/v1/rpc/list_pending_manual_assessment_responses') return send([]);
  if (path.startsWith('/rest/v1/rpc/')) return send({});
  res.writeHead(404); res.end('{}');
});
await new Promise((r) => fake.listen(0, '127.0.0.1', r));
const root = resolve(import.meta.dirname, '..');
const asked = (name) => calls.filter((c) => c.name === name);
const WRITES = ['set_draft_section_title', 'remove_draft_section', 'set_draft_lesson_title', 'remove_draft_lesson', 'edit_draft_lesson_resource', 'remove_draft_lesson_resource', 'set_lesson_preview', 'add_lesson_resource', 'attach_lesson_media_asset', 'move_course_content', 'set_course_version_status', 'create_course_version_from', 'save_lesson_transcript', 'add_content_source_for_lesson', 'remove_content_source'];
const written = () => calls.filter((c) => WRITES.includes(c.name) || (c.method !== 'GET' && (c.name === 'course_sections' || c.name === 'lessons')));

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

// The builder itself: its one <section>, without the comments React puts
// between two pieces of text, or the entities it writes an apostrophe and a
// quotation mark as. Nothing in it nests a <section>.
const tidy = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '').replaceAll('<!-- -->', '').replaceAll('&#x27;', '\'').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
const builderOf = (html) => { const from = html.indexOf('<section class="tcrs-section tcur"'); return from < 0 ? '' : html.slice(from, html.indexOf('</section>', from) + '</section>'.length); };
const has = (html, sentences, what) => { for (const sentence of sentences) assert.ok(html.includes(sentence), `${what} lacks "${sentence}"\n${html.slice(0, 16000)}`); };
const lacks = (html, sentences, what) => { for (const sentence of sentences) assert.ok(!html.includes(sentence), `${what} still says "${sentence}"\n${html.slice(0, 16000)}`); };
const count = (html, piece) => html.split(piece).length - 1;
// An arrow is drawn, not typed: a character that a reader's font has not got would be an empty button.
const UP = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5"></path></svg>';
const DOWN = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v10M3.5 8.5 8 13l4.5-4.5"></path></svg>';

// The route's own English, for somebody reading a reply by hand. The page prints none of it.
const SAID = {
  signedOut: 'Sign in first.',
  notYours: 'Only the author of this course can do that.',
  gone: 'That is no longer there.',
  locked: 'That version is not a draft and cannot be changed.',
  moved: 'That version is not in the state this was asked for.',
  title: 'Give a title, in no more than 120 characters.',
  name: 'Give the name learners will see, in no more than 200 characters.',
  link: 'Give a link that begins with https://.',
  asset: 'That file is not available to add to this lesson. Nothing was changed.',
  sourceTitle: 'Give the source a title, in no more than 300 characters.',
  sourceLink: 'A link to a source begins with https://.',
  transcript: 'A transcript holds no more than 100000 characters.',
  edge: 'It is already first or last.',
  empty: 'A version needs at least one lesson before it is sent for review.',
  draftOpen: 'This course already has a draft or a version in review.',
  retired: 'A retired course cannot be given a new version.',
  dependent: 'Remove attached content, citations, transcripts or assessments first. Nothing was changed.',
  refused: 'It was not recorded.',
  unsure: 'The answer could not be read.',
};
const HTTP = { signedOut: 401, notYours: 403, gone: 404, locked: 409, moved: 409, asset: 409, edge: 409, empty: 409, draftOpen: 409, retired: 409, dependent: 409, unsure: 502, title: 422, name: 422, link: 422, sourceTitle: 422, sourceLink: 422, transcript: 422, refused: 422 };

let browser;
try {
  await new Promise((resolveReady, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Next startup timed out\n${seen.logs}`)), 60000);
    const receive = (chunk) => { seen.logs += chunk.toString(); if (seen.logs.includes('Ready in')) { clearTimeout(timeout); resolveReady(); } };
    next.stdout.on('data', receive); next.stderr.on('data', receive);
    next.once('error', (e) => { clearTimeout(timeout); reject(e); });
    next.once('exit', (code) => { clearTimeout(timeout); reject(new Error(`Next exited ${code}\n${seen.logs}`)); });
  });

  const page = async (code = 'en') => {
    const response = await fetch(`${origin}${PAGE}`, { headers: { cookie, 'accept-language': code }, redirect: 'manual', signal: AbortSignal.timeout(120000) });
    assert.equal(response.status, 200, `${PAGE} in ${code}\n${seen.logs.slice(-2000)}`);
    const html = tidy(await response.text());
    const builder = builderOf(html);
    if (process.env.SMOKE_DUMP === `page:${code}`) console.log(builder);
    return { html, builder };
  };
  const send = async (body, headers = { cookie }) => {
    const response = await fetch(`${origin}/api/teach/curriculum`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(120000) });
    const text = await response.text();
    let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
    return { status: response.status, json, text };
  };

  // What is left of the builder when everything that is a name or was typed by somebody is taken out: a title, a
  // content's name, a source's title and place, a transcript, and how a link begins.
  const words = (html) => {
    const said = [...html.matchAll(/(?:aria-label|placeholder)="([^"]*)"/g)].map((m) => m[1]).filter((value) => value !== 'https://').join(' ').replace(/Synthetic [a-z]+(?: [a-z]+)?/g, ' ');
    return `${html.replace(/<bdi[^>]*>[\s\S]*?<\/bdi>/g, ' ').replace(/<textarea[^>]*>[\s\S]*?<\/textarea>/g, ' ').replace(/<p class="tcur-written"[^>]*>[\s\S]*?<\/p>/g, ' ').replace(/<[^>]+>/g, ' ')} ${said}`;
  };
  // A builder in a script that is not Latin has, outside those, no word in Latin letters at all.
  const noEnglish = (html, what) => {
    const text = words(html);
    const found = text.match(/[A-Za-z]{2,}[A-Za-z' ]*/g) ?? [];
    assert.deepEqual(found, [], `${what} says something in Latin letters\n${text.replace(/\s+/g, ' ').slice(0, 6000)}`);
  };
  // Nothing of the database's, and nothing JavaScript makes of a value that is not there.
  const clean = (html, what) => {
    lacks(html, ['SYNTHETIC-DATABASE', 'undefined', 'NaN', '[object', 'null', 'Something went wrong', '{number}', '{count}', '{title}', '{max}', '{scheme}'], what);
    // Nor a sentence's key where the sentence should be, from this part or from one it borrows a word of.
    assert.equal(/\b(?:tcur|tcrs|pcon|lesson|cparts|ra|action|assign)\.[a-z][A-Za-z]/.test(html), false, `${what} shows a key of the catalogue`);
  };

  // ------------------------------------------------------------ the builder
  {
    state = fresh(); calls.length = 0;
    const { html, builder: en } = await page();
    has(en, [
      '<section class="tcrs-section tcur" data-tcur="builder" data-tcur-status="draft"><h2>Curriculum</h2><div class="tcur-head"><p class="tcur-version"><strong>Version: 3</strong> <span class="badge neutral">Draft</span></p><div class="tcur-acts"><button type="button" class="btn" data-tcur-act="submit">Send for review</button></div></div>',
      // The site shows no free previews just now: said once, above the sections.
      '<div class="notice warn" data-tcur-previews="off">Free previews are switched off on this site just now. A lesson can still be marked as one; nobody is shown it until they are switched on.</div>',
      '<p class="muted tcur-note" data-tcur-remove-hint="true">Only an empty section can be removed. Before removing a lesson, clear its resources, transcript, sources and assessments; learner records also block removal. A resource with citations or saved positions cannot be removed. Its media-library master is kept; nothing else is deleted.</p>',
      // A section: its number and name, edit/remove actions, and the two arrows named for what they move. The first cannot go up.
      `<div class="card tcur-section" data-tcur-section="${S1}"><div class="tcur-row"><h3 class="tcur-name"><span class="tcur-no">1.</span> <bdi>Synthetic section one</bdi></h3><button type="button" class="btn ghost" aria-label="Edit: Synthetic section one" data-tcur-act="edit-section">Edit</button><button type="button" class="btn ghost" aria-label="Remove: Synthetic section one" data-tcur-act="remove-section">Remove</button><span class="tcur-arrows"><button type="button" class="btn secondary" aria-label="Move up: Synthetic section one" data-tcur-act="up" disabled="">${UP}</button><button type="button" class="btn secondary" aria-label="Move down: Synthetic section one" data-tcur-act="down">${DOWN}</button></span></div>`,
      '<button type="button" class="btn ghost" aria-label="Edit: Synthetic lesson one" data-tcur-act="edit-lesson">Edit</button><button type="button" class="btn ghost" aria-label="Remove: Synthetic lesson one" data-tcur-act="remove-lesson">Remove</button>',

      // A lesson: the tick that makes it a free preview, how much it holds, and the way to see it as a learner does.
      `<ul class="tcur-lessons"><li data-tcur-lesson="${L1}"><div class="tcur-row"><span class="tcur-name"`,
      '<span class="tcur-no">1.</span> <bdi>Synthetic lesson one</bdi></span>',
      'data-tcur-act="preview"/><span>Free preview</span></label><span class="badge neutral" data-tcur-contents="2">Contents: 2</span><a class="tcur-see"',
      `href="/teach/${COURSE}/preview/${L1}">See it as a learner</a></div>`,
      // What it holds: the kind in the reader's words, the name as typed, and the arrows.
      `<ul class="tcur-contents"><li class="tcur-row" data-tcur-content="${R1}"><span class="tcur-name">Video · <bdi>Synthetic recording</bdi></span><button type="button" class="btn ghost" aria-label="Edit: Synthetic recording" data-tcur-act="edit-content">Edit</button><button type="button" class="btn ghost" aria-label="Remove: Synthetic recording" data-tcur-act="remove-content">Remove</button><span class="tcur-arrows"><button type="button" class="btn secondary" aria-label="Move up: Synthetic recording" data-tcur-act="up" disabled="">${UP}</button>`,
      'data-tcur-act="edit-content">Edit</button><button type="button" class="btn ghost" aria-label="Remove: Synthetic recording" data-tcur-act="remove-content">Remove</button>',
      `<li class="tcur-row" data-tcur-content="${R2}"><span class="tcur-name">Worksheet · <bdi>Synthetic worksheet</bdi></span>`,
      // The form for another is closed until asked for.
      '<button type="button" class="btn ghost tcur-open" data-tcur-act="open-content">Add content</button>',
      // No transcript yet, and one source.
      '<details class="tcur-fold" data-tcur-transcript="none"><summary>Add a transcript</summary><form class="tcur-form"><p class="muted"',
      '>Paste text you have checked and have the right to use. Saving it empty removes it. Learners with access to the lesson can read it; somebody looking at a free preview cannot.</p><textarea aria-label="Transcript"',
      'maxLength="100000" rows="8" dir="auto"></textarea><div class="tcur-acts"><button class="btn secondary" type="submit" data-tcur-act="transcript" disabled="">Save the transcript</button></div></form></details>',
      `<details class="tcur-fold" data-tcur-sources="1"><summary>Sources: 1</summary><ul class="tcur-sources"><li data-tcur-source="${SOURCE}"><span class="tcur-name"><span class="badge neutral">Hadith</span> <strong><bdi>Synthetic collection</bdi></strong> · <bdi>Synthetic number 7</bdi></span><button type="button" class="btn ghost" data-tcur-act="ask-unsource">Remove</button></li></ul>`,
      '<p class="muted">Name the edition and the exact place, so that a learner can check it. Once a version is no longer a draft its sources are fixed, and a correction goes into a new draft.</p>',
      '>Kind of source</label>', '<option value="quran" selected="">Qur’an</option><option value="hadith">Hadith</option><option value="tafsir">Tafsir</option><option value="fiqh_reference">Fiqh reference</option><option value="book">Book</option><option value="article">Article</option><option value="lecture">Lecture</option><option value="fatwa">Fatwa</option><option value="manuscript">Manuscript</option><option value="other">Other</option></select>',
      '>Title of the source</label>', '>Author or compiler</label>', '>Edition or version</label>', '>Exact place: surah and ayah, hadith number, or page</label>', '>Where the lesson uses it: paragraph or minute</label>', '>Link to the source, if there is one</label>', '>Notes on context or translation, if any</label>',
      'data-tcur-act="source">Add the source</button>',
      // The second lesson is a free preview, holds something open to everyone, and has a transcript.
      `<li data-tcur-lesson="${L2}">`, 'data-tcur-act="preview" checked=""/><span>Free preview</span></label><span class="badge neutral" data-tcur-contents="1">Contents: 1</span>',
      `data-tcur-content="${R3}"><span class="tcur-name">Audio · <bdi>Synthetic listening</bdi> <span class="badge">Open to everyone</span></span>`,
      '<details class="tcur-fold" data-tcur-transcript="written"><summary>Transcript</summary>', 'dir="auto">Synthetic transcript of the second lesson.</textarea>',
      '<details class="tcur-fold" data-tcur-sources="0"><summary>Sources: 0</summary><form class="tcur-form">',
      // A new lesson for the section, and a section with none.
      '<form class="tcur-form tcur-add" data-tcur-form="lesson"><label', '>Title of a new lesson</label>', 'maxLength="120" dir="auto" name="title" value=""/>', 'data-tcur-act="lesson">Add the lesson</button>',
      `<div class="card tcur-section" data-tcur-section="${S2}"><div class="tcur-row"><h3 class="tcur-name"><span class="tcur-no">2.</span> <bdi>Synthetic section two</bdi></h3>`,
      '<p class="empty">No lessons in this section yet.</p>',
      '<form class="tcur-form tcur-add" data-tcur-form="section"><label', '>Title of a new section</label>', 'data-tcur-act="section">Add the section</button></div></form></section>',
    ], 'the builder');
    clean(en, 'the builder');
    // The check the other languages are held to has teeth: the English builder fails it.
    assert.throws(() => noEnglish(en, 'the builder in English'), /says something in Latin letters/);
    lacks(en, ['role="alert"', 'role="status"', 'data-tcur-refusal', 'data-tcur-done', 'data-tcur-locked', 'data-tcur-empty', 'data-tcur-act="newDraft"', 'data-tcur-act="reopen"', 'data-tcur-form="content"', 'data-tcur-asking', 'Withdraw', 'lang="en"'], 'the builder');
    assert.equal(count(en, 'data-tcur-section="'), 2);
    assert.equal(count(en, 'data-tcur-lesson="'), 2);
    assert.equal(count(en, 'data-tcur-content="'), 3);
    // It is outside the part of the page that is still English for everybody, and before it.
    assert.ok(html.indexOf('data-tcur="builder"') > 0 && html.indexOf('data-tcur="builder"') < html.indexOf('data-tcrs-english'), 'the builder is inside the part marked as English');
    // Reading the page writes nothing.
    assert.deepEqual(written(), [], 'a page that was only read wrote something');
    assert.equal(asked('lesson_transcripts').length >= 1 && asked('content_source_links').every((c) => c.query.includes(`content_sources.course_version_id=eq.${DRAFT}`)), true, 'the sources read are the draft’s');

    // Free previews switched on: nothing is said about them.
    state = fresh(); state.previews = true;
    lacks((await page()).builder, ['data-tcur-previews'], 'the builder with free previews on');

    // A draft with nothing in it: said, and why it cannot be sent yet, on a button that is not offered.
    state = fresh(); state.sections = []; state.lessons = []; state.resources = []; state.sources = []; state.transcripts = {};
    const bare = (await page()).builder;
    has(bare, [
      'data-tcur-act="submit" aria-describedby="', 'disabled="">Send for review</button>',
      'data-tcur-empty="true">A version needs at least one lesson before it can be sent for review.</p>',
      '<div class="empty" data-tcur-sections="0">No sections yet.</div><form class="tcur-form tcur-add" data-tcur-form="section">',
    ], 'a draft with nothing in it');
    lacks(bare, ['data-tcur-section="', 'data-tcur-act="up"'], 'a draft with nothing in it');
    // A section with no lesson is still nothing to send.
    state = fresh(); state.lessons = []; state.resources = []; state.sources = []; state.transcripts = {};
    has((await page()).builder, ['disabled="">Send for review</button>', 'data-tcur-empty="true">'], 'a draft with sections and no lesson');

    // No draft, and the newest version is published: drawn to be read, with the one thing that can be done to it.
    for (const previews of [true, false]) {
      state = fresh(); state.previews = previews; state.versions = state.versions.slice(1);
      for (const s of state.sections) s.course_version_id = PUBLISHED;
      for (const s of state.sources) s.course_version_id = PUBLISHED;
      const frozen = (await page()).builder;
      has(frozen, [
        '<section class="tcrs-section tcur" data-tcur="builder" data-tcur-status="published"><h2>Curriculum</h2><div class="tcur-head"><p class="tcur-version"><strong>Version: 2</strong> <span class="badge neutral">Published</span></p><div class="tcur-acts"><button type="button" class="btn secondary" data-tcur-act="newDraft" aria-describedby="',
        '>Start a new draft from this version</button></div></div><p class="muted tcur-note" id="',
        '>Everything in this version is copied into a new draft, and its prices come with it. Learners already studying stay on the version they are on.</p><div class="notice" data-tcur-locked="published">This version is published and frozen, because changing it would change what learners already have. Changes go into a new draft.</div>',
        // What is in it is all there to be read: the contents, the transcript, the sources, and the way to see a lesson.
        '<span class="tcur-name">Video · <bdi>Synthetic recording</bdi></span></li>', '<span class="badge neutral" data-tcur-contents="2">Contents: 2</span>',
        '<details class="tcur-fold" data-tcur-transcript="written"><summary>Transcript</summary><p class="tcur-written" dir="auto">Synthetic transcript of the second lesson.</p></details>',
        `<details class="tcur-fold" data-tcur-sources="1"><summary>Sources: 1</summary><ul class="tcur-sources"><li data-tcur-source="${SOURCE}"><span class="tcur-name"><span class="badge neutral">Hadith</span> <strong><bdi>Synthetic collection</bdi></strong> · <bdi>Synthetic number 7</bdi></span></li></ul></details>`,
        `href="/teach/${COURSE}/preview/${L2}">See it as a learner</a>`,
      ], 'a published version');
      // Nothing that changes it is drawn, greyed out or not; and nothing is said of a transcript or a source that is not there.
      lacks(frozen, ['data-tcur-act="up"', 'data-tcur-act="down"', 'data-tcur-act="edit-section"', 'data-tcur-act="remove-section"', 'data-tcur-act="edit-lesson"', 'data-tcur-act="remove-lesson"', 'data-tcur-act="edit-content"', 'data-tcur-act="remove-content"', 'data-tcur-act="preview"', 'data-tcur-act="open-content"', 'data-tcur-act="submit"', 'data-tcur-act="reopen"', 'data-tcur-act="ask-unsource"', 'data-tcur-form', '<textarea', '<input', 'data-tcur-transcript="none"', 'data-tcur-sources="0"', 'data-tcur-contents="0"', 'data-tcur-empty'], 'a published version');
      // A lesson is called a free preview only while the site shows them.
      assert.equal(count(frozen, 'data-tcur-preview="true">Free preview</span>'), previews ? 1 : 0);
      assert.equal(count(frozen, 'data-tcur-previews="off"'), previews ? 0 : 1);
    }

    // Every other state: what it says about why nothing can be changed, and the one button a rejected version has.
    const LOCKED = {
      submitted: ['Submitted for review', 'This version has been sent for review and cannot be changed while it is there. If it is rejected, it can be returned to draft here.'],
      approved: ['Approved, not published', 'This version is approved and waiting to be published. It cannot be changed.'],
      retired: ['Retired', 'This version is retired and cannot be changed.'],
      rejected: ['Rejected', 'This version was rejected. Return it to draft to change it and send it again.'],
    };
    for (const [status, [badge, sentence]] of Object.entries(LOCKED)) {
      state = fresh(); state.versions = [{ id: DRAFT, version_number: 3, version_status: status }];
      const other = (await page()).builder;
      has(other, [`data-tcur-status="${status}"><h2>Curriculum</h2><div class="tcur-head"><p class="tcur-version"><strong>Version: 3</strong> <span class="badge neutral">${badge}</span></p>`, `<div class="notice" data-tcur-locked="${status}">${sentence}</div>`], `a version that is ${status}`);
      lacks(other, ['data-tcur-act="submit"', 'data-tcur-act="newDraft"', 'data-tcur-act="up"', 'data-tcur-act="edit-section"', 'data-tcur-act="remove-section"', 'data-tcur-act="edit-lesson"', 'data-tcur-act="remove-lesson"', 'data-tcur-act="edit-content"', 'data-tcur-act="remove-content"', 'data-tcur-form', '<textarea', 'Withdraw'], `a version that is ${status}`);
      if (status === 'rejected') has(other, ['<div class="tcur-acts"><button type="button" class="btn" data-tcur-act="reopen">Return to draft</button></div>'], 'a rejected version');
      else lacks(other, ['data-tcur-act="reopen"', '<button'], `a version that is ${status}`);
      clean(other, `a version that is ${status}`);
    }
    // A state this page has no word for is not a draft: nothing is offered, and it is a page.
    state = fresh(); state.versions = [{ id: DRAFT, version_number: 3, version_status: 'synthetic_state' }];
    const unknown = (await page()).builder;
    has(unknown, ['data-tcur-status="unknown"><h2>Curriculum</h2><div class="tcur-head"><p class="tcur-version"><strong>Version: 3</strong> </p>', '<bdi>Synthetic lesson one</bdi>'], 'a version in a state nobody knows');
    lacks(unknown, ['<button', 'data-tcur-form', 'data-tcur-locked', 'synthetic_state', '<textarea'], 'a version in a state nobody knows');

    // What the builder is drawn from, unread: it is not drawn as an empty one, and the page says so.
    for (const name of ['lesson_transcripts', 'content_source_links']) {
      state = fresh(); state.down.add(name);
      const { html: unread, builder: none } = await page();
      assert.equal(none, '', `the builder was drawn with ${name} unanswered`);
      has(unread, ['data-tcrs-unread="editor"'], `the page with ${name} unanswered`);
      lacks(unread, ['SYNTHETIC-DATABASE'], `the page with ${name} unanswered`);
    }
    console.log('Teach curriculum, the builder: a draft with its sections, lessons, contents, a transcript and a source, each arrow named for what it moves and the first unable to go up; free previews off said once; a draft with nothing in it and why it cannot be sent; a published version drawn to be read with nothing that changes it but a new draft; submitted, approved, retired and rejected each with its sentence and only a rejected one with a button; a state nobody knows offered nothing; unread, not drawn as empty.');
  }

  // ---------------------------------------------------------- other languages
  {
    state = fresh();
    const { html, builder: ar } = await page('ar');
    has(ar, [
      '<section class="tcrs-section tcur" data-tcur="builder" data-tcur-status="draft"><h2>المنهج</h2><div class="tcur-head"><p class="tcur-version"><strong>الإصدار: 3</strong> <span class="badge neutral">مسودة</span></p><div class="tcur-acts"><button type="button" class="btn" data-tcur-act="submit">أرسل للمراجعة</button></div></div>',
      '<div class="notice warn" data-tcur-previews="off">المعاينات المجانية متوقفة في هذا الموقع الآن. يمكن مع ذلك تعليم درس على أنه معاينة مجانية، ولن يُعرض على أحد حتى تُشغَّل.</div>',
      // An arrow is named in Arabic for a title that is whatever its teacher typed.
      `aria-label="انقل إلى الأعلى: Synthetic section one" data-tcur-act="up" disabled="">${UP}</button><button type="button" class="btn secondary" aria-label="انقل إلى الأسفل: Synthetic section one" data-tcur-act="down">${DOWN}</button>`,
      '<span>معاينة مجانية</span></label><span class="badge neutral" data-tcur-contents="2">المحتويات: 2</span>', '>شاهده كما يراه المتعلّم</a>',
      // The kinds are the lesson page's own words.
      '<span class="tcur-name">فيديو · <bdi>Synthetic recording</bdi></span>', '<span class="tcur-name">ورقة عمل · <bdi>Synthetic worksheet</bdi></span>', '<span class="tcur-name">صوت · <bdi>Synthetic listening</bdi> <span class="badge">مفتوح للجميع</span></span>',
      'data-tcur-act="open-content">أضف محتوى</button>',
      '<summary>أضف نصًّا مكتوبًا</summary>', '>الصق نصًّا راجعته ولك حق استعماله. حفظه فارغًا يزيله. يقرؤه المتعلّمون الذين لهم وصول إلى الدرس، ولا يقرؤه من ينظر إلى معاينة مجانية.</p><textarea aria-label="النص المكتوب"', 'disabled="">احفظ النص المكتوب</button>', '<summary>النص المكتوب</summary>',
      '<summary>المصادر: 1</summary>', '<span class="badge neutral">الحديث</span> <strong><bdi>Synthetic collection</bdi></strong> · <bdi>Synthetic number 7</bdi></span><button type="button" class="btn ghost" data-tcur-act="ask-unsource">إزالة</button>',
      '<p class="muted">اذكر الطبعة والموضع بدقة ليتمكن المتعلّم من التحقق. إذا لم يعد الإصدار مسودة ثبتت مصادره، والتصحيح يذهب إلى مسودة جديدة.</p>',
      '>نوع المصدر</label>', '<option value="quran" selected="">القرآن</option><option value="hadith">الحديث</option><option value="tafsir">التفسير</option><option value="fiqh_reference">مرجع فقهي</option><option value="book">كتاب</option><option value="article">مقالة</option><option value="lecture">محاضرة</option><option value="fatwa">فتوى</option><option value="manuscript">مخطوطة</option><option value="other">غير ذلك</option></select>',
      '>عنوان المصدر</label>', '>المؤلف أو الجامع</label>', '>الطبعة أو الإصدار</label>', '>الموضع بدقة: السورة والآية، أو رقم الحديث، أو الصفحة</label>', '>أين يستعمله الدرس: الفقرة أو الدقيقة</label>', '>رابط المصدر، إن وُجد</label>', '>ملاحظات عن السياق أو الترجمة، إن وُجدت</label>', 'data-tcur-act="source">أضف المصدر</button>',
      '>عنوان درس جديد</label>', 'data-tcur-act="lesson">أضف الدرس</button>', '<p class="empty">لا دروس في هذا القسم بعد.</p>', '>عنوان قسم جديد</label>', 'data-tcur-act="section">أضف القسم</button>',
    ], 'the builder in Arabic');
    noEnglish(ar, 'the builder in Arabic');
    clean(ar, 'the builder in Arabic');
    // It is the reader's with the page around it: it marks no language and no direction of its own.
    lacks(ar, ['lang="', 'dir="rtl"'], 'the builder in Arabic');
    // What the page still says is English names three parts, and the curriculum is not one of them.
    has(html, ['</section></div><div class="notice" data-tcrs-english-note="true">الاستيراد ومسودات الاختبارات والتقييمات أدناه ما زالت مكتوبة بالإنجليزية فقط.</div><div lang="en" dir="ltr" data-tcrs-english="true">'], 'the page in Arabic');

    // The other states, in Arabic: none of them falls back to English.
    state = fresh(); state.sections = []; state.lessons = []; state.resources = []; state.sources = []; state.transcripts = {};
    const bareAr = (await page('ar')).builder;
    has(bareAr, ['data-tcur-empty="true">يحتاج الإصدار إلى درس واحد على الأقل قبل إرساله للمراجعة.</p>', '<div class="empty" data-tcur-sections="0">لا أقسام بعد.</div>'], 'a draft with nothing in it, in Arabic');
    noEnglish(bareAr, 'a draft with nothing in it, in Arabic');
    const LOCKED_AR = {
      submitted: ['مقدَّمة للمراجعة', 'أُرسل هذا الإصدار للمراجعة ولا يمكن تغييره ما دام هناك. إذا رُفض أمكن إعادته إلى مسودة من هنا.'],
      approved: ['موافَق عليها، غير منشورة', 'هذا الإصدار معتمَد وينتظر النشر. لا يمكن تغييره.'],
      published: ['منشورة', 'هذا الإصدار منشور ومجمَّد، لأن تغييره يغيّر ما هو عند المتعلّمين الآن. التغييرات تذهب إلى مسودة جديدة.'],
      retired: ['مسحوبة', 'هذا الإصدار متقاعد ولا يمكن تغييره.'],
      rejected: ['رُفضت', 'رُفض هذا الإصدار. أعِده إلى مسودة لتغيّره وترسله من جديد.'],
    };
    for (const [status, [badge, sentence]] of Object.entries(LOCKED_AR)) {
      state = fresh(); state.previews = true; state.versions = [{ id: DRAFT, version_number: 3, version_status: status }];
      const other = (await page('ar')).builder;
      has(other, [`<span class="badge neutral">${badge}</span>`, `<div class="notice" data-tcur-locked="${status}">${sentence}</div>`, '<summary>النص المكتوب</summary><p class="tcur-written" dir="auto">', 'data-tcur-preview="true">معاينة مجانية</span>'], `a version that is ${status}, in Arabic`);
      if (status === 'published') has(other, ['>ابدأ مسودة جديدة من هذا الإصدار</button>', '>يُنسخ كل ما في هذا الإصدار إلى مسودة جديدة، وتنتقل معه أسعاره. المتعلّمون الذين يدرسون الآن يبقون على الإصدار الذي هم عليه.</p>'], 'a published version, in Arabic');
      if (status === 'rejected') has(other, ['data-tcur-act="reopen">أعِده إلى مسودة</button>'], 'a rejected version, in Arabic');
      noEnglish(other, `a version that is ${status}, in Arabic`);
    }

    // Persian: its own digits for a version's number, a place in a list and a count; what a script reads stays as a script reads it.
    state = fresh();
    const fa = (await page('fa')).builder;
    has(fa, ['<strong>نسخه: ۳</strong>', '<span class="tcur-no">۱.</span> <bdi>Synthetic section one</bdi>', '<span class="tcur-no">۲.</span> <bdi>Synthetic lesson two</bdi>', 'data-tcur-contents="2">', 'data-tcur-sources="1">', 'maxLength="120"'], 'the builder in Persian');
    assert.match(fa, /data-tcur-contents="2">[^<]*۲<\/span>/, 'a count of contents in Persian is not in its digits');
    assert.match(fa, /data-tcur-sources="1"><summary>[^<]*۱<\/summary>/, 'a count of sources in Persian is not in its digits');
    noEnglish(fa, 'the builder in Persian');
    clean(fa, 'the builder in Persian');
    lacks(fa.replace(/<[^>]+>/g, ' '), [' 1', ' 2', ' 3'], 'what the builder in Persian says');

    // French: a no-break space before a colon.
    const fr = (await page('fr')).builder;
    has(fr, ['<strong>Version\u00a0: 3</strong>'], 'the builder in French');
    lacks(fr, [' : ', 'Curriculum', 'Send for review', 'Free preview', 'No lessons in this section yet.'], 'the builder in French');
    clean(fr, 'the builder in French');

    // A language held for review: the builder in English with the rest of the page, inside the page's own mark that it is.
    const held = await page('ha');
    has(held.html, ['<div class="container section tcrs-page" lang="en" dir="ltr" data-tcrs="course">'], 'the page for a language held for review');
    has(held.builder, ['<h2>Curriculum</h2>', '<strong>Version: 3</strong> <span class="badge neutral">Draft</span>', 'data-tcur-act="section">Add the section</button>'], 'the builder for a language held for review');
    lacks(held.builder, ['lang="'], 'the builder for a language held for review');
    console.log('Teach curriculum in other languages: every sentence of the builder in Arabic with nothing in Latin letters left but a title, a name, a transcript and how a link begins, for a draft, a draft with nothing in it and each of the five other states; the kinds of content and of source in the lesson page’s own words; Persian digits for a version’s number, a place and a count, and Latin ones in what a script reads; a no-break space before a French colon; English for a language held for review; the page’s notice about English naming three parts and not the curriculum.');
  }

  // ------------------------------------------------------------ the route
  {
    const done = async (body, note, what) => {
      const reply = await send(body);
      assert.equal(reply.status, 200, `${what}: ${reply.text}`);
      assert.deepEqual(reply.json, { ok: true, ...note }, what);
      return reply;
    };
    const refusedAs = async (body, code, what, status = HTTP[code]) => {
      const reply = await send(body);
      assert.equal(reply.status, status, `${what}: ${reply.text}`);
      assert.deepEqual(reply.json, { ok: false, code, message: SAID[code] }, what);
      assert.equal(reply.text.includes('SYNTHETIC'), false, `${what}: the reply has the database’s words in it`);
      return reply;
    };
    const last = (name, method) => calls.filter((c) => c.name === name && (!method || c.method === method)).at(-1);

    // The picker read exposes only display names, MIME types and IDs, never storage coordinates.
    state = fresh(); calls.length = 0;
    const library = await send({ action: 'mediaLibrary' });
    assert.equal(library.status, 200, library.text);
    assert.deepEqual(library.json, {
      ok: true,
      assets: [
        { id: VIDEO_ASSET, displayName: 'Synthetic video', mimeType: 'video/mp4' },
        { id: AUDIO_ASSET, displayName: 'Synthetic recitation', mimeType: 'audio/mp4' },
      ],
    });
    assert.equal(JSON.stringify(library.json).includes('master_key'), false);
    assert.deepEqual(last('list_attachable_lesson_media').payload, {});

    // ---- each of the eighteen writes, done: what is sent to the database, and the name it is answered with.
    state = fresh(); calls.length = 0;
    await done({ action: 'section', versionId: DRAFT.toUpperCase(), title: '  Synthetic new section  ' }, { note: 'section' }, 'a new section');
    assert.deepEqual(last('course_sections', 'POST').payload, { title: 'Synthetic new section', course_version_id: DRAFT, position: 3 }, 'a section goes to the end of its version, with its title trimmed');
    assert.equal(asked('course_sections').filter((c) => c.method === 'GET').every((c) => c.query.includes(`course_version_id=eq.${DRAFT}`) && c.query.includes('order=position.desc') && c.query.includes('limit=1')), true);
    await done({ action: 'lesson', sectionId: S1, title: 'درس اصطناعي', isPreview: true }, { note: 'lesson' }, 'a new lesson');
    assert.deepEqual(last('lessons', 'POST').payload, { title: 'درس اصطناعي', is_preview: true, section_id: S1, position: 3 });
    await done({ action: 'lesson', sectionId: S2, title: 'Synthetic first' }, { note: 'lesson' }, 'a first lesson');
    assert.deepEqual(last('lessons', 'POST').payload, { title: 'Synthetic first', is_preview: false, section_id: S2, position: 1 }, 'a first lesson is first, and is no preview unless it is said to be');

    // The six draft edit/removal actions: each guarded writer gets one checked payload and one named answer.
    const scratchSection = state.sections.find((s) => s.title === 'Synthetic new section');
    assert.ok(scratchSection, 'the section used to exercise removals was not added');
    await done({ action: 'editSection', sectionId: scratchSection.id.toUpperCase(), title: '  Synthetic renamed section  ' }, { note: 'updated' }, 'a section renamed');
    assert.deepEqual(last('set_draft_section_title').payload, { p_section_id: scratchSection.id, p_title: 'Synthetic renamed section' });
    await done({ action: 'editSection', sectionId: scratchSection.id, title: 'Synthetic renamed section' }, { note: 'same' }, 'a section left unchanged');

    await done({ action: 'lesson', sectionId: scratchSection.id, title: 'Scratch lesson' }, { note: 'lesson' }, 'a lesson for the removal checks');
    const scratchLesson = state.lessons.find((l) => l.section_id === scratchSection.id);
    assert.ok(scratchLesson, 'the lesson used to exercise edits and removals was not added');
    await done({ action: 'editLesson', lessonId: scratchLesson.id.toUpperCase(), title: '  Synthetic renamed lesson  ' }, { note: 'updated' }, 'a lesson renamed');
    assert.deepEqual(last('set_draft_lesson_title').payload, { p_lesson_id: scratchLesson.id, p_title: 'Synthetic renamed lesson' });
    await done({ action: 'editLesson', lessonId: scratchLesson.id, title: 'Synthetic renamed lesson' }, { note: 'same' }, 'a lesson left unchanged');

    await done({ action: 'content', lessonId: scratchLesson.id, kind: 'document', name: 'Scratch reading', link: 'https://media.synthetic.example/scratch' }, { note: 'content' }, 'content for the edit and removal checks');
    const scratchResource = state.resources.find((r) => r.lesson_id === scratchLesson.id);
    assert.ok(scratchResource, 'the content used to exercise edits and removals was not added');
    await done({ action: 'editContent', resourceId: scratchResource.id.toUpperCase(), name: '  Revised reading  ', link: ' https://media.synthetic.example/revised ' }, { note: 'updated' }, 'content renamed and relinked');
    assert.deepEqual(last('edit_draft_lesson_resource').payload, { p_resource_id: scratchResource.id, p_display_name: 'Revised reading', p_external_url: 'https://media.synthetic.example/revised' });
    await done({ action: 'removeContent', resourceId: scratchResource.id }, { note: 'removed' }, 'content removed');
    assert.deepEqual(last('remove_draft_lesson_resource').payload, { p_resource_id: scratchResource.id });
    await refusedAs({ action: 'removeContent', resourceId: scratchResource.id }, 'gone', 'content removed twice');

    await done({ action: 'removeLesson', lessonId: scratchLesson.id }, { note: 'removed' }, 'an empty lesson removed');
    assert.deepEqual(last('remove_draft_lesson').payload, { p_lesson_id: scratchLesson.id });
    await refusedAs({ action: 'removeLesson', lessonId: scratchLesson.id }, 'gone', 'a lesson removed twice');
    await done({ action: 'removeSection', sectionId: scratchSection.id }, { note: 'removed' }, 'an empty section removed');
    assert.deepEqual(last('remove_draft_section').payload, { p_section_id: scratchSection.id });
    await refusedAs({ action: 'removeSection', sectionId: scratchSection.id }, 'gone', 'a section removed twice');

    // A title of exactly the limit, counted in characters and not in what a script stores them as.
    await done({ action: 'section', versionId: DRAFT, title: 'ق'.repeat(120) }, { note: 'section' }, 'a title of 120 Arabic letters');
    await done({ action: 'section', versionId: DRAFT, title: '😀'.repeat(120) }, { note: 'section' }, 'a title of 120 characters outside the first plane');

    await done({ action: 'preview', lessonId: L1, isPreview: true }, { note: 'previewOn' }, 'a lesson made a preview');
    assert.deepEqual(last('set_lesson_preview').payload, { p_lesson_id: L1, p_is_preview: true });
    await done({ action: 'preview', lessonId: L1, isPreview: true }, { note: 'same' }, 'a lesson made a preview that was one');
    await done({ action: 'preview', lessonId: L1, isPreview: false }, { note: 'previewOff' }, 'a lesson no longer a preview');

    await done({ action: 'content', lessonId: L1, kind: 'document', name: ' Synthetic reading ', link: ' https://media.synthetic.example/four ' }, { note: 'content' }, 'a new content');
    assert.deepEqual(last('add_lesson_resource').payload, { p_lesson_id: L1, p_resource_type: 'document', p_external_url: 'https://media.synthetic.example/four', p_display_name: 'Synthetic reading', p_access: 'enrolled' }, 'a content is for enrolled learners unless it is said otherwise');
    await done({ action: 'content', lessonId: L2, kind: 'video', name: 'Synthetic open', link: 'https://media.synthetic.example/five', access: 'public_preview' }, { note: 'content' }, 'a content open to everyone');
    assert.equal(last('add_lesson_resource').payload.p_access, 'public_preview');
    await done({ action: 'mediaContent', lessonId: L1, assetId: VIDEO_ASSET, kind: 'video', name: 'Synthetic library recording' }, { note: 'content' }, 'a playable library file');
    assert.deepEqual(last('attach_lesson_media_asset').payload, {
      p_lesson_id: L1, p_asset_id: VIDEO_ASSET, p_resource_type: 'video',
      p_display_name: 'Synthetic library recording', p_access: 'enrolled',
    });

    for (const [what, moved, as] of [['section', S1, 'section'], ['lesson', L1, 'lesson'], ['content', R1, 'resource']]) {
      await done({ action: 'move', what, id: moved, direction: 'down' }, { note: 'moved' }, `a ${what} moved`);
      assert.deepEqual(last('move_course_content').payload, { p_content_type: as, p_content_id: moved, p_direction: 'down' });
    }

    await done({ action: 'transcript', lessonId: L1, text: 'Synthetic words.\nA second line.' }, { note: 'transcript' }, 'a transcript');
    assert.deepEqual(last('save_lesson_transcript').payload, { p_lesson_id: L1, p_body: 'Synthetic words.\nA second line.' });
    await done({ action: 'transcript', lessonId: L1, text: '  \n ' }, { note: 'transcriptGone' }, 'a transcript saved empty');
    await done({ action: 'transcript', lessonId: L1, text: 'ق'.repeat(100000) }, { note: 'transcript' }, 'a transcript of exactly the limit');

    await done({ action: 'source', versionId: DRAFT, lessonId: L2, kind: 'tafsir', title: ' Synthetic commentary ', author: ' Synthetic author ', edition: '', place: 'Synthetic volume 2, page 14', used: 'Synthetic minute 3', link: 'https://library.synthetic.example/x', notes: '   ' }, { note: 'source' }, 'a new source');
    assert.deepEqual(last('add_content_source_for_lesson').payload, { p_course_version_id: DRAFT, p_lesson_id: L2, p_source_type: 'tafsir', p_title: 'Synthetic commentary', p_author_or_compiler: 'Synthetic author', p_edition_or_version: null, p_reference_locator: 'Synthetic volume 2, page 14', p_url: 'https://library.synthetic.example/x', p_anchor: 'Synthetic minute 3', p_notes: null }, 'what was left empty is sent as nothing, not as an empty text');
    await done({ action: 'source', versionId: DRAFT, lessonId: L2, kind: 'quran', title: 'Synthetic surah' }, { note: 'source' }, 'a source with only a title');
    await done({ action: 'unsource', sourceId: SOURCE }, { note: 'sourceGone' }, 'a source removed');
    assert.deepEqual(last('remove_content_source').payload, { p_source_id: SOURCE });
    // The database answers `false` for one that is not there: said as gone, and not as done.
    await refusedAs({ action: 'unsource', sourceId: SOURCE }, 'gone', 'a source removed twice');

    await done({ action: 'submit', versionId: DRAFT }, { note: 'submitted' }, 'a draft sent for review');
    assert.deepEqual(last('set_course_version_status').payload, { p_version_id: DRAFT, p_new_status: 'submitted', p_actor_id: user.id, p_reason: 'Submitted for review' }, 'a version is moved in the name of whoever is signed in');
    await done({ action: 'reopen', versionId: REJECTED }, { note: 'reopened' }, 'a rejected version returned to draft');
    assert.deepEqual(last('set_course_version_status').payload, { p_version_id: REJECTED, p_new_status: 'draft', p_actor_id: user.id, p_reason: 'Returned to draft' });
    await done({ action: 'newDraft', versionId: PUBLISHED }, { note: 'newDraft', number: 4 }, 'a new draft');
    assert.deepEqual(last('create_course_version_from').payload, { p_source_version_id: PUBLISHED });
    console.log('Teach curriculum route, done: the safe media-library list and attachment beside the retained external URL; six guarded draft edit/removal actions with normalized payloads, no-op renames, position compaction in the stand-in, and repeat removals said as gone; sections and lessons appended with titles trimmed and character limits counted correctly; a preview on, off and unchanged; content for enrolled learners unless said otherwise; each kind of content moved; a transcript saved, saved empty and at exactly its limit; sources added and removed; a version sent, returned and copied in the name of whoever is signed in. All eighteen writes answered by name.');

    // ---- refused before anybody is asked: nothing reaches the database.
    const unsent = async (body, code, what) => { state = fresh(); calls.length = 0; await refusedAs(body, code, what); assert.deepEqual(written(), [], `${what}: something was sent`); };
    await unsent({ action: 'section', versionId: DRAFT, title: '   ' }, 'title', 'a section with no title');
    await unsent({ action: 'section', versionId: DRAFT, title: 'x'.repeat(121) }, 'title', 'a section with a title of 121');
    await unsent({ action: 'lesson', sectionId: S1 }, 'title', 'a lesson with no title');
    await unsent({ action: 'editSection', sectionId: S1, title: '   ' }, 'title', 'a section renamed to nothing');
    await unsent({ action: 'editLesson', lessonId: L1, title: 'x'.repeat(121) }, 'title', 'a lesson renamed past 120 characters');
    await unsent({ action: 'removeSection', sectionId: 'not-an-id' }, 'refused', 'a section removed with no UUID');
    await unsent({ action: 'removeLesson', lessonId: 'not-an-id' }, 'refused', 'a lesson removed with no UUID');
    await unsent({ action: 'content', lessonId: L1, kind: 'video', name: '', link: 'https://media.synthetic.example/a' }, 'name', 'a content with no name');
    await unsent({ action: 'content', lessonId: L1, kind: 'video', name: 'x'.repeat(201), link: 'https://media.synthetic.example/a' }, 'name', 'a content with a name of 201');
    await unsent({ action: 'editContent', resourceId: R1, name: 'Synthetic', link: 'http://media.synthetic.example/a' }, 'link', 'content relinked to HTTP');
    await unsent({ action: 'removeContent', resourceId: 'not-an-id' }, 'refused', 'content removed with no UUID');
    await unsent({ action: 'mediaContent', lessonId: L1, assetId: VIDEO_ASSET, kind: 'document', name: 'Synthetic file' }, 'refused', 'a library asset used as a document');
    await unsent({ action: 'mediaContent', lessonId: L1, assetId: 'not-an-id', kind: 'video', name: 'Synthetic file' }, 'refused', 'a library asset with no UUID');
    await unsent({ action: 'mediaContent', lessonId: L1, assetId: VIDEO_ASSET, kind: 'video', name: ' ' }, 'name', 'a library asset with no learner-facing name');
    for (const link of ['', 'http://media.synthetic.example/a', 'https://', 'https://media.synthetic.example/a b', 'javascript:alert(1)', `https://${'a'.repeat(2000)}`]) await unsent({ action: 'content', lessonId: L1, kind: 'video', name: 'Synthetic', link }, 'link', `a content with the link "${link.slice(0, 40)}"`);
    await unsent({ action: 'transcript', lessonId: L1, text: 'x'.repeat(100001) }, 'transcript', 'a transcript of 100001');
    await unsent({ action: 'source', versionId: DRAFT, lessonId: L1, kind: 'book', title: ' ' }, 'sourceTitle', 'a source with no title');
    await unsent({ action: 'source', versionId: DRAFT, lessonId: L1, kind: 'book', title: 'x'.repeat(301) }, 'sourceTitle', 'a source with a title of 301');
    await unsent({ action: 'source', versionId: DRAFT, lessonId: L1, kind: 'book', title: 'Synthetic', link: 'http://library.synthetic.example' }, 'sourceLink', 'a source with a link that is not https');
    // What no form of the page could have sent is not recorded, and nobody is told more.
    for (const [body, what] of [
      [{ action: 'section', versionId: 'not-an-id', title: 'Synthetic' }, 'a section for no version'],
      [{ action: 'lesson', sectionId: S1, title: 'Synthetic', isPreview: 'yes' }, 'a lesson whose preview is a word'],
      [{ action: 'preview', lessonId: L1 }, 'a preview that says neither'],
      [{ action: 'content', lessonId: L1, kind: 'hologram', name: 'Synthetic', link: 'https://media.synthetic.example/a' }, 'a content of no kind'],
      [{ action: 'content', lessonId: L1, kind: 'video', name: 'Synthetic', link: 'https://media.synthetic.example/a', access: 'guardian' }, 'a content for somebody the page does not offer'],
      [{ action: 'move', what: 'course', id: S1, direction: 'down' }, 'a move of something that does not move'],
      [{ action: 'move', what: 'section', id: S1, direction: 'sideways' }, 'a move sideways'],
      [{ action: 'submit' }, 'a version sent that is not named'],
      [{ action: 'transcript', lessonId: L1 }, 'a transcript with no text'],
      [{ action: 'source', versionId: DRAFT, lessonId: L1, kind: 'rumour', title: 'Synthetic' }, 'a source of no kind'],
      [{ action: 'source', versionId: DRAFT, lessonId: L1, kind: 'book', title: 'Synthetic', notes: 'x'.repeat(2001) }, 'a source with notes longer than the form allows'],
      [{ action: 'unsource', sourceId: 7 }, 'a source removed by a number'],
    ]) await unsent(body, 'refused', what);
    // The route's own rule: a version with no lesson is not sent for review, and the database is not asked to.
    state = fresh(); state.lessons = []; calls.length = 0;
    await refusedAs({ action: 'submit', versionId: DRAFT }, 'empty', 'a version with no lesson sent for review');
    assert.deepEqual(asked('set_course_version_status'), []);
    state = fresh(); state.sections = []; calls.length = 0;
    await refusedAs({ action: 'submit', versionId: DRAFT }, 'empty', 'a version with no section sent for review');
    assert.deepEqual(asked('lessons'), [], 'the lessons of no sections were asked for');
    // And what cannot be read is no reason to send.
    state = fresh(); state.down.add('lessons'); calls.length = 0;
    await refusedAs({ action: 'submit', versionId: DRAFT }, 'refused', 'a version sent with its lessons unread');
    assert.deepEqual(asked('set_course_version_status'), []);

    // Not JSON, not an object, no action, an action of the old route: a 400, and nothing asked.
    state = fresh(); calls.length = 0;
    for (const [body, message] of [['{not json', 'Expected a JSON body.'], ['[]', 'Unsupported action.'], ['{}', 'Unsupported action.'], [JSON.stringify({ action: 'add_section', versionId: DRAFT, title: 'Synthetic' }), 'Unsupported action.'], [JSON.stringify({ action: 'transition', versionId: DRAFT, to: 'draft' }), 'Unsupported action.']]) {
      const reply = await send(body);
      assert.equal(reply.status, 400, body); assert.deepEqual(reply.json, { ok: false, code: 'refused', message }, body);
    }
    assert.deepEqual(written(), []);
    // Signed out reaches no writer.
    calls.length = 0;
    const out = await send({ action: 'section', versionId: DRAFT, title: 'Synthetic' }, {});
    assert.equal(out.status, 401); assert.deepEqual(out.json, { ok: false, code: 'signedOut', message: SAID.signedOut });
    assert.deepEqual(written(), []);
    const listOut = await send({ action: 'mediaLibrary' }, {});
    assert.equal(listOut.status, 401);
    assert.equal(asked('list_attachable_lesson_media').length, 0, 'a signed-out picker reached the database');
    state = fresh(); state.down.add('list_attachable_lesson_media'); calls.length = 0;
    const listFailed = await send({ action: 'mediaLibrary' });
    assert.equal(listFailed.status, 502);
    assert.deepEqual(listFailed.json, { ok: false, assets: [] }, 'an unread library must not look like an empty one');
    assert.deepEqual(written(), []);
    // The address the flag register names for a source is kept and has no rule of its own: it adds one and removes
    // one through this route, with this route's answers, and anything else sent to it is an action it does not have.
    const kept = async (body, headers = { cookie }) => {
      const response = await fetch(`${origin}/api/teach/provenance`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(120000) });
      const text = await response.text();
      let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
      return { status: response.status, json };
    };
    state = fresh(); calls.length = 0;
    const keptAdd = await kept({ action: 'source', versionId: DRAFT, lessonId: L2, kind: 'quran', title: ' Synthetic surah ' });
    assert.equal(keptAdd.status, 200); assert.deepEqual(keptAdd.json, { ok: true, note: 'source' });
    assert.deepEqual(written().map((c) => c.name), ['add_content_source_for_lesson']);
    assert.equal(written()[0].payload.p_title, 'Synthetic surah');
    calls.length = 0;
    const keptRemove = await kept({ action: 'unsource', sourceId: SOURCE });
    assert.equal(keptRemove.status, 200); assert.deepEqual(keptRemove.json, { ok: true, note: 'sourceGone' });
    assert.deepEqual(written().map((c) => c.name), ['remove_content_source']);
    calls.length = 0;
    const keptLong = await kept({ action: 'source', versionId: DRAFT, lessonId: L2, kind: 'quran', title: 'م'.repeat(301) });
    assert.equal(keptLong.status, 422); assert.deepEqual(keptLong.json, { ok: false, code: 'sourceTitle', message: SAID.sourceTitle });
    for (const body of [{ action: 'section', versionId: DRAFT, title: 'Synthetic' }, { action: 'add', versionId: DRAFT, lessonId: L1, title: 'Synthetic' }, { action: 'remove', sourceId: SOURCE }, { action: 'submit', versionId: DRAFT }, [], 'null']) {
      const other = await kept(body);
      assert.equal(other.status, 400, JSON.stringify(body)); assert.deepEqual(other.json, { ok: false, code: 'refused', message: 'Unsupported action.' }, JSON.stringify(body));
    }
    const keptNot = await kept('not json');
    assert.equal(keptNot.status, 400); assert.deepEqual(keptNot.json, { ok: false, code: 'refused', message: 'Expected a JSON body.' });
    for (const body of [{ action: 'source', versionId: DRAFT, lessonId: L2, kind: 'quran', title: 'Synthetic surah' }, { action: 'section', versionId: DRAFT, title: 'Synthetic' }]) {
      const keptOut = await kept(body, {});
      assert.equal(keptOut.status, 401); assert.deepEqual(keptOut.json, { ok: false, code: 'signedOut', message: SAID.signedOut });
    }
    assert.deepEqual(written(), []);
    // The old route no longer builds a curriculum.
    const old = await fetch(`${origin}/api/teach`, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ action: 'add_section', versionId: DRAFT, title: 'Synthetic' }) });
    assert.equal(old.status, 400); assert.deepEqual(written(), []);
    console.log('Teach curriculum route, refused before anybody is asked: a title, a name, a link, a transcript and a source’s title and link past what each may be, by name; what no form could send, as not recorded; a version with no lesson not sent, nor one whose lessons could not be read; not JSON, no action and the old route’s actions a 400; signed out a 401. Nothing reached the database for any of them. /api/teach/provenance, the address the flag register names, adds a source and removes one through this route and with its answers, and has no other action.');

    // ---- refused by the database: its sentence read as a name, and kept out of the reply.
    const V = DRAFT;
    const CASES = [
      // [what is asked, the table or function that refuses, what it answers, the name]
      [{ action: 'move', what: 'lesson', id: L1, direction: 'down' }, 'move_course_content', refusal(401, 'PGRST301', 'JWT expired'), 'signedOut'],
      [{ action: 'move', what: 'lesson', id: L1, direction: 'down' }, 'move_course_content', refusal(400, '28000', 'sign in to reorder course content'), 'signedOut'],
      [{ action: 'move', what: 'lesson', id: L1, direction: 'down' }, 'move_course_content', refusal(403, '42501', 'only the course author may reorder this content'), 'notYours'],
      [{ action: 'move', what: 'lesson', id: L1, direction: 'down' }, 'move_course_content', refusal(400, 'P0002', `lesson ${L1} not found`), 'gone'],
      [{ action: 'move', what: 'content', id: R1, direction: 'down' }, 'move_course_content', refusal(400, 'P0002', `resource ${R1} not found`), 'gone'],
      [{ action: 'move', what: 'section', id: S1, direction: 'down' }, 'move_course_content', refusal(400, '55000', 'only draft course content can be reordered'), 'locked'],
      [{ action: 'move', what: 'section', id: S1, direction: 'up' }, 'move_course_content', refusal(400, '22023', 'content is already at the start of its list'), 'edge'],
      [{ action: 'move', what: 'section', id: S1, direction: 'down' }, 'move_course_content', refusal(400, '22023', 'content is already at the end of its list'), 'edge'],
      [{ action: 'editSection', sectionId: S1, title: 'Synthetic section' }, 'set_draft_section_title', refusal(400, 'P0002', `section ${S1} not found`), 'gone'],
      [{ action: 'removeSection', sectionId: S1 }, 'remove_draft_section', refusal(409, '23514', 'section still contains lessons'), 'dependent'],
      [{ action: 'editLesson', lessonId: L1, title: 'Synthetic lesson' }, 'set_draft_lesson_title', refusal(400, 'P0002', `lesson ${L1} not found`), 'gone'],
      [{ action: 'removeLesson', lessonId: L1 }, 'remove_draft_lesson', refusal(409, '23514', 'lesson still has attached content, citations, transcript, assessments or learner records'), 'dependent'],
      [{ action: 'editContent', resourceId: R1, name: 'Synthetic recording', link: 'https://media.synthetic.example/a' }, 'edit_draft_lesson_resource', refusal(409, '23514', 'a media-library resource cannot be changed to an external URL here'), 'asset'],
      [{ action: 'removeContent', resourceId: R1 }, 'remove_draft_lesson_resource', refusal(409, '23514', 'lesson resource still has citations or saved learner positions'), 'dependent'],
      [{ action: 'preview', lessonId: L1, isPreview: true }, 'set_lesson_preview', refusal(400, '55000', 'preview settings are locked with the course version (D5)'), 'locked'],
      [{ action: 'preview', lessonId: L1, isPreview: true }, 'set_lesson_preview', refusal(403, '42501', 'only the course author may change preview settings'), 'notYours'],
      [{ action: 'content', lessonId: L1, kind: 'video', name: 'Synthetic', link: 'https://media.synthetic.example/a' }, 'add_lesson_resource', refusal(403, '42501', 'only the author may add content to this lesson'), 'notYours'],
      [{ action: 'content', lessonId: L1, kind: 'video', name: 'Synthetic', link: 'https://media.synthetic.example/a' }, 'add_lesson_resource', refusal(400, '22023', 'lesson content needs a name learners will see'), 'name'],
      [{ action: 'content', lessonId: L1, kind: 'video', name: 'Synthetic', link: 'https://media.synthetic.example/a' }, 'add_lesson_resource', refusal(400, '22023', 'lesson content must be served over https, got http://media.synthetic.example/a'), 'link'],
      [{ action: 'content', lessonId: L1, kind: 'video', name: 'Synthetic', link: 'https://media.synthetic.example/a' }, 'add_lesson_resource', refusal(400, 'P0001', `cannot modify lesson resources of course version ${V}, which is published and therefore locked (D5)`), 'locked'],
      [{ action: 'mediaContent', lessonId: L1, assetId: VIDEO_ASSET, kind: 'video', name: 'Synthetic' }, 'attach_lesson_media_asset', refusal(400, 'P0002', 'media asset is not available for lesson use'), 'asset'],
      [{ action: 'mediaContent', lessonId: L1, assetId: VIDEO_ASSET, kind: 'audio', name: 'Synthetic' }, 'attach_lesson_media_asset', refusal(403, '42501', 'only the author may add content to this lesson'), 'notYours'],
      [{ action: 'mediaContent', lessonId: L1, assetId: VIDEO_ASSET, kind: 'video', name: 'Synthetic' }, 'attach_lesson_media_asset', refusal(400, '42501', `cannot modify lesson resources of course version ${V}, which is published and therefore locked (D5)`), 'locked'],
      [{ action: 'section', versionId: V, title: 'Synthetic' }, 'course_sections', refusal(400, 'P0001', `cannot modify sections of course version ${V}, which is submitted and therefore locked (D5)`), 'locked'],
      [{ action: 'section', versionId: V, title: 'Synthetic' }, 'course_sections', refusal(403, '42501', 'new row violates row-level security policy for table "course_sections"'), 'notYours'],
      [{ action: 'section', versionId: V, title: 'Synthetic' }, 'course_sections', refusal(409, '23503', 'insert or update on table "course_sections" violates foreign key constraint "course_sections_course_version_id_fkey"'), 'gone'],
      [{ action: 'lesson', sectionId: S1, title: 'Synthetic' }, 'lessons', refusal(400, 'P0001', `cannot modify lessons of course version ${V}, which is approved and therefore locked (D5)`), 'locked'],
      [{ action: 'lesson', sectionId: S1, title: 'Synthetic' }, 'lessons', refusal(400, '23514', 'new row for relation "lessons" violates check constraint "lessons_title_check"'), 'title'],
      [{ action: 'submit', versionId: V }, 'set_course_version_status', refusal(400, '42501', `transition published -> submitted on course version ${V} is not permitted for actor ${user.id}`), 'moved'],
      // The version is exactly where the page showed it, and it is the caller who may not.
      [{ action: 'submit', versionId: V }, 'set_course_version_status', refusal(400, '42501', `transition draft -> submitted on course version ${V} is not permitted for actor ${user.id}`), 'notYours'],
      [{ action: 'reopen', versionId: V }, 'set_course_version_status', refusal(400, '42501', `transition approved -> draft on course version ${V} is not permitted for actor ${user.id}`), 'moved'],
      [{ action: 'reopen', versionId: V }, 'set_course_version_status', refusal(400, 'P0002', `course version ${V} not found`), 'gone'],
      [{ action: 'newDraft', versionId: PUBLISHED }, 'create_course_version_from', refusal(400, '55000', 'this course already has a draft or a version in review'), 'draftOpen'],
      [{ action: 'newDraft', versionId: PUBLISHED }, 'create_course_version_from', refusal(409, '23505', 'duplicate key value violates unique constraint "course_versions_number_key"'), 'draftOpen'],
      [{ action: 'newDraft', versionId: PUBLISHED }, 'create_course_version_from', refusal(400, '55000', 'a retired course cannot receive a new version'), 'retired'],
      [{ action: 'newDraft', versionId: PUBLISHED }, 'create_course_version_from', refusal(400, '55000', 'only a published or retired version can be copied'), 'moved'],
      [{ action: 'newDraft', versionId: PUBLISHED }, 'create_course_version_from', refusal(400, 'P0002', `published source version ${PUBLISHED} not found`), 'gone'],
      [{ action: 'transcript', lessonId: L1, text: 'Synthetic' }, 'save_lesson_transcript', refusal(403, '42501', 'only the course author can edit this transcript'), 'notYours'],
      [{ action: 'transcript', lessonId: L1, text: 'Synthetic' }, 'save_lesson_transcript', refusal(400, '55000', 'only a draft transcript can be edited'), 'locked'],
      [{ action: 'transcript', lessonId: L1, text: 'Synthetic' }, 'save_lesson_transcript', refusal(400, '22001', 'transcript must be at most 100000 characters'), 'transcript'],
      [{ action: 'source', versionId: V, lessonId: L1, kind: 'book', title: 'Synthetic' }, 'add_content_source_for_lesson', refusal(400, '55000', 'content provenance is locked with its course version; create a draft version'), 'locked'],
      [{ action: 'source', versionId: V, lessonId: L1, kind: 'book', title: 'Synthetic' }, 'add_content_source_for_lesson', refusal(400, '22023', 'the lesson must belong to this course version'), 'gone'],
      [{ action: 'source', versionId: V, lessonId: L1, kind: 'book', title: 'Synthetic' }, 'add_content_source_for_lesson', refusal(400, '22023', 'a source needs a title'), 'sourceTitle'],
      [{ action: 'source', versionId: V, lessonId: L1, kind: 'book', title: 'Synthetic' }, 'add_content_source_for_lesson', refusal(400, '23514', 'new row for relation "content_sources" violates check constraint "content_sources_url_check"'), 'sourceLink'],
      [{ action: 'unsource', sourceId: SOURCE }, 'remove_content_source', refusal(403, '42501', 'only the course author may remove sources'), 'notYours'],
      [{ action: 'unsource', sourceId: SOURCE }, 'remove_content_source', refusal(400, '55000', 'content provenance is locked with its course version; create a draft version'), 'locked'],
    ];
    for (const [body, name, refused, code] of CASES) {
      state = fresh(); state.write[name] = refused; calls.length = 0;
      await refusedAs(body, code, `${name} answering "${refused[1].message}"`);
    }
    // A sentence nobody has a name for is not recorded; it is in the log for whoever looks after the site, and nowhere in the reply.
    const SAMPLE = {
      course_sections: { action: 'section', versionId: V, title: 'Synthetic' },
      lessons: { action: 'lesson', sectionId: S1, title: 'Synthetic' },
      set_draft_section_title: { action: 'editSection', sectionId: S1, title: 'Synthetic' },
      remove_draft_section: { action: 'removeSection', sectionId: S2 },
      set_draft_lesson_title: { action: 'editLesson', lessonId: L1, title: 'Synthetic' },
      remove_draft_lesson: { action: 'removeLesson', lessonId: L1 },
      edit_draft_lesson_resource: { action: 'editContent', resourceId: R1, name: 'Synthetic', link: 'https://media.synthetic.example/a' },
      remove_draft_lesson_resource: { action: 'removeContent', resourceId: R1 },
      set_lesson_preview: { action: 'preview', lessonId: L1, isPreview: true },
      add_lesson_resource: { action: 'content', lessonId: L1, kind: 'video', name: 'Synthetic', link: 'https://media.synthetic.example/a' },
      attach_lesson_media_asset: { action: 'mediaContent', lessonId: L1, assetId: VIDEO_ASSET, kind: 'video', name: 'Synthetic' },
      move_course_content: { action: 'move', what: 'lesson', id: L1, direction: 'down' },
      set_course_version_status: { action: 'submit', versionId: V },
      create_course_version_from: { action: 'newDraft', versionId: PUBLISHED },
      save_lesson_transcript: { action: 'transcript', lessonId: L1, text: 'Synthetic' },
      add_content_source_for_lesson: { action: 'source', versionId: V, lessonId: L1, kind: 'book', title: 'Synthetic' },
      remove_content_source: { action: 'unsource', sourceId: SOURCE },
    };
    for (const [name, body] of Object.entries(SAMPLE)) {
      state = fresh(); state.write[name] = refusal(500, 'XX000', DATABASE_SENTENCE); seen.logs = '';
      await refusedAs(body, 'refused', `${name} answering a sentence nobody has a name for`);
      assert.ok(seen.logs.includes(`was refused: ${DATABASE_SENTENCE}`), `nothing was logged when ${name} was refused in words nobody has a name for\n${seen.logs.slice(-600)}`);
      // No answer at all, and an answer that does not say what was done: nobody can say whether it was saved.
      state = fresh(); state.write[name] = 'gateway';
      await refusedAs(body, 'unsure', `${name} answered by a gateway`);
      state = fresh(); state.write[name] = { value: { synthetic: 'shape' } };
      await refusedAs(body, 'unsure', `${name} answering in a shape that says nothing`);
    }
    // A new draft whose number is not a number, and a version that was moved somewhere else than asked.
    state = fresh(); state.write.create_course_version_from = { value: [{ id: id(950), version_number: 'four' }] };
    await refusedAs({ action: 'newDraft', versionId: PUBLISHED }, 'unsure', 'a new draft with no number');
    state = fresh(); state.write.set_course_version_status = { value: [{ id: DRAFT, version_status: 'approved' }] };
    await refusedAs({ action: 'submit', versionId: DRAFT }, 'unsure', 'a version answered in another state than asked');

    // Two sections added in the same moment are given the same place, and the database keeps one: the other is
    // asked once more with the place read again, before anybody is told anything.
    const TAKEN = refusal(409, '23505', 'duplicate key value violates unique constraint "course_sections_position_key"');
    state = fresh(); state.write.course_sections = [TAKEN, 'ok']; calls.length = 0;
    await done({ action: 'section', versionId: DRAFT, title: 'Synthetic' }, { note: 'section' }, 'a section whose place was taken once');
    assert.equal(asked('course_sections').filter((c) => c.method === 'POST').length, 2);
    assert.equal(asked('course_sections').filter((c) => c.method === 'GET').length, 2, 'the place was not read again');
    // Taken twice is not asked a third time.
    state = fresh(); state.write.course_sections = [TAKEN, TAKEN, 'ok']; calls.length = 0;
    await refusedAs({ action: 'section', versionId: DRAFT, title: 'Synthetic' }, 'refused', 'a section whose place was taken twice');
    assert.equal(asked('course_sections').filter((c) => c.method === 'POST').length, 2);
    console.log(`Teach curriculum route, refused by the database: ${CASES.length} refusal cases across the curriculum writers, including all six draft edit/removal actions, each answered by its name and status with the route’s own English beside it and none of the database’s; a sentence nobody has a name for, a gateway’s page and an answer in no shape, for each of ${Object.keys(SAMPLE).length} write paths; a new draft with no number and a version moved elsewhere than asked, as unsure; a place taken once asked again, and taken twice not a third time.`);
  }

  // ----------------------------------------------------------- in a browser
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
      // The builder asks in the page, in the reader's language: a browser's own box would be in the browser's.
      tab.on('dialog', (d) => { errors.push(`a browser dialog: ${d.message()}`); d.dismiss().catch(() => {}); });
      const sent = []; tab.on('request', (r) => { if (r.method() === 'POST' && r.url().endsWith('/api/teach/curriculum')) sent.push(r.postDataJSON()); });
      // Nothing in the browser talks to the database itself.
      const direct = []; tab.on('request', (r) => { if (r.url().includes('/rest/v1/') || r.url().includes('/auth/v1/')) direct.push(r.url()); });
      await tab.goto(`${origin}${PAGE}`, { waitUntil: 'networkidle' });
      return { context, tab, errors, sent, direct };
    };
    // For a person to look at, when asked: TEACH_CURRICULUM_SHOTS names a directory.
    const shots = process.env.TEACH_CURRICULUM_SHOTS;
    const shoot = async (tab, name) => { if (shots) await tab.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); };
    // Nothing in the builder is wider than the page. A word too long for its box sticks out of it without making
    // the box, or always the page, any wider, so every run of text is measured as well as the page; what sticks
    // out is named, so the failure says where to look. A field and a button are boxes of their own and are
    // measured too. The part of the page still written in English is another unit's, and is not measured here.
    const fits = async (tab, what) => {
      const { scroll, width, out, wide } = await tab.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const builder = document.querySelector('[data-tcur="builder"]');
        const found = []; const walker = document.createTreeWalker(builder, NodeFilter.SHOW_TEXT); const range = document.createRange();
        for (let node = walker.nextNode(); node && found.length < 6; node = walker.nextNode()) {
          if (!node.textContent.trim()) continue;
          // What a list shows of itself when it is closed is the browser's to cut short, and what a field holds scrolls inside it.
          if (node.parentElement.tagName === 'OPTION' || node.parentElement.tagName === 'TEXTAREA') continue;
          range.selectNodeContents(node);
          for (const box of range.getClientRects()) {
            if (box.width > 0 && (box.right > limit + 1 || box.left < -1)) { found.push(`${node.parentElement.tagName.toLowerCase()}.${String(node.parentElement.className)} "${node.textContent.trim().slice(0, 40)}" ${Math.round(box.left)}..${Math.round(box.right)}`); break; }
          }
        }
        for (const field of builder.querySelectorAll('input, textarea, button, select, a, summary')) {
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
    };
    const builder = (tab) => tab.locator('[data-tcur="builder"]');
    const lesson = (tab, which) => tab.locator(`[data-tcur-lesson="${which}"]`);
    const section = (tab, which) => tab.locator(`[data-tcur-section="${which}"]`);
    // The reply to the next press. It is waited for after the press: if the press itself fails, this is left
    // unanswered when the browser closes, and that must not be what ends the script before it has stopped Next.
    const answered = (tab) => { const reply = tab.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/api/teach/curriculum')); reply.catch(() => {}); return reply; };
    const refusedAt = (tab, code, at) => tab.locator(`[role="alert"][data-tcur-refusal="${code}"][data-tcur-at="${at}"]`);
    const doneAt = (tab, note, at) => tab.locator(`[role="status"][data-tcur-done="${note}"][data-tcur-at="${at}"]`);
    // Titles, names and a transcript with no place to break, in Latin letters and in Arabic ones.
    const long = (s) => {
      s.sections[0].title = `Synthetic ${'sectionTitleWithNoPlaceToBreak'.repeat(4)}`;
      s.sections[1].title = 'قسم'.repeat(40);
      s.lessons[0].title = `Synthetic ${'lessonTitleWithNoPlaceToBreak'.repeat(4)}`;
      s.lessons[1].title = 'درس'.repeat(40);
      s.resources[0].display_name = `Synthetic ${'contentNameWithNoPlaceToBreak'.repeat(6)}`;
      s.resources[2].display_name = 'محتوى'.repeat(40);
      s.sources[0].title = `Synthetic ${'sourceTitleWithNoPlaceToBreak'.repeat(8)}`;
      s.sources[0].reference_locator = `Synthetic ${'placeWithNoPlaceToBreak'.repeat(12)}`;
      s.transcripts[L2] = `Synthetic ${'transcriptWithNoPlaceToBreak'.repeat(30)}`;
    };

    // The builder at a phone's width, in Arabic and in English: every fold open, the form for a content open, a
    // source being asked about, and a refusal under a form; then the same version published, drawn to be read.
    for (const code of ['ar', 'en']) {
      state = fresh(); long(state);
      const { context, tab, errors, sent, direct } = await visit(code, 320);
      await fits(tab, `the builder in ${code} at 320`);
      await shoot(tab, `draft-${code}-320`);
      assert.equal(await tab.evaluate(() => document.documentElement.dir), code === 'ar' ? 'rtl' : 'ltr');
      assert.equal(await builder(tab).evaluate((e) => getComputedStyle(e).direction), code === 'ar' ? 'rtl' : 'ltr', 'the builder is laid out as its reader reads');
      // A finger finds each arrow: 44 by 44 at least, and the pair is not pushed off the row by a long title.
      const small = await builder(tab).locator('.tcur-arrows > button').evaluateAll((buttons) => buttons.map((b) => b.getBoundingClientRect()).filter((box) => box.width < 44 || box.height < 44).length);
      assert.equal(small, 0, 'an arrow is smaller than a finger');
      // And each has something drawn in it, whatever fonts the reader has: this machine has none with an arrow in it.
      const undrawn = await builder(tab).locator('.tcur-arrows > button').evaluateAll((buttons) => buttons.filter((b) => { const drawn = b.querySelector('svg path')?.getBoundingClientRect(); return !drawn || drawn.width < 6 || drawn.height < 6 || b.textContent.trim() !== ''; }).length);
      assert.equal(undrawn, 0, 'an arrow has nothing drawn in it');
      assert.equal(await builder(tab).locator('.tcur-arrows > button').count(), 14, 'two arrows for each of two sections, two lessons and three contents');
      await builder(tab).locator('details').evaluateAll((folds) => { for (const fold of folds) fold.open = true; });
      // (A button that opens a form is gone once it has.)
      while (await builder(tab).locator('[data-tcur-act="open-content"]').count()) await builder(tab).locator('[data-tcur-act="open-content"]').first().click();
      assert.equal(await builder(tab).locator('[data-tcur-form="content"]').count(), 2);
      await builder(tab).locator('[data-tcur-act="ask-unsource"]').first().click();
      await builder(tab).locator('[data-tcur-asking]').waitFor();
      await fits(tab, `the builder in ${code} at 320 with everything open`);
      // A content with nothing typed: refused where it was asked, in the reader's language, and nothing sent.
      await lesson(tab, L1).locator('[data-tcur-act="content"]').click();
      await refusedAt(tab, 'name', `lesson:${L1}`).waitFor();
      await lesson(tab, L1).locator('[data-tcur-form="content"] input[name="name"]').fill(`Synthetic ${'typedNameWithNoPlaceToBreak'.repeat(6)}`);
      await lesson(tab, L1).locator('[data-tcur-act="content"]').click();
      const link = refusedAt(tab, 'link', `lesson:${L1}`); await link.waitFor();
      assert.equal(await link.textContent(), code === 'ar' ? 'اكتب رابطه. يجب أن يبدأ الرابط بـ https://.' : 'Give the link to it. A link has to begin with https://.');
      await fits(tab, `the builder in ${code} at 320 with a refusal under a lesson`);
      await shoot(tab, `draft-open-${code}-320`);
      await section(tab, S2).locator('[data-tcur-act="lesson"]').click();
      await refusedAt(tab, 'title', `section:${S2}`).waitFor();
      // One thing is said at a time: the last press is the one that is answered.
      assert.equal(await builder(tab).locator('[role="alert"]').count(), 1);
      await builder(tab).locator('[data-tcur-form="section"] [data-tcur-act="section"]').click();
      await refusedAt(tab, 'title', 'foot').waitFor();
      await fits(tab, `the builder in ${code} at 320 with a refusal at its foot`);
      assert.deepEqual(sent, [], 'a form refused by its own check sent something');
      assert.deepEqual(direct, [], 'the browser asked the database itself');
      assert.deepEqual(errors, []);
      await context.close();

      state = fresh(); long(state); state.previews = true; state.versions = state.versions.slice(1);
      for (const s of state.sections) s.course_version_id = PUBLISHED;
      for (const s of state.sources) s.course_version_id = PUBLISHED;
      const frozen = await visit(code, 320);
      await builder(frozen.tab).locator('details').evaluateAll((folds) => { for (const fold of folds) fold.open = true; });
      await fits(frozen.tab, `a published version in ${code} at 320`);
      await shoot(frozen.tab, `published-${code}-320`);
      assert.deepEqual(frozen.errors, []);
      await frozen.context.close();
    }
    for (const width of [768, 1280]) {
      state = fresh(); long(state);
      const { context, tab, errors } = await visit('ar', width);
      await builder(tab).locator('details').evaluateAll((folds) => { for (const fold of folds) fold.open = true; });
      await fits(tab, `the builder in ar at ${width}`);
      assert.deepEqual(errors, []);
      await context.close();
    }

    // What it does, in Arabic at a phone's width.
    {
      state = fresh();
      const { context, tab, errors, sent, direct } = await visit('ar', 320);
      // A new section: pressed twice while the first is on its way, sent once; the button says so meanwhile and
      // nothing else can be pressed; then said, the field emptied, and the page read again.
      const form = builder(tab).locator('[data-tcur-form="section"]');
      await form.locator('input[name="title"]').fill('قسم اصطناعي جديد');
      state.delay = 500;
      let reply = answered(tab);
      await form.locator('[data-tcur-act="section"]').dblclick();
      await tab.waitForFunction(() => document.querySelector('[data-tcur-form="section"] [data-tcur-act="section"]')?.textContent === 'جارٍ الحفظ…');
      assert.equal(await builder(tab).locator('button[data-tcur-act]:not([data-tcur-act="open-content"]):not(:disabled)').count(), 0, 'something can still be pressed while a request is on its way');
      assert.equal(await builder(tab).locator('input[data-tcur-act="preview"]:not(:disabled)').count(), 0);
      await reply; state.delay = 0;
      const added = doneAt(tab, 'section', 'foot'); await added.waitFor();
      assert.equal(await added.textContent(), 'أُضيف القسم.');
      assert.deepEqual(sent, [{ action: 'section', versionId: DRAFT, title: 'قسم اصطناعي جديد' }], 'two presses sent two requests');
      await tab.waitForFunction(() => document.querySelectorAll('[data-tcur-section]').length === 3);
      assert.equal(await form.locator('input[name="title"]').inputValue(), '');
      assert.equal(await builder(tab).locator('[data-tcur-section]').nth(2).locator('h3 bdi').textContent(), 'قسم اصطناعي جديد');
      const temporarySectionId = await builder(tab).locator('[data-tcur-section]').nth(2).getAttribute('data-tcur-section');
      assert.ok(temporarySectionId, 'the temporary section has no id');

      // Refused by the database: said by name in Arabic where it was asked, and what was typed is still there.
      sent.length = 0;
      state.write.lessons = refusal(400, 'P0001', `cannot modify lessons of course version ${DRAFT}, which is submitted and therefore locked (D5)`);
      const lessonForm = section(tab, S1).locator('[data-tcur-form="lesson"]');
      await lessonForm.locator('input[name="title"]').fill('درس اصطناعي جديد');
      reply = answered(tab); await lessonForm.locator('[data-tcur-act="lesson"]').click(); await reply;
      const locked = refusedAt(tab, 'locked', `section:${S1}`); await locked.waitFor();
      assert.equal(await locked.textContent(), 'هذا الإصدار لم يعد مسودة، فلا يمكن تغييره. لم يتغيّر شيء. حمّل الصفحة من جديد لترى أين وصل.');
      assert.equal(await lessonForm.locator('input[name="title"]').inputValue(), 'درس اصطناعي جديد');
      // A reply nobody can read: nobody can say, and it says that rather than that it failed.
      state.write.lessons = 'gateway';
      reply = answered(tab); await lessonForm.locator('[data-tcur-act="lesson"]').click(); await reply;
      const unsure = refusedAt(tab, 'unsure', `section:${S1}`); await unsure.waitFor();
      assert.equal(await unsure.textContent(), 'لا أحد يستطيع أن يقول هل حُفظ ذلك. حمّل الصفحة من جديد وانظر ما تعرضه قبل أن تفعله مرة ثانية.');
      assert.equal(await lessonForm.locator('input[name="title"]').inputValue(), 'درس اصطناعي جديد');
      assert.equal((await builder(tab).textContent()).includes('SYNTHETIC'), false, 'the database’s words are on the page');
      // And done: a free preview from the start, as ticked.
      delete state.write.lessons;
      await lessonForm.locator('input[type="checkbox"]').check();
      reply = answered(tab); await lessonForm.locator('[data-tcur-act="lesson"]').click(); await reply;
      await doneAt(tab, 'lesson', `section:${S1}`).waitFor();
      assert.deepEqual(sent.at(-1), { action: 'lesson', sectionId: S1, title: 'درس اصطناعي جديد', isPreview: true });
      assert.equal(sent.length, 3);
      await tab.waitForFunction((s) => document.querySelectorAll(`[data-tcur-section="${s}"] [data-tcur-lesson]`).length === 3, S1);
      assert.equal(await lessonForm.locator('input[name="title"]').inputValue(), '');
      assert.equal(await lessonForm.locator('input[type="checkbox"]').isChecked(), false);

      // One place down: the lesson that was first is second when the page has been read again.
      sent.length = 0;
      assert.equal(await lesson(tab, L1).locator('.tcur-row').first().locator('[data-tcur-act="up"]').isDisabled(), true);
      reply = answered(tab); await lesson(tab, L1).locator('.tcur-row').first().locator('[data-tcur-act="down"]').click(); await reply;
      assert.equal(await doneAt(tab, 'moved', `lesson:${L1}`).textContent(), 'نُقل.');
      assert.deepEqual(sent, [{ action: 'move', what: 'lesson', id: L1, direction: 'down' }]);
      await tab.waitForFunction(([s, first]) => document.querySelector(`[data-tcur-section="${s}"] [data-tcur-lesson]`)?.getAttribute('data-tcur-lesson') === first, [S1, L2]);
      // A content moved is asked for as a content.
      sent.length = 0;
      reply = answered(tab); await tab.locator(`[data-tcur-content="${R1}"] [data-tcur-act="down"]`).click(); await reply;
      await doneAt(tab, 'moved', `lesson:${L1}`).waitFor();
      assert.deepEqual(sent, [{ action: 'move', what: 'content', id: R1, direction: 'down' }]);

      // The tick that makes a lesson a free preview, and takes it back.
      sent.length = 0;
      // (The box shows what is saved, not what was pressed: it changes when the page has been read again.)
      reply = answered(tab); await lesson(tab, L1).locator('[data-tcur-act="preview"]').click(); await reply;
      assert.equal(await doneAt(tab, 'previewOn', `lesson:${L1}`).textContent(), 'هذا الدرس صار معاينة مجانية.');
      await tab.waitForFunction((l) => document.querySelector(`[data-tcur-lesson="${l}"] [data-tcur-act="preview"]`)?.checked === true, L1);
      reply = answered(tab); await lesson(tab, L2).locator('[data-tcur-act="preview"]').click(); await reply;
      assert.equal(await doneAt(tab, 'previewOff', `lesson:${L2}`).textContent(), 'هذا الدرس لم يعد معاينة مجانية. كل ما كان فيه مفتوحًا للجميع صار للمتعلّمين المسجَّلين فقط.');
      assert.deepEqual(sent, [{ action: 'preview', lessonId: L1, isPreview: true }, { action: 'preview', lessonId: L2, isPreview: false }]);
      // What was open to everyone in it no longer says so.
      await tab.waitForFunction((r) => document.querySelector(`[data-tcur-content="${r}"]`) && !document.querySelector(`[data-tcur-content="${r}"] .badge`), R3);

      // Every form asks for a source and content kind; only a free-preview
      // lesson offers the extra audience selector. A non-preview lesson is
      // never asked who may open its content.
      sent.length = 0;
      await lesson(tab, L2).locator('[data-tcur-act="open-content"]').click();
      const restrictedContent = lesson(tab, L2).locator('[data-tcur-form="content"]');
      assert.equal(await restrictedContent.locator('select').count(), 2, 'source and kind are offered for a non-preview lesson');
      assert.equal(await restrictedContent.locator('select[name="who"]').count(), 0, 'a non-preview lesson is not asked who may open its content');
      await restrictedContent.locator('button.ghost').click();
      await lesson(tab, L1).locator('[data-tcur-act="open-content"]').click();
      const content = lesson(tab, L1).locator('[data-tcur-form="content"]');
      assert.equal(await content.locator('select').count(), 3, 'a preview lesson also offers the audience selector');
      assert.equal(await content.locator('select[name="who"]').count(), 1);
      assert.equal(await content.locator('p.muted').textContent(), 'لا يمكن رفع الملفات هنا بعد، فيؤخذ هنا رابط. يجب أن يبدأ بـ https://.');
      await content.locator('select[name="kind"]').selectOption('audio');
      await content.locator('input[name="name"]').fill('تسجيل اصطناعي');
      await content.locator('input[name="link"]').fill('http://media.synthetic.example/six');
      await content.locator('[data-tcur-act="content"]').click();
      await refusedAt(tab, 'link', `lesson:${L1}`).waitFor();
      assert.deepEqual(sent, []);
      await content.locator('input[name="link"]').fill('https://media.synthetic.example/six');
      await content.locator('select[name="who"]').selectOption('public_preview');
      reply = answered(tab); await content.locator('[data-tcur-act="content"]').click(); await reply;
      assert.equal(await doneAt(tab, 'content', `lesson:${L1}`).textContent(), 'أُضيف المحتوى.');
      assert.deepEqual(sent, [{ action: 'content', lessonId: L1, kind: 'audio', name: 'تسجيل اصطناعي', link: 'https://media.synthetic.example/six', access: 'public_preview' }]);
      await tab.waitForFunction((l) => document.querySelector(`[data-tcur-lesson="${l}"] [data-tcur-contents]`)?.getAttribute('data-tcur-contents') === '3', L1);
      assert.equal(await lesson(tab, L1).locator('[data-tcur-form="content"]').count(), 0);

      // A library read that fails is not an empty library; retrying it reveals only the compatible type.
      sent.length = 0;
      await lesson(tab, L1).locator('[data-tcur-act="open-content"]').click();
      const libraryForm = lesson(tab, L1).locator('[data-tcur-form="content"]');
      state.down.add('list_attachable_lesson_media');
      reply = answered(tab); await libraryForm.locator('select[name="source"]').selectOption('library'); await reply;
      await libraryForm.locator('[role="alert"]').waitFor();
      assert.equal(await libraryForm.locator('[role="alert"]').textContent(), 'تعذّرت قراءة مكتبة الوسائط. حاول مرة أخرى. حاول مرة أخرى');
      assert.deepEqual(sent, [{ action: 'mediaLibrary' }]);
      state.down.delete('list_attachable_lesson_media');
      reply = answered(tab); await libraryForm.locator('[data-tcur-act="retry-library"]').click(); await reply;
      const media = libraryForm.locator('select[name="mediaFile"]');
      await media.waitFor();
      await tab.waitForFunction((selector) => [...document.querySelectorAll(`${selector} option`)].some((option) => option.value !== ''), '[data-tcur-lesson="' + L1 + '"] [data-tcur-form="content"] select[name="mediaFile"]');
      const optionValues = async () => media.locator('option').evaluateAll((options) => options.map((option) => option.value));
      assert.deepEqual(await optionValues(), ['', AUDIO_ASSET], 'an audio lesson offered a video asset');
      await libraryForm.locator('select[name="kind"]').selectOption('video');
      assert.deepEqual(await optionValues(), ['', VIDEO_ASSET], 'a video lesson offered an audio asset');
      await libraryForm.locator('select[name="kind"]').selectOption('audio');
      await media.selectOption(AUDIO_ASSET);
      assert.equal(await libraryForm.locator('input[name="name"]').inputValue(), 'Synthetic recitation', 'the chosen file did not fill its learner-facing name');
      await libraryForm.locator('select[name="who"]').selectOption('public_preview');
      reply = answered(tab); await libraryForm.locator('[data-tcur-act="mediaContent"]').click(); await reply;
      assert.equal(await doneAt(tab, 'content', `lesson:${L1}`).textContent(), 'أُضيف المحتوى.');
      assert.deepEqual(sent, [
        { action: 'mediaLibrary' },
        { action: 'mediaLibrary' },
        { action: 'mediaContent', lessonId: L1, assetId: AUDIO_ASSET, kind: 'audio', name: 'Synthetic recitation', access: 'public_preview' },
      ]);
      await tab.waitForFunction((l) => document.querySelector(`[data-tcur-lesson="${l}"] [data-tcur-contents]`)?.getAttribute('data-tcur-contents') === '4', L1);
      assert.equal(await lesson(tab, L1).locator('[data-tcur-form="content"]').count(), 0);

      // A transcript: nothing to save until something is typed; saved; and saved empty, which removes it.
      sent.length = 0;
      await lesson(tab, L1).locator('[data-tcur-transcript] summary').click();
      const words = lesson(tab, L1).locator('[data-tcur-transcript] textarea');
      assert.equal(await lesson(tab, L1).locator('[data-tcur-act="transcript"]').isDisabled(), true);
      await words.fill('نص اصطناعي مكتوب.');
      reply = answered(tab); await lesson(tab, L1).locator('[data-tcur-act="transcript"]').click(); await reply;
      assert.equal(await doneAt(tab, 'transcript', `transcript:${L1}`).textContent(), 'حُفظ النص المكتوب.');
      await lesson(tab, L2).locator('[data-tcur-transcript] summary').click();
      await lesson(tab, L2).locator('[data-tcur-transcript] textarea').fill('');
      reply = answered(tab); await lesson(tab, L2).locator('[data-tcur-act="transcript"]').click(); await reply;
      assert.equal(await doneAt(tab, 'transcriptGone', `transcript:${L2}`).textContent(), 'أُزيل النص المكتوب.');
      assert.deepEqual(sent, [{ action: 'transcript', lessonId: L1, text: 'نص اصطناعي مكتوب.' }, { action: 'transcript', lessonId: L2, text: '' }]);

      // A source: no title is refused here; a link that is not https too; then sent, the form emptied, and listed.
      sent.length = 0;
      await lesson(tab, L2).locator('[data-tcur-sources] summary').click();
      const source = lesson(tab, L2).locator('[data-tcur-sources]');
      await source.locator('[data-tcur-act="source"]').click();
      assert.equal(await refusedAt(tab, 'sourceTitle', `sources:${L2}`).textContent(), 'اكتب عنوان المصدر، بما لا يزيد على 300 حرفًا.');
      await source.locator('select').selectOption('tafsir');
      await source.locator('input[name="title"]').fill('تفسير اصطناعي');
      await source.locator('input[name="place"]').fill('المجلد 2، الصفحة 14');
      await source.locator('input[name="link"]').fill('ftp://library.synthetic.example');
      await source.locator('[data-tcur-act="source"]').click();
      await refusedAt(tab, 'sourceLink', `sources:${L2}`).waitFor();
      assert.deepEqual(sent, []);
      assert.equal(await source.locator('input[name="title"]').inputValue(), 'تفسير اصطناعي');
      await source.locator('input[name="link"]').fill('');
      reply = answered(tab); await source.locator('[data-tcur-act="source"]').click(); await reply;
      assert.equal(await doneAt(tab, 'source', `sources:${L2}`).textContent(), 'أُضيف المصدر.');
      assert.deepEqual(sent, [{ action: 'source', versionId: DRAFT, lessonId: L2, kind: 'tafsir', title: 'تفسير اصطناعي', author: '', edition: '', place: 'المجلد 2، الصفحة 14', used: '', link: '', notes: '' }]);
      await tab.waitForFunction((l) => document.querySelector(`[data-tcur-lesson="${l}"] [data-tcur-sources]`)?.getAttribute('data-tcur-sources') === '1', L2);
      assert.equal(await source.locator('input[name="title"]').inputValue(), '');
      assert.equal(await source.locator('[data-tcur-source] .badge').textContent(), 'التفسير');

      // Removing one is asked about in the page, in Arabic, and can be called off.
      sent.length = 0;
      await lesson(tab, L1).locator('[data-tcur-sources] summary').click();
      const listed = lesson(tab, L1).locator(`[data-tcur-source="${SOURCE}"]`);
      await listed.locator('[data-tcur-act="ask-unsource"]').click();
      assert.equal(await listed.locator('[data-tcur-asking] > span').textContent(), 'إزالة هذا العنصر من المسودة؟');
      await listed.locator('[data-tcur-asking] button.ghost').click();
      assert.equal(await listed.locator('[data-tcur-asking]').count(), 0);
      assert.deepEqual(sent, []);
      await listed.locator('[data-tcur-act="ask-unsource"]').click();
      reply = answered(tab); await listed.locator('[data-tcur-act="unsource"]').click(); await reply;
      assert.equal(await doneAt(tab, 'sourceGone', `sources:${L1}`).textContent(), 'أُزيل المصدر.');
      assert.deepEqual(sent, [{ action: 'unsource', sourceId: SOURCE }]);
      await tab.waitForFunction((l) => document.querySelector(`[data-tcur-lesson="${l}"] [data-tcur-sources]`)?.getAttribute('data-tcur-sources') === '0', L1);

      // The six new controls, in Arabic: rename a section and a lesson, edit a resource's name and URL, and
      // confirm removal of an empty resource, lesson and section. The last three each ask first.
      sent.length = 0;
      const temporarySection = section(tab, temporarySectionId);
      await temporarySection.locator('[data-tcur-act="edit-section"]').click();
      const sectionEditor = temporarySection.locator('[data-tcur-form="edit-section"]');
      await sectionEditor.locator('input').fill('قسم مُعدَّل');
      reply = answered(tab); await sectionEditor.locator('button[type="submit"]').click(); await reply;
      await doneAt(tab, 'updated', `section:${temporarySectionId}`).waitFor();
      assert.deepEqual(sent.at(-1), { action: 'editSection', sectionId: temporarySectionId, title: 'قسم مُعدَّل' });
      await tab.waitForFunction(([s, title]) => document.querySelector(`[data-tcur-section="${s}"] h3 bdi`)?.textContent === title, [temporarySectionId, 'قسم مُعدَّل']);

      await temporarySection.locator('[data-tcur-form="lesson"] input[name="title"]').fill('درس مؤقت');
      reply = answered(tab); await temporarySection.locator('[data-tcur-act="lesson"]').click(); await reply;
      await doneAt(tab, 'lesson', `section:${temporarySectionId}`).waitFor();
      const temporaryLessonId = state.lessons.find((l) => l.section_id === temporarySectionId)?.id;
      assert.ok(temporaryLessonId, 'the temporary lesson was not written');
      const temporaryLesson = lesson(tab, temporaryLessonId);
      await temporaryLesson.locator('[data-tcur-act="edit-lesson"]').click();
      const lessonEditor = temporaryLesson.locator('[data-tcur-form="edit-lesson"]');
      await lessonEditor.locator('input').fill('درس مُعدَّل');
      reply = answered(tab); await lessonEditor.locator('button[type="submit"]').click(); await reply;
      await doneAt(tab, 'updated', `lesson:${temporaryLessonId}`).waitFor();
      assert.deepEqual(sent.at(-1), { action: 'editLesson', lessonId: temporaryLessonId, title: 'درس مُعدَّل' });
      await tab.waitForFunction(([l, title]) => document.querySelector(`[data-tcur-lesson="${l}"] .tcur-name bdi`)?.textContent === title, [temporaryLessonId, 'درس مُعدَّل']);

      await temporaryLesson.locator('[data-tcur-act="open-content"]').click();
      const temporaryContent = temporaryLesson.locator('[data-tcur-form="content"]');
      await temporaryContent.locator('input[name="name"]').fill('قراءة مؤقتة');
      await temporaryContent.locator('input[name="link"]').fill('https://media.synthetic.example/temporary');
      reply = answered(tab); await temporaryContent.locator('[data-tcur-act="content"]').click(); await reply;
      await doneAt(tab, 'content', `lesson:${temporaryLessonId}`).waitFor();
      const temporaryResourceId = state.resources.find((r) => r.lesson_id === temporaryLessonId)?.id;
      assert.ok(temporaryResourceId, 'the temporary resource was not written');
      const temporaryResource = tab.locator(`[data-tcur-content="${temporaryResourceId}"]`);
      await temporaryResource.locator('[data-tcur-act="edit-content"]').click();
      const resourceEditor = temporaryResource.locator('[data-tcur-form="edit-content"]');
      await resourceEditor.locator('input').nth(0).fill('قراءة مُعدَّلة');
      await resourceEditor.locator('input').nth(1).fill('https://media.synthetic.example/revised');
      reply = answered(tab); await resourceEditor.locator('button[type="submit"]').click(); await reply;
      await doneAt(tab, 'updated', `lesson:${temporaryLessonId}`).waitFor();
      assert.deepEqual(sent.at(-1), { action: 'editContent', resourceId: temporaryResourceId, name: 'قراءة مُعدَّلة', link: 'https://media.synthetic.example/revised' });

      await temporaryResource.locator('[data-tcur-act="remove-content"]').click();
      await temporaryResource.locator('[data-tcur-confirm="remove-content"]').waitFor();
      const beforeCancel = sent.length;
      await temporaryResource.locator('.tcur-remove-confirm button.ghost').click();
      assert.equal(sent.length, beforeCancel, 'cancelling a content removal sent it');
      await temporaryResource.locator('[data-tcur-act="remove-content"]').click();
      reply = answered(tab); await temporaryResource.locator('[data-tcur-confirm="remove-content"]').click(); await reply;
      await doneAt(tab, 'removed', `lesson:${temporaryLessonId}`).waitFor();
      assert.deepEqual(sent.at(-1), { action: 'removeContent', resourceId: temporaryResourceId });

      await temporaryLesson.locator('[data-tcur-act="remove-lesson"]').click();
      reply = answered(tab); await temporaryLesson.locator('[data-tcur-confirm="remove-lesson"]').click(); await reply;
      await doneAt(tab, 'removed', `section:${temporarySectionId}`).waitFor();
      assert.deepEqual(sent.at(-1), { action: 'removeLesson', lessonId: temporaryLessonId });
      await temporarySection.locator('[data-tcur-act="remove-section"]').click();
      reply = answered(tab); await temporarySection.locator('[data-tcur-confirm="remove-section"]').click(); await reply;
      await doneAt(tab, 'removed', 'foot').waitFor();
      assert.deepEqual(sent.at(-1), { action: 'removeSection', sectionId: temporarySectionId });
      assert.deepEqual(sent.map((entry) => entry.action), ['editSection', 'lesson', 'editLesson', 'content', 'editContent', 'removeContent', 'removeLesson', 'removeSection']);
      await fits(tab, 'the builder in ar at 320 after everything was done to it');

      // Sent for review: said, and the page read again is a version that cannot be changed, with nothing to press.
      sent.length = 0;
      reply = answered(tab); await builder(tab).locator('[data-tcur-act="submit"]').click(); await reply;
      assert.equal(await doneAt(tab, 'submitted', 'head').textContent(), 'أُرسل للمراجعة. لا يمكن تغيير الإصدار ما دام هناك.');
      assert.deepEqual(sent, [{ action: 'submit', versionId: DRAFT }]);
      await tab.locator('[data-tcur="builder"][data-tcur-status="submitted"]').waitFor();
      await tab.locator('[data-tcur-locked="submitted"]').waitFor();
      assert.equal(await builder(tab).locator('button, input, textarea, select').count(), 0, 'a version in review still offers something');
      assert.deepEqual(direct, [], 'the browser asked the database itself');
      assert.deepEqual(errors, []);
      await context.close();
    }

    // A rejected version: the one button it has returns it to draft, and the page read again can be changed.
    {
      state = fresh(); state.versions = [{ id: DRAFT, version_number: 3, version_status: 'rejected' }];
      const { context, tab, errors, sent } = await visit('ar', 320);
      // Where it is not what the page shows: said by name, and nothing changes.
      state.write.set_course_version_status = refusal(400, '42501', `transition approved -> draft on course version ${DRAFT} is not permitted for actor ${user.id}`);
      let reply = answered(tab); await builder(tab).locator('[data-tcur-act="reopen"]').click(); await reply;
      assert.equal(await refusedAt(tab, 'moved', 'head').textContent(), 'هذا الإصدار لم يعد حيث تُظهره هذه الصفحة. لم يتغيّر شيء. حمّل الصفحة من جديد.');
      delete state.write.set_course_version_status;
      reply = answered(tab); await builder(tab).locator('[data-tcur-act="reopen"]').click(); await reply;
      assert.equal(await doneAt(tab, 'reopened', 'head').textContent(), 'عاد الإصدار مسودة ويمكن تغييره.');
      assert.deepEqual(sent, [{ action: 'reopen', versionId: DRAFT }, { action: 'reopen', versionId: DRAFT }]);
      await tab.locator('[data-tcur="builder"][data-tcur-status="draft"] [data-tcur-form="section"]').waitFor();
      assert.equal(await builder(tab).locator('[data-tcur-locked]').count(), 0);
      assert.deepEqual(errors, []);
      await context.close();
    }

    // A published version, in Persian: a new draft is started, its number said in Persian digits, and the page
    // read again is that draft (the third version: the course has a second and a first). Refused first because one is already open.
    {
      state = fresh(); state.versions = state.versions.slice(1);
      for (const s of state.sections) s.course_version_id = PUBLISHED;
      const { context, tab, errors, sent } = await visit('fa', 320);
      state.write.create_course_version_from = refusal(400, '55000', 'this course already has a draft or a version in review');
      let reply = answered(tab); await builder(tab).locator('[data-tcur-act="newDraft"]').click(); await reply;
      await refusedAt(tab, 'draftOpen', 'head').waitFor();
      assert.equal(/[A-Za-z]{2,}/.test(await refusedAt(tab, 'draftOpen', 'head').textContent()), false);
      delete state.write.create_course_version_from;
      reply = answered(tab); await builder(tab).locator('[data-tcur-act="newDraft"]').click(); await reply;
      const started = doneAt(tab, 'newDraft', 'head'); await started.waitFor();
      assert.match(await started.textContent(), /۳$/);
      assert.equal(/[0-9]/.test(await started.textContent()), false);
      assert.deepEqual(sent, [{ action: 'newDraft', versionId: PUBLISHED }, { action: 'newDraft', versionId: PUBLISHED }]);
      await tab.locator('[data-tcur="builder"][data-tcur-status="draft"]').waitFor();
      assert.match(await builder(tab).locator('.tcur-version strong').textContent(), /۳$/);
      assert.equal(await builder(tab).locator('[data-tcur-act="newDraft"]').count(), 0);
      await fits(tab, 'the builder in fa at 320 with a new draft');
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log('Teach curriculum in a browser: nothing of the builder outside a window of 320 in Arabic or English with titles, names, a source and a transcript that cannot break, in Latin letters and in Arabic ones, with every fold and form open, a source being asked about and a refusal under a lesson, a section and the foot, nor for a published version, nor at 768 or 1280; each arrow 44 by 44; two presses send one request and nothing else can be pressed meanwhile; all six guarded edit/removal controls are exercised, with three confirmations and a cancelled removal sending nothing; a section, a lesson, a move, a preview on and off, content, a transcript saved and removed, a source added and removed, a version sent, returned and copied, each sent as chosen and said by name in Arabic where it was pressed, with the page read again showing it; a refusal by its own check sends nothing, and one from the database or from no answer at all leaves what was typed; a new draft’s number in Persian digits; no dialog of the browser’s, nothing asked of the database from the browser, and no error on the console.');
  } else {
    console.log('Teach curriculum in a browser: SKIPPED (RESPONSIVE_PLAYWRIGHT and RESPONSIVE_CHROME are not set).');
  }
  console.log('Teach curriculum HTTP smoke passed. Not real Auth, RLS, the lock triggers or the database’s own rules; every course, section, lesson, content, source, transcript and answer in it is invented, and no speaker of any language but English has read a sentence of it.');
} catch (e) { console.error(seen.logs.slice(-4000)); throw e; }
finally {
  if (browser) await browser.close();
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
