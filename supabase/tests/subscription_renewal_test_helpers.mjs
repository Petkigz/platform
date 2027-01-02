// Build a synthetic, local-only mandate through the same payer-consented
// enrollment state machine used by the application. No provider is called.
export async function recordSyntheticRenewalMandate({
  asActor,
  asServiceRole,
  withSubscriptionsEnabled,
}, {
  subscriptionId,
  consentingUserId,
  provider = 'fake_recurring',
  mandateReference,
  consentVersion = 'renewal-mandate-en-v1',
}) {
  if (!subscriptionId || !consentingUserId || !mandateReference) {
    throw new TypeError('subscription, consenting user and synthetic mandate reference are required');
  }

  return withSubscriptionsEnabled(async () => {
    const offer = (await asActor(consentingUserId,
      'select public.my_subscription_renewal_offer($1) result', [subscriptionId])).rows[0].result;
    if (offer?.kind !== 'offer' || offer.subscriptionId !== subscriptionId) {
      throw new Error(`expected an exact payer renewal offer, got ${JSON.stringify(offer)}`);
    }

    const enrollment = (await asServiceRole(
      `select public.start_subscription_renewal_enrollment($1,$2,$3,$4,$5,$6,$7,$8) result`,
      [subscriptionId, consentingUserId, provider, consentVersion, offer.amountMinor,
        offer.currency, offer.interval, offer.firstAttemptAt],
    )).rows[0].result;
    if ((enrollment?.kind !== 'started' && enrollment?.kind !== 'already_open')
        || typeof enrollment.enrollmentId !== 'string') {
      throw new Error(`expected a payer-consented enrollment session, got ${JSON.stringify(enrollment)}`);
    }

    const providerEnrollmentReference = `synthetic-enrollment-${crypto.randomUUID()}`;
    const completed = (await asServiceRole(
      'select public.complete_subscription_renewal_mandate_enrollment($1,$2,$3,$4) result',
      [enrollment.enrollmentId, consentingUserId, providerEnrollmentReference, mandateReference],
    )).rows[0].result;
    if (completed !== 'completed' && completed !== 'already_completed') {
      throw new Error(`expected provider-confirmed mandate completion, got ${JSON.stringify(completed)}`);
    }
    return { offer, enrollmentId: enrollment.enrollmentId, providerEnrollmentReference };
  });
}
