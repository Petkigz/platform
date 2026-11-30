/**
 * What a course version needs before it can publish — the version's side of peer
 * review. The reviewer's side (assignments, decisions, the register) is in
 * `review.ts`; this is what a version is asked for, and whether the asking has been
 * answered.
 *
 * Three tables, all of them previously unreachable:
 *
 *   `content_review_requirements`   one row per subject per scope, with how many
 *                                   approvals it needs
 *   `technical_review_checks`       the checks an author or reviewer performs
 *   `content_change_assessments`    what changed since the last version, and whether
 *                                   it needs a fresh review
 *
 * Two rules make the first one matter, and both were inert while nothing could write
 * a row. `enforce_publication_gate()` refuses to publish while any requirement is
 * open. `validate_review_assignment()` refuses to assign a reviewer who is not
 * authorised for every subject the version wrote down, at the scope being assigned.
 * So the requirements are also what makes "this course teaches Tajweed, therefore a
 * reviewer authorised in Tajweed must approve it" enforceable rather than aspirational.
 *
 * The state shown here comes from `refresh_review_requirements()`, which recounts
 * rather than reads. That is deliberate: the count of approvals that satisfy a
 * requirement is not stored anywhere, and computing it twice — once in SQL and once
 * here — is how a rule ends up enforced in one of them. The recount only ever moves a
 * requirement from open to satisfied, never back, so opening this panel cannot
 * quietly un-publish anything.
 *
 * No sentence a reader is shown is made here (since 2026-11-30). What a
 * refusal is called, what came of an action and the words of the two panels
 * are in `version-panels.ts`; the database's own sentence is read there to
 * choose a name, and stays in the log.
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import type { ReviewScope } from './review.ts';
import { one, type Embedded } from './embed.ts';
import {
  panelRefusalOf,
  validateChangeAssessmentInput,
  validateRequirementInput,
  validateTechnicalCheckInput,
  validateWaiverInput,
  type PanelFailure,
  type PanelNote,
  type RequirementStatus,
} from './version-panels.ts';

export {
  CHANGE_CLASSES,
  CHECK_EVIDENCE_MAX,
  MATERIAL_CHANGE_CLASSES,
  MAX_APPROVALS,
  RATIONALE_MAX,
  REQUIREMENT_STATUSES,
  RISK_LEVELS,
  SCOPES,
  TECHNICAL_CHECK_TYPES,
  WAIVER_REASON_MAX,
  validateChangeAssessmentInput,
  validateRequirementInput,
  validateTechnicalCheckInput,
  validateWaiverInput,
  type ChangeClass,
  type RiskLevel,
  type TechnicalCheckType,
} from './version-panels.ts';
export type { RequirementStatus };

export type ReviewRequirement = {
  id: string;
  subjectAreaId: string;
  subjectName: string | null;
  reviewScope: ReviewScope;
  requiredApprovalCount: number;
  status: RequirementStatus;
  approvals: number | null;
  authorisedReviewers: number | null;
  waivedReason: string | null;
  waivedByName: string | null;
};

export type TechnicalCheck = {
  id: string;
  checkType: string;
  passed: boolean;
  evidence: string | null;
  performedByName: string | null;
  performedAt: string | null;
};

export type ChangeAssessment = {
  id: string;
  changeClass: string;
  riskLevel: string;
  requiresReReview: boolean;
  rationale: string;
  assessedByName: string | null;
  assessedAt: string | null;
  fromVersionId: string | null;
};

export type VersionReviewState = {
  courseVersionId: string;
  requirements: ReviewRequirement[];
  checks: TechnicalCheck[];
  /** One per kind, newest first: a re-check is a new row, not an edit. */
  latestChecks: TechnicalCheck[];
  assessments: ChangeAssessment[];
  /** How many requirements are open: while any is, the version cannot publish. */
  openRequirements: number;
  /**
   * How many of the open ones nobody can close: no reviewer is authorised for
   * the subject at that scope, so it has to be waived or somebody has to be
   * granted the subject. Until 2026-11-30 this was an English sentence made
   * here (`blockedBecause`); the panel now says it in the reader's language.
   */
  unstaffedRequirements: number;
  /**
   * Approvals of this version that no longer count because the reviewer who gave
   * them was suspended (migration 375). Platform staff and the version's author
   * can read that record; for anybody else the database answers with no rows, so
   * 0 here means "none that this reader may see", and the panel says something
   * only when it is above 0.
   * Null when the record could not be read.
   */
  approvalsSetAside: number | null;
  /**
   * True when the recount itself failed, so the panel says so rather than
   * guessing. Why it failed is the database's sentence and stays in the log.
   */
  recountFailed: boolean;
};

type RequirementRow = {
  id: string;
  subject_area_id: string;
  review_scope: string;
  required_approval_count: number;
  requirement_status: string;
  waived_by: string | null;
  waived_reason: string | null;
};

type CheckRow = {
  id: string;
  check_type: string;
  passed: boolean;
  evidence: string | null;
  performed_by: string | null;
  performed_at: string | null;
};

type AssessmentRow = {
  id: string;
  change_class: string;
  risk_level: string;
  requires_re_review: boolean;
  rationale: string;
  assessed_by: string | null;
  assessed_at: string | null;
  from_version_id: string | null;
};

type RecountRow = {
  requirementId?: unknown;
  reviewScope?: unknown;
  status?: unknown;
  approvals?: unknown;
  required?: unknown;
};

function isRequirementStatus(value: unknown): value is RequirementStatus {
  return value === 'open' || value === 'satisfied' || value === 'waived';
}

function scopeOf(value: unknown): ReviewScope {
  return value === 'technical' ? 'technical' : 'scholarly';
}

async function fetchNames(
  supabase: SupabaseClient,
  userIds: Array<string | null>,
): Promise<Map<string, string | null>> {
  const ids = [...new Set(userIds.filter((id): id is string => typeof id === 'string' && id !== ''))];
  const names = new Map<string, string | null>();
  if (ids.length === 0) return names;

  const { data, error } = await supabase
    .from('user_profiles')
    .select('user_id, display_name')
    .in('user_id', ids);

  if (error) throw new Error(error.message);
  for (const row of (data ?? []) as { user_id: string; display_name: string | null }[]) {
    names.set(row.user_id, row.display_name);
  }
  return names;
}

/**
 * How many reviewers could satisfy a requirement in one subject and scope.
 *
 * A requirement nobody can meet is a version that cannot publish, and the reason is
 * invisible unless somebody counts: the gate says "1 review requirement still open"
 * and does not say that no living reviewer is authorised for that subject. This is
 * the same test `is_authorised_reviewer()` applies — an active profile, an active
 * authorisation, and a window that has not closed — asked of everybody at once.
 */
export async function countAuthorisedReviewers(
  supabase: SupabaseClient,
  subjectAreaId: string,
  scope: ReviewScope,
): Promise<number> {
  const { data, error } = await supabase
    .from('reviewer_subject_authorizations')
    .select('reviewer_profile_id, effective_until, reviewer_profiles ( reviewer_status )')
    .eq('subject_area_id', subjectAreaId)
    .eq('review_scope', scope)
    .eq('status', 'active');

  if (error) throw new Error(error.message);

  type Row = {
    reviewer_profile_id: string;
    effective_until: string | null;
    reviewer_profiles: Embedded<{ reviewer_status: string }>;
  };

  const now = Date.now();
  const live = ((data ?? []) as unknown as Row[]).filter((row) => {
    if (one(row.reviewer_profiles)?.reviewer_status !== 'active') return false;
    if (!row.effective_until) return true;
    const until = new Date(row.effective_until).getTime();
    return !Number.isNaN(until) && until > now;
  });

  return new Set(live.map((row) => row.reviewer_profile_id)).size;
}

/**
 * Everything a version needs, has checked, and has been assessed as changing.
 *
 * Reads the three tables and asks the database to recount, then merges: the recount
 * decides the status and the approval count, the rows supply the subjects, the
 * waivers and the names. A recount that fails is reported rather than hidden, because
 * a panel showing stale statuses is how a teacher is told their course can publish
 * when it cannot.
 */
export async function fetchVersionReviewState(
  supabase: SupabaseClient,
  courseVersionId: string,
): Promise<VersionReviewState> {
  const [recount, requirements, checks, assessments, setAside] = await Promise.all([
    supabase.rpc('refresh_review_requirements', { p_course_version_id: courseVersionId }),
    supabase.from('content_review_requirements')
      .select('id, subject_area_id, review_scope, required_approval_count, '
        + 'requirement_status, waived_by, waived_reason')
      .eq('course_version_id', courseVersionId)
      .order('created_at', { ascending: true }),
    supabase.from('technical_review_checks')
      .select('id, check_type, passed, evidence, performed_by, performed_at')
      .eq('course_version_id', courseVersionId)
      .order('performed_at', { ascending: false }),
    supabase.from('content_change_assessments')
      .select('id, change_class, risk_level, requires_re_review, rationale, assessed_by, '
        + 'assessed_at, from_version_id')
      .eq('course_version_id', courseVersionId)
      .order('assessed_at', { ascending: false }),
    supabase.from('review_approvals_set_aside')
      .select('decision_id')
      .eq('course_version_id', courseVersionId),
  ]);

  for (const result of [requirements, checks, assessments]) {
    if (result.error) throw new Error(result.error.message);
  }

  if (recount.error) {
    console.error(`review requirements: the recount of version ${courseVersionId} failed: ${recount.error.message}`);
  }
  const recounted = new Map<string, RecountRow>();
  if (!recount.error) {
    const payload = (recount.data ?? {}) as { requirements?: unknown };
    for (const row of (Array.isArray(payload.requirements) ? payload.requirements : []) as RecountRow[]) {
      if (typeof row.requirementId === 'string') recounted.set(row.requirementId, row);
    }
  }

  const requirementRows = (requirements.data ?? []) as unknown as RequirementRow[];
  const checkRows = (checks.data ?? []) as unknown as CheckRow[];
  const assessmentRows = (assessments.data ?? []) as unknown as AssessmentRow[];

  const subjectIds = [...new Set(requirementRows.map((r) => r.subject_area_id))];
  const [names, subjectNames, authorised] = await Promise.all([
    fetchNames(supabase, [
      ...requirementRows.map((r) => r.waived_by),
      ...checkRows.map((r) => r.performed_by),
      ...assessmentRows.map((r) => r.assessed_by),
    ]),
    (async () => {
      const map = new Map<string, string>();
      if (subjectIds.length === 0) return map;
      const { data, error } = await supabase.from('subject_areas').select('id, name').in('id', subjectIds);
      if (error) throw new Error(error.message);
      for (const row of (data ?? []) as { id: string; name: string }[]) map.set(row.id, row.name);
      return map;
    })(),
    (async () => {
      const map = new Map<string, number>();
      const wanted = requirementRows.filter((r) => r.requirement_status !== 'waived');
      await Promise.all(wanted.map(async (row) => {
        const key = `${row.subject_area_id}:${row.review_scope}`;
        if (map.has(key)) return;
        const count = await countAuthorisedReviewers(supabase, row.subject_area_id, scopeOf(row.review_scope));
        map.set(key, count);
      }));
      return map;
    })(),
  ]);

  const merged: ReviewRequirement[] = requirementRows.map((row) => {
    const counted = recounted.get(row.id);
    const status = counted && isRequirementStatus(counted.status)
      ? counted.status
      : isRequirementStatus(row.requirement_status)
        ? row.requirement_status
        : 'open';
    return {
      id: row.id,
      subjectAreaId: row.subject_area_id,
      subjectName: subjectNames.get(row.subject_area_id) ?? null,
      reviewScope: scopeOf(row.review_scope),
      requiredApprovalCount: row.required_approval_count,
      status,
      approvals: typeof counted?.approvals === 'number' ? counted.approvals : null,
      authorisedReviewers: status === 'waived'
        ? null
        : (authorised.get(`${row.subject_area_id}:${row.review_scope}`) ?? null),
      waivedReason: row.waived_reason,
      waivedByName: row.waived_by ? (names.get(row.waived_by) ?? null) : null,
    };
  });

  const open = merged.filter((r) => r.status === 'open');
  const unstaffed = open.filter((r) => r.authorisedReviewers === 0);

  const latestChecks: TechnicalCheck[] = [];
  for (const row of checkRows) {
    if (!latestChecks.some((c) => c.checkType === row.check_type)) {
      latestChecks.push({
        id: row.id,
        checkType: row.check_type,
        passed: row.passed === true,
        evidence: row.evidence,
        performedByName: row.performed_by ? (names.get(row.performed_by) ?? null) : null,
        performedAt: row.performed_at,
      });
    }
  }

  return {
    courseVersionId,
    requirements: merged,
    checks: checkRows.map((row) => ({
      id: row.id,
      checkType: row.check_type,
      passed: row.passed === true,
      evidence: row.evidence,
      performedByName: row.performed_by ? (names.get(row.performed_by) ?? null) : null,
      performedAt: row.performed_at,
    })),
    latestChecks,
    assessments: assessmentRows.map((row) => ({
      id: row.id,
      changeClass: row.change_class,
      riskLevel: row.risk_level,
      requiresReReview: row.requires_re_review === true,
      rationale: row.rationale,
      assessedByName: row.assessed_by ? (names.get(row.assessed_by) ?? null) : null,
      assessedAt: row.assessed_at,
      fromVersionId: row.from_version_id,
    })),
    openRequirements: open.length,
    unstaffedRequirements: unstaffed.length,
    // Not one of the reads that fail the page: the panel stands without it.
    approvalsSetAside: setAside.error ? null : ((setAside.data ?? []) as unknown[]).length,
    recountFailed: Boolean(recount.error),
  };
}

/** What one of the five functions answered: done, with what to say about it, or a refusal by name. */
export type PanelOutcome<T> = { ok: true; value: T & { note: PanelNote } } | PanelFailure;

/**
 * The database refused, or did not answer. The name goes back; the database's
 * sentence, which is English and may carry an identifier, stays in the log
 * when the name does not already say what it was.
 */
function refusedBy(what: string, error: { message: string; code?: string }): PanelFailure {
  const failure = panelRefusalOf({ message: error.message, state: error.code });
  if (failure.code === 'refused' || failure.code === 'unsure') {
    console.error(`review requirements: ${what} was ${failure.code}: ${error.message}`);
  }
  return failure;
}

/** A request that could not be made at all is not an answer: nobody can say what came of it. */
const unanswered = () => ({ data: null, error: { code: '', message: 'the request could not be made' } });

type Answer = Record<string, unknown>;

function answer(data: unknown): Answer {
  return (data && typeof data === 'object' ? data : {}) as Answer;
}

function id(value: unknown, fallback: string): string {
  return typeof value === 'string' && value !== '' ? value : fallback;
}

export async function requireReview(
  supabase: SupabaseClient,
  args: { courseVersionId: string; subjectAreaId: unknown; scope: unknown; count: unknown },
): Promise<PanelOutcome<{ requirementId: string; status: string; reopened: boolean }>> {
  const checked = validateRequirementInput({
    subjectAreaId: args.subjectAreaId, scope: args.scope, count: args.count,
  });
  if (!checked.ok) return checked;

  const { data, error } = await supabase.rpc('require_review', {
    p_course_version_id: args.courseVersionId,
    p_subject_area_id: checked.value.subjectAreaId,
    p_review_scope: checked.value.scope,
    p_required_approval_count: checked.value.count,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a requirement', error);

  const reply = answer(data);
  const status = typeof reply.status === 'string' ? reply.status : 'open';
  const reopened = reply.reopened === true;
  return {
    ok: true,
    value: {
      requirementId: id(reply.requirementId, 'unknown'),
      status,
      reopened,
      // Met on the day it was written (the approvals were already there) is said before "open again".
      note: status === 'satisfied' ? 'requiredMet' : reopened ? 'reopened' : 'required',
    },
  };
}

export async function waiveReviewRequirement(
  supabase: SupabaseClient,
  args: { requirementId: string; reason: unknown },
): Promise<PanelOutcome<{ requirementId: string; status: string; changed: boolean }>> {
  const checked = validateWaiverInput({ reason: args.reason });
  if (!checked.ok) return checked;

  const { data, error } = await supabase.rpc('waive_review_requirement', {
    p_requirement_id: args.requirementId,
    p_reason: checked.value.reason,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a waiver', error);

  const reply = answer(data);
  const changed = reply.changed === true;
  return {
    ok: true,
    value: {
      requirementId: id(reply.requirementId, 'unknown'),
      status: typeof reply.status === 'string' ? reply.status : 'waived',
      changed,
      note: changed ? 'waived' : 'waivedAlready',
    },
  };
}

/**
 * Ask the database to recount.
 *
 * Usually unnecessary — an approval recounts itself — but not always: a requirement
 * written after the approvals arrived, or a reviewer granted the subject afterwards,
 * leaves approvals on the table that nothing has counted yet.
 */
export async function recountRequirements(
  supabase: SupabaseClient,
  courseVersionId: string,
): Promise<PanelOutcome<{ satisfiedNow: number; stillOpen: number }>> {
  const { data, error } = await supabase.rpc('refresh_review_requirements', {
    p_course_version_id: courseVersionId,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a recount', error);

  const reply = answer(data);
  return {
    ok: true,
    value: {
      satisfiedNow: typeof reply.satisfiedNow === 'number' ? reply.satisfiedNow : 0,
      stillOpen: typeof reply.stillOpen === 'number' ? reply.stillOpen : 0,
      note: 'recounted',
    },
  };
}

export async function recordTechnicalCheck(
  supabase: SupabaseClient,
  args: { courseVersionId: string; checkType: unknown; passed: unknown; evidence?: unknown },
): Promise<PanelOutcome<{ checkId: string; passed: boolean }>> {
  const checked = validateTechnicalCheckInput(args);
  if (!checked.ok) return checked;

  const { data, error } = await supabase.rpc('record_technical_check', {
    p_course_version_id: args.courseVersionId,
    p_check_type: checked.value.checkType,
    p_passed: checked.value.passed,
    p_evidence: checked.value.evidence,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a check', error);

  const reply = answer(data);
  return {
    ok: true,
    value: { checkId: id(reply.checkId, 'unknown'), passed: reply.passed === true, note: 'recorded' },
  };
}

export async function assessContentChange(
  supabase: SupabaseClient,
  args: {
    courseVersionId: string;
    changeClass: unknown;
    riskLevel: unknown;
    requiresReReview: unknown;
    rationale: unknown;
    fromVersionId?: unknown;
  },
): Promise<PanelOutcome<{ assessmentId: string; requiresReReview: boolean }>> {
  const checked = validateChangeAssessmentInput(args);
  if (!checked.ok) return checked;

  const { data, error } = await supabase.rpc('assess_content_change', {
    p_course_version_id: args.courseVersionId,
    p_change_class: checked.value.changeClass,
    p_risk_level: checked.value.riskLevel,
    p_requires_re_review: checked.value.requiresReReview,
    p_rationale: checked.value.rationale,
    p_from_version_id: checked.value.fromVersionId,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('a classification', error);

  const reply = answer(data);
  return {
    ok: true,
    value: {
      assessmentId: id(reply.assessmentId, 'unknown'),
      requiresReReview: reply.requiresReReview === true,
      note: 'recorded',
    },
  };
}
