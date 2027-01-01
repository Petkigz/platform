import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { SignInPrompt } from '@/components/auth-prompt';
import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface, useUiStyles } from '@/components/ui';
import { nativeFeatureState, type NativeFeatureState } from '@/lib/native-settings';
import {
  initialNativeDhikrCounterState,
  MAX_NATIVE_DHIKR_COUNT,
  nativeDhikrCounter,
} from '@/lib/native-dhikr-counter';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { useSession } from '@/providers/session-provider';
import { type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

export default function DhikrCounterScreen() {
  const { client, configured, ready, session } = useSession();
  const userId = session?.user.id ?? null;
  const styles = useThemedStyles(createStyles);
  const { colors, fontScale } = useSystemTheme();
  const uiStyles = useUiStyles();
  const [featureState, setFeatureState] = useState<NativeFeatureState>('unavailable');
  const [featureCheckedForUser, setFeatureCheckedForUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);
  const [counter, dispatch] = useReducer(nativeDhikrCounter, initialNativeDhikrCounterState);
  const lastUserId = useRef(userId);

  useObserveInteractive((!configured || ready) && !loading);

  useEffect(() => {
    if (lastUserId.current === userId) return;
    lastUserId.current = userId;
    dispatch('clear');
  }, [userId]);

  useFocusEffect(useCallback(() => {
    if (!configured) {
      setFeatureState('unavailable');
      setFeatureCheckedForUser(null);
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
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setFeatureState('unavailable');
    setFeatureCheckedForUser(null);
    void nativeFeatureState(client, 'companion.dhikr_counter')
      .then((state) => {
        if (!active) return;
        setFeatureState(state);
        setFeatureCheckedForUser(userId);
      })
      .finally(() => { if (active) setLoading(false); });

    return () => {
      active = false;
      dispatch('clear');
    };
  }, [client, configured, ready, retryKey, userId]));

  const currentUserFeatureChecked = userId !== null && featureCheckedForUser === userId;
  const showCounter = configured && ready && !loading && currentUserFeatureChecked && featureState === 'enabled';

  return (
    <AppScreen>
      <BrandHeader subtitle="Companion tool" />
      <PageIntro
        eyebrow="Dhikr counter"
        title="A private count, at your pace"
        detail="Count while this screen is open. Your count stays on this screen and is not saved or sent."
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
          <Notice title="Sign in to use the private counter">
            The counter is available to a signed-in AyahSpring account and is kept only in this screen's memory.
          </Notice>
          <SignInPrompt next="/companion/counter" />
        </Surface>
      ) : null}
      {configured && ready && userId && loading ? (
        <StateBlock title="Checking the counter setting" detail="The learning service controls whether this companion tool is available." busy />
      ) : null}
      {configured && ready && currentUserFeatureChecked && !loading && featureState === 'disabled' ? (
        <Notice title="The dhikr counter is turned off">
          This companion tool is currently disabled by the learning service.
        </Notice>
      ) : null}
      {configured && ready && currentUserFeatureChecked && !loading && featureState === 'unavailable' ? (
        <Surface>
          <Notice title="Availability could not be confirmed" tone="warning">
            The counter stays closed until the learning service confirms its setting. Check your connection and try again.
          </Notice>
          <AppButton title="Check again" icon="refresh-outline" tone="secondary" onPress={() => setRetryKey((key) => key + 1)} />
        </Surface>
      ) : null}

      {showCounter ? (
        <Surface style={styles.counterSurface}>
          <Text style={styles.counterHeading}>Your count</Text>
          <Text style={styles.counterHint}>There is no required target.</Text>
          <Text
            accessibilityLabel={`Current count ${counter.count}`}
            accessibilityLiveRegion="polite"
            style={[styles.count, { color: colors.greenDark, fontSize: Math.round(58 * fontScale), lineHeight: Math.round(70 * fontScale) }]}
          >
            {counter.count.toLocaleString('en')}
          </Text>
          <View style={styles.actions}>
            <AppButton
              title="Count one"
              icon="add-outline"
              onPress={() => dispatch('increase')}
              disabled={counter.confirmingReset || counter.count >= MAX_NATIVE_DHIKR_COUNT}
            />
            <AppButton
              title="Undo one"
              icon="arrow-undo-outline"
              tone="secondary"
              onPress={() => dispatch('decrease')}
              disabled={counter.confirmingReset || counter.count === 0}
            />
            <AppButton
              title="Reset"
              icon="refresh-outline"
              tone="quiet"
              onPress={() => dispatch('ask-reset')}
              disabled={counter.confirmingReset || counter.count === 0}
            />
          </View>
          {counter.confirmingReset ? (
            <Notice title="Confirm reset" tone="warning">
              <View style={styles.confirmation}>
                <Text style={[uiStyles.body, { color: colors.text }]}>Reset this count to zero?</Text>
                <AppButton title="Yes, reset" onPress={() => dispatch('confirm-reset')} />
                <AppButton title="Keep count" tone="secondary" onPress={() => dispatch('cancel-reset')} />
              </View>
            </Notice>
          ) : null}
          {counter.count === MAX_NATIVE_DHIKR_COUNT ? (
            <Text style={styles.limit}>The counter has reached its limit.</Text>
          ) : null}
        </Surface>
      ) : null}
    </AppScreen>
  );
}

function createStyles(colors: ThemeColors) {
  return {
    counterSurface: { alignItems: 'center' as const, gap: 13 },
    counterHeading: { color: colors.greenDark, fontSize: 21, lineHeight: 28, fontWeight: '800' as const },
    counterHint: { color: colors.textSoft, fontSize: 14, lineHeight: 20, textAlign: 'center' as const },
    count: { fontWeight: '800' as const, fontVariant: ['tabular-nums' as const], paddingVertical: 10 },
    actions: { width: '100%' as const, gap: 10, paddingTop: 6 },
    confirmation: { gap: 10, paddingTop: 6 },
    limit: { color: colors.textSoft, fontSize: 13, lineHeight: 19, textAlign: 'center' as const },
  };
}
