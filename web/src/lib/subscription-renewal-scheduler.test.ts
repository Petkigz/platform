import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import type { SupabaseClient } from '@supabase/supabase-js';

import type { RenewalCycleCursor } from './subscription-renewal-orchestrator.ts';
import {
  createSubscriptionRenewalWorkerLeaseStore,
  RenewalSchedulerStoreError,
  runScheduledSubscriptionRenewalBatch,
  SUBSCRIPTION_RENEWAL_SCHEDULER_BATCH_LIMIT,
  SUBSCRIPTION_RENEWAL_SCHEDULER_LEASE_SECONDS,
} from './subscription-renewal-scheduler.ts';
import type { RenewalWorkerBatchResult, RenewalWorkerCycleResult } from './subscription-renewal-worker.ts';

const root = dirname(fileURLToPath(import.meta.url));
const SUBSCRIPTION = '0b6f3d2e-5a41-4c7e-9d10-3e8f2a6b7c55';
const OTHER_SUBSCRIPTION = '4a4fdc6d-993a-44e9-a1f0-32135c73d27a';
const TOKEN = '33333333-3333-4333-8333-333333333333';
const END = '2026-10-15T12:00:00.000Z';
const CURSOR: RenewalCycleCursor = { subscriptionId: SUBSCRIPTION, currentPeriodEnd: END };
const NEXT_CURSOR: RenewalCycleCursor = { subscriptionId: OTHER_SUBSCRIPTION, currentPeriodEnd: END };

function leaseFixture(over: {
  acquire?: () => Promise<{ kind: 'busy' } | { kind: 'acquired'; token: string; cursor: RenewalCycleCursor | null }>;
  checkpoint?: (args: { token: string; cursor: RenewalCycleCursor | null; leaseSeconds: number }) => Promise<'continued' | 'released' | 'stale'>;
  release?: (token: string) => Promise<'released' | 'stale'>;
} = {}) {
  const calls: Array<{ method: string; args: unknown }> = [];
  const leases = {
    async acquire(seconds: number) {
      calls.push({ method: 'acquire', args: seconds });
      return over.acquire ? over.acquire() : { kind: 'acquired' as const, token: TOKEN, cursor: CURSOR };
    },
    async checkpoint(args: { token: string; cursor: RenewalCycleCursor | null; leaseSeconds: number }) {
      calls.push({ method: 'checkpoint', args });
      return over.checkpoint ? over.checkpoint(args) : 'released' as const;
    },
    async release(token: string) {
      calls.push({ method: 'release', args: token });
      return over.release ? over.release(token) : 'released' as const;
    },
  };
  return { calls, leases };
}

const RESULTS: RenewalWorkerCycleResult[] = [
  { subscriptionId: SUBSCRIPTION, currentPeriodEnd: END, result: { kind: 'settled', source: 'charge' } },
  { subscriptionId: OTHER_SUBSCRIPTION, currentPeriodEnd: END, result: { kind: 'reconcile', attempt: 0, status: 'unknown' } },
  { subscriptionId: null, currentPeriodEnd: null, result: { kind: 'manual_review', reason: 'invalid_cycle' } },
  { subscriptionId: SUBSCRIPTION, currentPeriodEnd: END, result: { kind: 'failed', attempt: 1, status: 'failed', source: 'reconciliation' } },
  { subscriptionId: SUBSCRIPTION, currentPeriodEnd: END, result: { kind: 'suspended', at: END } },
  { subscriptionId: SUBSCRIPTION, currentPeriodEnd: END, result: { kind: 'disabled', reason: 'automatic_renewals_off' } },
  { subscriptionId: SUBSCRIPTION, currentPeriodEnd: END, result: { kind: 'ineligible', reason: 'mandate_missing' } },
  { subscriptionId: SUBSCRIPTION, currentPeriodEnd: END, result: { kind: 'wait', until: END, reason: 'not_due' } },
  { subscriptionId: SUBSCRIPTION, currentPeriodEnd: END, result: { kind: 'claim_lost' } },
  { subscriptionId: SUBSCRIPTION, currentPeriodEnd: END, result: { kind: 'stale' } },
  { subscriptionId: SUBSCRIPTION, currentPeriodEnd: END, result: { kind: 'not_found' } },
];

function completed(nextCursor: RenewalCycleCursor | null, results = RESULTS): RenewalWorkerBatchResult {
  return { kind: 'completed', now: END, scanned: results.length, results, nextCursor };
}

test('the SQL lease adapter validates responses and calls only the restricted lease RPCs', async () => {
  const calls: Array<{ name: string; args: Record<string, unknown> }> = [];
  const db = {
    async rpc(name: string, args: Record<string, unknown>) {
      calls.push({ name, args });
      if (name === 'acquire_subscription_renewal_worker_lease') {
        return { data: { kind: 'acquired', token: TOKEN, cursor: CURSOR }, error: null };
      }
      if (name === 'checkpoint_subscription_renewal_worker_lease') {
        return { data: 'continued', error: null };
      }
      if (name === 'release_subscription_renewal_worker_lease') {
        return { data: 'released', error: null };
      }
      return { data: null, error: { message: 'not found' } };
    },
  } as unknown as Pick<SupabaseClient, 'rpc'>;
  const store = createSubscriptionRenewalWorkerLeaseStore(db);

  assert.deepEqual(await store.acquire(120), { kind: 'acquired', token: TOKEN, cursor: CURSOR });
  assert.equal(await store.checkpoint({ token: TOKEN, cursor: NEXT_CURSOR, leaseSeconds: 120 }), 'continued');
  assert.equal(await store.release(TOKEN), 'released');
  assert.deepEqual(calls, [
    { name: 'acquire_subscription_renewal_worker_lease', args: { p_lease_seconds: 120 } },
    {
      name: 'checkpoint_subscription_renewal_worker_lease',
      args: {
        p_lease_token: TOKEN,
        p_after_current_period_end: END,
        p_after_subscription_id: OTHER_SUBSCRIPTION,
        p_lease_seconds: 120,
      },
    },
    { name: 'release_subscription_renewal_worker_lease', args: { p_lease_token: TOKEN } },
  ]);

  for (const data of [
    null,
    { kind: 'acquired', token: 'not-a-uuid', cursor: null },
    { kind: 'acquired', token: TOKEN, cursor: { subscriptionId: OTHER_SUBSCRIPTION } },
    { kind: 'unknown' },
  ]) {
    const malformed = createSubscriptionRenewalWorkerLeaseStore({
      async rpc() { return { data, error: null }; },
    } as unknown as Pick<SupabaseClient, 'rpc'>);
    await assert.rejects(
      () => malformed.acquire(120),
      (error: unknown) => error instanceof RenewalSchedulerStoreError
        && error.code === 'invalid_lease_response',
    );
  }

  const failed = createSubscriptionRenewalWorkerLeaseStore({
    async rpc() { return { data: null, error: { message: 'secret-bearing database response' } }; },
  } as unknown as Pick<SupabaseClient, 'rpc'>);
  await assert.rejects(
    () => failed.acquire(120),
    (error: unknown) => error instanceof RenewalSchedulerStoreError
      && error.code === 'lease_unavailable'
      && !error.message.includes('secret-bearing'),
  );
});

test('a successful page uses the durable cursor and emits aggregate counts only', async () => {
  const fixture = leaseFixture({
    checkpoint: async () => 'continued',
  });
  let runArgs: unknown;
  const result = await runScheduledSubscriptionRenewalBatch({
    now: END,
    leases: fixture.leases,
    automaticRenewalsEnabled: false,
    limit: 23,
    runBatch: async (args) => {
      runArgs = args;
      return completed(NEXT_CURSOR);
    },
  });

  assert.deepEqual(runArgs, {
    now: END,
    limit: 23,
    cursor: CURSOR,
    automaticRenewalsEnabled: false,
  });
  assert.deepEqual(result, {
    kind: 'completed',
    hasMore: true,
    counters: {
      scanned: 11,
      settled: 1,
      reconcile: 1,
      failed: 1,
      suspended: 1,
      manualReview: 1,
      disabled: 1,
      ineligible: 1,
      wait: 1,
      claimLost: 1,
      stale: 1,
      notFound: 1,
    },
  });
  assert.deepEqual(fixture.calls, [
    { method: 'acquire', args: SUBSCRIPTION_RENEWAL_SCHEDULER_LEASE_SECONDS },
    {
      method: 'checkpoint',
      args: { token: TOKEN, cursor: NEXT_CURSOR, leaseSeconds: SUBSCRIPTION_RENEWAL_SCHEDULER_LEASE_SECONDS },
    },
  ]);
  assert.equal(JSON.stringify(result).includes(SUBSCRIPTION), false, 'aggregate output leaked a subscription id');
  assert.equal(JSON.stringify(result).includes(TOKEN), false, 'aggregate output leaked a lease token');
});

test('the last page resets the durable cursor and releases the lease', async () => {
  const fixture = leaseFixture({ checkpoint: async () => 'released' });
  const result = await runScheduledSubscriptionRenewalBatch({
    now: END,
    leases: fixture.leases,
    automaticRenewalsEnabled: false,
    runBatch: async () => completed(null, []),
  });
  assert.deepEqual(result, {
    kind: 'completed',
    hasMore: false,
    counters: {
      scanned: 0,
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
    },
  });
  assert.deepEqual(fixture.calls[1], {
    method: 'checkpoint',
    args: { token: TOKEN, cursor: null, leaseSeconds: SUBSCRIPTION_RENEWAL_SCHEDULER_LEASE_SECONDS },
  });
});

test('a busy lease skips work and invalid inputs never acquire the lease', async () => {
  const busy = leaseFixture({ acquire: async () => ({ kind: 'busy' }) });
  const run = async (now: string | Date, limit?: number) => runScheduledSubscriptionRenewalBatch({
    now,
    leases: busy.leases,
    automaticRenewalsEnabled: false,
    ...(limit === undefined ? {} : { limit }),
    runBatch: async () => { throw new Error('must not run'); },
  });
  assert.deepEqual(await run(END), { kind: 'busy' });
  assert.equal(busy.calls.length, 1);
  assert.deepEqual(await run('not a date'), { kind: 'failed', code: 'invalid_time' });
  assert.deepEqual(await run(END, 0), { kind: 'failed', code: 'invalid_batch_limit' });
  assert.deepEqual(await run(END, 101), { kind: 'failed', code: 'invalid_batch_limit' });
  assert.equal(busy.calls.length, 1, 'invalid input acquired a lease');
  assert.equal(SUBSCRIPTION_RENEWAL_SCHEDULER_BATCH_LIMIT, 50);
});

test('worker/load failures release without checkpointing and keep the cursor retryable', async () => {
  const fixture = leaseFixture();
  const loadFailed = await runScheduledSubscriptionRenewalBatch({
    now: END,
    leases: fixture.leases,
    automaticRenewalsEnabled: false,
    runBatch: async () => ({ kind: 'load_failed', code: 'cycle_load_failed' }),
  });
  assert.deepEqual(loadFailed, { kind: 'failed', code: 'worker_failed' });
  assert.deepEqual(fixture.calls.slice(1), [{ method: 'release', args: TOKEN }]);

  const threw = leaseFixture();
  const thrown = await runScheduledSubscriptionRenewalBatch({
    now: END,
    leases: threw.leases,
    automaticRenewalsEnabled: false,
    runBatch: async () => { throw new Error('private provider payload'); },
  });
  assert.deepEqual(thrown, { kind: 'failed', code: 'worker_failed' });
  assert.deepEqual(threw.calls.slice(1), [{ method: 'release', args: TOKEN }]);
  assert.equal(JSON.stringify(thrown).includes('private provider payload'), false);
});

test('a lost or failed checkpoint is never reported as completed', async () => {
  for (const checkpoint of [
    async () => 'stale' as const,
    async () => { throw new Error('lease lost'); },
  ]) {
    const fixture = leaseFixture({ checkpoint });
    assert.deepEqual(await runScheduledSubscriptionRenewalBatch({
      now: END,
      leases: fixture.leases,
      automaticRenewalsEnabled: false,
      runBatch: async () => completed(NEXT_CURSOR, []),
    }), { kind: 'failed', code: 'checkpoint_failed' });
  }
});

test('the local renewal handler is unscheduled, bearer-guarded, provider-neutral and code-gated', () => {
  const route = readFileSync(join(root, '..', 'app/api/cron/subscription-renewals/route.ts'), 'utf8');
  const vercel = JSON.parse(readFileSync(join(root, '../../vercel.json'), 'utf8')) as {
    crons?: Array<{ path: string; schedule: string }>;
  };
  const migration = readFileSync(
    join(root, '../../../supabase/migrations/20261281194000_subscription_renewal_worker.sql'),
    'utf8',
  );
  const stateMigration = readFileSync(
    join(root, '../../../supabase/migrations/20261281195000_subscription_renewal_worker_state.sql'),
    'utf8',
  );

  assert.equal((vercel.crons ?? []).some((cron) => cron.path === '/api/cron/subscription-renewals'), false,
    'the local-only renewal handler must not be scheduled until deployed scope is decided');
  assert.match(route, /export async function GET\(request: Request\)/u);
  assert.match(route, /checkScheduler\(request\.headers\.get\('authorization'\), process\.env\.CRON_SECRET\)/u);
  assert.match(route, /process\.env\.SUBSCRIPTION_RENEWALS_ENABLED === 'true'/u);
  assert.match(route, /createRuntimeRecurringPaymentProviderRegistry\(\)/u);
  assert.doesNotMatch(route, /createPaymentProviderRegistry|payments\/registry/u);
  assert.match(migration, /setting_bool\('commerce\.subscriptions', false\)/u);
  assert.match(stateMigration, /enable row level security/u);
  assert.match(stateMigration, /grant execute on function public\.acquire_subscription_renewal_worker_lease\(integer\)\s+to service_role/u);
});
