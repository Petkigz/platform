import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { NATIVE_PASSWORD_RECOVERY_KEY, parsePasswordRecoveryProof } from '@/lib/native-auth';
import { useSession } from '@/providers/session-provider';
import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

export default function ResetPasswordScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const [proofChecked, setProofChecked] = useState(false);
  const [proofValid, setProofValid] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!client || !ready) return;
    let active = true;
    void (async () => {
      let currentUserId = session?.user.id ?? null;
      if (!currentUserId) {
        const { data } = await client.auth.getSession();
        currentUserId = data.session?.user.id ?? null;
      }
      const raw = await SecureStore.getItemAsync(NATIVE_PASSWORD_RECOVERY_KEY).catch(() => null);
      const proof = parsePasswordRecoveryProof(raw);
      if (!active) return;
      const matches = Boolean(proof && currentUserId && proof.userId === currentUserId);
      setProofValid(matches);
      setProofChecked(true);
      if (raw && (!proof || (currentUserId && proof.userId !== currentUserId))) {
        await SecureStore.deleteItemAsync(NATIVE_PASSWORD_RECOVERY_KEY).catch(() => undefined);
      }
    })().catch(() => { if (active) setProofChecked(true); });
    return () => { active = false; };
  }, [client, ready, session?.user.id]);

  async function submit() {
    if (!client || busy || !proofValid) return;
    setError(null);
    if (password.length < 8) {
      setError('Choose a password with at least 8 characters.');
      return;
    }
    if (password !== confirmation) {
      setError('The two passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const { error: updateError } = await client.auth.updateUser({ password });
      if (updateError) {
        setError('The new password was not accepted. Check the password requirements and try again.');
        return;
      }
      await SecureStore.deleteItemAsync(NATIVE_PASSWORD_RECOVERY_KEY).catch(() => undefined);
      setDone(true);
    } catch {
      setError('We could not update the password. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppScreen>
      <BrandHeader subtitle="Account recovery" />
      <PageIntro eyebrow="Password recovery" title="Choose a new password" detail="This screen is available only after a recent, confirmed password-reset link." />
      {configured && !ready ? <StateBlock title="Checking your secure session" detail="The recovery session is being restored." busy /> : null}
      {ready && !proofChecked ? <StateBlock title="Checking the recovery link" detail="The password can be changed only from a recent reset link." busy /> : null}
      {!configured ? <Notice title="The learning service is not configured">Connect the learning service in this build to update your password.</Notice> : null}
      {done ? (
        <Surface style={styles.card}>
          <Notice title="Password updated">Your password has been changed. You can continue learning with your current secure session.</Notice>
          <AppButton title="Continue learning" onPress={() => router.replace('/learn')} />
        </Surface>
      ) : proofChecked && !proofValid ? (
        <Surface style={styles.card}>
          <Notice title="A current reset link is required" tone="warning">Request a new password reset link. For your safety, an ordinary sign-in session cannot be used on this screen.</Notice>
          <AppButton title="Request a reset link" onPress={() => router.replace('/forgot-password')} />
          <AppButton title="Back to sign in" tone="quiet" onPress={() => router.replace('/sign-in')} />
        </Surface>
      ) : proofChecked && proofValid ? (
        <Surface style={styles.card}>
          <Text style={styles.label}>New password</Text>
          <TextInput accessibilityLabel="New password" secureTextEntry autoComplete="new-password" maxLength={1024} value={password} onChangeText={setPassword} style={styles.input} placeholder="At least 8 characters" placeholderTextColor={colors.muted} />
          <Text style={styles.label}>Confirm new password</Text>
          <TextInput accessibilityLabel="Confirm new password" secureTextEntry autoComplete="new-password" maxLength={1024} value={confirmation} onChangeText={setConfirmation} onSubmitEditing={submit} style={styles.input} placeholder="Type it again" placeholderTextColor={colors.muted} />
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <AppButton title={busy ? 'Updating password…' : 'Update password'} onPress={submit} disabled={busy || !client} />
        </Surface>
      ) : null}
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
