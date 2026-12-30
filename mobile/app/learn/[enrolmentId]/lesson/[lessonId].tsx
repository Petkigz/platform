import { useCallback, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';

import { canAccessLesson, fetchLesson, nativeMediaKind, type Lesson } from '@ayahspring/learning-core/lessons';
import { fetchProgress, recordLessonProgress, type ProgressRow } from '@ayahspring/learning-core/progress';
import { one } from '@ayahspring/learning-core/embed';
import { flattenOutline, lessonNeighbours, type OutlineStep } from '@ayahspring/learning-core/outline';
import { SignInPrompt } from '@/components/auth-prompt';
import { AppButton, AppScreen, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { fetchEnrolment, type NativeEnrolment } from '@/lib/learning-data';
import { nativeFeatureState, type NativeFeatureState } from '@/lib/native-settings';
import { openWebsitePath } from '@/lib/native-links';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { useSession } from '@/providers/session-provider';
import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

export default function LessonScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const params = useLocalSearchParams<{ enrolmentId: string; lessonId: string }>();
  const enrolmentId = Array.isArray(params.enrolmentId) ? params.enrolmentId[0] ?? '' : params.enrolmentId;
  const lessonId = Array.isArray(params.lessonId) ? params.lessonId[0] ?? '' : params.lessonId;
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const [enrolment, setEnrolment] = useState<NativeEnrolment | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [neighbours, setNeighbours] = useState<{ previous: OutlineStep | null; next: OutlineStep | null; index: number; total: number } | null>(null);
  const [canAccess, setCanAccess] = useState(false);
  const [progressOn, setProgressOn] = useState(false);
  const [progressFeatureState, setProgressFeatureState] = useState<NativeFeatureState>('unavailable');
  const [progressRow, setProgressRow] = useState<ProgressRow | null>(null);
  const [progressUnread, setProgressUnread] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [websiteMessage, setWebsiteMessage] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [readyForKey, setReadyForKey] = useState<string | null>(null);
  const routeReadyKey = `${session?.user.id ?? 'signed-out'}:${enrolmentId}:${lessonId}:${refreshKey}`;

  useObserveInteractive((!configured || ready) && readyForKey === routeReadyKey);

  useFocusEffect(useCallback(() => {
    if (client && !ready) {
      setReadyForKey(null);
      setLoading(true);
      return;
    }
    if (!client || !session || !enrolmentId || !lessonId) {
      setLoading(false);
      setReadyForKey(routeReadyKey);
      return;
    }

    let active = true;
    setReadyForKey(null);
    setLoading(true);
    setError(null);
    setProgressUnread(false);
    setUncertain(false);
    void (async () => {
      const row = await fetchEnrolment(client, enrolmentId);
      if (!active) return;
      if (!row) {
        setEnrolment(null);
        setLesson(null);
        return;
      }

      const [lessonRow, access, progressState] = await Promise.all([
        fetchLesson(client, lessonId),
        canAccessLesson(client, row.learner_profile_id, lessonId),
        nativeFeatureState(client, 'learning.progress'),
      ]);
      if (!active) return;
      if (!lessonRow || lessonRow.courseVersionId !== row.course_version_id) {
        setEnrolment(null);
        setLesson(null);
        return;
      }

      const version = one(row.course_versions);
      const outline = flattenOutline(version?.course_sections ?? []);
      setEnrolment(row);
      setLesson(lessonRow);
      setCanAccess(access);
      setProgressFeatureState(progressState);
      setProgressOn(progressState === 'enabled');
      setNeighbours(lessonNeighbours(outline, lessonRow.id));

      if (progressState === 'enabled') {
        try {
          const rows = await fetchProgress(client, row.id);
          if (active) setProgressRow(rows.get(lessonRow.id) ?? null);
        } catch {
          if (active) setProgressUnread(true);
        }
      } else if (active) {
        setProgressRow(null);
      }
    })()
      .catch(() => { if (active) setError('This lesson could not be loaded. Check your connection and try again.'); })
      .finally(() => {
        if (active) {
          setLoading(false);
          setReadyForKey(routeReadyKey);
        }
      });

    return () => { active = false; };
  }, [client, ready, routeReadyKey, session]));

  async function toggleComplete() {
    if (!client || !session || !enrolment || !lesson || !progressOn || progressUnread || saving || uncertain || !canAccess) return;
    const nextStatus = progressRow?.status === 'completed' ? 'in_progress' : 'completed';
    setSaving(true);
    setError(null);
    try {
      const outcome = await recordLessonProgress(client, {
        userId: session.user.id,
        enrolmentId: enrolment.id,
        lessonId: lesson.id,
        status: nextStatus,
      });
      if (outcome.ok) {
        setProgressRow((current) => ({
          id: current?.id ?? '',
          lesson_id: lesson.id,
          status: nextStatus,
          progress_percent: nextStatus === 'completed' ? 100 : 0,
          last_video_position: current?.last_video_position ?? null,
          completed_at: nextStatus === 'completed' ? new Date().toISOString() : null,
          last_seen_at: new Date().toISOString(),
        }));
        return;
      }

      // A rejected response may have been lost after a database commit. Re-read
      // first; never submit the opposite state until the server's state is known.
      try {
        const current = await fetchProgress(client, enrolment.id);
        const saved = current.get(lesson.id) ?? null;
        setProgressRow(saved);
        if (saved?.status === nextStatus) return;
      } catch {
        // The same uncertainty state below applies when the confirmation read fails.
      }
      setUncertain(true);
      setError('We could not confirm whether progress was saved. Refresh this lesson before trying again.');
    } catch {
      setUncertain(true);
      setError('We could not confirm whether progress was saved. Refresh this lesson before trying again.');
    } finally {
      setSaving(false);
    }
  }

  async function openFullLessonOnWebsite() {
    const result = await openWebsitePath(
      `/learn/${encodeURIComponent(enrolmentId)}/lesson/${encodeURIComponent(lessonId)}`,
    );
    if (result === 'not_configured') {
      setWebsiteMessage('The website link is not configured in this build. Set EXPO_PUBLIC_SITE_URL in the EAS preview environment and rebuild.');
    } else if (result === 'failed') {
      setWebsiteMessage('The lesson could not be opened in your browser. Try again later.');
    } else {
      setWebsiteMessage(null);
    }
  }

  async function openResource(url: string) {
    try {
      await Linking.openURL(url);
    } catch {
      setError('This resource could not be opened. Try again later.');
    }
  }

  const course = enrolment ? one(enrolment.courses) : null;
  const done = progressRow?.status === 'completed';
  const location = neighbours && neighbours.index > 0 ? `Lesson ${neighbours.index} of ${neighbours.total}` : null;

  return (
    <AppScreen topSafeArea={false}>
      {!configured ? (
        <Notice title="Connect the learning service">The Supabase public URL and anon key are required to open lessons.</Notice>
      ) : null}
      {configured && !ready ? <StateBlock title="Checking your sign-in" detail="Your saved session is being restored securely." busy /> : null}
      {configured && ready && !session ? (
        <StateBlock
          title="Sign in to open this lesson"
          detail="Lesson access is checked for your account before any materials are shown."
          action={<SignInPrompt next={`/learn/${enrolmentId}/lesson/${lessonId}`} />}
        />
      ) : null}
      {configured && ready && session && loading ? <StateBlock title="Opening lesson" detail="Checking your course access." busy /> : null}
      {error && !lesson ? <StateBlock title="Lesson unavailable" detail={error} action={<AppButton title="Try again" icon="refresh-outline" tone="secondary" onPress={() => setRefreshKey((key) => key + 1)} />} /> : null}
      {configured && ready && session && !loading && !error && (!enrolment || !lesson) ? (
        <StateBlock title="Lesson not found" detail="This lesson does not belong to the course version available to this account." />
      ) : null}

      {lesson && enrolment ? (
        <>
          {course ? <Text style={styles.courseName}>{course.title}</Text> : null}
          {location ? <Text style={styles.location}>{location}{lesson.sectionTitle ? ` · ${lesson.sectionTitle}` : ''}</Text> : null}
          <PageIntro title={lesson.title} detail={lesson.description?.trim() || undefined} />

          {!canAccess ? (
            <Notice title="Materials are not available">
              This account can see the lesson details, but the learning service has not granted access to its materials.
            </Notice>
          ) : null}

          {progressFeatureState === 'disabled' ? (
            <Notice title="Progress tracking is switched off">
              The learning service is not recording lesson completion right now. Your lesson materials remain available where access permits.
            </Notice>
          ) : null}
          {progressFeatureState === 'unavailable' ? (
            <Notice title="Progress setting could not be checked" tone="warning">
              Completion controls stay hidden until the app can confirm whether progress tracking is enabled.
            </Notice>
          ) : null}
          {progressOn && progressUnread ? (
            <Notice title="Progress could not be read" tone="warning">
              Completion controls are hidden until the saved state can be confirmed.
            </Notice>
          ) : null}

          {progressOn && !progressUnread && canAccess ? (
            <Surface>
              <Text style={styles.progressHeading}>{done ? 'Lesson completed' : progressRow?.status === 'in_progress' ? 'Lesson in progress' : 'Ready when you are'}</Text>
              <AppButton
                title={saving ? 'Saving progress…' : done ? 'Undo completion' : 'Mark complete'}
                icon={saving ? 'hourglass-outline' : done ? 'checkmark-done-outline' : 'checkmark-circle-outline'}
                onPress={toggleComplete}
                disabled={saving || uncertain}
                tone={done ? 'secondary' : 'primary'}
              />
              {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
              {uncertain ? <AppButton title="Refresh lesson state" icon="refresh-outline" tone="quiet" onPress={() => setRefreshKey((key) => key + 1)} /> : null}
            </Surface>
          ) : null}

          <View style={styles.resources}>
            <Text style={styles.sectionHeading}>Learning materials</Text>
            {!canAccess ? null : lesson.resources.length === 0 ? (
              <Surface><Text style={styles.body}>No materials are available on this screen.</Text></Surface>
            ) : lesson.resources.map((resource) => {
              const url = safeHttpsUrl(resource.externalUrl);
              const mediaKind = nativeMediaKind({ resourceType: resource.resourceType, externalUrl: resource.externalUrl });
              return (
                <Surface key={resource.id}>
                  <Text style={styles.resourceName}>{resource.displayName}</Text>
                  {url ? (
                    <AppButton
                      title={mediaKind ? `Open ${mediaKind} link` : 'Open resource'}
                      icon="open-outline"
                      tone="secondary"
                      onPress={() => openResource(url)}
                    />
                  ) : resource.mediaAssetId ? (
                    <Text style={styles.muted}>Protected media playback is not included in this first native slice.</Text>
                  ) : (
                    <Text style={styles.muted}>No secure resource link is available here.</Text>
                  )}
                </Surface>
              );
            })}
          </View>

          <Surface>
            <Text style={styles.fullLessonHeading}>Need the full lesson player?</Text>
            <Text style={styles.muted}>Protected media playback, discussion, and additional study tools continue on the website. Your browser may ask you to sign in again.</Text>
            <AppButton title="Open this lesson on the website" icon="open-outline" tone="secondary" onPress={openFullLessonOnWebsite} />
            {websiteMessage ? <Text accessibilityRole="alert" style={styles.error}>{websiteMessage}</Text> : null}
          </Surface>

          {error && lesson ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

          <View style={styles.navigation}>
            {neighbours?.previous ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace({ pathname: '/learn/[enrolmentId]/lesson/[lessonId]', params: { enrolmentId, lessonId: neighbours.previous!.id } })}
                style={styles.navButton}
              >
                <View style={styles.navLabelRow}>
                  <Ionicons name="arrow-back-outline" size={14} color={colors.green} accessibilityElementsHidden />
                  <Text style={styles.navLabel}>Previous</Text>
                </View>
                <Text style={styles.navTitle} numberOfLines={2}>{neighbours.previous.title}</Text>
              </Pressable>
            ) : <View style={styles.navSpacer} />}
            {neighbours?.next ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace({ pathname: '/learn/[enrolmentId]/lesson/[lessonId]', params: { enrolmentId, lessonId: neighbours.next!.id } })}
                style={[styles.navButton, styles.navNext]}
              >
                <View style={[styles.navLabelRow, styles.navNextLabel]}>
                  <Text style={styles.navLabel}>Next</Text>
                  <Ionicons name="arrow-forward-outline" size={14} color={colors.green} accessibilityElementsHidden />
                </View>
                <Text style={styles.navTitle} numberOfLines={2}>{neighbours.next.title}</Text>
              </Pressable>
            ) : <View style={styles.navSpacer} />}
          </View>
          <Text style={styles.returnLink} onPress={() => router.replace({ pathname: '/learn/[enrolmentId]', params: { enrolmentId } })} accessibilityRole="link">Back to course outline</Text>
        </>
      ) : null}
    </AppScreen>
  );
}

function safeHttpsUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  courseName: { color: colors.muted, fontSize: 13, fontWeight: '700', writingDirection: 'auto' },
  location: { color: colors.green, fontSize: 12, fontWeight: '700' },
  progressHeading: { color: colors.greenDark, fontSize: 16, fontWeight: '700' },
  fullLessonHeading: { color: colors.greenDark, fontSize: 17, lineHeight: 23, fontWeight: '800' },
  sectionHeading: { color: colors.greenDark, fontSize: 21, fontWeight: '700' },
  resources: { gap: 11 },
  resourceName: { color: colors.text, fontSize: 16, lineHeight: 23, fontWeight: '700', writingDirection: 'auto' },
  body: { color: colors.text, fontSize: 15, lineHeight: 23 },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  error: { color: colors.danger, fontSize: 14, lineHeight: 20 },
  navigation: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  navButton: { flex: 1, minHeight: 64, padding: 12, borderRadius: radii.control, borderColor: colors.border, borderWidth: 1, backgroundColor: colors.surface, gap: 4 },
  navNext: { alignItems: 'flex-end' },
  navSpacer: { flex: 1 },
  navLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  navNextLabel: { justifyContent: 'flex-end' },
  navLabel: { color: colors.muted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  navTitle: { color: colors.green, fontSize: 14, lineHeight: 19, fontWeight: '700', writingDirection: 'auto' },
  returnLink: { color: colors.green, paddingVertical: 10, fontWeight: '700' },
  });
}
