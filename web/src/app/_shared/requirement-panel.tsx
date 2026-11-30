'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { fill, formatNumber } from '@/lib/i18n/format';
import type { LocaleCode } from '@/lib/i18n/locales';
import type { SubjectAreaOption } from '@/lib/review';
import type { ReviewRequirement } from '@/lib/review-requirements';
import {
  MAX_APPROVALS,
  MIN_APPROVALS_SETTING,
  SCOPES,
  WAIVER_REASON_MAX,
  panelOutcomeOf,
  validateRequirementInput,
  validateWaiverInput,
  type PanelDone,
  type PanelRefusal,
  type PanelScope,
  type RequirementWords,
} from '@/lib/version-panels';

/**
 * What this version needs before it can publish.
 *
 * One component, three seats: the author on `/teach/[courseId]` may write
 * requirements and read the rest; governance staff on `/admin/reviews` may also waive
 * one; a reviewer on `/review/[assignmentId]` may only read, because what a version
 * needs is not theirs to change while they are judging it. The props say which seat
 * this is, and the database says whether the caller is telling the truth.
 *
 * The line that matters most on this panel is the one that says a requirement has no
 * authorised reviewer. Without it, "one requirement still open" is a door that will not
 * open and nothing explains why: either somebody is granted the subject on
 * `/admin/reviewers`, or a governance admin waives it in writing.
 *
 * It carries no sentence of its own: the page hands it `words` in the
 * reader's language, and it fills their gaps with numbers written that
 * language's way. A refusal is said by its name; a reply that names nothing
 * this panel knows, and a request that never came back, are "nobody can say
 * whether that was recorded", and nothing the route or the database wrote is
 * printed. Until 2026-11-30 the panel was English for every reader, printed
 * the database's sentence, and after a reply that could not be read or a
 * request that never came back it either said the act had failed or left
 * every button disabled for good.
 *
 * A subject's name, the name of whoever waived a requirement and the reason
 * they wrote are somebody's own words: shown as written, each in its own
 * direction.
 */
export function RequirementPanel({
  versionId,
  requirements,
  subjects,
  openRequirements,
  unstaffedRequirements,
  approvalsSetAside = null,
  recountFailed,
  canRequire,
  canWaive,
  words,
}: {
  versionId: string;
  requirements: ReviewRequirement[];
  subjects: SubjectAreaOption[];
  /** How many requirements are open; while any is, the version cannot publish. */
  openRequirements: number;
  /** How many of the open ones no reviewer is authorised to close. */
  unstaffedRequirements: number;
  /** Approvals set aside by a suspension that this reader may see; see `VersionReviewState`. */
  approvalsSetAside?: number | null;
  recountFailed: boolean;
  canRequire: boolean;
  canWaive: boolean;
  words: RequirementWords;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<PanelRefusal | null>(null);
  const [done, setDone] = useState<PanelDone | null>(null);

  const [subjectAreaId, setSubjectAreaId] = useState(subjects[0]?.id ?? '');
  const [scope, setScope] = useState<PanelScope>('scholarly');
  const [count, setCount] = useState(1);
  const [waiving, setWaiving] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const n = (value: number) => formatNumber(words.code as LocaleCode, value);

  /** True when it was done. A reply nobody can read is not a refusal: nobody can say. */
  async function post(payload: Record<string, unknown>): Promise<boolean> {
    if (busy) return false;
    setBusy(true);
    setRefusal(null);
    setDone(null);
    let outcome: ReturnType<typeof panelOutcomeOf>;
    try {
      const res = await fetch('/api/review/requirements', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      outcome = panelOutcomeOf(res.status, await res.json().catch(() => null));
    } catch {
      outcome = { ok: false, code: 'unsure' };
    }
    setBusy(false);

    if (!outcome.ok) {
      setRefusal(outcome.code);
      // What is shown may no longer be what is there.
      if (outcome.code === 'unsure' || outcome.code === 'gone' || outcome.code === 'noSubject') {
        startTransition(() => router.refresh());
      }
      return false;
    }
    setDone(outcome);
    startTransition(() => router.refresh());
    return true;
  }

  async function submitRequirement() {
    const checked = validateRequirementInput({ subjectAreaId, scope, count });
    if (!checked.ok) {
      setDone(null);
      setRefusal(checked.code);
      return;
    }
    await post({ action: 'require', courseVersionId: versionId, ...checked.value });
  }

  async function submitWaiver(requirementId: string) {
    const checked = validateWaiverInput({ reason });
    if (!checked.ok) {
      setDone(null);
      setRefusal(checked.code);
      return;
    }
    // The reason stays in the field until it is known to be stored.
    if (await post({ action: 'waive', requirementId, ...checked.value })) {
      setWaiving(null);
      setReason('');
    }
  }

  async function recount() {
    await post({ action: 'recount', courseVersionId: versionId });
  }

  return (
    <div className="card" data-vpan="needs">
      <div className="outline-h" style={{ marginTop: 0 }}>
        <h3 style={{ margin: 0 }}>{words.title}</h3>
        <span className={`badge ${openRequirements > 0 ? 'warn' : 'ok'}`} data-vpan-open={openRequirements}>
          {openRequirements > 0 ? fill(words.open, { count: n(openRequirements) }) : words.noneOpen}
        </span>
      </div>

      <p className="meta" style={{ marginTop: '0.25rem' }}>
        {words.ledeBefore}<code dir="ltr">{MIN_APPROVALS_SETTING}</code>{words.ledeAfter}
      </p>

      {recountFailed && (
        <div className="notice error" data-vpan-recount="failed">{words.recountFailed}</div>
      )}

      {openRequirements > 0 && (
        <div className="notice warn" data-vpan-blocked={openRequirements}>
          {fill(words.blocked, { count: n(openRequirements) })}
          {unstaffedRequirements > 0 && (
            <> <span data-vpan-unstaffed={unstaffedRequirements}>{fill(words.unstaffed, { count: n(unstaffedRequirements) })}</span></>
          )}
        </div>
      )}

      {approvalsSetAside !== null && approvalsSetAside > 0 && (
        <div className="notice warn" data-approvals-set-aside={approvalsSetAside}>
          {fill(words.setAside, { count: n(approvalsSetAside) })}
        </div>
      )}

      {requirements.length === 0 ? (
        <p className="empty" data-vpan-requirements="0">
          {words.nothing}
          {canRequire ? ` ${words.nothingAuthor}` : ''}
        </p>
      ) : (
        <ul className="lessons" data-vpan-requirements={requirements.length}>
          {requirements.map((r) => (
            <li key={r.id} data-vpan-requirement={r.status}>
              <span className="panel-facts">
                {r.subjectName ? <bdi>{r.subjectName}</bdi> : <span>{words.aSubject}</span>}
                <span>{words.scopes[r.reviewScope]}</span>
                {r.status !== 'waived' && (
                  <span>
                    {r.approvals === null
                      ? words.notCounted
                      : fill(words.approvals, { have: n(r.approvals), need: n(r.requiredApprovalCount) })}
                  </span>
                )}
                {r.status === 'open' && r.authorisedReviewers !== null && (
                  <span data-vpan-could-close={r.authorisedReviewers}>
                    {r.authorisedReviewers === 0
                      ? words.noReviewer
                      : fill(words.couldClose, { count: n(r.authorisedReviewers) })}
                  </span>
                )}
                {r.status === 'waived' && r.waivedReason && (
                  <>
                    <span>
                      {r.waivedByName
                        ? <>{words.waivedByBefore}<bdi>{r.waivedByName}</bdi>{words.waivedByAfter}</>
                        : words.waivedByStaff}
                    </span>
                    <bdi>{r.waivedReason}</bdi>
                  </>
                )}
              </span>
              <span className={`badge ${r.status === 'satisfied' ? 'ok' : r.status === 'waived' ? 'neutral' : 'warn'}`}>
                {words.statuses[r.status]}
              </span>
              {canWaive && r.status !== 'waived' && (
                <button
                  type="button"
                  className="btn tiny ghost"
                  disabled={busy}
                  data-vpan-waive={r.id}
                  onClick={() => { setWaiving(waiving === r.id ? null : r.id); setReason(''); }}
                >
                  {words.waive}
                </button>
              )}
              {canWaive && waiving === r.id && (
                <div className="stack" style={{ flexBasis: '100%', marginTop: '0.5rem' }}>
                  <p className="meta" style={{ marginTop: 0 }}>{words.waiveLede}</p>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={2}
                    placeholder={words.waivePlaceholder}
                    aria-label={words.waiveLabel}
                    maxLength={WAIVER_REASON_MAX}
                    dir="auto"
                    style={{ width: '100%' }}
                  />
                  <div className="row">
                    <button type="button" className="btn secondary" disabled={busy}
                      onClick={() => submitWaiver(r.id)}>
                      {busy ? words.working : words.waiveSubmit}
                    </button>
                    <button type="button" className="btn ghost" disabled={busy}
                      onClick={() => setWaiving(null)}>
                      {words.cancel}
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="row" style={{ marginTop: '0.75rem' }}>
        <button type="button" className="btn tiny ghost" disabled={busy} onClick={recount} data-vpan-recount-button>
          {words.recount}
        </button>
        <span className="meta">{words.recountLede}</span>
      </div>

      {canRequire && (
        <details style={{ marginTop: '0.75rem' }} data-vpan-require>
          <summary style={{ cursor: 'pointer', color: 'var(--green-700, #176b45)' }}>
            {words.requireSummary}
          </summary>
          <div className="row" style={{ flexWrap: 'wrap', marginTop: '0.75rem' }}>
            <select
              value={subjectAreaId}
              onChange={(e) => setSubjectAreaId(e.target.value)}
              aria-label={words.requireSubject}
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select
              value={scope}
              onChange={(e) => setScope(SCOPES.find((s) => s === e.target.value) ?? 'scholarly')}
              aria-label={words.requireScope}
            >
              {SCOPES.map((s) => (
                <option key={s} value={s}>{words.scopes[s]}</option>
              ))}
            </select>
            <label className="row" style={{ gap: '0.35rem' }}>
              <span className="meta">{words.requireCount}</span>
              <input
                type="number"
                min={1}
                max={MAX_APPROVALS}
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                style={{ width: '4.5rem' }}
              />
            </label>
            <button type="button" className="btn secondary" disabled={busy} onClick={submitRequirement}>
              {busy ? words.working : words.requireSubmit}
            </button>
          </div>
          <p className="meta">{words.requireLede}</p>
        </details>
      )}

      {refusal && (
        <p className="danger" style={{ fontSize: '0.9rem' }} role="alert" data-vpan-refusal={refusal}>
          {words.refusals[refusal]}
        </p>
      )}
      {done && (
        <p className="muted" style={{ fontSize: '0.9rem' }} role="status" data-vpan-done={done.note}>
          {fill(words.notes[done.note], { met: n(done.met), open: n(done.open) })}
        </p>
      )}
    </div>
  );
}
