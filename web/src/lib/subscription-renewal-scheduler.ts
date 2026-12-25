/**
 * Durable, single-page scheduler boundary for the provider-neutral renewal
 * worker. The database lease prevents overlapping invocations and stores a
 * keyset cursor only after a page has fully completed. An uncertain run keeps
 * its prior cursor; the durable attempt ledger makes the page safe to replay.
 *
 * This module does not register a recurring provider or enable collection.
 */

import type { SupabaseClient } from '@supabase/supabase-js';

import type { RenewalCycleCursor } from './subscription-renewal-orchestrator.ts';
import type {
  RenewalWorkerBatchResult,
  RenewalWorkerCycleResult,
} from './subscription-renewal-worker.ts';

export const SUBSCRIPTION_RENEWAL_SCHEDULER_LEASE_SECONDS = 120;
export const SUBSCRIPTION_RENEWAL_SCHEDULER_BATCH_LIMIT = 50;
export const SUBSCRIPTION_RENEWAL_SCHEDULER_MAX_BATCH_LIMIT = 100;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/iu;

export type RenewalWorkerLease =
  | { kind: 'busy' }
  | { kind: 'acquired'; token: string; cursor: RenewalCycleCursor | null };

export type RenewalWorkerLeaseStore = {
  acquire(leaseSeconds: number): Promise<RenewalWorkerLease>;
  checkpoint(args: {
    token: string;
    cursor: RenewalCycleCursor | null;
    leaseSeconds: number;
  }): Promise<'continued' | 'released' | 'stale'>;
  release(token: string): Promise<'released' | 'stale'>;
};

export type RenewalSchedulerFailureCode =
  | 'invalid_time'
  | 'invalid_batch_limit'
  | 'lease_unavailable'
  | 'worker_failed'
  | 'checkpoint_failed';

export class RenewalSchedulerStoreError extends Error {
  readonly code: 'lease_unavailable' | 'invalid_lease_response';

  constructor(code: RenewalSchedulerStoreError['code']) {
    super(code);
    this.name = 'RenewalSchedulerStoreError';
    this.code = code;
  }
}

/** Aggregate-only telemetry: intentionally excludes subscription IDs, amounts,
 * provider references, mandate references, and raw database/provider errors. */
export type RenewalSchedulerCounters = {
  scanned: number;
  settled: number;
  reconcile: number;
  failed: number;
  suspended: number;
  manualReview: number;
  disabled: number;
  ineligible: number;
  wait: number;
  claimLost: number;
  stale: number;
  notFound: number;
};

export type RenewalSchedulerResult =
  | { kind: 'busy' }
  | {
      kind: 'completed';
      hasMore: boolean;
      counters: RenewalSchedulerCounters;
    }
  | {
      kind: 'failed';
      code: RenewalSchedulerFailureCode;
    };

export type RenewalWorkerBatchRunner = (args: {
  now: string;
  limit: number;
  cursor: RenewalCycleCursor | null;
  automaticRenewalsEnabled: boolean;
}) => Promise<RenewalWorkerBatchResult>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isInstant(value: unknown): value is string {
  return typeof value === 'string'
    && ISO_INSTANT.test(value)
    && Number.isFinite(Date.parse(value));
}

function isCursor(value: unknown): value is RenewalCycleCursor {
  return isRecord(value)
    && typeof value.subscriptionId === 'string'
    && UUID.test(value.subscriptionId)
    && isInstant(value.currentPeriodEnd);
}

function parseLease(value: unknown): RenewalWorkerLease | null {
  if (!isRecord(value)) return null;
  if (value.kind === 'busy') return { kind: 'busy' };
  if (value.kind !== 'acquired'
      || typeof value.token !== 'string'
      || !UUID.test(value.token)
      || (value.cursor !== null && !isCursor(value.cursor))) return null;
  return {
    kind: 'acquired',
    token: value.token,
    cursor: value.cursor as RenewalCycleCursor | null,
  };
}

function normalizeTime(now: string | Date): string | null {
  try {
    const value = now instanceof Date ? now.toISOString() : now;
    if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) return null;
    return new Date(value).toISOString();
  } catch {
    return null;
  }
}

function summarize(results: readonly RenewalWorkerCycleResult[]): RenewalSchedulerCounters {
  const counters: RenewalSchedulerCounters = {
    scanned: results.length,
    settled: 0,
    reconcile: 0,
    failed: 0,
    suspended: 0,
    manualReview: 0,
    disabled: 0,
    ineligible: 0,
    wait: 0,
    claimLost: 0,
    stale: 0,
    notFound: 0,
  };

  for (const { result } of results) {
    switch (result.kind) {
      case 'settled': counters.settled += 1; break;
      case 'reconcile': counters.reconcile += 1; break;
      case 'failed': counters.failed += 1; break;
      case 'suspended': counters.suspended += 1; break;
      case 'manual_review': counters.manualReview += 1; break;
      case 'disabled': counters.disabled += 1; break;
      case 'ineligible': counters.ineligible += 1; break;
      case 'wait': counters.wait += 1; break;
      case 'claim_lost': counters.claimLost += 1; break;
      case 'stale': counters.stale += 1; break;
      case 'not_found': counters.notFound += 1; break;
    }
  }
  return counters;
}

/**
 * Use the service-role-only lease RPCs. The state table itself is never granted
 * to the service role; all cursor/lease changes go through these functions.
 */
export function createSubscriptionRenewalWorkerLeaseStore(
  client: Pick<SupabaseClient, 'rpc'>,
): RenewalWorkerLeaseStore {
  return {
    async acquire(leaseSeconds) {
      let result: { data: unknown; error: unknown };
      try {
        result = await client.rpc('acquire_subscription_renewal_worker_lease', {
          p_lease_seconds: leaseSeconds,
        });
      } catch {
        throw new RenewalSchedulerStoreError('lease_unavailable');
      }
      if (result.error) throw new RenewalSchedulerStoreError('lease_unavailable');
      const lease = parseLease(result.data);
      if (!lease) throw new RenewalSchedulerStoreError('invalid_lease_response');
      return lease;
    },

    async checkpoint({ token, cursor, leaseSeconds }) {
      let result: { data: unknown; error: unknown };
      try {
        result = await client.rpc('checkpoint_subscription_renewal_worker_lease', {
          p_lease_token: token,
          p_after_current_period_end: cursor?.currentPeriodEnd ?? null,
          p_after_subscription_id: cursor?.subscriptionId ?? null,
          p_lease_seconds: leaseSeconds,
        });
      } catch {
        throw new RenewalSchedulerStoreError('lease_unavailable');
      }
      if (result.error) throw new RenewalSchedulerStoreError('lease_unavailable');
      if (result.data === 'continued' || result.data === 'released' || result.data === 'stale') {
        return result.data;
      }
      throw new RenewalSchedulerStoreError('invalid_lease_response');
    },

    async release(token) {
      let result: { data: unknown; error: unknown };
      try {
        result = await client.rpc('release_subscription_renewal_worker_lease', {
          p_lease_token: token,
        });
      } catch {
        throw new RenewalSchedulerStoreError('lease_unavailable');
      }
      if (result.error) throw new RenewalSchedulerStoreError('lease_unavailable');
      if (result.data === 'released' || result.data === 'stale') return result.data;
      throw new RenewalSchedulerStoreError('invalid_lease_response');
    },
  };
}

/**
 * Run one bounded, ordered page under a durable lease. A failed page does not
 * advance its cursor. A completed page checkpoints its continuation cursor, or
 * resets the scan and releases when no further page exists.
 */
export async function runScheduledSubscriptionRenewalBatch(input: {
  now: string | Date;
  leases: RenewalWorkerLeaseStore;
  runBatch: RenewalWorkerBatchRunner;
  automaticRenewalsEnabled: boolean;
  limit?: number;
}): Promise<RenewalSchedulerResult> {
  const now = normalizeTime(input.now);
  if (now === null) return { kind: 'failed', code: 'invalid_time' };

  const limit = input.limit ?? SUBSCRIPTION_RENEWAL_SCHEDULER_BATCH_LIMIT;
  if (!Number.isInteger(limit)
      || limit < 1
      || limit > SUBSCRIPTION_RENEWAL_SCHEDULER_MAX_BATCH_LIMIT) {
    return { kind: 'failed', code: 'invalid_batch_limit' };
  }

  let lease: RenewalWorkerLease;
  try {
    lease = await input.leases.acquire(SUBSCRIPTION_RENEWAL_SCHEDULER_LEASE_SECONDS);
  } catch {
    return { kind: 'failed', code: 'lease_unavailable' };
  }
  if (lease.kind === 'busy') return { kind: 'busy' };

  const releaseWithoutAdvancing = async () => {
    try {
      await input.leases.release(lease.token);
    } catch {
      // The original cursor remains the recovery point. An unresponsive
      // release is bounded by the database lease expiry.
    }
  };

  let batch: RenewalWorkerBatchResult;
  try {
    batch = await input.runBatch({
      now,
      limit,
      cursor: lease.cursor,
      automaticRenewalsEnabled: input.automaticRenewalsEnabled,
    });
  } catch {
    await releaseWithoutAdvancing();
    return { kind: 'failed', code: 'worker_failed' };
  }

  if (batch.kind === 'load_failed') {
    await releaseWithoutAdvancing();
    return { kind: 'failed', code: 'worker_failed' };
  }

  let checkpoint: 'continued' | 'released' | 'stale';
  try {
    checkpoint = await input.leases.checkpoint({
      token: lease.token,
      cursor: batch.nextCursor,
      leaseSeconds: SUBSCRIPTION_RENEWAL_SCHEDULER_LEASE_SECONDS,
    });
  } catch {
    return { kind: 'failed', code: 'checkpoint_failed' };
  }

  const expected = batch.nextCursor === null ? 'released' : 'continued';
  if (checkpoint !== expected) return { kind: 'failed', code: 'checkpoint_failed' };

  return {
    kind: 'completed',
    hasMore: batch.nextCursor !== null,
    counters: summarize(batch.results),
  };
}
