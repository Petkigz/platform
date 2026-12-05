import { NextResponse } from 'next/server';

import { isSupabaseConfigured } from '@/lib/env';
import { createClient } from '@/lib/supabase/server';
import { decideKey } from '@/lib/offline-key';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type RefusalCode = 'signed_out' | 'removed' | 'lapsed' | 'not_allowed';
const fail = (message: string, status: number, code?: RefusalCode) =>
  NextResponse.json(code ? { ok: false, code, message } : { ok: false, message }, { status, headers: { 'cache-control': 'no-store' } });

/**
 * Refresh authorization and a server-time anchor for a cached offline key.
 * This endpoint deliberately does not derive, return, or renew a playback key.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail('Storage is not configured on this deployment.', 503);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail('Malformed request.', 400);
  }
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const downloadId = typeof body.downloadId === 'string' ? body.downloadId.trim() : '';
  if (!UUID.test(downloadId)) return fail('That is not a saved lesson.', 400);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return fail('Sign in to check access to this saved lesson.', 401, 'signed_out');

  const { data, error } = await supabase
    .from('offline_downloads')
    .select('id, expires_at, removed_at')
    .eq('id', downloadId)
    .maybeSingle();
  if (error) return fail('The saved copies could not be read.', 502);
  if (!data) return fail('There is no saved copy with that id.', 404, 'removed');

  const decision = decideKey(data as { id: string; expires_at: string | null; removed_at: string | null });
  if (!decision.ok) {
    const code = decision.reason === 'lapsed' ? 'lapsed' : decision.reason === 'removed' ? 'removed' : undefined;
    return fail(decision.message, 410, code);
  }
  if (!decision.expiresAt) return fail('This saved lesson has no readable expiry.', 503);

  const { data: allowed, error: accessError } = await supabase.rpc('offline_save_key_allowed', {
    p_download_id: decision.saveId,
  });
  if (accessError) return fail('Access to this saved lesson could not be checked.', 503);
  if (allowed !== true) {
    return fail('This saved lesson is no longer available to this account or plan.', 403, 'not_allowed');
  }

  const serverTime = new Date().toISOString();
  if (Date.parse(decision.expiresAt) <= Date.parse(serverTime)) {
    return fail('This saved lesson has lapsed. Save the lesson again to refresh it.', 410, 'lapsed');
  }

  return NextResponse.json(
    { ok: true, expiresAt: decision.expiresAt, serverTime },
    { headers: { 'cache-control': 'no-store' } },
  );
}
