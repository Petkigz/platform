import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { isFlagEnabled } from '@/lib/flags';
import { fill, formatDateTime, formatNumber, languageShownFor, LOCALE_COOKIE, chooseLocale, translator } from '@/lib/i18n';
import { liveWords } from '@/lib/live-words';
import { teachLiveWords } from '@/lib/teach-live-words';
import { CancelClass } from './cancel-class';
import { RecordingForm } from './recording';
import { ScheduleForm } from './schedule-form';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const LIVE_STATUSES = ['scheduled', 'live', 'ended', 'cancelled'] as const;

/** The language this page is written in for this reader, and whether it is the one they chose. */
async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'tliv') };
}

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('live.heading') };
}

/** A read that failed is null; its database sentence stays in the server log. */
async function readOrNull<T>(what: string, read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    console.error(`teach live: ${what} could not be read: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

type CourseRow = { id: string; title: string; slug: string; created_by: string };
type LiveSessionRow = {
  id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  scheduled_zone: string;
  status: (typeof LIVE_STATUSES)[number];
  cancelled_reason: string | null;
  room_slug: string;
};
type ProfileZone = { timezone: string | null };
type Receipt = { sessionId: string; notified: number; people: number; capped: boolean };

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function courseOf(value: unknown): CourseRow | null {
  const row = object(value);
  if (!row || typeof row.id !== 'string' || !UUID.test(row.id)) return null;
  if (typeof row.title !== 'string' || typeof row.slug !== 'string' || typeof row.created_by !== 'string') return null;
  return { id: row.id, title: row.title, slug: row.slug, created_by: row.created_by };
}

function validZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone }).format(0);
    return true;
  } catch {
    return false;
  }
}

function sessionOf(value: unknown): LiveSessionRow | null {
  const row = object(value);
  if (!row || typeof row.id !== 'string' || !UUID.test(row.id)) return null;
  if (typeof row.title !== 'string' || typeof row.starts_at !== 'string' || typeof row.ends_at !== 'string') return null;
  const starts = new Date(row.starts_at).getTime();
  const ends = new Date(row.ends_at).getTime();
  if (!Number.isFinite(starts) || !Number.isFinite(ends) || ends <= starts) return null;
  if (typeof row.scheduled_zone !== 'string' || !validZone(row.scheduled_zone)) return null;
  if (typeof row.status !== 'string' || !LIVE_STATUSES.includes(row.status as (typeof LIVE_STATUSES)[number])) return null;
  if (typeof row.room_slug !== 'string' || !/^[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/u.test(row.room_slug)) return null;
  if (row.description !== null && typeof row.description !== 'string') return null;
  if (row.cancelled_reason !== null && typeof row.cancelled_reason !== 'string') return null;
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    starts_at: row.starts_at,
    ends_at: row.ends_at,
    scheduled_zone: row.scheduled_zone,
    status: row.status as LiveSessionRow['status'],
    cancelled_reason: row.cancelled_reason,
    room_slug: row.room_slug,
  };
}

function validRoomBase(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password && !url.search && !url.hash;
  } catch {
    return false;
  }
}

/** A cancellation receipt is shown only when it belongs to a class now marked cancelled. */
function readReceipt(
  query: Record<string, string | string[] | undefined>,
  sessions: readonly LiveSessionRow[] | null,
): Receipt | null {
  const single = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
  const sessionId = single(query.cancelled);
  if (!sessionId || !UUID.test(sessionId) || !sessions?.some((session) => session.id === sessionId && session.status === 'cancelled')) return null;
  const rawNotified = single(query.notified) ?? '';
  const rawPeople = single(query.people) ?? '';
  if (!/^(?:0|[1-9]\d*)$/u.test(rawNotified) || !/^(?:0|[1-9]\d*)$/u.test(rawPeople)) return null;
  const notified = Number(rawNotified);
  const people = Number(rawPeople);
  if (!Number.isSafeInteger(notified) || !Number.isSafeInteger(people) || notified > Math.min(people, 200)) return null;
  const capped = single(query.capped);
  if ((capped !== '0' && capped !== '1') || (capped === '1') !== (people > 200)) return null;
  return { sessionId, notified, people, capped: capped === '1' };
}

/**
 * A course's live classes for the teacher. The database remains the authority
 * for who may schedule, cancel, read an audience, or change a recording.
 * Every sentence is written in the language this page declares; a refusal is
 * a name which the page translates, never the database's English sentence.
 */
export default async function TeachLivePage({
  params,
  searchParams,
}: {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!isSupabaseConfigured()) redirect('/');
  const { courseId } = await params;
  if (!UUID.test(courseId)) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/teach/${courseId}/live`)}`);

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const number = (value: number) => formatNumber(locale, value);
  const words = teachLiveWords(t, number);
  const dates = liveWords(locale);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};
  const query = await searchParams;

  const found = await supabase
    .from('courses')
    .select('id,title,slug,created_by')
    .eq('id', courseId)
    .is('deleted_at', null)
    .maybeSingle()
    .then(
      (result) => result,
      (error: unknown) => ({ data: null, error: { code: '', message: error instanceof Error ? error.message : String(error) } }),
    );
  if (!found.error && !found.data) notFound();
  if (found.error?.code === '22P02') notFound();

  const course = found.error ? null : courseOf(found.data);
  if (!course) {
    console.error(`teach live: the course could not be read: ${found.error?.message ?? 'the answer had an unexpected shape'}`);
    return (
      <div className="container section tliv-page" {...frame} data-tliv="unread-course">
        <p className="eyebrow"><Link href="/teach">{words.eyebrow}</Link></p>
        <div className="notice warn" role="alert">{words.unread}</div>
        <p className="tliv-foot"><Link href="/teach">{words.back}</Link></p>
      </div>
    );
  }

  const [sessionsRead, zoneRead, recordingRead, liveOnRead, roomBaseRead] = await Promise.all([
    readOrNull('the classes', async () => {
      const { data, error } = await supabase
        .from('live_sessions')
        .select('id,title,description,starts_at,ends_at,scheduled_zone,status,cancelled_reason,room_slug')
        .eq('course_id', course.id)
        .order('starts_at', { ascending: false })
        .limit(40);
      if (error) throw new Error(error.message);
      if (!Array.isArray(data)) throw new Error('the class list was not a list');
      const rows = data.map(sessionOf);
      if (rows.some((row) => row === null)) throw new Error('a class had fields this page does not read');
      return rows as LiveSessionRow[];
    }),
    readOrNull('the teacher time zone', async () => {
      const { data, error } = await supabase.from('user_profiles').select('timezone').eq('user_id', user.id).maybeSingle();
      if (error) throw new Error(error.message);
      const row = object(data);
      if (data === null) return { timezone: null };
      if (!row || (row.timezone !== null && typeof row.timezone !== 'string')) throw new Error('the time zone had an unexpected shape');
      return { timezone: row.timezone as string | null };
    }),
    readOrNull('which classes have a recording', async () => {
      const { data, error } = await supabase.rpc('teacher_live_recordings', { p_course_id: course.id });
      if (error) throw new Error(error.message);
      if (!Array.isArray(data) || data.some((row) => !object(row) || typeof object(row)?.session_id !== 'string' || !UUID.test(String(object(row)?.session_id)))) {
        throw new Error('the recording list had an unexpected shape');
      }
      return new Set((data as { session_id: string }[]).map((row) => row.session_id));
    }),
    readOrNull('whether live classes are on', () => isFlagEnabled(supabase, 'delivery.live_classes')),
    readOrNull('the room host', async () => {
      const { data, error } = await supabase.rpc('setting_text', {
        p_key: 'delivery.live_room_base',
        p_default: '',
      });
      if (error) throw new Error(error.message);
      return typeof data === 'string' ? data.trim() : '';
    }),
  ]);

  const sessions = sessionsRead;
  const recordings = recordingRead;
  const zone = zoneRead?.timezone;
  const defaultZone = zone && validZone(zone) ? zone : 'UTC';
  const zoneNeedsReview = zoneRead === null || (zone !== null && zone !== undefined && !validZone(zone));
  const roomNeedsSetup = liveOnRead === false || (roomBaseRead !== null && !validRoomBase(roomBaseRead));
  const receipt = readReceipt(query, sessions);
  const now = Date.now();
  const upcoming = (sessions ?? []).filter(
    (session) => session.status !== 'ended' && session.status !== 'cancelled' && new Date(session.ends_at).getTime() > now,
  );
  const past = (sessions ?? []).filter((session) => !upcoming.includes(session));

  const when = (session: LiveSessionRow) => (
    <time dateTime={session.starts_at}>
      {formatDateTime(locale, session.starts_at, session.scheduled_zone)}{' '}
      <bdi dir="ltr">({session.scheduled_zone})</bdi>
    </time>
  );
  const duration = (session: LiveSessionRow) => dates.length(session.starts_at, session.ends_at);
  const cancellationReason = (reason: string | null) => {
    if (!reason) return null;
    const phrase = t('live.cancelledWhy');
    const marker = '{reason}';
    const at = phrase.indexOf(marker);
    return at < 0 ? <bdi dir="auto">{reason}</bdi> : <>{phrase.slice(0, at)}<bdi dir="auto">{reason}</bdi>{phrase.slice(at + marker.length)}</>;
  };

  return (
    <div className="container section tliv-page" {...frame} data-tliv="page">
      <p className="eyebrow">
        <Link href={`/teach/${courseId}`}>{words.eyebrow} · <bdi dir="auto">{course.title}</bdi></Link>
      </p>
      <h1>{words.heading}</h1>
      <p className="lede">{words.lede}</p>

      {zoneNeedsReview && <p className="notice warn" role="status" data-tliv-zone-unread>{words.zoneUnread}</p>}
      {(liveOnRead === null || roomBaseRead === null) && (
        <p className="notice warn" role="status" data-tliv-settings-unread>{words.settingsUnread}</p>
      )}
      {roomNeedsSetup && <p className="notice warn" role="status" data-tliv-setup>{words.setupNote}</p>}
      {receipt && (
        <div className="notice warn tliv-receipt" role="status" data-tliv-receipt>
          <p>{words.cancelled}</p>
          <p>{fill(words.cancelReceipt, { notified: number(receipt.notified), people: number(receipt.people) })}</p>
          {receipt.capped && <p>{fill(words.cancelLimit, { cap: number(200) })}</p>}
        </div>
      )}

      <section className="card tliv-section" data-tliv-schedule>
        <h2>{words.scheduleHeading}</h2>
        <ScheduleForm courseId={course.id} defaultZone={defaultZone} words={words.schedule} />
      </section>

      {recordings === null && <p className="notice warn" role="status" data-tliv-recordings-unread>{words.recordingsUnread}</p>}

      <section className="card tliv-section" data-tliv-upcoming>
        <h2>{words.upcoming}</h2>
        {sessions === null ? (
          <p className="notice warn" role="alert" data-tliv-sessions-unread>{words.unread}</p>
        ) : upcoming.length === 0 ? (
          <p className="empty">{words.noneUpcoming}</p>
        ) : (
          <ul className="tliv-list">
            {upcoming.map((session) => (
              <li key={session.id} className="tliv-item" data-tliv-session={session.id} data-tliv-status={session.status}>
                <div className="tliv-item-main">
                  <div className="tliv-heading-row">
                    <h3><bdi dir="auto">{session.title}</bdi></h3>
                    <span className="badge neutral tliv-status" data-tliv-state={session.status}>{words.status[session.status]}</span>
                  </div>
                  <p className="muted tliv-facts">{when(session)}<span aria-hidden="true"> · </span>{duration(session)}</p>
                  {session.description && <p className="tliv-written" dir="auto">{session.description}</p>}
                </div>
                <div className="tliv-actions">
                  <Link className="btn ghost tiny" href={`/live/${session.id}?as=${course.id}`} data-tliv-act="roster">
                    {words.roster}
                  </Link>
                  <CancelClass courseId={course.id} sessionId={session.id} locale={locale} words={words.cancel} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {past.length > 0 && (
        <section className="card tliv-section" data-tliv-past>
          <h2>{words.past}</h2>
          <ul className="tliv-list">
            {past.map((session) => (
              <li key={session.id} className="tliv-item" data-tliv-session={session.id} data-tliv-status={session.status}>
                <div className="tliv-item-main">
                  <div className="tliv-heading-row">
                    <h3><bdi dir="auto">{session.title}</bdi></h3>
                    <span className="badge neutral tliv-status" data-tliv-state={session.status}>{words.status[session.status]}</span>
                  </div>
                  <p className="muted tliv-facts">
                    {when(session)}<span aria-hidden="true"> · </span>{duration(session)}
                    {session.status === 'cancelled' && session.cancelled_reason && (
                      <span className="tliv-cancelled"> · {cancellationReason(session.cancelled_reason)}</span>
                    )}
                  </p>
                  {session.description && <p className="tliv-written" dir="auto">{session.description}</p>}
                  {recordings?.has(session.id) && <span className="badge neutral tliv-recording-badge">{words.recording.available}</span>}
                </div>
                <div className="tliv-actions">
                  <Link className="btn ghost tiny" href={`/live/${session.id}?as=${course.id}`} data-tliv-act="roster">
                    {words.roster}
                  </Link>
                  {session.status !== 'cancelled' && recordings && (
                    <RecordingForm sessionId={session.id} hasRecording={recordings.has(session.id)} locale={locale} words={words.recording} />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="tliv-foot"><Link href={`/teach/${courseId}`}>{words.back}</Link></p>
    </div>
  );
}
