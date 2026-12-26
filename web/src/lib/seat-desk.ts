/**
 * What an institution's administrator is answered with at the desk on
 * `/institution/seats`, as names: making codes, and withdrawing one.
 *
 * `/api/institution` used to answer these two with an English sentence, some
 * of them the database's own, and the desk printed whatever arrived above
 * every order. Now it answers `{ ok: false, code }` with that name's own
 * status, and the page has a sentence for each name in the reader's
 * language: the arrangement the administrator's cards on `/institution` have
 * (`institution-admin.ts`).
 *
 * **Not knowing is its own answer, and here it costs something.** The codes
 * are made by the route, and only a fingerprint of each reaches the
 * database. If the database kept them and the answer was lost on the way
 * back, the school holds codes nobody was shown and nobody can show: they
 * count against the order, and the only thing left to do with them is
 * withdraw them. So a reply that cannot be trusted is never called a
 * failure, and the desk says to look at the list before trying again.
 *
 * Kept free of queries and of the catalogue, so the desk in the browser can
 * import it.
 */
import { readDigits } from './revenue-share.ts';
import { SEAT_CODE_ALPHABET, SEAT_CODE_LENGTH } from './seats.ts';

export const SEAT_OUTCOMES = [
  'not_signed_in',
  'not_an_admin',
  'closed',
  'order_not_found',
  'code_not_found',
  'not_enough',
  'count',
  'reason',
  'refused',
  'unconfirmed',
] as const;
export type SeatOutcome = (typeof SEAT_OUTCOMES)[number];

export function seatStatusOf(reason: SeatOutcome): number {
  switch (reason) {
    case 'not_signed_in': return 401;
    case 'not_an_admin': return 403;
    case 'order_not_found':
    case 'code_not_found': return 404;
    case 'closed':
    case 'not_enough': return 409;
    case 'count':
    case 'reason': return 422;
    case 'refused': return 500;
    case 'unconfirmed': return 502;
  }
}

/**
 * What `issue_institution_seat_codes()` and `void_institution_seat_code()`
 * raise on purpose, and the name for each.
 *
 * Two more are raised and have no name here: `institution:no_codes` and
 * `institution:bad_code` say the route sent something that is not a list of
 * fingerprints, which no administrator can put right. They are `refused`.
 */
const RAISED: Readonly<Record<string, SeatOutcome>> = {
  'institution:not_signed_in': 'not_signed_in',
  'institution:not_an_admin': 'not_an_admin',
  'institution:seats_closed': 'closed',
  'institution:order_not_found': 'order_not_found',
  'institution:code_not_found': 'code_not_found',
  'institution:not_enough_seats': 'not_enough',
  'institution:codes_out_of_range': 'count',
  'institution:reason_required': 'reason',
};

type DatabaseError = { code?: string | null; message?: string | null };

/**
 * The reason behind a database error from one of the two writes.
 *
 * A five-character SQLSTATE outside class 08 is the database's answer, and
 * whatever was being written was rolled back with it: every code of a batch
 * or none. Anything else is not an answer, and the write may have happened.
 *
 * Two codes with one fingerprint (a unique index refusing the row, one
 * chance in 31^10 for each pair) is `refused`: the whole batch was rolled
 * back, and making it again makes different codes.
 */
export function seatReasonOf(error: DatabaseError): SeatOutcome {
  const state = error.code ?? '';
  if (!/^[0-9A-Z]{5}$/u.test(state) || state.startsWith('08')) return 'unconfirmed';
  const said = (error.message ?? '').trim();
  return Object.hasOwn(RAISED, said) ? RAISED[said]! : 'refused';
}

/**
 * What the desk says about a reply that was not a success: a reason it
 * knows, arriving with that reason's own status, or `unconfirmed`.
 */
export function seatOutcomeOf(status: number, reason: unknown): SeatOutcome {
  const known = typeof reason === 'string' && (SEAT_OUTCOMES as readonly string[]).includes(reason);
  if (!known || seatStatusOf(reason as SeatOutcome) !== status) return 'unconfirmed';
  return reason as SeatOutcome;
}

/** The English the route sends beside each reason, for a caller with no words of its own. */
export const SEAT_ENGLISH: Record<SeatOutcome, string> = {
  not_signed_in: 'Sign in first.',
  not_an_admin: 'Only an administrator of this institution can do that. Nothing was changed.',
  closed: 'Codes from schools are switched off at the moment. Nothing was changed.',
  order_not_found: 'That order could not be found. No code was made.',
  code_not_found: 'That code could not be found. Nothing was changed.',
  not_enough: 'This order does not have that many codes left to make. No code was made.',
  count: 'Make between 1 and 200 codes at a time.',
  reason: 'Write why. The reason is kept with the code.',
  refused: 'That could not be done. Nothing was changed.',
  unconfirmed: 'We could not confirm that this was done. Look at the list of codes before trying again.',
};

/** How many codes `issue_institution_seat_codes()` makes in one call. */
export const BATCH_MIN = 1;
export const BATCH_MAX = 200;
/**
 * How long a reason the desk's field takes. The column has no limit of its
 * own; this is the same length a reason has on `/institution`.
 */
export const WITHDRAW_REASON_MAX = 500;

/**
 * How many codes were asked for, or null when it is not a whole number from
 * 1 to 200.
 *
 * A number is taken as it is. Text is what the desk's field holds, and is
 * read in the digits this site's languages write (`readDigits()`), so "٢٠"
 * typed on a page that counts in those digits is 20.
 */
export function batchOf(value: unknown): number | null {
  let count: number;
  if (typeof value === 'number') {
    count = value;
  } else if (typeof value === 'string') {
    const digits = readDigits(value);
    if (digits === null || !/^[0-9]{1,3}$/u.test(digits)) return null;
    count = Number(digits);
  } else {
    return null;
  }
  return Number.isInteger(count) && count >= BATCH_MIN && count <= BATCH_MAX ? count : null;
}

/** Whether this could be the id of an order or a code: the database refuses anything else as a malformed uuid. */
export function isSeatId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
}

const HALF = `[${SEAT_CODE_ALPHABET}]{${String(SEAT_CODE_LENGTH / 2)}}`;
const SHOWN_CODE = new RegExp(`^${HALF}-${HALF}$`, 'u');

/** Whether this is a code as the route writes one for a person to read: `ABCDE-FGHJK`. */
export function isShownCode(value: unknown): value is string {
  return typeof value === 'string' && SHOWN_CODE.test(value);
}

/**
 * The codes in a reply that says codes were made, or null when the reply
 * does not hold them: no list, an empty one, or anything in it that is not a
 * code. A reply like that is `unconfirmed`, since codes may exist that
 * nobody was shown.
 */
export function shownCodesOf(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > BATCH_MAX) return null;
  return value.every(isShownCode) ? [...value] : null;
}

/** What became of a code, by the two facts the database keeps about it. */
export type CodeState = 'unused' | 'used' | 'withdrawn' | 'withdrawn-used';

export function codeStateOf(code: { claimed: boolean; voided: boolean }): CodeState {
  if (code.voided) return code.claimed ? 'withdrawn-used' : 'withdrawn';
  return code.claimed ? 'used' : 'unused';
}
