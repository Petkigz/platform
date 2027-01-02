import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { en } from './i18n/messages/en.ts';
import {
  ASSESSMENT_NOTES_MAX,
  AUTHORIZATION_STATUSES,
  CONFLICT_ASSESSMENTS,
  REVIEWER_NOTE_MAX,
  SETTABLE_REVIEWER_STATUSES,
  mapReviewerError,
} from './review.ts';
import {
  DESK_CONFLICT_STATUS_KEY,
  DESK_CONFLICT_TYPE_KEY,
  DESK_GRANT_STATUS_KEY,
  DESK_GROUPS,
  DESK_LIMITS,
  DESK_QUALIFICATION_STATUS_KEY,
  DESK_QUALIFICATION_TYPE_KEY,
  DESK_REFUSALS,
  DESK_REFUSAL_KEY,
  DESK_SCOPE_KEY,
  DESK_STANDING_KEY,
  DESK_STATUS_KEY,
  barringOf,
  checkDeskAssessment,
  checkDeskGrant,
  checkDeskQualification,
  checkDeskStatus,
  deskGroupOf,
  deskKey,
  deskRefusalOf,
  deskRefusalSentence,
  deskStatusOf,
  grantStanding,
  inDeskGroup,
  isDeskRefusal,
  lastDayOf,
  qualificationCounts,
  qualificationShown,
  type DeskRefusal,
} from './reviewer-desk.ts';

const migration = (name: string) =>
  readFileSync(new URL(`../../../supabase/migrations/${name}`, import.meta.url), 'utf8');

/** Every definition of one function in a file, each from its `create` to the `$$;` that closes it. */
function bodiesOf(sql: string, name: string): string[] {
  const bodies: string[] = [];
  const start = new RegExp(`create (?:or replace )?function public\\.${name}\\s*\\(`, 'gu');
  for (const match of sql.matchAll(start)) {
    const end = sql.indexOf('$$;', sql.indexOf('$$', match.index) + 2);
    assert.ok(end > match.index, `${name} has no end`);
    bodies.push(sql.slice(match.index, end));
  }
  return bodies;
}

/** Every sentence a function raises, as written (`%` is where the database puts a value). */
const raised = (body: string) =>
  [...body.matchAll(/raise exception\s+'((?:[^']|'')+)'/gu)].map((match) => (match[1] ?? '').replace(/''/gu, "'"));

const FILES = ['20261220000100_reviewer_register.sql', '20261231000100_review_credential_authority.sql'];
/** The four functions the staff page calls. A reviewer's own two are `/review`'s business. */
const DECISIONS = ['set_reviewer_status', 'verify_reviewer_qualification', 'set_reviewer_authorization', 'assess_reviewer_conflict'];

const NOW = Date.parse('2026-11-29T12:00:00.000Z');
const SUBJECT = '11111111-1111-4111-8111-111111111111';
const OTHER = '22222222-2222-4222-8222-222222222222';

test('every state the register can hold has a sentence, and every sentence exists', () => {
  const tables = [
    DESK_STATUS_KEY, DESK_QUALIFICATION_TYPE_KEY, DESK_QUALIFICATION_STATUS_KEY, DESK_GRANT_STATUS_KEY,
    DESK_SCOPE_KEY, DESK_CONFLICT_TYPE_KEY, DESK_CONFLICT_STATUS_KEY, DESK_REFUSAL_KEY, DESK_STANDING_KEY,
  ];
  for (const table of tables) {
    for (const [word, key] of Object.entries(table)) {
      assert.equal(typeof (en as Record<string, string>)[key], 'string', `${word}: ${key}`);
      assert.ok(key.startsWith('rreg.'), key);
    }
  }
  assert.deepEqual(Object.keys(DESK_REFUSAL_KEY), [...DESK_REFUSALS]);
  // What the controls offer is what the library lets through.
  for (const status of SETTABLE_REVIEWER_STATUSES) assert.ok(deskKey(DESK_STATUS_KEY, status));
  for (const status of AUTHORIZATION_STATUSES) assert.ok(deskKey(DESK_GRANT_STATUS_KEY, status));
  for (const status of CONFLICT_ASSESSMENTS) assert.ok(deskKey(DESK_CONFLICT_STATUS_KEY, status));
  // A word that is on every object is not a state.
  for (const word of ['constructor', 'toString', '__proto__', 'hasOwnProperty', '', null, undefined]) {
    assert.equal(deskKey(DESK_STATUS_KEY, word), undefined, String(word));
  }
  assert.equal(isDeskRefusal('gone'), true);
  assert.equal(isDeskRefusal('constructor'), false);
  assert.equal(isDeskRefusal(undefined), false);
});

test('every sentence the database refuses a decision with has a name', () => {
  // Read from the migrations, not copied: if one is reworded, or a function
  // refuses for a new reason, this fails and somebody decides what the page
  // says about it. Without this the page would say "it was not recorded" and
  // nobody would notice it had stopped saying why.
  const named: Record<string, DeskRefusal> = {};
  for (const file of FILES) {
    const sql = migration(file);
    for (const name of DECISIONS) {
      for (const body of bodiesOf(sql, name)) {
        for (const sentence of raised(body)) {
          // 'XX000' is no state the patterns know, so the words alone decide.
          named[sentence] = deskRefusalOf({ message: sentence.replace(/%/gu, 'x'), state: 'XX000' }).code;
        }
      }
    }
  }
  assert.deepEqual(named, {
    'only a governance admin may change who is a reviewer': 'notYours',
    'a reviewer status is active, suspended or inactive; % is not one of them': 'choose',
    'say why this reviewer is being %': 'reason',
    'a note must be 1000 characters or fewer': 'long',
    'no reviewer profile %': 'gone',
    'reviewer profile % is closed': 'gone',
    'only a governance admin may check a reviewer qualification': 'notYours',
    'only the platform owner, or the scholarly board while it is active, may check a reviewer qualification': 'notYours',
    'a qualification is verified or rejected; % is neither': 'choose',
    'no reviewer qualification %': 'gone',
    'a validity window that closed on % cannot be recorded': 'past',
    'only a governance admin may authorise a reviewer for a subject': 'notYours',
    'a review scope is technical or scholarly; % is neither': 'choose',
    'an authorisation is pending, active, suspended or revoked; % is not one of them': 'choose',
    'no subject area %': 'subjectGone',
    'this reviewer is %; verify them before authorising a subject': 'notVerified',
    'an authorisation that expired on % cannot be made active': 'past',
    'this reviewer has no verified qualification in that subject, so they cannot be authorised for it': 'noQualification',
    'only a governance admin may assess a conflict declaration': 'notYours',
    'a declaration is under_assessment, accepted, disqualifying or resolved; % is not one of them': 'choose',
    'say why this declaration is being %': 'reason',
    'assessment notes must be 2000 characters or fewer': 'long',
    'no conflict declaration %': 'gone',
  });
  // No sentence of theirs is left to the plain refusal.
  assert.equal(Object.values(named).includes('refused'), false);
});

test('a length the database names is one the page can write', () => {
  assert.deepEqual([...DESK_LIMITS], [REVIEWER_NOTE_MAX, ASSESSMENT_NOTES_MAX]);
  assert.deepEqual(deskRefusalOf({ message: 'a note must be 1000 characters or fewer', state: '23514' }), { ok: false, code: 'long', max: 1000 });
  assert.deepEqual(deskRefusalOf({ message: 'assessment notes must be 2000 characters or fewer', state: '23514' }), { ok: false, code: 'long', max: 2000 });
  assert.ok((DESK_LIMITS as readonly number[]).includes(1000));
  assert.ok((DESK_LIMITS as readonly number[]).includes(2000));
});

test('an answer nobody could read is not called a refusal', () => {
  // A gateway's page, a connection that went: whether the reviewer was
  // verified or the bar lifted is not known.
  for (const error of [null, undefined, {}, { message: 'fetch failed' }, { message: 'x', state: null }, { message: 'x', state: '' }, { message: 'connection failure', state: '08006' }]) {
    assert.equal(deskRefusalOf(error).code, 'unsure', JSON.stringify(error));
  }
  // Refused by a policy or a grant, with no sentence of ours.
  assert.equal(deskRefusalOf({ message: 'permission denied for function set_reviewer_status', state: '42501' }).code, 'notYours');
  assert.equal(deskRefusalOf({ message: 'That is not yours to decide.', code: 'forbidden', state: 'PGRST301' }).code, 'notYours');
  // Anything else the database said is a refusal, in no particular words.
  assert.equal(deskRefusalOf({ message: 'duplicate key value violates unique constraint', state: '23505' }).code, 'refused');
  // What the library makes of a database error is still read the same way.
  const viaLibrary = (message: string, code?: string) => {
    const outcome = mapReviewerError({ message, code });
    assert.equal(outcome.ok, false);
    return deskRefusalOf(outcome as { message: string; code?: string; state?: string | null }).code;
  };
  assert.equal(viaLibrary('only a governance admin may change who is a reviewer', '42501'), 'notYours');
  assert.equal(viaLibrary('new row violates row-level security policy for table "reviewer_profiles"', '42501'), 'notYours');
  assert.equal(viaLibrary('no reviewer profile 123', 'P0002'), 'gone');
  assert.equal(viaLibrary('<html>502 Bad Gateway</html>'), 'unsure');

  assert.equal(deskStatusOf('signedOut'), 401);
  assert.equal(deskStatusOf('notYours'), 403);
  assert.equal(deskStatusOf('unsure'), 502);
  for (const code of DESK_REFUSALS.filter((c) => !['signedOut', 'notYours', 'unsure'].includes(c))) assert.equal(deskStatusOf(code), 422, code);
});

test('a last day ends when that day ends, wherever it was typed', () => {
  assert.deepEqual(lastDayOf(null, NOW), { ok: true, value: null });
  assert.deepEqual(lastDayOf('', NOW), { ok: true, value: null });
  assert.deepEqual(lastDayOf('   ', NOW), { ok: true, value: null });
  // The whole of the 30th counts.
  assert.deepEqual(lastDayOf('2027-06-30', NOW), { ok: true, value: '2027-06-30T23:59:59.999Z' });
  // Today is not over yet; yesterday is.
  assert.deepEqual(lastDayOf('2026-11-29', NOW), { ok: true, value: '2026-11-29T23:59:59.999Z' });
  assert.deepEqual(lastDayOf('2026-11-28', NOW), { ok: false, code: 'past' });
  // A day the calendar does not have.
  for (const value of ['2027-02-31', '2027-13-01', '2027-00-10', '30/06/2027', 'soon', '2027-6-30', 20270630, {}, true]) {
    assert.deepEqual(lastDayOf(value, NOW), { ok: false, code: 'date' }, String(value));
  }
  // A leap day is a day.
  assert.equal(lastDayOf('2028-02-29', NOW).ok, true);
  // A whole moment, sent by something other than the page, is kept.
  assert.deepEqual(lastDayOf('2027-06-30T10:00:00.000Z', NOW), { ok: true, value: '2027-06-30T10:00:00.000Z' });
  assert.deepEqual(lastDayOf('2027-06-30Tnonsense', NOW), { ok: false, code: 'date' });
  assert.deepEqual(lastDayOf('2020-06-30T10:00:00.000Z', NOW), { ok: false, code: 'past' });
});

test('nothing is chosen for whoever decides a status, and ending somebody’s reviewing needs its reason', () => {
  assert.deepEqual(checkDeskStatus({}), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskStatus({ status: '' }), { ok: false, code: 'choose' });
  // Nobody is set back to applicant by hand.
  assert.deepEqual(checkDeskStatus({ status: 'applicant', note: 'because' }), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskStatus({ status: 'pending_verification' }), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskStatus({ status: 'constructor' }), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskStatus({ status: 'active' }), { ok: true, value: { status: 'active', note: null } });
  assert.deepEqual(checkDeskStatus({ status: 'active', note: '  seen the ijazah  ' }), { ok: true, value: { status: 'active', note: 'seen the ijazah' } });
  assert.deepEqual(checkDeskStatus({ status: 'suspended' }), { ok: false, code: 'reason' });
  assert.deepEqual(checkDeskStatus({ status: 'inactive', note: '   ' }), { ok: false, code: 'reason' });
  assert.deepEqual(checkDeskStatus({ status: 'suspended', note: 'complaint 14' }), { ok: true, value: { status: 'suspended', note: 'complaint 14' } });
  assert.deepEqual(checkDeskStatus({ status: 'active', note: 'x'.repeat(REVIEWER_NOTE_MAX + 1) }), { ok: false, code: 'long', max: REVIEWER_NOTE_MAX });
  assert.equal(checkDeskStatus({ status: 'active', note: 'x'.repeat(REVIEWER_NOTE_MAX) }).ok, true);
  assert.deepEqual(checkDeskStatus({ status: 'active', note: 7 }), { ok: false, code: 'refused' });
});

test('a qualification is checked or not accepted, and nothing else', () => {
  assert.deepEqual(checkDeskQualification({}, NOW), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskQualification({ decision: 'pending' }, NOW), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskQualification({ decision: 'expired' }, NOW), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskQualification({ decision: 'verified' }, NOW), { ok: true, value: { decision: 'verified', validUntil: null } });
  assert.deepEqual(checkDeskQualification({ decision: 'verified', validUntil: '2027-06-30' }, NOW), { ok: true, value: { decision: 'verified', validUntil: '2027-06-30T23:59:59.999Z' } });
  assert.deepEqual(checkDeskQualification({ decision: 'verified', validUntil: '2026-01-01' }, NOW), { ok: false, code: 'past' });
  assert.deepEqual(checkDeskQualification({ decision: 'rejected', validUntil: 'never' }, NOW), { ok: false, code: 'date' });
});

test('a grant needs its subject, its kind of review and what becomes of it', () => {
  const whole = { subjectAreaId: SUBJECT, scope: 'scholarly', status: 'active' };
  assert.deepEqual(checkDeskGrant(whole, NOW), { ok: true, value: { subjectAreaId: SUBJECT, scope: 'scholarly', status: 'active', effectiveUntil: null } });
  assert.deepEqual(checkDeskGrant({ ...whole, subjectAreaId: '' }, NOW), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskGrant({ ...whole, subjectAreaId: 'fiqh' }, NOW), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskGrant({ ...whole, scope: '' }, NOW), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskGrant({ ...whole, scope: 'both' }, NOW), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskGrant({ ...whole, status: '' }, NOW), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskGrant({ ...whole, status: 'expired' }, NOW), { ok: false, code: 'choose' });
  for (const status of AUTHORIZATION_STATUSES) assert.equal(checkDeskGrant({ ...whole, status }, NOW).ok, true, status);
  assert.deepEqual(checkDeskGrant({ ...whole, effectiveUntil: '2027-01-31' }, NOW), { ok: true, value: { subjectAreaId: SUBJECT, scope: 'scholarly', status: 'active', effectiveUntil: '2027-01-31T23:59:59.999Z' } });
  // A day that is over is refused whatever becomes of the grant.
  assert.deepEqual(checkDeskGrant({ ...whole, status: 'revoked', effectiveUntil: '2026-01-31' }, NOW), { ok: false, code: 'past' });
});

test('the two answers the database wants a reason for are asked for one', () => {
  assert.deepEqual(checkDeskAssessment({}), { ok: false, code: 'choose' });
  // `declared` is what the reviewer does, not an answer.
  assert.deepEqual(checkDeskAssessment({ status: 'declared', notes: 'x' }), { ok: false, code: 'choose' });
  assert.deepEqual(checkDeskAssessment({ status: 'accepted' }), { ok: false, code: 'reason' });
  assert.deepEqual(checkDeskAssessment({ status: 'disqualifying', notes: ' ' }), { ok: false, code: 'reason' });
  assert.deepEqual(checkDeskAssessment({ status: 'accepted', notes: 'a cousin, not close' }), { ok: true, value: { status: 'accepted', notes: 'a cousin, not close' } });
  assert.deepEqual(checkDeskAssessment({ status: 'under_assessment' }), { ok: true, value: { status: 'under_assessment', notes: null } });
  assert.deepEqual(checkDeskAssessment({ status: 'resolved' }), { ok: true, value: { status: 'resolved', notes: null } });
  assert.deepEqual(checkDeskAssessment({ status: 'resolved', notes: 'x'.repeat(ASSESSMENT_NOTES_MAX + 1) }), { ok: false, code: 'long', max: ASSESSMENT_NOTES_MAX });
});

test('a qualification whose last day is over is called expired, whatever the row says', () => {
  assert.equal(qualificationCounts({ verificationStatus: 'verified', validUntil: null }, NOW), true);
  assert.equal(qualificationCounts({ verificationStatus: 'verified', validUntil: '2027-01-01T00:00:00Z' }, NOW), true);
  assert.equal(qualificationCounts({ verificationStatus: 'verified', validUntil: '2026-01-01T00:00:00Z' }, NOW), false);
  assert.equal(qualificationCounts({ verificationStatus: 'verified', validUntil: 'nonsense' }, NOW), false);
  assert.equal(qualificationCounts({ verificationStatus: 'pending', validUntil: null }, NOW), false);
  assert.equal(qualificationShown({ verificationStatus: 'verified', validUntil: '2026-01-01T00:00:00Z' }, NOW), 'expired');
  assert.equal(qualificationShown({ verificationStatus: 'verified', validUntil: null }, NOW), 'verified');
  assert.equal(qualificationShown({ verificationStatus: 'pending', validUntil: '2026-01-01T00:00:00Z' }, NOW), 'pending');
  assert.equal(qualificationShown({ verificationStatus: 'rejected', validUntil: null }, NOW), 'rejected');
});

test('a grant is in force only when the database would accept an assignment that rests on it', () => {
  const checked = { subjectAreaId: SUBJECT, verificationStatus: 'verified' as const, validUntil: null };
  const entry = (status: 'active' | 'suspended' | 'applicant', qualifications = [checked]) => ({ reviewer: { status }, qualifications });
  const grant = (over: Partial<{ status: 'pending' | 'active' | 'suspended' | 'revoked'; subjectAreaId: string; effectiveFrom: string | null; effectiveUntil: string | null }> = {}) =>
    ({ status: 'active' as const, subjectAreaId: SUBJECT, effectiveFrom: '2026-01-01T00:00:00Z', effectiveUntil: null, ...over });

  assert.equal(grantStanding(entry('active'), grant(), NOW), 'inForce');
  for (const status of ['pending', 'suspended', 'revoked'] as const) assert.equal(grantStanding(entry('active'), grant({ status }), NOW), 'held', status);
  // The row says "granted"; the person is not a verified reviewer now.
  assert.equal(grantStanding(entry('suspended'), grant(), NOW), 'status');
  assert.equal(grantStanding(entry('applicant'), grant(), NOW), 'status');
  // Its window.
  assert.equal(grantStanding(entry('active'), grant({ effectiveUntil: '2026-11-29T11:59:59Z' }), NOW), 'ended');
  assert.equal(grantStanding(entry('active'), grant({ effectiveUntil: '2026-11-29T12:00:01Z' }), NOW), 'inForce');
  assert.equal(grantStanding(entry('active'), grant({ effectiveUntil: 'nonsense' }), NOW), 'ended');
  assert.equal(grantStanding(entry('active'), grant({ effectiveFrom: '2027-01-01T00:00:00Z' }), NOW), 'notYet');
  assert.equal(grantStanding(entry('active'), grant({ effectiveFrom: null }), NOW), 'inForce');
  // The credential the grant rests on: none, in another subject, not checked, lapsed.
  assert.equal(grantStanding(entry('active', []), grant(), NOW), 'qualification');
  assert.equal(grantStanding(entry('active', [{ ...checked, subjectAreaId: OTHER }]), grant(), NOW), 'qualification');
  assert.equal(grantStanding(entry('active', [{ ...checked, verificationStatus: 'pending' as never }]), grant(), NOW), 'qualification');
  assert.equal(grantStanding(entry('active', [{ ...checked, validUntil: '2026-06-01T00:00:00Z' as never }]), grant(), NOW), 'qualification');
  // One that counts is enough, beside one that lapsed.
  assert.equal(grantStanding(entry('active', [{ ...checked, validUntil: '2026-06-01T00:00:00Z' as never }, checked]), grant(), NOW), 'inForce');
  // Only the three that are "granted, not in force" have a sentence of their own.
  assert.deepEqual(Object.keys(DESK_STANDING_KEY).sort(), ['ended', 'qualification', 'status']);
});

test('the declarations that bar are the three the database bars on', () => {
  const conflicts = ['declared', 'under_assessment', 'accepted', 'disqualifying', 'resolved'].map((status, i) => ({ id: String(i), status }));
  assert.deepEqual(barringOf({ conflicts } as never).map((c) => c.status), ['declared', 'under_assessment', 'disqualifying']);
});

test('the groups the page shows', () => {
  assert.deepEqual([...DESK_GROUPS], ['all', 'waiting', 'verified', 'closed']);
  for (const value of [undefined, null, '', 'everyone', 'constructor', ['waiting'], 3]) assert.equal(deskGroupOf(value), 'all', String(value));
  for (const group of DESK_GROUPS) assert.equal(deskGroupOf(group), group);
  const statuses = ['applicant', 'pending_verification', 'active', 'suspended', 'inactive'] as const;
  const inGroup = (group: (typeof DESK_GROUPS)[number]) => statuses.filter((status) => inDeskGroup(status, group));
  assert.deepEqual(inGroup('all'), [...statuses]);
  assert.deepEqual(inGroup('waiting'), ['applicant', 'pending_verification']);
  assert.deepEqual(inGroup('verified'), ['active']);
  assert.deepEqual(inGroup('closed'), ['suspended', 'inactive']);
  // Every status is in exactly one of the three narrow groups.
  for (const status of statuses) assert.equal(DESK_GROUPS.filter((group) => group !== 'all' && inDeskGroup(status, group)).length, 1, status);
});

test('a refusal is said with its length, or plainly when the length is not one the page knows', () => {
  const refusals = Object.fromEntries(DESK_REFUSALS.map((code) => [code, code === 'long' ? 'At most {max} characters.' : `said:${code}`])) as Record<DeskRefusal, string>;
  const words = { refusals, limits: { '1000': '١٬٠٠٠', '2000': '٢٬٠٠٠' } };
  assert.equal(deskRefusalSentence(words, { code: 'gone' }), 'said:gone');
  assert.equal(deskRefusalSentence(words, { code: 'long', max: 1000 }), 'At most ١٬٠٠٠ characters.');
  assert.equal(deskRefusalSentence(words, { code: 'long', max: 2000 }), 'At most ٢٬٠٠٠ characters.');
  // No sentence ends at "At most {max}".
  assert.equal(deskRefusalSentence(words, { code: 'long' }), 'said:refused');
  assert.equal(deskRefusalSentence(words, { code: 'long', max: 77 }), 'said:refused');
  // A name this page never heard of.
  assert.equal(deskRefusalSentence(words, { code: 'somethingNew' as DeskRefusal }), 'said:refused');
  // The English sentence it is built from does carry the gap.
  assert.ok(en['rreg.eLong'].includes('{max}'));
});
