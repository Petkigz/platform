import type { SupabaseClient } from '@supabase/supabase-js';

import {
  CLASS_MOVE_NOTE,
  checkClassMove,
  checkClassSize,
  checkClassWindow,
  checkNewClass,
  classEditRefusalOf,
  type ClassEditFailure,
  type ClassEditOutcome,
} from './class-edit.ts';

// ---------------------------------------------------------------------------
// The four things the list of a teacher's dated classes asks for, asked of
// the database.
//
// Each is checked first (`class-edit.ts`), sent, and answered by a name: what
// was done, or what it was refused with. The database's sentence is read here
// and goes no further than the log. A request that could not be made, and an
// answer that does not say what was done, are `unsure`: it may have been
// saved. Who may do each is the database's to say: these send no actor.
// ---------------------------------------------------------------------------

type Failed = { code?: string | null; message?: string | null };

/** A request that never reached the database: no state, which `classEditRefusalOf` reads as no answer. */
const unanswered = () => ({ data: null, error: { code: '', message: 'the request could not be made' } as Failed });

/** What the database refused, as a name. Only what has no name of its own is a fault worth a line in the log. */
function refusedBy(what: string, error: Failed): ClassEditFailure {
  const failure = classEditRefusalOf({ message: error.message, state: error.code });
  if (failure.code === 'refused' || failure.code === 'unsure') {
    console.error(`classes: ${what} was ${failure.code}: ${error.message}`);
  }
  return failure;
}

function unsure(what: string): ClassEditFailure {
  console.error(`classes: ${what} was sent and the answer did not say what was done`);
  return { ok: false, code: 'unsure' };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/** A new class, made as a draft. The database answers the class it made. */
export async function makeClass(supabase: SupabaseClient, raw: unknown): Promise<ClassEditOutcome> {
  const checked = checkNewClass(raw);
  if (!checked.ok) return checked;
  const what = 'making a class';
  const { data, error } = await supabase.rpc('create_cohort', {
    p_course_id: checked.value.courseId,
    p_course_version_id: checked.value.versionId,
    p_title: checked.value.name,
    p_description: checked.value.about,
    p_starts_at: checked.value.startsAt,
    p_ends_at: checked.value.endsAt,
    p_capacity: checked.value.places,
    p_join_closes_at: checked.value.joinBy,
  }).then((r) => r, unanswered);
  if (error) return refusedBy(what, error);
  if (typeof data !== 'string' || !UUID.test(data)) return unsure(what);
  return { ok: true, note: 'made' };
}

/**
 * Opened, closed to new joiners, or cancelled. The function answers nothing
 * when it has done it, so an answer with something in it is not this
 * function's and nobody can say what happened.
 */
export async function moveClass(supabase: SupabaseClient, raw: unknown): Promise<ClassEditOutcome> {
  const checked = checkClassMove(raw);
  if (!checked.ok) return checked;
  const what = `moving a class to ${checked.value.to}`;
  const { data, error } = await supabase.rpc('set_cohort_status', {
    p_cohort_id: checked.value.classId,
    p_status: checked.value.to,
  }).then((r) => r, unanswered);
  if (error) return refusedBy(what, error);
  if (data !== null && data !== undefined && data !== '') return unsure(what);
  return { ok: true, note: CLASS_MOVE_NOTE[checked.value.to] };
}

/** The moment joining closes, moved. The database answers the moment it kept. */
export async function moveClassWindow(supabase: SupabaseClient, raw: unknown): Promise<ClassEditOutcome> {
  const checked = checkClassWindow(raw);
  if (!checked.ok) return checked;
  const what = 'moving when joining closes';
  const { data, error } = await supabase.rpc('set_cohort_join_window', {
    p_cohort_id: checked.value.classId,
    p_join_closes_at: checked.value.joinBy,
  }).then((r) => r, unanswered);
  if (error) return refusedBy(what, error);
  if (typeof data !== 'string' || new Date(data).getTime() !== new Date(checked.value.joinBy).getTime()) return unsure(what);
  return { ok: true, note: 'window' };
}

/** How many places a class has. The database answers the number it kept, or nothing for no limit. */
export async function sizeClass(supabase: SupabaseClient, raw: unknown): Promise<ClassEditOutcome> {
  const checked = checkClassSize(raw);
  if (!checked.ok) return checked;
  const what = 'changing the places of a class';
  const { data, error } = await supabase.rpc('set_cohort_capacity', {
    p_cohort_id: checked.value.classId,
    p_capacity: checked.value.places,
  }).then((r) => r, unanswered);
  if (error) return refusedBy(what, error);
  if ((data ?? null) !== checked.value.places) return unsure(what);
  return { ok: true, note: 'size' };
}
