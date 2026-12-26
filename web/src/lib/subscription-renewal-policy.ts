/**
 * The owner-decided subscription renewal timetable, kept pure so that a future
 * worker can use it without asking the wall clock or the database to decide
 * policy differently.
 *
 * This is not a payment processor. Existing providers create payer-approved
 * checkout prompts, not recurring mandates; this module must never be used to
 * turn one of those prompts into an automatic charge. A mandate-capable
 * provider and a reliable worker are still required before renewals can run.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** Initial collection is at the paid-through boundary; retries are +1, +3, +5 days. */
export const RENEWAL_RETRY_DAYS = [1, 3, 5] as const;
export const RENEWAL_GRACE_DAYS = 7 as const;
export const RENEWAL_ATTEMPT_COUNT = RENEWAL_RETRY_DAYS.length + 1;

const ATTEMPT_OFFSETS_DAYS = [0, ...RENEWAL_RETRY_DAYS] as const;

type Instant = string | Date;
export type RenewalAttemptNumber = 0 | 1 | 2 | 3;
export type RenewalAttemptStatus =
  | 'pending'
  | 'requires_action'
  | 'processing'
  | 'unknown'
  | 'succeeded'
  | 'failed'
  | 'cancelled'
  | 'expired';

export type RenewalScheduleEntry = {
  /** Zero is the first due-date collection; 1–3 are the retries. */
  attempt: RenewalAttemptNumber;
  dueAt: string;
};

export type RenewalDecision =
  | { kind: 'settled' }
  | { kind: 'reconcile'; attempt: RenewalAttemptNumber }
  | { kind: 'wait'; until: string; reason: 'not_due' | 'attempts_exhausted' }
  | { kind: 'attempt'; attempt: RenewalAttemptNumber; dueAt: string }
  | { kind: 'suspend'; at: string };

function epochOf(value: Instant, label: string): number {
  const epoch = value instanceof Date ? value.getTime() : Date.parse(value);
  if (!Number.isFinite(epoch)) throw new RangeError(`${label} must be a valid date`);
  return epoch;
}

function iso(epoch: number): string {
  return new Date(epoch).toISOString();
}

/** The due-date request plus the three retry timestamps, all in UTC. */
export function renewalAttemptSchedule(periodEnd: Instant): RenewalScheduleEntry[] {
  const dueAt = epochOf(periodEnd, 'periodEnd');
  return ATTEMPT_OFFSETS_DAYS.map((offset, attempt) => ({
    attempt: attempt as RenewalAttemptNumber,
    dueAt: iso(dueAt + offset * DAY_MS),
  }));
}

/** The end of the seven-day grace window, measured from the paid-through boundary. */
export function renewalSuspensionAt(periodEnd: Instant): string {
  return iso(epochOf(periodEnd, 'periodEnd') + RENEWAL_GRACE_DAYS * DAY_MS);
}

/**
 * The latest access time from subscription state and its paid-through boundary.
 * Active/past-due subscriptions get the decided 168-hour retry grace;
 * cancellation preserves only paid time. Other terminal/unpaid states grant no
 * access even if the stored date is later.
 */
export function subscriptionAccessUntil(
  periodEnd: Instant,
  status: 'pending' | 'trialing' | 'active' | 'past_due' | 'paused' | 'cancelled' | 'expired',
  renewalEligible = false,
): string | null {
  if ((status === 'active' || status === 'past_due') && renewalEligible) {
    return renewalSuspensionAt(periodEnd);
  }
  if (status === 'active' || status === 'past_due' || status === 'cancelled') {
    return iso(epochOf(periodEnd, 'periodEnd'));
  }
  return null;
}

export function hasSubscriptionAccess(input: {
  periodEnd: Instant;
  now: Instant;
  status: 'pending' | 'trialing' | 'active' | 'past_due' | 'paused' | 'cancelled' | 'expired';
  renewalEligible?: boolean;
}): boolean {
  const accessUntil = subscriptionAccessUntil(input.periodEnd, input.status, input.renewalEligible ?? false);
  return accessUntil !== null && epochOf(input.now, 'now') < Date.parse(accessUntil);
}

/**
 * Decide the next policy action from attempts in sequence order.
 *
 * Unresolved provider outcomes always block another charge: a timeout or
 * "unknown" status is not evidence that the payer was not charged. At the
 * seven-day boundary a cycle is suspended only when its latest outcome is
 * resolved and no attempt succeeded.
 */
export function nextRenewalDecision(input: {
  periodEnd: Instant;
  now: Instant;
  attempts: readonly RenewalAttemptStatus[];
}): RenewalDecision {
  const schedule = renewalAttemptSchedule(input.periodEnd);
  const now = epochOf(input.now, 'now');
  const suspensionAt = renewalSuspensionAt(input.periodEnd);
  const suspensionEpoch = Date.parse(suspensionAt);

  if (input.attempts.length > schedule.length) {
    throw new RangeError(`a renewal cycle has at most ${schedule.length} collection attempts`);
  }
  for (const status of input.attempts) {
    if (!['pending', 'requires_action', 'processing', 'unknown', 'succeeded', 'failed', 'cancelled', 'expired'].includes(status)) {
      throw new RangeError(`unsupported renewal attempt status: ${String(status)}`);
    }
  }

  if (input.attempts.includes('succeeded')) return { kind: 'settled' };

  const unresolved = input.attempts.findIndex((status) =>
    status === 'pending' || status === 'requires_action' || status === 'processing' || status === 'unknown',
  );
  if (unresolved !== -1) {
    return { kind: 'reconcile', attempt: unresolved as RenewalAttemptNumber };
  }

  if (now >= suspensionEpoch) return { kind: 'suspend', at: suspensionAt };

  const nextAttempt = input.attempts.length as RenewalAttemptNumber;
  if (nextAttempt >= schedule.length) {
    return { kind: 'wait', until: suspensionAt, reason: 'attempts_exhausted' };
  }

  const next = schedule[nextAttempt];
  if (!next) throw new RangeError('renewal attempt sequence is invalid');
  if (now < Date.parse(next.dueAt)) {
    return { kind: 'wait', until: next.dueAt, reason: 'not_due' };
  }
  return { kind: 'attempt', attempt: next.attempt, dueAt: next.dueAt };
}

/** The paid-term boundary used for the decided monthly-upgrade cases. */
export type MonthlyUpgradeSchedule = {
  effectiveAt: string;
  boundary: 'next_monthly_renewal' | 'annual_term_end';
  proration: 'none';
};

/**
 * D4 defers a monthly upgrade until the currently paid term ends and does not
 * prorate. For an annual-to-monthly change, that boundary is the annual term
 * end; for a monthly plan it is the next monthly renewal. Other source
 * intervals are deliberately not guessed here.
 */
export function monthlyUpgradeSchedule(
  currentInterval: 'month' | 'year',
  currentPeriodEnd: Instant,
): MonthlyUpgradeSchedule {
  return {
    effectiveAt: iso(epochOf(currentPeriodEnd, 'currentPeriodEnd')),
    boundary: currentInterval === 'year' ? 'annual_term_end' : 'next_monthly_renewal',
    proration: 'none',
  };
}
