import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

export const PASSWORD_RECOVERY_COOKIE = 'ayahspring_password_recovery';
export const PASSWORD_RECOVERY_PROOF_SECRET_ENV = 'PASSWORD_RECOVERY_PROOF_SECRET';
export const PASSWORD_RECOVERY_PROOF_SECRET_MIN_BYTES = 32;
export const PASSWORD_RECOVERY_PROOF_TTL_SECONDS = 15 * 60;
export const PASSWORD_RECOVERY_PROOF_TTL_MS = PASSWORD_RECOVERY_PROOF_TTL_SECONDS * 1000;

export type PasswordChangeMode = 'current-password' | 'recovery' | 'child-first-password';

type PasswordChangeFacts = {
  childFirstPassword: boolean;
  recoveryProof: boolean;
};

/** Return a usable server-side proof key, or fail closed when it is absent/weak. */
export function getPasswordRecoveryProofSecret(
  env: Record<string, string | undefined> = process.env,
): string | null {
  const secret = env[PASSWORD_RECOVERY_PROOF_SECRET_ENV]?.trim();
  if (!secret || Buffer.byteLength(secret, 'utf8') < PASSWORD_RECOVERY_PROOF_SECRET_MIN_BYTES) return null;
  return secret;
}

function validProofSecret(secret: string | null | undefined): secret is string {
  return typeof secret === 'string'
    && Buffer.byteLength(secret, 'utf8') >= PASSWORD_RECOVERY_PROOF_SECRET_MIN_BYTES;
}

function recoveryProofSignature(payload: string, secret: string): string {
  return createHmac('sha256', secret)
    .update(`ayahspring/password-recovery/v1\0${payload}`)
    .digest('base64url');
}

/** A recent, verified recovery link can replace knowledge of the old password. */
export function passwordRecoveryProofValue(
  userId: string,
  secret: string,
  issuedAt = Date.now(),
  nonce = randomUUID(),
): string {
  if (!validProofSecret(secret)) throw new Error('A strong password recovery proof secret is required.');
  const payload = `${userId}.${issuedAt}.${nonce}`;
  return `${payload}.${recoveryProofSignature(payload, secret)}`;
}

/**
 * The HttpOnly proof cookie is minted only after Supabase accepts a recovery
 * OTP. Its HMAC binds the user, issue time and nonce to a server-only secret;
 * the signed-in session is checked separately on every page and write request.
 */
export function hasPasswordRecoveryProof(
  value: string | null | undefined,
  userId: string,
  secret: string | null | undefined,
  now = Date.now(),
): boolean {
  if (!value || !validProofSecret(secret)) return false;
  const parts = value.split('.');
  if (parts.length !== 4) return false;
  const [claimedUserId, issuedAtText, nonce, signature] = parts;
  if (!claimedUserId || claimedUserId !== userId || !issuedAtText || !nonce || !signature) return false;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(nonce)) return false;
  if (!/^[0-9]{1,16}$/u.test(issuedAtText) || !/^[A-Za-z0-9_-]{43}$/u.test(signature)) return false;

  const issuedAt = Number(issuedAtText);
  if (!Number.isSafeInteger(issuedAt)) return false;
  const payload = `${claimedUserId}.${issuedAtText}.${nonce}`;
  const expected = Buffer.from(recoveryProofSignature(payload, secret), 'ascii');
  const supplied = Buffer.from(signature, 'ascii');
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return false;

  const age = now - issuedAt;
  return age >= 0 && age <= PASSWORD_RECOVERY_PROOF_TTL_MS;
}

/** Resolve the exception on the server, never from a client-supplied mode. */
export function resolvePasswordChangeMode(facts: PasswordChangeFacts): PasswordChangeMode {
  if (facts.childFirstPassword) return 'child-first-password';
  if (facts.recoveryProof) return 'recovery';
  return 'current-password';
}

export type PasswordReauthenticationResult = {
  userId: string | null;
  authenticated: boolean;
  error: unknown | null;
};

export type PasswordUpdateResult = {
  updated: boolean;
  error: unknown | null;
};

export type PasswordChangeAuthAdapter = {
  verifyCurrentPassword: (email: string, password: string) => Promise<PasswordReauthenticationResult>;
  updatePassword: (password: string) => Promise<PasswordUpdateResult>;
};

export type ProtectedPasswordChangeResult =
  | { ok: true }
  | {
      ok: false;
      code: 'new_password_required' | 'new_password_too_long' | 'current_password_required' | 'reauthentication_failed' | 'request_failed';
      status: 400 | 401 | 409 | 503;
      message?: string;
    };

function providerMessage(error: unknown): string | undefined {
  if (!error || typeof error !== 'object' || !('message' in error) || typeof error.message !== 'string') {
    return undefined;
  }
  const message = error.message.replace(/[\u0000-\u001f\u007f]/gu, ' ').replace(/\s+/gu, ' ').trim();
  return message ? message.slice(0, 240) : undefined;
}

/**
 * Keep the credential-change ordering testable: an ordinary signed-in session
 * is not enough, and the freshly checked identity must be the session owner.
 * Recovery and child-first exceptions are passed only after the route has
 * verified their server-side evidence.
 */
export async function performProtectedPasswordChange(
  auth: PasswordChangeAuthAdapter,
  input: {
    expectedUserId: string;
    currentEmail: string;
    currentPassword: string;
    newPassword: string;
    mode: PasswordChangeMode;
  },
): Promise<ProtectedPasswordChangeResult> {
  if (!input.newPassword) return { ok: false, code: 'new_password_required', status: 400 };
  if (input.newPassword.length > 1024) return { ok: false, code: 'new_password_too_long', status: 400 };

  if (input.mode === 'current-password') {
    if (!input.currentPassword || input.currentPassword.length > 1024) {
      return { ok: false, code: 'current_password_required', status: 400 };
    }

    let verification: PasswordReauthenticationResult;
    try {
      verification = await auth.verifyCurrentPassword(input.currentEmail, input.currentPassword);
    } catch {
      return { ok: false, code: 'reauthentication_failed', status: 401 };
    }
    if (verification.error || !verification.authenticated || verification.userId !== input.expectedUserId) {
      return {
        ok: false,
        code: 'reauthentication_failed',
        status: 401,
        ...(providerMessage(verification.error) ? { message: providerMessage(verification.error) } : {}),
      };
    }
  }

  try {
    const update = await auth.updatePassword(input.newPassword);
    if (update.error || !update.updated) {
      return {
        ok: false,
        code: 'request_failed',
        status: 409,
        ...(providerMessage(update.error) ? { message: providerMessage(update.error) } : {}),
      };
    }
  } catch {
    return { ok: false, code: 'request_failed', status: 503 };
  }

  return { ok: true };
}
