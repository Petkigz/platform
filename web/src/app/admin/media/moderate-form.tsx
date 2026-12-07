'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

type ModerationAction = 'quarantine' | 'withdraw' | 'verify';
type ModerationResponse = { ok?: boolean; error?: string };

const REQUEST_TIMEOUT_MS = 30_000;

/**
 * What staff can do about one uploaded master: finish it, hold it, or end it.
 *
 * A reason is required for the two that take something away, and the wording says
 * why: these are the actions somebody asks about months later, when the person
 * who took them has forgotten and the file is gone from every screen. The
 * database refuses a withdrawal without one too, so this is not a formality the
 * API would waive.
 *
 * Verifying needs no reason. It is not a judgement about the content; it is a
 * statement that the bytes the teacher sent actually arrived, checked against
 * storage before anything is confirmed.
 */
export function ModerateForm({
  assetId,
  canVerify,
}: {
  assetId: string;
  /** Only a `pending` upload has anything to verify. */
  canVerify: boolean;
}) {
  const router = useRouter();
  const [refreshPending, startTransition] = useTransition();
  const [busyAction, setBusyAction] = useState<ModerationAction | null>(null);
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [tone, setTone] = useState<'info' | 'error'>('info');
  const busy = busyAction !== null || refreshPending;

  async function act(action: ModerationAction) {
    if (busyAction !== null) return;
    setMessage(null);

    if (action !== 'verify' && reason.trim().length === 0) {
      setTone('error');
      setMessage('Say why in writing. A takedown with no reason cannot be defended later.');
      return;
    }

    setBusyAction(action);
    const controller = new AbortController();
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(
          action === 'verify' ? { action, assetId } : { action, assetId, reason },
        ),
        signal: controller.signal,
      });
      const json = (await res.json().catch(() => null)) as ModerationResponse | null;

      if (!res.ok || json?.ok !== true) {
        setTone('error');
        setMessage(
          typeof json?.error === 'string'
            ? json.error
            : 'The server did not confirm that action. Refresh the queue before retrying; it may already have been recorded.',
        );
        return;
      }

      setTone('info');
      setReason('');
      setMessage(
        action === 'verify'
          ? 'Verified and available. The object is in storage at the size that was declared, so it can now be attached to a lesson and encoded.'
          : action === 'quarantine'
            ? 'Quarantined. It stops being servable now, and every rendition derived from it stops with it.'
            : 'Withdrawn. The row is tombstoned and the object survives, because a rights request may have to be matched to it later.',
      );
      startTransition(() => router.refresh());
    } catch {
      setTone('error');
      setMessage(
        timedOut
          ? 'The request took too long. Refresh the queue before retrying; the action may already have been recorded.'
          : 'The server could not be reached. Refresh the queue before retrying; the action may already have been recorded.',
      );
    } finally {
      clearTimeout(timeout);
      setBusyAction(null);
    }
  }

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }} aria-busy={busy}>
      {canVerify && (
        <div>
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => void act('verify')}
          >
            {busyAction === 'verify' ? 'Checking storage…' : 'Verify and make available'}
          </button>
          <p className="muted" style={{ fontSize: '0.9rem', marginTop: '0.35rem' }}>
            Asks storage whether the file arrived and whether it is the size the
            teacher declared. Nothing is confirmed until both answers are yes.
          </p>
        </div>
      )}

      <div>
        <label className="eyebrow" htmlFor={`reason-${assetId}`}>
          Reason (required to quarantine or withdraw)
        </label>
        <input
          id={`reason-${assetId}`}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          maxLength={2000}
          placeholder="Rights complaint reference, report number, what was found"
          style={{ width: '100%' }}
          disabled={busy}
        />
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn secondary"
          disabled={busy}
          onClick={() => void act('quarantine')}
        >
          {busyAction === 'quarantine' ? 'Quarantining…' : 'Quarantine — hold it for review'}
        </button>
        <button
          type="button"
          className="btn danger"
          disabled={busy}
          onClick={() => void act('withdraw')}
        >
          {busyAction === 'withdraw' ? 'Withdrawing…' : 'Withdraw — end its use'}
        </button>
      </div>

      {message && (
        <p
          className={tone === 'error' ? 'notice error' : 'notice info'}
          role={tone === 'error' ? 'alert' : 'status'}
          aria-live={tone === 'error' ? 'assertive' : 'polite'}
        >
          {message}
        </p>
      )}
    </div>
  );
}
