export const RENEWAL_PROMPT_CONSENT_VERSION = 'renewal-phone-prompts-v1';

export type RenewalPromptConsentAction = 'opt-in' | 'opt-out';

/** A write is confirmed only by the exact state the requested action should leave. */
export function renewalPromptConsentWriteConfirmed(
  action: RenewalPromptConsentAction,
  value: unknown,
): boolean {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const answer = value as Record<string, unknown>;
  return answer.ok === true && answer.optedIn === (action === 'opt-in');
}
