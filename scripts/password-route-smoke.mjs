// Exercise the real password-change Next route against a synthetic Supabase
// Auth/REST endpoint. The cookie is deliberately forged in the old unsigned
// format. The route must reject it before password reauthentication or update.
// This proves local route wiring only; it is not hosted Auth or production evidence.
import assert from 'node:assert/strict';
import { cp, mkdtemp, rm, symlink } from 'node:fs/promises';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { relative, resolve, sep } from 'node:path';

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const user = {
  id: '0ca318e2-8b44-4a64-9b58-2af31ab941c7',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'password-probe@example.invalid',
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: {},
  created_at: '2026-01-01T00:00:00Z',
};
const expiresAt = Math.floor(Date.now() / 1000) + 3600;
const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: user.id, role: 'authenticated', exp: expiresAt })}.synthetic`;
const session = {
  access_token: token,
  refresh_token: 'synthetic-refresh-token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: expiresAt,
  user,
};
const forgedProof = `${user.id}.${Date.now()}.550e8400-e29b-41d4-a716-446655440000`;
const cookie = `sb-127-auth-token=base64-${encode(session)}; ayahspring_password_recovery=${forgedProof}`;
const calls = { authUser: 0, childState: 0, passwordReauthentication: 0, passwordUpdate: 0 };
const root = resolve(import.meta.dirname, '..');
const smokeRoot = await mkdtemp(resolve(root, '.password-route-smoke-'));
const sourceWeb = resolve(root, 'web');
const isolatedWeb = resolve(smokeRoot, 'web');

// Give this smoke test its own Next build directory. A developer's preview may
// already be using web/.next; sharing that directory makes two dev servers
// corrupt each other's manifests and turns this route check into a 500.
try {
  await cp(sourceWeb, isolatedWeb, {
    recursive: true,
    filter(source) {
      const pathFromWeb = relative(sourceWeb, source);
      if (!pathFromWeb) return true;
      return !pathFromWeb.split(sep).some((part) =>
        part === '.next' || part === 'node_modules' || part === '.env' || part.startsWith('.env.'),
      );
    },
  });
  await symlink(resolve(root, 'node_modules'), resolve(smokeRoot, 'node_modules'), 'dir');
  await symlink(resolve(root, 'packages'), resolve(smokeRoot, 'packages'), 'dir');
} catch (error) {
  await rm(smokeRoot, { recursive: true, force: true });
  throw error;
}

const fakeSupabase = createServer(async (request, response) => {
  response.setHeader('content-type', 'application/json');
  let rawBody = '';
  for await (const chunk of request) rawBody += chunk;
  const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);

  if (url.pathname === '/auth/v1/user' && request.method === 'GET') {
    calls.authUser++;
    if (request.headers.authorization !== `Bearer ${token}`) {
      response.writeHead(401);
      response.end(JSON.stringify({ message: 'synthetic unauthenticated session' }));
      return;
    }
    response.end(JSON.stringify(user));
    return;
  }

  if (url.pathname === '/rest/v1/rpc/my_child_login') {
    calls.childState++;
    response.end(JSON.stringify({ isChild: false, ownPassword: true }));
    return;
  }

  if (url.pathname === '/auth/v1/token') {
    calls.passwordReauthentication++;
    response.writeHead(400);
    response.end(JSON.stringify({ message: 'unexpected synthetic password reauthentication' }));
    return;
  }

  if (url.pathname === '/auth/v1/user' && request.method === 'PUT') {
    calls.passwordUpdate++;
    response.end(JSON.stringify({ user }));
    return;
  }

  response.writeHead(404);
  response.end(JSON.stringify({ message: 'unexpected synthetic endpoint' }));
});
await new Promise((ready) => fakeSupabase.listen(0, '127.0.0.1', ready));

const reservation = createServer();
await new Promise((ready) => reservation.listen(0, '127.0.0.1', ready));
const appPort = reservation.address().port;
await new Promise((ready) => reservation.close(ready));

const next = spawn(process.execPath, [resolve(smokeRoot, 'node_modules/next/dist/bin/next'), 'dev', '-H', '0.0.0.0', '-p', String(appPort)], {
  cwd: isolatedWeb,
  detached: true,
  env: {
    ...process.env,
    NEXT_TELEMETRY_DISABLED: '1',
    NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${fakeSupabase.address().port}`,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'synthetic-anon-key',
    PASSWORD_RECOVERY_PROOF_SECRET: 'synthetic-proof-secret-'.padEnd(44, 'x'),
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let logs = '';
const remember = (chunk) => { logs = `${logs}${chunk.toString()}`.slice(-12000); };
next.stdout.on('data', remember);
next.stderr.on('data', remember);

try {
  await new Promise((ready, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Next startup timed out\n${logs}`)), 60000);
    const inspect = () => {
      if (logs.includes('Ready in')) {
        clearTimeout(timeout);
        ready();
      }
    };
    next.stdout.on('data', inspect);
    next.stderr.on('data', inspect);
    next.once('error', (error) => { clearTimeout(timeout); reject(error); });
    next.once('exit', (code) => { clearTimeout(timeout); reject(new Error(`Next exited ${code}\n${logs}`)); });
  });

  const origin = `http://localhost:${appPort}`;
  const response = await fetch(`${origin}/api/account/password`, {
    method: 'POST',
    headers: {
      cookie,
      origin,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ newPassword: 'synthetic attacker-selected password' }),
    redirect: 'manual',
    signal: AbortSignal.timeout(90000),
  });
  const body = await response.json();

  assert.equal(response.status, 400, `forged recovery proof should be refused\n${JSON.stringify(body)}\n${logs}`);
  assert.deepEqual(body, { ok: false, code: 'current_password_required' });
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.ok(calls.authUser > 0, 'the route did not authenticate the synthetic session');
  assert.ok(calls.childState > 0, 'the route did not check the server-side child-password exception');
  assert.equal(calls.passwordReauthentication, 0, 'the missing current password should be rejected before reauthentication');
  assert.equal(calls.passwordUpdate, 0, 'the forged recovery cookie reached the password writer');
  console.log('Password route smoke passed: forged unsigned recovery proof rejected before Auth password update. Synthetic Auth/REST only; no hosted evidence.');
} finally {
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* the process already exited */ }
  await new Promise((ready) => {
    if (next.exitCode !== null || next.signalCode !== null) return ready();
    const timeout = setTimeout(ready, 5000);
    next.once('exit', () => { clearTimeout(timeout); ready(); });
  });
  if (next.exitCode === null && next.signalCode === null) {
    try { process.kill(-next.pid, 'SIGKILL'); } catch { /* the process already exited */ }
    await new Promise((ready) => {
      if (next.exitCode !== null || next.signalCode !== null) return ready();
      const timeout = setTimeout(ready, 1000);
      next.once('exit', () => { clearTimeout(timeout); ready(); });
    });
  }
  await new Promise((ready) => fakeSupabase.close(ready));
  await rm(smokeRoot, { recursive: true, force: true });
}
