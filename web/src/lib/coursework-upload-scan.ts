import type { SupabaseClient } from '@supabase/supabase-js';

import { COURSEWORK_SCAN_MAX_BYTES } from './coursework-clamav.ts';
import { scanCourseworkObject } from './coursework-object-scan.ts';
import { masterKeyAssetId, type R2Config } from './media-r2.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SHA256 = /^[a-f0-9]{64}$/;

type UploadScanTarget = {
  asset_id: string;
  storage_backend: string;
  master_bucket: string;
  master_key: string;
  declared_bytes: number | string;
  checksum: string;
  status: string;
};

export type UploadScanConfirmation =
  | { ok: true; attachmentId: string; scannedBytes: number }
  | { ok: false; status: 409 | 502 | 503; message: string; held?: boolean };

function parseUploadScanTarget(value: unknown, assetId: string): UploadScanTarget | null {
  if (!Array.isArray(value) || value.length !== 1 || !value[0] || typeof value[0] !== 'object' || Array.isArray(value[0])) {
    return null;
  }
  const row = value[0] as Record<string, unknown>;
  if (typeof row.asset_id !== 'string' || row.asset_id.toLowerCase() !== assetId.toLowerCase() ||
      row.storage_backend !== 'r2' || typeof row.master_bucket !== 'string' || !row.master_bucket.trim() ||
      typeof row.master_key !== 'string' || !row.master_key.trim() ||
      !((typeof row.declared_bytes === 'number' && Number.isSafeInteger(row.declared_bytes) && row.declared_bytes > 0) ||
        (typeof row.declared_bytes === 'string' && /^[1-9][0-9]*$/.test(row.declared_bytes) && Number.isSafeInteger(Number(row.declared_bytes)))) ||
      typeof row.checksum !== 'string' || !SHA256.test(row.checksum) ||
      (row.status !== 'pending' && row.status !== 'available')) {
    return null;
  }
  const bytes = Number(row.declared_bytes);
  if (bytes > COURSEWORK_SCAN_MAX_BYTES) return null;
  try {
    if (masterKeyAssetId(row.master_key).toLowerCase() !== assetId.toLowerCase()) return null;
  } catch {
    return null;
  }
  return row as UploadScanTarget;
}

/**
 * The only application path that makes a coursework upload available. It reads
 * the target through a server-only, actor-checking RPC, scans the exact bounded
 * R2 object, and calls either the clean confirmation or quarantine RPC. Scanner
 * errors and malformed responses fail closed without changing the database.
 */
export async function confirmCourseworkUploadWithScan(input: {
  client: Pick<SupabaseClient, 'rpc'>;
  actorId: string;
  assetId: string;
  config: R2Config;
  socketPath: string;
  fetchImpl?: typeof fetch;
  scan?: typeof scanCourseworkObject;
}): Promise<UploadScanConfirmation> {
  if (!UUID.test(input.actorId) || !UUID.test(input.assetId)) {
    return { ok: false, status: 409, message: 'The file could not be checked.' };
  }

  let targetResult: { data: unknown; error: unknown };
  try {
    targetResult = await input.client.rpc('coursework_upload_scan_target_from_server', {
      p_actor: input.actorId,
      p_asset_id: input.assetId,
    });
  } catch {
    return { ok: false, status: 503, message: 'The file could not be checked. Refresh the file list before trying again.' };
  }
  if (targetResult.error) {
    return { ok: false, status: 409, message: 'The file is not available for confirmation. Refresh the file list before trying again.' };
  }
  const target = parseUploadScanTarget(targetResult.data, input.assetId);
  if (!target) {
    return { ok: false, status: 502, message: 'The upload record could not be checked. Refresh the file list before trying again.' };
  }

  let scanned: Awaited<ReturnType<typeof scanCourseworkObject>>;
  try {
    scanned = await (input.scan ?? scanCourseworkObject)({
      target,
      config: input.config,
      socketPath: input.socketPath,
      expectedSha256: target.checksum,
      fetchImpl: input.fetchImpl,
    });
  } catch {
    return { ok: false, status: 503, message: 'The local scanner failed. No file was confirmed.' };
  }
  if (!scanned || typeof scanned !== 'object' || !('ok' in scanned)) {
    return { ok: false, status: 503, message: 'The local scanner did not return a usable result.' };
  }
  if (!scanned.ok) return scanned;
  if (!Number.isSafeInteger(scanned.bytes) || scanned.bytes !== Number(target.declared_bytes) ||
      !SHA256.test(scanned.sha256) ||
      (scanned.outcome === 'clean' && scanned.sha256 !== target.checksum) ||
      (scanned.outcome === 'integrity_mismatch' && scanned.sha256 === target.checksum) ||
      !['clean', 'infected', 'integrity_mismatch'].includes(scanned.outcome)) {
    return { ok: false, status: 503, message: 'The local scanner did not return a usable result.' };
  }

  if (scanned.outcome === 'infected' || scanned.outcome === 'integrity_mismatch') {
    let quarantined: { data: unknown; error: unknown };
    try {
      quarantined = await input.client.rpc('quarantine_coursework_upload_from_server', {
        p_actor: input.actorId,
        p_asset_id: input.assetId,
        p_bucket: target.master_bucket,
        p_key: target.master_key,
        p_bytes: scanned.bytes,
        p_scanned_sha256: scanned.sha256,
        p_outcome: scanned.outcome,
      });
    } catch {
      return { ok: false, status: 503, message: 'The file could not be placed in the private review queue. It was not made available.' };
    }
    if (quarantined.error || quarantined.data !== true) {
      return { ok: false, status: 503, message: 'The file could not be placed in the private review queue. It was not made available.' };
    }
    return {
      ok: false,
      status: 409,
      held: true,
      message: 'The file is held for private manual review and is not available.',
    };
  }

  let confirmed: { data: unknown; error: unknown };
  try {
    confirmed = await input.client.rpc('confirm_coursework_upload_from_server', {
      p_actor: input.actorId,
      p_asset_id: input.assetId,
      p_bucket: target.master_bucket,
      p_key: target.master_key,
      p_bytes: scanned.bytes,
      p_scanned_sha256: scanned.sha256,
    });
  } catch {
    return { ok: false, status: 503, message: 'The file was scanned but its confirmation could not be verified. Refresh before trying again.' };
  }
  if (confirmed.error) {
    return { ok: false, status: 409, message: 'The file was scanned but its confirmation could not be verified. Refresh before trying again.' };
  }
  const attachmentId = typeof confirmed.data === 'string' ? confirmed.data : '';
  if (!UUID.test(attachmentId)) {
    return { ok: false, status: 502, message: 'The scan was completed but the attachment could not be verified. Refresh before trying again.' };
  }
  return { ok: true, attachmentId, scannedBytes: scanned.bytes };
}

export { parseUploadScanTarget };
