import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyWorkerFailure } from './media-transcode-preview-diagnostics.mjs';

test('worker diagnostic classifier emits only fixed categories', () => {
  const cases = [
    ['R2 is not configured: R2_ACCESS_KEY_ID=<masked>', 'r2-configuration-missing'],
    ['the worker needs MEDIA_WORKER_PASSWORD for account private@example.invalid', 'worker-environment-incomplete'],
    ['the worker could not sign in as private@example.invalid: provider response with private details', 'worker-sign-in-failed'],
    ['delivery.transcode could not be read. Either it is missing or private@example.invalid is not staff.', 'flag-unreadable-or-worker-not-staff'],
    ['the worker identity is not staff; grant it a role', 'worker-not-staff'],
    ['no eligible library master 07b35700-eafa-4406-9b16-94a424f43719', 'asset-not-eligible-for-library-transcoding'],
    ["the row says its master is in 'private-bucket/key' but this worker is configured for another bucket", 'master-bucket-mismatch'],
    ['the object in storage is not the file that was declared: checksum details omitted', 'master-checksum-mismatch'],
    ['the master could not be downloaded from R2 (HTTP 403); private key omitted', 'master-download-failed'],
    ['ffprobe exited 1: media metadata omitted', 'ffprobe-failed'],
    ['ffmpeg could not be started: private runner path omitted', 'ffmpeg-failed'],
    ['R2 refused the upload of private-bucket/key (HTTP 403) private provider detail and credential-like data omitted', 'rendition-upload-http-403'],
    ['R2 refused the upload of private-bucket/key (HTTP 413) large object detail omitted', 'rendition-upload-http-413'],
    ['R2 refused the upload of private-bucket/key without a status code', 'rendition-upload-failed'],
    ['register_media_rendition returned a private database refusal', 'rendition-database-operation-failed'],
    ['transcode_library_candidates returned a private database refusal', 'worker-candidate-query-failed'],
    ['finished with 2 problem(s)', 'rendition-processing-failed'],
    ['an unexpected provider error with private details', 'unclassified-worker-failure'],
  ];

  for (const [output, expected] of cases) {
    const category = classifyWorkerFailure(output);
    assert.equal(category, expected);
    assert.equal(category.includes('private'), false);
    assert.equal(category.includes('07b35700-eafa-4406-9b16-94a424f43719'), false);
  }
});
