/**
 * Runtime guard for provider-neutral recurring-payment adapters.
 *
 * A TypeScript interface cannot validate a provider's JSON replies or stop a
 * thrown/network error from being mistaken for a payment failure. This wrapper
 * validates opaque identifiers and integer money, converts uncertain replies
 * to `unknown`, and never forwards raw provider bodies or exception messages.
 * It deliberately has no HTTP client and makes no provider calls itself.
 */

import { isCurrency, type Money } from '../money.ts';
import type {
  MandateEnrollmentLookup,
  MandateEnrollmentOutcome,
  MandateEnrollmentRequest,
  MandateRevocationOutcome,
  RecurringChargeOutcome,
  RecurringChargeLookup,
  RecurringChargeRequest,
  RecurringPaymentProvider,
} from './recurring.ts';

const PROVIDER_ID = /^[a-z][a-z0-9_-]{0,63}$/u;
const SAFE_CODE = /^[a-z0-9_-]{1,80}$/u;

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isOpaque(value: unknown, maximum = 512): value is string {
  return typeof value === 'string'
    && value.length > 0
    && value.length <= maximum
    && value.trim() === value
    && !/[\u0000-\u001f\u007f]/u.test(value);
}

function isMoney(value: unknown): value is Money {
  return isObject(value)
    && typeof value.amountMinor === 'bigint'
    && value.amountMinor > 0n
    && isCurrency(value.currency);
}

function codeOf(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const code = value.trim().toLowerCase();
  return SAFE_CODE.test(code) ? code : fallback;
}

function unknownCharge(idempotencyKey: string, reasonCode: string, providerReference: string | null = null): RecurringChargeOutcome {
  return { state: 'unknown', idempotencyKey, providerReference, reasonCode };
}

function requestIdempotencyKey(value: unknown): string {
  return isObject(value) && isOpaque(value.idempotencyKey, 160)
    ? value.idempotencyKey
    : 'invalid_recurring_request';
}

function parseChargeOutcome(
  value: unknown,
  expectedIdempotencyKey: string,
  expectedAmount?: Money,
): RecurringChargeOutcome {
  if (!isObject(value)) return unknownCharge(expectedIdempotencyKey, 'invalid_provider_response');
  if (value.idempotencyKey !== expectedIdempotencyKey) {
    return unknownCharge(expectedIdempotencyKey, 'idempotency_mismatch');
  }

  let providerReference: string | null = null;
  if (value.providerReference !== undefined && value.providerReference !== null) {
    if (!isOpaque(value.providerReference)) {
      return unknownCharge(expectedIdempotencyKey, 'invalid_provider_reference');
    }
    providerReference = value.providerReference;
  }

  if (value.state === 'succeeded') {
    if (!providerReference || !isMoney(value.amount)) {
      return unknownCharge(expectedIdempotencyKey, 'invalid_success_response', providerReference);
    }
    if (expectedAmount && (value.amount.amountMinor !== expectedAmount.amountMinor
        || value.amount.currency !== expectedAmount.currency)) {
      return unknownCharge(expectedIdempotencyKey, 'amount_mismatch', providerReference);
    }
    return {
      state: 'succeeded',
      idempotencyKey: expectedIdempotencyKey,
      providerReference,
      amount: value.amount,
    };
  }

  if (value.state === 'pending' || value.state === 'requires_action' || value.state === 'processing') {
    return {
      state: value.state,
      idempotencyKey: expectedIdempotencyKey,
      ...(providerReference === null ? {} : { providerReference }),
    };
  }
  if (value.state === 'unknown') {
    return {
      state: 'unknown',
      idempotencyKey: expectedIdempotencyKey,
      ...(providerReference === null ? {} : { providerReference }),
      reasonCode: codeOf(value.reasonCode, 'provider_outcome_unknown'),
    };
  }
  if (value.state === 'failed' || value.state === 'cancelled' || value.state === 'expired') {
    return {
      state: value.state,
      idempotencyKey: expectedIdempotencyKey,
      ...(providerReference === null ? {} : { providerReference }),
      reasonCode: codeOf(value.reasonCode, 'provider_terminal_failure'),
    };
  }

  return unknownCharge(expectedIdempotencyKey, 'invalid_provider_response', providerReference);
}

function safeActionUrl(value: unknown): string | null {
  if (!isOpaque(value, 2048)) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function unknownEnrollment(
  reasonCode: string,
  idempotencyKey = 'invalid_enrollment_request',
  enrollmentReference?: string | null,
): MandateEnrollmentOutcome {
  return {
    state: 'unknown',
    idempotencyKey,
    ...(enrollmentReference === undefined ? {} : { enrollmentReference }),
    reasonCode,
  };
}

function parseEnrollmentOutcome(value: unknown, expectedIdempotencyKey: string): MandateEnrollmentOutcome {
  if (!isObject(value)) return unknownEnrollment('invalid_enrollment_response', expectedIdempotencyKey);
  const reference = value.enrollmentReference;
  const safeReference = isOpaque(reference) ? reference : null;
  if (value.idempotencyKey !== expectedIdempotencyKey) {
    return unknownEnrollment('enrollment_idempotency_mismatch', expectedIdempotencyKey);
  }

  if (value.state === 'requires_action') {
    const actionUrl = safeActionUrl(value.actionUrl);
    if (!safeReference || !actionUrl) {
      return unknownEnrollment('invalid_enrollment_response', expectedIdempotencyKey, safeReference);
    }
    return {
      state: 'requires_action',
      idempotencyKey: expectedIdempotencyKey,
      enrollmentReference: safeReference,
      actionUrl,
    };
  }
  if (value.state === 'pending') {
    return safeReference
      ? { state: 'pending', idempotencyKey: expectedIdempotencyKey, enrollmentReference: safeReference }
      : unknownEnrollment('invalid_enrollment_response', expectedIdempotencyKey);
  }
  if (value.state === 'succeeded') {
    if (!safeReference || !isOpaque(value.mandateReference)) {
      return unknownEnrollment('invalid_enrollment_response', expectedIdempotencyKey, safeReference);
    }
    return {
      state: 'succeeded',
      idempotencyKey: expectedIdempotencyKey,
      enrollmentReference: safeReference,
      mandateReference: value.mandateReference,
    };
  }
  if (value.state === 'failed' || value.state === 'unknown') {
    return {
      state: value.state,
      idempotencyKey: expectedIdempotencyKey,
      ...(safeReference === null ? {} : { enrollmentReference: safeReference }),
      reasonCode: codeOf(value.reasonCode, value.state === 'failed' ? 'enrollment_failed' : 'enrollment_unknown'),
    };
  }
  return unknownEnrollment('invalid_enrollment_response', expectedIdempotencyKey, safeReference);
}

function parseRevocationOutcome(value: unknown): MandateRevocationOutcome {
  if (!isObject(value)) return { state: 'unknown', reasonCode: 'invalid_revocation_response' };
  if (value.state === 'revoked') return { state: 'revoked' };
  if (value.state === 'pending' || value.state === 'unknown') {
    return {
      state: value.state,
      ...(value.reasonCode === undefined ? {} : { reasonCode: codeOf(value.reasonCode, 'revocation_unconfirmed') }),
    };
  }
  if (value.state === 'failed') {
    return { state: 'failed', reasonCode: codeOf(value.reasonCode, 'revocation_failed') };
  }
  return { state: 'unknown', reasonCode: 'invalid_revocation_response' };
}

function validEnrollmentRequest(value: unknown): value is MandateEnrollmentRequest {
  if (!isObject(value) || !isObject(value.consent)) return false;
  return isOpaque(value.idempotencyKey, 160)
    && isMoney(value.amount)
    && typeof value.interval === 'string'
    && ['week', 'month', 'quarter', 'year'].includes(value.interval)
    && isOpaque(value.consent.consentVersion, 120)
    && isOpaque(value.consent.consentedAt, 64)
    && Number.isFinite(Date.parse(value.consent.consentedAt))
    && isOpaque(value.returnUrl, 2048)
    && safeActionUrl(value.returnUrl) !== null;
}

function validEnrollmentLookup(value: unknown): value is MandateEnrollmentLookup {
  return isObject(value)
    && isOpaque(value.idempotencyKey, 160)
    && (value.enrollmentReference === null || isOpaque(value.enrollmentReference));
}

function validChargeRequest(value: unknown): value is RecurringChargeRequest {
  return isObject(value)
    && isOpaque(value.mandateReference)
    && isMoney(value.amount)
    && isOpaque(value.idempotencyKey, 160);
}

function validLookup(value: unknown): value is RecurringChargeLookup {
  return isObject(value)
    && isOpaque(value.idempotencyKey, 160)
    && (value.providerReference === null || isOpaque(value.providerReference));
}

/** Validate and wrap an adapter before it enters the recurring-only registry. */
export function createSafeRecurringPaymentProvider(candidate: unknown): RecurringPaymentProvider {
  if (!isObject(candidate)
      || typeof candidate.id !== 'string'
      || !PROVIDER_ID.test(candidate.id)
      || typeof candidate.beginMandateEnrollment !== 'function'
      || typeof candidate.fetchMandateEnrollment !== 'function'
      || typeof candidate.chargeMandate !== 'function'
      || typeof candidate.fetchRenewalChargeStatus !== 'function'
      || typeof candidate.revokeMandate !== 'function') {
    throw new TypeError('invalid_recurring_provider');
  }

  const raw = candidate as unknown as RecurringPaymentProvider;
  const id = candidate.id;
  return Object.freeze({
    id,
    get available() {
      try {
        return raw.available === true;
      } catch {
        return false;
      }
    },
    async beginMandateEnrollment(args: MandateEnrollmentRequest): Promise<MandateEnrollmentOutcome> {
      if (!validEnrollmentRequest(args)) return unknownEnrollment('invalid_enrollment_request');
      try {
        return parseEnrollmentOutcome(await raw.beginMandateEnrollment(args), args.idempotencyKey);
      } catch {
        return unknownEnrollment('enrollment_start_unconfirmed', args.idempotencyKey);
      }
    },
    async fetchMandateEnrollment(args: MandateEnrollmentLookup): Promise<MandateEnrollmentOutcome> {
      if (!validEnrollmentLookup(args)) return unknownEnrollment('invalid_enrollment_lookup', 'invalid_enrollment_lookup');
      try {
        return parseEnrollmentOutcome(await raw.fetchMandateEnrollment(args), args.idempotencyKey);
      } catch {
        return unknownEnrollment('enrollment_status_unavailable', args.idempotencyKey, args.enrollmentReference);
      }
    },
    async chargeMandate(args: RecurringChargeRequest): Promise<RecurringChargeOutcome> {
      if (!validChargeRequest(args)) return unknownCharge(requestIdempotencyKey(args), 'invalid_charge_request');
      try {
        return parseChargeOutcome(await raw.chargeMandate(args), args.idempotencyKey, args.amount);
      } catch {
        return unknownCharge(args.idempotencyKey, 'charge_outcome_unknown');
      }
    },
    async fetchRenewalChargeStatus(args: RecurringChargeLookup): Promise<RecurringChargeOutcome> {
      if (!validLookup(args)) return unknownCharge(requestIdempotencyKey(args), 'invalid_status_query');
      try {
        return parseChargeOutcome(await raw.fetchRenewalChargeStatus(args), args.idempotencyKey);
      } catch {
        return unknownCharge(args.idempotencyKey, 'status_query_unavailable', args.providerReference);
      }
    },
    async revokeMandate(args: { mandateReference: string }): Promise<MandateRevocationOutcome> {
      if (!isObject(args) || !isOpaque(args.mandateReference)) {
        return { state: 'unknown', reasonCode: 'invalid_mandate_reference' };
      }
      try {
        return parseRevocationOutcome(await raw.revokeMandate(args));
      } catch {
        return { state: 'unknown', reasonCode: 'revocation_unconfirmed' };
      }
    },
  });
}
