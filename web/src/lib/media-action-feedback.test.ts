import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (path: string) => readFileSync(join(here, '..', path), 'utf8');

const moderateForm = read('app/admin/media/moderate-form.tsx');
const moderationRoute = read('app/api/admin/media/route.ts');
const masterPlayer = read('app/_shared/master-player.tsx');
const masterRoute = read('app/api/media/master/route.ts');

test('verification reports pending, server errors and lost connections instead of failing silently', () => {
  assert.match(moderateForm, /REQUEST_TIMEOUT_MS = 30_000/);
  assert.match(moderateForm, /signal: controller\.signal/);
  assert.match(moderateForm, /if \(!res\.ok \|\| json\?\.ok !== true\)/);
  assert.match(moderateForm, /catch \{\s*setTone\('error'\)/);
  assert.match(moderateForm, /Refresh the queue before retrying/);
  assert.match(moderateForm, /role=\{tone === 'error' \? 'alert' : 'status'\}/);
  assert.match(moderateForm, /disabled=\{busy\}/);
  assert.match(moderateForm, /Checking storage…/);
});

test('verification still requires staff and the storage check before confirmation', () => {
  assert.match(moderationRoute, /if \(privileged !== true\)/);
  assert.match(moderationRoute, /confirmMediaUpload\(supabase, assetId, \{ config \}\)/);
});

test('watching reports a slow request, server refusal and media-load failure', () => {
  assert.match(masterPlayer, /REQUEST_TIMEOUT_MS = 15_000/);
  assert.match(masterPlayer, /Opening the file…/);
  assert.match(masterPlayer, /role="alert"/);
  assert.match(masterPlayer, /onError=\{mediaFailed\}/);
  assert.match(masterPlayer, /The link was created, but your browser could not load this media/);
  assert.match(masterPlayer, /signal: controller\.signal/);
});

test('watching still asks the database gate for a target before signing a master URL', () => {
  assert.match(masterRoute, /fetchMasterPreviewTarget\(supabase, assetId\)/);
  assert.match(masterRoute, /if \(!result\.target\)/);
  assert.match(masterRoute, /if \(target\.bucket !== config\.mastersBucket\)/);
});
