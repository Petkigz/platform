'use client';

import { useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';

import { isSupabaseConfigured } from '@/lib/env';
import { createClient } from '@/lib/supabase/client';
import {
  isNativeBridgeId,
  isNativeBridgeCredentials,
  sameNativeSession,
  type NativeBridgeCredentials,
  type NativeBridgeMessagePayload,
} from '@/lib/native-session-bridge';
import { refreshSessionOnce } from './session-once';

type NativeWebViewBridge = { postMessage(message: string): void };

declare global {
  interface Window {
    ReactNativeWebView?: NativeWebViewBridge;
    __AYAHSPRING_NATIVE_SESSION__?: unknown;
    __AYAHSPRING_NATIVE_BRIDGE_ID__?: unknown;
    __AYAHSPRING_NATIVE_SIGN_OUT__?: boolean;
  }
}

const NATIVE_BRIDGE_RETRY_DELAY_MS = 100;
const NATIVE_BRIDGE_RETRY_LIMIT = 150;

function currentNativeBridgeId(): string | null {
  const value = window.__AYAHSPRING_NATIVE_BRIDGE_ID__;
  return isNativeBridgeId(value) ? value : null;
}

function hasPendingNativeSignOut(): boolean {
  return window.__AYAHSPRING_NATIVE_SIGN_OUT__ === true;
}

function sendNativeBridgeProbe() {
  void fetch('/api/session', {
    cache: 'no-store',
    headers: { 'x-ayahspring-native-bridge-probe': '1' },
  }).catch(() => {
    // This probe is diagnostic only and must never interrupt session handoff.
  });
}

function attachNativeSessionBridge(bridge: NativeWebViewBridge): () => void {
  if (!isSupabaseConfigured()) {
    let active = true;
    const reportMissingConfig = () => {
      const bridgeId = currentNativeBridgeId();
      if (!active || !bridgeId || window.ReactNativeWebView !== bridge) return;
      try {
        bridge.postMessage(JSON.stringify({ type: 'bridge-error', reason: 'supabase_unconfigured', bridge_id: bridgeId }));
        bridge.postMessage(JSON.stringify({ type: 'bridge-ready', bridge_id: bridgeId, signed_in: false }));
      } catch {
        // A closed native bridge is a normal teardown, not an auth failure.
      }
    };
    window.addEventListener('ayahspring:native-bridge-init', reportMissingConfig);
    reportMissingConfig();
    return () => {
      active = false;
      window.removeEventListener('ayahspring:native-bridge-init', reportMissingConfig);
    };
  }

  let supabase: ReturnType<typeof createClient>;
  try {
    supabase = createClient();
  } catch {
    let active = true;
    const reportClientError = () => {
      const bridgeId = currentNativeBridgeId();
      if (!active || !bridgeId || window.ReactNativeWebView !== bridge) return;
      try {
        bridge.postMessage(JSON.stringify({ type: 'bridge-error', reason: 'native_auth_state_failed', bridge_id: bridgeId }));
      } catch {
        // A closed native bridge is a normal teardown, not an auth failure.
      }
    };
    window.addEventListener('ayahspring:native-bridge-init', reportClientError);
    reportClientError();
    return () => {
      active = false;
      window.removeEventListener('ayahspring:native-bridge-init', reportClientError);
    };
  }

  let active = true;
  let applyingNativeSession = false;
  let applyingNativeSignOut = false;
  let lastPostedSession: NativeBridgeCredentials | null = null;
  let lastSeenBridgeId = currentNativeBridgeId();

  function post(message: NativeBridgeMessagePayload): boolean {
    const bridgeId = currentNativeBridgeId();
    if (!active || !bridgeId || window.ReactNativeWebView !== bridge) return false;
    try {
      bridge.postMessage(JSON.stringify({ ...message, bridge_id: bridgeId }));
      return true;
    } catch {
      // A closed native bridge is a normal teardown, not an auth failure.
      return false;
    }
  }

  function postSession(session: Session | null) {
    if (!session) return;
    const credentials = { access_token: session.access_token, refresh_token: session.refresh_token };
    if (!isNativeBridgeCredentials(credentials) || sameNativeSession(credentials, lastPostedSession)) return;
    if (post({ type: 'auth-session', ...credentials })) lastPostedSession = credentials;
  }

  async function consumeNativeSession() {
    if (!active || applyingNativeSession || applyingNativeSignOut || hasPendingNativeSignOut()) return;
    const raw = window.__AYAHSPRING_NATIVE_SESSION__;
    if (!isNativeBridgeCredentials(raw)) return;

    applyingNativeSession = true;
    try {
      const { data: { session: current } } = await supabase.auth.getSession();
      if (!sameNativeSession(raw, current
        ? { access_token: current.access_token, refresh_token: current.refresh_token }
        : null)) {
        const { error } = await supabase.auth.setSession(raw);
        if (error) {
          post({ type: 'bridge-error', reason: 'native_session_rejected' });
          return;
        }
      }
      const serverSession = await refreshSessionOnce({ nativeBridge: true });
      if (!serverSession.signedIn) {
        post({ type: 'bridge-error', reason: 'server_session_not_signed_in' });
        return;
      }
      post({ type: 'bridge-ready', signed_in: true });
    } catch {
      post({ type: 'bridge-error', reason: 'native_session_bridge_exception' });
    } finally {
      if (window.__AYAHSPRING_NATIVE_SESSION__ === raw) {
        delete window.__AYAHSPRING_NATIVE_SESSION__;
      }
      applyingNativeSession = false;
      if (hasPendingNativeSignOut()) {
        void consumeNativeSignOut();
      } else if (isNativeBridgeCredentials(window.__AYAHSPRING_NATIVE_SESSION__)) {
        void consumeNativeSession();
      }
    }
  }

  async function consumeNativeSignOut() {
    if (!active || applyingNativeSession || applyingNativeSignOut || !hasPendingNativeSignOut()) return;
    applyingNativeSignOut = true;
    delete window.__AYAHSPRING_NATIVE_SIGN_OUT__;
    delete window.__AYAHSPRING_NATIVE_SESSION__;
    try {
      const { error } = await supabase.auth.signOut();
      if (error) post({ type: 'bridge-error', reason: 'native_sign_out_failed' });
      else await refreshSessionOnce({ nativeBridge: true });
    } catch {
      post({ type: 'bridge-error', reason: 'native_sign_out_failed' });
    } finally {
      applyingNativeSignOut = false;
      if (hasPendingNativeSignOut()) {
        void consumeNativeSignOut();
      }
    }
  }

  async function reportCurrentAuthState() {
    const bridgeId = currentNativeBridgeId();
    if (!active || !bridgeId || applyingNativeSignOut) return;
    if (hasPendingNativeSignOut()) {
      void consumeNativeSignOut();
      return;
    }
    if (isNativeBridgeCredentials(window.__AYAHSPRING_NATIVE_SESSION__)) {
      void consumeNativeSession();
      return;
    }
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!active || currentNativeBridgeId() !== bridgeId) return;
      if (session) {
        postSession(session);
        post({ type: 'bridge-ready', signed_in: true });
      } else {
        post({ type: 'bridge-ready', signed_in: false });
      }
    } catch {
      post({ type: 'bridge-error', reason: 'native_auth_state_failed' });
    }
  }

  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      lastPostedSession = null;
      post({ type: 'auth-signed-out' });
      post({ type: 'bridge-ready', signed_in: false });
      return;
    }
    if (session && ['INITIAL_SESSION', 'SIGNED_IN', 'TOKEN_REFRESHED', 'USER_UPDATED'].includes(event)) {
      postSession(session);
      if (!applyingNativeSession) post({ type: 'bridge-ready', signed_in: true });
    } else if (event === 'INITIAL_SESSION') {
      post({ type: 'bridge-ready', signed_in: false });
    }
  });

  const onNativeSession = () => { void consumeNativeSession(); };
  const onNativeSignOut = () => { void consumeNativeSignOut(); };
  const onNativeBridgeInit = () => {
    const bridgeId = currentNativeBridgeId();
    if (!bridgeId || bridgeId === lastSeenBridgeId) return;
    lastSeenBridgeId = bridgeId;
    lastPostedSession = null;
    void reportCurrentAuthState();
  };
  const onSignOutSubmit = (event: Event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    try {
      const action = new URL(form.action, window.location.href);
      if (action.origin === window.location.origin && action.pathname === '/sign-out') {
        post({ type: 'auth-signed-out' });
      }
    } catch {
      // Ignore malformed form actions; they are not a native bridge request.
    }
  };
  window.addEventListener('ayahspring:native-session', onNativeSession);
  window.addEventListener('ayahspring:native-sign-out', onNativeSignOut);
  window.addEventListener('ayahspring:native-bridge-init', onNativeBridgeInit);
  document.addEventListener('submit', onSignOutSubmit, true);
  void consumeNativeSession();
  void consumeNativeSignOut();
  void reportCurrentAuthState();

  return () => {
    active = false;
    subscription.unsubscribe();
    window.removeEventListener('ayahspring:native-session', onNativeSession);
    window.removeEventListener('ayahspring:native-sign-out', onNativeSignOut);
    window.removeEventListener('ayahspring:native-bridge-init', onNativeBridgeInit);
    document.removeEventListener('submit', onSignOutSubmit, true);
  };
}

/**
 * Bridges the authenticated native session into the same-origin web application
 * loaded by the native WebView. Session material is passed through the WebView
 * bridge, never in a URL or analytics event, and the WebView accepts it only on
 * the configured first-party HTTPS origin. The browser client writes its normal
 * Supabase SSR cookies so existing server pages and API routes keep applying
 * their existing session checks and RLS.
 *
 * Each WebView document is assigned an ephemeral bridge id by native code.
 * Messages without that id are ignored by the app, which prevents cross-origin
 * frames or pages from spoofing auth events through ReactNativeWebView.
 *
 * On regular browsers there is no ReactNativeWebView object, so this component
 * does nothing. In the native shell, SecureStore owns token refresh and this
 * bridge mirrors in-WebView refresh and sign-out while a native session is
 * active. The app remains authoritative; web-only state is not an app sign-in.
 */
export function NativeSessionBridge() {
  useEffect(() => {
    let active = true;
    let retryAttempts = 0;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let detachBridge: (() => void) | null = null;
    let probeSent = false;

    const isNativeBridgeInitPending = () => isNativeBridgeId(window.__AYAHSPRING_NATIVE_BRIDGE_ID__);
    const tryAttach = () => {
      if (!active || detachBridge) return;
      const bridge = window.ReactNativeWebView;
      if (!probeSent && (bridge || isNativeBridgeInitPending())) {
        probeSent = true;
        sendNativeBridgeProbe();
      }
      if (bridge && typeof bridge.postMessage === 'function') {
        detachBridge = attachNativeSessionBridge(bridge);
        return;
      }
      if (retryAttempts >= NATIVE_BRIDGE_RETRY_LIMIT) return;
      retryAttempts += 1;
      retryTimer = setTimeout(tryAttach, NATIVE_BRIDGE_RETRY_DELAY_MS);
    };

    const onNativeBridgeInit = () => {
      retryAttempts = 0;
      if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }
      tryAttach();
    };

    window.addEventListener('ayahspring:native-bridge-init', onNativeBridgeInit);
    if (window.ReactNativeWebView || isNativeBridgeInitPending()) tryAttach();

    return () => {
      active = false;
      if (retryTimer) clearTimeout(retryTimer);
      window.removeEventListener('ayahspring:native-bridge-init', onNativeBridgeInit);
      detachBridge?.();
    };
  }, []);

  return null;
}
