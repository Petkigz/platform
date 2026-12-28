import assert from 'node:assert/strict';
import { test } from 'node:test';

import { publicSiteUrl } from './site-links.ts';

test('website handoff is disabled without a configured HTTPS site', () => {
  const previous = process.env.EXPO_PUBLIC_SITE_URL;
  delete process.env.EXPO_PUBLIC_SITE_URL;
  assert.equal(publicSiteUrl('/account'), null);
  process.env.EXPO_PUBLIC_SITE_URL = 'http://ayahspring.example';
  assert.equal(publicSiteUrl('/account'), null);
  if (previous === undefined) delete process.env.EXPO_PUBLIC_SITE_URL;
  else process.env.EXPO_PUBLIC_SITE_URL = previous;
});

test('website handoff builds a same-origin URL and encodes route values', () => {
  const previous = process.env.EXPO_PUBLIC_SITE_URL;
  process.env.EXPO_PUBLIC_SITE_URL = ' https://learn.example/ ';
  assert.equal(publicSiteUrl('/account'), 'https://learn.example/account');
  assert.equal(publicSiteUrl('/courses/arabic%20basics/buy'), 'https://learn.example/courses/arabic%20basics/buy');
  assert.equal(publicSiteUrl('//outside.example/path'), null);
  assert.equal(publicSiteUrl('/\\\\outside.example/path'), null);
  if (previous === undefined) delete process.env.EXPO_PUBLIC_SITE_URL;
  else process.env.EXPO_PUBLIC_SITE_URL = previous;
});
