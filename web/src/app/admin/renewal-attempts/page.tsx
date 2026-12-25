import Link from 'next/link';
import { redirect } from 'next/navigation';

import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/env';
import { parseRenewalAttemptOperationPage } from '@/lib/subscription-renewal-operations';
import { createRuntimeRecurringPaymentProviderRegistry, selectedRecurringPaymentProvider } from '@/lib/subscription-renewal-runtime';
import { parseMandateRevocationFollowupPage } from '@/lib/subscription-mandate-revocations';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { MandateRevocationOperations } from './mandate-revocation-operations';
import { RenewalAttemptOperations } from './renewal-attempt-operations';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/iu;

export default async function RenewalAttemptOperationsPage({
  searchParams,
}: {
  searchParams: Promise<{
    afterCreatedAt?: string;
    afterAttemptId?: string;
    revocationAfterCreatedAt?: string;
    revocationAfterId?: string;
  }>;
}) {
  if (!isSupabaseConfigured()) redirect('/');
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in?next=/admin/renewal-attempts');

  const [{ data: finance, error: financeError }, { data: platform, error: platformError }] = await Promise.all([
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'finance_admin' }),
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'platform_admin' }),
  ]);
  if (financeError || platformError || (finance !== true && platform !== true)) redirect('/admin');

  const params = await searchParams;
  const afterCreatedAt = params.afterCreatedAt ?? null;
  const afterAttemptId = params.afterAttemptId ?? null;
  const revocationAfterCreatedAt = params.revocationAfterCreatedAt ?? null;
  const revocationAfterId = params.revocationAfterId ?? null;
  if ((afterCreatedAt === null) !== (afterAttemptId === null)
      || (afterCreatedAt !== null && (!ISO_INSTANT.test(afterCreatedAt)
        || !Number.isFinite(Date.parse(afterCreatedAt))))
      || (afterAttemptId !== null && !UUID.test(afterAttemptId))
      || (revocationAfterCreatedAt === null) !== (revocationAfterId === null)
      || (revocationAfterCreatedAt !== null && (!ISO_INSTANT.test(revocationAfterCreatedAt)
        || !Number.isFinite(Date.parse(revocationAfterCreatedAt))))
      || (revocationAfterId !== null && !UUID.test(revocationAfterId))) {
    redirect('/admin/renewal-attempts');
  }

  if (!isServiceRoleConfigured()) {
    return (
      <div className="container section">
        <p className="eyebrow"><Link href="/admin">Administration</Link></p>
        <h1>Renewal attempt operations</h1>
        <div className="notice warn" role="status">The private operations service is not configured. No attempt or mandate-revocation details were read.</div>
      </div>
    );
  }

  const service = createAdminClient();
  let page = null;
  let readFailed = false;
  try {
    const { data, error } = await service.rpc('list_subscription_renewal_attempt_operations', {
      p_after_created_at: afterCreatedAt,
      p_after_attempt_id: afterAttemptId,
      p_limit: 50,
    } as never);
    page = error ? null : parseRenewalAttemptOperationPage(data);
    readFailed = error !== null || page === null;
  } catch {
    readFailed = true;
  }

  let revocationPage = null;
  let revocationReadFailed = false;
  try {
    const { data, error } = await service.rpc('list_subscription_renewal_mandate_revocation_followups', {
      p_after_created_at: revocationAfterCreatedAt,
      p_after_id: revocationAfterId,
      p_limit: 50,
    } as never);
    revocationPage = error ? null : parseMandateRevocationFollowupPage(data);
    revocationReadFailed = error !== null || revocationPage === null;
  } catch {
    revocationReadFailed = true;
  }

  const next = page?.nextCursor;
  const nextHref = next
    ? `/admin/renewal-attempts?afterCreatedAt=${encodeURIComponent(next.createdAt)}&afterAttemptId=${encodeURIComponent(next.attemptId)}`
    : null;
  const nextRevocation = revocationPage?.nextCursor;
  const nextRevocationHref = nextRevocation
    ? `/admin/renewal-attempts?revocationAfterCreatedAt=${encodeURIComponent(nextRevocation.createdAt)}&revocationAfterId=${encodeURIComponent(nextRevocation.id)}`
    : null;
  const registry = createRuntimeRecurringPaymentProviderRegistry();
  const availableProviderIds = revocationPage?.followups
    .filter((followup) => selectedRecurringPaymentProvider(registry, followup.providerId) !== null)
    .map((followup) => followup.providerId) ?? [];

  return (
    <div className="container section">
      <p className="eyebrow"><Link href="/admin">Administration</Link> · <Link href="/admin/renewals">Renewal projection</Link></p>
      <h1>Renewal attempt operations</h1>
      <p className="lede">
        Private finance/platform operations for unresolved recurring-payment attempts. This queue can reconcile a
        provider-confirmed outcome and record manual review; it cannot invent a payment result, settle by hand, or
        authorize another charge.
      </p>
      <div className="notice warn" role="note">
        Provider references and idempotency keys are restricted operational data. Do not copy them into tickets,
        chat, or general logs. No provider is currently registered, so reconciliation is expected to remain unavailable.
      </div>
      {readFailed ? (
        <div className="notice error" role="alert">The private attempt queue could not be read. No details were shown.</div>
      ) : page?.attempts.length ? (
        <RenewalAttemptOperations attempts={page.attempts} />
      ) : (
        <p className="empty">No unresolved renewal attempts are in the current page.</p>
      )}
      <nav aria-label="Renewal attempt pages" style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
        {afterCreatedAt && <Link href="/admin/renewal-attempts">First page</Link>}
        {nextHref && <Link href={nextHref}>Next page</Link>}
      </nav>

      <section aria-labelledby="mandate-revocation-title" style={{ marginTop: '3rem' }}>
        <h2 id="mandate-revocation-title">Provider-side mandate revocation follow-up</h2>
        <p className="lede">
          Local renewal authority is already withdrawn for these cases. This private queue retains the opaque provider
          reference only while external revocation is unresolved; manual review cannot mark a provider mandate revoked.
        </p>
        <div className="notice warn" role="note">
          The recurring-provider registry is empty. No provider call or scheduled retry is enabled; unresolved cases
          remain here until a reviewed adapter is configured and an authorized operator reconciles them.
        </div>
        {revocationReadFailed ? (
          <div className="notice error" role="alert">The private revocation queue could not be read. No details were shown.</div>
        ) : revocationPage?.followups.length ? (
          <MandateRevocationOperations
            followups={revocationPage.followups}
            availableProviderIds={availableProviderIds}
          />
        ) : (
          <p className="empty">No unresolved provider-side mandate revocations are in the current page.</p>
        )}
        <nav aria-label="Mandate revocation follow-up pages" style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          {revocationAfterCreatedAt && <Link href="/admin/renewal-attempts">First page</Link>}
          {nextRevocationHref && <Link href={nextRevocationHref}>Next page</Link>}
        </nav>
      </section>
    </div>
  );
}
