import assert from 'node:assert/strict';
import test from 'node:test';

import { fill, formatNumber, languageShownFor, translator } from './i18n/index.ts';
import type { LocaleCode } from './i18n/locales.ts';
import { LIVE_EDIT_REFUSALS } from './live-edit.ts';
import { teachLiveWords } from './teach-live-words.ts';

function wordsFor(requested: LocaleCode) {
  const shown = languageShownFor(requested, 'tliv');
  const number = (value: number) => formatNumber(shown.code, value);
  return { shown, number, words: teachLiveWords(translator(shown.code), number) };
}

test('page and form words are drawn from the page language, including a whole-language fallback', () => {
  const english = wordsFor('en');
  const arabic = wordsFor('ar');
  const persian = wordsFor('fa');
  const swahili = wordsFor('sw');
  const held = wordsFor('ha');

  assert.equal(english.shown.code, 'en');
  assert.equal(arabic.shown.code, 'ar');
  assert.equal(arabic.words.lede, translator('ar')('tliv.lede'));
  assert.equal(arabic.words.status.live, translator('ar')('tliv.statusLive'));
  assert.notEqual(arabic.words.schedule.submit, english.words.schedule.submit);
  assert.notEqual(arabic.words.cancel.warning, english.words.cancel.warning);
  assert.notEqual(persian.words.schedule.title, english.words.schedule.title);
  assert.notEqual(swahili.words.recording.remove, english.words.recording.remove);
  assert.equal(held.shown.code, 'en');
  assert.equal(held.shown.dir, 'ltr');
  assert.deepEqual(held.words, english.words);
});

test('every outcome has one translated sentence and its numbers travel in the reader’s digits', () => {
  for (const code of ['en', 'ar', 'fa', 'fr', 'sw'] as const) {
    const { number, words } = wordsFor(code);
    assert.deepEqual(Object.keys(words.schedule.refusals).sort(), [...LIVE_EDIT_REFUSALS].sort(), code);
    for (const refusal of LIVE_EDIT_REFUSALS) {
      assert.ok(words.schedule.refusals[refusal].trim(), `${code}.${refusal}`);
      assert.doesNotMatch(words.schedule.refusals[refusal], /\{[a-zA-Z][a-zA-Z0-9]*\}/u, `${code}.${refusal} has an unfilled number`);
    }

    const audience = fill(words.cancel.stats, { learners: number(12), people: number(10) });
    const limit = fill(words.cancel.limit, { cap: number(200), willTell: number(200), people: number(240) });
    const receipt = fill(words.cancel.receipt, { notified: number(200), people: number(240) });
    assert.doesNotMatch(`${audience} ${limit} ${receipt}`, /\{(?:learners|people|cap|willTell|notified)\}/u, code);
    assert.ok(audience.includes(number(12)), `${code} learner count was not locale-formatted`);
    assert.ok(limit.includes(number(200)), `${code} limit was not locale-formatted`);
    assert.ok(receipt.includes(number(240)), `${code} receipt was not locale-formatted`);
    if (code === 'fa') {
      assert.match(audience, /۱۲/u);
      assert.match(limit, /۲۰۰/u);
      assert.match(receipt, /۲۴۰/u);
    }
  }
});
