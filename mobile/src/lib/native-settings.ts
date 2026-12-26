import type { SupabaseClient } from '@supabase/supabase-js';

/** Read one public runtime switch; a failed read is never treated as enabled. */
export async function isNativeFeatureEnabled(
  client: SupabaseClient,
  key: string,
): Promise<boolean> {
  try {
    const { data, error } = await client.rpc('setting_bool', {
      p_key: key,
      p_default: false,
    });
    if (error) return false;
    return data === true;
  } catch {
    return false;
  }
}
