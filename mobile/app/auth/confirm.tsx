import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import * as ExpoLinking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { NATIVE_PASSWORD_RECOVERY_KEY, safeAuthReturnPath, serializePasswordRecoveryProof } from '@/lib/native-auth';
import { recordPendingSignupAgreement } from '@/lib/record-policy-agreement';
import { useSession } from '@/providers/session-provider';
import type { NativeSupabase } from '@/lib/supabase';
import { type ThemeColors, useThemedStyles } from '@/theme';

const RECOVERY_PROOF_MS = 15 * 60 * 1000;

type Params = Record<string, string | string[] | undefined>;

function single(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  return Array.isArray(value) && typeof value[0] === 'string' ? value[0] : undefined;
}

function paramsFromUrl(raw: string | null): Params {
  if (!raw) return {};
  try {
    const url = new URL(raw);
    const query: Params = {};
    url.searchParams.forEach((value, key) => { query[key] = value; });
    const fragment = new URLSearchParams(url.hash.replace(/^#/u, ''));
    fragment.forEach((value, key) => { if (!(key in query)) query[key] = value; });
    return query;
  } catch {
    return {};
  }
}

export default function AuthConfirmScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const routeParams = useLocalSearchParams<Params>();
  const { client, configured } = useSession();
  const [incomingUrl, setIncomingUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const handled = useRef(new Set<string>());
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    let active = true;
    void ExpoLinking.getInitialURL().then((url) => { if (active && url) setIncomingUrl(url); }).catch(() => undefined);
    const subscription = ExpoLinking.addEventListener('url', ({ url }) => setIncomingUrl(url));
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  const params = useMemo(() => ({ ...paramsFromUrl(incomingUrl), ...routeParams }), [incomingUrl, routeParams]);
  const callbackCode = single(params.code);
  const tokenHash = single(params.token_hash);
  const otpType = single(params.type);
  const flow = single(params.flow);
  const target = safeAuthReturnPath(single(params.next));
  const authError = single(params.error) || single(params.error_description);

  useEffect(() => {
    const maybeClient = client;
    if (!configured || !maybeClient) {
      setLoading(false);
      setError('The learning service is not configured in this app.');
      return;
    }
    const authClient: NativeSupabase = maybeClient;
    const callbackKey = `${callbackCode ?? ''}|${tokenHash ?? ''}|${otpType ?? ''}|${flow ?? ''}|${authError ?? ''}`;
    if (handled.current.has(callbackKey)) return;
    if (!callbackCode && !tokenHash && !authError) {
      setLoading(false);
      setError('This sign-in or confirmation link is incomplete or has expired. Request a new link and try again.');
      return;
    }
    handled.current.add(callbackKey);

    async function finish() {
      setLoading(true);
      setError(null);
      if (authError) {
        if (mounted.current) {
          setLoading(false);
          setError('This sign-in link could not be confirmed. Request a new link and try again.');
        }
        return;
      }

      let userId: string | null = null;
      if (callbackCode) {
        const { data, error: exchangeError } = await authClient.auth.exchangeCodeForSession(callbackCode);
        if (exchangeError) throw exchangeError;
        userId = data.user?.id ?? data.session?.user.id ?? null;
      } else if (tokenHash && otpType) {
        const emailTypes = ['signup', 'invite', 'magiclink', 'recovery', 'email_change', 'email'] as const;
        if (!emailTypes.includes(otpType as typeof emailTypes[number])) throw new Error('Unsupported confirmation type');
        const { data, error: verifyError } = await authClient.auth.verifyOtp({
          token_hash: tokenHash,
          type: otpType as typeof emailTypes[number],
        });
        if (verifyError) throw verifyError;
        userId = data.user?.id ?? data.session?.user.id ?? null;
      } else {
        throw new Error('Missing confirmation token');
      }

      if (!userId) throw new Error('The confirmed account could not be verified');

      if (otpType === 'recovery' || flow === 'recovery') {
        await SecureStore.setItemAsync(NATIVE_PASSWORD_RECOVERY_KEY, serializePasswordRecoveryProof({
          userId,
          expiresAt: Date.now() + RECOVERY_PROOF_MS,
        }));
        if (mounted.current) router.replace('/reset-password');
        return;
      }

      let agreementResult: Awaited<ReturnType<typeof recordPendingSignupAgreement>> | null = null;
      if (flow === 'google-signup' || flow === 'email-signup' || otpType === 'signup') {
        // An unbound agreement is accepted only on the signup confirmation the
        // person just initiated. A routine sign-in never consumes one.
        agreementResult = await recordPendingSignupAgreement(authClient, userId, true);
      }
      if (mounted.current) {
        if (agreementResult && agreementResult !== 'recorded' && agreementResult !== 'none') {
          router.replace({ pathname: '/policies', params: { agreement: 'required' } });
        } else {
          router.replace(target);
        }
      }
    }

    void finish().catch(() => {
      if (mounted.current) {
        setLoading(false);
        setError('We could not confirm this link. It may have expired; request a fresh one and try again.');
      }
    });
  }, [authError, callbackCode, client, configured, flow, otpType, router, target, tokenHash]);

  return (
    <AppScreen>
      <BrandHeader subtitle="Secure account confirmation" />
      <PageIntro eyebrow="Account security" title="Confirming your link" detail="The link is checked by AyahSpring and your session is stored securely on this device." />
      {loading ? <StateBlock title="Checking the confirmation" detail="Please keep this screen open for a moment." busy /> : null}
      {error ? (
        <Surface style={styles.card}>
          <Notice title="Link not confirmed" tone="warning">{error}</Notice>
          <AppButton title="Go to sign in" onPress={() => router.replace('/sign-in')} />
          <AppButton title="Back to sign-up" tone="quiet" onPress={() => router.replace('/sign-up')} />
        </Surface>
      ) : null}
    </AppScreen>
  );
}

function createStyles(_colors: ThemeColors) {
  return StyleSheet.create({ card: { gap: 14 } });
}
