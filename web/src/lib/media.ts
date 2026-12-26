import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Where the videos live.
 *
 * lesson_resources permits exactly one of `external_url` or `media_asset_id`.
 * The URL path was the only usable one until media_assets had a writer, which
 * meant every video on the platform had to be hotlinked from elsewhere — the
 * opposite of D8, where the masters belong in our own storage and Cloudflare
 * Stream is delivery only.
 *
 * WHAT IS AND IS NOT WIRED HERE
 * -----------------------------
 * Registering an upload target is wired: the database returns the bucket and
 * the object key, and the key is derived server-side so a caller cannot point
 * an asset at somebody else's object.
 *
 * Two things are deliberately NOT wired:
 *
 *   * Transferring the bytes. D8 chose Cloudflare R2 on 2026-10-20, and the
 *     signing lives in `lib/media-r2.ts`; `POST /api/media` puts the two
 *     together. This library still moves no bytes itself.
 *   * Confirmation. `confirm_media_upload()` is staff-only by design — letting
 *     the uploader confirm their own file is the hole this closes. The intended
 *     caller is the storage webhook or a worker that has verified the object
 *     exists and its digest matches.
 *
 * So an upload reaches `pending` and stops there until something trustworthy
 * says otherwise. Lesson-library choices go through database RPCs that list only
 * available, type-matched assets with an available learner rendition and attach
 * under the course-version lock. A direct row insert is guarded by the same
 * eligibility and playback rules.
 */

export type MediaUploadTarget = {
  assetId: string;
  masterBucket: string;
  masterKey: string;
};

export type RegisterUploadInput = {
  /**
   * What the teacher calls this file. Required by the database since
   * 20261211000100: an unnamed row in a media library cannot be identified
   * later, and nobody remembers what the file was.
   */
  displayName: string;
  mimeType: string;
  byteSize: number;
  checksum: string;
  durationSeconds?: number | null;
  storageBackend?: 'r2' | 'supabase' | 's3' | 'local';
};

export type RegisterUploadResult =
  | { ok: true; target: MediaUploadTarget }
  | { ok: false; message: string };

/** The column CHECK is a 64-char lowercase hex SHA-256 digest. */
const SHA256_HEX = /^[a-f0-9]{64}$/;

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024 * 1024; // 8 GiB

/** The column's own limit, so the caller is told here rather than by Postgres. */
export const MAX_DISPLAY_NAME_LENGTH = 200;

/**
 * A size a person can read. Binary units, because the ceilings in this file are
 * binary too: the largest single request storage accepts is 5 GiB less 5 MiB, and
 * calling that 5 GB would overstate it by 365 megabytes of somebody's lesson.
 */
export function readableByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 1024) return `${String(Math.max(0, Math.round(bytes)))} B`;
  const units = ['KiB', 'MiB', 'GiB', 'TiB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 100 ? 0 : 1)} ${units[unit] ?? 'KiB'}`;
}

export function validateRegisterUpload(
  input: RegisterUploadInput,
): RegisterUploadResult {
  if (input.displayName.trim().length === 0)
    return { ok: false, message: 'A file needs a name you will recognise later.' };

  if (input.displayName.trim().length > MAX_DISPLAY_NAME_LENGTH)
    return {
      ok: false,
      message: `A file name cannot be longer than ${MAX_DISPLAY_NAME_LENGTH} characters.`,
    };

  if (input.mimeType.trim().length === 0)
    return { ok: false, message: 'A file needs a type.' };

  if (!Number.isFinite(input.byteSize) || input.byteSize <= 0)
    return { ok: false, message: 'A file needs a size in bytes.' };

  if (input.byteSize > MAX_UPLOAD_BYTES)
    return { ok: false, message: 'That file is larger than 8 GiB.' };

  // Reported here so the uploader reads a sentence rather than a constraint
  // name, and so we never hand the database a digest it will reject.
  if (!SHA256_HEX.test(input.checksum))
    return {
      ok: false,
      message: 'The checksum must be a 64-character lowercase hex SHA-256 digest.',
    };

  if (input.durationSeconds !== undefined && input.durationSeconds !== null) {
    if (!Number.isFinite(input.durationSeconds) || input.durationSeconds < 0)
      return { ok: false, message: 'A duration cannot be negative.' };

    // The column is `integer`, so a fractional value would be silently rounded
    // on the way in. Refusing it here means the caller is told rather than
    // having their number quietly rewritten.
    if (!Number.isInteger(input.durationSeconds))
      return { ok: false, message: 'A duration must be a whole number of seconds.' };
  }

  return { ok: true, target: { assetId: '', masterBucket: '', masterKey: '' } };
}

/**
 * Ask the database for somewhere to put a file.
 *
 * This does not upload anything. It creates a `pending` row and returns the
 * bucket and key the bytes should go to.
 */
export async function registerMediaUpload(
  client: SupabaseClient,
  input: RegisterUploadInput,
): Promise<RegisterUploadResult> {
  const check = validateRegisterUpload(input);
  if (!check.ok) return check;

  const { data, error } = await client.rpc('register_media_upload', {
    p_mime_type: input.mimeType.trim(),
    p_byte_size: input.byteSize,
    p_checksum: input.checksum,
    p_display_name: input.displayName.trim(),
    p_duration_seconds: input.durationSeconds ?? null,
    p_storage_backend: input.storageBackend ?? 'r2',
  });

  if (error) {
    const m = error.message;
    if (/unsupported storage backend/i.test(m))
      return { ok: false, message: 'That storage location is not supported.' };
    if (/SHA-256/i.test(m))
      return {
        ok: false,
        message: 'The checksum must be a 64-character lowercase hex SHA-256 digest.',
      };
    if (/needs a size/i.test(m))
      return { ok: false, message: 'A file needs a size in bytes.' };
    if (/needs a type/i.test(m))
      return { ok: false, message: 'A file needs a type.' };
    if (/needs a name/i.test(m))
      return { ok: false, message: 'A file needs a name you will recognise later.' };
    if (/longer than 200 characters/i.test(m))
      return {
        ok: false,
        message: `A file name cannot be longer than ${MAX_DISPLAY_NAME_LENGTH} characters.`,
      };
    if (/duration cannot be negative/i.test(m))
      return { ok: false, message: 'A duration cannot be negative.' };
    return { ok: false, message: m };
  }

  // The function returns a composite: media_upload_target(asset_id,
  // master_bucket, master_key). PostgREST hands that back as an object.
  const row = data as
    | { asset_id?: string; master_bucket?: string; master_key?: string }
    | null;

  if (!row?.asset_id || !row.master_bucket || !row.master_key)
    return { ok: false, message: 'The upload target came back incomplete.' };

  return {
    ok: true,
    target: {
      assetId: String(row.asset_id),
      masterBucket: String(row.master_bucket),
      masterKey: String(row.master_key),
    },
  };
}

export type MediaAsset = {
  id: string;
  displayName: string;
  mimeType: string;
  byteSize: number;
  durationSeconds: number | null;
  status: 'pending' | 'available' | 'quarantined' | 'deleted';
};

export const MEDIA_STATUS_LABEL: Record<MediaAsset['status'], string> = {
  pending: 'Waiting for confirmation',
  available: 'Ready to use',
  quarantined: 'Quarantined',
  deleted: 'Deleted',
};

/**
 * The caller's own uploads.
 *
 * The SELECT policy is `uploaded_by = current_user_id() OR is_privileged()`, so
 * this returns what the caller is allowed to see and nothing else — no filter
 * here, because that would be deciding something RLS already decided.
 */
export async function fetchMediaAssets(
  client: SupabaseClient,
): Promise<MediaAsset[]> {
  const { data, error } = await client
    .from('media_assets')
    .select('id, display_name, mime_type, byte_size, duration_seconds, status')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((a) => {
    const row = a as Record<string, unknown>;
    const stored = row.display_name;
    return {
    id: String(row.id),
    // Rows written before display_name existed have no name, and saying
    // "video/mp4" is more useful than saying nothing.
    displayName: stored ? String(stored) : String(row.mime_type),
    mimeType: String(row.mime_type),
    byteSize: Number(row.byte_size),
    durationSeconds: row.duration_seconds === null ? null : Number(row.duration_seconds),
    status: row.status as MediaAsset['status'],
    };
  });
}

/** A picker-safe asset: the database has already checked ownership, availability and library eligibility. */
export type LibraryMediaAsset = { id: string; displayName: string; mimeType: string };
export type LibraryMediaKind = 'video' | 'audio';

const LIBRARY_ASSET_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

/** Parse the safe, picker-shaped result; reject bad ids, object coordinates or a non-media MIME. */
export function parseAttachableMediaAssets(raw: unknown): LibraryMediaAsset[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return [];
    const row = value as Record<string, unknown>;
    const id = typeof row.asset_id === 'string' ? row.asset_id : typeof row.id === 'string' ? row.id : '';
    const displayName = typeof row.display_name === 'string'
      ? row.display_name.trim()
      : typeof row.displayName === 'string' ? row.displayName.trim() : '';
    const mimeType = typeof row.mime_type === 'string'
      ? row.mime_type.trim().toLowerCase()
      : typeof row.mimeType === 'string' ? row.mimeType.trim().toLowerCase() : '';
    if (!LIBRARY_ASSET_ID.test(id) || !displayName || (!mimeType.startsWith('video/') && !mimeType.startsWith('audio/'))) return [];
    return [{ id: id.toLowerCase(), displayName, mimeType }];
  });
}

/** The database's picker RPC returns names and MIME types, never storage coordinates. */
export async function fetchAttachableMediaAssets(client: SupabaseClient): Promise<LibraryMediaAsset[]> {
  const { data, error } = await client.rpc('list_attachable_lesson_media', {});
  if (error) throw new Error(error.message);
  if (!Array.isArray(data)) throw new Error('The attachable media list was not a list.');
  return parseAttachableMediaAssets(data);
}

/** A library choice must match the learner resource's actual media kind. */
export function compatibleLibraryAssets(
  assets: readonly LibraryMediaAsset[],
  kind: LibraryMediaKind,
): LibraryMediaAsset[] {
  const prefix = `${kind}/`;
  return assets.filter((asset) => asset.mimeType.trim().toLowerCase().startsWith(prefix));
}

export type AttachMediaInput = {
  lessonId: string;
  assetId: string;
  name: string;
  resourceType?: LibraryMediaKind;
  access?: 'enrolled' | 'public_preview';
};

export type AttachMediaResult =
  | { ok: true }
  | { ok: false; message: string };

/** Use the same atomic, authoritative writer as the curriculum route. */
export async function attachMediaAsset(
  client: SupabaseClient,
  input: AttachMediaInput,
): Promise<AttachMediaResult> {
  if (!input.lessonId) return { ok: false, message: 'That lesson is missing.' };
  if (!input.assetId) return { ok: false, message: 'Pick a file to attach.' };

  const name = input.name.trim();
  if (name.length === 0) return { ok: false, message: 'Give it a name learners will see.' };
  if (name.length > 200) return { ok: false, message: 'Keep the name under 200 characters.' };

  const { data, error } = await client.rpc('attach_lesson_media_asset', {
    p_lesson_id: input.lessonId,
    p_asset_id: input.assetId,
    p_resource_type: input.resourceType ?? 'video',
    p_display_name: name,
    p_access: input.access ?? 'enrolled',
  });
  if (error) {
    if (/media asset is not available for lesson use|coursework cannot be taught from/i.test(error.message)) {
      return { ok: false, message: 'That file is not available to add to this lesson.' };
    }
    if (/locked \(D5\)/i.test(error.message)) {
      return { ok: false, message: 'That version is published and frozen. Create a new version to change it.' };
    }
    if (/only the author/i.test(error.message)) return { ok: false, message: 'Only the author can change this lesson.' };
    return { ok: false, message: error.message };
  }
  if (typeof data !== 'string' || data.length === 0) {
    return { ok: false, message: 'The database did not confirm that the file was attached.' };
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Moderation: holding and withdrawing a master
// ---------------------------------------------------------------------------

export type ModerationAsset = {
  id: string;
  /** Null for a row registered before names were required. */
  displayName: string | null;
  mimeType: string;
  byteSize: number;
  durationSeconds: number | null;
  status: MediaAsset['status'];
  createdAt: string;
  uploader: string | null;
  /**
   * Every copy derived from this master, with the reason a failed one carries.
   *
   * The reason is here because the person who decides whether to retry has to
   * read it: "encode crashed" and "the codec is not supported" call for
   * different answers, and only one of them is worth a second attempt.
   */
  renditions: {
    id: string;
    profile: string;
    status: string;
    failureReason: string | null;
  }[];
};

/**
 * Every upload a staff member may see, newest first.
 *
 * No filter on who uploaded it: the SELECT policy is
 * `uploaded_by = current_user_id() OR is_privileged()`, so on a moderation
 * screen this is everything. Deciding that in a query as well would be deciding
 * it twice, and the second decision is the one that drifts.
 */
export async function fetchMediaModerationQueue(
  client: SupabaseClient,
): Promise<ModerationAsset[]> {
  const { data, error } = await client
    .from('media_assets')
    .select(`id, display_name, mime_type, byte_size, duration_seconds, status, created_at,
             user_profiles!media_assets_uploaded_by_fkey ( display_name ),
             media_renditions ( id, profile, status, failure_reason )`)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => {
    const r = row as Record<string, unknown>;
    const uploader = r.user_profiles as { display_name?: string } | null;
    const renditions =
      (r.media_renditions as
        | { id?: string; profile?: string; status?: string; failure_reason?: string | null }[]
        | null) ?? [];
    return {
      id: String(r.id),
      displayName: r.display_name ? String(r.display_name) : null,
      mimeType: String(r.mime_type),
      byteSize: Number(r.byte_size),
      durationSeconds: r.duration_seconds === null ? null : Number(r.duration_seconds),
      status: r.status as MediaAsset['status'],
      createdAt: String(r.created_at),
      uploader: uploader?.display_name ? String(uploader.display_name) : null,
      renditions: renditions.map((x) => ({
        id: String(x.id ?? ''),
        profile: String(x.profile ?? ''),
        status: String(x.status ?? ''),
        failureReason: x.failure_reason ? String(x.failure_reason) : null,
      })),
    };
  });
}

export type ModerationResult = { ok: true } | { ok: false; message: string };

/** Both actions end access to a file, so both need a reason in writing. */
function requireReason(reason: string): string | null {
  const trimmed = reason.trim();
  if (trimmed.length === 0) return 'Say why in writing. A takedown with no reason cannot be defended later.';
  if (trimmed.length > 2000) return 'Keep the reason under 2000 characters.';
  return null;
}

function mapModerationError(message: string): string {
  if (/only staff may|only platform staff/i.test(message))
    return 'Only platform staff can do that.';
  if (/reason is required|needs a written reason/i.test(message))
    return 'Say why in writing. A takedown with no reason cannot be defended later.';
  if (/only delete your own uploads/i.test(message))
    return 'That file belongs to somebody else.';
  if (/no media asset|not found/i.test(message)) return 'That upload is gone.';
  if (/cannot be quarantined|already/i.test(message))
    return 'That upload has already been dealt with.';
  return message;
}

/**
 * Hold a master for review. It stops being servable immediately, and every
 * rendition derived from it stops with it — `may_play_rendition()` requires the
 * master to be available, so quarantining the master withdraws the copies.
 */
export async function quarantineMediaAsset(
  client: SupabaseClient,
  assetId: string,
  reason: string,
): Promise<ModerationResult> {
  const refusal = requireReason(reason);
  if (refusal) return { ok: false, message: refusal };
  if (!assetId) return { ok: false, message: 'That upload is gone.' };

  const { error } = await client.rpc('quarantine_media_upload', {
    p_asset_id: assetId,
    p_reason: reason.trim(),
  });
  if (error) return { ok: false, message: mapModerationError(error.message) };
  return { ok: true };
}

/**
 * Withdraw a master. Soft delete per D7: the object survives and the row is
 * tombstoned, because a rights request may have to be matched to it afterwards.
 */
export async function withdrawMediaAsset(
  client: SupabaseClient,
  assetId: string,
  reason: string,
): Promise<ModerationResult> {
  const refusal = requireReason(reason);
  if (refusal) return { ok: false, message: refusal };
  if (!assetId) return { ok: false, message: 'That upload is gone.' };

  const { data, error } = await client.rpc('delete_media_asset', {
    p_asset_id: assetId,
    p_reason: reason.trim(),
  });
  if (error) return { ok: false, message: mapModerationError(error.message) };
  if (data === false) return { ok: false, message: 'That upload has already been withdrawn.' };
  return { ok: true };
}

export type ResumableUpload = {
  assetId: string;
  masterBucket: string;
  masterKey: string;
  mimeType: string;
  byteSize: number;
};

/**
 * The unfinished upload of this very file, if the caller has one.
 *
 * Found by checksum and size rather than by anything the browser remembers, which
 * is the only lookup that survives the thing it is for: a closed tab, a reloaded
 * page, a different device. The teacher picks the same file again, the browser
 * hashes it again, and the hash finds the `pending` row the earlier attempt
 * opened — so the second attempt continues the first instead of leaving a
 * duplicate file in the library that will never have bytes behind it.
 *
 * Scoped to `uploaded_by` even though the read policy would already hide somebody
 * else's row from a learner: staff may read every row, and a member of staff
 * uploading a file a teacher left unfinished must not be handed the teacher's
 * object key to write into.
 */
export async function findResumableUpload(
  client: SupabaseClient,
  uploadedBy: string,
  checksum: string,
  byteSize: number,
): Promise<ResumableUpload | null> {
  const digest = checksum.trim().toLowerCase();
  if (!SHA256_HEX.test(digest)) return null;
  if (!Number.isInteger(byteSize) || byteSize < 1 || byteSize > MAX_UPLOAD_BYTES) return null;
  if (!uploadedBy.trim()) return null;

  const { data, error } = await client
    .from('media_assets')
    .select('id, master_bucket, master_key, mime_type, byte_size, purpose, uploaded_by')
    .eq('uploaded_by', uploadedBy)
    .eq('purpose', 'library')
    .eq('checksum', digest)
    .eq('byte_size', byteSize)
    .eq('status', 'pending')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  // A lookup that fails is not worth failing an upload over: the caller registers
  // a new row and the teacher's file goes up anyway. The cost is a duplicate
  // pending row, which is what happened every time before this existed.
  if (error || !data) return null;

  const row = data as Record<string, unknown>;
  // Defense in depth: staff visibility and a matching digest are not authority
  // to resume someone else's upload or repurpose a coursework upload.
  if (row.purpose !== 'library' || row.uploaded_by !== uploadedBy) return null;
  return {
    assetId: String(row.id),
    masterBucket: String(row.master_bucket),
    masterKey: String(row.master_key),
    mimeType: String(row.mime_type),
    byteSize: Number(row.byte_size),
  };
}

export type UploadSummary = {
  id: string;
  displayName: string | null;
  mimeType: string;
  byteSize: number;
  status: MediaAsset['status'];
  uploader: string | null;
};

/**
 * The rows behind a list of asset ids, for a screen that learned the ids
 * somewhere else.
 *
 * The unfinished-upload panel is the reason this exists: storage lists uploads by
 * object key, and the key is derived from the asset's id, so the ids come from a
 * bucket rather than from a query. Reading the rows through the caller's own
 * client keeps the answer inside RLS — a caller who may not see an asset gets no
 * row for it, and the panel shows an upload it cannot name rather than somebody's
 * file.
 */
export async function fetchMediaAssetsByIds(
  client: SupabaseClient,
  ids: string[],
): Promise<UploadSummary[]> {
  const wanted = [...new Set(ids.filter((id) => id.trim() !== ''))];
  if (wanted.length === 0) return [];

  const { data, error } = await client
    .from('media_assets')
    .select('id, display_name, mime_type, byte_size, status, user_profiles!media_assets_uploaded_by_fkey ( display_name )')
    .in('id', wanted);

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => {
    const r = row as Record<string, unknown>;
    const uploader = r.user_profiles as { display_name?: string } | null;
    return {
      id: String(r.id),
      displayName: r.display_name ? String(r.display_name) : null,
      mimeType: String(r.mime_type),
      byteSize: Number(r.byte_size),
      status: r.status as MediaAsset['status'],
      uploader: uploader?.display_name ? String(uploader.display_name) : null,
    };
  });
}

/** Storage's own cap on a listing page, so a caller cannot ask for the bucket. */
export const MAX_LISTED_IDS = 500;

/**
 * Records the decision to end an upload nobody finished.
 *
 * The parts themselves are deleted by the caller in storage — SQL cannot reach a
 * bucket — and the order is deliberate: the decision is written down first, so a
 * storage refusal leaves a record of what was asked for and why, while the
 * opposite order would leave a deletion with no audit entry whenever the write
 * failed. Storage also ends an incomplete upload on its own lifecycle after seven
 * days, so what is being recorded is somebody choosing not to wait.
 *
 * No row changes. An unfinished upload says nothing about the asset: it may still
 * be `pending` and about to be resumed by the teacher who owns it, or `available`
 * because a later attempt succeeded and these are the parts of an earlier one.
 */
export async function abandonMediaUpload(
  client: SupabaseClient,
  assetId: string,
  uploadId: string,
  reason: string,
): Promise<ModerationResult> {
  const refusal = requireReason(reason);
  if (refusal) return { ok: false, message: refusal };
  if (!assetId) return { ok: false, message: 'That upload is gone.' };

  const trimmedId = uploadId.trim();
  if (!trimmedId) return { ok: false, message: 'That upload has no id, so there is nothing to end.' };
  if (trimmedId.length > 512) {
    return { ok: false, message: 'That is not an upload id storage issued.' };
  }

  const { error } = await client.rpc('abandon_media_upload', {
    p_asset_id: assetId,
    p_upload_id: trimmedId,
    p_reason: reason.trim(),
  });
  if (error) return { ok: false, message: mapModerationError(error.message) };
  return { ok: true };
}

/**
 * Why a rendition failed, translated into something a person can act on.
 *
 * The database refuses a retry in five different ways and each refusal means a
 * different next step, so they do not collapse into one sentence.
 */
function mapRetryError(message: string): string {
  if (/only platform staff/i.test(message)) return 'Only platform staff can do that.';
  if (/needs a written reason/i.test(message))
    return 'Say why a second attempt will work. A retry with no reason is a guess.';
  if (/no rendition/i.test(message)) return 'That rendition is gone.';
  if (/has been withdrawn/i.test(message))
    return 'The master has been withdrawn, so there is nothing to encode from.';
  if (/nothing to encode from yet/i.test(message))
    return 'The master is held for review, so there is nothing to encode from yet.';
  if (/is not waiting for a retry/i.test(message))
    return 'Only a rendition that failed can be retried.';
  return message;
}

/**
 * Put a failed rendition back in the queue.
 *
 * A reason is required, in writing, for the same reason a takedown needs one:
 * this is the record of somebody deciding that the failure was not the master's
 * fault. It is also what stops a retry becoming a loop — a worker that retried
 * on its own would spend encode time forever on a file that genuinely cannot be
 * encoded, and nobody would ever read the reason.
 *
 * The row keeps its id and its derived object key, so the next encode overwrites
 * the file that was never confirmed rather than orphaning it.
 */
export async function retryMediaRendition(
  client: SupabaseClient,
  renditionId: string,
  reason: string,
): Promise<ModerationResult> {
  const trimmed = reason.trim();
  if (trimmed.length === 0)
    return { ok: false, message: 'Say why a second attempt will work. A retry with no reason is a guess.' };
  if (trimmed.length > 2000) return { ok: false, message: 'Keep the reason under 2000 characters.' };
  if (!renditionId) return { ok: false, message: 'That rendition is gone.' };

  const { error } = await client.rpc('retry_media_rendition', {
    p_rendition_id: renditionId,
    p_reason: trimmed,
  });
  if (error) return { ok: false, message: mapRetryError(error.message) };
  return { ok: true };
}

// ---------------------------------------------------------------------------
// How much room is left (20261229000100: 50 GB of masters per teacher)
//
// The rule lives in the database — `media_upload_allowance()` decides, because
// whether an upload fits is a question about rows, and a number that can be
// checked in two places will eventually disagree with itself. What is left here
// is turning its figures into a sentence, and doing it in integers: every byte
// count arrives as a decimal string because a file can be larger than 2^53.
// ---------------------------------------------------------------------------

export type UploadAllowance = {
  enforced: boolean;
  allowed: boolean;
  /** Null when the control is off: no number, rather than a number of zero. */
  quotaBytes: string | null;
  usedBytes: string | null;
  remainingBytes: string | null;
  declaredBytes: string | null;
};

const bytes = (raw: unknown): string | null => {
  if (typeof raw === 'string' && /^[0-9]+$/.test(raw.trim())) return raw.trim();
  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 0) return String(Math.trunc(raw));
  return null;
};

/** Parse the RPC's jsonb without trusting its shape. */
export function parseUploadAllowance(raw: unknown): UploadAllowance | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.enforced !== 'boolean' || typeof r.allowed !== 'boolean') return null;
  return {
    enforced: r.enforced,
    allowed: r.allowed,
    quotaBytes: bytes(r.quotaBytes),
    usedBytes: bytes(r.usedBytes),
    remainingBytes: bytes(r.remainingBytes),
    declaredBytes: bytes(r.declaredBytes),
  };
}

/**
 * A byte count a person can read.
 *
 * Decimal GB, not GiB: the quota is 50 GB as a decision, and "46.6 GB of 50 GB"
 * is a sentence the person who set the number will recognise. The exact byte
 * figure stays available in the JSON for anyone who needs it.
 */
export function formatBytes(raw: string | null): string {
  if (raw === null || !/^[0-9]+$/.test(raw)) return 'an unknown amount';
  const value = BigInt(raw);
  const units: [bigint, string][] = [
    [1_000_000_000_000n, 'TB'],
    [1_000_000_000n, 'GB'],
    [1_000_000n, 'MB'],
    [1_000n, 'KB'],
  ];
  for (const [size, label] of units) {
    if (value >= size) {
      // One decimal, computed in integers: no float rounding of a byte count.
      const tenths = (value * 10n) / size;
      return `${tenths / 10n}.${tenths % 10n} ${label}`;
    }
  }
  return `${value} bytes`;
}

/**
 * What to tell a teacher whose upload does not fit.
 *
 * Names the space left, because "quota exceeded" without a figure is a dead end
 * — it tells somebody they cannot do the thing and not what they can do instead.
 */
export function describeQuotaRefusal(allowance: UploadAllowance | null): string {
  if (!allowance || !allowance.enforced) {
    return 'Storage is not accepting this upload right now.';
  }
  const remaining = formatBytes(allowance.remainingBytes);
  const quota = formatBytes(allowance.quotaBytes);
  const declared = formatBytes(allowance.declaredBytes);
  return `This file is ${declared} and ${remaining} of your ${quota} allowance is free. `
    + 'Withdraw a file you no longer need, or upload a smaller one.';
}
