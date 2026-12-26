/**
 * The scholarly panel, as the screens read it.
 *
 * Two rules shape everything here, and both come from the owner: **the board
 * decides only when it is present and active**, and **appointing a member is the
 * owner's act**. So the votes a screen shows are only ever the counts — the
 * direction of somebody else's vote stays hidden until the reader has voted —
 * and the controls a governance admin sees stop at opening the case.
 *
 * `outcomeProblemOf()` mirrors the database's refusals rather than inventing a
 * majority rule: it checks the quorum, and it refuses a contradiction (approving
 * while more voted to reject). Which majority the owner wants — simple,
 * two-thirds, unanimity — is the owner's to state, and the screen shows the tally
 * beside the choice instead of deciding it for them.
 *
 * Nothing here writes a sentence (2026-11-29). Both screens, the member's
 * (`/panel`) and the staff's (`/admin/panels`), say everything from the
 * catalogue; this file tells them which sentence, by its key or by a name,
 * and a word the database sends that no screen knows is not printed.
 */

export type PanelTally = { approve: number; reject: number; abstain: number; cast: number };

export type PanelCase = {
  id: string;
  status: string;
  openedAt: string;
  closedAt: string | null;
  outcomeSummary: string | null;
  versionId: string;
  versionNumber: number;
  versionStatus: string;
  courseTitle: string;
  tally: PanelTally;
};

export type PanelMember = {
  id: string;
  reviewerProfileId: string;
  name: string;
  memberRole: string;
  status: string;
  joinedAt: string;
  leftAt: string | null;
};

export type Panel = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  quorum: number;
  subject: string | null;
  activeMembers: number;
  members: PanelMember[];
  cases: PanelCase[];
};

export type PanelRegister = {
  panels: Panel[];
  awaiting: {
    versionId: string;
    versionNumber: number;
    versionStatus: string;
    courseTitle: string;
    hasOpenCase: boolean;
  }[];
  candidates: { reviewerProfileId: string; name: string; appointed: boolean }[];
  counts: { panels: number; convened: number; openCases: number };
  panelRequired: boolean;
};

export type MyPanelWork = {
  panelMember: boolean;
  panels: { id: string; name: string; status: string; quorum: number; memberRole: string }[];
  cases: {
    id: string;
    panelName: string;
    quorum: number;
    openedAt: string;
    versionNumber: number;
    courseTitle: string;
    cast: number;
    myVote: string | null;
    tally: PanelTally | null;
  }[];
  decided: {
    id: string;
    outcome: string;
    closedAt: string;
    outcomeSummary: string;
    courseTitle: string;
    myVote: string;
  }[];
};

export function quorumMet(cast: number, quorum: number): boolean {
  return cast >= quorum;
}

/**
 * Why a decision cannot be recorded, in the order the database checks it:
 * the quorum first, then whether the outcome contradicts the votes. `null`
 * when the outcome may be recorded. `outcome` is one of `approved`,
 * `rejected`, `withdrawn`; a withdrawal contradicts nothing, and still needs
 * the quorum.
 */
export type PanelOutcomeProblem = 'quorumNotMet' | 'contradicts';

export function outcomeProblemOf(
  outcome: string,
  tally: PanelTally | null | undefined,
  quorum: number,
): PanelOutcomeProblem | null {
  const cast = Number(tally?.cast ?? 0);
  if (cast < quorum) return 'quorumNotMet';
  const yes = Number(tally?.approve ?? 0);
  const no = Number(tally?.reject ?? 0);
  if (outcome === 'approved' && !(yes >= 1 && yes > no)) return 'contradicts';
  if (outcome === 'rejected' && !(no >= 1 && no >= yes)) return 'contradicts';
  return null;
}

/**
 * What a member's own page says when a vote is not recorded, by name
 * (2026-11-27). The page says each in the reader's language; the staff
 * screen has names of its own, `panelDeskRefusalOf()` below.
 *
 * `unsure` is not a refusal: an answer with no state (a gateway's page, a
 * connection that went) leaves nobody able to say whether the vote was
 * recorded, and a vote is cast once. `notSitting` is the same sentence the
 * page already shows under a panel that is not convened.
 */
export type PanelVoteRefusal = 'already' | 'alreadyDecided' | 'notSitting' | 'notMember' | 'signedOut' | 'refused' | 'unsure';

export function panelVoteRefusalOf(error: { message?: string | null; code?: string | null } | null | undefined): PanelVoteRefusal {
  const text = String(error?.message ?? '');
  if (text.includes('panel:already_voted')) return 'already';
  if (text.includes('panel:already_decided')) return 'alreadyDecided';
  if (text.includes('panel:not_convened') || text.includes('panel:dissolved')) return 'notSitting';
  if (text.includes('panel:not_a_member')) return 'notMember';
  if (text.includes('panel:not_signed_in')) return 'signedOut';
  const state = String(error?.code ?? '');
  if (state === '' || state.startsWith('08')) return 'unsure';
  return 'refused';
}

export type PanelVoteChoice = 'approve' | 'reject' | 'abstain';

/** Every sentence the vote says, handed over by the page. */
export type PanelVoteWords = {
  cannotUndo: string;
  yourVote: string;
  choices: Record<PanelVoteChoice, string>;
  why: string;
  cast: string;
  recording: string;
  refusals: Record<PanelVoteRefusal, string>;
};

/** The key of a panel's state, a seat, a vote and an outcome; anything unknown reads as the cautious one. */
export const PANEL_STATUS_KEY = { active: 'panel.convened', inactive: 'panel.notConvened', dissolved: 'panel.dissolved' } as const;
export function panelStatusKey(status: string | null | undefined): (typeof PANEL_STATUS_KEY)[keyof typeof PANEL_STATUS_KEY] {
  const value = String(status ?? '');
  // `hasOwn`, because every object answers to `constructor` and `toString` too.
  return Object.hasOwn(PANEL_STATUS_KEY, value) ? PANEL_STATUS_KEY[value as keyof typeof PANEL_STATUS_KEY] : 'panel.notConvened';
}
export function panelSeatKey(role: string | null | undefined): 'panel.chair' | 'panel.member' {
  return String(role ?? '') === 'chair' ? 'panel.chair' : 'panel.member';
}
export function panelVoteKey(vote: string | null | undefined): 'panel.approve' | 'panel.reject' | 'panel.abstain' | 'panel.notVoted' {
  const value = String(vote ?? '');
  return value === 'approve' ? 'panel.approve' : value === 'reject' ? 'panel.reject' : value === 'abstain' ? 'panel.abstain' : 'panel.notVoted';
}
/** `null` for an outcome this page has no word for; the page then shows none rather than a database's word. */
export function panelOutcomeKey(outcome: string | null | undefined): 'panel.outcomeApproved' | 'panel.outcomeRejected' | 'panel.outcomeWithdrawn' | null {
  const value = String(outcome ?? '');
  return value === 'approved' ? 'panel.outcomeApproved' : value === 'rejected' ? 'panel.outcomeRejected' : value === 'withdrawn' ? 'panel.outcomeWithdrawn' : null;
}

/**
 * The staff screen, `/admin/panels` (2026-11-29).
 *
 * The limits the database holds, so that the screen can say them before it
 * asks. They are the database's: change one there and here together.
 */
export const PANEL_NAME_MIN = 3;
export const PANEL_QUORUM_MIN = 1;
export const PANEL_QUORUM_MAX = 25;
export const PANEL_REASON_MIN = 3;
export const PANEL_SUMMARY_MIN = 10;

/** How many characters somebody typed, as the database counts them: blanks at the ends dropped, a letter outside the first plane once. */
export function typedLength(text: string | null | undefined): number {
  return [...String(text ?? '').trim()].length;
}

/**
 * What the staff screen says when the database does not do what was asked,
 * by name. Each name is a sentence in the catalogue (`pcon.e…`).
 *
 * `unsure` is not a refusal: an answer with no state (a gateway's page, a
 * connection that went) leaves nobody able to say whether it was done.
 * `refused` is every refusal this screen has no sentence for, among them the
 * ones its own controls cannot ask for (a seat that is neither chair nor
 * member, a status that is not one). The database's own sentence and its
 * hint are never printed.
 */
export type PanelDeskRefusal =
  | 'notAllowed' | 'signedOut' | 'name' | 'quorum' | 'gone' | 'dissolved' | 'alreadySeated'
  | 'reason' | 'notSeated' | 'belowQuorum' | 'notEnough' | 'openCases' | 'notConvened'
  | 'published' | 'caseOpen' | 'decided' | 'summary' | 'quorumNotMet' | 'contradicts'
  | 'refused' | 'unsure';

/** The database's name for a refusal, and this screen's. The longer names come first where one begins another. */
const PANEL_DESK_REFUSALS: readonly (readonly [string, PanelDeskRefusal])[] = [
  ['panel:not_allowed', 'notAllowed'],
  ['panel:not_signed_in', 'signedOut'],
  ['panel:name_required', 'name'],
  ['panel:quorum_invalid', 'quorum'],
  ['panel:quorum_not_met', 'quorumNotMet'],
  ['panel:subject_not_found', 'gone'],
  ['panel:reviewer_not_found', 'gone'],
  ['panel:version_not_found', 'gone'],
  ['panel:not_found', 'gone'],
  ['panel:dissolved', 'dissolved'],
  ['panel:already_a_member', 'alreadySeated'],
  ['panel:reason_required', 'reason'],
  ['panel:not_a_member', 'notSeated'],
  ['panel:below_quorum', 'belowQuorum'],
  ['panel:not_enough_members', 'notEnough'],
  ['panel:open_cases', 'openCases'],
  ['panel:not_convened', 'notConvened'],
  ['panel:already_published', 'published'],
  ['panel:case_open', 'caseOpen'],
  ['panel:already_decided', 'decided'],
  ['panel:summary_required', 'summary'],
  ['panel:outcome_contradicts_votes', 'contradicts'],
];

export function panelDeskRefusalOf(error: { message?: string | null; code?: string | null } | null | undefined): PanelDeskRefusal {
  const text = String(error?.message ?? '');
  for (const [name, refusal] of PANEL_DESK_REFUSALS) {
    // A name ends where it ends: `panel:not_found` is not the start of another.
    if (new RegExp(`${name}(?![a-z_])`, 'u').test(text)) return refusal;
  }
  const state = String(error?.code ?? '');
  // The session ran out between the page and the button.
  if (state === 'PGRST301' || state === 'PGRST303') return 'signedOut';
  if (state === '' || state.startsWith('08')) return 'unsure';
  return 'refused';
}

/** The key of each refusal's sentence. */
export const PANEL_DESK_REFUSAL_KEY = {
  notAllowed: 'pcon.eNotAllowed',
  signedOut: 'pcon.eSignedOut',
  name: 'pcon.eName',
  quorum: 'pcon.eQuorum',
  gone: 'pcon.eGone',
  dissolved: 'pcon.eDissolved',
  alreadySeated: 'pcon.eAlreadySeated',
  reason: 'pcon.eReason',
  notSeated: 'pcon.eNotSeated',
  belowQuorum: 'pcon.eBelowQuorum',
  notEnough: 'pcon.eNotEnough',
  openCases: 'pcon.eOpenCases',
  notConvened: 'pcon.eNotConvened',
  published: 'pcon.ePublished',
  caseOpen: 'pcon.eCaseOpen',
  decided: 'pcon.eDecided',
  summary: 'pcon.eSummary',
  quorumNotMet: 'pcon.eQuorumNotMet',
  contradicts: 'pcon.eContradicts',
  refused: 'pcon.eRefused',
  unsure: 'pcon.eUnsure',
} as const satisfies Record<PanelDeskRefusal, string>;

/** A panel's state on the staff screen; anything unknown reads as the cautious one. */
const PANEL_DESK_STATUS_KEY = { active: 'pcon.sConvened', inactive: 'pcon.sNotConvened', dissolved: 'pcon.sDissolved' } as const;
export function panelDeskStatusKey(status: string | null | undefined): (typeof PANEL_DESK_STATUS_KEY)[keyof typeof PANEL_DESK_STATUS_KEY] {
  const value = String(status ?? '');
  return Object.hasOwn(PANEL_DESK_STATUS_KEY, value) ? PANEL_DESK_STATUS_KEY[value as keyof typeof PANEL_DESK_STATUS_KEY] : 'pcon.sNotConvened';
}
export function panelDeskSeatKey(role: string | null | undefined): 'pcon.rChair' | 'pcon.rMember' {
  return String(role ?? '') === 'chair' ? 'pcon.rChair' : 'pcon.rMember';
}
/** How a member who no longer has a seat left; `null` for one who has it, and for a word this screen does not know. */
export function panelLeftKey(status: string | null | undefined): 'pcon.mSteppedDown' | 'pcon.mRemoved' | null {
  const value = String(status ?? '');
  return value === 'stepped_down' ? 'pcon.mSteppedDown' : value === 'removed' ? 'pcon.mRemoved' : null;
}
/** The state of a course's version; `null` for one this screen has no word for. */
const PANEL_VERSION_KEY = {
  draft: 'pcon.vDraft',
  submitted: 'pcon.vSubmitted',
  approved: 'pcon.vApproved',
  published: 'pcon.vPublished',
  retired: 'pcon.vRetired',
  rejected: 'pcon.vRejected',
} as const;
export function panelVersionKey(status: string | null | undefined): (typeof PANEL_VERSION_KEY)[keyof typeof PANEL_VERSION_KEY] | null {
  const value = String(status ?? '');
  return Object.hasOwn(PANEL_VERSION_KEY, value) ? PANEL_VERSION_KEY[value as keyof typeof PANEL_VERSION_KEY] : null;
}
/**
 * Whether a case still waits for a decision. `deliberating` is a state the
 * table allows and nothing sets; if a row ever holds it, the case waits.
 */
export function panelCaseWaits(status: string | null | undefined): boolean {
  const value = String(status ?? '');
  return value === 'open' || value === 'deliberating';
}
/** The state of a case; `null` for one this screen has no word for. */
export function panelCaseKey(status: string | null | undefined): 'pcon.csOpen' | 'pcon.csApproved' | 'pcon.csRejected' | 'pcon.csWithdrawn' | null {
  const value = String(status ?? '');
  if (panelCaseWaits(value)) return 'pcon.csOpen';
  return value === 'approved' ? 'pcon.csApproved' : value === 'rejected' ? 'pcon.csRejected' : value === 'withdrawn' ? 'pcon.csWithdrawn' : null;
}

export type PanelDeskOutcome = 'approved' | 'rejected' | 'withdrawn';

/** Every sentence the staff screen's controls say, handed over by the page, numbers already written. */
export type PanelDeskWords = {
  working: string;
  cancel: string;
  /** "Reason, kept with the record": above the reason for a removal and for dissolving. */
  why: string;

  oTitle: string;
  oBody: string;
  oName: string;
  oWhat: string;
  oSubject: string;
  oEvery: string;
  oQuorum: string;
  oDo: string;
  oDone: string;

  seatLabel: string;
  seatChoose: string;
  seatAs: string;
  seats: { member: string; chair: string };
  seatDo: string;
  seatDone: string;
  seatNobody: string;

  rmOpen: string;
  rmHow: string;
  left: { stepped_down: string; removed: string };
  rmDone: string;

  convene: string;
  conveneDone: string;
  adjourn: string;
  adjournDone: string;
  dissolve: string;
  dissolveWarn: string;
  dissolveDone: string;

  dOpen: string;
  dLabel: string;
  outcomes: Record<PanelDeskOutcome, string>;
  dSummary: string;
  dDone: string;

  ocLabel: string;
  ocChoose: string;
  ocDo: string;
  ocDone: string;

  refusals: Record<PanelDeskRefusal, string>;
};
