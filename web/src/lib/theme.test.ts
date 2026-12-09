import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DEFAULT_THEME,
  THEMES,
  nextTheme,
  parseTheme,
  themeAttributes,
  themeCookie,
  themeFromCookie,
} from './theme.ts';

test('theme preference accepts only the three supported modes', () => {
  assert.equal(DEFAULT_THEME, 'system');
  for (const theme of THEMES) assert.equal(parseTheme(theme), theme);
  assert.deepEqual(themeAttributes('system'), {});
  assert.deepEqual(themeAttributes('dark'), { 'data-theme': 'dark' });
  assert.deepEqual(themeAttributes('light'), { 'data-theme': 'light' });
  for (const invalid of [null, undefined, '', 'auto', 'Dark', {}, 1]) {
    assert.equal(parseTheme(invalid), 'system');
  }
});

test('the theme button cycles through system, dark, light, system', () => {
  assert.deepEqual(
    [nextTheme('system'), nextTheme('dark'), nextTheme('light')],
    ['dark', 'light', 'system'],
  );
});

test('theme cookies are same-site, path-wide and safely parsed', () => {
  assert.equal(themeCookie('dark'), 'ayahspring_theme=dark; Path=/; Max-Age=31536000; SameSite=Lax');
  assert.equal(themeCookie('light', true), 'ayahspring_theme=light; Path=/; Max-Age=31536000; SameSite=Lax; Secure');
  assert.equal(themeFromCookie('session=abc; ayahspring_theme=dark; another=1'), 'dark');
  assert.equal(themeFromCookie('ayahspring_theme=system'), 'system');
  assert.equal(themeFromCookie('session=abc'), null);
  assert.equal(themeFromCookie('ayahspring_theme=unknown'), null);
  assert.equal(themeFromCookie('ayahspring_theme=%E0%A4%A'), null);
});
