import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';

import { fetchProgress, type ProgressRow } from '@ayahspring/learning-core/progress';
import { one } from '@ayahspring/learning-core/embed';
import { SignInPrompt } from '@/components/auth-prompt';
import { AppButton, AppScreen, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { fetchEnrolment, type NativeEnrolment } from '@/lib/learning-data';
import { assessmentTypeLabel, fetchAssessmentsForVersion, type NativeAssessment } from '@/lib/assessment-data';
import { nativeFeatureState, type NativeFeatureState } from '@/lib/native-settings';
import { openWebsitePath } from '@/lib/native-links';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { useSession } from '@/providers/session-provider';
import { type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

type ProgressState = 'completed' | 'in_progress' | 'skipped' | 'not_started';

export default function EnrolmentScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const params = useLocalSearchParams<{ enrolmentId: string }>();
  const enrolmentId = Array.isArray(params.enrolmentId) ? params.enrolmentId[0] ?? '' : params.enrolmentId;
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const [enrolment, setEnrolment] = useState<NativeEnrolment | null>(null);
  const [progress, setProgress] = useState<Map<string, ProgressRow>>(new Map());
  const [assessments, setAssessments] = useState<NativeAssessment[]>([]);
  const [progressOn, setProgressOn] = useState(false);
  const [previewsOn, setPreviewsOn] = useState(false);
  const [assessmentsOn, setAssessmentsOn] = useState(false);
  const [progressFeatureState, setProgressFeatureState] = useState<NativeFeatureState>('unavailable');
  const [previewsFeatureState, setPreviewsFeatureState] = useState<NativeFeatureState>('unavailable');
  const [assessmentsFeatureState, setAssessmentsFeatureState] = useState<NativeFeatureState>('unavailable');
  const [loading, setLoading] = useState(true);
  const [progressUnread, setProgressUnread] = useState(false);
  const [assessmentsUnread, setAssessmentsUnread] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [websiteMessage, setWebsiteMessage] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [readyForKey, setReadyForKey] = useState<string | null>(null);
  const routeReadyKey = `${session?.user.id ?? 'signed-out'}:${enrolmentId}:${refreshKey}`;

  useObserveInteractive((!configured || ready) && readyForKey === routeReadyKey);

  useFocusEffect(useCallback(() => {
    if (client && !ready) {
      setReadyForKey(null);
      setLoading(true);
      return;
    }
    if (!client || !session || !enrolmentId) {
      setEnrolment(null);
      setProgress(new Map());
      setAssessments([]);
      setLoading(false);
      setReadyForKey(routeReadyKey);
      return;
    }

    let active = true;
    setReadyForKey(null);
    setEnrolment(null);
    setProgress(new Map());
    setAssessments([]);
    setLoading(true);
    setError(null);
    setProgressUnread(false);
    setAssessmentsUnread(false);
    void (async () => {
      const [row, progressState, previewsState, assessmentsState] = await Promise.all([
        fetchEnrolment(client, enrolmentId),
        nativeFeatureState(client, 'learning.progress'),
        nativeFeatureState(client, 'learning.previews'),
        nativeFeatureState(client, 'learning.assessments'),
      ]);
      if (!active) return;
      setEnrolment(row);
      setProgressFeatureState(progressState);
      setPreviewsFeatureState(previewsState);
      setAssessmentsFeatureState(assessmentsState);
      setProgressOn(progressState === 'enabled');
      setPreviewsOn(previewsState === 'enabled');
      setAssessmentsOn(assessmentsState === 'enabled');

      if (row && progressState === 'enabled') {
        try {
          const rows = await fetchProgress(client, row.id);
          if (active) setProgress(rows);
        } catch {
          if (active) setProgressUnread(true);
        }
      } else if (active) {
        setProgress(new Map());
      }

      if (row && assessmentsState === 'enabled') {
        try {
          const rows = await fetchAssessmentsForVersion(client, row.course_version_id);
          if (active) setAssessments(rows);
        } catch {
          if (active) setAssessmentsUnread(true);
        }
      } else if (active) {
        setAssessments([]);
      }
    })()
      .catch(() => { if (active) setError('This course outline could not be loaded. Please try again.'); })
      .finally(() => {
        if (active) {
          setLoading(false);
          setReadyForKey(routeReadyKey);
        }
      });

    return () => { active = false; };
  }, [client, ready, routeReadyKey, session]));

  async function openFullCourseOnWebsite() {
    const result = await openWebsitePath(`/learn/${encodeURIComponent(enrolmentId)}`);
    if (result === 'not_configured') {
      setWebsiteMessage('The website link is not configured in this build. Set EXPO_PUBLIC_SITE_URL in the EAS preview environment and rebuild.');
    } else if (result === 'failed') {
      setWebsiteMessage('The website course page could not be opened on this device. Try again later.');
    } else {
      setWebsiteMessage(null);
    }
  }

  const course = enrolment ? one(enrolment.courses) : null;
  const version = enrolment ? one(enrolment.course_versions) : null;
  const learner = enrolment ? one(enrolment.learner_profiles) : null;
  const sections = [...(version?.course_sections ?? [])].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
  const featureMessages = [
    progressFeatureState === 'disabled'
      ? 'Progress tracking is switched off by the learning service.'
      : progressFeatureState === 'unavailable'
        ? 'The app could not confirm whether progress tracking is enabled.'
        : null,
    previewsFeatureState === 'disabled'
      ? 'Free lesson previews are switched off by the learning service.'
      : previewsFeatureState === 'unavailable'
        ? 'The app could not confirm whether free lesson previews are enabled.'
        : null,
    assessmentsFeatureState === 'disabled'
      ? 'Assessments are switched off by the learning service.'
      : assessmentsFeatureState === 'unavailable'
        ? 'The app could not confirm whether assessments are enabled.'
        : null,
  ].filter((message): message is string => message !== null);

  return (
    <AppScreen topSafeArea={false}>
      {!configured ? (
        <Notice title="Connect the learning service">
          Add the Supabase public URL and anon key to mobile/.env.local before opening learner records.
        </Notice>
      ) : null}

      {configured && !ready ? <StateBlock title="Checking your sign-in" detail="Your saved session is being restored securely." busy /> : null}

      {configured && ready && !session ? (
        <StateBlock
          title="Sign in to open this course"
          detail="Your course outline is protected by your account permissions."
          action={<SignInPrompt next={`/learn/${enrolmentId}`} />}
        />
      ) : null}

      {configured && ready && session && loading ? <StateBlock title="Opening your course" detail="The pinned course outline is loading." busy /> : null}
      {error ? <StateBlock title="Course unavailable" detail={error} action={<Text onPress={() => setRefreshKey((key) => key + 1)} accessibilityRole="button" style={styles.retry}>Try again</Text>} /> : null}
      {configured && ready && session && !loading && !error && !enrolment ? (
        <StateBlock title="Course not found" detail="This course is not available to this account." />
      ) : null}

      {enrolment && course && version ? (
        <>
          <PageIntro
            eyebrow={learner?.display_name?.trim() ? `Learning for ${learner.display_name.trim()}` : 'Your learning'}
            title={course.title}
            detail={`Course version ${version.version_number} · ${version.language.toUpperCase()}`}
          />
          {featureMessages.length > 0 ? (
            <Notice title="Some learning tools are unavailable">
              {featureMessages.join(' ')} The course outline remains available where your access permits.
            </Notice>
          ) : null}
          {progressUnread ? (
            <Notice title="Progress could not be read" tone="warning">
              The outline is available, but completion states are hidden until they can be confirmed.
            </Notice>
          ) : null}
          {sections.length === 0 ? (
            <StateBlock title="No lessons are listed yet" detail="This course version does not have an outline to show." />
          ) : sections.map((section, sectionIndex) => {
            const lessons = [...(section.lessons ?? [])].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
            return (
              <Surface key={section.id}>
                <Text style={styles.sectionTitle}>
                  {sectionIndex + 1}. {section.title?.trim() || 'Section'}
                </Text>
                {lessons.length === 0 ? <Text style={styles.muted}>No lessons in this section.</Text> : null}
                {lessons.map((lesson, lessonIndex) => {
                  const state = progressOn && !progressUnread ? progress.get(lesson.id)?.status as ProgressState | undefined : undefined;
                  return (
                    <Pressable
                      key={lesson.id}
                      accessibilityRole="button"
                      accessibilityLabel={`Open lesson ${lesson.title?.trim() || 'Untitled lesson'}${state === 'completed' ? ', completed' : ''}`}
                      onPress={() => router.push({
                        pathname: '/learn/[enrolmentId]/lesson/[lessonId]',
                        params: { enrolmentId: enrolment.id, lessonId: lesson.id },
                      })}
                      style={({ pressed }) => [styles.lessonRow, pressed ? styles.pressed : null]}
                    >
                      <Text style={styles.lessonNumber}>{lessonIndex + 1}</Text>
                      <View style={styles.lessonContent}>
                        <Text style={styles.lessonTitle}>{lesson.title?.trim() || 'Untitled lesson'}</Text>
                        {previewsOn && lesson.is_preview ? <Text style={styles.preview}>Preview</Text> : null}
                      </View>
                      {progressOn && !progressUnread ? <Text style={state === 'completed' ? styles.done : styles.lessonState}>{stateLabel(state)}</Text> : null}
                    </Pressable>
                  );
                })}
              </Surface>
            );
          })}

          {assessmentsUnread ? (
            <Notice title="Assessments could not be read" tone="warning">
              The course outline is available, but assessment details are hidden until they can be confirmed.
            </Notice>
          ) : null}
          {assessmentsOn && !assessmentsUnread && assessments.length > 0 ? (
            <View style={styles.assessmentSection}>
              <Text style={styles.sectionHeading}>Assessments</Text>
              {assessments.map((assessment) => (
                <Pressable
                  key={assessment.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${assessmentTypeLabel(assessment.type)}: ${assessment.title}`}
                  onPress={() => router.push({
                    pathname: '/learn/[enrolmentId]/assessment/[assessmentId]',
                    params: { enrolmentId: enrolment.id, assessmentId: assessment.id },
                  })}
                  style={({ pressed }) => [styles.assessmentCard, pressed ? styles.pressed : null]}
                >
                  <Text style={styles.assessmentType}>{assessmentTypeLabel(assessment.type)}</Text>
                  <Text style={styles.assessmentTitle}>{assessment.title}</Text>
                  {assessment.instructions?.trim() ? (
                    <Text style={styles.assessmentInstructions} numberOfLines={3}>{assessment.instructions.trim()}</Text>
                  ) : null}
                  <View style={styles.assessmentMeta}>
                    {assessment.pass_threshold !== null ? <Text style={styles.muted}>Pass mark {assessment.pass_threshold}%</Text> : null}
                    {assessment.attempt_limit !== null ? <Text style={styles.muted}>{assessment.attempt_limit} {assessment.attempt_limit === 1 ? 'attempt' : 'attempts'}</Text> : null}
                  </View>
                  <Text style={styles.assessmentLink}>Open assessment ›</Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <Text style={styles.returnLink} onPress={() => router.replace('/learn')} accessibilityRole="link">Back to learning</Text>
          <Surface>
            <Text style={styles.sectionHeading}>Continue on the website</Text>
            <Text style={styles.muted}>The full lesson player and additional study tools are available there. Your browser may ask you to sign in again.</Text>
            <AppButton title="Open this course on the website" icon="open-outline" tone="secondary" onPress={openFullCourseOnWebsite} />
            {websiteMessage ? <Text accessibilityRole="alert" style={styles.websiteError}>{websiteMessage}</Text> : null}
          </Surface>
        </>
      ) : null}
    </AppScreen>
  );
}

function stateLabel(state: ProgressState | undefined): string {
  if (state === 'completed') return 'Done';
  if (state === 'in_progress') return 'In progress';
  if (state === 'skipped') return 'Skipped';
  return 'Not started';
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  sectionTitle: { color: colors.greenDark, fontSize: 17, lineHeight: 24, fontWeight: '700' },
  sectionHeading: { color: colors.greenDark, fontSize: 21, lineHeight: 28, fontWeight: '700' },
  assessmentSection: { gap: 11 },
  assessmentCard: { padding: 16, gap: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface },
  assessmentType: { color: colors.green, fontSize: 12, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
  assessmentTitle: { color: colors.text, fontSize: 17, lineHeight: 24, fontWeight: '700', writingDirection: 'auto' },
  assessmentInstructions: { color: colors.muted, fontSize: 14, lineHeight: 20, writingDirection: 'auto' },
  assessmentMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  assessmentLink: { color: colors.green, fontWeight: '700', paddingTop: 3 },
  lessonRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 12, minHeight: 50 },
  pressed: { opacity: 0.74 },
  lessonNumber: { minWidth: 22, paddingTop: 1, color: colors.muted, fontVariant: ['tabular-nums'] },
  lessonContent: { flex: 1, gap: 3 },
  lessonTitle: { color: colors.text, fontSize: 15, lineHeight: 22, writingDirection: 'auto' },
  preview: { color: colors.green, fontSize: 12, fontWeight: '700' },
  lessonState: { color: colors.muted, fontSize: 11, fontWeight: '700', textAlign: 'right' },
  done: { color: colors.green, fontSize: 11, fontWeight: '700', textAlign: 'right' },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  retry: { color: colors.green, fontWeight: '700', fontSize: 15, paddingVertical: 8 },
  returnLink: { color: colors.green, fontWeight: '700', paddingVertical: 10 },
  websiteError: { color: colors.danger, fontSize: 13, lineHeight: 19 },
  });
}
