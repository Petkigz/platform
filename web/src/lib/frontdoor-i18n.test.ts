import assert from 'node:assert/strict';
import { test } from 'node:test';

import { languageShownFor, LOCALES } from './i18n/index.ts';
import { CATALOGUES, WRITTEN } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { FRONTDOOR } from './i18n/messages/frontdoor.ts';
import { isWithheld } from './i18n/messages/held.ts';

const KEYS = [
  'chrome.theme',
  'chrome.themeChange',
  'chrome.themeSystem',
  'chrome.themeDark',
  'chrome.themeLight',
  'auth.verseToday',
  'auth.verseCitation',
] as const;
const LANGUAGES = LOCALES.map((locale) => locale.code).filter((code) => code !== 'en');
const placeholders = (text: string) => [...text.matchAll(/\{([a-zA-Z][a-zA-Z0-9]*)\}/gu)].map((match) => match[1]).sort();

test('the theme control and sign-in verse frame are translated in every offered language', () => {
  assert.deepEqual(Object.keys(FRONTDOOR).sort(), [...LANGUAGES].sort());

  for (const code of LANGUAGES) {
    const own = FRONTDOOR[code];
    if (!own) throw new Error(`${code} has no front-door catalogue`);
    assert.deepEqual(Object.keys(own).sort(), [...KEYS].sort(), code);

    for (const key of KEYS) {
      const value: string | undefined = own[key];
      if (typeof value !== 'string') throw new Error(`${code} ${key} is missing`);
      assert.ok(value.trim() !== '' && value === value.trim(), `${code} ${key}`);
      assert.notEqual(value, en[key], `${code} ${key} is still English`);
      assert.deepEqual(placeholders(value), placeholders(en[key]), `${code} ${key} changed its placeholders`);
      assert.equal(WRITTEN[code]?.[key], value, `${code} ${key} is written`);
      assert.equal(CATALOGUES[code]?.[key], isWithheld(code) ? undefined : value, `${code} ${key} is served when its language is offered`);
    }

    const shown = isWithheld(code) ? 'en' : code;
    assert.equal(languageShownFor(code, 'chrome').code, shown);
    assert.equal(languageShownFor(code, 'auth').code, shown);
  }
});
