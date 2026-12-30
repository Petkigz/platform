import * as SecureStore from 'expo-secure-store';
import type { SupabaseClient } from '@supabase/supabase-js';

import { NATIVE_SIGNUP_AGREEMENT_KEY, parsePendingSignupAgreement } from './policy-agreements';

export type AgreementRecordResult = 'recorded' | 'none' | 'different_account' | 'waiting_for_callback' | 'version_changed' | 'unconfirmed';

const inFlight = new Map<string, Promise<AgreementRecordResult>>();

/** Record the exact policy versions a new account agreed to before sign-up. */
export function recordPendingSignupAgreement(
  client: SupabaseClient,
  userId: string,
  allowUnbound = false,
): Promise<AgreementRecordResult> {
  const existing = inFlight.get(userId);
  if (existing) {
    if (!allowUnbound) return existing;
    return existing.then((result) => result === 'waiting_for_callback'
      ? recordPendingSignupAgreement(client, userId, true)
      : result);
  }
  const operation = recordPendingSignupAgreementOnce(client, userId, allowUnbound);
  inFlight.set(userId, operation);
  void operation.finally(() => {
    if (inFlight.get(userId) === operation) inFlight.delete(userId);
  });
  return operation;
}

async function recordPendingSignupAgreementOnce(
  client: SupabaseClient,
  userId: string,
  allowUnbound: boolean,
): Promise<AgreementRecordResult> {
  try {
    const raw = await SecureStore.getItemAsync(NATIVE_SIGNUP_AGREEMENT_KEY);
    const pending = parsePendingSignupAgreement(raw);
    if (!pending) return raw ? 'unconfirmed' : 'none';
    if (pending.userId === null && !allowUnbound) return 'waiting_for_callback';
    if (pending.userId !== null && pending.userId !== userId) return 'different_account';

    for (const document of pending.documents) {
      const { data, error } = await client.rpc('accept_policy', {
        p_slug: document.slug,
        p_version: document.version,
      });
      if (error) {
        if (/policy:(?:changed|not_in_force)/iu.test(error.message)) {
          await SecureStore.deleteItemAsync(NATIVE_SIGNUP_AGREEMENT_KEY);
          return 'version_changed';
        }
        return 'unconfirmed';
      }
      if (!data || typeof data !== 'object' || Array.isArray(data)) return 'unconfirmed';
      const accepted = data as { slug?: unknown; versionNumber?: unknown };
      if (accepted.slug !== document.slug || accepted.versionNumber !== document.version) {
        await SecureStore.deleteItemAsync(NATIVE_SIGNUP_AGREEMENT_KEY);
        return 'version_changed';
      }
    }
    await SecureStore.deleteItemAsync(NATIVE_SIGNUP_AGREEMENT_KEY);
    return 'recorded';
  } catch {
    return 'unconfirmed';
  }
}
