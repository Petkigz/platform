/**
 * Lessons kept inside the app.
 *
 * Saved bytes stay in this origin's IndexedDB and are AES-GCM ciphertext, not
 * playable blobs. The server issues a per-save key only while the booking and
 * Plus entitlement are live. The browser wraps that key with a non-extractable
 * WebCrypto key stored in IndexedDB, so the saved lesson can be opened without
 * contacting the server for its playback key.
 *
 * While online, opening a save makes a keyless status check so a removed booking,
 * revoked device or ended entitlement can erase the local copy. While offline,
 * the saved expiry and a monotonic local clock guard are used. A disconnected
 * device cannot learn about a revocation until it reconnects; neither IndexedDB
 * nor a browser clock is tamper-proof. This is app-private storage, not DRM.
 *
 * Upgrade notes:
 * - Version 1 plaintext blobs are discarded on upgrade to version 2.
 * - Version 2 sealed blobs have no cached key. They are retained as metadata
 *   until listed/opened, then the unusable ciphertext is erased and the learner
 *   is asked to save the lesson again. No key is fetched during playback.
 */

import {
  OfflineVaultError,
  type OpenRefusal,
  fromBase64Url,
  importSaveKey,
  openBytes,
  plaintextSize,
  sealBytes,
  toArrayBuffer,
} from './offline-vault.ts';
import { checkOfflineClock, serverClockAnchor } from './offline-clock.ts';

export type SavedLesson = {
  downloadId: string;
  lessonId: string;
  title: string;
  courseTitle: string;
  savedAt: string;
  expiresAt: string;
  bytes: number;
  /** Recorded from the fetched media response; never inferred from a filename. */
  mimeType: string;
  /** Filled by the reader, not stored: whether the local lease has lapsed. */
  lapsed: boolean;
  /** Effective trusted local clock, so the countdown does not move backwards. */
  trustedNow?: string;
};

/**
 * A refusal. Only a four hundred is one: a five hundred is the server not
 * knowing, so the local cached key may still be used until its saved expiry.
 */
export function openRefusalOf(status: number, code: unknown): OpenRefusal | null {
  if (status < 400 || status > 499) return null;
  if (code === 'signed_out') return 'signIn';
  if (code === 'lapsed') return 'lapsed';
  if (code === 'removed') return 'removedCopy';
  if (code === 'not_allowed') return 'notAllowed';
  return null;
}

/** Whole days until a saved copy lapses, rounded up; zero or less once it has. */
export function daysRemaining(expiresAt: string, now: Date = new Date()): number {
  return Math.ceil((new Date(expiresAt).getTime() - now.getTime()) / 86_400_000);
}

/** How long is left, said the way a person would say it. */
export function describeRemaining(expiresAt: string, now: Date = new Date()): string {
  const days = Math.ceil(
    (new Date(expiresAt).getTime() - now.getTime()) / 86_400_000,
  );
  if (days <= 0) return 'expired';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}

/** A display hint only. Actual opening also checks the saved clock lease. */
export function isPlayable(expiresAt: string, now: Date = new Date()): boolean {
  return new Date(expiresAt).getTime() > now.getTime();
}

/**
 * The name of this install, not a fingerprint. The database uses it to count
 * devices without collecting hardware identity.
 */
export function deviceKey(): string {
  const storageKey = 'ayahspring.device';
  try {
    const existing = window.localStorage.getItem(storageKey);
    if (existing && /^[A-Za-z0-9_-]{16,64}$/.test(existing)) return existing;

    const bytes = new Uint8Array(18);
    window.crypto.getRandomValues(bytes);
    const key = btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    window.localStorage.setItem(storageKey, key);
    return key;
  } catch {
    return 'session-' + Math.random().toString(36).slice(2).padEnd(18, '0');
  }
}

const DB_NAME = 'ayahspring-offline';
const STORE = 'lessons';
const KEY_STORE = 'key-material';
const DEVICE_KEY_ID = 'device-wrapping-key-v1';
/** 3 = sealed media plus a locally wrapped playback key and lease clock. */
const DB_VERSION = 3;
const WRAP_IV_BYTES = 12;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = request.result;
      const oldVersion = (event as IDBVersionChangeEvent).oldVersion;
      // A v1 store held plaintext. It cannot be sealed without a key that was
      // never issued for those rows, so remove it rather than leave plaintext.
      if (oldVersion < 2 && db.objectStoreNames.contains(STORE)) {
        db.deleteObjectStore(STORE);
      }
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'lessonId' });
      }
      if (!db.objectStoreNames.contains(KEY_STORE)) {
        db.createObjectStore(KEY_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function run<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const request = work(tx.objectStore(STORE));
        let result!: T;
        let hasResult = false;
        let requestError: DOMException | null = null;
        request.onsuccess = () => {
          result = request.result;
          hasResult = true;
        };
        request.onerror = () => { requestError = request.error; };
        tx.oncomplete = () => {
          db.close();
          if (hasResult) resolve(result);
          else reject(requestError ?? new Error('The offline storage request returned no result.'));
        };
        tx.onerror = () => {
          db.close();
          reject(requestError ?? tx.error ?? new Error('The offline storage transaction failed.'));
        };
        tx.onabort = () => {
          db.close();
          reject(requestError ?? tx.error ?? new Error('The offline storage transaction was aborted.'));
        };
      }),
  );
}

type DeviceWrappingKey = { id: string; key: CryptoKey };

type StoredLesson = Omit<SavedLesson, 'lapsed'> & {
  sealed?: ArrayBuffer;
  wrappedSaveKey?: ArrayBuffer;
  wrappingIv?: ArrayBuffer;
  issuedAt?: string;
  lastObservedAt?: string;
  /** Old sealed-only v2 records require a fresh save to cache an offline key. */
  needsResave?: boolean;
};

/**
 * Persist one non-extractable, origin-local wrapping key. A readwrite
 * transaction serializes competing tabs so two saves cannot race to install
 * different wrapping keys.
 */
async function deviceWrappingKey(createIfMissing: boolean): Promise<CryptoKey> {
  const candidate = createIfMissing
    ? await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
    : null;
  const db = await open();

  return new Promise<CryptoKey>((resolve, reject) => {
    const tx = db.transaction(KEY_STORE, 'readwrite');
    const store = tx.objectStore(KEY_STORE);
    let selected: CryptoKey | null = null;
    let failure: Error | null = null;
    const request = store.get(DEVICE_KEY_ID);

    request.onsuccess = () => {
      const row = request.result as DeviceWrappingKey | undefined;
      if (row?.key) {
        const key = row.key;
        if (
          key.type !== 'secret' || key.extractable || key.algorithm.name !== 'AES-GCM' ||
          !key.usages.includes('encrypt') || !key.usages.includes('decrypt')
        ) {
          failure = new Error('The local offline wrapping key is unreadable.');
          tx.abort();
          return;
        }
        selected = key;
        return;
      }

      if (!candidate) {
        failure = new Error('This device has no cached offline wrapping key. Save the lesson again while online.');
        tx.abort();
        return;
      }
      selected = candidate;
      store.add({ id: DEVICE_KEY_ID, key: candidate } satisfies DeviceWrappingKey);
    };
    request.onerror = () => {
      failure = request.error instanceof Error ? request.error : new Error('The local offline key could not be read.');
    };
    tx.oncomplete = () => {
      db.close();
      if (selected) resolve(selected);
      else reject(failure ?? new Error('The local offline wrapping key could not be created.'));
    };
    tx.onerror = () => {
      db.close();
      reject(failure ?? tx.error ?? new Error('The local offline wrapping key could not be read.'));
    };
    tx.onabort = () => {
      db.close();
      reject(failure ?? tx.error ?? new Error('The local offline key transaction was aborted.'));
    };
  });
}

async function wrapSaveKey(raw: Uint8Array): Promise<{ wrappedSaveKey: ArrayBuffer; wrappingIv: ArrayBuffer }> {
  if (raw.length !== 32) throw new OfflineVaultError('key', 'The server returned an invalid saved-lesson key.');
  const wrappingKey = await deviceWrappingKey(true);
  const iv = crypto.getRandomValues(new Uint8Array(WRAP_IV_BYTES));
  const wrapped = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    wrappingKey,
    toArrayBuffer(raw),
  );
  return { wrappedSaveKey: toArrayBuffer(new Uint8Array(wrapped)), wrappingIv: toArrayBuffer(iv) };
}

async function unwrapSaveKey(record: StoredLesson): Promise<CryptoKey> {
  if (!record.wrappedSaveKey || !record.wrappingIv) {
    throw new OfflineVaultError('key', 'This saved copy has no local offline key. Save the lesson again while online.', 'lapsed');
  }
  try {
    const wrappingKey = await deviceWrappingKey(false);
    const raw = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: record.wrappingIv },
      wrappingKey,
      record.wrappedSaveKey,
    );
    return await importSaveKey(new Uint8Array(raw));
  } catch {
    throw new OfflineVaultError('key', 'The local key for this saved lesson could not be opened. Save the lesson again while online.');
  }
}

export type SaveKeyLease = { key: Uint8Array; expiresAt: string; serverTime: string };

/** Fetch the key once, at save time; playback never calls this endpoint. */
export async function fetchSaveKey(downloadId: string): Promise<SaveKeyLease> {
  let response: Response;
  try {
    response = await fetch('/api/offline/key', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ downloadId }),
      cache: 'no-store',
    });
  } catch {
    throw new OfflineVaultError('key', 'No connection: the key for this saved lesson could not be requested.', 'needConnection');
  }

  const body = (await response.json().catch(() => null)) as
    | { ok?: boolean; key?: string; expiresAt?: string; serverTime?: string; message?: string; code?: unknown }
    | null;

  if (!response.ok || body?.ok !== true || typeof body.key !== 'string') {
    throw new OfflineVaultError(
      'key',
      body?.message ?? 'This saved lesson cannot be opened on this device.',
      openRefusalOf(response.status, body?.code),
    );
  }

  const expiresAt = typeof body.expiresAt === 'string' ? body.expiresAt : '';
  const serverTime = typeof body.serverTime === 'string' ? body.serverTime : '';
  const expiry = Date.parse(expiresAt);
  const issued = Date.parse(serverTime);
  if (!Number.isFinite(expiry) || !Number.isFinite(issued) || expiry <= issued) {
    throw new OfflineVaultError('key', 'The server returned an unreadable offline expiry.');
  }

  const key = fromBase64Url(body.key);
  if (key.length !== 32) throw new OfflineVaultError('key', 'The server returned an invalid saved-lesson key.');
  return { key, expiresAt, serverTime };
}

export type LeaseValidation =
  | { kind: 'valid'; expiresAt: string; serverTime: string }
  | { kind: 'refused'; reason: OpenRefusal; message: string };

/**
 * Check current access without requesting or returning a playback key. Failure
 * to reach the server falls back to the bounded local lease; a definite server
 * refusal does not.
 */
async function validateSavedLease(downloadId: string): Promise<LeaseValidation | null> {
  if (typeof window === 'undefined' || !window.navigator?.onLine) return null;

  let response: Response;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    response = await fetch('/api/offline/key/validate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ downloadId }),
      cache: 'no-store',
      signal: controller.signal,
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }

  const body = (await response.json().catch(() => null)) as
    | { ok?: boolean; expiresAt?: string; serverTime?: string; message?: string; code?: unknown }
    | null;
  if (!response.ok) {
    const reason = openRefusalOf(response.status, body?.code);
    return reason ? { kind: 'refused', reason, message: body?.message ?? 'This saved lesson is no longer available.' } : null;
  }
  if (body?.ok !== true || typeof body.expiresAt !== 'string' || typeof body.serverTime !== 'string') return null;
  if (!serverClockAnchor(body.serverTime, body.expiresAt).ok) {
    return { kind: 'refused', reason: 'lapsed', message: 'This saved lesson has lapsed.' };
  }
  return { kind: 'valid', expiresAt: body.expiresAt, serverTime: body.serverTime };
}

async function readStored(lessonId: string): Promise<StoredLesson | undefined> {
  return run<StoredLesson | undefined>(
    'readonly',
    (store) => store.get(lessonId) as IDBRequest<StoredLesson | undefined>,
  );
}

async function markNeedsResave(lessonId: string): Promise<void> {
  const db = await open();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const request = store.get(lessonId);
    request.onsuccess = () => {
      const old = request.result as StoredLesson | undefined;
      if (!old) return;
      const { sealed: _sealed, wrappedSaveKey: _key, wrappingIv: _iv, ...metadata } = old;
      store.put({ ...metadata, needsResave: true });
    };
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('The old saved copy could not be erased.'));
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error ?? new Error('The old saved copy removal was aborted.'));
    };
  });
}

async function reconcileServerLease(
  lessonId: string,
  validation: Extract<LeaseValidation, { kind: 'valid' }>,
): Promise<StoredLesson | undefined> {
  const anchor = serverClockAnchor(validation.serverTime, validation.expiresAt);
  if (!anchor.ok) return undefined;
  const db = await open();
  return new Promise<StoredLesson | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const request = store.get(lessonId);
    let updated: StoredLesson | undefined;

    request.onsuccess = () => {
      const record = request.result as StoredLesson | undefined;
      if (!record) return;
      updated = {
        ...record,
        expiresAt: validation.expiresAt,
        lastObservedAt: anchor.lastObservedAt,
      };
      store.put(updated);
    };
    tx.oncomplete = () => {
      db.close();
      resolve(updated);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('The saved lesson lease could not be refreshed.'));
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error ?? new Error('The saved lesson lease refresh was aborted.'));
    };
  });
}

type ClockedRecord =
  | { kind: 'missing' }
  | { kind: 'clock' | 'expired' | 'unreadable'; record: StoredLesson }
  | { kind: 'ready'; record: StoredLesson };

/** Advance the local high-water mark atomically with the lease decision. */
async function advanceLocalClock(lessonId: string, now: Date): Promise<ClockedRecord> {
  const db = await open();
  return new Promise<ClockedRecord>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const request = store.get(lessonId);
    let outcome: ClockedRecord = { kind: 'missing' };

    request.onsuccess = () => {
      const record = request.result as StoredLesson | undefined;
      if (!record) return;
      if (!record.issuedAt || !record.lastObservedAt || !record.expiresAt) {
        outcome = { kind: 'unreadable', record };
        return;
      }
      const decision = checkOfflineClock({
        issuedAt: record.issuedAt,
        lastObservedAt: record.lastObservedAt,
        expiresAt: record.expiresAt,
        now,
      });
      if (!decision.ok) {
        outcome = { kind: decision.reason, record };
        if (decision.lastObservedAt) {
          outcome = { kind: decision.reason, record: { ...record, lastObservedAt: decision.lastObservedAt } };
          store.put(outcome.record);
        }
        return;
      }
      const updated = { ...record, lastObservedAt: decision.lastObservedAt };
      store.put(updated);
      outcome = { kind: 'ready', record: updated };
    };
    tx.oncomplete = () => {
      db.close();
      resolve(outcome);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('The saved lesson clock could not be checked.'));
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error ?? new Error('The saved lesson clock check was aborted.'));
    };
  });
}

/**
 * Keep a lesson, encrypting both the media and a locally wrapped copy of its
 * playback key. The server expiry and issue time are authoritative; caller
 * metadata cannot extend the lease.
 */
export async function storeLesson(
  lesson: Omit<SavedLesson, 'lapsed'>,
  blob: Blob,
): Promise<void> {
  const lease = await fetchSaveKey(lesson.downloadId);
  try {
    const contentKey = await importSaveKey(lease.key);
    const sealed = await sealBytes(contentKey, new Uint8Array(await blob.arrayBuffer()));
    const wrapped = await wrapSaveKey(lease.key);
    const anchor = serverClockAnchor(lease.serverTime, lease.expiresAt);
    if (!anchor.ok) throw new OfflineVaultError('key', 'The server returned an expired offline lease.', 'lapsed');

    const record: StoredLesson = {
      ...lesson,
      expiresAt: lease.expiresAt,
      bytes: blob.size,
      mimeType: lesson.mimeType || blob.type || 'video/mp4',
      sealed: toArrayBuffer(sealed),
      ...wrapped,
      issuedAt: lease.serverTime,
      lastObservedAt: anchor.lastObservedAt,
      needsResave: false,
    };
    await run('readwrite', (store) => store.put(record));
  } finally {
    // Reduce the lifetime of the unwrapped server key in the JavaScript heap.
    lease.key.fill(0);
  }
}

/** Everything saved on this device, whether or not it has lapsed. */
export async function listSaved(now: Date = new Date()): Promise<SavedLesson[]> {
  const db = await open();
  return new Promise<SavedLesson[]>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const request = store.getAll();
    let lessons: SavedLesson[] = [];

    request.onsuccess = () => {
      const all = request.result as StoredLesson[];
      lessons = all.map((record) => {
        const hasLocalKey = Boolean(record.wrappedSaveKey && record.wrappingIv && record.issuedAt && record.lastObservedAt);
        if (!hasLocalKey) {
          // v2 records have no offline key. Retain only their listing metadata;
          // the learner must save again rather than fetching a key at playback.
          const { sealed: _sealed, wrappedSaveKey: _key, wrappingIv: _iv, ...metadata } = record;
          const needsResave = { ...metadata, needsResave: true } as StoredLesson;
          store.put(needsResave);
          return {
            ...metadata,
            bytes: record.bytes || 0,
            lapsed: true,
            trustedNow: Number.isFinite(now.getTime()) ? now.toISOString() : new Date().toISOString(),
          };
        }

        const clock = checkOfflineClock({
          issuedAt: record.issuedAt!,
          lastObservedAt: record.lastObservedAt!,
          expiresAt: record.expiresAt,
          now,
        });
        if (clock.lastObservedAt && clock.lastObservedAt !== record.lastObservedAt) {
          store.put({ ...record, lastObservedAt: clock.lastObservedAt });
        }
        const effectiveTime = clock.ok
          ? clock.effectiveNow
          : clock.reason === 'expired'
            ? Date.parse(clock.lastObservedAt ?? record.lastObservedAt!)
            : Math.max(Date.parse(record.lastObservedAt!), Date.parse(record.issuedAt!));
        const expiryTime = Date.parse(record.expiresAt);
        const lapsed = !Number.isFinite(effectiveTime) || !Number.isFinite(expiryTime) || effectiveTime >= expiryTime;
        const trustedMillis = Number.isFinite(effectiveTime)
          ? effectiveTime
          : Number.isFinite(now.getTime()) ? now.getTime() : Date.now();
        return {
          downloadId: record.downloadId,
          lessonId: record.lessonId,
          title: record.title,
          courseTitle: record.courseTitle,
          savedAt: record.savedAt,
          expiresAt: record.expiresAt,
          bytes: record.bytes || (record.sealed ? plaintextSize(new Uint8Array(record.sealed)) : 0),
          mimeType: record.mimeType,
          lapsed,
          trustedNow: new Date(trustedMillis).toISOString(),
        };
      });
    };
    tx.oncomplete = () => {
      db.close();
      resolve(lessons.sort((a, b) => a.title.localeCompare(b.title)));
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('The saved lessons could not be read.'));
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error ?? new Error('The saved lesson list was aborted.'));
    };
  });
}

/**
 * The saved copy, decrypted, as a URL the player can play. The key is unwrapped
 * locally. When online, a separate status-only request checks current
 * authorization; when offline, the cached key and clock lease are sufficient.
 *
 * The caller must revoke the returned URL when playback ends.
 */
export async function openSavedLesson(
  lessonId: string,
  now: Date = new Date(),
): Promise<{ url: string; type: string } | null> {
  let record = await readStored(lessonId);
  if (!record) return null;

  const server = await validateSavedLease(record.downloadId);
  if (server?.kind === 'refused') {
    if (server.reason === 'lapsed' || server.reason === 'removedCopy' || server.reason === 'notAllowed') {
      await removeStored(lessonId);
    }
    throw new OfflineVaultError('key', server.message, server.reason);
  }

  let onlineServerTime: string | null = null;
  if (server?.kind === 'valid') {
    record = await reconcileServerLease(lessonId, server);
    if (!record) return null;
    onlineServerTime = server.serverTime;
  } else {
    const checked = await advanceLocalClock(lessonId, now);
    if (checked.kind === 'missing') return null;
    if (checked.kind === 'expired') {
      throw new OfflineVaultError('key', 'This saved lesson has expired. Save it again while online.', 'lapsed');
    }
    if (checked.kind === 'clock') {
      throw new OfflineVaultError('key', 'The device clock moved backwards. Correct its time and reconnect before opening saved lessons.', 'needConnection');
    }
    if (checked.kind === 'unreadable') {
      throw new OfflineVaultError('key', 'This saved lesson has no readable offline lease. Save it again while online.', 'lapsed');
    }
    record = checked.record;
  }

  if (onlineServerTime) {
    const anchor = serverClockAnchor(onlineServerTime, record.expiresAt);
    if (!anchor.ok) {
      await removeStored(lessonId);
      throw new OfflineVaultError('key', 'This saved lesson has expired.', 'lapsed');
    }
  }

  if (record.needsResave || !record.sealed || !record.wrappedSaveKey || !record.wrappingIv) {
    await markNeedsResave(lessonId);
    throw new OfflineVaultError('key', 'This saved copy needs to be saved again to work offline.', 'lapsed');
  }

  const key = await unwrapSaveKey(record);
  const plain = await openBytes(key, new Uint8Array(record.sealed));
  const type = record.mimeType || 'video/mp4';
  return { url: URL.createObjectURL(new Blob([toArrayBuffer(plain)], { type })), type };
}

/** Remove the local bytes and per-save wrapped key after a confirmed server removal. */
export async function removeStored(lessonId: string): Promise<void> {
  await run('readwrite', (store) => store.delete(lessonId));
}

/** How much of this device's storage the app is using, for the screen. */
export function describeBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
