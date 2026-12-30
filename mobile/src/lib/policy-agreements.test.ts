import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  parsePendingSignupAgreement,
  requiredSignupAgreementsFrom,
  serializePendingSignupAgreement,
} from './policy-agreements.ts';

test('signup asks for both published versions of terms and privacy', () => {
  assert.deepEqual(requiredSignupAgreementsFrom([
    { slug: 'terms', versionNumber: 3 },
    { slug: 'privacy', versionNumber: 5 },
    { slug: 'children', versionNumber: 2 },
  ]), [
    { slug: 'terms', version: 3 },
    { slug: 'privacy', version: 5 },
  ]);
  assert.equal(requiredSignupAgreementsFrom([{ slug: 'terms', versionNumber: 3 }]), null);
});

test('pending agreement storage accepts only the two required documents and valid versions', () => {
  const pending = { userId: '11111111-2222-3333-4444-555555555555', acceptedAt: 1234, documents: [{ slug: 'terms', version: 3 }, { slug: 'privacy', version: 5 }] };
  assert.deepEqual(parsePendingSignupAgreement(serializePendingSignupAgreement(pending)), pending);
  assert.equal(parsePendingSignupAgreement('{broken'), null);
  assert.equal(parsePendingSignupAgreement(JSON.stringify({ version: 1, acceptedAt: 1, documents: [{ slug: 'terms', version: 3 }] })), null);
  assert.equal(parsePendingSignupAgreement(JSON.stringify({ version: 1, acceptedAt: 1, documents: [{ slug: 'terms', version: 3 }, { slug: 'privacy', version: 0 }] })), null);
  assert.equal(parsePendingSignupAgreement(JSON.stringify({ version: 1, userId: 'not-a-uuid', acceptedAt: 1, documents: [{ slug: 'terms', version: 3 }, { slug: 'privacy', version: 5 }] })), null);
  assert.equal(parsePendingSignupAgreement(JSON.stringify({ version: 1, userId: null, acceptedAt: 1, documents: [{ slug: 'terms', version: 3 }, { slug: 'privacy', version: 5 }] }))?.userId, null);
});
