'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { formatMinor } from '@/lib/money';
import type { RenewalAttemptOperation, RenewalReviewReason } from '@/lib/subscription-renewal-operations';

const REVIEW_REASONS: Array<{ code: RenewalReviewReason; label: string }> = [
  { code: 'provider_unavailable', label: 'Provider unavailable' },
  { code: 'status_unknown', label: 'Outcome still unknown' },
  { code: 'amount_mismatch', label: 'Amount mismatch' },
  { code: 'cancellation_race', label: 'Cancellation race' },
  { code: 'callback_missing', label: 'Callback missing' },
  { code: 'operator_review', label: 'Operator review' },
  { code: 'other', label: 'Other' },
];

type Reply = { ok?: unknown; code?: unknown; status?: unknown };

export function RenewalAttemptOperations({ attempts }: { attempts: RenewalAttemptOperation[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ id: string; text: string; error: boolean } | null>(null);

  async function send(attemptId: string, payload: Record<string, string>, key: string) {
    if (busy !== null) return;
    setBusy(key);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/renewal-attempts', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ attemptId, ...payload }),
      });
      const result = await response.json().catch(() => null) as Reply | null;
      if (!response.ok || result?.ok !== true) {
        const text = result?.code === 'provider_unavailable'
          ? 'No approved recurring provider is available for this attempt. The attempt remains unresolved.'
          : result?.code === 'attempt_terminal'
            ? 'This attempt already has a terminal outcome; refresh the queue.'
            : result?.code === 'audit_unconfirmed'
              ? 'The action may have changed the attempt, but its audit record could not be confirmed. Refresh before acting again.'
              : result?.code === 'origin'
                ? 'This action must come from the same site.'
                : 'The operation could not be confirmed. Refresh the queue before trying again.';
        setMessage({ id: attemptId, text, error: true });
        router.refresh();
        return;
      }
      const status = typeof result.status === 'string' ? result.status.replaceAll('_', ' ') : 'recorded';
      setMessage({ id: attemptId, text: `Operation recorded: ${status}.`, error: false });
      router.refresh();
    } catch {
      setMessage({ id: attemptId, text: 'The operation could not be confirmed. Refresh the queue before trying again.', error: true });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid" data-renewal-attempt-operations>
      {attempts.map((attempt) => (
        <article className="card" key={attempt.attemptId} data-renewal-attempt={attempt.attemptId}>
          <div className="outline-h" style={{ alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ marginTop: 0 }}>{attempt.planName ?? 'Subscription renewal'}</h2>
              <p className="muted" style={{ margin: 0 }}>
                Attempt {attempt.attempt + 1} · {attempt.providerId} · {attempt.status.replaceAll('_', ' ')}
              </p>
            </div>
            <span className="badge neutral">{attempt.review?.status.replaceAll('_', ' ') ?? 'unreviewed'}</span>
          </div>
          <dl className="plan-lines">
            <div><dt>Subscription</dt><dd><code>{attempt.subscriptionId}</code></dd></div>
            <div><dt>Paid period end</dt><dd>{new Date(attempt.currentPeriodEnd).toLocaleString('en', { timeZone: 'UTC' })} UTC</dd></div>
            <div><dt>Subscription state</dt><dd>{attempt.subscriptionStatus}</dd></div>
            <div><dt>Attempt amount</dt><dd>{formatMinor(attempt.amountMinor, attempt.currency)}</dd></div>
            <div><dt>Claimed</dt><dd>{new Date(attempt.claimedAt).toLocaleString('en', { timeZone: 'UTC' })} UTC</dd></div>
            <div><dt>Last observed</dt><dd>{new Date(attempt.lastObservedAt).toLocaleString('en', { timeZone: 'UTC' })} UTC</dd></div>
            {attempt.safeErrorCode && <div><dt>Safe outcome code</dt><dd><code>{attempt.safeErrorCode}</code></dd></div>}
          </dl>

          <details>
            <summary>Private provider reconciliation references</summary>
            <p className="muted">Restricted operational data. Do not copy into tickets, chat, or general logs.</p>
            <p>Idempotency key: <code>{attempt.idempotencyKey}</code></p>
            <p>Provider reference: <code>{attempt.providerReference ?? 'not returned'}</code></p>
          </details>

          {attempt.review && (
            <details open={attempt.review.status === 'in_review'}>
              <summary>Private manual-review notes</summary>
              <p>Reason: <code>{attempt.review.reasonCode}</code></p>
              <p className="muted">Opened: {new Date(attempt.review.openedAt).toLocaleString('en', { timeZone: 'UTC' })} UTC</p>
              {attempt.review.privateNote && <p style={{ whiteSpace: 'pre-wrap' }}>{attempt.review.privateNote}</p>}
            </details>
          )}

          <div className="grid cols-2" style={{ marginTop: '1rem' }}>
            <button
              className="btn secondary"
              type="button"
              disabled={busy !== null}
              onClick={() => void send(attempt.attemptId, { action: 'reconcile' }, `reconcile:${attempt.attemptId}`)}
            >
              {busy === `reconcile:${attempt.attemptId}` ? 'Checking provider…' : 'Reconcile by original key'}
            </button>
            <form onSubmit={(event) => {
              event.preventDefault();
              const values = new FormData(event.currentTarget);
              const reasonCode = String(values.get('reasonCode') ?? '');
              const privateNote = String(values.get('privateNote') ?? '');
              const action = attempt.review ? 'acknowledge' : 'review';
              void send(attempt.attemptId, { action, reasonCode, privateNote }, `review:${attempt.attemptId}`);
            }}>
              <label>Review reason
                <select name="reasonCode" defaultValue={attempt.review?.reasonCode ?? 'operator_review'} disabled={busy !== null}>
                  {REVIEW_REASONS.map((reason) => <option key={reason.code} value={reason.code}>{reason.label}</option>)}
                </select>
              </label>
              <label>Private note (required, max 1,200 characters)
                <textarea name="privateNote" rows={3} maxLength={1200} required defaultValue={attempt.review?.privateNote ?? ''} disabled={busy !== null} />
              </label>
              <button className="btn" type="submit" disabled={busy !== null}>
                {busy === `review:${attempt.attemptId}`
                  ? 'Saving…'
                  : attempt.review ? 'Acknowledge / update review' : 'Open manual review'}
              </button>
            </form>
          </div>
          <p className="muted" style={{ marginBottom: 0 }}>
            Manual review cannot mark a payment failed, settle it, restore access, or authorize another charge.
            Only a provider-confirmed terminal result closes the case.
          </p>
          {message?.id === attempt.attemptId && (
            <p className={`notice ${message.error ? 'error' : ''}`} role={message.error ? 'alert' : 'status'}>
              {message.text}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}
