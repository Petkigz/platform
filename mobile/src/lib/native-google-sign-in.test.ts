import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

test('native sign-in offers Google when the server switch is enabled and returns through the app callback', () => {
  const screenPath = join(dirname(fileURLToPath(import.meta.url)), '../../app/sign-in.tsx');
  const screen = readFileSync(screenPath, 'utf8');
  assert.match(screen, /p_key: 'auth\.google_sign_in', p_default: false/u);
  assert.match(screen, /client\.auth\.signInWithOAuth\(/u);
  assert.match(screen, /provider: 'google'/u);
  assert.match(screen, /auth\/confirm\?flow=google-signin&next=\/learn/u);
  assert.match(screen, /skipBrowserRedirect: true/u);
  assert.match(screen, /Linking\.openURL\(data\.url\)/u);
  assert.match(screen, /title=\{busy \? 'Opening Google…' : 'Continue with Google'\}/u);
  assert.doesNotMatch(screen, /!agreed/u);
});

test('native sign-in Google callback does not consume the sign-up agreement flow', () => {
  const confirmPath = join(dirname(fileURLToPath(import.meta.url)), '../../app/auth/confirm.tsx');
  const confirm = readFileSync(confirmPath, 'utf8');
  assert.match(confirm, /flow === 'google-signup' \|\| flow === 'email-signup' \|\| otpType === 'signup'/u);
  assert.doesNotMatch(confirm, /flow === 'google-signin'/u);
});
