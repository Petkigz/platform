import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ExpoLinking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { NATIVE_SIGNUP_AGREEMENT_KEY, requiredSignupAgreementsFrom, serializePendingSignupAgreement, type SignupAgreementDocument } from '@/lib/policy-agreements';
import { isE164Phone } from '@/lib/native-auth';
import { recordPendingSignupAgreement } from '@/lib/record-policy-agreement';
import { useSession } from '@/providers/session-provider';
import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

type PolicyDocument = SignupAgreementDocument & { title: string };

export default function SignUpScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { client, configured } = useSession();
  const [documents, setDocuments] = useState<PolicyDocument[]>([]);
  const [policiesReady, setPoliciesReady] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+256');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [code, setCode] = useState('');
  const [pendingPhone, setPendingPhone] = useState(false);
  const [acceptedAt, setAcceptedAt] = useState<number | null>(null);
  const [createdUserId, setCreatedUserId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!client) {
      setPoliciesReady(true);
      return;
    }
    let active = true;
    void Promise.all([
      client.rpc('policies_in_force'),
      client.rpc('setting_bool', { p_key: 'auth.google_sign_in', p_default: false }),
    ]).then(([policyReply, googleReply]) => {
      if (!active) return;
      const accepted = policyReply.error ? null : requiredSignupAgreementsFrom(policyReply.data);
      if (accepted) {
        const rows = Array.isArray(policyReply.data) ? policyReply.data as Record<string, unknown>[] : [];
        setDocuments(accepted.map((document) => {
          const row = rows.find((candidate) => candidate.slug === document.slug);
          return { ...document, title: typeof row?.title === 'string' ? row.title : document.slug };
        }));
      } else {
        setDocuments([]);
      }
      setGoogleEnabled(!googleReply.error && googleReply.data === true);
      setPoliciesReady(true);
    }).catch(() => { if (active) setPoliciesReady(true); });
    return () => { active = false; };
  }, [client]);

  function validateAgreement(): boolean {
    setError(null);
    setNotice(null);
    if (!agreed) {
      setError('Please read and agree to the current Terms and Privacy Notice before creating an account.');
      return false;
    }
    if (documents.length !== 2 || !documents.some((doc) => doc.slug === 'terms') || !documents.some((doc) => doc.slug === 'privacy')) {
      setError('The current policy versions could not be confirmed. Open Policies and try again.');
      return false;
    }
    return true;
  }

  function validate(): boolean {
    if (!validateAgreement()) return false;
    if (mode === 'email' && !email.trim()) {
      setError('Enter your email address.');
      return false;
    }
    if (mode === 'phone' && !isE164Phone(phone)) {
      setError('Enter the whole phone number in international format, such as +256712345678.');
      return false;
    }
    if (password.length < 8) {
      setError('Choose a password with at least 8 characters.');
      return false;
    }
    if (password !== confirmation) {
      setError('The two passwords do not match.');
      return false;
    }
    return true;
  }

  async function savePendingAgreement(userId: string | null, time: number): Promise<boolean> {
    try {
      await SecureStore.setItemAsync(NATIVE_SIGNUP_AGREEMENT_KEY, serializePendingSignupAgreement({
        userId,
        acceptedAt: time,
        documents: documents.map(({ slug, version }) => ({ slug, version })),
      }));
      return true;
    } catch {
      return false;
    }
  }

  async function clearPendingAgreement() {
    await SecureStore.deleteItemAsync(NATIVE_SIGNUP_AGREEMENT_KEY).catch(() => undefined);
  }

  async function recordExactAgreements(userId: string, time: number): Promise<boolean> {
    // Keep the exact versions in secure storage until the database confirms both.
    await savePendingAgreement(userId, time);
    if (!client) return false;
    for (const document of documents) {
      try {
        const { data, error: acceptError } = await client.rpc('accept_policy', {
          p_slug: document.slug,
          p_version: document.version,
        });
        if (acceptError || !data || typeof data !== 'object' || Array.isArray(data)) return false;
        const result = data as { slug?: unknown; versionNumber?: unknown };
        if (result.slug !== document.slug || result.versionNumber !== document.version) return false;
      } catch {
        return false;
      }
    }
    await clearPendingAgreement();
    return true;
  }

  async function submit() {
    if (!client || busy || !validate()) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    const time = Date.now();
    setAcceptedAt(time);
    try {
      // Consent is stored before the account request, then bound to the returned
      // user id. The callback can finish recording if confirmation is required.
      if (!await savePendingAgreement(null, time)) {
        setError('Secure storage is not available, so the agreement cannot be recorded. Try again after restarting the app.');
        return;
      }
      const redirectTo = ExpoLinking.createURL('/auth/confirm?flow=email-signup&next=/learn');
      const { data, error: signUpError } = mode === 'email'
        ? await client.auth.signUp({
            email: email.trim(),
            password,
            options: { emailRedirectTo: redirectTo },
          })
        : await client.auth.signUp({ phone: phone.trim(), password });
      if (signUpError) {
        await clearPendingAgreement();
        setError('We could not create that account. Check the details or sign in if you already have an account.');
        return;
      }
      const createdUserId = data.user?.id ?? data.session?.user.id ?? null;
      if (createdUserId) await savePendingAgreement(createdUserId, time);
      if (data.session && !createdUserId) {
        setError('The new session could not be confirmed. Return to sign in and try again.');
        return;
      }

      if (mode === 'phone' && !data.session) {
        setPendingPhone(true);
        setNotice('A verification code was sent by text. Enter it below to finish creating your account.');
        return;
      }
      if (data.session && createdUserId) {
        const recorded = await recordExactAgreements(createdUserId, time);
        if (!recorded) {
          setCreatedUserId(createdUserId);
          setNotice('Your account is ready, but the agreement could not yet be confirmed. Review the current policy versions before continuing.');
          return;
        }
      } else if (mode === 'email') {
        setNotice('Check your email for a confirmation link. It will open AyahSpring so you can continue here.');
      } else {
        setNotice('Your account was created. Sign in to continue.');
      }
      if (data.session && createdUserId) router.replace('/learn');
    } catch {
      // A lost reply may follow a successful request, so keep the pending
      // agreement instead of claiming that no account was created.
      setError('We could not reach the sign-up service. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  async function verifyPhone() {
    if (!client || busy || !pendingPhone) return;
    if (!/^\d{4,10}$/u.test(code.trim())) {
      setError('Enter the verification code from your text message.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { data, error: verifyError } = await client.auth.verifyOtp({ phone: phone.trim(), token: code.trim(), type: 'sms' });
      const userId = data.user?.id ?? data.session?.user.id ?? null;
      if (verifyError || !userId) {
        setError('That verification code was not accepted. Check it and try again.');
        return;
      }
      const recorded = await recordExactAgreements(userId, acceptedAt ?? Date.now());
      setPendingPhone(false);
      if (!recorded) {
        setCreatedUserId(userId);
        setNotice('Your phone is verified, but the agreement could not yet be confirmed. Review the current policy versions before continuing.');
        return;
      }
      router.replace('/learn');
    } catch {
      setError('We could not verify the code. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  async function resendPhoneCode() {
    if (!client || busy || !pendingPhone) return;
    setBusy(true);
    setError(null);
    try {
      const { error: resendError } = await client.auth.resend({ type: 'sms', phone: phone.trim() });
      if (resendError) setError('We could not resend a code just now. Wait a moment and try again.');
      else setNotice('A new verification code was sent.');
    } catch {
      setError('We could not reach the verification service. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  async function retryAgreementRecording() {
    if (!client || !createdUserId || busy) return;
    setBusy(true);
    setError(null);
    try {
      const recorded = await recordExactAgreements(createdUserId, acceptedAt ?? Date.now());
      if (recorded) router.replace('/learn');
      else setNotice('The current agreement still could not be confirmed. Open the policy register and agree to the versions in force.');
    } catch {
      setNotice('The agreement service could not be reached. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  async function signUpWithGoogle() {
    if (!client || busy || !validateAgreement()) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    const time = Date.now();
    setAcceptedAt(time);
    try {
      if (!await savePendingAgreement(null, time)) {
        setError('Secure storage is not available, so the agreement cannot be recorded. Try again after restarting the app.');
        return;
      }
      const { data, error: oauthError } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: ExpoLinking.createURL('/auth/confirm?flow=google-signup&next=/learn'),
          queryParams: { prompt: 'select_account' },
          skipBrowserRedirect: true,
        },
      });
      if (oauthError || !data.url) {
        await clearPendingAgreement();
        setError('Google sign-in could not be started. Try again or create an account with email.');
        return;
      }
      await Linking.openURL(data.url);
    } catch {
      await clearPendingAgreement();
      setError('Google sign-in could not be opened on this device.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppScreen>
      <BrandHeader subtitle="Join AyahSpring" />
      <PageIntro eyebrow="Create account" title="Start learning" detail="Make an account for your own learning or to manage a family. Your choice applies only to this account." />

      {!configured ? <Notice title="The learning service is not configured">Set the public Supabase URL and anon key in this build. A service-role key must never be included in the app.</Notice> : null}
      {configured && !policiesReady ? <StateBlock title="Loading the current policies" detail="The Terms and Privacy Notice are checked before sign-up." busy /> : null}
      {policiesReady && documents.length !== 2 ? <Notice title="Current policy versions could not be confirmed" tone="warning">Account creation is paused until the current Terms and Privacy Notice can be read. You can open the policy register below.</Notice> : null}

      <Surface style={styles.card}>
        <View style={styles.modeRow}>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: mode === 'email' }} onPress={() => { setMode('email'); setPendingPhone(false); setError(null); setNotice(null); }} style={[styles.modeChoice, mode === 'email' ? styles.modeChoiceSelected : null]}>
            <Text style={[styles.modeText, mode === 'email' ? styles.modeTextSelected : null]}>Email</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: mode === 'phone' }} onPress={() => { setMode('phone'); setPendingPhone(false); setError(null); setNotice(null); }} style={[styles.modeChoice, mode === 'phone' ? styles.modeChoiceSelected : null]}>
            <Text style={[styles.modeText, mode === 'phone' ? styles.modeTextSelected : null]}>Phone</Text>
          </Pressable>
        </View>

        {documents.length === 2 ? (
          <View style={styles.agreementBox}>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: agreed }} onPress={() => setAgreed((current) => !current)} style={styles.checkRow}>
              <View style={[styles.checkbox, agreed ? styles.checkboxChecked : null]}>{agreed ? <Text style={styles.checkmark}>✓</Text> : null}</View>
              <Text style={styles.body}>I have read and agree to the current Terms and Privacy Notice.</Text>
            </Pressable>
            {documents.map((document) => (
              <Pressable key={document.slug} accessibilityRole="link" onPress={() => router.push({ pathname: '/policies/[slug]', params: { slug: document.slug } })} style={styles.policyLink}>
                <Text style={styles.linkText}>{document.title}</Text>
                <Text style={styles.muted}>Version {document.version}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <AppButton title="Read current policies" icon="document-text-outline" tone="quiet" onPress={() => router.push('/policies')} />
        )}

        {pendingPhone ? (
          <View style={styles.field}>
            <Text style={styles.label}>Text verification code</Text>
            <TextInput accessibilityLabel="Text verification code" keyboardType="number-pad" autoComplete="one-time-code" maxLength={10} value={code} onChangeText={setCode} style={styles.input} placeholder="Verification code" placeholderTextColor={colors.muted} />
            <AppButton title={busy ? 'Checking code…' : 'Verify phone'} onPress={verifyPhone} disabled={busy || !client} />
            <AppButton title="Resend code" tone="quiet" onPress={resendPhoneCode} disabled={busy || !client} />
          </View>
        ) : (
          <>
            {mode === 'email' ? (
              <View style={styles.field}>
                <Text style={styles.label}>Email address</Text>
                <TextInput accessibilityLabel="Email address" keyboardType="email-address" autoCapitalize="none" autoComplete="email" autoCorrect={false} value={email} onChangeText={setEmail} style={styles.input} placeholder="name@example.com" placeholderTextColor={colors.muted} />
              </View>
            ) : (
              <View style={styles.field}>
                <Text style={styles.label}>Phone number in international format</Text>
                <TextInput accessibilityLabel="Phone number in international format" keyboardType="phone-pad" autoComplete="tel" autoCapitalize="none" value={phone} onChangeText={setPhone} style={styles.input} placeholder="+256712345678" placeholderTextColor={colors.muted} />
                <Text style={styles.muted}>Use +, the country calling code, and the number without spaces. Example: +256712345678.</Text>
              </View>
            )}
            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <TextInput accessibilityLabel="Password" secureTextEntry autoComplete="new-password" maxLength={1024} value={password} onChangeText={setPassword} style={styles.input} placeholder="At least 8 characters" placeholderTextColor={colors.muted} />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Confirm password</Text>
              <TextInput accessibilityLabel="Confirm password" secureTextEntry autoComplete="new-password" maxLength={1024} value={confirmation} onChangeText={setConfirmation} onSubmitEditing={submit} style={styles.input} placeholder="Type it again" placeholderTextColor={colors.muted} />
            </View>
          </>
        )}

        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        {notice ? <Text accessibilityRole="status" style={styles.success}>{notice}</Text> : null}
        {!pendingPhone ? <AppButton title={busy ? 'Creating account…' : 'Create account'} icon="person-add-outline" onPress={submit} disabled={!configured || !policiesReady || documents.length !== 2 || busy || Boolean(createdUserId)} /> : null}
        {googleEnabled && documents.length === 2 && !pendingPhone && !createdUserId ? <AppButton title={busy ? 'Opening Google…' : 'Continue with Google'} icon="logo-google" tone="secondary" onPress={signUpWithGoogle} disabled={busy || !agreed || !configured} /> : null}
      </Surface>

      {createdUserId ? (
        <Surface style={styles.card}>
          <Notice title="Your account is ready">The exact agreement was not confirmed yet. You can retry it or read and accept the current versions.</Notice>
          <AppButton title={busy ? 'Checking agreement…' : 'Try again'} onPress={retryAgreementRecording} disabled={busy} />
          <AppButton title="Review current policies" tone="secondary" onPress={() => router.push({ pathname: '/policies', params: { agreement: 'required' } })} />
        </Surface>
      ) : null}

      <Surface style={styles.card}>
        <AppButton title="Already have an account? Sign in" tone="quiet" onPress={() => router.replace('/sign-in')} />
      </Surface>
    </AppScreen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { gap: 14 },
    modeRow: { flexDirection: 'row', gap: 8 },
    modeChoice: { flex: 1, minHeight: 44, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: radii.control, backgroundColor: colors.surface },
    modeChoiceSelected: { backgroundColor: colors.green, borderColor: colors.green },
    modeText: { color: colors.greenDark, fontSize: 14, fontWeight: '700' },
    modeTextSelected: { color: colors.buttonText },
    agreementBox: { gap: 8, padding: 13, borderRadius: radii.control, backgroundColor: colors.surfaceAlt, borderColor: colors.border, borderWidth: 1 },
    checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, paddingVertical: 4 },
    checkbox: { width: 24, height: 24, borderRadius: 5, borderWidth: 2, borderColor: colors.green, alignItems: 'center', justifyContent: 'center' },
    checkboxChecked: { backgroundColor: colors.green },
    checkmark: { color: colors.buttonText, fontSize: 16, fontWeight: '900' },
    policyLink: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 6 },
    field: { gap: 7 },
    label: { color: colors.text, fontSize: 14, fontWeight: '700' },
    input: { minHeight: 50, paddingHorizontal: 13, borderWidth: 1, borderColor: colors.border, borderRadius: radii.control, color: colors.text, backgroundColor: colors.surface, fontSize: 16 },
    body: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 21 },
    muted: { color: colors.muted, fontSize: 12, lineHeight: 18 },
    linkText: { flex: 1, color: colors.green, fontSize: 14, fontWeight: '700' },
    error: { color: colors.danger, fontSize: 14, lineHeight: 20 },
    success: { color: colors.green, fontSize: 14, lineHeight: 20 },
  });
}
