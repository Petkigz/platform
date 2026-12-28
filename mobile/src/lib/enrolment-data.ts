import type { SupabaseClient } from '@supabase/supabase-js';
import { one, type Embedded } from '@ayahspring/learning-core/embed';

export type NativeOffering =
  | { kind: 'free' }
  | { kind: 'entitled' }
  | { kind: 'paid'; amountMinor: string; currencyCode: string }
  | { kind: 'not_sold_here'; reason: string }
  | { kind: 'unavailable' };

export type FreeEnrolOutcome =
  | { ok: true; enrolmentId: string; alreadyEnrolled: boolean }
  | { ok: false; code: 'no_learner_profile' | 'guardian_verification_required' | 'not_available' };

const ZERO_DECIMAL = new Set([
  'BIF', 'CLP', 'DJF', 'GNF', 'ISK', 'JPY', 'KMF', 'KRW', 'PYG', 'RWF',
  'UGX', 'UYI', 'VND', 'VUV', 'XAF', 'XOF', 'XPF',
]);
const THREE_DECIMAL = new Set(['BHD', 'IQD', 'JOD', 'KWD', 'LYD', 'OMR', 'TND']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Read the public price answer without ever treating malformed data as free. */
export function offeringFromAnswer(value: unknown): NativeOffering {
  if (!isRecord(value)) return { kind: 'unavailable' };

  if (value.reason === 'course_not_available') return { kind: 'unavailable' };
  if (value.reason === 'no_price' && value.hasLivePrice === false) return { kind: 'free' };

  if (
    value.resolved === true &&
    value.hasLivePrice === true &&
    typeof value.priceId === 'string' &&
    typeof value.amountMinor === 'string' &&
    /^\d+$/u.test(value.amountMinor) &&
    typeof value.currencyCode === 'string' &&
    /^[A-Z]{3}$/u.test(value.currencyCode)
  ) {
    return {
      kind: 'paid',
      amountMinor: value.amountMinor,
      currencyCode: value.currencyCode,
    };
  }

  if (value.hasLivePrice === true) {
    return {
      kind: 'not_sold_here',
      reason: typeof value.reason === 'string' ? value.reason : 'unresolved_price',
    };
  }

  return { kind: 'unavailable' };
}

/** Format a database minor-unit string without floating-point arithmetic. */
export function formatNativePrice(amountMinor: string, currencyCode: string): string {
  if (!/^[A-Z]{3}$/u.test(currencyCode) || !/^-?\d+$/u.test(amountMinor)) {
    return `${currencyCode} ${amountMinor}`;
  }

  const divisor = ZERO_DECIMAL.has(currencyCode) ? 1n : THREE_DECIMAL.has(currencyCode) ? 1000n : 100n;
  const digits = divisor === 1n ? 0 : String(divisor).length - 1;
  const amount = BigInt(amountMinor);
  const negative = amount < 0n;
  const absolute = negative ? -amount : amount;
  const whole = absolute / divisor;
  const fraction = absolute % divisor;
  const decimal = digits > 0 ? `.${fraction.toString().padStart(digits, '0')}` : '';
  return `${negative ? '-' : ''}${currencyCode} ${whole}${decimal}`;
}

export type EnrollableLearner = {
  id: string;
  name: string;
  isSelf: boolean;
  ageBand: string | null;
};

/** Learners returned here are narrowed by the same RLS that guards enrolment. */
export async function fetchEnrollableLearners(
  client: SupabaseClient,
  userId: string,
): Promise<EnrollableLearner[]> {
  const out: EnrollableLearner[] = [];
  const { data: own, error: ownError } = await client
    .from('learner_profiles')
    .select('id, display_name')
    .eq('linked_user_id', userId)
    .eq('status', 'active')
    .is('deleted_at', null)
    .maybeSingle();

  if (ownError) throw new Error('Learner profiles could not be loaded.');
  const ownRow = own as { id: string; display_name: string } | null;
  if (ownRow) {
    out.push({ id: ownRow.id, name: ownRow.display_name, isSelf: true, ageBand: null });
  }

  const { data: memberships, error: membershipError } = await client
    .from('family_memberships')
    .select('families ( learner_profiles ( id, display_name, age_band, learner_type, linked_user_id, status, deleted_at ) )')
    .eq('user_id', userId)
    .eq('status', 'active');

  if (membershipError) throw new Error('Family learners could not be loaded.');

  type Child = {
    id: string;
    display_name: string;
    age_band: string | null;
    learner_type: string;
    linked_user_id: string | null;
    status: string;
    deleted_at: string | null;
  };
  const children = ((memberships ?? []) as {
    families: Embedded<{ learner_profiles: Child[] | null }>;
  }[])
    .flatMap((membership) => one(membership.families)?.learner_profiles ?? [])
    .filter((row) => row.learner_type === 'child' && !row.linked_user_id && row.status === 'active' && row.deleted_at === null);

  for (const child of children) {
    if (out.some((learner) => learner.id === child.id)) continue;
    out.push({
      id: child.id,
      name: child.display_name,
      isSelf: false,
      ageBand: child.age_band,
    });
  }

  return out;
}

export async function claimOwnLearnerProfile(client: SupabaseClient): Promise<string | null> {
  const { data, error } = await client.rpc('claim_own_learner_profile');
  if (error || !isRecord(data) || typeof data.learnerProfileId !== 'string') return null;
  return data.learnerProfileId;
}

export async function findExistingEnrolment(
  client: SupabaseClient,
  args: { courseId: string; learnerProfileId: string },
): Promise<string | null> {
  const { data, error } = await client
    .from('course_enrolments')
    .select('id')
    .eq('course_id', args.courseId)
    .eq('learner_profile_id', args.learnerProfileId)
    .in('status', ['active', 'completed'])
    .is('deleted_at', null)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error('Course access could not be checked.');
  return (data as { id: string } | null)?.id ?? null;
}

export async function resolveNativeOffering(
  client: SupabaseClient,
  args: { courseId: string; versionId: string; learnerProfileId: string | null },
): Promise<NativeOffering> {
  if (args.learnerProfileId) {
    const { data, error } = await client.rpc('can_access_course_version', {
      p_learner_id: args.learnerProfileId,
      p_version_id: args.versionId,
    });
    if (error) throw new Error('Course access could not be checked.');
    if (data === true) return { kind: 'entitled' };
  }

  const { data, error } = await client.rpc('course_price_for_me', {
    p_course_id: args.courseId,
    p_country: null,
  });
  if (error) throw new Error('Course availability could not be checked.');
  return offeringFromAnswer(data);
}

/**
 * Attempt a free self-enrolment. The database remains the authority: the
 * insert trigger and RLS reject sold courses, missing consent, stale versions,
 * and callers without access to the learner profile.
 */
export async function enrolLearnerInFreeCourse(
  client: SupabaseClient,
  args: { courseId: string; versionId: string; learnerProfileId: string | null },
): Promise<FreeEnrolOutcome> {
  if (!args.learnerProfileId) return { ok: false, code: 'no_learner_profile' };

  const existing = await findExistingEnrolment(client, {
    courseId: args.courseId,
    learnerProfileId: args.learnerProfileId,
  });
  if (existing) return { ok: true, enrolmentId: existing, alreadyEnrolled: true };

  const { data, error } = await client
    .from('course_enrolments')
    .insert({
      learner_profile_id: args.learnerProfileId,
      course_id: args.courseId,
      course_version_id: args.versionId,
      source: 'free',
      status: 'active',
    })
    .select('id')
    .single();

  if (error) {
    if (/verified guardian consent is required/i.test(error.message)) {
      return { ok: false, code: 'guardian_verification_required' };
    }

    // A concurrent tap or request may have created the row after the preflight.
    if (error.code === '23505') {
      const concurrent = await findExistingEnrolment(client, {
        courseId: args.courseId,
        learnerProfileId: args.learnerProfileId,
      }).catch(() => null);
      if (concurrent) return { ok: true, enrolmentId: concurrent, alreadyEnrolled: true };
    }

    return { ok: false, code: 'not_available' };
  }

  const enrolmentId = (data as { id: string } | null)?.id;
  return enrolmentId
    ? { ok: true, enrolmentId, alreadyEnrolled: false }
    : { ok: false, code: 'not_available' };
}
