import assert from 'node:assert/strict';
import test from 'node:test';

import type {
  MandateEnrollmentRequest,
  RecurringChargeRequest,
  RecurringPaymentProvider,
} from './payments/recurring.ts';
import {
  createSafeRecurringPaymentProvider,
} from './payments/recurring-adapter.ts';
import {
  createRecurringPaymentProviderRegistry,
  RecurringProviderRegistryError,
} from './payments/recurring-provider-registry.ts';
import { approvedMandateEnrollmentActionUrl } from './subscription-renewal-runtime.ts';

function fakeProvider(overrides: Partial<RecurringPaymentProvider> = {}): RecurringPaymentProvider {
  return {
    id: 'fake_recurring',
    available: true,
    async beginMandateEnrollment(args: MandateEnrollmentRequest) {
      return { state: 'pending', idempotencyKey: args.idempotencyKey, enrollmentReference: 'enrollment-1' };
    },
    async fetchMandateEnrollment(args) {
      return {
        state: 'pending',
        idempotencyKey: args.idempotencyKey,
        enrollmentReference: args.enrollmentReference ?? `enrollment-for-${args.idempotencyKey}`,
      };
    },
    async chargeMandate(args: RecurringChargeRequest) {
      return {
        state: 'succeeded',
        idempotencyKey: args.idempotencyKey,
        providerReference: 'capture-1',
        amount: args.amount,
      };
    },
    async fetchRenewalChargeStatus(args) {
      return { state: 'unknown', idempotencyKey: args.idempotencyKey, reasonCode: 'not_found_yet' };
    },
    async revokeMandate() {
      return { state: 'revoked' };
    },
    ...overrides,
  };
}

const charge = {
  mandateReference: 'opaque-provider-mandate',
  amount: { amountMinor: 25_000n, currency: 'UGX' },
  idempotencyKey: 'cycle-key-0',
} satisfies RecurringChargeRequest;

const enrollment = {
  idempotencyKey: '11111111-1111-4111-8111-111111111111',
  amount: charge.amount,
  interval: 'month',
  consent: { consentVersion: 'recurring-consent-v1', consentedAt: '2026-10-15T12:00:00.000Z' },
  returnUrl: 'https://platform.example/account/subscription',
} satisfies MandateEnrollmentRequest;

test('the recurring registry accepts only complete, canonical recurring adapters', () => {
  const provider = fakeProvider();
  const registry = createRecurringPaymentProviderRegistry([provider]);

  assert.deepEqual(registry.ids(), ['fake_recurring']);
  assert.equal(registry.get('fake_recurring')?.id, 'fake_recurring');
  assert.equal(registry.get('mtn_momo_ug'), null);
  assert.throws(
    () => createRecurringPaymentProviderRegistry([provider, fakeProvider()]),
    (error: unknown) => error instanceof RecurringProviderRegistryError
      && error.code === 'duplicate_recurring_provider',
  );
  assert.throws(
    () => createRecurringPaymentProviderRegistry([fakeProvider({ id: 'Uppercase' })]),
    (error: unknown) => error instanceof RecurringProviderRegistryError
      && error.code === 'invalid_recurring_provider',
  );
  assert.throws(
    () => createRecurringPaymentProviderRegistry([{ id: 'one_off', available: true }]),
    (error: unknown) => error instanceof RecurringProviderRegistryError
      && error.code === 'invalid_recurring_provider',
  );
});

test('untrusted enrollment action origins fail closed for prototype-like provider IDs', () => {
  for (const providerId of ['constructor', 'toString', 'valueOf']) {
    assert.doesNotThrow(() => approvedMandateEnrollmentActionUrl(providerId, 'https://provider.example/continue'));
    assert.equal(approvedMandateEnrollmentActionUrl(providerId, 'https://provider.example/continue'), null);
  }
  assert.equal(approvedMandateEnrollmentActionUrl('fake_recurring', 'javascript:alert(1)'), null);
});

test('mandate setup retries and lookup reuse the durable session key without a provider reference', async () => {
  const starts: MandateEnrollmentRequest[] = [];
  const lookups: Array<{ idempotencyKey: string; enrollmentReference: string | null }> = [];
  const provider = createSafeRecurringPaymentProvider(fakeProvider({
    async beginMandateEnrollment(args) {
      starts.push(args);
      return { state: 'unknown', idempotencyKey: args.idempotencyKey, reasonCode: 'response_lost' };
    },
    async fetchMandateEnrollment(args) {
      lookups.push(args);
      return {
        state: 'pending',
        idempotencyKey: args.idempotencyKey,
        enrollmentReference: args.enrollmentReference ?? 'recovered-by-session-key',
      };
    },
  }));

  assert.deepEqual(await provider.beginMandateEnrollment(enrollment), {
    state: 'unknown', idempotencyKey: enrollment.idempotencyKey, reasonCode: 'response_lost',
  });
  assert.deepEqual(starts, [enrollment]);
  assert.deepEqual(await provider.fetchMandateEnrollment({
    idempotencyKey: enrollment.idempotencyKey,
    enrollmentReference: null,
  }), {
    state: 'pending',
    idempotencyKey: enrollment.idempotencyKey,
    enrollmentReference: 'recovered-by-session-key',
  });
  assert.deepEqual(lookups, [{ idempotencyKey: enrollment.idempotencyKey, enrollmentReference: null }]);

  const mismatched = createSafeRecurringPaymentProvider(fakeProvider({
    async beginMandateEnrollment() {
      return {
        state: 'succeeded',
        idempotencyKey: 'another-session-key',
        enrollmentReference: 'wrong-session-enrollment',
        mandateReference: 'wrong-session-mandate',
      };
    },
    async fetchMandateEnrollment() {
      return {
        state: 'succeeded',
        idempotencyKey: 'another-session-key',
        enrollmentReference: 'wrong-session-enrollment',
        mandateReference: 'wrong-session-mandate',
      };
    },
  }));
  assert.deepEqual(await mismatched.beginMandateEnrollment(enrollment), {
    state: 'unknown',
    idempotencyKey: enrollment.idempotencyKey,
    reasonCode: 'enrollment_idempotency_mismatch',
  });
  assert.deepEqual(await mismatched.fetchMandateEnrollment({
    idempotencyKey: enrollment.idempotencyKey,
    enrollmentReference: null,
  }), {
    state: 'unknown',
    idempotencyKey: enrollment.idempotencyKey,
    reasonCode: 'enrollment_idempotency_mismatch',
  });
});

test('a malformed success becomes unresolved instead of being trusted or exposed', async () => {
  const provider = createSafeRecurringPaymentProvider(fakeProvider({
    async chargeMandate(args) {
      return {
        state: 'succeeded',
        idempotencyKey: 'different-key',
        providerReference: 'capture-1',
        amount: args.amount,
      };
    },
  }));

  assert.deepEqual(await provider.chargeMandate(charge), {
    state: 'unknown',
    idempotencyKey: charge.idempotencyKey,
    providerReference: null,
    reasonCode: 'idempotency_mismatch',
  });

  const wrongAmount = createSafeRecurringPaymentProvider(fakeProvider({
    async chargeMandate(args) {
      return {
        state: 'succeeded',
        idempotencyKey: args.idempotencyKey,
        providerReference: 'capture-2',
        amount: { amountMinor: args.amount.amountMinor - 1n, currency: args.amount.currency },
      };
    },
  }));
  assert.deepEqual(await wrongAmount.chargeMandate(charge), {
    state: 'unknown',
    idempotencyKey: charge.idempotencyKey,
    providerReference: 'capture-2',
    reasonCode: 'amount_mismatch',
  });
});

test('provider errors and unsafe references are replaced with bounded unknown outcomes', async () => {
  const throwing = createSafeRecurringPaymentProvider(fakeProvider({
    async chargeMandate() {
      throw new Error('provider body contains a secret');
    },
    async fetchRenewalChargeStatus() {
      throw new Error('raw status body contains a secret');
    },
  }));

  const chargeResult = await throwing.chargeMandate(charge);
  assert.equal(chargeResult.state, 'unknown');
  assert.equal(chargeResult.reasonCode, 'charge_outcome_unknown');
  assert.equal(JSON.stringify(chargeResult).includes('secret'), false);

  const lookupResult = await throwing.fetchRenewalChargeStatus({
    idempotencyKey: charge.idempotencyKey,
    providerReference: 'known-capture',
  });
  assert.deepEqual(lookupResult, {
    state: 'unknown',
    idempotencyKey: charge.idempotencyKey,
    providerReference: 'known-capture',
    reasonCode: 'status_query_unavailable',
  });

  const malformedReference = createSafeRecurringPaymentProvider(fakeProvider({
    async chargeMandate(args) {
      return {
        state: 'succeeded',
        idempotencyKey: args.idempotencyKey,
        providerReference: 'capture\nsecret',
        amount: args.amount,
      };
    },
  }));
  assert.deepEqual(await malformedReference.chargeMandate(charge), {
    state: 'unknown',
    idempotencyKey: charge.idempotencyKey,
    providerReference: null,
    reasonCode: 'invalid_provider_reference',
  });
});

test('malformed enrollment, charge, lookup and revocation requests fail closed without calling an adapter', async () => {
  const calls = { enrollment: 0, enrollmentLookup: 0, charge: 0, lookup: 0, revocation: 0 };
  const provider = createSafeRecurringPaymentProvider(fakeProvider({
    async beginMandateEnrollment(args) {
      calls.enrollment += 1;
      return {
        state: 'pending',
        idempotencyKey: args.idempotencyKey,
        enrollmentReference: 'unused',
      };
    },
    async fetchMandateEnrollment(args) {
      calls.enrollmentLookup += 1;
      return { state: 'unknown', idempotencyKey: args.idempotencyKey, reasonCode: 'unused' };
    },
    async chargeMandate(args) {
      calls.charge += 1;
      return { state: 'pending', idempotencyKey: args.idempotencyKey };
    },
    async fetchRenewalChargeStatus(args) {
      calls.lookup += 1;
      return { state: 'unknown', idempotencyKey: args.idempotencyKey };
    },
    async revokeMandate() {
      calls.revocation += 1;
      return { state: 'revoked' };
    },
  }));

  assert.deepEqual(await provider.beginMandateEnrollment({
    ...enrollment,
    returnUrl: 'javascript:alert(1)',
  }), {
    state: 'unknown',
    idempotencyKey: 'invalid_enrollment_request',
    reasonCode: 'invalid_enrollment_request',
  });
  assert.deepEqual(await provider.beginMandateEnrollment({
    ...enrollment,
    idempotencyKey: '',
  }), {
    state: 'unknown',
    idempotencyKey: 'invalid_enrollment_request',
    reasonCode: 'invalid_enrollment_request',
  });
  assert.deepEqual(await provider.fetchMandateEnrollment(null as never), {
    state: 'unknown',
    idempotencyKey: 'invalid_enrollment_lookup',
    reasonCode: 'invalid_enrollment_lookup',
  });
  assert.deepEqual(await provider.chargeMandate(null as unknown as RecurringChargeRequest), {
    state: 'unknown',
    idempotencyKey: 'invalid_recurring_request',
    providerReference: null,
    reasonCode: 'invalid_charge_request',
  });
  assert.deepEqual(await provider.fetchRenewalChargeStatus(null as never), {
    state: 'unknown',
    idempotencyKey: 'invalid_recurring_request',
    providerReference: null,
    reasonCode: 'invalid_status_query',
  });
  assert.deepEqual(await provider.revokeMandate(null as never), {
    state: 'unknown',
    reasonCode: 'invalid_mandate_reference',
  });
  assert.deepEqual(calls, { enrollment: 0, enrollmentLookup: 0, charge: 0, lookup: 0, revocation: 0 });
});

test('enrollment action URLs must be https and revocation errors remain unknown', async () => {
  const provider = createSafeRecurringPaymentProvider(fakeProvider({
    async beginMandateEnrollment(args) {
      return {
        state: 'requires_action',
        idempotencyKey: args.idempotencyKey,
        enrollmentReference: 'enrollment-2',
        actionUrl: 'javascript:alert(1)',
      };
    },
    async revokeMandate() {
      throw new Error('sensitive provider response');
    },
  }));

  assert.deepEqual(await provider.beginMandateEnrollment(enrollment), {
    state: 'unknown',
    idempotencyKey: enrollment.idempotencyKey,
    enrollmentReference: 'enrollment-2',
    reasonCode: 'invalid_enrollment_response',
  });
  assert.deepEqual(await provider.revokeMandate({ mandateReference: 'opaque-provider-mandate' }), {
    state: 'unknown',
    reasonCode: 'revocation_unconfirmed',
  });
});
