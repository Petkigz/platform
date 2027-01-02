import type { SupabaseClient } from '@supabase/supabase-js';

export type NativeCertificate = {
  id: string;
  certificateNumber: string;
  status: 'issued' | 'revoked';
  issuedAt: string | null;
  courseTitle: string;
  courseVersionNumber: number;
  courseLanguage: string | null;
  learnerDisplayName: string;
  revocationReason: string | null;
};

export type NativeCertificateVerification = {
  valid: boolean;
  status: string;
  certificateNumber: string;
  courseTitle: string | null;
  learnerName: string | null;
  issuedOn: string | null;
  courseVersion: number | null;
  language: string | null;
  revokedReason: string | null;
};

export type NativeCertificateLookup =
  | { kind: 'invalid_number' }
  | { kind: 'unavailable' }
  | { kind: 'not_found'; certificateNumber: string }
  | { kind: 'found'; certificate: NativeCertificateVerification };

const CERTIFICATE_NUMBER_RE = /^AS-\d{4}-\d{8}$/u;
const MAX_INPUT = 200;
const DASHES = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/gu;
const SEPARATORS = /[^A-Z0-9]/gu;

/** Accept the printed number or a pasted URL without changing its identity. */
export function normaliseNativeCertificateNumber(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  let text = input.trim();
  if (!text || text.length > MAX_INPUT) return null;

  if (text.includes('/')) {
    text = text.split('#')[0]!.split('?')[0]!;
    const parts = text.split('/').filter((part) => part.length > 0);
    text = parts[parts.length - 1] ?? '';
  }

  text = text.replace(DASHES, '-').toUpperCase();
  if (CERTIFICATE_NUMBER_RE.test(text)) return text;
  const match = /^AS(\d{4})(\d{8})$/u.exec(text.replace(SEPARATORS, ''));
  return match ? `AS-${match[1]}-${match[2]}` : null;
}

function nullableString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

const CERTIFICATE_COLUMNS =
  'id, certificate_number, status, issued_at, course_title, course_version_number, course_language, learner_display_name, revocation_reason';

/** RLS decides which of the caller's own/family learner certificates are visible. */
export async function fetchNativeCertificates(client: SupabaseClient): Promise<NativeCertificate[]> {
  const { data, error } = await client
    .from('certificates')
    .select(CERTIFICATE_COLUMNS)
    .order('issued_at', { ascending: false });

  if (error || !Array.isArray(data)) throw new Error('Certificates could not be loaded.');
  const certificates: NativeCertificate[] = [];
  for (const item of data) {
    if (!isRecord(item)) continue;
    if (typeof item.id !== 'string' || typeof item.certificate_number !== 'string'
      || !CERTIFICATE_NUMBER_RE.test(item.certificate_number)) continue;
    if (item.status !== 'issued' && item.status !== 'revoked') continue;
    if (typeof item.course_title !== 'string' || typeof item.course_version_number !== 'number'
      || !Number.isSafeInteger(item.course_version_number) || item.course_version_number < 1
      || typeof item.learner_display_name !== 'string') continue;
    certificates.push({
      id: item.id,
      certificateNumber: item.certificate_number,
      status: item.status,
      issuedAt: nullableString(item.issued_at),
      courseTitle: item.course_title,
      courseVersionNumber: item.course_version_number,
      courseLanguage: nullableString(item.course_language),
      learnerDisplayName: item.learner_display_name,
      revocationReason: nullableString(item.revocation_reason),
    });
  }
  return certificates;
}

/** Public verification only asks about one normalized certificate number. */
export async function verifyNativeCertificate(
  client: SupabaseClient,
  input: unknown,
): Promise<NativeCertificateLookup> {
  const certificateNumber = normaliseNativeCertificateNumber(input);
  if (!certificateNumber) return { kind: 'invalid_number' };
  try {
    const { data, error } = await client.rpc('verify_certificate', {
      p_certificate_number: certificateNumber,
    });
    if (error) return { kind: 'unavailable' };
    const rows = Array.isArray(data) ? data : data === null ? [] : [data];
    if (rows.length === 0) return { kind: 'not_found', certificateNumber };
    const row = rows[0];
    if (!isRecord(row) || typeof row.status !== 'string' || typeof row.valid !== 'boolean') {
      return { kind: 'unavailable' };
    }
    const validCourseVersion = typeof row.course_version === 'number' && Number.isSafeInteger(row.course_version)
      ? row.course_version
      : null;
    return {
      kind: 'found',
      certificate: {
        valid: row.valid && row.status === 'issued',
        status: row.status,
        certificateNumber,
        courseTitle: nullableString(row.course_title),
        learnerName: nullableString(row.learner_name),
        issuedOn: nullableString(row.issued_on),
        courseVersion: validCourseVersion,
        language: nullableString(row.language),
        revokedReason: nullableString(row.revoked_reason),
      },
    };
  } catch {
    return { kind: 'unavailable' };
  }
}
