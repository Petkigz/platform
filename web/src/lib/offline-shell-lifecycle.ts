import { OFFLINE_SHELL_CACHE_PREFIX } from './offline-shell-policy.ts';

type OfflineShellWorker = {
  scriptURL: string;
  postMessage(message: string): void;
};

type OfflineShellRegistration = {
  active?: OfflineShellWorker | null;
  waiting?: OfflineShellWorker | null;
  installing?: OfflineShellWorker | null;
  unregister(): Promise<boolean>;
};

export type OfflineShellServiceWorkerContainer = {
  getRegistration(clientURL?: string): Promise<OfflineShellRegistration | undefined>;
  register(scriptURL: string, options: { scope: string }): Promise<unknown>;
};

export type OfflineShellCacheStorage = {
  keys(): Promise<string[]>;
  delete(cacheName: string): Promise<boolean>;
};

const OFFLINE_SHELL_SCRIPT = '/sw.js';

function currentWorker(registration: OfflineShellRegistration): OfflineShellWorker | null {
  return registration.active ?? registration.waiting ?? registration.installing ?? null;
}

function isOfflineShellWorker(worker: OfflineShellWorker, origin: string): boolean {
  try {
    const script = new URL(worker.scriptURL, origin);
    return script.origin === origin && script.pathname === OFFLINE_SHELL_SCRIPT;
  } catch {
    return false;
  }
}

/** Register the shell only when the root-scope worker is absent or ours. */
export async function registerOfflineShell(
  serviceWorkers: OfflineShellServiceWorkerContainer,
  origin: string,
): Promise<void> {
  const existing = await serviceWorkers.getRegistration('/');
  const worker = existing && currentWorker(existing);
  if (worker && !isOfflineShellWorker(worker, origin)) return;
  await serviceWorkers.register(OFFLINE_SHELL_SCRIPT, { scope: '/' });
}

/**
 * Best-effort removal when the feature is disabled or its flag is unreadable.
 * Worker-control failures must not prevent a separate attempt to clear our
 * CacheStorage entries; unrelated registrations and caches are left alone.
 */
export async function disableOfflineShell(
  serviceWorkers: OfflineShellServiceWorkerContainer | null,
  cacheStorage: OfflineShellCacheStorage | null,
  origin: string,
): Promise<void> {
  if (serviceWorkers) {
    try {
      const registration = await serviceWorkers.getRegistration('/');
      const worker = registration && currentWorker(registration);
      if (registration && worker && isOfflineShellWorker(worker, origin)) {
        try {
          worker.postMessage('disable-offline-downloads');
        } catch {
          // Still attempt unregister and CacheStorage cleanup below.
        }
        try {
          await registration.unregister();
        } catch {
          // A cache cleanup is still required even if unregister is refused.
        }
      }
    } catch {
      // CacheStorage cleanup below is independent of ServiceWorker lookup.
    }
  }

  if (!cacheStorage) return;

  try {
    const names = await cacheStorage.keys();
    await Promise.all(
      names
        .filter((name) => name.startsWith(OFFLINE_SHELL_CACHE_PREFIX))
        .map(async (name) => {
          try {
            await cacheStorage.delete(name);
          } catch {
            // Try every matching cache even if one browser deletion fails.
          }
        }),
    );
  } catch {
    // Storage may be unavailable or denied in this browser context.
  }
}
