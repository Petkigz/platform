import 'react-native-url-polyfill/auto';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { SessionProvider } from '@/providers/session-provider';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <SessionProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.canvas },
          headerTintColor: colors.greenDark,
          headerTitleStyle: { color: colors.greenDark, fontWeight: '700' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.canvas },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="sign-in" options={{ title: 'Sign in' }} />
        <Stack.Screen name="courses/[slug]" options={{ title: 'Course' }} />
        <Stack.Screen name="learn/[enrolmentId]" options={{ title: 'Course outline' }} />
        <Stack.Screen name="learn/[enrolmentId]/assessment/[assessmentId]" options={{ title: 'Assessment' }} />
        <Stack.Screen name="learn/[enrolmentId]/lesson/[lessonId]" options={{ title: 'Lesson' }} />
      </Stack>
    </SessionProvider>
  );
}
