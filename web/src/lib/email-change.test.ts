import assert from 'node:assert/strict';
import test from 'node:test';
import {
  accountEmailChangeAvailability,
  accountEmailChangeReady,
  accountEmailChangeRedirectUrl,
  submitAccountEmailChange,
} from './email-change.ts';

test('email changes are opt-in and fail closed until notification readiness is explicit', () => {
  for (const value of [undefined, '', 'true', 'yes', '0', ' 1 ']) {
    assert.equal(accountEmailChangeReady(value), false, String(value));
  }
  assert.equal(accountEmailChangeReady('1'), true);
});

test('Google and Apple primary accounts never get an editable sign-in email', () => {
  const facts = {
    primaryProvider: 'google', providers: ['email', 'google'], hasPassword: true,
    email: 'reader@example.com', methodsReadable: true, notificationsReady: true,
  };
  assert.equal(accountEmailChangeAvailability(facts), 'provider_managed');
  assert.equal(accountEmailChangeAvailability({ ...facts, primaryProvider: 'apple' }), 'provider_managed');
  // A provider identity blocks editing even if email/password is the primary sign-in.
  assert.equal(accountEmailChangeAvailability({ ...facts, primaryProvider: 'email' }), 'provider_managed');
  assert.equal(accountEmailChangeAvailability({ ...facts, primaryProvider: null }), 'provider_managed');
  assert.equal(accountEmailChangeAvailability({ ...facts, primaryProvider: 'email', providers: ['email', 'apple'] }), 'provider_managed');
});

test('email/password accounts are eligible only with a readable method list and configured notifications', () => {
  const facts = {
    primaryProvider: 'email', providers: ['email'], hasPassword: true,
    email: 'reader@example.com', methodsReadable: true, notificationsReady: true,
  };
  assert.equal(accountEmailChangeAvailability(facts), 'ready');
  assert.equal(accountEmailChangeAvailability({ ...facts, notificationsReady: false }), 'not_configured');
  assert.equal(accountEmailChangeAvailability({ ...facts, methodsReadable: false }), 'methods_unavailable');
  assert.equal(accountEmailChangeAvailability({ ...facts, hasPassword: false }), 'no_password');
  assert.equal(accountEmailChangeAvailability({ ...facts, email: null }), 'no_password');
});

test('the confirmation link returns through the existing code-exchange callback to the account page', async () => {
  assert.equal(
    accountEmailChangeRedirectUrl('https://platform.example/'),
    'https://platform.example/auth/callback?next=%2Faccount',
  );
  assert.equal(
    new URL(accountEmailChangeRedirectUrl('https://platform.example')).searchParams.get('next'),
    '/account',
  );

  const { readFileSync } = await import('node:fs');
  const callback = readFileSync(new URL('../app/auth/callback/route.ts', import.meta.url), 'utf8');
  assert.match(callback, /exchangeCodeForSession\(code\)/u);
  assert.match(callback, /safeNextPath\(searchParams\.get\('next'\), '\/dashboard'\)/u);
});

test('missing or malformed input never reaches password verification or email update', async () => {
  const calls: string[] = [];
  const auth = {
    async verifyCurrentPassword() { calls.push('verify'); return { authenticated: true, error: null }; },
    async updateEmail() { calls.push('update'); return { error: null }; },
  };
  const base = {
    currentEmail: 'reader@example.com', currentPassword: 'correct horse',
    newEmail: 'new@example.net', origin: 'https://platform.example',
  };

  assert.deepEqual(await submitAccountEmailChange(auth, { ...base, currentPassword: '' }), {
    ok: false, code: 'password_required',
  });
  assert.deepEqual(await submitAccountEmailChange(auth, { ...base, newEmail: 'not an address' }), {
    ok: false, code: 'email_invalid',
  });
  assert.deepEqual(await submitAccountEmailChange(auth, { ...base, newEmail: ' READER@example.com ' }), {
    ok: false, code: 'email_same',
  });
  assert.deepEqual(calls, []);
});

test('the password is verified before the new address is submitted to Supabase', async () => {
  const calls: Array<{ name: string; values: unknown[] }> = [];
  const auth = {
    async verifyCurrentPassword(email: string, password: string) {
      calls.push({ name: 'verify', values: [email, password] });
      return { authenticated: true, error: null };
    },
    async updateEmail(email: string, redirect: string) {
      calls.push({ name: 'update', values: [email, redirect] });
      return { error: null };
    },
  };

  const result = await submitAccountEmailChange(auth, {
    currentEmail: 'reader@example.com', currentPassword: 'correct horse',
    newEmail: '  new@example.net  ', origin: 'https://platform.example',
  });

  assert.deepEqual(result, { ok: true, email: 'new@example.net' });
  assert.deepEqual(calls, [
    { name: 'verify', values: ['reader@example.com', 'correct horse'] },
    { name: 'update', values: ['new@example.net', 'https://platform.example/auth/callback?next=%2Faccount'] },
  ]);
});

test('a wrong password or verification without a session never requests an email change', async () => {
  for (const verification of [
    { authenticated: false, error: null },
    { authenticated: true, error: new Error('provider detail must stay private') },
  ]) {
    let updated = false;
    const result = await submitAccountEmailChange({
      async verifyCurrentPassword() { return verification; },
      async updateEmail() { updated = true; return { error: null }; },
    }, {
      currentEmail: 'reader@example.com', currentPassword: 'wrong',
      newEmail: 'new@example.net', origin: 'https://platform.example',
    });
    assert.deepEqual(result, { ok: false, code: 'password_unverified' });
    assert.equal(updated, false);
    assert.doesNotMatch(JSON.stringify(result), /provider detail/u);
  }
});

test('provider errors are named without leaking their text', async () => {
  const result = await submitAccountEmailChange({
    async verifyCurrentPassword() { return { authenticated: true, error: null }; },
    async updateEmail() { return { error: new Error('address already registered') }; },
  }, {
    currentEmail: 'reader@example.com', currentPassword: 'correct horse',
    newEmail: 'new@example.net', origin: 'https://platform.example',
  });
  assert.deepEqual(result, { ok: false, code: 'request_failed' });
  assert.doesNotMatch(JSON.stringify(result), /address already registered/u);
});

test('the account form only renders editable controls when its server-side gate is ready', async () => {
  const { readFileSync } = await import('node:fs');
  const form = readFileSync(new URL('../app/account/email-change-form.tsx', import.meta.url), 'utf8');
  const page = readFileSync(new URL('../app/account/page.tsx', import.meta.url), 'utf8');
  assert.match(form, /availability === 'ready'/u);
  assert.match(form, /submitAccountEmailChange\(/u);
  assert.match(form, /role="status"/u);
  assert.match(form, /role="alert"/u);
  assert.match(page, /accountEmailChangeReady\(process\.env\.ACCOUNT_EMAIL_CHANGE_READY\)/u);
  assert.match(page, /app_metadata\?\.provider/u);
  assert.match(page, /EmailChangeForm/u);
});
