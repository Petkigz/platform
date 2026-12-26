'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { fill, formatDateTime, formatNumber } from '@/lib/i18n/format';
import type { LocaleCode } from '@/lib/i18n/locales';
import type { ChangeAssessment, TechnicalCheck } from '@/lib/review-requirements';
import {
  CHANGE_CLASSES,
  CHECK_EVIDENCE_MAX,
  MATERIAL_CHANGE_CLASSES,
  RATIONALE_MAX,
  RISK_LEVELS,
  TECHNICAL_CHECK_TYPES,
  panelOutcomeOf,
  validateChangeAssessmentInput,
  validateTechnicalCheckInput,
  type ChangeClass,
  type ChecksWords,
  type PanelDone,
  type PanelRefusal,
  type RiskLevel,
  type TechnicalCheckType,
} from '@/lib/version-panels';

/**
 * The checks an author or a reviewer performs, and the classification of what changed.
 *
 * Neither of these gates publication, and the first panel says so. A technical check is a
 * record that somebody looked — `record_technical_check()` never touches the
 * publication gate, and the table's own comment is that it is never a substitute for
 * scholarly approval. A change assessment is what tells the next reader whether this
 * version is a typo fix or a restatement of a ruling, which is exactly the difference
 * a reviewer needs and the gate does not measure.
 *
 * Both are append-only. A re-check is a second row and a reclassification sits beside
 * the first one, so the panel shows the latest of each kind and keeps the history
 * behind a fold rather than pretending the earlier answer did not happen.
 *
 * It carries no sentence of its own: the page hands it `words` in the
 * reader's language (until 2026-11-30 it was English for every reader, and
 * printed the database's sentence when it was refused). A moment is written
 * the reader's language's way, in UTC and saying so, the same on the server
 * and in the browser. A kind of check, a kind of change or a risk this file
 * does not know is shown as the database holds it, left to right. A person's
 * name, the evidence and the reason are somebody's own words, each shown as
 * written in its own direction.
 */
export function VersionChecks({
  versionId,
  latestChecks,
  checks,
  assessments,
  versions,
  canCheck,
  canAssess,
  words,
}: {
  versionId: string;
  latestChecks: TechnicalCheck[];
  checks: TechnicalCheck[];
  assessments: ChangeAssessment[];
  versions: Array<{ id: string; versionNumber: number }>;
  canCheck: boolean;
  canAssess: boolean;
  words: ChecksWords;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<PanelRefusal | null>(null);
  const [done, setDone] = useState<PanelDone | null>(null);

  const [checkType, setCheckType] = useState<TechnicalCheckType>(TECHNICAL_CHECK_TYPES[0]);
  const [passed, setPassed] = useState(true);
  const [evidence, setEvidence] = useState('');

  const [changeClass, setChangeClass] = useState<ChangeClass>(CHANGE_CLASSES[0]);
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('low');
  const [requiresReReview, setRequiresReReview] = useState(true);
  const [rationale, setRationale] = useState('');
  const [fromVersionId, setFromVersionId] = useState('');

  const code = words.code as LocaleCode;
  const n = (value: number) => formatNumber(code, value);
  const when = (iso: string | null) => (iso ? formatDateTime(code, iso, 'UTC') : '');

  // A material change cannot be low risk and cannot skip re-review, so the form stops
  // offering the combination rather than letting it be refused.
  const material = MATERIAL_CHANGE_CLASSES.includes(changeClass);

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
      if (outcome.code === 'unsure' || outcome.code === 'gone') startTransition(() => router.refresh());
      return false;
    }
    setDone(outcome);
    startTransition(() => router.refresh());
    return true;
  }

  async function submitCheck() {
    const checked = validateTechnicalCheckInput({ checkType, passed, evidence });
    if (!checked.ok) {
      setDone(null);
      setRefusal(checked.code);
      return;
    }
    // What was typed stays in the field until it is known to be stored.
    if (await post({ action: 'check', courseVersionId: versionId, ...checked.value })) setEvidence('');
  }

  async function submitAssessment() {
    const checked = validateChangeAssessmentInput({
      changeClass, riskLevel, requiresReReview, rationale, fromVersionId,
    });
    if (!checked.ok) {
      setDone(null);
      setRefusal(checked.code);
      return;
    }
    if (await post({ action: 'assess', courseVersionId: versionId, ...checked.value })) setRationale('');
  }

  const earlier = versions.filter((v) => v.id !== versionId);

  /** A kind as the reader's language names it, or as the database holds it when this file does not know it. */
  const kindOf = <K extends string>(known: readonly K[], said: Record<K, string>, value: string) => {
    const name = known.find((k) => k === value);
    return name ? <span>{said[name]}</span> : <bdi dir="ltr">{value}</bdi>;
  };

  const checkRow = (c: TechnicalCheck) => (
    <li key={c.id} data-vpan-check={c.passed ? 'passed' : 'failed'}>
      <span className="panel-facts">
        {kindOf(TECHNICAL_CHECK_TYPES, words.checks, c.checkType)}
        {c.performedByName ? <bdi>{c.performedByName}</bdi> : null}
        {when(c.performedAt) ? <span>{when(c.performedAt)}</span> : null}
        {c.evidence ? <bdi>{c.evidence}</bdi> : null}
      </span>
      <span className={`badge ${c.passed ? 'ok' : 'warn'}`}>
        {c.passed ? words.passed : words.failed}
      </span>
    </li>
  );

  return (
    <div className="stack" data-vpan="checks">
      <div className="card">
        <div className="outline-h" style={{ marginTop: 0 }}>
          <h3 style={{ margin: 0 }}>{words.title}</h3>
          {/* Nothing checked is said below, in a sentence: it is not also counted as nought of nought. */}
          {latestChecks.length > 0 && (
            <span className={`badge ${latestChecks.some((c) => !c.passed) ? 'warn' : 'neutral'}`}>
              {fill(words.passedOf, { passed: n(latestChecks.filter((c) => c.passed).length), all: n(latestChecks.length) })}
            </span>
          )}
        </div>

        {latestChecks.length === 0 ? (
          <p className="empty" data-vpan-checks="0">{words.none}</p>
        ) : (
          <ul className="lessons" data-vpan-checks={latestChecks.length}>
            {latestChecks.map(checkRow)}
          </ul>
        )}

        <p className="meta">{words.lede}</p>

        {canCheck && (
          <details data-vpan-record-check>
            <summary style={{ cursor: 'pointer', color: 'var(--green-700, #176b45)' }}>
              {words.summary}
            </summary>
            <div className="stack" style={{ marginTop: '0.75rem' }}>
              <div className="row" style={{ flexWrap: 'wrap' }}>
                <select
                  value={checkType}
                  onChange={(e) => setCheckType(TECHNICAL_CHECK_TYPES.find((t) => t === e.target.value) ?? TECHNICAL_CHECK_TYPES[0])}
                  aria-label={words.which}
                >
                  {TECHNICAL_CHECK_TYPES.map((t) => (
                    <option key={t} value={t}>{words.checks[t]}</option>
                  ))}
                </select>
                <select
                  value={passed ? 'passed' : 'failed'}
                  onChange={(e) => setPassed(e.target.value === 'passed')}
                  aria-label={words.didPass}
                >
                  <option value="passed">{words.passed}</option>
                  <option value="failed">{words.failed}</option>
                </select>
              </div>
              <textarea
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                rows={2}
                placeholder={words.evidencePlaceholder}
                aria-label={words.evidenceLabel}
                maxLength={CHECK_EVIDENCE_MAX}
                dir="auto"
                style={{ width: '100%' }}
              />
              <div>
                <button type="button" className="btn secondary" disabled={busy} onClick={submitCheck}>
                  {busy ? words.working : words.submit}
                </button>
              </div>
            </div>
          </details>
        )}

        {checks.length > latestChecks.length && (
          <details data-vpan-all-checks={checks.length}>
            <summary style={{ cursor: 'pointer', color: 'var(--green-700, #176b45)' }}>
              {fill(words.all, { count: n(checks.length) })}
            </summary>
            <ul className="lessons" style={{ marginTop: '0.5rem' }}>
              {checks.map(checkRow)}
            </ul>
          </details>
        )}
      </div>

      <div className="card">
        <div className="outline-h" style={{ marginTop: 0 }}>
          <h3 style={{ margin: 0 }}>{words.changedTitle}</h3>
          <span className="badge neutral">{n(assessments.length)}</span>
        </div>

        {assessments.length === 0 ? (
          <p className="empty" data-vpan-changes="0">
            {words.changedNone}
            {canAssess ? ` ${words.changedNoneAuthor}` : ''}
          </p>
        ) : (
          <ul className="lessons" data-vpan-changes={assessments.length}>
            {assessments.map((a) => (
              <li key={a.id} data-vpan-change={a.requiresReReview ? 'review' : 'none'}>
                <span className="panel-facts">
                  {kindOf(CHANGE_CLASSES, words.classes, a.changeClass)}
                  {kindOf(RISK_LEVELS, words.risks, a.riskLevel)}
                  {a.assessedByName ? <bdi>{a.assessedByName}</bdi> : null}
                  {when(a.assessedAt) ? <span>{when(a.assessedAt)}</span> : null}
                  <bdi>{a.rationale}</bdi>
                </span>
                <span className={`badge ${a.riskLevel === 'critical' || a.riskLevel === 'high' ? 'warn' : 'neutral'}`}>
                  {a.requiresReReview ? words.needsReview : words.noReview}
                </span>
              </li>
            ))}
          </ul>
        )}

        {canAssess && (
          <details data-vpan-classify>
            <summary style={{ cursor: 'pointer', color: 'var(--green-700, #176b45)' }}>
              {words.classifySummary}
            </summary>
            <div className="stack" style={{ marginTop: '0.75rem' }}>
              <div className="row" style={{ flexWrap: 'wrap' }}>
                <select
                  value={changeClass}
                  onChange={(e) => {
                    const chosen = CHANGE_CLASSES.find((c) => c === e.target.value) ?? CHANGE_CLASSES[0];
                    setChangeClass(chosen);
                    if (MATERIAL_CHANGE_CLASSES.includes(chosen)) {
                      setRiskLevel('high');
                      setRequiresReReview(true);
                    }
                  }}
                  aria-label={words.kind}
                >
                  {CHANGE_CLASSES.map((c) => (
                    <option key={c} value={c}>{words.classes[c]}</option>
                  ))}
                </select>
                <select
                  value={riskLevel}
                  onChange={(e) => setRiskLevel(RISK_LEVELS.find((r) => r === e.target.value) ?? 'high')}
                  aria-label={words.risk}
                  disabled={material}
                >
                  {RISK_LEVELS.map((r) => (
                    <option key={r} value={r}>{words.risks[r]}</option>
                  ))}
                </select>
                <label className="row" style={{ gap: '0.35rem' }}>
                  <input
                    type="checkbox"
                    checked={requiresReReview}
                    disabled={material}
                    onChange={(e) => setRequiresReReview(e.target.checked)}
                  />
                  <span className="meta">{words.needsReview}</span>
                </label>
                {earlier.length > 0 && (
                  <select
                    value={fromVersionId}
                    onChange={(e) => setFromVersionId(e.target.value)}
                    aria-label={words.from}
                  >
                    <option value="">{words.fromNone}</option>
                    {earlier.map((v) => (
                      <option key={v.id} value={v.id}>{fill(words.version, { number: n(v.versionNumber) })}</option>
                    ))}
                  </select>
                )}
              </div>

              {material && (
                <p className="meta" style={{ marginTop: 0 }} data-vpan-material>{words.material}</p>
              )}

              <textarea
                value={rationale}
                onChange={(e) => setRationale(e.target.value)}
                rows={3}
                placeholder={words.rationalePlaceholder}
                aria-label={words.rationaleLabel}
                maxLength={RATIONALE_MAX}
                dir="auto"
                style={{ width: '100%' }}
              />
              <div>
                <button type="button" className="btn secondary" disabled={busy} onClick={submitAssessment}>
                  {busy ? words.working : words.classifySubmit}
                </button>
              </div>
            </div>
          </details>
        )}
      </div>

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
