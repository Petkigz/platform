import {
  accountEmailChangeRedirectUrl,
  validateAccountEmailChange,
} from './email-change.ts';

export type ReauthenticationResult = {
  userId: string | null;
  authenticated: boolean;
  error: unknown | null;
};

export type EmailUpdateResult = {
  updated: boolean;
  error: unknown | null;
};

export type EmailChangeAuthAdapter = {
  verifyCurrentPassword: (email: string, password: string) => Promise<ReauthenticationResult>;
  updateEmail: (email: string, redirectTo: string) => Promise<EmailUpdateResult>;
};

export type ReauthenticatedEmailChangeResult =
  | { ok: true; email: string }
  | {
      ok: false;
      code: 'password_required' | 'email_invalid' | 'email_same' | 'reauthentication_failed' | 'request_failed';
      status: 400 | 401 | 409 | 503;
    };

/**
 * Keep the security-sensitive ordering in one server-callable function: validate,
 * reauthenticate the same account with its current password, then request the
 * email change using the fresh Auth session. Provider details never escape.
 */
export async function performReauthenticatedAccountEmailChange(
  auth: EmailChangeAuthAdapter,
  input: {
    expectedUserId: string;
    currentEmail: string;
    currentPassword: string;
    newEmail: string;
    origin: string;
  },
): Promise<ReauthenticatedEmailChangeResult> {
  const validation = validateAccountEmailChange(input);
  if (!validation.ok) return { ok: false, code: validation.code, status: 400 };

  let verification: ReauthenticationResult;
  try {
    verification = await auth.verifyCurrentPassword(input.currentEmail, input.currentPassword);
  } catch {
    return { ok: false, code: 'reauthentication_failed', status: 401 };
  }
  if (verification.error || !verification.authenticated || verification.userId !== input.expectedUserId) {
    return { ok: false, code: 'reauthentication_failed', status: 401 };
  }

  try {
    const update = await auth.updateEmail(
      validation.email,
      accountEmailChangeRedirectUrl(input.origin),
    );
    if (update.error || !update.updated) {
      return { ok: false, code: 'request_failed', status: 409 };
    }
  } catch {
    return { ok: false, code: 'request_failed', status: 503 };
  }

  return { ok: true, email: validation.email };
}
