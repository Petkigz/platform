import assert from 'node:assert/strict';
import test from 'node:test';

import { hasSameOrigin } from './same-origin.ts';

const request = (origin?: string, url = 'https://admin.example.test/api/admin/disputes') => new Request(url, {
  method: 'POST',
  headers: origin ? { origin } : undefined,
});

test('same-origin writes require an explicit exact Origin', () => {
  assert.equal(hasSameOrigin(request('https://admin.example.test')), true);
  assert.equal(hasSameOrigin(request('https://evil.example.test')), false);
  assert.equal(hasSameOrigin(request('https://admin.example.test.attacker.invalid')), false);
  assert.equal(hasSameOrigin(request('https://admin.example.test:444')), false);
  assert.equal(hasSameOrigin(request()), false);
  assert.equal(hasSameOrigin(request('null')), false);
});

test('the external Host and forwarded HTTPS protocol override an internal dev-server URL', () => {
  assert.equal(hasSameOrigin({
    url: 'http://0.0.0.0:3000/api/admin/disputes',
    headers: new Headers({
      host: 'admin.example.test',
      'x-forwarded-proto': 'https, http',
      origin: 'https://admin.example.test',
    }),
  }), true);
  assert.equal(hasSameOrigin({
    url: 'http://0.0.0.0:3000/api/admin/disputes',
    headers: new Headers({
      host: 'admin.example.test',
      'x-forwarded-proto': 'https',
      origin: 'https://admin.example.test/',
    }),
  }), false);
});

test('an invalid request URL fails closed', () => {
  assert.equal(hasSameOrigin({
    url: 'not a url',
    headers: new Headers({ origin: 'https://admin.example.test' }),
  }), false);
});
