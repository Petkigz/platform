import { type R2Config } from './media-r2.ts';
import { scanCourseworkObject } from './coursework-object-scan.ts';
import type { QuarantineInspectionTarget } from './quarantine-inspection.ts';

export type QuarantineScan =
  | { ok: true; outcome: 'clean' | 'infected'; bytes: number }
  | { ok: false; message: string; status: 409 | 502 | 503 };

/** Reads one bounded quarantined object for an owner-only, local, non-mutating
 * scan. The scan does not release quarantine or authorize a future storage read. */
export async function scanQuarantinedCoursework(input: {
  target: QuarantineInspectionTarget;
  config: R2Config;
  socketPath: string;
  fetchImpl?: typeof fetch;
  scan?: typeof import('./coursework-clamav.ts').scanCourseworkBytes;
}): Promise<QuarantineScan> {
  const result = await scanCourseworkObject(input);
  if (!result.ok) return result;
  // An owner-initiated inspection has no trustworthy pre-upload checksum to
  // compare. It still verifies that the scanner receipt matches the bytes read.
  if (result.outcome === 'integrity_mismatch') {
    return { ok: false, status: 409, message: 'The recorded checksum cannot be checked.' };
  }
  return { ok: true, outcome: result.outcome, bytes: result.bytes };
}
