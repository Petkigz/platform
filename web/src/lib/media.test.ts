import assert from 'node:assert/strict';
import test from 'node:test';

import {
  MAX_UPLOAD_BYTES,
  attachMediaAsset,
  compatibleLibraryAssets,
  describeQuotaRefusal,
  fetchAttachableMediaAssets,
  formatBytes,
  parseAttachableMediaAssets,
  parseUploadAllowance,
  validateRegisterUpload,
} from './media.ts';
import type { UploadAllowance } from './media.ts';

// ---------------------------------------------------------------------------
// Registering an upload target.
//
// The rules under test are the ones that stop a bad row reaching the database,
// plus the one that matters most to the person using it: the checksum is a
// 64-char lowercase hex SHA-256, and being told that in a sentence beats being
// told a constraint name.
// ---------------------------------------------------------------------------

const base = {
  displayName: 'Lesson recording',
  mimeType: 'video/mp4',
  byteSize: 1048576,
  checksum: 'a'.repeat(64),
  durationSeconds: 600,
};

test('a well-formed upload registers', () => {
  assert.equal(validateRegisterUpload(base).ok, true);
});

test('a file needs a name, and the column has a limit', () => {
  for (const displayName of ['', '   ', '\n\t']) {
    const r = validateRegisterUpload({ ...base, displayName });
    assert.equal(r.ok, false, `${JSON.stringify(displayName)} should be refused`);
    assert.ok(!r.ok);
    if (!r.ok) assert.match(r.message, /name/);
  }

  const long = validateRegisterUpload({ ...base, displayName: 'x'.repeat(201) });
  assert.equal(long.ok, false);
  assert.ok(!long.ok);
  if (!long.ok) assert.match(long.message, /200 characters/);

  assert.equal(validateRegisterUpload({ ...base, displayName: 'x'.repeat(200) }).ok, true);
  // A name in another script is the common case on this platform, not an edge.
  assert.equal(validateRegisterUpload({ ...base, displayName: 'درس التجويد الأول' }).ok, true);
});

test('a name is checked before anything else, so the message is about the name', () => {
  const r = validateRegisterUpload({ ...base, displayName: '', checksum: 'nope' });
  assert.equal(r.ok, false);
  assert.ok(!r.ok);
  assert.match(r.message, /name/, 'the first thing wrong is the first thing reported');
});

test('duration is optional', () => {
  assert.equal(validateRegisterUpload({ ...base, durationSeconds: null }).ok, true);
  assert.equal(
    validateRegisterUpload({ ...base, durationSeconds: undefined }).ok,
    true,
  );
});

test('a checksum that is not lowercase hex SHA-256 is refused', () => {
  const bad = [
    'not-a-hash',
    'A'.repeat(64), // uppercase
    'a'.repeat(63), // one short
    'a'.repeat(65), // one long
    'z'.repeat(64), // not hex
    '',
    ' '.repeat(64),
  ];

  for (const checksum of bad) {
    const r = validateRegisterUpload({ ...base, checksum });
    assert.equal(r.ok, false, `${JSON.stringify(checksum)} should be refused`);
    assert.ok(!r.ok);
    if (!r.ok) {
      assert.match(r.message, /SHA-256/);
      // The point is that this is a sentence, not a constraint name.
      assert.doesNotMatch(r.message, /_check/);
    }
  }
});

test('a mixed-case digest is refused rather than silently lowercased', () => {
  // The database lowercases it; the validation refuses first, so the caller is
  // told what was wrong instead of having their input quietly rewritten.
  const r = validateRegisterUpload({ ...base, checksum: 'Ab' + 'c'.repeat(62) });
  assert.equal(r.ok, false);
});

test('a file needs a type', () => {
  for (const mimeType of ['', '   ']) {
    const r = validateRegisterUpload({ ...base, mimeType });
    assert.equal(r.ok, false);
    assert.ok(!r.ok);
    if (!r.ok) assert.match(r.message, /type/i);
  }
});

test('a file needs a positive size in bytes', () => {
  for (const byteSize of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
    const r = validateRegisterUpload({ ...base, byteSize });
    assert.equal(r.ok, false, `${byteSize} should be refused`);
  }
});

test('an absurdly large file is refused before the request', () => {
  const r = validateRegisterUpload({ ...base, byteSize: MAX_UPLOAD_BYTES + 1 });
  assert.equal(r.ok, false);
  assert.ok(!r.ok);
  if (!r.ok) assert.match(r.message, /8 GiB/);

  assert.equal(validateRegisterUpload({ ...base, byteSize: MAX_UPLOAD_BYTES }).ok, true,
    'exactly at the limit should pass');
});

test('a negative duration is refused', () => {
  assert.equal(validateRegisterUpload({ ...base, durationSeconds: -1 }).ok, false);
  assert.equal(validateRegisterUpload({ ...base, durationSeconds: 0 }).ok, true,
    'zero is a valid duration');
});

test('a fractional duration is refused', () => {
  assert.equal(validateRegisterUpload({ ...base, durationSeconds: 1.5 }).ok, false);
});

// ---------------------------------------------------------------------------
// Moderation: holding and withdrawing a master.
//
// These two actions end access to a file somebody uploaded, and both are asked
// about later by somebody who was not in the room. So the rules under test are
// that the reason is required before the database is asked, that it arrives
// trimmed, and that a refusal reads as a sentence.
// ---------------------------------------------------------------------------

import {
  fetchMediaModerationQueue,
  quarantineMediaAsset,
  retryMediaRendition,
  withdrawMediaAsset,
} from './media.ts';

type RpcCall = { fn: string; args: Record<string, unknown> };

function stubRpc(result: { data?: unknown; error?: { message: string } } = { data: true }) {
  const calls: RpcCall[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = {
    rpc: async (fn: string, args: Record<string, unknown>) => {
      calls.push({ fn, args });
      return result;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;
  return { client, calls };
}

const assetId = '4f30fd1d-6f2c-4c1e-9a5b-0d2f6c8a1b23';
const videoAssetId = '5f30fd1d-6f2c-4c1e-9a5b-0d2f6c8a1b23';

test('the curriculum picker reads only a safe list of named audio and video files', async () => {
  const { client, calls } = stubRpc({
    data: [
      { asset_id: assetId, display_name: 'Recitation', mime_type: ' AUDIO/MP4 ' },
      { asset_id: videoAssetId, display_name: 'Lesson', mime_type: 'video/mp4', master_key: 'never returned' },
      { asset_id: 'doc-1', display_name: 'Worksheet', mime_type: 'application/pdf' },
      { asset_id: 'blank-1', display_name: '  ', mime_type: 'audio/mpeg' },
      null,
    ],
  });
  const assets = await fetchAttachableMediaAssets(client);
  assert.deepEqual(assets, [
    { id: assetId, displayName: 'Recitation', mimeType: 'audio/mp4' },
    { id: videoAssetId, displayName: 'Lesson', mimeType: 'video/mp4' },
  ]);
  assert.deepEqual(calls, [{ fn: 'list_attachable_lesson_media', args: {} }]);
  assert.deepEqual(compatibleLibraryAssets(assets, 'audio'), [assets[0]]);
  assert.deepEqual(compatibleLibraryAssets(assets, 'video'), [assets[1]]);
});

test('the client parser accepts the picker API shape and discards malformed rows', () => {
  assert.deepEqual(parseAttachableMediaAssets([
    { id: assetId, displayName: 'Audio', mimeType: 'Audio/MP4' },
    { id: '', displayName: 'No id', mimeType: 'video/mp4' },
    { id: 'x', displayName: 'Bad id', mimeType: 'video/mp4' },
    { id: videoAssetId, displayName: 'No type', mimeType: 'application/pdf' },
    { id: videoAssetId, displayName: '   ', mimeType: 'video/mp4' },
  ]), [{ id: assetId, displayName: 'Audio', mimeType: 'audio/mp4' }]);
});

test('the legacy media helper delegates to the same atomic attachment RPC', async () => {
  const { client, calls } = stubRpc({ data: 'a1000000-0000-4000-8000-000000000007' });
  assert.deepEqual(await attachMediaAsset(client, {
    lessonId: 'b0000000-0000-4000-8000-000000000002',
    assetId,
    name: '  Recitation  ',
    resourceType: 'audio',
    access: 'public_preview',
  }), { ok: true });
  assert.deepEqual(calls, [{
    fn: 'attach_lesson_media_asset',
    args: {
      p_lesson_id: 'b0000000-0000-4000-8000-000000000002',
      p_asset_id: assetId,
      p_resource_type: 'audio',
      p_display_name: 'Recitation',
      p_access: 'public_preview',
    },
  }]);

  const rejected = stubRpc({ error: { message: 'media asset is not available for lesson use' } });
  assert.deepEqual(await attachMediaAsset(rejected.client, {
    lessonId: 'b0000000-0000-4000-8000-000000000002', assetId, name: 'Recitation',
  }), { ok: false, message: 'That file is not available to add to this lesson.' });
  const invalid = stubRpc({ data: null });
  assert.equal((await attachMediaAsset(invalid.client, {
    lessonId: 'b0000000-0000-4000-8000-000000000002', assetId, name: '   ',
  })).ok, false);
  assert.equal(invalid.calls.length, 0, 'a missing name reached the database');
});

test('quarantining sends the reason, trimmed, to the function that requires it', async () => {
  const { client, calls } = stubRpc();
  const result = await quarantineMediaAsset(client, assetId, '  rights complaint 2026-1043  ');
  assert.equal(result.ok, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0]?.fn, 'quarantine_media_upload');
  assert.deepEqual(calls[0]?.args, { p_asset_id: assetId, p_reason: 'rights complaint 2026-1043' });
});

test('withdrawing sends the reason too, and reports a file that was already gone', async () => {
  const { client, calls } = stubRpc({ data: true });
  assert.equal((await withdrawMediaAsset(client, assetId, 'safeguarding report 88')).ok, true);
  assert.equal(calls[0]?.fn, 'delete_media_asset');
  assert.deepEqual(calls[0]?.args, { p_asset_id: assetId, p_reason: 'safeguarding report 88' });

  const gone = stubRpc({ data: false });
  const result = await withdrawMediaAsset(gone.client, assetId, 'already handled');
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.message, /already been withdrawn/);
});

test('a blank reason never reaches the database', async () => {
  for (const reason of ['', '   ', '\n\t']) {
    const q = stubRpc();
    assert.equal((await quarantineMediaAsset(q.client, assetId, reason)).ok, false);
    const w = stubRpc();
    assert.equal((await withdrawMediaAsset(w.client, assetId, reason)).ok, false);
    assert.equal(q.calls.length, 0, 'quarantine called the database without a reason');
    assert.equal(w.calls.length, 0, 'withdrawal called the database without a reason');
  }
});

test('a reason has a length, because it is written into an audit trail', async () => {
  const { client, calls } = stubRpc();
  const result = await quarantineMediaAsset(client, assetId, 'x'.repeat(2001));
  assert.equal(result.ok, false);
  assert.equal(calls.length, 0);
  if (!result.ok) assert.match(result.message, /under 2000 characters/);
});

test('a missing asset id is refused without a call', async () => {
  const { client, calls } = stubRpc();
  assert.equal((await withdrawMediaAsset(client, '', 'a reason')).ok, false);
  assert.equal(calls.length, 0);
});

test('the database\'s refusals read as sentences', async () => {
  const cases: Array<[string, RegExp]> = [
    ['only staff may quarantine an upload', /Only platform staff/],
    ['a reason is required to withdraw an upload', /Say why in writing/],
    ['you may only delete your own uploads', /belongs to somebody else/],
    ['no media asset 4f30fd1d', /That upload is gone/],
  ];
  for (const [message, expected] of cases) {
    const { client } = stubRpc({ error: { message } });
    const result = await quarantineMediaAsset(client, assetId, 'a reason');
    assert.equal(result.ok, false, `${message} was accepted`);
    if (!result.ok) assert.match(result.message, expected);
  }
});

/** A query-builder stub: .from().select().order() resolves to rows. */
function stubTable(rows: unknown[]) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chain: any = {
    select: () => chain,
    order: () => chain,
    is: () => chain,
    then: (resolve: (v: { data: unknown[]; error: null }) => void) =>
      resolve({ data: rows, error: null }),
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = { from: () => chain } as any;
  return client;
}

test('the moderation queue carries the uploader and the renditions derived from a master', async () => {
  const client = stubTable([
    {
      id: assetId,
      mime_type: 'video/mp4',
      byte_size: '10485760',
      duration_seconds: 600,
      status: 'available',
      created_at: '2026-10-20T09:00:00.000Z',
      user_profiles: { display_name: 'Teacher One' },
      media_renditions: [
        { id: 'r-720', profile: '720p', status: 'available', failure_reason: null },
        { id: 'r-aud', profile: 'audio', status: 'pending', failure_reason: null },
      ],
    },
    {
      id: '00000000-0000-4000-8000-000000000000',
      mime_type: 'application/pdf',
      byte_size: 2048,
      duration_seconds: null,
      status: 'quarantined',
      created_at: '2026-10-19T09:00:00.000Z',
      user_profiles: null,
      media_renditions: null,
    },
  ]);

  const queue = await fetchMediaModerationQueue(client);
  assert.equal(queue.length, 2);
  assert.equal(queue[0]?.uploader, 'Teacher One');
  assert.equal(queue[0]?.byteSize, 10485760, 'a bigint column must arrive as a number');
  assert.deepEqual(queue[0]?.renditions, [
    { id: 'r-720', profile: '720p', status: 'available', failureReason: null },
    { id: 'r-aud', profile: 'audio', status: 'pending', failureReason: null },
  ]);
  assert.equal(queue[1]?.uploader, null);
  assert.equal(queue[1]?.durationSeconds, null);
  assert.deepEqual(queue[1]?.renditions, []);
});

// ---------------------------------------------------------------------------
// Retrying a copy that failed to encode.
//
// A `failed` rendition used to be permanent: nothing moved the row back and a
// second register for the profile hit the unique index. These pin the web side
// of the repair — the reason is required before the database is asked, it
// arrives trimmed, the id goes to the copy rather than to the master, and each
// of the database's refusals reads as a sentence about what to do next.
// ---------------------------------------------------------------------------

const renditionId = '9b1c2d3e-4f50-4a6b-8c7d-0e1f2a3b4c5d';

test('a retry sends the reason, trimmed, to the function that requires it', async () => {
  const { client, calls } = stubRpc({ data: null });
  const result = await retryMediaRendition(client, renditionId, '  the worker host was out of disk  ');
  assert.equal(result.ok, true);
  assert.equal(calls[0]?.fn, 'retry_media_rendition');
  assert.equal(calls[0]?.args.p_rendition_id, renditionId, 'the retry went to the master, not the copy');
  assert.equal(calls[0]?.args.p_reason, 'the worker host was out of disk');
});

test('a retry with nothing written never reaches the database', async () => {
  for (const reason of ['', '   ', '\n\t']) {
    const { client, calls } = stubRpc({ data: null });
    assert.equal((await retryMediaRendition(client, renditionId, reason)).ok, false, reason);
    assert.equal(calls.length, 0, 'a reasonless retry called the database');
  }
  const long = stubRpc({ data: null });
  const result = await retryMediaRendition(long.client, renditionId, 'x'.repeat(2001));
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.message, /under 2000/);
  assert.equal(long.calls.length, 0);
});

test('a retry with no rendition id is refused here, not by the database', async () => {
  const { client, calls } = stubRpc({ data: null });
  assert.equal((await retryMediaRendition(client, '', 'a reason')).ok, false);
  assert.equal(calls.length, 0);
});

test('the refusals a retry can meet each say what to do about them', async () => {
  const cases: Array<[string, RegExp]> = [
    ['only platform staff may retry a rendition', /Only platform staff/],
    ['a retry needs a written reason', /Say why a second attempt will work/],
    ['no rendition 9b1c2d3e', /That rendition is gone/],
    ['a rendition that is available is not waiting for a retry', /Only a rendition that failed/],
    ['the master this rendition was encoded from has been withdrawn', /withdrawn/],
    ['the master is quarantined, so there is nothing to encode from yet', /held for review/],
    ['something nobody anticipated', /something nobody anticipated/],
  ];
  for (const [message, expected] of cases) {
    const { client } = stubRpc({ error: { message } });
    const result = await retryMediaRendition(client, renditionId, 'a reason');
    assert.equal(result.ok, false, `${message} was accepted`);
    if (!result.ok) assert.match(result.message, expected);
  }
});

// ---------------------------------------------------------------------------
// An upload nobody finished.
//
// Two capabilities, both about a file whose bytes are partly somewhere. Finding
// one is what lets a second attempt continue the first instead of leaving a
// duplicate pending row behind; ending one is what lets a person stop paying for
// parts that will never be assembled. The rules under test are that the lookup is
// scoped to the person asking, that it fails quietly rather than failing an
// upload, and that the decision to end one is written down with a reason.
// ---------------------------------------------------------------------------

import {
  abandonMediaUpload,
  fetchMediaAssetsByIds,
  findResumableUpload,
} from './media.ts';

const uploaderId = '6a1f0d2c-4b3e-4c5d-9e8f-0a1b2c3d4e5f';

/** A query-builder stub that records every filter, because the filters are the rule. */
function stubLookup(row: unknown | null, options: { error?: string } = {}) {
  const calls: string[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chain: any = {
    select: (columns: string) => {
      calls.push(`select:${columns}`);
      return chain;
    },
    eq: (column: string, value: unknown) => {
      calls.push(`eq:${column}=${String(value)}`);
      return chain;
    },
    is: (column: string, value: unknown) => {
      calls.push(`is:${column}=${String(value)}`);
      return chain;
    },
    order: (column: string, direction?: { ascending?: boolean }) => {
      calls.push(`order:${column}:${direction?.ascending === false ? 'desc' : 'asc'}`);
      return chain;
    },
    limit: (count: number) => {
      calls.push(`limit:${String(count)}`);
      return chain;
    },
    in: (column: string, values: unknown[]) => {
      calls.push(`in:${column}=${values.join(',')}`);
      return chain;
    },
    maybeSingle: async () => {
      calls.push('maybeSingle');
      return options.error
        ? { data: null, error: { message: options.error } }
        : { data: row, error: null };
    },
    // A builder awaited directly, which is how the by-id read finishes.
    then: (resolve: (value: { data: unknown[]; error: { message: string } | null }) => void) => {
      calls.push('then');
      resolve(
        options.error
          ? { data: [], error: { message: options.error } }
          : { data: Array.isArray(row) ? row : row ? [row] : [], error: null },
      );
    },
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = {
    from: (table: string) => {
      calls.push(`from:${table}`);
      return chain;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;
  return { client, calls };
}

const resumableRow = {
  id: assetId,
  master_bucket: 'ayahspring-masters',
  master_key: `${assetId}/video-mp4`,
  mime_type: 'video/mp4',
  byte_size: '34603008',
  purpose: 'library',
  uploaded_by: uploaderId,
};

test('the unfinished upload of this file is found by checksum, size and owner', async () => {
  const { client, calls } = stubLookup(resumableRow);

  const found = await findResumableUpload(client, uploaderId, 'a'.repeat(64), 34_603_008);

  assert.deepEqual(found, {
    assetId,
    masterBucket: 'ayahspring-masters',
    masterKey: `${assetId}/video-mp4`,
    mimeType: 'video/mp4',
    byteSize: 34_603_008,
  });
  assert.deepEqual(calls, [
    'from:media_assets',
    'select:id, master_bucket, master_key, mime_type, byte_size, purpose, uploaded_by',
    `eq:uploaded_by=${uploaderId}`,
    'eq:purpose=library',
    `eq:checksum=${'a'.repeat(64)}`,
    'eq:byte_size=34603008',
    'eq:status=pending',
    'is:deleted_at=null',
    'order:created_at:desc',
    'limit:1',
    'maybeSingle',
  ]);
});

test('the lookup is scoped to the person asking, not to whoever the policy lets see', async () => {
  // Staff may read every row, so without `uploaded_by` a member of staff
  // uploading a file a teacher left unfinished would be handed the teacher's
  // object key to write into.
  const { client, calls } = stubLookup(null);
  await findResumableUpload(client, uploaderId, 'b'.repeat(64), 1024);
  assert.ok(calls.includes(`eq:uploaded_by=${uploaderId}`), calls.join(' '));
});

test('a coursework asset or another uploader is never returned as a library resume', async () => {
  for (const row of [
    { ...resumableRow, purpose: 'coursework' },
    { ...resumableRow, uploaded_by: 'someone-else' },
    { ...resumableRow, purpose: undefined },
  ]) {
    const { client, calls } = stubLookup(row);
    assert.equal(await findResumableUpload(client, uploaderId, 'a'.repeat(64), 34_603_008), null);
    assert.ok(calls.includes('eq:purpose=library'));
  }
});

test('a checksum is lowered before it is looked for', async () => {
  const { client, calls } = stubLookup(null);
  await findResumableUpload(client, uploaderId, 'AB' + 'c'.repeat(62), 1024);
  assert.ok(calls.includes(`eq:checksum=ab${'c'.repeat(62)}`), calls.join(' '));
});

test('a lookup that cannot be made, or that fails, is no upload rather than an error', async () => {
  // The cost of a missed lookup is a duplicate pending row, which is what every
  // attempt used to leave. The cost of a failed one would be a teacher who cannot
  // upload at all.
  const impossible: Array<[string, string, number]> = [
    ['not a digest', 'a'.repeat(64), 0],
    ['a fractional size', 'a'.repeat(64), 1024.5],
    ['above the ceiling', 'a'.repeat(64), MAX_UPLOAD_BYTES + 1],
    ['no owner', 'a'.repeat(64), 1024],
  ];
  for (const [why, checksum, byteSize] of impossible) {
    const { client, calls } = stubLookup(resumableRow);
    const found = await findResumableUpload(
      client,
      why === 'no owner' ? '   ' : uploaderId,
      why === 'not a digest' ? 'nope' : checksum,
      byteSize,
    );
    assert.equal(found, null, why);
    assert.deepEqual(calls, [], `${why} still queried the database`);
  }

  const broken = stubLookup(null, { error: 'could not reach the database' });
  assert.equal(await findResumableUpload(broken.client, uploaderId, 'a'.repeat(64), 1024), null);

  const nothing = stubLookup(null);
  assert.equal(await findResumableUpload(nothing.client, uploaderId, 'a'.repeat(64), 1024), null);
});

test('ending an unfinished upload sends the reason and the id, both trimmed', async () => {
  const { client, calls } = stubRpc();

  const result = await abandonMediaUpload(client, assetId, '  2~upload-7  ', '  stalled in June  ');

  assert.equal(result.ok, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0]?.fn, 'abandon_media_upload');
  assert.deepEqual(calls[0]?.args, {
    p_asset_id: assetId,
    p_upload_id: '2~upload-7',
    p_reason: 'stalled in June',
  });
});

test('ending an upload needs a reason and an id before the database is asked', async () => {
  const refusals: Array<[string, string, RegExp]> = [
    ['  ', '2~upload-7', /Say why in writing/],
    ['x'.repeat(2001), '2~upload-7', /under 2000 characters/],
    ['a reason', '   ', /has no id/],
    ['a reason', 'x'.repeat(513), /not an upload id storage issued/],
  ];
  for (const [reason, uploadId, expected] of refusals) {
    const { client, calls } = stubRpc();
    const result = await abandonMediaUpload(client, assetId, uploadId, reason);
    assert.equal(result.ok, false, `${JSON.stringify(reason)} was accepted`);
    if (!result.ok) assert.match(result.message, expected);
    assert.equal(calls.length, 0, 'a refusal still reached the database');
  }
});

test('the refusals an abandonment can meet each say what to do about them', async () => {
  const cases: Array<[string, RegExp]> = [
    ['only platform staff may abandon an unfinished upload', /Only platform staff/],
    ['abandoning an unfinished upload needs a written reason', /Say why in writing/],
    ['no media asset 9b1c2d3e', /That upload is gone/],
    ['that is not an upload id storage issued', /not an upload id storage issued/],
  ];
  for (const [message, expected] of cases) {
    const { client } = stubRpc({ error: { message } });
    const result = await abandonMediaUpload(client, assetId, '2~upload-7', 'a reason');
    assert.equal(result.ok, false, `${message} was accepted`);
    if (!result.ok) assert.match(result.message, expected);
  }
});

test('the rows behind a bucket listing are read for the ids asked about, once', async () => {
  // Storage lists uploads by object key, so the ids come from a bucket rather than
  // from a query. Reading them through the caller's own client keeps the answer
  // inside RLS: an asset the caller may not see arrives as no row, and the panel
  // shows an upload it cannot name.
  const { client, calls } = stubLookup([
    {
      id: assetId,
      display_name: 'Lesson 3 — Wudu',
      mime_type: 'video/mp4',
      byte_size: '34603008',
      status: 'pending',
      user_profiles: { display_name: 'Teacher One' },
    },
    {
      id: '00000000-0000-4000-8000-000000000000',
      display_name: null,
      mime_type: 'audio/m4a',
      byte_size: 2048,
      status: 'available',
      user_profiles: null,
    },
  ]);
  // Asked for three ids, one of them twice and one of them blank: the query is
  // made once, for the one id that is an id.
  const rows = await fetchMediaAssetsByIds(client, [assetId, assetId, '  ']);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], {
    id: assetId,
    displayName: 'Lesson 3 — Wudu',
    mimeType: 'video/mp4',
    byteSize: 34_603_008,
    status: 'pending',
    uploader: 'Teacher One',
  });
  assert.equal(rows[1]?.displayName, null);
  assert.equal(rows[1]?.uploader, null);
  assert.deepEqual(calls, [
    'from:media_assets',
    // The uploader, named by its constraint: an asset points at user_profiles
    // twice (uploaded_by, purged_by) and PostgREST refuses to guess.
    'select:id, display_name, mime_type, byte_size, status, user_profiles!media_assets_uploaded_by_fkey ( display_name )',
    `in:id=${assetId}`,
    'then',
  ]);
});

test('no ids means no query', async () => {
  const { client, calls } = stubLookup([]);
  assert.deepEqual(await fetchMediaAssetsByIds(client, []), []);
  assert.deepEqual(await fetchMediaAssetsByIds(client, ['   ']), []);
  assert.deepEqual(calls, []);
});

// ---------------------------------------------------------------------------
// The upload allowance (20261229000100): 50 GB of masters per teacher.
// ---------------------------------------------------------------------------

test('an allowance either enforces a number or visibly has none', async () => {
  const off = parseUploadAllowance({
    enforced: false, allowed: true, quotaBytes: null,
    usedBytes: '10737418240', remainingBytes: null, declaredBytes: '0',
  });
  assert.ok(off);
  assert.equal(off.enforced, false);
  assert.equal(off.usedBytes, '10737418240', 'what is stored is still reported');
  // Null, not zero: zero reads as "no space left" and a reader would act on it.
  assert.equal(off.quotaBytes, null);
  assert.equal(off.remainingBytes, null);

  const on = parseUploadAllowance({
    enforced: true, allowed: false, quotaBytes: '53687091200',
    usedBytes: '50000000000', remainingBytes: '3687091200', declaredBytes: '5000000000',
  });
  assert.ok(on);
  assert.equal(on.allowed, false);
  assert.equal(on.quotaBytes, '53687091200');
});

test('a malformed allowance is refused rather than guessed at', async () => {
  assert.equal(parseUploadAllowance(null), null);
  assert.equal(parseUploadAllowance({}), null);
  assert.equal(parseUploadAllowance({ enforced: true }), null);
  // A number where a string belongs is accepted and normalised; a float is not a
  // byte count, so it is dropped rather than rounded into one.
  const mixed = parseUploadAllowance({
    enforced: true, allowed: true, quotaBytes: 53687091200,
    usedBytes: '0', remainingBytes: '53687091200', declaredBytes: '1.5',
  });
  assert.ok(mixed);
  assert.equal(mixed.quotaBytes, '53687091200');
  assert.equal(mixed.declaredBytes, null);
});

test('bytes are formatted in decimal units, from integers', async () => {
  assert.equal(formatBytes('0'), '0 bytes');
  assert.equal(formatBytes('999'), '999 bytes');
  assert.equal(formatBytes('1500'), '1.5 KB');
  assert.equal(formatBytes('53687091200'), '53.6 GB');
  assert.equal(formatBytes('1000000000'), '1.0 GB');
  // Past 2^53, where a Number would quietly lose a byte — and large enough to
  // reach the next unit, so the ladder above is exercised too.
  assert.equal(formatBytes('9007199254740993'), '9007.1 TB');
  assert.equal(formatBytes(null), 'an unknown amount');
  assert.equal(formatBytes('12.5'), 'an unknown amount');
});

test('a refusal names the space left rather than only refusing', async () => {
  const allowance: UploadAllowance = {
    enforced: true,
    allowed: false,
    quotaBytes: '53687091200',
    usedBytes: '50000000000',
    remainingBytes: '3687091200',
    declaredBytes: '5000000000',
  };
  const sentence = describeQuotaRefusal(allowance);
  assert.match(sentence, /5\.0 GB/, 'the file size is not in the sentence');
  assert.match(sentence, /3\.6 GB/, 'the space left is not in the sentence');
  assert.match(sentence, /53\.6 GB/, 'the allowance is not in the sentence');
  assert.match(sentence, /withdraw/i, 'the refusal offers no way forward');

  // Not enforced: say that, rather than inventing a quota of zero.
  assert.match(
    describeQuotaRefusal({ ...allowance, enforced: false, allowed: true, quotaBytes: null }),
    /not accepting/i,
  );
  assert.match(describeQuotaRefusal(null), /not accepting/i);
});
