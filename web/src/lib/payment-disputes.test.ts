import assert from 'node:assert/strict';
import test from 'node:test';

import { recordPaymentChargeback, validateRecordChargeback } from './payment-disputes.ts';

const DISPUTE = '2f714d79-2a93-4957-8b1a-63fda87b0f09';
const TRANSACTION = 'cc9d389b-bb67-42bb-8a86-8ee6dfb1858b';
const valid = {
  disputeId: DISPUTE,
  amountMinor: '6000',
  providerReference: 'PROVIDER-CB-002',
  evidenceReference: 'restricted-evidence/case-002',
  reason: 'Provider confirmed a settled debit after its review.',
  providerConfirmed: true,
};

type RpcCall = { fn: string; args: Record<string, unknown> };
function stubRpc(result: { data?: unknown; error?: { code?: string; message?: string } } = { data: TRANSACTION }) {
  const calls: RpcCall[] = [];
  const client = {
    rpc: async (fn: string, args: Record<string, unknown>) => {
      calls.push({ fn, args });
      return result;
    },
  } as never;
  return { client, calls };
}

test('chargeback recording requires a provider confirmation and a valid dispute', () => {
  for (const input of [
    { ...valid, providerConfirmed: false },
    { ...valid, disputeId: 'not-a-uuid' },
    { ...valid, amountMinor: '6000.5' },
    { ...valid, amountMinor: '0' },
    { ...valid, amountMinor: '9223372036854775808' },
    { ...valid, providerReference: '  ' },
    { ...valid, evidenceReference: '  ' },
    { ...valid, reason: '  ' },
  ]) {
    const result = validateRecordChargeback(input);
    assert.equal(result.ok, false);
  }
});

test('a valid chargeback preserves exact minor units and trims references', async () => {
  const { client, calls } = stubRpc();
  const result = await recordPaymentChargeback(client, {
    ...valid,
    providerReference: ' PROVIDER-CB-002 ',
    evidenceReference: ' restricted-evidence/case-002 ',
    reason: ' Provider confirmed a settled debit after its review. ',
  });

  assert.deepEqual(result, { ok: true, transactionId: TRANSACTION });
  assert.deepEqual(calls, [{
    fn: 'record_payment_chargeback',
    args: {
      p_dispute_id: DISPUTE,
      p_amount_minor: '6000',
      p_provider_reference: 'PROVIDER-CB-002',
      p_evidence_reference: 'restricted-evidence/case-002',
      p_reason: 'Provider confirmed a settled debit after its review.',
      p_provider_confirmed: true,
    },
  }]);
});

test('a repeated provider event is a safe conflict response', async () => {
  const { client } = stubRpc({ error: { code: '23505', message: 'provider reference exists' } });
  const result = await recordPaymentChargeback(client, valid);
  assert.deepEqual(result, {
    ok: false,
    status: 409,
    error: 'That provider event reference conflicts with a recorded event. Check the ledger before retrying.',
  });
});

test('a lost dispute with an exhausted balance requires reload rather than a blind retry', async () => {
  const { client } = stubRpc({ error: { code: '23514', message: 'internal amount and account details' } });
  const result = await recordPaymentChargeback(client, valid);
  assert.deepEqual(result, {
    ok: false,
    status: 409,
    error: 'The dispute state or remaining balance does not allow this chargeback. Reload the queue and review the ledger.',
  });
  assert.doesNotMatch(JSON.stringify(result), /internal amount|account details/);
});

test('a missing hosted migration fails closed with an unavailable response', async () => {
  const { client } = stubRpc({ error: { code: 'PGRST202', message: 'function missing' } });
  const result = await recordPaymentChargeback(client, valid);
  assert.deepEqual(result, {
    ok: false,
    status: 503,
    error: 'Chargeback recording is unavailable until the required database migration is installed and its API schema is refreshed.',
  });
});

test('an ambiguous connection result never claims that nothing changed', async () => {
  const { client } = stubRpc({ error: { code: '08006', message: 'connection dropped after commit' } });
  const result = await recordPaymentChargeback(client, valid);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.status, 502);
    assert.match(result.error, /could not confirm whether the chargeback was recorded/i);
  }
});

test('an unexpected database refusal is logged by SQLSTATE and not exposed', async (t) => {
  const logged = t.mock.method(console, 'error', () => {});
  const { client } = stubRpc({ error: { code: 'XX000', message: 'private provider details' } });
  const result = await recordPaymentChargeback(client, valid);
  assert.deepEqual(result, {
    ok: false,
    status: 500,
    error: 'The chargeback could not be recorded. No ledger change was made.',
  });
  assert.equal(logged.mock.callCount(), 1);
  assert.equal(logged.mock.calls[0]?.arguments[1], 'XX000');
  assert.doesNotMatch(JSON.stringify(logged.mock.calls), /private provider details/);
});
