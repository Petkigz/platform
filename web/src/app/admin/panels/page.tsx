import Link from 'next/link';
import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { LOCALE_COOKIE, chooseLocale, formatNumber, languageShownFor, translator } from '@/lib/i18n';
import {
  PANEL_DESK_REFUSAL_KEY,
  PANEL_NAME_MIN,
  PANEL_QUORUM_MAX,
  PANEL_QUORUM_MIN,
  PANEL_REASON_MIN,
  PANEL_SUMMARY_MIN,
  panelCaseKey,
  panelCaseWaits,
  panelDeskSeatKey,
  panelDeskStatusKey,
  panelLeftKey,
  panelVersionKey,
  quorumMet,
  type PanelDeskRefusal,
  type PanelDeskWords,
  type PanelRegister,
} from '@/lib/panels';
import { CaseDecision, MemberRemoval, OpenCase, OpenPanel, PanelDesk, PanelState, SeatMember } from './panel-console';

export const dynamic = 'force-dynamic';

/** The language this page is written in for this reader, and whether that is the one they chose. */
async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'pcon') };
}

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('pcon.title') };
}

/** First strong isolate and pop directional isolate: a title inside a line of another direction keeps its own. */
const isolated = (text: string) => `\u2068${text}\u2069`;

/**
 * The panel console — screen 54.
 *
 * Reading is the owner's and governance staff's; the controls split the way
 * the responsibility does. The owner opens a panel, sets its quorum, seats
 * people, removes them, convenes and dissolves. Governance staff open a case
 * about a version that has not published. The decision is recorded by the
 * chair, governance or the owner, and refused without quorum.
 *
 * The page also states the thing that is easy to get wrong: while publication
 * does not wait for a panel, nothing here holds a publication up.
 *
 * **In the reader's language** since 2026-11-29 (`messages/pcon.ts`). The
 * page draws everything that is only read and hands the controls their words
 * once; each control says what came of it beside itself. A panel's name and
 * description, a person's name, a course's title, a subject's name and the
 * sentence a decision was recorded with are somebody's own words and are
 * shown as written, each in its own direction. Every count follows a colon
 * and is in the reader's digits.
 *
 * A register that could not be read is said to be unread; until then a failed
 * read threw, and staff were shown the page that says the site broke.
 * Convening, dissolving, opening a case and recording a decision are not
 * offered where the page can see the database would refuse: the sentence that
 * says why stands where the button would be. Removing a member is always
 * offered to the owner, on a dissolved panel too (the database allows it),
 * and a removal that would leave a convened panel below its quorum is refused
 * by the database and said under the form.
 */
export default async function AdminPanelsPage() {
  if (!isSupabaseConfigured()) redirect('/');
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in?next=/admin/panels');

  const { data: privileged } = await supabase.rpc('is_privileged', { p_user_id: user.id });
  if (privileged !== true) redirect('/');

  const [registerResult, isOwnerResult, subjectsResult] = await Promise.all([
    supabase.rpc('panel_register'),
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'platform_admin' }),
    supabase.from('subject_areas').select('id, name').eq('status', 'active').order('name'),
  ]);
  // Staff who are neither the owner nor governance are not shown the register.
  // The database refuses them; sending them back is a courtesy, not the defence.
  if (registerResult.error?.message?.includes('panel:not_allowed')) redirect('/admin');
  if (registerResult.error) console.error(`admin/panels: the register could not be read: ${registerResult.error.message}`);
  if (subjectsResult.error) console.error(`admin/panels: the subject areas could not be read: ${subjectsResult.error.message}`);

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};
  const n = (value: number) => formatNumber(shown.code, value);

  const register = registerResult.error ? null : ((registerResult.data ?? null) as PanelRegister | null);
  const isOwner = isOwnerResult.data === true;
  const subjects = subjectsResult.error ? null : ((subjectsResult.data ?? []) as { id: string; name: string }[]);

  const head = (
    <>
      <p className="eyebrow"><Link href="/admin">{t('pcon.eyebrow')}</Link></p>
      <h1>{t('pcon.title')}</h1>
      <p className="lede">{t('pcon.lede')}</p>
    </>
  );

  if (!register) {
    return (
      <div className="container section pcon-page" {...frame}>
        {head}
        <div className="notice error" role="alert" data-pcon-state="unread">{t('pcon.unread')}</div>
        <p><Link href="/admin">{t('pcon.eyebrow')}</Link></p>
      </div>
    );
  }

  const limits: Partial<Record<PanelDeskRefusal, Record<string, string>>> = {
    name: { min: n(PANEL_NAME_MIN) },
    quorum: { min: n(PANEL_QUORUM_MIN), max: n(PANEL_QUORUM_MAX) },
    reason: { min: n(PANEL_REASON_MIN) },
    summary: { min: n(PANEL_SUMMARY_MIN) },
  };
  const refusals = Object.fromEntries(
    (Object.keys(PANEL_DESK_REFUSAL_KEY) as PanelDeskRefusal[]).map((name) => [name, t(PANEL_DESK_REFUSAL_KEY[name], limits[name])]),
  ) as Record<PanelDeskRefusal, string>;

  const words: PanelDeskWords = {
    working: t('pcon.working'),
    cancel: t('pcon.cancel'),
    why: t('pcon.why'),
    oTitle: t('pcon.oTitle'),
    oBody: t('pcon.oBody'),
    oName: t('pcon.oName'),
    oWhat: t('pcon.oWhat'),
    oSubject: t('pcon.oSubject'),
    oEvery: t('pcon.oEvery'),
    oQuorum: t('pcon.oQuorum'),
    oDo: t('pcon.oDo'),
    oDone: t('pcon.oDone'),
    seatLabel: t('pcon.seatLabel'),
    seatChoose: t('pcon.seatChoose'),
    seatAs: t('pcon.seatAs'),
    seats: { member: t('pcon.rMember'), chair: t('pcon.rChair') },
    seatDo: t('pcon.seatDo'),
    seatDone: t('pcon.seatDone'),
    seatNobody: t('pcon.seatNobody'),
    rmOpen: t('pcon.rmOpen'),
    rmHow: t('pcon.rmHow'),
    left: { stepped_down: t('pcon.mSteppedDown'), removed: t('pcon.mRemoved') },
    rmDone: t('pcon.rmDone'),
    convene: t('pcon.convene'),
    conveneDone: t('pcon.conveneDone'),
    adjourn: t('pcon.adjourn'),
    adjournDone: t('pcon.adjournDone'),
    dissolve: t('pcon.dissolve'),
    dissolveWarn: t('pcon.dissolveWarn'),
    dissolveDone: t('pcon.dissolveDone'),
    dOpen: t('pcon.dOpen'),
    dLabel: t('pcon.dLabel'),
    outcomes: { approved: t('pcon.csApproved'), rejected: t('pcon.csRejected'), withdrawn: t('pcon.csWithdrawn') },
    dSummary: t('pcon.dSummary'),
    dDone: t('pcon.dDone'),
    ocLabel: t('pcon.ocLabel'),
    ocChoose: t('pcon.ocChoose'),
    ocDo: t('pcon.ocDo'),
    ocDone: t('pcon.ocDone'),
    refusals,
  };

  /** One version as a line of a list to choose from: the title in its own direction, the version, its state. */
  const versionLine = (row: { courseTitle: string; versionNumber: number; versionStatus: string }) => {
    const state = panelVersionKey(row.versionStatus);
    const version = t('pcon.version', { number: n(row.versionNumber) });
    return `${isolated(row.courseTitle)} · ${version}${state ? ` · ${t(state)}` : ''}`;
  };
  const versions = register.awaiting
    .filter((row) => !row.hasOpenCase)
    .map((row) => ({ id: row.versionId, label: versionLine(row) }));

  return (
    <div className="container section pcon-page" {...frame}>
      {head}

      <div className="notice" data-pcon-state="read">
        <p className="panel-facts">
          <strong>{t('pcon.cPanels', { count: n(register.counts.panels) })}</strong>
          <span>{t('pcon.cConvened', { count: n(register.counts.convened) })}</span>
          <span>{t('pcon.cWaiting', { count: n(register.counts.openCases) })}</span>
        </p>
        <p data-pcon-required={register.panelRequired ? 'yes' : 'no'}>
          {t(register.panelRequired ? 'pcon.required' : 'pcon.notRequired')}
        </p>
        {!isOwner && <p data-pcon-reader="governance">{t('pcon.readOnly')}</p>}
      </div>

      <PanelDesk words={words}>
        <div className="pcon-desk">
          {isOwner && (subjects
            ? <OpenPanel subjects={subjects} />
            : <div className="notice error" role="alert" data-pcon-state="subjects-unread">{t('pcon.unread')}</div>)}

          {register.panels.length === 0 ? (
            <p className="muted" data-pcon-state="none">{t('pcon.none')}</p>
          ) : (
            register.panels.map((panel) => {
              const status = panel.status === 'active' || panel.status === 'dissolved' ? panel.status : 'inactive';
              const live = status !== 'dissolved';
              const waiting = panel.cases.some((row) => panelCaseWaits(row.status));
              const enough = panel.activeMembers >= panel.quorum;
              const seated = new Set(panel.members.filter((member) => member.status === 'active').map((member) => member.reviewerProfileId));
              const candidates = register.candidates
                .filter((candidate) => candidate.appointed && !seated.has(candidate.reviewerProfileId))
                .map((candidate) => ({ id: candidate.reviewerProfileId, name: candidate.name }));
              return (
                <section key={panel.id} className="card pcon-panel" data-pcon-panel={status}>
                  <h2 dir="auto">{panel.name}</h2>
                  <p className="muted panel-facts">
                    <span>{t(panelDeskStatusKey(status))}</span>
                    <span>{t('pcon.quorum', { count: n(panel.quorum) })}</span>
                    {/* The dot before a fact is the fact's own first mark: a name of the other direction, given it bare, drew it on its far side. */}
                    {panel.subject ? <span><bdi>{panel.subject}</bdi></span> : <span>{t('pcon.oEvery')}</span>}
                    <span>{t('pcon.seated', { count: n(panel.activeMembers) })}</span>
                  </p>
                  {panel.description && <p className="muted" dir="auto">{panel.description}</p>}

                  {panel.members.length > 0 && (
                    <ul className="pcon-rows">
                      {panel.members.map((member) => {
                        const left = panelLeftKey(member.status);
                        return (
                          <li key={member.id} data-pcon-member={member.status === 'active' ? 'seated' : 'left'}>
                            <p className="panel-facts">
                              <bdi>{member.name}</bdi>
                              <span className="muted">{t(panelDeskSeatKey(member.memberRole))}</span>
                              {left && <span className="muted">{t(left)}</span>}
                            </p>
                            {isOwner && <MemberRemoval membershipId={member.id} seated={member.status === 'active'} />}
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {isOwner && live && <SeatMember panelId={panel.id} candidates={candidates} />}
                  {live && (
                    <p className="muted pcon-small">
                      {t('pcon.seatRule')}{' '}
                      <span className="panel-facts">
                        <Link href="/admin/roles">{t('pcon.roles')}</Link>
                        <Link href="/admin/reviewers">{t('pcon.register')}</Link>
                      </span>
                    </p>
                  )}

                  {isOwner && status === 'inactive' && !enough && (
                    <p className="muted pcon-small" data-pcon-why="not-enough">{t('pcon.eNotEnough')}</p>
                  )}
                  {isOwner && live && waiting && (
                    <p className="muted pcon-small" data-pcon-why="open-cases">{t('pcon.eOpenCases')}</p>
                  )}
                  {isOwner && <PanelState panelId={panel.id} status={status} canConvene={enough} canDissolve={!waiting} />}

                  <div className="pcon-cases">
                    <h3>{t('pcon.cTitle')}</h3>
                    {panel.cases.length === 0 ? (
                      <p className="muted">{t('pcon.cNone')}</p>
                    ) : (
                      <ul className="pcon-rows">
                        {panel.cases.map((row) => {
                          const waits = panelCaseWaits(row.status);
                          const state = panelCaseKey(row.status);
                          const version = panelVersionKey(row.versionStatus);
                          const met = quorumMet(row.tally.cast, panel.quorum);
                          return (
                            <li key={row.id} data-pcon-case={waits ? 'waiting' : 'closed'}>
                              <h4 dir="auto">{row.courseTitle}</h4>
                              <p className="muted panel-facts">
                                <span>{t('pcon.version', { number: n(row.versionNumber) })}</span>
                                {version && <span>{t(version)}</span>}
                                {state && <strong>{t(state)}</strong>}
                              </p>
                              <p className="muted">
                                {t(met ? 'pcon.qMet' : 'pcon.qWaiting', { cast: n(row.tally.cast), quorum: n(panel.quorum) })}
                              </p>
                              {row.tally.cast > 0 && (
                                <p className="muted">
                                  {t('pcon.tally', { approve: n(row.tally.approve), reject: n(row.tally.reject), abstain: n(row.tally.abstain) })}
                                </p>
                              )}
                              {row.outcomeSummary && <p dir="auto">{row.outcomeSummary}</p>}
                              {waits && status === 'active' && !met && (
                                <p className="muted pcon-small" data-pcon-why="quorum">{t('pcon.eQuorumNotMet')}</p>
                              )}
                              <CaseDecision
                                caseId={row.id}
                                canDecide={waits && status === 'active' && met}
                                tally={row.tally}
                                quorum={panel.quorum}
                              />
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    {status === 'active' && versions.length === 0 && (
                      <p className="muted pcon-small" data-pcon-why="no-version">{t('pcon.ocNone')}</p>
                    )}
                    {status === 'inactive' && (
                      <p className="muted pcon-small" data-pcon-why="not-convened">{t('pcon.eNotConvened')}</p>
                    )}
                    {live && <OpenCase panelId={panel.id} versions={status === 'active' ? versions : []} />}
                  </div>
                </section>
              );
            })
          )}
        </div>
      </PanelDesk>

      <p className="muted pcon-foot">
        {t('pcon.foot')}{' '}
        <Link href="/admin/settings">{t('pcon.controls')}</Link>
      </p>
      <p><Link href="/admin">{t('pcon.eyebrow')}</Link></p>
    </div>
  );
}
