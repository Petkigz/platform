import { NextResponse } from 'next/server';

import { isSupabaseConfigured } from '@/lib/env';
import { privateNoStore } from '@/lib/private-response';
import { RENEWAL_PROMPT_CONSENT_VERSION } from '@/lib/renewal-prompt-consent';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

function reply(body: unknown, status = 200) {
  return privateNoStore(NextResponse.json(body, { status }));
}

function refuse(code: string, status: number) {
  return reply({ ok: false, code }, status);
}

/** Opt in to, or withdraw, the separate purpose-specific renewal-phone permission. */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return refuse('not_configured', 503);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) {
    return refuse('malformed', 415);
  }
  if (request.headers.get('origin') !== new URL(request.url).origin) return refuse('origin', 403);

  const raw: unknown = await request.json().catch(() => null);
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return refuse('malformed', 400);
  const action = (raw as Record<string, unknown>).action;
  if (action !== 'opt-in' && action !== 'opt-out') return refuse('malformed', 400);

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return refuse('signed_out', 401);

    if (action === 'opt-in') {
      // Do not rely on the page's possibly stale phone/feature state. The RPC
      // checks it again in the database before recording consent.
      const { data, error } = await supabase.rpc('set_my_renewal_prompt_consent', {
        p_consent_version: RENEWAL_PROMPT_CONSENT_VERSION,
      });
      if (error) return refuse('failed', 502);
      const answer = data && typeof data === 'object' && !Array.isArray(data)
        ? data as Record<string, unknown>
        : null;
      if (answer?.optedIn !== true || answer.consentVersion !== RENEWAL_PROMPT_CONSENT_VERSION) {
        return refuse('failed', 502);
      }
      return reply({ ok: true, optedIn: true });
    }

    // Opt-out remains available even if phone collection has been switched off.
    const { data, error } = await supabase.rpc('clear_my_renewal_prompt_consent');
    if (error || typeof data !== 'boolean') return refuse('failed', 502);
    return reply({ ok: true, optedIn: false });
  } catch {
    // A lost reply does not say whether the stored choice changed.
    return refuse('failed', 502);
  }
}
