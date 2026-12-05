import { oauthRedirectUrl } from './oauth.ts';

export type AccountEmailChangeAvailability =
  | 'ready'
  | 'provider_managed'
  | 'no_password'
  | 'methods_unavailable'
  | 'not_configured';

export type AccountEmailChangeFacts = {
  /** Supabase's `app_metadata.provider`, which identifies the account's primary provider. */
  primaryProvider: string | null;
  /** The providers returned by `my_sign_in_methods()`. */
  providers: readonly string[];
  hasPassword: boolean;
  email: string | null;
  methodsReadable: boolean;
  notificationsReady: boolean;
};

/** Decide whether the account page may offer the change-email form. */
export function accountEmailChangeAvailability(
  facts: AccountEmailChangeFacts,
): AccountEmailChangeAvailability {
  const providerManaged = facts.primaryProvider === 'google'
    || facts.primaryProvider === 'apple'
    || facts.providers.some((provider) => provider === 'google' || provider === 'apple');

  if (providerManaged) return 'provider_managed';
  if (!facts.methodsReadable) return 'methods_unavailable';
  if (!facts.hasPassword || !facts.email) return 'no_password';
  if (!facts.notificationsReady) return 'not_configured';
  return 'ready';
}

export type AccountEmailChangeProblem =
  | 'password_required'
  | 'email_invalid'
  | 'email_same'
  | 'password_unverified'
  | 'request_failed';

export type AccountEmailChangeOutcome =
  | { ok: true; email: string }
  | { ok: false; code: AccountEmailChangeProblem };

export type AccountEmailChangeCalls = {
  /** Reauthenticate the signed-in person with their existing email and password. */
  verifyCurrentPassword: (
    currentEmail: string,
    currentPassword: string,
  ) => Promise<{ authenticated: boolean; error: unknown | null }>;
  /** Supabase sends the verification message; the address changes only after its confirmation. */
  updateEmail: (
    newEmail: string,
    emailRedirectTo: string,
  ) => Promise<{ error: unknown | null }>;
};

export type AccountEmailChangeInput = {
  currentEmail: string;
  currentPassword: string;
  newEmail: string;
  origin: string;
};

const EMAIL_MAX = 320;
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

/** A safe, same-site destination for Supabase's PKCE email-change link. */
export function accountEmailChangeRedirectUrl(origin: string): string {
  return oauthRedirectUrl(origin, '/account');
}

/**
 * Verify the current password before sending the new email to Supabase Auth.
 *
 * The order is intentional: a password failure or a locally invalid address
 * never reaches `updateUser`. Provider error text is not returned to the page.
 */
export async function submitAccountEmailChange(
  calls: AccountEmailChangeCalls,
  input: AccountEmailChangeInput,
): Promise<AccountEmailChangeOutcome> {
  if (input.currentPassword.length === 0) return { ok: false, code: 'password_required' };

  const newEmail = input.newEmail.trim();
  if (newEmail.length > EMAIL_MAX || !EMAIL_SHAPE.test(newEmail)) {
    return { ok: false, code: 'email_invalid' };
  }
  if (newEmail.toLowerCase() === input.currentEmail.trim().toLowerCase()) {
    return { ok: false, code: 'email_same' };
  }

  const verification = await calls.verifyCurrentPassword(input.currentEmail, input.currentPassword);
  if (verification.error || !verification.authenticated) {
    return { ok: false, code: 'password_unverified' };
  }

  const { error } = await calls.updateEmail(newEmail, accountEmailChangeRedirectUrl(input.origin));
  if (error) return { ok: false, code: 'request_failed' };
  return { ok: true, email: newEmail };
}

/** This opt-in is set only after Auth confirmation and old-address notices are verified. */
export function accountEmailChangeReady(value: string | undefined): boolean {
  return value === '1';
}
