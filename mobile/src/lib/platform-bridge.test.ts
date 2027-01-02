import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  canImportWebSessionIntoNative,
  canNavigateToPlatformPath,
  createNativeBridgeId,
  firstPartyNavigationInjection,
  isNativeBridgeId,
  isNativeSessionPayload,
  isTrustedPlatformUrl,
  nativeBridgeInitInjection,
  nativeSessionInjection,
  nativeSignOutInjection,
  parsePlatformSessionMessage,
  safePlatformPath,
  trustedPlatformOrigin,
} from './platform-bridge.ts';

const site = 'https://platform-petkigz.vercel.app/';
const bridgeId = createNativeBridgeId(1_234_567, () => 0.25);
const credentials = {
  access_token: 'eyJhbGciOiJub25lIn0.eyJzdWIiOiJ0ZXN0In0.signature',
  refresh_token: 'refresh_token_value_that_is_long_enough',
};

test('native bridge ids are bounded-format page secrets', () => {
  assert.equal(isNativeBridgeId(bridgeId), true);
  assert.notEqual(createNativeBridgeId(1_234_568, () => 0.25), bridgeId);
  assert.equal(isNativeBridgeId('not-a-bridge-id'), false);
});

test('the WebView bridge trusts only the configured HTTPS origin', () => {
  assert.equal(trustedPlatformOrigin(site), 'https://platform-petkigz.vercel.app');
  assert.equal(isTrustedPlatformUrl('https://platform-petkigz.vercel.app/learn', site), true);
  assert.equal(isTrustedPlatformUrl('https://platform-petkigz.vercel.app.attacker.invalid/learn', site), false);
  assert.equal(isTrustedPlatformUrl('https://attacker.invalid/learn', site), false);
  assert.equal(isTrustedPlatformUrl('http://platform-petkigz.vercel.app/learn', site), false);
  assert.equal(isTrustedPlatformUrl('javascript:alert(1)', site), false);
  assert.equal(trustedPlatformOrigin('https://user:password@platform-petkigz.vercel.app'), null);
});

test('the native session is authoritative when accepting web authentication events', () => {
  assert.equal(canImportWebSessionIntoNative(false, false), false);
  assert.equal(canImportWebSessionIntoNative(false, true), false);
  assert.equal(canImportWebSessionIntoNative(true, false), false);
  assert.equal(canImportWebSessionIntoNative(true, true), true);
});

test('route handoffs wait for native auth restoration and the web bridge', () => {
  assert.equal(canNavigateToPlatformPath({
    nativeSessionReady: false,
    nativeSessionPresent: false,
    webSessionReady: false,
    webReportedSignedOut: true,
  }), false);
  assert.equal(canNavigateToPlatformPath({
    nativeSessionReady: true,
    nativeSessionPresent: false,
    webSessionReady: false,
    webReportedSignedOut: true,
  }), true);
  assert.equal(canNavigateToPlatformPath({
    nativeSessionReady: true,
    nativeSessionPresent: true,
    webSessionReady: false,
    webReportedSignedOut: true,
  }), false);
  assert.equal(canNavigateToPlatformPath({
    nativeSessionReady: true,
    nativeSessionPresent: true,
    webSessionReady: true,
    webReportedSignedOut: false,
  }), true);
});

test('app route handoffs remain same-site relative paths', () => {
  assert.equal(safePlatformPath('/account/password?return=/account'), '/account/password?return=/account');
  assert.equal(safePlatformPath('/\/\\attacker.invalid'), null);
  assert.equal(safePlatformPath('https://attacker.invalid/'), null);
  assert.equal(safePlatformPath('javascript:alert(1)'), null);
  assert.equal(safePlatformPath('/path\\\\outside'), null);
  const target = 'https://platform-petkigz.vercel.app/account/password';
  assert.match(firstPartyNavigationInjection(target, site) ?? '', /window\.location\.assign/u);
  assert.equal(firstPartyNavigationInjection('https://attacker.invalid/', site), null);
});

test('native session credentials are bounded and contain no whitespace or control characters', () => {
  assert.equal(isNativeSessionPayload(credentials), true);
  assert.equal(isNativeSessionPayload({ ...credentials, access_token: 'short' }), false);
  assert.equal(isNativeSessionPayload({ ...credentials, refresh_token: 'bad token with spaces' }), false);
  assert.equal(isNativeSessionPayload(null), false);
});

test('session injection is first-party guarded and leaves credentials out of the URL', () => {
  const script = nativeSessionInjection(credentials, site, bridgeId);
  assert.ok(script);
  assert.match(script, /window\.location\.origin/u);
  assert.match(script, /ayahspring:native-bridge-init/u);
  assert.match(script, new RegExp(bridgeId, 'u'));
  assert.match(nativeBridgeInitInjection(bridgeId, site) ?? '', /native-bridge-init/u);
  assert.match(script, /ayahspring:native-session/u);
  assert.match(script, /access_token/u);
  assert.equal(script.includes('https://platform-petkigz.vercel.app/learn?'), false);
  assert.equal(nativeSessionInjection(credentials, 'http://platform-petkigz.vercel.app', bridgeId), null);
  assert.equal(nativeSessionInjection(credentials, site, 'invalid'), null);
  assert.equal(nativeBridgeInitInjection(bridgeId, 'http://platform-petkigz.vercel.app'), null);
  assert.equal(nativeSignOutInjection(site, bridgeId)?.includes('ayahspring:native-sign-out'), true);
  assert.equal(nativeSignOutInjection(site, bridgeId)?.includes('__AYAHSPRING_NATIVE_SIGN_OUT__ = true'), true);
  assert.equal(nativeSignOutInjection(site, 'invalid'), null);
});

test('WebView bridge messages accept only the small auth protocol', () => {
  assert.deepEqual(parsePlatformSessionMessage(JSON.stringify({ type: 'auth-session', bridge_id: bridgeId, ...credentials }), bridgeId), {
    type: 'auth-session',
    bridge_id: bridgeId,
    ...credentials,
  });
  assert.deepEqual(parsePlatformSessionMessage(JSON.stringify({ type: 'auth-signed-out', bridge_id: bridgeId }), bridgeId), {
    type: 'auth-signed-out',
    bridge_id: bridgeId,
  });
  assert.deepEqual(parsePlatformSessionMessage(JSON.stringify({ type: 'bridge-ready', bridge_id: bridgeId, signed_in: true }), bridgeId), {
    type: 'bridge-ready',
    bridge_id: bridgeId,
    signed_in: true,
  });
  assert.deepEqual(parsePlatformSessionMessage(JSON.stringify({ type: 'bridge-ready', bridge_id: bridgeId, signed_in: false }), bridgeId), {
    type: 'bridge-ready',
    bridge_id: bridgeId,
    signed_in: false,
  });
  assert.equal(parsePlatformSessionMessage(JSON.stringify({ type: 'bridge-ready', signed_in: true }), bridgeId), null);
  assert.equal(parsePlatformSessionMessage(JSON.stringify({ type: 'bridge-error', bridge_id: 'other-id' }), bridgeId), null);
  assert.deepEqual(parsePlatformSessionMessage(JSON.stringify({
    type: 'bridge-error', bridge_id: bridgeId, reason: 'server_session_not_signed_in',
  }), bridgeId), {
    type: 'bridge-error', bridge_id: bridgeId, reason: 'server_session_not_signed_in',
  });
  assert.deepEqual(parsePlatformSessionMessage(JSON.stringify({
    type: 'bridge-error', bridge_id: bridgeId, reason: 'raw token from server',
  }), bridgeId), { type: 'bridge-error', bridge_id: bridgeId });
  assert.equal(parsePlatformSessionMessage(JSON.stringify({ type: 'auth-session', bridge_id: bridgeId, access_token: 'short', refresh_token: 'bad' }), bridgeId), null);
  assert.equal(parsePlatformSessionMessage('not json', bridgeId), null);
});
