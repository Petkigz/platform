'use client';

import { useEffect } from 'react';
import { disableOfflineShell, registerOfflineShell } from '@/lib/offline-shell-lifecycle';

/** Register this narrowly scoped worker only for an authenticated, enabled reader. */
export function OfflineShellRegistration({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    const serviceWorkers = 'serviceWorker' in navigator ? navigator.serviceWorker : null;
    const cacheStorage = typeof caches === 'undefined' ? null : caches;
    const origin = window.location.origin;

    if (enabled) {
      if (!serviceWorkers) return;
      void registerOfflineShell(serviceWorkers, origin).catch(() => undefined);
      return;
    }

    void disableOfflineShell(serviceWorkers, cacheStorage, origin);
  }, [enabled]);

  return null;
}
