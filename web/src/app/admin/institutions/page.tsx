import Link from 'next/link';
import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { LOCALE_COOKIE, chooseLocale, formatDateTime, formatNumber, languageShownFor, translator } from '@/lib/i18n';
import type { MessageKey } from '@/lib/i18n/messages/en';
import { dnsRecord, parseDirectory, type DirectoryRow } from '@/lib/institution';
import {
  CODE_MAX,
  CODE_MIN,
  FINDING_MAX,
  INSTITUTION_KINDS,
  INVOICE_MAX,
  INVOICE_MIN,
  NAME_MAX,
  NAME_MIN,
  NOTE_MAX,
  SEATS_MAX,
  SEATS_MIN,
  STAFF_OUTCOMES,
  STAFF_REASON_MAX,
  STAFF_REFUSAL_KEY,
  isInstitutionKind,
  type InstitutionKind,
  type StaffOutcome,
  type StaffWords,
} from '@/lib/institution-staff';
import { parseSeatDirectory } from '@/lib/seats';
import {
  AdminChange,
  DomainChecks,
  OpenInstitution,
  RecordOrder,
  type ChangeWords,
  type DomainWords,
  type OpenWords,
  type OrderWords,
  type WaitingClaim,
} from './institutions-desk';

export const dynamic = 'force-dynamic';

/** The language this page is written in for this reader, and whether that is the one they chose. */
async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'idir') };
}

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('idir.title') };
}

/** First strong isolate and pop directional isolate: a name inside a line of another direction keeps its own. */
const isolated = (text: string) => `\u2068${text}\u2069`;

/** A mark no sentence holds, to find where a gap was once the sentence is filled. */
const GAP = '\uE000';

const KIND_KEY: Record<InstitutionKind, MessageKey> = {
  madrasah: 'idir.kMadrasah',
  school: 'idir.kSchool',
  mosque: 'idir.kMosque',
  organisation: 'idir.kOrganisation',
};

/**
 * Institutions: open one, check a domain, change who administers it, and
 * write down what a school bought.
 *
 * Owner or governance, the pair `institution_directory()` accepts. The
 * writes are narrower than the reads: the owner may do all four, and
 * governance may decide a domain claim and read the rest. Each form is drawn
 * only for somebody the database would let use it.
 *
 * **Three things this page did not do until 2026-11-29.**
 * It never drew the form that records an order. The form was written on
 * 2026-10-29, imported here and not rendered, so no order could be recorded
 * from any page while the school's desk told schools that staff would record
 * theirs. It told governance that checking a domain was theirs and gave them
 * a list with no form. And it said an institution was "not a way to buy
 * seats" a month after seats were built.
 *
 * **In the reader's language** (`messages/idir.ts`). A name, a short name, a
 * domain, a record to look for and a course's title are shown as written,
 * each in its own direction. A count follows a colon and is in the reader's
 * digits.
 *
 * A list that could not be read is said to be unread; what was bought is
 * read separately and says so separately, and is never said to be switched
 * off because it could not be read. Nothing the database wrote is printed.
 */
export default async function AdminInstitutionsPage() {
  if (!isSupabaseConfigured()) redirect('/');

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in?next=/admin/institutions');

  const [{ data: platform }, { data: governance }] = await Promise.all([
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'platform_admin' }),
    supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'governance_admin' }),
  ]);
  if (platform !== true && governance !== true) redirect('/admin');
  const owner = platform === true;

  const [listed, bought, offered] = await Promise.all([
    supabase.rpc('institution_directory'),
    supabase.rpc('institution_seat_directory'),
    // Only what the form needs to offer a choice, and only for whoever has
    // the form. The database finds the published version itself, so a course
    // with nothing published is refused by name rather than pinned to a draft.
    owner
      ? supabase.from('courses').select('id,title').eq('status', 'active').is('deleted_at', null).order('title')
      : Promise.resolve({ data: [], error: null }),
  ]);
  // The reasons stay in the log: they are the database's sentences, in English.
  if (listed.error) console.error(`admin/institutions: the directory could not be read: ${listed.error.message}`);
  if (bought.error) console.error(`admin/institutions: the orders could not be read: ${bought.error.message}`);
  if (offered.error) console.error(`admin/institutions: the courses could not be read: ${offered.error.message}`);

  const directory = listed.error ? null : parseDirectory(listed.data);
  const seats =
    bought.error || !bought.data || typeof bought.data !== 'object' || Array.isArray(bought.data)
      ? null
      : parseSeatDirectory(bought.data);
  const courses = offered.error
    ? null
    : ((offered.data ?? []) as { id?: unknown; title?: unknown }[])
        .filter((row): row is { id: string; title: string } => typeof row.id === 'string' && typeof row.title === 'string')
        .map((row) => ({ id: row.id, title: row.title }));

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};
  const n = (value: number) => formatNumber(shown.code, value);

  const refusalVars: Partial<Record<StaffOutcome, Record<string, string>>> = {
    code: { min: n(CODE_MIN), max: n(CODE_MAX) },
    name: { min: n(NAME_MIN), max: n(NAME_MAX) },
    reason: { max: n(STAFF_REASON_MAX) },
    finding: { max: n(FINDING_MAX) },
    seats: { min: n(SEATS_MIN), max: n(SEATS_MAX) },
    invoice: { min: n(INVOICE_MIN), max: n(INVOICE_MAX) },
    // What is typed, in the figures and letters it is typed in.
    price: { example: isolated('15.50') },
    currency: { example: isolated('USD') },
    note: { max: n(NOTE_MAX) },
  };
  const words: StaffWords = {
    working: t('idir.working'),
    unsureOrder: t('idir.eUnsureOrder'),
    refusals: Object.fromEntries(
      STAFF_OUTCOMES.map((name) => [name, t(`idir.${STAFF_REFUSAL_KEY[name]}` as MessageKey, refusalVars[name])]),
    ) as Record<StaffOutcome, string>,
  };
  const openWords: OpenWords = {
    code: t('idir.code'),
    codeHint: t('idir.codeHint', { min: n(CODE_MIN), max: n(CODE_MAX) }),
    name: t('idir.name'),
    kind: t('idir.kind'),
    kinds: Object.fromEntries(INSTITUTION_KINDS.map((kind) => [kind, t(KIND_KEY[kind])])) as Record<InstitutionKind, string>,
    adminEmail: t('idir.adminEmail'),
    adminEmailHint: t('idir.adminEmailHint'),
    why: t('idir.openWhy'),
    whyHint: t('idir.whyHint'),
    open: t('idir.open'),
    opened: t('idir.opened'),
  };
  const domainWords: DomainWords = {
    none: t('idir.domNone'),
    look: t('idir.domLook'),
    finding: t('idir.finding'),
    findingHint: t('idir.findingHint'),
    verify: t('idir.verify'),
    reject: t('idir.reject'),
    verified: t('idir.verified'),
    rejected: t('idir.rejected'),
  };
  const changeWords: ChangeWords = {
    title: t('idir.chTitle'),
    body: t('idir.chBody'),
    email: t('idir.chEmail'),
    why: t('idir.chWhy'),
    whyHint: t('idir.whyHint'),
    up: t('idir.chUp'),
    down: t('idir.chDown'),
    upDone: t('idir.chUpDone'),
    downDone: t('idir.chDownDone'),
  };
  const orderWords: OrderWords = {
    institution: t('idir.seatInstitution'),
    course: t('idir.seatCourse'),
    courseHint: t('idir.seatCourseHint'),
    count: t('idir.seatCount'),
    countHint: t('idir.seatCountHint', { min: n(SEATS_MIN), max: n(SEATS_MAX) }),
    invoice: t('idir.seatInvoice'),
    invoiceHint: t('idir.seatInvoiceHint'),
    price: t('idir.seatPrice'),
    currency: t('idir.seatCurrency'),
    priceHint: t('idir.seatPriceHint'),
    note: t('idir.seatNote'),
    why: t('idir.seatWhy'),
    whyHint: t('idir.seatWhyHint'),
    record: t('idir.seatRecord'),
    recorded: t('idir.seatRecorded'),
  };

  const claims: WaitingClaim[] = (directory?.waitingDomains ?? []).map((row) => ({
    id: row.id,
    domain: row.domain,
    by: t('idir.domOf', { institution: isolated(row.institution) }),
    since: row.claimedAt ? t('idir.domSince', { date: formatDateTime(shown.code, row.claimedAt, 'UTC') }) : null,
    record: dnsRecord(row.claimToken),
  }));

  const kindOf = (row: DirectoryRow) =>
    isInstitutionKind(row.type) ? t(KIND_KEY[row.type]) : <bdi dir="ltr">{row.type}</bdi>;
  const ordersOf = (id: string) => seats?.institutions.find((row) => row.institutionId === id)?.orders ?? 0;

  // The setting's name is not a word of any language: it stays in Latin letters, marked as what is typed.
  const [flagBefore, flagAfter] = t('idir.seatOff', { flag: GAP }).split(GAP);
  const [footBefore, footAfter] = t('idir.foot', { address: GAP }).split(GAP);

  return (
    <div className="container section pcon-page idir-page" data-idir-role={owner ? 'owner' : 'governance'} {...frame}>
      <p className="eyebrow"><Link href="/admin">{t('idir.eyebrow')}</Link></p>
      <h1>{t('idir.title')}</h1>
      <p className="lede">{t('idir.lede')}</p>

      <div className="notice">
        <p><strong>{t('idir.notTitle')}</strong></p>
        <p>{t('idir.notBody')}</p>
        <p>{t('idir.sso')}</p>
      </div>

      {!owner && <p className="lede muted" data-idir-state="governance">{t('idir.ownerOnly')}</p>}

      {directory === null ? (
        <div className="notice error" role="alert" data-idir-state="unread">{t('idir.unread')}</div>
      ) : (
        <div className="pcon-desk">
          {owner && (
            <section className="card pcon-open" data-idir-card="open">
              <h2>{t('idir.openTitle')}</h2>
              <p className="muted">{t('idir.openBody')}</p>
              <OpenInstitution words={words} own={openWords} />
            </section>
          )}

          <section className="card pcon-panel" data-idir-card="domains">
            <h2>{t('idir.domTitle')}</h2>
            <p className="muted">{t('idir.domBody')}</p>
            <DomainChecks claims={claims} words={words} own={domainWords} />
          </section>

          <section className="card pcon-panel" data-idir-card="list">
            <h2>{t('idir.listTitle')}</h2>
            {directory.institutions.length === 0 ? (
              <p className="muted" data-idir-state="no-institutions">{t('idir.listNone')}</p>
            ) : (
              <ul className="pcon-rows">
                {directory.institutions.map((row) => (
                  <li key={row.id} data-idir-institution={row.id}>
                    <p>
                      <strong><bdi>{row.name}</bdi></strong>{' '}
                      <span className="badge neutral">{kindOf(row)}</span>
                      {row.status === 'suspended' && <> <span className="badge neutral">{t('idir.suspended')}</span></>}
                      {row.status === 'archived' && <> <span className="badge neutral">{t('idir.archived')}</span></>}
                    </p>
                    <p className="muted pcon-small"><bdi dir="ltr">{row.code}</bdi></p>
                    <p className="muted panel-facts">
                      <span>{t('idir.members', { count: n(row.members) })}</span>
                      <span>{t('idir.admins', { count: n(row.admins) })}</span>
                      <span>{t('idir.domains', { count: n(row.domains) })}</span>
                      <span>{t('idir.waiting', { count: n(row.waitingDomains) })}</span>
                    </p>
                    {owner && <AdminChange institutionId={row.id} words={words} own={changeWords} />}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card pcon-panel" data-idir-card="orders">
            <h2>{t('idir.seatTitle')}</h2>
            <p className="muted">{t('idir.seatBody')}</p>
            {seats === null ? (
              <div className="notice error" role="alert" data-idir-state="orders-unread">{t('idir.seatUnread')}</div>
            ) : (
              <>
                {!seats.enabled && (
                  <div className="notice warn" data-idir-state="orders-off">
                    {flagBefore}<code dir="ltr">commerce.institutions</code>{flagAfter}
                  </div>
                )}
                {owner && seats.enabled && (
                  <div className="idir-order">
                    <h3>{t('idir.seatFormTitle')}</h3>
                    {directory.institutions.length === 0 ? (
                      <p className="muted" data-idir-state="order-no-institution">{t('idir.seatNoInst')}</p>
                    ) : courses === null ? (
                      <div className="notice error" role="alert" data-idir-state="courses-unread">{t('idir.seatCoursesUnread')}</div>
                    ) : courses.length === 0 ? (
                      <p className="muted" data-idir-state="order-no-course">{t('idir.seatNoCourse')}</p>
                    ) : (
                      <RecordOrder
                        institutions={directory.institutions.map((row) => ({ id: row.id, name: row.name, orders: ordersOf(row.id) }))}
                        courses={courses}
                        words={words}
                        own={orderWords}
                        locale={shown.code}
                      />
                    )}
                  </div>
                )}
                <div className="idir-order">
                  <h3>{t('idir.seatListTitle')}</h3>
                  {seats.institutions.length === 0 ? (
                    <p className="muted" data-idir-state="no-orders">{t('idir.seatListNone')}</p>
                  ) : (
                    <ul className="pcon-rows">
                      {seats.institutions.map((row) => (
                        <li key={row.institutionId} data-idir-orders={row.institutionId}>
                          <p><strong><bdi>{row.name}</bdi></strong></p>
                          {row.code !== '' && <p className="muted pcon-small"><bdi dir="ltr">{row.code}</bdi></p>}
                          <p className="muted panel-facts">
                            <span>{t('idir.sOrders', { count: n(row.orders) })}</span>
                            <span>{t('idir.sBought', { count: n(row.seats) })}</span>
                            <span>{t('idir.sUsed', { count: n(row.claimed) })}</span>
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}

      <p className="muted pcon-foot">
        {footBefore}
        <Link href="/institution"><bdi dir="ltr">/institution</bdi></Link>
        {footAfter}
      </p>
    </div>
  );
}
