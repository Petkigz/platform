import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import {
  assessReviewerConflict,
  recordReviewerQualification,
  setReviewerAuthorization,
  setReviewerStatus,
  verifyReviewerQualification,
} from '@/lib/review';
import {
  checkDeskAssessment,
  checkDeskGrant,
  checkDeskQualification,
  checkDeskStatus,
  deskRefusalOf,
  deskStatusOf,
  type DeskFailure,
  type DeskRefusal,
} from '@/lib/reviewer-desk';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Deciding who may review.
 *
 * The gate is `governance_admin` or `platform_admin`, not `is_privileged`. That is
 * deliberate and narrower than the other admin routes here: `is_privileged` also
 * admits a support agent, and a support agent should be able to read a case and
 * refund an order without thereby being able to appoint a scholar who signs off on
 * what the platform teaches. The same pair guards the functions this route calls,
 * so the route is a convenience, not the defence.
 *
 * **A refusal travels by name** since 2026-11-29 (`code`), because
 * `/admin/reviewers` says it in the reader's language; the English `message`
 * is still sent for whoever reads the reply by hand, and it is the route's
 * own sentence, never the database's. What was sent is checked here first
 * (`checkDesk…`), so the database is not asked about something it would only
 * refuse. An answer with no state (a gateway's page, a connection that went)
 * is a 502 named `unsure`, not a refusal: nobody knows whether the reviewer
 * was verified or the bar lifted. And a decision that changed nothing says so
 * (`changed: false`): the register already held it.
 */

function fail(failure: DeskFailure, message: string, status = deskStatusOf(failure.code)) {
  return NextResponse.json(
    { ok: false, code: failure.code, ...(failure.max === undefined ? {} : { max: failure.max }), message },
    { status },
  );
}

const SAID: Record<DeskRefusal, string> = {
  signedOut: 'Sign in first.',
  notYours: 'That is not yours to decide.',
  choose: 'Something was not chosen, or is not one of the choices.',
  reason: 'A reason in writing is required.',
  long: 'That is too long.',
  date: 'That is not a date.',
  past: 'That day has already passed.',
  gone: 'That is no longer on the register.',
  subjectGone: 'That subject is no longer listed.',
  notVerified: 'That person is not a verified reviewer.',
  noQualification: 'That person has no checked qualification in that subject that is still valid.',
  refused: 'It was not recorded.',
  unsure: 'The answer could not be read.',
};

/** What a check here found, as a reply. */
const unchecked = (failure: DeskFailure) => fail(failure, SAID[failure.code]);

/** What a library call answered, as a reply. The database's own sentence is not sent on. */
function refused(outcome: { message: string; code?: string; state?: string | null }) {
  // No `state` at all is the library's own check: nothing was sent, so it is
  // a refusal. A `state` of null is the database's call answering without one.
  if (outcome.state === undefined) return fail({ ok: false, code: 'refused' }, SAID.refused);
  const failure = deskRefusalOf(outcome);
  return fail(failure, SAID[failure.code]);
}

async function isGovernanceStaff(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
) {
  const [{ data: governance }, { data: platform }] = await Promise.all([
    supabase.rpc('has_role', { p_user_id: userId, p_role_code: 'governance_admin' }),
    supabase.rpc('has_role', { p_user_id: userId, p_role_code: 'platform_admin' }),
  ]);
  return governance === true || platform === true;
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail({ ok: false, code: 'refused' }, 'Supabase is not configured.', 503);

  let raw: unknown;
  try { raw = await request.json(); }
  catch { return fail({ ok: false, code: 'refused' }, 'Malformed request.', 400); }
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return unchecked({ ok: false, code: 'signedOut' });

  // Governance staff run the register. A scholarly board member may reach one
  // action — checking a qualification — and only while the owner has convened
  // the board. The database enforces the same rule; this is the courtesy that
  // lets a board member use the screen at all.
  let allowed = await isGovernanceStaff(supabase, user.id);
  if (!allowed && body.action === 'verify-qualification') {
    const [{ data: boardMember }, { data: boardActive }] = await Promise.all([
      supabase.rpc('has_role', { p_user_id: user.id, p_role_code: 'scholarly_panel_member' }),
      supabase.rpc('setting_bool', { p_key: 'governance.scholar_board_active', p_default: false }),
    ]);
    allowed = boardMember === true && boardActive === true;
  }
  if (!allowed) {
    return fail({ ok: false, code: 'notYours' }, 'Only a governance admin, the platform owner, or a convened scholarly board may decide who reviews.');
  }

  const idOf = (value: unknown) =>
    typeof value === 'string' && UUID.test(value) ? value : null;
  const noId = (what: string) => fail({ ok: false, code: 'refused' }, `A valid ${what} id is required.`, 400);

  if (body.action === 'status') {
    const reviewerProfileId = idOf(body.reviewerProfileId);
    if (!reviewerProfileId) return noId('reviewer profile');
    const checked = checkDeskStatus(body);
    if (!checked.ok) return unchecked(checked);
    const outcome = await setReviewerStatus(supabase, { reviewerProfileId, ...checked.value });
    if (!outcome.ok) return refused(outcome);
    return NextResponse.json({ ok: true, status: outcome.value.status, changed: outcome.value.changed });
  }

  if (body.action === 'qualification') {
    const reviewerProfileId = idOf(body.reviewerProfileId);
    if (!reviewerProfileId) return noId('reviewer profile');
    const outcome = await recordReviewerQualification(supabase, {
      reviewerProfileId,
      qualificationType: body.qualificationType,
      title: body.title,
      institution: body.institution,
      subjectAreaId: body.subjectAreaId,
    });
    if (!outcome.ok) return refused(outcome);
    return NextResponse.json({ ok: true, ...outcome.value });
  }

  if (body.action === 'verify-qualification') {
    const qualificationId = idOf(body.qualificationId);
    if (!qualificationId) return noId('qualification');
    const checked = checkDeskQualification(body);
    if (!checked.ok) return unchecked(checked);
    const outcome = await verifyReviewerQualification(supabase, { qualificationId, ...checked.value });
    if (!outcome.ok) return refused(outcome);
    return NextResponse.json({ ok: true, verificationStatus: outcome.value.verificationStatus, changed: outcome.value.changed });
  }

  if (body.action === 'authorization') {
    const reviewerProfileId = idOf(body.reviewerProfileId);
    if (!reviewerProfileId) return noId('reviewer profile');
    const checked = checkDeskGrant(body);
    if (!checked.ok) return unchecked(checked);
    const outcome = await setReviewerAuthorization(supabase, { reviewerProfileId, ...checked.value });
    if (!outcome.ok) return refused(outcome);
    return NextResponse.json({ ok: true, status: outcome.value.status, changed: outcome.value.changed });
  }

  if (body.action === 'assess-conflict') {
    const declarationId = idOf(body.declarationId);
    if (!declarationId) return noId('declaration');
    const checked = checkDeskAssessment(body);
    if (!checked.ok) return unchecked(checked);
    const outcome = await assessReviewerConflict(supabase, { declarationId, ...checked.value });
    if (!outcome.ok) return refused(outcome);
    return NextResponse.json({ ok: true, status: outcome.value.status, changed: outcome.value.changed });
  }

  return fail({ ok: false, code: 'refused' }, 'Unsupported reviewer action.', 400);
}
