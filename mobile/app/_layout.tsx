import 'react-native-url-polyfill/auto';

import { Observe, ObserveRoot, type AppMetricsErrorBoundaryFallbackProps } from 'expo-observe';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AUTH_CALLBACK_SENSITIVE_PARAMS } from '@/lib/native-auth';
import { SessionProvider } from '@/providers/session-provider';
import { ThemeProvider, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

Observe.configure({
  integrations: {
    'expo-router': {
      // Route/query values can identify learners or contain a sign-in destination.
      // Keep them out of Observe while retaining route-pattern navigation metrics.
      filteredParams: [
        'slug',
        'enrolmentId',
        'assessmentId',
        'lessonId',
        'number',
        'next',
        ...AUTH_CALLBACK_SENSITIVE_PARAMS,
      ],
    },
  },
});

function ObserveErrorFallback({ resetError }: Pick<AppMetricsErrorBoundaryFallbackProps, 'resetError'>) {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.errorFallback}>
      <Text style={styles.errorTitle}>AyahSpring couldn’t open</Text>
      <Text style={styles.errorBody}>Something went wrong. Try again, or close and reopen the app.</Text>
      <Pressable
        accessibilityRole="button"
        onPress={resetError}
        style={({ pressed }) => [styles.retryButton, pressed ? styles.retryPressed : null]}
      >
        <Text style={styles.retryLabel}>Try again</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  );
}

function RootNavigator() {
  const { colors, mode, reduceMotion, fontScale } = useSystemTheme();
  return (
    <ObserveRoot errorBoundaryFallback={({ resetError }) => <ObserveErrorFallback resetError={resetError} />}>
      <SessionProvider>
        <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.canvas },
            headerTintColor: colors.greenDark,
            headerTitleStyle: { color: colors.greenDark, fontWeight: '700', fontSize: Math.round(17 * fontScale) },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.canvas },
            animation: reduceMotion ? 'none' : 'default',
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="platform-web" options={{ headerShown: false }} />
          <Stack.Screen name="companion/counter" options={{ title: 'Dhikr counter' }} />
          <Stack.Screen name="companion/hijri" options={{ title: 'Hijri calendar' }} />
          <Stack.Screen name="sign-in" options={{ title: 'Sign in' }} />
          <Stack.Screen name="sign-up" options={{ title: 'Create account' }} />
          <Stack.Screen name="forgot-password" options={{ title: 'Reset password' }} />
          <Stack.Screen name="reset-password" options={{ title: 'Choose a new password' }} />
          <Stack.Screen name="auth/confirm" options={{ title: 'Confirm account' }} />
          <Stack.Screen name="certificates/index" options={{ title: 'Certificates' }} />
          <Stack.Screen name="family" options={{ title: 'Family' }} />
          <Stack.Screen name="verify/index" options={{ title: 'Verify a certificate' }} />
          <Stack.Screen name="verify/[number]" options={{ title: 'Certificate status' }} />
          <Stack.Screen name="policies/index" options={{ title: 'Policies' }} />
          <Stack.Screen name="policies/[slug]" options={{ title: 'Policy document' }} />
          <Stack.Screen name="courses/[slug]" options={{ title: 'Course' }} />
          <Stack.Screen name="learn/[enrolmentId]" options={{ title: 'Course outline' }} />
          <Stack.Screen name="learn/[enrolmentId]/assessment/[assessmentId]" options={{ title: 'Assessment' }} />
          <Stack.Screen name="learn/[enrolmentId]/lesson/[lessonId]" options={{ title: 'Lesson' }} />
        </Stack>
      </SessionProvider>
    </ObserveRoot>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  errorFallback: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
    backgroundColor: colors.canvas,
  },
  errorTitle: { color: colors.greenDark, fontSize: 23, lineHeight: 30, fontWeight: '800' },
  errorBody: { color: colors.text, fontSize: 15, lineHeight: 22, marginTop: 10 },
  retryButton: {
    alignSelf: 'flex-start',
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: 18,
    marginTop: 22,
    borderRadius: 14,
    backgroundColor: colors.green,
  },
  retryPressed: { opacity: 0.8 },
  retryLabel: { color: colors.buttonText, fontWeight: '800', fontSize: 15 },
  });
}
