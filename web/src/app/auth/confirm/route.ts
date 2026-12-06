import { type EmailOtpType } from '@supabase/supabase-js';
import { type NextRequest, NextResponse } from 'next/server';
import { safeNextPath } from '@/lib/auth';
import { getPasswordRecoveryProofSecret, PASSWORD_RECOVERY_COOKIE, PASSWORD_RECOVERY_PROOF_TTL_SECONDS, passwordRecoveryProofValue } from '@/lib/password-change';
import { privateNoStore } from '@/lib/private-response';
import { createClient } from '@/lib/supabase/server';

/** Handles the email confirmation and magic links Supabase sends. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const token_hash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = safeNextPath(searchParams.get('next'));

  if (token_hash && type) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error && (type !== 'recovery' || (data.user?.id && data.session))) {
      const response = privateNoStore(NextResponse.redirect(`${origin}${next}`));
      const proofSecret = getPasswordRecoveryProofSecret();
      if (type === 'recovery' && next === '/account/password' && data.user?.id && data.session && proofSecret) {
        const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
        response.cookies.set(PASSWORD_RECOVERY_COOKIE, passwordRecoveryProofValue(data.user.id, proofSecret), {
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production'
            || forwardedProto === 'https'
            || request.nextUrl.protocol === 'https:',
          path: '/',
          maxAge: PASSWORD_RECOVERY_PROOF_TTL_SECONDS,
        });
      }
      return response;
    }
  }

  return privateNoStore(NextResponse.redirect(`${origin}/sign-in?error=confirmation`));
}
