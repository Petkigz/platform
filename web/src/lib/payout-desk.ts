import type { MessageKey } from './i18n/messages/en.ts';

/**
 * Finance's side of a teacher's request to be paid: `/admin/payouts`, the
 * four things staff do there and the route `/api/admin/payouts`. This file
 * is what the page, its scripts, the route and `payouts.ts` agree on: what
 * the two reads may be trusted to say, what each action must carry, what a
 * refusal is called and what came of an action.
 *
 * **A refusal travels by name** since 2026-11-30, because the page says it
 * in the reader's language (`apay.`, twenty-seven languages). Until then the
 * route sent an English sentence to the browser, and for anything it had no
 * sentence for, the database's own ("a payout that is already completed
 * cannot be completed", "nothing is payable on this request any more; cancel
 * it and let the teacher ask again", on a page with nothing to cancel with).
 * A reply nobody could read was "That could not be recorded", said about a
 * payment that may have been recorded as sent; it is now "nobody can say
 * whether that was recorded". The database's sentence is read here to choose
 * the name and is never sent on.
 *
 * **What the database answers is not trusted to have a shape.** Both reads
 * return JSON built by a function; each is read field by field. On a page
 * finance pays from, a row that is not what it should be is not left out:
 * the whole read is unread, and the page says so. An amount stays the string
 * it arrived as and is compared as a whole number, never as a `Number`.
 *
 * Nothing here asks the database anything, and nothing but types is taken
 * from elsewhere: the scripts in the browser read this file.
 */

// ---------------------------------------------------------------------------
// The states
// ---------------------------------------------------------------------------

/** `instructor_payouts.status`. */
export const DESK_STATES = ['scheduled', 'processing', 'completed', 'failed', 'cancelled'] as const;
export type DeskState = (typeof DESK_STATES)[number] | 'other';
export const DESK_STATE_KEY: Record<DeskState, MessageKey> = {
  scheduled: 'apay.psScheduled',
  processing: 'apay.psProcessing',
  completed: 'apay.psCompleted',
  failed: 'apay.psFailed',
  cancelled: 'apay.psCancelled',
  other: 'apay.stOther',
};

/** A state the page has a sentence for, or `other`: never the database's word. */
export function deskStateOf(status: unknown): DeskState {
  return DESK_STATES.find((name) => name === status) ?? 'other';
}

/** A request finance may still act on. */
export function isWaiting(state: DeskState): boolean {
  return state === 'scheduled' || state === 'processing';
}

/** How many requests the desk asks for. */
export const DESK_LISTED = 100;

// ---------------------------------------------------------------------------
// The two reads
// ---------------------------------------------------------------------------

const CURRENCY = /^[A-Z]{3}$/u;
const MINOR = /^\d{1,18}$/u;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

type Row = Record<string, unknown>;
const row = (value: unknown): Row | null => (value && typeof value === 'object' && !Array.isArray(value) ? (value as Row) : null);

/** A whole number of minor units, as the string it arrived as; anything else is nothing. */
function minor(value: unknown): string | null {
  if (typeof value === 'number') return Number.isSafeInteger(value) && value >= 0 ? String(value) : null;
  if (typeof value !== 'string') return null;
  const digits = value.trim();
  return MINOR.test(digits) ? digits : null;
}

/** A count: a whole number that is not negative. */
function count(value: unknown): number | null {
  const n = typeof value === 'string' && /^\d{1,9}$/u.test(value) ? Number(value) : value;
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 ? n : null;
}

function currency(value: unknown): string | null {
  const code = typeof value === 'string' ? value.trim() : '';
  return CURRENCY.test(code) ? code : null;
}

/** A moment the database wrote, kept only if it begins with a day. */
function moment(value: unknown): string | null {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}[T ]/u.test(value) ? value : null;
}

/** Words somebody typed: trimmed, and nothing if there are none. */
function typed(value: unknown): string | null {
  const text = typeof value === 'string' ? value.trim() : '';
  return text === '' ? null : text;
}

/** Which of two amounts in minor units is the larger: -1, 0 or 1. Whole numbers of any length; never a `Number`. */
export function compareMinor(a: string, b: string): -1 | 0 | 1 {
  const x = BigInt(a);
  const y = BigInt(b);
  return x < y ? -1 : x > y ? 1 : 0;
}

export type DeskRow = {
  id: string;
  /** A name is what its owner typed. */
  teacherName: string | null;
  currency: string;
  /** What was asked for; on a request recorded as paid, what was paid. */
  amountMinor: string;
  /** What the ledger owes that teacher in that currency today, or `null` when the answer did not say. */
  owedNowMinor: string | null;
  state: DeskState;
  requestedAt: string | null;
  /** Where the teacher asked for it to be sent, in their own words. */
  destination: string | null;
  /** Who sent it, and under what reference, as finance wrote them. */
  provider: string | null;
  providerReference: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  /** What finance wrote when it did not go through. */
  failureReason: string | null;
};

export type Desk = {
  /** Whether payouts are switched on, or `null` when the answer did not say. */
  payoutsEnabled: boolean | null;
  holdDays: number | null;
  rows: DeskRow[];
};

/** What `instructor_payout_queue()` answered, or `null` when it is not a queue. */
export function readDesk(raw: unknown): Desk | null {
  const data = row(raw);
  if (!data || !Array.isArray(data.payouts)) return null;
  const rows: DeskRow[] = [];
  for (const item of data.payouts) {
    const r = row(item);
    const code = currency(r?.currency);
    const amountMinor = minor(r?.amountMinor);
    // A request whose id, currency or amount cannot be read is not dropped from a list money is paid from.
    if (!r || typeof r.id !== 'string' || !UUID.test(r.id) || !code || !amountMinor) return null;
    rows.push({
      id: r.id.toLowerCase(),
      teacherName: typed(r.teacherName),
      currency: code,
      amountMinor,
      owedNowMinor: minor(r.eligibleNowMinor),
      state: deskStateOf(r.status),
      requestedAt: moment(r.requestedAt),
      destination: typed(r.destination),
      provider: typed(r.provider),
      providerReference: typed(r.providerReference),
      completedAt: moment(r.completedAt),
      cancelledAt: moment(r.cancelledAt),
      failureReason: typed(r.failureReason),
    });
  }
  return {
    payoutsEnabled: typeof data.payoutsEnabled === 'boolean' ? data.payoutsEnabled : null,
    holdDays: count(data.holdDays),
    rows,
  };
}

/**
 * What recording a waiting request as paid would record, beside what was
 * asked for. `unread` when the answer did not say what the ledger owes: the
 * page then offers no way to record a payment of an amount it cannot name.
 */
export type Standing = 'same' | 'less' | 'more' | 'nothing' | 'unread';

export function standingOf(request: Pick<DeskRow, 'amountMinor' | 'owedNowMinor'>): Standing {
  if (request.owedNowMinor === null) return 'unread';
  if (compareMinor(request.owedNowMinor, '0') === 0) return 'nothing';
  const order = compareMinor(request.owedNowMinor, request.amountMinor);
  return order === 0 ? 'same' : order < 0 ? 'less' : 'more';
}

export type OwedTotal = {
  currency: string;
  owedMinor: string;
  inHoldMinor: string;
  payableNowMinor: string;
  /** In open requests: the same money seen from the other side, not more of it. */
  requestedMinor: string;
  openRequests: number;
  paidMinor: string;
  reversedMinor: string;
  teachers: number;
};

export type Owed = {
  totals: OwedTotal[];
  /** Every currency converted and added, with the currency it is in; `null` when any has no rate. */
  converted: { amountMinor: string; currency: string } | null;
  /** The currencies with no recorded rate. */
  unconverted: string[];
  asOf: string | null;
  holdDays: number | null;
};

/** What `platform_teacher_liability()` answered, or `null` when it is not that. */
export function readOwed(raw: unknown): Owed | null {
  const data = row(raw);
  if (!data || !Array.isArray(data.byCurrency)) return null;
  const totals: OwedTotal[] = [];
  for (const item of data.byCurrency) {
    const r = row(item);
    const code = currency(r?.currency);
    const owedMinor = minor(r?.owedMinor);
    const inHoldMinor = minor(r?.inHoldMinor);
    const payableNowMinor = minor(r?.payableNowMinor);
    const requestedMinor = minor(r?.requestedMinor);
    const openRequests = count(r?.openRequests);
    const paidMinor = minor(r?.paidMinor);
    const reversedMinor = minor(r?.reversedMinor);
    const teachers = count(r?.teachers);
    // A total with a figure missing is not a total: the whole answer is unread, not one currency quietly gone.
    if (!code || !owedMinor || !inHoldMinor || !payableNowMinor || !requestedMinor || openRequests === null || !paidMinor || !reversedMinor || teachers === null) {
      return null;
    }
    totals.push({ currency: code, owedMinor, inHoldMinor, payableNowMinor, requestedMinor, openRequests, paidMinor, reversedMinor, teachers });
  }
  const unconverted = (Array.isArray(data.unconverted) ? data.unconverted : []).flatMap((value) => {
    const code = currency(value);
    return code ? [code] : [];
  });
  const total = minor(data.convertedTotalMinor);
  const reporting = currency(data.reportingCurrency);
  return {
    totals,
    // A total is a total of everything: with one currency left out it is not shown.
    converted: total && reporting && unconverted.length === 0 && totals.length > 0 ? { amountMinor: total, currency: reporting } : null,
    unconverted,
    asOf: moment(data.asOf),
    holdDays: count(data.holdDays),
  };
}

// ---------------------------------------------------------------------------
// Refusals and what was done
// ---------------------------------------------------------------------------

export const DESK_REFUSALS = [
  'signedOut', 'notStaff', 'provider', 'reason', 'days', 'why', 'gone', 'notWaiting', 'nothing', 'refused', 'unsure',
] as const;
export type DeskRefusal = (typeof DESK_REFUSALS)[number];

export const DESK_REFUSAL_KEY: Record<DeskRefusal, MessageKey> = {
  signedOut: 'apay.eSignedOut',
  notStaff: 'apay.eNotStaff',
  provider: 'apay.eProvider',
  reason: 'apay.eReason',
  days: 'apay.eDays',
  why: 'apay.eWhy',
  gone: 'apay.eGone',
  notWaiting: 'apay.eNotWaiting',
  nothing: 'apay.eNothing',
  refused: 'apay.eRefused',
  unsure: 'apay.eUnsure',
};

export const DESK_NOTES = ['paid', 'failed', 'cancelled', 'policy'] as const;
export type DeskNote = (typeof DESK_NOTES)[number];
export const DESK_NOTE_KEY: Record<DeskNote, MessageKey> = {
  paid: 'apay.nPaid',
  failed: 'apay.nFailed',
  cancelled: 'apay.nCancelled',
  policy: 'apay.nPolicy',
};

export type DeskFailure = { ok: false; code: DeskRefusal };
/**
 * What was done. A payment recorded says how much the database recorded and
 * over how many earnings, when it said so; a hold saved says its days.
 */
export type DeskDone =
  | { ok: true; note: 'paid'; amountMinor: string | null; entries: number | null }
  | { ok: true; note: 'failed' | 'cancelled' }
  | { ok: true; note: 'policy'; days: number };
export type DeskOutcome = DeskDone | DeskFailure;

/** The HTTP status that goes with a name. */
export function deskStatusOf(code: DeskRefusal): number {
  if (code === 'signedOut') return 401;
  if (code === 'notStaff') return 403;
  if (code === 'gone') return 404;
  if (code === 'notWaiting' || code === 'nothing') return 409;
  if (code === 'unsure') return 502;
  return 422;
}

/** Who sent it and the reference: enough to be a name, and no more than a line. */
export const SENT_MIN = 2;
export const SENT_MAX = 120;
/** What happened, for the teacher to read. */
export const FAILED_MIN = 3;
export const FAILED_MAX = 500;
/** The refund hold, in days, and the reason for changing it. */
export const HOLD_MIN = 0;
export const HOLD_MAX = 365;
export const WHY_MAX = 500;

const length = (text: string) => [...text].length;
const body = (raw: unknown): Row => (raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Row) : {});
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** The request an action names. Text that is not an id did not come from the page. */
function idOf(raw: unknown): string | null {
  const value = body(raw).payoutId;
  return typeof value === 'string' && UUID.test(value) ? value.toLowerCase() : null;
}

export type PaidInput = { payoutId: string; provider: string; reference: string };

/**
 * A payment to record, checked before anybody is asked anything. The
 * database holds the rule that both are written; the lengths are this
 * file's. What is too long is refused and not shortened: the end of a
 * reference is not optional.
 */
export function checkPaid(raw: unknown): { ok: true; value: PaidInput } | DeskFailure {
  const payoutId = idOf(raw);
  if (!payoutId) return { ok: false, code: 'refused' };
  const provider = text(body(raw).provider);
  const reference = text(body(raw).reference);
  if (length(provider) < SENT_MIN || length(provider) > SENT_MAX || length(reference) < SENT_MIN || length(reference) > SENT_MAX) {
    return { ok: false, code: 'provider' };
  }
  return { ok: true, value: { payoutId, provider, reference } };
}

export function checkFailed(raw: unknown): { ok: true; value: { payoutId: string; reason: string } } | DeskFailure {
  const payoutId = idOf(raw);
  if (!payoutId) return { ok: false, code: 'refused' };
  const reason = text(body(raw).reason);
  if (length(reason) < FAILED_MIN || length(reason) > FAILED_MAX) return { ok: false, code: 'reason' };
  return { ok: true, value: { payoutId, reason } };
}

export function checkCancelled(raw: unknown): { ok: true; value: { payoutId: string } } | DeskFailure {
  const payoutId = idOf(raw);
  return payoutId ? { ok: true, value: { payoutId } } : { ok: false, code: 'refused' };
}

/** A new hold. The days are a whole number and nothing else: "14.0", "14 days" and `null` are not. */
export function checkPolicy(raw: unknown): { ok: true; value: { holdDays: number; reason: string } } | DeskFailure {
  const holdDays = body(raw).holdDays;
  if (typeof holdDays !== 'number' || !Number.isInteger(holdDays) || holdDays < HOLD_MIN || holdDays > HOLD_MAX) return { ok: false, code: 'days' };
  const reason = text(body(raw).reason);
  if (length(reason) < 1 || length(reason) > WHY_MAX) return { ok: false, code: 'why' };
  return { ok: true, value: { holdDays, reason } };
}

/**
 * What the database said, as a name. A test reads the migrations and fails
 * if `complete_instructor_payout()`, `fail_instructor_payout()`,
 * `cancel_instructor_payout()` or `set_payout_policy()` raises a sentence
 * that is not listed there with its name.
 */
export function deskRefusalOf(error: { message?: string | null; state?: string | null } | null | undefined): DeskFailure {
  const state = String(error?.state ?? '');
  // No state, or a connection that failed: not an answer from the database at all.
  if (state === '' || state.startsWith('08')) return { ok: false, code: 'unsure' };
  // PostgREST's own refusals of a session: the token ran out or was not read.
  if (/^PGRST30\d$/u.test(state)) return { ok: false, code: 'signedOut' };
  const said = String(error?.message ?? '');
  if (/^sign in to (?:record a payout|record a failed payout|cancel a payout|change the payout policy)$/u.test(said)) return { ok: false, code: 'signedOut' };
  if (/^only a finance admin or platform admin may (?:record a payout|record a failed payout|change the payout policy)$/u.test(said)) return { ok: false, code: 'notStaff' };
  // Cancelling asks whether the request is the caller's own or the caller is staff.
  if (/^that payout is not yours$/u.test(said)) return { ok: false, code: 'notStaff' };
  if (/^a payout needs the provider that sent it and the reference it was sent under, /u.test(said)) return { ok: false, code: 'provider' };
  if (/^say why the payout failed; /u.test(said)) return { ok: false, code: 'reason' };
  if (/^the refund hold must be between 0 and 365 days$/u.test(said)) return { ok: false, code: 'days' };
  if (/^a written reason is required to change the payout policy$/u.test(said)) return { ok: false, code: 'why' };
  if (/^that payout does not exist$/u.test(said)) return { ok: false, code: 'gone' };
  if (/^a payout that is already .+ cannot be (?:completed|marked failed|cancelled here)$/u.test(said)) return { ok: false, code: 'notWaiting' };
  if (/^nothing is payable on this request any more; /u.test(said)) return { ok: false, code: 'nothing' };
  // The setting itself is missing: nothing a person at this page can put right, and nothing was saved.
  if (/^the payout hold setting is missing or is not an integer setting$/u.test(said)) return { ok: false, code: 'refused' };
  // A grant or a policy: the caller may not do this at all.
  if (state === '42501') return { ok: false, code: 'notStaff' };
  return { ok: false, code: 'refused' };
}

/**
 * What a script makes of a reply. Done is a 2xx that says `ok: true` and
 * names what was done. A refusal is a name this file knows. Anything else (a
 * gateway's page, a reply with no name, a 2xx that does not say it was done)
 * is `unsure`: nobody can tell the reader whether the payment was recorded.
 */
export function deskOutcomeOf(status: number, json: unknown): DeskOutcome {
  const reply = body(json);
  if (status >= 200 && status < 300) {
    const note = DESK_NOTES.find((name) => name === reply.note);
    if (reply.ok !== true || !note) return { ok: false, code: 'unsure' };
    if (note === 'paid') return { ok: true, note, amountMinor: minor(reply.amountMinor), entries: count(reply.entries) };
    if (note === 'policy') {
      const days = count(reply.days);
      // Saved, and the reply does not say at what: the page is read again to find out.
      return days === null || days > HOLD_MAX ? { ok: false, code: 'unsure' } : { ok: true, note, days };
    }
    return { ok: true, note };
  }
  const code = DESK_REFUSALS.find((name) => name === reply.code);
  if (!code || reply.ok !== false) return { ok: false, code: 'unsure' };
  return { ok: false, code };
}

// ---------------------------------------------------------------------------
// The words the scripts are handed
// ---------------------------------------------------------------------------

/**
 * Everything the desk's scripts say, already in the reader's language.
 * Sentences with a gap keep it (`{amount}`, `{count}`): the script fills it,
 * a count in the reader's digits.
 */
export type DeskWords = {
  /** The language the words are in: a number is written its way. */
  code: string;
  amountUnread: string;
  working: string;
  pay: string;
  fail: string;
  cancel: string;
  who: string;
  whoHint: string;
  reference: string;
  referenceHint: string;
  payWarn: string;
  payConfirm: string;
  what: string;
  whatHint: string;
  failNote: string;
  failConfirm: string;
  cancelNote: string;
  cancelConfirm: string;
  holdTitle: string;
  holdNow: string;
  holdBody: string;
  days: string;
  daysHint: string;
  reasonLabel: string;
  reasonHint: string;
  holdSave: string;
  paidAmount: string;
  paidCount: string;
  notes: Record<DeskNote, string>;
  refusals: Record<DeskRefusal, string>;
};

/** The limits a refusal names, for each refusal that names any. */
const LIMITS: Partial<Record<DeskRefusal, { min?: number; max: number }>> = {
  provider: { min: SENT_MIN, max: SENT_MAX },
  reason: { min: FAILED_MIN, max: FAILED_MAX },
  days: { min: HOLD_MIN, max: HOLD_MAX },
  why: { max: WHY_MAX },
};

/** The words of the desk, from a translator. `number` writes a figure in the reader's digits. */
export function deskWords(code: string, t: (key: MessageKey, vars?: Record<string, string | number>) => string, number: (value: number) => string): DeskWords {
  const limits = (name: DeskRefusal) => {
    const limit = LIMITS[name];
    if (!limit) return undefined;
    return { ...(limit.min === undefined ? {} : { min: number(limit.min) }), max: number(limit.max) };
  };
  return {
    code,
    amountUnread: t('apay.amountUnread'),
    working: t('apay.working'),
    pay: t('apay.pay'),
    fail: t('apay.fail'),
    cancel: t('apay.cancel'),
    who: t('apay.who'),
    whoHint: t('apay.whoHint'),
    reference: t('apay.reference'),
    referenceHint: t('apay.referenceHint'),
    payWarn: t('apay.payWarn'),
    payConfirm: t('apay.payConfirm'),
    what: t('apay.what'),
    whatHint: t('apay.whatHint'),
    failNote: t('apay.failNote'),
    failConfirm: t('apay.failConfirm'),
    cancelNote: t('apay.cancelNote'),
    cancelConfirm: t('apay.cancelConfirm'),
    holdTitle: t('apay.holdTitle'),
    holdNow: t('apay.hold'),
    holdBody: t('apay.holdBody'),
    days: t('apay.days'),
    daysHint: t('apay.daysHint', { min: number(HOLD_MIN), max: number(HOLD_MAX) }),
    reasonLabel: t('apay.reasonLabel'),
    reasonHint: t('apay.reasonHint'),
    holdSave: t('apay.holdSave'),
    paidAmount: t('apay.nPaidAmount'),
    paidCount: t('apay.nPaidCount'),
    notes: Object.fromEntries(DESK_NOTES.map((name) => [name, t(DESK_NOTE_KEY[name])])) as Record<DeskNote, string>,
    refusals: Object.fromEntries(DESK_REFUSALS.map((name) => [name, t(DESK_REFUSAL_KEY[name], limits(name))])) as Record<DeskRefusal, string>,
  };
}
