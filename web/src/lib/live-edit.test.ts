import assert from 'node:assert/strict';
import test from 'node:test';

import {
  LIVE_EDIT_REFUSALS,
  LIVE_EDIT_NOTES,
  checkLiveAudience,
  checkLiveCancellation,
  checkLiveRecording,
  checkLiveRecordingRemoval,
  checkLiveSchedule,
  liveAudienceReadOf,
  liveEditOutcomeOf,
  liveEditRefusalOf,
  liveEditStatusOf,
  wallClockToInstant,
} from './live-edit.ts';

const COURSE = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const SESSION = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const NOW = new Date('2026-01-01T00:00:00.000Z');
const schedule = (over: Record<string, unknown> = {}) => ({
  courseId: COURSE,
  title: '  Tajweed circle  ',
  date: '2026-11-03',
  time: '09:15',
  minutes: '45',
  zone: 'Africa/Kampala',
  description: '  A short lesson.  ',
  ...over,
});

function validAudience(over: Record<string, unknown> = {}) {
  return {
    ok: true,
    audience: {
      title: 'A class',
      status: 'scheduled',
      learners: 12,
      people: 10,
      cap: 200,
      willTell: 10,
      capped: false,
      cancellable: true,
      ...over,
    },
  };
}

test('a local wall clock is converted in its named zone, with the length added as elapsed time', () => {
  const result = checkLiveSchedule(schedule(), NOW);
  assert.deepEqual(result, {
    ok: true,
    value: {
      courseId: COURSE,
      title: 'Tajweed circle',
      startsAt: '2026-11-03T06:15:00.000Z',
      endsAt: '2026-11-03T07:00:00.000Z',
      zone: 'Africa/Kampala',
      description: 'A short lesson.',
    },
  });
  assert.equal(wallClockToInstant('2026-11-03', '09:15', 'Africa/Kampala')?.toISOString(), '2026-11-03T06:15:00.000Z');
});

test('a skipped or repeated daylight-saving clock is refused instead of choosing an instant', () => {
  assert.equal(wallClockToInstant('2026-03-08', '02:30', 'America/New_York'), null, 'a skipped hour was chosen');
  assert.equal(wallClockToInstant('2026-11-01', '01:30', 'America/New_York'), null, 'a repeated hour was chosen');
  assert.deepEqual(checkLiveSchedule(schedule({ date: '2026-03-08', time: '02:30', zone: 'America/New_York' }), NOW), {
    ok: false,
    code: 'clock',
  });
});

test('schedule validation checks names, dates, the future, length and text before any write', () => {
  assert.deepEqual(checkLiveSchedule(schedule({ courseId: '../course' }), NOW), { ok: false, code: 'refused' });
  assert.deepEqual(checkLiveSchedule(schedule({ title: '   ' }), NOW), { ok: false, code: 'title' });
  assert.deepEqual(checkLiveSchedule(schedule({ title: '😀'.repeat(141) }), NOW), { ok: false, code: 'title' });
  assert.equal(checkLiveSchedule(schedule({ title: '😀'.repeat(140) }), NOW).ok, true);
  assert.deepEqual(checkLiveSchedule(schedule({ description: '😀'.repeat(2001) }), NOW), { ok: false, code: 'description' });
  assert.deepEqual(checkLiveSchedule(schedule({ description: { unsafe: true } }), NOW), { ok: false, code: 'refused' });
  assert.deepEqual(checkLiveSchedule(schedule({ zone: 'Mars/Olympus' }), NOW), { ok: false, code: 'zone' });
  assert.deepEqual(checkLiveSchedule(schedule({ date: '2026-02-30' }), NOW), { ok: false, code: 'clock' });
  assert.deepEqual(checkLiveSchedule(schedule({ date: '2025-12-31', time: '23:59' }), NOW), { ok: false, code: 'starts' });
  assert.deepEqual(checkLiveSchedule(schedule({ date: '2026-01-01', time: '00:00' }), NOW), { ok: false, code: 'starts' });
  for (const minutes of ['0', '721', '1.5', '-2', '١٢x']) {
    assert.deepEqual(checkLiveSchedule(schedule({ minutes }), NOW), { ok: false, code: 'length' }, minutes);
  }
  const arabicDigits = checkLiveSchedule(schedule({ minutes: '٤٥', description: null }), NOW);
  assert.equal(arabicDigits.ok, true);
  assert.equal(arabicDigits.ok ? arabicDigits.value.endsAt : '', '2026-11-03T07:00:00.000Z');
  const maximum = checkLiveSchedule(schedule({ minutes: '720' }), NOW);
  assert.equal(maximum.ok, true);
  assert.deepEqual(checkLiveSchedule(schedule({ minutes: 720.5 }), NOW), { ok: false, code: 'length' });
});

test('cancellation and removal require a named session and a trimmed, bounded reason', () => {
  assert.deepEqual(checkLiveAudience({ sessionId: SESSION.toUpperCase() }), { ok: true, value: { sessionId: SESSION } });
  assert.deepEqual(checkLiveAudience({ sessionId: 'not-an-id' }), { ok: false, code: 'refused' });
  assert.deepEqual(checkLiveCancellation({ sessionId: SESSION, reason: '  power cut  ' }), {
    ok: true,
    value: { sessionId: SESSION, reason: 'power cut' },
  });
  assert.deepEqual(checkLiveCancellation({ sessionId: SESSION, reason: '  ' }), { ok: false, code: 'reason' });
  assert.deepEqual(checkLiveCancellation({ sessionId: SESSION, reason: 'x'.repeat(2001) }), { ok: false, code: 'reason' });
  assert.deepEqual(checkLiveCancellation({ sessionId: SESSION, reason: { text: 'unsafe' } }), { ok: false, code: 'refused' });
  assert.deepEqual(checkLiveRecordingRemoval({ sessionId: SESSION, reason: '  link withdrawn  ' }), {
    ok: true,
    value: { sessionId: SESSION, reason: 'link withdrawn' },
  });
  assert.deepEqual(checkLiveRecordingRemoval({ sessionId: SESSION, reason: 'no' }), { ok: false, code: 'reason' });
});

test('a recording address is HTTPS, has a host, contains no credentials and fits the column', () => {
  const good = checkLiveRecording({ sessionId: SESSION, url: '  https://video.example/watch/one?key=abc  ', announce: false });
  assert.deepEqual(good, {
    ok: true,
    value: { sessionId: SESSION, url: 'https://video.example/watch/one?key=abc', announce: false },
  });
  for (const url of [
    'http://video.example/recording',
    'javascript:alert(1)',
    'https://',
    'https://user@video.example/recording',
    'https://user:secret@video.example/recording',
    'https://video.example/has a space',
    `https://video.example/${'x'.repeat(2050)}`,
  ]) {
    assert.deepEqual(checkLiveRecording({ sessionId: SESSION, url, announce: true }), { ok: false, code: 'url' }, url.slice(0, 60));
  }
  assert.deepEqual(checkLiveRecording({ sessionId: SESSION, url: 'https://video.example/x', announce: 'yes' }), { ok: false, code: 'refused' });
  assert.deepEqual(checkLiveRecording({ sessionId: SESSION, url: 'https://video.example/x' }), { ok: false, code: 'refused' });
});

test('every database refusal is mapped from its closed error vocabulary, never printed as a sentence', () => {
  const cases: [string, string, string][] = [
    ['42501', 'sign in to schedule a class', 'signedOut'],
    ['42501', 'sign in to read a class', 'signedOut'],
    ['42501', 'sign in to attach a recording', 'signedOut'],
    ['42501', 'only the course author may schedule a live class for it', 'notYours'],
    ['42501', 'only the teacher hosting a class may see who is expected', 'notYours'],
    ['P0002', 'that class does not exist', 'gone'],
    ['23514', 'new row violates check constraint "live_sessions_title_check"', 'title'],
    ['23514', 'new row violates check constraint "live_sessions_description_check"', 'description'],
    ['23514', 'new row violates check constraint "ls_window"', 'length'],
    ['22023', 'a class has to end after it starts', 'length'],
    ['22023', 'a live class cannot be longer than 12 hours', 'length'],
    ['22023', 'America/Nowhere is not a time zone this platform recognises', 'zone'],
    ['22023', 'say why the class is cancelled; learners will read it', 'reason'],
    ['22023', 'that class was already ended or cancelled', 'moved'],
    ['23514', 'that class was cancelled, so there is nothing to attach', 'cancelled'],
    ['23514', 'that class has not finished yet', 'notFinished'],
    ['22023', 'a recording link must be an https address', 'url'],
    ['P0002', 'there is no recording on that class to remove', 'noRecording'],
  ];
  for (const [state, message, code] of cases) {
    assert.deepEqual(liveEditRefusalOf({ state, message }), { ok: false, code }, message);
  }
  for (const state of ['', '08006', '08001']) {
    assert.deepEqual(liveEditRefusalOf({ state, message: 'gateway or lost connection' }), { ok: false, code: 'unsure' });
  }
  assert.deepEqual(liveEditRefusalOf({ state: 'PGRST301', message: 'JWT expired' }), { ok: false, code: 'signedOut' });
  assert.deepEqual(liveEditRefusalOf({ state: '42501', message: 'new unpublished error' }), { ok: false, code: 'notYours' });
  assert.deepEqual(liveEditRefusalOf({ state: 'P0001', message: 'an unrecognised database sentence' }), { ok: false, code: 'refused' });
  assert.deepEqual(liveEditRefusalOf(null), { ok: false, code: 'unsure' });
});

test('route replies accept only a named success or refusal; missing answers are not guessed', () => {
  assert.deepEqual(liveEditOutcomeOf(200, { ok: true, note: 'scheduled' }), { ok: true, note: 'scheduled' });
  assert.deepEqual(liveEditOutcomeOf(200, { ok: true, note: 'cancelled', receipt: { notified: 3 } }), {
    ok: true,
    note: 'cancelled',
    receipt: { notified: 3 },
  });
  assert.deepEqual(liveEditOutcomeOf(200, { ok: true, note: 'removed', receipt: [] }), { ok: true, note: 'removed' });
  // The caller for cancellation/attachment checks its action-specific receipt
  // before displaying completion; the generic parser only names the outcome.
  assert.deepEqual(liveEditOutcomeOf(200, { ok: true, note: 'cancelled' }), { ok: true, note: 'cancelled' });
  assert.deepEqual(liveEditOutcomeOf(400, { ok: false, code: 'moved', message: 'database sentence' }), { ok: false, code: 'moved' });
  for (const [status, body] of [
    [0, null],
    [502, '<html>gateway</html>'],
    [200, { ok: true }],
    [200, { ok: false, note: 'scheduled' }],
    [400, { ok: false, code: 'database-sentence' }],
    [400, { ok: false, code: 'not-a-code', message: 'raw sentence' }],
  ] as const) {
    assert.deepEqual(liveEditOutcomeOf(status, body), { ok: false, code: 'unsure' });
  }
  assert.deepEqual([...LIVE_EDIT_REFUSALS].sort(), [...new Set(LIVE_EDIT_REFUSALS)].sort());
  assert.deepEqual([...LIVE_EDIT_NOTES].sort(), ['attached', 'cancelled', 'removed', 'scheduled']);
  for (const code of LIVE_EDIT_REFUSALS) {
    assert.ok(liveEditStatusOf(code) >= 400 && liveEditStatusOf(code) < 600, code);
  }
});

test('an audience answer is internally consistent before it can enable a cancel button', () => {
  assert.deepEqual(liveAudienceReadOf(200, validAudience()), {
    ok: true,
    audience: {
      title: 'A class',
      status: 'scheduled',
      learners: 12,
      people: 10,
      cap: 200,
      willTell: 10,
      capped: false,
      cancellable: true,
    },
  });
  assert.equal(liveAudienceReadOf(200, validAudience({ people: 250, willTell: 200, capped: true })).ok, true);
  assert.equal(liveAudienceReadOf(200, validAudience({ status: 'ended', cancellable: false })).ok, true);
  assert.deepEqual(liveAudienceReadOf(403, { ok: false, code: 'notYours', message: 'not shown' }), { ok: false, code: 'notYours' });
  assert.deepEqual(liveAudienceReadOf(502, null), { ok: false, code: 'unsure' });
  for (const answer of [
    validAudience({ people: 250, willTell: 199, capped: true }),
    validAudience({ people: 250, willTell: 200, capped: false }),
    validAudience({ people: 0, cap: 0, willTell: 0 }),
    validAudience({ learners: Number.MAX_SAFE_INTEGER + 1 }),
    validAudience({ status: 'unexpected', cancellable: false }),
    validAudience({ status: 'cancelled', cancellable: true }),
    validAudience({ status: 'ended', cancellable: true }),
    { ok: true, audience: { ...validAudience().audience, people: '10' } },
  ]) {
    assert.deepEqual(liveAudienceReadOf(200, answer), { ok: false, code: 'unsure' }, JSON.stringify(answer));
  }
});
