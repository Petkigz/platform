import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import WebView, { type WebViewMessageEvent, type WebViewNavigation, type WebViewProps } from 'react-native-webview';

import {
  AppButton,
  AppScreen,
  BrandHeader,
  Notice,
  PageIntro,
  StateBlock,
} from '@/components/ui';
import { SignInPrompt } from '@/components/auth-prompt';
import {
  canImportWebSessionIntoNative,
  canNavigateToPlatformPath,
  createNativeBridgeId,
  firstPartyNavigationInjection,
  isNativeSessionPayload,
  isTrustedPlatformUrl,
  nativeBridgeInitInjection,
  nativeSessionInjection,
  nativeSignOutInjection,
  parsePlatformSessionMessage,
  safePlatformPath,
  type PlatformBridgeFailureCode,
  trustedPlatformOrigin,
} from '@/lib/platform-bridge';
import { platformPathRequiresNativeSession } from '@/lib/platform-route';
import { publicSiteUrl } from '@/lib/site-links';
import { useSession } from '@/providers/session-provider';
import { type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

export default function PlatformScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { client, ready, session } = useSession();
  const params = useLocalSearchParams<{ path?: string | string[] }>();
  const pathParam = Array.isArray(params.path) ? params.path[0] : params.path;
  const requestedPath = safePlatformPath(pathParam) ?? '/';
  const requiresNativeSession = platformPathRequiresNativeSession(requestedPath);
  const siteUrl = process.env.EXPO_PUBLIC_SITE_URL?.trim() ?? '';
  const origin = trustedPlatformOrigin(siteUrl);
  const baseUrl = publicSiteUrl('/');
  const targetUrl = publicSiteUrl(requestedPath);
  const webView = useRef<WebView<WebViewProps>>(null);
  const [bridgeId, setBridgeId] = useState(() => createNativeBridgeId());
  const currentUrlRef = useRef(baseUrl ?? '');
  const loadedTrustedDocument = useRef(false);
  const nativeSessionWasPresent = useRef(false);
  const nativeSignOutPending = useRef(false);
  const sessionRef = useRef(session);
  const readyRef = useRef(ready);
  const sessionSync = useRef<Promise<void>>(Promise.resolve());
  const requestedPathRef = useRef(requestedPath);
  const routedPath = useRef<string | null>(null);
  const webSessionReady = useRef(false);
  const webReportedSignedOut = useRef(false);
  const webReportedSession = useRef<{ access_token: string; refresh_token: string } | null>(null);
  const webSessionSyncFailed = useRef(false);
  const [currentUrl, setCurrentUrl] = useState(baseUrl ?? '');
  const [pageRevision, setPageRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [canGoBack, setCanGoBack] = useState(false);
  const [bridgeState, setBridgeState] = useState<'connecting' | 'ready' | 'error'>('connecting');
  const [bridgeFailure, setBridgeFailure] = useState<PlatformBridgeFailureCode | null>(null);
  const [loadError, setLoadError] = useState(false);

  sessionRef.current = session;
  readyRef.current = ready;
  requestedPathRef.current = requestedPath;

  const currentHost = useMemo(() => {
    try {
      return new URL(currentUrl).host;
    } catch {
      return 'AyahSpring';
    }
  }, [currentUrl]);
  const isFirstParty = isTrustedPlatformUrl(currentUrl, siteUrl);

  useEffect(() => {
    if (!ready || loading || bridgeState !== 'connecting'
      || !loadedTrustedDocument.current || !isTrustedPlatformUrl(currentUrlRef.current, siteUrl)) return;
    const timeout = setTimeout(() => {
      setBridgeFailure('native_bridge_timeout');
      setBridgeState('error');
    }, 15_000);
    return () => clearTimeout(timeout);
  }, [bridgeState, currentUrl, loading, pageRevision, ready, siteUrl]);

  useEffect(() => {
    if (!ready || session || nativeSessionWasPresent.current || nativeSignOutPending.current
      || !loadedTrustedDocument.current || !isTrustedPlatformUrl(currentUrlRef.current, siteUrl)) return;
    const script = nativeBridgeInitInjection(bridgeId, siteUrl);
    if (script) webView.current?.injectJavaScript(script);
  }, [bridgeId, currentUrl, pageRevision, ready, session, siteUrl]);

  useEffect(() => {
    if (!ready || !loadedTrustedDocument.current || !isTrustedPlatformUrl(currentUrlRef.current, siteUrl)) return;

    if (session) {
      nativeSessionWasPresent.current = true;
      nativeSignOutPending.current = false;
      const script = nativeSessionInjection(session, siteUrl, bridgeId);
      if (script) webView.current?.injectJavaScript(script);
      return;
    }

    if (nativeSessionWasPresent.current) {
      nativeSessionWasPresent.current = false;
      nativeSignOutPending.current = true;
      const script = nativeSignOutInjection(siteUrl, bridgeId);
      if (script) webView.current?.injectJavaScript(script);
    }
  }, [bridgeId, currentUrl, pageRevision, ready, session, siteUrl]);

  useEffect(() => {
    if (requestedPath === '/' || !targetUrl || !isFirstParty || !loadedTrustedDocument.current) return;
    if (requiresNativeSession && (!ready || !session)) return;
    if (!canNavigateToPlatformPath({
      nativeSessionReady: ready,
      nativeSessionPresent: Boolean(session),
      webSessionReady: webSessionReady.current,
      webReportedSignedOut: webReportedSignedOut.current,
    }) || routedPath.current === requestedPath) return;
    const script = firstPartyNavigationInjection(targetUrl, siteUrl);
    if (!script) return;
    routedPath.current = requestedPath;
    webView.current?.injectJavaScript(script);
  }, [isFirstParty, pageRevision, ready, requestedPath, requiresNativeSession, session, siteUrl, targetUrl]);

  function failBridge(reason: PlatformBridgeFailureCode) {
    setBridgeFailure(reason);
    setBridgeState('error');
  }

  function updateNavigation(navigation: Pick<WebViewNavigation, 'url' | 'canGoBack'>) {
    currentUrlRef.current = navigation.url;
    setCurrentUrl(navigation.url);
    setCanGoBack(navigation.canGoBack);
  }

  function onLoadStart(navigation: Pick<WebViewNavigation, 'url' | 'canGoBack'>) {
    setBridgeId(createNativeBridgeId());
    webSessionReady.current = false;
    webReportedSignedOut.current = false;
    webReportedSession.current = null;
    webSessionSyncFailed.current = false;
    setBridgeFailure(null);
    setBridgeState('connecting');
    updateNavigation(navigation);
    loadedTrustedDocument.current = false;
    setLoading(true);
    setLoadError(false);
  }

  function onLoadEnd(navigation: Pick<WebViewNavigation, 'url' | 'canGoBack'>) {
    updateNavigation(navigation);
    loadedTrustedDocument.current = isTrustedPlatformUrl(navigation.url, siteUrl);
    setPageRevision((revision) => revision + 1);
    setLoading(false);
  }

  function navigateToRequestedPath() {
    const path = requestedPathRef.current;
    const url = publicSiteUrl(path);
    if (path === '/' || !url || !loadedTrustedDocument.current || routedPath.current === path) return;
    const script = firstPartyNavigationInjection(url, siteUrl);
    if (!script) return;
    routedPath.current = path;
    webView.current?.injectJavaScript(script);
  }

  async function handleBridgeMessage(event: WebViewMessageEvent) {
    if (!isTrustedPlatformUrl(event.nativeEvent.url, siteUrl)
      || !isTrustedPlatformUrl(currentUrlRef.current, siteUrl)) return;
    const message = parsePlatformSessionMessage(event.nativeEvent.data, bridgeId);
    if (!message) return;

    if (message.type === 'auth-session') {
      if (!client || !isNativeSessionPayload(message)) {
        webSessionSyncFailed.current = true;
        failBridge('native_session_payload_invalid');
        return;
      }
      if (!canImportWebSessionIntoNative(readyRef.current, Boolean(sessionRef.current))) {
        webReportedSession.current = null;
        if (readyRef.current && !sessionRef.current) {
          nativeSignOutPending.current = true;
          webSessionReady.current = false;
          setBridgeState('connecting');
          const script = nativeSignOutInjection(siteUrl, bridgeId);
          if (script) webView.current?.injectJavaScript(script);
        }
        return;
      }
      webReportedSession.current = {
        access_token: message.access_token,
        refresh_token: message.refresh_token,
      };
      webSessionSyncFailed.current = false;
      sessionSync.current = sessionSync.current
        .catch(() => undefined)
        .then(async () => {
          const { data: { session: current } } = await client.auth.getSession();
          if (current?.access_token === message.access_token && current.refresh_token === message.refresh_token) return;
          const { error } = await client.auth.setSession({
            access_token: message.access_token,
            refresh_token: message.refresh_token,
          });
          if (error) throw error;
        })
        .catch(() => {
          webSessionSyncFailed.current = true;
          failBridge('native_session_sync_failed');
        });
      await sessionSync.current;
      return;
    }

    if (message.type === 'auth-signed-out') {
      webReportedSession.current = null;
      webSessionSyncFailed.current = false;
      if (!client || !sessionRef.current) return;
      sessionSync.current = sessionSync.current
        .catch(() => undefined)
        .then(async () => {
          const { error } = await client.auth.signOut();
          if (error) throw error;
        })
        .catch(() => {
          webSessionSyncFailed.current = true;
          failBridge('native_sign_out_failed');
        });
      await sessionSync.current;
      return;
    }

    if (message.type === 'bridge-error') {
      webSessionReady.current = false;
      webSessionSyncFailed.current = true;
      failBridge(message.reason ?? 'web_bridge_error');
      if (!requiresNativeSession) navigateToRequestedPath();
      return;
    }

    if (message.type === 'bridge-ready') {
      if (message.signed_in && !sessionRef.current && readyRef.current) {
        nativeSignOutPending.current = true;
        webSessionReady.current = false;
        setBridgeState('connecting');
        const script = nativeSignOutInjection(siteUrl, bridgeId);
        if (script) webView.current?.injectJavaScript(script);
        return;
      }
      if (!message.signed_in) {
        if (sessionRef.current) return;
        webReportedSignedOut.current = true;
        nativeSignOutPending.current = false;
        if (!readyRef.current) return;
      } else {
        webReportedSignedOut.current = false;
      }
      try {
        await sessionSync.current;
        if (webSessionSyncFailed.current) {
          failBridge('native_session_sync_failed');
          return;
        }
        if (message.signed_in && client) {
          const { data: { session: current } } = await client.auth.getSession();
          const expected = webReportedSession.current;
          if (!current || (expected && (
            current.access_token !== expected.access_token
            || current.refresh_token !== expected.refresh_token
          ))) {
            failBridge('native_session_mismatch');
            return;
          }
        } else if (!message.signed_in && sessionRef.current) {
          return;
        }
        webSessionReady.current = true;
        setBridgeFailure(null);
        setBridgeState('ready');
        navigateToRequestedPath();
      } catch {
        failBridge('native_session_check_failed');
      }
    }
  }

  if (requiresNativeSession && !ready) {
    return (
      <AppScreen>
        <BrandHeader subtitle="Secure feature access" />
        <StateBlock title="Restoring your app sign-in" detail="Protected features open after the native session is ready." busy />
      </AppScreen>
    );
  }

  if (requiresNativeSession && !session) {
    return (
      <AppScreen>
        <BrandHeader subtitle="Secure feature access" />
        <PageIntro eyebrow="Sign in once" title="Use your AyahSpring app sign-in" detail="This protected feature uses the native app session. You will not be asked to sign in again on a web page." />
        <SignInPrompt next={`/platform-web?path=${encodeURIComponent(requestedPath)}`} />
      </AppScreen>
    );
  }

  if (!baseUrl || !origin) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: colors.canvas }]}>
        <View style={styles.missingConfig}>
          <Text style={styles.title}>AyahSpring feature unavailable</Text>
          <Notice title="In-app platform address is not configured">
            Add the current AyahSpring preview site address to the native build profile, then rebuild.
          </Notice>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <View style={[styles.toolbar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.toolbarText}>
          <Text style={[styles.title, { color: colors.greenDark }]}>AyahSpring feature</Text>
          <Text style={[styles.host, { color: isFirstParty ? colors.muted : colors.warning }]} numberOfLines={1}>
            {isFirstParty ? 'Secure in-app feature' : `${currentHost} · external content`}
          </Text>
        </View>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back in the platform"
            accessibilityState={{ disabled: !canGoBack }}
            disabled={!canGoBack}
            onPress={() => webView.current?.goBack()}
            style={({ pressed }) => [styles.actionButton, !canGoBack ? styles.disabled : null, pressed && canGoBack ? styles.pressed : null]}
          >
            <Ionicons name="arrow-back" color={canGoBack ? colors.greenDark : colors.muted} size={19} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reload platform page"
            onPress={() => webView.current?.reload()}
            style={({ pressed }) => [styles.actionButton, pressed ? styles.pressed : null]}
          >
            <Ionicons name="refresh" color={colors.greenDark} size={19} />
          </Pressable>
        </View>
      </View>

      {bridgeState === 'error' && !requiresNativeSession && !session ? (
        <View style={styles.inlineNotice}>
          <Notice title="This feature could not connect just now">
            The app kept your sign-in private. Return to More and try the feature again later.
          </Notice>
        </View>
      ) : null}

      {loadError ? (
        <View style={styles.loadError}>
          <Text style={[styles.title, { color: colors.greenDark }]}>AyahSpring could not load</Text>
          <Text style={[styles.detail, { color: colors.text }]}>Check your connection and try again.</Text>
          <Pressable accessibilityRole="button" onPress={() => webView.current?.reload()} style={styles.retry}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.webContent}>
          <WebView<WebViewProps>
            ref={webView}
            source={{ uri: baseUrl }}
            style={styles.webView}
            originWhitelist={['https://*', 'about:blank']}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            thirdPartyCookiesEnabled={false}
            cacheEnabled
            allowsBackForwardNavigationGestures
            setSupportMultipleWindows={false}
            startInLoadingState
            onLoadStart={(event) => onLoadStart(event.nativeEvent)}
            onLoadEnd={(event) => onLoadEnd(event.nativeEvent)}
            onNavigationStateChange={updateNavigation}
            onMessage={(event) => { void handleBridgeMessage(event); }}
            onError={() => { setLoading(false); setLoadError(true); }}
            onHttpError={(event) => {
              if (event.nativeEvent.statusCode >= 500) setLoadError(true);
            }}
            renderLoading={() => (
              <View style={styles.loading}>
                <ActivityIndicator color={colors.green} />
                <Text style={[styles.detail, { color: colors.muted }]}>Opening AyahSpring…</Text>
              </View>
            )}
            onShouldStartLoadWithRequest={(request) => {
              if (request.url.startsWith('https://') || request.url === 'about:blank') return true;
              if (/^(mailto|tel):/iu.test(request.url)) {
                void Linking.openURL(request.url).catch(() => setBridgeState('error'));
              }
              return false;
            }}
          />
          {isFirstParty && (bridgeState === 'connecting' || (bridgeState === 'error' && (session || nativeSignOutPending.current))) ? (
            <View style={[styles.sessionOverlay, { backgroundColor: colors.canvas }]}>
              {bridgeState === 'error' ? (
                <StateBlock
                  title={session ? 'We could not confirm your app sign-in' : 'We could not clear the previous web session'}
                  detail={session
                    ? `This feature is paused. The app did not open a second sign-in page, and your native session has not been changed. Check your connection and retry.${bridgeFailure ? ` Diagnostic code: ${bridgeFailure}.` : ''}`
                    : `This page is blocked until the old web session is cleared. Use the app sign-in or retry; we will not ask you to log in on a web page.${bridgeFailure ? ` Diagnostic code: ${bridgeFailure}.` : ''}`}
                  action={(
                    <View style={styles.sessionActions}>
                      <AppButton title="Retry secure connection" icon="refresh-outline" onPress={() => webView.current?.reload()} />
                      <AppButton title="Back to More" tone="secondary" onPress={() => router.replace('/platform' as Href)} />
                    </View>
                  )}
                />
              ) : (
                <StateBlock
                  title={session ? 'Connecting your secure sign-in' : 'Preparing this in-app feature'}
                  detail={session
                    ? 'This feature will open only after the app confirms your existing session.'
                    : 'The app is checking and clearing any old web session before opening this feature.'}
                  busy
                />
              )}
            </View>
          ) : null}
        </View>
      )}
      {loading && !loadError ? <View pointerEvents="none" style={[styles.loadingBar, { backgroundColor: colors.green }]} /> : null}
    </SafeAreaView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: { flex: 1 },
    toolbar: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, borderBottomWidth: StyleSheet.hairlineWidth },
    toolbarText: { flex: 1, minWidth: 0, gap: 2 },
    title: { fontSize: 16, lineHeight: 21, fontWeight: '800' },
    host: { fontSize: 11, lineHeight: 15, fontWeight: '600' },
    actions: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    actionButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
    webContent: { flex: 1 },
    sessionOverlay: { ...StyleSheet.absoluteFill, zIndex: 5, justifyContent: 'center', padding: 14 },
    sessionActions: { gap: 9, width: '100%' },
    disabled: { opacity: 0.45 },
    pressed: { opacity: 0.65 },
    webView: { flex: 1, backgroundColor: colors.canvas },
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: colors.canvas },
    loadingBar: { position: 'absolute', left: 0, right: 0, top: 0, height: 2 },
    inlineNotice: { paddingHorizontal: 10, paddingTop: 8 },
    missingConfig: { flex: 1, justifyContent: 'center', gap: 16, padding: 22 },
    loadError: { flex: 1, justifyContent: 'center', alignItems: 'flex-start', gap: 12, padding: 22 },
    detail: { fontSize: 14, lineHeight: 21 },
    retry: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 12, backgroundColor: colors.green },
    retryText: { color: colors.buttonText, fontWeight: '800' },
  });
}
