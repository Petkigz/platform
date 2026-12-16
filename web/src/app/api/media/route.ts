import { parseCourseworkUploadTarget } from '@/lib/coursework-upload-target';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/env';
import {
  MAX_PART_UPLOAD_SECONDS,
  R2NotConfiguredError,
  R2RequestError,
  presignMasterUpload,
  readR2Config,
} from '@/lib/media-r2';
import {
  MAX_PARTS_PER_BATCH,
  abortMasterMultipart,
  completeMasterMultipart,
  initiateMasterMultipart,
  resumeMasterMultipart,
  signMasterPartUploads,
} from '@/lib/media-multipart';
import {
  describeQuotaRefusal,
  findResumableUpload,
  parseUploadAllowance,
  registerMediaUpload,
} from '@/lib/media';
import { shouldUploadInParts } from '@/lib/browser-upload';
import { confirmMediaUpload } from '@/lib/media-verify';
import { confirmCourseworkUploadWithScan } from '@/lib/coursework-upload-scan';
import { mapCourseworkUploadError } from '@/lib/coursework-refusal';
import { privateNoStore } from '@/lib/private-response';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// One bounded (25 MiB) malware scan at a time per Node process. This is not a
// cross-instance rate limit; the deployed scanner/runtime still needs its own
// capacity and isolation controls before either coursework flag can be enabled.
let runningCourseworkScans = 0;
const MAX_CONCURRENT_COURSEWORK_SCANS = 1;

type Payload = {
  action?: unknown;
  /** What the teacher calls the file; required by the database. */
  displayName?: unknown;
  mimeType?: unknown;
  byteSize?: unknown;
  checksum?: unknown;
  durationSeconds?: unknown;
  assetId?: unknown;
  /**
   * How the browser intends to send the bytes. 'multipart' registers the row
   * without signing a single-PUT URL, which the browser would never use.
   */
  transport?: unknown;
  /** Coursework: the draft submission a file is being handed in against. */
  submissionId?: unknown;
  /** Echoed back by the browser; minted by storage, never invented here. */
  uploadId?: unknown;
  partNumbers?: unknown;
  parts?: unknown;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
// Upload responses can contain bearer URLs and private file metadata.
const privateJson = (body: unknown, init?: ResponseInit) => privateNoStore(NextResponse.json(body, init));
const fail = (message: string, status: number) => privateJson({ ok: false, message }, { status });

/** Every action this route answers. Anything else is a 400, not a guess. */
const ACTIONS = [
  'request_upload',
  // Handing in coursework. Two actions rather than a second route, because this
  // is the one place a presigned PUT is minted and a second place would be a
  // second set of signing mistakes.
  'request_coursework_upload',
  'retry_coursework_upload',
  'confirm_coursework_upload',
  'resume_upload',
  'confirm_upload',
  'initiate_multipart',
  'sign_parts',
  'complete_multipart',
  'abort_multipart',
] as const;

const MULTIPART_ACTIONS = ['initiate_multipart', 'sign_parts', 'complete_multipart', 'abort_multipart'];

/** Storage's ids are short; this only stops a request body from being a payload. */
const MAX_UPLOAD_ID_LENGTH = 512;

const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/**
 * The ingest half of the byte path D8 chose: a teacher declares what they are
 * about to send, the database opens a `pending` row and derives the object key,
 * and this route turns that key into a short-lived URL the browser uploads to
 * directly. Bytes never pass through the web server, and nothing becomes
 * `available` until a privileged confirmation says the object really arrived.
 *
 * `resume_upload` is the other half of an interrupted transfer. A closed tab used
 * to cost the whole file, because the upload id lives in storage and nothing here
 * recorded it: a second attempt registered a second row and started again, leaving
 * the first attempt's parts in the bucket and a duplicate `pending` file in the
 * teacher's library. So the lookup is by checksum and size — the only two facts
 * that survive a reload — and the parts already in storage are read back from
 * storage, rather than trusted from a browser's memory of what it sent.
 *
 * The same route also carries the multipart half of the upload, for a file too
 * big for one presigned PUT — storage caps a single PUT at 5 GiB less 5 MiB and
 * the database accepts 8 GiB, so without it the browser path refused files the
 * schema would take. The browser still PUTs the bytes direct to storage; what
 * changes is that opening, assembling and abandoning the upload are server calls,
 * so the XML and any URL that could finish or cancel an upload stay here. See
 * `lib/media-multipart.ts` for the reasoning and for what is deliberately not
 * here yet (an in-flight upload is not recorded on the row, so a reload starts
 * again).
 *
 * What is NOT here, deliberately:
 * - No playback or download URL. A learner is served a rendition and never a
 *   master, so those live in `/api/media/playback` and `/api/media/download`
 *   and read `media_renditions`, not this table.
 * - No path to `available`. Completing a multipart upload makes the object exist;
 *   the row is still `pending` until a privileged confirmation has looked at the
 *   object in storage, exactly as for a single PUT.
 *
 * The per-file ceiling is enforced by `registerMediaUpload` in `lib/media.ts`
 * (`MAX_UPLOAD_BYTES`, 8 GiB). What still does not exist is a cumulative
 * per-teacher quota, which is the open decision under `platform.cost_controls`.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail('Storage is not configured on this deployment.', 503);

  const body = (await request.json().catch(() => null)) as Payload | null;
  const action = typeof body?.action === 'string' ? body.action : '';
  if (!ACTIONS.includes(action as (typeof ACTIONS)[number])) {
    return fail('Unknown media action.', 400);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return fail('Sign in to upload media.', 401);

  // Every action needs storage configured: one registers and signs an upload URL,
  // one has to look at the object before it may confirm it, and the multipart
  // actions sign or send requests to storage themselves.
  const config = readR2Config();
  if (!config) {
    // Not a 500: this deployment has no R2 credentials, which is the expected
    // state until they are issued. The message says what is missing.
    return fail(new R2NotConfiguredError().message, 503);
  }

  // ---------------------------------------------------------------------------
  // Coursework: a learner's hand-in
  // ---------------------------------------------------------------------------
  // Deliberately not the quota path. `media_upload_allowance()` counts a
  // teacher's masters against 50 GB, and a household photographing three pages
  // of homework is not consuming storage the platform budgeted for a teacher.
  // The limit that governs here is the assignment's own: 25 MiB, checked by the
  // database before this line signs anything.
  if (action === 'request_coursework_upload' || action === 'retry_coursework_upload') {
    if (!isServiceRoleConfigured()) return fail('Coursework upload confirmation is not configured on the server. Please contact the platform owner before uploading.', 503);
    const submissionId = asText(body?.submissionId);
    if (!UUID.test(submissionId)) return fail('Choose the draft this file belongs to.', 400);

    const retryAsset = asText(body?.assetId);
    if (action === 'retry_coursework_upload' && !UUID.test(retryAsset)) return fail('Choose the pending file to retry.', 400);
    const registered = action === 'retry_coursework_upload'
      ? await supabase.rpc('retry_coursework_upload_target', {
          p_asset_id: retryAsset,
          p_submission_id: submissionId,
          p_mime_type: asText(body?.mimeType).toLowerCase(),
          p_byte_size: Number(body?.byteSize),
          p_checksum: asText(body?.checksum).toLowerCase(),
        })
      : await supabase.rpc('register_coursework_upload', {
          p_submission_id: submissionId,
          p_display_name: asText(body?.displayName),
          p_mime_type: asText(body?.mimeType).toLowerCase(),
          p_byte_size: Number(body?.byteSize),
          p_checksum: asText(body?.checksum).toLowerCase(),
        });

    if (registered.error) {
      // Every refusal here is a sentence written for the person reading it — the
      // size cap, the type list, the ten-file limit, a closed task — so it is
      // passed through rather than replaced with a generic one.
      //
      // It also carries a code, because the learner's page says the reason in
      // the reader's language and cannot do that from an English sentence.
      const message = registered.error.message;
      const refusal = mapCourseworkUploadError(message);
      return privateJson(
        { ok: false, ...(refusal.code ? { code: refusal.code } : {}), message },
        { status: refusal.status },
      );
    }

    // Never sign an ambiguous or mismatched database response. A failed response
    // can still have registered a pending declaration; the UI asks for a refresh.
    const target = parseCourseworkUploadTarget(registered.data,
      action === 'retry_coursework_upload' ? retryAsset : undefined);
    if (!target) return fail('The upload could not be opened.', 500);
    const { assetId, bucket, key } = target;
    if (bucket !== config.mastersBucket) {
      return fail(
        `Storage is misconfigured: the database derived "${bucket}" but this deployment signs for "${config.mastersBucket}".`,
        503,
      );
    }

    try {
      const signed = presignMasterUpload(config, key, {
        contentType: asText(body?.mimeType).toLowerCase(),
        // R2 atomically refuses a second PUT while the object exists. Signing
        // this header keeps a holder of the URL from removing the condition.
        createOnly: true,
      });
      return privateJson({
        ok: true,
        data: {
          assetId,
          transport: 'single' as const,
          method: signed.method,
          uploadUrl: signed.url,
          requiredHeaders: signed.requiredHeaders,
          expiresInSeconds: signed.expiresInSeconds,
        },
      });
    } catch (error) {
      if (error instanceof R2RequestError) return fail(error.message, 400);
      throw error;
    }
  }

  if (action === 'confirm_coursework_upload') {
    const assetId = asText(body?.assetId);
    if (!UUID.test(assetId)) return fail('That is not a file.', 400);
    if (!isServiceRoleConfigured()) return fail('Coursework scan confirmation is not configured on the server. Please contact the platform owner.', 503);

    const socketPath = process.env.COURSEWORK_CLAMAV_SOCKET?.trim() ?? '';
    if (!socketPath || !socketPath.startsWith('/') || socketPath.includes('\0')) {
      return fail('The local coursework scanner is not configured. The file was not made available.', 503);
    }
    if (runningCourseworkScans >= MAX_CONCURRENT_COURSEWORK_SCANS) {
      return fail('The local coursework scanner is busy. Try again later.', 503);
    }

    runningCourseworkScans++;
    try {
      const admin = createAdminClient();
      const outcome = await confirmCourseworkUploadWithScan({
        client: admin,
        actorId: user.id,
        assetId,
        config,
        socketPath,
      });
      if (!outcome.ok) return fail(outcome.message, outcome.status);

      return privateJson(
        {
          ok: true,
          data: {
            assetId,
            attachmentId: outcome.attachmentId,
            available: true,
            verifiedBytes: outcome.scannedBytes,
            contentVerified: true,
            malwareScanned: true,
          },
        },
        { status: 200 },
      );
    } finally {
      runningCourseworkScans--;
    }
  }

  // Before anything is signed: does it fit? The rule is in the database —
  // `media_upload_allowance()` counts master bytes per uploader and is off unless
  // `platform.cost_controls` is on — because whether a file fits is a question
  // about rows, and a number checked in two places eventually disagrees with
  // itself. This route only turns the answer into a 413 with the space left in
  // it, which is the one thing the database cannot say in a person's units.
  //
  // `request_upload` asks about the bytes it is about to declare. A multipart
  // upload has already registered its asset by the time it is initiated, so those
  // bytes are inside `used` — asking for zero new bytes verifies the allowance
  // still holds rather than counting the file twice.
  if (action === 'request_upload' || action === 'initiate_multipart') {
    const declared = action === 'request_upload' ? Number(body?.byteSize ?? 0) : 0;
    const { data: allowanceData, error: allowanceError } = await supabase.rpc(
      'media_upload_allowance',
      { p_declared_bytes: Number.isFinite(declared) && declared > 0 ? Math.trunc(declared) : 0 },
    );
    if (allowanceError) return fail(allowanceError.message, 500);
    const allowance = parseUploadAllowance(allowanceData);
    if (allowance && allowance.enforced && !allowance.allowed) {
      return fail(describeQuotaRefusal(allowance), 413);
    }
  }

  if (action === 'resume_upload') {
    // The digest the browser just computed and the size it just read. Scoped to
    // this user inside lib/media.ts, because staff may read every row and must not
    // be handed somebody else's object key to write into.
    const found = await findResumableUpload(
      supabase,
      user.id,
      asText(body?.checksum).toLowerCase(),
      Number(body?.byteSize),
    );
    if (!found) return privateJson({ ok: true, data: { found: false } });

    if (found.masterBucket !== config.mastersBucket) {
      return fail(
        `Storage is misconfigured: the row records "${found.masterBucket}" but this deployment ` +
          `signs for "${config.mastersBucket}".`,
        503,
      );
    }

    // The threshold lives in lib/browser-upload.ts and is not repeated here: a
    // rule in two places is a rule enforced in one of them.
    if (!shouldUploadInParts(found.byteSize)) {
      try {
        const signed = presignMasterUpload(config, found.masterKey, {
          contentType: found.mimeType,
        });
        return privateJson({
          ok: true,
          data: {
            found: true,
            assetId: found.assetId,
            transport: 'single' as const,
            key: found.masterKey,
            bucket: found.masterBucket,
            method: signed.method,
            uploadUrl: signed.url,
            requiredHeaders: signed.requiredHeaders,
            expiresInSeconds: signed.expiresInSeconds,
            expiresAt: signed.expiresAt,
          },
        });
      } catch (error) {
        if (error instanceof R2RequestError) return fail(error.message, 400);
        throw error;
      }
    }

    const resumed = await resumeMasterMultipart(supabase, found.assetId, { config });
    if (!resumed.ok) return fail(resumed.message, resumed.status);
    return privateJson({
      ok: true,
      data: {
        found: true,
        assetId: found.assetId,
        transport: 'multipart' as const,
        uploadId: resumed.value.uploadId,
        partBytes: resumed.value.partBytes,
        partCount: resumed.value.partCount,
        uploadedParts: resumed.value.uploadedParts,
        uploadedBytes: resumed.value.uploadedBytes,
        note: resumed.value.note,
        partUrlSeconds: MAX_PART_UPLOAD_SECONDS,
      },
    });
  }

  if (MULTIPART_ACTIONS.includes(action)) {
    return multipart(action, asText(body?.assetId), body, supabase, config);
  }

  if (action === 'confirm_upload') {
    const assetId = typeof body?.assetId === 'string' ? body.assetId.trim() : '';
    if (!UUID.test(assetId)) return fail('That is not a media asset.', 400);

    // Through lib/media-verify.ts rather than a bare rpc here: confirming means
    // having seen the object in storage, and a second path that skipped the
    // looking would be a second, laxer rule for the same outcome. (The bare call
    // also mapped the SQL's "only staff may confirm an upload" to a 409, because
    // the regex it tested against was a different sentence.)
    const outcome = await confirmMediaUpload(supabase, assetId, { config });
    if (!outcome.ok) return fail(outcome.message, outcome.status);

    return privateJson(
      {
        ok: true,
        data: {
          assetId: outcome.assetId,
          available: true,
          verifiedBytes: outcome.verifiedBytes,
        },
      },
      { status: 200 },
    );
  }

  // Checked before the row is opened: an unknown transport would otherwise leave
  // a `pending` row behind for a request that was never going to upload anything.
  const transport = typeof body?.transport === 'string' ? body.transport.trim().toLowerCase() : 'single';
  if (transport !== 'single' && transport !== 'multipart') {
    return fail('Unknown upload transport.', 400);
  }

  // Through lib/media.ts rather than a second validator here: that library
  // already refuses a fractional duration and anything over MAX_UPLOAD_BYTES,
  // and a rule that exists in two places is a rule enforced in one of them.
  const mimeType = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
  const registered = await registerMediaUpload(supabase, {
    displayName: typeof body?.displayName === 'string' ? body.displayName : '',
    mimeType,
    byteSize: typeof body?.byteSize === 'number' ? body.byteSize : Number(body?.byteSize),
    checksum: typeof body?.checksum === 'string' ? body.checksum : '',
    durationSeconds:
      body?.durationSeconds === null || body?.durationSeconds === undefined || body?.durationSeconds === ''
        ? null
        : Number(body.durationSeconds),
    // 'r2' is the backend D8 chose on 2026-10-20. Named explicitly so a change
    // of default in SQL cannot silently move uploads somewhere else.
    storageBackend: 'r2',
  });
  if (!registered.ok) return fail(registered.message, 400);

  const { assetId, masterBucket: bucket, masterKey: key } = registered.target;
  if (bucket !== config.mastersBucket) {
    // Two places name this bucket. Refusing is better than signing a URL for a
    // bucket the database will never record the object in.
    return fail(
      `Storage is misconfigured: the database derived "${bucket}" but this deployment signs for "${config.mastersBucket}".`,
      503,
    );
  }

  if (transport === 'multipart') {
    // No presigned PUT is minted. The browser will ask for part URLs instead, and
    // a single-PUT URL nobody uses is still a live credential for an hour that can
    // write the whole file to that key.
    return privateJson(
      { ok: true, data: { assetId, key, bucket, transport: 'multipart' } },
      { status: 200 },
    );
  }

  try {
    const signed = presignMasterUpload(config, key, { contentType: mimeType });
    return privateJson({
      ok: true,
      data: {
        assetId,
        key,
        bucket,
        transport: 'single',
        method: signed.method,
        uploadUrl: signed.url,
        // The signature covers the content type, so the upload fails unless the
        // browser sends exactly this. That is how the type the teacher declared
        // stays the type that arrives.
        requiredHeaders: signed.requiredHeaders,
        expiresInSeconds: signed.expiresInSeconds,
        expiresAt: signed.expiresAt,
      },
    }, { status: 200 });
  } catch (error) {
    if (error instanceof R2RequestError) return fail(error.message, 400);
    throw error;
  }
}

/**
 * The four multipart actions, in one place because they share their checks: a
 * real asset id, an upload id that came from storage, and a row the caller may
 * still see. Each delegates to `lib/media-multipart.ts`, which reads the row on
 * the caller's own client and maps storage's answers to statuses; this function
 * only decides what a request body may say.
 */
async function multipart(
  action: string,
  assetId: string,
  body: Payload | null,
  supabase: Awaited<ReturnType<typeof createClient>>,
  config: NonNullable<ReturnType<typeof readR2Config>>,
) {
  if (!UUID.test(assetId)) return fail('That is not a media asset.', 400);

  // `initiate` is the one action with no upload yet: it is the call that mints it.
  const uploadId = action === 'initiate_multipart' ? '' : asText(body?.uploadId);
  if (action !== 'initiate_multipart') {
    if (!uploadId) return fail('That upload has no id, so it cannot be continued.', 400);
    if (uploadId.length > MAX_UPLOAD_ID_LENGTH) {
      return fail('That is not an upload id this deployment issued.', 400);
    }
  }

  if (action === 'initiate_multipart') {
    const outcome = await initiateMasterMultipart(supabase, assetId, { config });
    if (!outcome.ok) return fail(outcome.message, outcome.status);
    return privateJson({
      ok: true,
      data: {
        assetId,
        uploadId: outcome.value.uploadId,
        partBytes: outcome.value.partBytes,
        partCount: outcome.value.partCount,
        // So the browser signs the next batch before this one expires rather than
        // working out a window of its own.
        partUrlSeconds: MAX_PART_UPLOAD_SECONDS,
      },
    });
  }

  if (action === 'sign_parts') {
    const requested = body?.partNumbers;
    if (!Array.isArray(requested) || requested.length === 0) {
      return fail('Say which parts to sign.', 400);
    }
    if (requested.length > MAX_PARTS_PER_BATCH) {
      return fail(
        `At most ${String(MAX_PARTS_PER_BATCH)} part URLs at a time; an upload signs more as it goes.`,
        400,
      );
    }
    if (!requested.every((part) => typeof part === 'number' && Number.isInteger(part) && part > 0)) {
      return fail('Parts are numbered from one, in whole numbers.', 400);
    }
    const outcome = await signMasterPartUploads(
      supabase,
      assetId,
      uploadId,
      requested as number[],
      { config },
    );
    if (!outcome.ok) return fail(outcome.message, outcome.status);
    return privateJson({ ok: true, data: { assetId, uploadId, parts: outcome.value.parts } });
  }

  if (action === 'complete_multipart') {
    const sent = body?.parts;
    if (!Array.isArray(sent) || sent.length === 0) {
      return fail('Say which parts arrived, and the ETag storage gave each one.', 400);
    }
    const parts: { partNumber: number; etag: string }[] = [];
    for (const part of sent) {
      const record = part as { partNumber?: unknown; etag?: unknown };
      if (
        typeof record?.partNumber !== 'number' ||
        !Number.isInteger(record.partNumber) ||
        typeof record?.etag !== 'string' ||
        !record.etag.trim()
      ) {
        return fail('Each part needs its number and the ETag storage returned for it.', 400);
      }
      parts.push({ partNumber: record.partNumber, etag: record.etag });
    }
    const outcome = await completeMasterMultipart(supabase, assetId, uploadId, parts, { config });
    if (!outcome.ok) return fail(outcome.message, outcome.status);
    return privateJson({
      ok: true,
      data: {
        assetId,
        uploadId,
        etag: outcome.value.etag,
        byteSize: outcome.value.byteSize,
        // Assembled, not published. A privileged confirmation still has to look
        // at the object before the row leaves `pending`.
        available: false,
      },
    });
  }

  const outcome = await abortMasterMultipart(supabase, assetId, uploadId, { config });
  if (!outcome.ok) return fail(outcome.message, outcome.status);
  return privateJson({ ok: true, data: { assetId, uploadId, aborted: true } });
}
