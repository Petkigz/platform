import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { LOCALE_COOKIE, chooseLocale, formatDay, formatNumber, formatPercent, languageShownFor, translator } from '@/lib/i18n';
import { EARNINGS_LISTED, EARNING_STATE_KEY, readEarnings } from '@/lib/teacher-money';
import { Ending } from '@/app/_shared/ending';
import { Amount } from '../money';

export const dynamic = 'force-dynamic';

/** The language this page is written in for this reader, and whether that is the one they chose. */
async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'tmon') };
}

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('tmon.earnTitle') };
}

/** An amount that is more than nothing, asked of the digits and never of a `Number`. */
const positive = (minor: string) => /[1-9]/u.test(minor);

/**
 * What a teacher has earned.
 *
 * The revenue split has been recorded per sale since the accrual writer was
 * built and nothing showed the person it belongs to. This page is the
 * statement: per currency, the entries behind it, and the plain fact that
 * payouts are not switched on.
 *
 * It deliberately does not say "balance". A balance is a number somebody can
 * withdraw; `teaching.payouts` ships off, there is no provider and no
 * destination, and a figure presented as a balance would be the most damaging
 * lie this product could tell.
 *
 * **In the reader's language** since 2026-11-30 (`messages/tmon.ts`). Every
 * amount ends its line, as a currency code and a number read left to right;
 * a count and a rate are in the reader's digits; a course's title is its
 * author's and is shown as written. **A statement that could not be read is
 * said to be unread**: until then the read threw, and the teacher got the
 * page that says the site broke. The rate was printed as 50% when nothing had
 * said what it was; it is now printed only when the database said it. And
 * the list is said to be the latest fifty when it is: the totals count every
 * sale and the list under them stopped at fifty without saying so.
 *
 * Nobody is sent away for not being a teacher: the statement is of what was
 * earned, and somebody who has stopped teaching is still owed it. A reader
 * who does not teach and has earned nothing is told how teaching starts.
 */
export default async function EarningsPage() {
  if (!isSupabaseConfigured()) redirect('/');

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in?next=/teach/earnings');

  const [answer, { data: instructor }, { data: owner }] = await Promise.all([
    supabase.rpc('my_earnings', { p_limit: EARNINGS_LISTED }).then((r) => r, () => ({ data: null, error: { message: 'the request could not be made' } })),
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'instructor' }),
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'platform_admin' }),
  ]);
  if (answer.error) console.error(`teacher earnings: the statement could not be read: ${answer.error.message}`);
  const statement = answer.error ? null : readEarnings(answer.data);
  if (!answer.error && statement === null) console.error('teacher earnings: the statement was answered in a shape this page does not read');

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};
  const n = (value: number) => formatNumber(shown.code, value);
  const unread = t('tmon.amountUnread');
  // Only an answer of "no" to both is "does not teach here": an answer that could not be read is not.
  const teaches = instructor !== false || owner !== false;

  if (statement !== null && statement.totals.length === 0 && !teaches) {
    return (
      <div className="container section pcon-page tmon-page" {...frame} data-tmon="not-teacher">
        <p className="eyebrow">{t('tmon.eyebrow')}</p>
        <h1>{t('tmon.earnTitle')}</h1>
        <p className="notice warn">{t('tmon.notTeacher')}</p>
        <p className="pcon-foot"><Link href="/teach/apply" className="btn">{t('tmon.apply')}</Link></p>
      </div>
    );
  }

  return (
    <div className="container section pcon-page tmon-page" {...frame} data-tmon="earnings">
      <p className="eyebrow"><Link href="/teach">{t('tmon.eyebrow')}</Link></p>
      <h1>{t('tmon.earnTitle')}</h1>
      <p className="lede">{t('tmon.earnLede')}</p>
      {statement !== null && statement.sharePercent !== null && (
        <p className="muted" data-tmon-rate>
          <Ending words={t('tmon.earnRate')} gap="percent" value={formatPercent(shown.code, statement.sharePercent)} />
        </p>
      )}

      {statement === null ? (
        <div className="notice error" role="alert" data-tmon-state="unread">{t('tmon.earnUnread')}</div>
      ) : (
        <>
          {statement.payoutsEnabled === false && (
            <div className="notice warn" data-tmon-state="off">
              <p><strong>{t('tmon.earnOffLead')}</strong></p>
              <p>{t('tmon.earnOffBody')}</p>
            </div>
          )}

          {statement.totals.length === 0 ? (
            <p className="muted" data-tmon-state="none">{t('tmon.earnNone')}</p>
          ) : (
            <>
              <div className="pcon-desk">
                {statement.totals.map((total) => (
                  <section className="card pcon-panel" key={total.currency} data-tmon-total={total.currency}>
                    <h2 className="tmon-code"><bdi dir="ltr">{total.currency}</bdi></h2>
                    <p className="tmon-figure"><Amount words={t('tmon.earnOwed')} minor={total.owedMinor} currency={total.currency} unread={unread} /></p>
                    <ul className="muted tmon-facts">
                      <li>{t('tmon.earnSales', { count: n(total.entries) })}</li>
                      <li><Amount words={t('tmon.earnGross')} minor={total.grossMinor} currency={total.currency} unread={unread} /></li>
                      {positive(total.reversedMinor) && (
                        <li><Amount words={t('tmon.earnReversed')} minor={total.reversedMinor} currency={total.currency} unread={unread} /></li>
                      )}
                      {positive(total.paidMinor) && (
                        <li><Amount words={t('tmon.earnPaid')} minor={total.paidMinor} currency={total.currency} unread={unread} /></li>
                      )}
                    </ul>
                  </section>
                ))}
              </div>
              <p className="muted pcon-small tmon-note">{t('tmon.earnNoSum')}</p>

              <h2 className="tmon-head">{t('tmon.earnBehind')}</h2>
              {statement.entries.length >= EARNINGS_LISTED && (
                <p className="muted" data-tmon-latest>{t('tmon.latest', { count: n(statement.entries.length) })}</p>
              )}
              <ul className="pcon-rows tmon-rows" data-tmon-entries={statement.entries.length}>
                {statement.entries.map((entry) => {
                  const day = formatDay(shown.code, entry.accruedAt);
                  return (
                    <li key={entry.id} data-tmon-entry={entry.state}>
                      <p><strong dir="auto">{entry.courseTitle ?? t('tmon.earnASale')}</strong></p>
                      <p className="muted panel-facts">
                        {day ? <span>{day}</span> : null}
                        <span><Amount words={t('tmon.earnSale')} minor={entry.grossMinor} currency={entry.currency} unread={unread} /></span>
                        {entry.sharePercent !== null && (
                          <span><Ending words={t('tmon.earnShare')} gap="percent" value={formatPercent(shown.code, entry.sharePercent)} /></span>
                        )}
                      </p>
                      <p className="panel-facts">
                        <strong><Amount words={t('tmon.earnYours')} minor={entry.netMinor} currency={entry.currency} unread={unread} /></strong>
                        <span className={`badge ${entry.state === 'reversed' ? 'warn' : 'neutral'}`}>{t(EARNING_STATE_KEY[entry.state])}</span>
                      </p>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </>
      )}

      <p className="pcon-foot">
        <Link href="/teach/payouts">{t('tmon.ask')}</Link> <span className="muted">{t('tmon.earnToPayouts')}</span>
      </p>
      <p><Link href="/teach">{t('tmon.back')}</Link></p>
    </div>
  );
}
