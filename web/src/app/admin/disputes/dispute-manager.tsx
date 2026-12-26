'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { formatMinor } from '@/lib/money';

type Dispute = {
  id: string;
  financial_transaction_id: string;
  order_id: string | null;
  dispute_type: string;
  provider: string;
  provider_reference: string | null;
  disputed_amount_minor: string | number;
  currency_code: string;
  status: string;
  opened_at: string;
  resolution_notes: string | null;
};

type Chargeback = {
  id: string;
  payment_dispute_id: string;
  financial_transaction_id: string;
  provider_reference: string;
  amount_minor: string | number;
  currency_code: string;
  recorded_at: string;
};

export function DisputeManager({
  disputes,
  chargebacks,
  chargebacksReady,
}: {
  disputes: Dispute[];
  chargebacks: Chargeback[];
  chargebacksReady: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function send(payload: Record<string, unknown>, key: string) {
    setBusy(key);
    setMessage(null);
    setNotice(null);
    try {
      const response = await fetch('/api/admin/disputes', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (!response.ok || result?.ok !== true) {
        setMessage(result?.message ?? 'Could not update dispute.');
        return;
      }
      setNotice(payload.action === 'record_chargeback'
        ? 'Chargeback recorded in the internal ledger based on your provider-confirmation attestation. This app did not verify the provider event, submit anything to the provider, or initiate a transfer.'
        : 'Dispute record updated. Provider submission is a separate step.');
      router.refresh();
    } catch {
      setMessage('Could not reach dispute service.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      {message && <div className="notice" role="alert">{message}</div>}
      {notice && <div className="notice" role="status">{notice}</div>}
      <section className="section-sm">
        <h2>Open a case</h2>
        <p className="muted">Record a dispute notice against an internal transaction. This case log does not submit evidence to a provider.</p>
        <div className="card" style={{ padding: '1.25rem' }}>
          <form onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            void send({
              action: 'open',
              transactionId: String(data.get('transactionId') ?? ''),
              orderId: String(data.get('orderId') ?? ''),
              type: String(data.get('type') ?? ''),
              amountMinor: String(data.get('amountMinor') ?? ''),
              currencyCode: String(data.get('currencyCode') ?? '').toUpperCase(),
              providerReference: String(data.get('providerReference') ?? ''),
            }, 'open');
          }}>
            <label>Financial transaction UUID<input name="transactionId" required placeholder="UUID" /></label>
            <label>Order UUID (optional)<input name="orderId" placeholder="UUID" /></label>
            <label>Dispute type
              <select name="type" defaultValue="chargeback">
                <option value="chargeback">Chargeback</option>
                <option value="fraud">Fraud</option>
                <option value="unauthorised">Unauthorised</option>
                <option value="not_received">Not received</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label>Disputed amount, minor units<input name="amountMinor" required pattern="[1-9][0-9]*" inputMode="numeric" /></label>
            <label>Currency<input name="currencyCode" required minLength={3} maxLength={3} defaultValue="UGX" /></label>
            <label>Provider reference<input name="providerReference" maxLength={300} /></label>
            <button className="btn" disabled={busy !== null}>{busy === 'open' ? 'Opening…' : 'Open dispute record'}</button>
          </form>
        </div>
      </section>

      <section className="section-sm">
        <h2>Dispute cases</h2>
        {disputes.length === 0
          ? <p className="empty">No payment disputes recorded.</p>
          : <div className="grid cols-2">{disputes.map((dispute) => {
            const recordedChargebacks = chargebacks.filter((entry) => entry.payment_dispute_id === dispute.id);
            return (
              <article className="card" key={dispute.id}>
                <div className="outline-h">
                  <h3>{dispute.dispute_type}</h3>
                  <span className="badge neutral">{dispute.status}</span>
                </div>
                <p>{dispute.provider} · {formatMinor(String(dispute.disputed_amount_minor), dispute.currency_code)}</p>
                <p className="muted">Opened {new Date(dispute.opened_at).toLocaleDateString()}</p>
                <p><code>{dispute.financial_transaction_id}</code></p>
                {dispute.order_id && <p>Order <code>{dispute.order_id}</code></p>}
                {dispute.provider_reference && <p>Original provider reference <code>{dispute.provider_reference}</code></p>}
                {dispute.resolution_notes && <div className="notice">{dispute.resolution_notes}</div>}

                {recordedChargebacks.length > 0 && (
                  <section aria-label="Recorded provider chargebacks">
                    <h4>Recorded chargebacks</h4>
                    {recordedChargebacks.map((entry) => (
                      <div className="notice" key={entry.id}>
                        <p>{formatMinor(String(entry.amount_minor), entry.currency_code)} · event <code>{entry.provider_reference}</code></p>
                        <p className="muted">Ledger transaction <code>{entry.financial_transaction_id}</code> · recorded {new Date(entry.recorded_at).toLocaleDateString()}</p>
                      </div>
                    ))}
                  </section>
                )}

                {dispute.status === 'lost' && (
                  <section className="section-sm" aria-label="Record a provider-confirmed chargeback">
                    <h4>Record a provider-confirmed chargeback</h4>
                    {!chargebacksReady
                      ? <p className="notice" role="status">Chargeback recording is unavailable because the database migration is not installed or its API schema has not refreshed.</p>
                      : <>
                        <p className="muted">
                          This writes an internal settled ledger debit and payer-statement movement. It does not contact the provider or initiate a transfer. First verify the completed event in the provider&apos;s records and retain its evidence in restricted storage; enter only the evidence reference here.
                        </p>
                        <form onSubmit={(event) => {
                          event.preventDefault();
                          const data = new FormData(event.currentTarget);
                          void send({
                            action: 'record_chargeback',
                            disputeId: dispute.id,
                            amountMinor: String(data.get('chargebackAmountMinor') ?? ''),
                            providerReference: String(data.get('chargebackProviderReference') ?? ''),
                            evidenceReference: String(data.get('evidenceReference') ?? ''),
                            reason: String(data.get('chargebackReason') ?? ''),
                            providerConfirmed: data.get('providerConfirmed') === 'on',
                          }, `chargeback:${dispute.id}`);
                        }}>
                          <label>Confirmed chargeback amount, minor units
                            <input name="chargebackAmountMinor" required pattern="[1-9][0-9]*" inputMode="numeric" maxLength={19} defaultValue={String(dispute.disputed_amount_minor)} />
                          </label>
                          <label>Provider event reference (not the original capture reference)
                            <input name="chargebackProviderReference" required maxLength={300} />
                          </label>
                          <label>Restricted evidence reference (no evidence upload here)
                            <input name="evidenceReference" required maxLength={500} />
                          </label>
                          <label>Written reason
                            <textarea name="chargebackReason" required maxLength={1000} rows={2} />
                          </label>
                          <label>
                            <input name="providerConfirmed" type="checkbox" required />
                            I verified that the provider has already recorded this chargeback and the evidence is retained.
                          </label>
                          <button className="btn" disabled={busy !== null}>
                            {busy === `chargeback:${dispute.id}` ? 'Recording…' : 'Record confirmed chargeback'}
                          </button>
                        </form>
                      </>}
                  </section>
                )}

                {dispute.status === 'open' && (
                  <form onSubmit={(event) => {
                    event.preventDefault();
                    const notes = String(new FormData(event.currentTarget).get('notes') ?? '');
                    void send({ action: 'update', disputeId: dispute.id, status: 'under_review', notes }, `review:${dispute.id}`);
                  }}>
                    <label>Review note<input name="notes" required maxLength={1000} /></label>
                    <button className="btn secondary" disabled={busy !== null}>Start review</button>
                  </form>
                )}
                {['under_review', 'evidence_submitted'].includes(dispute.status) && (
                  <form onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    void send({
                      action: 'update',
                      disputeId: dispute.id,
                      status: String(data.get('status') ?? ''),
                      notes: String(data.get('notes') ?? ''),
                    }, `resolve:${dispute.id}`);
                  }}>
                    <label>Next state
                      <select name="status" defaultValue={dispute.status === 'under_review' ? 'evidence_submitted' : 'won'}>
                        {dispute.status === 'under_review' && <option value="evidence_submitted">Evidence submitted</option>}
                        <option value="won">Won</option>
                        <option value="lost">Lost</option>
                        <option value="withdrawn">Withdrawn</option>
                      </select>
                    </label>
                    <label>Written note<textarea name="notes" required maxLength={1000} rows={2} /></label>
                    <button className="btn" disabled={busy !== null}>
                      {busy === `resolve:${dispute.id}` ? 'Saving…' : 'Update dispute'}
                    </button>
                  </form>
                )}
              </article>
            );
          })}</div>}
      </section>
    </>
  );
}
