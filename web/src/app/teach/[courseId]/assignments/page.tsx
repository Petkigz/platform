import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { isFlagEnabled } from '@/lib/flags';
import { mapConcurrent } from '@/lib/concurrent-map';
import { fetchCourseCohorts } from '@/lib/cohorts';
import { fetchAssignmentRevisions, fetchAssignmentSubmissions, fetchCourseAssignments } from '@/lib/course-assignments';
import {
  assignmentEditWords,
  isAssignmentStatus,
  isWorkStatus,
  type AssignmentCard,
  type AssignmentClass,
  type EarlierCard,
  type WorkCard,
} from '@/lib/assignment-edit';
import { coursePath } from '@/lib/course-address';
import { LOCALE_COOKIE, chooseLocale, formatNumber, languageShownFor, translator } from '@/lib/i18n';
import { AssignmentManager } from './assignment-manager';

export const dynamic = 'force-dynamic';

/** The language this page is written in for this reader, and whether that is the one they chose. */
async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'tasg') };
}

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('assign.heading') };
}

/** A read that failed is `null`, with the database's sentence left in the log. */
async function readOrNull<T>(what: string, read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    console.error(`teach assignments: ${what} could not be read: ${error instanceof Error ? error.message : String(error)}`);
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
 * The assignments of one course, for the teacher who wrote it: making one,
 * opening it, and marking what learners hand in.
 *
 * **In the reader's language** since 2026-11-30 (`messages/tasg.ts`, and the
 * words a learner already reads for a deadline, a file and a state of the
 * work). **Each read stands on its own.** Until then a course, a list of
 * versions, a list of classes, the assignments, the work or its earlier
 * versions that could not be read threw, and the teacher got the page that
 * says the site broke, with the database's sentence as its error. What could
 * not be read is now said to be unread where it would have been, and work
 * that could not be read is never shown as no work.
 *
 * **A piece of work has no name on it here.** The database hands this page
 * the work and not who wrote it, and the page asks for no more: no learner's
 * profile, and no enrolment, reaches the script.
 *
 * **A draft is the learner's until it is handed in.** The learner's page
 * says a draft is saved privately. Until 2026-11-30 this page printed its
 * words and listed its files for the teacher all the same. The words of a
 * draft and its files are no longer read into the page; that a learner has
 * begun is still shown, because the count of pieces of work says it anyway.
 */
export default async function TeachAssignmentsPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  if (!isSupabaseConfigured()) redirect('/');
  const { courseId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/sign-in?next=/teach/${courseId}/assignments`);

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
    console.error(`teach assignments: the course could not be read: ${found.error?.message ?? 'it was answered in a shape this page does not read'}`);
    return (
      <div className="container section tasg-page" {...frame} data-tasg="unread">
        <p className="eyebrow"><Link href="/teach">{t('tcrs.eyebrow')}</Link></p>
        <div className="notice warn" role="alert">{t('tcrs.unread')}</div>
        <p className="tasg-foot"><Link href="/teach">{t('tcrs.back')}</Link></p>
      </div>
    );
  }
  // Somebody else's course is no course here, as it is on the course's own page.
  if (course.created_by !== user.id) notFound();

  const [versions, cohorts, assignments, enabled, classesEnabled] = await Promise.all([
    readOrNull('the versions', async () => {
      const { data, error } = await supabase.from('course_versions')
        .select('id,version_number,version_status')
        .eq('course_id', courseId)
        .order('version_number', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as unknown as VersionRow[];
    }),
    readOrNull('the classes', () => fetchCourseCohorts(supabase, { courseId })),
    readOrNull('the assignments', () => fetchCourseAssignments(supabase, { courseId })),
    // A switch that cannot be read is treated as off: nothing is offered that would then be refused.
    isFlagEnabled(supabase, 'learning.assignments').catch(() => false),
    isFlagEnabled(supabase, 'learning.cohorts').catch(() => false),
  ]);

  const submissions = assignments && assignments.length > 0
    ? await readOrNull('the work handed in', () => fetchAssignmentSubmissions(supabase, assignments.map((a) => a.id)))
    : [];
  // What a learner has not handed in is theirs: its words and its files are not read into this page.
  const handedIn = (submissions ?? []).filter((s) => s.status !== 'draft');
  const revised = (submissions ?? []).filter((s) => s.revisionNumber > 1);
  // Earlier versions of work already marked stay with the teacher who marked them.
  const revisions = revised.length > 0
    ? await readOrNull('the earlier versions', () => fetchAssignmentRevisions(supabase, revised.map((s) => s.id)))
    : [];
  // The first page of each piece of work's files, as the database lists them for somebody who may open them.
  const named = await mapConcurrent(handedIn, 8, async (submission) => {
    const { data, error } = await supabase.rpc('assignment_submission_files_page', { p_submission_id: submission.id, p_after: null, p_limit: 25 })
      .then((r) => r, (cause: unknown) => ({ data: null, error: { message: cause instanceof Error ? cause.message : String(cause) } }));
    if (error) console.error(`teach assignments: the files of a piece of work could not be read: ${error.message}`);
    return [submission.id, error ? null : data] as const;
  });
  const filesOf = new Map<string, unknown>(named);

  const earlierOf = new Map<string, EarlierCard[]>();
  for (const revision of revisions ?? []) {
    const group = earlierOf.get(revision.submissionId) ?? [];
    group.push({
      id: revision.id,
      version: revision.revisionNumber,
      score: revision.scoreEarned,
      feedback: revision.feedback,
      markedAt: revision.markedAt,
      fileIds: revision.assetIds,
    });
    earlierOf.set(revision.submissionId, group);
  }

  const workOf = new Map<string, WorkCard[]>();
  for (const submission of submissions ?? []) {
    const status = isWorkStatus(submission.status) ? submission.status : null;
    const shownToTeacher = status === 'submitted' || status === 'graded';
    const group = workOf.get(submission.assignmentId) ?? [];
    group.push({
      id: submission.id,
      status,
      version: submission.revisionNumber,
      late: submission.isLate === true,
      handedInAt: shownToTeacher ? submission.submittedAt : null,
      text: shownToTeacher ? submission.bodyText : null,
      score: shownToTeacher ? submission.scoreEarned : null,
      feedback: shownToTeacher ? submission.feedback : null,
      filesAsked: filesOf.has(submission.id),
      files: filesOf.get(submission.id) ?? null,
      earlier: submission.revisionNumber > 1 ? (revisions === null ? null : earlierOf.get(submission.id) ?? []) : [],
    });
    workOf.set(submission.assignmentId, group);
  }

  const numberOf = new Map((versions ?? []).map((v) => [v.id, Number(v.version_number)]));
  const classOf = new Map((cohorts ?? []).map((c) => [c.id, c]));
  const cards: AssignmentCard[] = (assignments ?? []).map((a) => {
    const itsClass = a.cohortId ? classOf.get(a.cohortId) : undefined;
    return {
      id: a.id,
      title: a.title,
      instructions: a.instructions,
      status: isAssignmentStatus(a.status) ? a.status : null,
      versionNumber: numberOf.get(a.courseVersionId) ?? null,
      classId: a.cohortId,
      className: itsClass?.title ?? null,
      classOpen: a.cohortId === null || (classesEnabled && itsClass?.status === 'open'),
      classStartsAt: itsClass?.startsAt ?? null,
      classEndsAt: itsClass?.endsAt ?? null,
      dueAt: a.dueAt,
      days: a.dueAfterDays,
      late: a.acceptLate,
      points: a.pointsPossible,
      revising: a.revisionsAllowed,
      versions: a.revisionLimit,
      work: submissions === null ? null : workOf.get(a.id) ?? [],
    };
  });

  const published = (versions ?? [])
    .filter((v) => v.version_status === 'published')
    .map((v) => ({ id: v.id, number: Number(v.version_number) }));
  // An assignment for a class needs a class that is open, and dated classes switched on.
  const classes: AssignmentClass[] = classesEnabled
    ? (cohorts ?? [])
      .filter((c) => c.status === 'open')
      .map((c) => ({ id: c.id, name: c.title, versionId: c.courseVersionId, startsAt: c.startsAt, endsAt: c.endsAt }))
    : [];

  return (
    <div className="container section tasg-page" {...frame} data-tasg="page">
      <p className="eyebrow">
        <Link href={`/teach/${courseId}`}>{t('tcrs.eyebrow')} · <bdi>{course.title}</bdi></Link>
      </p>
      <h1>{t('assign.heading')}</h1>
      <p className="lede">{t('tasg.lede')}</p>

      {versions === null || cohorts === null || assignments === null ? (
        <div className="notice warn" role="alert" data-tasg="assignments-unread">{t('tasg.unread')}</div>
      ) : (
        <AssignmentManager
          enabled={enabled}
          versions={published}
          classes={classes}
          assignments={cards}
          words={assignmentEditWords(shown.code, t, (value) => formatNumber(shown.code, value))}
        />
      )}

      <ul className="tasg-foot">
        <li><Link href={coursePath(course.slug)}>{t('tcrs.toPublic')}</Link></li>
        <li><Link href={`/teach/${courseId}`}>{t('live.backToCourse')}</Link></li>
      </ul>
    </div>
  );
}
