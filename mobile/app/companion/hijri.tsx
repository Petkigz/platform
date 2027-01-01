import { useCallback, useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { calculatedHijriDate } from '@ayahspring/learning-core/hijri-date';

import { SignInPrompt } from '@/components/auth-prompt';
import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface, useUiStyles } from '@/components/ui';
import { nativeFeatureState, type NativeFeatureState } from '@/lib/native-settings';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { useSession } from '@/providers/session-provider';
import { type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

function deviceLocale(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale || 'en';
  } catch {
    return 'en';
  }
}

export default function HijriDateScreen() {
  const { client, configured, ready, session } = useSession();
  const userId = session?.user.id ?? null;
  const styles = useThemedStyles(createStyles);
  const { colors } = useSystemTheme();
  const uiStyles = useUiStyles();
  const [featureState, setFeatureState] = useState<NativeFeatureState>('unavailable');
  const [featureCheckedForUser, setFeatureCheckedForUser] = useState<string | null>(null);
  const [dateInfo, setDateInfo] = useState<ReturnType<typeof calculatedHijriDate> | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);
  const lastUserId = useRef(userId);

  useObserveInteractive((!configured || ready) && !loading);

  useEffect(() => {
    if (lastUserId.current === userId) return;
    lastUserId.current = userId;
    setDateInfo(undefined);
  }, [userId]);

  useFocusEffect(useCallback(() => {
    if (!configured) {
      setFeatureState('unavailable');
      setFeatureCheckedForUser(null);
      setDateInfo(undefined);
      setLoading(false);
      return;
    }
    if (!ready) {
      setLoading(true);
      return;
    }
    if (!client || !userId) {
      setFeatureState('unavailable');
      setFeatureCheckedForUser(null);
      setDateInfo(undefined);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setFeatureState('unavailable');
    setFeatureCheckedForUser(null);
    setDateInfo(undefined);
    void nativeFeatureState(client, 'companion.hijri_date')
      .then((state) => {
        if (!active) return;
        setFeatureState(state);
        setFeatureCheckedForUser(userId);
        setDateInfo(state === 'enabled' ? calculatedHijriDate(new Date(), deviceLocale()) : undefined);
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [client, configured, ready, retryKey, userId]));

  const currentUserFeatureChecked = userId !== null && featureCheckedForUser === userId;
  const showDate = configured && ready && !loading && currentUserFeatureChecked && featureState === 'enabled';

  function refreshDate() {
    setDateInfo(calculatedHijriDate(new Date(), deviceLocale()));
  }

  return (
    <AppScreen>
      <BrandHeader subtitle="Companion tool" />
      <PageIntro
        eyebrow="Hijri calendar"
        title="Today's Hijri date"
        detail="A device-calculated date for reference. It is not an official moon-sighting announcement."
      />

      {!configured ? (
        <Notice title="The learning service is not configured">
          Connect the public Supabase URL and anon key in this build before opening account-protected tools.
        </Notice>
      ) : null}
      {configured && !ready ? (
        <StateBlock title="Restoring your app sign-in" detail="This protected tool opens after the native session is ready." busy />
      ) : null}
      {configured && ready && !userId ? (
        <Surface>
          <Notice title="Sign in to see the Hijri date">
            This companion tool follows the same sign-in and availability settings as the platform.
          </Notice>
          <SignInPrompt next="/companion/hijri" />
        </Surface>
      ) : null}
      {configured && ready && userId && loading ? (
        <StateBlock title="Checking the calendar setting" detail="The learning service controls whether this companion tool is available." busy />
      ) : null}
      {configured && ready && currentUserFeatureChecked && !loading && featureState === 'disabled' ? (
        <Notice title="The Hijri calendar is turned off">
          This companion tool is currently disabled by the learning service.
        </Notice>
      ) : null}
      {configured && ready && currentUserFeatureChecked && !loading && featureState === 'unavailable' ? (
        <Surface>
          <Notice title="Availability could not be confirmed" tone="warning">
            The calendar stays closed until the learning service confirms its setting. Check your connection and try again.
          </Notice>
          <AppButton title="Check again" icon="refresh-outline" tone="secondary" onPress={() => setRetryKey((key) => key + 1)} />
        </Surface>
      ) : null}

      {showDate ? (
        <Surface style={styles.dateSurface}>
          <Text style={styles.dateHeading}>Umm al-Qura calendar</Text>
          {dateInfo === undefined ? (
            <StateBlock title="Reading the device calendar" busy />
          ) : dateInfo === null ? (
            <Notice title="This device does not support the Umm al-Qura calendar">
              The app cannot provide a reliable Hijri date on this device.
            </Notice>
          ) : (
            <>
              <Text accessibilityLabel={`Hijri date ${dateInfo.hijri}`} accessibilityLiveRegion="polite" style={styles.hijriDate}>
                {dateInfo.hijri}
              </Text>
              <Text style={[uiStyles.body, { color: colors.textSoft }]}>Civil date: {dateInfo.civil}</Text>
              <Notice>
                This date is calculated from the device's Umm al-Qura calendar. Local moon-sighting announcements may differ.
              </Notice>
            </>
          )}
          <View style={styles.actions}>
            <AppButton title="Refresh date" icon="refresh-outline" tone="secondary" onPress={refreshDate} />
          </View>
        </Surface>
      ) : null}
    </AppScreen>
  );
}

function createStyles(colors: ThemeColors) {
  return {
    dateSurface: { alignItems: 'center' as const, gap: 14 },
    dateHeading: { color: colors.greenDark, fontSize: 20, lineHeight: 27, fontWeight: '800' as const, textAlign: 'center' as const },
    hijriDate: { color: colors.greenDark, fontSize: 28, lineHeight: 36, fontWeight: '800' as const, textAlign: 'center' as const },
    actions: { width: '100%' as const, paddingTop: 4 },
  };
}
