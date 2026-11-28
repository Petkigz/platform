import { cookies, headers } from 'next/headers';

import { LOCALE_COOKIE, chooseLocale, formatDateTime, formatDay, formatNumber, languageShownFor } from '@/lib/i18n';
import type { LocaleCode, translator } from '@/lib/i18n';
import { DISPLAY_NAME_MAX, DISPLAY_NAME_MIN, KEY_NAME_MAX, KEY_NAME_MIN } from '@/lib/institution-admin';
import { BATCH_MAX, BATCH_MIN } from '@/lib/seat-desk';
import type { SeatOrder } from '@/lib/seats';
import type { ClaimWords } from './claim/claim-form';
import type { AdminWords } from './institution-console';
import type { MembershipWords } from './join-button';
import type { SeatWords } from './seats/seats-desk';

/** The language the institution pages are written in for this reader, and whether that is the one they chose. */
export async function readerLanguage() {
  const jar = await cookies();
  const hdrs = await headers();
  const { code: locale } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  return { locale, shown: languageShownFor(locale, 'inst') };
}

/** What a read answers when the request itself could not be made. */
export const READ_FAILED = { data: null, error: { message: 'the request could not be made' } };

/**
 * What the two buttons say, in the page's language.
 *
 * Handed over as words because the buttons run in the browser and the
 * catalogue for this page stays on the server. Every name the route can
 * answer with has a sentence here, so no reply is ever shown as it arrived.
 */
export function membershipWords(t: ReturnType<typeof translator>, label: string): MembershipWords {
  return {
    label,
    working: t('auth.working'),
    unreachable: t('auth.offline'),
    reasons: {
      not_signed_in: t('inst.whySignedOut'),
      already_joined: t('inst.whyAlready'),
      no_verified_domain: t('inst.whyNoMatch'),
      not_a_member: t('inst.whyNotMember'),
      last_admin: t('inst.whyLastAdmin'),
      refused: t('inst.failed'),
      unconfirmed: t('inst.unsure'),
    },
  };
}

/**
 * What the form a school's code is typed into says, in the page's language.
 *
 * Every name `/api/institution/claim` can answer with has a sentence here.
 */
export function claimWords(t: ReturnType<typeof translator>): ClaimWords {
  return {
    codeLabel: t('inst.claimCodeLabel'),
    codeHelp: t('inst.claimCodeHelp'),
    who: t('inst.claimWho'),
    whoNote: t('inst.claimWhoNote'),
    choose: t('buy.choose'),
    me: t('inst.claimMe'),
    child: t('buy.learnerChild'),
    forMe: t('inst.claimForMe'),
    submit: t('inst.claimDo'),
    working: t('auth.working'),
    done: t('inst.claimDone'),
    doneNoTitle: t('inst.claimDoneNoTitle'),
    doneWhere: t('inst.claimDoneWhere'),
    learning: t('nav.learn'),
    another: t('inst.claimAnother'),
    reasons: {
      not_signed_in: t('inst.whySignedOut'),
      bad_code: t('inst.whyBadCode'),
      code_unknown: t('inst.whyCodeUnknown'),
      code_used: t('inst.whyCodeUsed'),
      code_voided: t('inst.whyCodeVoided'),
      course_unavailable: t('inst.whyCourseGone'),
      not_your_learner: t('inst.whyNotYourLearner'),
      already_enrolled: t('inst.whyAlreadyEnrolled'),
      seats_closed: t('inst.whySeatsClosed'),
      refused: t('inst.failed'),
      unconfirmed: t('inst.claimUnsure'),
    },
  };
}

/**
 * What the three cards an administrator fills in say, in the language those
 * cards are written in.
 *
 * Every name `/api/institution` can answer one of the four writes with has a
 * sentence here. The numbers in two of them are the table's own limits, in
 * the reader's digits. The names that are the same in every language (a
 * scheme, an example domain, the address a key is used at) are left as gaps
 * for the cards to fill with markup that reads left to right.
 *
 * `keys` is every key's id and when it was last used: the moment is written
 * here, in UTC, because the server knows the reader's language and not their
 * clock, and a moment written twice in two zones is two different times.
 */
export function adminWords(
  t: ReturnType<typeof translator>,
  code: LocaleCode,
  keys: readonly { id: string; lastUsedAt: string | null }[],
): AdminWords {
  const used: Record<string, string> = {};
  for (const key of keys) {
    const when = key.lastUsedAt ? formatDateTime(code, key.lastUsedAt, 'UTC') : '';
    if (when) used[key.id] = t('iadm.kLastUsed', { when });
  }
  const n = (value: number) => formatNumber(code, value);
  return {
    bTitle: t('iadm.bTitle'),
    bBody: t('iadm.bBody'),
    bLogoAlt: t('iadm.bLogoAlt'),
    bName: t('iadm.bName'),
    bTagline: t('iadm.bTagline'),
    bTaglineExample: t('iadm.bTaglineExample'),
    bTone: t('iadm.bTone'),
    tones: {
      green: t('iadm.toneGreen'),
      teal: t('iadm.toneTeal'),
      olive: t('iadm.toneOlive'),
      plum: t('iadm.tonePlum'),
      slate: t('iadm.toneSlate'),
    },
    bLogo: t('iadm.bLogo'),
    bLogoHelp: t('iadm.bLogoHelp'),
    save: t('iadm.save'),
    saving: t('iadm.saving'),
    saved: t('iadm.saved'),

    dTitle: t('iadm.dTitle'),
    dBody: t('iadm.dBody'),
    dLabel: t('iadm.dLabel'),
    dClaim: t('iadm.dClaim'),
    dClaiming: t('iadm.dClaiming'),
    dClaimed: t('iadm.dClaimed'),
    dNone: t('iadm.dNone'),
    statuses: {
      claimed: t('iadm.dStClaimed'),
      verified: t('iadm.dStVerified'),
      rejected: t('iadm.dStRejected'),
      released: t('iadm.dStReleased'),
    },
    dRecord: t('iadm.dRecord'),
    dNote: t('iadm.dNote'),

    kTitle: t('iadm.kTitle'),
    kBody: t('iadm.kBody'),
    kName: t('iadm.kName'),
    kNameExample: t('iadm.kNameExample'),
    kCreate: t('iadm.kCreate'),
    kCreating: t('iadm.kCreating'),
    kCreated: t('iadm.kCreated'),
    kOnce: t('iadm.kOnce'),
    kNone: t('iadm.kNone'),
    kActive: t('iadm.kActive'),
    kRevoked: t('iadm.kRevoked'),
    used,
    kNeverUsed: t('iadm.kNeverUsed'),
    kRevokedWhy: t('iadm.kRevokedWhy'),
    kNoReason: t('iadm.kNoReason'),
    kWhy: t('iadm.kWhy'),
    kWhyExample: t('iadm.kWhyExample'),
    kRevoke: t('iadm.kRevoke'),
    kRevokedDone: t('iadm.kRevokedDone'),

    reasons: {
      not_signed_in: t('iadm.eSignedOut'),
      not_an_admin: t('iadm.eNotAdmin'),
      closed: t('iadm.eClosed'),
      name: t('iadm.eName', { min: n(DISPLAY_NAME_MIN), max: n(DISPLAY_NAME_MAX) }),
      logo: t('iadm.eLogo'),
      domain: t('iadm.eDomain'),
      domain_taken: t('iadm.eDomainTaken'),
      key_name: t('iadm.eKeyName', { min: n(KEY_NAME_MIN), max: n(KEY_NAME_MAX) }),
      reason: t('iadm.eReason'),
      key_not_found: t('iadm.eKeyGone'),
      already_revoked: t('iadm.eAlreadyRevoked'),
      refused: t('iadm.eRefused'),
      unconfirmed: t('iadm.eUnsure'),
    },
  };
}

/**
 * What the desk on `/institution/seats` says, in the language the desk is
 * written in.
 *
 * Every name `/api/institution` can answer making codes or withdrawing one
 * with has a sentence here; not knowing has one for each of the two, because
 * what to look for afterwards is different.
 *
 * Every number, the day an order was bought and the moment a code was made
 * or used are written here: the numbers in the reader's digits, the day as
 * it was stored (it has no clock), and each moment in UTC, because the
 * server knows the reader's language and not their clock, and a moment
 * written twice in two zones is two different times.
 */
export function seatWords(
  t: ReturnType<typeof translator>,
  code: LocaleCode,
  orders: readonly SeatOrder[],
): SeatWords {
  const n = (value: number) => formatNumber(code, value);
  const about: SeatWords['orders'] = {};
  const codes: SeatWords['codes'] = {};
  for (const order of orders) {
    const day = formatDay(code, order.purchasedOn);
    about[order.orderId] = {
      version: order.versionNumber === null ? null : t('seat.oVersion', { number: n(order.versionNumber) }),
      recorded: day ? t('seat.oRecorded', { day }) : null,
      bought: t('seat.tBought', { count: n(order.seats) }),
      made: t('seat.oMade', { count: n(order.issued) }),
      used: t('seat.oUsed', { count: n(order.claimed) }),
      withdrawn: t('seat.oWithdrawn', { count: n(order.voided) }),
      left: t('seat.tLeft', { count: n(order.remaining) }),
    };
    for (const one of order.codes) {
      const made = one.issuedAt ? formatDateTime(code, one.issuedAt, 'UTC') : '';
      const used = one.claimedAt ? formatDateTime(code, one.claimedAt, 'UTC') : '';
      codes[one.id] = {
        made: made ? t('seat.cMade', { when: made }) : null,
        used: used ? t('seat.cUsedOn', { when: used }) : null,
      };
    }
  }
  return {
    empty: t('seat.empty'),
    untitled: t('learn.untitled'),
    oInvoice: t('seat.oInvoice'),
    orders: about,

    iLabel: t('seat.iLabel'),
    iHelp: t('seat.iHelp', { max: n(BATCH_MAX) }),
    iDo: t('seat.iDo'),
    iDoing: t('seat.iDoing'),
    iAll: t('seat.iAll'),

    nTitle: t('seat.nTitle'),
    nOnce: t('seat.nOnce'),
    nBody: t('seat.nBody'),
    nLost: t('seat.nLost'),
    nLocked: t('seat.nLocked'),
    nCopy: t('seat.nCopy'),
    nCopied: t('seat.nCopied'),
    nCopyFailed: t('seat.nCopyFailed'),
    nPrint: t('seat.nPrint'),
    nHide: t('seat.nHide'),
    nTail: t('seat.nTail'),

    cTitle: t('seat.cTitle'),
    states: {
      unused: t('seat.cUnused'),
      used: t('seat.cUsed'),
      withdrawn: t('seat.cWithdrawn'),
      'withdrawn-used': t('seat.cWithdrawnUsed'),
    },
    codes,
    cWhy: t('seat.cWhy'),

    wOpen: t('seat.wOpen'),
    wLabel: t('seat.wLabel'),
    wUnused: t('seat.wUnused'),
    wUsed: t('seat.wUsed'),
    wKept: t('seat.wKept'),
    wDo: t('seat.wDo'),
    wCancel: t('seat.wCancel'),
    wDone: t('seat.wDone'),
    wDoneUsed: t('seat.wDoneUsed'),
    wAlready: t('seat.wAlready'),

    reasons: {
      not_signed_in: t('seat.eSignedOut'),
      not_an_admin: t('seat.eNotAdmin'),
      closed: t('seat.eClosed'),
      order_not_found: t('seat.eOrderGone'),
      code_not_found: t('seat.eCodeGone'),
      not_enough: t('seat.eNotEnough'),
      count: t('seat.eCount', { min: n(BATCH_MIN), max: n(BATCH_MAX) }),
      reason: t('seat.eReason'),
      refused: t('seat.eRefused'),
    },
    unsure: { issue: t('seat.eUnsureIssue'), withdraw: t('seat.eUnsureVoid') },
  };
}
