import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const page = readFileSync(new URL('../app/institutions/page.tsx', import.meta.url), 'utf8');
const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8');

test('the prospective-institution overview is public and distinct from the member portal', () => {
  assert.match(page, /<div className="container section institution-prospect" lang="en" dir="ltr">/u);
  assert.doesNotMatch(page, /createClient|supabase\.auth\.getUser|redirect\(/u);
  assert.match(page, /<h1 id="institution-prospect-title">/u);
  assert.match(page, /href="\/catalogue"/u);
  assert.match(page, /href="\/institution"/u);
  assert.match(page, /does not set a price, accept an order or issue an invoice/u);
  assert.match(layout, /href="\/institutions"/u);
});
