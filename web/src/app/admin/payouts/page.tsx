import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { LOCALE_COOKIE, chooseLocale, formatDay, formatNumber, languageShownFor, translator } from '@/lib/i18n';
import {
  DESK_LISTED,
  DESK_STATE_KEY,
  compareMinor,
  deskWords,
  isWaiting,
  readDesk,
  readOwed,
  standingOf,
} from '@/lib/payout-desk';
import { Ending } from '@/app/_shared/ending';
import { Amount, amountText } from '@/app/teach/money';
import { DeskSaid, HoldForm, PayoutActions, PayoutDesk } from './payout-desk';

export const dynamic = 'force-dynamic';

/** The language this page is written in for this reader, and whether that is the one they chose. */
async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'apay') };
}

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('apay.title') };
}

/** A read that failed is `null`, with the database's sentence left in the log. */
async function readOrNull<T>(what: string, read: () => PromiseLike<{ data: unknown; error: { message: string } | null }>, shape: (raw: unknown) => T | null): Promise<T | null> {
  try {
    const { data, error } = await read();
    if (error) {
      console.error(`payout desk: ${what} could not be read: ${error.message}`);
      return null;
    }
    const value = shape(data);
    if (value === null) console.error(`payout desk: ${what} was answered in a shape this page does not read`);
    return value;
  } catch (error) {
    console.error(`payout desk: ${what} could not be read: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

const some = (minor: string) => compareMinor(minor, '0') > 0;

/**
 * Finance's payout desk: what teachers have asked to be paid, what the
 * ledger owes them today, and the one number that decides when a teacher may
 * ask.
 *
 * The page states what is missing rather than implying a working rail:
 * payouts are recorded here, not sent. Recording one is the only thing that
 * marks an earning paid, so it demands who sent the money and a reference.
 *
 * **In the reader's language** since 2026-11-30 (`messages/apay.ts`). Every
 * amount and every day ends its line; a teacher's name, where the money
 * should go, who sent it and what finance wrote are somebody's own words and
 * are shown as written, each in its own direction.
 *
 * **Each of the two reads stands on its own.** Until then the queue failing
 * threw, and finance got the page that says the site broke; and what is owed
 * failing was drawn as "Nothing is owed to any teacher", which is a figure,
 * and a wrong one. Either one unread is now said to be unread, with no
 * figure, and the other is still drawn.
 *
 * **What recording a payment records is said before it is recorded.** The
 * database pays what the ledger owes that day, not what was asked for. The
 * page said so when that was less; when it was more (earnings that left the
 * hold since) it said nothing, and when it was nought it offered a button
 * that could only be refused, with a notice telling finance to cancel a
 * request this page had no way to cancel. It now says less, more or nothing,
 * offers no payment of nothing, and can cancel.
 */
export default async function AdminPayoutsPage() {
  if (!isSupabaseConfigured()) redirect('/');

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in?next=/admin/payouts');

  const [{ data: finance }, { data: platform }] = await Promise.all([
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'finance_admin' }),
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'platform_admin' }),
  ]);
  if (finance !== true && platform !== true) redirect('/admin');

  const [desk, owed] = await Promise.all([
    readOrNull('the queue', () => supabase.rpc('instructor_payout_queue', { p_limit: DESK_LISTED }), readDesk),
    readOrNull('what is owed', () => supabase.rpc('platform_teacher_liability'), readOwed),
  ]);

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};
  const n = (value: number) => formatNumber(shown.code, value);
  const unread = t('apay.amountUnread');
  const words = deskWords(shown.code, t, n);

  const waiting = (desk?.rows ?? []).filter((r) => isWaiting(r.state));
  const finished = (desk?.rows ?? []).filter((r) => !isWaiting(r.state));
  // Both reads say the hold; either will do, and with neither no figure is guessed.
  const holdDays = desk?.holdDays ?? owed?.holdDays ?? null;
  const asOf = formatDay(shown.code, owed?.asOf);

  return (
    <div className="container section pcon-page tmon-page" {...frame} data-apay="desk">
      <p className="eyebrow"><Link href="/admin">{t('apay.eyebrow')}</Link></p>
      <h1>{t('apay.title')}</h1>
      <p className="lede">{t('apay.lede')}</p>

      {desk?.payoutsEnabled === false && (
        <div className="notice warn" data-apay-state="off">
          <p><strong>{t('apay.offLead')}</strong></p>
          <p>{t('apay.offBody')}</p>
        </div>
      )}

      {(desk !== null || holdDays !== null) && (
        <ul className="muted tmon-facts" data-apay-figures>
          {desk !== null && <li data-apay-waiting={waiting.length}>{t('apay.waiting', { count: n(waiting.length) })}</li>}
          {holdDays !== null && <li data-apay-hold={holdDays}>{t('apay.hold', { count: n(holdDays) })}</li>}
          {/* The newest are asked for: past this many, an older request that is still waiting is not on the page. */}
          {desk !== null && desk.rows.length >= DESK_LISTED && <li data-apay-latest>{t('apay.latest', { count: n(desk.rows.length) })}</li>}
        </ul>
      )}

      <PayoutDesk>
        <h2 className="tmon-head">{t('apay.owedTitle')}</h2>
        <p className="muted pcon-small tmon-note">{t('apay.owedLede')}</p>
        {owed === null ? (
          <div className="notice error" role="alert" data-apay-state="owed-unread">{t('apay.owedUnread')}</div>
        ) : owed.totals.length === 0 ? (
          <p className="muted" data-apay-owed="0">{t('apay.owedNone')}</p>
        ) : (
          <>
            <div className="pcon-desk" data-apay-owed={owed.totals.length}>
              {owed.totals.map((c) => (
                <section className="card pcon-panel" key={c.currency} data-apay-total={c.currency}>
                  <h3 className="tmon-code"><bdi dir="ltr">{c.currency}</bdi></h3>
                  <p className="tmon-figure"><Amount words={t('apay.owed')} minor={c.owedMinor} currency={c.currency} unread={unread} /></p>
                  <ul className="muted tmon-facts">
                    <li><Amount words={t('apay.owedNow')} minor={c.payableNowMinor} currency={c.currency} unread={unread} /></li>
                    {some(c.inHoldMinor) && <li><Amount words={t('apay.owedHeld')} minor={c.inHoldMinor} currency={c.currency} unread={unread} /></li>}
                    <li>{t('apay.owedTeachers', { count: n(c.teachers) })}</li>
                    {c.openRequests > 0 && (
                      <>
                        <li><Amount words={t('apay.owedAsked')} minor={c.requestedMinor} currency={c.currency} unread={unread} /></li>
                        <li>{t('apay.waiting', { count: n(c.openRequests) })}</li>
                      </>
                    )}
                    {some(c.paidMinor) && <li><Amount words={t('apay.owedPaid')} minor={c.paidMinor} currency={c.currency} unread={unread} /></li>}
                    {some(c.reversedMinor) && <li><Amount words={t('apay.owedReversed')} minor={c.reversedMinor} currency={c.currency} unread={unread} /></li>}
                  </ul>
                </section>
              ))}
            </div>
            {owed.converted ? (
              <div className="tmon-note" data-apay-converted={owed.converted.currency}>
                <p className="tmon-figure"><Amount words={t('apay.total')} minor={owed.converted.amountMinor} currency={owed.converted.currency} unread={unread} /></p>
                {asOf ? <p className="muted pcon-small"><Ending words={t('apay.totalAsOf')} gap="day" value={asOf} /></p> : null}
              </div>
            ) : owed.unconverted.length > 0 ? (
              <div className="muted pcon-small tmon-note" data-apay-unconverted={owed.unconverted.length}>
                <p>{t('apay.totalNone')}</p>
                <p><Ending words={t('apay.totalMissing')} gap="codes" value={owed.unconverted.join(', ')} ltr /></p>
                <p><Link href="/admin/exchange-rates">{t('apay.totalRate')}</Link></p>
              </div>
            ) : null}
          </>
        )}

        <h2 className="tmon-head">{t('apay.waitTitle')}</h2>
        <DeskSaid words={words} />
        {desk === null ? (
          <div className="notice error" role="alert" data-apay-state="queue-unread">{t('apay.queueUnread')}</div>
        ) : waiting.length === 0 ? (
          <p className="muted" data-apay-list="0">{t('apay.waitNone')}</p>
        ) : (
          <ul className="pcon-rows tmon-rows" data-apay-list={waiting.length}>
            {waiting.map((r) => {
              const asked = formatDay(shown.code, r.requestedAt);
              const standing = standingOf(r);
              // What recording it as paid would record, written out; nothing when there is nothing to record or no way to say it.
              const today = r.owedNowMinor !== null && standing !== 'nothing' ? amountText(r.owedNowMinor, r.currency) : null;
              return (
                <li key={r.id} data-apay-request={r.state} data-apay-standing={standing}>
                  <p className="panel-facts">
                    {r.teacherName ? <strong dir="auto">{r.teacherName}</strong> : <strong>{t('apay.noName')}</strong>}
                    <span className="badge neutral">{t(DESK_STATE_KEY[r.state])}</span>
                  </p>
                  <ul className="muted tmon-facts">
                    <li><Amount words={t('apay.asked')} minor={r.amountMinor} currency={r.currency} unread={unread} /></li>
                    {asked ? <li><Ending words={t('apay.askedOn')} gap="day" value={asked} /></li> : null}
                    <li data-apay-today>
                      {r.owedNowMinor !== null
                        ? <Amount words={t('apay.owesToday')} minor={r.owedNowMinor} currency={r.currency} unread={unread} />
                        : <Ending words={t('apay.owesToday')} gap="amount" value={unread} />}
                    </li>
                    <li>{r.destination ? <Ending words={t('apay.sendTo')} gap="destination" value={r.destination} /> : t('apay.noDestination')}</li>
                  </ul>
                  {standing === 'less' && <p className="notice warn" data-apay-notice="less">{t('apay.less')}</p>}
                  {standing === 'more' && <p className="notice warn" data-apay-notice="more">{t('apay.more')}</p>}
                  {standing === 'nothing' && <p className="notice warn" data-apay-notice="nothing">{t('apay.zero')}</p>}
                  <PayoutActions
                    payoutId={r.id}
                    who={r.teacherName ?? t('apay.noName')}
                    currency={r.currency}
                    today={today}
                    canCancel={r.state === 'scheduled'}
                    words={words}
                  />
                </li>
              );
            })}
          </ul>
        )}

        {desk !== null && (
          <>
            <h2 className="tmon-head">{t('apay.closedTitle')}</h2>
            {finished.length === 0 ? (
              <p className="muted" data-apay-finished="0">{t('apay.closedNone')}</p>
            ) : (
              <>
                <ul className="pcon-rows tmon-rows" data-apay-finished={finished.length}>
                  {finished.map((r) => {
                    const amount = amountText(r.amountMinor, r.currency);
                    const asked = formatDay(shown.code, r.requestedAt);
                    const paidOn = formatDay(shown.code, r.completedAt);
                    const cancelledOn = formatDay(shown.code, r.cancelledAt);
                    return (
                      <li key={r.id} data-apay-request={r.state}>
                        <p className="panel-facts">
                          {r.teacherName ? <strong dir="auto">{r.teacherName}</strong> : <strong>{t('apay.noName')}</strong>}
                          <strong>{amount ? <bdi dir="ltr">{amount}</bdi> : unread}</strong>
                          <span className={`badge ${r.state === 'completed' ? 'ok' : r.state === 'failed' ? 'warn' : 'neutral'}`}>{t(DESK_STATE_KEY[r.state])}</span>
                        </p>
                        <ul className="muted tmon-facts">
                          {asked ? <li><Ending words={t('apay.askedOn')} gap="day" value={asked} /></li> : null}
                          {r.destination && <li><Ending words={t('apay.sendTo')} gap="destination" value={r.destination} /></li>}
                          {r.provider && <li><Ending words={t('apay.sentBy')} gap="provider" value={r.provider} /></li>}
                          {r.providerReference && <li><Ending words={t('apay.underReference')} gap="reference" value={r.providerReference} ltr /></li>}
                          {r.state === 'completed' && paidOn ? <li><Ending words={t('apay.paidOn')} gap="day" value={paidOn} /></li> : null}
                          {r.state === 'cancelled' && cancelledOn ? <li><Ending words={t('apay.cancelledOn')} gap="day" value={cancelledOn} /></li> : null}
                          {r.failureReason && <li data-apay-why><Ending words={t('apay.why')} gap="reason" value={r.failureReason} /></li>}
                        </ul>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </>
        )}
      </PayoutDesk>

      <HoldForm days={holdDays} words={words} />

      <p className="pcon-foot">
        <Link href="/admin/money-report">{t('apay.toReport')}</Link>
      </p>
      <p><Link href="/admin/refunds">{t('apay.toRefunds')}</Link></p>
      <p><Link href="/admin">{t('apay.back')}</Link></p>
    </div>
  );
}
