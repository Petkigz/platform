import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECT_REF, runHostedPostgrestSmoke } from './hosted-postgrest-smoke.mjs';

const USER_A = '11111111-1111-4111-8111-111111111111';
const USER_B = '22222222-2222-4222-8222-222222222222';
const PRIVATE_EMAIL = 'private-test@example.invalid';
const ACCESS_A = jwt('authenticated', USER_A);
const ACCESS_B = jwt('authenticated', USER_B);
const ANON_KEY = jwt('anon');

function jwt(role, sub) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ role, ...(sub ? { sub } : {}) })}.synthetic-signature`;
}

function response(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function env(extra = {}) {
  return {
    SUPABASE_URL: `https://${PROJECT_REF}.supabase.co`,
    SUPABASE_ANON_KEY: ANON_KEY,
    SUPABASE_ACCESS_TOKEN: ACCESS_A,
    ...extra,
  };
}

test('single-account smoke sends GET-only, redacted Auth and PostgREST requests', async () => {
  const requests = [];
  const results = await runHostedPostgrestSmoke({
    env: env(),
    fetchImpl: async (input, options) => {
      const url = new URL(input);
      requests.push({ url, options });
      assert.equal(options.method, 'GET');
      assert.equal(options.body, undefined);
      assert.equal(options.redirect, 'error');
      assert.equal(options.credentials, 'omit');
      assert.equal(url.hostname, `${PROJECT_REF}.supabase.co`);

      if (url.pathname === '/auth/v1/user') {
        assert.equal(options.headers.authorization, `Bearer ${ACCESS_A}`);
        return response({ id: USER_A, email: PRIVATE_EMAIL, identities: [{ id: 'private-identity' }] });
      }
      assert.equal(url.pathname, '/rest/v1/user_profiles');
      assert.equal(url.searchParams.get('select'), 'user_id');
      assert.equal(url.searchParams.get('limit'), '1');
      if (options.headers.authorization === `Bearer ${ACCESS_A}`) {
        assert.equal(url.searchParams.get('user_id'), `eq.${USER_A}`);
        return response([{ user_id: USER_A }]);
      }
      assert.equal(options.headers.authorization, undefined, 'anonymous request must not carry a bearer token');
      return response([]);
    },
  });

  assert.equal(requests.length, 3);
  assert.ok(results.some((line) => line.startsWith('Auth GET /user: PASS')));
  assert.ok(results.some((line) => line.startsWith('PostgREST authenticated self-profile GET: PASS')));
  assert.ok(results.some((line) => line.startsWith('PostgREST anonymous profile GET: PASS')));
  const output = JSON.stringify(results);
  for (const secret of [USER_A, ACCESS_A, PRIVATE_EMAIL, 'private-identity']) {
    assert.ok(!output.includes(secret), `smoke output leaked ${secret}`);
  }
  assert.match(results.at(-1), /GET-only/);
});

test('optional second test user proves a visible own row and filtered cross-user row', async () => {
  const tokens = new Map([[`Bearer ${ACCESS_A}`, USER_A], [`Bearer ${ACCESS_B}`, USER_B]]);
  const results = await runHostedPostgrestSmoke({
    env: env({ SUPABASE_SECOND_ACCESS_TOKEN: ACCESS_B }),
    fetchImpl: async (input, options) => {
      const url = new URL(input);
      if (url.pathname === '/auth/v1/user') {
        const who = tokens.get(options.headers.authorization);
        assert.ok(who);
        return response({ id: who, email: PRIVATE_EMAIL });
      }
      const target = url.searchParams.get('user_id')?.slice('eq.'.length);
      const caller = tokens.get(options.headers.authorization);
      if (!caller) return response([]);
      return response(caller === target ? [{ user_id: target }] : []);
    },
  });

  assert.ok(results.some((line) => line.startsWith('PostgREST cross-user profile isolation: PASS')));
  const output = JSON.stringify(results);
  for (const secret of [USER_A, USER_B, ACCESS_A, ACCESS_B, PRIVATE_EMAIL]) {
    assert.ok(!output.includes(secret), `smoke output leaked ${secret}`);
  }
});

test('wrong project URL is rejected before a request can send credentials', async () => {
  let calls = 0;
  await assert.rejects(
    runHostedPostgrestSmoke({
      env: env({ SUPABASE_URL: 'https://other-project.supabase.co' }),
      fetchImpl: async () => { calls += 1; return response({}); },
    }),
    /Refusing to send credentials/,
  );
  assert.equal(calls, 0);
});

test('a service-role JWT cannot be used as the signed-in test token', async () => {
  let calls = 0;
  await assert.rejects(
    runHostedPostgrestSmoke({
      env: env({ SUPABASE_ACCESS_TOKEN: jwt('service_role', USER_A) }),
      fetchImpl: async () => { calls += 1; return response({}); },
    }),
    /authenticated-user JWT, not an anon, service-role, or API key/,
  );
  assert.equal(calls, 0);
});

test('a missing own profile fails without printing the user ID', async () => {
  await assert.rejects(
    runHostedPostgrestSmoke({
      env: env(),
      fetchImpl: async (input) => {
        const url = new URL(input);
        return url.pathname === '/auth/v1/user' ? response({ id: USER_A }) : response([]);
      },
    }),
    (error) => {
      assert.match(error.message, /no visible user_profiles row/);
      assert.ok(!error.message.includes(USER_A));
      return true;
    },
  );
});

test('anonymous exposure fails without echoing row data', async () => {
  await assert.rejects(
    runHostedPostgrestSmoke({
      env: env(),
      fetchImpl: async (input, options) => {
        const url = new URL(input);
        if (url.pathname === '/auth/v1/user') return response({ id: USER_A });
        if (options.headers.authorization) return response([{ user_id: USER_A }]);
        return response([{ user_id: USER_A }]);
      },
    }),
    (error) => {
      assert.match(error.message, /returned a profile row to the anonymous role/);
      assert.ok(!error.message.includes(USER_A));
      return true;
    },
  );
});

test('failed Auth responses do not echo their body, email, or token', async () => {
  await assert.rejects(
    runHostedPostgrestSmoke({
      env: env(),
      fetchImpl: async () => response({ message: 'private response', email: PRIVATE_EMAIL, token: ACCESS_A }, 401),
    }),
    (error) => {
      assert.match(error.message, /HTTP 401/);
      assert.ok(!error.message.includes(PRIVATE_EMAIL));
      assert.ok(!error.message.includes(ACCESS_A));
      assert.ok(!error.message.includes('private response'));
      return true;
    },
  );
});
