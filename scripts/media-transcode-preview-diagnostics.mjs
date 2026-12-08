import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Public Actions logs may report only a fixed failure category. Never return
// worker text: it can contain an account address, asset id, storage key, digest,
// provider response, or media metadata.
const CATEGORIES = [
  [/R2 is not configured:/i, 'r2-configuration-missing'],
  [/the worker needs /i, 'worker-environment-incomplete'],
  [/the worker could not sign in as /i, 'worker-sign-in-failed'],
  [/delivery\.transcode could not be read\./i, 'flag-unreadable-or-worker-not-staff'],
  [/worker identity is not staff|only platform staff may|sign in to register a rendition/i, 'worker-not-staff'],
  [/no eligible library master|not eligible for library transcoding|coursework cannot be encoded as a lesson rendition/i, 'asset-not-eligible-for-library-transcoding'],
  [/row says its master is in|configured for .*refusing rather than reading the wrong bucket/i, 'master-bucket-mismatch'],
  [/object in storage is not the file that was declared/i, 'master-checksum-mismatch'],
  [/master could not be downloaded from R2|R2 returned no body for the master/i, 'master-download-failed'],
  [/ffprobe could not be started|ffprobe exited \d+/i, 'ffprobe-failed'],
  [/ffmpeg could not be started|ffmpeg exited \d+/i, 'ffmpeg-failed'],
  [/R2 refused the upload of/i, 'rendition-upload-failed'],
  [/register_media_rendition|confirm_media_rendition|record_media_rendition_encode|fail_media_rendition/i, 'rendition-database-operation-failed'],
  [/transcode_library_candidates|may_transcode_library_asset/i, 'worker-candidate-query-failed'],
  [/finished with [1-9]\d* problem/i, 'rendition-processing-failed'],
];

export function classifyWorkerFailure(output) {
  const text = typeof output === 'string' ? output : '';
  const uploadStatus = text.match(/R2 refused the upload of .*[(]HTTP ([1-5][0-9]{2})[)]/i)?.[1];
  if (uploadStatus) return `rendition-upload-http-${uploadStatus}`;
  return CATEGORIES.find(([pattern]) => pattern.test(text))?.[1] ?? 'unclassified-worker-failure';
}

// CLI used by the public workflow. It prints exactly one fixed token and never
// echoes file contents, filesystem errors, or arguments back into the log.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const path = process.argv[2];
  let output = '';
  if (path) {
    try {
      output = readFileSync(path, 'utf8');
    } catch {
      // A missing or unreadable temporary log is deliberately indistinguishable
      // from an unclassified worker failure in the public log.
    }
  }
  process.stdout.write(`${classifyWorkerFailure(output)}\n`);
}
