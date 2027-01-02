import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import {
  isNativeBridgeCredentials,
  isNativeBridgeFailureCode,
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

test('native bridge diagnostics accept only non-sensitive fixed reason codes', () => {
  assert.equal(isNativeBridgeFailureCode('server_session_not_signed_in'), true);
  assert.equal(isNativeBridgeFailureCode('native_session_rejected'), true);
  assert.equal(isNativeBridgeFailureCode('access_token_invalid_eyJhbGciOi...'), false);
  assert.equal(isNativeBridgeFailureCode(''), false);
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

test('native WebView bridge setup retries if the transport arrives after hydration', () => {
  const component = readFileSync(new URL('../app/_shared/native-session-bridge.tsx', import.meta.url), 'utf8');
  assert.match(component, /NATIVE_BRIDGE_RETRY_LIMIT/u);
  assert.match(component, /setTimeout\(tryAttach, NATIVE_BRIDGE_RETRY_DELAY_MS\)/u);
  assert.match(component, /window\.addEventListener\('ayahspring:native-bridge-init', onNativeBridgeInit\)/u);
  assert.doesNotMatch(component, /const bridge = window\.ReactNativeWebView;\s*if \(!bridge\) return/u);
});

test('native WebView reports its bridge probe separately from session handoff', () => {
  const component = readFileSync(new URL('../app/_shared/native-session-bridge.tsx', import.meta.url), 'utf8');
  const route = readFileSync(new URL('../app/api/session/route.ts', import.meta.url), 'utf8');
  assert.match(component, /x-ayahspring-native-bridge-probe/u);
  assert.match(component, /sendNativeBridgeProbe\(\)/u);
  assert.match(route, /request\.headers\.get\('x-ayahspring-native-bridge-probe'\) === '1'/u);
  assert.match(route, /\[native-session-bridge\] webview_probe_received/u);
});
