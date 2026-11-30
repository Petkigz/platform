import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { LOCALE_COOKIE, chooseLocale, formatDay, formatNumber, languageShownFor, translator } from '@/lib/i18n';
import {
  PAYOUTS_LISTED,
  PAYOUT_STATE_KEY,
  moneyWords,
  readPayoutOptions,
  readPayouts,
  type PayableCurrency,
} from '@/lib/teacher-money';
import { Ending } from '@/app/_shared/ending';
import { Amount, amountText } from '../money';
import { CancelPayoutButton, PayoutRequestForm } from './payout-request-form';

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
  return { title: translator(shown.code)('tmon.payTitle') };
}

/** A read that failed is `null`, with the database's sentence left in the log. */
async function readOrNull<T>(what: string, read: () => PromiseLike<{ data: unknown; error: { message: string } | null }>, shape: (raw: unknown) => T | null): Promise<T | null> {
  try {
    const { data, error } = await read();
    if (error) {
      console.error(`teacher payouts: ${what} could not be read: ${error.message}`);
      return null;
    }
    const value = shape(data);
    if (value === null) console.error(`teacher payouts: ${what} was answered in a shape this page does not read`);
    return value;
  } catch (error) {
    console.error(`teacher payouts: ${what} could not be read: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

/**
 * Asking to be paid, and seeing what happened to every earlier request.
 *
 * The page exists before the mechanism it drives does. Payouts are off, and it
 * says so in the same place a teacher would look for a button — rather than
 * hiding the area and leaving "how do I get paid?" unanswered.
 *
 * **In the reader's language** since 2026-11-30 (`messages/tmon.ts`). Every
 * amount and every day ends its line; where the money should go and what
 * finance wrote when a payout did not go through are somebody's own words
 * and are shown as written, each in its own direction.
 *
 * **Each of the two reads stands on its own.** Until then either one failing
 * threw, and the teacher got the page that says the site broke. With what can
 * be requested unread there is no figure and no form; with the history unread
 * the form is still there.
 *
 * **Nobody is sent away for not holding the teacher's role.** Until then the
 * page stopped at "only a teacher has payouts", so somebody who had stopped
 * teaching could not ask for what they were still owed, although the
 * database would have recorded the request. A reader who does not teach and
 * has nothing recorded is told how teaching starts (the old sentence said
 * teaching was by appointment and to ask the owner; it has been by
 * application since 2026-10-26).
 *
 * The link to the finance queue is gone: a teacher who followed it was
 * turned away.
 */
export default async function TeacherPayoutsPage() {
  if (!isSupabaseConfigured()) redirect('/');

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in?next=/teach/payouts');

  const [options, payouts, { data: instructor }, { data: owner }] = await Promise.all([
    readOrNull('what can be requested', () => supabase.rpc('my_payout_options'), readPayoutOptions),
    readOrNull('the requests', () => supabase.rpc('my_payouts', { p_limit: PAYOUTS_LISTED }), readPayouts),
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'instructor' }),
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'platform_admin' }),
  ]);

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};
  const n = (value: number) => formatNumber(shown.code, value);
  const unread = t('tmon.amountUnread');
  const words = moneyWords(t, n);
  const cancelWords = { cancel: words.cancel, working: words.working, refusals: words.refusals };
  // Only an answer of "no" to both is "does not teach here": an answer that could not be read is not.
  const teaches = instructor !== false || owner !== false;

  if (!teaches && options !== null && options.currencies.length === 0 && payouts !== null && payouts.length === 0) {
    return (
      <div className="container section pcon-page tmon-page" {...frame} data-tmon="not-teacher">
        <p className="eyebrow">{t('tmon.eyebrow')}</p>
        <h1>{t('tmon.payTitle')}</h1>
        <p className="notice warn">{t('tmon.notTeacher')}</p>
        <p className="pcon-foot"><Link href="/teach/apply" className="btn">{t('tmon.apply')}</Link></p>
      </div>
    );
  }

  // What the form may offer: a currency with something out of its hold, nothing already waiting, and an amount that can be written.
  const payable: PayableCurrency[] = (options?.currencies ?? []).flatMap((c) => {
    const amount = amountText(c.eligibleMinor, c.currency);
    return c.eligibleEntries > 0 && c.open === null && amount ? [{ currency: c.currency, amount }] : [];
  });

  return (
    <div className="container section pcon-page tmon-page" {...frame} data-tmon="payouts">
      <p className="eyebrow"><Link href="/teach">{t('tmon.eyebrow')}</Link></p>
      <h1>{t('tmon.payTitle')}</h1>
      <p className="lede">{t('tmon.payLede')}</p>
      {options !== null && options.holdDays !== null && (
        <p className="muted" data-tmon-hold>{t('tmon.payHold', { count: n(options.holdDays) })}</p>
      )}

      {options === null ? (
        <div className="notice error" role="alert" data-tmon-state="options-unread">{t('tmon.payOptionsUnread')}</div>
      ) : (
        <>
          {!options.payoutsEnabled && (
            <div className="notice warn" data-tmon-state="off">
              <p><strong>{t('tmon.payOffLead')}</strong></p>
              <p>{t('tmon.payOffBody')}</p>
            </div>
          )}

          {options.currencies.length === 0 ? (
            <p className="muted" data-tmon-state="none">{t('tmon.payNone')}</p>
          ) : (
            <>
              <h2 className="tmon-head">{t('tmon.payable')}</h2>
              <div className="pcon-desk">
                {options.currencies.map((c) => {
                  const next = formatDay(shown.code, c.nextEligibleAt);
                  const asked = formatDay(shown.code, c.open?.requestedAt);
                  return (
                    <section className="card pcon-panel" key={c.currency} data-tmon-currency={c.currency}>
                      <h3 className="tmon-code"><bdi dir="ltr">{c.currency}</bdi></h3>
                      <p className="tmon-figure"><Amount words={t('tmon.payNow')} minor={c.eligibleMinor} currency={c.currency} unread={unread} /></p>
                      <ul className="muted tmon-facts">
                        <li>{t('tmon.payNowCount', { count: n(c.eligibleEntries) })}</li>
                        {c.heldEntries > 0 && (
                          <>
                            <li><Amount words={t('tmon.payHeld')} minor={c.heldMinor} currency={c.currency} unread={unread} /></li>
                            <li>{t('tmon.payHeldCount', { count: n(c.heldEntries) })}</li>
                            {next ? <li><Ending words={t('tmon.payNext')} gap="day" value={next} /></li> : null}
                          </>
                        )}
                        {c.open && (
                          <>
                            <li data-tmon-open><strong><Amount words={t('tmon.payOpen')} minor={c.open.amountMinor} currency={c.currency} unread={unread} /></strong></li>
                            {asked ? <li><Ending words={t('tmon.payAsked')} gap="day" value={asked} /></li> : null}
                          </>
                        )}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </>
          )}

          <PayoutRequestForm currencies={payable} enabled={options.payoutsEnabled} words={words} />
        </>
      )}

      <h2 className="tmon-head">{t('tmon.reqTitle')}</h2>
      {payouts === null ? (
        <div className="notice error" role="alert" data-tmon-state="requests-unread">{t('tmon.reqUnread')}</div>
      ) : payouts.length === 0 ? (
        <p className="muted" data-tmon-requests="0">{t('tmon.reqNone')}</p>
      ) : (
        <>
          {payouts.length >= PAYOUTS_LISTED && (
            <p className="muted" data-tmon-latest>{t('tmon.latest', { count: n(payouts.length) })}</p>
          )}
          <ul className="pcon-rows tmon-rows" data-tmon-requests={payouts.length}>
            {payouts.map((p) => {
              const asked = formatDay(shown.code, p.requestedAt);
              const paidOn = formatDay(shown.code, p.completedAt);
              const cancelledOn = formatDay(shown.code, p.cancelledAt);
              return (
                <li key={p.id} data-tmon-request={p.state}>
                  <p className="panel-facts">
                    <strong>{amountText(p.amountMinor, p.currency) ? <bdi dir="ltr">{amountText(p.amountMinor, p.currency)}</bdi> : unread}</strong>
                    <span className={`badge ${p.state === 'completed' ? 'ok' : p.state === 'failed' ? 'warn' : 'neutral'}`}>{t(PAYOUT_STATE_KEY[p.state])}</span>
                  </p>
                  <ul className="muted tmon-facts">
                    {asked ? <li><Ending words={t('tmon.payAsked')} gap="day" value={asked} /></li> : null}
                    {p.itemCount !== null && p.itemCount > 0 && <li>{t('tmon.reqCount', { count: n(p.itemCount) })}</li>}
                    {p.destination && <li><Ending words={t('tmon.reqTo')} gap="destination" value={p.destination} /></li>}
                    {p.providerReference && <li><Ending words={t('tmon.reqReference')} gap="reference" value={p.providerReference} ltr /></li>}
                    {p.state === 'completed' && paidOn ? <li><Ending words={t('tmon.reqPaidOn')} gap="day" value={paidOn} /></li> : null}
                    {p.state === 'cancelled' && cancelledOn ? <li><Ending words={t('tmon.reqCancelledOn')} gap="day" value={cancelledOn} /></li> : null}
                    {p.failureReason && <li data-tmon-why><Ending words={t('tmon.reqWhy')} gap="reason" value={p.failureReason} /></li>}
                  </ul>
                  {p.state === 'scheduled' && <CancelPayoutButton payoutId={p.id} words={cancelWords} />}
                </li>
              );
            })}
          </ul>
        </>
      )}

      <p className="muted pcon-foot">{t('tmon.payFoot')}</p>
      <p>
        <Link href="/teach/earnings">{t('tmon.payToEarnings')}</Link> <span className="muted">{t('tmon.payToEarningsWhat')}</span>
      </p>
      <p><Link href="/teach">{t('tmon.back')}</Link></p>
    </div>
  );
}
