import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { joinCohort, leaveCohort } from '@/lib/cohorts';
import { classCodeOf } from '@/lib/course-parts';

export const dynamic = 'force-dynamic';

type Payload = {
  action?: unknown;
  cohortId?: unknown;
  learnerProfileId?: unknown;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isUuid = (value: unknown): value is string => typeof value === 'string' && UUID.test(value);
const fail = (message: string, status: number) => NextResponse.json({ ok: false, message }, { status });

/**
 * Joining a class and leaving it: what a learner, or a guardian for a child,
 * does to a class.
 *
 * Until 2026-11-30 this route also carried the four things a teacher does
 * (`create`, `set_status`, `set_join_window`, `set_capacity`). They are
 * `POST /api/teach/classes` now, answered by name so the teacher's page can
 * say a refusal in the reader's language. Sent here they get the answer any
 * unknown action gets.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail('Supabase is not configured.', 503);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail('Sign in first.', 401);

  let body: Payload;
  try { body = await request.json() as Payload; }
  catch { return fail('Malformed request body.', 400); }

  if (body.action === 'join' || body.action === 'leave') {
    if (!isUuid(body.cohortId) || !isUuid(body.learnerProfileId))
      return fail('Choose the cohort and learner.', 400);
    const result = body.action === 'join'
      ? await joinCohort(supabase, body.cohortId, body.learnerProfileId)
      : await leaveCohort(supabase, body.cohortId, body.learnerProfileId);
    // A learner's page says a refusal in the reader's language, by its name
    // (`course-parts.ts`). The English sentence still travels for the pages
    // that print it; `code` is absent when the reason has no name.
    if (!result.ok) {
      const code = classCodeOf(result.message);
      return NextResponse.json(
        { ok: false, message: result.message, ...(code ? { code } : {}) },
        { status: result.status },
      );
    }
    return NextResponse.json(result);
  }

  return fail('Choose a supported cohort action.', 400);
}
