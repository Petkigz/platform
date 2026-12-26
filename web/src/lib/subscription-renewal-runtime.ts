import { createRecurringPaymentProviderRegistry } from './payments/recurring-provider-registry.ts';
import type { RecurringPaymentProvider } from './payments/recurring.ts';
import type { RecurringPaymentProviderRegistry } from './payments/recurring-provider-registry.ts';

/**
 * The deployment is deliberately not coupled to the one-off checkout registry.
 * Add a concrete provider here only after provider selection, enrollment,
 * callback/status lookup, revocation, and production review are complete.
 *
 * At present this registry is empty, so no payer can create a mandate and the
 * worker cannot issue a recurring charge, regardless of environment switches.
 */
export function createRuntimeRecurringPaymentProviderRegistry(): RecurringPaymentProviderRegistry {
  return createRecurringPaymentProviderRegistry([]);
}

/** Select only the explicitly configured recurring adapter; never infer from a one-off provider. */
export function selectedRecurringPaymentProvider(
  registry: RecurringPaymentProviderRegistry,
  configuredId = process.env.SUBSCRIPTION_RENEWAL_PROVIDER?.trim() ?? '',
): RecurringPaymentProvider | null {
  if (!/^[a-z][a-z0-9_-]{0,63}$/u.test(configuredId)) return null;
  const provider = registry.get(configuredId);
  return provider?.available === true ? provider : null;
}

/**
 * Provider action links are deny-by-default. A future integration must add its
 * reviewed HTTPS origin here; HTTPS alone is not enough to trust a redirect.
 */
const APPROVED_ENROLLMENT_ACTION_ORIGINS: Readonly<Record<string, readonly string[]>> = Object.freeze({});

export function approvedMandateEnrollmentActionUrl(providerId: string, value: unknown): string | null {
  if (!/^[a-z][a-z0-9_-]{0,63}$/u.test(providerId)
      || typeof value !== 'string' || value.length > 2048) return null;
  try {
    const url = new URL(value);
    const allowed = Object.prototype.hasOwnProperty.call(APPROVED_ENROLLMENT_ACTION_ORIGINS, providerId)
      ? APPROVED_ENROLLMENT_ACTION_ORIGINS[providerId]
      : [];
    if (url.protocol !== 'https:' || url.username || url.password || !allowed?.includes(url.origin)) return null;
    return url.toString();
  } catch {
    return null;
  }
}
