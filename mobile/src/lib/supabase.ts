import 'react-native-url-polyfill/auto';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { secureAuthStorage } from './secure-auth-storage';

export type NativeSupabase = SupabaseClient;

export function getNativeSupabaseConfig() {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';
  return url && anonKey ? { url, anonKey } : null;
}

/** Public/anon client only. Authorization remains the user's JWT plus database RLS. */
export function createNativeSupabaseClient(): NativeSupabase | null {
  const config = getNativeSupabaseConfig();
  if (!config) return null;

  return createClient(config.url, config.anonKey, {
    auth: {
      storage: secureAuthStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  });
}
