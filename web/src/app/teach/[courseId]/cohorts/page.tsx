import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { isFlagEnabled } from '@/lib/flags';
import { fetchCohortMemberCounts, fetchCourseCohorts } from '@/lib/cohorts';
import { classEditWords, isClassStatus, joinWindowOf, joinWindowShown, type ClassCard } from '@/lib/class-edit';
import { coursePath } from '@/lib/course-address';
import { LOCALE_COOKIE, chooseLocale, formatNumber, languageShownFor, translator } from '@/lib/i18n';
import { ClassManager } from './class-manager';

export const dynamic = 'force-dynamic';

/** The language this page is written in for this reader, and whether that is the one they chose. */
async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'tcls') };
}

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('cparts.classesTitle') };
}

/** A read that failed is `null`, with the database's sentence left in the log. */
async function readOrNull<T>(what: string, read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    console.error(`teach classes: ${what} could not be read: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

type CourseRow = { id: string; title: string; slug: string; created_by: string };
type VersionRow = { id: string; version_number: number; version_status: string };

const isText = (value: unknown): value is string => typeof value === 'string';

function courseOf(data: unknown): CourseRow | null {
  const row = data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : null;
  if (!row) return null;
  const { id, title, slug, created_by } = row;
  if (!isText(id) || !isText(title) || !isText(slug) || !isText(created_by)) return null;
  return { id, title, slug, created_by };
}

/**
 * The dated classes of one course, for the teacher who wrote it.
 *
 * It shows how many people are in each class and never who: a class's
 * members are on the page of that class, and only for the teacher who
 * opened it.
 *
 * **In the reader's language** since 2026-11-30 (`messages/tcls.ts`, and the
 * words a learner already reads for a class's state, its dates and its
 * limit). **Each read stands on its own.** Until then a course, a list of
 * versions, a list of classes or a count that could not be read threw, and
 * the teacher got the page that says the site broke, with the database's
 * sentence as its error. What could not be read is now said to be unread
 * where it would have been.
 */
export default async function TeachClassesPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  if (!isSupabaseConfigured()) redirect('/');
  const { courseId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/sign-in?next=/teach/${courseId}/cohorts`);

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};

  const found = await supabase
    .from('courses')
    .select('id,title,slug,created_by')
    .eq('id', courseId)
    .is('deleted_at', null)
    .maybeSingle()
    .then((r) => r, (error: unknown) => ({ data: null, error: { code: '', message: error instanceof Error ? error.message : String(error) } }));

  // An address that is not a course's id is no course: the database says so in its own way (22P02).
  if (!found.error && !found.data) notFound();
  if (found.error?.code === '22P02') notFound();

  const course = found.error ? null : courseOf(found.data);
  if (!course) {
    console.error(`teach classes: the course could not be read: ${found.error?.message ?? 'it was answered in a shape this page does not read'}`);
    return (
      <div className="container section tcls-page" {...frame} data-tcls="unread">
        <p className="eyebrow"><Link href="/teach">{t('tcrs.eyebrow')}</Link></p>
        <div className="notice warn" role="alert">{t('tcrs.unread')}</div>
        <p className="tcls-foot"><Link href="/teach">{t('tcrs.back')}</Link></p>
      </div>
    );
  }
  // Somebody else's course is no course here, as it is on the course's own page.
  if (course.created_by !== user.id) notFound();

  const [versions, cohorts, enabled] = await Promise.all([
    readOrNull('the versions', async () => {
      const { data, error } = await supabase.from('course_versions')
        .select('id,version_number,version_status')
        .eq('course_id', courseId)
        .order('version_number', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as unknown as VersionRow[];
    }),
    readOrNull('the classes', () => fetchCourseCohorts(supabase, { courseId })),
    // A switch that cannot be read is treated as off: nothing is offered that would then be refused.
    isFlagEnabled(supabase, 'learning.cohorts').catch(() => false),
  ]);
  const counts = cohorts && cohorts.length > 0
    ? await readOrNull('how many are in each class', () => fetchCohortMemberCounts(supabase, cohorts.map((c) => c.id)))
    : {};

  const now = new Date();
  const numberOf = new Map((versions ?? []).map((v) => [v.id, Number(v.version_number)]));
  const classes: ClassCard[] = (cohorts ?? []).map((c) => ({
    id: c.id,
    name: c.title,
    about: c.description,
    status: isClassStatus(c.status) ? c.status : null,
    versionNumber: numberOf.get(c.courseVersionId) ?? null,
    startsAt: c.startsAt,
    endsAt: c.endsAt,
    joinClosesAt: c.joinClosesAt,
    window: joinWindowShown(isClassStatus(c.status) ? c.status : null, joinWindowOf(c, now)),
    places: c.capacity,
    active: counts?.[c.id]?.active ?? null,
    left: counts?.[c.id]?.left ?? null,
  }));
  const published = (versions ?? [])
    .filter((v) => v.version_status === 'published')
    .map((v) => ({ id: v.id, number: Number(v.version_number) }));

  return (
    <div className="container section tcls-page" {...frame} data-tcls="page">
      <p className="eyebrow">
        <Link href={`/teach/${courseId}`}>{t('tcrs.eyebrow')} · <bdi>{course.title}</bdi></Link>
      </p>
      <h1>{t('cparts.classesTitle')}</h1>
      <p className="lede">{t('tcls.lede')}</p>

      {versions === null || cohorts === null ? (
        <div className="notice warn" role="alert" data-tcls="classes-unread">{t('tcls.unread')}</div>
      ) : (
        <ClassManager
          courseId={courseId}
          enabled={enabled}
          versions={published}
          classes={classes}
          words={classEditWords(shown.code, t, (value) => formatNumber(shown.code, value))}
        />
      )}

      <ul className="tcls-foot">
        <li><Link href={coursePath(course.slug)}>{t('tcrs.toPublic')}</Link></li>
        <li><Link href={`/teach/${courseId}`}>{t('live.backToCourse')}</Link></li>
      </ul>
    </div>
  );
}
