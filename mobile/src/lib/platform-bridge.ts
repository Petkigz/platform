import type { Session } from '@supabase/supabase-js';

const MAX_ACCESS_TOKEN_LENGTH = 8_192;
const MAX_REFRESH_TOKEN_LENGTH = 2_048;
const PLATFORM_BRIDGE_FAILURE_CODES = new Set<PlatformBridgeFailureCode>([
  'supabase_unconfigured',
  'native_session_rejected',
  'server_session_not_signed_in',
  'native_session_bridge_exception',
  'native_sign_out_failed',
  'native_auth_state_failed',
  'native_session_sync_failed',
  'native_session_payload_invalid',
  'native_session_mismatch',
  'native_session_check_failed',
  'native_bridge_timeout',
  'web_bridge_error',
]);

function isPlatformBridgeFailureCode(value: unknown): value is PlatformBridgeFailureCode {
  return typeof value === 'string' && PLATFORM_BRIDGE_FAILURE_CODES.has(value as PlatformBridgeFailureCode);
}

export type PlatformBridgeFailureCode =
  | 'supabase_unconfigured'
  | 'native_session_rejected'
  | 'server_session_not_signed_in'
  | 'native_session_bridge_exception'
  | 'native_sign_out_failed'
  | 'native_auth_state_failed'
  | 'native_session_sync_failed'
  | 'native_session_payload_invalid'
  | 'native_session_mismatch'
  | 'native_session_check_failed'
  | 'native_bridge_timeout'
  | 'web_bridge_error';

export type PlatformSessionMessage =
  | { type: 'auth-session'; bridge_id: string; access_token: string; refresh_token: string }
  | { type: 'auth-signed-out'; bridge_id: string }
  | { type: 'bridge-ready'; bridge_id: string; signed_in: boolean }
  | { type: 'bridge-error'; bridge_id: string; reason?: PlatformBridgeFailureCode };

export function createNativeBridgeId(now = Date.now(), random = Math.random): string {
  const suffix = Array.from({ length: 4 }, () =>
    Math.floor(random() * 0x1000000).toString(16).padStart(6, '0'),
  ).join('');
  return `as-${now.toString(36)}-${suffix}`;
}

export function isNativeBridgeId(value: unknown): value is string {
  return typeof value === 'string' && /^as-[a-z0-9]+-[0-9a-f]{24}$/u.test(value);
}

export function canImportWebSessionIntoNative(nativeSessionReady: boolean, nativeSessionPresent: boolean): boolean {
  return nativeSessionReady && nativeSessionPresent;
}

export function canNavigateToPlatformPath(state: {
  nativeSessionReady: boolean;
  nativeSessionPresent: boolean;
  webSessionReady: boolean;
  webReportedSignedOut: boolean;
}): boolean {
  return state.nativeSessionReady
    && (state.webSessionReady || (state.webReportedSignedOut && !state.nativeSessionPresent));
}

export function trustedPlatformOrigin(siteUrl: string | null | undefined): string | null {
  if (!siteUrl?.trim()) return null;
  try {
    const parsed = new URL(siteUrl.trim());
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

/** Accept only first-party HTTPS document URLs for session injection and bridge messages. */
export function isTrustedPlatformUrl(url: string, siteUrl: string | null | undefined): boolean {
  const expectedOrigin = trustedPlatformOrigin(siteUrl);
  if (!expectedOrigin) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.origin === expectedOrigin;
  } catch {
    return false;
  }
}

/** Keep app-originated route handoffs relative to the configured website. */
export function safePlatformPath(value: unknown): string | null {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || /[\u0000-\u001f\u007f]/u.test(value)) {
    return null;
  }
  try {
    const parsed = new URL(value, 'https://ayahspring.invalid');
    if (parsed.origin !== 'https://ayahspring.invalid') return null;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

export function nativeBridgeInitInjection(bridgeId: string, siteUrl: string): string | null {
  const origin = trustedPlatformOrigin(siteUrl);
  if (!origin || !isNativeBridgeId(bridgeId)) return null;
  return `(() => { if (window.location.origin !== ${JSON.stringify(origin)}) return true; window.__AYAHSPRING_NATIVE_BRIDGE_ID__ = ${JSON.stringify(bridgeId)}; window.dispatchEvent(new Event('ayahspring:native-bridge-init')); true; })();`;
}

export function firstPartyNavigationInjection(url: string, siteUrl: string): string | null {
  const origin = trustedPlatformOrigin(siteUrl);
  if (!origin || !isTrustedPlatformUrl(url, siteUrl)) return null;
  return `(() => { if (window.location.origin !== ${JSON.stringify(origin)}) return true; window.location.assign(${JSON.stringify(url)}); true; })();`;
}

export function isNativeSessionPayload(value: unknown): value is { access_token: string; refresh_token: string } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return isToken(record.access_token, MAX_ACCESS_TOKEN_LENGTH)
    && isToken(record.refresh_token, MAX_REFRESH_TOKEN_LENGTH);
}

function isToken(value: unknown, maxLength: number): value is string {
  return typeof value === 'string'
    && value.length >= 16
    && value.length <= maxLength
    && !/[\s\u0000-\u001f\u007f]/u.test(value);
}

/**
 * Make a one-shot script for an already-validated first-party WebView page.
 * Credentials are assigned to a transient page global, never placed in a URL,
 * navigation header, analytics event, or native log. The site bridge consumes
 * and deletes the global immediately after Supabase accepts the session.
 */
export function nativeSessionInjection(
  session: Pick<Session, 'access_token' | 'refresh_token'>,
  siteUrl: string,
  bridgeId: string,
): string | null {
  const origin = trustedPlatformOrigin(siteUrl);
  if (!origin || !isNativeBridgeId(bridgeId) || !isNativeSessionPayload(session)) return null;
  const payload = JSON.stringify({ access_token: session.access_token, refresh_token: session.refresh_token });
  return `(() => { if (window.location.origin !== ${JSON.stringify(origin)}) return true; window.__AYAHSPRING_NATIVE_BRIDGE_ID__ = ${JSON.stringify(bridgeId)}; window.__AYAHSPRING_NATIVE_SESSION__ = ${payload}; window.dispatchEvent(new Event('ayahspring:native-bridge-init')); window.dispatchEvent(new Event('ayahspring:native-session')); true; })();`;
}

export function nativeSignOutInjection(siteUrl: string, bridgeId: string): string | null {
  const origin = trustedPlatformOrigin(siteUrl);
  if (!origin || !isNativeBridgeId(bridgeId)) return null;
  return `(() => { if (window.location.origin !== ${JSON.stringify(origin)}) return true; window.__AYAHSPRING_NATIVE_BRIDGE_ID__ = ${JSON.stringify(bridgeId)}; window.__AYAHSPRING_NATIVE_SIGN_OUT__ = true; window.dispatchEvent(new Event('ayahspring:native-bridge-init')); window.dispatchEvent(new Event('ayahspring:native-sign-out')); true; })();`;
}

export function parsePlatformSessionMessage(raw: string, expectedBridgeId: string): PlatformSessionMessage | null {
  if (!isNativeBridgeId(expectedBridgeId)
    || typeof raw !== 'string'
    || raw.length > MAX_ACCESS_TOKEN_LENGTH + MAX_REFRESH_TOKEN_LENGTH + 512) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (record.bridge_id !== expectedBridgeId) return null;
  if (record.type === 'auth-session' && isNativeSessionPayload(record)) {
    return {
      type: 'auth-session',
      bridge_id: expectedBridgeId,
      access_token: record.access_token,
      refresh_token: record.refresh_token,
    };
  }
  if (record.type === 'auth-signed-out') return { type: 'auth-signed-out', bridge_id: expectedBridgeId };
  if (record.type === 'bridge-ready' && typeof record.signed_in === 'boolean') {
    return { type: 'bridge-ready', bridge_id: expectedBridgeId, signed_in: record.signed_in };
  }
  if (record.type === 'bridge-error') {
    const reason = isPlatformBridgeFailureCode(record.reason) ? record.reason : undefined;
    return reason
      ? { type: 'bridge-error', bridge_id: expectedBridgeId, reason }
      : { type: 'bridge-error', bridge_id: expectedBridgeId };
  }
  return null;
}
