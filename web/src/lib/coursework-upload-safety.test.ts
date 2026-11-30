import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { en } from './i18n/messages/en.ts';

test('coursework UI describes the working file path without claiming a malware scan', () => {
  const teacher = readFileSync(new URL('../app/teach/[courseId]/assignments/assignment-manager.tsx', import.meta.url), 'utf8');
  const words = readFileSync(new URL('./assignment-edit.ts', import.meta.url), 'utf8');
  const owner = readFileSync(new URL('../app/admin/coursework/page.tsx', import.meta.url), 'utf8');
  const route = readFileSync(new URL('../app/api/media/route.ts', import.meta.url), 'utf8');
  const verification = readFileSync(new URL('./media-verify.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(teacher, /file-viewer\s+path is not connected yet/);
  // The teacher's page is in the reader's language since 2026-11-30: the two
  // sentences are `tasg.filesNote` (under the form) and `tasg.unscanned`
  // (above the files of a piece of work), and the list prints both.
  assert.match(en['tasg.filesNote'], /Files are not currently scanned for malware/);
  assert.match(en['tasg.unscanned'], /have not been scanned for malware/);
  assert.match(teacher, /\{words\.form\.filesNote\}/);
  assert.match(teacher, /<p className="notice warn">\{words\.files\.unscanned\}<\/p>/);
  assert.match(words, /filesNote: t\('tasg\.filesNote'\)/);
  assert.match(words, /unscanned: t\('tasg\.unscanned'\)/);
  assert.match(owner, /have not been scanned for malware/);
  assert.match(route, /contentVerified: false/);
  assert.match(route, /malwareScanned: false/);
  assert.match(verification, /same-size replacement/);
  assert.match(verification, /coursework transition is reserved to the server/);
});
