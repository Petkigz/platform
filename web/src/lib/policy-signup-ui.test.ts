import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (relative: string) => readFileSync(new URL(relative, import.meta.url), 'utf8');
const page = read('../app/(auth)/sign-up/page.tsx');
const form = read('../app/(auth)/sign-up/sign-up-form.tsx');
const recorder = read('../app/_shared/signup-agreement.tsx');

test('Terms and Privacy are one sign-up agreement with separate versioned acceptances', () => {
  assert.match(page, /const ASKED = \['terms', 'privacy'\] as const/u);
  assert.equal([...form.matchAll(/type="checkbox"/gu)].length, 1);
  assert.match(form, /agreement\.documents\.map\(\(d\) => \(/u);
  assert.match(form, /href=\{`\/policies\/\$\{d\.slug\}`\}/u);
  assert.match(form, /versionLine=|\{d\.versionLine\}/u);
  assert.match(form, /agreement\.documents\.map\(\(d\) => \(\{ slug: d\.slug, version: d\.version \}\)\)/u);
  assert.match(recorder, /for \(const item of items\)/u);
  assert.match(recorder, /body: JSON\.stringify\(\{ slug: item\.slug, version: item\.version \}\)/u);
});
