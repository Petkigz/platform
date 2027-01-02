#!/usr/bin/env node
// Opt-in, read-only check of Auth and PostgREST JWT handling on the one hosted
// Supabase project. This does not replace the disposable PostgREST contract
// suite and does not test writes, reviewer DML, application routes, or exploitability.
// Keep the test user's access token in the operator's environment only.
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROJECT_REF = 'glhxtsgrhhvtbsnlxgxu';
const PROJECT_HOST = `${PROJECT_REF}.supabase.co`;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TIMEOUT_MS = 10_000;

function fail(message) {
  throw new Error(message);
}

function jwtClaims(value) {
  if (typeof value !== 'string') return null;
  const parts = value.split('.');
  if (parts.length !== 3 || parts.some((part) => !part)) return null;
  try {
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function isUserAccessToken(value) {
  const claims = jwtClaims(value);
  return claims?.role === 'authenticated' && typeof claims.sub === 'string' && UUID.test(claims.sub);
}

function validPublicKey(value) {
  if (typeof value !== 'string' || value.length === 0 || /^sb_secret_/i.test(value)) return false;
  if (/^sb_publishable_[A-Za-z0-9_-]{16,}$/.test(value)) return true;
  const parts = value.split('.');
  if (parts.length !== 3) return false;
  try {
    const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    return claims?.role === 'anon';
  } catch {
    return false;
  }
}

function configFrom(env) {
  const rawUrl = env.SUPABASE_URL?.trim();
  const publicKey = env.SUPABASE_ANON_KEY?.trim();
  const accessToken = env.SUPABASE_ACCESS_TOKEN?.trim();
  const secondAccessToken = env.SUPABASE_SECOND_ACCESS_TOKEN?.trim() || null;
  const expectedUserId = env.SUPABASE_EXPECTED_USER_ID?.trim().toLowerCase() || null;

  if (!rawUrl || !publicKey || !accessToken) {
    fail('Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_ACCESS_TOKEN in the environment. Do not put credentials in source files or command arguments.');
  }

  let base;
  try {
    base = new URL(rawUrl);
  } catch {
    fail('SUPABASE_URL is not a valid URL.');
  }
  if (
    base.protocol !== 'https:' || base.hostname !== PROJECT_HOST || base.port ||
    (base.pathname !== '/' && base.pathname !== '') || base.search || base.hash ||
    base.username || base.password
  ) {
    fail(`Refusing to send credentials: SUPABASE_URL must be the HTTPS URL for project ${PROJECT_REF}.`);
  }
  if (!validPublicKey(publicKey)) {
    fail('SUPABASE_ANON_KEY must be a Supabase anon JWT or publishable key, never a secret/service-role key.');
  }
  if (!isUserAccessToken(accessToken) || accessToken === publicKey) {
    fail('SUPABASE_ACCESS_TOKEN must be an authenticated-user JWT, not an anon, service-role, or API key.');
  }
  if (secondAccessToken && (!isUserAccessToken(secondAccessToken) || secondAccessToken === accessToken || secondAccessToken === publicKey)) {
    fail('SUPABASE_SECOND_ACCESS_TOKEN must be a different authenticated-user JWT.');
  }
  if (expectedUserId && !UUID.test(expectedUserId)) {
    fail('SUPABASE_EXPECTED_USER_ID must be a UUID.');
  }
  return { base, publicKey, accessToken, secondAccessToken, expectedUserId };
}

async function getJson(fetchImpl, url, publicKey, accessToken, route) {
  const headers = { apikey: publicKey, accept: 'application/json' };
  if (accessToken) headers.authorization = `Bearer ${accessToken}`;

  let response;
  try {
    response = await fetchImpl(url, {
      method: 'GET',
      headers,
      credentials: 'omit',
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    fail(`${route} request failed (network, TLS, redirect, or timeout). Response details and credentials were suppressed.`);
  }

  if (response.status !== 200) return { status: response.status, body: null };
  try {
    return { status: response.status, body: await response.json() };
  } catch {
    fail(`${route} returned a non-JSON response; the response body was suppressed.`);
  }
}

async function getAuthUser(fetchImpl, base, publicKey, accessToken, label) {
  const route = 'GET /auth/v1/user';
  const { status, body } = await getJson(
    fetchImpl,
    new URL('/auth/v1/user', base),
    publicKey,
    accessToken,
    route,
  );
  if (status !== 200) fail(`${route} for ${label} returned HTTP ${status}; check that the test user's session is valid for this project. Response body suppressed.`);
  if (!body || typeof body !== 'object' || !UUID.test(body.id ?? '')) {
    fail(`${route} for ${label} did not return a valid user ID. Response body suppressed.`);
  }
  return body.id.toLowerCase();
}

async function profileRows(fetchImpl, base, publicKey, accessToken, targetUserId) {
  const url = new URL('/rest/v1/user_profiles', base);
  url.searchParams.set('select', 'user_id');
  url.searchParams.set('user_id', `eq.${targetUserId}`);
  url.searchParams.set('limit', '1');
  const route = 'GET /rest/v1/user_profiles?select=user_id';
  const { status, body } = await getJson(fetchImpl, url, publicKey, accessToken, route);
  if (status !== 200) fail(`${route} returned HTTP ${status}; authenticated profile reads should be scoped by RLS. Response body suppressed.`);
  if (!Array.isArray(body) || body.length > 1) {
    fail(`${route} returned an unexpected response shape. Response body suppressed.`);
  }
  for (const row of body) {
    if (!row || Object.keys(row).length !== 1 || row.user_id?.toLowerCase() !== targetUserId) {
      fail(`${route} returned data outside the requested user-ID projection. Response body suppressed.`);
    }
  }
  return body.length;
}

async function anonProfileRequest(fetchImpl, base, publicKey, userId) {
  const url = new URL('/rest/v1/user_profiles', base);
  url.searchParams.set('select', 'user_id');
  url.searchParams.set('user_id', `eq.${userId}`);
  url.searchParams.set('limit', '1');
  const route = 'anonymous GET /rest/v1/user_profiles?select=user_id';
  // No Authorization header models the anonymous API role. The request sends
  // only the public anon/publishable key and asks for one user's ID column.
  const { status, body } = await getJson(fetchImpl, url, publicKey, null, route);
  if (status === 401 || status === 403) return 'denied';
  if (status !== 200) fail(`${route} returned HTTP ${status}; response body suppressed.`);
  if (!Array.isArray(body)) fail(`${route} returned an unexpected response shape. Response body suppressed.`);
  if (body.length !== 0) fail(`${route} returned a profile row to the anonymous role. No row values were logged.`);
  return 'filtered';
}

/** Run read-only Auth and PostgREST checks using a dedicated test account. */
export async function runHostedPostgrestSmoke({ env = process.env, fetchImpl = globalThis.fetch } = {}) {
  if (typeof fetchImpl !== 'function') fail('A Fetch API implementation is required.');
  const config = configFrom(env);
  const userId = await getAuthUser(fetchImpl, config.base, config.publicKey, config.accessToken, 'primary test user');
  if (config.expectedUserId && userId !== config.expectedUserId) {
    fail('The authenticated test user does not match SUPABASE_EXPECTED_USER_ID; no ID was printed.');
  }

  const ownRows = await profileRows(fetchImpl, config.base, config.publicKey, config.accessToken, userId);
  if (ownRows !== 1) {
    fail('The authenticated test user has no visible user_profiles row; use a provisioned test account before checking self-row RLS.');
  }
  const anonymousResult = await anonProfileRequest(fetchImpl, config.base, config.publicKey, userId);
  const results = [
    'Auth GET /user: PASS (valid test-user session; identity redacted).',
    'PostgREST authenticated self-profile GET: PASS (only user_id selected; value redacted).',
    `PostgREST anonymous profile GET: PASS (${anonymousResult === 'denied' ? 'request denied' : 'no row visible'}).`,
  ];

  if (config.secondAccessToken) {
    const secondId = await getAuthUser(fetchImpl, config.base, config.publicKey, config.secondAccessToken, 'second test user');
    if (secondId === userId) fail('The two supplied sessions belong to the same user; cross-user isolation was not tested.');
    const secondOwnRows = await profileRows(fetchImpl, config.base, config.publicKey, config.secondAccessToken, secondId);
    if (secondOwnRows !== 1) fail('The second test user has no visible user_profiles row; cross-user isolation was not tested.');
    const crossRows = await profileRows(fetchImpl, config.base, config.publicKey, config.accessToken, secondId);
    if (crossRows !== 0) fail('The primary test user could read the second test user profile. No row values were logged.');
    results.push('PostgREST cross-user profile isolation: PASS (two dedicated test users; IDs redacted).');
  } else {
    results.push('PostgREST cross-user isolation: NOT TESTED (optional second test-user token not supplied).');
  }

  results.push('Safety: all requests were GET-only; no IDs, emails, tokens, keys, or response rows were printed.');
  return results;
}

function help() {
  console.log(`Read-only hosted Supabase Auth/PostgREST smoke test for ${PROJECT_REF}.

Required environment variables:
  SUPABASE_URL                 https://${PROJECT_REF}.supabase.co
  SUPABASE_ANON_KEY            anon JWT or sb_publishable_ key (never a secret key)
  SUPABASE_ACCESS_TOKEN        short-lived JWT for a dedicated test user

Optional:
  SUPABASE_EXPECTED_USER_ID    UUID to ensure the intended test user is used
  SUPABASE_SECOND_ACCESS_TOKEN second dedicated user's JWT; tests cross-user profile isolation

Run: node scripts/hosted-postgrest-smoke.mjs
No credentials are accepted as command-line arguments or printed. The script sends GET requests only.`);
}

async function main() {
  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    help();
    return;
  }
  try {
    const results = await runHostedPostgrestSmoke();
    for (const result of results) console.log(result);
  } catch (error) {
    console.error(`Hosted Supabase smoke test failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  void main();
}
