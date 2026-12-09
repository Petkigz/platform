import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

const SIGN_IN = read('../app/(auth)/sign-in/sign-in-form.tsx');
const SIGN_UP = read('../app/(auth)/sign-up/sign-up-form.tsx');
const PASSWORD_FORM = read('../app/account/password-form.tsx');
const EMAIL_CHANGE = read('../app/account/email-change-form.tsx');
const ACCOUNT_PAGE = read('../app/account/page.tsx');
const CHILD_LOGIN = read('../app/family/child-login-card.tsx');
const FAMILY_PAGE = read('../app/family/page.tsx');
const INPUT = read('../components/password-input.tsx');
const CSS = read('../app/globals.css');

test('all eight password fields use the shared visibility control', () => {
  const fields: Array<[string, string, number]> = [
    ['sign-in password', SIGN_IN, 1],
    ['sign-up password', SIGN_UP, 1],
    ['account password-change fields', PASSWORD_FORM, 3],
    ['email-change reauthentication', EMAIL_CHANGE, 1],
    ['family child-login fields', CHILD_LOGIN, 2],
  ];

  let total = 0;
  for (const [name, source, expected] of fields) {
    const count = source.match(/<PasswordInput\b/gu)?.length ?? 0;
    assert.equal(count, expected, `${name} has ${count} visibility controls`);
    assert.doesNotMatch(source, /type=["']password["']/u, `${name} still has a plain password input`);
    total += count;
  }
  assert.equal(total, 8);
});

test('the shared control is a named, keyboard-operable toggle for its input', () => {
  assert.match(INPUT, /type=\{visible \? 'text' : 'password'\}/u);
  assert.match(INPUT, /<button[\s\S]*?type="button"/u);
  assert.match(INPUT, /aria-controls=\{id\}/u);
  assert.match(INPUT, /visible \? hidePasswordLabel : showPasswordLabel/u);
  assert.match(INPUT, /disabled=\{inputProps\.disabled\}/u);
  assert.match(CSS, /\.password-visibility\s*\{[\s\S]*?min-height:\s*2\.75rem/u);
  assert.match(CSS, /:focus-visible\s*\{\s*outline:/u);
});

test('every password field keeps the same accessible name as its visible label', () => {
  assert.match(INPUT, /aria-label=\{ariaLabel\}/u);
  assert.ok(SIGN_IN.includes("ariaLabel={t('auth.password')}"));
  assert.ok(SIGN_UP.includes("ariaLabel={t('auth.password')}"));
  assert.ok(PASSWORD_FORM.includes("ariaLabel={t('auth.password')}"));
  assert.ok(PASSWORD_FORM.includes("ariaLabel={t('auth.newPassword')}"));
  assert.ok(PASSWORD_FORM.includes("ariaLabel={t('auth.confirmPassword')}"));
  assert.ok(EMAIL_CHANGE.includes('ariaLabel={words.currentPassword}'));
  assert.ok(CHILD_LOGIN.includes('ariaLabel={words.newPassword}'));
  assert.ok(CHILD_LOGIN.includes('ariaLabel={words.password}'));
});

test('every password visibility label comes from the reader’s catalogue', () => {
  for (const source of [SIGN_IN, SIGN_UP, PASSWORD_FORM]) {
    assert.match(source, /showPasswordLabel=\{t\('auth\.showPassword'\)\}/u);
    assert.match(source, /hidePasswordLabel=\{t\('auth\.hidePassword'\)\}/u);
  }
  assert.match(ACCOUNT_PAGE, /showPasswordLabel:\s*t\('auth\.showPassword'\)/u);
  assert.match(ACCOUNT_PAGE, /hidePasswordLabel:\s*t\('auth\.hidePassword'\)/u);
  assert.match(FAMILY_PAGE, /showPasswordLabel:\s*t\('auth\.showPassword'\)/u);
  assert.match(FAMILY_PAGE, /hidePasswordLabel:\s*t\('auth\.hidePassword'\)/u);
  assert.match(EMAIL_CHANGE, /showPasswordLabel=\{words\.showPasswordLabel\}/u);
  assert.match(EMAIL_CHANGE, /hidePasswordLabel=\{words\.hidePasswordLabel\}/u);
  assert.match(CHILD_LOGIN, /showPasswordLabel=\{words\.showPasswordLabel\}/u);
  assert.match(CHILD_LOGIN, /hidePasswordLabel=\{words\.hidePasswordLabel\}/u);
});
