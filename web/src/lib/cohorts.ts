import type { SupabaseClient } from '@supabase/supabase-js';

export type CohortStatus = 'draft' | 'open' | 'closed' | 'cancelled';

export type CourseCohort = {
  id: string;
  courseId: string;
  courseVersionId: string;
  title: string;
  description: string | null;
  startsAt: string;
  endsAt: string | null;
  capacity: number | null;
  status: CohortStatus;
  /** When this class stops accepting joiners. Defaults to `startsAt`. */
  joinClosesAt: string;
};

export type JoinableCohort = CourseCohort & {
  versionNumber: number | null;
  eligibleLearnerIds: string[];
  joinedLearnerIds: string[];
  /** How full the class is, as far as a joiner is allowed to know. */
  places: CohortPlaces;
};

/**
 * How full a class is.
 *
 * A joiner may know that a class has three of twelve places taken and may not
 * know who took them: `cohort_members_read` is deliberately narrower than
 * `cohorts_read`, so a learner sees their own membership and their family's and
 * never a class list of other people's children. The count therefore comes from
 * `cohort_places()`, which is SECURITY DEFINER and returns integers only.
 *
 * `null` means "could not be read", which is not the same as zero. Nothing treats
 * an unknown count as full: refusing a joiner because a number was unavailable
 * would be worse than letting them try.
 */
export type CohortPlaces = {
  activeMembers: number | null;
  /** Null when the class has no capacity, or when the count is unknown. */
  placesLeft: number | null;
  /** True only when a capacity is known and no place is left. */
  full: boolean;
};

export type CohortMemberCounts = Record<string, { active: number; left: number }>;

export type CohortWriteResult =
  | { ok: true; id: string | null }
  | { ok: false; status: number; message: string };

/**
 * What a learner or a guardian is told when joining or leaving a class is
 * refused.
 *
 * This file no longer writes for a teacher. Until 2026-11-30 it also made a
 * class, moved it, moved its registration date and changed its size, and
 * passed the database's English on to the teacher's page; those four are in
 * `class-edit-store.ts` now, behind `/api/teach/classes`, and are answered by
 * name. The sentences below that only a teacher's change could raise are left
 * in place: they cost nothing, and a sentence that arrives here unnamed is
 * passed through, so removing a line could only make an answer worse.
 */
export function mapCohortError(error: { message: string; code?: string }): { status: number; message: string } {
  const m = error.message;
  if (/not enabled/i.test(m)) return { status: 409, message: 'Cohorts are paused right now.' };
  if (/only the course author|responsible for|insufficient privilege|row-level security/i.test(m))
    return { status: 403, message: 'You do not have permission to do that.' };
  if (/not found|no_data_found|does not exist/i.test(m) || error.code === 'P0002')
    return { status: 404, message: 'That cohort could not be found.' };
  if (/full/i.test(m)) return { status: 409, message: 'This cohort is full.' };
  if (/capacity must be at least one/i.test(m))
    return { status: 400, message: 'A class must have room for at least one learner.' };
  // The teacher tried to make the class smaller than it already is. The database
  // names the count, which is the part that makes the refusal actionable, so the
  // sentence is passed through rather than replaced with a generic one.
  if (/already has .* learner/i.test(m)) return { status: 409, message: m };
  if (/already in the cohort/i.test(m)) return { status: 409, message: 'This learner is already in the cohort.' };
  if (/only the teacher who opened/i.test(m))
    return { status: 403, message: 'Only the teacher who opened this class can change it.' };
  // The window shut. Say so, and say when: "not open" would read as the whole
  // class being closed, which is a different thing to a learner.
  if (/stopped accepting joiners/i.test(m)) return { status: 409, message: m };
  if (/must close later than now|cannot close after the cohort ends|choose when the cohort stops/i.test(m))
    return { status: 400, message: m };
  if (/not open|already ended|cannot move|start already|ends after|not accepting joiners/i.test(m))
    return { status: 409, message: m };
  return { status: 400, message: m };
}

async function rpcWrite(
  client: SupabaseClient,
  fn: string,
  args: Record<string, unknown>,
): Promise<CohortWriteResult> {
  const { data, error } = await client.rpc(fn, args);
  if (error) return { ok: false, ...mapCohortError(error) };
  return { ok: true, id: data === null || data === undefined ? null : String(data) };
}

/** Whether the class is still taking joiners. The database decides; this is for the button. */
export function cohortJoinWindowOpen(
  cohort: Pick<CourseCohort, 'status' | 'joinClosesAt'>,
  now: Date = new Date(),
): boolean {
  if (cohort.status !== 'open') return false;
  const closes = new Date(cohort.joinClosesAt);
  if (!Number.isFinite(closes.getTime())) return false;
  return now.getTime() <= closes.getTime();
}

export async function joinCohort(
  client: SupabaseClient,
  cohortId: string,
  learnerProfileId: string,
): Promise<CohortWriteResult> {
  return rpcWrite(client, 'join_cohort', {
    p_cohort_id: cohortId,
    p_learner_profile_id: learnerProfileId,
  });
}

export async function leaveCohort(
  client: SupabaseClient,
  cohortId: string,
  learnerProfileId: string,
): Promise<CohortWriteResult> {
  return rpcWrite(client, 'leave_cohort', {
    p_cohort_id: cohortId,
    p_learner_profile_id: learnerProfileId,
  });
}

const COHORT_COLUMNS = 'id,course_id,course_version_id,title,description,starts_at,ends_at,capacity,status,join_closes_at';

function mapCohort(row: {
  id: string; course_id: string; course_version_id: string; title: string; description: string | null;
  starts_at: string; ends_at: string | null; capacity: number | null; status: CohortStatus;
  join_closes_at: string;
}): CourseCohort {
  return {
    id: String(row.id), courseId: String(row.course_id), courseVersionId: String(row.course_version_id),
    title: String(row.title), description: row.description, startsAt: String(row.starts_at),
    endsAt: row.ends_at, capacity: row.capacity === null ? null : Number(row.capacity), status: row.status,
    joinClosesAt: String(row.join_closes_at),
  };
}

export async function fetchCourseCohorts(
  client: SupabaseClient,
  args: { courseId: string; openOnly?: boolean },
): Promise<CourseCohort[]> {
  let query = client.from('cohorts').select(COHORT_COLUMNS)
    .eq('course_id', args.courseId).is('deleted_at', null)
    .order('starts_at', { ascending: true });
  if (args.openOnly) query = query.eq('status', 'open');
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as Parameters<typeof mapCohort>[0][]).map(mapCohort);
}

export async function fetchCohortMemberCounts(
  client: SupabaseClient,
  cohortIds: string[],
): Promise<CohortMemberCounts> {
  if (cohortIds.length === 0) return {};
  const { data, error } = await client.from('cohort_members')
    .select('cohort_id,status')
    .in('cohort_id', cohortIds);
  if (error) throw new Error(error.message);
  const result: CohortMemberCounts = {};
  for (const id of cohortIds) result[id] = { active: 0, left: 0 };
  for (const row of (data ?? []) as unknown as { cohort_id: string; status: string }[]) {
    if (!result[row.cohort_id]) continue;
    if (row.status === 'active') result[row.cohort_id]!.active++;
    else if (row.status === 'left') result[row.cohort_id]!.left++;
  }
  return result;
}

/** Places left, from a capacity and a count that may be either unknown or stale. */
export function summarisePlaces(
  capacity: number | null,
  activeMembers: number | null,
): CohortPlaces {
  if (activeMembers === null) return { activeMembers: null, placesLeft: null, full: false };
  if (capacity === null) return { activeMembers, placesLeft: null, full: false };
  // `set_cohort_capacity()` refuses a limit below the learners already in the
  // class, so this cannot happen through a writer. Clamped anyway: a negative
  // number of places would render as "−2 of 12 places taken" on a page a learner
  // reads, and being wrong here costs one `Math.max`.
  const placesLeft = Math.max(0, capacity - activeMembers);
  return { activeMembers, placesLeft, full: placesLeft === 0 };
}

/**
 * Active members per cohort, in one call.
 *
 * A cohort the caller may not read is absent from the result rather than zero,
 * which is why this is not `fetchCohortMemberCounts()`: that one counts rows the
 * caller can read, and it is used on the teacher's own cohort page, where the
 * roster is visible anyway and "left" members are counted too.
 */
export async function fetchCohortPlaces(
  client: SupabaseClient,
  cohortIds: string[],
): Promise<Record<string, number>> {
  if (cohortIds.length === 0) return {};
  const { data, error } = await client.rpc('cohort_places', { p_cohort_ids: cohortIds });
  if (error) throw new Error(error.message);
  const places: Record<string, number> = {};
  for (const row of (data ?? []) as unknown as { cohort_id: string; active_members: number }[]) {
    places[String(row.cohort_id)] = Number(row.active_members);
  }
  return places;
}

export async function fetchJoinableCohorts(
  client: SupabaseClient,
  args: { courseId: string; learners: { id: string }[] },
): Promise<JoinableCohort[]> {
  const cohorts = await fetchCourseCohorts(client, { courseId: args.courseId, openOnly: true });
  if (cohorts.length === 0) return [];
  const cohortIds = cohorts.map((c) => c.id);
  const learnerIds = args.learners.map((l) => l.id);
  const versionIds = [...new Set(cohorts.map((c) => c.courseVersionId))];
  const [versionsResult, enrolmentsResult, membershipsResult] = await Promise.all([
    client.from('course_versions').select('id,version_number').in('id', versionIds),
    learnerIds.length === 0
      ? Promise.resolve({ data: [], error: null })
      : client.from('course_enrolments')
          .select('learner_profile_id,course_version_id,status')
          .eq('course_id', args.courseId)
          .in('learner_profile_id', learnerIds)
          .in('status', ['active', 'completed'])
          .is('deleted_at', null),
    learnerIds.length === 0
      ? Promise.resolve({ data: [], error: null })
      : client.from('cohort_members')
          .select('cohort_id,learner_profile_id')
          .in('cohort_id', cohortIds)
          .in('learner_profile_id', learnerIds)
          .eq('status', 'active'),
  ]);
  if (versionsResult.error) throw new Error(versionsResult.error.message);
  if (enrolmentsResult.error) throw new Error(enrolmentsResult.error.message);
  if (membershipsResult.error) throw new Error(membershipsResult.error.message);

  const versionNumbers = new Map(
    ((versionsResult.data ?? []) as unknown as { id: string; version_number: number }[])
      .map((v) => [v.id, Number(v.version_number)]),
  );
  const enrolled = new Set(
    ((enrolmentsResult.data ?? []) as unknown as { learner_profile_id: string; course_version_id: string }[])
      .map((e) => `${e.learner_profile_id}:${e.course_version_id}`),
  );
  const joinedByCohort = new Map<string, string[]>();
  for (const row of (membershipsResult.data ?? []) as unknown as { cohort_id: string; learner_profile_id: string }[]) {
    const list = joinedByCohort.get(row.cohort_id) ?? [];
    list.push(row.learner_profile_id);
    joinedByCohort.set(row.cohort_id, list);
  }

  // One call for every cohort on the page rather than one per cohort, because a
  // course can have several open classes and this is a round trip.
  const places = await fetchCohortPlaces(client, cohortIds);

  return cohorts.map((c) => ({
    ...c,
    versionNumber: versionNumbers.get(c.courseVersionId) ?? null,
    eligibleLearnerIds: learnerIds.filter((id) => enrolled.has(`${id}:${c.courseVersionId}`)),
    joinedLearnerIds: joinedByCohort.get(c.id) ?? [],
    places: summarisePlaces(
      c.capacity,
      Object.hasOwn(places, c.id) ? (places[c.id] ?? null) : null,
    ),
  }));
}
