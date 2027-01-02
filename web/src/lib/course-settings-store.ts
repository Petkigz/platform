import type { SupabaseClient } from '@supabase/supabase-js';

import {
  checkAppeal,
  checkAudience,
  checkCertificate,
  checkLanguage,
  checkSubjects,
  settingRefusalOf,
  type SettingFailure,
  type SettingOutcome,
} from './course-settings.ts';

// ---------------------------------------------------------------------------
// The five things a teacher's course page saves, asked of the database.
//
// Each is checked first (`course-settings.ts`), sent once, and answered by a
// name: what was done, or what it was refused with. The database's sentence
// is read here and goes no further than the log. A request that could not be
// made, and an answer that does not say what was done, are `unsure`: it may
// have been saved.
// ---------------------------------------------------------------------------

/** A request that never reached the database: no state, which `settingRefusalOf` reads as no answer. */
const unanswered = () => ({ data: null, error: { code: '', message: 'the request could not be made' } });

const answerOf = (data: unknown): Record<string, unknown> => (data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : {});

/** What the database refused, as a name. Only what has no name of its own is a fault worth a line in the log. */
function refusedBy(what: string, error: { code?: string | null; message?: string | null }): SettingFailure {
  const failure = settingRefusalOf({ message: error.message, state: error.code });
  if (failure.code === 'refused' || failure.code === 'unsure') {
    console.error(`course settings: ${what} was ${failure.code}: ${error.message}`);
  }
  return failure;
}

function unsure(what: string): SettingFailure {
  console.error(`course settings: ${what} was sent and the answer did not say what was done`);
  return { ok: false, code: 'unsure' };
}

/** Who a course is for: the audience, and the ages inside it. */
export async function saveAudience(supabase: SupabaseClient, raw: unknown): Promise<SettingOutcome> {
  const checked = checkAudience(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('set_course_audience', {
    p_course_id: checked.value.courseId,
    p_audience: checked.value.audience,
    p_age_bands: checked.value.ageBands,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('who a course is for', error);
  const changed = answerOf(data).changed;
  if (typeof changed !== 'boolean') return unsure('who a course is for');
  return { ok: true, note: changed ? 'audience' : 'same' };
}

/** The language a course is taught in. */
export async function saveLanguage(supabase: SupabaseClient, raw: unknown): Promise<SettingOutcome> {
  const checked = checkLanguage(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('set_course_language', {
    p_course_id: checked.value.courseId,
    p_language: checked.value.languageCode,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('the language of a course', error);
  const changed = answerOf(data).changed;
  if (typeof changed !== 'boolean') return unsure('the language of a course');
  return { ok: true, note: changed ? 'language' : 'same' };
}

/**
 * The subjects a version is filed under: the whole list, which replaces the
 * one before. The database answers how many it filed, and that is what the
 * page says, not how many were sent.
 */
export async function saveSubjects(supabase: SupabaseClient, raw: unknown): Promise<SettingOutcome> {
  const checked = checkSubjects(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('set_version_subjects', {
    p_version_id: checked.value.versionId,
    p_subject_codes: checked.value.codes,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('the subjects of a version', error);
  if (typeof data !== 'number' || !Number.isInteger(data) || data < 1) return unsure('the subjects of a version');
  return { ok: true, note: 'subjects', count: data };
}

/** The states in which a version's promise may still be changed from the teacher's page. */
const OPEN_TO_CHANGE = ['draft', 'rejected'];

/**
 * Whether finishing a version earns a certificate.
 *
 * The database refuses this for a retired version and for no other. The page
 * says more: that a version sent for review, approved or published is frozen.
 * So that the page does not say what nothing holds to, the version's state
 * is read here first and anything but a draft or a rejected version is
 * refused as `locked`. This is the route's rule and not the database's: two
 * requests at once can pass it, and somebody with the database's own address
 * is not asked it at all. A state that cannot be read is no reason to save.
 */
export async function saveCertificate(supabase: SupabaseClient, raw: unknown): Promise<SettingOutcome> {
  const checked = checkCertificate(raw);
  if (!checked.ok) return checked;

  const version = await supabase
    .from('course_versions')
    .select('version_status')
    .eq('id', checked.value.versionId)
    .maybeSingle()
    .then((r) => r, unanswered);
  if (version.error) {
    console.error(`course settings: the state of a version could not be read: ${version.error.message}`);
    // Nothing was sent to be saved, so nothing was: a refusal, and not "nobody can say".
    return { ok: false, code: 'refused' };
  }
  const status = answerOf(version.data).version_status;
  if (typeof status !== 'string') return { ok: false, code: 'gone' };
  if (!OPEN_TO_CHANGE.includes(status)) return { ok: false, code: 'locked' };

  const { data, error } = await supabase.rpc('set_course_certificate_policy', {
    p_version_id: checked.value.versionId,
    p_enabled: checked.value.enabled,
    p_template_version: checked.value.design,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('what a version finishes with', error);
  const reply = answerOf(data);
  // Saved as something other than what was asked is not something this page has a sentence for.
  if (typeof reply.changed !== 'boolean' || reply.enabled !== checked.value.enabled) return unsure('what a version finishes with');
  if (!reply.changed) return { ok: true, note: 'same' };
  if (!checked.value.enabled) return { ok: true, note: 'certOff' };
  // The design it was saved with, which is the one kept from before when none was sent.
  const design = typeof reply.templateVersion === 'string' && reply.templateVersion.trim() ? reply.templateVersion.trim() : null;
  return { ok: true, note: 'certOn', design };
}

/** An appeal against a rejection. One may be open to a person and a decision, which an index holds. */
export async function fileAppeal(supabase: SupabaseClient, raw: unknown): Promise<SettingOutcome> {
  const checked = checkAppeal(raw);
  if (!checked.ok) return checked;
  const { data, error } = await supabase.rpc('appeal_review_decision', {
    p_decision_id: checked.value.decisionId,
    p_reason: checked.value.reason,
  }).then((r) => r, unanswered);
  if (error) return refusedBy('an appeal', error);
  if (typeof data !== 'string' || !data) return unsure('an appeal');
  return { ok: true, note: 'appeal' };
}
