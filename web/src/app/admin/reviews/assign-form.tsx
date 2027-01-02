'use client';

import { useId, useState } from 'react';

import {
  ASSIGN_SCOPES,
  assignOutcomeOf,
  type AssignRefusal,
  type AssignScope,
  type AssignWords,
  type AssignableReviewer,
} from '@/lib/review-assign';

/**
 * Assign a reviewer to one version.
 *
 * The reviewer list is whatever `fetchAssignableReviewers` returned, which is
 * verified reviewers only. With nobody to choose there is no form: the page
 * says why at its top, once, rather than in every card.
 *
 * It carries no sentence of its own: the page hands it `words` in the
 * reader's language. A refusal is said by its name; a reply that names
 * nothing this form knows, and a request that never came back, are "nobody
 * can say whether that was assigned", and nothing the route or the database
 * wrote is printed. Until 2026-11-29 the database's sentence was printed;
 * a reply that could not be read threw inside the handler, and the form
 * then said nothing at all; and a request that never came back left the
 * button saying "Assigning…" for good.
 *
 * Once a review is assigned the fields are replaced by what was done, with
 * the button under it again: a version may need a second reviewer, of the
 * other kind. The page is not reloaded under the reader, so the sentence
 * stays where it was said; the list of who has the version open is as the
 * page read it until it is loaded again.
 */
export function AssignForm({
  versionId,
  reviewers,
  words,
}: {
  versionId: string;
  reviewers: AssignableReviewer[];
  words: AssignWords;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [reviewerProfileId, setReviewerProfileId] = useState(reviewers[0]?.reviewerProfileId ?? '');
  const [scope, setScope] = useState<AssignScope>('scholarly');
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<AssignRefusal | null>(null);
  const [done, setDone] = useState(false);

  if (reviewers.length === 0) return null;

  if (!open) {
    return (
      <div className="pcon-fields">
        {done && (
          <div className="notice" role="status" data-rasg-done={scope}>
            {words.done}
          </div>
        )}
        {/* A version may need a second reviewer, of the other kind: the button comes back under what was done. */}
        <div>
          <button type="button" className="btn secondary" onClick={() => { setDone(false); setOpen(true); }} data-rasg-open={versionId}>
            {words.assign}
          </button>
        </div>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setRefusal(null);
    if (!reviewerProfileId) {
      setRefusal('choose');
      return;
    }

    setBusy(true);
    let outcome: ReturnType<typeof assignOutcomeOf>;
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ versionId, reviewerProfileId, scope }),
      });
      outcome = assignOutcomeOf(res.status, await res.json().catch(() => null));
    } catch {
      outcome = { ok: false, code: 'unsure' };
    }
    setBusy(false);

    if (!outcome.ok) {
      setRefusal(outcome.code);
      return;
    }
    setDone(true);
    setOpen(false);
  }

  return (
    <form onSubmit={submit} className="pcon-fields" data-rasg-form={versionId}>
      <label htmlFor={`${id}-who`}>{words.reviewer}</label>
      <select id={`${id}-who`} value={reviewerProfileId} onChange={(e) => setReviewerProfileId(e.target.value)} disabled={busy} required>
        {reviewers.map((r) => (
          <option key={r.reviewerProfileId} value={r.reviewerProfileId}>
            {r.displayName ?? words.unnamed}
          </option>
        ))}
      </select>

      <label htmlFor={`${id}-kind`}>{words.scope}</label>
      <select id={`${id}-kind`} value={scope} onChange={(e) => setScope(e.target.value === 'technical' ? 'technical' : 'scholarly')} disabled={busy}>
        {ASSIGN_SCOPES.map((s) => (
          <option key={s} value={s}>{words.scopes[s]}</option>
        ))}
      </select>

      <div className="crq-buttons">
        <button type="submit" className="btn" disabled={busy}>{words.submit}</button>
        {busy && <span className="muted" role="status">{words.working}</span>}
      </div>

      {refusal && (
        <div className="notice error" role="alert" data-rasg-refusal={refusal}>
          {words.refusals[refusal]}
        </div>
      )}
    </form>
  );
}
