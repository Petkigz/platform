import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import * as ExpoLinking from 'expo-linking';
import { useRouter } from 'expo-router';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, Surface } from '@/components/ui';
import { useSession } from '@/providers/session-provider';
import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

export default function ForgotPasswordScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { client, configured } = useSession();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!client || busy) return;
    const address = email.trim();
    if (!address || !address.includes('@')) {
      setError('Enter the email address on your AyahSpring account.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const redirectTo = ExpoLinking.createURL('/auth/confirm?flow=recovery&next=/reset-password');
      const { error: requestError } = await client.auth.resetPasswordForEmail(address, { redirectTo });
      if (requestError) {
        // Do not reveal whether an account uses this address.
        setError('We could not start the reset request. Wait a moment and try again.');
        return;
      }
      setSent(true);
    } catch {
      setError('We could not reach the reset service. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppScreen>
      <BrandHeader subtitle="Account recovery" />
      <PageIntro eyebrow="Password recovery" title="Reset your password" detail="Enter the email address on your account. If it is registered, AyahSpring will send a secure reset link." />
      {!configured ? <Notice title="Recovery is not available">Connect the learning service in this build before requesting a reset.</Notice> : null}
      {sent ? (
        <Surface style={styles.card}>
          <Notice title="Check your email">If an account uses that address, a secure reset link has been sent. The link returns to this app.</Notice>
          <AppButton title="Back to sign in" onPress={() => router.replace('/sign-in')} />
        </Surface>
      ) : (
        <Surface style={styles.card}>
          <Text style={styles.label}>Email address</Text>
          <TextInput
            accessibilityLabel="Email address"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            editable={!busy}
            value={email}
            onChangeText={setEmail}
            onSubmitEditing={submit}
            style={styles.input}
            placeholder="name@example.com"
            placeholderTextColor={colors.muted}
          />
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <AppButton title={busy ? 'Sending secure link…' : 'Send reset link'} onPress={submit} disabled={!configured || busy} />
          <AppButton title="Back to sign in" tone="quiet" onPress={() => router.replace('/sign-in')} />
        </Surface>
      )}
    </AppScreen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { gap: 12 },
    label: { color: colors.text, fontSize: 14, fontWeight: '700' },
    input: { minHeight: 50, paddingHorizontal: 13, borderWidth: 1, borderColor: colors.border, borderRadius: radii.control, color: colors.text, backgroundColor: colors.surface, fontSize: 16 },
    error: { color: colors.danger, fontSize: 14, lineHeight: 20 },
  });
}
