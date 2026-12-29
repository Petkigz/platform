import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { openWebsitePath } from '@/lib/native-links';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { useSession } from '@/providers/session-provider';
import { colors } from '@/theme';

export default function AccountScreen() {
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [websiteMessage, setWebsiteMessage] = useState<string | null>(null);

  useObserveInteractive(!configured || ready);

  async function signOut() {
    if (!client || busy) return;
    setBusy(true);
    setError(null);
    const { error: signOutError } = await client.auth.signOut();
    if (signOutError) setError('We could not confirm that you signed out. Check your connection and try again.');
    setBusy(false);
  }

  async function openSite(path: string) {
    setWebsiteMessage(null);
    const result = await openWebsitePath(path);
    if (result === 'not_configured') {
      setWebsiteMessage('Website links are not connected in this build. Set EXPO_PUBLIC_SITE_URL in the EAS preview environment and rebuild.');
    } else if (result === 'failed') {
      setWebsiteMessage('The website could not be opened on this device. Try again or open it in your browser.');
    }
  }

  return (
    <AppScreen>
      <BrandHeader subtitle="Your account" />
      <PageIntro eyebrow="Account" title="Your AyahSpring" detail="Manage your sign-in and find the account tools that are not yet part of the native app." />

      {!configured ? (
        <Notice title="Connect the learning service">
          Add the public Supabase URL and anon key to the EAS preview environment, then rebuild. Never put a service-role key in a mobile app.
        </Notice>
      ) : null}

      {configured && !ready ? <StateBlock title="Checking your sign-in" detail="Your saved session is being restored securely." busy /> : null}

      {configured && ready && session ? (
        <Surface style={styles.card}>
          <Text style={styles.eyebrow}>SIGNED IN</Text>
          <Text style={styles.identity}>{session.user.email ?? 'Account holder'}</Text>
          <Text style={styles.body}>Your native session is stored securely on this device. The website may ask you to sign in separately.</Text>
          <AppButton title={busy ? 'Signing out…' : 'Sign out'} icon="log-out-outline" onPress={signOut} disabled={busy} tone="secondary" />
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        </Surface>
      ) : null}

      {configured && ready && !session ? (
        <Surface style={styles.card}>
          <Text style={styles.eyebrow}>YOUR LEARNING ACCOUNT</Text>
          <Text style={styles.cardTitle}>Not signed in</Text>
          <Text style={styles.body}>Use your email or your child’s username and password to continue.</Text>
          <AppButton title="Sign in" icon="log-in-outline" onPress={() => router.push({ pathname: '/sign-in', params: { next: '/account' } })} />
        </Surface>
      ) : null}

      {websiteMessage ? <Notice title="Website link unavailable" tone="warning">{websiteMessage}</Notice> : null}

      <Surface style={styles.card}>
        <Text style={styles.eyebrow}>MORE ACCOUNT TOOLS</Text>
        <Text style={styles.cardTitle}>Continue on the website</Text>
        <Text style={styles.body}>Family management, account security, language and accessibility preferences, and certificates are available there. The website does not receive your native sign-in token.</Text>
        <AppButton title="Account settings" icon="settings-outline" tone="secondary" onPress={() => openSite('/account')} />
        <AppButton title="Family and child learners" icon="people-outline" tone="secondary" onPress={() => openSite('/family')} />
        <AppButton title="Certificates" icon="ribbon-outline" tone="secondary" onPress={() => openSite('/certificates')} />
        <AppButton title="Language and accessibility" icon="accessibility-outline" tone="quiet" onPress={() => openSite('/account/accessibility')} />
      </Surface>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12, borderRadius: 22, padding: 18 },
  eyebrow: { color: colors.green, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
  identity: { color: colors.text, fontSize: 17, lineHeight: 24, fontWeight: '800' },
  cardTitle: { color: colors.greenDark, fontSize: 18, lineHeight: 24, fontWeight: '800' },
  body: { color: colors.text, fontSize: 14, lineHeight: 21 },
  error: { color: colors.danger, lineHeight: 21 },
});
