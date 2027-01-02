'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { fill, formatNumber } from '@/lib/i18n/format';
import type { LocaleCode } from '@/lib/i18n/locales';
import {
  checkLiveRecording,
  checkLiveRecordingRemoval,
  liveEditOutcomeOf,
  type LiveEditRefusal,
} from '@/lib/live-edit';
import type { RecordingWords } from '@/lib/teach-live-words';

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

function recordCounts(receipt: Record<string, unknown> | undefined, announcing: boolean) {
  const notified = receipt?.notified;
  const people = receipt?.people;
  if (
    !Number.isSafeInteger(notified) || !Number.isSafeInteger(people) ||
    Number(notified) < 0 || Number(notified) > Math.min(Number(people), 200)
  ) return null;
  if (
    receipt?.announced !== announcing || typeof receipt.capped !== 'boolean' ||
    receipt.capped !== (Number(people) > 200) || typeof receipt.replaced !== 'boolean'
  ) return null;
  if (!announcing && (Number(notified) !== 0 || Number(people) !== 0 || receipt.capped)) return null;
  return {
    announced: announcing,
    notified: Number(notified),
    people: Number(people),
    capped: receipt.capped,
    replaced: receipt.replaced,
  };
}

/** The teacher made the recording elsewhere; only its private redirect is stored. */
export function RecordingForm({
  sessionId,
  hasRecording,
  locale,
  words,
}: {
  sessionId: string;
  hasRecording: boolean;
  locale: LocaleCode;
  words: RecordingWords;
}) {
  const router = useRouter();
  const inFlight = useRef(false);
  const [mode, setMode] = useState<'closed' | 'attach' | 'remove'>('closed');
  const [url, setUrl] = useState('');
  const [announce, setAnnounce] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<LiveEditRefusal | null>(null);
  const [done, setDone] = useState<string[]>([]);

  function close() {
    if (inFlight.current) return;
    setMode('closed');
    setUrl('');
    setReason('');
    setAnnounce(false);
    setError(null);
  }

  function open(next: 'attach' | 'remove') {
    if (inFlight.current) return;
    setMode(next);
    setError(null);
    setDone([]);
  }

  async function submitAttach() {
    if (inFlight.current) return;
    setError(null);
    setDone([]);
    const payload = { action: 'attach', sessionId, url, announce };
    const checked = checkLiveRecording(payload);
    if (!checked.ok) {
      setError(checked.code);
      return;
    }

    inFlight.current = true;
    setBusy(true);
    const result = await send(payload);
    inFlight.current = false;
    setBusy(false);
    if (!result.ok) {
      setError(result.code);
      return;
    }
    if (result.note !== 'attached') {
      setError('unsure');
      return;
    }
    const receipt = recordCounts(result.receipt, announce);
    if (!receipt) {
      setError('unsure');
      return;
    }

    const messages = [receipt.replaced ? words.replaced : words.attached];
    const number = (value: number) => formatNumber(locale, value);
    if (!receipt.announced) messages.push(words.quiet);
    else messages.push(fill(words.receipt, { notified: number(receipt.notified), people: number(receipt.people) }));
    if (receipt.capped) messages.push(fill(words.limit, { cap: number(200) }));
    setDone(messages);
    close();
    router.refresh();
  }

  async function submitRemove() {
    if (inFlight.current) return;
    setError(null);
    setDone([]);
    const payload = { action: 'remove', sessionId, reason };
    const checked = checkLiveRecordingRemoval(payload);
    if (!checked.ok) {
      setError(checked.code);
      return;
    }

    inFlight.current = true;
    setBusy(true);
    const result = await send(payload);
    inFlight.current = false;
    setBusy(false);
    if (!result.ok) {
      setError(result.code);
      return;
    }
    if (result.note !== 'removed') {
      setError('unsure');
      return;
    }
    setDone([words.removed]);
    close();
    router.refresh();
  }

  if (mode === 'closed') {
    return (
      <div className="tliv-recording-control">
        {done.length > 0 && (
          <div className="tliv-result" role="status" data-tliv-done="recording">
            {done.map((sentence, index) => <p key={index}>{sentence}</p>)}
          </div>
        )}
        <div className="tliv-actions" data-tliv-recording="actions">
          <button
            type="button"
            className="btn ghost tiny"
            onClick={() => open('attach')}
            aria-label={hasRecording ? words.replace : words.add}
            data-tliv-act="open-recording"
          >
            {hasRecording ? words.replace : words.add}
          </button>
          {hasRecording && (
            <button
              type="button"
              className="btn ghost tiny"
              onClick={() => open('remove')}
              aria-label={words.remove}
              data-tliv-act="open-remove-recording"
            >
              {words.remove}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'remove') {
    return (
      <div className="tliv-inline-form" data-tliv-form="remove-recording">
        <div className="tliv-stack">
          <h3>{words.remove}</h3>
          <p className="notice warn">{words.removeWarning}</p>
          <label htmlFor={`tliv-remove-reason-${sessionId}`}>{words.removeReason}</label>
          <textarea
            id={`tliv-remove-reason-${sessionId}`}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={2000}
            rows={3}
            dir="auto"
            aria-describedby={`tliv-remove-hint-${sessionId}`}
          />
          <p className="muted" id={`tliv-remove-hint-${sessionId}`}>{words.refusals.reason}</p>
          {error && <p className="notice error" role="alert" data-tliv-refusal="remove"><bdi dir="auto">{words.refusals[error]}</bdi></p>}
          <div className="tliv-actions">
            <button type="button" className="btn" onClick={submitRemove} disabled={busy} data-tliv-act="remove-recording">
              {busy ? words.removing : words.removeIt}
            </button>
            <button type="button" className="btn ghost tiny" onClick={close} disabled={busy}>{words.keep}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="tliv-inline-form" data-tliv-form="attach-recording">
      <div className="tliv-stack">
        <h3>{hasRecording ? words.replace : words.add}</h3>
        <label htmlFor={`tliv-recording-url-${sessionId}`}>{words.where}</label>
        <input
          id={`tliv-recording-url-${sessionId}`}
          type="url"
          inputMode="url"
          autoComplete="url"
          maxLength={2048}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          dir="ltr"
        />
        <p className="muted"><bdi dir="auto">{words.help}</bdi></p>
        <label className="tliv-check" htmlFor={`tliv-recording-announce-${sessionId}`}>
          <input
            id={`tliv-recording-announce-${sessionId}`}
            type="checkbox"
            checked={announce}
            onChange={(event) => setAnnounce(event.target.checked)}
          />
          <span>{words.announce}</span>
        </label>
        {error && <p className="notice error" role="alert" data-tliv-refusal="attach"><bdi dir="auto">{words.refusals[error]}</bdi></p>}
        <div className="tliv-actions">
          <button type="button" className="btn" onClick={submitAttach} disabled={busy || !url.trim()} data-tliv-act="attach-recording">
            {busy ? words.saving : words.attach}
          </button>
          <button type="button" className="btn ghost tiny" onClick={close} disabled={busy}>{words.cancel}</button>
        </div>
      </div>
    </div>
  );
}
