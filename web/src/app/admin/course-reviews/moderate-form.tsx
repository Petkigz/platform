'use client';

import { useState } from 'react';

import { queueOutcomeOf, type QueueRefusal, type QueueWords } from '@/lib/review-queue';

/**
 * Publish or withdraw one held review.
 *
 * Two buttons and one field. The reason is required to withdraw and is the
 * sentence the learner reads, so the label says that out loud — a withdrawal
 * with no explanation looks like a bug from the other side, and the person who
 * wrote it has no way to ask what happened except through the support desk.
 *
 * It carries no sentence of its own: the page hands it `words` in the
 * reader's language. A refusal is said by its name; a reply that names
 * nothing this form knows, and a request that never came back, are "nobody
 * can say whether that was recorded", and nothing the route or the database
 * wrote is printed.
 *
 * It sends `read`, the review's clock as the page read it, so that a review
 * the learner has changed since is not published unread.
 *
 * Once a decision is recorded the controls are replaced by what was done and
 * stay there. The page is not reloaded under the reader: until 2026-11-29 it
 * was, and the sentence saying what had happened went with the card.
 */
export function ModerateForm({
  reviewId,
  read,
  max,
  words,
}: {
  reviewId: string;
  read: string;
  max: number;
  words: QueueWords;
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [refusal, setRefusal] = useState<QueueRefusal | null>(null);
  const [done, setDone] = useState<'visible' | 'withdrawn' | null>(null);

  async function decide(state: 'visible' | 'withdrawn') {
    if (busy || done) return;
    setRefusal(null);
    if (state === 'withdrawn' && !note.trim()) {
      setRefusal('reason');
      return;
    }

    setBusy(true);
    let outcome: ReturnType<typeof queueOutcomeOf>;
    try {
      const res = await fetch('/api/admin/course-reviews', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ reviewId, state, read, note: note.trim() || undefined }),
      });
      outcome = queueOutcomeOf(res.status, await res.json().catch(() => null));
    } catch {
      outcome = { ok: false, code: 'unsure' };
    }
    setBusy(false);

    if (!outcome.ok) {
      setRefusal(outcome.code);
      return;
    }
    setDone(state);
  }

  if (done) {
    return (
      <div className="notice" role="status" data-crq-done={done}>
        {done === 'visible' ? words.published : words.withdrawn}
      </div>
    );
  }

  return (
    <div className="crq-decide" data-crq-form={reviewId}>
      <label htmlFor={`note-${reviewId}`}>{words.reasonLabel}</label>
      <input
        id={`note-${reviewId}`}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={max}
        dir="auto"
        aria-describedby={`note-hint-${reviewId}`}
        disabled={busy}
      />
      <p className="muted" id={`note-hint-${reviewId}`}>{words.reasonHint}</p>

      <div className="crq-buttons">
        <button type="button" className="btn" disabled={busy} onClick={() => decide('visible')}>
          {words.publish}
        </button>
        <button type="button" className="btn secondary" disabled={busy} onClick={() => decide('withdrawn')}>
          {words.withdraw}
        </button>
        {busy && <span className="muted" role="status">{words.working}</span>}
      </div>

      {refusal && (
        <div className="notice error" role="alert" data-crq-refusal={refusal}>
          {words.refusals[refusal]}
        </div>
      )}
    </div>
  );
}
