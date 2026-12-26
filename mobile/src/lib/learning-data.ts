import type { SupabaseClient } from '@supabase/supabase-js';

import {
  displayVersion,
  fetchCataloguePage,
  type CatalogueCourse,
  type CataloguePageResult,
  type CatalogueVersion,
} from '@ayahspring/learning-core/catalogue';
import { one, type Embedded } from '@ayahspring/learning-core/embed';

export { displayVersion, fetchCataloguePage };
export type { CatalogueCourse, CataloguePageResult };

export type NativeLessonOutline = {
  id: string;
  title: string | null;
  position: number;
  is_preview: boolean;
};

export type NativeSection = {
  id: string;
  title: string | null;
  position: number;
  lessons: NativeLessonOutline[] | null;
};

export type NativeCourseVersion = CatalogueVersion & {
  course_sections?: NativeSection[] | null;
};

export type NativeCourse = CatalogueCourse & {
  status: string;
  suspended_at: string | null;
  course_versions: NativeCourseVersion[] | null;
};

const COURSE_DETAIL_COLUMNS =
  'id, slug, title, description, audience, age_bands, difficulty, language_code, status, suspended_at, ' +
  'course_versions ( id, version_number, language, version_status, ' +
  'course_version_subjects ( subject_areas ( code, name ) ), ' +
  'course_sections ( id, title, position, lessons ( id, title, position, is_preview ) ) )';

export async function fetchCourseBySlug(
  client: SupabaseClient,
  slug: string,
): Promise<NativeCourse | null> {
  const { data, error } = await client
    .from('courses')
    .select(COURSE_DETAIL_COLUMNS)
    .eq('slug', slug)
    .eq('status', 'active')
    .is('deleted_at', null)
    .is('suspended_at', null)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const course = data as unknown as NativeCourse;
  return displayVersion(course) ? course : null;
}

export type NativeEnrolmentSummary = {
  id: string;
  status: string;
  enrolled_at: string;
  learner_profile_id: string;
  courses: Embedded<{ title: string; slug: string }>;
  course_versions: Embedded<{ version_number: number; language: string }>;
  learner_profiles: Embedded<{ display_name: string; learner_type: string }>;
};

export async function fetchMyEnrolments(client: SupabaseClient): Promise<NativeEnrolmentSummary[]> {
  const { data, error } = await client
    .from('course_enrolments')
    .select(
      'id, status, enrolled_at, learner_profile_id, ' +
        'learner_profiles ( display_name, learner_type ), ' +
        'courses ( title, slug ), course_versions ( version_number, language )',
    )
    .is('deleted_at', null)
    .order('enrolled_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as NativeEnrolmentSummary[];
}

export type NativeEnrolment = Omit<NativeEnrolmentSummary, 'course_versions'> & {
  course_id: string;
  course_version_id: string;
  courses: Embedded<{ title: string; slug: string }>;
  course_versions: Embedded<{
    version_number: number;
    language: string;
    course_sections: NativeSection[] | null;
  }>;
};

export async function fetchEnrolment(
  client: SupabaseClient,
  enrolmentId: string,
): Promise<NativeEnrolment | null> {
  const { data, error } = await client
    .from('course_enrolments')
    .select(
      'id, status, enrolled_at, learner_profile_id, course_id, course_version_id, ' +
        'learner_profiles ( display_name, learner_type ), courses ( title, slug ), ' +
        'course_versions ( version_number, language, course_sections ( id, title, position, ' +
        'lessons ( id, title, position, is_preview ) ) )',
    )
    .eq('id', enrolmentId)
    .is('deleted_at', null)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data ?? null) as unknown as NativeEnrolment | null;
}

export function related<T>(value: Embedded<T>): T | null {
  return one(value);
}
