'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { fill, formatNumber } from '@/lib/i18n/format';
import type { LocaleCode } from '@/lib/i18n/locales';
import {
  checkLiveCancellation,
  liveAudienceReadOf,
  liveEditOutcomeOf,
  type LiveAudience,
  type LiveEditRefusal,
} from '@/lib/live-edit';
import type { CancelWords } from '@/lib/teach-live-words';

async function ask(payload: Record<string, unknown>) {
  try {
    const response = await fetch('/api/teach/live', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return liveAudienceReadOf(response.status, await response.json().catch(() => null));
  } catch {
    return { ok: false as const, code: 'unsure' as const };
  }
}

async function send(payload: Record<string, unknown>) {
  try {
    const response = await fetch('/api/teach/live', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return liveEditOutcomeOf(response.status, await response.json().catch(() => null));
  } catch {
    return { ok: false as const, code: 'unsure' as const };
  }
}

/** Ask who would be told, and why, before taking the one-way action. */
export function CancelClass({
  courseId,
  sessionId,
  locale,
  words,
}: {
  courseId: string;
  sessionId: string;
  locale: LocaleCode;
  words: CancelWords;
}) {
  const router = useRouter();
  const inFlight = useRef(false);
  const [open, setOpen] = useState(false);
  const [audience, setAudience] = useState<LiveAudience | null>(null);
  const [reading, setReading] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<LiveEditRefusal | null>(null);

  async function openForm() {
    if (inFlight.current) return;
    setOpen(true);
    setAudience(null);
    setReason('');
    setError(null);
    setReading(true);
    const read = await ask({ action: 'audience', sessionId });
    setReading(false);
    if (!read.ok) {
      setError(read.code);
      return;
    }
    setAudience(read.audience);
  }

  function close() {
    if (inFlight.current) return;
    setOpen(false);
    setReason('');
    setError(null);
    setAudience(null);
  }

  async function confirm() {
    if (inFlight.current || !audience || !audience.cancellable) return;
    setError(null);
    const payload = { action: 'cancel', sessionId, reason };
    const checked = checkLiveCancellation(payload);
    if (!checked.ok) {
      setError(checked.code);
      return;
    }

    inFlight.current = true;
    setBusy(true);
    const done = await send(payload);
    inFlight.current = false;
    setBusy(false);
    if (!done.ok) {
      setError(done.code);
      return;
    }
    if (done.note !== 'cancelled') {
      setError('unsure');
      return;
    }

    const receipt = done.receipt;
    const notified = receipt?.notified;
    const people = receipt?.people;
    const capped = receipt?.capped;
    if (
      !Number.isSafeInteger(notified) || !Number.isSafeInteger(people) ||
      Number(notified) < 0 || Number(notified) > Math.min(Number(people), 200) ||
      typeof capped !== 'boolean' || capped !== (Number(people) > 200)
    ) {
      setError('unsure');
      return;
    }
    const query = new URLSearchParams({
      cancelled: sessionId,
      notified: String(notified),
      people: String(people),
      capped: capped ? '1' : '0',
    });
    router.replace(`/teach/${courseId}/live?${query.toString()}`);
  }

  if (!open) {
    return (
      <button
        type="button"
        className="btn ghost tiny"
        onClick={openForm}
        aria-label={words.trigger}
        data-tliv-act="ask-cancel"
      >
        {words.trigger}
      </button>
    );
  }

  const number = (value: number) => formatNumber(locale, value);
  const stats = audience && fill(words.stats, {
    learners: number(audience.learners),
    people: number(audience.people),
  });
  const limit = audience?.capped && fill(words.limit, {
    cap: number(audience.cap),
    willTell: number(audience.willTell),
    people: number(audience.people),
  });

  return (
    <div className="tliv-inline-form" data-tliv-form="cancel">
      <div className="tliv-stack">
        <p className="notice warn">{words.warning}</p>
        {reading && <p className="muted" role="status">{words.checking}</p>}
        {stats && <p className="notice" role="status" data-tliv-audience>{stats}</p>}
        {limit && <p className="notice warn" data-tliv-limit>{limit}</p>}
        {!reading && error === 'unsure' && <p className="notice warn" role="alert">{words.unread}</p>}
        {error && error !== 'unsure' && <p className="notice error" role="alert" data-tliv-refusal="cancel">{words.refusals[error]}</p>}
        {audience && !audience.cancellable ? <p className="notice warn">{words.cannot}</p> : null}

        {audience?.cancellable && (
          <>
            <label htmlFor={`tliv-cancel-reason-${sessionId}`}>{words.reason}</label>
            <textarea
              id={`tliv-cancel-reason-${sessionId}`}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={2000}
              rows={3}
              aria-describedby={`tliv-cancel-hint-${sessionId}`}
            />
            <p className="muted" id={`tliv-cancel-hint-${sessionId}`}>{words.refusals.reason}</p>
          </>
        )}

        <div className="tliv-actions">
          {audience?.cancellable ? (
            <>
              <button
                type="button"
                className="btn"
                onClick={confirm}
                disabled={busy || reading || !audience || !reason.trim()}
                data-tliv-act="confirm-cancel"
              >
                {busy ? words.busy : words.confirm}
              </button>
              <button type="button" className="btn ghost tiny" onClick={close} disabled={busy}>
                {words.keep}
              </button>
            </>
          ) : (
            <button type="button" className="btn ghost tiny" onClick={close} disabled={busy}>
              {words.keep}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
