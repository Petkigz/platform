import { POST as curriculum } from '../curriculum/route';

/**
 * The address the flag register gives for a lesson's sources
 * (`learning.provenance`: "`/api/teach/provenance` adds and removes a source
 * from a lesson"). That sentence is a row of the database, written by a
 * migration that is already applied, so the address has to go on doing what
 * it says until a later migration says something else
 * (`supabase/tests/register_truth.test.mjs` holds the two together).
 *
 * It has no rules of its own. The two things it does, `source` and
 * `unsource`, are done by the curriculum builder's route
 * (`/api/teach/curriculum`), with that route's checks and its answers by
 * name; anything else sent here is answered by that route as an action it
 * does not have. The page itself sends everything to the builder's route.
 * Until 2026-11-30 this was a route of its own with actions `add` and
 * `remove`, which answered with an English sentence or the database's.
 */
const MINE = new Set<unknown>(['source', 'unsource']);

export async function POST(request: Request) {
  // Read once here: the builder's route reads the body again, from the copy below.
  const text = await request.text().catch(() => '');
  let parsed: unknown;
  let readable = true;
  try { parsed = JSON.parse(text); } catch { readable = false; }
  const action = parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? (parsed as Record<string, unknown>).action
    : undefined;
  // What cannot be read is handed on as it came, so that it is refused as unreadable.
  // What can be read and is not one of the two is handed on with nothing in it.
  const body = !readable || MINE.has(action) ? text : '{}';
  return curriculum(new Request(request.url, { method: 'POST', headers: { 'content-type': 'application/json' }, body }));
}
