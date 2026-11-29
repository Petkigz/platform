/**
 * What staff are answered with at `/admin/institutions`, as names: opening an
 * institution, deciding a domain claim, changing an administrator and
 * recording what a school bought.
 *
 * `/api/institution` used to answer these four with an English sentence, and
 * for anything the database had not raised on purpose (a short name already
 * taken, a course with nothing published, an invoice two characters long) the
 * sentence was "That did not work". Now it answers `{ ok: false, code }` with
 * that name's own status, and the page has a sentence for each name in the
 * reader's language: the arrangement the school's own desk has
 * (`seat-desk.ts`).
 *
 * **Not knowing is its own answer, and for a purchase it costs something.**
 * Nothing in the database stops one invoice being written down twice: two
 * orders are two lots of codes. So a reply that cannot be trusted is never
 * called a failure, and a purchase carries how many orders the institution
 * had when the page was read (`seen`); the route looks again before it
 * writes and refuses when the number has moved (`changed`). The look and the
 * write are two statements, so this narrows the gap to the time between
 * them and does not close it.
 *
 * Kept free of queries and of the catalogue, so the forms in the browser can
 * import it.
 */
import { MoneyError, fromMajor } from './money.ts';
import { readDigits } from './revenue-share.ts';

export const STAFF_OUTCOMES = [
  'not_signed_in',
  'not_allowed',
  'account_not_found',
  'institution_not_found',
  'domain_not_found',
  'closed',
  'already_decided',
  'not_a_member',
  'last_admin',
  'code_taken',
  'not_published',
  'changed',
  'code',
  'name',
  'kind',
  'email',
  'reason',
  'finding',
  'seats',
  'invoice',
  'price',
  'currency',
  'note',
  'refused',
  'unconfirmed',
] as const;
export type StaffOutcome = (typeof STAFF_OUTCOMES)[number];

export function staffStatusOf(reason: StaffOutcome): number {
  switch (reason) {
    case 'not_signed_in': return 401;
    case 'not_allowed': return 403;
    case 'account_not_found':
    case 'institution_not_found':
    case 'domain_not_found': return 404;
    case 'closed':
    case 'already_decided':
    case 'not_a_member':
    case 'last_admin':
    case 'code_taken':
    case 'not_published':
    case 'changed': return 409;
    case 'code':
    case 'name':
    case 'kind':
    case 'email':
    case 'reason':
    case 'finding':
    case 'seats':
    case 'invoice':
    case 'price':
    case 'currency':
    case 'note': return 422;
    case 'refused': return 500;
    case 'unconfirmed': return 502;
  }
}

/**
 * What the seven functions behind the page raise on purpose
 * (`20261281001200_institutions.sql`, `20261281002600_institution_seats.sql`,
 * and `record_institution_seat_order()` as `20261281169000` wrote it again),
 * and the name for each. `institution-staff.test.ts` reads the three
 * migrations and fails when one of them raises something this does not hold.
 */
const RAISED: Readonly<Record<string, StaffOutcome>> = {
  'institution:not_allowed': 'not_allowed',
  'institution:reason_required': 'reason',
  'institution:admin_not_found': 'account_not_found',
  'institution:domain_not_found': 'domain_not_found',
  'institution:already_decided': 'already_decided',
  'institution:not_a_member': 'not_a_member',
  'institution:last_admin': 'last_admin',
  'institution:seats_closed': 'closed',
  'institution:invoice_required': 'invoice',
  'institution:seats_out_of_range': 'seats',
  'institution:not_found': 'institution_not_found',
  'institution:not_published': 'not_published',
  'institution:money_incomplete': 'currency',
  // 20261281169000: an order was recorded since the page was read.
  'institution:orders_changed': 'changed',
};
export const STAFF_RAISED: readonly string[] = Object.keys(RAISED);

/** The request server's name for "no function takes those arguments": the database has not been given `20261281169000` yet. */
export const NO_SUCH_FUNCTION = 'PGRST202';
/** What the log says when an order fell back to looking first: the database does not compare the count yet. */
export const OLD_DATABASE_NOTE = 'migration 20261281169000 is not on this database: looked first and then wrote, two statements';

/** The index that keeps one short name to one institution that has not been removed. */
export const CODE_INDEX = 'institutions_code_active_key';

type DatabaseError = { code?: string | null; message?: string | null };

/**
 * The reason behind a database error from one of the page's functions.
 *
 * A five-character SQLSTATE outside class 08 is the database's answer, and
 * whatever was being written was rolled back with it. The request server's
 * own refusal of a session (`PGRST301` to `PGRST303`) is an answer too:
 * nothing was asked of the database. Anything else is not an answer, and
 * the write may have happened.
 */
export function staffReasonOf(error: DatabaseError): StaffOutcome {
  const state = error.code ?? '';
  if (/^PGRST30[0-3]$/u.test(state)) return 'not_signed_in';
  if (!/^[0-9A-Z]{5}$/u.test(state) || state.startsWith('08')) return 'unconfirmed';
  const said = (error.message ?? '').trim();
  if (Object.hasOwn(RAISED, said)) return RAISED[said]!;
  if (state === '23505' && said.includes(CODE_INDEX)) return 'code_taken';
  return 'refused';
}

/**
 * What a form says about a reply that was not a success: a reason it knows,
 * arriving with that reason's own status, or `unconfirmed`.
 */
export function staffOutcomeOf(status: number, reason: unknown): StaffOutcome {
  const known = typeof reason === 'string' && (STAFF_OUTCOMES as readonly string[]).includes(reason);
  if (!known || staffStatusOf(reason as StaffOutcome) !== status) return 'unconfirmed';
  return reason as StaffOutcome;
}

/** The English the route sends beside each reason, for a caller with no words of its own. */
export const STAFF_ENGLISH: Record<StaffOutcome, string> = {
  not_signed_in: 'Sign in first.',
  not_allowed: 'Your account may not do that. Nothing was changed.',
  account_not_found: 'No account has that email address. Nothing was changed.',
  institution_not_found: 'That institution could not be found. Nothing was changed.',
  domain_not_found: 'That claim could not be found. Nothing was changed.',
  closed: 'Recording an order is switched off at the moment. Nothing was recorded.',
  already_decided: 'Somebody has already decided that claim. Nothing was changed.',
  not_a_member: 'That account is not a member of this institution. Nothing was changed.',
  last_admin: 'That is the institution’s only administrator. Make somebody else one first.',
  code_taken: 'Another institution already has that short name. Nothing was opened.',
  not_published: 'That course has no published version, so there is nothing to buy. Nothing was recorded.',
  changed: 'An order has been recorded for this institution since the page was read. Nothing was recorded now.',
  code: 'Write the short name in small Latin letters, figures and hyphens, 3 to 40 of them.',
  name: 'Write the name, 2 to 160 characters.',
  kind: 'Choose what kind of institution it is.',
  email: 'Write an email address.',
  reason: 'Write why, in no more than 500 characters.',
  finding: 'Write what you found, in no more than 1000 characters.',
  seats: 'Write a whole number from 1 to 500.',
  invoice: 'Write the invoice or transfer reference, 3 to 200 characters.',
  price: 'Write the price in figures, with a point before the smaller part. A currency with no smaller part takes a whole number.',
  currency: 'Write the currency as its three letters. A price needs a currency, and a currency needs a price.',
  note: 'Write the note in no more than 500 characters.',
  refused: 'That could not be done. Nothing was changed.',
  unconfirmed: 'We could not confirm that this was done. Open the page again to see.',
};

// ---------------------------------------------------------------------------
// What may be typed
// ---------------------------------------------------------------------------

/** The four kinds an institution opened here can be. `default` is the site's own row and is never offered. */
export const INSTITUTION_KINDS = ['madrasah', 'school', 'mosque', 'organisation'] as const;
export type InstitutionKind = (typeof INSTITUTION_KINDS)[number];

export function isInstitutionKind(value: unknown): value is InstitutionKind {
  return typeof value === 'string' && (INSTITUTION_KINDS as readonly string[]).includes(value);
}

/**
 * The short name's length. The column has no rule of its own beyond being
 * the only one of its kind; this one is the route's, so that the name can be
 * typed into an address and read aloud.
 */
export const CODE_MIN = 3;
export const CODE_MAX = 40;
/** The name's length. The column has none of its own. */
export const NAME_MIN = 2;
export const NAME_MAX = 160;
/** A reason is kept in the record of staff decisions, which has no limit of its own. */
export const STAFF_REASON_MAX = 500;
/** What was found at a domain is kept on the claim: `institution_domains.note` holds 1000 characters. */
export const FINDING_MAX = 1000;
/** `record_institution_seat_order()` takes 1 to 500 in one order. */
export const SEATS_MIN = 1;
export const SEATS_MAX = 500;
/** `institution_seat_orders.invoice_reference`: 3 to 200 characters, blanks at the ends not counted. */
export const INVOICE_MIN = 3;
export const INVOICE_MAX = 200;
/** `institution_seat_orders.note`: 500 characters. */
export const NOTE_MAX = 500;
/** A price is recorded in the currency's smallest unit as a whole number; this many figures before the point is more than any school pays. */
export const PRICE_WHOLE_MAX = 12;

const length = (value: string) => [...value].length;

/** What was typed with the blanks at its ends dropped, or null when that is nothing or is not text. */
export function typedOf(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const kept = value.trim();
  return kept === '' ? null : kept;
}

/** The short name as it will be kept (small letters), or null when it is not one. */
export function codeOf(value: unknown): string | null {
  const typed = typedOf(value)?.toLowerCase() ?? null;
  if (typed === null || typed.length < CODE_MIN || typed.length > CODE_MAX) return null;
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(typed) ? typed : null;
}

export function nameOf(value: unknown): string | null {
  const typed = typedOf(value);
  if (typed === null || length(typed) < NAME_MIN || length(typed) > NAME_MAX) return null;
  return typed;
}

/**
 * Something that could be an email address: one `@` with something on each
 * side and no blank. Whether an account has it is the database's to say.
 */
export function emailOf(value: unknown): string | null {
  const typed = typedOf(value);
  if (typed === null || typed.length > 254) return null;
  return /^[^\s@]+@[^\s@]+$/u.test(typed) ? typed : null;
}

/** A reason of no more than `max` characters, or null. */
export function reasonOf(value: unknown, max: number): string | null {
  const typed = typedOf(value);
  return typed === null || length(typed) > max ? null : typed;
}

/** Whether this could be the id of a row: the database refuses anything else as a malformed uuid. */
export function isRowId(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
}

/**
 * How many learners were bought for, or null when it is not a whole number
 * from 1 to 500. Text is read in the digits this site's languages write.
 */
export function seatsOf(value: unknown): number | null {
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
  return Number.isInteger(count) && count >= SEATS_MIN && count <= SEATS_MAX ? count : null;
}

/** How many orders the page saw for the institution: a whole number from 0, or null. */
export function seenOf(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 1_000_000 ? value : null;
}

export function invoiceOf(value: unknown): string | null {
  const typed = typedOf(value);
  if (typed === null || length(typed) < INVOICE_MIN || length(typed) > INVOICE_MAX) return null;
  return typed;
}

/** The note for the school: nothing typed is no note; more than 500 characters is a fault. */
export function noteOf(value: unknown): { note: string | null } | null {
  if (value === undefined || value === null) return { note: null };
  if (typeof value !== 'string') return null;
  const typed = value.trim();
  if (typed === '') return { note: null };
  return length(typed) > NOTE_MAX ? null : { note: typed };
}

export type SeatPrice =
  | { ok: true; price: null }
  | { ok: true; price: { minor: string; currency: string } }
  | { ok: false; fault: 'price' | 'currency' };

/**
 * The price for one learner, in the currency's smallest unit.
 *
 * Both empty is no price: a bursary, or a trial. One without the other is a
 * fault of the currency. The amount is text, read in the digits this site's
 * languages write, with one point (or the Arabic decimal mark) before the
 * smaller part. A comma is refused and never guessed at: "1,500" is fifteen
 * hundred to one reader and one and a half to another.
 *
 * How many smaller units make one is the currency's own (`money.ts`): none
 * for a shilling or a yen, a thousand for a dinar. The route used to
 * multiply by a hundred whatever the currency, as a fraction, so a price in
 * Ugandan shillings was recorded a hundred times too large.
 */
export function seatPriceOf(amount: unknown, currency: unknown): SeatPrice {
  const typedAmount = amount === undefined || amount === null ? null : typeof amount === 'string' ? typedOf(amount) : undefined;
  const typedCurrency = currency === undefined || currency === null ? null : typeof currency === 'string' ? typedOf(currency) : undefined;
  if (typedAmount === undefined) return { ok: false, fault: 'price' };
  if (typedCurrency === undefined) return { ok: false, fault: 'currency' };
  if (typedAmount === null && typedCurrency === null) return { ok: true, price: null };
  if (typedAmount === null || typedCurrency === null) return { ok: false, fault: 'currency' };

  const code = typedCurrency.toUpperCase();
  if (!/^[A-Z]{3}$/u.test(code)) return { ok: false, fault: 'currency' };

  const parts = typedAmount.split(/[.\u066b]/u);
  if (parts.length > 2) return { ok: false, fault: 'price' };
  const whole = readDigits(parts[0]!);
  const smaller = parts.length === 2 ? readDigits(parts[1]!) : '';
  if (whole === null || smaller === null || whole === '' || (parts.length === 2 && smaller === '')) {
    return { ok: false, fault: 'price' };
  }
  if (parts[0]!.trim() !== parts[0] || (parts.length === 2 && parts[1]!.trim() !== parts[1])) {
    return { ok: false, fault: 'price' };
  }
  if (whole.replace(/^0+(?=\d)/u, '').length > PRICE_WHOLE_MAX) return { ok: false, fault: 'price' };

  try {
    const money = fromMajor(smaller === '' ? whole : `${whole}.${smaller}`, code);
    return { ok: true, price: { minor: money.amountMinor.toString(), currency: code } };
  } catch (error) {
    if (error instanceof MoneyError) return { ok: false, fault: 'price' };
    throw error;
  }
}

// ---------------------------------------------------------------------------
// What a form is handed
// ---------------------------------------------------------------------------

/**
 * A refusal that means what the page shows may no longer be so, and the page
 * is read again. A field typed wrongly is not one: reading the page again
 * would only take the reader's eye off the field.
 */
export const STALE: readonly StaffOutcome[] = [
  'institution_not_found',
  'domain_not_found',
  'closed',
  'already_decided',
  'code_taken',
  'not_published',
  'changed',
  'unconfirmed',
];

/** The sentences every form on the page shares, in the reader's language. */
export type StaffWords = {
  working: string;
  refusals: Record<StaffOutcome, string>;
  /** Said in place of `unconfirmed` where an order was being recorded. */
  unsureOrder: string;
};

/** The catalogue key of each refusal's sentence, without its prefix. */
export const STAFF_REFUSAL_KEY: Record<StaffOutcome, string> = {
  not_signed_in: 'eSignedOut',
  not_allowed: 'eNotAllowed',
  account_not_found: 'eAccount',
  institution_not_found: 'eInstitution',
  domain_not_found: 'eDomain',
  closed: 'eClosed',
  already_decided: 'eDecided',
  not_a_member: 'eNotMember',
  last_admin: 'eLastAdmin',
  code_taken: 'eCodeTaken',
  not_published: 'eNotPublished',
  changed: 'eChanged',
  code: 'eCode',
  name: 'eName',
  kind: 'eKind',
  email: 'eEmail',
  reason: 'eReason',
  finding: 'eFinding',
  seats: 'eSeats',
  invoice: 'eInvoice',
  price: 'ePrice',
  currency: 'eCurrency',
  note: 'eNote',
  refused: 'eRefused',
  unconfirmed: 'eUnsure',
};
