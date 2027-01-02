import { createClient as createAuthClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { accountEmailChangeAvailability, accountEmailChangeReady, validateAccountEmailChange } from '@/lib/email-change';
import { performReauthenticatedAccountEmailChange } from '@/lib/email-change-server';
import { getSupabaseEnv, isSupabaseConfigured } from '@/lib/env';
import { privateNoStore } from '@/lib/private-response';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const json = (body: unknown, status = 200) =>
  privateNoStore(NextResponse.json(body, { status }));
const fail = (code: string, status: number) =>
  json({ ok: false, code, message: 'The email-change request could not be completed.' }, status);

/**
 * Change the sign-in email only after a server-side Auth password check.
 *
 * The entered password is used once with a non-persistent Supabase Auth client;
 * no password is stored, logged, or put in a browser-side Auth call. The fresh
 * Auth-issued session performs the update, which asks Supabase to send its
 * confirmation messages. This endpoint stays closed until the owner verifies
 * secure email change, old-address notification and delivery in project Auth.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail('not_configured', 503);
  if (!accountEmailChangeReady(process.env.ACCOUNT_EMAIL_CHANGE_READY)) return fail('not_ready', 503);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) {
    return fail('malformed', 415);
  }

  const origin = new URL(request.url).origin;
  if (request.headers.get('origin') !== origin) return fail('origin', 403);

  const raw: unknown = await request.json().catch(() => null);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fail('malformed', 400);
  const body = raw as Record<string, unknown>;
  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const newEmail = typeof body.newEmail === 'string' ? body.newEmail : '';
  if (currentPassword.length > 1024 || newEmail.length > 1024) return fail('malformed', 400);

  const sessionClient = await createClient();
  const { data: { user } } = await sessionClient.auth.getUser();
  if (!user) return fail('signed_out', 401);
  if (!user.email) return fail('no_email', 403);

  // Do not trust provider names or password availability supplied by the page.
  const methodsResult = await sessionClient.rpc('my_sign_in_methods').then((result) => result, () => null);
  const methods = methodsResult && !methodsResult.error && methodsResult.data && typeof methodsResult.data === 'object'
    ? methodsResult.data as Record<string, unknown>
    : null;
  const providers = Array.isArray(methods?.providers)
    ? methods.providers.filter((provider): provider is string => typeof provider === 'string')
    : [];
  const methodsReadable = methods !== null
    && Array.isArray(methods.providers)
    && methods.providers.every((provider) => typeof provider === 'string')
    && typeof methods.hasPassword === 'boolean';
  const availability = accountEmailChangeAvailability({
    primaryProvider: typeof user.app_metadata?.provider === 'string' ? user.app_metadata.provider : null,
    providers,
    hasPassword: methods?.hasPassword === true,
    email: user.email,
    methodsReadable,
    // The server gate is set only after the owner verifies Auth notifications.
    notificationsReady: accountEmailChangeReady(process.env.ACCOUNT_EMAIL_CHANGE_READY),
  });
  if (availability !== 'ready') return fail(availability, 403);

  const validation = validateAccountEmailChange({ currentEmail: user.email, currentPassword, newEmail });
  if (!validation.ok) return fail(validation.code, 400);

  const { url, anonKey } = getSupabaseEnv();
  const auth = createAuthClient(url, anonKey, {
    auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
  });
  const result = await performReauthenticatedAccountEmailChange({
    verifyCurrentPassword: async (email, password) => {
      // Auth itself verifies the password and issues a fresh session. A client
      // holding only the existing cookie cannot satisfy this server endpoint.
      const checked = await auth.auth.signInWithPassword({ email, password });
      return {
        userId: checked.data.user?.id ?? null,
        authenticated: Boolean(checked.data.user && checked.data.session),
        error: checked.error,
      };
    },
    updateEmail: async (email, redirectTo) => {
      const updated = await auth.auth.updateUser({ email }, { emailRedirectTo: redirectTo });
      return { updated: Boolean(updated.data.user), error: updated.error };
    },
  }, {
    expectedUserId: user.id,
    currentEmail: user.email,
    currentPassword,
    newEmail: validation.email,
    origin,
  });
  if (!result.ok) {
    // Provider detail, password values, and access tokens are never returned.
    return fail(result.code, result.status);
  }
  return json({ ok: true });
}
