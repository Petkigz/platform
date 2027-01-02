import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

import { OFFLINE_SHELL_ASSETS, OFFLINE_SHELL_CACHE_PREFIX } from './offline-shell-policy.ts';

const ORIGIN = 'https://learn.example';
const BUILD_ID = 'worker-test';
type NavigationRequest = { url: string; method: string; mode: string };
type WorkerEvent = {
  request?: Request | NavigationRequest;
  data?: unknown;
  waitUntil?: (promise: Promise<unknown>) => void;
  respondWith?: (response: Response | Promise<Response>) => void;
};
type WorkerListener = (event: WorkerEvent) => void;

function urlOf(input: unknown): URL {
  if (typeof input === 'string') return new URL(input, ORIGIN);
  if (input instanceof URL) return input;
  if (input && typeof input === 'object' && 'url' in input) {
    return new URL(String(input.url), ORIGIN);
  }
  throw new Error('The service worker passed an unsupported request to fetch/cache.');
}

function cacheKey(input: unknown): string {
  return urlOf(input).href;
}

test('the bundled service worker precaches only the generic shell and falls back safely', async () => {
  const workerSource = fileURLToPath(new URL('../worker/offline-downloads-service-worker.ts', import.meta.url));
  const compiled = await build({
    entryPoints: [workerSource],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    write: false,
    define: { __OFFLINE_DOWNLOADS_BUILD_ID__: JSON.stringify(BUILD_ID) },
  });
  const script = compiled.outputFiles[0]?.text;
  assert.ok(script, 'worker bundle was produced');

  const fetchLog: { path: string; method: string; credentials?: string; cache?: string }[] = [];
  let networkOffline = false;
  const networkFetch = async (input: unknown, init?: RequestInit): Promise<Response> => {
    const url = urlOf(input);
    const request = input && typeof input === 'object' ? input as Partial<Request> : {};
    const method = init?.method ?? request.method ?? 'GET';
    fetchLog.push({
      path: url.pathname,
      method,
      credentials: request.credentials,
      cache: init?.cache,
    });

    if (url.pathname === '/offline-downloads.html') {
      return new Response('<!doctype html><html lang="en" dir="ltr"><body>generic shell</body></html>', {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'content-length': '83',
          etag: 'precache-etag',
        },
      });
    }
    if (url.pathname === '/offline-downloads.css') return new Response('shell styles');
    if (url.pathname === '/offline-downloads.js') return new Response('shell app');
    if (url.pathname === '/downloads') {
      if (networkOffline) throw new Error('offline');
      return new Response('personalized signed-in HTML', { status: 200 });
    }
    if (url.pathname === '/sign-out') {
      return new Response(null, { status: 302, headers: { location: '/' } });
    }
    return new Response('not found', { status: 404 });
  };

  const stores = new Map<string, Map<string, Response>>();
  const cacheStorage = {
    async open(name: string) {
      let entries = stores.get(name);
      if (!entries) {
        entries = new Map();
        stores.set(name, entries);
      }
      return {
        async addAll(requests: Request[]) {
          const staged: [string, Response][] = [];
          for (const request of requests) {
            const response = await networkFetch(request);
            if (!response.ok) throw new Error(`Precache failed with ${response.status}.`);
            staged.push([cacheKey(request), response.clone()]);
          }
          for (const [key, response] of staged) entries!.set(key, response);
        },
        async match(input: unknown) {
          return entries!.get(cacheKey(input))?.clone();
        },
      };
    },
    async keys() {
      return [...stores.keys()];
    },
    async delete(name: string) {
      return stores.delete(name);
    },
  };

  const listeners = new Map<string, WorkerListener>();
  let skippedWaiting = 0;
  let claimedClients = 0;
  let unregistered = 0;
  const scope: Record<string, unknown> = {
    location: { origin: ORIGIN },
    caches: cacheStorage,
    Request,
    Response,
    Headers,
    URL,
    fetch: networkFetch,
    skipWaiting: async () => { skippedWaiting += 1; },
    clients: { claim: async () => { claimedClients += 1; } },
    registration: { unregister: async () => { unregistered += 1; return true; } },
    addEventListener: (type: string, listener: WorkerListener) => listeners.set(type, listener),
  };
  runInNewContext(script, scope);

  const dispatch = (type: string, event: WorkerEvent) => {
    const listener = listeners.get(type);
    assert.ok(listener, `worker registered its ${type} handler`);
    listener(event);
  };
  const withWaitUntil = async (type: 'install' | 'activate') => {
    let pending: Promise<unknown> | undefined;
    dispatch(type, { waitUntil: (promise) => { pending = promise; } });
    assert.ok(pending, `${type} work is attached to the event`);
    await pending;
  };
  const navigation = (path: string, method = 'GET'): NavigationRequest => ({
    url: new URL(path, ORIGIN).href,
    method,
    mode: method === 'GET' ? 'navigate' : 'navigate',
  });
  const fetchEvent = async (request: Request | NavigationRequest) => {
    let response: Response | Promise<Response> | undefined;
    dispatch('fetch', { request, respondWith: (value) => { response = value; } });
    return response ? await response : undefined;
  };

  await cacheStorage.open(`${OFFLINE_SHELL_CACHE_PREFIX}old`);
  await withWaitUntil('install');
  assert.equal(skippedWaiting, 1);
  const expectedCache = `${OFFLINE_SHELL_CACHE_PREFIX}${BUILD_ID}`;
  assert.deepEqual(await cacheStorage.keys(), [`${OFFLINE_SHELL_CACHE_PREFIX}old`, expectedCache]);
  assert.deepEqual(
    fetchLog.filter((entry) => entry.path.startsWith('/offline-downloads.')).map((entry) => entry.path).sort(),
    [...OFFLINE_SHELL_ASSETS].sort(),
  );
  assert.ok(
    fetchLog.filter((entry) => entry.path.startsWith('/offline-downloads.')).every((entry) => entry.credentials === 'omit'),
    'precache fetches omit session cookies',
  );

  await withWaitUntil('activate');
  assert.equal(claimedClients, 1);
  assert.deepEqual(await cacheStorage.keys(), [expectedCache], 'activation drops only old shell caches');

  const cache = await cacheStorage.open(expectedCache);
  const online = await fetchEvent(navigation('/downloads'));
  assert.equal(await online?.text(), 'personalized signed-in HTML');
  assert.equal(await cache.match(`${ORIGIN}/downloads`), undefined, 'online personalized HTML is never cached');
  assert.ok(fetchLog.some((entry) => entry.path === '/downloads' && entry.cache === 'no-store'));

  networkOffline = true;
  const offline = await fetchEvent(navigation('/downloads'));
  assert.equal(offline?.status, 200);
  assert.match(await offline!.text(), /data-offline-shell="true"/u);
  assert.equal(offline?.headers.get('cache-control'), 'no-store');

  const apiRequest = { url: new URL('/api/session', ORIGIN).href, method: 'GET', mode: 'cors' };
  assert.equal(await fetchEvent(apiRequest), undefined, 'API requests pass through without cache handling');
  assert.equal(fetchLog.some((entry) => entry.path === '/api/session'), false);

  const directAsset = await fetchEvent(navigation('/offline-downloads.html'));
  assert.ok(directAsset);
  assert.doesNotMatch(await directAsset.text(), /data-offline-shell/u, 'a direct public asset is not marked as the app fallback');

  const signedOut = await fetchEvent(navigation('/sign-out', 'POST'));
  assert.equal(signedOut?.status, 302);
  assert.equal(unregistered, 1);
  assert.deepEqual(await cacheStorage.keys(), [], 'successful sign-out removes the shell cache');
  const afterSignOut = await fetchEvent(navigation('/downloads'));
  assert.equal(afterSignOut?.type, 'error', 'the disabled worker cannot return the shell after sign-out');
});
