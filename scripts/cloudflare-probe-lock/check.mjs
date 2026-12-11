// Fail closed when the isolated, data-free Cloudflare probe stops representing
// the web application. The main manifest is now a three-workspace web/mobile
// repo; this probe deliberately excludes the native mobile workspace, but it
// includes the shared learning-core workspace that web imports.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const root = read('package.json');
const web = read('web/package.json');
const learningCore = read('packages/learning-core/package.json');
const candidateRoot = read('scripts/cloudflare-probe-lock/package.json');
const candidateWeb = read('scripts/cloudflare-probe-lock/web-package.json');
const candidateLock = read('scripts/cloudflare-probe-lock/package-lock.json');

assert.deepEqual(root.workspaces, ['web', 'mobile', 'packages/learning-core'], 'review the isolated probe if application workspaces change');
assert.deepEqual(Object.keys(root.devDependencies).sort(), [
  '@electric-sql/pglite', 'esbuild', 'fake-indexeddb', 'jsdom', 'pg',
].sort(), 'review the isolated probe if root development dependencies change');
assert.deepEqual(root.overrides, {
  '@expo/fingerprint': { minimatch: '11.0.12' },
  'react-native-gesture-handler': '3.3.0',
  'react-native-reanimated': '4.7.1',
  'react-native-worklets': '0.13.0',
}, 'review the isolated probe when the app override boundary changes');
assert.equal(learningCore.name, '@ayahspring/learning-core');
assert.equal(web.dependencies['@ayahspring/learning-core'], '*');

const probeRoot = {
  name: root.name,
  version: root.version,
  private: root.private,
  type: root.type,
  description: root.description,
  devDependencies: Object.fromEntries(
    ['@electric-sql/pglite', 'esbuild', 'jsdom', 'pg'].map((name) => [name, root.devDependencies[name]]),
  ),
  workspaces: ['web', 'packages/learning-core'],
  overrides: { '@opennextjs/cloudflare': { glob: '14.0.6' } },
};
assert.deepEqual(candidateRoot, probeRoot, 'isolated probe root must match reviewed app metadata and web-only dependencies');
assert.deepEqual(candidateLock.packages?.['']?.workspaces, candidateRoot.workspaces, 'probe lock workspaces differ from the isolated manifest');
assert.equal(candidateLock.packages?.['web']?.dependencies?.['@ayahspring/learning-core'], '*');
assert.equal(candidateLock.packages?.['node_modules/@ayahspring/learning-core']?.link, true, 'probe lock must link the shared learning core workspace');
assert.equal(candidateLock.packages?.['packages/learning-core']?.name, learningCore.name, 'probe lock must record the shared learning core package');

// The app moved to the probe's version on 2026-11-23, when 16.0.0–16.4.4 was
// reported as affected by seven advisories. The two are the same now, and
// this still fails when either moves without the other being looked at.
assert.equal(web.dependencies.next, '16.4.5', 'revisit the experimental Next version when the app changes');
assert.equal(candidateWeb.dependencies.next, '16.4.5');
assert.equal(candidateWeb.devDependencies['@opennextjs/cloudflare'], '1.20.17');
assert.equal(candidateWeb.devDependencies.wrangler, '4.162.0');
candidateWeb.dependencies.next = web.dependencies.next;
delete candidateWeb.devDependencies['@opennextjs/cloudflare'];
delete candidateWeb.devDependencies.wrangler;
assert.deepEqual(candidateWeb, web, 'web manifest differs beyond reviewed probe dependencies');
console.log('Probe manifests match the app web workspace and shared learning core; the native mobile workspace is deliberately excluded.');
