import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import { inAppPlatformHref } from './platform-route.ts';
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

test('every website page route maps to the authenticated in-app platform tab', () => {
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
    assert.deepEqual(inAppPlatformHref(path), {
      pathname: '/platform',
      params: { path },
    }, `${path} should open through the in-app platform tab`);
  }
});
