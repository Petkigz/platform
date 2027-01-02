import Link from 'next/link';
import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { LOCALE_COOKIE, chooseLocale, formatNumber, languageShownFor, translator } from '@/lib/i18n';
import {
  fetchAssignableReviewers,
  fetchAwaitingReReview,
  fetchOpenAssignments,
  fetchPendingVersions,
  fetchSubjectOptions,
  type AwaitingReReview,
  type OpenAssignment,
  type PendingVersion,
  type Reviewer,
} from '@/lib/review';
import {
  ASSIGN_REFUSALS,
  ASSIGN_REFUSAL_KEY,
  ASSIGN_SCOPES,
  ASSIGN_SCOPE_KEY,
  type AssignRefusal,
  type AssignScope,
  type AssignWords,
} from '@/lib/review-assign';
import { fetchVersionReviewState } from '@/lib/review-requirements';
import { RequirementPanel } from '@/app/_shared/requirement-panel';
import { VersionChecks } from '@/app/_shared/version-checks';
import { versionPanelWords } from '@/lib/version-panels';
import { AssignForm } from './assign-form';

export const dynamic = 'force-dynamic';

/** The language this page is written in for this reader, and whether that is the one they chose. */
async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'rasg') };
}

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('rasg.title') };
}

/** A read that failed is `null`, with the database's sentence left in the log. */
async function readOrNull<T>(what: string, read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    console.error(`admin reviews: ${what} could not be read: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

/**
 * Assign reviewers to submitted courses.
 *
 * This is the only place an assignment is created, and that is deliberate:
 * `cra_write` is privileged only, so a reviewer cannot claim work and a
 * teacher cannot nominate their own reviewer. Both would quietly defeat the
 * point of having a review step.
 *
 * Each version also shows what it needs before it can publish, because assigning a
 * reviewer without that is guessing: if the version wrote down a subject, then
 * `validate_review_assignment()` refuses any reviewer who is not authorised for it,
 * and the dropdown below does not say who is. Governance staff may also waive a
 * requirement here, which is the only way a version whose subject has no authorised
 * reviewer ever publishes — and it needs the reason in writing.
 *
 * Since 20261281168000 a second list sits above the first: versions whose
 * approval was set aside when its reviewer was suspended. An approved or a
 * published version is not "submitted", so without this list nobody could give
 * it to another reviewer, and nothing would say that a course people are
 * learning from is waiting for a fresh review. A published version stays
 * published throughout; taking it down is a decision for a person.
 *
 * **In the reader's language** since 2026-11-29 (`messages/rasg.ts`), and
 * since 2026-11-30 the two panels inside each version as well
 * (`messages/vpan.ts`; before, they were marked as English and said to be,
 * to a reader of another language). A course's title and
 * a reviewer's name are somebody's own words and are shown as written, each
 * in its own direction. A count follows a colon and is in the reader's
 * digits.
 *
 * **Each list is read on its own, and one that could not be read says so.**
 * Until then a failed read of the submitted versions, of the reviewers or of
 * one version's requirements threw, and staff were shown the page that says
 * the site broke. And **who has a version open is shown**: until then
 * nothing on this page said whether a submitted version had already been
 * given to somebody.
 */
export default async function AdminReviewsPage() {
  if (!isSupabaseConfigured()) redirect('/');

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/sign-in?next=/admin/reviews');

  const { data: privileged } = await supabase.rpc('is_privileged', { p_user_id: user.id });
  if (privileged !== true) redirect('/');

  // Reading this page is a staff matter. Waiving a review requirement is a governance
  // one, so the control is offered to the two roles the database will accept and not
  // to every privileged caller: a support agent can assign a reviewer and cannot
  // decide that a course needs no review.
  const [{ data: governance }, { data: platformAdmin }] = await Promise.all([
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'governance_admin' }),
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'platform_admin' }),
  ]);
  const isGovernance = governance === true || platformAdmin === true;

  const [versions, reviewers, subjectOptions, awaiting] = await Promise.all([
    readOrNull<PendingVersion[]>('the submitted versions', () => fetchPendingVersions(supabase)),
    readOrNull<Reviewer[]>('the verified reviewers', () => fetchAssignableReviewers(supabase)),
    // Only the panel's dropdown uses these: without them it offers no subject.
    readOrNull('the subjects', () => fetchSubjectOptions(supabase)),
    // A list that could not be read is said to be unread, not shown as "nothing is waiting for a fresh review".
    readOrNull<AwaitingReReview[]>('the versions awaiting a fresh review', () => fetchAwaitingReReview(supabase)),
  ]);

  const setAside = new Map((awaiting ?? []).map((row) => [row.id, row]));
  // A submitted version is in the list below, with its own form; the rest have nowhere else to be assigned from.
  const elsewhere = (awaiting ?? []).filter((row) => row.status !== 'submitted');

  const [states, openBy] = await Promise.all([
    // One version whose requirements could not be read does not take the page with it.
    Promise.all((versions ?? []).map((v) => readOrNull(`what version ${v.id} needs`, () => fetchVersionReviewState(supabase, v.id)))),
    readOrNull('who has each version open', () =>
      fetchOpenAssignments(supabase, [...new Set([...(versions ?? []).map((v) => v.id), ...elsewhere.map((row) => row.id)])]),
    ),
  ]);

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};
  const n = (value: number) => formatNumber(shown.code, value);

  const words: AssignWords = {
    assign: t('rasg.assign'),
    reviewer: t('rasg.reviewer'),
    unnamed: t('rasg.unnamed'),
    scope: t('rasg.scope'),
    scopes: Object.fromEntries(ASSIGN_SCOPES.map((name) => [name, t(ASSIGN_SCOPE_KEY[name])])) as Record<AssignScope, string>,
    submit: t('rasg.submit'),
    working: t('rasg.working'),
    done: t('rasg.done'),
    refusals: Object.fromEntries(ASSIGN_REFUSALS.map((name) => [name, t(ASSIGN_REFUSAL_KEY[name])])) as Record<AssignRefusal, string>,
  };
  // The two panels under a version, shared with the author's page and the reviewer's.
  const panelWords = versionPanelWords(shown.code, t, n);
  // Only what the form shows goes to the browser: a name and the id it is chosen by.
  const offered = (reviewers ?? []).map((r) => ({ reviewerProfileId: r.reviewerProfileId, displayName: r.displayName }));
  const nameOf = new Map(offered.map((r) => [r.reviewerProfileId, r.displayName]));
  const scopeWord = (scope: string) => {
    const known = ASSIGN_SCOPES.find((name) => name === scope);
    return known ? t(ASSIGN_SCOPE_KEY[known]) : '';
  };

  /** Who has a review of this version open: unread, nobody, or a count and the names. */
  const open = (versionId: string) => {
    if (openBy === null) return <p className="muted" data-rasg-open-reviews="unread">{t('rasg.openUnread')}</p>;
    const list: OpenAssignment[] = openBy.get(versionId) ?? [];
    if (list.length === 0) return <p className="muted" data-rasg-open-reviews="none">{t('rasg.noneOpen')}</p>;
    return (
      <div data-rasg-open-reviews={list.length}>
        <p className="muted">{t('rasg.open', { count: n(list.length) })}</p>
        <ul className="muted rasg-list">
          {list.map((a, i) => (
            <li key={`${a.reviewerProfileId}-${a.scope}-${i}`} className="panel-facts">
              <bdi>{nameOf.get(a.reviewerProfileId) ?? t('rasg.unnamed')}</bdi>
              {scopeWord(a.scope) ? <span>{scopeWord(a.scope)}</span> : null}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  /** Where a version with an approval set aside stands, in numbers the database gave. */
  const facts = (row: AwaitingReReview) => (
    <ul className="muted rasg-list" data-rereview-facts>
      <li>{t('rasg.fSetAside', { count: n(row.approvalsSetAside) })}</li>
      <li>{t('rasg.fStanding', { standing: n(row.approvalsStanding), needed: n(row.approvalsRequired) })}</li>
      {row.openRequirements > 0 && <li>{t('rasg.fOpenReq', { count: n(row.openRequirements) })}</li>}
      {row.decisionsAgainst > 0 && (
        <li data-rereview-against>
          <strong>{t('rasg.fAgainst', { count: n(row.decisionsAgainst) })}</strong>{' '}
          {row.status === 'published' ? t('rasg.fStillPublished') : t('rasg.fNotMoved')}
        </li>
      )}
    </ul>
  );

  const below = awaiting === null ? 0 : awaiting.length - elsewhere.length;

  return (
    <div className="container section pcon-page rasg-page" {...frame}>
      <p className="eyebrow"><Link href="/admin">{t('rasg.eyebrow')}</Link></p>
      <h1>{t('rasg.title')}</h1>
      <p className="lede">{t('rasg.lede')}</p>

      <p className="muted panel-facts" data-rasg-counts>
        {versions !== null && <span>{t('rasg.nSubmitted', { count: n(versions.length) })}</span>}
        {reviewers !== null && <span>{t('rasg.nVerified', { count: n(reviewers.length) })}</span>}
      </p>

      {reviewers === null ? (
        <div className="notice error" role="alert" data-rasg-state="register-unread">{t('rasg.registerUnread')}</div>
      ) : reviewers.length === 0 ? (
        <div className="notice warn" data-rasg-state="nobody">
          <p>{t('rasg.noneVerified')}</p>
          <p><Link href="/admin/reviewers">{t('rasg.regLink')}</Link></p>
        </div>
      ) : null}

      {awaiting === null && (
        <div className="notice error" role="alert" data-rereview="unread">{t('rasg.asideUnread')}</div>
      )}

      {awaiting !== null && awaiting.length > 0 && (
        <section data-rereview="list">
          <h2 className="rasg-head">{t('rasg.asideHead', { count: n(awaiting.length) })}</h2>
          <p className="muted">{t('rasg.asideWhy')}</p>
          <div className="pcon-desk">
            {elsewhere.map((row) => (
              <section className="card pcon-panel" key={row.id} data-rereview-version={row.status}>
                <h3 dir="auto">{row.courseTitle || t('rasg.noTitle')}</h3>
                <p className="muted panel-facts">
                  <span>{t('rasg.version', { number: n(row.versionNumber) })}</span>
                  <strong>{row.status === 'published' ? t('rasg.stPublished') : t('rasg.stApproved')}</strong>
                  {row.courseSlug ? <span dir="ltr">/{row.courseSlug}</span> : null}
                </p>
                {facts(row)}
                {open(row.id)}
                <AssignForm versionId={row.id} reviewers={offered} words={words} />
              </section>
            ))}
          </div>
          {below > 0 && <p className="muted" data-rereview="below">{t('rasg.asideBelow', { count: n(below) })}</p>}
        </section>
      )}

      <h2 className="rasg-head">{t('rasg.subHead')}</h2>

      {versions === null ? (
        <div className="notice error" role="alert" data-rasg-state="unread">{t('rasg.unread')}</div>
      ) : versions.length === 0 ? (
        <p className="muted" data-rasg-state="none">{t('rasg.none')}</p>
      ) : (
        <div className="pcon-desk">
          {versions.map((v, i) => {
            const state = states[i] ?? null;
            const passed = state ? state.latestChecks.filter((c) => c.passed).length : 0;
            return (
              <section className="card pcon-panel" key={v.id} data-rasg-version={v.id}>
                <h3 dir="auto">{v.courseTitle || t('rasg.noTitle')}</h3>
                <p className="muted panel-facts">
                  <span>{t('rasg.version', { number: n(v.versionNumber) })}</span>
                  {state && state.openRequirements > 0 && (
                    <strong data-rasg-open-requirements>{t('rasg.reqOpen', { count: n(state.openRequirements) })}</strong>
                  )}
                  {v.courseSlug ? <span dir="ltr">/{v.courseSlug}</span> : null}
                </p>
                {setAside.has(v.id) ? facts(setAside.get(v.id)!) : null}
                {open(v.id)}
                <AssignForm versionId={v.id} reviewers={offered} words={words} />
                {state === null && (
                  <div className="notice error" role="alert" data-rasg-needs="unread">{t('rasg.needsUnread')}</div>
                )}
                {state && (
                  <details className="rasg-needs">
                    <summary>
                      <span className="panel-facts">
                        <span>{t('rasg.needs')}</span>
                        {state.latestChecks.length > 0 && (
                          <span>{t('rasg.checks', { passed: n(passed), all: n(state.latestChecks.length) })}</span>
                        )}
                      </span>
                    </summary>
                    <RequirementPanel
                      versionId={v.id}
                      requirements={state.requirements}
                      subjects={subjectOptions ?? []}
                      openRequirements={state.openRequirements}
                      unstaffedRequirements={state.unstaffedRequirements}
                      approvalsSetAside={state.approvalsSetAside}
                      recountFailed={state.recountFailed}
                      canRequire={isGovernance}
                      canWaive={isGovernance}
                      words={panelWords.requirement}
                    />
                    <div style={{ marginTop: '1rem' }}>
                      <VersionChecks
                        versionId={v.id}
                        latestChecks={state.latestChecks}
                        checks={state.checks}
                        assessments={state.assessments}
                        versions={[]}
                        canCheck={false}
                        canAssess={isGovernance}
                        words={panelWords.checks}
                      />
                    </div>
                  </details>
                )}
              </section>
            );
          })}
        </div>
      )}

      <p className="muted pcon-foot">
        <Link href="/admin/reviewers">{t('rasg.regLink')}</Link>
      </p>
    </div>
  );
}
