import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppScreen,
  BrandHeader,
  Notice,
  PageIntro,
  Surface,
  type AppIconName,
} from '@/components/ui';
import { inAppPlatformHref } from '@/lib/platform-route';
import { useSession } from '@/providers/session-provider';
import { type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

type FeatureLink = {
  title: string;
  detail: string;
  icon: AppIconName;
  destination: { kind: 'native'; path: string } | { kind: 'web'; path: string };
};

type FeatureSection = {
  title: string;
  detail: string;
  items: FeatureLink[];
};

const FEATURE_SECTIONS: FeatureSection[] = [
  {
    title: 'In the app',
    detail: 'These features use native AyahSpring screens.',
    items: [
      { title: 'Browse courses', detail: 'Explore the course catalogue.', icon: 'compass-outline', destination: { kind: 'native', path: '/catalogue' } },
      { title: 'My learning', detail: 'Open enrolments and progress.', icon: 'book-outline', destination: { kind: 'native', path: '/learn' } },
      { title: 'Family', detail: 'Manage learners and family access.', icon: 'people-outline', destination: { kind: 'native', path: '/family' } },
      { title: 'Certificates', detail: 'View and verify certificates.', icon: 'ribbon-outline', destination: { kind: 'native', path: '/certificates' } },
      { title: 'Dhikr counter', detail: 'Keep a private count while this screen is open.', icon: 'repeat-outline', destination: { kind: 'native', path: '/companion/counter' } },
      { title: 'Hijri calendar', detail: 'See the device-calculated Hijri and civil dates.', icon: 'moon-outline', destination: { kind: 'native', path: '/companion/hijri' } },
      { title: 'Policies', detail: 'Read platform terms and notices.', icon: 'document-text-outline', destination: { kind: 'native', path: '/policies' } },
      { title: 'Account & accessibility', detail: 'Sign-in and reading preferences.', icon: 'person-circle-outline', destination: { kind: 'native', path: '/account' } },
    ],
  },
  {
    title: 'Account & purchases',
    detail: 'Complex account services stay inside this app and use your native sign-in.',
    items: [
      { title: 'Orders & payments', detail: 'Review purchases and receipts.', icon: 'card-outline', destination: { kind: 'web', path: '/orders' } },
      { title: 'Plans & subscriptions', detail: 'Manage plans and renewals.', icon: 'repeat-outline', destination: { kind: 'web', path: '/subscriptions' } },
      { title: 'Account security', detail: 'Manage password and account settings.', icon: 'shield-checkmark-outline', destination: { kind: 'web', path: '/account/password' } },
      { title: 'Language', detail: 'Choose your platform language.', icon: 'language-outline', destination: { kind: 'web', path: '/language' } },
      { title: 'Guardian consent', detail: 'Review family and learner consent.', icon: 'people-circle-outline', destination: { kind: 'web', path: '/family/guardians' } },
      { title: 'Notifications', detail: 'Review platform updates.', icon: 'notifications-outline', destination: { kind: 'web', path: '/notifications' } },
      { title: 'Progress reports', detail: 'Review learning progress.', icon: 'stats-chart-outline', destination: { kind: 'web', path: '/progress' } },
      { title: 'Saved learning', detail: 'Return to saved platform items.', icon: 'bookmark-outline', destination: { kind: 'web', path: '/saved' } },
      { title: 'Downloads', detail: 'Open your course downloads.', icon: 'download-outline', destination: { kind: 'web', path: '/downloads' } },
      { title: 'Referrals', detail: 'Manage your referral activity.', icon: 'gift-outline', destination: { kind: 'web', path: '/account/referrals' } },
    ],
  },
  {
    title: 'Teaching & community',
    detail: 'Teaching, support, and community tools open as in-app feature screens.',
    items: [
      { title: 'Teach on AyahSpring', detail: 'Courses, cohorts, and teaching tools.', icon: 'school-outline', destination: { kind: 'web', path: '/teach' } },
      { title: 'Discussions', detail: 'Join course and community discussions.', icon: 'chatbubbles-outline', destination: { kind: 'web', path: '/discuss' } },
      { title: 'Ask a question', detail: 'Get help with learning.', icon: 'help-buoy-outline', destination: { kind: 'web', path: '/learn/ask' } },
      { title: 'Support', detail: 'Contact support and follow requests.', icon: 'headset-outline', destination: { kind: 'web', path: '/support' } },
      { title: 'Prayer times', detail: 'Open the prayer-time companion.', icon: 'time-outline', destination: { kind: 'web', path: '/companion/prayer-times' } },
      { title: 'Hifz tools', detail: 'Open memorisation tools.', icon: 'book-outline', destination: { kind: 'web', path: '/hifz' } },
      { title: 'Sponsorship', detail: 'Explore learner sponsorship.', icon: 'heart-outline', destination: { kind: 'web', path: '/sponsor' } },
      { title: 'Institutions', detail: 'Institution and seat-management tools.', icon: 'business-outline', destination: { kind: 'web', path: '/institutions' } },
      { title: 'Staff workspace', detail: 'Staff access is checked by the platform.', icon: 'settings-outline', destination: { kind: 'web', path: '/admin' } },
    ],
  },
];

export default function PlatformHubScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { ready, session } = useSession();
  const accountLabel = session?.user.email ?? session?.user.phone ?? 'Signed in';

  function openFeature(feature: FeatureLink) {
    if (feature.destination.kind === 'native') {
      router.push(feature.destination.path as Href);
      return;
    }
    router.push(inAppPlatformHref(feature.destination.path));
  }

  return (
    <AppScreen>
      <BrandHeader subtitle="More on AyahSpring" />
      <PageIntro
        eyebrow="More"
        title="Your platform, in one place"
        detail="Open native learning and account screens, or choose a specific platform feature. Nothing here sends you to the website in your browser."
      />

      <Surface style={styles.accountCard}>
        <View style={styles.accountCopy}>
          <Text style={styles.eyebrow}>YOUR AYAHSPRING SIGN-IN</Text>
          <Text style={styles.accountTitle}>
            {!ready ? 'Checking your sign-in…' : session ? accountLabel : 'Sign in once in the app'}
          </Text>
          <Text style={styles.body}>
            {!ready
              ? 'Your saved session is being restored securely.'
              : session
                ? 'Protected features use this native session. You should not be asked to sign in again inside a feature.'
                : 'Use the native sign-in once. Protected features will use that same session.'}
          </Text>
        </View>
        {ready && !session ? (
          <AppButton
            title="Sign in to AyahSpring"
            icon="log-in-outline"
            onPress={() => router.push({ pathname: '/sign-in', params: { next: '/platform' } })}
          />
        ) : session ? (
          <AppButton title="Manage account" icon="person-outline" tone="secondary" onPress={() => router.push('/account')} />
        ) : null}
      </Surface>

      {FEATURE_SECTIONS.map((section) => (
        <View key={section.title} style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionDetail}>{section.detail}</Text>
          </View>
          <View style={styles.grid}>
            {section.items.map((feature) => (
              <FeatureTile key={feature.title} feature={feature} onPress={() => openFeature(feature)} />
            ))}
          </View>
        </View>
      ))}

      <Notice title="One sign-in, not two">
        Protected web-based tools wait for the app session to be confirmed before opening. If that handshake fails, the app stops rather than asking you to sign in again on a web page.
      </Notice>
    </AppScreen>
  );
}

function FeatureTile({ feature, onPress }: { feature: FeatureLink; onPress: () => void }) {
  const styles = useThemedStyles(createStyles);
  const { colors } = useSystemTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${feature.title}. ${feature.detail}`}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed ? styles.tilePressed : null]}
    >
      <View style={styles.tileTop}>
        <View style={styles.tileIcon}>
          <Ionicons name={feature.icon} color={colors.greenDark} size={21} />
        </View>
        <Ionicons name="arrow-forward" color={colors.muted} size={16} />
      </View>
      <Text style={styles.tileTitle}>{feature.title}</Text>
      <Text style={styles.tileDetail}>{feature.detail}</Text>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    accountCard: { gap: 14 },
    accountCopy: { gap: 7 },
    eyebrow: { color: colors.green, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
    accountTitle: { color: colors.greenDark, fontSize: 18, lineHeight: 25, fontWeight: '800' },
    body: { color: colors.text, fontSize: 14, lineHeight: 21 },
    section: { gap: 12 },
    sectionHeading: { gap: 4 },
    sectionTitle: { color: colors.greenDark, fontSize: 20, lineHeight: 26, fontWeight: '800' },
    sectionDetail: { color: colors.textSoft, fontSize: 13, lineHeight: 19 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    tile: {
      flexBasis: '47%',
      flexGrow: 1,
      minWidth: 145,
      minHeight: 142,
      justifyContent: 'space-between',
      gap: 9,
      padding: 14,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 18,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      shadowColor: colors.greenDark,
      shadowOpacity: 0.05,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 3 },
      elevation: 1,
    },
    tilePressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
    tileTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    tileIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: colors.softGreen },
    tileTitle: { color: colors.text, fontSize: 15, lineHeight: 20, fontWeight: '800' },
    tileDetail: { color: colors.textSoft, fontSize: 12, lineHeight: 17 },
  });
}
