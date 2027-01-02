import * as SecureStore from 'expo-secure-store';

import {
  parseSecureValueManifest,
  secureValueManifest,
  splitSecureValue,
} from './secure-storage-chunks';

const manifestKey = (key: string) => `${key}.ayahspring-manifest`;
const chunkKey = (key: string, index: number) => `${key}.ayahspring-chunk-${index}`;

/** Supabase Auth storage adapter backed by the OS keychain / encrypted store. */
export const secureAuthStorage = {
  async getItem(key: string): Promise<string | null> {
    const count = parseSecureValueManifest(await SecureStore.getItemAsync(manifestKey(key)));
    if (count === null) {
      // Read a value written by the earlier single-key adapter if one exists.
      return SecureStore.getItemAsync(key);
    }

    const chunks = await Promise.all(
      Array.from({ length: count }, (_, index) => SecureStore.getItemAsync(chunkKey(key, index))),
    );
    if (chunks.some((chunk) => chunk === null)) return null;
    return (chunks as string[]).join('');
  },

  async setItem(key: string, value: string): Promise<void> {
    const previousCount = parseSecureValueManifest(await SecureStore.getItemAsync(manifestKey(key))) ?? 0;
    const chunks = splitSecureValue(value);

    // Store content first and the pointer last; a reader sees either the prior
    // complete session or the new complete one, never a partial rotation.
    await Promise.all(
      chunks.map((chunk, index) => SecureStore.setItemAsync(chunkKey(key, index), chunk)),
    );
    await SecureStore.setItemAsync(manifestKey(key), secureValueManifest(chunks.length));
    await SecureStore.deleteItemAsync(key);

    if (previousCount > chunks.length) {
      await Promise.all(
        Array.from({ length: previousCount - chunks.length }, (_, offset) =>
          SecureStore.deleteItemAsync(chunkKey(key, chunks.length + offset)),
        ),
      );
    }
  },

  async removeItem(key: string): Promise<void> {
    const count = parseSecureValueManifest(await SecureStore.getItemAsync(manifestKey(key))) ?? 0;
    await Promise.all([
      SecureStore.deleteItemAsync(manifestKey(key)),
      SecureStore.deleteItemAsync(key),
      ...Array.from({ length: count }, (_, index) =>
        SecureStore.deleteItemAsync(chunkKey(key, index)),
      ),
    ]);
  },
};
