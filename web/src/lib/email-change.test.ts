import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  accountEmailChangeAvailability,
  accountEmailChangeReady,
  accountEmailChangeRedirectUrl,
  validateAccountEmailChange,
} from './email-change.ts';
import { performReauthenticatedAccountEmailChange } from './email-change-server.ts';

const facts = {
  primaryProvider: 'email', providers: ['email'], hasPassword: true,
  email: 'reader@example.com', methodsReadable: true, notificationsReady: true,
};

test('email changes remain opt-in until server/Auth and notification readiness is verified', () => {
  for (const value of [undefined, '', 'true', 'yes', '0', ' 1 ']) {
    assert.equal(accountEmailChangeReady(value), false, String(value));
  }
  assert.equal(accountEmailChangeReady('1'), true);
});

test('Google and Apple accounts and unreadable sign-in methods never get an editable email', () => {
  assert.equal(accountEmailChangeAvailability({ ...facts, primaryProvider: 'google', providers: ['email', 'google'] }), 'provider_managed');
  assert.equal(accountEmailChangeAvailability({ ...facts, primaryProvider: 'apple' }), 'provider_managed');
  assert.equal(accountEmailChangeAvailability({ ...facts, methodsReadable: false }), 'methods_unavailable');
  assert.equal(accountEmailChangeAvailability({ ...facts, hasPassword: false }), 'no_password');
  assert.equal(accountEmailChangeAvailability({ ...facts, email: null }), 'no_password');
  assert.equal(accountEmailChangeAvailability({ ...facts, notificationsReady: false }), 'not_configured');
  assert.equal(accountEmailChangeAvailability(facts), 'ready');
});

test('request validation refuses missing password, invalid addresses, and the current address', () => {
  const input = { currentEmail: 'reader@example.com', currentPassword: 'correct horse', newEmail: 'new@example.net' };
  assert.deepEqual(validateAccountEmailChange({ ...input, currentPassword: '' }), { ok: false, code: 'password_required' });
  assert.deepEqual(validateAccountEmailChange({ ...input, currentPassword: 'x'.repeat(1025) }), { ok: false, code: 'password_required' });
  assert.deepEqual(validateAccountEmailChange({ ...input, newEmail: 'not an address' }), { ok: false, code: 'email_invalid' });
  assert.deepEqual(validateAccountEmailChange({ ...input, newEmail: 'x'.repeat(321) + '@example.net' }), { ok: false, code: 'email_invalid' });
  assert.deepEqual(validateAccountEmailChange({ ...input, newEmail: ' READER@example.com ' }), { ok: false, code: 'email_same' });
  assert.deepEqual(validateAccountEmailChange({ ...input, newEmail: ' new@example.net ' }), { ok: true, email: 'new@example.net' });
});

test('the server verifies the submitted password for the same user before requesting the email change', async () => {
  const calls: Array<{ name: string; values: unknown[] }> = [];
  const result = await performReauthenticatedAccountEmailChange({
    async verifyCurrentPassword(email, password) {
      calls.push({ name: 'verify', values: [email, password] });
      return { userId: 'user-1', authenticated: true, error: null };
    },
    async updateEmail(email, redirectTo) {
      calls.push({ name: 'update', values: [email, redirectTo] });
      return { updated: true, error: null };
    },
  }, {
    expectedUserId: 'user-1', currentEmail: 'reader@example.com',
    currentPassword: 'correct horse', newEmail: ' new@example.net ', origin: 'https://platform.example',
  });

  assert.deepEqual(result, { ok: true, email: 'new@example.net' });
  assert.deepEqual(calls, [
    { name: 'verify', values: ['reader@example.com', 'correct horse'] },
    { name: 'update', values: ['new@example.net', 'https://platform.example/auth/callback?next=%2Faccount'] },
  ]);
});

test('wrong passwords, no fresh session, or a different reauthenticated user never update the email', async () => {
  for (const verification of [
    { userId: 'user-1', authenticated: false, error: null },
    { userId: 'user-1', authenticated: true, error: new Error('private Auth detail') },
    { userId: 'user-2', authenticated: true, error: null },
  ]) {
    let updateCalls = 0;
    const result = await performReauthenticatedAccountEmailChange({
      async verifyCurrentPassword() { return verification; },
      async updateEmail() { updateCalls++; return { updated: true, error: null }; },
    }, {
      expectedUserId: 'user-1', currentEmail: 'reader@example.com',
      currentPassword: 'wrong', newEmail: 'new@example.net', origin: 'https://platform.example',
    });
    assert.deepEqual(result, { ok: false, code: 'reauthentication_failed', status: 401 });
    assert.equal(updateCalls, 0);
    assert.doesNotMatch(JSON.stringify(result), /private Auth detail/u);
  }
});

test('provider failures are returned as generic results without exposing Auth details', async () => {
  const result = await performReauthenticatedAccountEmailChange({
    async verifyCurrentPassword() { return { userId: 'user-1', authenticated: true, error: null }; },
    async updateEmail() { return { updated: false, error: new Error('address already registered') }; },
  }, {
    expectedUserId: 'user-1', currentEmail: 'reader@example.com',
    currentPassword: 'correct horse', newEmail: 'new@example.net', origin: 'https://platform.example',
  });
  assert.deepEqual(result, { ok: false, code: 'request_failed', status: 409 });
  assert.doesNotMatch(JSON.stringify(result), /address already registered/u);
});

test('the callback stays on the same site and returns through the existing code exchange', () => {
  assert.equal(
    accountEmailChangeRedirectUrl('https://platform.example/'),
    'https://platform.example/auth/callback?next=%2Faccount',
  );
  const callback = readFileSync(new URL('../app/auth/callback/route.ts', import.meta.url), 'utf8');
  assert.match(callback, /exchangeCodeForSession\(code\)/u);
  assert.match(callback, /safeNextPath\(searchParams\.get\('next'\), '\/dashboard'\)/u);
});

test('the browser posts to the guarded server route and never verifies or updates Auth directly', () => {
  const form = readFileSync(new URL('../app/account/email-change-form.tsx', import.meta.url), 'utf8');
  const route = readFileSync(new URL('../app/api/account/email-change/route.ts', import.meta.url), 'utf8');
  const server = readFileSync(new URL('./email-change-server.ts', import.meta.url), 'utf8');
  const page = readFileSync(new URL('../app/account/page.tsx', import.meta.url), 'utf8');
  assert.match(form, /fetch\('\/api\/account\/email-change'/u);
  assert.doesNotMatch(form, /signInWithPassword|updateUser|createClient\(/u);
  assert.match(route, /ACCOUNT_EMAIL_CHANGE_READY/u);
  assert.match(route, /request\.headers\.get\('origin'\) !== origin/u);
  assert.match(route, /performReauthenticatedAccountEmailChange/u);
  assert.match(route, /auth\.auth\.signInWithPassword/u);
  assert.match(route, /auth\.auth\.updateUser/u);
  assert.match(route, /persistSession: false/u);
  assert.match(route, /expectedUserId: user\.id/u);
  assert.match(server, /verification\.userId !== input\.expectedUserId/u);
  assert.ok(server.indexOf('auth.verifyCurrentPassword(') < server.indexOf('auth.updateEmail('));
  assert.match(server, /accountEmailChangeRedirectUrl\(input\.origin\)/u);
  assert.match(page, /accountEmailChangeReady\(process\.env\.ACCOUNT_EMAIL_CHANGE_READY\)/u);
});
