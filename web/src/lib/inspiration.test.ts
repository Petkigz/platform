import assert from 'node:assert/strict';
import test from 'node:test';

import { DAILY_AYAHS, ayahForDate } from './inspiration.ts';

test('the ayah is stable for a UTC day and rotates to the next cited verse', () => {
  const morning = ayahForDate(new Date('2026-10-15T01:00:00.000Z'));
  const evening = ayahForDate(new Date('2026-10-15T23:59:00.000Z'));
  assert.equal(morning.reference, evening.reference);
  const index = DAILY_AYAHS.findIndex((ayah) => ayah.reference === morning.reference);
  assert.notEqual(index, -1);
  assert.equal(
    ayahForDate(new Date('2026-10-16T00:00:00.000Z')).reference,
    DAILY_AYAHS[(index + 1) % DAILY_AYAHS.length]!.reference,
  );
  assert.deepEqual(new Set(DAILY_AYAHS.map((ayah) => ayah.reference)), new Set(['20:114', '94:5', '39:53']));
  assert.equal(DAILY_AYAHS.find((ayah) => ayah.reference === '94:5')?.translation, 'For indeed, with hardship [will be] ease.');
  assert.ok(DAILY_AYAHS.find((ayah) => ayah.reference === '20:114')?.translation.includes('My Lord, increase me in knowledge.'));
  assert.ok(DAILY_AYAHS.find((ayah) => ayah.reference === '39:53')?.translation.includes('do not despair of the mercy of Allah.'));
  for (const ayah of DAILY_AYAHS) {
    assert.ok(ayah.arabic.length > 0);
    assert.ok(ayah.translation.length > 0);
    assert.match(ayah.reference, /^\d{1,3}:\d{1,3}$/u);
    assert.equal(new URL(ayah.sourceUrl).pathname.split('/').slice(-2).join(':'), ayah.reference);
  }
});
