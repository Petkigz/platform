import type { SupabaseClient } from '@supabase/supabase-js';

import { one, type Embedded } from '@ayahspring/learning-core/embed';

export const NATIVE_CHILD_AGE_BANDS = ['5-7', '8-10', '11-13', '14-17'] as const;
export type NativeChildAgeBand = (typeof NATIVE_CHILD_AGE_BANDS)[number];
export const NATIVE_FAMILY_NAME_MAX = 120;
export const NATIVE_CHILD_NAME_MAX = 60;

export type NativeChildProfile = {
  id: string;
  displayName: string;
  ageBand: NativeChildAgeBand | null;
  status: 'active' | 'archived';
};

export type NativeChildCourse = {
  enrolmentId: string;
  title: string;
  status: 'active' | 'completed' | 'withdrawn' | 'suspended' | 'expired' | 'unknown';
  lessonsDone: number | null;
  lessonsTotal: number | null;
  percentComplete: number | null;
};

export type NativeFamily = {
  id: string;
  name: string | null;
  membershipType: 'owner' | 'guardian' | 'billing_manager' | 'other';
  children: NativeChildProfile[];
};

export type NativeOwnLearner = {
  id: string;
  displayName: string;
  familyId: string | null;
  learnerType: 'adult' | 'child';
};

export type NativeAdultFamilyError =
  | 'signed_out'
  | 'not_member'
  | 'no_family'
  | 'other_family'
  | 'seat_held'
  | 'not_here'
  | 'refused'
  | 'unconfirmed';

export type NativeAdultFamilyJoinResult =
  | { ok: true; learner: NativeOwnLearner; created: boolean; joined: boolean }
  | { ok: false; code: NativeAdultFamilyError };

export type NativeAdultFamilyLeaveResult =
  | { ok: true; learnerProfileId: string }
  | { ok: false; code: NativeAdultFamilyError };

export type NativeAdultDeclaration = {
  required: boolean;
  declared: boolean;
  withdrawn: boolean;
  statementVersion: number;
  statement: string;
  declaredAt: string | null;
  withdrawnAt: string | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

function nullableString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function ageBand(value: unknown): NativeChildAgeBand | null {
  return typeof value === 'string' && (NATIVE_CHILD_AGE_BANDS as readonly string[]).includes(value)
    ? value as NativeChildAgeBand
    : null;
}

export function parseNativeAdultDeclaration(value: unknown): NativeAdultDeclaration | null {
  if (!isRecord(value) || typeof value.required !== 'boolean'
    || typeof value.declared !== 'boolean' || typeof value.withdrawn !== 'boolean') return null;
  const version = typeof value.statementVersion === 'number' ? value.statementVersion : null;
  if (version === null || !Number.isSafeInteger(version) || version < 1) return null;
  const statement = typeof value.statement === 'string' ? value.statement : '';
  if (value.required && statement.trim().length === 0) return null;
  return {
    required: value.required,
    declared: value.declared,
    withdrawn: value.withdrawn,
    statementVersion: version,
    statement,
    declaredAt: nullableString(value.declaredAt),
    withdrawnAt: nullableString(value.withdrawnAt),
  };
}

/** Family and child rows are read through the caller's RLS-bound session. */
export async function fetchNativeFamilyOverview(
  client: SupabaseClient,
  userId: string,
): Promise<{ families: NativeFamily[]; declaration: NativeAdultDeclaration | null }> {
  const [familyReply, childReply, membershipReply, declarationReply] = await Promise.all([
    client.from('families').select('id, name').order('created_at', { ascending: true }),
    client.from('learner_profiles')
      .select('id, family_id, display_name, learner_type, age_band, status, deleted_at')
      .eq('learner_type', 'child')
      .is('deleted_at', null)
      .order('display_name', { ascending: true }),
    client.from('family_memberships')
      .select('family_id, membership_type, status')
      .eq('user_id', userId)
      .eq('status', 'active'),
    Promise.resolve().then(() => client.rpc('my_adult_declaration')).catch(() => null),
  ]);

  if (familyReply.error || !Array.isArray(familyReply.data)
    || childReply.error || !Array.isArray(childReply.data)
    || membershipReply.error || !Array.isArray(membershipReply.data)) {
    throw new Error('Family information could not be loaded.');
  }

  const memberTypes = new Map<string, NativeFamily['membershipType']>();
  for (const item of membershipReply.data) {
    if (!isRecord(item) || typeof item.family_id !== 'string') continue;
    const type = item.membership_type;
    memberTypes.set(item.family_id,
      type === 'owner' || type === 'guardian' || type === 'billing_manager' ? type : 'other');
  }

  const childrenByFamily = new Map<string, NativeChildProfile[]>();
  for (const item of childReply.data) {
    if (!isRecord(item) || typeof item.id !== 'string' || typeof item.family_id !== 'string'
      || item.learner_type !== 'child' || item.deleted_at !== null) continue;
    if (typeof item.display_name !== 'string'
      || (item.status !== 'active' && item.status !== 'archived')) continue;
    const children = childrenByFamily.get(item.family_id) ?? [];
    children.push({
      id: item.id,
      displayName: item.display_name,
      ageBand: ageBand(item.age_band),
      status: item.status,
    });
    childrenByFamily.set(item.family_id, children);
  }

  const families: NativeFamily[] = [];
  for (const item of familyReply.data) {
    if (!isRecord(item) || typeof item.id !== 'string') continue;
    families.push({
      id: item.id,
      name: nullableString(item.name),
      membershipType: memberTypes.get(item.id) ?? 'other',
      children: childrenByFamily.get(item.id) ?? [],
    });
  }

  return {
    families,
    declaration: declarationReply === null || declarationReply.error
      ? null
      : parseNativeAdultDeclaration(declarationReply.data),
  };
}

/** Reads only the signed-in account's linked learner profile under RLS. */
export async function fetchNativeOwnLearner(
  client: SupabaseClient,
  userId: string,
): Promise<NativeOwnLearner | null> {
  if (!UUID.test(userId)) throw new Error('Your learning profile could not be loaded.');
  const { data, error } = await client
    .from('learner_profiles')
    .select('id, display_name, family_id, learner_type')
    .eq('linked_user_id', userId)
    .is('deleted_at', null)
    .maybeSingle();
  if (error) throw new Error('Your learning profile could not be loaded.');
  if (data === null) return null;
  if (!isRecord(data) || typeof data.id !== 'string' || !UUID.test(data.id)
    || typeof data.display_name !== 'string'
    || (data.learner_type !== 'adult' && data.learner_type !== 'child')
    || (data.family_id !== null && (typeof data.family_id !== 'string' || !UUID.test(data.family_id)))) {
    throw new Error('Your learning profile could not be loaded.');
  }
  return {
    id: data.id,
    displayName: data.display_name,
    familyId: data.family_id,
    learnerType: data.learner_type,
  };
}

const NATIVE_CHILD_COURSE_STATUSES = [
  'active',
  'completed',
  'withdrawn',
  'suspended',
  'expired',
] as const;

function childCourseStatus(value: unknown): NativeChildCourse['status'] | null {
  if (typeof value !== 'string') return null;
  return (NATIVE_CHILD_COURSE_STATUSES as readonly string[]).includes(value)
    ? value as NativeChildCourse['status']
    : 'unknown';
}

function safeInteger(value: unknown): number | null {
  const parsed = typeof value === 'number'
    ? value
    : typeof value === 'string' && value.trim() !== ''
      ? Number(value)
      : Number.NaN;
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
}

function courseProgress(value: unknown): Pick<NativeChildCourse, 'lessonsDone' | 'lessonsTotal' | 'percentComplete'> | null {
  if (!isRecord(value)) return null;
  const lessonsDone = safeInteger(value.lessons_done);
  const lessonsTotal = safeInteger(value.lessons_total);
  const percent = typeof value.percent_complete === 'number'
    ? value.percent_complete
    : typeof value.percent_complete === 'string' && value.percent_complete.trim() !== ''
      ? Number(value.percent_complete)
      : Number.NaN;
  if (lessonsDone === null || lessonsTotal === null || lessonsDone > lessonsTotal
    || !Number.isFinite(percent) || percent < 0 || percent > 100) return null;
  return { lessonsDone, lessonsTotal, percentComplete: percent };
}

/** Read a child learner's caller-visible enrolments and server-calculated progress. */
export async function fetchNativeChildCourses(
  client: SupabaseClient,
  childLearnerId: string,
): Promise<NativeChildCourse[]> {
  if (!UUID.test(childLearnerId)) throw new Error('Child learning information could not be loaded.');

  const { data, error } = await client
    .from('course_enrolments')
    .select('id, status, courses ( title, slug )')
    .eq('learner_profile_id', childLearnerId)
    .is('deleted_at', null)
    .order('enrolled_at', { ascending: false });
  if (error || !Array.isArray(data)) throw new Error('Child learning information could not be loaded.');

  const rows = data.map((item) => {
    if (!isRecord(item) || typeof item.id !== 'string' || !UUID.test(item.id)) {
      throw new Error('Child learning information could not be loaded.');
    }
    const status = childCourseStatus(item.status);
    if (!status) throw new Error('Child learning information could not be loaded.');
    const relation = one(item.courses as Embedded<unknown>);
    const course = isRecord(relation) ? relation : null;
    return {
      enrolmentId: item.id,
      title: typeof course?.title === 'string' && course.title.trim() ? course.title : 'Untitled course',
      status,
    };
  });

  return Promise.all(rows.map(async (row) => {
    const { data: summary, error: progressError } = await client.rpc('enrolment_progress_summary', {
      p_enrolment_id: row.enrolmentId,
    });
    if (progressError) throw new Error('Child learning information could not be loaded.');
    const summaryRow = Array.isArray(summary) ? summary[0] : summary;
    const progress = courseProgress(summaryRow);
    return {
      ...row,
      lessonsDone: progress?.lessonsDone ?? null,
      lessonsTotal: progress?.lessonsTotal ?? null,
      percentComplete: progress?.percentComplete ?? null,
    };
  }));
}

function adultFamilyErrorOf(action: 'join' | 'leave', error: { code?: unknown; message?: unknown }): NativeAdultFamilyError {
  const code = typeof error.code === 'string' ? error.code : '';
  if (!/^[0-9A-Z]{5}$/u.test(code) || code.startsWith('08')) return 'unconfirmed';
  const message = typeof error.message === 'string' ? error.message : '';
  if (/sign in/iu.test(message)) return 'signed_out';
  if (action === 'join') {
    if (/not a member of this family|a family you are a member of/iu.test(message)) return 'not_member';
    if (/family .* not found/iu.test(message)) return 'no_family';
    if (/already belongs to another family/iu.test(message)) return 'other_family';
    return 'refused';
  }
  if (/seat on (?:the|a) family plan/iu.test(message)) return 'seat_held';
  if (/does not learn inside that family/iu.test(message)) return 'not_here';
  return 'refused';
}

export async function joinNativeFamilyAsAdult(
  client: SupabaseClient,
  familyId: string,
): Promise<NativeAdultFamilyJoinResult> {
  if (!UUID.test(familyId)) return { ok: false, code: 'no_family' };
  try {
    const { data, error } = await client.rpc('claim_family_adult_learner', { p_family_id: familyId });
    if (error) return { ok: false, code: adultFamilyErrorOf('join', error) };
    const row = Array.isArray(data) ? data[0] : data;
    if (!isRecord(row) || typeof row.learnerProfileId !== 'string' || !UUID.test(row.learnerProfileId)
      || typeof row.created !== 'boolean' || typeof row.joined !== 'boolean'
      || (row.created && row.joined)) {
      return { ok: false, code: 'unconfirmed' };
    }
    return {
      ok: true,
      learner: {
        id: row.learnerProfileId,
        displayName: typeof row.displayName === 'string' ? row.displayName : 'My learning',
        familyId,
        learnerType: 'adult',
      },
      created: row.created === true,
      joined: row.joined === true,
    };
  } catch {
    return { ok: false, code: 'unconfirmed' };
  }
}

export async function leaveNativeFamilyAsAdult(
  client: SupabaseClient,
  familyId: string,
): Promise<NativeAdultFamilyLeaveResult> {
  if (!UUID.test(familyId)) return { ok: false, code: 'no_family' };
  try {
    const { data, error } = await client.rpc('release_family_adult_learner', { p_family_id: familyId });
    if (error) return { ok: false, code: adultFamilyErrorOf('leave', error) };
    if (!isRecord(data) || data.released !== true
      || typeof data.learnerProfileId !== 'string' || !UUID.test(data.learnerProfileId)) {
      return { ok: false, code: 'unconfirmed' };
    }
    return { ok: true, learnerProfileId: data.learnerProfileId };
  } catch {
    return { ok: false, code: 'unconfirmed' };
  }
}

export async function createNativeFamily(client: SupabaseClient, name: string): Promise<string | null> {
  const trimmed = name.trim();
  if (trimmed.length > NATIVE_FAMILY_NAME_MAX) return null;
  try {
    const { data, error } = await client.rpc('create_family', { p_name: trimmed || null });
    return !error && typeof data === 'string' && UUID.test(data) ? data : null;
  } catch {
    return null;
  }
}

export async function addNativeChild(
  client: SupabaseClient,
  args: { familyId: string; displayName: string; ageBand: NativeChildAgeBand },
): Promise<string | null> {
  const displayName = args.displayName.trim();
  if (!UUID.test(args.familyId) || !displayName || displayName.length > NATIVE_CHILD_NAME_MAX
    || !(NATIVE_CHILD_AGE_BANDS as readonly string[]).includes(args.ageBand)) return null;
  try {
    const { data, error } = await client.rpc('add_child_to_family', {
      p_family_id: args.familyId,
      p_display_name: displayName,
      p_age_band: args.ageBand,
    });
    return !error && typeof data === 'string' && UUID.test(data) ? data : null;
  } catch {
    return null;
  }
}

export async function declareNativeAdult(
  client: SupabaseClient,
  version: number,
): Promise<NativeAdultDeclaration | null> {
  if (!Number.isSafeInteger(version) || version < 1) return null;
  try {
    const { data, error } = await client.rpc('declare_adult', { p_version: version });
    return error ? null : parseNativeAdultDeclaration(data);
  } catch {
    return null;
  }
}

export async function withdrawNativeAdultDeclaration(
  client: SupabaseClient,
): Promise<NativeAdultDeclaration | null> {
  try {
    const { data, error } = await client.rpc('withdraw_adult_declaration');
    return error ? null : parseNativeAdultDeclaration(data);
  } catch {
    return null;
  }
}
