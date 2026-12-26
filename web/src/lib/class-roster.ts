import type { MessageKey } from './i18n/messages/en.ts';
import type { Pace } from './cohort-analytics.ts';

/**
 * The page of one class for the teacher who made it
 * (`/teach/[courseId]/cohorts/[cohortId]`): the names this page's words go
 * by. Nothing here reads anything or decides who is shown; the database
 * does that (`cohort_learner_progress`, `can_read_learner_course_progress`).
 *
 * The file a teacher downloads from the page is made elsewhere
 * (`cohort-csv.ts`) and is in English whatever the page is in; the page says
 * so beside the link.
 */

/** Why the people in a class are not on the page. */
export const ROSTER_UNSHOWN = ['off', 'notYours', 'unread'] as const;
export type RosterUnshown = (typeof ROSTER_UNSHOWN)[number];

/**
 * What an answer that is not a list is called. `status` is what
 * `mapAnalyticsError` made of the database's answer: 409 is the switch,
 * 403 is somebody who is not this class's teacher, and anything else is an
 * answer nobody could read.
 */
export function rosterUnshownOf(status: number): RosterUnshown {
  if (status === 409) return 'off';
  if (status === 403) return 'notYours';
  return 'unread';
}

export const ROSTER_UNSHOWN_KEY: Record<RosterUnshown, MessageKey> = {
  off: 'tros.off',
  notYours: 'tros.notYours',
  unread: 'tros.unread',
};

/** Where a learner stands, in the order the page lists them: who may need a word first. */
export const PACES = ['notEnrolled', 'stalled', 'notStarted', 'inProgress', 'finished'] as const satisfies readonly Pace[];

export const PACE_KEY: Record<Pace, MessageKey> = {
  notEnrolled: 'tros.pNotEnrolled',
  stalled: 'tros.pStalled',
  notStarted: 'tros.pNotStarted',
  inProgress: 'tros.pWorking',
  finished: 'tros.pFinished',
};

/** The four states of a class, in the words a learner reads for them. */
export const ROSTER_CLASS_STATUS_KEY = {
  draft: 'course.cohortStatusDraft',
  open: 'course.cohortStatusOpen',
  closed: 'course.cohortStatusClosed',
  cancelled: 'course.cohortStatusCancelled',
} as const satisfies Record<string, MessageKey>;

/**
 * A state of an enrolment that is worth saying beside a learner, in the
 * words a learner reads for it. `active` is the ordinary one and is not
 * said. A state this list does not know is not printed: the database's word
 * for it is English, and the page has no English of its own.
 */
export const ROSTER_ENROLMENT_KEY = {
  completed: 'learn.statusCompleted',
  withdrawn: 'learn.statusWithdrawn',
  suspended: 'learn.statusSuspended',
  expired: 'learn.statusExpired',
} as const satisfies Record<string, MessageKey>;

export function enrolmentKeyOf(status: string | null): MessageKey | null {
  if (!status || !Object.hasOwn(ROSTER_ENROLMENT_KEY, status)) return null;
  return ROSTER_ENROLMENT_KEY[status as keyof typeof ROSTER_ENROLMENT_KEY];
}

/**
 * How many people are in the class and not on the page: the class's own
 * count of its members against the rows the database handed over. A count
 * that could not be read claims nothing.
 */
export function rosterMissing(inClass: number | null | undefined, shown: number): number {
  if (typeof inClass !== 'number' || !Number.isFinite(inClass)) return 0;
  return Math.max(0, Math.trunc(inClass) - shown);
}

/** The two halves of a sentence around its gap, for a moment that a component draws on the reader's clock. */
export function aroundGap(sentence: string, gap: string): [string, string] | null {
  const mark = `{${gap}}`;
  const at = sentence.indexOf(mark);
  if (at === -1) return null;
  return [sentence.slice(0, at), sentence.slice(at + mark.length)];
}
