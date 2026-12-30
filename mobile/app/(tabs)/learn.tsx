import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import { SignInPrompt } from '@/components/auth-prompt';
import { AppScreen, BrandHeader, Notice, PageIntro, StateBlock } from '@/components/ui';
import { fetchMyEnrolments, related, type NativeEnrolmentSummary } from '@/lib/learning-data';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { useSession } from '@/providers/session-provider';
import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

const STATUS: Record<string, string> = {
  active: 'In progress',
  completed: 'Completed',
  withdrawn: 'Withdrawn',
  suspended: 'Paused',
  expired: 'Expired',
};

export default function LearningScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const [enrolments, setEnrolments] = useState<NativeEnrolmentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [readyForKey, setReadyForKey] = useState<string | null>(null);
  const routeReadyKey = `${session?.user.id ?? 'signed-out'}:${refreshKey}`;

  useObserveInteractive((!configured || ready) && readyForKey === routeReadyKey);

  useFocusEffect(useCallback(() => {
    if (client && !ready) {
      setReadyForKey(null);
      setLoading(true);
      return;
    }
    if (!client || !session) {
      setEnrolments([]);
      setLoading(false);
      setReadyForKey(routeReadyKey);
      return;
    }

    let active = true;
    setReadyForKey(null);
    setLoading(true);
    setError(null);
    void fetchMyEnrolments(client)
      .then((rows) => { if (active) setEnrolments(rows); })
      .catch(() => { if (active) setError('Your learning could not be loaded just now. Please try again.'); })
      .finally(() => {
        if (active) {
          setLoading(false);
          setReadyForKey(routeReadyKey);
        }
      });

    return () => { active = false; };
  }, [client, ready, routeReadyKey, session]));

  return (
    <AppScreen>
      <BrandHeader subtitle="Your learning space" />
      <PageIntro
        eyebrow="Learning"
        title="Pick up where you left off"
        detail="Your enrolled courses and the learners you can support appear here."
      />

      {!configured ? (
        <Notice title="Connect the learning service">
          Add the Supabase public URL and anon key to mobile/.env.local to load learning records.
        </Notice>
      ) : null}

      {configured && !ready ? <StateBlock title="Checking your sign-in" detail="Your saved session is being restored securely." busy /> : null}

      {configured && ready && !session ? (
        <>
          <StateBlock
            title="Sign in to see your courses"
            detail="Course access is tied to your account and checked by the learning service."
            action={<SignInPrompt next="/learn" />}
          />
        </>
      ) : null}

      {configured && ready && session && loading ? (
        <StateBlock title="Loading your learning" detail="Your courses are on their way." busy />
      ) : null}

      {error ? (
        <StateBlock
          title="Your learning is unavailable"
          detail={error}
          action={<Text onPress={() => setRefreshKey((key) => key + 1)} accessibilityRole="button" style={styles.retry}>Try again</Text>}
        />
      ) : null}

      {configured && ready && session && !loading && !error && enrolments.length === 0 ? (
        <StateBlock
          title="No courses yet"
          detail="When you join a course, it will be ready here."
          action={<Text onPress={() => router.push('/catalogue')} accessibilityRole="link" style={styles.retry}>Explore courses</Text>}
        />
      ) : null}

      {configured && ready && session && !loading && !error && enrolments.length > 0 ? (
        <View style={styles.list}>
          {enrolments.map((enrolment) => {
            const course = related(enrolment.courses);
            const version = related(enrolment.course_versions);
            const learner = related(enrolment.learner_profiles);
            const name = learner?.display_name?.trim();
            return (
              <Pressable
                key={enrolment.id}
                accessibilityRole="button"
                accessibilityLabel={`Open ${course?.title ?? 'course'}${name ? ` for ${name}` : ''}`}
                onPress={() => router.push({ pathname: '/learn/[enrolmentId]', params: { enrolmentId: enrolment.id } })}
                style={({ pressed }) => [styles.courseCard, pressed ? styles.pressed : null]}
              >
                <View style={styles.metaRow}>
                  <Text style={styles.status}>{STATUS[enrolment.status] ?? enrolment.status}</Text>
                  {version?.language ? <Text style={styles.language}>{version.language.toUpperCase()}</Text> : null}
                </View>
                <Text style={styles.courseTitle} numberOfLines={2}>{course?.title ?? 'Course'}</Text>
                {name ? <Text style={styles.learner}>Learning for {name}</Text> : null}
                {version?.version_number ? <Text style={styles.version}>Course version {version.version_number}</Text> : null}
                <Text style={styles.link}>Open course outline ›</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </AppScreen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  list: { gap: 12 },
  courseCard: {
    padding: 17,
    gap: 9,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.78 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  status: { color: colors.green, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  language: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  courseTitle: { color: colors.greenDark, fontSize: 20, lineHeight: 27, fontWeight: '700', writingDirection: 'auto' },
  learner: { color: colors.text, fontSize: 14, lineHeight: 20 },
  version: { color: colors.muted, fontSize: 13 },
  link: { color: colors.green, fontSize: 14, fontWeight: '700', marginTop: 3 },
  retry: { color: colors.green, fontWeight: '700', fontSize: 15, paddingVertical: 8 },
  });
}
