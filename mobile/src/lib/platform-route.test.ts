import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import { inAppPlatformHref, nativePlatformRoute, platformPathRequiresNativeSession } from './platform-route.ts';
import { safePlatformPath } from './platform-bridge.ts';

const webAppRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../../web/src/app');

function pageFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return pageFiles(path);
    return entry.isFile() && /^page\.(tsx|jsx)$/u.test(entry.name) ? [path] : [];
  });
}

function websitePath(file: string): string {
  const relativePath = relative(webAppRoot, file).split(sep).join('/');
  const withoutRouteGroups = relativePath
    .replace(/(^|\/)\([^/]+\)(?=\/|$)/gu, '$1')
    .replace(/^\/+/, '');
  const withoutPage = /^(?:page\.tsx|page\.jsx)$/u.test(withoutRouteGroups)
    ? ''
    : withoutRouteGroups.replace(/\/page\.(tsx|jsx)$/u, '');
  return withoutPage ? `/${withoutPage}` : '/';
}

test('every website page route maps to a dedicated authenticated in-app feature screen', () => {
  const pages = pageFiles(webAppRoot);
  const mapped = pages.map((file) => ({ file, path: websitePath(file) }));
  const adminPages = mapped.filter(({ path }) => path === '/admin' || path.startsWith('/admin/'));
  const nonAdminPages = mapped.filter(({ path }) => !(path === '/admin' || path.startsWith('/admin/')));

  // A page addition or removal is a point to review whether this route-level
  // in-app coverage rule still fits. Admin is included rather than filtered.
  assert.equal(nonAdminPages.length, 92);
  assert.equal(adminPages.length, 48);

  for (const { file, path } of mapped) {
    assert.ok(path.startsWith('/'), `${file} should resolve to a same-site path`);
    assert.equal(safePlatformPath(path), path, `${path} should pass the WebView route guard`);
    const nativeRoute = nativePlatformRoute(path);
    assert.deepEqual(
      inAppPlatformHref(path),
      nativeRoute ?? { pathname: '/platform-web', params: { path } },
      `${path} should open through its native feature or dedicated in-app platform screen`,
    );
  }
});

test('protected platform routes require the native sign-in before opening', () => {
  assert.deepEqual(nativePlatformRoute('/companion/counter'), '/companion/counter');
  assert.deepEqual(nativePlatformRoute('/companion/hijri'), '/companion/hijri');
  assert.equal(nativePlatformRoute('/companion/prayer-times'), null);
  assert.equal(platformPathRequiresNativeSession('/companion/counter'), true);
  assert.equal(platformPathRequiresNativeSession('/companion/hijri'), true);
  assert.equal(platformPathRequiresNativeSession('/about'), false);
  assert.equal(platformPathRequiresNativeSession('/catalogue'), false);
  assert.equal(platformPathRequiresNativeSession('/courses/arabic-basics'), false);
  assert.equal(platformPathRequiresNativeSession('/referral/code'), false);
  assert.equal(platformPathRequiresNativeSession('/companion/prayer-times'), true);
  assert.equal(platformPathRequiresNativeSession('/sponsor'), true);
  assert.equal(platformPathRequiresNativeSession('/institutions'), true);
  assert.equal(platformPathRequiresNativeSession('/courses/arabic-basics/buy'), true);
  assert.equal(platformPathRequiresNativeSession('/courses/arabic-basics/preview/lesson-1'), true);
  assert.equal(platformPathRequiresNativeSession('/sponsor/apply'), true);
  assert.equal(platformPathRequiresNativeSession('/share/invite/token'), true);
  assert.equal(platformPathRequiresNativeSession('/account/password'), true);
  assert.equal(platformPathRequiresNativeSession('/subscriptions'), true);
  assert.equal(platformPathRequiresNativeSession('/admin'), true);
});
