import assert from 'node:assert/strict';
import test from 'node:test';

import {
  parseSecureValueManifest,
  secureValueManifest,
  splitSecureValue,
} from './secure-storage-chunks.ts';

const utf8Length = (value: string) => new TextEncoder().encode(value).byteLength;

test('chunks stay under the byte limit without splitting Unicode code points', () => {
  const original = 'AyahSpring — Kiswahili, العربية, and 🌱'.repeat(50);
  const chunks = splitSecureValue(original, 37);

  assert.ok(chunks.length > 1);
  assert.equal(chunks.join(''), original);
  assert.ok(chunks.every((chunk) => utf8Length(chunk) <= 37));
});

test('an empty value is represented by one empty chunk', () => {
  assert.deepEqual(splitSecureValue(''), ['']);
});

test('a code point is never split across secure-store values', () => {
  assert.deepEqual(splitSecureValue('🌱', 4), ['🌱']);
  assert.throws(() => splitSecureValue('🌱', 3), /at least four bytes/u);
});

test('invalid chunk sizes and sessions above the bounded size fail closed', () => {
  assert.throws(() => splitSecureValue('session', 0), RangeError);
  assert.throws(() => splitSecureValue('x'.repeat(129 * 4), 4), /too large/u);
});

test('the manifest parser accepts only bounded version-one counts', () => {
  assert.equal(secureValueManifest(3), 'ayahspring-v1:3');
  assert.equal(parseSecureValueManifest('ayahspring-v1:3'), 3);
  for (const bad of [null, '', '3', 'ayahspring-v2:3', 'ayahspring-v1:0', 'ayahspring-v1:129', 'ayahspring-v1:nope']) {
    assert.equal(parseSecureValueManifest(bad), null, String(bad));
  }
});
