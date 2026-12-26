import { NextResponse } from 'next/server';

import { checkScheduler } from '@/lib/cron';
import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/env';
import { createRuntimeRecurringPaymentProviderRegistry } from '@/lib/subscription-renewal-runtime';
import {
  createSubscriptionRenewalWorkerLeaseStore,
  runScheduledSubscriptionRenewalBatch,
  SUBSCRIPTION_RENEWAL_SCHEDULER_BATCH_LIMIT,
} from '@/lib/subscription-renewal-scheduler';
import { createSubscriptionRenewalAttemptStore } from '@/lib/subscription-renewal-attempt-store';
import { runSubscriptionRenewalBatch } from '@/lib/subscription-renewal-worker';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

const NO_STORE = { 'Cache-Control': 'no-store' };

/**
 * Local-only bounded renewal-work entry point. It is deliberately not listed
 * under `crons` in `web/vercel.json`; scheduling awaits separate deployment
 * approval. GET and POST share the same bearer-secret gate for a future
 * scheduler integration. The route registers no recurring provider, and new
 * collection remains off unless a reviewed adapter and both runtime/database
 * gates are explicitly enabled.
 */
async function handleScheduledRun(request: Request) {
  const gate = checkScheduler(request.headers.get('authorization'), process.env.CRON_SECRET);
  if (!gate.ok) {
    return NextResponse.json(gate.body, { status: gate.status, headers: NO_STORE });
  }

  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json(
      { ok: false, code: 'not_configured' },
      { status: 503, headers: NO_STORE },
    );
  }

  try {
    const service = createAdminClient();
    const attemptStore = createSubscriptionRenewalAttemptStore(service);
    const leases = createSubscriptionRenewalWorkerLeaseStore(service);
    const providers = createRuntimeRecurringPaymentProviderRegistry();
    const automaticRenewalsEnabled = process.env.SUBSCRIPTION_RENEWALS_ENABLED === 'true';

    const result = await runScheduledSubscriptionRenewalBatch({
      now: new Date(),
      leases,
      automaticRenewalsEnabled,
      limit: SUBSCRIPTION_RENEWAL_SCHEDULER_BATCH_LIMIT,
      runBatch: (args) => runSubscriptionRenewalBatch({
        now: args.now,
        loader: attemptStore,
        store: attemptStore,
        providers,
        automaticRenewalsEnabled: args.automaticRenewalsEnabled,
        limit: args.limit,
        cursor: args.cursor,
      }),
    });

    if (result.kind === 'failed') {
      console.error(JSON.stringify({
        event: 'subscription_renewal_worker',
        state: 'failed',
        code: result.code,
      }));
      return NextResponse.json(
        { ok: false, code: result.code },
        { status: 503, headers: NO_STORE },
      );
    }

    if (result.kind === 'busy') {
      console.info(JSON.stringify({ event: 'subscription_renewal_worker', state: 'busy' }));
      return NextResponse.json({ ok: true, state: 'busy' }, { headers: NO_STORE });
    }

    const event = {
      event: 'subscription_renewal_worker',
      state: result.hasMore ? 'continued' : 'complete',
      ...result.counters,
    };
    if (result.counters.manualReview > 0) console.warn(JSON.stringify(event));
    else console.info(JSON.stringify(event));

    return NextResponse.json(
      { ok: true, state: event.state, ...result.counters },
      { headers: NO_STORE },
    );
  } catch {
    // Never log raw database/provider errors; they can contain personal data,
    // mandate references or secrets. The safe code is enough to alert operators.
    console.error(JSON.stringify({
      event: 'subscription_renewal_worker',
      state: 'failed',
      code: 'worker_unavailable',
    }));
    return NextResponse.json(
      { ok: false, code: 'worker_unavailable' },
      { status: 503, headers: NO_STORE },
    );
  }
}

export async function GET(request: Request) {
  return handleScheduledRun(request);
}

export async function POST(request: Request) {
  return handleScheduledRun(request);
}
