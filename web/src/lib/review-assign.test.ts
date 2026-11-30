import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

import { LOCALES, languageShownFor } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { RASG } from './i18n/messages/rasg.ts';
import { assignReviewer, fetchOpenAssignments } from './review.ts';
import {
  ASSIGN_REFUSALS,
  ASSIGN_REFUSAL_KEY,
  ASSIGN_SCOPES,
  ASSIGN_SCOPE_KEY,
  OPEN_ASSIGNMENT_STATUSES,
  assignOutcomeOf,
  assignRefusalOf,
  assignStatusOf,
  checkAssignment,
} from './review-assign.ts';

// ---------------------------------------------------------------------------
// Giving a course version to a reviewer (`/admin/reviews`), put into the
// reader's language on 2026-11-29. What is worth holding still:
//
//   * a refusal is a name, chosen from what the trigger and the table really
//     say, and the database's sentence goes no further than the log
//   * the kind of review is said: nothing is taken to mean "scholarly"
//   * an answer nobody could read is never called a refusal, and never done
//   * the page shows who has a version open, and a list it could not read
//     says so instead of looking empty
//
// None of this is the database: the trigger, the index and the policy are
// tried in `supabase/tests/`.
// ---------------------------------------------------------------------------

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/^\s*\/\/.*$/gmu, '');
const blanks = (text: string) => [...text.matchAll(/\{([a-zA-Z]+)\}/gu)].map((m) => m[1]).sort().join(',');

const MIGRATIONS = new URL('../../../supabase/migrations/', import.meta.url);
const PAGE = read('../app/admin/reviews/page.tsx');
const FORM = read('../app/admin/reviews/assign-form.tsx');
const ROUTE = read('../app/api/admin/reviews/route.ts');
const LIB = read('./review-assign.ts');
const REVIEW = read('./review.ts');

type Key = keyof typeof en;
const KEYS = (Object.keys(en) as Key[]).filter((key) => key.startsWith('rasg.'));
const LANGUAGES = LOCALES.map((l) => l.code).filter((code) => code !== 'en' && !Object.hasOwn(HELD_FOR_REVIEW, code));
// A word that is also the English one: "Administration" in French.
const SAME_AS_ENGLISH = ['fr rasg.eyebrow'];

const VERSION = '0ca318e2-8b44-4a64-9b58-2af31ab941c7';
const REVIEWER = '7f1e2d3c-4b5a-4c6d-8e7f-9a0b1c2d3e4f';
const STAFF = '11111111-2222-4333-8444-555555555555';

/** The last body the migrations give a function: the one the database runs. */
function lastBody(name: string): { file: string; body: string } {
  let found: { file: string; body: string } | null = null;
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort()) {
    const sql = readFileSync(new URL(file, MIGRATIONS), 'utf8');
    for (const m of sql.matchAll(new RegExp(`create (?:or replace )?function public\\.${name}\\(`, 'gu'))) {
      const rest = sql.slice(m.index);
      found = { file, body: rest.slice(0, rest.indexOf('$$;')) };
    }
  }
  assert.ok(found, `${name} is in no migration`);
  return found;
}

/** A client that answers one insert, or one list, and records what was asked. */
function desk(answer: { data?: unknown; error?: { message: string; code?: string } | null; throws?: boolean }) {
  const asked: { table: string; inserted?: unknown; select?: string; filters: [string, unknown][]; order?: string }[] = [];
  const client = {
    from(table: string) {
      const one: (typeof asked)[number] = { table, filters: [] };
      asked.push(one);
      const chain: any = {};
      chain.insert = (row: unknown) => { one.inserted = row; return chain; };
      chain.select = (columns: string) => { one.select = columns; return chain; };
      chain.in = (column: string, values: unknown) => { one.filters.push([column, values]); return chain; };
      chain.order = (column: string) => { one.order = column; return chain; };
      chain.then = (resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) =>
        answer.throws
          ? Promise.reject(new TypeError('fetch failed')).then(resolve, reject)
          : Promise.resolve({ data: answer.data ?? null, error: answer.error ?? null }).then(resolve, reject);
      return chain;
    },
  } as any;
  return { client, asked };
}

/** Run something with the log held, and give back what it would have printed. */
async function quietly<T>(run: () => Promise<T>): Promise<{ value: T; logged: string[] }> {
  const logged: string[] = [];
  const kept = console.error;
  console.error = (...parts: unknown[]) => { logged.push(parts.join(' ')); };
  try { return { value: await run(), logged }; } finally { console.error = kept; }
}

test('rasg. is written in every language the dashboard is', () => {
  assert.equal(KEYS.length, 52);
  assert.deepEqual(Object.keys(RASG).sort(), [...LANGUAGES].sort());
  assert.equal(LANGUAGES.length, 27);
  for (const code of LANGUAGES) {
    const own = RASG[code];
    assert.ok(own, code);
    assert.deepEqual(Object.keys(own).sort(), [...KEYS].sort(), code);
    for (const key of KEYS) {
      const value: string = own[key]!;
      assert.ok(value.trim() !== '' && value === value.trim() && !value.includes('  '), `${code} ${key}`);
      assert.equal(blanks(value), blanks(en[key]), `${code} ${key} changed its gaps`);
      assert.equal(CATALOGUES[code]?.[key], value, `${code} ${key} is served`);
      if (!SAME_AS_ENGLISH.includes(`${code} ${key}`)) assert.notEqual(value, en[key], `${code} ${key} is the English sentence`);
      // Nothing a member of staff would have to look up: no name the database spells with an underscore, no identifier.
      assert.doesNotMatch(value, /[a-z]_[a-z]|cra_|[0-9a-f]{8}-[0-9a-f]{4}/u, `${code} ${key}`);
    }
    if (code.startsWith('zh')) assert.ok(!Object.values(own).join('').includes('您'), code);
    assert.equal(languageShownFor(code, 'rasg').code, code);
  }
  // A language held for review is shown the page in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'rasg').code, 'en', code);
  // French puts a no-break space before a colon and a semicolon; Thai has no full stop; Uzbek no apostrophe.
  for (const key of KEYS) {
    assert.doesNotMatch(RASG.fr![key]!, /[^\u00a0][:;?]/u, `fr ${key}`);
    assert.doesNotMatch(RASG.th![key]!, /\./u, `th ${key}`);
    assert.doesNotMatch(RASG.uz![key]!, /['‘’`]/u, `uz ${key}`);
  }
  // A count follows a colon, in every language, so that no word has to agree with it.
  const counted = KEYS.filter((key) => /\{count\}$/u.test(en[key]));
  assert.equal(counted.length, 9);
  for (const code of LANGUAGES) {
    for (const key of counted) assert.match(RASG[code]![key]!, /[:：][\s\u00a0]*\{count\}$/u, `${code} ${key}`);
  }
});

test('one thing has one name, here and on the pages beside this one', () => {
  // The sentence here, and the older one it is a copy of.
  const copies: [Key, Key][] = [
    ['rasg.eyebrow', 'rreg.eyebrow'],
    ['rasg.title', 'rreg.toReviews'],
    ['rasg.nVerified', 'rreg.nVerified'],
    ['rasg.registerUnread', 'rreg.unread'],
    ['rasg.version', 'pcon.version'],
    ['rasg.stApproved', 'pcon.vApproved'],
    ['rasg.subHead', 'pcon.vSubmitted'],
    ['rasg.needs', 'ra.needsHead'],
    ['rasg.regLink', 'rreg.title'],
    ['rasg.unnamed', 'rreg.unnamed'],
    ['rasg.scope', 'rreg.gScope'],
    ['rasg.scopeTechnical', 'rreg.scopeTechnical'],
    ['rasg.scopeScholarly', 'rreg.scopeScholarly'],
    ['rasg.working', 'rreg.working'],
    ['rasg.eSignedOut', 'rreg.eSignedOut'],
  ];
  for (const [here, there] of copies) {
    assert.equal(typeof en[there], 'string', there);
    assert.equal(en[here], en[there], `${here} is not what ${there} says`);
  }
  // Things that are not one another must not be said alike.
  const apart: string[][] = [
    ['unread', 'registerUnread', 'asideUnread', 'openUnread', 'needsUnread'],
    ['nSubmitted', 'nVerified', 'asideHead', 'asideBelow', 'open', 'reqOpen', 'fSetAside', 'fOpenReq', 'fAgainst'],
    ['stPublished', 'stApproved', 'subHead'],
    ['fStillPublished', 'fNotMoved'],
    ['open', 'noneOpen', 'openUnread'],
    ['none', 'noneOpen', 'noneVerified'],
    ['scopeTechnical', 'scopeScholarly'],
    ['title', 'assign', 'submit', 'done'],
    ['reviewer', 'unnamed', 'regLink'],
    ASSIGN_REFUSALS.map((name) => ASSIGN_REFUSAL_KEY[name].slice('rasg.'.length)),
  ];
  for (const code of LANGUAGES) {
    const all = CATALOGUES[code]!;
    for (const [here, there] of copies) assert.equal(all[here], all[there], `${code}: ${here} is not what ${there} says`);
    for (const set of apart) {
      const said = set.map((key) => all[`rasg.${key}` as Key]!);
      assert.equal(new Set(said).size, said.length, `${code}: ${said.filter((text, i) => said.indexOf(text) !== i).join(' | ')}`);
    }
  }
  // Each name has its sentence, and each kind its word.
  assert.deepEqual(Object.keys(ASSIGN_REFUSAL_KEY).sort(), [...ASSIGN_REFUSALS].sort());
  assert.deepEqual(Object.keys(ASSIGN_SCOPE_KEY).sort(), [...ASSIGN_SCOPES].sort());
  for (const key of [...Object.values(ASSIGN_REFUSAL_KEY), ...Object.values(ASSIGN_SCOPE_KEY)]) assert.ok(KEYS.includes(key), key);
});

test('the page says everything from the catalogue and nothing the database wrote', () => {
  const page = strip(PAGE);
  const form = strip(FORM);
  const lib = strip(LIB);
  // Every key is said: by the page, or through the names in `review-assign.ts`.
  for (const key of KEYS) assert.ok(page.includes(`'${key}'`) || lib.includes(`'${key}'`), `${key} is said nowhere`);
  // And no key is asked for that the catalogue does not have.
  for (const asked of [...page.matchAll(/'(rasg\.[A-Za-z]+)'/gu), ...lib.matchAll(/'(rasg\.[A-Za-z]+)'/gu)]) {
    assert.ok(KEYS.includes(asked[1] as Key), `${asked[1]} is asked for and not written`);
  }
  // No sentence is typed, in the page or in the form.
  for (const [name, source] of [['page', page], ['form', form]] as const) {
    assert.doesNotMatch(source, />\s*[A-Z][a-z]+ [a-z]+[^<{]*</u, `a sentence is written in the ${name}`);
    assert.doesNotMatch(source, /(?:placeholder|aria-label|title)="[A-Z]/u, name);
    assert.doesNotMatch(source, /&rsquo;|&mdash;| — | · \{'/u, name);
    // Nor kept in a string to fall back on.
    assert.doesNotMatch(source, /['"`][A-Z][a-z]+ [a-z]/u, `a sentence is kept in a string in the ${name}`);
  }
  // The form is a script: it is handed words and holds no key and no catalogue.
  assert.match(FORM, /^'use client';/u);
  assert.doesNotMatch(form, /rasg\.|@\/lib\/i18n|translator/u);
  assert.match(form, /words\.refusals\[refusal\]/u);
  // What a reply carries beside its name is never shown.
  assert.doesNotMatch(form, /\.message|\.error\b/u);
  // A reply that cannot be read, and a request that never came back, are not a refusal and not done.
  assert.match(form, /assignOutcomeOf\(res\.status, await res\.json\(\)\.catch\(\(\) => null\)\)/u);
  assert.match(form, /catch \{\s+outcome = \{ ok: false, code: 'unsure' \};/u);
  // The button is let go whatever came back, and the page is not reloaded under the reader.
  assert.match(form, /setBusy\(false\);\s+if \(!outcome\.ok\)/u);
  assert.doesNotMatch(form, /router|refresh\(|location/u);
  // The kind of review is sent as chosen.
  assert.match(form, /JSON\.stringify\(\{ versionId, reviewerProfileId, scope \}\)/u);

  // The page reads in the reader's language, and marks itself when that is not the one they chose.
  assert.match(page, /languageShownFor\(locale, 'rasg'\)/u);
  assert.match(page, /const frame = shown\.code !== locale \? \{ lang: shown\.code, dir: shown\.dir \} : \{\};/u);
  // The two panels under a version are in the reader's language too: handed their words by the
  // page, with nothing left that says they are English or marks them as English.
  assert.match(page, /const panelWords = versionPanelWords\(shown\.code, t, n\);/u);
  assert.match(page, /<RequirementPanel[^>]*words=\{panelWords\.requirement\}\s*\/>/u);
  assert.match(page, /<VersionChecks[^>]*words=\{panelWords\.checks\}\s*\/>/u);
  assert.doesNotMatch(page, /rasg\.english|lang="en"/u);
  // Somebody's own words keep their own direction.
  assert.equal([...page.matchAll(/<h3 dir="auto">\{(?:row|v)\.courseTitle \|\| t\('rasg\.noTitle'\)\}<\/h3>/gu)].length, 2);
  assert.match(page, /<bdi>\{nameOf\.get\(a\.reviewerProfileId\) \?\? t\('rasg\.unnamed'\)\}<\/bdi>/u);
  // Every number is in the reader's digits.
  assert.doesNotMatch(page, /\{ (?:count|number|standing|needed|passed|all): (?!n\()/u);
  // Only a name and the id it is chosen by go to the browser.
  assert.match(page, /const offered = \(reviewers \?\? \[\]\)\.map\(\(r\) => \(\{ reviewerProfileId: r\.reviewerProfileId, displayName: r\.displayName \}\)\);/u);
  assert.equal([...page.matchAll(/<AssignForm versionId=\{(?:row|v)\.id\} reviewers=\{offered\} words=\{words\} \/>/gu)].length, 2);
});

test('each list is read on its own, and one that could not be read says so', () => {
  const page = strip(PAGE);
  // Five reads that may fail without taking the page with them.
  for (const call of [
    'fetchPendingVersions(supabase)',
    'fetchAssignableReviewers(supabase)',
    'fetchSubjectOptions(supabase)',
    'fetchAwaitingReReview(supabase)',
    'fetchVersionReviewState(supabase, v.id)',
    'fetchOpenAssignments(supabase,',
  ]) {
    const at = page.indexOf(call);
    assert.ok(at > 0, call);
    assert.match(page.slice(Math.max(0, at - 90), at), /readOrNull(?:<[^>]+>)?\([^)]*\(\) =>\s*$/u, `${call} is not read on its own`);
  }
  // Unread is said, by name, and is not the sentence for "there is none".
  for (const [condition, mark, key] of [
    ['reviewers === null', 'data-rasg-state="register-unread"', 'rasg.registerUnread'],
    ['awaiting === null', 'data-rereview="unread"', 'rasg.asideUnread'],
    ['versions === null', 'data-rasg-state="unread"', 'rasg.unread'],
    ['openBy === null', 'data-rasg-open-reviews="unread"', 'rasg.openUnread'],
    ['state === null', 'data-rasg-needs="unread"', 'rasg.needsUnread'],
  ] as const) {
    const places = page.split(condition).slice(1).map((rest) => rest.slice(0, 260));
    assert.ok(places.some((next) => next.includes(mark) && next.includes(`t('${key}')`)), `${condition} does not say ${key}`);
  }
  // A count that could not be read is not printed as nought.
  assert.match(page, /\{versions !== null && <span>\{t\('rasg\.nSubmitted'/u);
  assert.match(page, /\{reviewers !== null && <span>\{t\('rasg\.nVerified'/u);
  // The log has the reason; the page has none of it.
  assert.match(page, /console\.error\(`admin reviews: \$\{what\} could not be read: /u);
  assert.doesNotMatch(page.slice(page.indexOf('return (')), /error\.message|String\(error\)/u);

  // Who has a version open: asked for every version on the page, those above and those below.
  assert.match(page, /fetchOpenAssignments\(supabase, \[\.\.\.new Set\(\[\.\.\.\(versions \?\? \[\]\)\.map\(\(v\) => v\.id\), \.\.\.elsewhere\.map\(\(row\) => row\.id\)\]\)\]\)/u);
  assert.equal([...page.matchAll(/\{open\((?:row|v)\.id\)\}/gu)].length, 2);
});

test('who has a version open is read from the states the index keeps to one, and a failed read throws', async () => {
  // The states are the index's own.
  const sql = readFileSync(new URL('20261018000200_review_workflow.sql', MIGRATIONS), 'utf8');
  const index = /create unique index cra_one_live_per_reviewer\s+on public\.content_review_assignments \(course_version_id, reviewer_profile_id, review_scope\)\s+where assignment_status in \(([^)]+)\);/u.exec(sql);
  assert.ok(index);
  assert.deepEqual(index[1]!.split(',').map((s) => s.trim().replace(/'/gu, '')), [...OPEN_ASSIGNMENT_STATUSES]);

  const rows = [
    { course_version_id: VERSION, reviewer_profile_id: REVIEWER, review_scope: 'scholarly', assignment_status: 'offered' },
    { course_version_id: VERSION, reviewer_profile_id: STAFF, review_scope: 'technical', assignment_status: 'in_progress' },
    { course_version_id: 12, reviewer_profile_id: REVIEWER },
    null,
  ];
  const { client, asked } = desk({ data: rows });
  const byVersion = await fetchOpenAssignments(client, [VERSION]);
  assert.deepEqual([...byVersion.keys()], [VERSION]);
  assert.deepEqual(byVersion.get(VERSION), [
    { reviewerProfileId: REVIEWER, scope: 'scholarly', status: 'offered' },
    { reviewerProfileId: STAFF, scope: 'technical', status: 'in_progress' },
  ]);
  assert.equal(asked.length, 1);
  assert.equal(asked[0]!.table, 'content_review_assignments');
  assert.deepEqual(asked[0]!.filters, [['course_version_id', [VERSION]], ['assignment_status', [...OPEN_ASSIGNMENT_STATUSES]]]);

  // No version, no question.
  const none = desk({ data: [] });
  assert.equal((await fetchOpenAssignments(none.client, [])).size, 0);
  assert.equal(none.asked.length, 0);

  // An empty answer would say "nobody has it": a failed read is not one.
  await assert.rejects(fetchOpenAssignments(desk({ error: { message: 'permission denied', code: '42501' } }).client, [VERSION]), /permission denied/u);
  await assert.rejects(fetchOpenAssignments(desk({ data: { not: 'a list' } }).client, [VERSION]), /did not answer with a list/u);
});

test('what was sent is checked before anybody is asked, and the kind of review must be said', () => {
  const good = { versionId: VERSION, reviewerProfileId: REVIEWER, scope: 'technical' };
  assert.deepEqual(checkAssignment(good), { ok: true, value: good });
  assert.deepEqual(checkAssignment({ ...good, scope: 'scholarly' }), { ok: true, value: { ...good, scope: 'scholarly' } });
  // Identifiers are compared as the database writes them.
  assert.deepEqual(checkAssignment({ ...good, versionId: VERSION.toUpperCase() }), { ok: true, value: good });

  // No reviewer is something a person can put right.
  for (const reviewerProfileId of [undefined, null, '']) {
    assert.deepEqual(checkAssignment({ ...good, reviewerProfileId }), { ok: false, code: 'choose' });
  }
  // Anything else is not.
  for (const bad of [
    { ...good, reviewerProfileId: 'somebody' },
    { ...good, reviewerProfileId: 7 },
    { ...good, versionId: undefined },
    { ...good, versionId: 'the-course' },
    // Neither kind, or a third: until 2026-11-29 each of these meant a scholarly review.
    { versionId: VERSION, reviewerProfileId: REVIEWER },
    { ...good, scope: '' },
    { ...good, scope: null },
    { ...good, scope: 'Scholarly' },
    { ...good, scope: 'editorial' },
    { ...good, scope: ['scholarly'] },
  ]) {
    assert.deepEqual(checkAssignment(bad), { ok: false, code: 'refused' }, JSON.stringify(bad));
  }
  for (const nothing of [null, undefined, 'text', 7, []]) assert.deepEqual(checkAssignment(nothing), { ok: false, code: 'refused' });
  // The two kinds are the two the table admits.
  const sql = readFileSync(new URL('20261018000200_review_workflow.sql', MIGRATIONS), 'utf8');
  const kinds = /review_scope text not null default 'scholarly'\s+check \(review_scope in \(([^)]+)\)\)/u.exec(sql);
  assert.ok(kinds);
  assert.deepEqual(kinds[1]!.split(',').map((s) => s.trim().replace(/'/gu, '')).sort(), [...ASSIGN_SCOPES].sort());
});

test('the names are chosen from sentences the trigger and the table really have', () => {
  const { file, body } = lastBody('validate_review_assignment');
  assert.equal(file, '20261281167000_review_by_a_verified_reviewer.sql');
  const raised = [...body.matchAll(/raise exception\s+'([^']+)',?[\s\S]*?using errcode = '([a-z_]+)';/gu)].map((m) => [m[1]!, m[2]!]);
  assert.deepEqual(raised, [
    ['the author of course version % may not be assigned as its scholarly reviewer', 'insufficient_privilege'],
    ['reviewer % is not an active reviewer (the register holds them as %); a review is given to somebody verified and active', 'insufficient_privilege'],
    ['reviewer % holds no active % authorisation for subject %', 'insufficient_privilege'],
    ['reviewer % has an unresolved conflict declaration against course version %', 'check_violation'],
  ]);
  // Nothing is raised that the list above does not have.
  assert.equal([...body.matchAll(/raise exception/gu)].length, raised.length);
  const STATE: Record<string, string> = { insufficient_privilege: '42501', check_violation: '23514' };
  // The sentences as the database fills them in.
  const said = [
    `the author of course version ${VERSION} may not be assigned as its scholarly reviewer`,
    `reviewer ${REVIEWER} is not an active reviewer (the register holds them as suspended); a review is given to somebody verified and active`,
    `reviewer ${REVIEWER} holds no active scholarly authorisation for subject ${STAFF}`,
    `reviewer ${REVIEWER} has an unresolved conflict declaration against course version ${VERSION}`,
  ];
  const names = ['author', 'notActive', 'notAuthorised', 'conflict'] as const;
  said.forEach((message, i) => {
    // Under the state the trigger raises it with: three of the four share the policy's state, so the words are read first.
    assert.deepEqual(assignRefusalOf({ message, state: STATE[raised[i]![1]!]! }), { ok: false, code: names[i]! }, message);
    // And by the sentence alone, should the state ever be another.
    assert.deepEqual(assignRefusalOf({ message, state: 'P0001' }), { ok: false, code: names[i]! }, message);
  });
  for (const held of ['applicant', 'suspended', 'inactive', 'removed']) {
    assert.equal(assignRefusalOf({ message: `reviewer ${REVIEWER} is not an active reviewer (the register holds them as ${held}); a review is given to somebody verified and active`, state: '42501' }).code, 'notActive');
  }
  assert.equal(assignRefusalOf({ message: `reviewer ${REVIEWER} holds no active technical authorisation for subject ${STAFF}`, state: '42501' }).code, 'notAuthorised');
  // The trigger runs before a row is written and is the table's only one that refuses an insert.
  const workflow = readFileSync(new URL('20261018000200_review_workflow.sql', MIGRATIONS), 'utf8');
  assert.match(workflow, /before insert on public\.content_review_assignments\s+for each row execute function public\.validate_review_assignment\(\);/u);

  // The table: its policy, the index and the two foreign keys, in PostgreSQL's words.
  const rls = readFileSync(new URL('20261018000500_rls.sql', MIGRATIONS), 'utf8');
  assert.match(rls, /create policy cra_write on public\.content_review_assignments\s+for insert to authenticated\s+with check \(public\.is_privileged\(public\.current_user_id\(\)\)\);/u);
  assert.deepEqual(assignRefusalOf({ message: 'new row violates row-level security policy for table "content_review_assignments"', state: '42501' }), { ok: false, code: 'notYours' });
  assert.deepEqual(assignRefusalOf({ message: 'permission denied for table content_review_assignments', state: '42501' }), { ok: false, code: 'notYours' });
  assert.deepEqual(assignRefusalOf({ message: 'duplicate key value violates unique constraint "cra_one_live_per_reviewer"', state: '23505' }), { ok: false, code: 'already' });
  // Another unique rule is not "already open": nobody knows what it would mean.
  assert.deepEqual(assignRefusalOf({ message: 'duplicate key value violates unique constraint "content_review_assignments_pkey"', state: '23505' }), { ok: false, code: 'refused' });
  // The columns are written without a constraint name, so PostgreSQL names the keys after them.
  assert.match(workflow, /course_version_id uuid not null\s+references public\.course_versions \(id\) on delete cascade,/u);
  assert.match(workflow, /reviewer_profile_id uuid not null\s+references public\.reviewer_profiles \(id\) on delete restrict,/u);
  for (const column of ['course_version_id', 'reviewer_profile_id']) {
    assert.deepEqual(
      assignRefusalOf({ message: `insert or update on table "content_review_assignments" violates foreign key constraint "content_review_assignments_${column}_fkey"`, state: '23503' }),
      { ok: false, code: 'gone' },
    );
  }
  // Who assigned it is the caller: a missing profile of theirs is not "that version or that reviewer".
  assert.deepEqual(
    assignRefusalOf({ message: 'insert or update on table "content_review_assignments" violates foreign key constraint "content_review_assignments_assigned_by_fkey"', state: '23503' }),
    { ok: false, code: 'refused' },
  );
  // A kind the table does not admit, a check nobody named.
  assert.deepEqual(assignRefusalOf({ message: 'new row for relation "content_review_assignments" violates check constraint "content_review_assignments_review_scope_check"', state: '23514' }), { ok: false, code: 'refused' });
  // The request server's refusal of a session.
  assert.deepEqual(assignRefusalOf({ message: 'JWT expired', state: 'PGRST301' }), { ok: false, code: 'signedOut' });
  assert.deepEqual(assignRefusalOf({ message: 'Anonymous access is disabled', state: 'PGRST302' }), { ok: false, code: 'signedOut' });
  // No answer from the database at all: nobody knows. Even when the words look like a refusal.
  assert.deepEqual(assignRefusalOf(null), { ok: false, code: 'unsure' });
  assert.deepEqual(assignRefusalOf({ message: 'TypeError: fetch failed' }), { ok: false, code: 'unsure' });
  assert.deepEqual(assignRefusalOf({ message: '<html>Bad gateway</html>', state: '' }), { ok: false, code: 'unsure' });
  assert.deepEqual(assignRefusalOf({ message: 'connection failure', state: '08006' }), { ok: false, code: 'unsure' });
  assert.deepEqual(assignRefusalOf({ message: said[0], state: null }), { ok: false, code: 'unsure' });
});

test('an assignment is one insert, an offer, and what the database says goes no further than the log', async () => {
  const request = { versionId: VERSION, reviewerProfileId: REVIEWER, scope: 'technical' as const, assignedBy: STAFF };
  const made = desk({ data: [{ id: 'a-new-row' }] });
  assert.deepEqual(await assignReviewer(made.client, request), { ok: true, assignmentId: 'a-new-row' });
  assert.equal(made.asked.length, 1);
  assert.equal(made.asked[0]!.table, 'content_review_assignments');
  assert.equal(made.asked[0]!.select, 'id');
  assert.deepEqual(made.asked[0]!.inserted, {
    course_version_id: VERSION,
    reviewer_profile_id: REVIEWER,
    review_scope: 'technical',
    assigned_by: STAFF,
    assignment_status: 'offered',
  });

  const answer = async (reply: Parameters<typeof desk>[0]) => {
    const { client, asked } = desk(reply);
    const { value, logged } = await quietly(() => assignReviewer(client, request));
    assert.equal(asked.length, 1, 'an assignment was asked for more than once');
    return { value, logged };
  };

  // A refusal with a name: the name, and no more. Nothing is logged for what the page can say.
  const sentence = `reviewer ${REVIEWER} holds no active technical authorisation for subject ${STAFF}`;
  const named = await answer({ error: { message: sentence, code: '42501' } });
  assert.deepEqual(named.value, { ok: false, code: 'notAuthorised' });
  assert.deepEqual(named.logged, []);
  assert.ok(!JSON.stringify(named.value).includes(REVIEWER));

  // A refusal nobody named: the reason is kept in the log, in the database's words, and not in the answer.
  const unnamed = await answer({ error: { message: 'null value in column "assigned_by" violates not-null constraint', code: '23502' } });
  assert.deepEqual(unnamed.value, { ok: false, code: 'refused' });
  assert.equal(unnamed.logged.length, 1);
  assert.match(unnamed.logged[0]!, /^admin reviews: an assignment was refused: null value in column/u);

  // Nobody knows: an answer with no state, a row that did not come back, a request that never returned.
  for (const reply of [
    { error: { message: '<html>Bad gateway</html>' } },
    { error: { message: 'connection failure', code: '08006' } },
    { data: [] },
    { data: null },
    { data: [{ id: '' }] },
    { data: [{ id: 7 }] },
    { data: { id: 'not-a-list' } },
    { throws: true },
  ]) {
    const { value, logged } = await answer(reply);
    assert.deepEqual(value, { ok: false, code: 'unsure' }, JSON.stringify(reply));
    assert.equal(logged.length, 1, JSON.stringify(reply));
  }

  // The library has one way of assigning, and it is not asked twice.
  const source = strip(REVIEW);
  assert.equal([...source.matchAll(/\.from\('content_review_assignments'\)\s+\.insert\(/gu)].length, 1);
  const fn = source.slice(source.indexOf('export async function assignReviewer('));
  const own = fn.slice(0, fn.indexOf('\n}\n'));
  // What it gives back is a name or an id, and nothing else: the database’s sentence is in no answer.
  assert.deepEqual([...own.matchAll(/^\s+return ([^;]+);$/gmu)].map((m) => m[1]), [
    'failure',
    "{ ok: false, code: 'unsure' }",
    '{ ok: true, assignmentId: row.id }',
  ]);
  assert.match(own, /const failure = assignRefusalOf\(\{ message: error\.message, state: error\.code \}\);/u);
  assert.doesNotMatch(own, /policy\|permission/u);
});

test('each name has a status and a sentence, and the route sends the name and its own words', () => {
  assert.equal(ASSIGN_REFUSALS.length, 11);
  assert.equal(new Set(ASSIGN_REFUSALS).size, ASSIGN_REFUSALS.length);
  assert.deepEqual(
    Object.fromEntries(ASSIGN_REFUSALS.map((name) => [name, assignStatusOf(name)])),
    { signedOut: 401, notYours: 403, choose: 422, author: 422, notActive: 422, notAuthorised: 422, conflict: 422, already: 409, gone: 404, refused: 422, unsure: 502 },
  );
  // A sentence that says nothing happened is never the one for "nobody knows", and the reverse.
  assert.match(en['rasg.eUnsure'], /^Nobody can say whether that was assigned\./u);
  assert.match(en['rasg.eUnsure'], /look at who has this version open before assigning it again/u);
  assert.doesNotMatch(en['rasg.eRefused'], /Nobody can say/u);
  assert.match(en['rasg.eAlready'], /Nothing was assigned a second time\./u);

  const route = strip(ROUTE);
  // The route's own sentence for each name, and for no other.
  const said = /const SAID: Record<AssignRefusal, string> = \{([\s\S]*?)\n\};/u.exec(route);
  assert.ok(said);
  assert.deepEqual([...said[1]!.matchAll(/^\s+([a-zA-Z]+): '/gmu)].map((m) => m[1]).sort(), [...ASSIGN_REFUSALS].sort());
  // Nothing the database wrote is sent on: a failure is the name and the route's words.
  assert.match(route, /if \(!outcome\.ok\) return fail\(outcome\);/u);
  assert.doesNotMatch(route, /error\.message|outcome\.message|\.details|\.hint/u);
  assert.match(route, /return NextResponse\.json\(\{ ok: false, code: failure\.code, message \}, \{ status \}\);/u);
  // Who is asking is settled before what they sent is read into, and the kind is never assumed.
  const at = (text: string) => { const i = route.indexOf(text); assert.ok(i > 0, text); return i; };
  assert.ok(at("code: 'signedOut'") < at("code: 'notYours'"));
  assert.ok(at("code: 'notYours'") < at('checkAssignment(raw)'));
  assert.ok(at('checkAssignment(raw)') < at('assignReviewer(supabase,'));
  assert.doesNotMatch(route, /'scholarly'\s*:|\?\? 'scholarly'|=== 'technical' \?/u);
  assert.match(route, /assignReviewer\(supabase, \{ \.\.\.checked\.value, assignedBy: user\.id \}\)/u);
  assert.match(route, /status: 201/u);
});

test('the form calls nothing done that did not say so, and nothing refused that it cannot name', () => {
  assert.deepEqual(assignOutcomeOf(201, { ok: true, assignmentId: 'x' }), { ok: true });
  assert.deepEqual(assignOutcomeOf(200, { ok: true }), { ok: true });
  // A 2xx that does not say it was done: a page from something in between.
  for (const json of [null, {}, { ok: 'true' }, { ok: false, code: 'refused' }, 'ok', []]) {
    assert.deepEqual(assignOutcomeOf(200, json), { ok: false, code: 'unsure' }, JSON.stringify(json));
  }
  // A refusal the form can name.
  for (const name of ASSIGN_REFUSALS) {
    assert.deepEqual(assignOutcomeOf(assignStatusOf(name), { ok: false, code: name, message: 'whatever the route said' }), { ok: false, code: name });
  }
  // What it cannot name is "nobody can say", whatever the status.
  for (const [status, json] of [
    [502, null],
    [504, '<html>Gateway timeout</html>'],
    [500, {}],
    [422, { ok: false, code: 'rejected', message: 'reviewer 0ca3… holds no active scholarly authorisation' }],
    [403, { ok: false, code: 'forbidden' }],
    [422, { ok: false }],
    [422, { code: 'refused' }],
    [422, { ok: true, code: 'refused' }],
    [0, null],
  ] as const) {
    assert.deepEqual(assignOutcomeOf(status, json), { ok: false, code: 'unsure' }, `${status} ${JSON.stringify(json)}`);
  }
});
