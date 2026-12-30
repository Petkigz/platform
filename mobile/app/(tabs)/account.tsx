import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { DEFAULT_NATIVE_PREFERENCES, type NativeAccessibilityPreferences } from '@/lib/native-preferences';
import { openWebsitePath } from '@/lib/native-links';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { useSession } from '@/providers/session-provider';
import { type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

type Choice<T extends string> = { value: T; label: string };

export default function AccountScreen() {
  const { colors, preferences, preferencesLoaded, savePreferences } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [websiteMessage, setWebsiteMessage] = useState<string | null>(null);
  const [preferenceBusy, setPreferenceBusy] = useState(false);
  const [preferenceMessage, setPreferenceMessage] = useState<string | null>(null);
  const [preferenceWarning, setPreferenceWarning] = useState(false);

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

  async function updatePreference<K extends keyof NativeAccessibilityPreferences>(key: K, value: NativeAccessibilityPreferences[K]) {
    if (preferenceBusy) return;
    setPreferenceBusy(true);
    setPreferenceMessage(null);
    const next = { ...preferences, [key]: value };
    const saved = await savePreferences(next);
    setPreferenceWarning(!saved);
    setPreferenceMessage(saved
      ? 'Your reading and display choice is saved on this device.'
      : 'This choice is active now, but secure storage could not save it for next time.');
    setPreferenceBusy(false);
  }

  async function resetPreferences() {
    if (preferenceBusy) return;
    setPreferenceBusy(true);
    setPreferenceMessage(null);
    const saved = await savePreferences(DEFAULT_NATIVE_PREFERENCES);
    setPreferenceWarning(!saved);
    setPreferenceMessage(saved
      ? 'Display and reading choices are back to their defaults.'
      : 'Defaults are active now, but secure storage could not save them for next time.');
    setPreferenceBusy(false);
  }

  return (
    <AppScreen>
      <BrandHeader subtitle="Your account" />
      <PageIntro eyebrow="Account" title="Your AyahSpring" detail="Manage your sign-in, adjust how you read, and open certificates or family tools." />

      {!configured ? (
        <Notice title="Connect the learning service">
          Add the public Supabase URL and anon key to the EAS preview environment, then rebuild. Never put a service-role key in a mobile app.
        </Notice>
      ) : null}

      {configured && !ready ? <StateBlock title="Checking your sign-in" detail="Your saved session is being restored securely." busy /> : null}

      {configured && ready && session ? (
        <Surface style={styles.card}>
          <Text style={styles.eyebrow}>SIGNED IN</Text>
          <Text style={styles.identity}>{session.user.email ?? session.user.phone ?? 'Account holder'}</Text>
          <Text style={styles.body}>Your native session is stored securely on this device. The website may ask you to sign in separately.</Text>
          <AppButton title={busy ? 'Signing out…' : 'Sign out'} icon="log-out-outline" onPress={signOut} disabled={busy} tone="secondary" />
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        </Surface>
      ) : null}

      {configured && ready && !session ? (
        <Surface style={styles.card}>
          <Text style={styles.eyebrow}>YOUR LEARNING ACCOUNT</Text>
          <Text style={styles.cardTitle}>Not signed in</Text>
          <Text style={styles.body}>Use your email, an international phone number, or your child’s username and password to continue.</Text>
          <AppButton title="Sign in" icon="log-in-outline" onPress={() => router.push({ pathname: '/sign-in', params: { next: '/account' } })} />
        </Surface>
      ) : null}

      <Surface style={styles.card}>
        <Text style={styles.eyebrow}>ON THIS DEVICE</Text>
        <Text style={styles.cardTitle}>Display and reading</Text>
        <Text style={styles.body}>These accessibility choices are stored securely on this device and do not change your account or other devices.</Text>
        {!preferencesLoaded ? <StateBlock title="Loading saved preferences" detail="Your current display choices are being restored." busy /> : null}
        {preferencesLoaded ? (
          <>
            <PreferenceGroup
              label="Colour theme"
              value={preferences.theme}
              disabled={preferenceBusy}
              options={[{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]}
              onSelect={(value) => void updatePreference('theme', value)}
            />
            <PreferenceGroup
              label="Text size"
              value={preferences.textSize}
              disabled={preferenceBusy}
              options={[{ value: 'normal', label: 'Normal' }, { value: 'large', label: 'Large' }, { value: 'larger', label: 'Larger' }]}
              onSelect={(value) => void updatePreference('textSize', value)}
            />
            <PreferenceGroup
              label="Contrast"
              value={preferences.contrast}
              disabled={preferenceBusy}
              options={[{ value: 'normal', label: 'Standard' }, { value: 'high', label: 'High' }]}
              onSelect={(value) => void updatePreference('contrast', value)}
            />
            <PreferenceGroup
              label="Motion"
              value={preferences.motion}
              disabled={preferenceBusy}
              options={[{ value: 'system', label: 'System' }, { value: 'reduce', label: 'Reduce' }]}
              onSelect={(value) => void updatePreference('motion', value)}
            />
            <PreferenceGroup
              label="Letter style"
              value={preferences.letterStyle}
              disabled={preferenceBusy}
              options={[{ value: 'normal', label: 'Standard' }, { value: 'dyslexic', label: 'OpenDyslexic' }]}
              onSelect={(value) => void updatePreference('letterStyle', value)}
            />
            {preferenceMessage ? (
              <Text accessibilityRole={preferenceWarning ? 'alert' : 'status'} style={[styles.preferenceMessage, preferenceWarning ? styles.error : styles.success]}>
                {preferenceMessage}
              </Text>
            ) : null}
            <AppButton title={preferenceBusy ? 'Saving…' : 'Reset reading choices'} tone="quiet" onPress={resetPreferences} disabled={preferenceBusy} />
          </>
        ) : null}
      </Surface>

      {websiteMessage ? <Notice title="Website link unavailable" tone="warning">{websiteMessage}</Notice> : null}

      <Surface style={styles.card}>
        <Text style={styles.eyebrow}>MORE ACCOUNT TOOLS</Text>
        <Text style={styles.cardTitle}>More account tools</Text>
        <Text style={styles.body}>Account security and language preferences are still on the website. Your native sign-in token is never sent there.</Text>
        <AppButton title="Certificates" icon="ribbon-outline" tone="secondary" onPress={() => router.push('/certificates')} />
        <AppButton title="Account settings" icon="settings-outline" tone="secondary" onPress={() => openSite('/account')} />
        <AppButton title="Family and child learners" icon="people-outline" tone="secondary" onPress={() => router.push('/family' as Href)} />
      </Surface>
    </AppScreen>
  );
}

function PreferenceGroup<T extends string>({
  label,
  value,
  options,
  disabled,
  onSelect,
}: {
  label: string;
  value: T;
  options: Choice<T>[];
  disabled: boolean;
  onSelect: (value: T) => void;
}) {
  const colors = useSystemTheme().colors;
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.preferenceGroup}>
      <Text style={styles.preferenceLabel}>{label}</Text>
      <View style={styles.optionsRow}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityLabel={`${label}: ${option.label}`}
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              onPress={() => onSelect(option.value)}
              style={({ pressed }) => [
                styles.option,
                selected ? { borderColor: colors.green, backgroundColor: colors.greenSoft } : null,
                pressed && !disabled ? styles.optionPressed : null,
                disabled ? styles.optionDisabled : null,
              ]}
            >
              <Text style={[styles.optionText, selected ? { color: colors.greenDark, fontWeight: '800' } : null]}>
                {selected ? '✓ ' : ''}{option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { gap: 12, borderRadius: 22, padding: 18 },
    eyebrow: { color: colors.green, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
    identity: { color: colors.text, fontSize: 17, lineHeight: 24, fontWeight: '800' },
    cardTitle: { color: colors.greenDark, fontSize: 18, lineHeight: 24, fontWeight: '800' },
    body: { color: colors.text, fontSize: 14, lineHeight: 21 },
    error: { color: colors.danger, lineHeight: 21 },
    success: { color: colors.green, lineHeight: 21 },
    preferenceMessage: { fontSize: 13, lineHeight: 19 },
    preferenceGroup: { gap: 7, paddingTop: 9 },
    preferenceLabel: { color: colors.text, fontSize: 14, fontWeight: '800' },
    optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
    option: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 11, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
    optionText: { color: colors.textSoft, fontSize: 13, lineHeight: 18, fontWeight: '600' },
    optionPressed: { opacity: 0.78 },
    optionDisabled: { opacity: 0.55 },
  });
}
