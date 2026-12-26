import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { fetchSubjects, fetchVersionSubjects, fetchVersions } from '@/lib/authoring';
import { fetchTranscripts } from '@/lib/transcripts';
import { fetchAuthoredAssessments, fetchPendingManualResponses } from '@/lib/assessment';
import { fetchRejections } from '@/lib/governance';
import { fetchSubjectOptions } from '@/lib/review';
import { fetchVersionReviewState } from '@/lib/review-requirements';
import { fetchCertificatePolicy } from '@/lib/certificates';
import { fetchVersionSources } from '@/lib/provenance';
import { parseLanguages } from '@/lib/language';
import { isFlagEnabled } from '@/lib/flags';
import { versionPanelWords } from '@/lib/version-panels';
import { readCourse, settingWords } from '@/lib/course-settings';
import { curriculumWords } from '@/lib/curriculum-edit';
import { coursePath } from '@/lib/course-address';
import { LOCALE_COOKIE, chooseLocale, formatDay, formatNumber, languageShownFor, translator } from '@/lib/i18n';
import { RequirementPanel } from '@/app/_shared/requirement-panel';
import { VersionChecks } from '@/app/_shared/version-checks';
import { Ending } from '@/app/_shared/ending';
import { Curriculum } from './curriculum';
import { ImportOutline } from './import-outline';
import { AssessmentManager } from './assessment-manager';
import { LocalQuiz } from './local-quiz';
import { AppealForm, AudienceCard, CertificateCard, LanguageCard, SubjectsCard } from './course-settings';

export const dynamic = 'force-dynamic';

/** The language this page is written in for this reader, and whether that is the one they chose. */
async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'tcrs') };
}

export async function generateMetadata(): Promise<Metadata> {
  const { shown } = await readerLanguage();
  return { title: translator(shown.code)('tcrs.eyebrow') };
}

/** A read that failed is `null`, with the database's sentence left in the log. */
async function readOrNull<T>(what: string, read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    console.error(`teach course: ${what} could not be read: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

/** The two kinds of review a rejection can come from. Another kind has no word here and is not named. */
const SCOPE_KEY = { technical: 'tcrs.scopeTechnical', scholarly: 'tcrs.scopeScholarly' } as const;

/**
 * One course, for the teacher who wrote it: what it is, and the version
 * being worked on.
 *
 * Versions are the unit of change here, not the course. A published version
 * is frozen, so "edit this course" always means "edit its current draft";
 * when there is no draft, there is nothing to edit until a new version
 * exists, and the page says so.
 *
 * **In the reader's language** since 2026-11-30 (`messages/tcrs.ts`): the
 * frame of the page, the five small forms (who it is for, the language, the
 * subjects, what finishing earns, the appeal) and, now that the page around
 * them is, the two panels under "Before this can publish"; and the
 * curriculum itself (`messages/tcur.ts`, `curriculum.tsx`). **The import,
 * the quiz drafts and the assessments are not yet**: they are drawn as
 * English, marked as English, under a sentence that says so.
 *
 * **Each read stands on its own.** Until then any one of nine failing threw,
 * and the teacher got the page that says the site broke; and two more (the
 * list of languages, and whether a rejection has an appeal open) failed
 * silently, as a control with nothing in it and as a button that could only
 * be refused. What could not be read is now said to be unread, where it
 * would have been, and the rest is drawn.
 */
export default async function TeachCoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  if (!isSupabaseConfigured()) redirect('/');

  const { courseId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/sign-in?next=/teach/${courseId}`);

  const { locale, shown } = await readerLanguage();
  const t = translator(shown.code);
  const frame = shown.code !== locale ? { lang: shown.code, dir: shown.dir } : {};
  const n = (value: number) => formatNumber(shown.code, value);

  const found = await supabase
    .from('courses')
    .select('id, slug, title, created_by, audience, age_bands, language_code')
    .eq('id', courseId)
    .is('deleted_at', null)
    .maybeSingle()
    .then((r) => r, (error: unknown) => ({ data: null, error: { code: '', message: error instanceof Error ? error.message : String(error) } }));

  // An address that is not a course's id is no course: the database says so in its own way (22P02).
  if (!found.error && !found.data) notFound();
  if (found.error?.code === '22P02') notFound();

  const row = found.error ? null : readCourse(found.data);
  if (!row) {
    console.error(`teach course: the course could not be read: ${found.error?.message ?? 'it was answered in a shape this page does not read'}`);
    return (
      <div className="container section tcrs-page" {...frame} data-tcrs="unread">
        <p className="eyebrow"><Link href="/teach">{t('tcrs.eyebrow')}</Link></p>
        <div className="notice warn" role="alert">{t('tcrs.unread')}</div>
        <p className="tcrs-foot"><Link href="/teach">{t('tcrs.back')}</Link></p>
      </div>
    );
  }

  // `courses_read` admits any active course to any signed-in user, so this
  // checks authorship explicitly. Without it, /teach/<anyone's course> would
  // render the curriculum editor for a course you do not own.
  if (row.createdBy !== user.id.toLowerCase()) notFound();

  const words = settingWords(shown.code, t, n);
  // The two panels shared with the staff's page and the reviewer's have their own part of the catalogue.
  const panel = languageShownFor(locale, 'vpan');
  const panelWords = versionPanelWords(panel.code, translator(panel.code), (value) => formatNumber(panel.code, value));
  const panelFrame = panel.code !== shown.code ? { lang: panel.code, dir: panel.dir } : {};
  // The curriculum has its own part too, and is framed in the language it is shown in.
  const built = languageShownFor(locale, 'tcur');
  const builtT = translator(built.code);
  const builderWords = curriculumWords(built.code, builtT, (value) => formatNumber(built.code, value));
  const builderFrame = built.code !== shown.code ? { lang: built.code, dir: built.dir } : {};

  const [versions, rejections, languages] = await Promise.all([
    readOrNull('the versions', () => fetchVersions(supabase, row.id)),
    // Rejections the author may contest. Authorship is established above,
    // which is the check that makes this safe to show.
    readOrNull('the rejections', () => fetchRejections(supabase, row.id)),
    // The whole register for the list: a teacher writing the first course in
    // a language must be able to say so, so this is not the catalogue's list
    // of languages somebody has already used.
    readOrNull('the languages', async () => {
      const { data, error } = await supabase.from('languages').select('code, native_name, english_name, direction')
        .eq('is_available', true).order('sort_order');
      if (error) throw new Error(error.message);
      return parseLanguages((data ?? []).map((l) => ({
        code: l.code,
        nativeName: l.native_name,
        englishName: l.english_name,
        direction: l.direction,
        courses: 0,
      })));
    }),
  ]);

  const draft = versions?.find((v) => v.status === 'draft');
  const current = draft ?? versions?.[0] ?? null;

  const [subjects, currentSubjects, certificatePolicy, reviewState, subjectOptions, editor] = current
    ? await Promise.all([
      // The subjects, and the register they are chosen from. This is what makes a course findable.
      readOrNull('the subject register', () => fetchSubjects(supabase)),
      readOrNull('the subjects of the version', () => fetchVersionSubjects(supabase, current.id)),
      // What this version promises whoever finishes it. Read from the
      // version, because a new draft may promise something different from
      // the version learners are already on.
      readOrNull('what the version finishes with', () => fetchCertificatePolicy(supabase, current.id)),
      // What this version needs before it can publish, and what has been
      // checked on it. The author may write requirements and record checks
      // here; waiving one is a governance decision and lives on /admin/reviews.
      readOrNull('what the version needs', () => fetchVersionReviewState(supabase, current.id)),
      readOrNull('the subjects a requirement can name', () => fetchSubjectOptions(supabase)),
      // What the curriculum and the three English parts are drawn from: one of them unread and none is drawn.
      readOrNull('the curriculum and the assessments', async () => {
        const [transcripts, sourcesByLesson, assessments, manualResponses, previewsEnabled, quizDraftingEnabled] = await Promise.all([
          fetchTranscripts(supabase, current.sections.flatMap((s) => s.lessons.map((l) => l.id))),
          fetchVersionSources(supabase, current.id),
          fetchAuthoredAssessments(supabase, current.id),
          fetchPendingManualResponses(supabase, row.id),
          isFlagEnabled(supabase, 'learning.previews').catch(() => false),
          isFlagEnabled(supabase, 'learning.ai_quiz_gen').catch(() => false),
        ]);
        return { transcripts, sourcesByLesson, assessments, manualResponses, previewsEnabled, quizDraftingEnabled };
      }),
    ])
    : [null, null, null, null, null, null];

  return (
    <div className="container section tcrs-page" {...frame} data-tcrs="course">
      <p className="eyebrow"><Link href="/teach">{t('tcrs.eyebrow')}</Link></p>
      <h1 dir="auto">{row.title}</h1>
      <ul className="muted tcrs-facts" data-tcrs-figures>
        {versions !== null && <li data-tcrs-versions={versions.length}>{t('tcrs.versions', { count: n(versions.length) })}</li>}
        <li><bdi dir="ltr" className="meta">/{row.slug}</bdi></li>
      </ul>

      {versions === null ? (
        <div className="notice warn" role="alert" data-tcrs-unread="versions">{t('tcrs.versionsUnread')}</div>
      ) : !current ? (
        <div className="empty" data-tcrs-state="no-version">{t('tcrs.noVersion')}</div>
      ) : (
        <>
          {!draft && <div className="notice" data-tcrs-state="no-draft">{t('tcrs.noDraft')}</div>}
          <div className="tcrs-rehearse">
            <Link className="btn" href={`/teach/${row.id}/preview`}>{t('tcrs.rehearse')}</Link>
            <span className="muted">{t('tcrs.rehearseNote')}</span>
          </div>

          <AudienceCard courseId={row.id} initialAudience={row.audience} initialBands={row.ageBands} words={words} />
          <LanguageCard courseId={row.id} initialCode={row.languageCode} languages={languages} words={words} />
          <SubjectsCard
            versionId={current.id}
            editable={current.status === 'draft'}
            subjects={subjects}
            initial={currentSubjects}
            words={words}
          />
          <CertificateCard
            versionId={current.id}
            versionNumber={current.versionNumber}
            versionStatus={current.status}
            policy={certificatePolicy}
            words={words}
          />

          {editor === null ? (
            <div className="notice warn" role="alert" data-tcrs-unread="editor">{t('tcrs.editorUnread')}</div>
          ) : (
            <>
              <div {...builderFrame}>
                <Curriculum
                  courseId={row.id}
                  version={current}
                  sourcesByLesson={editor.sourcesByLesson}
                  transcriptsByLesson={editor.transcripts}
                  previewsEnabled={editor.previewsEnabled}
                  copyFromVersionId={!draft && current.status === 'published' ? current.id : null}
                  words={builderWords}
                />
              </div>
              {shown.code !== 'en' && <div className="notice" data-tcrs-english-note>{t('tcrs.english')}</div>}
              {/* Still English for every reader, and marked as English so that a
                  browser reads, hyphenates and lays it out as such. */}
              <div lang="en" dir="ltr" data-tcrs-english>
                {/* Only on a draft. A published version is frozen, and offering an
                    import into one would be offering a button that can only fail:
                    the database refuses it, and the teacher would have spent a
                    minute preparing a file to find out. */}
                {current.status === 'draft' && <ImportOutline versionId={current.id} />}
                <LocalQuiz
                  courseId={row.id}
                  enabled={editor.quizDraftingEnabled}
                  transcripts={current.sections.flatMap((section) => section.lessons.flatMap((lesson) => {
                    const body = editor.transcripts[lesson.id];
                    return body ? [{ lessonId: lesson.id, title: lesson.title, body }] : [];
                  }))}
                />
                <AssessmentManager version={current} assessments={editor.assessments} manualResponses={editor.manualResponses} />
              </div>
            </>
          )}

          <section className="tcrs-section" data-tcrs-section="before">
            <h2>{t('tcrs.beforeTitle')}</h2>
            {reviewState === null || subjectOptions === null ? (
              <div className="notice warn" role="alert" data-tcrs-unread="before">{t('tcrs.beforeUnread')}</div>
            ) : (
              <div {...panelFrame}>
                <RequirementPanel
                  versionId={current.id}
                  requirements={reviewState.requirements}
                  subjects={subjectOptions}
                  openRequirements={reviewState.openRequirements}
                  unstaffedRequirements={reviewState.unstaffedRequirements}
                  approvalsSetAside={reviewState.approvalsSetAside}
                  recountFailed={reviewState.recountFailed}
                  canRequire
                  canWaive={false}
                  words={panelWords.requirement}
                />
                <div className="tcrs-checks">
                  <VersionChecks
                    versionId={current.id}
                    latestChecks={reviewState.latestChecks}
                    checks={reviewState.checks}
                    assessments={reviewState.assessments}
                    versions={(versions ?? []).map((v) => ({ id: v.id, versionNumber: v.versionNumber }))}
                    canCheck
                    canAssess
                    words={panelWords.checks}
                  />
                </div>
              </div>
            )}
          </section>
        </>
      )}

      {rejections === null ? (
        <div className="notice warn" role="alert" data-tcrs-unread="rejections">{t('tcrs.rejUnread')}</div>
      ) : rejections.length > 0 && (
        <section className="tcrs-section" data-tcrs-section="rejected">
          <h2>{t('tcrs.rejTitle')}</h2>
          <p className="muted">{t('tcrs.rejLede')}</p>
          <ul className="tcrs-rejections">
            {rejections.map((r) => {
              const scope = Object.hasOwn(SCOPE_KEY, r.review_scope) ? t(SCOPE_KEY[r.review_scope as keyof typeof SCOPE_KEY]) : null;
              const day = formatDay(shown.code, r.decided_at);
              return (
                <li key={r.decisionId} data-tcrs-rejection={r.decisionId}>
                  <p>
                    <strong>{r.version_number === null ? t('tcrs.rejNoNumber') : t('tcrs.version', { number: n(r.version_number) })}</strong>
                  </p>
                  <ul className="muted tcrs-facts">
                    {scope ? <li>{t('tcrs.rejScope', { scope })}</li> : null}
                    {day ? <li><Ending words={t('tcrs.rejOn')} gap="day" value={day} /></li> : null}
                    {/* The reviewer's own words, as written, in their own direction. */}
                    {r.rationale?.trim() ? <li><Ending words={t('tcrs.rejWhy')} gap="reason" value={r.rationale.trim()} /></li> : null}
                  </ul>
                  {r.hasOpenAppeal
                    ? <p className="muted" data-tcrs-appealed>{t('tcrs.rejAppealed')}</p>
                    : <AppealForm decisionId={r.decisionId} words={words} />}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <ul className="tcrs-foot" data-tcrs-links>
        <li><Link href={coursePath(row.slug)}>{t('tcrs.toPublic')}</Link></li>
        <li><Link href={`/teach/${row.id}/assignments`}>{t('tcrs.toAssignments')}</Link></li>
        <li><Link href={`/teach/${row.id}/cohorts`}>{t('tcrs.toCohorts')}</Link></li>
        <li><Link href={`/teach/${row.id}/live`}>{t('tcrs.toLive')}</Link></li>
        <li><Link href={`/teach/${row.id}/reports`}>{t('tcrs.toReports')}</Link></li>
        <li><Link href="/teach">{t('tcrs.back')}</Link></li>
      </ul>
    </div>
  );
}
