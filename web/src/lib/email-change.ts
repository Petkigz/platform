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
  | 'email_same';

export type AccountEmailChangeValidation =
  | { ok: true; email: string }
  | { ok: false; code: AccountEmailChangeProblem };

export type AccountEmailChangeInput = {
  currentEmail: string;
  currentPassword: string;
  newEmail: string;
};

const EMAIL_MAX = 320;
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

/** Validate request data before the server asks Auth to reauthenticate. */
export function validateAccountEmailChange(
  input: AccountEmailChangeInput,
): AccountEmailChangeValidation {
  if (input.currentPassword.length === 0 || input.currentPassword.length > 1024) {
    return { ok: false, code: 'password_required' };
  }

  const email = input.newEmail.trim();
  if (email.length > EMAIL_MAX || !EMAIL_SHAPE.test(email)) {
    return { ok: false, code: 'email_invalid' };
  }
  if (email.toLowerCase() === input.currentEmail.trim().toLowerCase()) {
    return { ok: false, code: 'email_same' };
  }
  return { ok: true, email };
}

/** A safe, same-site destination for Supabase's PKCE email-change link. */
export function accountEmailChangeRedirectUrl(origin: string): string {
  return oauthRedirectUrl(origin, '/account');
}

/** This opt-in is set only after Auth confirmation and old-address notices are verified. */
export function accountEmailChangeReady(value: string | undefined): boolean {
  return value === '1';
}
