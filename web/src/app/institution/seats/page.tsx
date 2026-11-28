import Link from 'next/link';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { Say } from '@/components/say';
import { PRIVACY_CONTACT } from '@/lib/erase-outcome';
import { formatNumber, languageShownFor, translator } from '@/lib/i18n';
import { parseMySeats } from '@/lib/seats';
import { READ_FAILED, readerLanguage, seatWords } from '../reader';
import { SeatDesk } from './seats-desk';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('inst.seatsTitle') };
}

/**
 * The seats an institution bought, and the codes it hands out.
 *
 * Administrators only, decided by `my_institution_seats()` in SQL rather than by
 * this page: an ordinary member gets an empty order list and the page says so.
 * The screen is here rather than folded into `/institution` because a principal
 * needs it at the start of a term, not every day — and because a code block and a
 * monthly report do not belong on the same page.
 *
 * **Everything is in the reader's language**: what a member meets (the
 * page's name, that only administrators see what was bought, where a code is
 * used, that codes are switched off) and what an administrator works with
 * (the orders, making codes and withdrawing them). The administrator's half
 * is a part of its own (`seat.`), and were it held for a language the rest
 * of the page is written in, its block says which language it is in. It was
 * English inside a block marked as English until 2026-11-28.
 *
 * **Nothing is called a seat.** A school buys a number of codes, makes them
 * here and gives them out, so every count is a count of codes.
 *
 * **Unread is said, never drawn as "not in an institution" or "bought
 * nothing".** A reply that is an error, or that does not say whether this
 * account has joined, used to send the reader to `/institution` as though they
 * had not joined, and the database's own text was printed under the heading.
 *
 * **A member is not told "has not bought any seats".** The database gives a
 * member an empty list whatever was bought; the count is drawn for an
 * administrator only.
 */
export default async function InstitutionSeatsPage() {
  if (!isSupabaseConfigured()) redirect('/');

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in?next=/institution/seats');

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};
  // What an administrator works with is a part of its own.
  const desk = languageShownFor(locale, 'seat');
  const td = translator(desk.code);
  const deskFrame = desk.code !== shown.code ? { lang: desk.code, dir: desk.dir } : {};
  const n = (value: number) => formatNumber(desk.code, value);

  const read = await supabase.rpc('my_institution_seats').then((r) => r, () => READ_FAILED);
  const said = read.data as { joined?: unknown; isAdmin?: unknown } | null;
  const answered = !read.error && said !== null && typeof said === 'object' && typeof said.joined === 'boolean';
  // An administrator's reply without its orders is not an institution that bought nothing.
  const whole = answered && (said.isAdmin !== true || Array.isArray((said as { orders?: unknown }).orders));
  const seats = whole ? parseMySeats(said) : null;
  // A course with no title is given an English one by the parser, which staff
  // read too; here it is left empty and the desk says so in its own words.
  const titled = new Set<unknown>();
  for (const order of Array.isArray((said as { orders?: unknown } | null)?.orders) ? (said as { orders: unknown[] }).orders : []) {
    const row = order as { orderId?: unknown; courseTitle?: unknown } | null;
    if (row && typeof row.courseTitle === 'string' && row.courseTitle.trim() !== '') titled.add(row.orderId);
  }
  const orders = (seats?.orders ?? []).map((order) => (titled.has(order.orderId) ? order : { ...order, courseTitle: '' }));
  if (!seats) {
    console.error('institution: what was bought could not be read:', read.error?.message ?? 'a reply that does not say whether this account has joined, or lacks its orders');
  }

  if (seats && !seats.joined) redirect('/institution');

  return (
    <div className="page wide inst-page" {...frame}>
      <nav className="crumbs">
        <Link href="/account">{t('learn.account')}</Link>
        <span aria-hidden>›</span>
        <Link href="/institution">{t('inst.title')}</Link>
        <span aria-hidden>›</span>
        <span>{t('inst.seatsTitle')}</span>
      </nav>

      <div className="page-head">
        <h1>{t('inst.seatsTitle')}</h1>
      </div>

      {!seats ? (
        <div className="notice error" role="alert" data-seats-state="unread">
          {t('inst.seatsUnread')}
        </div>
      ) : (
        <>
          {!seats.enabled && (
            <div className="notice warn" role="status" data-seats-off>
              {t('inst.seatsOff')}
            </div>
          )}

          {!seats.isAdmin ? (
            <section className="card inst-card" data-seats-state="member">
              <h2>{t('inst.seatsMemberTitle')}</h2>
              <p className="muted">
                {t('inst.seatsMemberBody')} <Link href="/institution/claim">{t('inst.useCode')}</Link>
              </p>
            </section>
          ) : (
            <div className="inst-admin seats-admin" data-inst-admin data-seats-state="admin" {...deskFrame}>
              <p className="muted seat-what">{td('seat.what')}</p>
              {orders.length > 0 && (
                <ul className="seat-counts" data-seat-totals>
                  <li>{td('seat.tBought', { count: n(seats.totals.seats) })}</li>
                  <li>{td('seat.tUsed', { count: n(seats.totals.claimed) })}</li>
                  <li>{td('seat.tLeft', { count: n(seats.totals.unissued) })}</li>
                </ul>
              )}

              <SeatDesk orders={orders} words={seatWords(td, desk.code, orders)} />

              <section className="card seat-buy" data-seat-buy>
                <h2>{td('seat.bTitle')}</h2>
                <p className="muted">{td('seat.bBody')}</p>
                <p className="muted">
                  <Say
                    text={td('seat.bHow')}
                    parts={{
                      address: (
                        <a href={`mailto:${PRIVACY_CONTACT}`} dir="ltr">
                          {PRIVACY_CONTACT}
                        </a>
                      ),
                    }}
                  />
                </p>
              </section>
            </div>
          )}
        </>
      )}

      <p className="inst-code">
        <Link href="/institution">{t('inst.yours')}</Link>
      </p>
    </div>
  );
}
