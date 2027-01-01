import { useEffect, useMemo, useState } from 'react';
import { Keyboard, Linking, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ExpoLinking from 'expo-linking';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';

import { safeNextPath } from '@ayahspring/learning-core/auth';
import { signInAddress } from '@ayahspring/learning-core/child-login';
import { isE164Phone } from '@/lib/native-auth';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { AppScreen, AppButton, BrandHeader, Notice, PageIntro, Surface } from '@/components/ui';
import { useSession } from '@/providers/session-provider';
import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

export default function SignInScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const params = useLocalSearchParams<{ next?: string | string[] }>();
  const { client, configured, ready, session } = useSession();
  const next = useMemo(() => safeNextPath(Array.isArray(params.next) ? params.next[0] : params.next, '/learn'), [params.next]);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  useObserveInteractive(!configured || (ready && !session));

  useEffect(() => {
    if (ready && session) router.replace(next as Href);
  }, [next, ready, router, session]);

  useEffect(() => {
    if (!client) return;
    let active = true;
    void Promise.resolve(client.rpc('setting_bool', { p_key: 'auth.google_sign_in', p_default: false }))
      .then(({ data, error: flagError }) => {
        if (active) setGoogleEnabled(!flagError && data === true);
      })
      .catch(() => { if (active) setGoogleEnabled(false); });
    return () => { active = false; };
  }, [client]);

  async function signInWithGoogle() {
    if (!client || busy || !ready || !googleEnabled) return;
    Keyboard.dismiss();
    setBusy(true);
    setError(null);
    try {
      const { data, error: oauthError } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: ExpoLinking.createURL('/auth/confirm?flow=google-signin&next=/learn'),
          queryParams: { prompt: 'select_account' },
          skipBrowserRedirect: true,
        },
      });
      if (oauthError || !data.url) {
        setError('Google sign-in could not be started. Try again or use email and password.');
        return;
      }
      await Linking.openURL(data.url);
    } catch {
      setError('Google sign-in could not be opened on this device. Try again or use email and password.');
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    if (!client || busy) return;
    Keyboard.dismiss();
    setBusy(true);
    setError(null);
    try {
      const entered = identifier.trim();
      const signInInput = isE164Phone(entered)
        ? { phone: entered }
        : { email: signInAddress(entered) };
      const { error: signInError } = await client.auth.signInWithPassword({
        ...signInInput,
        password,
      });
      if (signInError) {
        // Keep a wrong username and a wrong password indistinguishable.
        setError('Those sign-in details were not accepted. Check them and try again.');
        return;
      }
      router.replace(next as Href);
    } catch {
      setError('Sign-in is unavailable right now. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppScreen topSafeArea={false}>
      <BrandHeader subtitle="Welcome back" />
      <PageIntro
        eyebrow="Sign in"
        title="Continue learning"
        detail="Use your email, a child username, or an international phone number with your password."
      />

      {!configured ? (
        <Notice title="The learning service is not configured">
          Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to mobile/.env.local. Never add a service-role key to a native app.
        </Notice>
      ) : null}

      <Surface>
        {googleEnabled ? (
          <>
            <AppButton
              title={busy ? 'Opening Google…' : 'Continue with Google'}
              icon={busy ? 'hourglass-outline' : 'logo-google'}
              tone="secondary"
              onPress={signInWithGoogle}
              disabled={!configured || !ready || busy}
            />
            <Text style={styles.divider}>Or sign in with email or password</Text>
          </>
        ) : null}
        <View style={styles.field}>
          <Text style={styles.label}>Email or child username</Text>
          <TextInput
            accessibilityLabel="Email or child username"
            autoCapitalize="none"
            autoComplete="username"
            autoCorrect={false}
            keyboardType="email-address"
            returnKeyType="next"
            textContentType="username"
            value={identifier}
            onChangeText={setIdentifier}
            style={styles.input}
            placeholder="name@example.com, username, or +256…"
            placeholderTextColor={colors.muted}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            accessibilityLabel="Password"
            autoCapitalize="none"
            autoComplete="current-password"
            onChangeText={setPassword}
            onSubmitEditing={submit}
            returnKeyType="go"
            secureTextEntry
            textContentType="password"
            value={password}
            style={styles.input}
            placeholder="Password"
            placeholderTextColor={colors.muted}
          />
        </View>
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <AppButton
          title={busy ? 'Signing in…' : 'Sign in'}
          icon={busy ? 'hourglass-outline' : 'log-in-outline'}
          onPress={submit}
          disabled={!configured || !ready || busy || !identifier.trim() || !password}
        />
        <Text style={styles.footnote}>A child username is turned into a sign-in address locally; it is not checked until sign-in.</Text>
      </Surface>

      <Notice title="Need an account or a new password?">
        Sign-up, password recovery, and policy agreement are handled in AyahSpring. Email confirmation links can return you to this app.
      </Notice>
      <Surface style={styles.webActions}>
        <AppButton title="Create an account" icon="person-add-outline" tone="secondary" onPress={() => router.push('/sign-up')} />
        <AppButton title="Forgot password?" icon="key-outline" tone="quiet" onPress={() => router.push('/forgot-password')} />
      </Surface>
    </AppScreen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  webActions: { gap: 9 },
  divider: { color: colors.muted, fontSize: 13, lineHeight: 18, textAlign: 'center' },
  field: { gap: 7 },
  label: { color: colors.text, fontSize: 14, fontWeight: '700' },
  input: {
    minHeight: 50,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    color: colors.text,
    backgroundColor: colors.surface,
    fontSize: 16,
  },
  error: { color: colors.danger, fontSize: 14, lineHeight: 20 },
  footnote: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  });
}
