import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (relative: string) => readFileSync(new URL(relative, import.meta.url), 'utf8');
const root = read('../app/layout.tsx');
const authLayout = read('../app/(auth)/layout.tsx');
const authShell = read('../app/_shared/auth-shell.tsx');
const signIn = read('../app/(auth)/sign-in/sign-in-form.tsx');
const signUp = read('../app/(auth)/sign-up/sign-up-form.tsx');
const css = read('../app/globals.css');

test('the theme preference follows the system by default and can be explicitly overridden', () => {
  assert.match(root, /parseTheme\(jar\.get\(THEME_COOKIE\)\?\.value\)/u);
  assert.match(root, /\{\.\.\.themeAttributes\(theme\)\}/u);
  assert.match(root, /initialTheme: theme/u);
  for (const key of ['theme', 'themeChange', 'themeSystem', 'themeDark', 'themeLight']) {
    assert.match(root, new RegExp(`t\\('chrome\\.${key}'\\)`, 'u'));
  }
  assert.match(root, /lang: locale\.code/u);
  assert.match(root, /dir: locale\.dir/u);
  assert.doesNotMatch(root, /legend: 'Theme'|change: 'Change theme'/u);
  assert.match(css, /@media \(prefers-color-scheme: dark\)\s*\{\s*:root:not\(\[data-theme\]\)/u);
  assert.match(css, /html\[data-theme='dark'\]/u);
  assert.match(css, /\.theme-control/u);
});

test('sign-in and account creation share the branded ayah frame and local Google mark', () => {
  assert.match(authLayout, /languageShownFor\(code, 'footer'\)/u);
  assert.match(authLayout, /locale=\{\{ code: shown\.code, dir: shown\.dir \}\}/u);
  assert.match(authShell, /ayahForDate\(new Date\(\)\)/u);
  assert.match(authShell, /lang="ar" dir="rtl"/u);
  assert.match(authShell, /t\('auth\.verseToday'\)/u);
  assert.match(authShell, /t\('auth\.verseCitation', \{ reference: ayah\.reference \}\)/u);
  assert.match(authShell, /t\('footer\.tagline'\)/u);
  assert.match(authShell, /lang=\{locale\.code\} dir=\{locale\.dir\}/u);
  assert.match(authShell, /Sahih International · Quran\.com/u);
  assert.match(authShell, /ayah\.sourceUrl/u);
  for (const form of [signIn, signUp]) {
    assert.match(form, /import \{ GoogleMark \} from '@\/components\/google-mark'/u);
    assert.match(form, /<GoogleMark \/>/u);
  }
  assert.match(css, /url\('\/images\/ayahspring-islamic-architecture\.jpg'\)/u);
});
