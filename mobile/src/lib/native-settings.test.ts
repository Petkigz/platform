import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SupabaseClient } from '@supabase/supabase-js';

import { nativeFeatureState } from './native-settings.ts';

function clientWith(result: { data: unknown; error: unknown }): SupabaseClient {
  return { rpc: async () => result } as unknown as SupabaseClient;
}

test('feature settings distinguish enabled, disabled, and unreadable', async () => {
  assert.equal(await nativeFeatureState(clientWith({ data: true, error: null }), 'learning.progress'), 'enabled');
  assert.equal(await nativeFeatureState(clientWith({ data: false, error: null }), 'learning.progress'), 'disabled');
  assert.equal(await nativeFeatureState(clientWith({ data: null, error: { message: 'offline' } }), 'learning.progress'), 'unavailable');
  assert.equal(await nativeFeatureState(clientWith({ data: 'true', error: null }), 'learning.progress'), 'unavailable');
});
