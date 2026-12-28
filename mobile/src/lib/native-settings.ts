import type { SupabaseClient } from '@supabase/supabase-js';

export type NativeFeatureState = 'enabled' | 'disabled' | 'unavailable';

/** Read one public runtime switch without conflating a failed read with false. */
export async function nativeFeatureState(
  client: SupabaseClient,
  key: string,
): Promise<NativeFeatureState> {
  try {
    const { data, error } = await client.rpc('setting_bool', {
      p_key: key,
      p_default: false,
    });
    if (error || typeof data !== 'boolean') return 'unavailable';
    return data ? 'enabled' : 'disabled';
  } catch {
    return 'unavailable';
  }
}

/** Compatibility helper for callers that only need the fail-closed boolean. */
export async function isNativeFeatureEnabled(
  client: SupabaseClient,
  key: string,
): Promise<boolean> {
  return (await nativeFeatureState(client, key)) === 'enabled';
}
