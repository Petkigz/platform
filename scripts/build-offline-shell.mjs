import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { OFFLINE_NOTICE, OFFLINE_SHELL_MESSAGE_KEYS } from '../web/src/app/downloads/offline-shell-messages.ts';
import { DOWNLOADS } from '../web/src/lib/i18n/messages/downloads.ts';
import { en } from '../web/src/lib/i18n/messages/en.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const web = path.join(root, 'web');
const source = path.join(web, 'src');
const publicDir = path.join(web, 'public');
const htmlPath = path.join(publicDir, 'offline-downloads.html');
const cssPath = path.join(publicDir, 'offline-downloads.css');
const appEntry = path.join(source, 'offline-downloads-entry.tsx');
const workerEntry = path.join(source, 'worker', 'offline-downloads-service-worker.ts');
const messageKeys = Object.values(OFFLINE_SHELL_MESSAGE_KEYS);
const englishMessages = Object.fromEntries(messageKeys.map((key) => [key, en[key]]));
const translatedMessages = Object.fromEntries(
  Object.entries(DOWNLOADS).map(([locale, messages]) => [
    locale,
    Object.fromEntries(messageKeys.map((key) => [key, messages[key] ?? englishMessages[key]])),
  ]),
);
const offlineMessagesModule = [
  `export const OFFLINE_TRANSLATIONS = ${JSON.stringify({ en: englishMessages, ...translatedMessages })};`,
  `export const OFFLINE_NOTICE = ${JSON.stringify(OFFLINE_NOTICE)};`,
].join('\n');

const messagesPlugin = {
  name: 'offline-downloads-messages',
  setup(buildContext) {
    buildContext.onResolve({ filter: /^offline-downloads-messages$/ }, () => ({
      path: 'offline-downloads-messages',
      namespace: 'offline-downloads-messages',
    }));
    buildContext.onLoad({ filter: /.*/, namespace: 'offline-downloads-messages' }, () => ({
      contents: offlineMessagesModule,
      loader: 'js',
    }));
  },
};

const define = { 'process.env.NODE_ENV': '"production"' };
const base = {
  absWorkingDir: root,
  alias: { '@': source },
  bundle: true,
  format: 'iife',
  minify: true,
  platform: 'browser',
  target: 'es2022',
  treeShaking: true,
  write: false,
};

const appBuild = await build({
  ...base,
  entryPoints: [appEntry],
  define,
  plugins: [messagesPlugin],
});
const appCode = appBuild.outputFiles[0]?.contents;
if (!appCode) throw new Error('The offline downloads app bundle was not produced.');
if (appCode.byteLength > 512 * 1024) {
  throw new Error(`The offline downloads app bundle exceeds 512 KiB (${appCode.byteLength} bytes).`);
}
const appText = Buffer.from(appCode).toString('utf8');
for (const serverOnlyName of ['SUPABASE_SERVICE_ROLE_KEY', 'OFFLINE_VAULT_SECRET', 'createBrowserClient']) {
  if (appText.includes(serverOnlyName)) {
    throw new Error(`The standalone offline downloads bundle unexpectedly includes ${serverOnlyName}.`);
  }
}

const [html, css] = await Promise.all([readFile(htmlPath), readFile(cssPath)]);
const buildId = createHash('sha256')
  .update(html)
  .update(css)
  .update(appCode)
  .digest('hex')
  .slice(0, 16);

const workerBuild = await build({
  ...base,
  entryPoints: [workerEntry],
  define: {
    ...define,
    __OFFLINE_DOWNLOADS_BUILD_ID__: JSON.stringify(buildId),
  },
});
const workerCode = workerBuild.outputFiles[0]?.contents;
if (!workerCode) throw new Error('The offline downloads service worker was not produced.');

await mkdir(publicDir, { recursive: true });
await Promise.all([
  writeFile(path.join(publicDir, 'offline-downloads.js'), appCode),
  writeFile(path.join(publicDir, 'sw.js'), workerCode),
]);

console.log(`Offline downloads shell built (${Buffer.byteLength(appCode)} byte app bundle, cache ${buildId}).`);
