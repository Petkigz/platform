import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  AUTH_CALLBACK_SENSITIVE_PARAMS,
  isE164Phone,
  parsePasswordRecoveryProof,
  safeAuthReturnPath,
  serializePasswordRecoveryProof,
} from './native-auth.ts';

test('phone sign-in accepts only international E.164 numbers', () => {
  assert.equal(isE164Phone('+256712345678'), true);
  assert.equal(isE164Phone('0772123456'), false);
  assert.equal(isE164Phone('+01234567890'), false);
  assert.equal(isE164Phone('+256 712 345 678'), false);
});

test('auth callback tokens and errors are excluded from route telemetry', () => {
  for (const key of ['code', 'token_hash', 'access_token', 'refresh_token', 'state', 'error', 'error_description']) {
    assert.ok(AUTH_CALLBACK_SENSITIVE_PARAMS.includes(key as typeof AUTH_CALLBACK_SENSITIVE_PARAMS[number]));
  }
});

test('auth callbacks allow only the native recovery destination', () => {
  assert.equal(safeAuthReturnPath('/reset-password'), '/reset-password');
  assert.equal(safeAuthReturnPath('https://example.org'), '/learn');
  assert.equal(safeAuthReturnPath('//example.org'), '/learn');
});

test('recovery proof is short-lived and bound to a valid account id', () => {
  const proof = { userId: '11111111-2222-4333-8444-555555555555', expiresAt: 1_000_000 };
  assert.deepEqual(parsePasswordRecoveryProof(serializePasswordRecoveryProof(proof), 999_999), proof);
  assert.equal(parsePasswordRecoveryProof(serializePasswordRecoveryProof(proof), 1_000_001), null);
  assert.equal(parsePasswordRecoveryProof(JSON.stringify({ version: 1, userId: 'not-a-uuid', expiresAt: 1_000_000 }), 999_999), null);
  assert.equal(parsePasswordRecoveryProof('{broken', 999_999), null);
});
