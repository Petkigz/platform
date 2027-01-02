import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

import {
  initialNativeDhikrCounterState,
  MAX_NATIVE_DHIKR_COUNT,
  nativeDhikrCounter,
} from './native-dhikr-counter.ts';

test('native dhikr count and undo remain within the session-only bounds', () => {
  const once = nativeDhikrCounter(initialNativeDhikrCounterState, 'increase');
  assert.equal(once.count, 1);
  assert.equal(nativeDhikrCounter(once, 'decrease').count, 0);
  assert.equal(nativeDhikrCounter(initialNativeDhikrCounterState, 'decrease').count, 0);
  assert.equal(
    nativeDhikrCounter({ count: MAX_NATIVE_DHIKR_COUNT, confirmingReset: false }, 'increase').count,
    MAX_NATIVE_DHIKR_COUNT,
  );
});

test('reset needs confirmation, blocks count changes, and can be cancelled safely', () => {
  const started = { count: 7, confirmingReset: false };
  assert.deepEqual(nativeDhikrCounter(started, 'confirm-reset'), started);
  const prompt = nativeDhikrCounter(started, 'ask-reset');
  assert.equal(prompt.confirmingReset, true);
  assert.deepEqual(nativeDhikrCounter(prompt, 'increase'), prompt);
  assert.deepEqual(nativeDhikrCounter(prompt, 'decrease'), prompt);
  assert.deepEqual(nativeDhikrCounter(prompt, 'cancel-reset'), started);
  assert.deepEqual(nativeDhikrCounter(prompt, 'confirm-reset'), initialNativeDhikrCounterState);
});

test('a changed or cleared sign-in can discard the old in-memory count', () => {
  assert.deepEqual(
    nativeDhikrCounter({ count: 42, confirmingReset: true }, 'clear'),
    initialNativeDhikrCounterState,
  );
});

test('native counter requires sign-in and the existing server feature switch without persisting counts', () => {
  const screenPath = join(dirname(fileURLToPath(import.meta.url)), '../../app/companion/counter.tsx');
  const screen = readFileSync(screenPath, 'utf8');
  assert.match(screen, /SignInPrompt next="\/companion\/counter"/u);
  assert.match(screen, /nativeFeatureState\(client, 'companion\.dhikr_counter'\)/u);
  assert.match(screen, /featureState === 'enabled'/u);
  assert.doesNotMatch(screen, /SecureStore|AsyncStorage|localStorage|sessionStorage|sendBeacon|telemetry/iu);
});
