import assert from 'node:assert/strict';
import test from 'node:test';
import { checkOfflineClock, OFFLINE_CLOCK_ROLLBACK_TOLERANCE_MS, serverClockAnchor } from './offline-clock.ts';

const issuedAt = '2026-10-15T12:00:00.000Z';
const expiresAt = '2026-11-14T12:00:00.000Z';
const reading = (now: string, lastObservedAt = issuedAt) => ({
  issuedAt,
  lastObservedAt,
  expiresAt,
  now: new Date(now),
});
const reasonOf = (decision: ReturnType<typeof checkOfflineClock>) => decision.ok ? null : decision.reason;

test('the offline lease uses a monotonic high-water mark for ordinary clock drift', () => {
  const first = checkOfflineClock(reading('2026-10-16T12:00:00.000Z'));
  assert.equal(first.ok, true);
  assert.equal(first.ok && first.lastObservedAt, '2026-10-16T12:00:00.000Z');

  // A small backwards adjustment is within the five-minute tolerance, but it
  // cannot lower the trusted high-water timestamp or extend the lease.
  const slight = checkOfflineClock(reading(
    '2026-10-16T11:58:00.000Z',
    '2026-10-16T12:00:00.000Z',
  ));
  assert.equal(slight.ok, true);
  assert.equal(slight.ok && slight.effectiveNow, Date.parse('2026-10-16T12:00:00.000Z'));
  assert.equal(slight.ok && slight.lastObservedAt, '2026-10-16T12:00:00.000Z');
});

test('a material clock rollback is refused instead of extending a save', () => {
  const lastSeen = '2026-10-20T12:00:00.000Z';
  const refused = checkOfflineClock(reading('2026-10-20T11:54:59.999Z', lastSeen));
  assert.deepEqual(refused, { ok: false, reason: 'clock', lastObservedAt: lastSeen });
  assert.equal(OFFLINE_CLOCK_ROLLBACK_TOLERANCE_MS, 5 * 60 * 1000);
});

test('forward clock movement expires early and a later rollback stays locked', () => {
  const forward = checkOfflineClock(reading('2026-11-20T12:00:00.000Z', issuedAt));
  assert.equal(forward.ok, false);
  assert.equal(forward.reason, 'expired');
  if (!forward.ok && forward.reason === 'expired') {
    assert.equal(forward.lastObservedAt, '2026-11-20T12:00:00.000Z');
  }

  const rolledBack = checkOfflineClock(reading('2026-11-01T12:00:00.000Z', '2026-11-20T12:00:00.000Z'));
  assert.equal(rolledBack.ok, false);
  assert.equal(rolledBack.reason, 'clock');
});

test('expiry is exclusive, and unreadable or unbounded leases fail closed', () => {
  const exact = checkOfflineClock(reading(expiresAt));
  assert.equal(exact.ok, false);
  assert.equal(exact.reason, 'expired');

  assert.equal(reasonOf(checkOfflineClock({ ...reading('2026-10-16T12:00:00.000Z'), expiresAt: 'never' })), 'unreadable');
  assert.equal(reasonOf(checkOfflineClock({ ...reading('2026-10-16T12:00:00.000Z'), expiresAt: issuedAt })), 'unreadable');
});

test('an online status check supplies a trusted server-time anchor without a playback key', () => {
  const anchor = serverClockAnchor('2026-10-20T12:00:00.000Z', expiresAt);
  assert.equal(anchor.ok, true);
  assert.equal(anchor.ok && anchor.lastObservedAt, '2026-10-20T12:00:00.000Z');
  assert.equal(reasonOf(serverClockAnchor('bad', expiresAt)), 'unreadable');
  assert.equal(reasonOf(serverClockAnchor('2026-11-15T00:00:00.000Z', expiresAt)), 'expired');
});
