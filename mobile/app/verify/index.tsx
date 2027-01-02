import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import { useRouter } from 'expo-router';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, Surface } from '@/components/ui';
import { normaliseNativeCertificateNumber } from '@/lib/native-certificates';
import { useSession } from '@/providers/session-provider';
import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

export default function VerifyCertificateScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { configured } = useSession();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  function check() {
    const number = normaliseNativeCertificateNumber(input);
    if (!number) {
      setError('Enter a certificate number such as AS-2026-00000001, or paste its verification link.');
      return;
    }
    setError(null);
    router.push({ pathname: '/verify/[number]', params: { number } });
  }

  return (
    <AppScreen>
      <BrandHeader subtitle="Public certificate check" />
      <PageIntro eyebrow="Verify a certificate" title="Check one certificate number" detail="The number is the lookup key. AyahSpring never provides a search or list of certificates to a public visitor." />
      {!configured ? <Notice title="Verification is not available in this build">Connect the public Supabase URL and anon key to check a certificate. Public verification still uses a narrowly scoped database function.</Notice> : null}
      <Surface style={styles.card}>
        <Text style={styles.label}>Certificate number or verification link</Text>
        <TextInput
          accessibilityLabel="Certificate number or verification link"
          autoCapitalize="characters"
          autoCorrect={false}
          autoComplete="off"
          returnKeyType="search"
          value={input}
          onChangeText={(value) => { setInput(value); setError(null); }}
          onSubmitEditing={check}
          style={styles.input}
          placeholder="AS-2026-00000001"
          placeholderTextColor={colors.muted}
        />
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <AppButton title="Check status" icon="search-outline" onPress={check} disabled={!configured || !input.trim()} />
        <Text style={styles.helper}>The lookup reveals only the record for the number you provide.</Text>
      </Surface>
      <AppButton title="Back to certificates" tone="quiet" onPress={() => router.push('/certificates')} />
    </AppScreen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { gap: 11 },
    label: { color: colors.text, fontSize: 14, lineHeight: 20, fontWeight: '800' },
    input: { minHeight: 52, paddingHorizontal: 13, borderWidth: 1, borderColor: colors.border, borderRadius: radii.control, color: colors.text, backgroundColor: colors.surface, fontSize: 16 },
    error: { color: colors.danger, fontSize: 14, lineHeight: 20 },
    helper: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  });
}
