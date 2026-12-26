import Link from 'next/link';
import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { coursePath } from '@/lib/course-address';
import { isFlagEnabled } from '@/lib/flags';
import { LOCALE_COOKIE, chooseLocale, formatDateTime, formatNumber, languageShownFor, translator } from '@/lib/i18n';
import { fetchReviewQueue, type QueueReview } from '@/lib/reviews';
import {
  QUEUE_REASON_MAX,
  QUEUE_REFUSALS,
  QUEUE_REFUSAL_KEY,
  QUEUE_SHOWN,
  starsOf,
  type QueueRefusal,
  type QueueWords,
} from '@/lib/review-queue';
import { ModerateForm } from './moderate-form';

export const dynamic = 'force-dynamic';

/** The language this page is written in for this reader, and whether that is the one they chose. */
async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'crq') };
}

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('crq.title') };
}

/** First strong isolate and pop directional isolate: a name inside a line of another direction keeps its own. */
const isolated = (text: string) => `\u2068${text}\u2069`;

/** A mark no sentence holds, to find where a gap was once the sentence is filled. */
const GAP = '\uE000';

/**
 * Reviews waiting on a person.
 *
 * Only text arrives here. A rating with no words is counted the moment it is
 * written, because there is nothing to read — so this queue is a reading queue,
 * and its length is a function of how many learners chose to explain
 * themselves, not of how many rated a course. The rating beside words that
 * wait is counted as well, from the moment it is given (the owner's decision
 * of 2026-11-29, migration `20261281170000`): what waits here is the words,
 * and withdrawing a review takes its rating out of numbers it was already
 * in. The page says so (`crq.rule`).
 *
 * There is no edit. Publishing or withdrawing are the only two decisions
 * available, because rewriting a learner's words and leaving their name on them
 * would turn their review into staff-authored content presented as an opinion.
 *
 * **In the reader's language** since 2026-11-29 (`messages/crq.ts`). What a
 * learner wrote, a learner's name and a course's title are somebody's own
 * words and are shown as written, each in its own direction. A count follows
 * a colon and is in the reader's digits; the moment a review was sent is
 * written as the reader's calendar writes it, with its zone, since this runs
 * on a server that does not know the reader's clock.
 *
 * A queue that could not be read is said to be unread; until then a failed
 * read threw, and staff were shown the page that says the site broke. A
 * setting that could not be read is not said to be off. And when more wait
 * than the page shows, it says so: until then the fifty-first was simply
 * absent, and "nothing is waiting" could never be told from "fifty more are".
 */
export default async function AdminCourseReviewsPage() {
  if (!isSupabaseConfigured()) redirect('/');

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in?next=/admin/course-reviews');

  const { data: privileged } = await supabase.rpc('is_privileged', { p_user_id: user.id });
  if (privileged !== true) redirect('/');

  const [open, read] = await Promise.all([
    isFlagEnabled(supabase, 'learning.reviews').catch(() => null),
    // One more than is shown, to know whether there are others.
    fetchReviewQueue(supabase, QUEUE_SHOWN + 1).catch((error: unknown) => {
      // The reason stays in the log: it is the database's sentence, in English.
      console.error(`admin/course-reviews: the queue could not be read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }),
  ]);

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};
  const n = (value: number) => formatNumber(shown.code, value);

  const more = read !== null && read.length > QUEUE_SHOWN;
  const queue: QueueReview[] | null = read === null ? null : read.slice(0, QUEUE_SHOWN);

  const words: QueueWords = {
    reasonLabel: t('crq.reasonLabel'),
    reasonHint: t('crq.reasonHint'),
    publish: t('crq.publish'),
    withdraw: t('crq.withdraw'),
    working: t('crq.working'),
    published: t('crq.published'),
    withdrawn: t('crq.withdrawn'),
    refusals: Object.fromEntries(
      QUEUE_REFUSALS.map((name) => [name, t(QUEUE_REFUSAL_KEY[name], name === 'long' ? { max: n(QUEUE_REASON_MAX) } : undefined)]),
    ) as Record<QueueRefusal, string>,
  };

  // The setting's name is not a word of any language: it stays in Latin letters, marked as what is typed.
  const [flagBefore, flagAfter] = t('crq.flagOff', { flag: GAP }).split(GAP);
  const course = (r: QueueReview) => {
    if (r.courseTitle === null) return <span>{t('crq.noCourse')}</span>;
    const [before, after] = t('crq.course', { title: GAP }).split(GAP);
    return (
      <span>
        {before}
        {r.courseSlug ? <Link href={coursePath(r.courseSlug)}><bdi>{r.courseTitle}</bdi></Link> : <bdi>{r.courseTitle}</bdi>}
        {after}
      </span>
    );
  };

  return (
    <div className="container section pcon-page crq-page" {...frame}>
      <p className="eyebrow"><Link href="/admin">{t('crq.eyebrow')}</Link></p>
      <h1>{t('crq.title')}</h1>
      <p className="lede">{t('crq.lede')}</p>
      <p className="lede muted">{t('crq.rule')}</p>

      {open === false && (
        <div className="notice warn" data-crq-state="off">
          {flagBefore}<code dir="ltr">learning.reviews</code>{flagAfter}
        </div>
      )}

      {queue === null ? (
        <div className="notice error" role="alert" data-crq-state="unread">{t('crq.unread')}</div>
      ) : queue.length === 0 ? (
        <p className="muted" data-crq-state="none">{t('crq.none')}</p>
      ) : (
        <>
          <p className="muted" data-crq-state={more ? 'more' : 'all'}>
            {more ? t('crq.more', { count: n(queue.length) }) : t('crq.waiting', { count: n(queue.length) })}
            {' '}
            {t('crq.order')}
          </p>
          <div className="pcon-desk">
            {queue.map((r) => (
              <section className="card pcon-panel" key={r.id} data-crq-review={r.id}>
                <p className="muted panel-facts">
                  <span>
                    <span aria-hidden="true">{starsOf(r.rating)}</span>{' '}
                    {t('crq.stars', { count: n(r.rating), max: n(5) })}
                  </span>
                  {course(r)}
                  <span>{t('crq.by', { name: isolated(r.reviewerName ?? t('crq.anon')) })}</span>
                  <span>{t('crq.when', { date: formatDateTime(shown.code, r.createdAt, 'UTC') })}</span>
                </p>
                <blockquote className="crq-words" dir="auto" aria-label={t('crq.words')}>{r.body}</blockquote>
                {r.updatedAt === null ? (
                  // Without the row's clock nothing can say the review is still what was read.
                  <div className="notice error" role="alert" data-crq-state="unread">{t('crq.unread')}</div>
                ) : (
                  <ModerateForm reviewId={r.id} read={r.updatedAt} max={QUEUE_REASON_MAX} words={words} />
                )}
              </section>
            ))}
          </div>
        </>
      )}

      <p className="muted pcon-foot">
        {t('crq.foot')}{' '}
        <Link href="/admin/reviews">{t('crq.footLink')}</Link>
      </p>
    </div>
  );
}
