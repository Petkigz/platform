import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');
const guide = readFileSync(new URL('../../../docs/design-system.md', import.meta.url), 'utf8');

function rule(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `missing CSS rule for ${selector}`);
  const open = css.indexOf('{', start);
  const close = css.indexOf('}', open);
  assert.notEqual(close, -1, `unterminated CSS rule for ${selector}`);
  return css.slice(open, close + 1);
}

test('the design system has named local font roles and a reusable type scale', () => {
  for (const token of [
    '--font-ui:', '--font-display:', '--font-arabic:', '--font-code:',
    '--text-xs:', '--text-sm:', '--text-base:', '--text-lg:', '--text-h1:',
    '--text-h2:', '--text-h3:', '--text-display:', '--leading-body:',
    '--leading-heading:', '--leading-display:',
  ]) assert.ok(css.includes(token), `missing design token ${token}`);

  assert.ok(css.includes('--font: var(--font-ui);'));
  assert.ok(css.includes('--font-display: Georgia'));
  assert.ok(css.includes('--font-arabic: \'Noto Naskh Arabic\''));
  assert.ok(css.includes('--font-code: ui-monospace'));
  assert.ok(css.includes('font-family: var(--font-code);'));
  assert.ok(!css.includes('font-family: Georgia'), 'display face must be declared once and referenced by role');
  assert.ok(!css.includes('font-family: ui-monospace'), 'code face must be declared once and referenced by role');
  assert.ok(!css.includes('@import url('), 'a remote font or stylesheet must not be pulled in by CSS');
});

test('key page heads and the certificate share one display serif while UI headings use the scale', () => {
  for (const selector of [
    '.display', '.home-study h2, .home-how h2', '.discovery-page > h1',
    '.learner-welcome h1', '.lesson-page .page-head h1',
    '.course-workspace-head h1', '.companion-head h1',
    '.certificate-sheet h1', '.certificate-learner', '.prayer-result h3',
    '.hijri-date strong',
  ]) assert.ok(rule(selector).includes('font-family: var(--font-display);'), `${selector} must use the display role`);

  assert.ok(css.includes('\nh1 { font-size: var(--text-h1);'));
  assert.ok(css.includes('\nh2 { font-size: var(--text-h2);'));
  assert.ok(css.includes('\nh3 { font-size: var(--text-h3);'));
  assert.ok(css.split('font-family: var(--font-display);').length - 1 >= 11);
});

test('Arabic, monospace and opt-in reading fonts retain their own roles', () => {
  assert.ok(rule('.arabic').includes('font-family: var(--font-arabic);'));
  assert.ok(css.includes('--font-letters: \'OpenDyslexic\', var(--font-device);'));
  assert.ok(guide.includes('Next.js) and native app (Expo/React Native) are separate'));
  assert.ok(guide.replace(/\s+/gu, ' ').includes('deliberately commissions no decorative illustration'));
});
