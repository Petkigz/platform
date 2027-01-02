import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  DEFAULT_NATIVE_PREFERENCES,
  parseNativePreferences,
  reduceMotionFor,
  resolveNativeTheme,
  serializeNativePreferences,
  textScaleFor,
} from './native-preferences.ts';

test('device preferences round-trip and fall back safely for malformed storage', () => {
  const saved = { ...DEFAULT_NATIVE_PREFERENCES, theme: 'dark' as const, textSize: 'larger' as const, contrast: 'high' as const };
  assert.deepEqual(parseNativePreferences(serializeNativePreferences(saved)), saved);
  assert.deepEqual(parseNativePreferences('{broken'), DEFAULT_NATIVE_PREFERENCES);
  assert.deepEqual(parseNativePreferences(JSON.stringify({ version: 9, theme: 'dark' })), DEFAULT_NATIVE_PREFERENCES);
  assert.deepEqual(parseNativePreferences(JSON.stringify({ version: 1, theme: 'sepia', textSize: 'huge', contrast: true })), DEFAULT_NATIVE_PREFERENCES);
});

test('system appearance follows the device while explicit appearance is stable', () => {
  assert.equal(resolveNativeTheme('system', 'dark'), 'dark');
  assert.equal(resolveNativeTheme('system', 'light'), 'light');
  assert.equal(resolveNativeTheme('system', null), 'light');
  assert.equal(resolveNativeTheme('light', 'dark'), 'light');
  assert.equal(resolveNativeTheme('dark', 'light'), 'dark');
});

test('reduced-motion choice respects both the device setting and an explicit preference', () => {
  assert.equal(reduceMotionFor('system', false), false);
  assert.equal(reduceMotionFor('system', true), true);
  assert.equal(reduceMotionFor('reduce', false), true);
});

test('reading sizes increase text without changing the normal scale', () => {
  assert.equal(textScaleFor('normal'), 1);
  assert.ok(textScaleFor('large') > 1);
  assert.ok(textScaleFor('larger') > textScaleFor('large'));
});
