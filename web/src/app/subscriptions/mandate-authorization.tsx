'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { formatMinor } from '@/lib/money';
import {
  mandateEnrollmentWriteConfirmed,
  type MandateEnrollmentAction,
  type SubscriptionRenewalOffer,
} from '@/lib/subscription-mandate';

type Reply = {
  ok?: unknown;
  code?: unknown;
  status?: unknown;
  enrollmentId?: unknown;
  actionUrl?: unknown;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

function dateLabel(value: string): string {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(value)) + ' UTC';
}

function intervalLabel(interval: 'week' | 'month' | 'quarter' | 'year'): string {
  return { week: 'week', month: 'month', quarter: 'three months', year: 'year' }[interval];
}

/**
 * Payer-visible recurring-payment authority. This is deliberately separate
 * from the account's phone-prompt consent. A checkbox is rendered only when a
 * trusted recurring adapter is actually configured and an exact server price
 * snapshot is available; it is never checked by default.
 */
export function MandateAuthorization({
  subscriptionId,
  renewalEligible,
  offer,
  providerId,
  returnEnrollmentId = null,
  returnSubscriptionId = null,
}: {
  subscriptionId: string;
  renewalEligible: boolean;
  offer: SubscriptionRenewalOffer;
  providerId: string | null;
  returnEnrollmentId?: string | null;
  returnSubscriptionId?: string | null;
}) {
  const router = useRouter();
  const providerReady = providerId !== null;
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [enrollmentId, setEnrollmentId] = useState<string | null>(
    offer?.kind === 'enrollment_in_progress' ? offer.enrollmentId : null,
  );
  const [status, setStatus] = useState<string | null>(
    offer?.kind === 'enrollment_in_progress' ? offer.status : null,
  );
  const [actionUrl, setActionUrl] = useState<string | null>(null);
  const [revocationMessage, setRevocationMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const refreshedEnrollment = useRef<string | null>(null);
  const isReturnedEnrollment = returnEnrollmentId !== null
    && UUID.test(returnEnrollmentId)
    && returnSubscriptionId === subscriptionId;

  async function send(action: MandateEnrollmentAction, id?: string) {
    if (busy) return;
    setBusy(true);
    if (action === 'enroll') setAccepted(false);
    setError(null);
    setActionUrl(null);
    const body = action === 'enroll' && offer?.kind === 'offer'
      ? {
          action,
          consentAccepted: accepted,
          subscriptionId,
          amountMinor: offer.amountMinor,
          currency: offer.currency,
          interval: offer.interval,
          firstAttemptAt: offer.firstAttemptAt,
        }
      : action === 'revoke'
        ? { action, subscriptionId }
        : { action, enrollmentId: id, subscriptionId };
    try {
      const response = await fetch('/api/subscriptions/mandate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify(body),
      });
      const result = await response.json().catch(() => null) as Reply | null;
      if (!result || !response.ok || !mandateEnrollmentWriteConfirmed(action, result)) {
        const message = result?.code === 'provider_unavailable'
          ? action === 'refresh'
            ? 'The provider is unavailable, so setup status could not be confirmed. Do not start another setup; contact support.'
            : 'Automatic renewal setup is unavailable. No new payment authority was created.'
          : result?.code === 'terms_changed'
            ? 'The renewal terms changed. Review the updated price and date before deciding.'
            : result?.code === 'not_available'
              ? 'Only the billing account’s payment-method manager can authorize renewals.'
              : action === 'revoke'
                ? 'We could not confirm withdrawal. Check the subscription status or contact support before trying again.'
                : 'We could not confirm the enrollment status. Do not start another setup; check again or contact support.';
        if (action === 'revoke') setRevocationMessage({ text: message, error: true });
        else setError(message);
        return;
      }
      if (action === 'revoke') {
        setAccepted(false);
        setRevocationMessage({
          text: result.status === 'withdrawn'
            ? 'Renewal consent is withdrawn in this app. Provider-side revocation is queued for private follow-up and is not yet confirmed.'
            : 'Renewal consent was already withdrawn in this app. Any provider-side revocation may still be pending; contact support to verify it.',
          error: false,
        });
        router.refresh();
        return;
      }
      if (typeof result.enrollmentId === 'string' && UUID.test(result.enrollmentId)) {
        setEnrollmentId(result.enrollmentId);
      }
      if (typeof result.actionUrl === 'string') setActionUrl(result.actionUrl);
      setStatus(typeof result.status === 'string' ? result.status : null);
      if (result.status === 'authorized' || result.status === 'already_authorized') {
        setAccepted(false);
        router.refresh();
      }
    } catch {
      // A dropped reply is ambiguous. Enrollment is reconciled by its durable
      // session key; a dropped opt-out reply must be checked before repeating.
      if (action === 'revoke') {
        setRevocationMessage({
          text: 'We could not confirm withdrawal. Check the subscription status or contact support before trying again.',
          error: true,
        });
      } else {
        setError('We could not confirm the enrollment status. Do not start another setup; check again or contact support.');
      }
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!providerReady || !isReturnedEnrollment || busy
        || refreshedEnrollment.current === returnEnrollmentId) return;
    refreshedEnrollment.current = returnEnrollmentId;
    setEnrollmentId(returnEnrollmentId);
    void send('refresh', returnEnrollmentId);
    // The redirect includes the session and subscription ids. Further status
    // checks use the explicit button below rather than polling the provider.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerReady, isReturnedEnrollment, returnEnrollmentId, subscriptionId, busy]);

  if (renewalEligible || offer?.kind === 'already_authorized') {
    return (
      <section className="card" lang="en" dir="ltr" data-renewal-mandate="active">
        <h3>Renewal authorization is recorded</h3>
        <p className="muted">
          This stored recurring-payment permission is separate from permission for renewal phone prompts.
          Cancelling the subscription stops future attempts and keeps cancellation in force.
        </p>
        {!providerReady && (
          <p className="notice" role="status">
            No recurring provider is configured, so this page cannot check or revoke provider-side authority.
            Contact support if you need to verify its status.
          </p>
        )}
        {offer?.kind === 'already_authorized' && (
          <>
            <p className="muted">
              Withdrawing consent stops future renewal attempts in this app and queues private provider-side follow-up.
              It does not confirm that an external mandate has been revoked.
            </p>
            <button
              className="btn danger"
              type="button"
              disabled={busy}
              onClick={() => void send('revoke')}
            >
              {busy ? 'Withdrawing…' : 'Withdraw renewal authorization'}
            </button>
          </>
        )}
        {revocationMessage && (
          <p className={`notice ${revocationMessage.error ? 'error' : ''}`} role={revocationMessage.error ? 'alert' : 'status'}>
            {revocationMessage.text}
          </p>
        )}
      </section>
    );
  }

  if (offer?.kind === 'unavailable' && offer.reason === 'revocation_pending') {
    return (
      <section className="card" lang="en" dir="ltr" data-renewal-mandate="revocation-pending">
        <h3>Provider-side mandate revocation is unresolved</h3>
        <p className="notice" role="status">
          A previous local withdrawal is recorded, but external revocation is not confirmed. Do not start another
          setup; the private follow-up remains open until provider confirmation. Contact support if you need a status update.
        </p>
      </section>
    );
  }

  if (!providerReady && offer?.kind === 'enrollment_in_progress') {
    return (
      <section className="card" lang="en" dir="ltr" data-renewal-mandate="in-progress-unavailable">
        <h3>Renewal authorization setup is unresolved</h3>
        <p className="notice" role="alert">
          An enrollment session is still open, but no recurring provider is configured to check it. Do not start
          another setup. The site cannot confirm whether provider-side authority exists or was revoked; contact
          support for follow-up.
        </p>
      </section>
    );
  }

  if (!providerReady) {
    return (
      <section className="card" lang="en" dir="ltr" data-renewal-mandate="unavailable">
        <h3>Automatic renewal setup is unavailable</h3>
        <p className="muted">
          No recurring-payment provider is configured, so this page cannot start or verify provider-side authority.
          No new payment authority was created here. Phone-prompt consent is a separate choice and does not authorize
          a payment.
        </p>
        {revocationMessage && (
          <p className={`notice ${revocationMessage.error ? 'error' : ''}`} role={revocationMessage.error ? 'alert' : 'status'}>
            {revocationMessage.text}
          </p>
        )}
      </section>
    );
  }

  if (offer === null || offer.kind === 'unavailable') {
    return (
      <section className="card" lang="en" dir="ltr" data-renewal-mandate="unavailable">
        <h3>Automatic renewal setup is unavailable</h3>
        <p className="muted">We could not confirm the exact terms for this subscription. No payment authority was recorded.</p>
      </section>
    );
  }

  if (offer.kind === 'enrollment_in_progress') {
    return (
      <section className="card" lang="en" dir="ltr" data-renewal-mandate="in-progress">
        <h3>Renewal authorization setup is already in progress</h3>
        <p className="muted">Do not start another setup. Return from the payment provider or contact support if it remains unresolved.</p>
        {status && <p className="notice" role="status">Enrollment status: {status.replaceAll('_', ' ')}.</p>}
        {error && <p className="notice error" role="alert">{error}</p>}
        {actionUrl && (
          <p>
            <a className="btn secondary" href={actionUrl} rel="noopener noreferrer">
              Continue with {providerId}
            </a>
          </p>
        )}
        {enrollmentId && (
          <button
            className="btn secondary"
            type="button"
            disabled={busy}
            onClick={() => void send('refresh', enrollmentId)}
          >
            {busy ? 'Checking…' : 'Check setup status'}
          </button>
        )}
      </section>
    );
  }

  const amount = formatMinor(offer.amountMinor, offer.currency);
  const firstAttempt = dateLabel(offer.firstAttemptAt);

  return (
    <section className="card" lang="en" dir="ltr" data-renewal-mandate="offer">
      <h3>Authorize automatic renewal</h3>
      <p>
        <strong>{providerId}</strong> will set up a recurring payment mandate for this subscription at{' '}
        <strong>{amount} every {intervalLabel(offer.interval)}</strong>. The first collection attempt is no earlier
        than <strong>{firstAttempt}</strong>, at the paid-period boundary; setup does not charge you today.
      </p>
      <ul>
        <li>If a renewal is not paid, later attempts may occur 24, 72, and 120 hours after the first attempt.</li>
        <li>Access can continue for up to seven days after the paid period, then is suspended if still unpaid.</li>
        <li>There is no proration. The amount and plan version shown for this subscription stay pinned.</li>
        <li>Cancelling stops future attempts, preserves cancellation, and ends any unpaid renewal grace.</li>
        <li>This is not consent to phone prompts. The app stores no payment credential or reusable payment token.</li>
      </ul>
      <label style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
        <input
          type="checkbox"
          checked={accepted}
          onChange={(event) => setAccepted(event.currentTarget.checked)}
          disabled={busy}
          required
        />
        <span>
          I authorize <strong>{providerId}</strong> to create and use a recurring payment mandate for this
          subscription at <strong>{amount} every {intervalLabel(offer.interval)}</strong>, beginning no earlier than{' '}
          <strong>{firstAttempt}</strong>. I understand that failed collections may be retried at 24, 72, and 120 hours,
          that unpaid access ends after the seven-day grace, and that I can cancel to stop future renewal attempts.
          This consent is separate from phone-prompt consent.
        </span>
      </label>
      <button
        className="btn"
        type="button"
        disabled={busy || !accepted}
        onClick={() => void send('enroll')}
        style={{ marginTop: '0.8rem' }}
      >
        {busy ? 'Starting secure setup…' : 'Authorize and continue'}
      </button>
      {revocationMessage && (
        <p className={`notice ${revocationMessage.error ? 'error' : ''}`} role={revocationMessage.error ? 'alert' : 'status'}>
          {revocationMessage.text}
        </p>
      )}
      {error && <p className="notice error" role="alert">{error}</p>}
      {status && <p className="notice" role="status">Enrollment status: {status.replaceAll('_', ' ')}.</p>}
      {actionUrl && (
        <p>
          <a className="btn secondary" href={actionUrl} rel="noopener noreferrer">
            Continue with {providerId}
          </a>
        </p>
      )}
      {enrollmentId && (status === 'pending' || status === 'unknown' || status === 'requires_action') && (
        <button
          className="btn secondary"
          type="button"
          disabled={busy}
          onClick={() => void send('refresh', enrollmentId)}
        >
          {busy ? 'Checking…' : 'Check setup status'}
        </button>
      )}
    </section>
  );
}
