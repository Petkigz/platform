import type { MessageKey } from './i18n/messages/en.ts';

/**
 * The two panels under a course version: what it needs before it can publish,
 * and what was checked and what changed. They are shared by the author's
 * page, the staff's and the reviewer's (`_shared/requirement-panel.tsx`,
 * `_shared/version-checks.tsx`). This file is what the panels, the route
 * `/api/review/requirements` and `review-requirements.ts` agree on: the
 * vocabularies, what a request must carry, what a refusal is called, what
 * came of an action, and the words the panels are handed.
 *
 * **A refusal travels by name** since 2026-11-30, because the panels say it
 * in the reader's language (`vpan.`, twenty-seven languages). Until then the
 * route sent the database's own sentence to the browser and the panels
 * printed it: English, some with an identifier in it ("no course version
 * 7f1e…"), and a failed recount was printed with the database's error in
 * brackets. The database's sentence is read here to choose the name and is
 * never sent on. A reply nobody could read was "Could not record what this
 * version needs", a refusal said about something that may have happened; it
 * is now "nobody can say whether that was recorded".
 *
 * Nothing here asks the database anything, and nothing but types is taken
 * from elsewhere: the panels in the browser read this file.
 */

// ---------------------------------------------------------------------------
// The vocabularies, as the tables' constraints have them
// ---------------------------------------------------------------------------

export type PanelScope = 'technical' | 'scholarly';
export const SCOPES: readonly PanelScope[] = ['scholarly', 'technical'];
export const SCOPE_KEY: Record<PanelScope, MessageKey> = {
  scholarly: 'vpan.scopeScholarly',
  technical: 'vpan.scopeTechnical',
};

export const REQUIREMENT_STATUSES = ['open', 'satisfied', 'waived'] as const;
export type RequirementStatus = (typeof REQUIREMENT_STATUSES)[number];
export const REQUIREMENT_STATUS_KEY: Record<RequirementStatus, MessageKey> = {
  open: 'vpan.stOpen',
  satisfied: 'vpan.stMet',
  waived: 'vpan.stWaived',
};

export const TECHNICAL_CHECK_TYPES = [
  'media_plays',
  'captions_present',
  'links_resolve',
  'metadata_complete',
  'quiz_answers_graded',
  'accessibility',
  'other',
] as const;
export type TechnicalCheckType = (typeof TECHNICAL_CHECK_TYPES)[number];
export const TECHNICAL_CHECK_KEY: Record<TechnicalCheckType, MessageKey> = {
  media_plays: 'vpan.chkMediaPlays',
  captions_present: 'vpan.chkCaptions',
  links_resolve: 'vpan.chkLinks',
  metadata_complete: 'vpan.chkMetadata',
  quiz_answers_graded: 'vpan.chkQuiz',
  accessibility: 'vpan.chkAccess',
  other: 'vpan.chkOther',
};

export const CHANGE_CLASSES = [
  'typographical',
  'media_replacement',
  'structural',
  'content_minor',
  'doctrinal',
  'source_change',
] as const;
export type ChangeClass = (typeof CHANGE_CLASSES)[number];
export const CHANGE_CLASS_KEY: Record<ChangeClass, MessageKey> = {
  typographical: 'vpan.chgTypo',
  media_replacement: 'vpan.chgMedia',
  structural: 'vpan.chgStructure',
  content_minor: 'vpan.chgMinor',
  doctrinal: 'vpan.chgDoctrinal',
  source_change: 'vpan.chgSources',
};

/**
 * The classes the schema refuses to call low risk. `cca_material_changes_are_risky`
 * says a doctrinal or source change must be high or critical and must be re-reviewed;
 * the form does not offer a combination the database would throw away.
 */
export const MATERIAL_CHANGE_CLASSES: readonly ChangeClass[] = ['doctrinal', 'source_change'];

export const RISK_LEVELS = ['low', 'medium', 'high', 'critical'] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];
export const RISK_LEVEL_KEY: Record<RiskLevel, MessageKey> = {
  low: 'vpan.riskLow',
  medium: 'vpan.riskMedium',
  high: 'vpan.riskHigh',
  critical: 'vpan.riskCritical',
};

export const WAIVER_REASON_MAX = 2000;
export const CHECK_EVIDENCE_MAX = 2000;
export const RATIONALE_MAX = 2000;
export const MAX_APPROVALS = 9;

/** The setting that says how many scholarly approvals every version needs. Named as it is typed. */
export const MIN_APPROVALS_SETTING = 'governance.min_approvals';

// ---------------------------------------------------------------------------
// What a refusal is called
// ---------------------------------------------------------------------------

export const PANEL_REFUSALS = [
  'signedOut', 'notYours', 'waivedByStaff', 'subject', 'count', 'noSubject', 'gone',
  'reason', 'evidence', 'rationale', 'refused', 'unsure',
] as const;
export type PanelRefusal = (typeof PANEL_REFUSALS)[number];

export const PANEL_REFUSAL_KEY: Record<PanelRefusal, MessageKey> = {
  signedOut: 'vpan.eSignedOut',
  notYours: 'vpan.eNotYours',
  waivedByStaff: 'vpan.eWaivedByStaff',
  subject: 'vpan.eSubject',
  count: 'vpan.eCount',
  noSubject: 'vpan.eNoSubject',
  gone: 'vpan.eGone',
  reason: 'vpan.eReason',
  evidence: 'vpan.eEvidence',
  rationale: 'vpan.eRationale',
  refused: 'vpan.eRefused',
  unsure: 'vpan.eUnsure',
};

export type PanelFailure = { ok: false; code: PanelRefusal };

/** The HTTP status that goes with a name. */
export function panelStatusOf(code: PanelRefusal): number {
  if (code === 'signedOut') return 401;
  if (code === 'notYours' || code === 'waivedByStaff') return 403;
  if (code === 'gone' || code === 'noSubject') return 404;
  if (code === 'unsure') return 502;
  return 422;
}

/**
 * What the database said to one of the five functions, as a name. A test reads
 * the migrations and fails if a function raises a sentence that is read here
 * as something other than what the test says it means, or if a pattern here no
 * longer matches anything they raise.
 *
 * Four of the sentences carry SQLSTATE 42501, which is also what a policy or a
 * missing grant answers, so the words are read before the state is. A request
 * the forms cannot make (a third kind of review, a check that is none of the
 * seven, a doctrinal change called low risk) is `refused`: there is nothing a
 * person at the form can put right.
 */
export function panelRefusalOf(error: { message?: string | null; state?: string | null } | null | undefined): PanelFailure {
  const state = String(error?.state ?? '');
  // No state, or a connection that failed: not an answer from the database at all.
  if (state === '' || state.startsWith('08')) return { ok: false, code: 'unsure' };
  // PostgREST's own refusals of a session: the token ran out or was not read.
  if (/^PGRST30\d$/u.test(state)) return { ok: false, code: 'signedOut' };
  const text = String(error?.message ?? '');
  if (/^sign in first$/u.test(text)) return { ok: false, code: 'signedOut' };
  if (/^this requirement was waived by somebody else; only governance staff may reopen it$/u.test(text)) return { ok: false, code: 'waivedByStaff' };
  if (/^only (?:the author of this version|a governance admin)\b/u.test(text)) return { ok: false, code: 'notYours' };
  if (/^no active subject area /u.test(text)) return { ok: false, code: 'noSubject' };
  if (/^no (?:course version|review requirement) /u.test(text)) return { ok: false, code: 'gone' };
  if (/^a review needs at least one approval, not /u.test(text)) return { ok: false, code: 'count' };
  if (/^a waiver (?:needs the reason in writing|reason must be \d+ characters or fewer)$/u.test(text)) return { ok: false, code: 'reason' };
  if (/^evidence for a check must be \d+ characters or fewer$/u.test(text)) return { ok: false, code: 'evidence' };
  if (/^(?:classify a change with the reason in writing|the rationale must be \d+ characters or fewer)$/u.test(text)) return { ok: false, code: 'rationale' };
  // A policy, or a grant: the caller may not.
  if (state === '42501') return { ok: false, code: 'notYours' };
  return { ok: false, code: 'refused' };
}

// ---------------------------------------------------------------------------
// What came of an action
// ---------------------------------------------------------------------------

export const PANEL_NOTES = ['required', 'requiredMet', 'reopened', 'waived', 'waivedAlready', 'recounted', 'recorded'] as const;
export type PanelNote = (typeof PANEL_NOTES)[number];

export const PANEL_NOTE_KEY: Record<PanelNote, MessageKey> = {
  required: 'vpan.nRequired',
  requiredMet: 'vpan.nRequiredMet',
  reopened: 'vpan.nReopened',
  waived: 'vpan.nWaived',
  waivedAlready: 'vpan.nWaivedAlready',
  recounted: 'vpan.nRecounted',
  recorded: 'vpan.nRecorded',
};

export type PanelDone = { ok: true; note: PanelNote; met: number; open: number };

/**
 * What a panel makes of a reply. Done is a 2xx that says `ok: true` and names
 * what was done. A refusal is a name this file knows. Anything else (a
 * gateway's page, a reply with no name, a 2xx that does not say it was done)
 * is `unsure`: nobody can tell the reader whether it was recorded.
 */
export function panelOutcomeOf(status: number, json: unknown): PanelDone | PanelFailure {
  const reply = (json && typeof json === 'object' ? json : {}) as { ok?: unknown; code?: unknown; note?: unknown; met?: unknown; open?: unknown };
  if (status >= 200 && status < 300) {
    const note = PANEL_NOTES.find((name) => name === reply.note);
    if (reply.ok !== true || !note) return { ok: false, code: 'unsure' };
    const whole = (value: unknown) => (typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : 0);
    return { ok: true, note, met: whole(reply.met), open: whole(reply.open) };
  }
  const code = PANEL_REFUSALS.find((name) => name === reply.code);
  if (!code || reply.ok !== false) return { ok: false, code: 'unsure' };
  return { ok: false, code };
}

// ---------------------------------------------------------------------------
// What a request must carry, checked before anybody is asked anything
// ---------------------------------------------------------------------------

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type PanelCheck<T> = { ok: true; value: T } | PanelFailure;

export function validateRequirementInput(input: {
  subjectAreaId?: unknown;
  scope?: unknown;
  count?: unknown;
}): PanelCheck<{ subjectAreaId: string; scope: PanelScope; count: number }> {
  const subject = typeof input.subjectAreaId === 'string' ? input.subjectAreaId.trim() : '';
  // No subject chosen is something a person can put right; a third kind of review is not.
  if (!UUID.test(subject)) return { ok: false, code: 'subject' };

  const scope = SCOPES.find((s) => s === input.scope);
  if (!scope) return { ok: false, code: 'refused' };

  const raw = input.count;
  const count = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : Number.NaN;
  if (!Number.isInteger(count) || count < 1 || count > MAX_APPROVALS) return { ok: false, code: 'count' };
  return { ok: true, value: { subjectAreaId: subject, scope, count } };
}

export function validateWaiverInput(input: { reason?: unknown }): PanelCheck<{ reason: string }> {
  const reason = typeof input.reason === 'string' ? input.reason.trim() : '';
  if (reason === '' || reason.length > WAIVER_REASON_MAX) return { ok: false, code: 'reason' };
  return { ok: true, value: { reason } };
}

export function validateTechnicalCheckInput(input: {
  checkType?: unknown;
  passed?: unknown;
  evidence?: unknown;
}): PanelCheck<{ checkType: TechnicalCheckType; passed: boolean; evidence: string | null }> {
  const checkType = TECHNICAL_CHECK_TYPES.find((t) => t === input.checkType);
  if (!checkType) return { ok: false, code: 'refused' };
  if (typeof input.passed !== 'boolean') return { ok: false, code: 'refused' };
  const evidence = typeof input.evidence === 'string' ? input.evidence.trim() : '';
  if (evidence.length > CHECK_EVIDENCE_MAX) return { ok: false, code: 'evidence' };
  return { ok: true, value: { checkType, passed: input.passed, evidence: evidence === '' ? null : evidence } };
}

export function validateChangeAssessmentInput(input: {
  changeClass?: unknown;
  riskLevel?: unknown;
  requiresReReview?: unknown;
  rationale?: unknown;
  fromVersionId?: unknown;
}): PanelCheck<{
  changeClass: ChangeClass;
  riskLevel: RiskLevel;
  requiresReReview: boolean;
  rationale: string;
  fromVersionId: string | null;
}> {
  const changeClass = CHANGE_CLASSES.find((c) => c === input.changeClass);
  if (!changeClass) return { ok: false, code: 'refused' };
  const riskLevel = RISK_LEVELS.find((r) => r === input.riskLevel);
  if (!riskLevel) return { ok: false, code: 'refused' };
  if (typeof input.requiresReReview !== 'boolean') return { ok: false, code: 'refused' };

  // What `cca_material_changes_are_risky` refuses. The form sets and locks the
  // two fields, so a request that says otherwise did not come from it.
  if (MATERIAL_CHANGE_CLASSES.includes(changeClass)
    && (!input.requiresReReview || (riskLevel !== 'high' && riskLevel !== 'critical'))) {
    return { ok: false, code: 'refused' };
  }

  const rationale = typeof input.rationale === 'string' ? input.rationale.trim() : '';
  if (rationale === '' || rationale.length > RATIONALE_MAX) return { ok: false, code: 'rationale' };

  let fromVersionId: string | null = null;
  if (input.fromVersionId !== undefined && input.fromVersionId !== null && input.fromVersionId !== '') {
    if (typeof input.fromVersionId !== 'string' || !UUID.test(input.fromVersionId)) return { ok: false, code: 'refused' };
    fromVersionId = input.fromVersionId;
  }

  return { ok: true, value: { changeClass, riskLevel, requiresReReview: input.requiresReReview, rationale, fromVersionId } };
}

// ---------------------------------------------------------------------------
// The words the panels are handed, already in the reader's language
// ---------------------------------------------------------------------------

/** Sentences with a gap keep it (`{count}`): the panel fills it with a number in the reader's digits. */
export type RequirementWords = {
  /** The language the words are in: numbers and dates are written its way. */
  code: string;
  title: string;
  open: string;
  noneOpen: string;
  /** The opening sentence, on either side of the setting's name. */
  ledeBefore: string;
  ledeAfter: string;
  recountFailed: string;
  blocked: string;
  unstaffed: string;
  setAside: string;
  nothing: string;
  nothingAuthor: string;
  aSubject: string;
  scopes: Record<PanelScope, string>;
  notCounted: string;
  approvals: string;
  noReviewer: string;
  couldClose: string;
  /** "Waived by {name}", on either side of the name. */
  waivedByBefore: string;
  waivedByAfter: string;
  waivedByStaff: string;
  statuses: Record<RequirementStatus, string>;
  waive: string;
  waiveLede: string;
  waivePlaceholder: string;
  waiveLabel: string;
  waiveSubmit: string;
  cancel: string;
  working: string;
  recount: string;
  recountLede: string;
  requireSummary: string;
  requireSubject: string;
  requireScope: string;
  requireCount: string;
  requireSubmit: string;
  requireLede: string;
  notes: Record<PanelNote, string>;
  refusals: Record<PanelRefusal, string>;
};

export type ChecksWords = {
  code: string;
  title: string;
  passedOf: string;
  none: string;
  checks: Record<TechnicalCheckType, string>;
  passed: string;
  failed: string;
  lede: string;
  summary: string;
  which: string;
  didPass: string;
  evidencePlaceholder: string;
  evidenceLabel: string;
  submit: string;
  all: string;
  working: string;
  changedTitle: string;
  changedNone: string;
  changedNoneAuthor: string;
  classes: Record<ChangeClass, string>;
  risks: Record<RiskLevel, string>;
  needsReview: string;
  noReview: string;
  classifySummary: string;
  kind: string;
  risk: string;
  from: string;
  fromNone: string;
  version: string;
  material: string;
  rationalePlaceholder: string;
  rationaleLabel: string;
  classifySubmit: string;
  notes: Record<PanelNote, string>;
  refusals: Record<PanelRefusal, string>;
};

type Translate = (key: MessageKey, gaps?: Record<string, string>) => string;

function named<K extends string>(names: readonly K[], keys: Record<K, MessageKey>, say: (key: MessageKey) => string): Record<K, string> {
  return Object.fromEntries(names.map((name) => [name, say(keys[name])])) as Record<K, string>;
}

/**
 * Both panels' words, from a page's translator. `number` writes a figure the
 * way the reader's language does; it is used only for the limits that are the
 * same on every row (how long a reason may be, how many approvals may be
 * asked for).
 */
export function versionPanelWords(code: string, t: Translate, number: (value: number) => string): { requirement: RequirementWords; checks: ChecksWords } {
  const refusal = (name: PanelRefusal): string => {
    if (name === 'count') return t('vpan.eCount', { min: number(1), max: number(MAX_APPROVALS) });
    if (name === 'reason') return t('vpan.eReason', { max: number(WAIVER_REASON_MAX) });
    if (name === 'evidence') return t('vpan.eEvidence', { max: number(CHECK_EVIDENCE_MAX) });
    if (name === 'rationale') return t('vpan.eRationale', { max: number(RATIONALE_MAX) });
    return t(PANEL_REFUSAL_KEY[name]);
  };
  const refusals = Object.fromEntries(PANEL_REFUSALS.map((name) => [name, refusal(name)])) as Record<PanelRefusal, string>;
  const notes = named(PANEL_NOTES, PANEL_NOTE_KEY, (key) => t(key));
  const [ledeBefore = '', ledeAfter = ''] = t('vpan.needLede').split('{setting}');
  const [waivedByBefore = '', waivedByAfter = ''] = t('vpan.needWaivedBy').split('{name}');

  return {
    requirement: {
      code,
      title: t('vpan.needTitle'),
      open: t('vpan.needOpen'),
      noneOpen: t('vpan.needNoneOpen'),
      ledeBefore,
      ledeAfter,
      recountFailed: t('vpan.needRecountFailed'),
      blocked: t('vpan.needBlocked'),
      unstaffed: t('vpan.needUnstaffed'),
      setAside: t('vpan.needSetAside'),
      nothing: t('vpan.needNothing'),
      nothingAuthor: t('vpan.needNothingAuthor'),
      aSubject: t('vpan.needASubject'),
      scopes: named(SCOPES, SCOPE_KEY, (key) => t(key)),
      notCounted: t('vpan.needNotCounted'),
      approvals: t('vpan.needApprovals'),
      noReviewer: t('vpan.needNoReviewer'),
      couldClose: t('vpan.needCouldClose'),
      waivedByBefore,
      waivedByAfter,
      waivedByStaff: t('vpan.needWaivedByStaff'),
      statuses: named(REQUIREMENT_STATUSES, REQUIREMENT_STATUS_KEY, (key) => t(key)),
      waive: t('vpan.waive'),
      waiveLede: t('vpan.waiveLede'),
      waivePlaceholder: t('vpan.waivePlaceholder'),
      waiveLabel: t('vpan.waiveLabel'),
      waiveSubmit: t('vpan.waiveSubmit'),
      cancel: t('vpan.cancel'),
      working: t('vpan.working'),
      recount: t('vpan.recount'),
      recountLede: t('vpan.recountLede'),
      requireSummary: t('vpan.requireSummary'),
      requireSubject: t('vpan.requireSubject'),
      requireScope: t('vpan.requireScope'),
      requireCount: t('vpan.requireCount'),
      requireSubmit: t('vpan.requireSubmit'),
      requireLede: t('vpan.requireLede'),
      notes,
      refusals,
    },
    checks: {
      code,
      title: t('vpan.chkTitle'),
      passedOf: t('vpan.chkPassed'),
      none: t('vpan.chkNone'),
      checks: named(TECHNICAL_CHECK_TYPES, TECHNICAL_CHECK_KEY, (key) => t(key)),
      passed: t('vpan.passed'),
      failed: t('vpan.failed'),
      lede: t('vpan.chkLede'),
      summary: t('vpan.chkSummary'),
      which: t('vpan.chkWhich'),
      didPass: t('vpan.chkDidPass'),
      evidencePlaceholder: t('vpan.chkEvidencePlaceholder'),
      evidenceLabel: t('vpan.chkEvidenceLabel'),
      submit: t('vpan.chkSubmit'),
      all: t('vpan.chkAll'),
      working: t('vpan.working'),
      changedTitle: t('vpan.chgTitle'),
      changedNone: t('vpan.chgNone'),
      changedNoneAuthor: t('vpan.chgNoneAuthor'),
      classes: named(CHANGE_CLASSES, CHANGE_CLASS_KEY, (key) => t(key)),
      risks: named(RISK_LEVELS, RISK_LEVEL_KEY, (key) => t(key)),
      needsReview: t('vpan.chgNeedsReview'),
      noReview: t('vpan.chgNoReview'),
      classifySummary: t('vpan.chgSummary'),
      kind: t('vpan.chgKind'),
      risk: t('vpan.chgRisk'),
      from: t('vpan.chgFrom'),
      fromNone: t('vpan.chgFromNone'),
      version: t('vpan.chgVersion'),
      material: t('vpan.chgMaterial'),
      rationalePlaceholder: t('vpan.chgRationalePlaceholder'),
      rationaleLabel: t('vpan.chgRationaleLabel'),
      classifySubmit: t('vpan.chgSubmit'),
      notes,
      refusals,
    },
  };
}
