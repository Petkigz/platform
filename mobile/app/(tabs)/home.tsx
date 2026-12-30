import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';

import {
  disciplines,
  fetchSubjectAreas,
  type SubjectArea,
} from '@ayahspring/learning-core/catalogue';
import { AppButton, AppScreen, BrandHeader, Notice, Surface } from '@/components/ui';
import { useSession } from '@/providers/session-provider';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

const ASSURANCES = [
  {
    title: 'Reviewed before it is listed',
    body: 'Courses come from qualified teachers and are approved by someone authorised for the subject.',
  },
  {
    title: 'A child’s login is made by their guardian',
    body: 'A child learns under a parent’s account by default. A child is never asked for an email address.',
  },
  {
    title: 'A certificate that can still be checked',
    body: 'Each certificate carries a number anyone can look up, even if the course is later withdrawn.',
  },
] as const;

const STEPS = [
  {
    number: '01',
    title: 'Choose who is learning',
    body: 'Study for yourself or support a child you are responsible for.',
  },
  {
    number: '02',
    title: 'Learn at your own pace',
    body: 'Work through lessons and practice at your own pace; available tools vary by course.',
  },
  {
    number: '03',
    title: 'Keep your learning together',
    body: 'Enrolments, progress records, and certificates that are issued stay tied to the learner account.'
  },
] as const;

export default function HomeScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const { width } = useWindowDimensions();
  const isTablet = width >= 720;
  const [subjects, setSubjects] = useState<SubjectArea[]>([]);
  const [subjectsReady, setSubjectsReady] = useState(false);

  useObserveInteractive(ready && subjectsReady);

  useEffect(() => {
    if (!client) {
      setSubjects([]);
      setSubjectsReady(true);
      return;
    }

    let active = true;
    setSubjectsReady(false);
    void fetchSubjectAreas(client)
      .then((rows) => {
        if (active) setSubjects(disciplines(rows));
      })
      .catch(() => {
        if (active) setSubjects([]);
      })
      .finally(() => {
        if (active) setSubjectsReady(true);
      });

    return () => {
      active = false;
    };
  }, [client]);

  function openCatalogue(audience?: 'child' | 'adult', subject?: string) {
    router.push({
      pathname: '/catalogue',
      params: {
        ...(audience ? { audience } : {}),
        ...(subject ? { subject } : {}),
      },
    });
  }

  return (
    <AppScreen contentStyle={styles.screenContent}>
      <BrandHeader subtitle="Learning for every stage" />

      <View style={styles.hero}>
        <View style={styles.motif} accessibilityElementsHidden>
          <View style={styles.motifOuter} />
          <View style={styles.motifMiddle} />
          <View style={styles.motifStar} />
          <View style={styles.motifCentre} />
        </View>
        <Text style={styles.eyebrow}>ISLAMIC LEARNING, WORLDWIDE</Text>
        <Text style={styles.heroTitle}>Learn your deen, at the pace that suits you.</Text>
        <Text style={styles.heroBody}>
          Qur’an, Arabic, Fiqh, Hadith and more — taught by qualified teachers to children and adults, wherever you are.
        </Text>
        <View style={styles.heroActions}>
          <AppButton title="Browse the catalogue" icon="compass-outline" onPress={() => openCatalogue()} />
          <AppButton
            title={session ? 'Continue learning' : 'Sign in'}
            icon={session ? 'book-outline' : 'log-in-outline'}
            tone="secondary"
            onPress={() => router.push(session ? '/learn' : { pathname: '/sign-in', params: { next: '/learn' } })}
            disabled={configured && !ready}
          />
        </View>
        <Text style={styles.heroNote}>
          Looking costs nothing. A child is never asked for an email address.
        </Text>
      </View>

      {!configured ? (
        <Notice title="Course data is not connected yet">
          Add the mobile app’s public Supabase URL and anon key to the EAS preview environment, then rebuild to load live courses and account data.
        </Notice>
      ) : null}

      <Surface style={styles.assuranceCard}>
        <Text style={styles.eyebrow}>WHAT THAT MEANS</Text>
        <Text style={styles.sectionTitle}>Three things the platform refuses to do</Text>
        <View style={styles.assuranceList}>
          {ASSURANCES.map((item, index) => (
            <View key={item.title} style={styles.assuranceRow}>
              <Text style={styles.assuranceNumber}>{String(index + 1).padStart(2, '0')}</Text>
              <View style={styles.assuranceCopy}>
                <Text style={styles.assuranceTitle}>{item.title}</Text>
                <Text style={styles.body}>{item.body}</Text>
              </View>
            </View>
          ))}
        </View>
      </Surface>

      <View style={styles.section}>
        <View style={styles.sectionHeadingRow}>
          <View style={styles.sectionHeadingCopy}>
            <Text style={styles.eyebrow}>START WITH WHAT FITS</Text>
            <Text style={styles.sectionTitle}>What you can study</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Browse all courses"
            onPress={() => openCatalogue()}
            style={({ pressed }) => [styles.textAction, pressed ? styles.pressed : null]}
          >
            <Text style={styles.textActionLabel}>All courses ›</Text>
          </Pressable>
        </View>

        {subjects.length > 0 ? (
          <View style={styles.subjects}>
            {subjects.slice(0, 8).map((subject) => (
              <Pressable
                key={subject.id}
                accessibilityRole="button"
                accessibilityLabel={`Browse courses in ${subject.name}`}
                onPress={() => openCatalogue(undefined, subject.code)}
                style={({ pressed }) => [styles.subjectChip, pressed ? styles.pressed : null]}
              >
                <Text style={styles.subjectChipText}>{subject.name}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <Text style={styles.bodyMuted}>
            Subjects appear here as published courses are added. Browse the catalogue for the full list.
          </Text>
        )}

        <View style={[styles.audienceCards, isTablet ? styles.audienceCardsTablet : null]}>
          <AudienceCard
            symbol="✳"
            title="For young learners"
            body="Courses for children, supported by a parent or guardian."
            action="Explore children’s courses"
            tone="green"
            isTablet={isTablet}
            onPress={() => openCatalogue('child')}
          />
          <AudienceCard
            symbol="◈"
            title="For adults"
            body="Study for yourself, at a level and pace that work for you."
            action="Explore adult courses"
            tone="sand"
            isTablet={isTablet}
            onPress={() => openCatalogue('adult')}
          />
        </View>
      </View>

      <View style={styles.howSection}>
        <Text style={styles.eyebrow}>A CLEAR WAY FORWARD</Text>
        <Text style={styles.sectionTitle}>How it works</Text>
        <View style={[styles.steps, isTablet ? styles.stepsTablet : null]}>
          {STEPS.map((step) => (
            <Surface key={step.number} style={[styles.stepCard, isTablet ? styles.stepCardTablet : null]}>
              <Text style={styles.stepNumber}>{step.number}</Text>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.body}>{step.body}</Text>
            </Surface>
          ))}
        </View>
      </View>

      <View style={styles.closing}>
        <Text style={styles.closingEyebrow}>YOUR NEXT STEP</Text>
        <Text style={styles.closingTitle}>Start with the catalogue.</Text>
        <Text style={styles.closingBody}>
          Explore published courses, see what each one covers, and choose where to begin.
        </Text>
        <AppButton title="Explore courses" icon="arrow-forward-outline" onPress={() => openCatalogue()} />
      </View>
    </AppScreen>
  );
}

function AudienceCard({
  symbol,
  title,
  body,
  action,
  tone,
  isTablet,
  onPress,
}: {
  symbol: string;
  title: string;
  body: string;
  action: string;
  tone: 'green' | 'sand';
  isTablet: boolean;
  onPress: () => void;
}) {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${action}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.audienceCard,
        isTablet ? styles.audienceCardTablet : null,
        tone === 'sand' ? styles.audienceCardSand : null,
        pressed ? styles.pressed : null,
      ]}
    >
      <View style={[styles.audienceSymbolWrap, tone === 'sand' ? styles.audienceSymbolSand : null]}>
        <Text style={styles.audienceSymbol}>{symbol}</Text>
      </View>
      <Text style={styles.audienceTitle}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      <Text style={styles.audienceAction}>{action} ›</Text>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  screenContent: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 36, gap: 22 },
  hero: {
    minHeight: 380,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
    gap: 13,
    padding: 24,
    borderRadius: 28,
    backgroundColor: colors.softGreen,
    borderWidth: 1,
    borderColor: colors.greenSoft,
    shadowColor: colors.greenDark,
    shadowOpacity: 0.1,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 9 },
    elevation: 4,
  },
  motif: { position: 'absolute', top: -55, right: -35, width: 230, height: 230, alignItems: 'center', justifyContent: 'center' },
  motifOuter: { position: 'absolute', width: 220, height: 220, borderRadius: 110, borderWidth: 1, borderColor: colors.borderSoft },
  motifMiddle: { position: 'absolute', width: 160, height: 160, borderRadius: 80, borderWidth: 1, borderColor: colors.border },
  motifStar: { width: 112, height: 112, borderRadius: 30, backgroundColor: colors.greenSoft, transform: [{ rotate: '45deg' }] },
  motifCentre: { position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: colors.greenDeep },
  eyebrow: { color: colors.green, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  heroTitle: { maxWidth: 460, color: colors.greenDark, fontFamily: 'serif', fontSize: 38, lineHeight: 44, fontWeight: '600', letterSpacing: -0.6 },
  heroBody: { color: colors.text, fontSize: 15, lineHeight: 23 },
  heroActions: { gap: 9, marginTop: 5 },
  heroNote: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  assuranceCard: { padding: 21, borderRadius: 22, shadowColor: colors.greenDark, shadowOpacity: 0.075, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 3 },
  assuranceList: { gap: 14, marginTop: 4 },
  assuranceRow: { flexDirection: 'row', gap: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: 13 },
  assuranceNumber: { color: colors.gold, fontSize: 12, fontWeight: '800', paddingTop: 2 },
  assuranceCopy: { flex: 1, gap: 4 },
  assuranceTitle: { color: colors.greenDark, fontSize: 15, lineHeight: 21, fontWeight: '800' },
  body: { color: colors.text, fontSize: 14, lineHeight: 21 },
  bodyMuted: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  section: { gap: 14 },
  sectionHeadingRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 },
  sectionHeadingCopy: { flex: 1, gap: 5 },
  sectionTitle: { color: colors.greenDark, fontSize: 24, lineHeight: 30, fontWeight: '800', letterSpacing: -0.3 },
  textAction: { paddingVertical: 6, paddingHorizontal: 2 },
  textActionLabel: { color: colors.green, fontSize: 13, fontWeight: '800' },
  subjects: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  subjectChip: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  subjectChipText: { color: colors.greenDark, fontSize: 13, fontWeight: '700' },
  audienceCards: { gap: 11 },
  audienceCardsTablet: { flexDirection: 'row' },
  audienceCard: { flex: 1, gap: 10, padding: 18, borderRadius: 20, borderWidth: 1, borderColor: colors.borderSoft, backgroundColor: colors.surfaceAlt },
  audienceCardTablet: { minHeight: 230 },
  audienceCardSand: { borderColor: colors.border, backgroundColor: colors.surface },
  audienceSymbolWrap: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft },
  audienceSymbolSand: { backgroundColor: colors.warningBackground },
  audienceSymbol: { color: colors.greenDark, fontSize: 21, fontWeight: '800' },
  audienceTitle: { color: colors.greenDark, fontSize: 18, fontWeight: '800' },
  audienceAction: { marginTop: 2, color: colors.green, fontSize: 13, fontWeight: '800' },
  pressed: { opacity: 0.78 },
  howSection: { gap: 11, padding: 18, borderRadius: 22, backgroundColor: colors.surfaceAlt },
  steps: { gap: 9, marginTop: 2 },
  stepsTablet: { flexDirection: 'row', alignItems: 'stretch' },
  stepCard: { padding: 15, borderRadius: 16, borderColor: colors.borderSoft, gap: 6 },
  stepCardTablet: { flex: 1 },
  stepNumber: { color: colors.gold, fontSize: 12, fontWeight: '900', letterSpacing: 0.8 },
  stepTitle: { color: colors.greenDark, fontSize: 16, lineHeight: 22, fontWeight: '800' },
  closing: { gap: 9, padding: 22, borderRadius: 24, backgroundColor: colors.green },
  closingEyebrow: { color: colors.buttonText, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  closingTitle: { color: colors.buttonText, fontSize: 26, lineHeight: 31, fontWeight: '800' },
  closingBody: { color: colors.buttonText, fontSize: 14, lineHeight: 22 },
  });
}
