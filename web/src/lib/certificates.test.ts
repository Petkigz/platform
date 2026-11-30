import assert from 'node:assert/strict';
import test from 'node:test';
import {
  fetchCertificateAdminRecords,
  fetchCertificateCandidates,
  fetchCertificatePolicy,
  fetchCertificateShelfStanding,
  issueCertificate,
  revokeCertificate,
} from './certificates.ts';
import type { SupabaseClient } from '@supabase/supabase-js';

function rpcClient(response: { data: unknown; error: { message: string } | null }) {
  const calls: { fn: string; args?: Record<string, unknown> }[] = [];
  const client = {
    rpc: async (fn: string, args?: Record<string, unknown>) => {
      calls.push({ fn, args });
      return response;
    },
  } as unknown as SupabaseClient;
  return { client, calls };
}

test('certificate candidate queue uses its staff-checked RPC', async () => {
  const candidates = [{ enrolment_id: 'enrol-1' }];
  const { client, calls } = rpcClient({ data: candidates, error: null });
  assert.deepEqual(await fetchCertificateCandidates(client), candidates);
  assert.deepEqual(calls, [{ fn: 'list_certificate_issuance_candidates', args: undefined }]);
});

test('admin certificate register uses its staff-checked RPC', async () => {
  const records = [{ certificate_id: 'cert-1', status: 'issued' }];
  const { client, calls } = rpcClient({ data: records, error: null });
  assert.deepEqual(await fetchCertificateAdminRecords(client), records);
  assert.deepEqual(calls, [{ fn: 'list_certificate_admin_records', args: undefined }]);
});

test('issuance passes enrolment only; it never sends an actor id', async () => {
  const { client, calls } = rpcClient({ data: 'AS-2026-00000001', error: null });
  const result = await issueCertificate(client, { enrolmentId: 'enrol-1' });
  assert.deepEqual(result, { ok: true, certificateNumber: 'AS-2026-00000001' });
  assert.deepEqual(calls, [{
    fn: 'issue_certificate_for_session',
    args: { p_enrolment_id: 'enrol-1' },
  }]);
});

test('revocation requires a reason before the RPC', async () => {
  const { client, calls } = rpcClient({ data: null, error: null });
  assert.equal((await revokeCertificate(client, { certificateId: 'cert-1', reason: '  ' })).ok, false);
  assert.equal(calls.length, 0);
});

test('revocation trims its reason and sends no actor id', async () => {
  const { client, calls } = rpcClient({ data: null, error: null });
  assert.deepEqual(await revokeCertificate(client, { certificateId: 'cert-1', reason: '  Issued in error  ' }), { ok: true });
  assert.deepEqual(calls, [{
    fn: 'revoke_certificate_for_session',
    args: { p_certificate_id: 'cert-1', p_reason: 'Issued in error' },
  }]);
});

test('the shelf standing is six numbers, and a missing one is zero', async () => {
  const { client, calls } = rpcClient({
    data: { publishedVersions: 2, issuingVersions: '1', waiting: 3, finishedWithout: 4, issued: 5 },
    error: null,
  });
  assert.deepEqual(await fetchCertificateShelfStanding(client), {
    publishedVersions: 2,
    issuingVersions: 1,
    waiting: 3,
    finishedWithout: 4,
    issued: 5,
    revoked: 0,
  });
  assert.deepEqual(calls, [{ fn: 'certificate_shelf_standing', args: undefined }]);
});

test('a shelf that cannot explain itself still lists what is there', async () => {
  const { client } = rpcClient({ data: null, error: { message: 'permission denied' } });
  assert.equal(await fetchCertificateShelfStanding(client), null);
});

test('a version that has never said anything promises nothing', async () => {
  const seen: { table?: string; versionId?: string } = {};
  const client = {
    from: (table: string) => {
      seen.table = table;
      const chain = {
        select: () => chain,
        eq: (_column: string, value: string) => {
          seen.versionId = value;
          return chain;
        },
        maybeSingle: async () => ({ data: null, error: null }),
      };
      return chain;
    },
  } as unknown as SupabaseClient;

  assert.deepEqual(await fetchCertificatePolicy(client, 'version-1'), {
    enabled: false,
    templateVersion: null,
  });
  assert.equal(seen.table, 'course_completion_policies');
  assert.equal(seen.versionId, 'version-1');
});
