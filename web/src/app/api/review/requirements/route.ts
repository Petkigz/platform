import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import {
  assessContentChange,
  recordTechnicalCheck,
  recountRequirements,
  requireReview,
  waiveReviewRequirement,
} from '@/lib/review-requirements';
import { panelStatusOf, type PanelFailure, type PanelNote, type PanelRefusal } from '@/lib/version-panels';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * What a version needs before it can publish, and what was checked and what
 * changed in it: the five things the two shared panels can ask for.
 *
 * Who may do what is decided in the database and is different per action: the author
 * of a version and governance staff may write its requirements, record its technical
 * checks and classify what changed in it, while only governance staff may waive a
 * requirement. The waiver is checked here as well as there, because it is the one act
 * that lets a course publish without a review somebody asked for, and a route that
 * knows that should say so rather than wait for a refusal to come back.
 *
 * **A refusal is answered by name** (`code`, one of `PANEL_REFUSALS`), and
 * what was done by name too (`note`, one of `PANEL_NOTES`): the panels say
 * both in the reader's language. Until 2026-11-30 the database's own sentence
 * was sent to the browser and printed. The `message` beside a name is this
 * route's own English, for somebody reading the reply by hand; no panel
 * prints it, and it is never the database's.
 */

const SAID: Record<PanelRefusal, string> = {
  signedOut: 'Sign in first.',
  notYours: 'That is not yours to decide.',
  waivedByStaff: 'The requirement was waived, and only governance staff may open it again.',
  subject: 'Choose which subject needs reviewing.',
  count: 'Ask for a whole number of approvals, from 1 to 9.',
  noSubject: 'That subject is no longer in use.',
  gone: 'That version or requirement is no longer there.',
  reason: 'A reason is needed, of no more than 2000 characters.',
  evidence: 'Evidence may be no more than 2000 characters.',
  rationale: 'Say what changed, in no more than 2000 characters.',
  refused: 'It was not recorded.',
  unsure: 'The answer could not be read.',
};

function fail(failure: PanelFailure, message = SAID[failure.code], status = panelStatusOf(failure.code)) {
  return NextResponse.json({ ok: false, code: failure.code, message }, { status });
}

/** Done: what to say about it, and for a recount the two numbers the sentence carries. */
function done(note: PanelNote, counts: { met?: number; open?: number } = {}) {
  return NextResponse.json({ ok: true, note, ...counts });
}

const MALFORMED: PanelFailure = { ok: false, code: 'refused' };

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail(MALFORMED, 'Supabase is not configured on this deployment.', 503);

  let raw: unknown;
  try { raw = await request.json(); }
  catch { return fail(MALFORMED, 'Expected a JSON body.', 400); }
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail({ ok: false, code: 'signedOut' });

  const versionId = typeof body.courseVersionId === 'string' && UUID.test(body.courseVersionId)
    ? body.courseVersionId
    : null;

  if (body.action === 'waive') {
    const [{ data: governance }, { data: platform }] = await Promise.all([
      supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'governance_admin' }),
      supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'platform_admin' }),
    ]);
    if (governance !== true && platform !== true) return fail({ ok: false, code: 'notYours' });
    if (typeof body.requirementId !== 'string' || !UUID.test(body.requirementId)) {
      return fail(MALFORMED, 'A valid requirement id is required.', 400);
    }
    const outcome = await waiveReviewRequirement(supabase, {
      requirementId: body.requirementId,
      reason: body.reason,
    });
    return outcome.ok ? done(outcome.value.note) : fail(outcome);
  }

  if (!versionId) return fail(MALFORMED, 'A valid course version id is required.', 400);

  if (body.action === 'require') {
    const outcome = await requireReview(supabase, {
      courseVersionId: versionId,
      subjectAreaId: body.subjectAreaId,
      scope: body.scope,
      count: body.count,
    });
    return outcome.ok ? done(outcome.value.note) : fail(outcome);
  }

  if (body.action === 'recount') {
    const outcome = await recountRequirements(supabase, versionId);
    return outcome.ok
      ? done(outcome.value.note, { met: outcome.value.satisfiedNow, open: outcome.value.stillOpen })
      : fail(outcome);
  }

  if (body.action === 'check') {
    const outcome = await recordTechnicalCheck(supabase, {
      courseVersionId: versionId,
      checkType: body.checkType,
      passed: body.passed,
      evidence: body.evidence,
    });
    return outcome.ok ? done(outcome.value.note) : fail(outcome);
  }

  if (body.action === 'assess') {
    const outcome = await assessContentChange(supabase, {
      courseVersionId: versionId,
      changeClass: body.changeClass,
      riskLevel: body.riskLevel,
      requiresReReview: body.requiresReReview,
      rationale: body.rationale,
      fromVersionId: body.fromVersionId,
    });
    return outcome.ok ? done(outcome.value.note) : fail(outcome);
  }

  return fail(MALFORMED, 'Unsupported requirement action.', 400);
}
