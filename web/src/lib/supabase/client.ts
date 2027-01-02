'use client';

import { createBrowserClient } from '@supabase/ssr';
import { getSupabaseEnv } from '@/lib/env';
import { shouldBrowserAutoRefreshToken } from '@/lib/native-session-bridge';

export function createClient() {
  const { url, anonKey } = getSupabaseEnv();
  // The native Supabase client owns refresh-token rotation in an embedded
  // WebView. Avoid running a second timer with the same one-time refresh token;
  // the native bridge pushes each refreshed session back into this cookie-backed
  // browser client. Ordinary browsers keep the standard automatic refresh.
  const nativeWebView = typeof window !== 'undefined' && 'ReactNativeWebView' in window;
  return createBrowserClient(url, anonKey, {
    auth: { autoRefreshToken: shouldBrowserAutoRefreshToken(nativeWebView) },
  });
}
