/**
 * Course authoring — the teacher's side of the platform.
 *
 * Three rules from the schema shape everything here:
 *
 * 1. `set_course_version_status()` is the **only** way a version changes
 *    state. Nothing writes `version_status` directly, and the transition
 *    table decides who may do what: the author may submit, a reviewer may
 *    approve, a platform admin may publish. An author cannot approve or
 *    publish their own course.
 *
 * 2. **D5 freezes the whole version subtree on publication** — sections,
 *    lessons and assessments included. A published version is not editable;
 *    you make a new version. The lock is a trigger, so no amount of client
 *    care is required and none would help.
 *
 * 3. A version with no lessons **cannot be published**. That check is in
 *    `set_course_version_status()`, which is why the UI offers "submit for
 *    review" only once there is content.
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import { courseSlug, isPlainSlug, spareCourseSlug } from './course-address.ts';
import { one, type Embedded } from './embed.ts';
import { isNoAnswer } from './flags.ts';

export type VersionStatus =
  | 'draft'
  | 'submitted'
  | 'approved'
  | 'published'
  | 'retired'
  | 'rejected';

export const VERSION_STATUS_LABEL: Record<VersionStatus, string> = {
  draft: 'Draft',
  submitted: 'In review',
  approved: 'Approved',
  published: 'Published',
  retired: 'Retired',
  rejected: 'Rejected',
};

export type AuthoredLesson = {
  id: string;
  title: string;
  position: number;
  isPreview: boolean;
  /**
   * The two columns a lesson page prints and the editor never needed.
   *
   * They are here because the rehearsal does need them: a preview built without
   * a description warns every lesson about a missing one, which is a screen
   * telling an author to fix forty things that are already right.
   */
  description: string | null;
  durationSeconds: number | null;
  resources: AuthoredResource[];
};

export type AuthoredSection = {
  id: string;
  title: string;
  position: number;
  lessons: AuthoredLesson[];
};

export type AuthoredVersion = {
  id: string;
  versionNumber: number;
  status: VersionStatus;
  sections: AuthoredSection[];
  lessonCount: number;
};

export type AuthoredCourse = {
  id: string;
  slug: string;
  title: string;
  status: 'draft' | 'active' | 'retired';
  hasPublishedVersion: boolean;
};

type CourseRow = {
  id: string;
  slug: string;
  title: string;
  status: string;
};

/**
 * Courses the caller created. `courses_read` also admits enrolled and
 * published ones, so the `created_by` filter is what makes this "mine".
 *
 * `hasPublishedVersion` is derived rather than read: `courses` has no such
 * column, and a denormalised copy of it would be exactly the sort of thing
 * that drifts out of step with the versions underneath.
 */
export async function fetchMyCourses(
  supabase: SupabaseClient,
  userId: string,
): Promise<AuthoredCourse[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('id, slug, title, status')
    .eq('created_by', userId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  const rows = (data ?? []) as unknown as CourseRow[];

  const published = new Set<string>();
  if (rows.length > 0) {
    const { data: versions, error: vErr } = await supabase
      .from('course_versions')
      .select('course_id')
      .in('course_id', rows.map((r) => r.id))
      .eq('version_status', 'published');

    if (vErr) throw new Error(vErr.message);
    for (const v of ((versions ?? []) as unknown as { course_id: string }[])) {
      published.add(v.course_id);
    }
  }

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    status: r.status as AuthoredCourse['status'],
    hasPublishedVersion: published.has(r.id),
  }));
}

export async function fetchVersions(
  supabase: SupabaseClient,
  courseId: string,
): Promise<AuthoredVersion[]> {
  const { data, error } = await supabase
    .from('course_versions')
    .select('id, version_number, version_status')
    .eq('course_id', courseId)
    .order('version_number', { ascending: false });

  if (error) throw new Error(error.message);

  type Row = { id: string; version_number: number; version_status: string };
  const rows = (data ?? []) as unknown as Row[];

  const sections = await Promise.all(
    rows.map(async (v) => ({
      id: v.id,
      versionNumber: v.version_number,
      status: v.version_status as VersionStatus,
      sections: await fetchSections(supabase, v.id),
    })),
  );

  return sections.map((v) => ({
    ...v,
    lessonCount: v.sections.reduce((n, s) => n + s.lessons.length, 0),
  }));
}

/**
 * One version, with its sections and lessons.
 *
 * `fetchVersions()` asks for every version of a course, which is what the editor
 * wants and what a preview does not: the preview knows which version it is
 * showing, and reading the other four to display one is work nobody asked for.
 */
export async function fetchVersion(
  supabase: SupabaseClient,
  versionId: string,
): Promise<AuthoredVersion | null> {
  const { data, error } = await supabase
    .from('course_versions')
    .select('id, version_number, version_status')
    .eq('id', versionId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const row = data as unknown as { id: string; version_number: number; version_status: string };
  const sections = await fetchSections(supabase, row.id);

  return {
    id: row.id,
    versionNumber: row.version_number,
    status: row.version_status as VersionStatus,
    sections,
    lessonCount: sections.reduce((n, section) => n + section.lessons.length, 0),
  };
}

export async function fetchSections(
  supabase: SupabaseClient,
  versionId: string,
): Promise<AuthoredSection[]> {
  const { data, error } = await supabase
    .from('course_sections')
    .select('id, title, position')
    .eq('course_version_id', versionId)
    .order('position', { ascending: true });

  if (error) throw new Error(error.message);

  type Row = { id: string; title: string; position: number };
  const rows = (data ?? []) as unknown as Row[];

  // Lessons for every section in one query, bucketed here rather than one
  // round trip per section — a course outline is exactly the shape where an
  // N+1 shows up.
  const { data: lessons, error: lErr } = await supabase
    .from('lessons')
    .select('id, section_id, title, position, is_preview, description, duration_seconds')
    .in(
      'section_id',
      rows.map((r) => r.id),
    )
    .order('position', { ascending: true });

  if (lErr) throw new Error(lErr.message);

  type LessonRow = {
    id: string;
    section_id: string;
    title: string;
    position: number;
    is_preview: boolean;
    description: string | null;
    duration_seconds: number | null;
  };
  const lessonRows = (lessons ?? []) as unknown as LessonRow[];

  // What each lesson actually contains. Batched for the whole version, for the
  // same reason lessons are: this is the N+1 shape. Without it the editor would
  // have to ask per lesson, and the whole point of showing it is that a lesson
  // with nothing attached is an empty page.
  const { data: resources, error: rErr } = await supabase
    .from('lesson_resources')
    .select('id, lesson_id, display_name, resource_type, external_url, media_asset_id, access_classification, position')
    .in(
      'lesson_id',
      lessonRows.map((l) => l.id),
    )
    .order('position', { ascending: true });

  if (rErr) throw new Error(rErr.message);

  type ResourceRow = {
    id: string;
    lesson_id: string;
    display_name: string;
    resource_type: string;
    external_url: string | null;
    media_asset_id: string | null;
    access_classification: ResourceAccess;
    position: number;
  };
  const resourceRows = (resources ?? []) as unknown as ResourceRow[];

  return rows.map((s) => ({
    id: s.id,
    title: s.title,
    position: s.position,
    lessons: lessonRows
      .filter((l) => l.section_id === s.id)
      .map((l) => ({
        id: l.id,
        title: l.title,
        position: l.position,
        isPreview: l.is_preview,
        description: l.description,
        durationSeconds: l.duration_seconds,
        resources: resourceRows
          .filter((r) => r.lesson_id === l.id)
          .map((r) => ({
            id: r.id,
            resourceName: r.display_name,
            resourceType: r.resource_type as ResourceType,
            externalUrl: r.external_url,
            mediaAssetId: r.media_asset_id,
            access: r.access_classification,
            position: r.position,
          })),
      })),
  }));
}

// ---------------------------------------------------------------------------
// Writes
// ---------------------------------------------------------------------------

export type WriteOutcome<T> =
  | { ok: true; value: T }
  | { ok: false; code: 'rejected' | 'duplicate' | 'locked'; message: string };

/** Classify a write error into something worth showing a person. */
function classify(error: { message: string }): WriteOutcome<never> {
  const m = error.message;
  if (/duplicate key|already exists/i.test(m)) {
    return { ok: false, code: 'duplicate', message: 'That name is already taken.' };
  }
  if (/cannot modify|locked|published/i.test(m)) {
    return {
      ok: false,
      code: 'locked',
      message: 'This version is published and can no longer be edited. Create a new version instead.',
    };
  }
  return { ok: false, code: 'rejected', message: m };
}

/**
 * What creating a course came to. A reason and never a sentence: the page
 * that asked is written in the reader's language and says it (`teach.ncE…`).
 * `said` is the database's own sentence, for the page to print marked as
 * English after "What the database said:".
 */
export type CreateCourseOutcome =
  | { ok: true; value: { courseId: string; versionId: string } }
  | { ok: false; code: 'title' | 'duplicate' }
  | { ok: false; code: 'refused'; said: string }
  | { ok: false; code: 'unsure' };

export async function createCourse(
  supabase: SupabaseClient,
  args: { title: string; userId: string },
): Promise<CreateCourseOutcome> {
  const title = args.title.trim();
  if (title.length === 0) return { ok: false, code: 'title' };
  // The address is the title in its own letters (the owner's decision,
  // 2026-11-29). Punctuation alone ("???") has none and leaves nothing.
  const slug = courseSlug(title);
  if (slug.length === 0) return { ok: false, code: 'title' };

  // The course and its first version are created together, because a course
  // with no version has nowhere to put content and nothing to publish.
  const insert = (address: string) => supabase
    .from('courses')
    .insert({ slug: address, title, created_by: args.userId })
    .select('id')
    .single();
  let { data: course, error: cErr } = await insert(slug);

  // A database that has not yet taken migration 20261281166000 refuses an
  // address in other letters by the column's check. The check is evaluated
  // before the row exists, so nothing was written: the course is created with
  // the address nobody chose, as it was before that day. Once every database
  // this runs against has the migration, this branch is never taken.
  if (cErr && !isPlainSlug(slug) && cErr.code === '23514' && /courses_slug_check/u.test(cErr.message)) {
    ({ data: course, error: cErr } = await insert(spareCourseSlug(title)));
  }

  if (cErr) {
    // A gateway's page or a cut connection is not a refusal: the row may be
    // there and the answer lost.
    if (isNoAnswer(cErr)) return { ok: false, code: 'unsure' };
    if (cErr.code === '23505' || /duplicate key/i.test(cErr.message)) {
      return { ok: false, code: 'duplicate' };
    }
    return { ok: false, code: 'refused', said: cErr.message };
  }

  const courseId = (course as unknown as { id: string }).id;

  const { data: version, error: vErr } = await supabase
    .from('course_versions')
    .insert({ course_id: courseId, version_number: 1, created_by: args.userId })
    .select('id')
    .single();

  // The course is in the list by now, whatever became of its first version.
  // "Not created" would be false and would invite a second course of the same
  // name; the true instruction is to look at the list before trying again.
  if (vErr) return { ok: false, code: 'unsure' };

  return {
    ok: true,
    value: { courseId, versionId: (version as unknown as { id: string }).id },
  };
}

/**
 * Import a whole outline into a draft, in one transaction.
 *
 * The parse happens before this is called (see `lib/csv-import.ts`) and the
 * database re-checks every title and every limit. That is not duplication for
 * its own sake: the browser is a place a request can be forged, so the rule that
 * matters — nothing is written unless the whole file is clean — has to hold
 * where the write happens.
 */
export async function importOutline(
  supabase: SupabaseClient,
  args: { versionId: string; sections: unknown },
): Promise<WriteOutcome<{ sections: number; lessons: number }>> {
  if (!args.versionId) {
    return { ok: false, code: 'rejected', message: 'That course version is missing.' };
  }

  const { data, error } = await supabase.rpc('import_course_outline', {
    p_version_id: args.versionId,
    p_sections: args.sections,
  });

  if (error) return classify(error);

  const row = data as unknown as { sections?: number; lessons?: number } | null;
  return {
    ok: true,
    value: { sections: Number(row?.sections ?? 0), lessons: Number(row?.lessons ?? 0) },
  };
}

export type SubjectOption = {
  code: string;
  name: string;
  isTopLevel: boolean;
};

/**
 * The subject taxonomy, for the tagging control.
 *
 * Seeded, not user-created: the subjects are a fixed scholarly taxonomy, and
 * letting a teacher invent one would fragment the catalogue the filter depends
 * on.
 *
 * The parent column is `parent_subject_id`. It was asked for here as `parent_id`,
 * which does not exist, so this query could only ever come back
 * `column subject_areas.parent_id does not exist` — and since `/teach/[courseId]`
 * awaits it alongside the rest of the page's reads, the teacher's course page could
 * not render at all. A stub cannot catch that: it answers whatever columns are
 * asked for. The test beside this now asserts the select string against the real
 * column name.
 */
export async function fetchSubjects(
  supabase: SupabaseClient,
): Promise<SubjectOption[]> {
  const { data, error } = await supabase
    .from('subject_areas')
    .select('code, name, parent_subject_id')
    .order('name', { ascending: true });

  if (error) throw new Error(error.message);

  type Row = { code: string; name: string; parent_subject_id: string | null };

  return ((data ?? []) as unknown as Row[])
    .map((r) => ({ code: r.code, name: r.name, isTopLevel: r.parent_subject_id === null }));
}

/**
 * Say who a course is for — the audience and the age bands inside it.
 *
 * This lives on the **course**, not the version. D5 freezes a version and its
 * whole subtree on publication, but who a course is for is not part of what was
 * published: it is the fact that decides which door the course appears behind,
 * and it has to be fixable without cutting a new version because somebody
 * spotted the wrong band.
 *
 * The database is the authority on what is allowed. `set_course_audience()`
 * normalises the order, refuses a band the audience cannot claim, and audits
 * every real change with both sides, so this only forwards and reports.
 */
export type AudienceValue = 'child' | 'adult' | 'both';

export type AudienceWrite = {
  courseId: string;
  audience: AudienceValue;
  ageBands: string[];
  changed: boolean;
};

export async function setAudience(
  supabase: SupabaseClient,
  args: { courseId: string; audience: string; ageBands: string[] },
): Promise<WriteOutcome<AudienceWrite>> {
  if (!['child', 'adult', 'both'].includes(args.audience)) {
    return {
      ok: false,
      code: 'rejected',
      message: 'Choose young learners, adults, or both.',
    };
  }

  const { data, error } = await supabase.rpc('set_course_audience', {
    p_course_id: args.courseId,
    p_audience: args.audience,
    p_age_bands: args.ageBands,
  });

  if (error) {
    const m = error.message.toLowerCase();
    // The function's own refusals name the band that is wrong, so they are
    // passed through rather than replaced with something vaguer.
    if (
      m.includes('no such course') ||
      m.includes('may change who a course is for') ||
      m.includes('is not a band the') ||
      m.includes('an audience is child, adult or both') ||
      m.includes('sign in to say who a course is for')
    ) {
      return { ok: false, code: 'rejected', message: error.message };
    }
    return classify(error);
  }

  const row = data as unknown as AudienceWrite | null;
  if (!row) {
    return { ok: false, code: 'rejected', message: 'Nothing came back from the database.' };
  }
  return { ok: true, value: row };
}

/** The subject codes currently on a version. */
export async function fetchVersionSubjects(
  supabase: SupabaseClient,
  versionId: string,
): Promise<string[]> {
  const { data, error } = await supabase
    .from('course_version_subjects')
    .select('subject_area_id, subject:subject_area_id(code)')
    .eq('course_version_id', versionId);

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as { subject: Embedded<{ code: string }> }[])
    .map((r) => one(r.subject)?.code ?? '')
    .filter((c) => c.length > 0);
}

// ---------------------------------------------------------------------------
// Lesson content
//
// A lesson without a resource is an empty page. These exist so the curriculum
// editor can actually put something in front of a learner.
// ---------------------------------------------------------------------------

export const RESOURCE_TYPES = [
  'video',
  'audio',
  'document',
  'worksheet',
  'link',
  'quiz',
  'other',
] as const;

export type ResourceType = (typeof RESOURCE_TYPES)[number];

export type ResourceAccess = 'public_preview' | 'enrolled' | 'guardian' | 'restricted';

export type AuthoredResource = {
  id: string;
  resourceName: string;
  resourceType: ResourceType;
  externalUrl: string | null;
  /**
   * The other permitted source of a resource: a file we host.
   *
   * Carried here because a resource with no address is not a resource with no
   * content — it is one whose delivery copies decide whether a learner can play
   * it, and a shape that dropped the id could only ever call it empty.
   */
  mediaAssetId: string | null;
  access: ResourceAccess;
  position: number;
};

/**
 * What is already attached to one lesson.
 *
 * This is the author's view of the same table the lesson page reads. Before the
 * writer existed this list was always empty for every lesson, because nothing
 * could ever add to it.
 */
export async function fetchLessonResources(
  client: SupabaseClient,
  lessonId: string,
): Promise<AuthoredResource[]> {
  const { data, error } = await client
    .from('lesson_resources')
    .select('id, display_name, resource_type, external_url, media_asset_id, access_classification, position')
    .eq('lesson_id', lessonId)
    .order('position', { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((r) => ({
    id: String(r.id),
    resourceName: String(r.display_name),
    resourceType: r.resource_type as ResourceType,
    externalUrl: r.external_url === null ? null : String(r.external_url),
    mediaAssetId: r.media_asset_id === null ? null : String(r.media_asset_id),
    access: r.access_classification as ResourceAccess,
    position: Number(r.position),
  }));
}
