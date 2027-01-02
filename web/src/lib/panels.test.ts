import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  PANEL_DESK_REFUSAL_KEY,
  outcomeProblemOf,
  panelCaseKey,
  panelCaseWaits,
  panelDeskRefusalOf,
  panelDeskSeatKey,
  panelDeskStatusKey,
  panelLeftKey,
  panelVersionKey,
  quorumMet,
  typedLength,
  type PanelTally,
} from './panels.ts';

// What the two panel screens are told about a panel, a case and an answer.
// Until 2026-11-29 this file also made English sentences for the staff
// screen; that screen now says everything from the catalogue (`pcon.`), and
// what is tested here is which sentence, not its wording.

const tally = (approve: number, reject: number, abstain = 0): PanelTally => ({
  approve, reject, abstain, cast: approve + reject + abstain,
});

test('a quorum is met at the quorum and not one vote before', () => {
  assert.equal(quorumMet(2, 3), false);
  assert.equal(quorumMet(3, 3), true);
  assert.equal(quorumMet(4, 3), true);
  assert.equal(quorumMet(0, 1), false);
});

test('no decision is recorded below quorum, whatever the decision', () => {
  for (const outcome of ['approved', 'rejected', 'withdrawn']) {
    assert.equal(outcomeProblemOf(outcome, tally(1, 0), 3), 'quorumNotMet', outcome);
    assert.equal(outcomeProblemOf(outcome, null, 1), 'quorumNotMet', outcome);
    assert.equal(outcomeProblemOf(outcome, undefined, 1), 'quorumNotMet', outcome);
  }
  // Withdrawing contradicts nothing once the quorum is there.
  assert.equal(outcomeProblemOf('withdrawn', tally(2, 1, 0), 2), null);
  assert.equal(outcomeProblemOf('withdrawn', tally(0, 0, 2), 2), null);
});

test('a decision the votes contradict is a problem, and the quorum is looked at first', () => {
  // Approval needs at least one vote for it and more for than against.
  assert.equal(outcomeProblemOf('approved', tally(1, 2, 0), 2), 'contradicts');
  assert.equal(outcomeProblemOf('approved', tally(0, 2, 1), 2), 'contradicts');
  assert.equal(outcomeProblemOf('approved', tally(1, 1, 0), 2), 'contradicts');
  assert.equal(outcomeProblemOf('approved', tally(0, 0, 3), 2), 'contradicts');
  assert.equal(outcomeProblemOf('approved', tally(2, 1, 0), 2), null);
  // Abstentions count towards the quorum and towards neither side.
  assert.equal(outcomeProblemOf('approved', tally(1, 0, 2), 2), null);
  // Rejection needs at least one vote against and no more for than against: a tie rejects.
  assert.equal(outcomeProblemOf('rejected', tally(1, 1, 0), 2), null);
  assert.equal(outcomeProblemOf('rejected', tally(1, 2, 0), 2), null);
  assert.equal(outcomeProblemOf('rejected', tally(3, 1, 0), 2), 'contradicts');
  assert.equal(outcomeProblemOf('rejected', tally(0, 0, 3), 2), 'contradicts');
  // Below quorum it is the quorum that is said, not the contradiction.
  assert.equal(outcomeProblemOf('approved', tally(0, 1, 0), 2), 'quorumNotMet');
});

test('a refusal on the staff screen is told by the name the database gives it', () => {
  const of = (message: string | null, code: string | null = 'P0001') => panelDeskRefusalOf({ message, code });
  const named: Record<string, string> = {
    'panel:not_allowed': 'notAllowed',
    'panel:not_signed_in': 'signedOut',
    'panel:name_required': 'name',
    'panel:quorum_invalid': 'quorum',
    'panel:subject_not_found': 'gone',
    'panel:reviewer_not_found': 'gone',
    'panel:version_not_found': 'gone',
    'panel:not_found': 'gone',
    'panel:dissolved': 'dissolved',
    'panel:already_a_member': 'alreadySeated',
    'panel:reason_required': 'reason',
    'panel:not_a_member': 'notSeated',
    'panel:below_quorum': 'belowQuorum',
    'panel:not_enough_members': 'notEnough',
    'panel:open_cases': 'openCases',
    'panel:not_convened': 'notConvened',
    'panel:already_published': 'published',
    'panel:case_open': 'caseOpen',
    'panel:already_decided': 'decided',
    'panel:summary_required': 'summary',
    'panel:quorum_not_met': 'quorumNotMet',
    'panel:outcome_contradicts_votes': 'contradicts',
  };
  for (const [name, refusal] of Object.entries(named)) {
    assert.equal(of(name), refusal, name);
    // A named refusal wins whatever the state says, and wherever in the answer the name stands.
    assert.equal(of(`ERROR: ${name} (SQLSTATE 23514)`, null), refusal, name);
  }
  // The database refused, for a reason this screen has no sentence for: the
  // ones its own controls cannot ask for, and anything that is not a name.
  for (const name of ['panel:role_invalid', 'panel:status_invalid', 'panel:outcome_invalid', 'panel:appointment_required', 'panel:reviewer_not_active']) {
    assert.equal(of(name, '23514'), 'refused', name);
  }
  assert.equal(of('permission denied for table scholarly_panels', '42501'), 'refused');
  assert.equal(of('canceling statement due to statement timeout', '57014'), 'refused');
  // A name that only begins like one this screen knows is not that one.
  assert.equal(of('panel:not_found_anywhere', '23514'), 'refused');
  assert.equal(of('panel:dissolved_already', '23514'), 'refused');
  // The session ran out between the page and the button.
  assert.equal(of('JWT expired', 'PGRST301'), 'signedOut');
  assert.equal(of('JWT claims invalid', 'PGRST303'), 'signedOut');
  // Nobody knows: a gateway's page, a connection that went, nothing at all.
  assert.equal(of('<html>502 Bad Gateway</html>', null), 'unsure');
  assert.equal(of('TypeError: Failed to fetch', ''), 'unsure');
  assert.equal(of('connection failure', '08006'), 'unsure');
  assert.equal(panelDeskRefusalOf(null), 'unsure');
  assert.equal(panelDeskRefusalOf({}), 'unsure');
  // Every name has a sentence, and no two names share one.
  const keys = Object.values(PANEL_DESK_REFUSAL_KEY);
  assert.equal(keys.length, 21);
  assert.equal(new Set(keys).size, 21);
  for (const refusal of new Set(Object.values(named))) assert.ok(Object.hasOwn(PANEL_DESK_REFUSAL_KEY, refusal), refusal);
});

test('a word the database sends that the staff screen does not know is not printed', () => {
  assert.equal(panelDeskStatusKey('active'), 'pcon.sConvened');
  assert.equal(panelDeskStatusKey('inactive'), 'pcon.sNotConvened');
  assert.equal(panelDeskStatusKey('dissolved'), 'pcon.sDissolved');
  // Anything unknown reads as the cautious one.
  assert.equal(panelDeskStatusKey('something_new'), 'pcon.sNotConvened');
  assert.equal(panelDeskStatusKey(null), 'pcon.sNotConvened');
  assert.equal(panelDeskSeatKey('chair'), 'pcon.rChair');
  assert.equal(panelDeskSeatKey('member'), 'pcon.rMember');
  assert.equal(panelDeskSeatKey(undefined), 'pcon.rMember');
  assert.equal(panelLeftKey('stepped_down'), 'pcon.mSteppedDown');
  assert.equal(panelLeftKey('removed'), 'pcon.mRemoved');
  assert.equal(panelLeftKey('active'), null);
  assert.equal(panelLeftKey('something_new'), null);
  for (const [state, key] of [
    ['draft', 'pcon.vDraft'], ['submitted', 'pcon.vSubmitted'], ['approved', 'pcon.vApproved'],
    ['published', 'pcon.vPublished'], ['retired', 'pcon.vRetired'], ['rejected', 'pcon.vRejected'],
  ] as const) assert.equal(panelVersionKey(state), key);
  assert.equal(panelVersionKey('something_new'), null);
  assert.equal(panelVersionKey(null), null);
  // `toString` is a word every object knows; it is not a state.
  assert.equal(panelVersionKey('toString'), null);
  assert.equal(panelDeskStatusKey('constructor'), 'pcon.sNotConvened');
});

test('a case waits until it is decided, and a state nothing sets still waits', () => {
  assert.equal(panelCaseWaits('open'), true);
  assert.equal(panelCaseWaits('deliberating'), true);
  for (const state of ['approved', 'rejected', 'withdrawn', 'something_new', '', null]) assert.equal(panelCaseWaits(state), false, String(state));
  assert.equal(panelCaseKey('open'), 'pcon.csOpen');
  assert.equal(panelCaseKey('deliberating'), 'pcon.csOpen');
  assert.equal(panelCaseKey('approved'), 'pcon.csApproved');
  assert.equal(panelCaseKey('rejected'), 'pcon.csRejected');
  assert.equal(panelCaseKey('withdrawn'), 'pcon.csWithdrawn');
  assert.equal(panelCaseKey('something_new'), null);
});

test('what was typed is counted as the database counts it', () => {
  assert.equal(typedLength('  ab  '), 2);
  assert.equal(typedLength(''), 0);
  assert.equal(typedLength(null), 0);
  assert.equal(typedLength('فقه'), 3);
  // A letter outside the first plane is one letter, not two.
  assert.equal(typedLength('𐎀𐎁𐎂'), 3);
});
