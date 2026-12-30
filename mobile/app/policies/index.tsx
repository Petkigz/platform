import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { useSession } from '@/providers/session-provider';
import { type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

type Policy = {
  slug: string;
  title: string;
  summary: string | null;
  versionNumber: number;
  effectiveAt: string | null;
  acceptanceRequired: boolean;
};

function policiesFrom(value: unknown): Policy[] | null {
  if (!Array.isArray(value)) return null;
  const result: Policy[] = [];
  for (const item of value) {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) continue;
    const row = item as Record<string, unknown>;
    if (typeof row.slug !== 'string' || !/^[a-z0-9-]+$/u.test(row.slug)) continue;
    if (typeof row.title !== 'string' || !row.title.trim()) continue;
    if (typeof row.versionNumber !== 'number' || !Number.isSafeInteger(row.versionNumber) || row.versionNumber < 1) continue;
    result.push({
      slug: row.slug,
      title: row.title,
      summary: typeof row.summary === 'string' ? row.summary : null,
      versionNumber: row.versionNumber,
      effectiveAt: typeof row.effectiveAt === 'string' ? row.effectiveAt : null,
      acceptanceRequired: row.acceptanceRequired === true,
    });
  }
  return result;
}

export default function PoliciesScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const params = useLocalSearchParams<{ agreement?: string | string[] }>();
  const agreementNeeded = (Array.isArray(params.agreement) ? params.agreement[0] : params.agreement) === 'required';
  const { client, configured } = useSession();
  const [policies, setPolicies] = useState<Policy[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!client) return;
    let active = true;
    setPolicies(null);
    setFailed(false);
    void (async () => {
      try {
        const { data, error } = await client.rpc('policies_in_force');
        if (!active) return;
        const parsed = error ? null : policiesFrom(data);
        if (parsed === null) setFailed(true);
        else setPolicies(parsed);
      } catch {
        if (active) setFailed(true);
      }
    })();
    return () => { active = false; };
  }, [client, reload]);

  return (
    <AppScreen>
      <BrandHeader subtitle="AyahSpring policies" />
      <PageIntro eyebrow="Policy register" title="Policies in force" detail="Read each published document as written. A draft is not an agreement, and only current versions are shown here." />
      {agreementNeeded ? <Notice title="Review and accept the current versions">Your account is ready, but the sign-up agreement could not be confirmed against the published version. Open the Terms and Privacy Notice below and agree to each current version.</Notice> : null}
      {!configured ? <Notice title="Policies could not be loaded">Connect to the learning service to read the current policy register.</Notice> : null}
      {configured && policies === null && !failed ? <StateBlock title="Loading current policies" detail="Only published versions are displayed." busy /> : null}
      {failed ? <Notice title="The register could not be read" tone="warning">Check your connection and try again. Nothing is described as being in force unless the current register confirms it.</Notice> : null}
      {failed ? <AppButton title="Try again" tone="secondary" onPress={() => setReload((value) => value + 1)} /> : null}
      {policies?.length === 0 ? <Notice title="No policies are in force">The policy register has no published versions at the moment.</Notice> : null}
      {policies?.map((policy) => (
        <Pressable key={policy.slug} accessibilityRole="link" onPress={() => router.push({ pathname: '/policies/[slug]', params: { slug: policy.slug } })}>
          <Surface style={styles.card}>
            <View style={styles.titleLine}>
              <Text style={styles.title}>{policy.title}</Text>
              <Text style={styles.chevron}>›</Text>
            </View>
            {policy.summary ? <Text style={styles.body}>{policy.summary}</Text> : null}
            <Text style={styles.meta}>Version {policy.versionNumber}{policy.acceptanceRequired ? ' · agreement required' : ''}</Text>
          </Surface>
        </Pressable>
      ))}
    </AppScreen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { gap: 7, paddingVertical: 16 },
    titleLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    title: { flex: 1, color: colors.greenDark, fontSize: 17, lineHeight: 23, fontWeight: '800' },
    chevron: { color: colors.green, fontSize: 26, lineHeight: 28 },
    body: { color: colors.textSoft, fontSize: 14, lineHeight: 21 },
    meta: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  });
}
