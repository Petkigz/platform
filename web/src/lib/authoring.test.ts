import assert from 'node:assert/strict';
import test from 'node:test';

import { fetchSubjects, fetchVersionSubjects } from './authoring.ts';

// ---------------------------------------------------------------------------
// Subject tagging is what makes a course findable. The catalogue filter and the
// subject badges both read course_version_subjects, so a course with no tags is
// invisible under every subject however good it is.
//
// What is read here: the register of subjects, split into top level and
// subdivisions, and the codes a version is filed under. What is written is
// tested where it is written (`course-settings.test.ts`,
// `curriculum-edit.test.ts`).
// ---------------------------------------------------------------------------

/** A stub for the chained queries, in the order each function issues them. */
function stubChain(queries: { rows: unknown[]; error?: { message: string } | null }[]) {
  let i = 0;
  const seen: string[] = [];
  const columns: string[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = {
    from: (table: string) => {
      const spec = queries[i++] ?? { rows: [] };
      seen.push(table);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const chain: any = {};
      // Column lists are recorded, because a stub will happily answer for a column
      // that does not exist — which is how `parent_id` survived on subject_areas.
      chain.select = (cols?: string) => {
        if (typeof cols === 'string') columns.push(cols);
        return chain;
      };
      chain.eq = () => chain;
      chain.order = () => chain;
      chain.then = (resolve: (v: unknown) => unknown) =>
        Promise.resolve({ data: spec.rows, error: spec.error ?? null }).then(resolve);
      return chain;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;
  return { client, tables: () => seen, columns: () => columns };
}

// ---------------------------------------------------------------------------
// The taxonomy
// ---------------------------------------------------------------------------

test('subjects are split into top level and subdivisions', async () => {
  const { client, tables, columns } = stubChain([
    {
      rows: [
        { code: 'quran', name: 'Quran', parent_subject_id: null },
        { code: 'tajweed', name: 'Tajweed', parent_subject_id: 'quran-id' },
        { code: 'fiqh', name: 'Fiqh', parent_subject_id: null },
      ],
    },
  ]);

  const subjects = await fetchSubjects(client);

  assert.equal(subjects.length, 3);
  const quran = subjects.find((s) => s.code === 'quran');
  const tajweed = subjects.find((s) => s.code === 'tajweed');
  assert.equal(quran?.isTopLevel, true);
  assert.equal(tajweed?.isTopLevel, false);
  assert.deepEqual(tables(), ['subject_areas']);
  // The real column is parent_subject_id. Asking for parent_id returns an error
  // from the database, and this page cannot render without the subjects.
  assert.match(columns()[0] ?? '', /parent_subject_id/);
  assert.doesNotMatch(columns()[0] ?? '', /\bparent_id\b/);
});

test('a subjects query error propagates', async () => {
  const { client } = stubChain([{ rows: [], error: { message: 'permission denied' } }]);

  await assert.rejects(() => fetchSubjects(client), /permission denied/);
});

// ---------------------------------------------------------------------------
// Reading back the tags
// ---------------------------------------------------------------------------

test('the current tags are read back as codes', async () => {
  const { client } = stubChain([
    {
      rows: [
        { subject_area_id: 'a', subject: [{ code: 'quran' }] },
        { subject_area_id: 'b', subject: [{ code: 'arabic' }] },
      ],
    },
  ]);

  const codes = await fetchVersionSubjects(client, 'v-1');

  assert.deepEqual(codes, ['quran', 'arabic']);
});

test('a dangling subject join is dropped rather than becoming an empty code', async () => {
  // Without the filter this returns [''], which would render as a blank badge
  // and, worse, be sent back on save and refused as an unknown code.
  const { client } = stubChain([
    {
      rows: [
        { subject_area_id: 'a', subject: null },
        { subject_area_id: 'b', subject: [{ code: 'fiqh' }] },
      ],
    },
  ]);

  const codes = await fetchVersionSubjects(client, 'v-1');

  assert.deepEqual(codes, ['fiqh']);
});

test('a version with no tags reads back as an empty list, not an error', async () => {
  const { client } = stubChain([{ rows: [] }]);

  const codes = await fetchVersionSubjects(client, 'v-1');

  assert.deepEqual(codes, []);
});

// ---------------------------------------------------------------------------
// Preview access
// ---------------------------------------------------------------------------
