import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const here = dirname(fileURLToPath(import.meta.url));
const easConfig = JSON.parse(readFileSync(join(here, '../../eas.json'), 'utf8')) as {
  cli: { appVersionSource: string };
  build: Record<string, {
    environment: string;
    env: Record<string, string>;
    android?: { buildType?: string };
  }>;
};
const envExample = readFileSync(join(here, '../../.env.example'), 'utf8');
const bridgedPreviewSiteUrl = 'https://platform-git-arena-4f30fd1d-platform-petkigz.vercel.app';

function exampleValue(name: string): string {
  const line = envExample.split('\n').find((item) => item.startsWith(`${name}=`));
  return line?.slice(name.length + 1) ?? '';
}

test('EAS builds use the deployed native-bridge preview and public Supabase config', () => {
  assert.equal(easConfig.cli.appVersionSource, 'remote');

  const url = exampleValue('EXPO_PUBLIC_SUPABASE_URL');
  const key = exampleValue('EXPO_PUBLIC_SUPABASE_ANON_KEY');
  const siteUrl = exampleValue('EXPO_PUBLIC_SITE_URL');

  assert.match(url, /^https:\/\/[a-z0-9]+\.supabase\.co$/u);
  assert.match(key, /^sb_publishable_[A-Za-z0-9_-]+$/u);
  assert.match(siteUrl, /^https:\/\//u);
  assert.equal(siteUrl, bridgedPreviewSiteUrl);

  for (const name of ['development', 'preview']) {
    const profile = easConfig.build[name];
    assert.ok(profile, `missing EAS ${name} profile`);
    assert.equal(profile.environment, name);
    assert.equal(profile.env.EXPO_PUBLIC_SUPABASE_URL, url);
    assert.equal(profile.env.EXPO_PUBLIC_SUPABASE_ANON_KEY, key);
    assert.equal(profile.env.EXPO_PUBLIC_SITE_URL, siteUrl);
    assert.equal(Object.keys(profile.env).some((keyName) => /service[_-]?role|secret/iu.test(keyName)), false);
  }
  assert.equal(easConfig.build.preview?.android?.buildType, 'apk');
});
