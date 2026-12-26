import type { MessageKey } from './i18n/messages/en.ts';
import { plainDigits } from './class-edit.ts';

// ---------------------------------------------------------------------------
// The teacher's live classes for one course (`/teach/[courseId]/live`):
// schedule, cancel after seeing who would be told, attach a teacher-only
// recording, and withdraw one with a reason.
//
// These checks give the page names for what it can refuse itself and for the
// database's named refusals. The database remains the authority; its own words
// are logged on the server and never sent to the page.
// ---------------------------------------------------------------------------

type Row = Record<string, unknown>;
const body = (raw: unknown): Row => (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Row : {});
const length = (value: string) => [...value].length;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const idOf = (value: unknown) => typeof value === 'string' && UUID.test(value) ? value.toLowerCase() : null;
const blank = (value: unknown) => value === undefined || value === null || value === '';

export const LIVE_EDIT_REFUSALS = [
  'signedOut', 'notYours', 'gone', 'title', 'clock', 'starts', 'length', 'zone',
  'description', 'reason', 'moved', 'cancelled', 'notFinished', 'url',
  'noRecording', 'refused', 'unsure',
] as const;
export type LiveEditRefusal = (typeof LIVE_EDIT_REFUSALS)[number];
export type LiveEditFailure = { ok: false; code: LiveEditRefusal };

/** Five answers the teacher's course page already says, rather than copied. */
export const LIVE_EDIT_REFUSAL_KEY: Record<LiveEditRefusal, MessageKey> = {
  signedOut: 'tcrs.eSignedOut',
  notYours: 'tcrs.eNotYours',
  gone: 'tcrs.eGone',
  title: 'tcls.eName',
  clock: 'tliv.eClock',
  starts: 'tcls.eStarts',
  length: 'tliv.eLength',
  zone: 'tliv.eZone',
  description: 'tcls.eAbout',
  reason: 'tliv.eReason',
  moved: 'tcls.eMoved',
  cancelled: 'tliv.eCancelled',
  notFinished: 'tliv.eNotFinished',
  url: 'tliv.eUrl',
  noRecording: 'tliv.eNoRecording',
  refused: 'tcrs.eRefused',
  unsure: 'tcrs.eUnsure',
};

export const LIVE_EDIT_NOTES = ['scheduled', 'cancelled', 'attached', 'removed'] as const;
export type LiveEditNote = (typeof LIVE_EDIT_NOTES)[number];
export type LiveEditDone = { ok: true; note: LiveEditNote; receipt?: Record<string, unknown> };
export type LiveEditOutcome = LiveEditDone | LiveEditFailure;
export type LiveAudience = {
  title: string;
  status: string;
  learners: number;
  people: number;
  cap: number;
  willTell: number;
  capped: boolean;
  cancellable: boolean;
};
export type LiveAudienceRead = { ok: true; audience: LiveAudience } | LiveEditFailure;

type Checked<T> = { ok: true; value: T } | LiveEditFailure;
const refused: LiveEditFailure = { ok: false, code: 'refused' };

export const LIVE_TITLE_MAX = 140;
export const LIVE_DESCRIPTION_MAX = 2000;
export const LIVE_REASON_MAX = 2000;
export const LIVE_LENGTH_MAX_MINUTES = 720;
export const LIVE_RECORDING_URL_MAX = 2048;

/** The wall-clock pieces a schedule form sends, before a UTC instant is made. */
export type NewLiveSession = {
  courseId: string;
  title: string;
  startsAt: string;
  endsAt: string;
  zone: string;
  description: string | null;
};

function validZone(zone: string): boolean {
  if (!zone || zone.length > 100 || /\s/u.test(zone)) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone }).format(0);
    return true;
  } catch {
    return false;
  }
}

function utcWall(year: number, month: number, day: number, hour: number, minute: number): number | null {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hour, minute, 0, 0);
  if (
    date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day || date.getUTCHours() !== hour || date.getUTCMinutes() !== minute
  ) return null;
  return date.getTime();
}

/** Convert an exact local clock reading in an IANA zone to its instant. */
export function wallClockToInstant(dateText: string, timeText: string, zone: string): Date | null {
  const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(dateText);
  const timeParts = /^(\d{2}):(\d{2})$/u.exec(timeText);
  if (!dateParts || !timeParts || !validZone(zone)) return null;
  const year = Number(dateParts[1]);
  const month = Number(dateParts[2]);
  const day = Number(dateParts[3]);
  const hour = Number(timeParts[1]);
  const minute = Number(timeParts[2]);
  const wanted = utcWall(year, month, day, hour, minute);
  if (wanted === null || hour > 23 || minute > 59) return null;

  const formatter = new Intl.DateTimeFormat('en-CA-u-ca-gregory-nu-latn', {
    timeZone: zone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const partsAt = (instant: number) => Object.fromEntries(
    formatter.formatToParts(new Date(instant)).map((part) => [part.type, part.value]),
  );
  const offsets = new Set<number>();
  // Sample either side of a clock change. A normal wall time has one offset;
  // a skipped time has no match, and a repeated time has two. Both ambiguous
  // cases are refused rather than silently choosing an hour for the teacher.
  for (let hours = -36; hours <= 36; hours += 3) {
    const sample = wanted + hours * 60 * 60_000;
    const parts = partsAt(sample);
    const local = utcWall(
      Number(parts.year), Number(parts.month), Number(parts.day),
      Number(parts.hour) % 24, Number(parts.minute),
    );
    if (local !== null) offsets.add(local - sample);
  }

  const matches = new Set<number>();
  for (const offset of offsets) {
    const candidate = wanted - offset;
    const parts = partsAt(candidate);
    const local = utcWall(
      Number(parts.year), Number(parts.month), Number(parts.day),
      Number(parts.hour) % 24, Number(parts.minute),
    );
    if (local === wanted) matches.add(candidate);
  }
  return matches.size === 1 ? new Date([...matches][0] ?? Number.NaN) : null;
}

/** A schedule, checked before a request and again on the server. */
export function checkLiveSchedule(raw: unknown, now: Date = new Date()): Checked<NewLiveSession> {
  const row = body(raw);
  const courseId = idOf(row.courseId);
  if (!courseId) return refused;
  if (!blank(row.description) && typeof row.description !== 'string') return refused;

  const title = typeof row.title === 'string' ? row.title.trim() : '';
  if (!title || length(title) > LIVE_TITLE_MAX) return { ok: false, code: 'title' };
  const description = typeof row.description === 'string' ? row.description.trim() : '';
  if (length(description) > LIVE_DESCRIPTION_MAX) return { ok: false, code: 'description' };

  const zone = typeof row.zone === 'string' ? row.zone.trim() : '';
  if (!validZone(zone)) return { ok: false, code: 'zone' };

  const date = typeof row.date === 'string' ? row.date : '';
  const time = typeof row.time === 'string' ? row.time : '';
  const starts = wallClockToInstant(date, time, zone);
  if (!starts) return { ok: false, code: 'clock' };
  if (starts.getTime() <= now.getTime()) return { ok: false, code: 'starts' };

  const rawMinutes = typeof row.minutes === 'string' ? plainDigits(row.minutes.trim()) : '';
  const minutes = typeof row.minutes === 'number' ? row.minutes : /^\d{1,4}$/u.test(rawMinutes) ? Number(rawMinutes) : Number.NaN;
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > LIVE_LENGTH_MAX_MINUTES) {
    return { ok: false, code: 'length' };
  }

  return {
    ok: true,
    value: {
      courseId,
      title,
      startsAt: starts.toISOString(),
      endsAt: new Date(starts.getTime() + minutes * 60_000).toISOString(),
      zone,
      description: description || null,
    },
  };
}

export function checkLiveAudience(raw: unknown): Checked<{ sessionId: string }> {
  const sessionId = idOf(body(raw).sessionId);
  return sessionId ? { ok: true, value: { sessionId } } : refused;
}

export function checkLiveCancellation(raw: unknown): Checked<{ sessionId: string; reason: string }> {
  const row = body(raw);
  const sessionId = idOf(row.sessionId);
  if (!sessionId || (row.reason !== undefined && typeof row.reason !== 'string')) return refused;
  const reason = typeof row.reason === 'string' ? row.reason.trim() : '';
  if (length(reason) < 3 || length(reason) > LIVE_REASON_MAX) return { ok: false, code: 'reason' };
  return { ok: true, value: { sessionId, reason } };
}

export function checkLiveRecording(raw: unknown): Checked<{ sessionId: string; url: string; announce: boolean }> {
  const row = body(raw);
  const sessionId = idOf(row.sessionId);
  if (!sessionId || typeof row.announce !== 'boolean' || typeof row.url !== 'string') return refused;
  const url = row.url.trim();
  if (!/^https:\/\/[^\s]+$/u.test(url) || url.length > LIVE_RECORDING_URL_MAX) return { ok: false, code: 'url' };
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password) return { ok: false, code: 'url' };
  } catch {
    return { ok: false, code: 'url' };
  }
  return { ok: true, value: { sessionId, url, announce: row.announce } };
}

export function checkLiveRecordingRemoval(raw: unknown): Checked<{ sessionId: string; reason: string }> {
  const row = body(raw);
  const sessionId = idOf(row.sessionId);
  if (!sessionId || (row.reason !== undefined && typeof row.reason !== 'string')) return refused;
  const reason = typeof row.reason === 'string' ? row.reason.trim() : '';
  if (length(reason) < 3 || length(reason) > LIVE_REASON_MAX) return { ok: false, code: 'reason' };
  return { ok: true, value: { sessionId, reason } };
}

/** What each live RPC raised, by name. The database's own sentence never leaves the server. */
export function liveEditRefusalOf(error: { message?: string | null; state?: string | null } | null | undefined): LiveEditFailure {
  const state = String(error?.state ?? '');
  if (state === '' || state.startsWith('08')) return { ok: false, code: 'unsure' };
  if (/^PGRST30\d$/u.test(state)) return { ok: false, code: 'signedOut' };
  const said = String(error?.message ?? '');
  const is = (pattern: RegExp) => pattern.test(said);

  if (is(/^sign in to (?:schedule|read|cancel|attach|remove) a class$/u) || is(/^sign in to (?:attach|remove) a recording$/u)) {
    return { ok: false, code: 'signedOut' };
  }
  if (is(/^only the course author may schedule a live class for it$/u)) return { ok: false, code: 'notYours' };
  if (is(/^only the teacher hosting a class may (?:see who is expected|cancel it|attach its recording|remove its recording)$/u)) {
    return { ok: false, code: 'notYours' };
  }
  if (is(/^that class does not exist$/u)) return { ok: false, code: 'gone' };
  if (is(/^a class has to end after it starts$/u)) return { ok: false, code: 'length' };
  if (is(/^a live class cannot be longer than 12 hours$/u)) return { ok: false, code: 'length' };
  if (is(/^.{1,100} is not a time zone this platform recognises$/u)) return { ok: false, code: 'zone' };
  if (is(/^that cohort is not part of this course$/u)) return { ok: false, code: 'refused' };
  if (is(/^say why the class is cancelled; learners will read it$/u) || is(/^say why the recording is being removed$/u)) {
    return { ok: false, code: 'reason' };
  }
  if (is(/^that class was already ended or cancelled$/u)) return { ok: false, code: 'moved' };
  if (is(/^that class was cancelled, so there is nothing to attach$/u)) return { ok: false, code: 'cancelled' };
  if (is(/^that class has not finished yet$/u)) return { ok: false, code: 'notFinished' };
  if (is(/^a recording link is required$/u) || is(/^a recording link must be an https address$/u) || is(/^that link is too long to be a recording address$/u)) {
    return { ok: false, code: 'url' };
  }
  if (is(/^there is no recording on that class to remove$/u)) return { ok: false, code: 'noRecording' };

  if (state === '23514' && is(/"live_sessions_title_check"/u)) return { ok: false, code: 'title' };
  if (state === '23514' && is(/"live_sessions_description_check"/u)) return { ok: false, code: 'description' };
  if (state === '23514' && is(/"ls_window"/u)) return { ok: false, code: 'length' };
  if (state === '23503' || state === 'P0002') return { ok: false, code: 'gone' };
  if (state === '42501') return { ok: false, code: 'notYours' };
  return { ok: false, code: 'refused' };
}

/** What a route reply says. Anything without a named answer is unknown, not a refusal. */
export function liveEditOutcomeOf(status: number, raw: unknown): LiveEditOutcome {
  const reply = body(raw);
  if (status >= 200 && status < 300) {
    const note = LIVE_EDIT_NOTES.find((name) => name === reply.note);
    if (reply.ok !== true || !note) return { ok: false, code: 'unsure' };
    return { ok: true, note, ...(reply.receipt && typeof reply.receipt === 'object' && !Array.isArray(reply.receipt) ? { receipt: reply.receipt as Record<string, unknown> } : {}) };
  }
  const code = LIVE_EDIT_REFUSALS.find((name) => name === reply.code);
  if (!code || reply.ok !== false) return { ok: false, code: 'unsure' };
  return { ok: false, code };
}

/** Validate the audience response without letting an incomplete answer enable cancellation. */
export function liveAudienceReadOf(status: number, raw: unknown): LiveAudienceRead {
  const reply = body(raw);
  const audience = body(reply.audience);
  if (status < 200 || status >= 300) {
    const code = LIVE_EDIT_REFUSALS.find((name) => name === reply.code);
    return reply.ok === false && code ? { ok: false, code } : { ok: false, code: 'unsure' };
  }
  const numbers = ['learners', 'people', 'cap', 'willTell'] as const;
  if (reply.ok !== true || numbers.some((key) => !Number.isSafeInteger(audience[key]) || Number(audience[key]) < 0)) {
    return { ok: false, code: 'unsure' };
  }
  if (typeof audience.cancellable !== 'boolean' || typeof audience.capped !== 'boolean') return { ok: false, code: 'unsure' };
  const people = Number(audience.people);
  const cap = Number(audience.cap);
  const willTell = Number(audience.willTell);
  if (cap < 1 || willTell !== Math.min(people, cap) || audience.capped !== (people > cap)) return { ok: false, code: 'unsure' };
  if (!['scheduled', 'live', 'ended', 'cancelled'].includes(String(audience.status))) return { ok: false, code: 'unsure' };
  if (audience.cancellable !== ['scheduled', 'live'].includes(String(audience.status))) return { ok: false, code: 'unsure' };
  return {
    ok: true,
    audience: {
      title: typeof audience.title === 'string' ? audience.title : '',
      status: typeof audience.status === 'string' ? audience.status : '',
      learners: Number(audience.learners),
      people: Number(audience.people),
      cap: Number(audience.cap),
      willTell: Number(audience.willTell),
      capped: audience.capped,
      cancellable: audience.cancellable,
    },
  };
}

export function liveEditStatusOf(code: LiveEditRefusal): number {
  if (code === 'signedOut') return 401;
  if (code === 'notYours') return 403;
  if (code === 'gone') return 404;
  if (['moved', 'cancelled', 'notFinished', 'noRecording'].includes(code)) return 409;
  if (code === 'unsure') return 502;
  if (code === 'refused') return 400;
  return 422;
}
