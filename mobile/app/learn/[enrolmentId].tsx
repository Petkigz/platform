import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';

import { fetchProgress, type ProgressRow } from '@ayahspring/learning-core/progress';
import { one } from '@ayahspring/learning-core/embed';
import { SignInPrompt } from '@/components/auth-prompt';
import { AppScreen, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { fetchEnrolment, type NativeEnrolment } from '@/lib/learning-data';
import { isNativeFeatureEnabled } from '@/lib/native-settings';
import { useSession } from '@/providers/session-provider';
import { colors } from '@/theme';

type ProgressState = 'completed' | 'in_progress' | 'skipped' | 'not_started';

export default function EnrolmentScreen() {
  const params = useLocalSearchParams<{ enrolmentId: string }>();
  const enrolmentId = Array.isArray(params.enrolmentId) ? params.enrolmentId[0] ?? '' : params.enrolmentId;
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const [enrolment, setEnrolment] = useState<NativeEnrolment | null>(null);
  const [progress, setProgress] = useState<Map<string, ProgressRow>>(new Map());
  const [progressOn, setProgressOn] = useState(false);
  const [previewsOn, setPreviewsOn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [progressUnread, setProgressUnread] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useFocusEffect(useCallback(() => {
    if (!client || !session || !enrolmentId) {
      setEnrolment(null);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    setProgressUnread(false);
    void (async () => {
      const [row, progressEnabled, previewsEnabled] = await Promise.all([
        fetchEnrolment(client, enrolmentId),
        isNativeFeatureEnabled(client, 'learning.progress'),
        isNativeFeatureEnabled(client, 'learning.previews'),
      ]);
      if (!active) return;
      setEnrolment(row);
      setProgressOn(progressEnabled);
      setPreviewsOn(previewsEnabled);

      if (row && progressEnabled) {
        try {
          const rows = await fetchProgress(client, row.id);
          if (active) setProgress(rows);
        } catch {
          if (active) setProgressUnread(true);
        }
      } else if (active) {
        setProgress(new Map());
      }
    })()
      .catch(() => { if (active) setError('This course outline could not be loaded. Please try again.'); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [client, session, enrolmentId, refreshKey]));

  const course = enrolment ? one(enrolment.courses) : null;
  const version = enrolment ? one(enrolment.course_versions) : null;
  const learner = enrolment ? one(enrolment.learner_profiles) : null;
  const sections = [...(version?.course_sections ?? [])].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));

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
          <Text style={styles.returnLink} onPress={() => router.replace('/learn')} accessibilityRole="link">Back to learning</Text>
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

const styles = StyleSheet.create({
  sectionTitle: { color: colors.greenDark, fontSize: 17, lineHeight: 24, fontWeight: '700' },
  lessonRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 12, minHeight: 50 },
  pressed: { opacity: 0.74 },
  lessonNumber: { minWidth: 22, paddingTop: 1, color: colors.muted, fontVariant: ['tabular-nums'] },
  lessonContent: { flex: 1, gap: 3 },
  lessonTitle: { color: colors.text, fontSize: 15, lineHeight: 22, writingDirection: 'auto' },
  preview: { color: colors.green, fontSize: 12, fontWeight: '700' },
  lessonState: { color: colors.muted, fontSize: 11, fontWeight: '700', textAlign: 'right' },
  done: { color: colors.green, fontSize: 11, fontWeight: '700', textAlign: 'right' },
  muted: { color: colors.muted, fontSize: 14 },
  retry: { color: colors.green, fontWeight: '700', fontSize: 15, paddingVertical: 8 },
  returnLink: { color: colors.green, fontWeight: '700', paddingVertical: 10 },
});
