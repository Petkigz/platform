import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('public preview pages send signed-out visitors through sign-in before reading media resources', () => {
  const page = readFileSync(new URL('../app/courses/[slug]/preview/[lessonId]/page.tsx', import.meta.url), 'utf8');
  assert.match(page, /supabase\.auth\.getUser\(\)/u);
  assert.match(page, /if \(!user\) redirect\(/u);
  assert.match(page, /\/sign-in\?next=/u);
  assert.ok(page.indexOf('if (!user) redirect(') < page.indexOf(".from('lesson_resources')"));
});

test('database policy does not expose lesson-resource rows or media URLs to anonymous sessions', () => {
  const migration = readFileSync(new URL('../../../supabase/migrations/20261281176000_signed_in_free_media_previews.sql', import.meta.url), 'utf8');
  assert.match(migration, /create policy lesson_resources_read[\s\S]*for select to authenticated/u);
  assert.match(migration, /public\.current_user_id\(\) is not null/u);
  assert.match(migration, /revoke select on public\.lesson_resources from anon/u);
  assert.match(migration, /public\.setting_bool\('learning\.previews',false\)/u);
});
