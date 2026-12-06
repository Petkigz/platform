import { createClient as createAuthClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getSupabaseEnv, isSupabaseConfigured } from '@/lib/env';
import { privateNoStore } from '@/lib/private-response';
import {
  getPasswordRecoveryProofSecret,
  hasPasswordRecoveryProof,
  PASSWORD_RECOVERY_COOKIE,
  performProtectedPasswordChange,
  resolvePasswordChangeMode,
} from '@/lib/password-change';
import { hasSameOrigin } from '@/lib/same-origin';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const json = (body: unknown, status = 200) =>
  privateNoStore(NextResponse.json(body, { status }));
const fail = (code: string, status: number, message?: string) =>
  json({ ok: false, code, ...(message ? { message } : {}) }, status);

function secureCookie(request: Request): boolean {
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  return process.env.NODE_ENV === 'production'
    || forwardedProto === 'https'
    || new URL(request.url).protocol === 'https:';
}

/**
 * Change a password through the app only after a fresh password check, a
 * verified recovery link with a server-signed proof, or the child's
 * server-verified first-password state. The submitted current password is used
 * only by a non-persistent Auth client;
 * neither password is stored, logged, or sent back to the browser.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail('not_configured', 503);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) {
    return fail('malformed', 415);
  }
  if (!hasSameOrigin(request)) return fail('origin', 403);

  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > 8192) return fail('malformed', 400);

  const raw: unknown = await request.json().catch(() => null);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fail('malformed', 400);
  const body = raw as Record<string, unknown>;
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  if (newPassword.length > 1024 || currentPassword.length > 1024) return fail('malformed', 400);

  const sessionClient = await createClient();
  const { data: { user }, error: userError } = await sessionClient.auth.getUser();
  if (userError || !user) return fail('signed_out', 401);

  // The browser may hide the current-password field for a child setting their
  // first password, but the API makes this decision again from the signed-in
  // user's own database state. Any unreadable/error response fails closed.
  const childLoginResult = await sessionClient.rpc('my_child_login').then(
    (result) => result,
    () => null,
  );
  const childLogin = childLoginResult && !childLoginResult.error && childLoginResult.data
    && typeof childLoginResult.data === 'object'
    ? childLoginResult.data as { isChild?: unknown; ownPassword?: unknown }
    : null;
  const childFirstPassword = childLogin?.isChild === true && childLogin.ownPassword === false;

  const cookieStore = await cookies();
  const recoveryProof = hasPasswordRecoveryProof(
    cookieStore.get(PASSWORD_RECOVERY_COOKIE)?.value,
    user.id,
    getPasswordRecoveryProofSecret(),
  );
  const mode = resolvePasswordChangeMode({ childFirstPassword, recoveryProof });

  const { url, anonKey } = getSupabaseEnv();
  const reauthenticated = createAuthClient(url, anonKey, {
    auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
  });
  const result = await performProtectedPasswordChange({
    verifyCurrentPassword: async (email, password) => {
      if (!email) return { userId: null, authenticated: false, error: null };
      const checked = await reauthenticated.auth.signInWithPassword({ email, password });
      return {
        userId: checked.data.user?.id ?? null,
        authenticated: Boolean(checked.data.user && checked.data.session),
        error: checked.error,
      };
    },
    updatePassword: async (password) => {
      // Ordinary changes use the fresh session returned by the password check.
      // Recovery and child-first changes use the already verified session cookie.
      const client = mode === 'current-password' ? reauthenticated : sessionClient;
      const updated = await client.auth.updateUser({ password });
      return { updated: Boolean(updated.data.user), error: updated.error };
    },
  }, {
    expectedUserId: user.id,
    currentEmail: user.email ?? '',
    currentPassword,
    newPassword,
    mode,
  });
  if (!result.ok) return fail(result.code, result.status, result.message);

  const response = json({ ok: true });
  // A successfully used recovery proof is no longer needed. Clear it with the
  // same path and security attributes it was issued with.
  response.cookies.set(PASSWORD_RECOVERY_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: secureCookie(request),
    path: '/',
    maxAge: 0,
  });
  return response;
}
