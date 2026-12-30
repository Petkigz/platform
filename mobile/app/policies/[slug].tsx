import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppButton, AppScreen, BodyText, BrandHeader, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { useSession } from '@/providers/session-provider';
import { type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

type PolicyPage = {
  slug: string;
  title: string;
  summary: string | null;
  versionNumber: number;
  effectiveAt: string | null;
  changeNote: string | null;
  body: string;
  acceptanceRequired: boolean;
};

type BodyBlock = { heading: boolean; text: string };

function parsePolicy(value: unknown): PolicyPage | null {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  if (typeof row.slug !== 'string' || !/^[a-z0-9-]+$/u.test(row.slug)) return null;
  if (typeof row.title !== 'string' || !row.title.trim()) return null;
  if (typeof row.versionNumber !== 'number' || !Number.isSafeInteger(row.versionNumber) || row.versionNumber < 1) return null;
  if (typeof row.body !== 'string') return null;
  return {
    slug: row.slug,
    title: row.title,
    summary: typeof row.summary === 'string' ? row.summary : null,
    versionNumber: row.versionNumber,
    effectiveAt: typeof row.effectiveAt === 'string' ? row.effectiveAt : null,
    changeNote: typeof row.changeNote === 'string' ? row.changeNote : null,
    body: row.body,
    acceptanceRequired: row.acceptanceRequired === true,
  };
}

/** Render only the policy register's markdown-lite text, never HTML or a draft. */
function readableBlocks(body: string): BodyBlock[] {
  return body.split(/\n{2,}/u).map((part) => part.trim()).filter((part) => part && !part.includes('[OWNER DECISION'))
    .map((text) => text.startsWith('## ') || text.startsWith('# ')
      ? { heading: true, text: text.replace(/^#{1,2}\s+/u, '') }
      : { heading: false, text });
}

export default function PolicyDetailScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { slug: routeSlug } = useLocalSearchParams<{ slug?: string | string[] }>();
  const slug = Array.isArray(routeSlug) ? routeSlug[0] : routeSlug;
  const { client, configured, session } = useSession();
  const [policy, setPolicy] = useState<PolicyPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [versionChanged, setVersionChanged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!client || !slug || !/^[a-z0-9-]+$/u.test(slug)) {
      setLoading(false);
      if (client) setFailed(true);
      return;
    }
    let active = true;
    setLoading(true);
    setFailed(false);
    setPolicy(null);
    setAccepted(false);
    setVersionChanged(false);
    setMessage(null);
    void (async () => {
      try {
        const { data, error } = await client.rpc('policy_page', { p_slug: slug });
        if (!active) return;
        const parsed = error ? null : parsePolicy(data);
        if (!parsed || parsed.slug !== slug) setFailed(true);
        else setPolicy(parsed);
      } catch {
        if (active) setFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [client, reload, slug]);

  const blocks = useMemo(() => policy ? readableBlocks(policy.body) : [], [policy]);

  const accept = useCallback(async () => {
    if (!client || !policy || !session || busy || !policy.acceptanceRequired) return;
    setBusy(true);
    setMessage(null);
    try {
      const { data, error } = await client.rpc('accept_policy', {
        p_slug: policy.slug,
        p_version: policy.versionNumber,
      });
      if (error) {
        if (/policy:(?:changed|not_in_force)/iu.test(error.message)) {
          setPolicy(null);
          setVersionChanged(true);
        } else {
          setMessage('This agreement could not be confirmed. Check your connection and try again.');
        }
        return;
      }
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        setMessage('This agreement could not be confirmed. Check your connection and try again.');
        return;
      }
      const result = data as { slug?: unknown; versionNumber?: unknown };
      if (result.slug !== policy.slug || result.versionNumber !== policy.versionNumber) {
        setPolicy(null);
        setVersionChanged(true);
        return;
      }
      setAccepted(true);
      setMessage('Your agreement to this exact version was recorded.');
    } catch {
      setMessage('The agreement service could not be reached. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }, [busy, client, policy, session]);

  return (
    <AppScreen>
      <BrandHeader subtitle="Policy document" />
      <AppButton title="All current policies" tone="quiet" onPress={() => router.push('/policies')} />
      {loading ? <StateBlock title="Loading the published document" detail="Drafts are never shown as policy." busy /> : null}
      {failed ? <Notice title="This policy could not be read" tone="warning">The current register did not return a published version. Nothing is being presented as in force.</Notice> : null}
      {versionChanged ? (
        <Surface style={styles.agreement}>
          <Notice title="The current version changed" tone="warning">This version is no longer the one in force. Reload to read the current text before agreeing.</Notice>
          <AppButton title="Reload current version" onPress={() => { setVersionChanged(false); setReload((value) => value + 1); }} />
        </Surface>
      ) : null}
      {policy && !versionChanged ? (
        <>
          <PageIntro eyebrow="Published policy" title={policy.title} detail={policy.summary ?? undefined} />
          <Surface style={styles.facts}>
            <Text style={styles.meta}>Version {policy.versionNumber}{policy.effectiveAt ? ` · in force from ${policy.effectiveAt.slice(0, 10)}` : ''}</Text>
            {policy.changeNote ? <Text style={styles.note}>{policy.changeNote}</Text> : null}
            <Text style={styles.meta}>The document below is shown in English as written.</Text>
          </Surface>
          <Surface style={styles.document}>
            {blocks.length ? blocks.map((block, index) => block.heading
              ? <Text key={index} style={styles.heading}>{block.text}</Text>
              : <BodyText key={index} style={styles.paragraph}>{block.text}</BodyText>)
              : <Text style={styles.meta}>This published document has no readable text.</Text>}
          </Surface>
          {policy.acceptanceRequired ? (
            <Surface style={styles.agreement}>
              <Text style={styles.heading}>Agreement</Text>
              {!session ? <Text style={styles.paragraph}>Sign in to record your agreement to this version.</Text> : null}
              {message ? <Text accessibilityRole={accepted ? 'status' : 'alert'} style={[styles.paragraph, accepted ? styles.success : styles.error]}>{message}</Text> : null}
              {session ? <AppButton title={busy ? 'Recording…' : accepted ? 'Agreed to this version' : 'I agree to this version'} onPress={accept} disabled={busy || accepted} /> : null}
              {!session ? <AppButton title="Sign in to agree" onPress={() => router.push({ pathname: '/sign-in', params: { next: `/policies/${policy.slug}` } })} /> : null}
            </Surface>
          ) : null}
        </>
      ) : null}
      {!configured ? <Notice title="The learning service is not configured">Connect to the learning service to read the current policy text.</Notice> : null}
      {failed ? <AppButton title="Try again" tone="secondary" onPress={() => setReload((value) => value + 1)} /> : null}
    </AppScreen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    facts: { gap: 8 },
    document: { gap: 14, padding: 18 },
    agreement: { gap: 11 },
    heading: { color: colors.greenDark, fontSize: 18, lineHeight: 25, fontWeight: '800' },
    paragraph: { color: colors.text, fontSize: 15, lineHeight: 24 },
    note: { color: colors.textSoft, fontSize: 14, lineHeight: 21, fontStyle: 'italic' },
    meta: { color: colors.muted, fontSize: 13, lineHeight: 19 },
    success: { color: colors.green, fontWeight: '700' },
    error: { color: colors.danger },
  });
}
