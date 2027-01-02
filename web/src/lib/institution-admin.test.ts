import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

import { LOCALES, formatNumber, languageShownFor, translator } from './i18n/index.ts';
import { CATALOGUES } from './i18n/messages/catalogues.ts';
import { en } from './i18n/messages/en.ts';
import { HELD_FOR_REVIEW } from './i18n/messages/held.ts';
import { IADM } from './i18n/messages/iadm.ts';
import {
  ADMIN_ENGLISH,
  ADMIN_OUTCOMES,
  DISPLAY_NAME_MAX,
  KEY_NAME_MAX,
  adminOutcomeOf,
  adminReasonOf,
  adminStatusOf,
  brandingFault,
  domainOf,
  isKeyId,
  isKeyName,
  isLogoAddress,
  typed,
} from './institution-admin.ts';

// What an institution's administrators fill in on `/institution`, put into
// the reader's language on 2026-11-28, and the four writes answered by name.

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const LANGUAGES = LOCALES.map((l) => l.code).filter((code) => code !== 'en' && !Object.hasOwn(HELD_FOR_REVIEW, code));
const blanks = (text: string) => [...text.matchAll(/\{([a-zA-Z]+)\}/gu)].map((m) => m[1]).sort().join(',');
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/^\s*\/\/.*$/gmu, '');
/** Prose written straight into the markup: words between a tag's end and the next tag's start. */
const proseIn = (source: string) =>
  [...source.matchAll(/>\s*([A-Za-z][A-Za-z ,.'’:—-]*[A-Za-z.:])\s*(?=<|\{)/gu)].map((m) => m[1]!.trim()).filter((text) => /[A-Za-z]{3,}/u.test(text));
/** A quoted sentence: two words or more, which no class name, key or address is. */
const quotedIn = (source: string) =>
  [...source.matchAll(/["']([^"'\n]*[A-Za-z]+ [A-Za-z]+[^"'\n]*)["']/gu)].map((m) => m[1]!).filter((text) => text !== 'use client' && !/^[a-z0-9 -]+$/u.test(text));

const PAGE = read('../app/institution/page.tsx');
const CARDS = read('../app/institution/institution-console.tsx');
const READER = read('../app/institution/reader.ts');
const ROUTE = read('../app/api/institution/route.ts');
type Key = keyof typeof en;
const KEYS = (Object.keys(en) as Key[]).filter((key) => key.startsWith('iadm.'));
// A word that is also the English one: "Domain" in Indonesian, Malay and
// Filipino (as `inst.whyNoMatch` already says it there), and the French for
// "Olive" and for a key that is "Active".
const SAME = new Set(['id iadm.dLabel', 'ms iadm.dLabel', 'fil iadm.dLabel', 'fr iadm.toneOlive', 'fr iadm.kActive']);
const TONES = ['iadm.toneGreen', 'iadm.toneTeal', 'iadm.toneOlive', 'iadm.tonePlum', 'iadm.toneSlate'] as const;
const STATES = ['iadm.dStClaimed', 'iadm.dStVerified', 'iadm.dStRejected', 'iadm.dStReleased'] as const;
const REASONS = [
  'iadm.eSignedOut', 'iadm.eNotAdmin', 'iadm.eClosed', 'iadm.eName', 'iadm.eLogo', 'iadm.eDomain', 'iadm.eDomainTaken',
  'iadm.eKeyName', 'iadm.eReason', 'iadm.eKeyGone', 'iadm.eAlreadyRevoked', 'iadm.eRefused', 'iadm.eUnsure',
] as const;

test('iadm. is written in every language the institution pages are', () => {
  assert.equal(KEYS.length, 64);
  assert.deepEqual(Object.keys(IADM).sort(), [...LANGUAGES].sort());
  for (const code of LANGUAGES) {
    const own = IADM[code];
    assert.ok(own, code);
    assert.deepEqual(Object.keys(own).sort(), [...KEYS].sort(), code);
    for (const key of KEYS) {
      const value: string = own[key]!;
      assert.ok(value.trim() !== '' && value === value.trim(), `${code} ${key}`);
      assert.equal(blanks(value), blanks(en[key]), `${code} ${key} changed its gaps`);
      assert.equal(CATALOGUES[code]?.[key], value, `${code} ${key} is served`);
      if (!SAME.has(`${code} ${key}`)) assert.notEqual(value, en[key], `${code} ${key} is the English sentence`);
    }
    if (code.startsWith('zh')) assert.ok(!Object.values(own).join('').includes('您'), code);
    // Written wherever the members' half of the page is, so the page is one language.
    assert.equal(languageShownFor(code, 'iadm').code, code);
    assert.equal(languageShownFor(code, 'inst').code, code);
  }
  // A language held for review is shown the page in English.
  for (const code of Object.keys(HELD_FOR_REVIEW)) assert.equal(languageShownFor(code as never, 'iadm').code, 'en', code);
});

test('the nine sentences an older part already says are said as that part says them', () => {
  const twins: [Key, Key][] = [
    ['iadm.lSeats', 'inst.seatsTitle'],
    ['iadm.bName', 'account.formName'],
    ['iadm.save', 'action.save'],
    ['iadm.saving', 'course.saving'],
    ['iadm.saved', 'switch.rsSaved'],
    ['iadm.kCreating', 'family.creating'],
    ['iadm.eRefused', 'inst.failed'],
    ['iadm.eUnsure', 'inst.unsure'],
    ['iadm.eSignedOut', 'inst.whySignedOut'],
  ];
  for (const [mine, theirs] of twins) assert.equal(en[mine], en[theirs], mine);
  for (const code of LANGUAGES) {
    // Copied, not borrowed: the key is this part's own, so a hold on the
    // older part cannot put an English word into these cards.
    for (const [mine, theirs] of twins) assert.equal(IADM[code]![mine], CATALOGUES[code]?.[theirs], `${code} ${mine}`);
  }
});

test('one thing has one name, and things that differ are told apart', () => {
  for (const code of [...LANGUAGES, 'en'] as const) {
    const t = translator(code);
    const all = (keys: readonly Key[]) => keys.map((key) => t(key));
    assert.equal(new Set(all(TONES)).size, 5, `${code}: ${all(TONES).join(' | ')}`);
    assert.equal(new Set(all(STATES)).size, 4, `${code}: ${all(STATES).join(' | ')}`);
    assert.equal(new Set(all(REASONS)).size, REASONS.length, code);
    assert.notEqual(t('iadm.kActive'), t('iadm.kRevoked'), code);
    assert.equal(new Set(all(['iadm.save', 'iadm.saving', 'iadm.saved'])).size, 3, code);
    assert.notEqual(t('iadm.dClaim'), t('iadm.dClaiming'), code);
    assert.notEqual(t('iadm.kCreate'), t('iadm.kCreating'), code);
    assert.notEqual(t('iadm.kRevoke'), t('iadm.kRevokedDone'), code);
    // The three headings and the three empty lists.
    assert.equal(new Set(all(['iadm.bTitle', 'iadm.dTitle', 'iadm.kTitle', 'iadm.dNone', 'iadm.kNone', 'iadm.kNeverUsed'])).size, 6, code);
    // "Domain" is the field; "Your domain" is the card.
    assert.notEqual(t('iadm.dLabel'), t('iadm.dTitle'), code);
  }
});

test('a sentence is shaped for the place the cards put it', () => {
  for (const code of [...LANGUAGES, 'en'] as const) {
    const t = translator(code);
    // After a dash: no full stop at the end, and it starts small where the script has capitals.
    assert.doesNotMatch(t('iadm.nSeats'), /[.。।۔]$/u, code);
    assert.equal(t('iadm.nSeats').charAt(0), t('iadm.nSeats').charAt(0).toLowerCase(), code);
    // Followed by what somebody typed, or by a record: they end on a colon.
    for (const key of ['iadm.dRecord', 'iadm.dNote', 'iadm.kRevokedWhy'] as const) assert.match(t(key), /[:：]$/u, `${code} ${key}`);
    // A moment follows a colon, so that no word has to take a case ending from a date.
    assert.match(t('iadm.kLastUsed'), /[:：]\s?\{when\}$/u, code);
    // A heading, a label, a button and a badge carry no full stop.
    for (const key of [
      'iadm.lSeats', 'iadm.bTitle', 'iadm.bName', 'iadm.bTagline', 'iadm.bTone', 'iadm.bLogo', 'iadm.save', 'iadm.dTitle', 'iadm.dLabel',
      'iadm.dClaim', 'iadm.kTitle', 'iadm.kName', 'iadm.kCreate', 'iadm.kRevoke', 'iadm.kActive', 'iadm.kRevoked', ...TONES, ...STATES,
    ] as const) {
      assert.doesNotMatch(t(key), /[.。।۔]$/u, `${code} ${key}`);
    }
    // No protocol or address is spelt out in a sentence: the cards put those in, marked left to right.
    for (const key of KEYS) assert.doesNotMatch(t(key), /https?:|school\.example|Bearer|\/api\//u, `${code} ${key}`);
  }
  // French puts a no-break space before a colon, a semicolon and a question mark.
  for (const value of Object.values(IADM.fr!)) assert.doesNotMatch(value!, /[^\u00a0][:;?]/u, value!);
  // Uzbek writes its two apostrophes with U+02BB and U+02BC, never a quotation mark.
  for (const value of Object.values(IADM.uz!)) assert.doesNotMatch(value!, /['’‘`]/u, value!);
});

test('every answer has a name, a status of its own kind, and an English sentence', () => {
  for (const name of ADMIN_OUTCOMES) {
    assert.ok(adminStatusOf(name) >= 400, name);
    assert.ok(ADMIN_ENGLISH[name].length > 10, name);
  }
  assert.equal(adminStatusOf('not_signed_in'), 401);
  assert.equal(adminStatusOf('not_an_admin'), 403);
  assert.equal(adminStatusOf('key_not_found'), 404);
  assert.equal(adminStatusOf('closed'), 409);
  assert.equal(adminStatusOf('domain_taken'), 409);
  assert.equal(adminStatusOf('logo'), 422);
  assert.equal(adminStatusOf('refused'), 500);
  assert.equal(adminStatusOf('unconfirmed'), 502);
  // The English beside a name says what the reader's sentence says.
  assert.equal(ADMIN_ENGLISH.not_an_admin, en['iadm.eNotAdmin']);
  assert.equal(ADMIN_ENGLISH.closed, en['iadm.eClosed']);
  assert.equal(ADMIN_ENGLISH.domain_taken, en['iadm.eDomainTaken']);
  assert.equal(ADMIN_ENGLISH.reason, en['iadm.eReason']);
  assert.equal(ADMIN_ENGLISH.already_revoked, en['iadm.eAlreadyRevoked']);
  assert.equal(ADMIN_ENGLISH.refused, en['iadm.eRefused']);
});

test('what the four functions raise is named, and what is not an answer is not called a refusal', () => {
  const raised = (message: string, code = '42501') => adminReasonOf({ code, message });
  assert.equal(raised('institution:not_an_admin'), 'not_an_admin');
  assert.equal(raised('institution:branding_closed', '0A000'), 'closed');
  assert.equal(raised('institution:domains_closed', '0A000'), 'closed');
  assert.equal(raised('institution:api_closed', '0A000'), 'closed');
  assert.equal(raised('institution:domain_required', '22023'), 'domain');
  assert.equal(raised('institution:reason_required', '23514'), 'reason');
  assert.equal(raised('institution:key_not_found', 'P0002'), 'key_not_found');
  assert.equal(raised('institution:already_revoked', '23514'), 'already_revoked');
  // A domain somebody already claimed is a unique index, named in the message.
  assert.equal(raised('duplicate key value violates unique constraint "institution_domains_live"', '23505'), 'domain_taken');
  // Another unique index, or a check with no name, is a refusal and nothing more.
  assert.equal(raised('duplicate key value violates unique constraint "institution_api_keys_prefix_key"', '23505'), 'refused');
  assert.equal(raised('new row for relation "institution_branding" violates check constraint "institution_branding_accent_check"', '23514'), 'refused');
  // A name inside a longer sentence is not that name.
  assert.equal(raised('something about institution:not_an_admin'), 'refused');
  // No SQLSTATE, or a lost connection: nobody can say whether it was done.
  assert.equal(adminReasonOf({ code: '', message: 'the request could not be made' }), 'unconfirmed');
  assert.equal(adminReasonOf({ message: 'institution:not_an_admin' }), 'unconfirmed');
  assert.equal(adminReasonOf({ code: '08006', message: 'connection failure' }), 'unconfirmed');
  assert.equal(adminReasonOf({ code: 'PGRST301', message: 'JWT expired' }), 'unconfirmed');

  // Every name the functions raise on purpose is one this file knows.
  const migrations = new URL('../../../supabase/migrations/', import.meta.url);
  const sql = readFileSync(new URL('20261281001200_institutions.sql', migrations), 'utf8');
  const writes = ['update_institution_branding', 'claim_institution_domain', 'create_institution_api_key', 'revoke_institution_api_key'];
  const names = new Set<string>();
  for (const fn of writes) {
    const at = sql.indexOf(`create or replace function public.${fn}(`);
    assert.notEqual(at, -1, fn);
    const body = sql.slice(at, sql.indexOf('\n$$;', at));
    for (const m of body.matchAll(/raise exception '(institution:[a-z_]+)'/gu)) names.add(m[1]!);
  }
  assert.deepEqual([...names].sort(), [
    'institution:already_revoked', 'institution:api_closed', 'institution:branding_closed', 'institution:domain_required',
    'institution:domains_closed', 'institution:key_not_found', 'institution:not_an_admin', 'institution:reason_required',
  ]);
  for (const name of names) assert.notEqual(raised(name), 'refused', name);
  // No later migration writes any of the four again without this test being looked at.
  for (const file of readdirSync(migrations).filter((name) => name > '20261281001200_institutions.sql')) {
    const later = readFileSync(new URL(file, migrations), 'utf8');
    for (const fn of writes) assert.ok(!later.includes(`function public.${fn}(`), `${file} rewrites ${fn}`);
  }
});

test('a card believes a name only when it arrives with that name’s status', () => {
  for (const name of ADMIN_OUTCOMES) assert.equal(adminOutcomeOf(adminStatusOf(name), name), name);
  assert.equal(adminOutcomeOf(500, 'not_an_admin'), 'unconfirmed');
  assert.equal(adminOutcomeOf(403, 'branding_closed'), 'unconfirmed');
  assert.equal(adminOutcomeOf(400, undefined), 'unconfirmed');
  assert.equal(adminOutcomeOf(422, 'constructor'), 'unconfirmed');
  assert.equal(adminOutcomeOf(502, null), 'unconfirmed');
});

test('what the tables would refuse without a name is named before they are asked', () => {
  const sql = read('../../../supabase/migrations/20261281001200_institutions.sql');
  // The limits here are the tables' own.
  assert.match(sql, /length\(btrim\(display_name\)\) between 2 and 120/u);
  assert.match(sql, /logo_url ~\* '\^https:\/\/\[\^\\s\]\+\$' and length\(logo_url\) <= 500/u);
  assert.match(sql, /name text not null check \(length\(btrim\(name\)\) between 2 and 80\)/u);
  assert.match(sql, /length\(domain\) between 4 and 253/u);
  assert.ok(sql.includes("domain ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$'"));

  assert.equal(typed('  x  '), 'x');
  assert.equal(typed('   '), null);
  assert.equal(typed(7), null);

  // A display name: empty is "none", otherwise 2 to 120 characters as the database counts them.
  assert.equal(brandingFault({ displayName: null, logoUrl: null }), null);
  assert.equal(brandingFault({ displayName: 'A', logoUrl: null }), 'name');
  assert.equal(brandingFault({ displayName: 'نو', logoUrl: null }), null);
  assert.equal(brandingFault({ displayName: 'x'.repeat(DISPLAY_NAME_MAX), logoUrl: null }), null);
  assert.equal(brandingFault({ displayName: 'x'.repeat(DISPLAY_NAME_MAX + 1), logoUrl: null }), 'name');
  // One character outside the first plane is one character, though JavaScript's length says two.
  assert.equal(brandingFault({ displayName: '𝒜', logoUrl: null }), 'name');
  assert.equal(brandingFault({ displayName: '𝒜'.repeat(DISPLAY_NAME_MAX), logoUrl: null }), null);

  // A logo's address.
  assert.equal(isLogoAddress('https://alnoor.example/logo.png'), true);
  assert.equal(isLogoAddress('HTTPS://alnoor.example/logo.png'), true);
  assert.equal(isLogoAddress('http://alnoor.example/logo.png'), false);
  assert.equal(isLogoAddress('https://alnoor.example/a logo.png'), false);
  assert.equal(isLogoAddress('javascript:alert(1)'), false);
  assert.equal(isLogoAddress('alnoor.example/logo.png'), false);
  assert.equal(isLogoAddress(`https://alnoor.example/${'a'.repeat(500)}`), false);
  // The table would keep this one and the page would never draw it.
  assert.equal(isLogoAddress('https://%'), false);
  assert.equal(brandingFault({ displayName: 'Alnoor', logoUrl: 'https://%' }), 'logo');
  assert.equal(brandingFault({ displayName: 'A', logoUrl: 'nonsense' }), 'name');

  // A domain, cut as the function cuts it.
  assert.equal(domainOf('https://Alnoor.Example/arabic'), 'alnoor.example');
  assert.equal(domainOf('  http://school.example  '), 'school.example');
  assert.equal(domainOf('a-b.school.example'), 'a-b.school.example');
  assert.equal(domainOf(''), null);
  assert.equal(domainOf(null), null);
  assert.equal(domainOf('localhost'), null);
  assert.equal(domainOf('a.b'), null);
  assert.equal(domainOf('head@school.example'), null);
  assert.equal(domainOf('school.example:8080'), null);
  assert.equal(domainOf('-school.example'), null);
  assert.equal(domainOf('school..example'), null);
  assert.equal(domainOf('مدرسة.example'), null);
  // A Kelvin sign is not a k.
  assert.equal(domainOf('\u212Aschool.example'), null);
  assert.equal(domainOf(`${'a'.repeat(250)}.example`), null);

  // A key's name and a key's id.
  assert.equal(isKeyName('A'), false);
  assert.equal(isKeyName('تص'), true);
  assert.equal(isKeyName('x'.repeat(KEY_NAME_MAX)), true);
  assert.equal(isKeyName('x'.repeat(KEY_NAME_MAX + 1)), false);
  assert.equal(isKeyId('3f2504e0-4f89-41d3-9a0c-0305e82c3301'), true);
  assert.equal(isKeyId('3f2504e0'), false);
  assert.equal(isKeyId("x' or 1=1"), false);
});

test('the route answers the four writes by name, and never with the database’s sentence', () => {
  const at = ROUTE.indexOf("if (action === 'branding')");
  const end = ROUTE.indexOf("if (action === 'create')");
  assert.ok(at !== -1 && end > at);
  const block = strip(ROUTE.slice(ROUTE.indexOf('const refuseAdmin'), end));
  for (const action of ['branding', 'claim', 'createKey', 'revokeKey']) assert.ok(block.includes(`if (action === '${action}')`), action);
  assert.doesNotMatch(block, /fail\(|institutionRefusal|message: asked\.error|error\.message \}/u);
  assert.match(block, /adminReasonOf\(asked\.error\)/u);
  assert.match(block, /status: adminStatusOf\(code\)/u);
  // Each is refused here before the database is asked.
  assert.match(block, /brandingFault\(\{ displayName, logoUrl \}\)[\s\S]*askAdmin\('update_institution_branding'/u);
  assert.match(block, /domainOf\(body\.domain\)[\s\S]*askAdmin\('claim_institution_domain', \{ p_domain: domain \}\)/u);
  assert.match(block, /isKeyName\(name\)[\s\S]*askAdmin\('create_institution_api_key'/u);
  assert.match(block, /isKeyId\(keyId\)[\s\S]*askAdmin\('revoke_institution_api_key'/u);
  // The secret is made here and only its hash is sent.
  assert.match(block, /p_hash: hash/u);
  assert.doesNotMatch(block, /p_secret|secret,\n/u);
});

test('the cards hold no sentence of their own and are handed every word', () => {
  assert.match(CARDS, /^'use client';/u);
  assert.doesNotMatch(CARDS, /supabase|i18n|translator|toLocaleString|Intl\./u);
  const code = strip(CARDS);
  // The only words in the markup are a name that is the same in every language, and no sentence is quoted.
  assert.deepEqual(proseIn(code), ['school.example']);
  assert.deepEqual(quotedIn(code), []);
  assert.match(code, /scheme: <code dir="ltr">https:\/\/<\/code>/u);
  assert.match(code, /example: <bdi dir="ltr">school\.example<\/bdi>/u);
  // One request at a time, and no answer is not a failure to connect.
  assert.match(code, /if \(inFlight\.current\) return null;\s*inFlight\.current = true;/u);
  assert.match(code, /status >= 400 \? adminOutcomeOf\(status, json\?\.code\) : 'unconfirmed'/u);
  // With no answer at all the page is not read again: with no connection that puts the browser's own page in its place.
  assert.match(code, /catch \{\s*answered = false;\s*\}/u);
  assert.match(code, /if \(behind && answered\) startTransition\(\(\) => router\.refresh\(\)\);/u);
  assert.equal(code.split('router.refresh()').length - 1, 2);
  // A key said to be made, with no key in the answer, is not called made.
  assert.match(code, /typeof out\.key !== 'string' \|\| out\.key === ''/u);
  // What somebody typed stands apart from the sentence around it.
  for (const typedBy of ['{row.note}', '{key.name}', '{key.revokedReason ?? words.kNoReason}']) assert.ok(code.includes(`<bdi>${typedBy}</bdi>`), typedBy);

  // The page hands the words over in the language this part is shown in, and marks the block only when that differs.
  assert.match(PAGE, /const admin = languageShownFor\(locale, 'iadm'\);/u);
  assert.match(PAGE, /words=\{adminWords\(ta, admin\.code, board\.keys\)\}/u);
  assert.match(PAGE, /admin\.code !== shown\.code \? \{ lang: admin\.code, dir: admin\.dir \} : \{\}/u);
  assert.doesNotMatch(PAGE, /inst\.adminEnglish/u);
  // Every key of the part is used, by the page or by the words handed over.
  for (const key of KEYS) assert.ok(PAGE.includes(`'${key}'`) || READER.includes(`'${key}'`), `${key} is used nowhere`);
});

test('a sentence for every name, in every language, with the table’s limits in that language’s digits', () => {
  const reasons: Record<(typeof ADMIN_OUTCOMES)[number], Key> = {
    not_signed_in: 'iadm.eSignedOut', not_an_admin: 'iadm.eNotAdmin', closed: 'iadm.eClosed', name: 'iadm.eName', logo: 'iadm.eLogo',
    domain: 'iadm.eDomain', domain_taken: 'iadm.eDomainTaken', key_name: 'iadm.eKeyName', reason: 'iadm.eReason',
    key_not_found: 'iadm.eKeyGone', already_revoked: 'iadm.eAlreadyRevoked', refused: 'iadm.eRefused', unconfirmed: 'iadm.eUnsure',
  };
  for (const [name, key] of Object.entries(reasons)) assert.match(READER, new RegExp(`\\b${name}: t\\('${key}'`, 'u'), name);
  for (const code of [...LANGUAGES, 'en'] as const) {
    const t = translator(code);
    const said = t('iadm.eName', { min: formatNumber(code, 2), max: formatNumber(code, 120) });
    assert.doesNotMatch(said, /\{/u, code);
    assert.ok(said.includes(formatNumber(code, 120)), code);
  }
  assert.ok(translator('fa')('iadm.eKeyName', { min: formatNumber('fa', 2), max: formatNumber('fa', 80) }).includes('۸۰'));
});
