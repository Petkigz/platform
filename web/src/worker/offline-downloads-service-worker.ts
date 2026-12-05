import {
  isDownloadsNavigation,
  isOfflineShellAssetRequest,
  isOfflineShellSignOut,
  markOfflineDownloadsShell,
  networkFirstDownloadsNavigation,
  OFFLINE_SHELL_ASSETS,
  OFFLINE_SHELL_CACHE_PREFIX,
  signOutThenDisableOfflineShell,
} from '../lib/offline-shell-policy.ts';

declare const __OFFLINE_DOWNLOADS_BUILD_ID__: string;

type WaitUntilEvent = { waitUntil(promise: Promise<unknown>): void };
type FetchEvent = WaitUntilEvent & {
  request: Request;
  respondWith(response: Promise<Response> | Response): void;
};
type MessageEvent = WaitUntilEvent & { data: unknown };
type OfflineWorkerScope = {
  location: { origin: string };
  clients: { claim(): Promise<void> };
  registration: { unregister(): Promise<boolean> };
  skipWaiting(): Promise<void>;
  addEventListener(type: 'install', listener: (event: WaitUntilEvent) => void): void;
  addEventListener(type: 'activate', listener: (event: WaitUntilEvent) => void): void;
  addEventListener(type: 'fetch', listener: (event: FetchEvent) => void): void;
  addEventListener(type: 'message', listener: (event: MessageEvent) => void): void;
};

const worker = globalThis as unknown as OfflineWorkerScope;
const CACHE_NAME = `${OFFLINE_SHELL_CACHE_PREFIX}${__OFFLINE_DOWNLOADS_BUILD_ID__}`;
let shellDisabled = false;

async function deleteShellCaches(): Promise<void> {
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => name.startsWith(OFFLINE_SHELL_CACHE_PREFIX))
      .map((name) => caches.delete(name)),
  );
}

async function disableShell(): Promise<void> {
  shellDisabled = true;
  try {
    await deleteShellCaches();
  } finally {
    await worker.registration.unregister();
  }
}

worker.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const requests = OFFLINE_SHELL_ASSETS.map(
        (path) => new Request(new URL(path, worker.location.origin), { cache: 'reload', credentials: 'omit' }),
      );
      await cache.addAll(requests);
      await worker.skipWaiting();
    })(),
  );
});

worker.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(OFFLINE_SHELL_CACHE_PREFIX) && name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      );
      await worker.clients.claim();
    })(),
  );
});

worker.addEventListener('message', (event) => {
  if (event.data !== 'disable-offline-downloads') return;
  event.waitUntil(disableShell().catch(() => undefined));
});

worker.addEventListener('fetch', (event) => {
  if (isOfflineShellSignOut(event.request, worker.location.origin)) {
    event.respondWith(
      signOutThenDisableOfflineShell(
        event.request,
        (request) => fetch(request),
        disableShell,
      ),
    );
    return;
  }

  if (isOfflineShellAssetRequest(event.request, worker.location.origin)) {
    event.respondWith(
      (async () => {
        if (shellDisabled) return fetch(event.request);
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(event.request)) ?? fetch(event.request);
      })(),
    );
    return;
  }

  if (!isDownloadsNavigation(event.request, worker.location.origin)) return;

  event.respondWith(
    networkFirstDownloadsNavigation(
      event.request,
      (request) => fetch(request, { cache: 'no-store' }),
      async () => {
        if (shellDisabled) return Response.error();
        const cache = await caches.open(CACHE_NAME);
        const shell = await cache.match('/offline-downloads.html');
        return shell ? markOfflineDownloadsShell(shell) : Response.error();
      },
    ),
  );
});
