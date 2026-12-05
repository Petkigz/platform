import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { webcrypto } from 'node:crypto';
import { IDBFactory } from 'fake-indexeddb';

import { OfflineVaultError } from './offline-vault.ts';
import { daysRemaining, listSaved, openSavedLesson, removeStored, storeLesson } from './offline.ts';
import { removeSavedWithConfirmation } from './offline-removal.ts';

const DB_NAME = 'ayahspring-offline';
const DB_VERSION = 3;
const SAVE_ID = '6f1d9f0e-3f4a-4c1b-9a2e-0b7c5d3e1f22';
const LESSON_ID = 'lesson-offline-test';
const SERVER_TIME = '2026-10-15T12:00:00.000Z';
const EXPIRES_AT = '2026-11-14T12:00:00.000Z';
const RAW_KEY = new Uint8Array(32).fill(31);
const originalFetch = globalThis.fetch;
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
const originalCrypto = Object.getOwnPropertyDescriptor(globalThis, 'crypto');

let requested: string[] = [];

function freshBrowser(online = false) {
  requested = [];
  Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      indexedDB: new IDBFactory(),
      navigator: { onLine: online },
      crypto: webcrypto,
      localStorage: { getItem: () => null, setItem: () => {} },
    },
  });
}

function setOnline(online: boolean) {
  (window.navigator as unknown as { onLine: boolean }).onLine = online;
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow);
  else Reflect.deleteProperty(globalThis, 'window');
  if (originalCrypto) Object.defineProperty(globalThis, 'crypto', originalCrypto);
  else Reflect.deleteProperty(globalThis, 'crypto');
});

function stubFetch(handler: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    requested.push(url);
    return handler(url, init);
  }) as typeof fetch;
}

function saveKeyReply(expiresAt = EXPIRES_AT) {
  return new Response(JSON.stringify({
    ok: true,
    key: Buffer.from(RAW_KEY).toString('base64url'),
    expiresAt,
    serverTime: SERVER_TIME,
  }), { status: 200, headers: { 'content-type': 'application/json' } });
}

function lesson() {
  return {
    downloadId: SAVE_ID,
    lessonId: LESSON_ID,
    title: 'A saved lesson',
    courseTitle: 'A course',
    savedAt: SERVER_TIME,
    expiresAt: EXPIRES_AT,
    bytes: 0,
    mimeType: 'audio/mpeg',
  };
}

async function seedLesson() {
  stubFetch((url) => {
    assert.equal(url, '/api/offline/key', 'only the save operation may request a key');
    return saveKeyReply();
  });
  const bytes = new TextEncoder().encode('local-only lesson bytes');
  await storeLesson(lesson(), new Blob([bytes], { type: 'audio/mpeg' }));
  return bytes;
}

async function readRecord(storeName: string, key: IDBValidKey): Promise<Record<string, unknown> | undefined> {
  const request = window.indexedDB.open(DB_NAME, DB_VERSION);
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const get = tx.objectStore(storeName).get(key);
    let value: Record<string, unknown> | undefined;
    get.onsuccess = () => { value = get.result as Record<string, unknown> | undefined; };
    tx.oncomplete = () => { db.close(); resolve(value); };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

test('a save caches a wrapped key and plays with no network request while offline', async () => {
  freshBrowser(false);
  const originalBytes = await seedLesson();
  assert.deepEqual(requested, ['/api/offline/key']);

  const record = await readRecord('lessons', LESSON_ID);
  assert.ok(record);
  assert.ok(record.sealed instanceof ArrayBuffer);
  assert.ok(record.wrappedSaveKey instanceof ArrayBuffer);
  assert.ok(record.wrappingIv instanceof ArrayBuffer);
  assert.equal(record.issuedAt, SERVER_TIME);
  assert.equal(record.expiresAt, EXPIRES_AT);
  assert.notDeepEqual(new Uint8Array(record.wrappedSaveKey as ArrayBuffer), RAW_KEY,
    'the raw playback key must not be written beside the ciphertext');
  assert.equal(record.needsResave, false);

  const deviceKey = await readRecord('key-material', 'device-wrapping-key-v1');
  assert.ok(deviceKey);
  const cryptoKey = deviceKey.key as CryptoKey;
  assert.equal(cryptoKey.extractable, false);
  assert.deepEqual([...cryptoKey.usages].sort(), ['decrypt', 'encrypt']);

  const opened = await openSavedLesson(LESSON_ID, new Date('2026-10-16T12:00:00Z'));
  assert.ok(opened);
  assert.equal(opened.type, 'audio/mpeg');
  const response = await originalFetch(opened.url);
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), originalBytes);
  URL.revokeObjectURL(opened.url);
  assert.deepEqual(requested, ['/api/offline/key'], 'playback must not request the server key or status while offline');
});

test('an online authorization refresh returns no key and can play from the cached key', async () => {
  freshBrowser(false);
  await seedLesson();
  setOnline(true);
  stubFetch((url) => {
    assert.equal(url, '/api/offline/key/validate');
    return new Response(JSON.stringify({ ok: true, expiresAt: EXPIRES_AT, serverTime: '2026-10-20T12:00:00.000Z' }), {
      status: 200,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    });
  });

  const opened = await openSavedLesson(LESSON_ID, new Date('2026-10-20T12:00:00Z'));
  assert.ok(opened);
  assert.deepEqual(requested, ['/api/offline/key', '/api/offline/key/validate']);
  URL.revokeObjectURL(opened.url);
  const updated = await readRecord('lessons', LESSON_ID);
  assert.equal(updated?.lastObservedAt, '2026-10-20T12:00:00.000Z');
});

test('a server-confirmed revocation erases the local ciphertext and wrapped key', async () => {
  freshBrowser(false);
  await seedLesson();
  setOnline(true);
  stubFetch((url) => {
    assert.equal(url, '/api/offline/key/validate');
    return new Response(JSON.stringify({ ok: false, code: 'not_allowed', message: 'Plan access ended.' }), {
      status: 403,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    });
  });

  await assert.rejects(
    () => openSavedLesson(LESSON_ID),
    (error: unknown) => error instanceof OfflineVaultError && error.reason === 'notAllowed',
  );
  assert.equal(await readRecord('lessons', LESSON_ID), undefined);
  assert.deepEqual(await listSaved(), []);
  assert.deepEqual(requested, ['/api/offline/key', '/api/offline/key/validate']);
});

test('the saved expiry blocks playback offline and persists a clock high-water mark', async () => {
  freshBrowser(false);
  await seedLesson();
  await assert.rejects(
    () => openSavedLesson(LESSON_ID, new Date(EXPIRES_AT)),
    (error: unknown) => error instanceof OfflineVaultError && error.reason === 'lapsed',
  );
  assert.deepEqual(requested, ['/api/offline/key']);
  const listed = await listSaved(new Date(EXPIRES_AT));
  assert.equal(listed[0]?.lapsed, true);
  const record = await readRecord('lessons', LESSON_ID);
  assert.equal(record?.lastObservedAt, EXPIRES_AT);
  assert.ok(record?.sealed instanceof ArrayBuffer, 'expiry blocks app playback without pretending to physically erase storage');
});

test('a material backwards clock jump is refused offline, then can be anchored online', async () => {
  freshBrowser(false);
  await seedLesson();
  const first = await openSavedLesson(LESSON_ID, new Date('2026-10-20T12:00:00Z'));
  assert.ok(first);
  URL.revokeObjectURL(first.url);
  const afterRollback = await listSaved(new Date('2026-10-15T12:00:00Z'));
  assert.equal(afterRollback[0]?.trustedNow, '2026-10-20T12:00:00.000Z');
  assert.equal(daysRemaining(afterRollback[0]!.expiresAt, new Date(afterRollback[0]!.trustedNow!)), 25,
    'a clock rollback must not make the displayed expiry move farther away');

  await assert.rejects(
    () => openSavedLesson(LESSON_ID, new Date('2026-10-15T12:00:00Z')),
    (error: unknown) => error instanceof OfflineVaultError && /clock moved backwards/.test(error.message),
  );
  assert.deepEqual(requested, ['/api/offline/key']);

  setOnline(true);
  stubFetch((url) => {
    assert.equal(url, '/api/offline/key/validate');
    return new Response(JSON.stringify({ ok: true, expiresAt: EXPIRES_AT, serverTime: '2026-10-21T12:00:00.000Z' }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  });
  const recovered = await openSavedLesson(LESSON_ID, new Date('2026-10-21T12:00:00Z'));
  assert.ok(recovered);
  URL.revokeObjectURL(recovered.url);
  assert.deepEqual(requested, ['/api/offline/key', '/api/offline/key/validate']);
});

test('a local copy is erased only after the server confirms the matching booking', async () => {
  freshBrowser(false);
  await seedLesson();

  const noProof = await removeSavedWithConfirmation(
    SAVE_ID,
    async () => ({ data: { removed: true, downloadId: 'another-save' }, error: null }),
    () => removeStored(LESSON_ID),
  );
  assert.equal(noProof.ok, false);
  assert.ok(await readRecord('lessons', LESSON_ID), 'a mismatched removal response must not erase local data');

  const confirmed = await removeSavedWithConfirmation(
    SAVE_ID,
    async () => ({ data: { removed: true, downloadId: SAVE_ID }, error: null }),
    () => removeStored(LESSON_ID),
  );
  assert.deepEqual(confirmed, { ok: true });
  assert.equal(await readRecord('lessons', LESSON_ID), undefined);
  assert.equal(await openSavedLesson(LESSON_ID), null);
});

test('legacy v2 ciphertext without a cached key is erased and asks for a fresh save', async () => {
  freshBrowser(false);
  const request = window.indexedDB.open(DB_NAME, 2);
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    request.onupgradeneeded = () => request.result.createObjectStore('lessons', { keyPath: 'lessonId' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('lessons', 'readwrite');
    tx.objectStore('lessons').put({ ...lesson(), sealed: new Uint8Array([1, 2, 3]).buffer });
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => reject(tx.error);
  });

  const saved = await listSaved(new Date('2026-10-16T12:00:00Z'));
  assert.equal(saved.length, 1);
  assert.equal(saved[0]?.lapsed, true);
  const upgraded = await readRecord('lessons', LESSON_ID);
  assert.equal(upgraded?.needsResave, true);
  assert.equal(upgraded?.sealed, undefined);
});
