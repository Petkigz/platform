import assert from 'node:assert/strict';
import test from 'node:test';
import type { SupabaseClient } from '@supabase/supabase-js';

import {
  attachLiveClassRecording,
  cancelLiveClass,
  readLiveAudience,
  removeLiveClassRecording,
  scheduleLiveClass,
} from './live-edit-store.ts';

const COURSE = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const SESSION = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const URL = 'https://video.example/watch/private-key';

type Answer = { data: unknown; error: { code?: string | null; message?: string | null } | null } | (() => never);
function database(answer: Answer) {
  const asked: { name: string; args: Record<string, unknown> }[] = [];
  const client = {
    rpc(name: string, args: Record<string, unknown>) {
      asked.push({ name, args });
      if (typeof answer === 'function') return Promise.resolve().then(answer);
      return Promise.resolve(answer);
    },
  } as unknown as SupabaseClient;
  return { client, asked };
}

async function quiet<T>(run: () => Promise<T>): Promise<T> {
  const original = console.error;
  console.error = () => {};
  try {
    return await run();
  } finally {
    console.error = original;
  }
}

const audience = (over: Record<string, unknown> = {}) => ({
  title: 'Tafsir circle',
  status: 'scheduled',
  learners: 12,
  people: 10,
  cap: 200,
  willTell: 10,
  capped: false,
  cancellable: true,
  ...over,
});
const futureSchedule = (over: Record<string, unknown> = {}) => ({
  courseId: COURSE,
  title: 'A class',
  date: '2040-01-01',
  time: '10:00',
  minutes: '60',
  zone: 'UTC',
  description: '',
  ...over,
});

test('scheduling sends a checked wall-clock conversion once and returns only its named outcome', async () => {
  const db = database({ data: { id: SESSION, status: 'scheduled' }, error: null });
  assert.deepEqual(await scheduleLiveClass(db.client, futureSchedule()), { ok: true, note: 'scheduled' });
  assert.deepEqual(db.asked, [{
    name: 'schedule_live_session',
    args: {
      p_course_id: COURSE,
      p_title: 'A class',
      p_starts_at: '2040-01-01T10:00:00.000Z',
      p_ends_at: '2040-01-01T11:00:00.000Z',
      p_timezone: 'UTC',
      p_description: null,
      p_cohort_id: null,
    },
  }]);

  const invalid = database({ data: { id: SESSION, status: 'scheduled' }, error: null });
  assert.deepEqual(await scheduleLiveClass(invalid.client, futureSchedule({ time: '25:00' })), { ok: false, code: 'clock' });
  assert.deepEqual(invalid.asked, [], 'invalid schedule reached the database');
});

test('a schedule refusal is a code, a lost answer is unsure, and a malformed success is not trusted', async () => {
  const refused = database({ data: null, error: { code: '42501', message: 'only the course author may schedule a live class for it' } });
  assert.deepEqual(await scheduleLiveClass(refused.client, futureSchedule()), { ok: false, code: 'notYours' });
  const lost = database(() => { throw new Error('fetch failed'); });
  assert.deepEqual(await quiet(() => scheduleLiveClass(lost.client, futureSchedule())), { ok: false, code: 'unsure' });
  for (const data of [null, {}, { id: 'not-a-uuid', status: 'scheduled' }, { id: SESSION, status: 'live' }]) {
    const unreadable = database({ data, error: null });
    assert.deepEqual(await quiet(() => scheduleLiveClass(unreadable.client, futureSchedule())), { ok: false, code: 'unsure' }, JSON.stringify(data));
  }
});

test('the audience read is checked for its status, cap and every count before it is returned', async () => {
  const db = database({ data: audience(), error: null });
  assert.deepEqual(await readLiveAudience(db.client, { sessionId: SESSION }), { ok: true, audience: audience() });
  assert.deepEqual(db.asked, [{ name: 'live_session_audience', args: { p_session_id: SESSION } }]);

  const invalidInput = database({ data: audience(), error: null });
  assert.deepEqual(await readLiveAudience(invalidInput.client, { sessionId: 'bad' }), { ok: false, code: 'refused' });
  assert.deepEqual(invalidInput.asked, []);

  const refused = database({ data: null, error: { code: 'P0002', message: 'that class does not exist' } });
  assert.deepEqual(await readLiveAudience(refused.client, { sessionId: SESSION }), { ok: false, code: 'gone' });
  for (const data of [
    null,
    { ...audience(), people: 260, willTell: 200, capped: false },
    { ...audience(), people: 260, willTell: 199, capped: true },
    { ...audience(), status: 'ended', cancellable: true },
    { ...audience(), status: 'cancelled', cancellable: true },
    { ...audience(), cap: 0 },
    { ...audience(), learners: '12' },
  ]) {
    const unreadable = database({ data, error: null });
    assert.deepEqual(await quiet(() => readLiveAudience(unreadable.client, { sessionId: SESSION })), { ok: false, code: 'unsure' }, JSON.stringify(data));
  }
});

test('cancellation writes the trimmed reason and checks the row and the bounded receipt', async () => {
  const db = database({ data: { id: SESSION.toUpperCase(), status: 'cancelled', notified: 200, people: 240, capped: true }, error: null });
  assert.deepEqual(await cancelLiveClass(db.client, { sessionId: SESSION, reason: '  power cut  ' }), {
    ok: true,
    note: 'cancelled',
    receipt: { notified: 200, people: 240, capped: true },
  });
  assert.deepEqual(db.asked, [{ name: 'cancel_live_session', args: { p_session_id: SESSION, p_reason: 'power cut' } }]);

  const invalid = database({ data: null, error: null });
  assert.deepEqual(await cancelLiveClass(invalid.client, { sessionId: SESSION, reason: '  ' }), { ok: false, code: 'reason' });
  assert.deepEqual(invalid.asked, [], 'a blank reason reached the database');

  const refused = database({ data: null, error: { code: '22023', message: 'that class was already ended or cancelled' } });
  assert.deepEqual(await cancelLiveClass(refused.client, { sessionId: SESSION, reason: 'power cut' }), { ok: false, code: 'moved' });
  for (const data of [
    null,
    { id: COURSE, status: 'cancelled', notified: 1, people: 1, capped: false },
    { id: SESSION, status: 'scheduled', notified: 1, people: 1, capped: false },
    { id: SESSION, status: 'cancelled', notified: 201, people: 201, capped: true },
    { id: SESSION, status: 'cancelled', notified: 201, people: 240, capped: true },
    { id: SESSION, status: 'cancelled', notified: 2, people: 1, capped: false },
    { id: SESSION, status: 'cancelled', notified: 0, people: 240, capped: false },
  ]) {
    const unreadable = database({ data, error: null });
    assert.deepEqual(await quiet(() => cancelLiveClass(unreadable.client, { sessionId: SESSION, reason: 'power cut' })), { ok: false, code: 'unsure' }, JSON.stringify(data));
  }
});

test('attaching returns only a checked, named receipt and never returns the recording address', async () => {
  const db = database({
    data: {
      sessionId: SESSION,
      availableAt: '2040-01-01T12:00:00.000Z',
      announced: true,
      notified: 200,
      people: 240,
      capped: true,
      replaced: true,
    },
    error: null,
  });
  const result = await attachLiveClassRecording(db.client, { sessionId: SESSION, url: URL, announce: true });
  assert.deepEqual(result, {
    ok: true,
    note: 'attached',
    receipt: { announced: true, notified: 200, people: 240, capped: true, replaced: true },
  });
  assert.equal(JSON.stringify(result).includes(URL), false);
  assert.deepEqual(db.asked, [{ name: 'attach_live_recording', args: { p_session_id: SESSION, p_url: URL, p_announce: true } }]);

  const quietAttach = database({
    data: {
      sessionId: SESSION,
      availableAt: '2040-01-01T12:00:00.000Z',
      announced: false,
      notified: 0,
      people: 0,
      capped: false,
      replaced: false,
    },
    error: null,
  });
  assert.deepEqual(await attachLiveClassRecording(quietAttach.client, { sessionId: SESSION, url: URL, announce: false }), {
    ok: true,
    note: 'attached',
    receipt: { announced: false, notified: 0, people: 0, capped: false, replaced: false },
  });

  const invalid = database({ data: null, error: null });
  assert.deepEqual(await attachLiveClassRecording(invalid.client, { sessionId: SESSION, url: 'http://video.example/x', announce: false }), { ok: false, code: 'url' });
  assert.deepEqual(invalid.asked, [], 'an unsafe URL reached the database');

  const refused = database({ data: null, error: { code: '23514', message: 'that class was cancelled, so there is nothing to attach' } });
  assert.deepEqual(await attachLiveClassRecording(refused.client, { sessionId: SESSION, url: URL, announce: false }), { ok: false, code: 'cancelled' });
  for (const data of [
    null,
    { sessionId: COURSE, availableAt: '2040-01-01T12:00:00Z', announced: false, notified: 0, people: 0, capped: false, replaced: false },
    { sessionId: SESSION, availableAt: 'not-a-date', announced: false, notified: 0, people: 0, capped: false, replaced: false },
    { sessionId: SESSION, availableAt: '2040-01-01T12:00:00Z', announced: true, notified: 201, people: 240, capped: true, replaced: false },
    { sessionId: SESSION, availableAt: '2040-01-01T12:00:00Z', announced: true, notified: 0, people: 240, capped: false, replaced: false },
  ]) {
    const unreadable = database({ data, error: null });
    assert.deepEqual(await quiet(() => attachLiveClassRecording(unreadable.client, { sessionId: SESSION, url: URL, announce: true })), { ok: false, code: 'unsure' }, JSON.stringify(data));
  }
  const quietButCounted = database({
    data: { sessionId: SESSION, availableAt: '2040-01-01T12:00:00Z', announced: false, notified: 0, people: 10, capped: false, replaced: false },
    error: null,
  });
  assert.deepEqual(await quiet(() => attachLiveClassRecording(quietButCounted.client, { sessionId: SESSION, url: URL, announce: false })), { ok: false, code: 'unsure' });
});

test('removing checks its identity and returns no reason or address', async () => {
  const db = database({ data: { removed: true, sessionId: SESSION, reason: 'not used in the browser' }, error: null });
  const result = await removeLiveClassRecording(db.client, { sessionId: SESSION, reason: '  link retired  ' });
  assert.deepEqual(result, { ok: true, note: 'removed' });
  assert.equal(JSON.stringify(result).includes('link retired'), false);
  assert.deepEqual(db.asked, [{ name: 'remove_live_recording', args: { p_session_id: SESSION, p_reason: 'link retired' } }]);

  const invalid = database({ data: { removed: true, sessionId: SESSION }, error: null });
  assert.deepEqual(await removeLiveClassRecording(invalid.client, { sessionId: SESSION, reason: 'x' }), { ok: false, code: 'reason' });
  assert.deepEqual(invalid.asked, []);

  const absent = database({ data: null, error: { code: 'P0002', message: 'there is no recording on that class to remove' } });
  assert.deepEqual(await removeLiveClassRecording(absent.client, { sessionId: SESSION, reason: 'link retired' }), { ok: false, code: 'noRecording' });
  const wrong = database({ data: { removed: true, sessionId: COURSE }, error: null });
  assert.deepEqual(await quiet(() => removeLiveClassRecording(wrong.client, { sessionId: SESSION, reason: 'link retired' })), { ok: false, code: 'unsure' });
});
