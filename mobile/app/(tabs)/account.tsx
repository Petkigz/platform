import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { useSession } from '@/providers/session-provider';
import { colors } from '@/theme';

export default function AccountScreen() {
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signOut() {
    if (!client || busy) return;
    setBusy(true);
    setError(null);
    const { error: signOutError } = await client.auth.signOut();
    if (signOutError) setError('We could not confirm that you signed out. Check your connection and try again.');
    setBusy(false);
  }

  return (
    <AppScreen>
      <BrandHeader subtitle="Your account" />
      <PageIntro eyebrow="Account" title="Your AyahSpring" detail="Sign in to access your courses and learning records." />

      {!configured ? (
        <Notice title="Connect the learning service">
          The native app needs its public Supabase URL and anon key in mobile/.env.local.
        </Notice>
      ) : null}

      {configured && !ready ? <StateBlock title="Checking your sign-in" detail="Your saved session is being restored securely." busy /> : null}

      {configured && ready && session ? (
        <Surface>
          <Text style={styles.label}>Signed in as</Text>
          <Text style={styles.identity}>{session.user.email ?? 'Account holder'}</Text>
          <AppButton title={busy ? 'Signing out…' : 'Sign out'} onPress={signOut} disabled={busy} tone="secondary" />
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        </Surface>
      ) : null}

      {configured && ready && !session ? (
        <Surface>
          <Text style={styles.label}>Not signed in</Text>
          <Text style={styles.body}>Use your email or your child’s username and password to continue.</Text>
          <AppButton title="Sign in" onPress={() => router.push({ pathname: '/sign-in', params: { next: '/account' } })} />
        </Surface>
      ) : null}

      <Notice title="More account tools are still on the web">
        Language preferences, password recovery, account settings, and family management are not part of this first native app slice.
      </Notice>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  identity: { color: colors.text, fontSize: 17, lineHeight: 24, fontWeight: '700' },
  body: { color: colors.text, fontSize: 15, lineHeight: 23 },
  error: { color: colors.danger, lineHeight: 21 },
});
