/**
 * Registry for recurring-capable providers only.
 *
 * This is deliberately separate from `payments/registry.ts`: a one-off
 * collection provider must never become eligible for automatic renewals just
 * because it is already registered for checkout.
 */

import type { RecurringPaymentProvider } from './recurring.ts';
import { createSafeRecurringPaymentProvider } from './recurring-adapter.ts';

export class RecurringProviderRegistryError extends Error {
  readonly code: 'invalid_recurring_provider' | 'duplicate_recurring_provider';

  constructor(code: RecurringProviderRegistryError['code']) {
    super(code);
    this.name = 'RecurringProviderRegistryError';
    this.code = code;
  }
}

export type RecurringPaymentProviderRegistry = {
  get(providerId: string): RecurringPaymentProvider | null;
  ids(): readonly string[];
};

export function createRecurringPaymentProviderRegistry(
  adapters: readonly unknown[] = [],
): RecurringPaymentProviderRegistry {
  const providers = new Map<string, RecurringPaymentProvider>();
  for (const candidate of adapters) {
    let provider: RecurringPaymentProvider;
    try {
      provider = createSafeRecurringPaymentProvider(candidate);
    } catch {
      throw new RecurringProviderRegistryError('invalid_recurring_provider');
    }
    if (providers.has(provider.id)) {
      throw new RecurringProviderRegistryError('duplicate_recurring_provider');
    }
    providers.set(provider.id, provider);
  }

  const ids = Object.freeze([...providers.keys()]);
  return Object.freeze({
    get(providerId: string) {
      return providers.get(providerId) ?? null;
    },
    ids() {
      return ids;
    },
  });
}
