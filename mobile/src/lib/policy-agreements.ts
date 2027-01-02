export const NATIVE_SIGNUP_AGREEMENT_KEY = 'ayahspring.signup-agreement.v1';

export type SignupAgreementDocument = { slug: string; version: number };
export type PendingSignupAgreement = { userId: string | null; acceptedAt: number; documents: SignupAgreementDocument[] };

const REQUIRED = new Set(['terms', 'privacy']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

export function parsePendingSignupAgreement(raw: string | null | undefined): PendingSignupAgreement | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!record(parsed) || parsed.version !== 1 || !Array.isArray(parsed.documents)) return null;
    const documents: SignupAgreementDocument[] = [];
    for (const item of parsed.documents) {
      if (!record(item) || typeof item.slug !== 'string' || !REQUIRED.has(item.slug)) return null;
      if (typeof item.version !== 'number' || !Number.isSafeInteger(item.version) || item.version < 1) return null;
      documents.push({ slug: item.slug, version: item.version });
    }
    if (documents.length !== REQUIRED.size || new Set(documents.map((item) => item.slug)).size !== REQUIRED.size) return null;
    if (parsed.userId !== null && (typeof parsed.userId !== 'string' || !UUID.test(parsed.userId))) return null;
    if (typeof parsed.acceptedAt !== 'number' || !Number.isSafeInteger(parsed.acceptedAt) || parsed.acceptedAt < 0) return null;
    return { userId: parsed.userId, acceptedAt: parsed.acceptedAt, documents };
  } catch {
    return null;
  }
}

export function serializePendingSignupAgreement(value: PendingSignupAgreement): string {
  return JSON.stringify({ version: 1, userId: value.userId, acceptedAt: value.acceptedAt, documents: value.documents });
}

export function requiredSignupAgreementsFrom(value: unknown): SignupAgreementDocument[] | null {
  if (!Array.isArray(value)) return null;
  const found = new Map<string, number>();
  for (const row of value) {
    if (!record(row) || typeof row.slug !== 'string') continue;
    const version = typeof row.versionNumber === 'number' ? row.versionNumber : row.version;
    if (REQUIRED.has(row.slug) && typeof version === 'number' && Number.isSafeInteger(version) && version > 0) {
      found.set(row.slug, version);
    }
  }
  if (found.size !== REQUIRED.size) return null;
  return ['terms', 'privacy'].map((slug) => ({ slug, version: found.get(slug)! }));
}
