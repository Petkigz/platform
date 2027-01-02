import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';

import { one } from '@ayahspring/learning-core/embed';
import { AssessmentQuiz } from '@/components/assessment-quiz';
import { SignInPrompt } from '@/components/auth-prompt';
import { AppButton, AppScreen, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import {
  assessmentTypeLabel,
  fetchAssessmentAttempts,
  fetchAssessmentForVersion,
  fetchAssessmentQuestions,
  fetchManualAssessmentFeedback,
  fetchSavedAssessmentAnswers,
  startAssessmentAttempt,
  type NativeAssessment,
  type NativeAssessmentAttempt,
  type NativeManualAssessmentFeedback,
  type NativeQuestion,
} from '@/lib/assessment-data';
import { fetchEnrolment, type NativeEnrolment } from '@/lib/learning-data';
import { nativeFeatureState, type NativeFeatureState } from '@/lib/native-settings';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { useSession } from '@/providers/session-provider';
import { type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

type AssessmentView = {
  enrolment: NativeEnrolment;
  assessment: NativeAssessment;
  questions: NativeQuestion[];
  attempts: NativeAssessmentAttempt[];
  activeAttempt: NativeAssessmentAttempt | null;
  savedAnswers: Record<string, unknown>;
  savedAnswersConfirmed: boolean;
  feedbackByAttempt: Record<string, NativeManualAssessmentFeedback[]>;
  feedbackPendingAttemptIds: string[];
  feedbackUnreadAttemptIds: string[];
  startLimitReached: boolean;
};

export default function AssessmentScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const params = useLocalSearchParams<{ enrolmentId: string; assessmentId: string }>();
  const enrolmentId = Array.isArray(params.enrolmentId) ? params.enrolmentId[0] ?? '' : params.enrolmentId;
  const assessmentId = Array.isArray(params.assessmentId) ? params.assessmentId[0] ?? '' : params.assessmentId;
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const [data, setData] = useState<AssessmentView | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [featureState, setFeatureState] = useState<NativeFeatureState>('unavailable');
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [readyForKey, setReadyForKey] = useState<string | null>(null);
  const routeReadyKey = `${session?.user.id ?? 'signed-out'}:${enrolmentId}:${assessmentId}:${refreshKey}`;

  useObserveInteractive((!configured || ready) && readyForKey === routeReadyKey);

  useFocusEffect(useCallback(() => {
    if (client && !ready) {
      setReadyForKey(null);
      setLoading(true);
      return;
    }
    if (!client || !session || !enrolmentId || !assessmentId) {
      setData(null);
      setLoading(false);
      setFeatureState('unavailable');
      setNotFound(false);
      setError(null);
      setReadyForKey(routeReadyKey);
      return;
    }

    let active = true;
    setReadyForKey(null);
    setData(null);
    setLoading(true);
    setFeatureState('unavailable');
    setNotFound(false);
    setError(null);

    void (async () => {
      // Read the flag first. A failed or off flag never falls through to the
      // assessment tables or attempt writer.
      const initialFeatureState = await nativeFeatureState(client, 'learning.assessments');
      if (active) setFeatureState(initialFeatureState);
      if (initialFeatureState !== 'enabled') return;

      const enrolment = await fetchEnrolment(client, enrolmentId);
      const version = enrolment ? one(enrolment.course_versions) : null;
      if (!enrolment || !version) {
        if (active) setNotFound(true);
        return;
      }

      const assessment = await fetchAssessmentForVersion(client, {
        assessmentId,
        courseVersionId: enrolment.course_version_id,
      });
      if (!assessment) {
        if (active) setNotFound(true);
        return;
      }

      const [questions, initialAttempts] = await Promise.all([
        fetchAssessmentQuestions(client, assessment.id),
        fetchAssessmentAttempts(client, {
          assessmentId: assessment.id,
          learnerProfileId: enrolment.learner_profile_id,
        }),
      ]);

      let attempts = initialAttempts;
      let openAttempt = attempts.find((attempt) =>
        attempt.course_enrolment_id === enrolment.id && attempt.status === 'in_progress') ?? null;
      let startLimitReached = false;
      const used = attempts.filter((attempt) => attempt.status !== 'abandoned').length;

      // Match the web learner flow: opening a populated assessment starts the
      // first attempt. Returning learners must explicitly start each later one.
      if (!openAttempt && questions.length > 0 && used === 0) {
        const latestFeatureState = await nativeFeatureState(client, 'learning.assessments');
        if (active) setFeatureState(latestFeatureState);
        if (latestFeatureState !== 'enabled') return;
        const started = await startAssessmentAttempt(client, {
          assessmentId: assessment.id,
          learnerProfileId: enrolment.learner_profile_id,
          enrolmentId: enrolment.id,
          attemptLimit: assessment.attempt_limit,
        });
        if (!started.ok) {
          if (started.reason === 'unavailable') throw new Error('Assessment could not be opened.');
          startLimitReached = true;
          try {
            attempts = await fetchAssessmentAttempts(client, {
              assessmentId: assessment.id,
              learnerProfileId: enrolment.learner_profile_id,
            });
          } catch {
            // The database already refused this start; do not offer an automatic retry.
          }
        } else {
          openAttempt = started.attempt;
          try {
            attempts = await fetchAssessmentAttempts(client, {
              assessmentId: assessment.id,
              learnerProfileId: enrolment.learner_profile_id,
            });
          } catch {
            attempts = [openAttempt, ...attempts];
          }
        }
      }

      const savedAnswers = openAttempt
        ? await fetchSavedAssessmentAnswers(client, openAttempt.id)
        : {};
      const gradedAttempts = attempts.filter((attempt) =>
        attempt.course_enrolment_id === enrolment.id && attempt.status === 'graded');
      const feedbackByAttempt: Record<string, NativeManualAssessmentFeedback[]> = {};
      const feedbackUnreadAttemptIds: string[] = [];
      await Promise.all(gradedAttempts.map(async (attempt) => {
        try {
          feedbackByAttempt[attempt.id] = await fetchManualAssessmentFeedback(client, attempt);
        } catch {
          feedbackUnreadAttemptIds.push(attempt.id);
        }
      }));
      if (!active) return;
      setData({
        enrolment,
        assessment,
        questions,
        attempts,
        activeAttempt: openAttempt,
        savedAnswers,
        savedAnswersConfirmed: true,
        feedbackByAttempt,
        feedbackPendingAttemptIds: [],
        feedbackUnreadAttemptIds,
        startLimitReached,
      });
    })()
      .catch(() => {
        if (active) setError('This assessment could not be loaded. Your saved answers and attempts remain on the server. Try again.');
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setReadyForKey(routeReadyKey);
        }
      });

    return () => { active = false; };
  }, [client, ready, routeReadyKey, session]));

  async function startAnotherAttempt() {
    if (!client || !data || busy || data.activeAttempt || data.questions.length === 0) return;
    setBusy(true);
    setError(null);
    const latestFeatureState = await nativeFeatureState(client, 'learning.assessments');
    if (latestFeatureState !== 'enabled') {
      setData(null);
      setFeatureState(latestFeatureState);
      setBusy(false);
      return;
    }
    const started = await startAssessmentAttempt(client, {
      assessmentId: data.assessment.id,
      learnerProfileId: data.enrolment.learner_profile_id,
      enrolmentId: data.enrolment.id,
      attemptLimit: data.assessment.attempt_limit,
    });
    if (!started.ok) {
      if (started.reason === 'limit') {
        let attempts = data.attempts;
        try {
          attempts = await fetchAssessmentAttempts(client, {
            assessmentId: data.assessment.id,
            learnerProfileId: data.enrolment.learner_profile_id,
          });
        } catch {
          // Keep the last confirmed history; the trigger remains authoritative.
        }
        setData({ ...data, attempts, startLimitReached: true });
        setBusy(false);
        return;
      }
      setError('A new attempt could not be opened. Check your connection and try again.');
      setBusy(false);
      return;
    }

    try {
      const [attempts, savedAnswers] = await Promise.all([
        fetchAssessmentAttempts(client, {
          assessmentId: data.assessment.id,
          learnerProfileId: data.enrolment.learner_profile_id,
        }),
        fetchSavedAssessmentAnswers(client, started.attempt.id),
      ]);
      setData({ ...data, attempts, activeAttempt: started.attempt, savedAnswers, savedAnswersConfirmed: true, startLimitReached: false });
    } catch {
      // The attempt exists even if its answer sheet could not be re-read.
      // Keep it visible so a refresh resumes it instead of creating another.
      setData({
        ...data,
        attempts: [started.attempt, ...data.attempts],
        activeAttempt: started.attempt,
        savedAnswers: {},
        savedAnswersConfirmed: false,
        startLimitReached: false,
      });
    } finally {
      setBusy(false);
    }
  }

  function onSubmitted(attempt: NativeAssessmentAttempt) {
    setData((current) => current ? {
      ...current,
      attempts: [attempt, ...current.attempts.filter((item) => item.id !== attempt.id)],
      activeAttempt: null,
      savedAnswers: {},
      feedbackPendingAttemptIds: attempt.status === 'graded'
        ? current.feedbackPendingAttemptIds.includes(attempt.id)
          ? current.feedbackPendingAttemptIds
          : [...current.feedbackPendingAttemptIds, attempt.id]
        : current.feedbackPendingAttemptIds.filter((id) => id !== attempt.id),
      feedbackUnreadAttemptIds: current.feedbackUnreadAttemptIds.filter((id) => id !== attempt.id),
    } : current);

    if (client && attempt.status === 'graded') {
      void fetchManualAssessmentFeedback(client, attempt)
        .then((feedback) => {
          setData((current) => current ? {
            ...current,
            feedbackByAttempt: { ...current.feedbackByAttempt, [attempt.id]: feedback },
            feedbackPendingAttemptIds: current.feedbackPendingAttemptIds.filter((id) => id !== attempt.id),
            feedbackUnreadAttemptIds: current.feedbackUnreadAttemptIds.filter((id) => id !== attempt.id),
          } : current);
        })
        .catch(() => {
          setData((current) => current ? {
            ...current,
            feedbackPendingAttemptIds: current.feedbackPendingAttemptIds.filter((id) => id !== attempt.id),
            feedbackUnreadAttemptIds: current.feedbackUnreadAttemptIds.includes(attempt.id)
              ? current.feedbackUnreadAttemptIds
              : [...current.feedbackUnreadAttemptIds, attempt.id],
          } : current);
        });
    }
  }

  const course = data ? one(data.enrolment.courses) : null;
  const usedAttempts = data?.attempts.filter((attempt) => attempt.status !== 'abandoned').length ?? 0;
  const attemptsForThisEnrolment = data?.attempts.filter((attempt) =>
    attempt.course_enrolment_id === data.enrolment.id && attempt.status !== 'abandoned') ?? [];
  const awaitingAttempts = attemptsForThisEnrolment.filter((attempt) =>
    attempt.status === 'submitted' || attempt.status === 'awaiting_manual_grading');
  const gradedAttempts = attemptsForThisEnrolment.filter((attempt) => attempt.status === 'graded');
  const attemptLimit = data?.assessment.attempt_limit ?? null;
  const limitReached = Boolean(data?.startLimitReached || (attemptLimit !== null && usedAttempts >= attemptLimit));
  const mayStartAnother = Boolean(data && !data.activeAttempt && data.questions.length > 0 && !limitReached && usedAttempts > 0);

  return (
    <AppScreen topSafeArea={false}>
      {!configured ? (
        <Notice title="Connect the learning service">
          Add the Supabase public URL and anon key to mobile/.env.local. Only the public anon key belongs in the app.
        </Notice>
      ) : null}
      {configured && !ready ? <StateBlock title="Checking your sign-in" detail="Your saved session is being restored securely." busy /> : null}
      {configured && ready && !session ? (
        <StateBlock
          title="Sign in to continue"
          detail="Your assessment attempts are protected by your account permissions."
          action={<SignInPrompt next={`/learn/${enrolmentId}/assessment/${assessmentId}`} />}
        />
      ) : null}
      {configured && ready && session && loading ? <StateBlock title="Opening assessment" detail="Checking your course and saved answers." busy /> : null}
      {featureState === 'disabled' ? (
        <StateBlock
          title="Assessments are turned off"
          detail="The learning service has disabled assessments. Your saved course remains available."
          action={<AppButton title="Back to course" icon="arrow-back-outline" tone="secondary" onPress={() => router.replace({ pathname: '/learn/[enrolmentId]', params: { enrolmentId } })} />}
        />
      ) : null}
      {featureState === 'unavailable' && configured && ready && session && !loading && !data ? (
        <StateBlock
          title="Assessment availability could not be checked"
          detail="The app could not confirm whether assessments are enabled. No new attempt has been opened."
          action={<AppButton title="Try again" icon="refresh-outline" tone="secondary" onPress={() => setRefreshKey((key) => key + 1)} />}
        />
      ) : null}
      {notFound ? <StateBlock title="Assessment not found" detail="This assessment is not available in the course version assigned to this learner." /> : null}
      {error && !data ? (
        <StateBlock
          title="Assessment unavailable"
          detail={error}
          action={<AppButton title="Try again" icon="refresh-outline" tone="secondary" onPress={() => setRefreshKey((key) => key + 1)} />}
        />
      ) : null}

      {data ? (
        <>
          <Text style={styles.courseName}>{course?.title ?? 'Your course'}</Text>
          <PageIntro
            eyebrow="Assessment"
            title={data.assessment.title}
            detail={data.assessment.instructions?.trim() || 'Read each question carefully. Your answers are saved to your account.'}
          />

          <View style={styles.badges}>
            <Text style={styles.badge}>{assessmentTypeLabel(data.assessment.type)}</Text>
            {data.assessment.pass_threshold !== null ? <Text style={styles.badgeNeutral}>Pass at {data.assessment.pass_threshold}%</Text> : null}
            {data.assessment.attempt_limit !== null ? <Text style={styles.badgeNeutral}>{usedAttempts} of {data.assessment.attempt_limit} attempts used</Text> : null}
          </View>

          {data.questions.length === 0 ? (
            <StateBlock title="No questions yet" detail="There are no questions available for this assessment. No attempt has been opened." />
          ) : null}

          {data.activeAttempt ? (
            <>
              <Surface style={styles.attemptCard}>
                <Text style={styles.attemptTitle}>Attempt {data.activeAttempt.attempt_number}</Text>
                <Text style={styles.body}>Your answers are saved as you go. The database enforces attempt limits and grades the submitted answers.</Text>
              </Surface>
              {data.savedAnswersConfirmed ? (
                <AssessmentQuiz
                  client={client!}
                  attempt={data.activeAttempt}
                  questions={data.questions}
                  initialAnswers={data.savedAnswers}
                  onSubmitted={onSubmitted}
                />
              ) : (
                <StateBlock
                  title="Saved answers need to be checked"
                  detail="Your open attempt is safe, but its answer sheet could not be confirmed. Refresh before continuing."
                  action={<AppButton title="Refresh assessment" icon="refresh-outline" tone="secondary" onPress={() => setRefreshKey((key) => key + 1)} />}
                />
              )}
            </>
          ) : null}

          {!data.activeAttempt && data.questions.length > 0 && limitReached ? (
            <Notice title="No attempts remaining" tone="warning">
              You have used all permitted attempts for this assessment. You can still review any results already recorded below.
            </Notice>
          ) : null}
          {mayStartAnother ? (
            <Surface style={styles.startCard}>
              <Text style={styles.attemptTitle}>Ready for another attempt?</Text>
              <Text style={styles.body}>Starting creates a new attempt. Your earlier answers and results will stay in your record.</Text>
              <AppButton title={busy ? 'Starting…' : 'Start another attempt'} icon={busy ? 'hourglass-outline' : 'refresh-outline'} onPress={startAnotherAttempt} disabled={busy} />
            </Surface>
          ) : null}
          {!data.activeAttempt && attemptsForThisEnrolment.length === 0 && usedAttempts > 0 ? (
            <Notice title="Attempts were used on an earlier enrolment">
              The limit applies to this learner across the assessment. No attempt history from another enrolment is shown here.
            </Notice>
          ) : null}
          {awaitingAttempts.length > 0 ? (
            <View style={styles.resultsSection}>
              <Text style={styles.resultsHeading}>Waiting for marking</Text>
              {awaitingAttempts.map((attempt) => (
                <Surface key={attempt.id}>
                  <View style={styles.resultTopline}>
                    <Text style={styles.attemptTitle}>Attempt {attempt.attempt_number}</Text>
                    <Text style={styles.resultStatus}>Awaiting teacher marking</Text>
                  </View>
                  <Text style={styles.muted}>Your answers have been submitted. The score will appear after marking is complete.</Text>
                  <AppButton title="Check for marks" icon="refresh-outline" tone="secondary" onPress={() => setRefreshKey((key) => key + 1)} />
                </Surface>
              ))}
            </View>
          ) : null}
          {gradedAttempts.length > 0 ? (
            <View style={styles.resultsSection}>
              <Text style={styles.resultsHeading}>Marked attempts</Text>
              {gradedAttempts.map((attempt) => (
                <AttemptResultCard
                  key={attempt.id}
                  attempt={attempt}
                  feedback={data.feedbackByAttempt[attempt.id] ?? []}
                  feedbackLoading={data.feedbackPendingAttemptIds.includes(attempt.id)}
                  feedbackUnavailable={data.feedbackUnreadAttemptIds.includes(attempt.id)}
                  onRefresh={() => setRefreshKey((key) => key + 1)}
                />
              ))}
            </View>
          ) : null}

          {error && data ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <Pressable
            accessibilityRole="link"
            onPress={() => router.replace({ pathname: '/learn/[enrolmentId]', params: { enrolmentId } })}
            style={styles.backButton}
          >
            <Text style={styles.backText}>Back to course outline</Text>
          </Pressable>
        </>
      ) : null}
    </AppScreen>
  );
}

function AttemptResultCard({
  attempt,
  feedback,
  feedbackLoading,
  feedbackUnavailable,
  onRefresh,
}: {
  attempt: NativeAssessmentAttempt;
  feedback: NativeManualAssessmentFeedback[];
  feedbackLoading: boolean;
  feedbackUnavailable: boolean;
  onRefresh: () => void;
}) {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <Surface>
      <View style={styles.resultTopline}>
        <Text style={styles.attemptTitle}>Attempt {attempt.attempt_number}</Text>
        <Text style={styles.resultStatus}>Marked</Text>
      </View>
      {attempt.score_earned !== null && attempt.score_possible !== null ? (
        <Text style={styles.body}>Score: {attempt.score_earned} of {attempt.score_possible}</Text>
      ) : null}
      {attempt.passed !== null ? (
        <Text style={attempt.passed ? styles.passed : styles.notPassed}>{attempt.passed ? 'Passed' : 'Not passed'}</Text>
      ) : null}
      {feedbackLoading ? (
        <Text style={styles.muted} accessibilityLiveRegion="polite">Loading teacher feedback…</Text>
      ) : feedbackUnavailable ? (
        <View style={styles.feedbackSection}>
          <Text style={styles.muted}>Teacher feedback could not be loaded just now.</Text>
          <AppButton title="Refresh results" icon="refresh-outline" tone="secondary" onPress={onRefresh} />
        </View>
      ) : feedback.length > 0 ? (
        <View style={styles.feedbackSection}>
          <Text style={styles.feedbackHeading}>Teacher feedback</Text>
          {feedback.map((item, index) => (
            <View key={`${attempt.id}-${index}`} style={styles.feedbackItem}>
              {item.prompt ? <Text style={styles.feedbackPrompt}>{item.prompt}</Text> : null}
              <Text style={styles.feedbackText}>{item.feedback}</Text>
              {item.score !== null && item.points !== null ? (
                <Text style={styles.muted}>Score: {item.score} of {item.points}</Text>
              ) : null}
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.muted}>No teacher comment was added to this attempt.</Text>
      )}
    </Surface>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  courseName: { color: colors.muted, fontSize: 13, fontWeight: '700', writingDirection: 'auto' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: { overflow: 'hidden', color: colors.buttonText, backgroundColor: colors.green, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, fontSize: 12, fontWeight: '800' },
  badgeNeutral: { overflow: 'hidden', color: colors.greenDark, backgroundColor: colors.softGreen, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, fontSize: 12, fontWeight: '700' },
  attemptCard: { gap: 7 },
  startCard: { gap: 9 },
  attemptTitle: { color: colors.greenDark, fontSize: 16, lineHeight: 23, fontWeight: '800' },
  body: { color: colors.text, fontSize: 14, lineHeight: 21 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  resultsSection: { gap: 10 },
  resultsHeading: { color: colors.greenDark, fontSize: 20, lineHeight: 27, fontWeight: '700' },
  resultTopline: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  resultStatus: { color: colors.muted, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  feedbackSection: { gap: 8, paddingTop: 3 },
  feedbackHeading: { color: colors.greenDark, fontSize: 14, fontWeight: '800' },
  feedbackItem: { gap: 5, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: 9 },
  feedbackPrompt: { color: colors.muted, fontSize: 13, lineHeight: 19, fontWeight: '700', writingDirection: 'auto' },
  feedbackText: { color: colors.text, fontSize: 14, lineHeight: 21, writingDirection: 'auto' },
  passed: { color: colors.green, fontSize: 14, fontWeight: '800' },
  notPassed: { color: colors.warning, fontSize: 14, fontWeight: '800' },
  error: { color: colors.danger, fontSize: 14, lineHeight: 21 },
  backButton: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  backText: { color: colors.green, fontWeight: '700', paddingVertical: 10 },
  });
}
