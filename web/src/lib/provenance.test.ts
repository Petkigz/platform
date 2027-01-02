import assert from 'node:assert/strict';
import test from 'node:test';

import { fetchLessonSources, fetchVersionSources } from './provenance.ts';

function stubSources(data: unknown, error: { message: string } | null = null) {
  const query = { table: '', filters: {} as Record<string, unknown> };
  const chain: Record<string, unknown> = {};
  chain.select = () => chain;
  chain.eq = (key: string, value: unknown) => { query.filters[key] = value; return chain; };
  chain.order = () => chain;
  chain.then = (resolve: (value: unknown) => unknown) =>
    Promise.resolve({ data, error }).then(resolve);
  const client = { from: (table: string) => { query.table = table; return chain; } } as any;
  return { client, query };
}

test('lesson citations flatten the source join without losing anchor metadata', async () => {
  const { client, query } = stubSources([
    {
      anchor: 'Surah Al-Baqarah 2:255',
      content_sources: [{
        id: 'source-1', source_type: 'quran', title: 'The Qur’an',
        author_or_compiler: null, edition_or_version: 'Hafs',
        reference_locator: '2:255', url: 'https://example.org/quran',
      }],
    },
    { anchor: null, content_sources: null },
  ]);
  const sources = await fetchLessonSources(client, 'lesson-1');
  assert.equal(query.table, 'content_source_links');
  assert.equal(query.filters.lesson_id, 'lesson-1');
  assert.deepEqual(sources, [{
    id: 'source-1', sourceType: 'quran', title: 'The Qur’an',
    authorOrCompiler: null, editionOrVersion: 'Hafs',
    referenceLocator: '2:255', url: 'https://example.org/quran',
    anchor: 'Surah Al-Baqarah 2:255',
  }]);
});

test('version source rows are grouped by lesson and filtered to that version', async () => {
  const { client, query } = stubSources([
    { lesson_id: 'lesson-1', anchor: 'opening', content_sources: [{
      id: 'source-1', source_type: 'book', title: 'Book', author_or_compiler: 'Author',
      edition_or_version: null, reference_locator: 'p. 5', url: null,
    }] },
  ]);
  const grouped = await fetchVersionSources(client, 'version-1');
  assert.equal(query.table, 'content_source_links');
  assert.equal(query.filters['content_sources.course_version_id'], 'version-1');
  assert.equal(grouped['lesson-1']?.[0]?.id, 'source-1');
});

test('a source query failure is not silently shown as no citations', async () => {
  const { client } = stubSources(null, { message: 'database unavailable' });
  await assert.rejects(() => fetchLessonSources(client, 'lesson-1'), /database unavailable/);
});
