import type { MessageKey } from './i18n/messages/en.ts';

/**
 * Giving a course version to a reviewer (`/admin/reviews`): what a request
 * must carry, what a refusal is called, and what the form makes of a reply.
 *
 * **A refusal travels by name** since 2026-11-29, because the page says it in
 * the reader's language. Until then the route sent the database's own
 * sentence to the browser and the form printed it: English, with two
 * identifiers in it ("reviewer 0ca3… holds no active scholarly authorisation
 * for subject 7f1e…"), and for a reply nobody could read, "Could not assign
 * that reviewer", which is a refusal said about something that may have
 * happened. The database's sentence is read here to choose the name and is
 * never sent on.
 *
 * The row is written by an insert, so the sentences are those of the trigger
 * `validate_review_assignment()` as `20261281167000` wrote it, and of the
 * table itself: its policy, its two foreign keys and the index that keeps one
 * live review to a reviewer, a version and a kind. Three of the trigger's
 * refusals carry SQLSTATE 42501, which is also what the policy answers, so
 * the words are read before the state is.
 *
 * Nothing here asks the database anything, and nothing but types is taken
 * from elsewhere: the form in the browser reads this file. `assignReviewer()`
 * is in `review.ts`.
 */

export const ASSIGN_REFUSALS = [
  'signedOut', 'notYours', 'choose', 'author', 'notActive', 'notAuthorised', 'conflict', 'already', 'gone', 'refused', 'unsure',
] as const;
export type AssignRefusal = (typeof ASSIGN_REFUSALS)[number];

export const ASSIGN_REFUSAL_KEY: Record<AssignRefusal, MessageKey> = {
  signedOut: 'rasg.eSignedOut',
  notYours: 'rasg.eNotYours',
  choose: 'rasg.eChoose',
  author: 'rasg.eAuthor',
  notActive: 'rasg.eNotActive',
  notAuthorised: 'rasg.eNotAuthorised',
  conflict: 'rasg.eConflict',
  already: 'rasg.eAlready',
  gone: 'rasg.eGone',
  refused: 'rasg.eRefused',
  unsure: 'rasg.eUnsure',
};

export const ASSIGN_SCOPES = ['scholarly', 'technical'] as const;
export type AssignScope = (typeof ASSIGN_SCOPES)[number];

export const ASSIGN_SCOPE_KEY: Record<AssignScope, MessageKey> = {
  scholarly: 'rasg.scopeScholarly',
  technical: 'rasg.scopeTechnical',
};

/** The states in which a review is somebody's to do: the ones the index keeps to one. */
export const OPEN_ASSIGNMENT_STATUSES = ['offered', 'accepted', 'in_progress'] as const;

export type AssignFailure = { ok: false; code: AssignRefusal };
export type AssignRequest = { versionId: string; reviewerProfileId: string; scope: AssignScope };
export type AssignCheck = { ok: true; value: AssignRequest } | AssignFailure;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

/** The HTTP status that goes with a name. */
export function assignStatusOf(code: AssignRefusal): number {
  if (code === 'signedOut') return 401;
  if (code === 'notYours') return 403;
  if (code === 'gone') return 404;
  if (code === 'already') return 409;
  if (code === 'unsure') return 502;
  return 422;
}

/**
 * What was sent, checked before anybody is asked anything.
 *
 * The kind of review must be one of the two and must be said. Until
 * 2026-11-29 a request that named neither, or named a third, was taken to
 * mean a scholarly review: a member of staff who asked for a technical check
 * through a form that had lost the field would have given the reviewer the
 * approval a course is published on.
 */
export function checkAssignment(raw: unknown): AssignCheck {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  if (typeof body.versionId !== 'string' || !UUID.test(body.versionId)) return { ok: false, code: 'refused' };
  // No reviewer chosen is something a person can put right; anything else in that field is not.
  if (body.reviewerProfileId === undefined || body.reviewerProfileId === null || body.reviewerProfileId === '') return { ok: false, code: 'choose' };
  if (typeof body.reviewerProfileId !== 'string' || !UUID.test(body.reviewerProfileId)) return { ok: false, code: 'refused' };
  const scope = ASSIGN_SCOPES.find((name) => name === body.scope);
  if (!scope) return { ok: false, code: 'refused' };
  return { ok: true, value: { versionId: body.versionId.toLowerCase(), reviewerProfileId: body.reviewerProfileId.toLowerCase(), scope } };
}

/**
 * What the database said to the insert, as a name. A test reads the
 * migrations and fails if one of these patterns no longer matches anything
 * the trigger raises, or if the trigger raises something none of them reads.
 */
export function assignRefusalOf(error: { message?: string | null; state?: string | null } | null | undefined): AssignFailure {
  const state = String(error?.state ?? '');
  // No state, or a connection that failed: not an answer from the database at all.
  if (state === '' || state.startsWith('08')) return { ok: false, code: 'unsure' };
  // PostgREST's own refusals of a session: the token ran out or was not read.
  if (/^PGRST30\d$/u.test(state)) return { ok: false, code: 'signedOut' };
  const text = String(error?.message ?? '');
  // The trigger, in the order it asks.
  if (/may not be assigned as its scholarly reviewer$/u.test(text)) return { ok: false, code: 'author' };
  if (/ is not an active reviewer \(the register holds them as /u.test(text)) return { ok: false, code: 'notActive' };
  if (/ holds no active (?:technical|scholarly) authorisation for subject /u.test(text)) return { ok: false, code: 'notAuthorised' };
  if (/ has an unresolved conflict declaration against course version /u.test(text)) return { ok: false, code: 'conflict' };
  // The table. One live review to a reviewer, a version and a kind.
  if (state === '23505') return /cra_one_live_per_reviewer/u.test(text) ? { ok: false, code: 'already' } : { ok: false, code: 'refused' };
  // A version or a reviewer that is not there. Who assigned it is the caller, whose own profile is not in question.
  if (state === '23503') {
    return /content_review_assignments_(?:course_version_id|reviewer_profile_id)_fkey/u.test(text) ? { ok: false, code: 'gone' } : { ok: false, code: 'refused' };
  }
  // The policy `cra_write`, or a grant: the caller is not staff.
  if (state === '42501') return { ok: false, code: 'notYours' };
  return { ok: false, code: 'refused' };
}

/**
 * What the form makes of a reply. Done is a 2xx that says `ok: true`. A
 * refusal is a name this file knows. Anything else (a gateway's page, a
 * reply with no name, a 2xx that does not say it was done) is `unsure`:
 * nobody can tell the reader whether the review was assigned.
 */
export function assignOutcomeOf(status: number, json: unknown): { ok: true } | AssignFailure {
  const reply = (json && typeof json === 'object' ? json : {}) as { ok?: unknown; code?: unknown };
  if (status >= 200 && status < 300) {
    return reply.ok === true ? { ok: true } : { ok: false, code: 'unsure' };
  }
  const code = ASSIGN_REFUSALS.find((name) => name === reply.code);
  if (!code || reply.ok !== false) return { ok: false, code: 'unsure' };
  return { ok: false, code };
}

/** A reviewer the form may offer: an id and a name somebody typed, or none. */
export type AssignableReviewer = { reviewerProfileId: string; displayName: string | null };

/** The words the form is handed, already in the reader's language. */
export type AssignWords = {
  assign: string;
  reviewer: string;
  unnamed: string;
  scope: string;
  scopes: Record<AssignScope, string>;
  submit: string;
  working: string;
  done: string;
  refusals: Record<AssignRefusal, string>;
};
