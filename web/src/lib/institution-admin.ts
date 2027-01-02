/**
 * What an institution's administrator is answered with, as names: saving how
 * the institution looks, claiming a domain, creating a key and revoking one.
 *
 * `/api/institution` used to answer these four with an English sentence, and
 * the three cards printed it for every reader. Now it answers `{ ok: false,
 * code }` with that name's own status, and the page has a sentence for each
 * name in the reader's language: the same arrangement joining and leaving
 * have (`institution-outcome.ts`).
 *
 * **Four refusals are named here before the database is asked**, because the
 * database refuses them through a table constraint that carries no name: a
 * display name of the wrong length, a logo address that is not one, a domain
 * that is not a domain, and a key's name of the wrong length. Until now each
 * came back as "That did not work, and nothing changed." A fifth has no name
 * in the database either and cannot be known beforehand: a domain somebody
 * already claimed, which is a unique index refusing the row.
 *
 * Kept free of queries and of the catalogue, so the cards in the browser can
 * import it.
 */

export const ADMIN_OUTCOMES = [
  'not_signed_in',
  'not_an_admin',
  'closed',
  'name',
  'logo',
  'domain',
  'domain_taken',
  'key_name',
  'reason',
  'key_not_found',
  'already_revoked',
  'refused',
  'unconfirmed',
] as const;
export type AdminOutcome = (typeof ADMIN_OUTCOMES)[number];

export function adminStatusOf(reason: AdminOutcome): number {
  switch (reason) {
    case 'not_signed_in': return 401;
    case 'not_an_admin': return 403;
    case 'key_not_found': return 404;
    case 'closed':
    case 'domain_taken':
    case 'already_revoked': return 409;
    case 'name':
    case 'logo':
    case 'domain':
    case 'key_name':
    case 'reason': return 422;
    case 'refused': return 500;
    case 'unconfirmed': return 502;
  }
}

/** What the four functions raise on purpose, and the name for each. */
const RAISED: Readonly<Record<string, AdminOutcome>> = {
  'institution:not_signed_in': 'not_signed_in',
  'institution:not_an_admin': 'not_an_admin',
  'institution:branding_closed': 'closed',
  'institution:domains_closed': 'closed',
  'institution:api_closed': 'closed',
  'institution:domain_required': 'domain',
  'institution:reason_required': 'reason',
  'institution:key_not_found': 'key_not_found',
  'institution:already_revoked': 'already_revoked',
};

type DatabaseError = { code?: string | null; message?: string | null };

/**
 * The reason behind a database error from one of the four writes.
 *
 * A five-character SQLSTATE outside class 08 is the database's answer, and
 * whatever was being written was rolled back with it. Anything else is not
 * an answer, and the write may have happened.
 *
 * A unique violation on `institution_domains_live` is a domain that is
 * already claimed or verified, by this institution or another. The index is
 * named in the message; another unique violation (a key's prefix, one chance
 * in 2^48) is `refused`.
 */
export function adminReasonOf(error: DatabaseError): AdminOutcome {
  const state = error.code ?? '';
  if (!/^[0-9A-Z]{5}$/u.test(state) || state.startsWith('08')) return 'unconfirmed';
  const said = (error.message ?? '').trim();
  if (Object.hasOwn(RAISED, said)) return RAISED[said]!;
  if (state === '23505' && said.includes('institution_domains_live')) return 'domain_taken';
  return 'refused';
}

/**
 * What a card says about a reply that was not a success: a reason it knows,
 * arriving with that reason's own status, or `unconfirmed`.
 */
export function adminOutcomeOf(status: number, reason: unknown): AdminOutcome {
  const known = typeof reason === 'string' && (ADMIN_OUTCOMES as readonly string[]).includes(reason);
  if (!known || adminStatusOf(reason as AdminOutcome) !== status) return 'unconfirmed';
  return reason as AdminOutcome;
}

/** The English the route sends beside each reason, for a caller with no words of its own. */
export const ADMIN_ENGLISH: Record<AdminOutcome, string> = {
  not_signed_in: 'Sign in first.',
  not_an_admin: 'Only an administrator of this institution can do that. Nothing was changed.',
  closed: 'This part is switched off at the moment. Nothing was changed.',
  name: 'A display name has between 2 and 120 characters. Leave it empty to use the institution’s own name.',
  logo: 'That is not an address a logo can be read from. It begins with https:// and has no spaces.',
  domain: 'That is not a domain. Type what follows the @ of an email address, for example school.example.',
  domain_taken: 'That domain is already claimed, by this institution or by another. Nothing was changed.',
  key_name: 'Give the key a name of between 2 and 80 characters that you will recognise later.',
  reason: 'Write why. The reason is kept with the key.',
  key_not_found: 'That key could not be found.',
  already_revoked: 'That key was already revoked.',
  refused: 'That could not be done. Nothing was changed.',
  unconfirmed: 'We could not confirm that this was done. Open the page again to see.',
};

/** What `institution_branding.display_name` allows, counted as the database counts. */
export const DISPLAY_NAME_MIN = 2;
export const DISPLAY_NAME_MAX = 120;
/** What `institution_api_keys.name` allows. */
export const KEY_NAME_MIN = 2;
export const KEY_NAME_MAX = 80;
export const TAGLINE_MAX = 200;
export const LOGO_URL_MAX = 500;
export const REASON_MAX = 500;

/** Characters as PostgreSQL's `length()` counts them: code points, not UTF-16 units. */
function characters(value: string): number {
  return [...value].length;
}

/** A value with the blanks at its ends removed, or null when nothing is left. */
export function typed(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

/**
 * Whether a logo's address is one the database keeps and the page draws.
 *
 * The table's check is `^https://[^\s]+$` and 500 characters. The page then
 * draws the address only if it parses as a URL, so an address the table
 * accepts and the browser cannot parse (`https://%`) used to be saved, said
 * to be "Saved.", and never drawn. Both tests are made here.
 */
export function isLogoAddress(value: string): boolean {
  if (!/^https:\/\/\S+$/iu.test(value) || characters(value) > LOGO_URL_MAX) return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * What is wrong with what an administrator typed about how the institution
 * looks, or null. Empty is allowed for every field: it means "none".
 *
 * A line that is too long and a tone that is not one of the five are not
 * named: the form cannot send either, and the database refuses both.
 */
export function brandingFault(input: { displayName: string | null; logoUrl: string | null }): 'name' | 'logo' | null {
  if (input.displayName !== null) {
    const length = characters(input.displayName);
    if (length < DISPLAY_NAME_MIN || length > DISPLAY_NAME_MAX) return 'name';
  }
  if (input.logoUrl !== null && !isLogoAddress(input.logoUrl)) return 'logo';
  return null;
}

/**
 * The domain `claim_institution_domain()` would keep for what was typed, or
 * null when the table would refuse it.
 *
 * The same steps as the function: lower case, a leading `http://` or
 * `https://` removed, everything from the first `/` removed; then the
 * table's check (4 to 253 characters, labels of letters, digits and hyphens
 * joined by dots). Only A to Z are lowered, as the database's own collation
 * may lower nothing else, so a letter that merely looks like one is refused
 * here as it would be there.
 */
export function domainOf(value: unknown): string | null {
  const said = typed(value);
  if (said === null) return null;
  const lowered = said.replace(/[A-Z]/gu, (letter) => letter.toLowerCase());
  const domain = lowered.replace(/^https?:\/\//u, '').split('/')[0] ?? '';
  if (domain.length < 4 || domain.length > 253) return null;
  return /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/u.test(domain) ? domain : null;
}

/** Whether a key's name is of a length the table keeps. */
export function isKeyName(value: string): boolean {
  const length = characters(value);
  return length >= KEY_NAME_MIN && length <= KEY_NAME_MAX;
}

/** Whether this could be the id of a key: the database refuses anything else as a malformed uuid. */
export function isKeyId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
}
