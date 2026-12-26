'use client';

import { createContext, useContext, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import {
  ASSESSMENT_NOTES_MAX,
  AUTHORIZATION_STATUSES,
  CONFLICT_ASSESSMENTS,
  REVIEWER_NOTE_MAX,
  SETTABLE_REVIEWER_STATUSES,
  type ConflictStatus,
  type QualificationDecision as Decision,
  type ReviewerStatus,
} from '@/lib/review';
import {
  checkDeskAssessment,
  checkDeskGrant,
  checkDeskQualification,
  checkDeskStatus,
  deskRefusalSentence,
  isDeskRefusal,
  type DeskFailure,
  type ReviewerDeskWords,
} from '@/lib/reviewer-desk';

/**
 * The controls of the reviewer register.
 *
 * The page draws everything that is only read, on the server, and puts one of
 * these wherever something can be decided. Each sends one decision to
 * `/api/admin/reviewers` and says what came of it beside itself, in the
 * reader's language: the words are handed over once by the page
 * (`ReviewerDesk`), numbers already written.
 *
 * Every one of them calls a function that takes no actor: the caller is the
 * session, and the gate is in the route and again in the database. Three
 * things are not offered, because the database does not allow them: setting
 * somebody back to applicant, a last day that is already over, and a grant in
 * force for somebody who is not verified or has no checked qualification in
 * the subject (the last two are asked and refused, and the refusal says
 * which).
 *
 * **Nothing is chosen beforehand** (2026-11-29). Until then an applicant's
 * card opened with "verified" already selected, a grant with the first
 * subject of the list, "scholarly" and "granted", and a declaration with
 * "being assessed": one press recorded a decision nobody had made.
 *
 * A refusal is said by the name the route gives it; the database's own
 * sentence is not printed. A reply that is no answer (a gateway's page, a
 * connection that went) says nobody can tell whether it was recorded. A
 * decision the register already held says that nothing was changed. After any
 * answer the page is read again, so what is shown is what the register holds.
 */

type Said = { tone: 'error' | 'done'; text: string };
type Reply = { ok?: unknown; code?: unknown; max?: unknown; changed?: unknown } | null;

const Words = createContext<ReviewerDeskWords | null>(null);

/** Hands the words to every control inside it. */
export function ReviewerDesk({ words, children }: { words: ReviewerDeskWords; children: ReactNode }) {
  return <Words.Provider value={words}>{children}</Words.Provider>;
}

/** One control's work: what it is doing, what it said last, and the one way it asks. */
function useDesk() {
  const words = useContext(Words);
  if (!words) throw new Error('A register control was drawn outside <ReviewerDesk>.');
  const router = useRouter();
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const [about, setAbout] = useState<Said | null>(null);

  /** Says a refusal the control found for itself, before asking. */
  function refuse(failure: Pick<DeskFailure, 'code' | 'max'>) {
    setAbout({ tone: 'error', text: deskRefusalSentence(words!, failure) });
  }

  /** Asks once. A second press while the first is out is dropped, not sent. True when it was recorded. */
  async function post(payload: Record<string, unknown>): Promise<boolean> {
    if (inFlight.current) return false;
    inFlight.current = true;
    setBusy(true);
    setAbout(null);
    let failure: Pick<DeskFailure, 'code' | 'max'> | null = null;
    let changed = true;
    try {
      const response = await fetch('/api/admin/reviewers', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const reply = (await response.json().catch(() => null)) as Reply;
      if (reply && reply.ok === true) {
        changed = reply.changed !== false;
      } else if (reply && isDeskRefusal(reply.code)) {
        failure = { code: reply.code, ...(typeof reply.max === 'number' ? { max: reply.max } : {}) };
      } else {
        // Not this route's answer: a gateway's page, or something in between.
        failure = { code: 'unsure' };
      }
    } catch {
      failure = { code: 'unsure' };
    }
    inFlight.current = false;
    setBusy(false);
    setAbout(failure
      ? { tone: 'error', text: deskRefusalSentence(words!, failure) }
      : { tone: 'done', text: changed ? words!.done : words!.same });
    router.refresh();
    return failure === null;
  }

  const notice = about ? (
    <p
      className={about.tone === 'error' ? 'notice error' : 'notice'}
      role={about.tone === 'error' ? 'alert' : 'status'}
      data-rreg-said={about.tone}
    >
      {about.text}
    </p>
  ) : null;

  return { words, busy, post, refuse, notice };
}

/** A reviewer's status: verified, suspended or no longer reviewing, with the reason the last two need. */
export function StatusDecision({ reviewerProfileId, current }: { reviewerProfileId: string; current: ReviewerStatus }) {
  const { words, busy, post, refuse, notice } = useDesk();
  const id = useId();
  const [status, setStatus] = useState('');
  const [note, setNote] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    const checked = checkDeskStatus({ status, note });
    if (!checked.ok) return refuse(checked);
    const done = await post({ action: 'status', reviewerProfileId, ...checked.value });
    if (done) { setStatus(''); setNote(''); }
  }

  return (
    <div className="pcon-act" data-rreg="status">
      <form className="pcon-fields" onSubmit={submit} noValidate>
        <label htmlFor={`${id}-status`}>{words.stHead}</label>
        <select id={`${id}-status`} value={status} onChange={(event) => setStatus(event.target.value)} disabled={busy}>
          <option value="">{words.choose}</option>
          {SETTABLE_REVIEWER_STATUSES.filter((option) => option !== current).map((option) => (
            <option key={option} value={option}>{words.status[option]}</option>
          ))}
        </select>
        <label htmlFor={`${id}-note`}>{words.stWhy}</label>
        <input
          id={`${id}-note`}
          type="text"
          dir="auto"
          autoComplete="off"
          maxLength={REVIEWER_NOTE_MAX}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          disabled={busy}
        />
        <button type="submit" className="btn secondary" disabled={busy}>{busy ? words.working : words.record}</button>
      </form>
      {notice}
    </div>
  );
}

/** A qualification that waits: checked or not accepted, and the last day it is valid. */
export function QualificationDecision({ qualificationId }: { qualificationId: string }) {
  const { words, busy, post, refuse, notice } = useDesk();
  const id = useId();
  const [validUntil, setValidUntil] = useState('');

  async function decide(decision: Decision) {
    const checked = checkDeskQualification({ decision, validUntil });
    if (!checked.ok) return refuse(checked);
    // The day is sent as it was typed; the route makes it the end of that day.
    await post({ action: 'verify-qualification', qualificationId, decision, validUntil: validUntil.trim() === '' ? null : validUntil.trim() });
  }

  return (
    <div className="pcon-act" data-rreg="qualification">
      <form className="pcon-fields" onSubmit={(event) => event.preventDefault()} noValidate>
        <label htmlFor={`${id}-until`}>{words.lastDay}</label>
        <input
          id={`${id}-until`}
          type="date"
          dir="ltr"
          value={validUntil}
          onChange={(event) => setValidUntil(event.target.value)}
          disabled={busy}
        />
        <div className="pcon-buttons">
          <button type="button" className="btn" disabled={busy} onClick={() => decide('verified')} data-rreg-decide="verified">
            {busy ? words.working : words.qAccept}
          </button>
          <button type="button" className="btn secondary" disabled={busy} onClick={() => decide('rejected')} data-rreg-decide="rejected">
            {words.qReject}
          </button>
        </div>
      </form>
      {notice}
    </div>
  );
}

/** A grant: a subject, a kind of review, what becomes of it, and its last day. */
export function GrantDecision({ reviewerProfileId, subjects }: { reviewerProfileId: string; subjects: { id: string; name: string }[] }) {
  const { words, busy, post, refuse, notice } = useDesk();
  const id = useId();
  const [draft, setDraft] = useState({ subject: '', scope: '', status: '', until: '' });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const checked = checkDeskGrant({ subjectAreaId: draft.subject, scope: draft.scope, status: draft.status, effectiveUntil: draft.until });
    if (!checked.ok) return refuse(checked);
    const done = await post({
      action: 'authorization',
      reviewerProfileId,
      subjectAreaId: draft.subject,
      scope: draft.scope,
      status: draft.status,
      effectiveUntil: draft.until.trim() === '' ? null : draft.until.trim(),
    });
    if (done) setDraft({ subject: '', scope: '', status: '', until: '' });
  }

  return (
    <div className="pcon-act" data-rreg="grant">
      <form className="pcon-fields" onSubmit={submit} noValidate>
        <label htmlFor={`${id}-subject`}>{words.gSubject}</label>
        <select id={`${id}-subject`} value={draft.subject} onChange={(event) => setDraft({ ...draft, subject: event.target.value })} disabled={busy}>
          <option value="">{words.choose}</option>
          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>{subject.name}</option>
          ))}
        </select>
        <label htmlFor={`${id}-scope`}>{words.gScope}</label>
        <select id={`${id}-scope`} value={draft.scope} onChange={(event) => setDraft({ ...draft, scope: event.target.value })} disabled={busy}>
          <option value="">{words.choose}</option>
          <option value="scholarly">{words.scope.scholarly}</option>
          <option value="technical">{words.scope.technical}</option>
        </select>
        <label htmlFor={`${id}-becomes`}>{words.becomes}</label>
        <select id={`${id}-becomes`} value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })} disabled={busy}>
          <option value="">{words.choose}</option>
          {AUTHORIZATION_STATUSES.map((option) => (
            <option key={option} value={option}>{words.grant[option]}</option>
          ))}
        </select>
        <label htmlFor={`${id}-until`}>{words.lastDay}</label>
        <input
          id={`${id}-until`}
          type="date"
          dir="ltr"
          value={draft.until}
          onChange={(event) => setDraft({ ...draft, until: event.target.value })}
          disabled={busy}
        />
        <button type="submit" className="btn secondary" disabled={busy}>{busy ? words.working : words.record}</button>
      </form>
      {notice}
    </div>
  );
}

/** A declaration that still bars: what becomes of it, and why. */
export function ConflictDecision({ declarationId, current }: { declarationId: string; current: ConflictStatus }) {
  const { words, busy, post, refuse, notice } = useDesk();
  const id = useId();
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    const checked = checkDeskAssessment({ status, notes });
    if (!checked.ok) return refuse(checked);
    const done = await post({ action: 'assess-conflict', declarationId, ...checked.value });
    if (done) { setStatus(''); setNotes(''); }
  }

  return (
    <div className="pcon-act" data-rreg="conflict">
      <form className="pcon-fields" onSubmit={submit} noValidate>
        <label htmlFor={`${id}-becomes`}>{words.becomes}</label>
        <select id={`${id}-becomes`} value={status} onChange={(event) => setStatus(event.target.value)} disabled={busy}>
          <option value="">{words.choose}</option>
          {CONFLICT_ASSESSMENTS.filter((option) => option !== current).map((option) => (
            <option key={option} value={option}>{words.assessment[option]}</option>
          ))}
        </select>
        <label htmlFor={`${id}-why`}>{words.cWhy}</label>
        <input
          id={`${id}-why`}
          type="text"
          dir="auto"
          autoComplete="off"
          maxLength={ASSESSMENT_NOTES_MAX}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          disabled={busy}
        />
        <button type="submit" className="btn secondary" disabled={busy}>{busy ? words.working : words.record}</button>
      </form>
      {notice}
    </div>
  );
}
