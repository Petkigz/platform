'use client';

import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import { createClient } from '@/lib/supabase/client';
import {
  PANEL_NAME_MIN,
  PANEL_QUORUM_MAX,
  PANEL_QUORUM_MIN,
  PANEL_REASON_MIN,
  PANEL_SUMMARY_MIN,
  outcomeProblemOf,
  panelDeskRefusalOf,
  typedLength,
  type PanelDeskOutcome,
  type PanelDeskRefusal,
  type PanelDeskWords,
  type PanelTally,
} from '@/lib/panels';
import { readDigits } from '@/lib/revenue-share';

/**
 * The controls of the staff page for scholarly panels.
 *
 * The page draws everything that is only read, on the server, and puts one of
 * these wherever something can be done. Each is the one act the database will
 * accept, and each says what came of it beside itself, in the reader's
 * language: the words are handed over once by the page (`PanelDesk`), numbers
 * already written.
 *
 * What the database answers is told by its name (`panelDeskRefusalOf`) and
 * said with the page's own sentence. Its text and its hint are never printed.
 * An answer nobody could read is not called a refusal: the control says it
 * could not confirm that the thing was done. After any answer the page is
 * read again, so what is shown is what the database holds.
 *
 * Nothing here decides a majority. The count is on the case, and the outcome
 * is for whoever records it to choose; no outcome is chosen for them.
 */

type Client = ReturnType<typeof createClient>;
type Answer = { error: { message?: string | null; code?: string | null } | null };
type Said = { tone: 'error' | 'done'; text: string };

const Words = createContext<PanelDeskWords | null>(null);

/** Hands the words to every control inside it. */
export function PanelDesk({ words, children }: { words: PanelDeskWords; children: ReactNode }) {
  return <Words.Provider value={words}>{children}</Words.Provider>;
}

/** One control's work: what it is doing, what it said last, and the one way it asks the database. */
function useDesk() {
  const words = useContext(Words);
  if (!words) throw new Error('A panel control was drawn outside <PanelDesk>.');
  const router = useRouter();
  const inFlight = useRef(false);
  const said = useRef<HTMLParagraphElement>(null);
  const focusSaid = useRef(false);
  const [busy, setBusy] = useState(false);
  const [about, setAbout] = useState<Said | null>(null);

  // A form that closes when it is done takes the keyboard's place with it; what
  // was said takes it instead. Looked at after every drawing, not only the one
  // that brought the sentence: the sentence is first drawn inside the form,
  // which closes a moment later and takes that drawing of it away too (found
  // with a browser on 2026-11-29: the keyboard was left on nothing).
  useEffect(() => {
    const drawn = said.current;
    if (focusSaid.current && drawn && !drawn.closest('form')) {
      focusSaid.current = false;
      drawn.focus();
    }
  });

  /** Says a refusal the control found for itself, before asking. */
  function refuse(refusal: PanelDeskRefusal) {
    setAbout({ tone: 'error', text: words!.refusals[refusal] });
  }

  /** Asks once. A second press while the first is out is dropped, not sent. */
  async function ask(call: (supabase: Client) => PromiseLike<Answer>, done: string, closes = false): Promise<boolean> {
    if (inFlight.current) return false;
    inFlight.current = true;
    setBusy(true);
    setAbout(null);
    let refusal: PanelDeskRefusal | null = null;
    try {
      const { error } = await call(createClient());
      if (error) refusal = panelDeskRefusalOf(error);
    } catch {
      refusal = 'unsure';
    }
    inFlight.current = false;
    setBusy(false);
    focusSaid.current = closes && refusal === null;
    setAbout(refusal ? { tone: 'error', text: words!.refusals[refusal] } : { tone: 'done', text: done });
    router.refresh();
    return refusal === null;
  }

  const notice = about ? (
    <p
      ref={said}
      tabIndex={-1}
      className={about.tone === 'error' ? 'notice error' : 'notice'}
      role={about.tone === 'error' ? 'alert' : 'status'}
      data-pcon-said={about.tone}
    >
      {about.text}
    </p>
  ) : null;

  return { words, busy, ask, refuse, notice, clear: () => setAbout(null) };
}

/** Puts the keyboard in a form's first field when the form opens, and back on what opened it when it is cancelled. */
function useOpening(open: boolean) {
  const first = useRef<HTMLElement | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const cancelled = useRef(false);
  useEffect(() => {
    if (open) first.current?.focus();
    else if (cancelled.current) {
      cancelled.current = false;
      opener.current?.focus();
    }
  }, [open]);
  return { first, opener, cancelled };
}

/** Opening a panel: its name, what it decides, its subject, and the quorum the owner sets. */
export function OpenPanel({ subjects }: { subjects: { id: string; name: string }[] }) {
  const { words, busy, ask, refuse, notice } = useDesk();
  const [draft, setDraft] = useState({ name: '', what: '', subject: '', quorum: '' });

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (typedLength(draft.name) < PANEL_NAME_MIN) return refuse('name');
    const digits = readDigits(draft.quorum);
    const quorum = digits === null || digits === '' || digits.length > 3 ? Number.NaN : Number(digits);
    if (!(quorum >= PANEL_QUORUM_MIN && quorum <= PANEL_QUORUM_MAX)) return refuse('quorum');
    const done = await ask(
      (supabase) => supabase.rpc('open_panel', {
        p_name: draft.name.trim(),
        p_description: draft.what.trim() ? draft.what.trim() : null,
        p_subject_area_id: draft.subject || null,
        p_quorum_size: quorum,
      }),
      words.oDone,
    );
    if (done) setDraft({ name: '', what: '', subject: '', quorum: '' });
  }

  return (
    <section className="card pcon-open" data-pcon="open-panel" aria-labelledby="pcon-open-title">
      <h2 id="pcon-open-title">{words.oTitle}</h2>
      <p className="muted" id="pcon-open-body">{words.oBody}</p>
      <form className="pcon-fields" onSubmit={submit} noValidate>
        <label htmlFor="pcon-name">{words.oName}</label>
        <input
          id="pcon-name"
          type="text"
          dir="auto"
          autoComplete="off"
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          disabled={busy}
        />
        <label htmlFor="pcon-what">{words.oWhat}</label>
        <input
          id="pcon-what"
          type="text"
          dir="auto"
          autoComplete="off"
          value={draft.what}
          onChange={(event) => setDraft({ ...draft, what: event.target.value })}
          disabled={busy}
        />
        <label htmlFor="pcon-subject">{words.oSubject}</label>
        <select
          id="pcon-subject"
          value={draft.subject}
          onChange={(event) => setDraft({ ...draft, subject: event.target.value })}
          disabled={busy}
        >
          <option value="">{words.oEvery}</option>
          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>{subject.name}</option>
          ))}
        </select>
        <label htmlFor="pcon-quorum">{words.oQuorum}</label>
        <input
          id="pcon-quorum"
          className="pcon-number"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-describedby="pcon-open-body"
          value={draft.quorum}
          onChange={(event) => setDraft({ ...draft, quorum: event.target.value })}
          disabled={busy}
        />
        {notice}
        <button type="submit" className="btn" disabled={busy} aria-busy={busy}>
          {busy ? words.working : words.oDo}
        </button>
      </form>
    </section>
  );
}

/** Giving a reviewer a seat. The page offers only those who are checked, appointed and not seated here. */
export function SeatMember({ panelId, candidates }: { panelId: string; candidates: { id: string; name: string }[] }) {
  const { words, busy, ask, notice } = useDesk();
  const [who, setWho] = useState('');
  const [as, setAs] = useState<'member' | 'chair'>('member');

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!who) return;
    const done = await ask(
      (supabase) => supabase.rpc('add_panel_member', {
        p_panel_id: panelId,
        p_reviewer_profile_id: who,
        p_member_role: as,
      }),
      words.seatDone,
    );
    if (done) setWho('');
  }

  return (
    <div data-pcon="seat">
      {candidates.length === 0 ? (
        <p className="muted pcon-small">{words.seatNobody}</p>
      ) : (
        <form className="pcon-fields" onSubmit={submit} noValidate>
          <label htmlFor={`pcon-seat-${panelId}`}>{words.seatLabel}</label>
          <select id={`pcon-seat-${panelId}`} value={who} onChange={(event) => setWho(event.target.value)} disabled={busy}>
            <option value="">{words.seatChoose}</option>
            {candidates.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>{candidate.name}</option>
            ))}
          </select>
          <label htmlFor={`pcon-as-${panelId}`}>{words.seatAs}</label>
          <select
            id={`pcon-as-${panelId}`}
            value={as}
            onChange={(event) => setAs(event.target.value === 'chair' ? 'chair' : 'member')}
            disabled={busy}
          >
            <option value="member">{words.seats.member}</option>
            <option value="chair">{words.seats.chair}</option>
          </select>
          <button type="submit" className="btn" disabled={busy || !who} aria-busy={busy}>
            {busy ? words.working : words.seatDo}
          </button>
        </form>
      )}
      {notice}
    </div>
  );
}

/**
 * Taking a member's seat, with how the record says they left and why.
 *
 * Drawn for every member, seated or not, so that what it said stays on the
 * page when the member it was said about no longer has a seat.
 */
export function MemberRemoval({ membershipId, seated }: { membershipId: string; seated: boolean }) {
  const { words, busy, ask, refuse, notice, clear } = useDesk();
  const [open, setOpen] = useState(false);
  const [how, setHow] = useState<'stepped_down' | 'removed'>('stepped_down');
  const [reason, setReason] = useState('');
  const { first, opener, cancelled } = useOpening(open);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (typedLength(reason) < PANEL_REASON_MIN) return refuse('reason');
    const done = await ask(
      (supabase) => supabase.rpc('remove_panel_member', {
        p_membership_id: membershipId,
        p_reason: reason.trim(),
        p_status: how,
      }),
      words.rmDone,
      true,
    );
    if (done) {
      setOpen(false);
      setReason('');
    }
  }

  return (
    <div className="pcon-act" data-pcon="removal">
      {seated && !open && (
        <button
          ref={opener}
          type="button"
          className="btn secondary tiny"
          onClick={() => { clear(); setOpen(true); }}
          disabled={busy}
        >
          {words.rmOpen}
        </button>
      )}
      {seated && open && (
        <form className="pcon-fields" onSubmit={submit} noValidate>
          <label htmlFor={`pcon-how-${membershipId}`}>{words.rmHow}</label>
          <select
            id={`pcon-how-${membershipId}`}
            ref={(node) => { first.current = node; }}
            value={how}
            onChange={(event) => setHow(event.target.value === 'removed' ? 'removed' : 'stepped_down')}
            disabled={busy}
          >
            <option value="stepped_down">{words.left.stepped_down}</option>
            <option value="removed">{words.left.removed}</option>
          </select>
          <label htmlFor={`pcon-why-${membershipId}`}>{words.why}</label>
          <input
            id={`pcon-why-${membershipId}`}
            type="text"
            dir="auto"
            autoComplete="off"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            disabled={busy}
          />
          {notice}
          <div className="pcon-buttons">
            <button type="submit" className="btn secondary" disabled={busy} aria-busy={busy}>
              {busy ? words.working : words.rmOpen}
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => { cancelled.current = true; clear(); setOpen(false); }}
              disabled={busy}
            >
              {words.cancel}
            </button>
          </div>
        </form>
      )}
      {!(seated && open) && notice}
    </div>
  );
}

/**
 * Convening, adjourning and dissolving.
 *
 * The page says beside this why a panel cannot be convened (too few seats)
 * or dissolved (cases waiting) and passes `canConvene` and `canDissolve`, so
 * that no button is offered that the database is known to refuse. Dissolving
 * cannot be undone: it asks for a reason, which the record keeps, and says so
 * before it is pressed.
 */
export function PanelState({
  panelId,
  status,
  canConvene,
  canDissolve,
}: {
  panelId: string;
  status: 'active' | 'inactive' | 'dissolved';
  canConvene: boolean;
  canDissolve: boolean;
}) {
  const { words, busy, ask, refuse, notice, clear } = useDesk();
  const [dissolving, setDissolving] = useState(false);
  const [reason, setReason] = useState('');
  const { first, opener, cancelled } = useOpening(dissolving);

  const set = (to: 'active' | 'inactive', done: string) =>
    ask((supabase) => supabase.rpc('set_panel_status', { p_panel_id: panelId, p_status: to, p_reason: null }), done, true);

  async function dissolve(event: FormEvent) {
    event.preventDefault();
    if (typedLength(reason) < PANEL_REASON_MIN) return refuse('reason');
    const done = await ask(
      (supabase) => supabase.rpc('set_panel_status', {
        p_panel_id: panelId,
        p_status: 'dissolved',
        p_reason: reason.trim(),
      }),
      words.dissolveDone,
      true,
    );
    if (done) {
      setDissolving(false);
      setReason('');
    }
  }

  const live = status !== 'dissolved';
  // With nothing to offer, nothing is drawn: not an empty row either.
  const offers = (status === 'inactive' && canConvene) || status === 'active' || canDissolve;
  return (
    <div className="pcon-act" data-pcon="state">
      {live && !dissolving && offers && (
        <div className="pcon-buttons">
          {status === 'inactive' && canConvene && (
            <button type="button" className="btn" onClick={() => set('active', words.conveneDone)} disabled={busy} aria-busy={busy}>
              {busy ? words.working : words.convene}
            </button>
          )}
          {status === 'active' && (
            <button type="button" className="btn secondary" onClick={() => set('inactive', words.adjournDone)} disabled={busy} aria-busy={busy}>
              {busy ? words.working : words.adjourn}
            </button>
          )}
          {canDissolve && (
            <button
              ref={opener}
              type="button"
              className="btn secondary"
              onClick={() => { clear(); setDissolving(true); }}
              disabled={busy}
            >
              {words.dissolve}
            </button>
          )}
        </div>
      )}
      {live && dissolving && (
        <form className="pcon-fields" onSubmit={dissolve} noValidate>
          <p className="notice warn" id={`pcon-warn-${panelId}`}>{words.dissolveWarn}</p>
          <label htmlFor={`pcon-end-${panelId}`}>{words.why}</label>
          <input
            id={`pcon-end-${panelId}`}
            ref={(node) => { first.current = node; }}
            type="text"
            dir="auto"
            autoComplete="off"
            aria-describedby={`pcon-warn-${panelId}`}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            disabled={busy}
          />
          {notice}
          <div className="pcon-buttons">
            <button type="submit" className="btn danger" disabled={busy} aria-busy={busy}>
              {busy ? words.working : words.dissolve}
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => { cancelled.current = true; clear(); setDissolving(false); }}
              disabled={busy}
            >
              {words.cancel}
            </button>
          </div>
        </form>
      )}
      {!(live && dissolving) && notice}
    </div>
  );
}

/**
 * Recording what a panel decided.
 *
 * Drawn for every case, waiting or not, so that "The decision is recorded."
 * stays beside the case it was recorded on. No outcome is chosen beforehand.
 * One that the votes contradict is said to, and is not sent.
 */
export function CaseDecision({
  caseId,
  canDecide,
  tally,
  quorum,
}: {
  caseId: string;
  canDecide: boolean;
  tally: PanelTally;
  quorum: number;
}) {
  const { words, busy, ask, refuse, notice, clear } = useDesk();
  const [open, setOpen] = useState(false);
  const [outcome, setOutcome] = useState<PanelDeskOutcome | ''>('');
  const [summary, setSummary] = useState('');
  const { first, opener, cancelled } = useOpening(open);

  const problem = outcome === '' ? null : outcomeProblemOf(outcome, tally, quorum);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (outcome === '') return;
    if (problem) return refuse(problem);
    if (typedLength(summary) < PANEL_SUMMARY_MIN) return refuse('summary');
    const done = await ask(
      (supabase) => supabase.rpc('decide_panel_case', {
        p_case_id: caseId,
        p_outcome: outcome,
        p_summary: summary.trim(),
      }),
      words.dDone,
      true,
    );
    if (done) {
      setOpen(false);
      setOutcome('');
      setSummary('');
    }
  }

  return (
    <div className="pcon-act" data-pcon="decision">
      {canDecide && !open && (
        <button
          ref={opener}
          type="button"
          className="btn secondary"
          onClick={() => { clear(); setOpen(true); }}
          disabled={busy}
        >
          {words.dOpen}
        </button>
      )}
      {canDecide && open && (
        <form className="pcon-fields" onSubmit={submit} noValidate>
          <fieldset className="pcon-choice">
            <legend>{words.dLabel}</legend>
            {(['approved', 'rejected', 'withdrawn'] as const).map((option, index) => (
              <label key={option} htmlFor={`pcon-outcome-${caseId}-${option}`}>
                <input
                  id={`pcon-outcome-${caseId}-${option}`}
                  ref={index === 0 ? (node) => { first.current = node; } : undefined}
                  type="radio"
                  name={`pcon-outcome-${caseId}`}
                  value={option}
                  checked={outcome === option}
                  onChange={() => { clear(); setOutcome(option); }}
                  disabled={busy}
                />
                <span>{words.outcomes[option]}</span>
              </label>
            ))}
          </fieldset>
          {problem && <p className="notice warn" data-pcon-problem={problem}>{words.refusals[problem]}</p>}
          <label htmlFor={`pcon-summary-${caseId}`}>{words.dSummary}</label>
          <textarea
            id={`pcon-summary-${caseId}`}
            rows={2}
            dir="auto"
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            disabled={busy}
          />
          {notice}
          <div className="pcon-buttons">
            <button type="submit" className="btn" disabled={busy || outcome === '' || problem !== null} aria-busy={busy}>
              {busy ? words.working : words.dOpen}
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => { cancelled.current = true; clear(); setOpen(false); }}
              disabled={busy}
            >
              {words.cancel}
            </button>
          </div>
        </form>
      )}
      {!(canDecide && open) && notice}
    </div>
  );
}

/**
 * Opening a case about a version that is not published.
 *
 * Drawn for every panel that is not dissolved, so that what it said stays
 * when the last version it offered is taken. The page writes each version's
 * line (the course's title in its own direction, the version, its state) and
 * says, beside this, why no case can be opened when none can.
 */
export function OpenCase({ panelId, versions }: { panelId: string; versions: { id: string; label: string }[] }) {
  const { words, busy, ask, notice } = useDesk();
  const [version, setVersion] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!version) return;
    const done = await ask(
      (supabase) => supabase.rpc('open_panel_case', { p_panel_id: panelId, p_version_id: version }),
      words.ocDone,
    );
    if (done) setVersion('');
  }

  return (
    <div data-pcon="open-case">
      {versions.length > 0 && (
        <form className="pcon-fields" onSubmit={submit} noValidate>
          <label htmlFor={`pcon-case-${panelId}`}>{words.ocLabel}</label>
          <select id={`pcon-case-${panelId}`} value={version} onChange={(event) => setVersion(event.target.value)} disabled={busy}>
            <option value="">{words.ocChoose}</option>
            {versions.map((row) => (
              <option key={row.id} value={row.id}>{row.label}</option>
            ))}
          </select>
          <button type="submit" className="btn" disabled={busy || !version} aria-busy={busy}>
            {busy ? words.working : words.ocDo}
          </button>
        </form>
      )}
      {notice}
    </div>
  );
}
