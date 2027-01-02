export const NATIVE_PASSWORD_RECOVERY_KEY = 'ayahspring.password-recovery.v1';
export const AUTH_CALLBACK_SENSITIVE_PARAMS = [
  'code',
  'token_hash',
  'access_token',
  'refresh_token',
  'state',
  'error',
  'error_description',
] as const;

export type NativePasswordRecoveryProof = { userId: string; expiresAt: number };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

export function isE164Phone(value: string): boolean {
  return /^\+[1-9]\d{6,14}$/u.test(value.trim());
}

export function safeAuthReturnPath(value: unknown): '/learn' | '/reset-password' {
  return value === '/reset-password' ? '/reset-password' : '/learn';
}

export function parsePasswordRecoveryProof(raw: string | null | undefined, now = Date.now()): NativePasswordRecoveryProof | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const value = parsed as Record<string, unknown>;
    if (value.version !== 1 || typeof value.userId !== 'string' || !UUID.test(value.userId)) return null;
    if (typeof value.expiresAt !== 'number' || !Number.isSafeInteger(value.expiresAt)) return null;
    if (value.expiresAt < now || value.expiresAt > now + 15 * 60 * 1000) return null;
    return { userId: value.userId, expiresAt: value.expiresAt };
  } catch {
    return null;
  }
}

export function serializePasswordRecoveryProof(proof: NativePasswordRecoveryProof): string {
  return JSON.stringify({ version: 1, userId: proof.userId, expiresAt: proof.expiresAt });
}
