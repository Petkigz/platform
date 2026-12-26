import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  getPasswordRecoveryProofSecret,
  hasPasswordRecoveryProof,
  PASSWORD_RECOVERY_PROOF_TTL_MS,
  PASSWORD_RECOVERY_PROOF_SECRET_MIN_BYTES,
  passwordRecoveryProofValue,
  performProtectedPasswordChange,
  resolvePasswordChangeMode,
} from './password-change.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('a signed recovery proof is bound to its user and expires after fifteen minutes', () => {
  const secret = 'r'.repeat(PASSWORD_RECOVERY_PROOF_SECRET_MIN_BYTES);
  const proof = passwordRecoveryProofValue(
    'user-1', secret, 1_000_000, '550e8400-e29b-41d4-a716-446655440000',
  );
  assert.equal(hasPasswordRecoveryProof(proof, 'user-1', secret, 1_000_000), true);
  assert.equal(hasPasswordRecoveryProof(proof, 'user-2', secret, 1_000_001), false);
  assert.equal(hasPasswordRecoveryProof(proof, 'user-1', 'w'.repeat(32), 1_000_001), false);
  assert.equal(hasPasswordRecoveryProof(proof, 'user-1', secret, 1_000_000 + PASSWORD_RECOVERY_PROOF_TTL_MS), true);
  assert.equal(hasPasswordRecoveryProof(proof, 'user-1', secret, 1_000_001 + PASSWORD_RECOVERY_PROOF_TTL_MS), false);
  assert.equal(hasPasswordRecoveryProof('user-1.not-a-time', 'user-1', secret, 1_000_001), false);
  assert.equal(hasPasswordRecoveryProof('user-1.1000000.550e8400-e29b-41d4-a716-446655440000', 'user-1', secret, 1_000_001), false);
  assert.equal(hasPasswordRecoveryProof(proof.replace('user-1', 'user-2'), 'user-2', secret, 1_000_000), false);
  assert.equal(hasPasswordRecoveryProof(proof.replace(/.$/u, proof.endsWith('A') ? 'B' : 'A'), 'user-1', secret, 1_000_000), false);
  assert.equal(hasPasswordRecoveryProof(passwordRecoveryProofValue('user-1', secret, 1_000_002), 'user-1', secret, 1_000_001), false);
  assert.equal(hasPasswordRecoveryProof(proof, 'user-1', null, 1_000_001), false);
  assert.equal(hasPasswordRecoveryProof(null, 'user-1', secret, 1_000_001), false);
});

test('the recovery-proof secret is accepted only when it is strong enough', () => {
  assert.equal(getPasswordRecoveryProofSecret({ PASSWORD_RECOVERY_PROOF_SECRET: 's'.repeat(32) }), 's'.repeat(32));
  assert.equal(getPasswordRecoveryProofSecret({ PASSWORD_RECOVERY_PROOF_SECRET: 's'.repeat(31) }), null);
  assert.equal(getPasswordRecoveryProofSecret({ PASSWORD_RECOVERY_PROOF_SECRET: '   ' }), null);
  assert.equal(getPasswordRecoveryProofSecret({}), null);
  assert.throws(() => passwordRecoveryProofValue('user-1', 'short'), /strong password recovery proof secret/u);
});

test('the server chooses child-first, then verified recovery, otherwise current-password', () => {
  assert.equal(resolvePasswordChangeMode({ childFirstPassword: true, recoveryProof: true }), 'child-first-password');
  assert.equal(resolvePasswordChangeMode({ childFirstPassword: true, recoveryProof: false }), 'child-first-password');
  assert.equal(resolvePasswordChangeMode({ childFirstPassword: false, recoveryProof: true }), 'recovery');
  assert.equal(resolvePasswordChangeMode({ childFirstPassword: false, recoveryProof: false }), 'current-password');
});

test('ordinary password changes verify the current password for the same account before updating', async () => {
  const calls: Array<{ name: string; values: unknown[] }> = [];
  const result = await performProtectedPasswordChange({
    async verifyCurrentPassword(email, password) {
      calls.push({ name: 'verify', values: [email, password] });
      return { userId: 'user-1', authenticated: true, error: null };
    },
    async updatePassword(password) {
      calls.push({ name: 'update', values: [password] });
      return { updated: true, error: null };
    },
  }, {
    expectedUserId: 'user-1', currentEmail: 'reader@example.com',
    currentPassword: 'old password', newPassword: 'new password', mode: 'current-password',
  });

  assert.deepEqual(result, { ok: true });
  assert.deepEqual(calls, [
    { name: 'verify', values: ['reader@example.com', 'old password'] },
    { name: 'update', values: ['new password'] },
  ]);
});

test('missing current passwords, provider refusal, and another account never reach the writer', async () => {
  const base = {
    expectedUserId: 'user-1', currentEmail: 'reader@example.com',
    currentPassword: 'wrong', newPassword: 'new password', mode: 'current-password' as const,
  };
  const cases = [
    { input: { ...base, currentPassword: '' }, verification: null },
    { input: base, verification: { userId: 'user-1', authenticated: false, error: new Error('Invalid login credentials') } },
    { input: base, verification: { userId: 'user-2', authenticated: true, error: null } },
    { input: base, verification: { userId: 'user-1', authenticated: true, error: new Error('private provider detail') } },
  ];

  for (const { input, verification } of cases) {
    let updateCalls = 0;
    const result = await performProtectedPasswordChange({
      async verifyCurrentPassword() {
        if (!verification) throw new Error('The missing password must be rejected before Auth.');
        return verification;
      },
      async updatePassword() { updateCalls++; return { updated: true, error: null }; },
    }, input);
    assert.equal(result.ok, false);
    assert.equal(updateCalls, 0);
  }
});

test('a confirmed recovery or child first-password can update without an old password', async () => {
  for (const mode of ['recovery', 'child-first-password'] as const) {
    const calls: string[] = [];
    const result = await performProtectedPasswordChange({
      async verifyCurrentPassword() { calls.push('verify'); throw new Error('must not ask for an old password'); },
      async updatePassword(password) { calls.push(`update:${password}`); return { updated: true, error: null }; },
    }, {
      expectedUserId: 'user-1', currentEmail: '', currentPassword: '',
      newPassword: 'first password', mode,
    });
    assert.deepEqual(result, { ok: true });
    assert.deepEqual(calls, ['update:first password']);
  }
});

test('new-password validation and provider update failures are returned without unbounded text', async () => {
  const auth = {
    async verifyCurrentPassword() { return { userId: 'user-1', authenticated: true, error: null }; },
    async updatePassword() { return { updated: false, error: new Error(`  ${'x'.repeat(400)}  `) }; },
  };
  const common = {
    expectedUserId: 'user-1', currentEmail: 'reader@example.com',
    currentPassword: 'old password', mode: 'current-password' as const,
  };

  assert.deepEqual(await performProtectedPasswordChange(auth, { ...common, newPassword: '' }), {
    ok: false, code: 'new_password_required', status: 400,
  });
  assert.deepEqual(await performProtectedPasswordChange(auth, { ...common, newPassword: 'x'.repeat(1025) }), {
    ok: false, code: 'new_password_too_long', status: 400,
  });
  const result = await performProtectedPasswordChange(auth, { ...common, newPassword: 'new password' });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, 'request_failed');
    assert.equal(result.message?.length, 240);
    assert.equal(result.status, 409);
  }
});

test('the recovery cookie is minted only after a recovery OTP gives a user session', () => {
  const confirmation = read('../app/auth/confirm/route.ts');
  assert.match(confirmation, /verifyOtp\(\{ type, token_hash \}\)/u);
  assert.match(confirmation, /type === 'recovery'/u);
  assert.match(confirmation, /data\.user\?\.id/u);
  assert.match(confirmation, /PASSWORD_RECOVERY_COOKIE/u);
  assert.match(confirmation, /getPasswordRecoveryProofSecret\(\)/u);
  assert.match(confirmation, /&& proofSecret/u);
  assert.match(confirmation, /passwordRecoveryProofValue\(data\.user\.id, proofSecret\)/u);
  assert.match(confirmation, /httpOnly: true/u);
  assert.match(confirmation, /maxAge: PASSWORD_RECOVERY_PROOF_TTL_SECONDS/u);
});

test('a forged unsigned cookie cannot unlock the recovery exception used by the write route', async () => {
  const route = read('../app/api/account/password/route.ts');
  const secret = 'r'.repeat(PASSWORD_RECOVERY_PROOF_SECRET_MIN_BYTES);
  const forgedCookie = 'user-1.1000000.550e8400-e29b-41d4-a716-446655440000';
  const recoveryProof = hasPasswordRecoveryProof(forgedCookie, 'user-1', secret, 1_000_000);
  const mode = resolvePasswordChangeMode({ childFirstPassword: false, recoveryProof });
  let updateCalls = 0;
  const result = await performProtectedPasswordChange({
    async verifyCurrentPassword() { throw new Error('the forged proof must require the current password'); },
    async updatePassword() { updateCalls++; return { updated: true, error: null }; },
  }, {
    expectedUserId: 'user-1', currentEmail: 'reader@example.com', currentPassword: '',
    newPassword: 'attacker password', mode,
  });

  assert.match(route, /hasPasswordRecoveryProof\([\s\S]*getPasswordRecoveryProofSecret\(\)/u);
  assert.equal(recoveryProof, false);
  assert.equal(mode, 'current-password');
  assert.deepEqual(result, { ok: false, code: 'current_password_required', status: 400 });
  assert.equal(updateCalls, 0);
});

test('the page and write route decide recovery and child-first exceptions on the server', () => {
  const page = read('../app/account/password/page.tsx');
  const route = read('../app/api/account/password/route.ts');
  assert.match(page, /hasPasswordRecoveryProof\(/u);
  assert.match(page, /requireCurrentPassword=\{!first && !recoveryProof\}/u);
  assert.match(route, /hasSameOrigin\(request\)/u);
  assert.match(route, /sessionClient\.rpc\('my_child_login'\)/u);
  assert.match(route, /hasPasswordRecoveryProof\(/u);
  assert.match(route, /resolvePasswordChangeMode\(/u);
  assert.match(route, /reauthenticated\.auth\.signInWithPassword\(/u);
  assert.match(route, /client\.auth\.updateUser\(\{ password \}\)/u);
  assert.doesNotMatch(route, /body\.(?:mode|recovery|childFirstPassword)/u);
  assert.match(route, /expectedUserId: user\.id/u);
});

test('accounts with a password can reach the protected change form and its reset fallback', () => {
  const accountPage = read('../app/account/page.tsx');
  assert.match(accountPage, /\{hasPassword \? \(/u);
  assert.match(accountPage, /Link href="\/account\/password"/u);
  assert.match(accountPage, /Link href="\/forgot-password"/u);
  assert.match(accountPage, /t\('auth\.updatePassword'\)/u);
});

test('the browser form uses the protected route and never calls Supabase Auth directly', () => {
  const form = read('../app/account/password-form.tsx');
  assert.match(form, /fetch\('\/api\/account\/password'/u);
  assert.match(form, /autoComplete="current-password"/u);
  assert.doesNotMatch(form, /createClient|signInWithPassword|updateUser/u);
});
