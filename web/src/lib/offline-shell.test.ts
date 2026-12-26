import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import {
  isDownloadsNavigation,
  isOfflineShellAssetRequest,
  isOfflineShellSignOut,
  markOfflineDownloadsShell,
  networkFirstDownloadsNavigation,
  OFFLINE_SHELL_ASSETS,
  OFFLINE_SHELL_CACHE_PREFIX,
  signOutThenDisableOfflineShell,
} from './offline-shell-policy.ts';

const ORIGIN = 'https://learn.example';
const request = (url: string, method = 'GET', mode: RequestMode = 'navigate') => ({ url, method, mode });

test('only a same-origin, query-free GET navigation to /downloads can use the shell fallback', () => {
  assert.equal(isDownloadsNavigation(request(`${ORIGIN}/downloads`), ORIGIN), true);
  assert.equal(isDownloadsNavigation(request(`${ORIGIN}/downloads/`), ORIGIN), true);
  assert.equal(isDownloadsNavigation(request(`${ORIGIN}/downloads?next=/learn`), ORIGIN), false);
  assert.equal(isDownloadsNavigation(request(`${ORIGIN}/downloads/lesson`), ORIGIN), false);
  assert.equal(isDownloadsNavigation(request(`${ORIGIN}/api/offline/key/validate`), ORIGIN), false);
  assert.equal(isDownloadsNavigation(request('https://other.example/downloads'), ORIGIN), false);
  assert.equal(isDownloadsNavigation(request(`${ORIGIN}/downloads`, 'POST'), ORIGIN), false);
  assert.equal(isDownloadsNavigation(request(`${ORIGIN}/downloads`, 'GET', 'cors'), ORIGIN), false);
});

test('the only precached resources are generic, same-origin shell files', () => {
  assert.deepEqual(OFFLINE_SHELL_ASSETS, [
    '/offline-downloads.html',
    '/offline-downloads.css',
    '/offline-downloads.js',
  ]);
  assert.match(OFFLINE_SHELL_CACHE_PREFIX, /^ayahspring-downloads-shell-/u);
  for (const path of OFFLINE_SHELL_ASSETS) {
    assert.equal(isOfflineShellAssetRequest(request(`${ORIGIN}${path}`, 'GET', 'cors'), ORIGIN), true);
  }
  assert.equal(isOfflineShellAssetRequest(request(`${ORIGIN}/api/session`, 'GET', 'cors'), ORIGIN), false);
  assert.equal(isOfflineShellAssetRequest(request(`${ORIGIN}/downloads`, 'GET', 'navigate'), ORIGIN), false);
  assert.equal(isOfflineShellAssetRequest(request(`${ORIGIN}/offline-downloads.js?v=1`, 'GET', 'cors'), ORIGIN), false);
  assert.equal(isOfflineShellAssetRequest(request(`${ORIGIN}/offline-downloads.js`, 'POST', 'cors'), ORIGIN), false);
});

test('the network response, including redirects and errors, wins; fallback is only for rejected fetches', async () => {
  const downloadNavigation = new Request(`${ORIGIN}/downloads`);
  const cached = new Response('generic shell');
  let fallbackCalls = 0;
  const fallback = async () => {
    fallbackCalls += 1;
    return cached;
  };

  const redirect = new Response(null, { status: 302, headers: { location: '/sign-in?next=/downloads' } });
  assert.equal(await networkFirstDownloadsNavigation(downloadNavigation, async () => redirect, fallback), redirect);
  const serverError = new Response('server error', { status: 503 });
  assert.equal(await networkFirstDownloadsNavigation(downloadNavigation, async () => serverError, fallback), serverError);
  assert.equal(fallbackCalls, 0);
  assert.equal(await networkFirstDownloadsNavigation(downloadNavigation, async () => { throw Error('offline'); }, fallback), cached);
  assert.equal(fallbackCalls, 1);
});

test('a cached shell is marked only for the fallback response and stale entity headers are removed', async () => {
  const cached = new Response('<!doctype html><html lang="en" dir="ltr">', {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-length': '41',
      etag: 'old-version',
    },
  });
  const marked = await markOfflineDownloadsShell(cached);
  assert.match(await marked.text(), /<html data-offline-shell="true" lang="en"/u);
  assert.equal(marked.headers.get('cache-control'), 'no-store');
  assert.equal(marked.headers.get('content-length'), null);
  assert.equal(marked.headers.get('etag'), null);

  const invalid = await markOfflineDownloadsShell(new Response('<html><body>not the shell</body></html>'));
  assert.equal(invalid.type, 'error');
});

test('sign-out is forwarded and disables the shell only after a successful response', async () => {
  assert.equal(isOfflineShellSignOut(request(`${ORIGIN}/sign-out`, 'POST'), ORIGIN), true);
  assert.equal(isOfflineShellSignOut(request(`${ORIGIN}/sign-out`, 'GET'), ORIGIN), false);
  assert.equal(isOfflineShellSignOut(request('https://other.example/sign-out', 'POST'), ORIGIN), false);

  const post = new Request(`${ORIGIN}/sign-out`, { method: 'POST' });
  let disabled = 0;
  const success = new Response('signed out', { status: 200 });
  assert.equal(await signOutThenDisableOfflineShell(post, async () => success, async () => { disabled += 1; }), success);
  assert.equal(disabled, 1);
  const redirected = new Response(null, { status: 302, headers: { location: '/' } });
  await signOutThenDisableOfflineShell(post, async () => redirected, async () => { disabled += 1; });
  assert.equal(disabled, 2);
  const refusal = new Response('not signed out', { status: 503 });
  await signOutThenDisableOfflineShell(post, async () => refusal, async () => { disabled += 1; });
  assert.equal(disabled, 2);
  await assert.rejects(
    () => signOutThenDisableOfflineShell(post, async () => { throw Error('network'); }, async () => { disabled += 1; }),
    /network/u,
  );
  assert.equal(disabled, 2);
});

test('the offline response is generic, local-only and not mounted from its public asset URL', () => {
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
  const page = read('../app/downloads/page.tsx');
  const shellRegistration = read('../app/downloads/offline-shell-registration.tsx');
  const learnPage = read('../app/learn/page.tsx');
  const list = read('../app/downloads/downloads-list.tsx');
  const onlineList = read('../app/downloads/online-downloads-list.tsx');
  const entry = read('../offline-downloads-entry.tsx');
  const shellMessages = read('../app/downloads/offline-shell-messages.ts');
  const html = read('../../public/offline-downloads.html');
  const worker = read('../worker/offline-downloads-service-worker.ts');
  const middleware = read('../middleware.ts');

  assert.match(page, /if \(!user\) redirect\('\/sign-in\?next=\/downloads'\)/u);
  assert.match(page, /OfflineShellRegistration enabled=\{offlineOn === true\}/u);
  assert.match(shellRegistration, /registerOfflineShell\(serviceWorkers, origin\)/u);
  assert.match(shellRegistration, /disableOfflineShell\(serviceWorkers, cacheStorage, origin\)/u);
  assert.match(learnPage, /<a href="\/downloads">\{t\('learn\.onDevice'\)\}<\/a>/u);
  assert.doesNotMatch(learnPage, /<Link href="\/downloads">/u, 'offline entry uses a document navigation, not an RSC transition');
  assert.doesNotMatch(list, /createClient|supabase/u);
  assert.match(list, /if \(!onForget\) return/u);
  assert.match(list, /\{onForget &&/u, 'server-side removal is absent in the offline shell');
  assert.match(onlineList, /forget_offline_lesson/u, 'online removal still uses the authenticated RPC');
  assert.match(entry, /document\.documentElement\.dataset\.offlineShell === 'true'/u);
  assert.match(shellMessages, /offline behavior still needs device verification/u);
  assert.doesNotMatch(entry, /createClient|supabase|OfflineDevices|api\/session/u);
  assert.match(html, /src="\/offline-downloads\.js"/u);
  assert.ok(middleware.includes('sw\\\\.js$'), 'the worker asset bypasses session-refresh middleware');
  assert.ok(middleware.includes('offline-downloads\\\\.(?:html|css|js)$'), 'shell assets bypass session-refresh middleware');
  assert.doesNotMatch(html, /https?:\/\//u, 'the shell has no external resource dependency');
  assert.doesNotMatch(html, /data-offline-shell/u, 'direct asset navigation does not get the fallback marker');
  assert.match(worker, /markOfflineDownloadsShell/u);
  assert.match(worker, /credentials: 'omit'/u, 'static shell files are fetched without session cookies');
  assert.match(worker, /isOfflineShellSignOut/u, 'successful sign-out purges the local shell');
  assert.doesNotMatch(worker, /\/api\//u, 'API responses are not cached by this worker');
});
