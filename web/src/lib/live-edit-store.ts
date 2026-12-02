import type { SupabaseClient } from '@supabase/supabase-js';

import {
  checkLiveAudience,
  checkLiveCancellation,
  checkLiveRecording,
  checkLiveRecordingRemoval,
  checkLiveSchedule,
  liveEditRefusalOf,
  type LiveAudienceRead,
  type LiveEditFailure,
  type LiveEditOutcome,
} from './live-edit.ts';

type Failed = { code?: string | null; message?: string | null };
type RpcReply = { data: unknown; error: Failed | null };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

/** A request that never reached PostgREST: it has no state to map to a refusal. */
const unanswered = () => ({ data: null, error: { code: '', message: 'the request could not be made' } as Failed });

function refusedBy(what: string, error: Failed): LiveEditFailure {
  const failure = liveEditRefusalOf({ message: error.message, state: error.code });
  if (failure.code === 'refused' || failure.code === 'unsure') {
    console.error(`teach live: ${what} was ${failure.code}: ${error.message}`);
  }
  return failure;
}

function unsure(what: string): LiveEditFailure {
  console.error(`teach live: ${what} was sent and the answer did not say what was done`);
  return { ok: false, code: 'unsure' };
}

const object = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
const count = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) >= 0;

/** The live room's schedule, in the zone the teacher typed. */
export async function scheduleLiveClass(supabase: SupabaseClient, raw: unknown): Promise<LiveEditOutcome> {
  const checked = checkLiveSchedule(raw);
  if (!checked.ok) return checked;
  const { value } = checked;
  const what = 'scheduling a class';
  const { data, error } = await supabase.rpc('schedule_live_session', {
    p_course_id: value.courseId,
    p_title: value.title,
    p_starts_at: value.startsAt,
    p_ends_at: value.endsAt,
    p_timezone: value.zone,
    p_description: value.description,
    p_cohort_id: null,
  }).then((reply) => reply as RpcReply, unanswered);
  if (error) return refusedBy(what, error);
  const row = object(data);
  if (!row || typeof row.id !== 'string' || !UUID.test(row.id) || row.status !== 'scheduled') return unsure(what);
  return { ok: true, note: 'scheduled' };
}

/** Read whom cancellation would reach before the page shows a confirm button. */
export async function readLiveAudience(supabase: SupabaseClient, raw: unknown): Promise<LiveAudienceRead> {
  const checked = checkLiveAudience(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('live_session_audience', {
    p_session_id: checked.value.sessionId,
  }).then((reply) => reply as RpcReply, unanswered);
  if (error) return refusedBy('reading who would be told', error);
  const row = object(data);
  const numbers = ['learners', 'people', 'cap', 'willTell'] as const;
  if (!row || numbers.some((key) => !count(row[key])) || typeof row.cancellable !== 'boolean' || typeof row.capped !== 'boolean') {
    return unsure('reading who would be told');
  }
  const people = Number(row.people);
  const cap = Number(row.cap);
  const willTell = Number(row.willTell);
  if (cap < 1 || willTell !== Math.min(people, cap) || row.capped !== (people > cap)) {
    return unsure('reading who would be told');
  }
  if (!['scheduled', 'live', 'ended', 'cancelled'].includes(String(row.status))) {
    return unsure('reading who would be told');
  }
  if (row.cancellable !== ['scheduled', 'live'].includes(String(row.status))) {
    return unsure('reading who would be told');
  }
  return {
    ok: true,
    audience: {
      title: typeof row.title === 'string' ? row.title : '',
      status: typeof row.status === 'string' ? row.status : '',
      learners: Number(row.learners),
      people: Number(row.people),
      cap: Number(row.cap),
      willTell: Number(row.willTell),
      capped: row.capped,
      cancellable: row.cancellable,
    },
  };
}

/** Cancel a class, whose database function also sends the bounded notices. */
export async function cancelLiveClass(supabase: SupabaseClient, raw: unknown): Promise<LiveEditOutcome> {
  const checked = checkLiveCancellation(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('cancel_live_session', {
    p_session_id: checked.value.sessionId,
    p_reason: checked.value.reason,
  }).then((reply) => reply as RpcReply, unanswered);
  if (error) return refusedBy('cancelling a class', error);
  const row = object(data);
  if (
    !row || typeof row.id !== 'string' || row.id.toLowerCase() !== checked.value.sessionId || row.status !== 'cancelled' ||
    !count(row.notified) || !count(row.people) || row.notified > Math.min(Number(row.people), 200) ||
    typeof row.capped !== 'boolean' || row.capped !== (Number(row.people) > 200)
  ) {
    return unsure('cancelling a class');
  }
  return {
    ok: true,
    note: 'cancelled',
    receipt: { notified: row.notified, people: row.people, capped: row.capped },
  };
}

/** Attach a teacher-made recording. The address stays in the database. */
export async function attachLiveClassRecording(supabase: SupabaseClient, raw: unknown): Promise<LiveEditOutcome> {
  const checked = checkLiveRecording(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('attach_live_recording', {
    p_session_id: checked.value.sessionId,
    p_url: checked.value.url,
    p_announce: checked.value.announce,
  }).then((reply) => reply as RpcReply, unanswered);
  if (error) return refusedBy('attaching a recording', error);
  const row = object(data);
  if (
    !row || typeof row.sessionId !== 'string' || row.sessionId.toLowerCase() !== checked.value.sessionId ||
    !Number.isFinite(new Date(String(row.availableAt)).getTime()) ||
    row.announced !== checked.value.announce || !count(row.notified) || !count(row.people) ||
    row.notified > Math.min(Number(row.people), 200) || typeof row.capped !== 'boolean' || typeof row.replaced !== 'boolean' ||
    row.capped !== (Number(row.people) > 200) ||
    (!row.announced && (row.notified !== 0 || row.people !== 0 || row.capped))
  ) return unsure('attaching a recording');
  return {
    ok: true,
    note: 'attached',
    receipt: {
      announced: row.announced,
      notified: row.notified,
      people: row.people,
      capped: row.capped,
      replaced: row.replaced,
    },
  };
}

/** Withdraw a recording with a reason; the database keeps its audit row. */
export async function removeLiveClassRecording(supabase: SupabaseClient, raw: unknown): Promise<LiveEditOutcome> {
  const checked = checkLiveRecordingRemoval(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('remove_live_recording', {
    p_session_id: checked.value.sessionId,
    p_reason: checked.value.reason,
  }).then((reply) => reply as RpcReply, unanswered);
  if (error) return refusedBy('removing a recording', error);
  const row = object(data);
  if (
    row?.removed !== true || typeof row.sessionId !== 'string' ||
    !UUID.test(row.sessionId) || row.sessionId.toLowerCase() !== checked.value.sessionId
  ) return unsure('removing a recording');
  return { ok: true, note: 'removed' };
}
