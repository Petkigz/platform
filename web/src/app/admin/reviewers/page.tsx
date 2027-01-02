import Link from 'next/link';
import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { LOCALE_COOKIE, chooseLocale, formatDay, formatNumber, languageShownFor, translator, type MessageKey } from '@/lib/i18n';
import {
  AUTHORIZATION_STATUSES,
  CONFLICT_ASSESSMENTS,
  SETTABLE_REVIEWER_STATUSES,
  fetchReviewerRegister,
  fetchSubjectOptions,
  type ReviewerRegisterEntry,
  type SubjectAreaOption,
} from '@/lib/review';
import {
  DESK_CONFLICT_STATUS_KEY,
  DESK_CONFLICT_TYPE_KEY,
  DESK_GRANT_STATUS_KEY,
  DESK_GROUPS,
  DESK_LIMITS,
  DESK_QUALIFICATION_STATUS_KEY,
  DESK_QUALIFICATION_TYPE_KEY,
  DESK_REFUSAL_KEY,
  DESK_SCOPE_KEY,
  DESK_STANDING_KEY,
  DESK_STATUS_KEY,
  barringOf,
  deskGroupOf,
  deskKey,
  grantStanding,
  inDeskGroup,
  qualificationShown,
  type DeskGroup,
  type ReviewerDeskWords,
} from '@/lib/reviewer-desk';
import { ConflictDecision, GrantDecision, QualificationDecision, ReviewerDesk, StatusDecision } from './register';

export const dynamic = 'force-dynamic';

/** The language this page is written in for this reader, and whether that is the one they chose. */
async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'rreg') };
}

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('rreg.title') };
}

/** First strong isolate and pop directional isolate: a name inside a line of another direction keeps its own. */
const isolated = (text: string) => `\u2068${text}\u2069`;

function said<K extends string>(t: (key: MessageKey) => string, keys: Record<K, MessageKey>, only?: readonly K[]): Record<K, string> {
  return Object.fromEntries(((only ?? Object.keys(keys)) as K[]).map((name) => [name, t(keys[name])])) as Record<K, string>;
}

const GROUP_KEY = {
  all: 'rreg.showAll',
  waiting: 'rreg.waiting',
  verified: 'rreg.showVerified',
  closed: 'rreg.showClosed',
} as const satisfies Record<DeskGroup, MessageKey>;

/**
 * The reviewer register: who applied, who has been checked, what each may review,
 * and what each has stood aside from.
 *
 * Gated on `governance_admin` or `platform_admin` rather than `is_privileged`. That
 * is narrower than `/admin/reviews`, and deliberately so: assigning a reviewer is
 * scheduling work, while this page decides who is trusted to say what the platform
 * teaches. A support agent is privileged for refunds and cases and should not be able
 * to appoint a scholar. The functions themselves refuse anyone else too, so this
 * redirect is a courtesy rather than the defence.
 *
 * There is no feature flag in front of it. Publication always needs a scholarly
 * approval — `enforce_publication_gate()` reads `governance.min_approvals`, which
 * defaults to 1 and is not tied to `teaching.peer_review` — so an empty register is
 * not "review switched off". It is "nothing can be published".
 *
 * **In the reader's language** since 2026-11-29 (`messages/rreg.ts`). The page
 * draws everything that is only read and hands the controls their words once;
 * each control says what came of it beside itself. A person's name, their
 * biography, a qualification's title and institution, a subject's name, what
 * a declaration says and the reason somebody recorded are their own words and
 * are shown as written, each in its own direction. Every count follows a
 * colon and is in the reader's digits; a day is printed as the day it was
 * recorded for, with no clock.
 *
 * Four things changed with that, each because the page said something the
 * database does not do:
 *
 *   * "May review" was read from the grant's row alone. A grant whose
 *     reviewer is suspended, whose last day is over, or whose qualification
 *     has lapsed is refused by `is_authorised_reviewer()`, and is now shown
 *     as granted and not in force, with the reason (`grantStanding`).
 *   * A register that could not be read is said to be unread; until then a
 *     failed read threw, and staff were shown the page that says the site
 *     broke.
 *   * A declaration recorded as barring the assignment had no control, so it
 *     barred for ever; the database lets it be heard again, and so does the
 *     page. One that no longer bars has none.
 *   * A convened board member has a separate credential-decision function, but
 *     is not allowed the full authorization-register RPC or qualification SELECT
 *     policy. The page says that waiting credentials are hidden and supplies no
 *     check controls for them. This is fail-closed, not a usable board workflow;
 *     do not add a read projection without a separate owner-approved design.
 *
 * Whoever may not decide something is not offered its control: the status, a
 * grant and a declaration are governance's and the owner's; a qualification
 * is the owner's, or the board's while it is convened.
 */
export default async function AdminReviewersPage({ searchParams }: { searchParams: Promise<{ show?: string | string[] }> }) {
  if (!isSupabaseConfigured()) redirect('/');

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/sign-in?next=/admin/reviewers');

  const [{ data: governance }, { data: platform }, { data: boardMember }, { data: boardActive }] =
    await Promise.all([
      supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'governance_admin' }),
      supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'platform_admin' }),
      supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'scholarly_panel_member' }),
      supabase.rpc('setting_bool', { p_key: 'governance.scholar_board_active', p_default: false }),
    ]);

  // Governance staff run the register. A scholarly board member may open it only
  // while the owner has the board convened, and then only to check credentials —
  // the functions themselves enforce that narrower power.
  const runsRegister = governance === true || platform === true;
  const checksCredentials = platform === true || (boardActive === true && boardMember === true);
  if (!runsRegister && !checksCredentials) redirect('/admin');

  let register: ReviewerRegisterEntry[] | null = null;
  let subjects: SubjectAreaOption[] = [];
  try {
    [register, subjects] = await Promise.all([fetchReviewerRegister(supabase), fetchSubjectOptions(supabase)]);
  } catch (error) {
    console.error(`admin/reviewers: the register could not be read: ${error instanceof Error ? error.message : 'no message'}`);
    register = null;
  }

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};
  const n = (value: number) => formatNumber(shown.code, value);
  const day = (value: string | null | undefined) => formatDay(shown.code, value);
  const group = deskGroupOf((await searchParams).show);
  // A word the database sent, said through a table this page knows. A word
  // that is in none (a status a later migration adds) is a dash, not the
  // database's own spelling and not `undefined`.
  const word = (table: Record<string, MessageKey>, sent: string | null | undefined) => {
    const key = deskKey(table, sent);
    return key ? t(key) : '—';
  };
  const now = Date.now();

  const head = (
    <>
      <p className="eyebrow"><Link href="/admin">{t('rreg.eyebrow')}</Link></p>
      <h1>{t('rreg.title')}</h1>
      <p className="lede">{t('rreg.lede')}</p>
    </>
  );

  if (!register) {
    return (
      <div className="container section pcon-page rreg-page" {...frame}>
        {head}
        <div className="notice error" role="alert" data-rreg-state="unread">{t('rreg.unread')}</div>
        <p><Link href="/admin">{t('rreg.eyebrow')}</Link></p>
      </div>
    );
  }

  const waiting = register.filter((entry) => inDeskGroup(entry.reviewer.status, 'waiting'));
  const verified = register.filter((entry) => inDeskGroup(entry.reviewer.status, 'verified'));
  const barred = register.filter((entry) => barringOf(entry).length > 0);
  const shownEntries = register.filter((entry) => inDeskGroup(entry.reviewer.status, group));

  const words: ReviewerDeskWords = {
    working: t('rreg.working'),
    record: t('rreg.record'),
    choose: t('rreg.choose'),
    done: t('rreg.done'),
    same: t('rreg.same'),
    stHead: t('rreg.stHead'),
    stWhy: t('rreg.stWhy'),
    lastDay: t('rreg.lastDay'),
    qAccept: t('rreg.qAccept'),
    qReject: t('rreg.qReject'),
    gSubject: t('rreg.gSubject'),
    gScope: t('rreg.gScope'),
    becomes: t('rreg.becomes'),
    cWhy: t('rreg.cWhy'),
    status: said(t, DESK_STATUS_KEY, SETTABLE_REVIEWER_STATUSES),
    scope: said(t, DESK_SCOPE_KEY),
    grant: said(t, DESK_GRANT_STATUS_KEY, AUTHORIZATION_STATUSES),
    assessment: said(t, DESK_CONFLICT_STATUS_KEY, CONFLICT_ASSESSMENTS),
    refusals: said(t, DESK_REFUSAL_KEY),
    limits: Object.fromEntries(DESK_LIMITS.map((max) => [String(max), n(max)])),
  };

  return (
    <div className="container section pcon-page rreg-page" {...frame}>
      {head}

      <div className="notice" data-rreg-state="read">
        <p className="panel-facts">
          <strong>{t('rreg.nWaiting', { count: n(waiting.length) })}</strong>
          <span>{t('rreg.nVerified', { count: n(verified.length) })}</span>
          <span>{t('rreg.nBarred', { count: n(barred.length) })}</span>
          <span>{t('rreg.nSubjects', { count: n(subjects.length) })}</span>
        </p>
        {runsRegister && verified.length === 0 && <p data-rreg-why="none-verified">{t('rreg.noneVerified')}</p>}
        {!checksCredentials && <p data-rreg-reader="governance">{t('rreg.whoChecks')} {t('rreg.whoElse')}</p>}
        {!runsRegister && <p data-rreg-reader="board">{t('rreg.boardOnly')}</p>}
      </div>

      <ul className="muted pcon-small rreg-rules">
        {runsRegister && <li>{t('rreg.stRule')}</li>}
        {runsRegister && <li data-rreg-rule="suspends">{t('rreg.stSuspends')}</li>}
        <li>{t('rreg.qRule')}</li>
        {runsRegister && <li>{t('rreg.gRule')}</li>}
        {runsRegister && <li>{t('rreg.cRule')}</li>}
      </ul>

      {register.length === 0 ? (
        <p className="muted" data-rreg-state="none">{t('rreg.none')}</p>
      ) : (
        <>
          <nav className="rreg-groups" aria-label={t('rreg.title')}>
            {DESK_GROUPS.map((name) => (
              <Link
                key={name}
                href={name === 'all' ? '/admin/reviewers' : `/admin/reviewers?show=${name}`}
                className={`btn tiny ${group === name ? '' : 'ghost'}`}
                aria-current={group === name ? 'page' : undefined}
                data-rreg-group={name}
              >
                {t(GROUP_KEY[name])}
              </Link>
            ))}
          </nav>

          <ReviewerDesk words={words}>
            <div className="pcon-desk">
              {shownEntries.length === 0 && <p className="muted" data-rreg-state="empty-group">{t('rreg.showNone')}</p>}
              {shownEntries.map((entry) => {
                const reviewer = entry.reviewer;
                const barring = barringOf(entry);
                const standings = entry.authorizations.map((grant) => ({ grant, standing: grantStanding(entry, grant, now) }));
                const inForce = standings.filter((row) => row.standing === 'inForce');
                return (
                  <section key={reviewer.reviewerProfileId} className="card pcon-panel" data-rreg-reviewer={reviewer.status}>
                    <h2 dir="auto">{reviewer.displayName ?? t('rreg.unnamed')}</h2>
                    <p className="muted panel-facts">
                      <strong data-rreg-status>{word(DESK_STATUS_KEY, reviewer.status)}</strong>
                    </p>

                    <dl className="facts">
                      <div>
                        <dt>{t('rreg.applied')}</dt>
                        <dd>{day(reviewer.createdAt) || '—'}</dd>
                      </div>
                      <div>
                        <dt>{t('rreg.checked')}</dt>
                        <dd>{day(reviewer.verifiedAt) || t('rreg.notYet')}</dd>
                      </div>
                      {reviewer.verifiedByName && (
                        <div>
                          <dt>{t('rreg.checkedBy')}</dt>
                          <dd dir="auto">{reviewer.verifiedByName}</dd>
                        </div>
                      )}
                      <div>
                        <dt>{t('rreg.mayReview')}</dt>
                        <dd data-rreg-may={inForce.length}>
                          {/* "Not yet" is for somebody who waits or has been granted nothing. Somebody
                              suspended, or whose every grant has lapsed, is not on the way to anything:
                              a dash, and each grant below says why it is not in force. */}
                          {inForce.length === 0 ? (reviewer.status === 'suspended' || reviewer.status === 'inactive' || standings.length > 0 ? '—' : t('rreg.notYet')) : (
                            <span className="panel-facts">
                              {inForce.map(({ grant }) => (
                                <span key={grant.id}>
                                  <bdi>{grant.subjectName ?? t('rreg.noSubject')}</bdi>{' ('}{word(DESK_SCOPE_KEY, grant.reviewScope)}{')'}
                                </span>
                              ))}
                            </span>
                          )}
                        </dd>
                      </div>
                    </dl>

                    {reviewer.publicBio && <p className="muted" dir="auto">{reviewer.publicBio}</p>}

                    {barring.length > 0 && (
                      <div className="notice warn" data-rreg-barred={barring.length}>{t('rreg.barred', { count: n(barring.length) })}</div>
                    )}

                    {runsRegister && <StatusDecision reviewerProfileId={reviewer.reviewerProfileId} current={reviewer.status} />}

                    <div className="pcon-cases" data-rreg-part="qualifications">
                      <h3>{t('rreg.qHead', { count: n(entry.qualifications.length) })}</h3>
                      {entry.qualifications.length === 0 ? (
                        <p className="muted">{t('rreg.qNone')}</p>
                      ) : (
                        <ul className="pcon-rows">
                          {entry.qualifications.map((qualification) => {
                            const kind = deskKey(DESK_QUALIFICATION_TYPE_KEY, qualification.qualificationType);
                            const state = qualificationShown(qualification, now);
                            const until = day(qualification.validUntil);
                            return (
                              <li key={qualification.id} data-rreg-qualification={state}>
                                <p dir="auto"><strong>{qualification.title ?? t('rreg.untitled')}</strong></p>
                                <p className="muted panel-facts">
                                  <strong>{word(DESK_QUALIFICATION_STATUS_KEY, state)}</strong>
                                  {kind && <span>{t(kind)}</span>}
                                  {qualification.institution && <span><bdi>{qualification.institution}</bdi></span>}
                                  {/* A qualification may name no subject at all; only one that names
                                      a subject the list no longer has is said to have lost it. */}
                                  {qualification.subjectAreaId && <span><bdi>{qualification.subjectName ?? t('rreg.noSubject')}</bdi></span>}
                                </p>
                                {(qualification.verifiedByName || until) && (
                                  <p className="muted panel-facts">
                                    {qualification.verifiedByName && <span>{t('rreg.decidedBy', { name: isolated(qualification.verifiedByName) })}</span>}
                                    {until && <span>{t('rreg.validUntil', { date: until })}</span>}
                                  </p>
                                )}
                                {qualification.verificationStatus === 'pending' && checksCredentials && (
                                  <QualificationDecision qualificationId={qualification.id} />
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>

                    <div className="pcon-cases" data-rreg-part="grants">
                      <h3>{t('rreg.gHead', { count: n(inForce.length) })}</h3>
                      {entry.authorizations.length === 0 ? (
                        // What may be assigned without a subject is a sentence about a verified
                        // reviewer. Of anybody else it says only that nothing is recorded.
                        <p className="muted">{t(reviewer.status === 'active' ? 'rreg.gNone' : 'rreg.qNone')}</p>
                      ) : (
                        <ul className="pcon-rows">
                          {standings.map(({ grant, standing }) => {
                            const why = standing === 'status' || standing === 'ended' || standing === 'qualification' ? DESK_STANDING_KEY[standing] : null;
                            const state = standing === 'inForce' ? t('rreg.inForce')
                              : standing === 'held' ? word(DESK_GRANT_STATUS_KEY, grant.status)
                                : t('rreg.notInForce');
                            const until = day(grant.effectiveUntil);
                            return (
                              <li key={grant.id} data-rreg-grant={standing}>
                                <p className="panel-facts">
                                  <strong><bdi>{grant.subjectName ?? t('rreg.noSubject')}</bdi></strong>
                                  <span>{word(DESK_SCOPE_KEY, grant.reviewScope)}</span>
                                  <strong>{state}</strong>
                                </p>
                                {(grant.approverName || until) && (
                                  <p className="muted panel-facts">
                                    {grant.approverName && <span>{t('rreg.grantedBy', { name: isolated(grant.approverName) })}</span>}
                                    {until && <span>{t('rreg.validUntil', { date: until })}</span>}
                                  </p>
                                )}
                                {why && <p className="muted pcon-small" data-rreg-why={standing}>{t(why)}</p>}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                      {runsRegister && <GrantDecision reviewerProfileId={reviewer.reviewerProfileId} subjects={subjects.map(({ id, name }) => ({ id, name }))} />}
                    </div>

                    <div className="pcon-cases" data-rreg-part="declarations">
                      <h3>{t('rreg.cHead', { count: n(entry.conflicts.length) })}</h3>
                      {entry.conflicts.length === 0 ? (
                        <p className="muted">{t('rreg.cNone')}</p>
                      ) : (
                        <ul className="pcon-rows">
                          {entry.conflicts.map((conflict) => {
                            const kind = deskKey(DESK_CONFLICT_TYPE_KEY, conflict.conflictType);
                            const bars = barring.some((row) => row.id === conflict.id);
                            return (
                              <li key={conflict.id} data-rreg-declaration={conflict.status}>
                                <p className="panel-facts">
                                  <strong>{word(DESK_CONFLICT_STATUS_KEY, conflict.status)}</strong>
                                  {kind && <span>{t(kind)}</span>}
                                  <span>{t(conflict.courseVersionId ? 'rreg.cOne' : 'rreg.cStanding')}</span>
                                </p>
                                <p dir="auto">{conflict.description}</p>
                                {conflict.assessedByName && (
                                  <p className="muted">{t('rreg.assessedBy', { name: isolated(conflict.assessedByName) })}</p>
                                )}
                                {conflict.resolutionNotes && (
                                  <p className="muted">{t('rreg.cReason', { text: isolated(conflict.resolutionNotes) })}</p>
                                )}
                                {runsRegister && bars && <ConflictDecision declarationId={conflict.id} current={conflict.status} />}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          </ReviewerDesk>
        </>
      )}

      <p className="panel-facts pcon-foot">
        <Link href="/admin/reviews">{t('rreg.toReviews')}</Link>
        <Link href="/admin">{t('rreg.eyebrow')}</Link>
      </p>
    </div>
  );
}
