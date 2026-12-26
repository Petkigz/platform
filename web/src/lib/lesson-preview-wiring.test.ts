import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { en } from './i18n/messages/en.ts';
import { playbackOf, previewOf, rowFor } from './lesson-preview.ts';

/**
 * The page half of the lesson preview.
 *
 * `lesson-preview.test.ts` pins the decisions. These tests pin the three things
 * about the page that would be wrong silently: who may open it, what it refuses
 * to fake, and where the door to it is.
 *
 * Reading the source is a blunt instrument — it can prove a gate is written, not
 * that it runs first. It is used here because the alternative is worse: a page
 * this sensitive is either tested by reading it, or it is not tested at all until
 * a stranger's guessed URL renders somebody else's draft.
 */

const here = dirname(fileURLToPath(import.meta.url));
const read = (path: string) => readFileSync(join(here, '..', path), 'utf8');

const PAGE = 'app/teach/[courseId]/preview/[lessonId]/page.tsx';
const page = read(PAGE);
const REHEARSAL = 'app/teach/[courseId]/preview/page.tsx';
const rehearsal = read(REHEARSAL);
const curriculum = read('app/teach/[courseId]/curriculum.tsx');
const teachPage = read('app/teach/[courseId]/page.tsx');

test('the preview admits the author and the reviewer on the assignment, and nobody else', () => {
  // Signed in, or sent to sign-in — the same door as the editor itself.
  assert.match(page, /if \(!user\) redirect\(/);

  // Ownership, checked against `courses.created_by` rather than trusted from the
  // URL. `courses_read` would otherwise admit any active course to any
  // signed-in user.
  assert.match(page, /const mine = course\.created_by === user\.id/);

  // The second person is the reviewer *actively* assigned to this version, and
  // the check is a database predicate rather than a role: "was assigned" is not
  // "is reviewing". The page's own copy says which of the two is looking.
  assert.match(page, /rpc\('may_review_version_media', \{\s*p_version_id: version\.id,?\s*\}\)/);
  assert.match(page, /if \(reviewing !== true\) notFound\(\)/);
  assert.match(page, /You are seeing this because this version is assigned to you for review/);

  // And the lesson must belong to *this* course's version, or a lesson id from
  // another course would resolve under a course the caller does own.
  assert.match(page, /version\.course_id !== course\.id/);

  // The reviewer check comes after the version is resolved: before it, the page
  // has nothing to ask the predicate about.
  const ownership = page.indexOf('const mine = course.created_by');
  const versionCheck = page.indexOf('version.course_id !== course.id');
  assert.ok(versionCheck > 0 && ownership > versionCheck, 'the gate needs the version id first');
});

test('the preview decides what a learner sees by the live flag, not by assumption', () => {
  assert.match(page, /isFlagEnabled\(supabase, 'learning\.previews'\)/);
  // The publish state is passed in, because the same warning means "to do" on a
  // draft and "live problem" on a published version.
  assert.match(page, /previewOf\(/);
  assert.match(page, /\{ previewsOn, published \}/);
});

test('the rehearsal does not fake enrolment-only tools, and the author thread is real', () => {
  for (const forbidden of ['MarkComplete', 'PracticeCheck', 'StudyTools', 'RenditionPlayer']) {
    assert.ok(!page.includes(forbidden), `${forbidden} requires an enrolment`);
  }
  assert.match(page, /mine && version.version_status === 'published'/);
  assert.match(page, /isFlagEnabled\(supabase, 'learning\.discussion'\)/);
  assert.match(page, /discussionOn\s*\? await fetchThread/);
  assert.match(page, /This is the live discussion/);
  assert.match(page, /from '@\/lib\/lesson-preview'/);
});

test('the page names what it cannot show, instead of showing it', () => {
  // The banner lists the enrolled-only parts by name. A preview of a page that
  // does not exist is worse than no preview.
  assert.match(page, /progress/);
  assert.match(page, /notes/i);
  assert.match(page, /discussion/i);
});

test('the preview prints the learner’s label, never the column value', () => {
  // The public sample page puts `resource_type` in a badge, so a stranger reads
  // "public_preview"-style snake case. A teacher gets `RESOURCE_LABEL`'s word.
  assert.match(page, /row\.label/);
  assert.ok(
    !/row\.type\s*\}/.test(page),
    'printing row.type in the list would put the raw column value on screen',
  );
  assert.equal(rowFor({ id: 'r', resourceName: 'n', resourceType: 'worksheet', externalUrl: null, access: 'enrolled' }, true).label, 'Worksheet');
});

test('the preview is built from the lessons table, which is where the description lives', () => {
  // `AuthoredLesson` has neither a description nor a duration, so a preview
  // assembled from `fetchVersions()` would silently show neither and would
  // then warn about a missing description that exists.
  assert.match(page, /\.from\('lessons'\)/);
  assert.match(page, /description/);
  assert.match(page, /duration_seconds/);
  assert.ok(!page.includes('fetchVersions'), 'fetchVersions cannot supply the description');
});

test('a broken lesson still renders: these are notes, not blocks', () => {
  // The page must never decide that a lesson is unpublishable. The only
  // `notFound()` calls are about identity, not quality.
  const preview = previewOf(
    {
      id: 'l',
      title: 'Empty',
      isPreview: false,
      sectionTitle: 'S',
      description: null,
      durationSeconds: null,
      resources: [],
    },
    { previewsOn: false, published: false },
  );
  assert.ok(preview.warnings.length > 0);
  assert.deepEqual(preview.rows, []);

  // And the page renders from `preview.rows` / `preview.warnings` rather than
  // re-deriving either.
  assert.match(page, /preview\.rows/);
  assert.match(page, /preview\.warnings/);
  assert.match(page, /preview\.hasDescription/);
  assert.equal(playbackOf({ id: 'r', resourceName: 'n', resourceType: 'video', externalUrl: null, access: 'enrolled' }), 'nothing');
});

test('every lesson in the editor has a door to its preview', () => {
  // `courseId` was not a prop of the editor before this; the link needs it.
  assert.match(curriculum, /courseId: string;/);
  assert.match(curriculum, /href=\{`\/teach\/\$\{courseId\}\/preview\/\$\{lesson\.id\}`\}/);
  assert.match(teachPage, /<Curriculum\s*\n?\s*courseId=\{row\.id\}/);

  // The link is outside `editable`, unlike every control in that list: a
  // published version is frozen, and "what does a learner see" is exactly the
  // question you cannot answer from inside it.
  const link = curriculum.indexOf('/teach/${courseId}/preview/${lesson.id}');
  assert.ok(link > 0);
  const before = curriculum.slice(0, link);
  const lastEditable = before.lastIndexOf('{editable && (');
  const lastClose = before.lastIndexOf(')}');
  assert.ok(
    lastClose > lastEditable,
    'the preview link must not sit inside an `editable &&` block',
  );
});

// ---------------------------------------------------------------------------
// The whole version, rehearsed at once
// ---------------------------------------------------------------------------

test('the rehearsal is the author’s, gated exactly like the editor', () => {
  assert.match(rehearsal, /if \(!user\) redirect\(/);
  assert.match(rehearsal, /courses'?\)?\s*\n?\s*\.select\('id, slug, title, created_by'\)/);
  assert.match(rehearsal, /course\.created_by !== user\.id/);
  // And it rehearses the draft — the thing the teacher is about to change —
  // falling back to the newest version when there is none.
  assert.match(rehearsal, /version_status === 'draft'/);
  assert.match(rehearsal, /draft \?\? versions\[0\] \?\? null/);
});

test('the rehearsal reads the version once, through the shared loader', () => {
  // The page used to assemble this itself; now the loader does, so the author and
  // the reviewer cannot be shown two different versions of the same judgement.
  assert.match(rehearsal, /loadRehearsal\(supabase, current\.id/);
  assert.ok(!/rehearseVersion\(/.test(rehearsal), 'the page must not decide for itself');
  assert.ok(!/from\('lesson_resources'\)/.test(rehearsal), 'one read, not one per table');

  // The loader itself asks for the lesson ids once and the rows once — never a
  // query inside a map, which is the N+1 nobody notices until a real course.
  const loader = read('lib/version-rehearsal.ts');
  assert.match(loader, /fetchVersion\(supabase, versionId\)/);
  assert.match(loader, /deliveryForVersion\(supabase, versionId\)/);
  const authoring = read('lib/authoring.ts');
  // The query is spread over lines, so the assertion is on the shape rather than
  // one line of formatting.
  assert.match(authoring, /\.in\(\s*'lesson_id',\s*lessonRows\.map\(/);
});

test('the rehearsal is a list in reading order, not a gate', () => {
  // It renders the curriculum's own order and offers no submit control: the
  // submission requirements live on the curriculum page, and a rehearsal that
  // could refuse would be a second opinion about when a course is finished.
  assert.match(rehearsal, /rehearsal\.sections\.map/);
  const jsx = rehearsal.slice(rehearsal.indexOf('return ('));
  assert.ok(!/type="submit"/.test(jsx));
  assert.ok(!/api\/(teach|review)/.test(jsx), 'the rehearsal writes nothing');

  // The worst lesson is named above the list rather than the list being sorted
  // by brokenness, so the course still looks like the thing its author wrote.
  assert.match(rehearsal, /rehearsal\.next &&/);
  assert.match(rehearsal, /rehearsal\.sections\.map/);
});

test('both preview screens are reachable from the editor', () => {
  // One lesson at a time from every row, the whole version from the top.
  assert.match(curriculum, /href=\{`\/teach\/\$\{courseId\}\/preview\/\$\{lesson\.id\}`\}/);
  assert.match(teachPage, /href=\{`\/teach\/\$\{row\.id\}\/preview`\}/);
  // The link's words are the catalogue's since the page was put into the reader's language.
  assert.match(teachPage, /<Link className="btn" href=\{`\/teach\/\$\{row\.id\}\/preview`\}>\{t\('tcrs\.rehearse'\)\}<\/Link>/);
  assert.equal(en['tcrs.rehearse'], 'Rehearse the whole version');
});
