import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('offline downloads book and verify the specific selected resource', () => {
  const player = readFileSync(new URL('../app/_shared/rendition-player.tsx', import.meta.url), 'utf8');
  const route = readFileSync(new URL('../app/api/media/download/route.ts', import.meta.url), 'utf8');
  assert.match(player, /save_offline_lesson_for_resource/);
  assert.match(player, /p_resource_id: resourceId/);
  assert.match(player, /save: String\(saved\.downloadId/);
  assert.match(route, /offline_booking_matches_resource/);
  assert.match(route, /p_download_id: saveId/);
  assert.match(route, /p_resource_id: chosenResource\.id/);
  assert.match(route, /matchesBooking !== true/);
});

test('vault keys require current entitlement beyond row visibility', () => {
  const route = readFileSync(new URL('../app/api/offline/key/route.ts', import.meta.url), 'utf8');
  assert.match(route, /offline_save_key_allowed/);
  assert.match(route, /allowed !== true/);
  assert.match(route, /Access to this saved lesson could not be checked/);
});

test('offline playback uses the cached key and the online refresh endpoint is keyless', () => {
  const offline = readFileSync(new URL('./offline.ts', import.meta.url), 'utf8');
  const keyRoute = readFileSync(new URL('../app/api/offline/key/route.ts', import.meta.url), 'utf8');
  const validateRoute = readFileSync(new URL('../app/api/offline/key/validate/route.ts', import.meta.url), 'utf8');
  assert.match(offline, /fetchSaveKey\(lesson\.downloadId\)/);
  const open = offline.slice(offline.indexOf('export async function openSavedLesson('), offline.indexOf('/** Remove the local bytes'));
  assert.match(open, /unwrapSaveKey\(record\)/);
  assert.match(open, /validateSavedLease\(record\.downloadId\)/);
  assert.doesNotMatch(open, /fetchSaveKey\(/);
  assert.match(keyRoute, /serverTime: new Date\(\)\.toISOString\(\)/);
  assert.match(validateRoute, /offline_save_key_allowed/);
  assert.match(validateRoute, /\{ ok: true, expiresAt: decision\.expiresAt, serverTime \}/);
  assert.doesNotMatch(validateRoute, /deriveSaveKey|toBase64Url/);
});

test('the online downloads page stays server-rendered and offline playback uses a separate generic shell', () => {
  const downloads = readFileSync(new URL('../app/downloads/page.tsx', import.meta.url), 'utf8');
  const offline = readFileSync(new URL('./offline.ts', import.meta.url), 'utf8');
  const catalogue = readFileSync(new URL('./i18n/messages/en.ts', import.meta.url), 'utf8');
  const list = readFileSync(new URL('../app/downloads/downloads-list.tsx', import.meta.url), 'utf8');
  const shellEntry = readFileSync(new URL('../offline-downloads-entry.tsx', import.meta.url), 'utf8');
  const worker = readFileSync(new URL('../worker/offline-downloads-service-worker.ts', import.meta.url), 'utf8');
  assert.match(catalogue, /'downloads\.lede':\s+'[^']*a connection is needed to open this page and to check access before each playback/);
  assert.match(catalogue, /'downloads\.needConnection': 'Connect to the internet to open this saved lesson and check access\.'/);
  assert.match(downloads, /t\('downloads\.lede'\)/);
  assert.match(downloads, /OfflineShellRegistration enabled=\{offlineOn === true\}/);
  assert.match(offline, /'needConnection'\);/);
  assert.match(list, /reason \? words\[reason\] : words\.openFailed/);
  assert.doesNotMatch(shellEntry, /downloads\.lede/u);
  assert.match(shellEntry, /document\.documentElement\.dataset\.offlineShell === 'true'/u);
  assert.match(worker, /networkFirstDownloadsNavigation/u);
  assert.match(worker, /fetch\(request, \{ cache: 'no-store' \}\)/u);
  assert.doesNotMatch(worker, /cache\.put\(/u);
});
