/**
 * Local-time checks for offline saves.
 *
 * A browser clock is not a trusted clock. The most we can do while disconnected
 * is keep a monotonic high-water mark in IndexedDB, refuse a large backwards
 * jump, and use the later of the device time and the last observed time. This
 * catches ordinary clock changes but is not tamper-proof: a person who can edit
 * browser storage can reset the high-water mark too. Online, the API's server
 * time is authoritative and refreshes the mark.
 */

export const OFFLINE_CLOCK_ROLLBACK_TOLERANCE_MS = 5 * 60 * 1000;

export type OfflineClockReading = {
  issuedAt: string;
  lastObservedAt: string;
  expiresAt: string;
  now: Date;
};

export type OfflineClockDecision =
  | { ok: true; effectiveNow: number; lastObservedAt: string }
  | { ok: false; reason: 'expired' | 'clock' | 'unreadable'; lastObservedAt?: string };

export function checkOfflineClock(reading: OfflineClockReading): OfflineClockDecision {
  const issuedAt = Date.parse(reading.issuedAt);
  const lastObservedAt = Date.parse(reading.lastObservedAt);
  const expiresAt = Date.parse(reading.expiresAt);
  const now = reading.now.getTime();

  if (![issuedAt, lastObservedAt, expiresAt, now].every(Number.isFinite) || expiresAt <= issuedAt) {
    return { ok: false, reason: 'unreadable' };
  }

  // A forward clock change can expire a copy early, but must never extend it.
  // If the user later moves the clock back, fail closed until an online
  // validation supplies a fresh server-time anchor.
  if (now + OFFLINE_CLOCK_ROLLBACK_TOLERANCE_MS < lastObservedAt) {
    return { ok: false, reason: 'clock', lastObservedAt: reading.lastObservedAt };
  }

  const effectiveNow = Math.max(now, lastObservedAt, issuedAt);
  const nextLastObservedAt = Math.max(now, lastObservedAt);
  if (effectiveNow >= expiresAt) {
    return {
      ok: false,
      reason: 'expired',
      lastObservedAt: new Date(nextLastObservedAt).toISOString(),
    };
  }

  return {
    ok: true,
    effectiveNow,
    lastObservedAt: new Date(nextLastObservedAt).toISOString(),
  };
}

/** Server time starts a new trusted offline clock window after an online check. */
export function serverClockAnchor(serverTime: string, expiresAt: string): OfflineClockDecision {
  const serverNow = Date.parse(serverTime);
  const expiry = Date.parse(expiresAt);
  if (!Number.isFinite(serverNow) || !Number.isFinite(expiry)) {
    return { ok: false, reason: 'unreadable' };
  }
  if (expiry <= serverNow) return { ok: false, reason: 'expired' };
  return {
    ok: true,
    effectiveNow: serverNow,
    lastObservedAt: new Date(serverNow).toISOString(),
  };
}
