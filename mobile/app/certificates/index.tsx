import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { fetchNativeCertificates, type NativeCertificate } from '@/lib/native-certificates';
import { useSession } from '@/providers/session-provider';
import { type ThemeColors, useThemedStyles } from '@/theme';

function dateLabel(value: string | null): string {
  if (!value) return 'Date not recorded';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date not recorded';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export default function CertificatesScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const [certificates, setCertificates] = useState<NativeCertificate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!client || !ready || !session) {
      setCertificates([]);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(false);
    void fetchNativeCertificates(client).then((items) => {
      if (active) setCertificates(items);
    }).catch(() => {
      if (active) setError(true);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [client, ready, reload, session]);

  return (
    <AppScreen>
      <BrandHeader subtitle="Achievements" />
      <PageIntro eyebrow="Certificates" title="Your certificate shelf" detail="Certificates are snapshots of completed learning. A revoked certificate remains listed so its status and reason are clear." />

      {!configured ? <Notice title="The learning service is not configured">Connect the public Supabase URL and anon key in this build. A service-role key is never needed for certificate reading.</Notice> : null}
      {configured && !ready ? <StateBlock title="Restoring your secure session" detail="Certificate access is checked against your signed-in account." busy /> : null}
      {configured && ready && !session ? (
        <Surface style={styles.card}>
          <Notice title="Sign in to see certificates">Only certificates your account can access are shown here. Public verification never lists or searches certificates.</Notice>
          <AppButton title="Sign in" icon="log-in-outline" onPress={() => router.push({ pathname: '/sign-in', params: { next: '/certificates' } })} />
        </Surface>
      ) : null}
      {loading ? <StateBlock title="Loading your certificates" detail="The database applies the same learner-access rules used by the website." busy /> : null}
      {error ? (
        <Surface style={styles.card}>
          <Notice title="Certificates could not be loaded" tone="warning">Check your connection and try again. No certificate is described as missing when its list could not be read.</Notice>
          <AppButton title="Try again" tone="secondary" onPress={() => setReload((value) => value + 1)} />
        </Surface>
      ) : null}
      {configured && ready && session && !loading && !error && certificates.length === 0 ? (
        <Notice title="No certificates are visible yet">When a certificate is issued for a learner you can access, it will appear here.</Notice>
      ) : null}

      {certificates.map((certificate) => (
        <Surface key={certificate.id} style={styles.card}>
          <View style={styles.statusRow}>
            <Text style={[styles.badge, certificate.status === 'issued' ? styles.issued : styles.revoked]}>
              {certificate.status === 'issued' ? 'ISSUED' : 'REVOKED'}
            </Text>
            {certificate.courseLanguage ? <Text style={styles.language}>{certificate.courseLanguage}</Text> : null}
          </View>
          <Text style={styles.course}>{certificate.courseTitle}</Text>
          <Text style={styles.meta}>{certificate.learnerDisplayName} · Version {certificate.courseVersionNumber}</Text>
          <Text style={styles.meta}>Issued {dateLabel(certificate.issuedAt)}</Text>
          <Text selectable style={styles.number}>{certificate.certificateNumber}</Text>
          {certificate.status === 'revoked' ? (
            <Notice title="This certificate is no longer valid" tone="warning">
              {certificate.revocationReason ? `Reason: ${certificate.revocationReason}` : 'The certificate has been revoked.'}
            </Notice>
          ) : null}
          <AppButton
            title="Check certificate status"
            icon="shield-checkmark-outline"
            tone="secondary"
            onPress={() => router.push({ pathname: '/verify/[number]', params: { number: certificate.certificateNumber } })}
          />
        </Surface>
      ))}

      <Surface style={styles.card}>
        <Text style={styles.sectionTitle}>Check a certificate number</Text>
        <Text style={styles.meta}>You can verify one number held by a learner, school, or employer. The lookup cannot search or list certificates.</Text>
        <AppButton title="Open certificate checker" icon="search-outline" onPress={() => router.push('/verify')} />
        <Pressable accessibilityRole="link" onPress={() => router.push('/learn')} style={styles.backLink}>
          <Text style={styles.link}>Back to learning</Text>
        </Pressable>
      </Surface>
    </AppScreen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { gap: 10, padding: 18 },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    badge: { overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, fontSize: 11, fontWeight: '900', letterSpacing: 0.7 },
    issued: { color: colors.greenDark, backgroundColor: colors.greenSoft },
    revoked: { color: colors.warning, backgroundColor: colors.warningBackground },
    language: { color: colors.muted, fontSize: 12, fontWeight: '700' },
    course: { color: colors.greenDark, fontSize: 19, lineHeight: 26, fontWeight: '800' },
    meta: { color: colors.textSoft, fontSize: 13, lineHeight: 20 },
    number: { color: colors.text, fontSize: 15, lineHeight: 22, fontFamily: 'monospace', letterSpacing: 0.3, paddingVertical: 4 },
    sectionTitle: { color: colors.greenDark, fontSize: 17, lineHeight: 23, fontWeight: '800' },
    backLink: { alignSelf: 'center', minHeight: 42, justifyContent: 'center', paddingHorizontal: 12 },
    link: { color: colors.green, fontSize: 14, fontWeight: '700' },
  });
}
