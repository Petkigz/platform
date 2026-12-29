import { useEffect, useMemo, useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';

import { safeNextPath } from '@ayahspring/learning-core/auth';
import { signInAddress } from '@ayahspring/learning-core/child-login';
import { openWebsitePath } from '@/lib/native-links';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { AppScreen, AppButton, BrandHeader, Notice, PageIntro, Surface } from '@/components/ui';
import { useSession } from '@/providers/session-provider';
import { colors, radii } from '@/theme';

export default function SignInScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ next?: string | string[] }>();
  const { client, configured, ready, session } = useSession();
  const next = useMemo(() => safeNextPath(Array.isArray(params.next) ? params.next[0] : params.next, '/learn'), [params.next]);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [websiteMessage, setWebsiteMessage] = useState<string | null>(null);

  useObserveInteractive(!configured || (ready && !session));

  useEffect(() => {
    if (ready && session) router.replace(next as Href);
  }, [next, ready, router, session]);

  async function openSite(path: string) {
    setWebsiteMessage(null);
    const result = await openWebsitePath(path);
    if (result === 'not_configured') {
      setWebsiteMessage('Website sign-up and password recovery are not connected in this build. Set EXPO_PUBLIC_SITE_URL in the EAS preview environment and rebuild.');
    } else if (result === 'failed') {
      setWebsiteMessage('The website could not be opened on this device. Try again or open it in your browser.');
    }
  }

  async function submit() {
    if (!client || busy) return;
    Keyboard.dismiss();
    setBusy(true);
    setError(null);
    try {
      const { error: signInError } = await client.auth.signInWithPassword({
        email: signInAddress(identifier),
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
        detail="Use your email or a child username with the password set by your guardian."
      />

      {!configured ? (
        <Notice title="The learning service is not configured">
          Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to mobile/.env.local. Never add a service-role key to a native app.
        </Notice>
      ) : null}

      <Surface>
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
            placeholder="name@example.com or username"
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

      <Notice title="Create an account or reset a password">
        These secure flows continue on the website. A new account will not automatically sign in to this app; return here and sign in after setup.
      </Notice>
      <Surface style={styles.webActions}>
        <AppButton title="Create an account" icon="person-add-outline" tone="secondary" onPress={() => openSite('/sign-up')} />
        <AppButton title="Forgot password?" icon="key-outline" tone="quiet" onPress={() => openSite('/forgot-password')} />
        {websiteMessage ? <Text accessibilityRole="alert" style={styles.error}>{websiteMessage}</Text> : null}
      </Surface>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  webActions: { gap: 9 },
  field: { gap: 7 },
  label: { color: colors.text, fontSize: 14, fontWeight: '700' },
  input: {
    minHeight: 50,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    color: colors.text,
    backgroundColor: '#ffffff',
    fontSize: 16,
  },
  error: { color: colors.danger, fontSize: 14, lineHeight: 20 },
  footnote: { color: colors.muted, fontSize: 12, lineHeight: 18 },
});
