import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  isNativeBridgeCredentials,
  isNativeBridgeId,
  sameNativeSession,
  shouldBrowserAutoRefreshToken,
} from './native-session-bridge.ts';

const session = {
  access_token: 'eyJhbGciOiJub25lIn0.eyJzdWIiOiJ0ZXN0In0.signature',
  refresh_token: 'refresh_token_value_that_is_long_enough',
};

test('native bridge ids must match the short-lived page handshake format', () => {
  assert.equal(isNativeBridgeId('as-abc123-00112233445566778899aabb'), true);
  assert.equal(isNativeBridgeId('wrong-id'), false);
});

test('native bridge accepts only bounded session tokens', () => {
  assert.equal(isNativeBridgeCredentials(session), true);
  assert.equal(isNativeBridgeCredentials({ ...session, access_token: 'short' }), false);
  assert.equal(isNativeBridgeCredentials({ ...session, refresh_token: 'contains spaces' }), false);
  assert.equal(isNativeBridgeCredentials(null), false);
});

test('refresh-token rotation has one owner in an embedded app', () => {
  assert.equal(shouldBrowserAutoRefreshToken(false), true);
  assert.equal(shouldBrowserAutoRefreshToken(true), false);
});

test('session comparison requires both token values to match', () => {
  assert.equal(sameNativeSession(session, { ...session }), true);
  assert.equal(sameNativeSession(session, { ...session, refresh_token: `${session.refresh_token}x` }), false);
  assert.equal(sameNativeSession(session, null), false);
});
