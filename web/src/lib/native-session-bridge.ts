export type NativeBridgeCredentials = {
  access_token: string;
  refresh_token: string;
};

export const nativeBridgeFailureCodes = [
  'supabase_unconfigured',
  'native_session_rejected',
  'server_session_not_signed_in',
  'native_session_bridge_exception',
  'native_sign_out_failed',
  'native_auth_state_failed',
] as const;

export type NativeBridgeFailureCode = typeof nativeBridgeFailureCodes[number];

export function isNativeBridgeFailureCode(value: unknown): value is NativeBridgeFailureCode {
  return typeof value === 'string'
    && (nativeBridgeFailureCodes as readonly string[]).includes(value);
}

export type NativeBridgeMessagePayload =
  | ({ type: 'auth-session' } & NativeBridgeCredentials)
  | { type: 'auth-signed-out' }
  | { type: 'bridge-ready'; signed_in: boolean }
  | { type: 'bridge-error'; reason?: NativeBridgeFailureCode };

export type NativeBridgeMessage = NativeBridgeMessagePayload & { bridge_id: string };

export function isNativeBridgeId(value: unknown): value is string {
  return typeof value === 'string' && /^as-[a-z0-9]+-[0-9a-f]{24}$/u.test(value);
}

const MAX_ACCESS_TOKEN_LENGTH = 8_192;
const MAX_REFRESH_TOKEN_LENGTH = 2_048;

export function isNativeBridgeCredentials(value: unknown): value is NativeBridgeCredentials {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return isToken(record.access_token, MAX_ACCESS_TOKEN_LENGTH)
    && isToken(record.refresh_token, MAX_REFRESH_TOKEN_LENGTH);
}

export function shouldBrowserAutoRefreshToken(nativeBridgePresent: boolean): boolean {
  return !nativeBridgePresent;
}

export function sameNativeSession(
  first: NativeBridgeCredentials | null | undefined,
  second: NativeBridgeCredentials | null | undefined,
): boolean {
  return Boolean(first && second
    && first.access_token === second.access_token
    && first.refresh_token === second.refresh_token);
}

function isToken(value: unknown, maxLength: number): value is string {
  return typeof value === 'string'
    && value.length >= 16
    && value.length <= maxLength
    && !/[\s\u0000-\u001f\u007f]/u.test(value);
}
