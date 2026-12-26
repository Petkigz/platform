import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  RENEWAL_ATTEMPT_COUNT,
  RENEWAL_GRACE_DAYS,
  RENEWAL_RETRY_DAYS,
  monthlyUpgradeSchedule,
  hasSubscriptionAccess,
  nextRenewalDecision,
  renewalAttemptSchedule,
  renewalSuspensionAt,
  subscriptionAccessUntil,
  type RenewalAttemptStatus,
} from './subscription-renewal-policy.ts';

const PERIOD_END = '2026-10-15T12:00:00.000Z';
const atDay = (days: number) => new Date(Date.parse(PERIOD_END) + days * 24 * 60 * 60 * 1000).toISOString();

test('the due-date collection and three retries follow the decided UTC schedule', () => {
  assert.equal(RENEWAL_ATTEMPT_COUNT, 4, 'the initial collection is followed by three retries');
  assert.equal(RENEWAL_GRACE_DAYS, 7);
  assert.deepEqual(RENEWAL_RETRY_DAYS, [1, 3, 5]);
  assert.deepEqual(renewalAttemptSchedule(PERIOD_END), [
    { attempt: 0, dueAt: PERIOD_END },
    { attempt: 1, dueAt: atDay(1) },
    { attempt: 2, dueAt: atDay(3) },
    { attempt: 3, dueAt: atDay(5) },
  ]);
  assert.equal(renewalSuspensionAt(PERIOD_END), atDay(7));
});

test('the next action waits, attempts only when due, and suspends at the grace boundary', () => {
  const decide = (days: number, attempts: RenewalAttemptStatus[] = []) =>
    nextRenewalDecision({ periodEnd: PERIOD_END, now: atDay(days), attempts });

  assert.deepEqual(decide(-0.01), { kind: 'wait', until: PERIOD_END, reason: 'not_due' });
  assert.deepEqual(decide(0), { kind: 'attempt', attempt: 0, dueAt: PERIOD_END });
  assert.deepEqual(decide(0.5, ['failed']), { kind: 'wait', until: atDay(1), reason: 'not_due' });
  assert.deepEqual(decide(1, ['failed']), { kind: 'attempt', attempt: 1, dueAt: atDay(1) });
  assert.deepEqual(decide(2, ['failed', 'failed']), { kind: 'wait', until: atDay(3), reason: 'not_due' });
  assert.deepEqual(decide(3, ['failed', 'failed']), { kind: 'attempt', attempt: 2, dueAt: atDay(3) });
  assert.deepEqual(decide(5, ['failed', 'failed', 'failed']), { kind: 'attempt', attempt: 3, dueAt: atDay(5) });
  assert.deepEqual(decide(6, ['failed', 'failed', 'failed', 'failed']), {
    kind: 'wait', until: atDay(7), reason: 'attempts_exhausted',
  });
  assert.deepEqual(decide(7, ['failed', 'failed', 'failed', 'failed']), { kind: 'suspend', at: atDay(7) });
});

test('only renewal-eligible plans retain access through 168 hours; cancellation keeps paid time only', () => {
  const graceEnd = atDay(7);
  assert.equal(subscriptionAccessUntil(PERIOD_END, 'active', true), graceEnd);
  assert.equal(subscriptionAccessUntil(PERIOD_END, 'past_due', true), graceEnd);
  assert.equal(subscriptionAccessUntil(PERIOD_END, 'active'), PERIOD_END);
  assert.equal(subscriptionAccessUntil(PERIOD_END, 'past_due', false), PERIOD_END);
  assert.equal(hasSubscriptionAccess({ periodEnd: PERIOD_END, now: atDay(-0.001), status: 'active', renewalEligible: true }), true);
  assert.equal(hasSubscriptionAccess({ periodEnd: PERIOD_END, now: PERIOD_END, status: 'active', renewalEligible: true }), true);
  assert.equal(hasSubscriptionAccess({ periodEnd: PERIOD_END, now: new Date(Date.parse(graceEnd) - 1).toISOString(), status: 'active', renewalEligible: true }), true);
  assert.equal(hasSubscriptionAccess({ periodEnd: PERIOD_END, now: graceEnd, status: 'active', renewalEligible: true }), false);
  assert.equal(hasSubscriptionAccess({ periodEnd: PERIOD_END, now: graceEnd, status: 'active' }), false);
  assert.equal(subscriptionAccessUntil(PERIOD_END, 'cancelled', true), PERIOD_END);
  assert.equal(hasSubscriptionAccess({ periodEnd: PERIOD_END, now: atDay(-0.001), status: 'cancelled', renewalEligible: true }), true);
  assert.equal(hasSubscriptionAccess({ periodEnd: PERIOD_END, now: PERIOD_END, status: 'cancelled', renewalEligible: true }), false);
  assert.equal(subscriptionAccessUntil(PERIOD_END, 'paused', true), null);
  assert.equal(subscriptionAccessUntil(PERIOD_END, 'expired', true), null);
  assert.equal(hasSubscriptionAccess({ periodEnd: atDay(20), now: PERIOD_END, status: 'expired', renewalEligible: true }), false);
});

test('pending or unknown provider outcomes block another charge until reconciled', () => {
  for (const status of ['pending', 'requires_action', 'processing', 'unknown'] as const) {
    assert.deepEqual(
      nextRenewalDecision({ periodEnd: PERIOD_END, now: atDay(7), attempts: ['failed', status] }),
      { kind: 'reconcile', attempt: 1 },
      `${status} must not be mistaken for a failed charge`,
    );
  }
});

test('a confirmed success settles the renewal and failure-like terminal results allow only the next scheduled attempt', () => {
  assert.deepEqual(
    nextRenewalDecision({ periodEnd: PERIOD_END, now: atDay(7), attempts: ['failed', 'succeeded'] }),
    { kind: 'settled' },
  );
  for (const status of ['cancelled', 'expired'] as const) {
    assert.deepEqual(
      nextRenewalDecision({ periodEnd: PERIOD_END, now: atDay(3), attempts: ['failed', status] }),
      { kind: 'attempt', attempt: 2, dueAt: atDay(3) },
    );
  }
});

test('monthly upgrades take effect at the next monthly renewal without proration', () => {
  const monthlyBoundary = '2026-11-15T12:00:00.000Z';
  assert.deepEqual(monthlyUpgradeSchedule('month', monthlyBoundary), {
    effectiveAt: monthlyBoundary,
    boundary: 'next_monthly_renewal',
    proration: 'none',
  });
});

test('an annual-to-monthly upgrade waits until the annual term ends without proration', () => {
  const annualBoundary = '2027-10-15T12:00:00.000Z';
  assert.deepEqual(monthlyUpgradeSchedule('year', annualBoundary), {
    effectiveAt: annualBoundary,
    boundary: 'annual_term_end',
    proration: 'none',
  });
});

test('invalid dates and impossible attempt counts are rejected', () => {
  assert.throws(() => renewalAttemptSchedule('not-a-date'), /periodEnd/u);
  assert.throws(() => monthlyUpgradeSchedule('month', 'not-a-date'), /currentPeriodEnd/u);
  assert.throws(() => nextRenewalDecision({ periodEnd: PERIOD_END, now: PERIOD_END, attempts: ['failed', 'failed', 'failed', 'failed', 'failed'] }), /at most 4/u);
});
