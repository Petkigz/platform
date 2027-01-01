import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { calculatedHijriDate } from '@ayahspring/learning-core/hijri-date';

test('the shared device-calendar helper returns a labelled Hijri and civil date and rejects invalid input', () => {
  const date = new Date('2025-03-01T12:00:00Z');
  const result = calculatedHijriDate(date, 'en');
  assert.ok(result);
  assert.match(result.hijri, /1446/u);
  assert.match(result.civil, /2025/u);
  assert.equal(calculatedHijriDate(new Date(Number.NaN), 'en'), null);
});

test('native Hijri screen requires sign-in and the server switch without location or persistence', () => {
  const screenPath = join(dirname(fileURLToPath(import.meta.url)), '../../app/companion/hijri.tsx');
  const screen = readFileSync(screenPath, 'utf8');
  assert.match(screen, /SignInPrompt next="\/companion\/hijri"/u);
  assert.match(screen, /nativeFeatureState\(client, 'companion\.hijri_date'\)/u);
  assert.match(screen, /calculatedHijriDate\(new Date\(\), deviceLocale\(\)\)/u);
  assert.match(screen, /not an official moon-sighting announcement/iu);
  assert.doesNotMatch(screen, /SecureStore|AsyncStorage|localStorage|sendBeacon|geolocation|fetch\(/iu);
});
