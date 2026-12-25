import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  mandateEnrollmentWriteConfirmed,
  parseSubscriptionRenewalOffer,
  sameRenewalOffer,
  subscriptionMandateReturnOrigin,
  subscriptionMandateReturnUrl,
} from './subscription-mandate.ts';
import {
  classifyRenewalAttemptOperationDetail,
  parseRenewalAttemptOperationDetail,
  parseRenewalAttemptOperationPage,
  parseRenewalReviewRequest,
} from './subscription-renewal-operations.ts';
import {
  mandateConsentWithdrawalConfirmed,
  parseMandateRevocationFollowup,
  parseMandateRevocationFollowupPage,
  parseMandateRevocationReviewRequest,
} from './subscription-mandate-revocations.ts';

const ATTEMPT_ID = '11111111-1111-4111-8111-111111111111';
const SUBSCRIPTION_ID = '22222222-2222-4222-8222-222222222222';
const CASE_ID = '33333333-3333-4333-8333-333333333333';
const ACTOR_ID = '44444444-4444-4444-8444-444444444444';
const CREATED_AT = '2026-10-15T12:00:00.000Z';

const review = {
  caseId: CASE_ID,
  status: 'in_review',
  reasonCode: 'status_unknown',
  privateNote: 'Provider query is pending; do not retry.',
  openedAt: CREATED_AT,
  openedBy: ACTOR_ID,
  reviewedAt: CREATED_AT,
  reviewedBy: ACTOR_ID,
};

const unresolvedAttempt = {
  attemptId: ATTEMPT_ID,
  subscriptionId: SUBSCRIPTION_ID,
  planName: 'Monthly access',
  subscriptionStatus: 'active',
  currentPeriodEnd: '2026-11-15T12:00:00.000Z',
  attempt: 0,
  providerId: 'fake_recurring',
  status: 'unknown',
  amountMinor: '25000',
  currency: 'UGX',
  idempotencyKey: 'renewal-test-key-0',
  providerReference: 'provider-reference-0',
  safeErrorCode: 'status_unknown',
  claimedAt: CREATED_AT,
  lastObservedAt: CREATED_AT,
  createdAt: CREATED_AT,
  review,
};

const ROUTE = readFileSync(new URL('../app/api/admin/renewal-attempts/route.ts', import.meta.url), 'utf8');
const PAGE = readFileSync(new URL('../app/admin/renewal-attempts/page.tsx', import.meta.url), 'utf8');
const COMPONENT = readFileSync(new URL('../app/admin/renewal-attempts/renewal-attempt-operations.tsx', import.meta.url), 'utf8');
const MANDATE_ROUTE = readFileSync(new URL('../app/api/subscriptions/mandate/route.ts', import.meta.url), 'utf8');
const MANDATE_UI = readFileSync(new URL('../app/subscriptions/mandate-authorization.tsx', import.meta.url), 'utf8');
const MANDATE_REVOCATION_ROUTE = readFileSync(new URL('../app/api/admin/mandate-revocations/route.ts', import.meta.url), 'utf8');
const MANDATE_REVOCATION_PAGE = readFileSync(new URL('../app/admin/renewal-attempts/page.tsx', import.meta.url), 'utf8');
const MANDATE_REVOCATION_UI = readFileSync(new URL('../app/admin/renewal-attempts/mandate-revocation-operations.tsx', import.meta.url), 'utf8');
const REVOCATION_MIGRATION = readFileSync(new URL('../../../supabase/migrations/20261281198000_subscription_mandate_revocation_followup.sql', import.meta.url), 'utf8');

test('payer mandate offers and enrollment replies fail closed on changed or incomplete consent state', () => {
  const offerInput = {
    kind: 'offer',
    subscriptionId: SUBSCRIPTION_ID,
    amountMinor: '25000',
    currency: 'UGX',
    interval: 'month',
    firstAttemptAt: '2026-11-15T12:00:00.000Z',
  };
  const offer = parseSubscriptionRenewalOffer(offerInput);
  assert.equal(offer?.kind, 'offer');
  assert.equal(sameRenewalOffer(offer, parseSubscriptionRenewalOffer({ ...offerInput, amountMinor: '25001' })), false);
  assert.equal(parseSubscriptionRenewalOffer({ ...offerInput, amountMinor: '0' }), null);
  assert.equal(parseSubscriptionRenewalOffer({
    kind: 'enrollment_in_progress', enrollmentId: ATTEMPT_ID, status: 'pending',
  })?.kind, 'enrollment_in_progress');
  assert.equal(parseSubscriptionRenewalOffer({
    kind: 'enrollment_in_progress', enrollmentId: 'not-a-uuid', status: 'pending',
  }), null);
  assert.deepEqual(parseSubscriptionRenewalOffer({ kind: 'unavailable', reason: 'revocation_pending' }), {
    kind: 'unavailable', reason: 'revocation_pending',
  });
  assert.equal(parseSubscriptionRenewalOffer({ kind: 'unavailable', reason: 'arbitrary' }), null);
  assert.equal(mandateEnrollmentWriteConfirmed('enroll', { ok: true, status: 'unknown' }), true);
  assert.equal(mandateEnrollmentWriteConfirmed('enroll', { ok: true, status: 'failed' }), false);
  assert.equal(mandateEnrollmentWriteConfirmed('refresh', { ok: true, status: 'failed' }), true);
  assert.equal(mandateEnrollmentWriteConfirmed('enroll', { ok: true, status: 'authorized' }), true);
  assert.equal(mandateEnrollmentWriteConfirmed('enroll', { ok: false, status: 'authorized' }), false);

  assert.match(MANDATE_ROUTE, /consentAccepted !== true/u);
  assert.match(MANDATE_ROUTE, /terms_changed/u);
  assert.match(MANDATE_UI, /stored recurring-payment permission is separate from permission for renewal phone prompts/u);
  assert.match(MANDATE_UI, /checked=\{accepted\}/u);
  assert.match(MANDATE_UI, /disabled=\{busy \|\| !accepted\}/u);
  assert.match(MANDATE_UI, /data-renewal-mandate="in-progress-unavailable"/u);
  assert.match(MANDATE_UI, /Do not start another setup/u);
  assert.match(MANDATE_UI, /cannot confirm whether provider-side authority exists or was revoked/u);
  assert.match(MANDATE_UI, /data-renewal-mandate="revocation-pending"/u);
  assert.match(MANDATE_UI, /Do not start another\s+setup; the private follow-up remains open/u);
  assert.match(MANDATE_UI, /No new payment authority was created here/u);
  assert.match(MANDATE_UI, /useState<string \| null>\(\s*offer\?\.kind === 'enrollment_in_progress' \? offer\.enrollmentId/u);
  assert.match(MANDATE_UI, /useState<string \| null>\(\s*offer\?\.kind === 'enrollment_in_progress' \? offer\.status/u);
  assert.match(MANDATE_ROUTE, /return !error && data === 'updated'/u,
    'a competing terminal state must not confirm a different enrollment write');
  assert.doesNotMatch(MANDATE_ROUTE, /data === 'already_terminal'/u);
  assert.doesNotMatch(MANDATE_ROUTE, /new URL\('\/subscriptions', request\.url\)/u,
    'provider return URLs must not inherit the incoming Host');
  assert.match(MANDATE_ROUTE, /subscriptionMandateReturnUrl/u);
  assert.match(MANDATE_ROUTE, /idempotencyKey: session\.enrollmentId/u,
    'provider setup receives the durable enrollment-session ID as its idempotency key');
  assert.match(MANDATE_ROUTE, /provider\.fetchMandateEnrollment\(\{\s*idempotencyKey: session\.enrollmentId,\s*enrollmentReference: session\.providerEnrollmentReference,/u,
    'status lookup must be possible by the durable key when the start reference was lost');
});

test('the mandate return URL uses only a configured HTTPS site origin', () => {
  assert.equal(subscriptionMandateReturnOrigin('https://platform.example/'), 'https://platform.example');
  assert.equal(subscriptionMandateReturnOrigin('http://localhost:3000'), null);
  assert.equal(subscriptionMandateReturnOrigin('https://platform.example/prefix'), null);
  assert.equal(subscriptionMandateReturnUrl('https://platform.example', ATTEMPT_ID, SUBSCRIPTION_ID),
    `https://platform.example/subscriptions?renewalEnrollmentId=${ATTEMPT_ID}&renewalSubscriptionId=${SUBSCRIPTION_ID}`);
  assert.equal(subscriptionMandateReturnUrl('https://platform.example', 'not-an-id', SUBSCRIPTION_ID), null);
  assert.equal(subscriptionMandateReturnUrl('http://localhost:3000', ATTEMPT_ID, SUBSCRIPTION_ID), null);
});

test('the private operations page accepts only well-formed unresolved attempt rows and matching cursors', () => {
  const parsed = parseRenewalAttemptOperationPage({
    attempts: [unresolvedAttempt],
    hasMore: true,
    nextCursor: { createdAt: CREATED_AT, attemptId: ATTEMPT_ID },
  });
  assert.ok(parsed);
  assert.equal(parsed.attempts[0]?.providerReference, 'provider-reference-0');
  assert.equal(parsed.attempts[0]?.review?.privateNote, review.privateNote);
  assert.deepEqual(parsed.nextCursor, { createdAt: CREATED_AT, attemptId: ATTEMPT_ID });

  assert.equal(parseRenewalAttemptOperationPage({
    attempts: [{ ...unresolvedAttempt, providerReference: 'bad\nreference' }],
    hasMore: false,
    nextCursor: null,
  }), null);
  assert.equal(parseRenewalAttemptOperationPage({
    attempts: [{ ...unresolvedAttempt, review: { ...review, reasonCode: 'free-form text' } }],
    hasMore: false,
    nextCursor: null,
  }), null);
  assert.equal(parseRenewalAttemptOperationPage({
    attempts: [unresolvedAttempt],
    hasMore: true,
    nextCursor: null,
  }), null);
});

test('a page cannot smuggle a terminal attempt into the unresolved queue, but stale detail parses as terminal', () => {
  assert.equal(parseRenewalAttemptOperationPage({
    attempts: [{ ...unresolvedAttempt, status: 'failed' }],
    hasMore: false,
    nextCursor: null,
  }), null);

  const terminalValue = {
    ...unresolvedAttempt,
    status: 'failed',
    attempts: [{
      attempt: 0,
      status: 'failed',
      providerId: 'fake_recurring',
      idempotencyKey: 'renewal-test-key-0',
      providerReference: 'provider-reference-0',
    }],
  };
  const terminal = parseRenewalAttemptOperationDetail(terminalValue);
  assert.ok(terminal);
  assert.equal(terminal.status, 'failed');
  assert.equal(terminal.attempts[0]?.status, 'failed');
  assert.deepEqual(classifyRenewalAttemptOperationDetail(terminalValue), { kind: 'terminal' });
  assert.deepEqual(classifyRenewalAttemptOperationDetail({
    ...unresolvedAttempt,
    attempts: [{
      attempt: 0,
      status: 'failed',
      providerId: 'fake_recurring',
      idempotencyKey: 'renewal-test-key-0',
      providerReference: 'provider-reference-0',
    }],
  }), { kind: 'unavailable' }, 'a corrupt status mismatch must not be reconciled');
  assert.deepEqual(classifyRenewalAttemptOperationDetail({
    ...unresolvedAttempt,
    attempts: [{
      attempt: 0,
      status: 'unknown',
      providerId: 'fake_recurring',
      idempotencyKey: 'different-idempotency-key',
      providerReference: 'provider-reference-0',
    }],
  }), { kind: 'unavailable' }, 'a mismatched idempotency key must not be reconciled');
  assert.equal(classifyRenewalAttemptOperationDetail({
    ...unresolvedAttempt,
    attempts: [{
      attempt: 0,
      status: 'unknown',
      providerId: 'fake_recurring',
      idempotencyKey: 'renewal-test-key-0',
      providerReference: 'provider-reference-0',
    }],
  }).kind, 'unresolved');

  const providerChangedAfterTerminalFailure = {
    ...unresolvedAttempt,
    attempt: 1,
    providerId: 'current_recurring',
    idempotencyKey: 'renewal-test-key-1',
    providerReference: 'current-provider-reference',
    attempts: [
      {
        attempt: 0,
        status: 'failed',
        providerId: 'previous_recurring',
        idempotencyKey: 'renewal-test-key-0',
        providerReference: 'previous-provider-reference',
      },
      {
        attempt: 1,
        status: 'unknown',
        providerId: 'current_recurring',
        idempotencyKey: 'renewal-test-key-1',
        providerReference: 'current-provider-reference',
      },
    ],
  };
  assert.equal(classifyRenewalAttemptOperationDetail(providerChangedAfterTerminalFailure).kind, 'unresolved',
    'historical terminal attempts may belong to a prior recurring provider');

  assert.equal(classifyRenewalAttemptOperationDetail({
    ...providerChangedAfterTerminalFailure,
    attempts: [
      ...providerChangedAfterTerminalFailure.attempts,
      {
        attempt: 2,
        status: 'succeeded',
        providerId: 'current_recurring',
        idempotencyKey: 'renewal-test-key-2',
        providerReference: 'future-provider-reference',
      },
    ],
  }).kind, 'unavailable', 'an unresolved attempt cannot have a later attempt in the same cycle');

  assert.equal(classifyRenewalAttemptOperationDetail({
    ...providerChangedAfterTerminalFailure,
    status: 'pending',
    attempts: [
      { ...providerChangedAfterTerminalFailure.attempts[0], status: 'unknown' },
      { ...providerChangedAfterTerminalFailure.attempts[1], status: 'pending' },
    ],
  }).kind, 'unavailable', 'multiple unresolved attempts must fail closed');
});

test('manual review never invents a missing or invalid rejection reason', () => {
  const base = {
    attemptId: ATTEMPT_ID,
    action: 'review',
    privateNote: '  Provider state needs follow-up.  ',
  };
  assert.equal(parseRenewalReviewRequest(base), null);
  assert.equal(parseRenewalReviewRequest({ ...base, reasonCode: 'free-form rejection' }), null);
  assert.equal(parseRenewalReviewRequest({ ...base, reasonCode: 'operator_review' })?.privateNote,
    'Provider state needs follow-up.');
  assert.equal(parseRenewalReviewRequest({ ...base, reasonCode: 'operator_review', privateNote: '  ' }), null);
  assert.equal(parseRenewalReviewRequest({ ...base, reasonCode: 'operator_review', privateNote: 'x'.repeat(1201) }), null);
});

test('private attempt operations require a finance/platform-admin session and a same-origin write', () => {
  assert.match(PAGE, /has_role/u);
  assert.match(PAGE, /finance_admin/u);
  assert.match(PAGE, /platform_admin/u);
  assert.match(PAGE, /list_subscription_renewal_attempt_operations/u);
  assert.match(ROUTE, /hasSameOrigin\(request\)/u);
  assert.match(ROUTE, /actorIsFinanceOrPlatformAdmin/u);
  assert.match(ROUTE, /record_subscription_renewal_reconcile_audit/u);
  assert.match(ROUTE, /data\.kind !== 'recorded' && data\.kind !== 'already_open'/u,
    'unexpected review RPC states must not be reported as recorded');
  assert.match(ROUTE, /detailState\.kind === 'terminal'\) return refuse\('attempt_terminal', 409\)/u);
  assert.match(COMPONENT, /Private provider reconciliation references/u);
  assert.match(COMPONENT, /Private note \(required, max 1,200 characters\)/u);
  assert.match(COMPONENT, /Reconcile by original key/u);
  assert.match(COMPONENT, /Manual review cannot mark a payment failed, settle it, restore access/u);
});

test('mandate revocation follow-up stays private, durable and unresolved until provider confirmation', () => {
  const followup = {
    id: CASE_ID,
    sourceType: 'authorization',
    subscriptionId: SUBSCRIPTION_ID,
    providerId: 'fake_recurring',
    reasonCode: 'user_opt_out',
    status: 'unknown',
    safeResultCode: 'revocation_unconfirmed',
    attemptCount: 1,
    lastAttemptedAt: CREATED_AT,
    privateNote: 'Wait for provider confirmation.',
    reviewedAt: CREATED_AT,
    createdAt: CREATED_AT,
  };
  assert.deepEqual(parseMandateRevocationFollowup(followup), followup);
  assert.deepEqual(parseMandateRevocationFollowup({ ...followup, reasonCode: 'prior_revocation_pending' }), {
    ...followup, reasonCode: 'prior_revocation_pending',
  });
  assert.equal(parseMandateRevocationFollowup({ ...followup, mandateReference: 'must-not-reach-browser' }), null);
  assert.equal(parseMandateRevocationFollowup({ ...followup, status: 'unexpected' }), null);
  assert.equal(parseMandateRevocationFollowupPage({
    followups: [followup], hasMore: false, nextCursor: null,
  })?.followups.length, 1);
  assert.equal(parseMandateRevocationFollowupPage({
    followups: [{ ...followup, status: 'revoked' }], hasMore: false, nextCursor: null,
  }), null, 'resolved cases must leave the unresolved queue');
  assert.equal(parseMandateRevocationFollowupPage({
    followups: [{ ...followup, mandateReference: 'secret' }], hasMore: false, nextCursor: null,
  }), null, 'the private provider reference must never be serialized into the page response');
  assert.equal(parseMandateRevocationReviewRequest({
    followupId: CASE_ID, privateNote: '  Provider still has not confirmed.  ',
  })?.privateNote, 'Provider still has not confirmed.');
  assert.equal(parseMandateRevocationReviewRequest({ followupId: CASE_ID, privateNote: '  ' }), null);
  assert.equal(mandateConsentWithdrawalConfirmed({
    ok: true, status: 'withdrawn', providerFollowup: 'queued',
  }), true);
  assert.equal(mandateConsentWithdrawalConfirmed({
    ok: true, status: 'already_withdrawn', providerFollowup: 'may_be_pending',
  }), true);
  assert.equal(mandateConsentWithdrawalConfirmed({
    ok: true, status: 'withdrawn', providerFollowup: 'none',
  }), false, 'the stale no-follow-up result is not part of the route contract');
  assert.equal(mandateConsentWithdrawalConfirmed({
    ok: true, status: 'withdrawn', providerFollowup: 'may_be_pending',
  }), false, 'the withdrawal and follow-up fields must be the exact route pair');
  assert.equal(mandateEnrollmentWriteConfirmed('revoke', {
    ok: true, status: 'withdrawn', providerFollowup: 'queued',
  }), true);
  assert.equal(mandateEnrollmentWriteConfirmed('revoke', {
    ok: true, status: 'already_withdrawn', providerFollowup: 'may_be_pending',
  }), true);
  assert.equal(mandateEnrollmentWriteConfirmed('revoke', {
    ok: true, status: 'withdrawn', providerFollowup: 'may_be_pending',
  }), false, 'the withdrawal and follow-up fields must be the exact route pair');
  assert.equal(mandateEnrollmentWriteConfirmed('revoke', {
    ok: true, status: 'withdrawn', providerFollowup: 'revoked',
  }), false, 'local opt-out is not proof of provider-side revocation');

  assert.match(MANDATE_ROUTE, /revoke_subscription_renewal_mandate/u);
  assert.match(MANDATE_ROUTE, /enqueue_subscription_renewal_mandate_revocation/u);
  assert.ok(MANDATE_ROUTE.indexOf('enqueue_subscription_renewal_mandate_revocation')
    < MANDATE_ROUTE.indexOf('provider.revokeMandate'), 'persist follow-up before attempting provider cleanup');
  assert.match(REVOCATION_MIGRATION, /after update of mandate_reference/u);
  assert.match(REVOCATION_MIGRATION, /subscription_renewal_mandate_revocation_followups/u);
  assert.match(REVOCATION_MIGRATION, /status = p_status/u);
  assert.match(MANDATE_REVOCATION_ROUTE, /hasSameOrigin\(request\)/u);
  assert.match(MANDATE_REVOCATION_ROUTE, /actorIsFinanceOrPlatformAdmin/u);
  assert.match(MANDATE_REVOCATION_ROUTE, /claim_subscription_renewal_mandate_revocation/u);
  assert.match(MANDATE_REVOCATION_ROUTE, /record_subscription_renewal_mandate_revocation_result/u);
  assert.match(MANDATE_REVOCATION_PAGE, /list_subscription_renewal_mandate_revocation_followups/u);
  assert.match(MANDATE_REVOCATION_PAGE, /MandateRevocationOperations/u);
  assert.match(MANDATE_REVOCATION_UI, /Record private review/u);
  assert.match(MANDATE_REVOCATION_PAGE, /manual review cannot mark a provider mandate revoked/iu);
  assert.doesNotMatch(MANDATE_REVOCATION_UI, /mandateReference/u);
});
