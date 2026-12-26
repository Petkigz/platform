import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { en } from './i18n/messages/en.ts';

test('coursework confirmation scans before availability and keeps the conservative legacy-file warning', () => {
  const teacher = readFileSync(new URL('../app/teach/[courseId]/assignments/assignment-manager.tsx', import.meta.url), 'utf8');
  const words = readFileSync(new URL('./assignment-edit.ts', import.meta.url), 'utf8');
  const owner = readFileSync(new URL('../app/admin/coursework/page.tsx', import.meta.url), 'utf8');
  const route = readFileSync(new URL('../app/api/media/route.ts', import.meta.url), 'utf8');
  const confirmation = readFileSync(new URL('./coursework-upload-scan.ts', import.meta.url), 'utf8');
  const scanner = readFileSync(new URL('./coursework-object-scan.ts', import.meta.url), 'utf8');
  const verification = readFileSync(new URL('./media-verify.ts', import.meta.url), 'utf8');

  assert.doesNotMatch(teacher, /file-viewer\s+path is not connected yet/);
  // Existing/hosted rows and the deployed scanner remain unverified, so the
  // screens keep the warning until a real scanner and R2 path have been tested.
  assert.match(en['tasg.filesNote'], /Files are not currently scanned for malware/);
  assert.match(en['tasg.unscanned'], /have not been scanned for malware/);
  assert.match(teacher, /\{words\.form\.filesNote\}/);
  assert.match(teacher, /<p className="notice warn">\{words\.files\.unscanned\}<\/p>/);
  assert.match(words, /filesNote: t\('tasg\.filesNote'\)/);
  assert.match(words, /unscanned: t\('tasg\.unscanned'\)/);
  assert.match(owner, /have not been scanned for malware/);

  assert.match(route, /confirmCourseworkUploadWithScan/);
  assert.match(route, /COURSEWORK_CLAMAV_SOCKET/);
  assert.match(route, /malwareScanned: true/);
  assert.match(route, /contentVerified: true/);
  assert.doesNotMatch(route, /mode: 'coursework'/);
  assert.match(confirmation, /coursework_upload_scan_target_from_server/);
  assert.match(confirmation, /expectedSha256: target\.checksum/);
  assert.match(confirmation, /quarantine_coursework_upload_from_server/);
  assert.match(scanner, /integrity_mismatch/);
  assert.match(scanner, /redirect: 'error'/);
  assert.match(scanner, /result\.sha256 !== actualSha256/);
  assert.match(verification, /same-size replacement/);
  assert.match(verification, /Coursework hand-ins use the/);
});
