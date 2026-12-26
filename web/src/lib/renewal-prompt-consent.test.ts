import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import {
  RENEWAL_PROMPT_CONSENT_VERSION,
  renewalPromptConsentWriteConfirmed,
} from './renewal-prompt-consent.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('phone-prompt consent accepts only the exact state requested', () => {
  assert.equal(RENEWAL_PROMPT_CONSENT_VERSION, 'renewal-phone-prompts-v1');
  assert.equal(renewalPromptConsentWriteConfirmed('opt-in', { ok: true, optedIn: true }), true);
  assert.equal(renewalPromptConsentWriteConfirmed('opt-out', { ok: true, optedIn: false }), true);
  assert.equal(renewalPromptConsentWriteConfirmed('opt-in', { ok: true, optedIn: false }), false);
  assert.equal(renewalPromptConsentWriteConfirmed('opt-out', { ok: true, optedIn: true }), false);
  assert.equal(renewalPromptConsentWriteConfirmed('opt-in', { ok: true }), false);
  assert.equal(renewalPromptConsentWriteConfirmed('opt-out', null), false);
  assert.equal(renewalPromptConsentWriteConfirmed('opt-in', []), false);
});

test('the account route rechecks the session and uses only the purpose-specific consent RPCs', () => {
  const route = read('../app/api/account/renewal-prompt-consent/route.ts');
  assert.match(route, /request\.headers\.get\('origin'\) !== new URL\(request\.url\)\.origin/u);
  assert.match(route, /supabase\.auth\.getUser\(\)/u);
  assert.match(route, /set_my_renewal_prompt_consent/u);
  assert.match(route, /clear_my_renewal_prompt_consent/u);
  assert.match(route, /RENEWAL_PROMPT_CONSENT_VERSION/u);
  assert.match(route, /privateNoStore/u);
  assert.doesNotMatch(route, /phone_e164|phoneE164/u, 'the route returned the stored phone number');
  assert.doesNotMatch(route, /error\.message/u, 'the route exposed a database error sentence');
});

test('the phone-consent control never opts in by default and keeps opt-out available', () => {
  const component = read('../app/account/renewal-prompt-consent.tsx');
  assert.match(component, /if \(!consented && !mayOptIn\) return null/u);
  assert.match(component, /const action: RenewalPromptConsentAction = consented \? 'opt-out' : 'opt-in'/u);
  assert.match(component, /disabled=\{busy\}/u);
  assert.match(component, /renewalPromptConsentWriteConfirmed\(action, result\)/u);
  assert.match(component, /role="alert"/u);
  assert.match(component, /role="status"/u);
});

test('the account page fails closed when the private consent state cannot be read', () => {
  const page = read('../app/account/page.tsx');
  assert.match(page, /subscription_renewal_prompt_consents/u);
  assert.match(page, /const promptConsentKnown = renewalPromptConsentError === null/u);
  assert.match(page, /promptConsentKnown && \(phone\?\.enabled === true \|\| storedPhone !== null \|\| promptConsent\)/u);
  assert.match(page, /mayOptIn=\{phone\?\.enabled === true && storedPhone !== null\}/u);
});
