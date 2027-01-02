import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SupabaseClient } from '@supabase/supabase-js';

import {
  fetchNativeCertificates,
  normaliseNativeCertificateNumber,
  verifyNativeCertificate,
} from './native-certificates.ts';

const certificate = {
  id: 'certificate-1',
  certificate_number: 'AS-2026-00000001',
  status: 'issued',
  issued_at: '2026-10-15T00:00:00Z',
  course_title: 'Foundations',
  course_version_number: 2,
  course_language: 'en',
  learner_display_name: 'A learner',
  revocation_reason: null,
};

function clientWith(handlers: {
  rows?: unknown;
  rowsError?: boolean;
  verification?: unknown;
  verificationError?: boolean;
}): SupabaseClient {
  return {
    from: () => ({
      select: () => ({
        order: async () => ({
          data: handlers.rows ?? [certificate],
          error: handlers.rowsError ? { message: 'database details stay private' } : null,
        }),
      }),
    }),
    rpc: async () => ({
      data: handlers.verification ?? [{
        valid: true,
        status: 'issued',
        course_title: 'Foundations',
        learner_name: 'A learner',
        issued_on: '2026-10-15T00:00:00Z',
        course_version: 2,
        language: 'en',
        revoked_reason: null,
      }],
      error: handlers.verificationError ? { message: 'database details stay private' } : null,
    }),
  } as unknown as SupabaseClient;
}

test('certificate numbers accept common print and pasted-link formatting', () => {
  assert.equal(normaliseNativeCertificateNumber('as 2026 00000001'), 'AS-2026-00000001');
  assert.equal(normaliseNativeCertificateNumber('https://example.org/verify/as-2026-00000001?from=mail'), 'AS-2026-00000001');
  assert.equal(normaliseNativeCertificateNumber('AS–2026–00000001'), 'AS-2026-00000001');
  assert.equal(normaliseNativeCertificateNumber('AS-2026-0000001'), null);
  assert.equal(normaliseNativeCertificateNumber('https://example.org/verify/other'), null);
  assert.equal(normaliseNativeCertificateNumber('x'.repeat(201)), null);
});

test('certificate shelf reads only the caller-visible RLS rows and validates snapshots', async () => {
  assert.deepEqual(await fetchNativeCertificates(clientWith({})), [{
    id: 'certificate-1',
    certificateNumber: 'AS-2026-00000001',
    status: 'issued',
    issuedAt: '2026-10-15T00:00:00Z',
    courseTitle: 'Foundations',
    courseVersionNumber: 2,
    courseLanguage: 'en',
    learnerDisplayName: 'A learner',
    revocationReason: null,
  }]);
  assert.deepEqual(await fetchNativeCertificates(clientWith({ rows: [{ ...certificate, status: 'unexpected' }] })), []);
  await assert.rejects(fetchNativeCertificates(clientWith({ rowsError: true })), /Certificates could not be loaded/u);
});

test('public lookup distinguishes invalid, missing, revoked, valid, and unavailable answers', async () => {
  assert.deepEqual(await verifyNativeCertificate(clientWith({}), 'as-2026-00000001'), {
    kind: 'found',
    certificate: {
      valid: true,
      status: 'issued',
      certificateNumber: 'AS-2026-00000001',
      courseTitle: 'Foundations',
      learnerName: 'A learner',
      issuedOn: '2026-10-15T00:00:00Z',
      courseVersion: 2,
      language: 'en',
      revokedReason: null,
    },
  });
  assert.deepEqual(await verifyNativeCertificate(clientWith({ verification: [] }), 'AS-2026-00000001'), {
    kind: 'not_found', certificateNumber: 'AS-2026-00000001',
  });
  assert.equal((await verifyNativeCertificate(clientWith({
    verification: [{ valid: false, status: 'revoked', course_title: 'Foundations', learner_name: 'A learner', issued_on: null, course_version: 2, language: 'en', revoked_reason: 'Withdrawn' }],
  }), 'AS-2026-00000001')).kind, 'found');
  assert.equal((await verifyNativeCertificate(clientWith({ verificationError: true }), 'AS-2026-00000001')).kind, 'unavailable');
  assert.equal((await verifyNativeCertificate(clientWith({}), 'not a certificate')).kind, 'invalid_number');
});
