import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  disableOfflineShell,
  registerOfflineShell,
  type OfflineShellCacheStorage,
  type OfflineShellServiceWorkerContainer,
} from './offline-shell-lifecycle.ts';
import { OFFLINE_SHELL_CACHE_PREFIX } from './offline-shell-policy.ts';

const ORIGIN = 'https://learn.example';

test('registration installs only the same-origin /sw.js worker and preserves unrelated root workers', async () => {
  const registrations = [
    undefined,
    {
      active: { scriptURL: `${ORIGIN}/sw.js`, postMessage: () => undefined },
      unregister: async () => true,
    },
  ];
  const calls: { script: string; scope: string }[] = [];
  const serviceWorkers: OfflineShellServiceWorkerContainer = {
    getRegistration: async () => registrations.shift(),
    register: async (script, options) => { calls.push({ script, scope: options.scope }); },
  };

  await registerOfflineShell(serviceWorkers, ORIGIN);
  await registerOfflineShell(serviceWorkers, ORIGIN);
  assert.deepEqual(calls, [
    { script: '/sw.js', scope: '/' },
    { script: '/sw.js', scope: '/' },
  ]);

  for (const scriptURL of [`${ORIGIN}/another-worker.js`, 'https://other.example/sw.js']) {
    const conflict: OfflineShellServiceWorkerContainer = {
      getRegistration: async () => ({
        active: { scriptURL, postMessage: () => undefined },
        unregister: async () => true,
      }),
      register: async (script, options) => { calls.push({ script, scope: options.scope }); },
    };
    await registerOfflineShell(conflict, ORIGIN);
  }
  assert.equal(calls.length, 2, 'an unrelated worker at the root scope is not replaced');
});

test('disabling sends the worker message, unregisters only our worker, and deletes only shell caches', async () => {
  const messages: string[] = [];
  let unregisterCalls = 0;
  const serviceWorkers: OfflineShellServiceWorkerContainer = {
    getRegistration: async () => ({
      active: {
        scriptURL: `${ORIGIN}/sw.js`,
        postMessage: (message) => messages.push(message),
      },
      unregister: async () => { unregisterCalls += 1; return true; },
    }),
    register: async () => undefined,
  };
  const deleted: string[] = [];
  const cacheStorage: OfflineShellCacheStorage = {
    keys: async () => [`${OFFLINE_SHELL_CACHE_PREFIX}current`, `${OFFLINE_SHELL_CACHE_PREFIX}old`, 'next-static'],
    delete: async (name) => { deleted.push(name); return true; },
  };

  await disableOfflineShell(serviceWorkers, cacheStorage, ORIGIN);

  assert.deepEqual(messages, ['disable-offline-downloads']);
  assert.equal(unregisterCalls, 1);
  assert.deepEqual(deleted, [`${OFFLINE_SHELL_CACHE_PREFIX}current`, `${OFFLINE_SHELL_CACHE_PREFIX}old`]);
});

test('cleanup leaves an unrelated worker registered but still removes stale shell caches', async () => {
  let unregisterCalls = 0;
  const serviceWorkers: OfflineShellServiceWorkerContainer = {
    getRegistration: async () => ({
      active: {
        scriptURL: `${ORIGIN}/another-worker.js`,
        postMessage: () => assert.fail('must not message an unrelated worker'),
      },
      unregister: async () => { unregisterCalls += 1; return true; },
    }),
    register: async () => undefined,
  };
  const deleted: string[] = [];
  const cacheStorage: OfflineShellCacheStorage = {
    keys: async () => [`${OFFLINE_SHELL_CACHE_PREFIX}old`, 'other-cache'],
    delete: async (name) => { deleted.push(name); return true; },
  };

  await disableOfflineShell(serviceWorkers, cacheStorage, ORIGIN);

  assert.equal(unregisterCalls, 0);
  assert.deepEqual(deleted, [`${OFFLINE_SHELL_CACHE_PREFIX}old`]);
});

test('cache cleanup proceeds when worker lookup, messaging, unregister, or one deletion fails', async () => {
  const serviceWorkers: OfflineShellServiceWorkerContainer = {
    getRegistration: async () => {
      throw new Error('worker lookup failed');
    },
    register: async () => undefined,
  };
  const attempted: string[] = [];
  const cacheStorage: OfflineShellCacheStorage = {
    keys: async () => [`${OFFLINE_SHELL_CACHE_PREFIX}bad`, `${OFFLINE_SHELL_CACHE_PREFIX}good`],
    delete: async (name) => {
      attempted.push(name);
      if (name.endsWith('bad')) throw new Error('one cache could not be deleted');
      return true;
    },
  };

  await assert.doesNotReject(() => disableOfflineShell(serviceWorkers, cacheStorage, ORIGIN));
  assert.deepEqual(attempted, [`${OFFLINE_SHELL_CACHE_PREFIX}bad`, `${OFFLINE_SHELL_CACHE_PREFIX}good`]);

  const brokenRegistration: OfflineShellServiceWorkerContainer = {
    getRegistration: async () => ({
      active: {
        scriptURL: `${ORIGIN}/sw.js`,
        postMessage: () => { throw new Error('worker is stopping'); },
      },
      unregister: async () => { throw new Error('unregister failed'); },
    }),
    register: async () => undefined,
  };
  attempted.length = 0;
  await assert.doesNotReject(() => disableOfflineShell(brokenRegistration, cacheStorage, ORIGIN));
  assert.equal(attempted.length, 2, 'both shell cache deletions are attempted after worker cleanup failures');
});

test('cache cleanup still works without service-worker support', async () => {
  const deleted: string[] = [];
  const cacheStorage: OfflineShellCacheStorage = {
    keys: async () => [`${OFFLINE_SHELL_CACHE_PREFIX}stale`],
    delete: async (name) => { deleted.push(name); return true; },
  };

  await disableOfflineShell(null, cacheStorage, ORIGIN);
  assert.deepEqual(deleted, [`${OFFLINE_SHELL_CACHE_PREFIX}stale`]);
  await assert.doesNotReject(() => disableOfflineShell(null, null, ORIGIN));
});
