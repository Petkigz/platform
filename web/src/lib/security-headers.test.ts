import assert from 'node:assert/strict';
import test from 'node:test';
import nextConfig, { securityContentPolicy } from '../../next.config.ts';

test('global security response headers cover every route', async () => {
  const rules = await nextConfig.headers?.();
  assert.ok(rules, 'security headers must be configured');
  const globalRule = rules.find((rule) => rule.source === '/:path*');
  assert.ok(globalRule, 'the security headers must apply to every path');

  const headers = new Map(globalRule.headers.map(({ key, value }) => [key.toLowerCase(), value]));
  assert.equal(headers.get('x-content-type-options'), 'nosniff');
  assert.equal(headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.equal(headers.get('strict-transport-security'), 'max-age=31536000');
  assert.equal(headers.get('content-security-policy'), securityContentPolicy());
  assert.equal(headers.has('x-frame-options'), false, 'a blanket frame denial would break the cross-origin Arena preview');
});

test('the CSP blocks object injection and limits production framing without breaking Arena previews', () => {
  const production = securityContentPolicy('production');
  assert.equal(production, "frame-ancestors 'self'; object-src 'none'; base-uri 'self'");

  const development = securityContentPolicy('development');
  assert.equal(development, "object-src 'none'; base-uri 'self'");
  assert.doesNotMatch(development, /frame-ancestors|X-Frame-Options/iu);
  assert.doesNotMatch(production, /unsafe-inline|unsafe-eval/u);
});

test('Next.js does not advertise its framework version', () => {
  assert.equal(nextConfig.poweredByHeader, false);
});
