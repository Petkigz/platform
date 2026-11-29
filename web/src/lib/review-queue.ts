import type { MessageKey } from './i18n/messages/en.ts';
import type { ModerationState } from './reviews.ts';

/**
 * The staff queue of learner reviews, `/admin/course-reviews`: what a
 * decision must carry, what a refusal is called, and the one check the route
 * makes before it asks the database.
 *
 * **A refusal travels by name** since 2026-11-29, because the page says it in
 * the reader's language. The database's sentence is read here to choose the
 * name and is never sent on.
 *
 * Nothing here asks the database anything, and nothing but types is taken
 * from elsewhere: the form in the browser reads this file, and what it does
 * not need should not travel with it. `decideHeldReview()` is in
 * `reviews.ts`.
 *
 * **A decision says what was read.** A learner may change a review while it
 * waits: the row stays `pending` and keeps its place in the queue. Until
 * 2026-11-29 a member of staff who had the page open read one text, pressed
 * Publish, and published another that nobody had read. And two members of
 * staff with the same page open could decide one review twice, the second
 * silently undoing the first, its reason with it. A decision now carries the
 * row's `updated_at` as the page read it, and `decideHeldReview()` looks at
 * the row again first: a different clock is a refusal, `edited` while the
 * review still waits and `decided` once it does not.
 *
 * That look and the decision were two statements, not one, and between them
 * the same thing could still happen. Migration `20261281169000` closes it:
 * `moderate_course_review()` takes the clock and compares it under the row's
 * lock, and says `course_review:edited` or `course_review:decided`.
 * `decideHeldReview()` asks that way first. **Until that migration is on the
 * database being asked**, the request server answers that it has no such
 * function (`PGRST202`), and the look and the decision are made as before,
 * with a line in the log (`OLD_DATABASE_NOTE`). Once it is there, the look
 * and this paragraph's second half can go.
 */

/** The request server's name for "no function takes those arguments". */
export const NO_SUCH_FUNCTION = 'PGRST202';
/** What the log says when a write fell back to looking first: the database does not compare what was read yet. */
export const OLD_DATABASE_NOTE = 'migration 20261281169000 is not on this database: looked first and then wrote, two statements';

export const QUEUE_REFUSALS = [
  'signedOut', 'notYours', 'reason', 'long', 'gone', 'decided', 'edited', 'refused', 'unsure',
] as const;
export type QueueRefusal = (typeof QUEUE_REFUSALS)[number];

export const QUEUE_REFUSAL_KEY: Record<QueueRefusal, MessageKey> = {
  signedOut: 'crq.eSignedOut',
  notYours: 'crq.eNotYours',
  reason: 'crq.eReason',
  long: 'crq.eLong',
  gone: 'crq.eGone',
  decided: 'crq.eDecided',
  edited: 'crq.eEdited',
  refused: 'crq.eRefused',
  unsure: 'crq.eUnsure',
};

/**
 * The longest reason. The database sets none; this is the route's, and the
 * field's. It is `REVIEW_BODY_MAX`, written out so that this file takes no
 * code from `reviews.ts`; a test holds the two together.
 */
export const QUEUE_REASON_MAX = 2000;

/** How many held reviews the page shows; it asks for one more to know whether there are others. */
export const QUEUE_SHOWN = 50;

export type QueueFailure = { ok: false; code: QueueRefusal; max?: number };
export type QueueDecision = { reviewId: string; state: ModerationState; note: string; read: string };
export type QueueCheck = { ok: true; value: QueueDecision } | QueueFailure;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

/** The HTTP status that goes with a name. */
export function queueStatusOf(code: QueueRefusal): number {
  if (code === 'signedOut') return 401;
  if (code === 'notYours') return 403;
  if (code === 'gone') return 404;
  if (code === 'decided' || code === 'edited') return 409;
  if (code === 'unsure') return 502;
  return 422;
}

/**
 * What was sent, checked before anybody is asked anything. A reason is
 * trimmed; publishing needs none and may carry one (it is kept with the
 * decision and the learner is not shown it).
 */
export function checkModeration(raw: unknown): QueueCheck {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  if (typeof body.reviewId !== 'string' || !UUID.test(body.reviewId)) return { ok: false, code: 'refused' };
  if (body.state !== 'visible' && body.state !== 'withdrawn') return { ok: false, code: 'refused' };
  if (typeof body.read !== 'string' || body.read.length === 0 || body.read.length > 64) return { ok: false, code: 'refused' };
  if (body.note !== undefined && body.note !== null && typeof body.note !== 'string') return { ok: false, code: 'refused' };
  const note = typeof body.note === 'string' ? body.note.trim() : '';
  if (note.length > QUEUE_REASON_MAX) return { ok: false, code: 'long', max: QUEUE_REASON_MAX };
  if (body.state === 'withdrawn' && note.length === 0) return { ok: false, code: 'reason' };
  return { ok: true, value: { reviewId: body.reviewId, state: body.state, note, read: body.read } };
}

/**
 * What the database said, as a name. The sentences are those of
 * `moderate_course_review()` as `20261281169000` wrote it (four of them as
 * `20261128000100_course_reviews.sql` did); a test reads both files and
 * fails if one of these patterns no longer matches anything there.
 */
export function queueRefusalOf(error: { message?: string | null; state?: string | null } | null | undefined): QueueFailure {
  const state = String(error?.state ?? '');
  // No state, or a connection that failed: not an answer from the database at all.
  if (state === '' || state.startsWith('08')) return { ok: false, code: 'unsure' };
  // PostgREST's own refusals of a session: the token ran out or was not read.
  if (/^PGRST30\d$/u.test(state)) return { ok: false, code: 'signedOut' };
  const text = String(error?.message ?? '');
  // 20261281169000: what was read is not what is there.
  if (text === 'course_review:edited') return { ok: false, code: 'edited' };
  if (text === 'course_review:decided') return { ok: false, code: 'decided' };
  if (/^only staff may moderate a review$/u.test(text) || state === '42501') return { ok: false, code: 'notYours' };
  if (/^review not found$/u.test(text) || state === 'P0002') return { ok: false, code: 'gone' };
  if (/^withdrawing a review needs a written reason$/u.test(text)) return { ok: false, code: 'reason' };
  return { ok: false, code: 'refused' };
}

/**
 * What the form makes of a reply. Done is a 2xx that says `ok: true`. A
 * refusal is a name this file knows. Anything else (a gateway's page, a
 * reply with no name, a 2xx that does not say it was done) is `unsure`:
 * nobody can tell the reader whether the review was published.
 */
export function queueOutcomeOf(status: number, json: unknown): { ok: true } | { ok: false; code: QueueRefusal } {
  const reply = (json && typeof json === 'object' ? json : {}) as { ok?: unknown; code?: unknown };
  if (status >= 200 && status < 300) {
    return reply.ok === true ? { ok: true } : { ok: false, code: 'unsure' };
  }
  const code = QUEUE_REFUSALS.find((name) => name === reply.code);
  if (!code || reply.ok !== false) return { ok: false, code: 'unsure' };
  return { ok: false, code };
}

/** A rating as five glyphs: filled for what was given. Anything that is not 1 to 5 is no glyphs. */
export function starsOf(rating: number): string {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return '';
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

/** The words the form is handed, already in the reader's language. */
export type QueueWords = {
  reasonLabel: string;
  reasonHint: string;
  publish: string;
  withdraw: string;
  working: string;
  published: string;
  withdrawn: string;
  refusals: Record<QueueRefusal, string>;
};
