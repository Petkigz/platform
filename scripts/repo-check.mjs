#!/usr/bin/env node
// Structural checks on the repository itself.
//
// These are the failures that do not show up in a test run, because they are
// about the shape of the tree rather than the behaviour of the code. Each one
// below has either happened here or would silently cost a whole feature:
//
//   1. Two migrations sharing a filename prefix. Separate work sessions pick
//      dates independently, and `20261130000100_cohorts.sql` beside
//      `20261130000100_marking_feedback.sql` applies in an order that depends
//      on the rest of the name. The database suite would still pass locally,
//      because both files exist either way.
//   2. A test file nobody registered. `supabase/tests/run.mjs` lists its suites
//      by hand, so a new `*.test.mjs` that is not imported does not fail — it
//      simply never runs, and the count goes up in a commit message anyway.
//   3. Conflict markers left in a file. A three-way apply that half-succeeded
//      produces markers that TypeScript, SQL and Markdown all tolerate in
//      different ways, and the build is the last place you want to find them.
//   4. A class a screen asks for that the stylesheet never defines. `.page` and
//      `.crumbs` were used on twenty-five-plus screens and did not exist; every
//      screen laid out by accident and every test passed.
//   5. A page that opens a second `<main>`. The layout provides the landmark the
//      skip link targets, so a page-level one makes two. Nothing looks wrong.
//   6. A link to a route that is not there. `href="/tachers"` is a valid string;
//      TypeScript has no opinion, and the page renders a link to a 404.
//   7. A table with no scrolling wrapper. A table cannot reflow, so on a phone
//      it pushes the document wider than the screen.
//   8. A form control with no name. A placeholder disappears on the first
//      keystroke and is not a name; three controls had nothing at all.
//   9. Text that is not readable on the surface behind it. `--muted` measured
//      3.98:1 on the page background and it is the whole muted voice of the
//      site; the eye said it was fine.
//  10. Crawl rules that describe a version of the app that no longer exists: a
//      sitemap entry for a dead route, a `Disallow` for a renamed one, or a
//      gated page whose source never reads a flag.
////  11. A deployment variable the app reads that the runbook never names. The
//      encoder's two credentials were missing from `web/.env.example` and from
//      the runbook at once: every screen worked, no test failed, and the only
//      symptom would have been a first deployment that could not start.
//
// Node builtins only, so this runs before `npm ci` and costs nothing.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const fail = (check, message) => problems.push(`${check}: ${message}`);

const MIGRATION = /^(\d{14})_([a-z0-9][a-z0-9_]*)\.sql$/;

/**
 * Every route the App Router serves: `page.tsx` and `route.ts`, with group
 * folders `(auth)` removed and `[param]` standing for one segment.
 *
 * Two checks need this — links must resolve to one, and the crawl rules must
 * describe real ones — so it is read once here rather than twice slightly
 * differently.
 */
function appRoutes() {
  const routes = [];
  const collect = (dir, segments) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        const isGroup = entry.startsWith('(') && entry.endsWith(')');
        collect(full, isGroup ? segments : [...segments, entry.startsWith('[') ? '*' : entry]);
      } else if (entry === 'page.tsx' || entry === 'route.ts') {
        routes.push('/' + segments.join('/'));
      }
    }
  };
  collect(join(root, 'web', 'src', 'app'), []);
  return routes;
}

// ---------------------------------------------------------------------------
// 1. Migrations are named so their order is not ambiguous
// ---------------------------------------------------------------------------
{
  const dir = join(root, 'supabase', 'migrations');
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  const byPrefix = new Map();

  for (const file of files) {
    const match = MIGRATION.exec(file);
    if (!match) {
      fail('migrations', `${file} does not match <14-digit timestamp>_<snake_case>.sql`);
      continue;
    }
    const [, prefix] = match;
    const seen = byPrefix.get(prefix);
    if (seen) {
      fail('migrations', `${prefix} is used by both ${seen} and ${file}; `
        + 'two migrations with one prefix apply in an order the filename does not decide');
    } else {
      byPrefix.set(prefix, file);
    }
  }

  const ordered = [...byPrefix.keys()].sort();
  if (ordered.some((prefix, i) => i > 0 && prefix < ordered[i - 1])) {
    fail('migrations', 'timestamps are not in ascending order once sorted');
  }
  process.stdout.write(`migrations: ${files.length} files, ${byPrefix.size} distinct prefixes\n`);
}

// ---------------------------------------------------------------------------
// 2. Every suite is registered with the runner
// ---------------------------------------------------------------------------
{
  const dir = join(root, 'supabase', 'tests');
  const runner = readFileSync(join(dir, 'run.mjs'), 'utf8');
  const suites = readdirSync(dir).filter((f) => f.endsWith('.test.mjs'));

  for (const suite of suites) {
    if (!runner.includes(`'./${suite}'`)) {
      fail('suites', `${suite} is never imported by run.mjs, so it does not run`);
    }
  }

  // The reverse direction: an import of a file that is not there fails loudly
  // anyway, but a suite imported and never called passes silently.
  const imported = [...runner.matchAll(/import \{ run as (\w+) \} from '\.\/([^']+)'/g)]
    .map((m) => ({ binding: m[1], file: m[2] }));
  for (const { binding, file } of imported) {
    if (!new RegExp(`\\[\\s*'[^']+',\\s*${binding}\\s*\\]`).test(runner)) {
      fail('suites', `${file} is imported as ${binding} but never listed in the run order`);
    }
    if (!statSync(join(dir, file)).isFile()) fail('suites', `${file} is imported but missing`);
  }
  process.stdout.write(`suites: ${suites.length} files, ${imported.length} imported, all listed\n`);
}

// ---------------------------------------------------------------------------
// 3. No conflict markers in tracked files
// ---------------------------------------------------------------------------
{
  const markers = [
    /^<{7}(\s|$)/m,
    /^={7}$/m,
    /^>{7}(\s|$)/m,
  ];
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, maxBuffer: 64 * 1024 * 1024 })
    .toString('utf8')
    .split('\0')
    .filter(Boolean);
  let scanned = 0;

  for (const file of tracked) {
    if (!/\.(sql|mjs|js|ts|tsx|json|md|css|yml|yaml)$/.test(file)) continue;
    const text = readFileSync(join(root, file), 'utf8');
    scanned += 1;
    for (const marker of markers) {
      if (marker.test(text)) {
        fail('markers', `${file} contains a conflict marker`);
        break;
      }
    }
  }
  process.stdout.write(`markers: ${scanned} text files scanned\n`);
}

// ---------------------------------------------------------------------------
// 4. Every class a screen asks for is a class the stylesheet defines
// ---------------------------------------------------------------------------
// `.page`, `.page-head` and `.crumbs` were used on twenty-eight, twenty-seven
// and twenty-five screens and were never written. Nothing failed: the JSX
// compiled, the build passed, the tests passed, and every one of those screens
// was laid out by accident. The lesson page asked for `page narrow` and got a
// 416-pixel column for a video and a discussion thread.
//
// So this check reads the class names out of the JSX and the selectors out of
// `globals.css` and refuses a name that is only in one of them. It is
// deliberately literal: a class built from a variable (`className={kind}`) is
// not checked, because it cannot be — but every class spelled out in a string
// is, and that is where the drift was.
{
  const cssPath = join(root, 'web', 'src', 'app', 'globals.css');
  // Comments are stripped first: this file's prose mentions `brand.ts` and
  // `page.tsx`, and a filename is not a class.
  const css = readFileSync(cssPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const defined = new Set([...css.matchAll(/\.([a-zA-Z][a-zA-Z0-9_-]*)/g)].map((m) => m[1]));

  const used = new Map();
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        if (entry === 'node_modules' || entry === '.next') continue;
        walk(full);
      } else if (entry.endsWith('.tsx')) {
        const text = readFileSync(full, 'utf8');
        const rel = full.slice(root.length + 1);

        // `className="a b c"` and the static parts of `` className={`a ${x}`} ``.
        for (const match of text.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\})/g)) {
          const raw = (match[1] ?? match[2] ?? '').replace(/\$\{[^}]*\}/g, ' ');
          for (const token of raw.split(/\s+/)) {
            // A bare identifier with no hyphen or colon could be a mistake in
            // prose, but in a className string every token is meant to be a
            // class. Only shape-check it so an odd selector cannot crash this.
            if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(token)) continue;
            if (!used.has(token)) used.set(token, rel);
          }
        }
      }
    }
  };
  walk(join(root, 'web', 'src'));

  const unknown = [...used.entries()].filter(([name]) => !defined.has(name)).sort();
  for (const [name, file] of unknown) {
    fail('classes', `.${name} is used in ${file} but never defined in globals.css`);
  }
  process.stdout.write(
    `classes: ${used.size} used, ${defined.size} defined, ${unknown.length} undefined\n`,
  );
}

// ---------------------------------------------------------------------------
// 5. A page does not open a second <main>
// ---------------------------------------------------------------------------
// The root layout already renders `<main id="main">`, and the skip link at the
// top of the page targets it. Twenty-five page components rendered their own
// `<main>` around their content, so every one of those documents had two main
// landmarks — an assistive-technology bug with no visual symptom, which is why
// it survived review. It is the same drift as the missing CSS classes: a
// layout primitive that was assumed to live at the page level when the layout
// already provided it.
//
// `layout.tsx` is the one that owns the landmark. `global-error.tsx` replaces
// the whole document, so it is the only one that must render its own.
{
  const allowed = new Set(['layout.tsx', 'global-error.tsx']);
  const offenders = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        if (entry === 'node_modules' || entry === '.next') continue;
        walk(full);
      } else if (entry.endsWith('.tsx') && !allowed.has(entry)) {
        if (/<main[\s>]/.test(readFileSync(full, 'utf8'))) {
          offenders.push(full.slice(root.length + 1));
        }
      }
    }
  };
  walk(join(root, 'web', 'src'));

  for (const file of offenders.sort()) {
    fail('landmarks', `${file} renders its own <main>; the layout already provides one`);
  }
  process.stdout.write(`landmarks: ${offenders.length} stray <main> element(s)\n`);
}

// ---------------------------------------------------------------------------
// 6. Every internal link points at a route that exists
// ---------------------------------------------------------------------------
// The About page once promised a door that redirected elsewhere, and a page
// elsewhere linked to a screen that had been renamed. A link to a 404 is not a
// type error: `href="/tachers"` is a perfectly good string, TypeScript has no
// opinion about it, and the page renders a link that goes nowhere.
//
// So the routes are read out of the App Router — every `page.tsx` and
// `route.ts`, with group folders `(auth)` removed and `[param]` matched as one
// segment — and every literal internal link is resolved against them. Template
// literals that build a path from a value (`/courses/${slug}`) are skipped,
// because their target is not knowable here; `redirect()`, `router.push()` and
// `router.replace()` count as links, since they navigate the same way.
{
  const routes = appRoutes();

  const resolves = (href) => routes.some((route) => {
    if (route === href) return true;
    const want = route.split('/');
    const have = href.split('/');
    if (want.length !== have.length) return false;
    return want.every((segment, i) => segment === '*' || segment.toLowerCase() === have[i].toLowerCase());
  });

  const LINK = [
    /href\s*=\s*["'](\/[^"'`]*)["']/g,
    /redirect\(\s*["'](\/[^"'`]*)["']\s*\)/g,
    /\.(?:push|replace)\(\s*["'](\/[^"'`]*)["']\s*\)/g,
  ];

  const broken = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        if (entry === 'node_modules' || entry === '.next') continue;
        walk(full);
      } else if (entry.endsWith('.tsx') || entry.endsWith('.ts')) {
        const text = readFileSync(full, 'utf8');
        for (const pattern of LINK) {
          for (const match of text.matchAll(pattern)) {
            const literal = match[1];
            if (literal.includes('${')) continue;
            const path = (literal.split('?')[0].split('#')[0] || '/').replace(/\/+$/, '') || '/';
            if (!resolves(path)) broken.push([full.slice(root.length + 1), literal]);
          }
        }
      }
    }
  };
  walk(join(root, 'web', 'src'));

  for (const [file, href] of broken.sort()) {
    fail('links', `${file} links to ${href}, which is not a route`);
  }
  process.stdout.write(
    `links: ${routes.length} routes, ${broken.length} broken internal link(s)\n`,
  );
}

// ---------------------------------------------------------------------------
// 7. A table cannot reflow, so it scrolls inside its own box
// ---------------------------------------------------------------------------
// Everything else in this app is a column of blocks and reflows to 360 pixels.
// A table is the one thing that cannot: it has columns. On a phone, an
// unwrapped table pushes the whole document wider than the screen and every
// page can be dragged sideways — which is what the masthead did before it was
// given a rule for that width.
//
// The check is at file level on purpose: it cannot tell whether this particular
// table is two columns wide and harmless. It asks that the page thought about
// it, by naming the wrapper `.scroll-x`.
{
  const offenders = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        if (entry === 'node_modules' || entry === '.next') continue;
        walk(full);
      } else if (entry.endsWith('.tsx')) {
        const text = readFileSync(full, 'utf8');
        if (/<table[\s>]/.test(text) && !/className="scroll-x"/.test(text)) {
          offenders.push(full.slice(root.length + 1));
        }
      }
    }
  };
  walk(join(root, 'web', 'src'));

  for (const file of offenders.sort()) {
    fail('tables', `${file} renders a <table> without a .scroll-x wrapper`);
  }
  process.stdout.write(`tables: ${offenders.length} unwrapped table(s)\n`);
}

// ---------------------------------------------------------------------------
// 8. Every form control has a name
// ---------------------------------------------------------------------------
// A placeholder is not a label: it disappears as soon as somebody types, it is
// not read as the field's name by most screen readers, and it is not what a
// voice-control user has to say to reach the field. Three controls had no name
// at all — the discussion reply box, the question box beside it, and the file
// input in the uploader.
//
// The rule is satisfied by `aria-label`, by `aria-labelledby`, by an `id` with a
// matching `htmlFor` in the same file (including the template-literal form,
// `id={`quality-${x}`}` beside `htmlFor={`quality-${x}`}`), or by being wrapped
// in a `<label>`. Reading a JSX tag is the fiddly part: an arrow function in an
// attribute contains a `>`, so the tag is scanned with brace and quote depth
// rather than with a regex.
{
  const controls = [];
  const files = [];

  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        if (entry === 'node_modules' || entry === '.next') continue;
        walk(full);
      } else if (entry.endsWith('.tsx')) {
        files.push(full);
      }
    }
  };
  walk(join(root, 'web', 'src'));

  // The opening tag, brace-aware.
  const tagAt = (text, start) => {
    let depth = 0;
    let quote = null;
    for (let i = start; i < text.length; i += 1) {
      const c = text[i];
      if (quote) {
        if (c === quote && text[i - 1] !== '\\') quote = null;
        continue;
      }
      if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
      if (c === '{') depth += 1;
      else if (c === '}') depth -= 1;
      else if (c === '>' && depth === 0) return text.slice(start, i + 1);
    }
    return '';
  };

  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    const htmlFor = new Set([...text.matchAll(/htmlFor=["']([^"'{}]+)["']/g)].map((m) => m[1]));
    const htmlForExpr = new Set([...text.matchAll(/htmlFor=\{`([^`]*)`\}/g)].map((m) => m[1]));

    for (const match of text.matchAll(/<(input|select|textarea)\b/g)) {
      const tag = tagAt(text, match.index);
      if (/aria-label=|aria-labelledby=|type="hidden"/.test(tag)) continue;

      const idExpr = tag.match(/\bid=\{`([^`]*)`\}/)?.[1];
      if (idExpr && htmlForExpr.has(idExpr)) continue;

      const id = tag.match(/\bid=["']([^"'{}]+)["']/)?.[1];
      if (id && htmlFor.has(id)) continue;

      const before = text.slice(Math.max(0, match.index - 400), match.index);
      if (before.lastIndexOf('<label') > before.lastIndexOf('</label>')) continue;

      const line = text.slice(0, match.index).split('\n').length;
      controls.push(`${file.slice(root.length + 1)}:${line}`);
    }
  }

  for (const where of controls.sort()) {
    fail('labels', `${where} is a form control with no accessible name`);
  }
  process.stdout.write(`labels: ${files.length} files, ${controls.length} unnamed control(s)\n`);
}

// ---------------------------------------------------------------------------
// 9. The text colours are readable on the surfaces they are used on
// ---------------------------------------------------------------------------
// `--muted` was #6b7f75: 3.98:1 on the page background, 4.27:1 on a card, and
// 4.13:1 on the tinted one. AA asks 4.5:1 of normal text, and this is the
// colour of every secondary sentence in the product — the entire muted voice of
// the site sat between a fifth and a half of a ratio point under the line. It
// looked fine, which is exactly why it has to be measured.
//
// The maths is WCAG's: sRGB channels linearised, weighted .2126/.7152/.0722,
// and (L1 + .05) / (L2 + .05). The pairs below are the combinations the
// stylesheet actually puts together; anything under 4.5 fails. Large text would
// be allowed 3:1, and nothing here is large.
{
  const css = readFileSync(join(root, 'web', 'src', 'app', 'globals.css'), 'utf8');
  const rootBlock = css.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
  const tokens = new Map();
  for (const match of rootBlock.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    tokens.set(match[1], match[2].toLowerCase());
  }

  const channel = (value) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const luminance = (hex) => {
    const [r, g, b] = hex.replace('#', '').match(/../g).map((h) => channel(parseInt(h, 16)));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
  };

  // Every pair the stylesheet actually puts behind or in front of text.
  const PAIRS = [
    ['text', 'bg'],
    ['text', 'surface'],
    ['text-soft', 'bg'],
    ['text-soft', 'surface'],
    ['text-soft', 'green-50'],
    ['muted', 'bg'],
    ['muted', 'surface'],
    ['muted', 'surface-2'],
    ['muted', 'green-50'],
    ['green-600', 'surface'],
    ['green-600', 'bg'],
    ['green-700', 'surface'],
    ['green-700', 'bg'],
    ['green-700', 'green-100'],
    ['green-800', 'green-50'],
    ['green-900', 'green-100'],
    ['white', 'green-700'],
    ['white', 'green-600'],
    ['white', 'green-800'],
    ['danger', 'danger-bg'],
    ['white', 'danger'],
  ];

  // White is written as a literal throughout the stylesheet rather than as a
  // token, so it is the one name this map has to supply itself.
  const colour = (name) => (name === 'white' ? '#ffffff' : tokens.get(name));

  let lowest = { ratio: Infinity, pair: '' };
  for (const [fgName, bgName] of PAIRS) {
    const fg = colour(fgName);
    const bg = colour(bgName);
    if (!fg || !bg) {
      fail('contrast', `--${fg ?? '?'} or --${bg ?? '?'} is missing from :root, so the pair cannot be measured`);
      continue;
    }
    const value = ratio(fg, bg);
    if (value < lowest.ratio) lowest = { ratio: value, pair: `${fgName} on ${bgName}` };
    if (value < 4.5) {
      fail('contrast', `${fgName} on ${bgName} is ${value.toFixed(2)}:1, under the 4.5 AA asks of normal text`);
    }
  }
  const parseTokens = (block) => new Map(
    [...block.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)]
      .map((match) => [match[1], match[2].toLowerCase()]),
  );
  const darkBlock = css.match(/html\[data-theme='dark'\]\s*\{([^}]*)\}/u)?.[1] ?? '';
  const systemDarkBlock = css.match(
    /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root:not\(\[data-theme\]\)\s*\{([^}]*)\}/u,
  )?.[1] ?? '';
  const darkTokens = parseTokens(darkBlock);
  const systemDarkTokens = parseTokens(systemDarkBlock);
  let systemDarkMatches = Boolean(darkBlock && systemDarkBlock);
  if (!systemDarkMatches) {
    fail('contrast', 'the explicit or system dark palette is missing, so its colors cannot be compared');
  }
  for (const [name, value] of darkTokens) {
    if (systemDarkTokens.get(name) !== value) {
      systemDarkMatches = false;
      fail('contrast', `system dark --${name} does not match the explicit dark palette`);
    }
  }

  // The dark palette uses dark foregrounds on its bright green buttons rather
  // than reusing the light theme's white button labels.
  const DARK_PAIRS = [
    ['text', 'bg'],
    ['text', 'surface'],
    ['text-soft', 'bg'],
    ['text-soft', 'surface'],
    ['text-soft', 'green-50'],
    ['muted', 'bg'],
    ['muted', 'surface'],
    ['muted', 'surface-2'],
    ['muted', 'green-50'],
    ['green-600', 'surface'],
    ['green-600', 'bg'],
    ['green-700', 'surface'],
    ['green-700', 'bg'],
    ['green-700', 'green-100'],
    ['green-800', 'green-50'],
    ['green-900', 'green-100'],
    ['button-text', 'green-700'],
    ['button-text', 'green-600'],
    ['button-text', 'green-800'],
    ['danger', 'danger-bg'],
    ['danger-button-text', 'danger'],
    ['band-text', 'band-start'],
    ['band-text', 'band-end'],
  ];
  let darkLowest = { ratio: Infinity, pair: '' };
  for (const [fgName, bgName] of DARK_PAIRS) {
    const fg = darkTokens.get(fgName);
    const bg = darkTokens.get(bgName);
    if (!fg || !bg) {
      fail('contrast', `--${fgName} or --${bgName} is missing from the dark palette, so the pair cannot be measured`);
      continue;
    }
    const value = ratio(fg, bg);
    if (value < darkLowest.ratio) darkLowest = { ratio: value, pair: `${fgName} on ${bgName}` };
    if (value < 4.5) {
      fail('contrast', `dark ${fgName} on ${bgName} is ${value.toFixed(2)}:1, under the 4.5 AA asks of normal text`);
    }
  }

  process.stdout.write(
    `contrast: light ${PAIRS.length} pairs, lowest ${lowest.ratio.toFixed(2)}:1 (${lowest.pair}); `
      + `dark ${DARK_PAIRS.length} pairs, lowest ${darkLowest.ratio.toFixed(2)}:1 (${darkLowest.pair}); `
      + `system dark ${systemDarkMatches ? 'matches explicit dark' : 'differs from explicit dark'}\n`,
  );
}

// ---------------------------------------------------------------------------
// 10. The crawl rules describe the app that exists
// ---------------------------------------------------------------------------
// `robots.txt` and `sitemap.xml` are written from two lists in
// `web/src/lib/crawl.ts`, and a list is a claim about the application. Every
// failure this check looks for has the same shape: the rules keep describing
// yesterday.
//
//   - a sitemap entry for a path that is no longer a route, so a crawler is
//     sent to a 404 and reports the sitemap as broken;
//   - a `Disallow` for a path that no longer exists, so a rename leaves a rule
//     that protects nothing and the new name is crawlable;
//   - a gated route whose page never reads a flag, so the page is either always
//     there or never, and the sitemap's conditional is a fiction;
//   - a public page that is also disallowed, which is a contradiction a crawler
//     resolves by doing whatever it likes.
//
// The lists are read out of the TypeScript source rather than imported, so this
// stays a builtins-only script that runs before `npm ci`.
{
  const crawlPath = join(root, 'web', 'src', 'lib', 'crawl.ts');
  const crawl = readFileSync(crawlPath, 'utf8');
  const routes = appRoutes();

  const block = (name) => {
    const start = crawl.indexOf(`export const ${name}`);
    if (start === -1) return '';
    const end = crawl.indexOf('];', start);
    return end === -1 ? '' : crawl.slice(start, end);
  };

  const publicBlock = block('PUBLIC_ROUTES');
  const gatedBlock = block('GATED_ROUTES');
  const disallowedBlock = block('DISALLOWED_PREFIXES');

  const publicPaths = [...publicBlock.matchAll(/path:\s*'([^']+)'/g)].map((m) => m[1]);
  const gated = [...gatedBlock.matchAll(/path:\s*'([^']+)'[^}]*?flag:\s*'([^']+)'/gs)].map((m) => ({
    path: m[1],
    flag: m[2],
  }));
  const disallowed = [...disallowedBlock.matchAll(/'(\/[^']*)'/g)].map((m) => m[1]);

  // A parse that finds nothing is a check that passes for the wrong reason.
  if (publicPaths.length === 0) fail('crawl', 'no public routes were read out of lib/crawl.ts');
  if (disallowed.length === 0) fail('crawl', 'no disallowed prefixes were read out of lib/crawl.ts');

  const serves = (path) =>
    routes.some((route) => {
      if (route === path) return true;
      const want = route.split('/');
      const have = path.split('/');
      if (want.length !== have.length) return false;
      return want.every((segment, i) => segment === '*' || segment === have[i]);
    });

  for (const path of publicPaths) {
    if (!serves(path)) fail('crawl', `the sitemap lists ${path}, which is not a route`);
    if (disallowed.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
      fail('crawl', `${path} is listed as public and as disallowed`);
    }
  }

  for (const route of gated) {
    if (!serves(route.path)) {
      fail('crawl', `the sitemap gates ${route.path}, which is not a route`);
      continue;
    }

    // The page must actually consult a flag; otherwise the gating is a claim
    // about a switch nobody reads.
    const file = join(root, 'web', 'src', 'app', route.path.replace(/^\//, ''), 'page.tsx');
    let source = '';
    try {
      source = readFileSync(file, 'utf8');
    } catch {
      fail('crawl', `${route.path} has no page.tsx to check its flag against`);
      continue;
    }
    if (!/isFlagEnabled|setting_bool/.test(source)) {
      fail('crawl', `${route.path} is gated in the sitemap but its page never reads a flag`);
    }
    if (!source.includes(route.flag) && !/isFlagEnabled\([^)]*\)/.test(source)) {
      fail('crawl', `${route.path} is gated on ${route.flag}, which its page does not mention`);
    }
  }

  for (const prefix of disallowed) {
    const covers = routes.some((route) =>
      prefix.endsWith('/') ? route.startsWith(prefix) : route === prefix || route.startsWith(`${prefix}/`),
    );
    if (!covers) fail('crawl', `robots.txt disallows ${prefix}, which is not a route any more`);
  }

  process.stdout.write(
    `crawl: ${publicPaths.length} public, ${gated.length} gated, ${disallowed.length} disallowed, all real\n`,
  );
}

// ---------------------------------------------------------------------------
// 11. The deployment runbook names exactly the variables a deployment can set
// ---------------------------------------------------------------------------
// `web/.env.example` is the list a person copies, and `docs/deploy/README.md` is
// the list they read. Two lists of the same thing drift, and the drift is silent
// in both directions: a variable the runbook invents does nothing when set, and a
// variable only in the example file is one nobody is told what to do with.
//
// The encoder's credentials were missing from both until the runbook was written.
// Nothing failed; the deployment would simply have started without an encoder.
{
  const example = readFileSync(join(root, 'web', '.env.example'), 'utf8');
  const declared = new Set(
    [...example.matchAll(/^#?\s*([A-Z][A-Z0-9_]{2,})\s*=/gm)].map((m) => m[1]),
  );
  const runbook = readFileSync(join(root, 'docs', 'deploy', 'README.md'), 'utf8');

  // Named in backticks, which is how this document refers to a variable.
  const mentioned = new Set(
    [...runbook.matchAll(/`([A-Z][A-Z0-9_]{2,})`/g)].map((m) => m[1]),
  );

  for (const key of [...declared].sort()) {
    if (!mentioned.has(key)) {
      fail('deploy', `${key} is declared in web/.env.example and docs/deploy/README.md never mentions it`);
    }
  }

  // The other direction, limited to shell assignments inside fenced blocks — the
  // place where an invented variable would actually be exported and then silently
  // ignored. `DATABASE_URL` is exempt on purpose: it is psql's connection string
  // for the migration loop, and the application never reads it.
  const NOT_THE_APPS = new Set(['DATABASE_URL']);
  // Any fence, whatever its tag: skipping a ```json block shifts every pair after
  // it by one, and the block boundaries stop being where the document says.
  for (const block of [...runbook.matchAll(/```[a-zA-Z]*\n([\s\S]*?)```/g)].map((m) => m[1])) {
    for (const match of block.matchAll(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]{2,})=/gm)) {
      const key = match[1];
      if (NOT_THE_APPS.has(key)) continue;
      if (!declared.has(key)) {
        fail('deploy', `docs/deploy/README.md sets ${key}, which web/.env.example does not declare`);
      }
    }
  }

  // The runbook states how many migration files there are, because a reader needs
  // to know what "the loop finished" looks like. That is the number most likely to
  // rot in the whole document, so it is compared rather than trusted.
  const stated = runbook.match(/(\d+) files in `supabase\/migrations\/`/);
  const count = readdirSync(join(root, 'supabase', 'migrations')).filter((f) => f.endsWith('.sql')).length;
  if (!stated) {
    fail('deploy', 'docs/deploy/README.md no longer says how many migrations to expect');
  } else if (Number(stated[1]) !== count) {
    fail('deploy', `docs/deploy/README.md says ${stated[1]} migrations; there are ${count}`);
  }

  // The runbook's completion marker must move with the migration chain.
  const lastMigration = readdirSync(join(root, 'supabase', 'migrations'))
    .filter((f) => f.endsWith('.sql')).sort().at(-1);
  if (!lastMigration || !runbook.includes(`\`${lastMigration}\``)) {
    fail('deploy', `runbook must name the latest migration: ${lastMigration}`);
  }

  process.stdout.write(
    `deploy: ${declared.size} variables in .env.example, all named in the runbook; ${count} migrations\n`,
  );
}

// ---------------------------------------------------------------------------
// 12. The layout is written in logical properties, so a language can open
//     right to left without a second stylesheet
// ---------------------------------------------------------------------------
// `<html dir>` follows the reader's language, and the layout is expected to
// follow `<html dir>` on its own. It does that only while the CSS says
// `margin-inline-start` rather than `margin-left`: a physical property bakes one
// direction into the stylesheet, and the failure is invisible to everybody who
// reads left to right.
//
// That is what makes this a check rather than a convention. The defaults that
// shipped were physical in eight places — a toggle knob, four lines of the
// printed certificate and receipt, and a rotated stamp — and none of them looked
// wrong in English.
//
// Two kinds of exception, both stated in the source rather than listed here:
//
//   * a line carrying `direction-ok:` with a reason, for the handful of places
//     where a physical edge is the point — a PNG drawn by Satori has no writing
//     direction to follow;
//   * `web/src/app/opengraph-image.tsx` as a whole, which is a fixed-size image
//     rendered once, not a page.
{
  // `border-inline-start` contains `border-inline`, so the pattern is anchored on
  // the physical word itself and never on a logical one that resembles it.
  const PHYSICAL_CSS = [
    /(^|[^-\w])(margin|padding)-(left|right)\b/,
    /(^|[^-\w])border-(left|right)\b/,
    /\btext-align:\s*(left|right)\b/,
    /\bfloat:\s*(left|right)\b/,
    /(^|[^-\w{])(left|right):\s*-?\d/,
  ];
  const PHYSICAL_TSX = /\b(marginLeft|marginRight|paddingLeft|paddingRight|borderLeft|borderRight)\b/;
  const MARKER = /direction-ok:/;

  // A four-value `margin`/`padding` shorthand is physical too, and the longhand
  // rule above does not see it: `margin: 0 0 0 1rem` is `marginLeft: 1rem` in
  // disguise. Two, three and four values are direction-neutral as long as the
  // second and fourth agree, which is what this asks.
  // The value stops at a `,` as well as a `;`, because a JSX style object holds
  // several declarations inside one line and the next one is not this one's. The
  // quotes around a JSX value are stripped rather than excluded: excluding them
  // makes the whole value invisible, which is a check that passes for the wrong
  // reason in exactly the place it is most needed.
  const SHORTHAND = /(?:margin|padding)(?:Inline|Block)?\s*:\s*([^;,}]+)/g;
  const ASYMMETRIC = (line) => {
    for (const match of line.matchAll(SHORTHAND)) {
      const values = match[1].replace(/['"]/g, ' ').trim().split(/\s+/).filter(Boolean);
      if (values.length === 4 && values[1] !== values[3]) return match[0].trim();
    }
    return null;
  };

  // Globals first, then every component, because a fix in one and not the other
  // is the state that looks finished and is not.
  const scanLine = (line) => {
    if (MARKER.test(line)) return null;
    const shorthand = ASYMMETRIC(line);
    if (shorthand) return `uses an asymmetric shorthand: ${shorthand.slice(0, 60)}`;
    if (PHYSICAL_CSS.some((pattern) => pattern.test(line))) return `uses a physical property: ${line.trim().slice(0, 90)}`;
    return null;
  };

  let cssHits = 0;
  const cssPath = join(root, 'web', 'src', 'app', 'globals.css');
  readFileSync(cssPath, 'utf8').split('\n').forEach((line, index) => {
    const problem = scanLine(line);
    if (problem) {
      cssHits += 1;
      fail('direction', `globals.css:${index + 1} ${problem}`);
    }
  });

  // Images drawn by Satori, not pages: no writing direction, never mirrored.
  const IMAGE_FILES = new Set(['opengraph-image.tsx', 'icon.tsx', 'apple-icon.tsx']);
  let tsxHits = 0;
  let scanned = 0;
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        walk(full);
        continue;
      }
      if (!entry.endsWith('.tsx') || entry.endsWith('.test.tsx')) continue;
      if (IMAGE_FILES.has(entry)) continue;
      scanned += 1;
      readFileSync(full, 'utf8').split('\n').forEach((line, index) => {
        if (MARKER.test(line)) return;
        const relative = full.slice(root.length + 1);
        const shorthand = ASYMMETRIC(line);
        if (shorthand) {
          tsxHits += 1;
          fail('direction', `${relative}:${index + 1} uses an asymmetric shorthand: ${shorthand.slice(0, 60)}`);
        } else if (PHYSICAL_TSX.test(line)) {
          tsxHits += 1;
          fail('direction', `${relative}:${index + 1} uses a physical style property: ${line.trim().slice(0, 90)}`);
        }
      });
    }
  };
  walk(join(root, 'web', 'src'));

  if (scanned === 0) fail('direction', 'no .tsx files were scanned, so the check proves nothing');
  process.stdout.write(`direction: ${scanned} components, ${cssHits} physical CSS, ${tsxHits} physical inline styles\n`);
}

// ---------------------------------------------------------------------------
// 13. The numbers the maintained documents quote are still true
// ---------------------------------------------------------------------------
// The resume documents are read by a session that has no memory of the last one.
// That makes a stale number expensive rather than untidy: a count five units out
// of date sends the next reader looking for files that were never missing, and a
// ledger row still asking for a feature that shipped is how a finished piece gets
// rebuilt.
//
// Only what a script can count is checked, which is the point: a document may
// quote a number freely, but the numbers a unit must keep true are the ones it
// cannot avoid — migrations and suites, both counted from the tree. The test
// totals on the same line are quoted too and nothing here can count them, so
// they are the one part of that paragraph a unit still has to remember.
//
// The implementation history is exempt, on purpose. Its heading says the counts
// below are historical snapshots, and rewriting a snapshot to match today would
// destroy the record of what was true then.
{
  const migrationCount = readdirSync(join(root, 'supabase', 'migrations'))
    .filter((f) => f.endsWith('.sql')).length;
  const suiteCount = readdirSync(join(root, 'supabase', 'tests'))
    .filter((f) => f.endsWith('.test.mjs')).length;

  const next = readFileSync(join(root, 'NEXT.md'), 'utf8');
  const historyAt = next.indexOf('## Implementation history');
  const living = historyAt === -1 ? next : next.slice(0, historyAt);

  const documents = [
    ['NEXT.md', living],
    ['ROADMAP.md', readFileSync(join(root, 'ROADMAP.md'), 'utf8')],
    ['SCREENS.md', readFileSync(join(root, 'SCREENS.md'), 'utf8')],
    ['FLAGS.md', readFileSync(join(root, 'FLAGS.md'), 'utf8')],
    ['docs/deploy/README.md', readFileSync(join(root, 'docs', 'deploy', 'README.md'), 'utf8')],
  ];

  for (const [name, text] of documents) {
    const lines = text.split('\n');
    lines.forEach((line, index) => {
      for (const match of line.matchAll(/(\d{2,4}) migrations\b/g)) {
        const quoted = Number.parseInt(match[1], 10);
        if (quoted !== migrationCount) {
          fail('dates', `${name}:${index + 1} says ${quoted} migrations; there are ${migrationCount}. `
            + 'A count in a document is a claim about today — update it, or move the sentence '
            + 'into the implementation history, which is exempt.');
        }
      }
      for (const match of line.matchAll(/(\d{2,4}) files in `supabase\/migrations\/`/g)) {
        const quoted = Number.parseInt(match[1], 10);
        if (quoted !== migrationCount) {
          fail('dates', `${name}:${index + 1} says ${quoted} files in supabase/migrations/; there are ${migrationCount}`);
        }
      }
    });
  }

  // The current-status paragraph, which is the one place the document states
  // what was proved. It is allowed to run over a couple of lines — it is a
  // sentence, not a table cell — so the whole paragraph is read, not one line.
  const stated = living.search(/^Verification:/m);
  if (stated === -1) {
    fail('dates', 'NEXT.md has no current "Verification:" paragraph, so a reader cannot tell what was last checked');
  } else {
    const rest = living.slice(stated);
    const paragraph = rest.slice(0, rest.search(/\n\s*\n/));
    if (!paragraph.includes(`${migrationCount} migrations`)) {
      fail('dates', `NEXT.md's Verification paragraph does not say ${migrationCount} migrations`);
    }
    const suites = paragraph.match(/(\d{2,4}) suites/);
    if (!suites) {
      fail('dates', 'NEXT.md\'s Verification paragraph does not name the suite count');
    } else if (Number.parseInt(suites[1], 10) !== suiteCount) {
      fail('dates', `NEXT.md's Verification paragraph says ${suites[1]} suites; there are ${suiteCount}`);
    }
  }

  process.stdout.write(`dates: ${documents.length} documents, ${migrationCount} migrations, ${suiteCount} suites\n`);
}

// ---------------------------------------------------------------------------
// 14. The half-built ledger names each piece exactly once
// ---------------------------------------------------------------------------
// Two rows for one feature is not a formatting problem. The rows were written at
// different times, and they disagreed: one said a learner's file hand-in was
// "not wired to submissions" while the other recorded it built and shipped, in
// the same table, forty lines apart. A reader picks whichever row they read
// first, and nothing anywhere is wrong except the document that exists to
// prevent exactly this.
{
  const next = readFileSync(join(root, 'NEXT.md'), 'utf8');
  const lines = next.split('\n');
  const header = lines.findIndex((line) => line.startsWith('| Piece | Built and tested |'));
  if (header === -1) {
    fail('ledger', 'NEXT.md no longer has the half-built table, so nothing names what each piece is waiting on');
  } else {
    const seen = new Map();
    let rows = 0;
    for (let index = header + 2; index < lines.length; index += 1) {
      const line = lines[index];
      if (!line.startsWith('|')) break;
      rows += 1;
      const cell = line.split('|')[1] ?? '';
      // `**Assignments**` and `**Assignments** (`learning.assignments`)` are the
      // same piece with and without the flag it is held behind.
      const piece = cell.replace(/\*\*/g, '').split('(')[0].trim();
      if (!piece) continue;
      if (seen.has(piece)) {
        fail('ledger', `"${piece}" is listed twice (lines ${seen.get(piece)} and ${index + 1}); `
          + 'one piece, one row, or the two will disagree and a reader will believe the first');
      } else {
        seen.set(piece, index + 1);
      }
    }
    process.stdout.write(`ledger: ${rows} pieces, each named once\n`);
  }
}

// ---------------------------------------------------------------------------
// 14. Every page in the app is named in SCREENS
// ---------------------------------------------------------------------------
// SCREENS.md is the inventory, and until 2026-11-02 nothing compared it with the
// App Router. Four pages had been built and documented nowhere — the print view
// for a data export, the restore page that is its other half, and the two
// promotions screens — while the file's own count said 121 page routes against
// 128 on disk. A page nobody inventoried is a page nobody designs, tests or
// knows to keep working.
//
// The comparison has to accept the three ways this document cites a route: the
// template form (`/orders/[id]/receipt`), the prose form (`/support/<caseNumber>`)
// and a literal (`/admin/promotions`). One normalisation, so neither form is a
// false alarm.
{
  const pages = [];
  const collect = (dir, segments) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        const isGroup = entry.startsWith('(') && entry.endsWith(')');
        collect(full, isGroup ? segments : [...segments, entry]);
      } else if (entry === 'page.tsx') {
        pages.push('/' + segments.join('/'));
      }
    }
  };
  collect(join(root, 'web', 'src', 'app'), []);

  const normal = (path) => path.replace(/<[^>]+>/g, '*').replace(/\[[^\]]+\]/g, '*')
    .replace(/\/$/, '') || '/';
  const cites = new Set();
  const screens = readFileSync(join(root, 'SCREENS.md'), 'utf8');
  for (const match of screens.matchAll(/`(\/[^`\s]*)`/g)) {
    const path = match[1].split('?')[0].split('#')[0];
    if (path.startsWith('/api/')) continue;
    cites.add(normal(path));
  }

  const missing = pages.filter((page) => !cites.has(normal(page)));
  if (missing.length > 0) {
    fail('screens', `${missing.length} page route(s) are not in SCREENS.md: `
      + `${missing.sort().join(', ')} — a page nobody inventoried is a page nobody designs`);
  }

  // And the count in the file must be the count in the app. The line is written the
  // way a person reads it, so the check reads it the same way.
  const claimed = /\*\*(\d+) page routes\*\*/.exec(screens);
  if (!claimed) {
    fail('screens', 'SCREENS.md no longer states how many page routes there are');
  } else if (Number(claimed[1]) !== pages.length) {
    fail('screens', `SCREENS.md says ${claimed[1]} page routes; the app has ${pages.length}`);
  }
  process.stdout.write(`screens: ${pages.length} page routes, all named in SCREENS.md\n`);
}

// ---------------------------------------------------------------------------
// 15. ROADMAP's header agrees with the marks in ROADMAP
// ---------------------------------------------------------------------------
// The checklist is 59 rows long and its header counts them. Nothing counted the
// header, so it drifted the way headers do: on 2026-11-02 it said *53 tasks* and
// *11 done · 9 part · 16 todo · 13 blocked · 4 conflict* while the file held 59
// rows split 20 · 21 · 7 · 6 · 5. A reader plans from the header, so the header is
// the number that has to be true.
//
// Only the arithmetic is checked. Whether a row is *correctly* marked is a reading
// and belongs to whoever does it; that the header agrees with the rows is a sum.
{
  const text = readFileSync(join(root, 'ROADMAP.md'), 'utf8');
  const marks = { x: 0, '~': 0, ' ': 0, '!': 0, X: 0 };
  for (const line of text.split('\n')) {
    const match = /^- \[(.)\] /.exec(line);
    if (match) marks[match[1]] = (marks[match[1]] ?? 0) + 1;
  }
  const total = Object.values(marks).reduce((a, b) => a + b, 0);

  const claimed = /\*\*Progress: (\d+) done · (\d+) part · (\d+) todo · (\d+) blocked · (\d+) conflict\s+\((\d+) total\)\*\*/
    .exec(text);
  if (!claimed) {
    fail('roadmap', 'ROADMAP.md no longer states its progress line in the form "**Progress: N done · N part · N todo · N blocked · N conflict  (N total)**"');
  } else {
    const [, done, part, todo, blocked, conflict, said] = claimed.map(Number);
    const actual = [marks.x, marks['~'], marks[' '], marks['!'], marks.X].map((n) => n ?? 0);
    const wanted = [done, part, todo, blocked, conflict];
    if (actual.some((n, i) => n !== wanted[i]) || said !== total) {
      fail('roadmap', `ROADMAP.md says ${wanted.join(' · ')} of ${said}, but its rows are `
        + `${actual.join(' · ')} of ${total}`);
    }
    const header = /all \*\*(\d+)\*\* tasks/.exec(text);
    if (!header || Number(header[1]) !== total) {
      fail('roadmap', `ROADMAP.md's title says ${header ? header[1] : 'no number'} tasks; there are ${total} rows`);
    }
    if (marks.X > 0) {
      process.stdout.write(`roadmap: ${total} tasks, ${marks.X} still marked CONFLICT\n`);
    } else {
      process.stdout.write(`roadmap: ${total} tasks, header agrees\n`);
    }
  }
}

// ---------------------------------------------------------------------------
// 16. A workflow's names do not end the file early
// ---------------------------------------------------------------------------
//
// A step was named "Check putting a copy back: a wrong file, …". In YAML an
// unquoted value with a colon and a space in it is not a value, the whole file
// is refused, and GitHub then runs none of its jobs and reports a failure
// with no step to look at. This has no YAML parser (builtins only), so it
// checks the one line that went wrong: a `name:` whose unquoted value holds
// `: `, ends in a colon, or holds ` #`, which would cut it off as a comment.
{
  const dir = join(root, '.github', 'workflows');
  let names = 0;
  for (const file of readdirSync(dir).filter((name) => /\.ya?ml$/.test(name)).sort()) {
    readFileSync(join(dir, file), 'utf8').split('\n').forEach((line, index) => {
      const match = /^\s*(?:- )?name:\s+(.*)$/.exec(line);
      if (!match) return;
      names += 1;
      const value = match[1].trim();
      if (/^['"]/.test(value)) return;
      if (/: |:$| #/.test(value)) {
        fail('workflows', `.github/workflows/${file}:${index + 1} names something "${value}"; `
          + 'an unquoted colon or " #" there breaks or cuts the file. Reword it or quote it');
      }
    });
  }
  process.stdout.write(`workflows: ${names} names, none ends its file early\n`);
}

// ---------------------------------------------------------------------------
if (problems.length > 0) {
  process.stderr.write(`\n${problems.length} structural problem(s):\n`);
  for (const problem of problems) process.stderr.write(`  - ${problem}\n`);
  process.exit(1);
}
process.stdout.write('\nRepository structure is sound.\n');
