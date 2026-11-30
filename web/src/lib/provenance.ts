import type { SupabaseClient } from '@supabase/supabase-js';
import { one } from './embed.ts';

export const SOURCE_TYPES = [
  'quran', 'hadith', 'tafsir', 'fiqh_reference', 'book', 'article',
  'lecture', 'fatwa', 'manuscript', 'other',
] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];

export type LessonSource = {
  id: string;
  sourceType: SourceType;
  title: string;
  authorOrCompiler: string | null;
  editionOrVersion: string | null;
  referenceLocator: string | null;
  url: string | null;
  anchor: string | null;
};

type SourceRow = {
  id: string;
  source_type: string;
  title: string;
  author_or_compiler: string | null;
  edition_or_version: string | null;
  reference_locator: string | null;
  url: string | null;
};

export async function fetchVersionSources(
  supabase: SupabaseClient,
  versionId: string,
): Promise<Record<string, LessonSource[]>> {
  const { data, error } = await supabase
    .from('content_source_links')
    .select('lesson_id,anchor,content_sources!inner(id,source_type,title,author_or_compiler,edition_or_version,reference_locator,url,course_version_id)')
    .eq('content_sources.course_version_id', versionId)
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  const result: Record<string, LessonSource[]> = {};
  for (const link of ((data ?? []) as unknown as {
    lesson_id: string;
    anchor: string | null;
    content_sources: SourceRow | SourceRow[] | null;
  }[])) {
    const source = one(link.content_sources);
    if (!source) continue;
    (result[link.lesson_id] ??= []).push({
      id: source.id,
      sourceType: source.source_type as SourceType,
      title: source.title,
      authorOrCompiler: source.author_or_compiler,
      editionOrVersion: source.edition_or_version,
      referenceLocator: source.reference_locator,
      url: source.url,
      anchor: link.anchor,
    });
  }
  return result;
}

export async function fetchLessonSources(
  supabase: SupabaseClient,
  lessonId: string,
): Promise<LessonSource[]> {
  const { data, error } = await supabase
    .from('content_source_links')
    .select('anchor, content_sources(id,source_type,title,author_or_compiler,edition_or_version,reference_locator,url)')
    .eq('lesson_id', lessonId)
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as {
    anchor: string | null;
    content_sources: SourceRow | SourceRow[] | null;
  }[]).flatMap((link) => {
    const source = one(link.content_sources);
    if (!source) return [];
    return [{
      id: source.id,
      sourceType: source.source_type as SourceType,
      title: source.title,
      authorOrCompiler: source.author_or_compiler,
      editionOrVersion: source.edition_or_version,
      referenceLocator: source.reference_locator,
      url: source.url,
      anchor: link.anchor,
    }];
  });
}
