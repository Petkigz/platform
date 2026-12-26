import assert from 'node:assert/strict';
import test from 'node:test';

import type { SupabaseClient } from '@supabase/supabase-js';

import { confirmCourseworkUploadWithScan } from './coursework-upload-scan.ts';
import type { R2Config } from './media-r2.ts';
import type { scanCourseworkObject } from './coursework-object-scan.ts';

const actor = '11111111-1111-4111-8111-111111111111';
const asset = '22222222-2222-4222-8222-222222222222';
const attachment = '33333333-3333-4333-8333-333333333333';
const checksum = 'a'.repeat(64);
const config: R2Config = {
  accountId: 'account',
  credentials: { accessKeyId: 'access', secretAccessKey: 'secret' },
  mastersBucket: 'masters',
  renditionsBucket: 'renditions',
};
const target = {
  asset_id: asset,
  storage_backend: 'r2',
  master_bucket: 'masters',
  master_key: `${asset}/image-jpeg`,
  declared_bytes: 3,
  checksum,
  status: 'pending',
};

function client(responses: Record<string, { data: unknown; error: unknown }>) {
  const calls: Array<{ name: string; args: Record<string, unknown> }> = [];
  const rpc = async (name: string, args: Record<string, unknown>) => {
    calls.push({ name, args });
    return responses[name] ?? { data: null, error: null };
  };
  return { value: { rpc } as unknown as Pick<SupabaseClient, 'rpc'>, calls };
}

const cleanScan = async (): Promise<Awaited<ReturnType<typeof scanCourseworkObject>>> => ({
  ok: true,
  outcome: 'clean',
  bytes: 3,
  sha256: checksum,
});

test('only a clean scan of the server target reaches the trusted confirmation RPC', async () => {
  const db = client({
    coursework_upload_scan_target_from_server: { data: [target], error: null },
    confirm_coursework_upload_from_server: { data: attachment, error: null },
  });
  const scans: unknown[] = [];
  const scan = async (input: Parameters<typeof scanCourseworkObject>[0]) => {
    scans.push(input);
    return cleanScan();
  };
  const result = await confirmCourseworkUploadWithScan({
    client: db.value,
    actorId: actor,
    assetId: asset,
    config,
    socketPath: '/run/clamd.sock',
    scan,
  });

  assert.deepEqual(result, { ok: true, attachmentId: attachment, scannedBytes: 3 });
  assert.deepEqual(db.calls.map((call) => call.name), [
    'coursework_upload_scan_target_from_server',
    'confirm_coursework_upload_from_server',
  ]);
  assert.deepEqual(db.calls[0]?.args, { p_actor: actor, p_asset_id: asset });
  assert.deepEqual(db.calls[1]?.args, {
    p_actor: actor,
    p_asset_id: asset,
    p_bucket: 'masters',
    p_key: `${asset}/image-jpeg`,
    p_bytes: 3,
    p_scanned_sha256: checksum,
  });
  assert.equal((scans[0] as { expectedSha256: string }).expectedSha256, checksum);
  assert.equal((scans[0] as { socketPath: string }).socketPath, '/run/clamd.sock');
});

for (const outcome of ['infected', 'integrity_mismatch'] as const) {
  test(`${outcome} scan is recorded in quarantine and never reaches clean confirmation`, async () => {
    const db = client({
      coursework_upload_scan_target_from_server: { data: [target], error: null },
      quarantine_coursework_upload_from_server: { data: true, error: null },
    });
    const result = await confirmCourseworkUploadWithScan({
      client: db.value,
      actorId: actor,
      assetId: asset,
      config,
      socketPath: '/run/clamd.sock',
      scan: async () => ({ ok: true, outcome, bytes: 3, sha256: 'b'.repeat(64) }),
    });
    assert.deepEqual(result, {
      ok: false,
      status: 409,
      held: true,
      message: 'The file is held for private manual review and is not available.',
    });
    assert.deepEqual(db.calls.map((call) => call.name), [
      'coursework_upload_scan_target_from_server',
      'quarantine_coursework_upload_from_server',
    ]);
    assert.equal(db.calls[1]?.args.p_outcome, outcome);
    assert.equal(db.calls[1]?.args.p_scanned_sha256, 'b'.repeat(64));
  });
}

test('scanner, transfer, and malformed-receipt failures fail closed without a database write', async () => {
  for (const scanResult of [
    { ok: false as const, status: 503 as const, message: 'scanner unavailable' },
    { ok: false as const, status: 409 as const, message: 'size mismatch' },
  ]) {
    const db = client({ coursework_upload_scan_target_from_server: { data: [target], error: null } });
    const result = await confirmCourseworkUploadWithScan({
      client: db.value,
      actorId: actor,
      assetId: asset,
      config,
      socketPath: '/run/clamd.sock',
      scan: async () => scanResult,
    });
    assert.deepEqual(result, scanResult);
    assert.equal(db.calls.length, 1);
  }

  const db = client({ coursework_upload_scan_target_from_server: { data: [target], error: null } });
  const badReceipt = await confirmCourseworkUploadWithScan({
    client: db.value,
    actorId: actor,
    assetId: asset,
    config,
    socketPath: '/run/clamd.sock',
    scan: async () => ({ ok: true, outcome: 'clean', bytes: 2, sha256: checksum }),
  });
  assert.equal(badReceipt.ok, false);
  assert.equal(db.calls.length, 1);
});

test('targets are parsed strictly and only the server-selected object can be scanned', async () => {
  for (const invalid of [
    { ...target, asset_id: actor },
    { ...target, master_key: `33333333-3333-4333-8333-333333333333/image-jpeg` },
    { ...target, storage_backend: 'local' },
    { ...target, declared_bytes: 0 },
    { ...target, checksum: 'not-a-hash' },
    { ...target, status: 'quarantined' },
  ]) {
    const db = client({ coursework_upload_scan_target_from_server: { data: [invalid], error: null } });
    let scanned = false;
    const result = await confirmCourseworkUploadWithScan({
      client: db.value,
      actorId: actor,
      assetId: asset,
      config,
      socketPath: '/run/clamd.sock',
      scan: async () => { scanned = true; return cleanScan(); },
    });
    assert.equal(result.ok, false);
    assert.equal(scanned, false);
    assert.equal(db.calls.length, 1);
  }
});

test('database write failures never claim a scan succeeded or an upload was attached', async () => {
  const db = client({
    coursework_upload_scan_target_from_server: { data: [target], error: null },
    confirm_coursework_upload_from_server: { data: null, error: { message: 'database failed' } },
  });
  const result = await confirmCourseworkUploadWithScan({
    client: db.value,
    actorId: actor,
    assetId: asset,
    config,
    socketPath: '/run/clamd.sock',
    scan: cleanScan,
  });
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.status, 409);
});
