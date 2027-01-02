import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';

import { LocalTime } from '@/components/local-time';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { isFlagEnabled } from '@/lib/flags';
import { ageBandLabel } from '@/lib/age-band';
import { fetchCohortMemberCounts, fetchCourseCohorts } from '@/lib/cohorts';
import {
  fetchCohortProgress,
  paceOf,
  percentComplete,
  sortForAttention,
  summariseCohort,
  type CohortLearnerProgress,
} from '@/lib/cohort-analytics';
import {
  PACE_KEY,
  ROSTER_CLASS_STATUS_KEY,
  ROSTER_UNSHOWN_KEY,
  aroundGap,
  enrolmentKeyOf,
  rosterMissing,
  rosterUnshownOf,
  type RosterUnshown,
} from '@/lib/class-roster';
import { LOCALE_COOKIE, chooseLocale, formatNumber, formatPercent, languageShownFor, translator } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The language this page is written in for this reader, and whether that is the one they chose. */
async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'tros') };
}

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('tcls.toRoster') };
}

/** A read that failed is `null`, with the database's sentence left in the log. */
async function readOrNull<T>(what: string, read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    console.error(`teach class roster: ${what} could not be read: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

type CourseRow = { id: string; title: string; created_by: string };

const isText = (value: unknown): value is string => typeof value === 'string';

function courseOf(data: unknown): CourseRow | null {
  const row = data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : null;
  if (!row) return null;
  const { id, title, created_by } = row;
  if (!isText(id) || !isText(title) || !isText(created_by)) return null;
  return { id, title, created_by };
}

/** A sentence with a moment in it: the words either side of its gap, and the moment on the reader's own clock. */
function withMoment(sentence: string, gap: string, iso: string, code: string): ReactNode {
  const halves = aroundGap(sentence, gap);
  if (!halves) return <>{sentence} <LocalTime iso={iso} locale={code} /></>;
  return <>{halves[0]}<LocalTime iso={iso} locale={code} />{halves[1]}</>;
}

/**
 * One class, and how the people in it are getting on.
 *
 * Everything that decides who may see this is in the database: the course
 * has to be this teacher's, the class has to be readable by them, and every
 * learner's row has to pass `can_read_learner_course_progress()`. This page
 * adds no filter of its own, because a second place that decides who is
 * shown is a second place that can disagree with the first.
 *
 * **In the reader's language** since 2026-11-30 (`messages/tros.ts`, and the
 * words a learner already reads for a class's state, its dates, an
 * enrolment's state and "{done} of {total} lessons"). **Each read stands on
 * its own.** Until then a course or a list of classes that could not be read
 * threw, and the teacher got the page that says the site broke, with the
 * database's sentence as its error; a list of people that could not be read
 * was answered with an English sentence, and the switches it depends on were
 * printed by the names the code knows them by. Every moment was drawn on the
 * server's clock, in the server's language, without saying whose clock it
 * was; each is now drawn on the reader's.
 *
 * The page changes nothing. The one thing it leads to that does is the
 * download, which records that a copy was made before it hands the file
 * over; that file is English (`cohort-csv.ts`), and the page says so.
 */
export default async function ClassRosterPage({
  params,
}: {
  params: Promise<{ courseId: string; cohortId: string }>;
}) {
  if (!isSupabaseConfigured()) redirect('/');
  const { courseId, cohortId } = await params;
  if (!UUID.test(courseId) || !UUID.test(cohortId)) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/sign-in?next=/teach/${courseId}/cohorts/${cohortId}`);

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const num = (value: number) => formatNumber(shown.code, value);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};

  const found = await supabase
    .from('courses')
    .select('id,title,created_by')
    .eq('id', courseId)
    .is('deleted_at', null)
    .maybeSingle()
    .then((r) => r, (error: unknown) => ({ data: null, error: { code: '', message: error instanceof Error ? error.message : String(error) } }));

  if (!found.error && !found.data) notFound();

  const course = found.error ? null : courseOf(found.data);
  if (!course) {
    console.error(`teach class roster: the course could not be read: ${found.error?.message ?? 'it was answered in a shape this page does not read'}`);
    return (
      <div className="container section tros-page" {...frame} data-tros="unread">
        <p className="eyebrow"><Link href="/teach">{t('tcrs.eyebrow')}</Link></p>
        <div className="notice warn" role="alert">{t('tcrs.unread')}</div>
        <ul className="tros-foot"><li><Link href="/teach">{t('tcrs.back')}</Link></li></ul>
      </div>
    );
  }
  // Somebody else's course is no course here, as it is on the course's own page.
  if (course.created_by !== user.id) notFound();

  const crumbs = (
    <p className="eyebrow">
      <Link href={`/teach/${courseId}`}>{t('tcrs.eyebrow')} · <bdi>{course.title}</bdi></Link>
      {' · '}
      <Link href={`/teach/${courseId}/cohorts`}>{t('cparts.classesTitle')}</Link>
    </p>
  );
  const foot = (
    <ul className="tros-foot">
      <li><Link href={`/teach/${courseId}/cohorts`}>{t('tros.back')}</Link></li>
      <li><Link href={`/teach/${courseId}`}>{t('live.backToCourse')}</Link></li>
    </ul>
  );

  const cohorts = await readOrNull('the classes', () => fetchCourseCohorts(supabase, { courseId }));
  if (cohorts === null) {
    return (
      <div className="container section tros-page" {...frame} data-tros="classes-unread">
        {crumbs}
        <div className="notice warn" role="alert">{t('tcls.unread')}</div>
        {foot}
      </div>
    );
  }
  // A class this teacher cannot read and a class that does not exist get the
  // same answer, so the page cannot be used to find out which classes are real.
  const cohort = cohorts.find((c) => c.id === cohortId);
  if (!cohort) notFound();

  const [versionNumber, cohortsOn, analyticsOn] = await Promise.all([
    // A version whose number could not be read is left out; nothing else on the page depends on it.
    readOrNull('the version', async () => {
      const { data, error } = await supabase.from('course_versions')
        .select('version_number')
        .eq('id', cohort.courseVersionId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      const number = Number((data as unknown as { version_number?: unknown } | null)?.version_number);
      return Number.isFinite(number) && number > 0 ? number : null;
    }),
    // A switch that cannot be read is treated as off: nobody is shown on the strength of a guess.
    isFlagEnabled(supabase, 'learning.cohorts').catch(() => false),
    isFlagEnabled(supabase, 'delivery.analytics').catch(() => false),
  ]);
  const enabled = cohortsOn && analyticsOn;

  // The people are asked for only while both switches are on. The database
  // would answer with no rows either way; not asking is what lets this page
  // say why it is empty instead of showing a class that looks as if nobody
  // joined it.
  let unshown: RosterUnshown | null = enabled ? null : 'off';
  let rows: CohortLearnerProgress[] = [];
  let inClass: number | null = null;
  if (enabled) {
    const [result, counts] = await Promise.all([
      readOrNull('the people in the class', () => fetchCohortProgress(supabase, cohortId)),
      readOrNull('how many are in the class', () => fetchCohortMemberCounts(supabase, [cohortId])),
    ]);
    if (result === null) unshown = 'unread';
    else if (!result.ok) {
      console.error(`teach class roster: the people in the class were refused: ${result.said}`);
      unshown = rosterUnshownOf(result.status);
    } else rows = sortForAttention(result.rows);
    inClass = counts?.[cohortId]?.active ?? null;
  }

  const now = new Date();
  const summary = summariseCohort(rows, now);
  const mayNeedAWord = summary.notEnrolled + summary.stalled + summary.notStarted;
  const missing = unshown === null ? rosterMissing(inClass, rows.length) : 0;
  const status = Object.hasOwn(ROSTER_CLASS_STATUS_KEY, cohort.status)
    ? ROSTER_CLASS_STATUS_KEY[cohort.status as keyof typeof ROSTER_CLASS_STATUS_KEY]
    : null;
  const band = (code: string) =>
    ageBandLabel(code, {
      ages: (from, to) => t('family.ages', { from: num(from), to: num(to) }),
      adult: t('family.bandAdult'),
    });
  const stats: [string, string, string][] = [
    ['in', num(summary.learners), t('tros.sIn')],
    ['finished', num(summary.finished), t('tros.pFinished')],
    ['working', num(summary.inProgress), t('tros.pWorking')],
    ['nudge', num(mayNeedAWord), t('tros.sNudge')],
    ['average', formatPercent(shown.code, summary.averagePercent), t('tros.sAverage')],
  ];

  return (
    <div className="container section tros-page" {...frame} data-tros="page">
      {crumbs}
      <h1><bdi>{cohort.title}</bdi></h1>
      <p className="lede">{t('tros.lede')}</p>
      <ul className="tros-facts">
        {status ? <li><span className="badge neutral" data-tros-status={cohort.status}>{t(status)}</span></li> : null}
        {versionNumber !== null ? <li>{t('tcrs.version', { number: num(versionNumber) })}</li> : null}
        <li>{withMoment(t('course.cohortStarts'), 'date', cohort.startsAt, shown.code)}</li>
        <li>{cohort.endsAt ? withMoment(t('course.cohortEnds'), 'date', cohort.endsAt, shown.code) : t('cparts.classNoEnd')}</li>
      </ul>

      {unshown !== null ? (
        <div className={unshown === 'off' ? 'notice warn' : 'notice error'} role={unshown === 'off' ? 'status' : 'alert'} data-tros-unshown={unshown}>
          {t(ROSTER_UNSHOWN_KEY[unshown])}
        </div>
      ) : rows.length === 0 ? (
        missing > 0 ? (
          <div className="notice warn" role="status" data-tros="fewer">{t('tros.fewer', { count: num(missing) })}</div>
        ) : (
          <p className="empty" data-tros="none">{t('tros.none')}</p>
        )
      ) : (
        <>
          <dl className="tros-stats">
            {stats.map(([name, value, label]) => (
              <div key={name} data-tros-stat={name}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          {missing > 0 ? (
            <div className="notice warn" role="status" data-tros="fewer">{t('tros.fewer', { count: num(missing) })}</div>
          ) : null}

          <div className="tros-sheet">
            <a className="btn secondary" href={`/api/teach/courses/${courseId}/cohorts/${cohortId}/roster`} download data-tros="sheet">
              {t('tros.sheet')}
            </a>
            <p className="muted">{t('tros.sheetNote')}</p>
          </div>

          <ul className="tros-list">
            {rows.map((row) => {
              const percent = percentComplete(row);
              const { pace, days } = paceOf(row, now);
              const enrolment = row.enrolmentStatus === 'active' ? null : enrolmentKeyOf(row.enrolmentStatus);
              return (
                <li className="card tros-card" key={row.learnerProfileId} data-tros-learner={row.learnerProfileId} data-tros-pace={pace}>
                  <div className="tros-row">
                    <h2 className="tros-name"><bdi>{row.displayName}</bdi></h2>
                    <span className={pace === 'finished' ? 'badge' : 'badge neutral'}>
                      {pace === 'stalled' ? t(PACE_KEY.stalled, { count: num(days) }) : t(PACE_KEY[pace])}
                    </span>
                  </div>
                  <ul className="tros-facts">
                    {row.ageBand ? <li>{band(row.ageBand)}</li> : row.learnerType === 'adult' ? <li>{t('family.bandAdult')}</li> : null}
                    {row.joinedAt ? <li>{withMoment(t('tros.joined'), 'date', row.joinedAt, shown.code)}</li> : null}
                    {enrolment ? <li>{t('tros.enrolment', { status: t(enrolment) })}</li> : null}
                  </ul>
                  {!row.enrolmentId ? (
                    <p>{t('tros.notInVersion')}</p>
                  ) : row.lessonsInVersion <= 0 ? (
                    <p>{t('tros.noLessons')}</p>
                  ) : (
                    <>
                      <p>
                        {t('learn.lessonsDone', {
                          done: num(Math.min(row.lessonsCompleted, row.lessonsInVersion)),
                          total: num(row.lessonsInVersion),
                          percent: num(percent),
                        })}
                      </p>
                      <div className="progress" aria-hidden="true">
                        <span style={{ width: `${percent}%` }} />
                      </div>
                    </>
                  )}
                  {row.lessonsInProgress > 0 ? <p className="muted">{t('tros.open', { count: num(row.lessonsInProgress) })}</p> : null}
                  <p className="muted">
                    {row.lastSeenAt ? withMoment(t('tros.seen'), 'date', row.lastSeenAt, shown.code) : t('tros.neverSeen')}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="notice">{t('tros.what')}</div>
          <p className="muted tros-copy">{t('tros.copy')}</p>
        </>
      )}

      {foot}
    </div>
  );
}
