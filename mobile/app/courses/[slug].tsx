import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { displayVersion, subjectNames } from '@ayahspring/learning-core/catalogue';
import {
  AppButton,
  AppScreen,
  Notice,
  PageIntro,
  StateBlock,
  Surface,
} from '@/components/ui';
import {
  claimOwnLearnerProfile,
  enrolLearnerInFreeCourse,
  fetchEnrollableLearners,
  findExistingEnrolment,
  formatNativePrice,
  resolveNativeOffering,
  type EnrollableLearner,
  type NativeOffering,
} from '@/lib/enrolment-data';
import { openWebsitePath } from '@/lib/native-links';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { fetchCourseBySlug, type NativeCourse } from '@/lib/learning-data';
import { useSession } from '@/providers/session-provider';
import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

const AUDIENCE: Record<string, string> = {
  child: 'Young learners',
  adult: 'Adults',
  both: 'All ages',
};

const DIFFICULTY: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export default function CourseDetailScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const params = useLocalSearchParams<{ slug: string }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] ?? '' : params.slug;
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const [course, setCourse] = useState<NativeCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [courseReadyForSlug, setCourseReadyForSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [learners, setLearners] = useState<EnrollableLearner[]>([]);
  const [learnersLoading, setLearnersLoading] = useState(false);
  const [learnerError, setLearnerError] = useState<string | null>(null);
  const [selectedLearnerId, setSelectedLearnerId] = useState('');
  const [offering, setOffering] = useState<NativeOffering | null>(null);
  const [offeringLoading, setOfferingLoading] = useState(false);
  const [existingEnrolmentId, setExistingEnrolmentId] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [guardianReviewNeeded, setGuardianReviewNeeded] = useState(false);

  useObserveInteractive((!configured || ready) && courseReadyForSlug === slug);

  useEffect(() => {
    if (!client || !slug) {
      setLoading(false);
      setCourse(null);
      setCourseReadyForSlug(slug);
      return;
    }
    let active = true;
    setLoading(true);
    setCourseReadyForSlug(null);
    setCourse(null);
    setError(null);
    void fetchCourseBySlug(client, slug)
      .then((value) => { if (active) setCourse(value); })
      .catch(() => { if (active) setError('The course could not be loaded. Check your connection and try again.'); })
      .finally(() => {
        if (active) {
          setLoading(false);
          setCourseReadyForSlug(slug);
        }
      });
    return () => { active = false; };
  }, [client, slug]);

  useEffect(() => {
    if (!client || !session) {
      setLearners([]);
      setSelectedLearnerId('');
      setLearnerError(null);
      setLearnersLoading(false);
      return;
    }

    let active = true;
    setLearnersLoading(true);
    setLearnerError(null);
    void fetchEnrollableLearners(client, session.user.id)
      .then((rows) => {
        if (!active) return;
        setLearners(rows);
        setSelectedLearnerId((current) => rows.some((row) => row.id === current) ? current : rows[0]?.id ?? '');
      })
      .catch(() => {
        if (active) setLearnerError('Learner choices could not be loaded. Please try again.');
      })
      .finally(() => {
        if (active) setLearnersLoading(false);
      });

    return () => { active = false; };
  }, [client, session]);

  const version = course ? displayVersion(course) : null;

  useEffect(() => {
    if (!client || !course || !version) {
      setOffering(null);
      setExistingEnrolmentId(null);
      return;
    }

    let active = true;
    const learnerProfileId = session ? selectedLearnerId || null : null;
    setOffering(null);
    setOfferingLoading(true);
    setExistingEnrolmentId(null);
    setActionMessage(null);
    setGuardianReviewNeeded(false);

    void (async () => {
      const nextOffering = await resolveNativeOffering(client, {
        courseId: course.id,
        versionId: version.id,
        learnerProfileId,
      });
      const enrolmentId = learnerProfileId
        ? await findExistingEnrolment(client, { courseId: course.id, learnerProfileId })
        : null;
      if (!active) return;
      setOffering(nextOffering);
      setExistingEnrolmentId(enrolmentId);
    })()
      .catch(() => {
        if (active) setOffering({ kind: 'unavailable' });
      })
      .finally(() => {
        if (active) setOfferingLoading(false);
      });

    return () => { active = false; };
  }, [client, course, session, selectedLearnerId, version]);

  const sections = [...(version?.course_sections ?? [])].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
  const subjects = version ? subjectNames(version) : [];
  const lessonCount = sections.reduce((count, section) => count + (section.lessons?.length ?? 0), 0);
  const selectedLearner = learners.find((learner) => learner.id === selectedLearnerId) ?? null;
  const hasSelfLearner = learners.some((learner) => learner.isSelf);

  async function finishFreeEnrolment(learnerProfileId: string) {
    if (!client || !course || !version) return;
    const outcome = await enrolLearnerInFreeCourse(client, {
      courseId: course.id,
      versionId: version.id,
      learnerProfileId,
    });
    if (!outcome.ok) {
      setGuardianReviewNeeded(outcome.code === 'guardian_verification_required');
      setActionMessage(
        outcome.code === 'guardian_verification_required'
          ? 'A verified parent or guardian must complete the consent review before this child can enrol.'
          : outcome.code === 'no_learner_profile'
            ? 'Set up a learner profile before enrolling.'
            : 'This course is not available for free enrolment right now.',
      );
      return;
    }
    setSelectedLearnerId(learnerProfileId);
    setExistingEnrolmentId(outcome.enrolmentId);
    router.push({ pathname: '/learn/[enrolmentId]', params: { enrolmentId: outcome.enrolmentId } });
  }

  async function startFreeEnrolment() {
    if (!client || !course || !version || enrolling) return;
    if (!session) {
      router.push({ pathname: '/sign-in', params: { next: `/courses/${course.slug}` } });
      return;
    }
    if (offering?.kind !== 'free') return;

    setEnrolling(true);
    setActionMessage(null);
    setGuardianReviewNeeded(false);
    try {
      if (selectedLearnerId) {
        await finishFreeEnrolment(selectedLearnerId);
        return;
      }

      // This is an explicit action: the profile is not created just by visiting
      // a course. The writer is idempotent and refuses archived profiles.
      const learnerProfileId = await claimOwnLearnerProfile(client);
      if (!learnerProfileId) {
        setActionMessage('Your learner profile could not be set up. Please try again or use the website account page.');
        return;
      }
      const self: EnrollableLearner = {
        id: learnerProfileId,
        name: session.user.email ?? 'My learning',
        isSelf: true,
        ageBand: null,
      };
      setLearners((current) => current.some((row) => row.id === learnerProfileId) ? current : [self, ...current]);
      await finishFreeEnrolment(learnerProfileId);
    } catch {
      setActionMessage('The enrolment could not be confirmed. Check your connection and try again.');
    } finally {
      setEnrolling(false);
    }
  }

  async function openWebsiteCheckout() {
    if (!course) return;
    const result = await openWebsitePath(`/courses/${encodeURIComponent(course.slug)}/buy`);
    if (result === 'not_configured') {
      setActionMessage('Website checkout is not connected in this build. Set EXPO_PUBLIC_SITE_URL in the EAS preview environment and rebuild.');
    } else if (result === 'failed') {
      setActionMessage('The website checkout could not be opened on this device.');
    }
  }

  async function openGuardianConsent() {
    const result = await openWebsitePath('/family/guardians');
    if (result === 'not_configured') {
      setActionMessage('Family consent review is on the website. Set EXPO_PUBLIC_SITE_URL in the EAS preview environment and rebuild.');
    } else if (result === 'failed') {
      setActionMessage('Family consent review could not be opened on this device.');
    }
  }

  async function openWebsiteLearning() {
    const result = await openWebsitePath('/learn');
    if (result === 'not_configured') {
      setActionMessage('Your learning page is on the website. Set EXPO_PUBLIC_SITE_URL in the EAS preview environment and rebuild.');
    } else if (result === 'failed') {
      setActionMessage('Your learning page could not be opened on this device.');
    }
  }

  function goToEnrolment() {
    if (existingEnrolmentId) {
      router.push({ pathname: '/learn/[enrolmentId]', params: { enrolmentId: existingEnrolmentId } });
    } else {
      router.push('/learn');
    }
  }

  return (
    <AppScreen topSafeArea={false}>
      {!configured ? (
        <Notice title="Course data is not connected">
          Add the mobile app’s public Supabase URL and anon key to the EAS preview environment, then rebuild to load course details and enrolment actions.
        </Notice>
      ) : null}

      {loading ? <StateBlock title="Loading course" detail="Course details are on their way." busy /> : null}
      {error ? <StateBlock title="Course unavailable" detail={error} action={<AppButton title="Try again" icon="refresh-outline" tone="secondary" onPress={() => router.replace({ pathname: '/courses/[slug]', params: { slug } })} />} /> : null}
      {configured && !loading && !error && !course ? (
        <StateBlock title="Course not found" detail="This course is not currently available in the catalogue." />
      ) : null}

      {course && version ? (
        <>
          <PageIntro
            eyebrow={subjects[0] ? `COURSE · ${subjects[0]}` : 'COURSE DETAILS'}
            title={course.title}
            detail={course.description?.trim() || 'A published course outline.'}
          />

          <View style={styles.badges}>
            <Text style={styles.badge}>{AUDIENCE[course.audience] ?? course.audience}</Text>
            <Text style={styles.badge}>{DIFFICULTY[course.difficulty] ?? course.difficulty}</Text>
            <Text style={styles.badgeNeutral}>{version.language.toUpperCase()}</Text>
            {course.age_bands?.map((band) => <Text key={band} style={styles.badgeNeutral}>{band}</Text>)}
            {subjects.map((name) => <Text key={name} style={styles.badgeNeutral}>{name}</Text>)}
          </View>

          <View style={styles.stats}>
            <Stat value={String(sections.length)} label="Sections" />
            <Stat value={String(lessonCount)} label="Lessons" />
            <Stat value={`v${version.version_number}`} label="Current version" />
          </View>

          <Surface style={styles.actionCard}>
            <View style={styles.actionHeading}>
              <View style={styles.actionCopy}>
                <Text style={styles.eyebrow}>COURSE ACCESS</Text>
                <Text style={styles.actionTitle}>{accessTitle(offering, offeringLoading)}</Text>
              </View>
              <Text style={styles.priceLabel}>{priceLabel(offering, offeringLoading)}</Text>
            </View>

            {session && !learnersLoading && !learnerError ? (
              <View style={styles.learnerPicker}>
                <Text style={styles.pickerLabel}>Who is learning?</Text>
                <View style={styles.learnerChoices}>
                  {!hasSelfLearner ? (
                    <Pressable
                      accessibilityRole="radio"
                      accessibilityState={{ selected: !selectedLearnerId }}
                      onPress={() => setSelectedLearnerId('')}
                      style={({ pressed }) => [styles.learnerChoice, !selectedLearnerId ? styles.learnerChoiceSelected : null, pressed ? styles.pressed : null]}
                    >
                      <Text style={[styles.learnerName, !selectedLearnerId ? styles.learnerNameSelected : null]}>Me</Text>
                      <Text style={[styles.learnerAge, !selectedLearnerId ? styles.learnerAgeSelected : null]}>new profile</Text>
                    </Pressable>
                  ) : null}
                  {learners.map((learner) => {
                    const selected = learner.id === selectedLearnerId;
                    return (
                      <Pressable
                        key={learner.id}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        onPress={() => setSelectedLearnerId(learner.id)}
                        style={({ pressed }) => [styles.learnerChoice, selected ? styles.learnerChoiceSelected : null, pressed ? styles.pressed : null]}
                      >
                        <Text style={[styles.learnerName, selected ? styles.learnerNameSelected : null]}>
                          {learner.isSelf ? 'Me' : learner.name}
                        </Text>
                        {!learner.isSelf && learner.ageBand ? (
                          <Text style={[styles.learnerAge, selected ? styles.learnerAgeSelected : null]}>{learner.ageBand}</Text>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {learnersLoading || offeringLoading ? (
              <StateBlock title="Checking course access" detail="The course and learner permissions are being confirmed." busy />
            ) : null}

            {learnerError ? <Text accessibilityRole="alert" style={styles.error}>{learnerError}</Text> : null}

            {!offeringLoading && session && !learnersLoading && !hasSelfLearner && !selectedLearnerId && offering?.kind === 'free' ? (
              <Text style={styles.body}>Your learner profile will be created when you enrol for yourself.</Text>
            ) : null}

            {!session && !offeringLoading ? (
              <AppButton
                title={offering?.kind === 'paid' ? 'Sign in to continue' : 'Sign in to enrol'}
                icon="log-in-outline"
                onPress={() => router.push({ pathname: '/sign-in', params: { next: `/courses/${course.slug}` } })}
              />
            ) : null}

            {session && existingEnrolmentId ? (
              <AppButton title="Continue learning" icon="book-outline" onPress={goToEnrolment} />
            ) : null}

            {session && !existingEnrolmentId && offering?.kind === 'free' ? (
              <AppButton
                title={enrolling ? 'Enrolling…' : 'Enrol for free'}
                icon={enrolling ? 'hourglass-outline' : 'add-circle-outline'}
                onPress={startFreeEnrolment}
                disabled={enrolling || learnersLoading || offeringLoading || Boolean(learnerError)}
              />
            ) : null}

            {offering?.kind === 'paid' ? (
              <>
                <Notice title="Paid course">
                  Payments open through the website. The mobile app will not take or save payment details, and your browser may ask you to sign in again.
                </Notice>
                <AppButton title="Continue to website checkout" icon="card-outline" onPress={openWebsiteCheckout} />
              </>
            ) : null}

            {offering?.kind === 'entitled' && !existingEnrolmentId ? (
              <>
                <Notice title="Course access is included">
                  Your account has access, but a course enrolment is not linked yet. Check your learning page or contact support.
                </Notice>
                <AppButton title="Open learning on the website" icon="open-outline" tone="secondary" onPress={openWebsiteLearning} />
              </>
            ) : null}

            {offering?.kind === 'not_sold_here' ? (
              <Notice title="Not available in your market" tone="warning">
                This course has a price, but no one-time offer is available for your account’s market. No payment has been taken.
              </Notice>
            ) : null}

            {offering?.kind === 'unavailable' ? (
              <Notice title="Course access could not be checked" tone="warning">
                Try again later. No enrolment or payment was made.
              </Notice>
            ) : null}

            {actionMessage ? <Text accessibilityRole="alert" style={styles.error}>{actionMessage}</Text> : null}
            {guardianReviewNeeded ? (
              <AppButton title="Review family consent on the website" icon="shield-checkmark-outline" tone="secondary" onPress={openGuardianConsent} />
            ) : null}
            {session && !learnersLoading && hasSelfLearner && !selectedLearner ? (
              <Text style={styles.bodyMuted}>Choose a learner before enrolling.</Text>
            ) : null}
          </Surface>

          <View style={styles.outlineSection}>
            <Text style={styles.sectionHeading}>Course outline</Text>
            {sections.length === 0 ? (
              <Surface><Text style={styles.body}>No outline is available yet.</Text></Surface>
            ) : sections.map((section, sectionIndex) => {
              const lessons = [...(section.lessons ?? [])].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
              return (
                <Surface key={section.id} style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>
                    {sectionIndex + 1}. {section.title?.trim() || 'Section'}
                  </Text>
                  {lessons.length === 0 ? <Text style={styles.bodyMuted}>No lessons listed.</Text> : null}
                  {lessons.map((lesson, lessonIndex) => (
                    <View key={lesson.id} style={styles.lessonRow}>
                      <Text style={styles.lessonNumber}>{lessonIndex + 1}</Text>
                      <Text style={styles.lessonTitle}>{lesson.title?.trim() || 'Untitled lesson'}</Text>
                    </View>
                  ))}
                </Surface>
              );
            })}
          </View>
        </>
      ) : null}
    </AppScreen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function accessTitle(offering: NativeOffering | null, loading: boolean): string {
  if (loading || !offering) return 'Checking availability';
  if (offering.kind === 'free') return 'Start learning for free';
  if (offering.kind === 'paid') return 'Choose how to enrol';
  if (offering.kind === 'entitled') return 'Included with your access';
  if (offering.kind === 'not_sold_here') return 'Offer unavailable';
  return 'Access unavailable';
}

function priceLabel(offering: NativeOffering | null, loading: boolean): string {
  if (loading || !offering) return '…';
  if (offering.kind === 'free') return 'FREE';
  if (offering.kind === 'paid') return formatNativePrice(offering.amountMinor, offering.currencyCode);
  if (offering.kind === 'entitled') return 'INCLUDED';
  if (offering.kind === 'not_sold_here') return 'UNAVAILABLE';
  return 'CHECK LATER';
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  badge: { overflow: 'hidden', paddingHorizontal: 11, paddingVertical: 7, borderRadius: radii.pill, color: colors.greenDark, backgroundColor: colors.greenSoft, fontSize: 12, fontWeight: '800' },
  badgeNeutral: { overflow: 'hidden', paddingHorizontal: 11, paddingVertical: 7, borderRadius: radii.pill, color: colors.muted, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, fontSize: 12, fontWeight: '700' },
  stats: { flexDirection: 'row', gap: 9 },
  stat: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 13, borderWidth: 1, borderColor: colors.border, borderRadius: 15, backgroundColor: colors.surface },
  statValue: { color: colors.greenDark, fontSize: 19, fontWeight: '900' },
  statLabel: { color: colors.muted, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  actionCard: { padding: 18, borderRadius: 22, gap: 13, shadowColor: colors.greenDark, shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 7 }, elevation: 2 },
  actionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  actionCopy: { flex: 1, gap: 4 },
  eyebrow: { color: colors.green, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
  actionTitle: { color: colors.greenDark, fontSize: 17, lineHeight: 22, fontWeight: '800' },
  priceLabel: { color: colors.greenDark, fontSize: 13, fontWeight: '900', textAlign: 'right' },
  learnerPicker: { gap: 8 },
  pickerLabel: { color: colors.text, fontSize: 13, fontWeight: '800' },
  learnerChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  learnerChoice: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.border, borderRadius: radii.pill, backgroundColor: colors.surface },
  learnerChoiceSelected: { borderColor: colors.green, backgroundColor: colors.green },
  learnerName: { color: colors.greenDark, fontSize: 13, fontWeight: '700' },
  learnerNameSelected: { color: colors.buttonText },
  learnerAge: { color: colors.muted, fontSize: 11 },
  learnerAgeSelected: { color: colors.buttonText },
  error: { color: colors.danger, fontSize: 14, lineHeight: 20 },
  outlineSection: { gap: 12 },
  sectionHeading: { color: colors.greenDark, fontSize: 22, lineHeight: 28, fontWeight: '800' },
  sectionCard: { borderRadius: 18 },
  sectionTitle: { color: colors.text, fontSize: 16, lineHeight: 23, fontWeight: '800' },
  lessonRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, paddingVertical: 9, borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth },
  lessonNumber: { minWidth: 24, color: colors.muted, fontVariant: ['tabular-nums'] },
  lessonTitle: { flex: 1, color: colors.text, lineHeight: 22, writingDirection: 'auto' },
  body: { color: colors.text, fontSize: 14, lineHeight: 21 },
  bodyMuted: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  pressed: { opacity: 0.78 },
  });
}
