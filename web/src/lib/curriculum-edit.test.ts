import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

import type { SupabaseClient } from '@supabase/supabase-js';

import { RESOURCE_TYPES } from './authoring.ts';
import { LOCALES, formatNumber, languageShownFor, translator } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { TCUR } from './i18n/messages/tcur.ts';
import { SOURCE_TYPES } from './provenance.ts';
import {
  CONTENT_ACCESS,
  CONTENT_KINDS,
  CONTENT_KIND_KEY,
  CURRICULUM_NOTES,
  CURRICULUM_NOTE_KEY,
  CURRICULUM_REFUSALS,
  CURRICULUM_REFUSAL_KEY,
  LINK_MAX,
  LINK_SCHEME,
  MEDIA_CONTENT_KINDS,
  MOVABLE,
  NAME_MAX,
  SOURCE_FIELD_MAX,
  SOURCE_KINDS,
  SOURCE_KIND_KEY,
  SOURCE_NOTES_MAX,
  SOURCE_PLACE_MAX,
  SOURCE_TITLE_MAX,
  TITLE_MAX,
  TRANSCRIPT_MAX,
  VERSION_STATUSES,
  checkContent,
  checkEditContent,
  checkLibraryContent,
  checkLesson,
  checkMove,
  checkPreview,
  checkRemoveContent,
  checkRemoveLesson,
  checkRemoveSection,
  checkRenameLesson,
  checkRenameSection,
  checkSection,
  checkSource,
  checkTranscript,
  checkUnsource,
  checkVersion,
  curriculumOutcomeOf,
  curriculumRefusalOf,
  curriculumStatusOf,
  curriculumWords,
  isPlaceTaken,
  isVersionStatus,
} from './curriculum-edit.ts';
import type { CurriculumRefusal } from './curriculum-edit.ts';
import {
  addContent,
  addLibraryContent,
  addLesson,
  addSection,
  addSource,
  editContent,
  editLessonTitle,
  editSectionTitle,
  moveOne,
  removeContent,
  removeLesson,
  removeSection,
  removeSource,
  reopenVersion,
  saveTranscript,
  setPreview,
  startDraft,
  submitVersion,
} from './curriculum-edit-store.ts';

// The curriculum on a teacher's page for one course (`/teach/[courseId]`),
// put into the reader's language on 2026-11-30. What this file holds to:
//
//   * every sentence is written in every language the page is served in, the
//     twelve an older part already says are that part's, and what already
//     has a name (a kind of content, a kind of source, a version's state) is
//     asked for under that name;
//   * a refusal is a name, chosen from what the database really raises: the
//     fifteen writers and the lock/delete triggers are read from migrations;
//   * a reply that does not say what was done is nobody knowing, not a
//     failure and not a success;
//   * the builder carries no sentence of its own, takes one press at a time,
//     and the route asks nobody's role.

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/^\s*\/\/.*$/gmu, '');
const blanks = (text: string) => [...text.matchAll(/\{([a-zA-Z]+)\}/gu)].map((m) => m[1]).sort().join(',');
/** Prose written straight into the markup: words between a tag's end and the next tag's start. */
const proseIn = (source: string) =>
  [...source.matchAll(/>\s*([A-Za-z][A-Za-z ,.'’:—-]*[A-Za-z.:])\s*(?=<|\{)/gu)].map((m) => m[1]!.trim()).filter((text) => /[A-Za-z]{3,}/u.test(text));
/** A quoted sentence: two words or more, which no class name, key or address is. */
const quotedIn = (source: string) =>
  [...source.matchAll(/'([^'\n]*[A-Za-z]+ [A-Za-z]+[^'\n]*)'/gu)].map((m) => m[1]!).filter((text) => text !== 'use client' && !/^[a-z0-9 -]+$/u.test(text));

const MIGRATIONS = new URL('../../../supabase/migrations/', import.meta.url);
const LIB = read('./curriculum-edit.ts');
const STORE = read('./curriculum-edit-store.ts');
const ROUTE = read('../app/api/teach/curriculum/route.ts');
const BUILDER = read('../app/teach/[courseId]/curriculum.tsx');
const PAGE = read('../app/teach/[courseId]/page.tsx');

type Key = keyof typeof en;
const KEYS = (Object.keys(en) as Key[]).filter((key) => key.startsWith('tcur.'));
const LANGUAGES = LOCALES.map((l) => l.code).filter((code) => code !== 'en' && !Object.hasOwn(HELD_FOR_REVIEW, code));

// The twelve sentences an older part already says, and the part that says each.
const TWINS: [Key, Key][] = [
  ['tcur.version', 'tcrs.version'],
  ['tcur.saving', 'tcrs.saving'],
  ['tcur.freePreview', 'cparts.prevFree'],
  ['tcur.see', 'ra.asLearner'],
  ['tcur.cancel', 'action.cancel'],
  ['tcur.srcRemove', 'assign.fileRemove'],
  ['tcur.nSame', 'tcrs.nSame'],
  ['tcur.eSignedOut', 'tcrs.eSignedOut'],
  ['tcur.eNotYours', 'tcrs.eNotYours'],
  ['tcur.eGone', 'tcrs.eGone'],
  ['tcur.eRefused', 'tcrs.eRefused'],
  ['tcur.eUnsure', 'tcrs.eUnsure'],
];

// What the builder asks for under the name it already has: seven kinds of
// content, ten kinds of source, the word for a transcript, six states, the
// media-library label and the retry action.
const BORROWED: Key[] = [
  ...Object.values(CONTENT_KIND_KEY),
  ...Object.values(SOURCE_KIND_KEY),
  'lesson.transcript',
  'pcon.vDraft', 'pcon.vSubmitted', 'pcon.vApproved', 'pcon.vPublished', 'pcon.vRetired', 'pcon.vRejected',
  'teach.lMedia', 'player.tryAgain', 'action.save',
];

test('tcur. is written in every language the page is served in', () => {
  assert.equal(KEYS.length, 94);
  assert.equal(LANGUAGES.length, 27);
  assert.deepEqual(Object.keys(TCUR).sort(), [...LANGUAGES].sort());
  for (const code of LANGUAGES) {
    const own = TCUR[code];
    assert.ok(own, code);
    assert.deepEqual(Object.keys(own).sort(), [...KEYS].sort(), code);
    for (const key of KEYS) {
      const value: string = own[key]!;
      assert.ok(value.trim() !== '' && value === value.trim(), `${code} ${key}`);
      assert.doesNotMatch(value, / {2}/u, `${code} ${key}`);
      assert.equal(blanks(value), blanks(en[key]), `${code} ${key} changed its gaps`);
      assert.equal(CATALOGUES[code]?.[key], value, `${code} ${key} is served`);
      // No word of this part is also the English one, in any language.
      assert.notEqual(value, en[key], `${code} ${key} is the English sentence`);
      // The scheme of a link is the code's to type: no translation carries it.
      assert.doesNotMatch(value, /https?:/u, `${code} ${key}`);
    }
    const all = Object.values(own).join('\n');
    if (code.startsWith('zh')) assert.ok(!all.includes('您'), code);
    // Uzbek writes its two apostrophes with U+02BB and U+02BC, never a quotation mark.
    if (code === 'uz') assert.doesNotMatch(all, /['\u2018\u2019`]/u);
    // French puts a no-break space before a colon, a semicolon, a question mark and an exclamation mark.
    if (code === 'fr') for (const value of Object.values(own)) assert.doesNotMatch(value!, /[^\u00a0][:;?!]/u, value!);
    // Thai ends a sentence with a space, not a full stop.
    if (code === 'th') for (const value of Object.values(own)) assert.doesNotMatch(value!, /\.$/u, value!);
    // Nepali ends a sentence with a danda.
    if (code === 'ne') assert.doesNotMatch(all, /[^.…]\.(?:\s|$)/u);
    assert.equal(languageShownFor(code, 'tcur').code, code);
    // What is borrowed is written in that language too, so no English word stands in the builder.
    for (const key of BORROWED) {
      const value = CATALOGUES[code]?.[key];
      assert.ok(typeof value === 'string' && value.trim() !== '', `${code} ${key}`);
    }
  }
  // A language held for review is shown the builder in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'tcur').code, 'en', code);
});

test('the twelve sentences an older part already says are said as that part says them', () => {
  assert.equal(TWINS.length, 12);
  for (const [mine, theirs] of TWINS) assert.equal(en[mine], en[theirs], mine);
  for (const code of LANGUAGES) {
    for (const [mine, theirs] of TWINS) assert.equal(TCUR[code]![mine], CATALOGUES[code]?.[theirs], `${code} ${mine}`);
  }
  // And no other sentence of the part is an older part's in English: it would have been copied, or asked for there.
  const twins = new Set(TWINS.map(([mine]) => mine));
  const older = new Set((Object.keys(en) as Key[]).filter((key) => !key.startsWith('tcur.')).map((key) => en[key]));
  assert.deepEqual(KEYS.filter((key) => !twins.has(key) && older.has(en[key])), []);
  // What is asked for under its older name has no copy here.
  const mine = new Set(KEYS.map((key) => en[key]));
  assert.deepEqual(BORROWED.filter((key) => mine.has(en[key])), []);
  assert.equal(BORROWED.length, 27);
});

test('a sentence that carries a title, a count or a number ends with it, in every language', () => {
  const ending: [Key, string][] = [
    ['tcur.version', 'number'],
    ['tcur.moveUp', 'title'],
    ['tcur.moveDown', 'title'],
    ['tcur.contents', 'count'],
    ['tcur.srcCount', 'count'],
    ['tcur.nNewDraft', 'number'],
  ];
  // Seven more carry something the code fixes: four a limit, three the scheme of a link.
  const fixed: Key[] = ['tcur.eTitle', 'tcur.eName', 'tcur.eSourceTitle', 'tcur.eTranscript', 'tcur.cLinkHint', 'tcur.eLink', 'tcur.eSourceLink'];
  assert.deepEqual(KEYS.filter((key) => blanks(en[key]) !== '').sort(), [...ending.map(([key]) => key), ...fixed].sort());
  for (const key of fixed.slice(0, 4)) assert.equal(blanks(en[key]), 'max', key);
  for (const key of fixed.slice(4)) assert.equal(blanks(en[key]), 'scheme', key);
  for (const [key, gap] of ending) {
    assert.ok(en[key].endsWith(`{${gap}}`), key);
    for (const code of LANGUAGES) assert.ok(TCUR[code]![key]!.endsWith(`{${gap}}`), `${code} ${key}`);
  }
});

test('every name has a sentence, and every sentence is asked for', () => {
  const lib = strip(LIB);
  // Each sentence of the part is asked for by the file that hands the builder its words, and by no other.
  for (const key of KEYS) assert.ok(lib.includes(`'${key}'`), `${key} is said nowhere`);
  assert.deepEqual([...new Set([...lib.matchAll(/'(tcur\.[A-Za-z]+)'/gu)].map((m) => m[1]))].sort(), [...KEYS].sort());
  for (const source of [BUILDER, ROUTE, STORE, PAGE]) assert.doesNotMatch(strip(source), /'tcur\./u);
  // What is borrowed is asked for there too, and is a sentence the catalogue has.
  for (const key of BORROWED) {
    assert.ok(lib.includes(`'${key}'`), key);
    assert.ok(typeof en[key] === 'string' && String(en[key]).trim().length > 0, key);
  }

  // One sentence to a name, and no two names share one.
  assert.deepEqual(Object.keys(CURRICULUM_REFUSAL_KEY), [...CURRICULUM_REFUSALS]);
  assert.deepEqual(Object.keys(CURRICULUM_NOTE_KEY), [...CURRICULUM_NOTES]);
  const said = [...Object.values(CURRICULUM_REFUSAL_KEY), ...Object.values(CURRICULUM_NOTE_KEY)];
  assert.equal(new Set(said).size, said.length);
  assert.equal(new Set(said.map((key) => en[key])).size, said.length);
  assert.deepEqual(Object.keys(CONTENT_KIND_KEY), [...CONTENT_KINDS]);
  assert.deepEqual(Object.keys(SOURCE_KIND_KEY), [...SOURCE_KINDS]);

  assert.deepEqual(CURRICULUM_REFUSALS.map((name) => [name, curriculumStatusOf(name)]), [
    ['signedOut', 401], ['notYours', 403], ['gone', 404], ['locked', 409], ['moved', 409], ['title', 422], ['name', 422], ['link', 422], ['asset', 409],
    ['sourceTitle', 422], ['sourceLink', 422], ['transcript', 422], ['edge', 409], ['empty', 409], ['draftOpen', 409], ['retired', 409], ['dependent', 409],
    ['refused', 422], ['unsure', 502],
  ]);
});

// ---------------------------------------------------------------------------
// What the database says
// ---------------------------------------------------------------------------

const FILES = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort();
const sqlOf = (file: string) => readFileSync(new URL(file, MIGRATIONS), 'utf8');

/** The last body the migrations give a function: the one the database runs. */
function lastBody(name: string): { file: string; body: string } {
  let found: { file: string; body: string } | null = null;
  for (const file of FILES) {
    const sql = sqlOf(file);
    for (const m of sql.matchAll(new RegExp(`create (?:or replace )?function public\\.${name}\\(`, 'gu'))) {
      const rest = sql.slice(m.index);
      const open = /\bas\s+(\$[a-z_]*\$)/iu.exec(rest);
      assert.ok(open, `${name}: a body with no start in ${file}`);
      const from = open.index + open[0].length;
      const end = rest.indexOf(open[1]!, from);
      assert.ok(end > from, `${name}: a body with no end in ${file}`);
      found = { file, body: rest.slice(0, end) };
    }
  }
  assert.ok(found, `${name} is in no migration`);
  return found;
}

const STATE: Record<string, string> = {
  insufficient_privilege: '42501',
  invalid_parameter_value: '22023',
  no_data_found: 'P0002',
  check_violation: '23514',
  unique_violation: '23505',
};

/** Every sentence a function raises, with the state it raises it under. */
function raised(name: string): { sentence: string; state: string }[] {
  const { body } = lastBody(name);
  const found: { sentence: string; state: string }[] = [];
  for (const m of body.matchAll(/raise exception\s+'((?:[^']|'')*)'([\s\S]*?);/gu)) {
    const code = /using errcode\s*=\s*'([A-Za-z0-9_]+)'/u.exec(m[2] ?? '')?.[1];
    assert.ok(code, `${name}: "${m[1]}" names no state`);
    // Some writers name a condition and others supply its SQLSTATE directly.
    const state = STATE[code] ?? (Object.values(STATE).includes(code) ? code : undefined);
    assert.ok(state, `${name}: ${code} is a state this test does not know`);
    found.push({ sentence: (m[1] ?? '').replace(/''/gu, "'"), state });
  }
  // Nothing is raised any other way.
  assert.equal(found.length, [...body.matchAll(/raise exception/gu)].length, `${name}: a raise this test cannot read`);
  return found;
}

const VERSION = 'b0000000-0000-4000-8000-000000000002';
const SECTION = 'e0000000-0000-4000-8000-000000000005';
const LESSON = 'f0000000-0000-4000-8000-000000000006';
const SOURCE = 'd0000000-0000-4000-8000-000000000004';
const MEDIA_ASSET = 'a0000000-0000-4000-8000-000000000007';
const AUTHOR = 'c0000000-0000-4000-8000-000000000003';

/** A sentence as the database would send it: each `%` is what the function puts there. */
const SENT: Record<string, string> = {
  'unsupported content type: %': 'unsupported content type: chapter',
  '% % not found': `resource ${LESSON} not found`,
  'content is already at the % of its list': 'content is already at the start of its list',
  'published source version % not found': `published source version ${VERSION} not found`,
  'lesson % not found': `lesson ${LESSON} not found`,
  'section % not found': `section ${SECTION} not found`,
  'resource % not found': `resource ${SOURCE} not found`,
  'a course version is moved in your own name, not in the name of %': `a course version is moved in your own name, not in the name of ${AUTHOR}`,
  'course version % not found': `course version ${VERSION} not found`,
  // Somebody else moved it first: a reviewer approved what the page still showed as a draft.
  'transition % -> % on course version % is not permitted for actor %': `transition approved -> submitted on course version ${VERSION} is not permitted for actor ${AUTHOR}`,
  'the author of course version % may not approve it themselves': `the author of course version ${VERSION} may not approve it themselves`,
  'a reviewer approves or returns course version % with a decision of their own, recorded on it since it was submitted':
    `a reviewer approves or returns course version ${VERSION} with a decision of their own, recorded on it since it was submitted`,
  'course version % has no lessons and cannot be published': `course version ${VERSION} has no lessons and cannot be published`,
  'course version % has no lessons and cannot be sent for review': `course version ${VERSION} has no lessons and cannot be sent for review`,
  'unsupported resource type: %': 'unsupported resource type: scroll',
  'unsupported access classification: %': 'unsupported access classification: everyone',
  'lesson content must be served over https, got %': 'lesson content must be served over https, got http://example.org/a.mp4',
  'cannot modify sections of course version %, which is % and therefore locked (D5)': `cannot modify sections of course version ${VERSION}, which is published and therefore locked (D5)`,
  'cannot modify lessons of course version %, which is % and therefore locked (D5)': `cannot modify lessons of course version ${VERSION}, which is submitted and therefore locked (D5)`,
  'cannot modify lesson resources of course version %, which is % and therefore locked (D5)': `cannot modify lesson resources of course version ${VERSION}, which is retired and therefore locked (D5)`,
};
const sent = (sentence: string) => {
  if (!sentence.includes('%')) return sentence;
  const filled = SENT[sentence];
  assert.ok(filled, `"${sentence}" has a gap this test does not fill`);
  return filled;
};

// What each sentence means to a teacher at the page. A sentence the
// migrations raise and this table lacks fails the test; so does a sentence
// here that nothing raises any more.
const MEANS: Record<string, Record<string, CurriculumRefusal>> = {
  move_course_content: {
    'sign in to reorder course content': 'signedOut',
    // The route sends one of three things and one of two directions: these two are not reached from the page.
    'unsupported content type: %': 'refused',
    'choose up or down to reorder content': 'refused',
    '% % not found': 'gone',
    'course version not found': 'gone',
    'only draft course content can be reordered': 'locked',
    'only the course author may reorder this content': 'notYours',
    'content is already at the % of its list': 'edge',
  },
  create_course_version_from: {
    'sign in to create a course version': 'signedOut',
    'published source version % not found': 'gone',
    'a retired course cannot receive a new version': 'retired',
    'only a published or retired version can be copied': 'moved',
    'only the course author may create a version': 'notYours',
    'this course already has a draft or a version in review': 'draftOpen',
  },
  set_lesson_preview: {
    'sign in to change preview settings': 'signedOut',
    'lesson % not found': 'gone',
    'only the course author may change preview settings': 'notYours',
    'preview settings are locked with the course version (D5)': 'locked',
  },
  set_course_version_status: {
    // The route sends the caller's own id, and asks for `submitted` or `draft` only: the three about
    // approving and publishing are not reached from the page. Each is "you may not", which is what they say.
    'a course version is moved in your own name, not in the name of %': 'notYours',
    'course version % not found': 'gone',
    'transition % -> % on course version % is not permitted for actor %': 'moved',
    'the author of course version % may not approve it themselves': 'notYours',
    'a reviewer approves or returns course version % with a decision of their own, recorded on it since it was submitted': 'notYours',
    'safeguarding:author_not_cleared': 'notYours',
    'course version % has no lessons and cannot be published': 'empty',
  },
  require_lesson_before_course_submission: {
    'course version % has no lessons and cannot be sent for review': 'empty',
  },
  add_lesson_resource: {
    'sign in to add lesson content': 'signedOut',
    'lesson content needs a name learners will see': 'name',
    'lesson % not found': 'gone',
    'only the author may add content to this lesson': 'notYours',
    // The route sends one of seven kinds and one of two ways of opening: not reached from the page.
    'unsupported resource type: %': 'refused',
    'unsupported access classification: %': 'refused',
    'lesson content needs an HTTPS URL': 'link',
    'lesson content must be served over https, got %': 'link',
  },
  attach_lesson_media_asset: {
    'sign in to add lesson content': 'signedOut',
    'lesson content needs a name learners will see': 'name',
    'lesson % not found': 'gone',
    'only the author may add content to this lesson': 'notYours',
    'cannot modify lesson resources of course version %, which is % and therefore locked (D5)': 'locked',
    'unsupported resource type: %': 'refused',
    'unsupported access classification: %': 'refused',
    'media asset is not available for lesson use': 'asset',
  },
  save_lesson_transcript: {
    'sign in to edit a transcript': 'signedOut',
    'only the course author can edit this transcript': 'notYours',
    'only a draft transcript can be edited': 'locked',
    'transcript must be at most 100000 characters': 'transcript',
  },
  add_content_source_for_lesson: {
    'sign in to add a source': 'signedOut',
    'only the course author may add sources': 'notYours',
    'content provenance is locked with its course version; create a draft version': 'locked',
    'the lesson must belong to this course version': 'gone',
    'a source needs a title': 'sourceTitle',
  },
  remove_content_source: {
    'sign in to remove a source': 'signedOut',
    'only the course author may remove sources': 'notYours',
    'content provenance is locked with its course version; create a draft version': 'locked',
  },
  set_draft_section_title: {
    'section title must be 1 to 120 characters': 'title',
    'section % not found': 'gone',
  },
  set_draft_lesson_title: {
    'lesson title must be 1 to 120 characters': 'title',
    'lesson % not found': 'gone',
  },
  edit_draft_lesson_resource: {
    'lesson content needs a name learners will see': 'name',
    'resource % not found': 'gone',
    'a media-library resource cannot be changed to an external URL here': 'asset',
    'lesson content needs an HTTPS URL': 'link',
    'lesson content must be served over https, got %': 'link',
  },
  remove_draft_lesson_resource: {
    'lesson resource still has citations or saved learner positions': 'dependent',
  },
  remove_draft_lesson: {
    'lesson still has attached content, citations, transcript, assessments or learner records': 'dependent',
  },
  remove_draft_section: {
    'section still contains lessons': 'dependent',
  },
  // The three triggers that freeze a version that is no longer a draft. A section and a lesson are rows
  // the store writes, so a trigger is what refuses them; the third stands behind `add_lesson_resource()`. The fourth
  // keeps an empty draft from being submitted if its last lesson was removed after the route's preflight read.
  lock_section_of_locked_version: {
    'cannot modify sections of course version %, which is % and therefore locked (D5)': 'locked',
  },
  lock_lesson_of_locked_version: {
    'cannot modify lessons of course version %, which is % and therefore locked (D5)': 'locked',
  },
  lock_resource_of_locked_version: {
    'cannot modify lesson resources of course version %, which is % and therefore locked (D5)': 'locked',
  },
};

/** What Postgres says of a constraint, in its own words: the constraint is named in quotation marks. */
const CONSTRAINT = {
  sectionTitle: 'new row for relation "course_sections" violates check constraint "course_sections_title_check"',
  lessonTitle: 'new row for relation "lessons" violates check constraint "lessons_title_check"',
  sourceTitle: 'new row for relation "content_sources" violates check constraint "content_sources_title_check"',
  sourceLink: 'new row for relation "content_sources" violates check constraint "content_sources_url_check"',
  sectionPlace: 'duplicate key value violates unique constraint "course_sections_position_key"',
  lessonPlace: 'duplicate key value violates unique constraint "lessons_position_key"',
  versionNumber: 'duplicate key value violates unique constraint "course_versions_number_key"',
};

test('each sentence the fifteen writers and the four triggers raise is read as what it means, and no pattern is left over', () => {
  const reached = new Set<CurriculumRefusal>();
  for (const [name, means] of Object.entries(MEANS)) {
    const sentences = raised(name);
    assert.deepEqual([...new Set(sentences.map((s) => s.sentence))].sort(), Object.keys(means).sort(), name);
    for (const { sentence, state } of sentences) {
      const got = curriculumRefusalOf({ message: sent(sentence), state });
      assert.deepEqual(got, { ok: false, code: means[sentence] }, `${name}: "${sentence}"`);
      reached.add(got.code);
    }
  }
  // The private helper called by each writer is not exposed as an RPC, but every one of its refusals has a page name too.
  const guardMeans: Record<string, CurriculumRefusal> = {
    'unsupported draft curriculum action': 'refused',
    'sign in to edit draft course content': 'signedOut',
    'sign in to remove draft course content': 'signedOut',
    'course version % not found': 'gone',
    'only the course author may edit draft content': 'notYours',
    'only the course author may remove draft content': 'notYours',
    'only draft course content can be edited': 'locked',
    'only draft course content can be removed': 'locked',
  };
  const guardRaises = raised('require_draft_curriculum_author');
  assert.deepEqual([...new Set(guardRaises.map((s) => s.sentence))].sort(), Object.keys(guardMeans).sort());
  for (const { sentence, state } of guardRaises) {
    assert.deepEqual(curriculumRefusalOf({ message: sent(sentence), state }), { ok: false, code: guardMeans[sentence] }, `draft guard: ${sentence}`);
  }

  // The store calls these fifteen writers and no other function.
  assert.deepEqual(
    [...strip(STORE).matchAll(/\.rpc\('([a-z_]+)'/gu)].map((m) => m[1]).sort(),
    Object.keys(MEANS).filter((name) => !name.startsWith('lock_') && name !== 'require_lesson_before_course_submission').sort(),
  );

  // Where each was last made.
  assert.equal(lastBody('move_course_content').file, '20261122000100_course_content_reordering.sql');
  assert.equal(lastBody('create_course_version_from').file, '20261281032000_lesson_transcripts.sql');
  assert.equal(lastBody('set_lesson_preview').file, '20261120000100_learning_preview_gate.sql');
  assert.equal(lastBody('set_course_version_status').file, '20261281164000_review_decided_in_own_name.sql');
  assert.equal(lastBody('add_lesson_resource').file, '20261281171000_lesson_library_resource_writer.sql');
  assert.equal(lastBody('attach_lesson_media_asset').file, '20261281171000_lesson_library_resource_writer.sql');
  assert.equal(lastBody('save_lesson_transcript').file, '20261281032000_lesson_transcripts.sql');
  assert.equal(lastBody('add_content_source_for_lesson').file, '20261118000100_content_source_writer.sql');
  assert.equal(lastBody('remove_content_source').file, '20261118000100_content_source_writer.sql');
  for (const writer of [
    'require_draft_curriculum_author', 'set_draft_section_title', 'set_draft_lesson_title',
    'edit_draft_lesson_resource', 'remove_draft_lesson_resource', 'remove_draft_lesson', 'remove_draft_section',
  ]) assert.equal(lastBody(writer).file, '20261281172000_draft_curriculum_edit_remove.sql');
  assert.match(lastBody('require_draft_curriculum_author').body, /for update of cv/u);
  assert.equal(lastBody('require_lesson_before_course_submission').file, '20261281172000_draft_curriculum_edit_remove.sql');
  assert.match(lastBody('require_lesson_before_course_submission').body, /new\.version_status = 'submitted'[\s\S]*?course_sections[\s\S]*?lessons/u);
  assert.match(sqlOf('20261281172000_draft_curriculum_edit_remove.sql'), /create trigger course_versions_00_submission_lesson_guard\s+before update of version_status on public\.course_versions/u);
  assert.match(sqlOf('20261281172000_draft_curriculum_edit_remove.sql'), /create trigger assessments_00_version_lock\s+before insert or update or delete on public\.assessments/u);
  assert.match(lastBody('remove_draft_lesson').body, /public\.content_reports/u);
  assert.match(lastBody('guard_content_source_draft').body, /course_versions cv[\s\S]*?for update/u);
  assert.match(lastBody('lock_assessment_write_to_version').body, /for update/u);
  assert.match(lastBody('enforce_requirement_version_match').body, /for update of cv/u);
  assert.match(lastBody('edit_draft_lesson_resource').body, /v_asset_id is not null[\s\S]*?p_external_url is not null/u);
  assert.doesNotMatch(lastBody('edit_draft_lesson_resource').body, /set\s+resource_type\s*=|set\s+access_classification\s*=|set\s+media_asset_id\s*=/u);
  for (const [trigger, table] of [
    ['lock_section_insert_to_version', 'course_sections'],
    ['lock_lesson_insert_to_version', 'lessons'],
  ] as const) {
    assert.equal(lastBody(trigger).file, '20261281172000_draft_curriculum_edit_remove.sql');
    assert.match(lastBody(trigger).body, /for update/u, `${trigger} does not serialize with version writes`);
    assert.match(
      sqlOf('20261281172000_draft_curriculum_edit_remove.sql'),
      new RegExp(`create trigger ${table}_00_version_lock\\s+before insert on public\\.${table}`, 'u'),
    );
  }
  for (const [trigger, table] of [
    ['guard_curriculum_resource_delete', 'lesson_resources'],
    ['guard_curriculum_lesson_delete', 'lessons'],
    ['guard_curriculum_section_delete', 'course_sections'],
  ] as const) {
    assert.equal(lastBody(trigger).file, '20261281172000_draft_curriculum_edit_remove.sql');
    assert.match(
      sqlOf('20261281172000_draft_curriculum_edit_remove.sql'),
      new RegExp(`create trigger ${table}_90_no_dependents\\s+before delete on public\\.${table}`, 'u'),
    );
  }
  assert.match(lastBody('guard_curriculum_resource_delete').body, /lesson_resource_positions/u);
  assert.match(lastBody('guard_curriculum_lesson_delete').body, /content_reports/u);
  for (const trigger of ['lock_section_of_locked_version', 'lock_lesson_of_locked_version', 'lock_resource_of_locked_version']) {
    assert.equal(
      lastBody(trigger).file,
      trigger === 'lock_resource_of_locked_version'
        ? '20261281171000_lesson_library_resource_writer.sql'
        : '20261016000500_structure.sql',
    );
    // A draft is let through, and so is a row whose version is not there.
    assert.match(lastBody(trigger).body, /if v_status is null or v_status = 'draft' then\s+return coalesce\(new, old\);/u);
  }

  // What each answers when it does not raise is what the store waits for before it says "done".
  assert.match(lastBody('move_course_content').body, /returns integer/u);
  assert.match(lastBody('create_course_version_from').body, /returns table\(version_id uuid, ?version_number integer\)/u);
  assert.match(lastBody('set_lesson_preview').body, /returns boolean/u);
  assert.match(lastBody('set_course_version_status').body, /returns public\.course_versions/u);
  assert.match(lastBody('add_lesson_resource').body, /returns uuid/u);
  assert.match(lastBody('save_lesson_transcript').body, /returns boolean/u);
  assert.match(lastBody('add_content_source_for_lesson').body, /returns uuid/u);
  assert.match(lastBody('remove_content_source').body, /returns boolean/u);
  for (const writer of [
    'set_draft_section_title', 'set_draft_lesson_title', 'edit_draft_lesson_resource',
    'remove_draft_lesson_resource', 'remove_draft_lesson', 'remove_draft_section',
  ]) assert.match(lastBody(writer).body, /returns boolean/u, writer);

  // The two moves a teacher makes, read as the database has them: the same move refused is "you may not".
  for (const [from, to] of [['draft', 'submitted'], ['rejected', 'draft']]) {
    const own = curriculumRefusalOf({ message: `transition ${from} -> ${to} on course version ${VERSION} is not permitted for actor ${AUTHOR}`, state: '42501' });
    assert.deepEqual(own, { ok: false, code: 'notYours' }, `${from} -> ${to}`);
  }
  // From anywhere else, the version is not where the page showed it.
  for (const [from, to] of [['submitted', 'submitted'], ['approved', 'submitted'], ['published', 'submitted'], ['draft', 'draft'], ['submitted', 'draft'], ['published', 'draft']]) {
    const elsewhere = curriculumRefusalOf({ message: `transition ${from} -> ${to} on course version ${VERSION} is not permitted for actor ${AUTHOR}`, state: '42501' });
    assert.deepEqual(elsewhere, { ok: false, code: 'moved' }, `${from} -> ${to}`);
  }
  // The table of moves an author has: a draft is submitted, a rejected version is made a draft again, and nothing is withdrawn.
  const moves = lastBody('set_course_version_status').body;
  assert.match(moves, /'draft'[\s\S]{0,200}'submitted'/u);
  assert.doesNotMatch(strip(STORE), /'withdraw|p_new_status: '(?:approved|published|retired|rejected)'/u);
  assert.match(strip(STORE), /to: 'submitted' \| 'draft'/u);

  // A constraint is read by its name.
  for (const [message, state, code] of [
    [CONSTRAINT.sectionTitle, '23514', 'title'],
    [CONSTRAINT.lessonTitle, '23514', 'title'],
    [CONSTRAINT.sourceTitle, '23514', 'sourceTitle'],
    [CONSTRAINT.sourceLink, '23514', 'sourceLink'],
    [CONSTRAINT.versionNumber, '23505', 'draftOpen'],
  ] as const) {
    const got = curriculumRefusalOf({ message, state });
    assert.deepEqual(got, { ok: false, code }, message);
    reached.add(got.code);
  }
  // Those constraints are the database's: an unnamed check on a column is named `<table>_<column>_check`.
  const structure = sqlOf('20261016000500_structure.sql');
  const tableOf = (sql: string, table: string) => {
    const from = sql.indexOf(`create table public.${table} (`);
    assert.ok(from >= 0, table);
    return sql.slice(from, sql.indexOf('\n);', from));
  };
  assert.match(tableOf(structure, 'course_sections'), /^\s+title text not null check \(length\(trim\(title\)\) > 0\),$/mu);
  assert.match(tableOf(structure, 'lessons'), /^\s+title text not null check \(length\(trim\(title\)\) > 0\),$/mu);
  const governance = sqlOf('20261018000300_governance.sql');
  assert.match(tableOf(governance, 'content_sources'), /^\s+title text not null check \(length\(trim\(title\)\) > 0\),$/mu);
  assert.match(tableOf(governance, 'content_sources'), /^\s+url text check \(url is null or url ~ '\^https:\/\/'\),$/mu);
  assert.match(sqlOf('20261016000400_course_versions.sql'), /create unique index course_versions_number_key\s+on public\.course_versions \(course_id, version_number\);/u);
  assert.match(structure, /add constraint course_sections_position_key\s+unique \(course_version_id, position\) deferrable initially deferred;/u);
  assert.match(structure, /add constraint lessons_position_key\s+unique \(section_id, position\) deferrable initially deferred;/u);

  // Every name that is read from the database is reached by something it really says.
  assert.deepEqual([...reached].sort(), [
    'asset', 'dependent', 'draftOpen', 'edge', 'empty', 'gone', 'link', 'locked', 'moved', 'name', 'notYours', 'refused', 'retired', 'signedOut', 'sourceLink', 'sourceTitle', 'title', 'transcript',
  ]);
  // `unsure` is no answer at all: no sentence of the database's means it.
  assert.deepEqual(CURRICULUM_REFUSALS.filter((name) => !reached.has(name)), ['unsure']);

  // Each pattern in the reader matches at least one thing above.
  const reader = LIB.slice(LIB.indexOf('export function curriculumRefusalOf'), LIB.indexOf('export function isPlaceTaken'));
  const patterns = [
    ...[...reader.matchAll(/\bis\(\/((?:[^/\\\n]|\\.)+)\/u\)/gu)].map((m) => new RegExp(m[1]!, 'u')),
    ...[...reader.matchAll(/= \/((?:[^/\\\n]|\\.)+)\/u\.exec\(said\)/gu)].map((m) => new RegExp(m[1]!, 'u')),
  ];
  assert.equal(patterns.length, 31);
  const everything = [...Object.keys(MEANS).flatMap((name) => raised(name).map((s) => sent(s.sentence))), ...Object.values(CONSTRAINT)];
  for (const pattern of patterns) assert.ok(everything.some((sentence) => pattern.test(sentence)), `${pattern} matches nothing the database says`);
  // And each that reads a sentence reads it whole.
  for (const pattern of patterns) if (!pattern.source.startsWith('"')) assert.ok(pattern.source.startsWith('^'), String(pattern));
});

test('what is not a sentence of theirs is read by its state, and no state at all is nobody knowing', () => {
  // The same trigger on another table is not this builder's: it is a grant's state, and "you may not".
  assert.deepEqual(curriculumRefusalOf({ message: `cannot modify subject mapping of course version ${VERSION}, which is published and therefore locked (D5)`, state: '42501' }), { ok: false, code: 'notYours' });
  // A grant or a policy, in words that are nobody's sentence.
  assert.deepEqual(curriculumRefusalOf({ message: 'new row violates row-level security policy for table "course_sections"', state: '42501' }), { ok: false, code: 'notYours' });
  assert.deepEqual(curriculumRefusalOf({ message: 'permission denied for function move_course_content', state: '42501' }), { ok: false, code: 'notYours' });
  // The section a lesson was to go into is no longer there.
  assert.deepEqual(curriculumRefusalOf({ message: 'insert or update on table "lessons" violates foreign key constraint "lessons_section_id_fkey"', state: '23503' }), { ok: false, code: 'gone' });
  // A session PostgREST would not read.
  assert.deepEqual(curriculumRefusalOf({ message: 'JWT expired', state: 'PGRST301' }), { ok: false, code: 'signedOut' });
  assert.deepEqual(curriculumRefusalOf({ message: 'anything', state: 'PGRST302' }), { ok: false, code: 'signedOut' });
  // A sentence is matched whole: one that only contains another is not it.
  assert.deepEqual(curriculumRefusalOf({ message: 'x a source needs a title', state: '22023' }), { ok: false, code: 'refused' });
  assert.deepEqual(curriculumRefusalOf({ message: 'only draft course content can be reordered here', state: '23514' }), { ok: false, code: 'refused' });
  // Another check, and another unique index, have no name.
  assert.deepEqual(curriculumRefusalOf({ message: 'new row for relation "lessons" violates check constraint "lessons_position_check"', state: '23514' }), { ok: false, code: 'refused' });
  assert.deepEqual(curriculumRefusalOf({ message: 'duplicate key value violates unique constraint "courses_slug_key"', state: '23505' }), { ok: false, code: 'refused' });
  // A constraint named under another state is not it either.
  assert.deepEqual(curriculumRefusalOf({ message: CONSTRAINT.sectionTitle, state: 'P0001' }), { ok: false, code: 'refused' });
  assert.deepEqual(curriculumRefusalOf({ message: CONSTRAINT.versionNumber, state: '23514' }), { ok: false, code: 'refused' });
  // Something else entirely.
  assert.deepEqual(curriculumRefusalOf({ message: 'deadlock detected', state: '40P01' }), { ok: false, code: 'refused' });
  // No state: no answer. A connection that failed is not an answer either, whatever it says.
  for (const error of [null, undefined, {}, { message: 'fetch failed' }, { message: 'a source needs a title', state: '' }, { message: 'a source needs a title', state: null }, { message: 'connection failure', state: '08006' }]) {
    assert.deepEqual(curriculumRefusalOf(error), { ok: false, code: 'unsure' }, JSON.stringify(error));
  }

  // Two rows given one place: only that, and only by the constraint's name under its own state.
  assert.equal(isPlaceTaken({ code: '23505', message: CONSTRAINT.sectionPlace }), true);
  assert.equal(isPlaceTaken({ code: '23505', message: CONSTRAINT.lessonPlace }), true);
  assert.equal(isPlaceTaken({ code: '23505', message: CONSTRAINT.versionNumber }), false);
  assert.equal(isPlaceTaken({ code: '23514', message: CONSTRAINT.sectionPlace }), false);
  for (const nothing of [null, undefined, {}]) assert.equal(isPlaceTaken(nothing), false);
});

test('the lists the builder offers are the database\'s own', () => {
  // The six states of a version.
  const versions = sqlOf('20261016000400_course_versions.sql');
  const states = /check \(version_status in\s+\(([^)]+)\)\)/u.exec(versions)?.[1];
  assert.ok(states);
  assert.deepEqual([...states.matchAll(/'([a-z]+)'/gu)].map((m) => m[1]), [...VERSION_STATUSES]);
  for (const state of VERSION_STATUSES) assert.equal(isVersionStatus(state), true);
  for (const other of ['withdrawn', 'Draft', '', null, undefined, 3]) assert.equal(isVersionStatus(other), false);

  // The seven kinds of content, and the two of the four ways of opening one that a teacher chooses between.
  const content = lastBody('add_lesson_resource').body;
  const kinds = /p_resource_type not in \(([^)]+)\)/u.exec(content)?.[1];
  assert.ok(kinds);
  assert.deepEqual([...kinds.matchAll(/'([a-z_]+)'/gu)].map((m) => m[1]), [...CONTENT_KINDS]);
  assert.deepEqual([...CONTENT_KINDS], [...RESOURCE_TYPES]);
  const access = /p_access not in \(([^)]+)\)/u.exec(content)?.[1];
  assert.ok(access);
  const allowed = [...access.matchAll(/'([a-z_]+)'/gu)].map((m) => m[1]);
  for (const way of CONTENT_ACCESS) assert.ok(allowed.includes(way), way);
  assert.deepEqual([...CONTENT_ACCESS], ['enrolled', 'public_preview']);

  // The ten kinds of source.
  const sources = /check \(source_type in\s+\(([^)]+)\)\)/u.exec(sqlOf('20261018000300_governance.sql'))?.[1];
  assert.ok(sources);
  assert.deepEqual([...sources.matchAll(/'([a-z_]+)'/gu)].map((m) => m[1]), [...SOURCE_KINDS]);
  assert.deepEqual([...SOURCE_KINDS], [...SOURCE_TYPES]);

  // The three things that are moved, as the database calls them, and the two directions.
  const move = lastBody('move_course_content').body;
  assert.match(move, /p_content_type not in \('section','lesson','resource'\)/u);
  assert.match(move, /p_direction not in \('up','down'\)/u);
  assert.deepEqual([...MOVABLE], ['section', 'lesson', 'content']);
  assert.match(strip(STORE), /const MOVED_AS = \{ section: 'section', lesson: 'lesson', content: 'resource' \} as const;/u);

  // A transcript's limit is the database's, counted before it is trimmed; a source's link is https, as its table asks.
  const transcript = lastBody('save_lesson_transcript').body;
  assert.match(transcript, new RegExp(`if length\\(coalesce\\(p_body, ''\\)\\) > ${TRANSCRIPT_MAX} then`, 'u'));
  assert.equal(TRANSCRIPT_MAX, 100000);
  assert.equal(LINK_SCHEME, 'https://');
  assert.deepEqual([TITLE_MAX, NAME_MAX, SOURCE_TITLE_MAX, SOURCE_FIELD_MAX, SOURCE_PLACE_MAX, SOURCE_NOTES_MAX, LINK_MAX], [120, 200, 300, 300, 500, 2000, 2000]);
});

// ---------------------------------------------------------------------------
// Checked before anybody is asked
// ---------------------------------------------------------------------------

const refused = (code: CurriculumRefusal) => ({ ok: false, code });
const long = (n: number) => 'x'.repeat(n);

test('each request carries what it must before anybody is asked, and nothing too long is shortened', () => {
  // A section.
  assert.deepEqual(checkSection({ versionId: VERSION, title: '  Week one  ' }), { ok: true, value: { versionId: VERSION, title: 'Week one' } });
  assert.deepEqual(checkSection({ versionId: VERSION.toUpperCase(), title: 'a' }), { ok: true, value: { versionId: VERSION, title: 'a' } });
  assert.deepEqual(checkSection({ versionId: VERSION, title: long(TITLE_MAX) }).ok, true);
  for (const title of ['', '   ', long(TITLE_MAX + 1), 7, null, undefined]) assert.deepEqual(checkSection({ versionId: VERSION, title }), refused('title'), String(title));
  for (const versionId of ['', 'not-an-id', 7, null, undefined]) assert.deepEqual(checkSection({ versionId, title: 'a' }), refused('refused'));
  for (const raw of [null, undefined, 'x', [], 3]) assert.deepEqual(checkSection(raw), refused('refused'));
  assert.deepEqual(checkRenameSection({ sectionId: SECTION, title: ' New title ' }), {
    ok: true, value: { sectionId: SECTION, title: 'New title' },
  });
  assert.deepEqual(checkRenameSection({ sectionId: 'x', title: 'New title' }), refused('refused'));
  assert.deepEqual(checkRenameSection({ sectionId: SECTION, title: long(TITLE_MAX + 1) }), refused('title'));
  // A title is counted by its letters, not by the bytes that hold them.
  assert.equal(checkSection({ versionId: VERSION, title: 'ب'.repeat(TITLE_MAX) }).ok, true);
  assert.equal(checkSection({ versionId: VERSION, title: '📖'.repeat(TITLE_MAX) }).ok, true);

  // A lesson.
  assert.deepEqual(checkLesson({ sectionId: SECTION, title: ' One ' }), { ok: true, value: { sectionId: SECTION, title: 'One', isPreview: false } });
  assert.deepEqual(checkLesson({ sectionId: SECTION, title: 'One', isPreview: true }), { ok: true, value: { sectionId: SECTION, title: 'One', isPreview: true } });
  assert.deepEqual(checkLesson({ sectionId: SECTION, title: 'One', isPreview: 'yes' }), refused('refused'));
  assert.deepEqual(checkLesson({ sectionId: SECTION, title: '' }), refused('title'));
  assert.deepEqual(checkLesson({ title: 'One' }), refused('refused'));
  assert.deepEqual(checkRenameLesson({ lessonId: LESSON, title: ' New title ' }), {
    ok: true, value: { lessonId: LESSON, title: 'New title' },
  });
  assert.deepEqual(checkRenameLesson({ lessonId: 'x', title: 'New title' }), refused('refused'));
  assert.deepEqual(checkRenameLesson({ lessonId: LESSON, title: long(TITLE_MAX + 1) }), refused('title'));

  // Whether a lesson is a free preview: said, not implied.
  assert.deepEqual(checkPreview({ lessonId: LESSON, isPreview: false }), { ok: true, value: { lessonId: LESSON, isPreview: false } });
  for (const isPreview of [undefined, null, 'true', 1]) assert.deepEqual(checkPreview({ lessonId: LESSON, isPreview }), refused('refused'));
  assert.deepEqual(checkPreview({ lessonId: 'x', isPreview: true }), refused('refused'));

  // A content.
  const content = { lessonId: LESSON, kind: 'video', name: ' The first verse ', link: ' https://example.org/a.mp4 ' };
  assert.deepEqual(checkContent(content), { ok: true, value: { lessonId: LESSON, kind: 'video', name: 'The first verse', link: 'https://example.org/a.mp4', access: 'enrolled' } });
  assert.deepEqual(checkContent({ ...content, access: 'public_preview' }).ok, true);
  for (const kind of CONTENT_KINDS) assert.equal(checkContent({ ...content, kind }).ok, true, kind);
  // The two ways of opening the database has and a teacher is not offered are not sent.
  for (const access of ['guardian', 'restricted', 'everyone', '', null, 3]) assert.deepEqual(checkContent({ ...content, access }), refused('refused'), String(access));
  for (const kind of ['scroll', '', null, undefined]) assert.deepEqual(checkContent({ ...content, kind }), refused('refused'));
  for (const name of ['', '  ', long(NAME_MAX + 1), undefined]) assert.deepEqual(checkContent({ ...content, name }), refused('name'));
  assert.equal(checkContent({ ...content, name: long(NAME_MAX) }).ok, true);
  for (const link of ['', 'http://example.org/a.mp4', 'example.org/a.mp4', 'https://', 'https://exa mple.org', 'ftp://example.org/a', `https://e.org/${long(LINK_MAX)}`, undefined, 7]) {
    assert.deepEqual(checkContent({ ...content, link }), refused('link'), String(link).slice(0, 40));
  }
  // A library file takes a different, type-matched database path; it has no URL field.
  const libraryContent = { lessonId: LESSON, assetId: MEDIA_ASSET, kind: 'video', name: ' The first verse ' };
  assert.deepEqual(checkLibraryContent(libraryContent), {
    ok: true,
    value: { lessonId: LESSON, assetId: MEDIA_ASSET, kind: 'video', name: 'The first verse', access: 'enrolled' },
  });
  assert.deepEqual(checkLibraryContent({ ...libraryContent, kind: 'audio', access: 'public_preview' }), {
    ok: true,
    value: { lessonId: LESSON, assetId: MEDIA_ASSET, kind: 'audio', name: 'The first verse', access: 'public_preview' },
  });
  assert.deepEqual(MEDIA_CONTENT_KINDS, ['video', 'audio']);
  for (const kind of ['document', 'worksheet', 'link', 'quiz', 'other', '', null, undefined]) {
    assert.deepEqual(checkLibraryContent({ ...libraryContent, kind }), refused('refused'), String(kind));
  }
  for (const assetId of ['', 'not-an-id', null, undefined]) assert.deepEqual(checkLibraryContent({ ...libraryContent, assetId }), refused('refused'), String(assetId));
  for (const access of ['guardian', 'restricted', 'everyone', '', null, 3]) {
    assert.deepEqual(checkLibraryContent({ ...libraryContent, access }), refused('refused'), String(access));
  }
  for (const name of ['', '  ', long(NAME_MAX + 1), undefined]) {
    assert.deepEqual(checkLibraryContent({ ...libraryContent, name }), refused('name'), String(name));
  }
  assert.equal(checkLibraryContent({ ...libraryContent, name: long(NAME_MAX) }).ok, true);
  assert.deepEqual(checkEditContent({ resourceId: SOURCE, name: ' Corrected title ', link: ' https://example.org/new ' }), {
    ok: true, value: { resourceId: SOURCE, name: 'Corrected title', link: 'https://example.org/new' },
  });
  assert.deepEqual(checkEditContent({ resourceId: SOURCE, name: 'Library title', link: null }), {
    ok: true, value: { resourceId: SOURCE, name: 'Library title', link: null },
  });
  for (const name of ['', '  ', long(NAME_MAX + 1), undefined]) {
    assert.deepEqual(checkEditContent({ resourceId: SOURCE, name, link: 'https://example.org/a' }), refused('name'), String(name));
  }
  for (const link of ['', 'http://example.org/a', 'https://', `https://e.org/${long(LINK_MAX)}`, undefined]) {
    assert.deepEqual(checkEditContent({ resourceId: SOURCE, name: 'Name', link }), refused(link === undefined ? 'refused' : 'link'), String(link));
  }
  assert.deepEqual(checkEditContent({ resourceId: 'x', name: 'Name', link: null }), refused('refused'));

  // What is wrong with the request is said before what is wrong with a field.
  assert.deepEqual(checkContent({ ...content, lessonId: 'x', name: '' }), refused('refused'));
  // And the name before the link, as the form has them.
  assert.deepEqual(checkContent({ ...content, name: '', link: '' }), refused('name'));

  // A move.
  for (const what of MOVABLE) for (const direction of ['up', 'down']) assert.deepEqual(checkMove({ what, id: LESSON, direction }), { ok: true, value: { what, id: LESSON, direction } });
  for (const bad of [{ what: 'resource', id: LESSON, direction: 'up' }, { what: 'lesson', id: 'x', direction: 'up' }, { what: 'lesson', id: LESSON, direction: 'left' }, {}]) {
    assert.deepEqual(checkMove(bad), refused('refused'));
  }
  assert.deepEqual(checkRemoveSection({ sectionId: SECTION }), { ok: true, value: { sectionId: SECTION } });
  assert.deepEqual(checkRemoveLesson({ lessonId: LESSON }), { ok: true, value: { lessonId: LESSON } });
  assert.deepEqual(checkRemoveContent({ resourceId: SOURCE }), { ok: true, value: { resourceId: SOURCE } });
  for (const check of [checkRemoveSection, checkRemoveLesson, checkRemoveContent]) {
    assert.deepEqual(check({}), refused('refused'));
    assert.deepEqual(check({ sectionId: 'x', lessonId: 'x', resourceId: 'x' }), refused('refused'));
  }

  // A version.
  assert.deepEqual(checkVersion({ versionId: VERSION }), { ok: true, value: { versionId: VERSION } });
  for (const bad of [{}, { versionId: 'x' }, null]) assert.deepEqual(checkVersion(bad), refused('refused'));

  // A transcript: kept as it was sent, and one that says nothing removes.
  assert.deepEqual(checkTranscript({ lessonId: LESSON, text: ' In the name\n' }), { ok: true, value: { lessonId: LESSON, text: ' In the name\n', removes: false } });
  assert.deepEqual(checkTranscript({ lessonId: LESSON, text: '' }), { ok: true, value: { lessonId: LESSON, text: '', removes: true } });
  assert.deepEqual(checkTranscript({ lessonId: LESSON, text: ' \n\t ' }), { ok: true, value: { lessonId: LESSON, text: ' \n\t ', removes: true } });
  assert.equal(checkTranscript({ lessonId: LESSON, text: long(TRANSCRIPT_MAX) }).ok, true);
  assert.deepEqual(checkTranscript({ lessonId: LESSON, text: long(TRANSCRIPT_MAX + 1) }), refused('transcript'));
  // Counted before it is trimmed, as the database counts it.
  assert.deepEqual(checkTranscript({ lessonId: LESSON, text: `${long(TRANSCRIPT_MAX)} ` }), refused('transcript'));
  for (const text of [undefined, null, 7]) assert.deepEqual(checkTranscript({ lessonId: LESSON, text }), refused('refused'));
  assert.deepEqual(checkTranscript({ lessonId: 'x', text: 'a' }), refused('refused'));

  // A source: a title, and whatever else is known.
  const source = { versionId: VERSION, lessonId: LESSON, kind: 'hadith', title: ' Sahih al-Bukhari ' };
  assert.deepEqual(checkSource(source), {
    ok: true,
    value: { versionId: VERSION, lessonId: LESSON, kind: 'hadith', title: 'Sahih al-Bukhari', author: null, edition: null, place: null, used: null, link: null, notes: null },
  });
  assert.deepEqual(checkSource({ ...source, author: ' al-Bukhari ', edition: 'Dar Tawq al-Najah', place: 'no. 1', used: 'minute 3', link: ' https://example.org/1 ', notes: ' ' }), {
    ok: true,
    value: {
      versionId: VERSION, lessonId: LESSON, kind: 'hadith', title: 'Sahih al-Bukhari', author: 'al-Bukhari', edition: 'Dar Tawq al-Najah', place: 'no. 1', used: 'minute 3',
      link: 'https://example.org/1', notes: null,
    },
  });
  for (const kind of SOURCE_KINDS) assert.equal(checkSource({ ...source, kind }).ok, true, kind);
  for (const title of ['', '  ', long(SOURCE_TITLE_MAX + 1), undefined]) assert.deepEqual(checkSource({ ...source, title }), refused('sourceTitle'));
  for (const link of ['http://example.org', 'example.org', 'https://', 7, `https://e.org/${long(LINK_MAX)}`]) assert.deepEqual(checkSource({ ...source, link }), refused('sourceLink'), String(link).slice(0, 40));
  // No link is an answer.
  for (const link of ['', '  ', null, undefined]) assert.equal(checkSource({ ...source, link }).ok, true);
  // A field longer than the form allows did not come from the form, and is not cut to fit.
  for (const [field, max] of [['author', SOURCE_FIELD_MAX], ['edition', SOURCE_FIELD_MAX], ['place', SOURCE_PLACE_MAX], ['used', SOURCE_FIELD_MAX], ['notes', SOURCE_NOTES_MAX]] as const) {
    assert.equal(checkSource({ ...source, [field]: long(max) }).ok, true, field);
    assert.deepEqual(checkSource({ ...source, [field]: long(max + 1) }), refused('refused'), field);
    assert.deepEqual(checkSource({ ...source, [field]: 7 }), refused('refused'), field);
  }
  for (const bad of [{ ...source, versionId: 'x' }, { ...source, lessonId: undefined }, { ...source, kind: 'rumour' }]) assert.deepEqual(checkSource(bad), refused('refused'));

  // A source to remove.
  assert.deepEqual(checkUnsource({ sourceId: SOURCE }), { ok: true, value: { sourceId: SOURCE } });
  assert.deepEqual(checkUnsource({ sourceId: 'x' }), refused('refused'));
});

test('a reply is done only when it says so by name, and anything unreadable is nobody knowing', () => {
  for (const note of CURRICULUM_NOTES.filter((name) => name !== 'newDraft')) {
    assert.deepEqual(curriculumOutcomeOf(200, { ok: true, note }), { ok: true, note });
  }
  // A new draft says the number it was given, and one that does not is not known to be one.
  assert.deepEqual(curriculumOutcomeOf(200, { ok: true, note: 'newDraft', number: 4 }), { ok: true, note: 'newDraft', number: 4 });
  for (const number of [undefined, null, '4', 0, -1, 1.5, Number.NaN]) assert.deepEqual(curriculumOutcomeOf(200, { ok: true, note: 'newDraft', number }), refused('unsure'), String(number));
  // A 2xx that does not say it was done, or names nothing this page knows.
  for (const reply of [null, undefined, '', 'ok', [], {}, { ok: true }, { ok: true, note: 'saved' }, { ok: 'true', note: 'section' }, { ok: false, note: 'section' }, { note: 'section' }]) {
    assert.deepEqual(curriculumOutcomeOf(200, reply), refused('unsure'), JSON.stringify(reply));
  }
  // A refusal is a name this page knows, on a reply that says it was refused.
  for (const code of CURRICULUM_REFUSALS) assert.deepEqual(curriculumOutcomeOf(curriculumStatusOf(code), { ok: false, code, message: 'x' }), refused(code));
  for (const reply of [null, '<html>Bad gateway</html>', {}, { ok: false }, { ok: false, code: 'teapot' }, { code: 'locked' }, { ok: true, code: 'locked' }, { ok: false, message: 'only the course author may add sources' }]) {
    assert.deepEqual(curriculumOutcomeOf(502, reply), refused('unsure'), JSON.stringify(reply));
    assert.deepEqual(curriculumOutcomeOf(409, reply), refused('unsure'), JSON.stringify(reply));
  }
  // A name on a 2xx is not a refusal, and "done" on a refusal's status is not done.
  assert.deepEqual(curriculumOutcomeOf(200, { ok: false, code: 'locked' }), refused('unsure'));
  assert.deepEqual(curriculumOutcomeOf(409, { ok: true, note: 'section' }), refused('unsure'));
  assert.deepEqual(curriculumOutcomeOf(302, { ok: true, note: 'section' }), refused('unsure'));
});

test('the words the page hands the builder are whole, in its language and in its digits', () => {
  const leaves = (value: unknown, path = ''): [string, string][] =>
    typeof value === 'string' ? [[path, value]] : Object.entries(value as Record<string, unknown>).flatMap(([key, inner]) => leaves(inner, path ? `${path}.${key}` : key));
  // The gaps the builder fills itself, and nothing else is left open.
  const OPEN: Record<string, string> = { version: 'number', moveUp: 'title', moveDown: 'title', contents: 'count', 'sources.count': 'count', 'notes.newDraft': 'number' };

  for (const code of ['en', ...LANGUAGES] as const) {
    const t = translator(code);
    const words = curriculumWords(code, t, (value) => formatNumber(code, value));
    assert.equal(words.code, code);
    const all = leaves(words).filter(([path]) => path !== 'code');
    // 94 sentences of its own, 27 asked for under their older name, and the reused remove/save words.
    assert.equal(all.length, 94 + 27, code);
    for (const [path, value] of all) {
      assert.ok(value.trim() !== '', `${code} ${path}`);
      assert.equal(blanks(value), OPEN[path] ?? '', `${code} ${path}`);
    }
    assert.deepEqual(Object.keys(words.statuses), [...VERSION_STATUSES]);
    assert.deepEqual(Object.keys(words.locked), VERSION_STATUSES.filter((name) => name !== 'draft'));
    assert.deepEqual(Object.keys(words.kinds), [...CONTENT_KINDS]);
    assert.deepEqual(Object.keys(words.sources.kinds), [...SOURCE_KINDS]);
    assert.deepEqual(Object.keys(words.notes), [...CURRICULUM_NOTES]);
    assert.deepEqual(Object.keys(words.refusals), [...CURRICULUM_REFUSALS]);

    // A limit is written in the reader's digits, and is the limit the check holds.
    for (const [name, max] of [['title', TITLE_MAX], ['name', NAME_MAX], ['sourceTitle', SOURCE_TITLE_MAX], ['transcript', TRANSCRIPT_MAX]] as const) {
      assert.equal(words.refusals[name], t(CURRICULUM_REFUSAL_KEY[name], { max: formatNumber(code, max) }), `${code} ${name}`);
      assert.ok(words.refusals[name].includes(formatNumber(code, max)), `${code} ${name}`);
    }
    // What a link begins with is typed by the code, once, in the three sentences that say it.
    for (const said of [words.content.linkHint, words.refusals.link, words.refusals.sourceLink]) assert.equal(said.split(LINK_SCHEME).length, 2, `${code} ${said}`);
    assert.equal(all.filter(([, value]) => value.includes('https')).length, 3, code);

    // One thing under one word: what a learner reads on the lesson page, and a version's state where staff read it.
    assert.equal(words.kinds.video, t('lesson.typeVideo'));
    assert.equal(words.sources.kinds.fiqh_reference, t('lesson.sourceFiqh'));
    assert.equal(words.transcript.open, t('lesson.transcript'));
    assert.equal(words.statuses.rejected, t('pcon.vRejected'));
    if (code !== 'en') assert.notEqual(words.title, en['tcur.title'], code);
  }
  // Persian writes its own digits; Arabic is written with the digits the site gives it, which are these.
  assert.equal(curriculumWords('fa', translator('fa'), (value) => formatNumber('fa', value)).refusals.title.includes('۱۲۰'), true);
  assert.equal(curriculumWords('ar', translator('ar'), (value) => formatNumber('ar', value)).refusals.title.includes('120'), true);
  assert.equal(curriculumWords('en', translator('en'), (value) => formatNumber('en', value)).refusals.transcript, 'A transcript holds no more than 100,000 characters. Nothing was saved.');
  assert.equal(curriculumWords('en', translator('en'), String).refusals.link, 'Give the link to it. A link has to begin with https://.');
});

// ---------------------------------------------------------------------------
// Asked of the database
// ---------------------------------------------------------------------------

type Answer = { data: unknown; error: { code?: string; message?: string } | null };
type Asked = { rpc: string; args: Record<string, unknown> } | { table: string; op: 'select' | 'insert'; row?: Record<string, unknown>; filters: [string, unknown][] };

/** A database that answers what it is told to, and keeps what it was asked. */
function database(answers: { rpc?: (name: string, args: Record<string, unknown>) => Answer | Promise<Answer>; table?: (asked: Extract<Asked, { table: string }>) => Answer | Promise<Answer> }) {
  const asked: Asked[] = [];
  const client = {
    rpc(name: string, args: Record<string, unknown>) {
      asked.push({ rpc: name, args });
      return Promise.resolve().then(() => answers.rpc!(name, args));
    },
    from(table: string) {
      const query: Extract<Asked, { table: string }> = { table, op: 'select', filters: [] };
      const chain = {
        select: () => chain,
        order: () => chain,
        limit: () => chain,
        single: () => chain,
        eq: (column: string, value: unknown) => { query.filters.push([column, value]); return chain; },
        in: (column: string, value: unknown) => { query.filters.push([column, value]); return chain; },
        insert: (row: Record<string, unknown>) => { query.op = 'insert'; query.row = row; return chain; },
        then: (done: (answer: Answer) => unknown, failed: (reason: unknown) => unknown) => {
          asked.push(query);
          return Promise.resolve().then(() => answers.table!(query)).then(done, failed);
        },
      };
      return chain;
    },
  };
  return { client: client as unknown as SupabaseClient, asked };
}
const rpcs = (asked: Asked[]) => asked.filter((a): a is Extract<Asked, { rpc: string }> => 'rpc' in a);
const inserts = (asked: Asked[]) => asked.filter((a): a is Extract<Asked, { table: string }> => 'table' in a && a.op === 'insert');
const said = (message: string, code: string): Answer => ({ data: null, error: { code, message } });
const LOCKED_LESSONS = `cannot modify lessons of course version ${VERSION}, which is published and therefore locked (D5)`;

test('draft edits and removals use only the guarded RPC writers and preserve named outcomes', async () => {
  const db = database({
    rpc: (name) => ({ data: name === 'set_draft_lesson_title' ? false : true, error: null }),
  });
  assert.deepEqual(await editSectionTitle(db.client, { sectionId: SECTION, title: 'New section' }), { ok: true, note: 'updated' });
  assert.deepEqual(await editLessonTitle(db.client, { lessonId: LESSON, title: 'New lesson' }), { ok: true, note: 'same' });
  assert.deepEqual(await editContent(db.client, { resourceId: SOURCE, name: 'New name', link: 'https://example.org/a' }), { ok: true, note: 'updated' });
  assert.deepEqual(await removeContent(db.client, { resourceId: SOURCE }), { ok: true, note: 'removed' });
  assert.deepEqual(await removeLesson(db.client, { lessonId: LESSON }), { ok: true, note: 'removed' });
  assert.deepEqual(await removeSection(db.client, { sectionId: SECTION }), { ok: true, note: 'removed' });
  assert.deepEqual(rpcs(db.asked), [
    { rpc: 'set_draft_section_title', args: { p_section_id: SECTION, p_title: 'New section' } },
    { rpc: 'set_draft_lesson_title', args: { p_lesson_id: LESSON, p_title: 'New lesson' } },
    { rpc: 'edit_draft_lesson_resource', args: { p_resource_id: SOURCE, p_display_name: 'New name', p_external_url: 'https://example.org/a' } },
    { rpc: 'remove_draft_lesson_resource', args: { p_resource_id: SOURCE } },
    { rpc: 'remove_draft_lesson', args: { p_lesson_id: LESSON } },
    { rpc: 'remove_draft_section', args: { p_section_id: SECTION } },
  ]);

  for (const [fn, payload, message] of [
    [removeSection, { sectionId: SECTION }, 'section still contains lessons'],
    [removeLesson, { lessonId: LESSON }, 'lesson still has attached content, citations, transcript, assessments or learner records'],
    [removeContent, { resourceId: SOURCE }, 'lesson resource still has citations or saved learner positions'],
  ] as const) {
    assert.deepEqual(await fn(database({ rpc: () => said(message, '23514') }).client, payload), refused('dependent'), message);
  }
  assert.deepEqual(await removeSection(database({ rpc: () => ({ data: false, error: null }) }).client, { sectionId: SECTION }), refused('gone'));
  assert.deepEqual(await removeLesson(database({ rpc: () => ({ data: null, error: null }) }).client, { lessonId: LESSON }), refused('unsure'));
});

test('the original add, move and version writes are checked, sent once, and answered by a name', async (t) => {
  const logged: string[] = [];
  t.mock.method(console, 'error', (line: string) => { logged.push(String(line)); });

  // --- A section goes to the end of its version's list.
  {
    const db = database({ table: (q) => (q.op === 'select' ? { data: [{ position: 3 }], error: null } : { data: { id: SECTION }, error: null }) });
    assert.deepEqual(await addSection(db.client, { versionId: VERSION, title: ' Week one ' }), { ok: true, note: 'section' });
    assert.deepEqual(db.asked, [
      { table: 'course_sections', op: 'select', filters: [['course_version_id', VERSION]] },
      { table: 'course_sections', op: 'insert', row: { title: 'Week one', course_version_id: VERSION, position: 4 }, filters: [] },
    ]);
  }
  // The first of a list is given the first place.
  {
    const db = database({ table: (q) => (q.op === 'select' ? { data: [], error: null } : { data: { id: LESSON }, error: null }) });
    assert.deepEqual(await addLesson(db.client, { sectionId: SECTION, title: 'One', isPreview: true }), { ok: true, note: 'lesson' });
    assert.deepEqual(inserts(db.asked).map((q) => q.row), [{ title: 'One', is_preview: true, section_id: SECTION, position: 1 }]);
  }
  // Two added in one moment: the one the database did not keep is asked once more, with the place read again.
  {
    let reads = 0;
    let writes = 0;
    const db = database({
      table: (q) => {
        if (q.op === 'select') { reads += 1; return { data: [{ position: reads === 1 ? 2 : 3 }], error: null }; }
        writes += 1;
        return writes === 1 ? said(CONSTRAINT.lessonPlace, '23505') : { data: { id: LESSON }, error: null };
      },
    });
    assert.deepEqual(await addLesson(db.client, { sectionId: SECTION, title: 'One' }), { ok: true, note: 'lesson' });
    assert.deepEqual(inserts(db.asked).map((q) => q.row?.position), [3, 4]);
  }
  // And not a third time.
  {
    const db = database({ table: (q) => (q.op === 'select' ? { data: [{ position: 2 }], error: null } : said(CONSTRAINT.sectionPlace, '23505')) });
    assert.deepEqual(await addSection(db.client, { versionId: VERSION, title: 'a' }), refused('refused'));
    assert.equal(inserts(db.asked).length, 2);
  }
  // The trigger's refusal, a policy's, and a parent that is gone, by name.
  for (const [answer, code] of [
    [said(LOCKED_LESSONS, '42501'), 'locked'],
    [said('new row violates row-level security policy for table "lessons"', '42501'), 'notYours'],
    [said('insert or update on table "lessons" violates foreign key constraint "lessons_section_id_fkey"', '23503'), 'gone'],
    [said(CONSTRAINT.lessonTitle, '23514'), 'title'],
    [said('JWT expired', 'PGRST301'), 'signedOut'],
  ] as const) {
    const db = database({ table: (q) => (q.op === 'select' ? { data: [], error: null } : answer) });
    assert.deepEqual(await addLesson(db.client, { sectionId: SECTION, title: 'One' }), refused(code));
    assert.equal(inserts(db.asked).length, 1);
  }
  // The end of the list could not be read: nothing was sent, so nothing was saved.
  {
    const db = database({ table: () => said('timeout', '57014') });
    assert.deepEqual(await addSection(db.client, { versionId: VERSION, title: 'a' }), refused('refused'));
    assert.equal(inserts(db.asked).length, 0);
  }
  // It was sent, and the answer names no row: nobody knows.
  {
    const db = database({ table: (q) => (q.op === 'select' ? { data: [], error: null } : { data: null, error: null }) });
    assert.deepEqual(await addSection(db.client, { versionId: VERSION, title: 'a' }), refused('unsure'));
  }
  // It was sent and never came back: nobody knows.
  {
    const db = database({ table: (q) => (q.op === 'select' ? { data: [], error: null } : Promise.reject(new Error('fetch failed'))) });
    assert.deepEqual(await addSection(db.client, { versionId: VERSION, title: 'a' }), refused('unsure'));
  }

  // --- Whether a lesson is a free preview: the database says whether that changed anything.
  for (const [isPreview, data, note] of [[true, true, 'previewOn'], [false, true, 'previewOff'], [true, false, 'same'], [false, false, 'same']] as const) {
    const db = database({ rpc: () => ({ data, error: null }) });
    assert.deepEqual(await setPreview(db.client, { lessonId: LESSON, isPreview }), { ok: true, note });
    assert.deepEqual(db.asked, [{ rpc: 'set_lesson_preview', args: { p_lesson_id: LESSON, p_is_preview: isPreview } }]);
  }
  for (const data of [null, undefined, 'true', 1]) {
    assert.deepEqual(await setPreview(database({ rpc: () => ({ data, error: null }) }).client, { lessonId: LESSON, isPreview: true }), refused('unsure'));
  }
  assert.deepEqual(
    await setPreview(database({ rpc: () => said('preview settings are locked with the course version (D5)', '23514') }).client, { lessonId: LESSON, isPreview: true }),
    refused('locked'),
  );

  // --- A content.
  {
    const db = database({ rpc: () => ({ data: 'a1000000-0000-4000-8000-000000000007', error: null }) });
    assert.deepEqual(await addContent(db.client, { lessonId: LESSON, kind: 'audio', name: ' Recitation ', link: 'https://example.org/a.mp3', access: 'public_preview' }), { ok: true, note: 'content' });
    assert.deepEqual(db.asked, [{
      rpc: 'add_lesson_resource',
      args: { p_lesson_id: LESSON, p_resource_type: 'audio', p_external_url: 'https://example.org/a.mp3', p_display_name: 'Recitation', p_access: 'public_preview' },
    }]);
  }
  for (const data of [null, '', true]) {
    assert.deepEqual(await addContent(database({ rpc: () => ({ data, error: null }) }).client, { lessonId: LESSON, kind: 'audio', name: 'a', link: 'https://e.org/a' }), refused('unsure'));
  }
  assert.deepEqual(
    await addContent(database({ rpc: () => said(`cannot modify lesson resources of course version ${VERSION}, which is submitted and therefore locked (D5)`, '42501') }).client, { lessonId: LESSON, kind: 'audio', name: 'a', link: 'https://e.org/a' }),
    refused('locked'),
  );

  // --- A library file uses the database's atomic attach writer, not a table insert.
  {
    const db = database({ rpc: () => ({ data: SOURCE, error: null }) });
    assert.deepEqual(await addLibraryContent(db.client, {
      lessonId: LESSON, assetId: MEDIA_ASSET, kind: 'audio', name: ' Recitation ', access: 'public_preview',
    }), { ok: true, note: 'content' });
    assert.deepEqual(db.asked, [{
      rpc: 'attach_lesson_media_asset',
      args: {
        p_lesson_id: LESSON, p_asset_id: MEDIA_ASSET, p_resource_type: 'audio',
        p_display_name: 'Recitation', p_access: 'public_preview',
      },
    }]);
  }
  for (const kind of ['document', 'worksheet', 'link', 'quiz', 'other', 'video/mp4']) {
    const db = database({ rpc: () => ({ data: SOURCE, error: null }) });
    assert.deepEqual(await addLibraryContent(db.client, { lessonId: LESSON, assetId: MEDIA_ASSET, kind, name: 'Media' }), refused('refused'), kind);
    assert.equal(rpcs(db.asked).length, 0, `${kind} reached the library attachment RPC`);
  }
  for (const data of [null, '', true]) {
    assert.deepEqual(await addLibraryContent(database({ rpc: () => ({ data, error: null }) }).client, {
      lessonId: LESSON, assetId: MEDIA_ASSET, kind: 'video', name: 'Recording',
    }), refused('unsure'));
  }
  assert.deepEqual(await addLibraryContent(database({
    rpc: () => said('media asset is not available for lesson use', 'P0002'),
  }).client, { lessonId: LESSON, assetId: MEDIA_ASSET, kind: 'video', name: 'Recording' }), refused('asset'));
  assert.deepEqual(await addLibraryContent(database({
    rpc: () => said(`cannot modify lesson resources of course version ${VERSION}, which is submitted and therefore locked (D5)`, '42501'),
  }).client, { lessonId: LESSON, assetId: MEDIA_ASSET, kind: 'video', name: 'Recording' }), refused('locked'));
  {
    const db = database({ rpc: () => ({ data: SOURCE, error: null }) });
    assert.deepEqual(await addLibraryContent(db.client, { lessonId: LESSON, assetId: 'x', kind: 'video', name: 'Recording' }), refused('refused'));
    assert.equal(rpcs(db.asked).length, 0, 'an invalid library asset id reached the database');
  }

  // --- A move: a content is a resource to the database.
  for (const [what, as] of [['section', 'section'], ['lesson', 'lesson'], ['content', 'resource']] as const) {
    const db = database({ rpc: () => ({ data: 2, error: null }) });
    assert.deepEqual(await moveOne(db.client, { what, id: LESSON, direction: 'down' }), { ok: true, note: 'moved' });
    assert.deepEqual(db.asked, [{ rpc: 'move_course_content', args: { p_content_type: as, p_content_id: LESSON, p_direction: 'down' } }]);
  }
  assert.deepEqual(await moveOne(database({ rpc: () => ({ data: null, error: null }) }).client, { what: 'lesson', id: LESSON, direction: 'up' }), refused('unsure'));
  assert.deepEqual(await moveOne(database({ rpc: () => said('content is already at the end of its list', '23514') }).client, { what: 'lesson', id: LESSON, direction: 'down' }), refused('edge'));

  // --- Sending for review: a version with no lesson is not sent, and that is this route's rule.
  {
    const db = database({ table: () => ({ data: [], error: null }), rpc: () => ({ data: null, error: null }) });
    assert.deepEqual(await submitVersion(db.client, { versionId: VERSION }, AUTHOR), refused('empty'));
    assert.equal(rpcs(db.asked).length, 0);
  }
  {
    const db = database({ table: (q) => (q.table === 'course_sections' ? { data: [{ id: SECTION }], error: null } : { data: [], error: null }), rpc: () => ({ data: null, error: null }) });
    assert.deepEqual(await submitVersion(db.client, { versionId: VERSION }, AUTHOR), refused('empty'));
    assert.equal(rpcs(db.asked).length, 0);
  }
  // What cannot be read is no reason to send.
  {
    const db = database({ table: () => said('timeout', '57014'), rpc: () => ({ data: null, error: null }) });
    assert.deepEqual(await submitVersion(db.client, { versionId: VERSION }, AUTHOR), refused('refused'));
    assert.equal(rpcs(db.asked).length, 0);
  }
  const withLesson = (q: { table: string }): Answer => (q.table === 'course_sections' ? { data: [{ id: SECTION }], error: null } : { data: [{ id: LESSON }], error: null });
  {
    const db = database({ table: withLesson, rpc: () => ({ data: { id: VERSION, version_status: 'submitted' }, error: null }) });
    assert.deepEqual(await submitVersion(db.client, { versionId: VERSION }, AUTHOR), { ok: true, note: 'submitted' });
    assert.deepEqual(db.asked.filter((a) => 'table' in a), [
      { table: 'course_sections', op: 'select', filters: [['course_version_id', VERSION]] },
      { table: 'lessons', op: 'select', filters: [['section_id', [SECTION]]] },
    ]);
    // In the caller's own name, and to `submitted`: the database refuses any other.
    assert.deepEqual(rpcs(db.asked), [{
      rpc: 'set_course_version_status',
      args: { p_version_id: VERSION, p_new_status: 'submitted', p_actor_id: AUTHOR, p_reason: 'Submitted for review' },
    }]);
  }
  // The version as it now is, in a list or alone; one that is somewhere else is not what was asked for.
  assert.deepEqual(await submitVersion(database({ table: withLesson, rpc: () => ({ data: [{ version_status: 'submitted' }], error: null }) }).client, { versionId: VERSION }, AUTHOR), { ok: true, note: 'submitted' });
  for (const data of [null, {}, { version_status: 'draft' }, { version_status: 'approved' }, 'submitted']) {
    assert.deepEqual(await submitVersion(database({ table: withLesson, rpc: () => ({ data, error: null }) }).client, { versionId: VERSION }, AUTHOR), refused('unsure'));
  }
  assert.deepEqual(
    await submitVersion(database({ table: withLesson, rpc: () => said(`transition submitted -> submitted on course version ${VERSION} is not permitted for actor ${AUTHOR}`, '42501') }).client, { versionId: VERSION }, AUTHOR),
    refused('moved'),
  );

  // --- A rejected version, made a draft again. Nothing is read first: an empty one may come back too.
  {
    const db = database({ rpc: () => ({ data: { version_status: 'draft' }, error: null }) });
    assert.deepEqual(await reopenVersion(db.client, { versionId: VERSION }, AUTHOR), { ok: true, note: 'reopened' });
    assert.deepEqual(db.asked, [{ rpc: 'set_course_version_status', args: { p_version_id: VERSION, p_new_status: 'draft', p_actor_id: AUTHOR, p_reason: 'Returned to draft' } }]);
  }
  assert.deepEqual(await reopenVersion(database({ rpc: () => ({ data: { version_status: 'rejected' }, error: null }) }).client, { versionId: VERSION }, AUTHOR), refused('unsure'));
  // A version in review has no way back: the database says so, and the page says the version is not where it showed it.
  assert.deepEqual(
    await reopenVersion(database({ rpc: () => said(`transition submitted -> draft on course version ${VERSION} is not permitted for actor ${AUTHOR}`, '42501') }).client, { versionId: VERSION }, AUTHOR),
    refused('moved'),
  );

  // --- A new draft: the number the database gave it.
  {
    const db = database({ rpc: () => ({ data: [{ version_id: VERSION, version_number: 4 }], error: null }) });
    assert.deepEqual(await startDraft(db.client, { versionId: VERSION }), { ok: true, note: 'newDraft', number: 4 });
    assert.deepEqual(db.asked, [{ rpc: 'create_course_version_from', args: { p_source_version_id: VERSION } }]);
  }
  assert.deepEqual(await startDraft(database({ rpc: () => ({ data: { version_number: 2 }, error: null }) }).client, { versionId: VERSION }), { ok: true, note: 'newDraft', number: 2 });
  for (const data of [null, [], [{}], [{ version_number: 0 }], [{ version_number: 'two' }]]) {
    assert.deepEqual(await startDraft(database({ rpc: () => ({ data, error: null }) }).client, { versionId: VERSION }), refused('unsure'), JSON.stringify(data));
  }
  assert.deepEqual(await startDraft(database({ rpc: () => said('this course already has a draft or a version in review', '23505') }).client, { versionId: VERSION }), refused('draftOpen'));
  assert.deepEqual(await startDraft(database({ rpc: () => said(CONSTRAINT.versionNumber, '23505') }).client, { versionId: VERSION }), refused('draftOpen'));

  // --- A transcript, as it was sent; one that says nothing removes.
  {
    const db = database({ rpc: () => ({ data: true, error: null }) });
    assert.deepEqual(await saveTranscript(db.client, { lessonId: LESSON, text: ' In the name\n' }), { ok: true, note: 'transcript' });
    assert.deepEqual(db.asked, [{ rpc: 'save_lesson_transcript', args: { p_lesson_id: LESSON, p_body: ' In the name\n' } }]);
    assert.deepEqual(await saveTranscript(db.client, { lessonId: LESSON, text: '  ' }), { ok: true, note: 'transcriptGone' });
  }
  for (const data of [false, null, 'true']) assert.deepEqual(await saveTranscript(database({ rpc: () => ({ data, error: null }) }).client, { lessonId: LESSON, text: 'a' }), refused('unsure'));
  assert.deepEqual(await saveTranscript(database({ rpc: () => said('only a draft transcript can be edited', '23514') }).client, { lessonId: LESSON, text: 'a' }), refused('locked'));

  // --- A source.
  {
    const db = database({ rpc: () => ({ data: SOURCE, error: null }) });
    const outcome = await addSource(db.client, {
      versionId: VERSION, lessonId: LESSON, kind: 'tafsir', title: 'Tafsir Ibn Kathir', author: 'Ibn Kathir', edition: 'Dar Taybah', place: '1:1', used: 'paragraph 2',
      link: 'https://example.org/t', notes: 'abridged',
    });
    assert.deepEqual(outcome, { ok: true, note: 'source' });
    assert.deepEqual(db.asked, [{
      rpc: 'add_content_source_for_lesson',
      args: {
        p_course_version_id: VERSION, p_lesson_id: LESSON, p_source_type: 'tafsir', p_title: 'Tafsir Ibn Kathir', p_author_or_compiler: 'Ibn Kathir', p_edition_or_version: 'Dar Taybah',
        p_reference_locator: '1:1', p_url: 'https://example.org/t', p_anchor: 'paragraph 2', p_notes: 'abridged',
      },
    }]);
  }
  assert.deepEqual(await addSource(database({ rpc: () => ({ data: null, error: null }) }).client, { versionId: VERSION, lessonId: LESSON, kind: 'book', title: 'a' }), refused('unsure'));
  assert.deepEqual(
    await addSource(database({ rpc: () => said('content provenance is locked with its course version; create a draft version', '23514') }).client, { versionId: VERSION, lessonId: LESSON, kind: 'book', title: 'a' }),
    refused('locked'),
  );
  // Every parameter the store names is one the function has.
  const adds = lastBody('add_content_source_for_lesson').body;
  for (const parameter of ['p_course_version_id', 'p_lesson_id', 'p_source_type', 'p_title', 'p_author_or_compiler', 'p_edition_or_version', 'p_reference_locator', 'p_url', 'p_anchor', 'p_notes']) {
    assert.match(adds, new RegExp(`\\b${parameter} (?:uuid|text)`, 'u'), parameter);
  }

  // --- A source removed: `false` is "it was not there".
  {
    const db = database({ rpc: () => ({ data: true, error: null }) });
    assert.deepEqual(await removeSource(db.client, { sourceId: SOURCE }), { ok: true, note: 'sourceGone' });
    assert.deepEqual(db.asked, [{ rpc: 'remove_content_source', args: { p_source_id: SOURCE } }]);
  }
  assert.deepEqual(await removeSource(database({ rpc: () => ({ data: false, error: null }) }).client, { sourceId: SOURCE }), refused('gone'));
  assert.deepEqual(await removeSource(database({ rpc: () => ({ data: null, error: null }) }).client, { sourceId: SOURCE }), refused('unsure'));

  // --- A request that never came back is nobody knowing, for each that asks a function.
  const lost = () => database({ table: withLesson, rpc: () => Promise.reject(new Error('fetch failed')) }).client;
  assert.deepEqual(await setPreview(lost(), { lessonId: LESSON, isPreview: true }), refused('unsure'));
  assert.deepEqual(await addContent(lost(), { lessonId: LESSON, kind: 'audio', name: 'a', link: 'https://e.org/a' }), refused('unsure'));
  assert.deepEqual(await moveOne(lost(), { what: 'lesson', id: LESSON, direction: 'up' }), refused('unsure'));
  assert.deepEqual(await submitVersion(lost(), { versionId: VERSION }, AUTHOR), refused('unsure'));
  assert.deepEqual(await reopenVersion(lost(), { versionId: VERSION }, AUTHOR), refused('unsure'));
  assert.deepEqual(await startDraft(lost(), { versionId: VERSION }), refused('unsure'));
  assert.deepEqual(await saveTranscript(lost(), { lessonId: LESSON, text: 'a' }), refused('unsure'));
  assert.deepEqual(await addSource(lost(), { versionId: VERSION, lessonId: LESSON, kind: 'book', title: 'a' }), refused('unsure'));
  assert.deepEqual(await removeSource(lost(), { sourceId: SOURCE }), refused('unsure'));
  assert.deepEqual(await editSectionTitle(lost(), { sectionId: SECTION, title: 'a' }), refused('unsure'));
  assert.deepEqual(await editLessonTitle(lost(), { lessonId: LESSON, title: 'a' }), refused('unsure'));
  assert.deepEqual(await editContent(lost(), { resourceId: SOURCE, name: 'a', link: null }), refused('unsure'));
  assert.deepEqual(await removeContent(lost(), { resourceId: SOURCE }), refused('unsure'));
  assert.deepEqual(await removeLesson(lost(), { lessonId: LESSON }), refused('unsure'));
  assert.deepEqual(await removeSection(lost(), { sectionId: SECTION }), refused('unsure'));

  // --- What does not pass its check asks nobody.
  {
    const db = database({ table: () => ({ data: [], error: null }), rpc: () => ({ data: true, error: null }) });
    assert.deepEqual(await addSection(db.client, { versionId: VERSION, title: '' }), refused('title'));
    assert.deepEqual(await addLesson(db.client, { sectionId: 'x', title: 'a' }), refused('refused'));
    assert.deepEqual(await setPreview(db.client, { lessonId: LESSON }), refused('refused'));
    assert.deepEqual(await addContent(db.client, { lessonId: LESSON, kind: 'audio', name: 'a', link: 'http://e.org/a' }), refused('link'));
    assert.deepEqual(await moveOne(db.client, { what: 'lesson', id: LESSON, direction: 'left' }), refused('refused'));
    assert.deepEqual(await submitVersion(db.client, {}, AUTHOR), refused('refused'));
    assert.deepEqual(await reopenVersion(db.client, {}, AUTHOR), refused('refused'));
    assert.deepEqual(await startDraft(db.client, {}), refused('refused'));
    assert.deepEqual(await saveTranscript(db.client, { lessonId: LESSON, text: long(TRANSCRIPT_MAX + 1) }), refused('transcript'));
    assert.deepEqual(await addSource(db.client, { versionId: VERSION, lessonId: LESSON, kind: 'book', title: '' }), refused('sourceTitle'));
    assert.deepEqual(await removeSource(db.client, {}), refused('refused'));
    assert.deepEqual(await editSectionTitle(db.client, { sectionId: 'x', title: 'a' }), refused('refused'));
    assert.deepEqual(await editLessonTitle(db.client, { lessonId: LESSON, title: long(TITLE_MAX + 1) }), refused('title'));
    assert.deepEqual(await editContent(db.client, { resourceId: SOURCE, name: '', link: null }), refused('name'));
    assert.deepEqual(await removeContent(db.client, {}), refused('refused'));
    assert.deepEqual(await removeLesson(db.client, {}), refused('refused'));
    assert.deepEqual(await removeSection(db.client, {}), refused('refused'));
    assert.deepEqual(db.asked, []);
  }

  // The log has the database's sentence only for what has no name, and for what nobody could read.
  assert.ok(logged.length > 0);
  for (const line of logged) assert.match(line, /^curriculum: /u);
  assert.ok(!logged.some((line) => line.includes('therefore locked') || line.includes('is not permitted for actor')));
});

// ---------------------------------------------------------------------------
// The builder, the route and the page
// ---------------------------------------------------------------------------

test('the builder runs in the browser, is handed everything it says, and takes one press at a time', () => {
  assert.match(BUILDER, /^'use client';/u);
  const builder = strip(BUILDER);
  // No sentence of its own: nothing between tags, and nothing quoted, but the two arrows.
  // (`=> Promise<…>` is a type, not markup.)
  assert.deepEqual(proseIn(builder).filter((text) => text !== 'Promise'), []);
  assert.deepEqual(quotedIn(builder), []);
  assert.doesNotMatch(builder, /useT\(|useLocale\(|translator\(|messagesFor\(/u);
  assert.match(builder, /words: CurriculumWords;/u);
  // A title, a name, a transcript and what is said of a source are the teacher's own words, laid out by what they are.
  assert.ok([...builder.matchAll(/dir="auto"/gu)].length >= 8);

  // The writer and the lazy picker read use the same named route.
  assert.deepEqual(
    [...builder.matchAll(/fetch\('([^']+)'/gu)].map((m) => m[1]),
    ['/api/teach/curriculum', '/api/teach/curriculum'],
  );
  assert.match(builder, /return curriculumOutcomeOf\(response\.status, await response\.json\(\)\.catch\(\(\) => null\)\);/u);
  // A request that never came back is nobody knowing, and nothing is thrown at the reader.
  assert.match(builder, /\} catch \{\s+return \{ ok: false, code: 'unsure' \};\s+\}/u);
  assert.doesNotMatch(builder, /\bthrow\b/u);
  // The builder's reads and writes all have a named route action.
  const asks = [...new Set([...builder.matchAll(/action: '([A-Za-z]+)'/gu)].map((m) => m[1]))].sort();
  assert.deepEqual(asks, ['content', 'editContent', 'editLesson', 'editSection', 'lesson', 'mediaContent', 'mediaLibrary', 'move', 'newDraft', 'preview', 'removeContent', 'removeLesson', 'removeSection', 'reopen', 'section', 'source', 'submit', 'transcript', 'unsource']);

  // One press at a time, from the press and not from the next drawing.
  assert.match(builder, /const inFlight = useRef\(false\);/u);
  assert.match(builder, /if \(inFlight\.current\) return null;/u);
  const run = builder.slice(builder.indexOf('async function run('), builder.indexOf('const edit: Edit'));
  assert.ok(run.indexOf('if (inFlight.current) return null;') < run.indexOf('inFlight.current = true;'));
  assert.ok(run.indexOf('inFlight.current = true;') < run.indexOf('await send(payload)'));
  assert.ok(run.indexOf('await send(payload)') < run.indexOf('inFlight.current = false;'));
  // What a check refuses is said without anybody being asked.
  assert.ok(run.indexOf('if (!checked.ok)') < run.indexOf('inFlight.current = true;'));
  // The page is read again only for what was done.
  assert.match(run, /if \(outcome\.ok\) startTransition\(\(\) => router\.refresh\(\)\);/u);
  assert.equal([...builder.matchAll(/router\.refresh\(\)/gu)].length, 1);

  // A refusal is an alert, what was done is a status, and each names itself for whoever tests the page.
  assert.match(builder, /role="alert" data-tcur-refusal=\{said\.code\} data-tcur-at=\{at\}>\{edit\.words\.refusals\[said\.code\]\}/u);
  assert.match(builder, /role="status" data-tcur-done=\{said\.note\} data-tcur-at=\{at\}>\{sentence\}/u);
  // Removing a source is asked in the page, in the reader's language, and not by the browser's own box.
  assert.doesNotMatch(builder, /window\.confirm|confirm\(|alert\(|prompt\(/u);
  assert.match(builder, /data-tcur-act="ask-unsource"/u);
  assert.match(builder, /data-tcur-act="unsource"/u);
  assert.match(builder, /function RenameControl/u);
  assert.match(builder, /checkRenameSection\(payload\)/u);
  assert.match(builder, /checkRenameLesson\(payload\)/u);
  assert.match(builder, /function ResourceEditor/u);
  assert.match(builder, /checkEditContent\(payload\)/u);
  assert.match(builder, /function RemoveControl/u);
  assert.match(builder, /data-tcur-confirm=\{`remove-\$\{what\}`\}/u);
  assert.match(builder, /checkRemoveSection\(payload\)/u);
  assert.match(builder, /checkRemoveLesson\(payload\)/u);
  assert.match(builder, /checkRemoveContent\(payload\)/u);
  assert.match(builder, /data-tcur-remove-hint>\{words\.removeHint\}/u);
  // The library-backed edit sends no external URL; the database keeps its asset identity.
  assert.match(builder, /link: libraryAsset \? null : link/u);

  // What a version can be moved to from here: sent, returned to draft, copied. Nothing is withdrawn.
  assert.match(builder, /\{status === 'draft' && \(\s+<button[^>]*data-tcur-act="submit"/u);
  assert.match(builder, /\{status === 'rejected' && \(\s+<button[^>]*data-tcur-act="reopen"/u);
  assert.match(builder, /\{copyFromVersionId && \(\s+<button[^>]*data-tcur-act="newDraft"/u);
  assert.doesNotMatch(builder, /[Ww]ithdraw/u);
  // A state the page has no word for is not a draft, and nothing is thrown about it.
  assert.match(builder, /const status = isVersionStatus\(version\.status\) \? version\.status : null;/u);
  assert.match(builder, /const editable = status === 'draft';/u);
  // A version with no lesson is not offered for review, and the sentence that says why is the button's description.
  assert.match(builder, /disabled=\{busy !== null \|\| !hasLesson\}/u);
  assert.match(builder, /aria-describedby=\{hasLesson \? undefined : `\$\{id\}-empty`\}/u);

  // The files this replaced are gone, and nothing imports them.
  for (const gone of ['../app/teach/[courseId]/source-form.tsx', '../app/teach/[courseId]/transcript-editor.tsx']) {
    assert.equal(existsSync(new URL(gone, import.meta.url)), false, gone);
  }
  // The address the flag register names for a source is kept, with no rule, writer or sentence of its own:
  // it hands the two things it does to the builder's route and nothing else.
  const kept = strip(readFileSync(new URL('../app/api/teach/provenance/route.ts', import.meta.url), 'utf8'));
  assert.match(kept, /^import \{ POST as curriculum \} from '\.\.\/curriculum\/route';$/mu);
  assert.equal([...kept.matchAll(/^import /gmu)].length, 1);
  assert.match(kept, /const MINE = new Set<unknown>\(\['source', 'unsource'\]\);/u);
  assert.match(kept, /const body = !readable \|\| MINE\.has\(action\) \? text : '\{\}';/u);
  assert.doesNotMatch(kept, /supabase|NextResponse|\.rpc\(|\.from\(|message/u);
  assert.doesNotMatch(builder, /source-form|transcript-editor|\/api\/teach\/provenance|'\/api\/teach'/u);
});

test('the route answers by name, asks nobody\'s role, and never sends on what the database said', () => {
  const route = strip(ROUTE);
  // A sentence of its own for every name, and nothing else is ever sent as one.
  const saidBy = route.slice(route.indexOf('const SAID'), route.indexOf('function fail'));
  for (const name of CURRICULUM_REFUSALS) assert.match(saidBy, new RegExp(`^  ${name}: '[^']+',$`, 'mu'), name);
  assert.equal([...saidBy.matchAll(/^  [a-zA-Z]+: '/gmu)].length, CURRICULUM_REFUSALS.length);
  assert.doesNotMatch(route, /error\.message|\.message\b(?! =)/u);
  assert.match(route, /NextResponse\.json\(\{ ok: false, code: failure\.code, message \}, \{ status \}\)/u);
  assert.match(route, /const answer = \(outcome: CurriculumOutcome\) => \(outcome\.ok \? NextResponse\.json\(outcome\) : fail\(outcome\)\);/u);
  // The limits it names in English are the ones the page names.
  for (const max of [TITLE_MAX, NAME_MAX, SOURCE_TITLE_MAX, TRANSCRIPT_MAX]) assert.ok(saidBy.includes(`${max} characters`), String(max));
  // Signed out is asked before anything is read. Media-library listing is a read; attachment is one of the writes.
  assert.ok(route.indexOf("if (!user) return fail({ ok: false, code: 'signedOut' });") < route.indexOf("if (action === 'section')"));
  assert.match(route, /if \(action === 'mediaLibrary'\) \{[\s\S]*?fetchAttachableMediaAssets\(supabase\)[\s\S]*?\}, \{ status: 502 \}\);/u);
  assert.deepEqual([...route.matchAll(/if \(action === '([A-Za-z]+)'\) return answer\(await ([A-Za-z]+)\(supabase, body(, user\.id)?\)\);/gu)].map((m) => [m[1], m[2], m[3] !== undefined]), [
    ['section', 'addSection', false], ['editSection', 'editSectionTitle', false], ['removeSection', 'removeSection', false],
    ['lesson', 'addLesson', false], ['editLesson', 'editLessonTitle', false], ['removeLesson', 'removeLesson', false],
    ['preview', 'setPreview', false], ['content', 'addContent', false], ['mediaContent', 'addLibraryContent', false],
    ['editContent', 'editContent', false], ['removeContent', 'removeContent', false], ['move', 'moveOne', false],
    // The two that move a version are made in the caller's own name.
    ['submit', 'submitVersion', true], ['reopen', 'reopenVersion', true],
    ['newDraft', 'startDraft', false], ['transcript', 'saveTranscript', false], ['source', 'addSource', false], ['unsource', 'removeSource', false],
  ]);
  assert.match(route, /return fail\(MALFORMED, 'Unsupported action\.', 400\);/u);
  assert.match(route, /catch \{ return fail\(MALFORMED, 'Expected a JSON body\.', 400\); \}/u);
  assert.match(route, /if \(!isSupabaseConfigured\(\)\) return fail\(MALFORMED, 'Supabase is not configured on this deployment\.', 503\);/u);
  // It asks nobody's role: the database says who may. And it has the caller's own session, not the service's key.
  assert.doesNotMatch(route, /isStaff|fetchRoles|role_assignments|is_platform_admin|created_by/u);
  assert.doesNotMatch(route, /service|admin/iu);
  assert.doesNotMatch(strip(STORE), /service_role|createAdmin|created_by/u);
  assert.doesNotMatch(route, /export async function (?:GET|PUT|PATCH|DELETE)/u);

  // The actions of `/api/teach` that these replace are gone from it, with what they called.
  const teach = strip(read('../app/api/teach/route.ts'));
  for (const old of [
    'create_version', 'add_section', 'add_lesson', 'add_resource', 'set_lesson_preview', 'transition', 'move_content', 'moveCourseContent', 'createCourseVersionFrom',
    'addSection', 'addLesson', 'setLessonPreview', 'transitionVersion', 'addLessonResource',
  ]) assert.ok(!teach.includes(old), old);
  const authoring = strip(read('./authoring.ts'));
  for (const old of [
    'export async function moveCourseContent', 'export async function createCourseVersionFrom', 'export async function addSection', 'export async function addLesson',
    'export async function setLessonPreview', 'export async function transitionVersion', 'export async function addLessonResource', 'export function validateAddResource',
  ]) assert.ok(!authoring.includes(old), old);
  const provenance = strip(read('./provenance.ts'));
  assert.doesNotMatch(provenance, /\.rpc\(|\.insert\(|\.delete\(|\.update\(/u);
  // What is left of `/api/teach` is a new course, the import and the assessments.
  assert.deepEqual([...new Set([...teach.matchAll(/b\.action === '([a-z_]+)'/gu)].map((m) => m[1]))], [
    'create_course', 'mark_manual_response', 'create_assessment', 'add_assessment_question', 'activate_assessment', 'import_preview', 'import_apply',
  ]);
});

test('the page hands the builder its words, in the language its part is shown in', () => {
  const page = strip(PAGE);
  assert.match(page, /const built = languageShownFor\(locale, 'tcur'\);/u);
  assert.match(page, /const builtT = translator\(built\.code\);/u);
  assert.match(page, /const builderWords = curriculumWords\(built\.code, builtT, \(value\) => formatNumber\(built\.code, value\)\);/u);
  assert.equal([...page.matchAll(/<Curriculum\b/gu)].length, 1);
  const drawn = page.slice(page.indexOf('<Curriculum'), page.indexOf('/>', page.indexOf('<Curriculum')));
  for (const prop of ['courseId={row.id}', 'version={current}', 'sourcesByLesson={editor.sourcesByLesson}', 'transcriptsByLesson={editor.transcripts}', 'previewsEnabled={editor.previewsEnabled}', 'words={builderWords}']) {
    assert.ok(drawn.includes(prop), prop);
  }
  // A new draft is offered from the published version, and only when the course has no draft.
  assert.match(drawn, /copyFromVersionId=\{!draft && current\.status === 'published' \? current\.id : null\}/u);
  // The page no longer draws the two forms the builder took in.
  assert.doesNotMatch(page, /SourceForm|TranscriptEditor/u);
});
