import Link from 'next/link';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { DisputeManager } from './dispute-manager';

export const dynamic = 'force-dynamic';

export default async function DisputesPage() {
  if (!isSupabaseConfigured()) redirect('/');
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in?next=/admin/disputes');

  const [{ data: platform }, { data: finance }] = await Promise.all([
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'platform_admin' }),
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'finance_admin' }),
  ]);
  if (platform !== true && finance !== true) redirect('/admin');

  const [disputeResult, chargebackResult] = await Promise.all([
    supabase.from('payment_disputes')
      .select('id,financial_transaction_id,order_id,dispute_type,provider,provider_reference,disputed_amount_minor,currency_code,status,opened_at,resolution_notes')
      .order('opened_at', { ascending: false }),
    supabase.from('payment_dispute_chargebacks')
      .select('id,payment_dispute_id,financial_transaction_id,provider_reference,amount_minor,currency_code,recorded_at')
      .order('recorded_at', { ascending: false }),
  ]);

  if (disputeResult.error) throw new Error(disputeResult.error.message);
  const chargebackFeatureUnavailable = ['42P01', 'PGRST205'].includes(chargebackResult.error?.code ?? '');
  if (chargebackResult.error && !chargebackFeatureUnavailable) throw new Error(chargebackResult.error.message);

  return (
    <div className="container section">
      <p className="eyebrow"><Link href="/admin">Administration</Link></p>
      <h1>Payment disputes</h1>
      <p className="lede">Track provider disputes and internal review. Recording or resolving a case here does not submit evidence to the provider or move funds.</p>
      <DisputeManager
        disputes={(disputeResult.data ?? []) as never[]}
        chargebacks={(chargebackResult.data ?? []) as never[]}
        chargebacksReady={!chargebackResult.error}
      />
      <p style={{ marginTop: '1.5rem' }}><Link href="/admin">Back to administration</Link></p>
    </div>
  );
}
