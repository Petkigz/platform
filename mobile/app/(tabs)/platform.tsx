import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import WebView, { type WebViewMessageEvent, type WebViewNavigation, type WebViewProps } from 'react-native-webview';

import { Notice } from '@/components/ui';
import {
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
  trustedPlatformOrigin,
} from '@/lib/platform-bridge';
import { publicSiteUrl } from '@/lib/site-links';
import { useSession } from '@/providers/session-provider';
import { type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

export default function PlatformScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const { client, ready, session } = useSession();
  const params = useLocalSearchParams<{ path?: string | string[] }>();
  const pathParam = Array.isArray(params.path) ? params.path[0] : params.path;
  const requestedPath = safePlatformPath(pathParam) ?? '/';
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
  }, [isFirstParty, pageRevision, ready, requestedPath, session, siteUrl, targetUrl]);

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
        setBridgeState('error');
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
          setBridgeState('error');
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
          setBridgeState('error');
        });
      await sessionSync.current;
      return;
    }

    if (message.type === 'bridge-error') {
      webSessionReady.current = true;
      setBridgeState('error');
      navigateToRequestedPath();
      return;
    }

    if (message.type === 'bridge-ready') {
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
          setBridgeState('error');
          return;
        }
        if (message.signed_in && client) {
          const { data: { session: current } } = await client.auth.getSession();
          const expected = webReportedSession.current;
          if (!current || (expected && (
            current.access_token !== expected.access_token
            || current.refresh_token !== expected.refresh_token
          ))) {
            setBridgeState('error');
            return;
          }
        } else if (!message.signed_in && sessionRef.current) {
          return;
        }
        webSessionReady.current = true;
        setBridgeState('ready');
        navigateToRequestedPath();
      } catch {
        setBridgeState('error');
      }
    }
  }

  async function openCurrentPageInBrowser() {
    if (!currentUrl.startsWith('https://')) return;
    try {
      await Linking.openURL(currentUrl);
    } catch {
      setBridgeState('error');
    }
  }

  if (!baseUrl || !origin) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: colors.canvas }]}>
        <View style={styles.missingConfig}>
          <Text style={styles.title}>All AyahSpring features</Text>
          <Notice title="Website address is not configured">
            Add EXPO_PUBLIC_SITE_URL to the native build profile, then rebuild to open the full platform inside the app.
          </Notice>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <View style={[styles.toolbar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.toolbarText}>
          <Text style={[styles.title, { color: colors.greenDark }]}>All features</Text>
          <Text style={[styles.host, { color: isFirstParty ? colors.muted : colors.warning }]} numberOfLines={1}>
            {currentHost}{isFirstParty ? '' : ' · external site'}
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
          {!isFirstParty ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open external page in browser"
              onPress={() => void openCurrentPageInBrowser()}
              style={({ pressed }) => [styles.actionButton, pressed ? styles.pressed : null]}
            >
              <Ionicons name="open-outline" color={colors.greenDark} size={19} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {bridgeState === 'error' ? (
        <View style={styles.inlineNotice}>
          <Notice title="Sign-in could not be shared">
            The page remains available, but this session could not be synchronized. Return to the Account tab and sign in again if a protected page asks.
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
