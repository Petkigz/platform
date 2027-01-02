'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import type { MandateRevocationFollowup } from '@/lib/subscription-mandate-revocations';

const REASON_LABELS: Record<MandateRevocationFollowup['reasonCode'], string> = {
  user_opt_out: 'Payer withdrew renewal consent',
  account_closed: 'Consenting account closed',
  subscription_ended: 'Subscription ended',
  replaced: 'Authorization reference replaced',
  enrollment_stale: 'Enrollment became ineligible',
  local_authorization_exists: 'Another authorization already exists',
  provider_reference_mismatch: 'Provider enrollment reference mismatch',
  terms_changed: 'Renewal terms changed during setup',
  prior_revocation_pending: 'A prior mandate revocation is unresolved',
};

type Reply = { ok?: unknown; code?: unknown; status?: unknown };

type Message = { id: string; text: string; error: boolean };

export function MandateRevocationOperations({
  followups,
  availableProviderIds,
}: {
  followups: MandateRevocationFollowup[];
  availableProviderIds: string[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const available = new Set(availableProviderIds);

  async function send(followupId: string, payload: Record<string, string>, key: string) {
    if (busy !== null) return;
    setBusy(key);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/mandate-revocations', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ followupId, ...payload }),
      });
      const result = await response.json().catch(() => null) as Reply | null;
      if (!response.ok || result?.ok !== true) {
        const text = result?.code === 'provider_unavailable'
          ? 'No approved recurring provider is configured. The follow-up remains queued; no provider was contacted.'
          : result?.code === 'followup_busy'
            ? 'Another private operation is handling this follow-up. Refresh before trying again.'
            : result?.code === 'already_resolved'
              ? 'Provider revocation was already confirmed. Refresh the queue.'
              : result?.code === 'audit_unconfirmed'
                ? 'The provider result could not be recorded. This case remains unresolved; refresh before retrying.'
                : 'The private operation could not be confirmed. Refresh the queue before trying again.';
        setMessage({ id: followupId, text, error: true });
        router.refresh();
        return;
      }
      const status = typeof result.status === 'string' ? result.status : 'recorded';
      const text = payload.action === 'review'
        ? 'Private review note recorded. This does not confirm provider-side revocation.'
        : status === 'revoked'
          ? 'Provider revocation was confirmed and the stored provider reference was erased.'
          : `Provider revocation is still ${status}; the private follow-up remains open.`;
      setMessage({ id: followupId, text, error: false });
      router.refresh();
    } catch {
      setMessage({ id: followupId, text: 'The private operation could not be confirmed. Refresh the queue before trying again.', error: true });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid" data-mandate-revocation-operations>
      {followups.map((followup) => (
        <article className="card" key={followup.id} data-mandate-revocation={followup.id}>
          <div className="outline-h" style={{ alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ marginTop: 0 }}>Provider-side mandate revocation</h3>
              <p className="muted" style={{ margin: 0 }}>
                {followup.providerId} · {followup.status.replaceAll('_', ' ')} · {REASON_LABELS[followup.reasonCode]}
              </p>
            </div>
            <span className="badge neutral">{followup.attemptCount} provider check(s)</span>
          </div>
          <dl className="plan-lines">
            {followup.subscriptionId && <div><dt>Subscription</dt><dd><code>{followup.subscriptionId}</code></dd></div>}
            <div><dt>Queued</dt><dd>{new Date(followup.createdAt).toLocaleString('en', { timeZone: 'UTC' })} UTC</dd></div>
            {followup.lastAttemptedAt && (
              <div><dt>Last provider check</dt><dd>{new Date(followup.lastAttemptedAt).toLocaleString('en', { timeZone: 'UTC' })} UTC</dd></div>
            )}
            {followup.safeResultCode && <div><dt>Safe result code</dt><dd><code>{followup.safeResultCode}</code></dd></div>}
            {followup.reviewedAt && (
              <div><dt>Last private review</dt><dd>{new Date(followup.reviewedAt).toLocaleString('en', { timeZone: 'UTC' })} UTC</dd></div>
            )}
          </dl>
          {followup.privateNote && (
            <details open>
              <summary>Private follow-up note</summary>
              <p style={{ whiteSpace: 'pre-wrap' }}>{followup.privateNote}</p>
            </details>
          )}
          <p className="muted">
            The provider reference is not displayed. It is sent only from this server to a registered recurring
            adapter and is erased after provider-confirmed revocation. A note cannot resolve the case.
          </p>
          <div className="grid cols-2" style={{ marginTop: '1rem' }}>
            <div>
              {available.has(followup.providerId) ? (
                <button
                  className="btn secondary"
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void send(followup.id, { action: 'reconcile' }, `reconcile:${followup.id}`)}
                >
                  {busy === `reconcile:${followup.id}` ? 'Checking provider…' : 'Request provider revocation'}
                </button>
              ) : (
                <p className="notice warn" role="status">No recurring provider is configured; no provider call is available.</p>
              )}
            </div>
            <form onSubmit={(event) => {
              event.preventDefault();
              const values = new FormData(event.currentTarget);
              const privateNote = String(values.get('privateNote') ?? '');
              void send(followup.id, { action: 'review', privateNote }, `review:${followup.id}`);
            }}>
              <label>Private follow-up note (required, max 1,200 characters)
                <textarea
                  name="privateNote"
                  rows={3}
                  maxLength={1200}
                  required
                  defaultValue={followup.privateNote ?? ''}
                  disabled={busy !== null}
                />
              </label>
              <button className="btn" type="submit" disabled={busy !== null}>
                {busy === `review:${followup.id}` ? 'Saving…' : 'Record private review'}
              </button>
            </form>
          </div>
          {message?.id === followup.id && (
            <p className={`notice ${message.error ? 'error' : ''}`} role={message.error ? 'alert' : 'status'}>
              {message.text}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}
