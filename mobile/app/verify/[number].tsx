import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { verifyNativeCertificate, type NativeCertificateLookup } from '@/lib/native-certificates';
import { useSession } from '@/providers/session-provider';
import { type ThemeColors, useThemedStyles } from '@/theme';

export default function CertificateVerificationResultScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const params = useLocalSearchParams<{ number?: string | string[] }>();
  const number = Array.isArray(params.number) ? params.number[0] : params.number;
  const { client, configured } = useSession();
  const [result, setResult] = useState<NativeCertificateLookup | null>(null);
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!configured || !client) {
      setResult(null);
      return;
    }
    let active = true;
    setLoading(true);
    setResult(null);
    void verifyNativeCertificate(client, number).then((answer) => {
      if (active) setResult(answer);
    }).catch(() => {
      if (active) setResult({ kind: 'unavailable' });
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [client, configured, number, reload]);

  const certificate = result?.kind === 'found' ? result.certificate : null;

  return (
    <AppScreen>
      <BrandHeader subtitle="Certificate status" />
      <PageIntro eyebrow="Public verification" title="Certificate check" detail="This result checks only the number in the link. A failed connection is not treated as a missing certificate." />
      {!configured ? <Notice title="Verification is not available">Connect to the learning service in this build to check the number.</Notice> : null}
      {loading ? <StateBlock title="Checking this number" detail="Only one certificate number is being looked up." busy /> : null}
      {result?.kind === 'invalid_number' ? (
        <Notice title="That number could not be read" tone="warning">The number must look like AS-2026-00000001. Return to the checker and try the printed number or its link.</Notice>
      ) : null}
      {result?.kind === 'not_found' ? (
        <Notice title="No certificate matched this number" tone="warning">Check the letters, year, and eight digits. This response is only for the number provided.</Notice>
      ) : null}
      {result?.kind === 'unavailable' ? (
        <Surface style={styles.card}>
          <Notice title="The check could not be completed" tone="warning">A connection or service problem does not tell us whether the certificate exists. Try again later.</Notice>
          <AppButton title="Try again" tone="secondary" onPress={() => setReload((value) => value + 1)} />
        </Surface>
      ) : null}
      {certificate ? (
        <>
          <Notice title={certificate.valid ? 'Certificate valid' : 'Certificate not valid'} tone={certificate.valid ? 'neutral' : 'warning'}>
            {certificate.valid
              ? 'This number belongs to an issued AyahSpring certificate.'
              : certificate.revokedReason
                ? `This certificate is not valid. Reason: ${certificate.revokedReason}`
                : 'This certificate is not currently valid.'}
          </Notice>
          <Surface style={styles.card}>
            <Fact label="Certificate number" value={certificate.certificateNumber} mono />
            <Fact label="Learner" value={certificate.learnerName ?? '—'} />
            <Fact label="Course" value={certificate.courseTitle ?? '—'} />
            <Fact label="Course version" value={certificate.courseVersion === null ? '—' : String(certificate.courseVersion)} />
            <Fact label="Language" value={certificate.language ?? '—'} />
            <Fact label="Issue date" value={dateLabel(certificate.issuedOn)} />
          </Surface>
        </>
      ) : null}
      <AppButton title="Check another number" tone="secondary" onPress={() => router.replace('/verify')} />
      <AppButton title="Back to certificates" tone="quiet" onPress={() => router.push('/certificates')} />
    </AppScreen>
  );
}

function dateLabel(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function Fact({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text selectable style={[styles.factValue, mono ? styles.mono : null]}>{value}</Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { gap: 13, padding: 18 },
    fact: { gap: 3, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border, paddingVertical: 7 },
    factLabel: { color: colors.muted, fontSize: 12, lineHeight: 18, fontWeight: '700' },
    factValue: { color: colors.text, fontSize: 15, lineHeight: 22 },
    mono: { fontFamily: 'monospace', letterSpacing: 0.3 },
  });
}
