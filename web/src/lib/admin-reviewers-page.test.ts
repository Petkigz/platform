import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { LOCALES, formatDay, formatNumber, languageShownFor, translator } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { RREG } from './i18n/messages/rreg.ts';
import { DESK_LIMITS, DESK_REFUSAL_KEY } from './reviewer-desk.ts';

// The staff page for the reviewer register (`/admin/reviewers`), put into the reader's language on 2026-11-29.

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const LANGUAGES = LOCALES.map((l) => l.code).filter((code) => code !== 'en' && !Object.hasOwn(HELD_FOR_REVIEW, code));
const blanks = (text: string) => [...text.matchAll(/\{([a-zA-Z]+)\}/gu)].map((m) => m[1]).sort().join(',');
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/^\s*\/\/.*$/gmu, '');

const PAGE = read('../app/admin/reviewers/page.tsx');
const DESK = read('../app/admin/reviewers/register.tsx');
const ROUTE = read('../app/api/admin/reviewers/route.ts');
const LIB = read('./reviewer-desk.ts');
const KEYS = (Object.keys(en) as (keyof typeof en)[]).filter((key) => key.startsWith('rreg.'));
type Key = keyof typeof en;
// A word that is also the English one: "Administration" in French, "Personal" in Spanish and Filipino, "Ijazah" where it is written so.
const SAME_AS_ENGLISH = ['fr rreg.eyebrow', 'es rreg.ctPersonal', 'fil rreg.ctPersonal', 'vi rreg.qtIjazah', 'fil rreg.qtIjazah'];

test('rreg. is written in every language the dashboard is', () => {
  assert.equal(KEYS.length, 106);
  assert.deepEqual(Object.keys(RREG).sort(), [...LANGUAGES].sort());
  for (const code of LANGUAGES) {
    const own = RREG[code];
    assert.ok(own, code);
    assert.deepEqual(Object.keys(own).sort(), [...KEYS].sort(), code);
    for (const key of KEYS) {
      const value: string = own[key]!;
      assert.ok(value.trim() !== '' && value === value.trim(), `${code} ${key}`);
      assert.equal(blanks(value), blanks(en[key]), `${code} ${key} changed its gaps`);
      assert.equal(CATALOGUES[code]?.[key], value, `${code} ${key} is served`);
      if (!SAME_AS_ENGLISH.includes(`${code} ${key}`)) assert.notEqual(value, en[key], `${code} ${key} is the English sentence`);
      // Nothing a member of staff would have to look up: no key of a control, no word the database spells with an underscore.
      assert.doesNotMatch(value, /governance\.|scholar_board|[a-z]_[a-z]/u, `${code} ${key}`);
    }
    if (code.startsWith('zh')) assert.ok(!Object.values(own).join('').includes('您'), code);
    assert.equal(languageShownFor(code, 'rreg').code, code);
  }
  // A language held for review is shown the page in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'rreg').code, 'en', code);
  // French puts a no-break space before a colon, a semicolon and a question mark; Thai has no full stop; Uzbek no apostrophe.
  for (const key of KEYS) {
    assert.doesNotMatch(RREG.fr![key]!, /[^\u00a0][:;?]/u, `fr ${key}`);
    assert.doesNotMatch(RREG.th![key]!, /\./u, `th ${key}`);
    assert.doesNotMatch(RREG.uz![key]!, /['‘’`]/u, `uz ${key}`);
  }
});

test('one thing has one name, here and on the reviewer’s own page', () => {
  // The sentence here, and the older one it is a copy of.
  const copies: [Key, Key][] = [
    ['rreg.eyebrow', 'pcon.eyebrow'],
    ['rreg.title', 'pcon.register'],
    ['rreg.working', 'pcon.working'],
    ['rreg.notYet', 'prog.notYet'],
    ['rreg.toReviews', 'staff.lAssign'],
    ['rreg.waiting', 'review.waitingCheck'],
    ['rreg.qNone', 'review.qualNone'],
    ...([
      'rsApplicant', 'rsActive', 'rsSuspended', 'rsInactive', 'applied', 'checked', 'checkedBy',
      'qtCertificate', 'qtDegree', 'qtIjazah', 'qtExperience', 'qtAffiliation', 'untitled', 'qsRejected', 'qsExpired',
      'scopeTechnical', 'scopeScholarly',
      'ctFamily', 'ctInstitution', 'ctPersonal', 'ctOther',
      'csDeclared', 'csAssessing', 'csAccepted', 'csBars', 'csResolved', 'assessedBy',
      'eSignedOut', 'eLong', 'eSubjectGone', 'eRefused', 'eUnsure',
    ].map((name) => [`rreg.${name}`, `review.${name}`] as [Key, Key])),
  ];
  assert.equal(copies.length, 39);
  for (const [here, there] of copies) {
    assert.equal(typeof en[there], 'string', there);
    assert.equal(en[here], en[there], `${here} is not what ${there} says`);
  }
  const apart: string[][] = [
    ['rsApplicant', 'waiting', 'rsActive', 'rsSuspended', 'rsInactive'],
    ['showAll', 'waiting', 'showVerified', 'showClosed'],
    ['nWaiting', 'nVerified', 'nBarred', 'nSubjects', 'qHead', 'cHead'],
    ['qtCertificate', 'qtDegree', 'qtIjazah', 'qtExperience', 'qtAffiliation'],
    ['waiting', 'checked', 'qsRejected', 'qsExpired'],
    // What the row holds and whether it works are two things: "granted" is not "in force".
    ['gsPending', 'gsActive', 'rsSuspended', 'gsRevoked', 'inForce', 'notInForce'],
    ['whyStatus', 'whyQualification', 'whyEnded'],
    ['scopeTechnical', 'scopeScholarly'],
    ['ctWrote', 'ctProfit', 'ctFamily', 'ctTaught', 'ctInstitution', 'ctPersonal', 'ctOther'],
    ['csDeclared', 'csAssessing', 'csAccepted', 'csBars', 'csResolved'],
    ['cStanding', 'cOne'],
    ['qAccept', 'qReject', 'record'],
    ['done', 'same'],
    ['stRule', 'qRule', 'gRule', 'cRule'],
    ['whoChecks', 'whoElse', 'boardOnly', 'noneVerified', 'none'],
    ['decidedBy', 'grantedBy', 'assessedBy', 'checkedBy'],
    Object.values(DESK_REFUSAL_KEY).map((key) => key.slice('rreg.'.length)),
  ];
  for (const code of LANGUAGES) {
    const all = CATALOGUES[code]!;
    for (const [here, there] of copies) assert.equal(all[here], all[there], `${code}: ${here} is not what ${there} says`);
    for (const set of apart) {
      const said = set.map((key) => all[`rreg.${key}` as Key]!);
      assert.equal(new Set(said).size, said.length, `${code}: ${said.filter((text, i) => said.indexOf(text) !== i).join(' | ')}`);
    }
  }
});

test('the page says everything from the catalogue and nothing the database wrote', () => {
  const page = strip(PAGE);
  const desk = strip(DESK);
  const lib = strip(LIB);
  // Every key is said: by the page, or through the names in `reviewer-desk.ts`.
  for (const key of KEYS) assert.ok(page.includes(`'${key}'`) || lib.includes(`'${key}'`), `${key} is said nowhere`);
  // And no key is asked for that the catalogue does not have.
  for (const asked of [...page.matchAll(/'(rreg\.[A-Za-z]+)'/gu), ...lib.matchAll(/'(rreg\.[A-Za-z]+)'/gu)]) {
    assert.ok(KEYS.includes(asked[1] as Key), `${asked[1]} is asked for and not written`);
  }
  // No sentence is typed, in the page or in a control.
  for (const [name, source] of [['page', page], ['desk', desk]] as const) {
    assert.doesNotMatch(source, />\s*[A-Z][a-z]+ [a-z]+[^<{]*</u, `a sentence is written in the ${name}`);
    assert.doesNotMatch(source, /(?:placeholder|aria-label|title)="[A-Z]/u, name);
    assert.doesNotMatch(source, /&rsquo;|&mdash;| — | · \{'/u, name);
    // The English tables and sentences of `review.ts` are not printed here any more.
    assert.doesNotMatch(source, /REVIEWER_STATUS_LABELS|QUALIFICATION_TYPE_LABELS|QUALIFICATION_STATUS_LABELS|CONFLICT_TYPE_LABELS|CONFLICT_STATUS_LABELS|AUTHORIZATION_STATUS_LABELS|REVIEW_SCOPE_LABELS|validate[A-Z][A-Za-z]+Input\(|toLocale(?:Date|Time)?String\(/u, name);
  }
  for (const typed of ['Reviewer register', 'Verify', 'Suspend', 'Authorise', 'May review', 'Qualifications', 'Conflicts', 'Record assessment', 'Valid until', 'governance.scholar_board_active']) {
    assert.ok(!page.includes(`>${typed}`) && !desk.includes(`>${typed}`) && !desk.includes(`'${typed}`) && !desk.includes(`"${typed}`), `"${typed}" is still typed`);
  }

  // The frame, the reader's digits, the title.
  assert.match(page, /languageShownFor\(locale, 'rreg'\)/u);
  assert.match(page, /const frame = shown\.code !== locale \? \{ lang: shown\.code, dir: shown\.dir \} : \{\};/u);
  assert.equal(page.match(/<div className="container section pcon-page rreg-page" \{\.\.\.frame\}>/gu)?.length, 2);
  assert.match(page, /return \{ title: translator\(shown\.code\)\('rreg\.title'\) \};/u);
  // Every count goes through the reader's digits; every other gap is a day the calendar wrote or a name kept in its own direction.
  const filled = [...page.matchAll(/, \{ ([a-z]+): ([^}]+) \}\)/gu)].map((m) => [m[1]!, m[2]!] as const);
  assert.equal(filled.length, 14);
  for (const [gap, value] of filled) {
    if (gap === 'count') assert.match(value, /^n\(/u, value);
    else if (gap === 'date') assert.equal(value, 'until');
    else assert.match(value, /^isolated\(/u, `${gap}: ${value}`);
  }
  assert.equal(filled.filter(([gap]) => gap === 'count').length, 8);
  assert.match(page, /const n = \(value: number\) => formatNumber\(shown\.code, value\);/u);
  assert.match(page, /const day = \(value: string \| null \| undefined\) => formatDay\(shown\.code, value\);/u);
  assert.match(page, /limits: Object\.fromEntries\(DESK_LIMITS\.map\(\(max\) => \[String\(max\), n\(max\)\]\)\)/u);
  assert.doesNotMatch(page, /(?<!=)\{(?:[a-zA-Z.]+\.length|inForce\.length)\}/u);

  // What somebody typed sets its own direction.
  assert.match(page, /<h2 dir="auto">\{reviewer\.displayName \?\? t\('rreg\.unnamed'\)\}<\/h2>/u);
  assert.match(page, /<p className="muted" dir="auto">\{reviewer\.publicBio\}<\/p>/u);
  assert.match(page, /<p dir="auto"><strong>\{qualification\.title \?\? t\('rreg\.untitled'\)\}<\/strong><\/p>/u);
  assert.match(page, /<span><bdi>\{qualification\.institution\}<\/bdi><\/span>/u);
  assert.match(page, /<p dir="auto">\{conflict\.description\}<\/p>/u);
  assert.match(page, /<dd dir="auto">\{reviewer\.verifiedByName\}<\/dd>/u);
  assert.equal(page.match(/<bdi>\{(?:grant|qualification)\.subjectName \?\? t\('rreg\.noSubject'\)\}<\/bdi>/gu)?.length, 3);
  assert.match(page, /const isolated = \(text: string\) => `\\u2068\$\{text\}\\u2069`;/u);
  // A bare <bdi> between two facts drew the dot on its far side; each is inside a <span> or a <strong>.
  assert.doesNotMatch(page, /<\/span>\s*<bdi>|\? <bdi>/u);

  // A register that could not be read is said to be unread, not thrown; the database's sentence goes to the log only.
  assert.doesNotMatch(page, /throw new Error/u);
  assert.match(page, /role="alert" data-rreg-state="unread">\{t\('rreg\.unread'\)\}/u);
  assert.equal(page.match(/error\.message/gu)?.length, 1);
  for (const line of page.split('\n').filter((l) => l.includes('error.message'))) assert.match(line, /console\.error\(/u, line);

  // A word the database sends reaches the page only through a table this page knows.
  // (Handed to a control or written as an attribute is not drawn.)
  assert.doesNotMatch(page, /(?<!=)\{(?:reviewer|grant|conflict|qualification)\.(?:status|verificationStatus|reviewScope|conflictType|qualificationType)\}/u);
  assert.doesNotMatch(page, /t\(DESK_[A-Z_]+_KEY\[/u);
  for (const through of [
    'word(DESK_STATUS_KEY, reviewer.status)', 'word(DESK_QUALIFICATION_STATUS_KEY, state)', 'word(DESK_GRANT_STATUS_KEY, grant.status)',
    'word(DESK_CONFLICT_STATUS_KEY, conflict.status)', 'deskKey(DESK_QUALIFICATION_TYPE_KEY, qualification.qualificationType)',
    'deskKey(DESK_CONFLICT_TYPE_KEY, conflict.conflictType)',
  ]) assert.ok(page.includes(through), through);
  assert.equal(page.match(/word\(DESK_SCOPE_KEY, grant\.reviewScope\)/gu)?.length, 2);

  // "May review" is what the database would accept, not what the row says.
  assert.match(page, /const standings = entry\.authorizations\.map\(\(grant\) => \(\{ grant, standing: grantStanding\(entry, grant, now\) \}\)\);/u);
  assert.match(page, /const inForce = standings\.filter\(\(row\) => row\.standing === 'inForce'\);/u);
  // "Not yet" only of somebody who waits or has been granted nothing: of somebody
  // suspended, or whose grants have all lapsed, it would promise something.
  assert.ok(page.includes("{inForce.length === 0 ? (reviewer.status === 'suspended' || reviewer.status === 'inactive' || standings.length > 0 ? '—' : t('rreg.notYet')) : ("));
  // What a reviewer with no grant may be assigned is said of a verified reviewer only.
  assert.ok(page.includes("<p className=\"muted\">{t(reviewer.status === 'active' ? 'rreg.gNone' : 'rreg.qNone')}</p>"));
  // A qualification may name no subject; only a subject that is gone is said to be gone.
  assert.ok(page.includes("{qualification.subjectAreaId && <span><bdi>{qualification.subjectName ?? t('rreg.noSubject')}</bdi></span>}"));
  assert.match(page, /const state = standing === 'inForce' \? t\('rreg\.inForce'\)\s*: standing === 'held' \? word\(DESK_GRANT_STATUS_KEY, grant\.status\)\s*: t\('rreg\.notInForce'\);/u);
  assert.match(page, /\{why && <p className="muted pcon-small" data-rreg-why=\{standing\}>\{t\(why\)\}<\/p>\}/u);
  // An expired qualification is called expired, whatever its row says.
  assert.match(page, /const state = qualificationShown\(qualification, now\);/u);

  // Whoever may not decide something is not offered its control.
  assert.match(page, /const runsRegister = governance === true \|\| platform === true;/u);
  assert.match(page, /const checksCredentials = platform === true \|\| \(boardActive === true && boardMember === true\);/u);
  assert.match(page, /if \(!runsRegister && !checksCredentials\) redirect\('\/admin'\);/u);
  assert.match(page, /\{runsRegister && <StatusDecision /u);
  assert.match(page, /\{runsRegister && <GrantDecision /u);
  assert.match(page, /\{runsRegister && bars && <ConflictDecision /u);
  assert.match(page, /\{qualification\.verificationStatus === 'pending' && checksCredentials && \(\s*<QualificationDecision /u);
  for (const control of ['<StatusDecision ', '<GrantDecision ', '<ConflictDecision ', '<QualificationDecision ']) assert.equal(page.split(control).length, 2, control);
  // A governance administrator is told who checks a qualification; a board member what this page cannot show.
  assert.match(page, /\{!checksCredentials && <p data-rreg-reader="governance">\{t\('rreg\.whoChecks'\)\} \{t\('rreg\.whoElse'\)\}<\/p>\}/u);
  assert.match(page, /\{!runsRegister && <p data-rreg-reader="board">\{t\('rreg\.boardOnly'\)\}<\/p>\}/u);
  // A subject's code is not handed to the browser; its name and id are.
  assert.match(page, /subjects=\{subjects\.map\(\(\{ id, name \}\) => \(\{ id, name \}\)\)\}/u);
});

test('a control is handed its words, asks once, and prints nothing the database said', () => {
  const desk = strip(DESK);
  assert.match(DESK, /^'use client';/u);
  assert.doesNotMatch(desk, /@\/lib\/i18n|useT\(|createClient|supabase/u);
  // The reply's own sentence is never read: a refusal is told by its name.
  assert.doesNotMatch(desk, /\.message|\.error\b|\.hint|\.details/u);
  assert.match(desk, /\} else if \(reply && isDeskRefusal\(reply\.code\)\) \{/u);
  assert.match(desk, /\} else \{\s*failure = \{ code: 'unsure' \};\s*\}\s*\} catch \{\s*failure = \{ code: 'unsure' \};/u);
  assert.match(desk, /changed = reply\.changed !== false;/u);
  assert.match(desk, /: \{ tone: 'done', text: changed \? words!\.done : words!\.same \}\);/u);
  // A second press while the first is out is dropped, and the page is read again after any answer.
  assert.match(desk, /if \(inFlight\.current\) return false;\s*inFlight\.current = true;/u);
  assert.match(desk, /router\.refresh\(\);\s*return failure === null;/u);
  // The one place the route is asked from.
  assert.equal(desk.match(/fetch\(/gu)?.length, 1);
  assert.match(desk, /fetch\('\/api\/admin\/reviewers', \{/u);
  for (const action of ['status', 'verify-qualification', 'authorization', 'assess-conflict']) assert.ok(desk.includes(`action: '${action}'`), action);
  // Nothing is chosen beforehand: every list opens at "choose one" and every field empty.
  assert.equal(desk.match(/<option value="">\{words\.choose\}<\/option>/gu)?.length, 5);
  assert.equal(desk.match(/<select /gu)?.length, 5);
  assert.match(desk, /useState\(\{ subject: '', scope: '', status: '', until: '' \}\)/u);
  assert.equal(desk.match(/const \[(?:status|note|notes|validUntil), set[A-Za-z]+\] = useState\(''\);/gu)?.length, 5);
  assert.doesNotMatch(desk, /useState\('(?:active|scholarly|technical|under_assessment|verified)'\)/u);
  // What it finds for itself is said before anything is sent.
  for (const check of ['checkDeskStatus(', 'checkDeskQualification(', 'checkDeskGrant(', 'checkDeskAssessment(']) {
    const at = desk.indexOf(check);
    assert.ok(at > 0, check);
    assert.match(desk.slice(at, at + 260), /if \(!checked\.ok\) return refuse\(checked\);/u, check);
  }
  // What is said is said to a screen reader as well.
  assert.match(desk, /role=\{about\.tone === 'error' \? 'alert' : 'status'\}/u);
  // What somebody types sets its own direction; a day is typed left to right in every language.
  assert.equal(desk.match(/dir="auto"/gu)?.length, 2);
  assert.equal(desk.match(/type="date"\s+dir="ltr"/gu)?.length, 2);
  // The browser's own complaints are in the browser's language, so the form is checked here.
  assert.equal(desk.match(/noValidate/gu)?.length, 4);
  assert.doesNotMatch(desk, /\brequired\b/u);
});

test('the route answers by name, with its own sentence and never the database’s', () => {
  const route = strip(ROUTE);
  assert.doesNotMatch(route, /outcome\.message|error\.message/u);
  assert.match(route, /if \(outcome\.state === undefined\) return fail\(\{ ok: false, code: 'refused' \}, SAID\.refused\);/u);
  assert.match(route, /const failure = deskRefusalOf\(outcome\);\s*return fail\(failure, SAID\[failure\.code\]\);/u);
  // Each decision is checked before the database is asked, and says whether anything changed.
  for (const check of ['checkDeskStatus(body)', 'checkDeskQualification(body)', 'checkDeskGrant(body)', 'checkDeskAssessment(body)']) assert.ok(route.includes(check), check);
  assert.equal(route.match(/if \(!checked\.ok\) return unchecked\(checked\);/gu)?.length, 4);
  assert.equal(route.match(/changed: outcome\.value\.changed/gu)?.length, 4);
  // Who may ask: governance or the owner; a board member one thing, while the board is convened.
  assert.match(route, /if \(!allowed && body\.action === 'verify-qualification'\) \{/u);
  assert.match(route, /allowed = boardMember === true && boardActive === true;/u);
});

test('a length, a count and a day are written as the reader writes them', () => {
  assert.deepEqual([...DESK_LIMITS], [1000, 2000]);
  for (const code of ['ar', 'fa', 'hi', 'bn', 'ta', 'th', 'ne'] as const) {
    const t = translator(code);
    for (const max of DESK_LIMITS) {
      const said = t('rreg.eLong', { max: formatNumber(code, max) });
      assert.ok(said.includes(formatNumber(code, max)), `${code}: ${said}`);
      assert.doesNotMatch(said, /\{|\}/u, code);
    }
    assert.doesNotMatch(t('rreg.nWaiting', { count: formatNumber(code, 12) }), /\{|\}/u, code);
    assert.doesNotMatch(t('rreg.validUntil', { date: formatDay(code, '2027-06-30T23:59:59.999Z') }), /\{|\}/u, code);
  }
  // Persian, Bengali and Nepali write their own digits; Arabic is shown Latin ones by this site.
  assert.ok(translator('fa')('rreg.nVerified', { count: formatNumber('fa', 25) }).includes('۲۵'));
  assert.ok(translator('bn')('rreg.qHead', { count: formatNumber('bn', 3) }).includes('৩'));
  assert.ok(translator('ne')('rreg.cHead', { count: formatNumber('ne', 25) }).includes('२५'));
  assert.ok(translator('ar')('rreg.nBarred', { count: formatNumber('ar', 3) }).includes('3'));
  // The last day of a qualification is printed as the day that was typed, with no clock: the end of the 30th is the 30th.
  assert.equal(formatDay('en', '2027-06-30T23:59:59.999Z'), formatDay('en', '2027-06-30T00:00:00.000Z'));
  assert.match(formatDay('en', '2027-06-30T23:59:59.999Z'), /30/u);
  assert.doesNotMatch(formatDay('en', '2027-06-30T23:59:59.999Z'), /23|59/u);
});
