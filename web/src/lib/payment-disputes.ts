import type { SupabaseClient } from '@supabase/supabase-js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const POSITIVE_INTEGER = /^[1-9][0-9]{0,18}$/u;
const MAX_BIGINT = 9_223_372_036_854_775_807n;

export type RecordChargebackInput = {
  disputeId?: unknown;
  amountMinor?: unknown;
  providerReference?: unknown;
  evidenceReference?: unknown;
  reason?: unknown;
  providerConfirmed?: unknown;
};

type ValidatedChargeback = {
  disputeId: string;
  amountMinor: string;
  providerReference: string;
  evidenceReference: string;
  reason: string;
};

type ValidationResult =
  | { ok: true; value: ValidatedChargeback }
  | { ok: false; status: 400; error: string };

export type RecordChargebackResult =
  | { ok: true; transactionId: string }
  | { ok: false; status: number; error: string };

function boundedText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const normalized = value.trim();
  if (!normalized || Array.from(normalized).length > max) return null;
  return normalized;
}

export function validateRecordChargeback(input: RecordChargebackInput): ValidationResult {
  const disputeId = typeof input.disputeId === 'string' ? input.disputeId.trim() : '';
  if (!UUID.test(disputeId)) {
    return { ok: false, status: 400, error: 'A valid dispute id is required.' };
  }

  const amountMinor = typeof input.amountMinor === 'string' ? input.amountMinor.trim() : '';
  if (!POSITIVE_INTEGER.test(amountMinor) || BigInt(amountMinor) > MAX_BIGINT) {
    return { ok: false, status: 400, error: 'Enter a positive whole amount in minor units.' };
  }

  const providerReference = boundedText(input.providerReference, 300);
  if (!providerReference) {
    return { ok: false, status: 400, error: 'A provider event reference under 300 characters is required.' };
  }

  const evidenceReference = boundedText(input.evidenceReference, 500);
  if (!evidenceReference) {
    return { ok: false, status: 400, error: 'A reference to retained evidence under 500 characters is required.' };
  }

  const reason = boundedText(input.reason, 1000);
  if (!reason) {
    return { ok: false, status: 400, error: 'A written reason under 1000 characters is required.' };
  }

  if (input.providerConfirmed !== true) {
    return { ok: false, status: 400, error: 'Confirm that the provider has recorded this chargeback before continuing.' };
  }

  return {
    ok: true,
    value: { disputeId, amountMinor, providerReference, evidenceReference, reason },
  };
}

function refusedChargeback(error: { code?: string | null }): RecordChargebackResult {
  const code = error.code ?? '';
  if (code === '42501') {
    return { ok: false, status: 403, error: 'Only finance or platform administrators may record a chargeback.' };
  }
  if (code === 'P0002') {
    return { ok: false, status: 404, error: 'That dispute could not be found. Reload the queue.' };
  }
  if (code === '23505') {
    return { ok: false, status: 409, error: 'That provider event reference conflicts with a recorded event. Check the ledger before retrying.' };
  }
  if (code === '23514') {
    return { ok: false, status: 409, error: 'The dispute state or remaining balance does not allow this chargeback. Reload the queue and review the ledger.' };
  }
  if (code === '22023' || code === '22003' || code === '22P02') {
    return { ok: false, status: 400, error: 'Check the amount, provider reference, evidence reference, and written reason.' };
  }
  if (code === 'PGRST202' || code === '42883') {
    return { ok: false, status: 503, error: 'Chargeback recording is unavailable until the required database migration is installed and its API schema is refreshed.' };
  }

  // A connection failure can happen after PostgreSQL commits but before the
  // response reaches this server. The SQL writer is idempotent for an exact
  // provider event replay, but staff should reload and verify before retrying.
  if (!/^[0-9A-Z]{5}$/u.test(code) || code.startsWith('08')) {
    return {
      ok: false,
      status: 502,
      error: 'We could not confirm whether the chargeback was recorded. Reload the dispute and ledger before retrying.',
    };
  }

  console.error('payment disputes: chargeback RPC refused with SQLSTATE', code);
  return { ok: false, status: 500, error: 'The chargeback could not be recorded. No ledger change was made.' };
}

/**
 * Record an externally provider-confirmed chargeback in the append-only
 * internal ledger. This function does not call a payment provider or move
 * funds; the database rechecks the lost dispute, capture, pending refunds and
 * cumulative caps under the shared order lock.
 */
export async function recordPaymentChargeback(
  supabase: SupabaseClient,
  input: RecordChargebackInput,
): Promise<RecordChargebackResult> {
  const validated = validateRecordChargeback(input);
  if (!validated.ok) return validated;

  const { disputeId, amountMinor, providerReference, evidenceReference, reason } = validated.value;
  const { data, error } = await supabase.rpc('record_payment_chargeback', {
    p_dispute_id: disputeId,
    p_amount_minor: amountMinor,
    p_provider_reference: providerReference,
    p_evidence_reference: evidenceReference,
    p_reason: reason,
    p_provider_confirmed: true,
  } as never);

  if (error) return refusedChargeback(error);
  if (typeof data !== 'string' || !UUID.test(data)) {
    return {
      ok: false,
      status: 502,
      error: 'We could not confirm whether the chargeback was recorded. Reload the dispute and ledger before retrying.',
    };
  }
  return { ok: true, transactionId: data };
}
