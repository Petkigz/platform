import { createHash } from 'node:crypto';

import { scannerTestSamples } from './coursework-clamav-self-test.ts';
import { COURSEWORK_SCAN_MAX_BYTES, scanCourseworkBytes, type CourseworkScanResult } from './coursework-clamav.ts';
import { masterKeyAssetId, presignMasterDownload, type R2Config } from './media-r2.ts';

export type CourseworkObjectTarget = {
  asset_id: string;
  storage_backend: string;
  master_bucket: string;
  master_key: string;
  declared_bytes: number | string;
};

export type CourseworkObjectScan =
  | { ok: true; outcome: 'clean' | 'infected' | 'integrity_mismatch'; bytes: number; sha256: string }
  | { ok: false; message: string; status: 409 | 502 | 503 };

/**
 * Fetch and scan the exact stored coursework object. This is deliberately
 * bounded to the assignment upload ceiling, tests the local daemon before
 * fetching private bytes, and binds its receipt to the bytes actually streamed.
 * It does not release quarantine or prove that any future storage read will be
 * unchanged; the application upload is create-only and normal coursework access
 * additionally requires the matching database receipt.
 */
export async function scanCourseworkObject(input: {
  target: CourseworkObjectTarget;
  config: R2Config;
  socketPath: string;
  /** The value recorded before upload; omitted only for owner quarantine review. */
  expectedSha256?: string;
  fetchImpl?: typeof fetch;
  scan?: typeof scanCourseworkBytes;
}): Promise<CourseworkObjectScan> {
  const { target, config } = input;
  let asset: string;
  try {
    asset = masterKeyAssetId(target.master_key);
  } catch {
    return { ok: false, status: 409, message: 'The file location cannot be checked.' };
  }

  if (asset.toLowerCase() !== target.asset_id.toLowerCase() ||
      target.storage_backend !== 'r2' || target.master_bucket !== config.mastersBucket) {
    return { ok: false, status: 409, message: 'The file location cannot be checked.' };
  }

  const declared = Number(target.declared_bytes);
  if (!Number.isSafeInteger(declared) || declared < 1 || declared > COURSEWORK_SCAN_MAX_BYTES) {
    return { ok: false, status: 409, message: 'The file size is not supported by the scanner.' };
  }

  const expectedSha256 = input.expectedSha256;
  if (expectedSha256 !== undefined && !/^[a-f0-9]{64}$/.test(expectedSha256)) {
    return { ok: false, status: 409, message: 'The recorded checksum cannot be checked.' };
  }

  // EICAR in a plain stream and a ZIP must be detected before any private file
  // is fetched. This is a minimal readiness check, not proof of current
  // signatures, comprehensive format coverage, or safety.
  try {
    for (const bytes of scannerTestSamples()) {
      const test = await (input.scan ?? scanCourseworkBytes)({
        bytes,
        socketPath: input.socketPath,
        timeoutMs: 10_000,
      });
      if (!test || test.outcome !== 'infected' || test.bytes !== bytes.length ||
          test.sha256 !== createHash('sha256').update(bytes).digest('hex')) {
        return { ok: false, status: 503, message: 'The local scanner failed its test. No file was scanned.' };
      }
    }
  } catch {
    return { ok: false, status: 503, message: 'The local scanner failed its test. No file was scanned.' };
  }

  let response: Response;
  try {
    const url = presignMasterDownload(config, target.master_key, { expiresInSeconds: 60 }).url;
    response = await (input.fetchImpl ?? fetch)(url, {
      method: 'GET',
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    return { ok: false, status: 503, message: 'Storage could not be reached. No scan was completed.' };
  }
  if (!response.ok || !response.body) {
    return { ok: false, status: 502, message: 'Storage did not provide the file. No scan was completed.' };
  }

  const length = response.headers.get('content-length');
  if (length === null || !/^[1-9][0-9]*$/.test(length) || Number(length) !== declared) {
    await response.body.cancel().catch(() => {});
    return { ok: false, status: 409, message: 'The reported file size does not match. No scan was completed.' };
  }

  const reader = response.body.getReader();
  const chunks: Buffer[] = [];
  let received = 0;
  try {
    for (;;) {
      const part = await reader.read();
      if (part.done) break;
      received += part.value.byteLength;
      if (received > declared || received > COURSEWORK_SCAN_MAX_BYTES) {
        await reader.cancel().catch(() => {});
        return { ok: false, status: 409, message: 'The received file is too large. No scan was completed.' };
      }
      chunks.push(Buffer.from(part.value));
    }
  } catch {
    await reader.cancel().catch(() => {});
    return { ok: false, status: 503, message: 'The file transfer was interrupted. No scan was completed.' };
  }
  if (received !== declared) {
    return { ok: false, status: 409, message: 'The received file was incomplete. No scan was completed.' };
  }

  const downloaded = Buffer.concat(chunks, received);
  const actualSha256 = createHash('sha256').update(downloaded).digest('hex');
  let result: CourseworkScanResult;
  try {
    result = await (input.scan ?? scanCourseworkBytes)({ bytes: downloaded, socketPath: input.socketPath });
  } catch {
    return { ok: false, status: 503, message: 'The local scanner failed. No file was confirmed.' };
  }

  if (!result || (result.outcome !== 'clean' && result.outcome !== 'infected') ||
      result.bytes !== received || result.sha256 !== actualSha256) {
    return { ok: false, status: 503, message: 'The local scanner did not return a usable result.' };
  }

  if (result.outcome === 'infected') {
    return { ok: true, outcome: 'infected', bytes: received, sha256: actualSha256 };
  }
  if (expectedSha256 !== undefined && actualSha256 !== expectedSha256) {
    return { ok: true, outcome: 'integrity_mismatch', bytes: received, sha256: actualSha256 };
  }
  return { ok: true, outcome: 'clean', bytes: received, sha256: actualSha256 };
}
