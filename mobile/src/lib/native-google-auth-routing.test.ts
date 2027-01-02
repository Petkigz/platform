import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const appDir = join(dirname(fileURLToPath(import.meta.url)), '../../app');
const signIn = readFileSync(join(appDir, 'sign-in.tsx'), 'utf8');
const signUp = readFileSync(join(appDir, 'sign-up.tsx'), 'utf8');

test('Google OAuth stays on native sign-up and is not added to native sign-in', () => {
  assert.doesNotMatch(signIn, /Continue with Google|provider:\s*'google'/u);
  assert.match(signUp, /title=\{busy \? 'Opening Google…' : 'Continue with Google'\}/u);
  assert.match(signUp, /p_key: 'auth\.google_sign_in', p_default: false/u);
  assert.match(signUp, /provider: 'google'/u);
  assert.match(signUp, /flow=google-signup&next=\/learn/u);
  assert.match(signUp, /prompt: 'select_account'/u);
});
