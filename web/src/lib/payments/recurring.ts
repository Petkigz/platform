/**
 * Provider-neutral boundary for a future recurring-payment adapter.
 *
 * This is intentionally separate from `PaymentProvider`: the registered
 * providers only start payer-approved, one-off checkouts. Implementing this
 * interface is a distinct capability and must never be inferred from the
 * presence of a one-off checkout adapter.
 *
 * No recurring adapter is registered today. These types do not enroll a
 * mandate, contact a provider, schedule work, or authorize a charge by
 * themselves.
 */

import type { Money } from '../money.ts';
import type { ProviderId } from './provider.ts';

export type MandateConsentEvidence = {
  /** Version of the exact recurring-payment consent shown to the payer. */
  consentVersion: string;
  /** When the payer accepted it. The application stores the actor separately. */
  consentedAt: string;
};

export type RecurringBillingInterval = 'week' | 'month' | 'quarter' | 'year';

export type MandateEnrollmentRequest = {
  /**
   * Durable local enrollment-session ID, reused on every start retry. The
   * adapter must pass it as the provider's idempotency key.
   */
  idempotencyKey: string;
  /** The payer-visible amount and cadence covered by this authorization. */
  amount: Money;
  interval: RecurringBillingInterval;
  consent: MandateConsentEvidence;
  returnUrl: string;
};

/** Lookup always includes the durable key; a provider reference may be absent
 * when the original start reply was lost before the app could persist it. */
export type MandateEnrollmentLookup = {
  idempotencyKey: string;
  enrollmentReference: string | null;
};

/** A provider result bound to the exact durable enrollment-session key. */
export type MandateEnrollmentOutcome =
  | {
      state: 'requires_action';
      /** Must match the durable local enrollment-session idempotency key. */
      idempotencyKey: string;
      enrollmentReference: string;
      /** A payer-present step, if the selected provider requires one. */
      actionUrl: string;
    }
  | { state: 'pending'; idempotencyKey: string; enrollmentReference: string }
  | {
      state: 'succeeded';
      idempotencyKey: string;
      enrollmentReference: string;
      /** Opaque provider-issued mandate id only; never a credential or token. */
      mandateReference: string;
    }
  | {
      state: 'failed' | 'unknown';
      idempotencyKey: string;
      enrollmentReference?: string | null;
      /** A short provider code, not an unfiltered response body. */
      reasonCode: string;
    };

export type MandateRevocationOutcome =
  | { state: 'revoked' }
  | { state: 'pending' | 'unknown'; reasonCode?: string }
  | { state: 'failed'; reasonCode: string };

/**
 * The authenticated outcome for one idempotent, off-session collection.
 *
 * A definite `failed`, `cancelled`, or `expired` means the provider confirms
 * that this attempt did not collect money. `pending`, `requires_action`,
 * `processing`, and `unknown` are unresolved and must block another charge.
 * A success includes the provider-confirmed amount; callers compare it to the
 * exact stored subscription price before applying renewal access.
 */
export type RecurringChargeOutcome =
  | {
      state: 'succeeded';
      idempotencyKey: string;
      providerReference: string;
      amount: Money;
    }
  | {
      state: 'pending' | 'requires_action' | 'processing' | 'unknown';
      idempotencyKey: string;
      providerReference?: string | null;
      reasonCode?: string;
    }
  | {
      state: 'failed' | 'cancelled' | 'expired';
      idempotencyKey: string;
      providerReference?: string | null;
      reasonCode: string;
    };

export type RecurringChargeRequest = {
  mandateReference: string;
  amount: Money;
  /** Stable for the same cycle/attempt; never mint a new key after a timeout. */
  idempotencyKey: string;
};

export type RecurringChargeLookup = {
  idempotencyKey: string;
  /** May be absent when the original request timed out before returning one. */
  providerReference: string | null;
};

/**
 * A recurring-capable adapter. An implementation is not interchangeable with
 * `PaymentProvider` and must not be placed in the one-off registry until its
 * mandate and renewal behavior has been separately reviewed.
 */
export interface RecurringPaymentProvider {
  readonly id: ProviderId;
  readonly available: boolean;

  /**
   * Start payer-present setup only after local consent was stored. The returned
   * action URL is untrusted input and must be validated before browser use.
   */
  beginMandateEnrollment(args: MandateEnrollmentRequest): Promise<MandateEnrollmentOutcome>;

  /**
   * Reconcile an existing setup by the same durable idempotency key, even when
   * the first start reply was lost and no provider reference was persisted. This
   * method must never create a new enrollment.
   */
  fetchMandateEnrollment(args: MandateEnrollmentLookup): Promise<MandateEnrollmentOutcome>;

  /** Start exactly one off-session charge for the supplied idempotency key. */
  chargeMandate(args: RecurringChargeRequest): Promise<RecurringChargeOutcome>;

  /**
   * Required reconciliation path. Implementations must return `unknown`, not
   * `failed`, when the provider cannot establish the outcome.
   */
  fetchRenewalChargeStatus(args: RecurringChargeLookup): Promise<RecurringChargeOutcome>;

  /**
   * Revoke provider-side authority after local consent has already been
   * withdrawn and the local mandate reference cleared.
   */
  revokeMandate(args: { mandateReference: string }): Promise<MandateRevocationOutcome>;
}
