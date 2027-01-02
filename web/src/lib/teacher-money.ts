import type { MessageKey } from './i18n/messages/en.ts';

/**
 * A teacher's money: the statement of what was earned (`/teach/earnings`)
 * and asking to be paid (`/teach/payouts`). This file is what the two pages,
 * the form, the route `/api/teach/payouts` and `payouts.ts` agree on: what
 * the three reads may be trusted to say, what a request must carry, what a
 * refusal is called and what came of an action.
 *
 * **A refusal travels by name** since 2026-11-30, because the pages say it
 * in the reader's language (`tmon.`, twenty-seven languages). Until then the
 * route sent an English sentence to the browser, and for anything it had no
 * sentence for, the database's own ("a payout that is already processing
 * cannot be cancelled here", "invalid input syntax for type uuid"). A reply
 * nobody could read was "The request could not be recorded", a refusal said
 * about a request for money that may have been recorded; it is now "nobody
 * can say whether that was recorded". The database's sentence is read here
 * to choose the name and is never sent on.
 *
 * **What the database answers is not trusted to have a shape.** The three
 * reads return JSON built by a function; each is read field by field, and a
 * row that is not what it should be is left out rather than printed as
 * `undefined` or `NaN`. An amount stays the string it arrived as: it is
 * never a `Number`.
 *
 * Nothing here asks the database anything, and nothing but types is taken
 * from elsewhere: the form in the browser reads this file.
 */

// ---------------------------------------------------------------------------
// The states
// ---------------------------------------------------------------------------

/** `instructor_earnings_entries.status`. */
export const EARNING_STATES = ['accrued', 'payable', 'paid', 'reversed'] as const;
export type EarningState = (typeof EARNING_STATES)[number] | 'other';
export const EARNING_STATE_KEY: Record<EarningState, MessageKey> = {
  accrued: 'tmon.esAccrued',
  payable: 'tmon.esPayable',
  paid: 'tmon.paid',
  reversed: 'tmon.esReversed',
  other: 'tmon.stOther',
};

/** `instructor_payouts.status`. */
export const PAYOUT_STATES = ['scheduled', 'processing', 'completed', 'failed', 'cancelled'] as const;
export type PayoutState = (typeof PAYOUT_STATES)[number] | 'other';
export const PAYOUT_STATE_KEY: Record<PayoutState, MessageKey> = {
  scheduled: 'tmon.psScheduled',
  processing: 'tmon.psProcessing',
  completed: 'tmon.paid',
  failed: 'tmon.psFailed',
  cancelled: 'tmon.psCancelled',
  other: 'tmon.stOther',
};

/** A state the page has a sentence for, or `other`: never the database's word. */
export function earningStateOf(status: unknown): EarningState {
  return EARNING_STATES.find((name) => name === status) ?? 'other';
}

export function payoutStateOf(status: unknown): PayoutState {
  return PAYOUT_STATES.find((name) => name === status) ?? 'other';
}

/** How many entries the statement asks for, and how many requests the history does. */
export const EARNINGS_LISTED = 50;
export const PAYOUTS_LISTED = 20;

// ---------------------------------------------------------------------------
// The three reads
// ---------------------------------------------------------------------------

const CURRENCY = /^[A-Z]{3}$/u;
const MINOR = /^\d{1,18}$/u;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

type Row = Record<string, unknown>;
const row = (value: unknown): Row | null => (value && typeof value === 'object' && !Array.isArray(value) ? (value as Row) : null);
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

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

/** A percentage between nought and a hundred. */
function percent(value: unknown): number | null {
  const n = typeof value === 'string' && /^\d{1,3}(\.\d{1,4})?$/u.test(value) ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
}

export type EarningsTotal = {
  currency: string;
  /** Sales that were not reversed. */
  entries: number;
  owedMinor: string;
  grossMinor: string;
  paidMinor: string;
  reversedMinor: string;
};

export type EarningsEntry = {
  id: string;
  accruedAt: string | null;
  currency: string;
  grossMinor: string;
  netMinor: string;
  sharePercent: number | null;
  state: EarningState;
  /** A course's title is what its author typed. */
  courseTitle: string | null;
};

export type EarningsStatement = {
  /** Whether payouts are switched on, or `null` when the answer did not say. */
  payoutsEnabled: boolean | null;
  /** The share in force today, or `null`: no figure is guessed. */
  sharePercent: number | null;
  totals: EarningsTotal[];
  entries: EarningsEntry[];
};

/** What `my_earnings()` answered, or `null` when it is not a statement at all. */
export function readEarnings(raw: unknown): EarningsStatement | null {
  const data = row(raw);
  if (!data || !Array.isArray(data.byCurrency) || !Array.isArray(data.entries)) return null;
  const totals: EarningsTotal[] = [];
  for (const item of data.byCurrency) {
    const r = row(item);
    const code = currency(r?.currency);
    const entries = count(r?.entries);
    const owedMinor = minor(r?.owedMinor);
    const grossMinor = minor(r?.grossMinor);
    const paidMinor = minor(r?.paidMinor);
    const reversedMinor = minor(r?.reversedMinor);
    // A total with a figure missing is not a total: the whole statement is unread, not one currency quietly gone.
    if (!code || entries === null || !owedMinor || !grossMinor || !paidMinor || !reversedMinor) return null;
    totals.push({ currency: code, entries, owedMinor, grossMinor, paidMinor, reversedMinor });
  }
  const entries: EarningsEntry[] = [];
  for (const item of data.entries) {
    const r = row(item);
    const code = currency(r?.currency);
    const grossMinor = minor(r?.grossMinor);
    const netMinor = minor(r?.netMinor);
    if (!r || typeof r.id !== 'string' || !code || !grossMinor || !netMinor) return null;
    entries.push({
      id: r.id,
      accruedAt: moment(r.accruedAt),
      currency: code,
      grossMinor,
      netMinor,
      sharePercent: percent(r.sharePercent),
      state: earningStateOf(r.status),
      courseTitle: typed(r.courseTitle),
    });
  }
  return {
    payoutsEnabled: typeof data.payoutsEnabled === 'boolean' ? data.payoutsEnabled : null,
    sharePercent: percent(data.sharePercent),
    totals,
    entries,
  };
}

export type PayoutOption = {
  currency: string;
  eligibleMinor: string;
  eligibleEntries: number;
  heldMinor: string;
  heldEntries: number;
  nextEligibleAt: string | null;
  /** A request already waiting in this currency: its amount and the day it was asked for. */
  open: { amountMinor: string; requestedAt: string | null } | null;
};

export type PayoutOptions = {
  payoutsEnabled: boolean;
  holdDays: number | null;
  currencies: PayoutOption[];
};

/** What `my_payout_options()` answered, or `null` when it is not that. */
export function readPayoutOptions(raw: unknown): PayoutOptions | null {
  const data = row(raw);
  // Whether payouts are on decides whether a form is drawn: an answer that does not say is not an answer.
  if (!data || typeof data.payoutsEnabled !== 'boolean' || !Array.isArray(data.currencies)) return null;
  const currencies: PayoutOption[] = [];
  for (const item of data.currencies) {
    const r = row(item);
    const code = currency(r?.currency);
    const eligibleMinor = minor(r?.eligibleMinor);
    const eligibleEntries = count(r?.eligibleEntries);
    const heldMinor = minor(r?.heldMinor);
    const heldEntries = count(r?.heldEntries);
    if (!r || !code || !eligibleMinor || eligibleEntries === null || !heldMinor || heldEntries === null) return null;
    let open: PayoutOption['open'] = null;
    if (r.openPayout !== null && r.openPayout !== undefined) {
      const o = row(r.openPayout);
      const amountMinor = minor(o?.amountMinor);
      // Something is waiting and its amount cannot be said: the form must not offer this currency again.
      if (!o || !amountMinor) return null;
      open = { amountMinor, requestedAt: moment(o.requestedAt) };
    }
    currencies.push({ currency: code, eligibleMinor, eligibleEntries, heldMinor, heldEntries, nextEligibleAt: moment(r.nextEligibleAt), open });
  }
  return { payoutsEnabled: data.payoutsEnabled, holdDays: count(data.holdDays), currencies };
}

export type PayoutRow = {
  id: string;
  currency: string;
  amountMinor: string;
  state: PayoutState;
  requestedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  /** What finance wrote when it did not go through. */
  failureReason: string | null;
  /** Where the teacher asked for it to be sent, in their own words. */
  destination: string | null;
  providerReference: string | null;
  itemCount: number | null;
};

/** What `my_payouts()` answered, or `null` when it is not a list of requests. */
export function readPayouts(raw: unknown): PayoutRow[] | null {
  if (!Array.isArray(raw)) return null;
  const rows: PayoutRow[] = [];
  for (const item of list(raw)) {
    const r = row(item);
    const code = currency(r?.currency);
    const amountMinor = minor(r?.amountMinor);
    if (!r || typeof r.id !== 'string' || !UUID.test(r.id) || !code || !amountMinor) return null;
    rows.push({
      id: r.id,
      currency: code,
      amountMinor,
      state: payoutStateOf(r.status),
      requestedAt: moment(r.requestedAt),
      completedAt: moment(r.completedAt),
      cancelledAt: moment(r.cancelledAt),
      failureReason: typed(r.failureReason),
      destination: typed(r.destination),
      providerReference: typed(r.providerReference),
      itemCount: count(r.itemCount),
    });
  }
  return rows;
}

// ---------------------------------------------------------------------------
// Refusals and what was done
// ---------------------------------------------------------------------------

export const MONEY_REFUSALS = [
  'signedOut', 'off', 'currency', 'destination', 'acknowledge', 'nothing', 'waiting', 'gone', 'notYours', 'tooLate', 'refused', 'unsure',
] as const;
export type MoneyRefusal = (typeof MONEY_REFUSALS)[number];

export const MONEY_REFUSAL_KEY: Record<MoneyRefusal, MessageKey> = {
  signedOut: 'tmon.eSignedOut',
  off: 'tmon.eOff',
  currency: 'tmon.eCurrency',
  destination: 'tmon.eDestination',
  acknowledge: 'tmon.eAcknowledge',
  nothing: 'tmon.eNothing',
  waiting: 'tmon.eWaiting',
  gone: 'tmon.eGone',
  notYours: 'tmon.eNotYours',
  tooLate: 'tmon.eTooLate',
  refused: 'tmon.eRefused',
  unsure: 'tmon.eUnsure',
};

export const MONEY_NOTES = ['requested', 'cancelled'] as const;
export type MoneyNote = (typeof MONEY_NOTES)[number];
export const MONEY_NOTE_KEY: Record<MoneyNote, MessageKey> = {
  requested: 'tmon.nRequested',
  cancelled: 'tmon.nCancelled',
};

export type MoneyFailure = { ok: false; code: MoneyRefusal };
export type MoneyDone = { ok: true; note: MoneyNote };
export type MoneyOutcome = MoneyDone | MoneyFailure;

/** The HTTP status that goes with a name. */
export function moneyStatusOf(code: MoneyRefusal): number {
  if (code === 'signedOut') return 401;
  if (code === 'off' || code === 'notYours') return 403;
  if (code === 'gone') return 404;
  if (code === 'nothing' || code === 'waiting' || code === 'tooLate') return 409;
  if (code === 'unsure') return 502;
  return 422;
}

/** Where the money should go: as many characters as a person needs, and no more than the form allows. */
export const DESTINATION_MIN = 3;
export const DESTINATION_MAX = 300;

export type PayoutAsk = { currency: string; destination: string };

/**
 * A request to be paid, checked before anybody is asked anything. The
 * database holds the same rules; this is so that what a person can put right
 * is said without a round trip. A destination that is too long is refused
 * and not shortened: the end of an account number is not optional.
 */
export function checkPayoutAsk(raw: unknown): { ok: true; value: PayoutAsk } | MoneyFailure {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Row;
  const code = typeof body.currency === 'string' ? body.currency.trim().toUpperCase() : '';
  if (!CURRENCY.test(code)) return { ok: false, code: 'currency' };
  const destination = typeof body.destination === 'string' ? body.destination.trim() : '';
  if ([...destination].length < DESTINATION_MIN || [...destination].length > DESTINATION_MAX) return { ok: false, code: 'destination' };
  // Silence is not agreement: only `true` is.
  if (body.acknowledgeTax !== true) return { ok: false, code: 'acknowledge' };
  return { ok: true, value: { currency: code, destination } };
}

/** The request a cancellation names. Text that is not an id did not come from the page. */
export function checkPayoutCancel(raw: unknown): { ok: true; value: { payoutId: string } } | MoneyFailure {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Row;
  if (typeof body.payoutId !== 'string' || !UUID.test(body.payoutId)) return { ok: false, code: 'refused' };
  return { ok: true, value: { payoutId: body.payoutId.toLowerCase() } };
}

/**
 * What the database said, as a name. A test reads the migrations and fails
 * if `request_instructor_payout()` or `cancel_instructor_payout()` raises a
 * sentence that is not listed there with its name.
 */
export function moneyRefusalOf(error: { message?: string | null; state?: string | null } | null | undefined): MoneyFailure {
  const state = String(error?.state ?? '');
  // No state, or a connection that failed: not an answer from the database at all.
  if (state === '' || state.startsWith('08')) return { ok: false, code: 'unsure' };
  // PostgREST's own refusals of a session: the token ran out or was not read.
  if (/^PGRST30\d$/u.test(state)) return { ok: false, code: 'signedOut' };
  const text = String(error?.message ?? '');
  if (/^sign in to (?:request|cancel) a payout$/u.test(text)) return { ok: false, code: 'signedOut' };
  if (/^payouts are not switched on yet: /u.test(text)) return { ok: false, code: 'off' };
  if (/^choose the currency to be paid in$/u.test(text)) return { ok: false, code: 'currency' };
  if (/^say where the money should go, /u.test(text)) return { ok: false, code: 'destination' };
  if (/^confirm that declaring this income is your own responsibility /u.test(text)) return { ok: false, code: 'acknowledge' };
  if (/^there is nothing to pay out in /u.test(text)) return { ok: false, code: 'nothing' };
  if (/^you already have a payout waiting in /u.test(text)) return { ok: false, code: 'waiting' };
  if (/^that payout does not exist$/u.test(text)) return { ok: false, code: 'gone' };
  if (/^that payout is not yours$/u.test(text)) return { ok: false, code: 'notYours' };
  if (/^a payout that is already .+ cannot be cancelled here$/u.test(text)) return { ok: false, code: 'tooLate' };
  // The index that keeps one open request to a teacher and a currency, should the function not catch it.
  if (state === '23505' && /ip_one_open_per_currency/u.test(text)) return { ok: false, code: 'waiting' };
  // A grant or a policy: the caller may not do this at all.
  if (state === '42501') return { ok: false, code: 'notYours' };
  return { ok: false, code: 'refused' };
}

/**
 * What the form makes of a reply. Done is a 2xx that says `ok: true` and
 * names what was done. A refusal is a name this file knows. Anything else (a
 * gateway's page, a reply with no name, a 2xx that does not say it was done)
 * is `unsure`: nobody can tell the reader whether the request was recorded.
 */
export function moneyOutcomeOf(status: number, json: unknown): MoneyOutcome {
  const reply = (json && typeof json === 'object' ? json : {}) as { ok?: unknown; code?: unknown; note?: unknown };
  if (status >= 200 && status < 300) {
    const note = MONEY_NOTES.find((name) => name === reply.note);
    return reply.ok === true && note ? { ok: true, note } : { ok: false, code: 'unsure' };
  }
  const code = MONEY_REFUSALS.find((name) => name === reply.code);
  if (!code || reply.ok !== false) return { ok: false, code: 'unsure' };
  return { ok: false, code };
}

// ---------------------------------------------------------------------------
// The words the form is handed
// ---------------------------------------------------------------------------

/** A currency the form may offer: its code and the amount, already written out. */
export type PayableCurrency = { currency: string; amount: string };

/** Everything the form and the cancel button say, already in the reader's language. */
export type MoneyWords = {
  ask: string;
  currency: string;
  estimate: string;
  where: string;
  whereHint: string;
  tax: string;
  submit: string;
  working: string;
  cancel: string;
  /** Said in place of the form: payouts are off, or nothing is out of its hold. */
  off: string;
  offBody: string;
  nothing: string;
  notes: Record<MoneyNote, string>;
  refusals: Record<MoneyRefusal, string>;
};

/**
 * The words of the form, from a translator. `number` writes a figure in the
 * reader's digits: the two limits of a destination are the only figures a
 * sentence here carries.
 */
export function moneyWords(t: (key: MessageKey, vars?: Record<string, string | number>) => string, number: (value: number) => string): MoneyWords {
  const limits = { min: number(DESTINATION_MIN), max: number(DESTINATION_MAX) };
  return {
    ask: t('tmon.ask'),
    currency: t('tmon.formCurrency'),
    estimate: t('tmon.formEstimate'),
    where: t('tmon.formWhere'),
    whereHint: t('tmon.formWhereHint'),
    tax: t('tmon.formTax'),
    submit: t('tmon.formSubmit'),
    working: t('tmon.working'),
    cancel: t('tmon.cancel'),
    off: t('tmon.formOff'),
    offBody: t('tmon.formOffBody'),
    nothing: t('tmon.formNothing'),
    notes: Object.fromEntries(MONEY_NOTES.map((name) => [name, t(MONEY_NOTE_KEY[name])])) as Record<MoneyNote, string>,
    refusals: Object.fromEntries(MONEY_REFUSALS.map((name) => [name, t(MONEY_REFUSAL_KEY[name], limits)])) as Record<MoneyRefusal, string>,
  };
}
