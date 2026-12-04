// Where the videos actually live.
//
// lesson_resources permits two sources: external_url and media_asset_id. Until
// now only the URL was usable, because media_assets had no writer — so every
// video had to be hotlinked from elsewhere, the opposite of D8.
//
// The hole found while probing this, and now closed:
//
//   The UPDATE policy was `uploaded_by = current_user_id() OR is_privileged()`
//   with no column restriction. Verified directly before writing any code: an
//   uploader inserted a row with status='pending', ran
//   `update media_assets set status='available'` on it, and the update landed.
//   No bytes were ever uploaded. The whole pending/available state machine could
//   be bypassed by the person with the most reason to bypass it.
//
// The test below re-runs that exact sequence and requires it to fail.

export async function run(ctx) {
  const {
    q, test, assert, rejects,
    asUser, newUser, newProfile, newInstructor, bootstrapAdmin,
    newCourse, newVersion, newSection, newLesson,
  } = ctx;

  const admin    = await bootstrapAdmin('media-admin@example.com');
  const teacher  = await newInstructor('media-teacher@example.com', admin);
  await newProfile(teacher, 'Teacher');
  const otherTeacher = await newInstructor('media-other-teacher@example.com', admin);
  await newProfile(otherTeacher, 'Other Teacher');

  const SHA = 'a'.repeat(64);

  /** Act as a user and COMMIT. The functions read the actor from the session. */
  async function asActor(actor, sql, params) {
    await q('begin');
    await q(`select set_config('request.jwt.claims', $1, true)`,
      [JSON.stringify({ sub: actor, role: 'authenticated' })]);
    await q('set local role authenticated');
    let r;
    try {
      r = await q(sql, params);
    } catch (e) {
      await q('rollback');
      throw e;
    }
    await q('commit');
    return r;
  }

  // Trigger-focused fixtures retain an end-user JWT claim but stay as the
  // database owner, so they can exercise a guard behind revoked table grants.
  async function asDatabaseOwner(actor, sql, params) {
    await q('begin');
    await q(`select set_config('request.jwt.claims', $1, true)`,
      [JSON.stringify({ sub: actor, role: 'authenticated' })]);
    try {
      const result = await q(sql, params);
      await q('commit');
      return result;
    } catch (e) {
      await q('rollback');
      throw e;
    }
  }

  const register = (who, opts = {}) =>
    asActor(who, 'select * from public.register_media_upload($1,$2,$3,$4,$5,$6)', [
      opts.mime ?? 'video/mp4',
      opts.bytes ?? 1048576,
      opts.checksum ?? SHA,
      // Required, not defaulted: see 20261211000100_media_asset_display_name.sql.
      // It sits before the two optional parameters because Postgres will not
      // accept a required one after an optional one.
      'name' in opts ? opts.name : 'Lesson recording',
      opts.duration ?? 600,
      opts.backend ?? 'r2',
    ]);

  async function readyAsset(who = teacher, { mime = 'video/mp4', name = 'Lesson recording' } = {}) {
    const master = (await register(who, { mime, name })).rows[0];
    await asActor(admin, 'select public.confirm_media_upload($1)', [master.asset_id]);
    const profile = mime.toLowerCase().startsWith('audio/') ? 'audio' : '480p';
    const width = profile === 'audio' ? null : 854;
    const height = profile === 'audio' ? null : 480;
    const rendition = (await asActor(admin,
      'select * from public.register_media_rendition($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [master.asset_id, profile, mime, 1048576, width, height, 1200, 600, null])).rows[0];
    await asActor(admin, 'select public.confirm_media_rendition($1)', [rendition.rendition_id]);
    return { ...master, rendition_id: rendition.rendition_id, profile };
  }

  async function lessonFor(author = teacher) {
    const course = await newCourse(author, { status: 'active' });
    const version = await newVersion(course, author);
    const section = await newSection(version);
    const lesson = await newLesson(section);
    return { course, version, section, lesson };
  }

  const statusOf = async (assetId) =>
    (await q('select status, deleted_at, master_key, master_bucket from public.media_assets where id=$1',
      [assetId])).rows[0];

  // -------------------------------------------------------------------
  console.log('\nRegistering an upload');
  // -------------------------------------------------------------------

  await test('an uploader registers a pending upload and is told where to put it', async () => {
    const r = (await register(teacher)).rows[0];

    assert(r.asset_id, 'no asset id returned');
    assert(r.master_bucket === 'ayahspring-masters',
      `bucket was ${r.master_bucket}`);
    assert(typeof r.master_key === 'string' && r.master_key.length > 0,
      'no object key returned');

    const row = await statusOf(r.asset_id);
    assert(row.status === 'pending', `status was ${row.status}, expected pending`);
    assert(row.deleted_at === null, 'a new upload must not be deleted');
  });

  await test('the name a teacher gave the file is stored with it', async () => {
    const r = (await register(teacher, { name: '  Wudu for young learners  ' })).rows[0];
    const row = (await q('select display_name from public.media_assets where id=$1',
      [r.asset_id])).rows[0];
    assert(row.display_name === 'Wudu for young learners',
      `stored '${row.display_name}', expected the trimmed name`);

    const detail = (await q(
      `select detail from public.governance_audit_events
        where action='media.upload_registered' and target_id=$1`, [r.asset_id])).rows[0].detail;
    assert(detail.display_name === 'Wudu for young learners',
      'the audit trail does not say which file was registered');
  });

  await test('a file with no name is refused', async () => {
    // An optional name is how a library fills up with files nobody can
    // identify: the caller that forgets it cannot be fixed later.
    for (const bad of ['', '   ', null]) {
      await rejects(() => register(teacher, { name: bad }),
        'an unnamed upload was accepted');
    }
  });

  await test('a name longer than the column allows is refused rather than truncated', async () => {
    await rejects(() => register(teacher, { name: 'x'.repeat(201) }),
      'a 201-character name was accepted');
    const r = (await register(teacher, { name: 'x'.repeat(200) })).rows[0];
    assert(r.asset_id, 'a name at the limit should be accepted');
  });

  await test('a name in another script survives intact', async () => {
    const name = 'درس التجويد الأول — المستوى الثاني';
    const r = (await register(teacher, { name })).rows[0];
    const row = (await q('select display_name from public.media_assets where id=$1',
      [r.asset_id])).rows[0];
    assert(row.display_name === name, `stored '${row.display_name}'`);
  });

  await test('the nameless signature is gone, so no caller can reach it', async () => {
    // An added DEFAULT parameter would have left the old five-argument function
    // beside the new one, and anything not updated would keep registering
    // unnamed files.
    const signatures = (await q(
      `select count(*)::int n from pg_proc p
         join pg_namespace n on n.oid = p.pronamespace
        where n.nspname='public' and p.proname='register_media_upload'`)).rows[0].n;
    assert(signatures === 1, `${signatures} signatures of register_media_upload exist`);

    await rejects(() => asActor(teacher,
      'select * from public.register_media_upload($1,$2,$3,$4,$5)',
      ['video/mp4', 1048576, SHA, 600, 'r2']),
      'the five-argument call still resolves');
  });

  await test('the object key is derived from the asset, never supplied by the caller', async () => {
    // The key identifies an object in the bucket. If the caller named it, one
    // teacher could register an asset pointing at another teacher's object.
    const a = (await register(teacher)).rows[0];
    const b = (await register(teacher)).rows[0];

    assert(a.master_key !== b.master_key, 'two uploads were given the same key');
    assert(a.master_key.startsWith(String(a.asset_id)),
      `key ${a.master_key} is not derived from id ${a.asset_id}`);
    assert(!a.master_key.includes('placeholder'),
      'the placeholder key survived the update');
  });

  await test('a checksum that is not a SHA-256 hex digest is refused', async () => {
    for (const bad of ['not-a-hash', 'A'.repeat(64), 'a'.repeat(63), 'z'.repeat(64), '']) {
      await rejects(() => register(teacher, { checksum: bad }),
        /64-character lowercase hex SHA-256/i);
    }
  });

  await test('a file needs a size and a type', async () => {
    await rejects(() => register(teacher, { bytes: 0 }), /needs a size/i);
    await rejects(() => register(teacher, { bytes: -1 }), /needs a size/i);
    await rejects(() => register(teacher, { mime: '   ' }), /needs a type/i);
  });

  await test('an unsupported storage backend is refused by name', async () => {
    await rejects(() => register(teacher, { backend: 'ftp-server' }),
      /unsupported storage backend: ftp-server/i);
  });

  await test('a negative duration is refused', async () => {
    await rejects(() => register(teacher, { duration: -5 }), /duration cannot be negative/i);
  });

  await test('an anonymous caller cannot register an upload', async () => {
    await q('begin');
    await q(`select set_config('request.jwt.claims', '', true)`);
    await q('set local role authenticated');
    await rejects(() => register(null), /sign in to upload/i);
    await q('rollback');
  });

  // -------------------------------------------------------------------
  console.log('\nThe self-confirmation hole');
  // -------------------------------------------------------------------

  await test('an uploader cannot mark their own upload available', async () => {
    // This is the exact sequence that succeeded before this migration: insert
    // pending, then update status directly. No bytes are involved at any point.
    const r = (await register(teacher)).rows[0];
    assert((await statusOf(r.asset_id)).status === 'pending', 'precondition: starts pending');

    let message = null;
    await asActor(teacher,
      `update public.media_assets set status = 'available' where id = $1`, [r.asset_id])
      .catch((e) => { message = String(e.message); });

    assert(message !== null,
      'an uploader was able to promote their own upload to available');
    assert(/permission denied/i.test(message),
      `refused for the wrong reason: ${message}`);

    assert((await statusOf(r.asset_id)).status === 'pending',
      `status is ${ (await statusOf(r.asset_id)).status }; the update must not have landed`);
  });

  await test('an uploader can still correct the description of their own upload', async () => {
    // Closing the hole must not lock the uploader out of their own metadata, or
    // fixing a wrong duration would need staff.
    const r = (await register(teacher, { duration: 1 })).rows[0];

    await asActor(teacher,
      `update public.media_assets set duration_seconds = 120 where id = $1`, [r.asset_id]);

    const row = (await q('select duration_seconds, status from public.media_assets where id=$1',
      [r.asset_id])).rows[0];
    assert(Number(row.duration_seconds) === 120,
      `duration is ${row.duration_seconds}, expected 120`);
    assert(row.status === 'pending', 'status must be untouched');
  });

  await test('an uploader cannot point an asset at an arbitrary storage object', async () => {
    const mine = (await register(teacher)).rows[0];
    // Use a fresh key: the old test used an existing asset's key and could pass
    // solely because the unique index rejected the duplicate.
    await rejects(() => asActor(teacher,
      `update public.media_assets set master_key = $2 where id = $1`,
      [mine.asset_id, `other-object/${crypto.randomUUID()}`]), /permission denied/i);
    const row = (await q('select master_key from public.media_assets where id=$1', [mine.asset_id])).rows[0];
    assert(row.master_key === mine.master_key, 'an uploader redirected their asset to another object');
  });

  await test('direct asset creation cannot forge an available object or choose its location', async () => {
    for (const actor of [teacher, admin]) {
      await rejects(() => asActor(actor,
        `insert into public.media_assets
          (storage_backend,master_bucket,master_key,checksum,mime_type,byte_size,status,uploaded_by)
         values ('r2','ayahspring-masters',$1,$2,'image/jpeg',100,'available',$3)`,
        [`guessed/${crypto.randomUUID()}`, SHA, actor]), /permission denied/i);
    }
  });

  await test('neither an uploader nor staff can directly alter the identity or lifecycle of a media asset', async () => {
    const mine = (await register(teacher)).rows[0];
    for (const actor of [teacher, admin]) {
      for (const [column, value] of [
        ['purpose', 'coursework'], ['master_bucket', 'other-bucket'],
        ['master_key', `arbitrary/${crypto.randomUUID()}`], ['uploaded_by', admin],
        ['status', 'available'], ['checksum', 'b'.repeat(64)],
        ['mime_type', 'image/jpeg'], ['byte_size', 5],
      ]) {
        await rejects(() => asActor(actor,
          `update public.media_assets set ${column}=$2 where id=$1`, [mine.asset_id, value]),
          /permission denied/i);
      }
      await rejects(() => asActor(actor,
        `update public.media_assets set deleted_at=now() where id=$1`, [mine.asset_id]),
        /permission denied/i);
    }
    const row = (await q('select purpose, master_bucket, master_key, uploaded_by, status, deleted_at from public.media_assets where id=$1', [mine.asset_id])).rows[0];
    assert(row.purpose === 'library' && row.master_bucket === mine.master_bucket && row.master_key === mine.master_key &&
      row.uploaded_by === teacher && row.status === 'pending' && row.deleted_at === null,
      'a direct write changed the asset');
  });

  await test('a stranger cannot read or confirm someone else\'s upload', async () => {
    const r = (await register(teacher)).rows[0];
    const stranger = await newUser('media-stranger@example.com');
    await newProfile(stranger, 'Stranger');

    // Read as the stranger, not at superuser level: the superuser bypasses RLS
    // entirely, so querying it here would have proved nothing either way.
    let visible = -1;
    await asUser(stranger, async () => {
      visible = (await q(
        `select count(*)::int n from public.media_assets where id = $1`,
        [r.asset_id])).rows[0].n;
    });
    assert(visible === 0,
      `an unrelated user can see ${visible} of someone else's uploads`);

    await rejects(
      () => asActor(stranger, 'select public.confirm_media_upload($1)', [r.asset_id]),
      /only staff may confirm/i);
  });

  // -------------------------------------------------------------------
  console.log('\nConfirmation');
  // -------------------------------------------------------------------

  await test('staff confirm an upload and it becomes available', async () => {
    const r = (await register(teacher)).rows[0];

    const changed = (await asActor(admin,
      'select public.confirm_media_upload($1) as c', [r.asset_id])).rows[0].c;
    assert(changed === true, 'confirmation reported no change');

    assert((await statusOf(r.asset_id)).status === 'available',
      `status was ${(await statusOf(r.asset_id)).status}`);
  });

  await test('confirming twice is idempotent, not an error', async () => {
    const r = (await register(teacher)).rows[0];
    await asActor(admin, 'select public.confirm_media_upload($1)', [r.asset_id]);

    const second = (await asActor(admin,
      'select public.confirm_media_upload($1) as c', [r.asset_id])).rows[0].c;
    assert(second === false, 'a second confirmation should report no change');
    assert((await statusOf(r.asset_id)).status === 'available');
  });

  await test('a deleted upload cannot be confirmed', async () => {
    const r = (await register(teacher)).rows[0];
    await asActor(teacher, 'select public.delete_media_asset($1,$2)', [r.asset_id, 'superseded by a re-upload']);

    await rejects(() => asActor(admin, 'select public.confirm_media_upload($1)', [r.asset_id]),
      /has been deleted/i);
  });

  await test('confirming an unknown upload is refused', async () => {
    await rejects(() => asActor(admin,
      'select public.confirm_media_upload($1)', ['00000000-0000-4000-8000-000000000000']),
      /not found/i);
  });

  // -------------------------------------------------------------------
  console.log('\nQuarantine and deletion');
  // -------------------------------------------------------------------

  await test('quarantining needs staff and a written reason', async () => {
    const r = (await register(teacher)).rows[0];

    await rejects(() => asActor(teacher,
      'select public.quarantine_media_upload($1,$2)', [r.asset_id, 'bad']),
      /only staff may quarantine/i);

    await rejects(() => asActor(admin,
      'select public.quarantine_media_upload($1,$2)', [r.asset_id, '   ']),
      /a reason is required/i);

    await asActor(admin, 'select public.quarantine_media_upload($1,$2)',
      [r.asset_id, 'digest mismatch on ingest']);

    assert((await statusOf(r.asset_id)).status === 'quarantined');
  });

  await test('a quarantined upload can be re-confirmed after fixing it', async () => {
    const r = (await register(teacher)).rows[0];
    await asActor(admin, 'select public.quarantine_media_upload($1,$2)',
      [r.asset_id, 'digest mismatch']);

    await asActor(admin, 'select public.confirm_media_upload($1)', [r.asset_id]);
    assert((await statusOf(r.asset_id)).status === 'available');
  });

  await test('an uploader may withdraw their own upload, which soft-deletes it', async () => {
    // D7: soft delete. The master object is not destroyed here — retention is a
    // scheduled decision, not a side effect of one click.
    const r = (await register(teacher)).rows[0];

    const deleted = (await asActor(teacher,
      'select public.delete_media_asset($1,$2) as d', [r.asset_id, 'the teacher withdrew it'])).rows[0].d;
    assert(deleted === true, 'deletion reported no change');

    const row = await statusOf(r.asset_id);
    assert(row.status === 'deleted', `status was ${row.status}`);
    assert(row.deleted_at !== null, 'deleted_at was not set');
  });

  await test('deleting twice reports no change rather than failing', async () => {
    const r = (await register(teacher)).rows[0];
    await asActor(teacher, 'select public.delete_media_asset($1,$2)', [r.asset_id, 'superseded by a re-upload']);

    const again = (await asActor(teacher,
      'select public.delete_media_asset($1,$2) as d', [r.asset_id, 'the teacher withdrew it'])).rows[0].d;
    assert(again === false, 'a second deletion should report no change');
  });

  await test('a withdrawal without a written reason is refused', async () => {
    const r = (await register(teacher)).rows[0];
    for (const reason of [null, '', '   ']) {
      await rejects(() => asActor(teacher,
        'select public.delete_media_asset($1,$2)', [r.asset_id, reason]),
        /reason is required/i);
    }
    assert((await statusOf(r.asset_id)).deleted_at === null,
      'the upload was withdrawn without a reason');
  });

  await test('the reason for a withdrawal is recorded, not only the fact of it', async () => {
    const r = (await register(teacher)).rows[0];
    await asActor(teacher, 'select public.delete_media_asset($1,$2)',
      [r.asset_id, 'rights complaint 2026-1043']);
    const detail = (await q(
      `select detail from public.governance_audit_events
        where action='media.upload_deleted' and target_id=$1
        order by occurred_at desc limit 1`, [r.asset_id])).rows[0].detail;
    assert(detail.reason === 'rights complaint 2026-1043',
      `the audit detail was ${JSON.stringify(detail)}`);
  });

  await test('there is no way left to withdraw an upload without saying why', async () => {
    // Adding a parameter to a plpgsql function creates an overload rather than
    // replacing it, and an overload here would leave the old one-argument path
    // open -- which is exactly what was being closed.
    const signatures = (await q(
      `select count(*)::int n from pg_proc p
         join pg_namespace ns on ns.oid = p.pronamespace
        where ns.nspname='public' and p.proname='delete_media_asset'`)).rows[0].n;
    assert(signatures === 1,
      `delete_media_asset has ${signatures} signatures; only the one taking a reason may exist`);
  });

  await test('a stranger cannot delete someone else\'s upload', async () => {
    const r = (await register(teacher)).rows[0];
    const stranger = await newUser('media-stranger2@example.com');
    await newProfile(stranger, 'Stranger Two');

    await rejects(() => asActor(stranger,
      'select public.delete_media_asset($1,$2)', [r.asset_id, 'not mine to withdraw']),
      /only delete your own/i);

    assert((await statusOf(r.asset_id)).deleted_at === null, 'the upload was deleted');
  });

  // -------------------------------------------------------------------
  console.log('\nThe lesson media library');
  // -------------------------------------------------------------------

  await test('the picker lists only caller-visible playable audio and video, without storage coordinates', async () => {
    const video = await readyAsset(teacher, { name: 'My video' });
    const audio = await readyAsset(teacher, { mime: 'audio/mp4', name: 'My recitation' });
    const privateVideo = await readyAsset(otherTeacher, { name: 'Another teacher’s video' });
    const staffVideo = await readyAsset(admin, { name: 'Staff video' });
    const pending = (await register(teacher, { name: 'Still uploading' })).rows[0];
    const unrendered = (await register(teacher, { name: 'No playable rendition' })).rows[0];
    await asActor(admin, 'select public.confirm_media_upload($1)', [unrendered.asset_id]);

    const mine = (await asActor(teacher, 'select * from public.list_attachable_lesson_media()')).rows;
    const ids = mine.map((row) => row.asset_id);
    assert(ids.includes(video.asset_id) && ids.includes(audio.asset_id), 'my playable video or audio was hidden');
    assert(!ids.includes(privateVideo.asset_id), 'another teacher’s private upload was exposed');
    assert(!ids.includes(staffVideo.asset_id), 'staff media was exposed to an ordinary teacher');
    assert(!ids.includes(pending.asset_id), 'a pending master was offered');
    assert(!ids.includes(unrendered.asset_id), 'a verified master without an available rendition was offered');
    assert(mine.every((row) => Object.keys(row).sort().join(',') === 'asset_id,display_name,mime_type'),
      'the picker response included fields other than the id, display name and MIME type');
    assert(mine.some((row) => row.asset_id === video.asset_id && row.mime_type === 'video/mp4'));
    assert(mine.some((row) => row.asset_id === audio.asset_id && row.mime_type === 'audio/mp4'));

    const staffRows = (await asActor(admin, 'select * from public.list_attachable_lesson_media()')).rows;
    const staffIds = staffRows.map((row) => row.asset_id);
    assert(staffIds.includes(privateVideo.asset_id) && staffIds.includes(staffVideo.asset_id),
      'privileged staff could not see the assets they are allowed to moderate');
  });

  await test('the atomic writer appends matching audio/video, while HTTPS resources remain available', async () => {
    const { lesson } = await lessonFor();
    const video = await readyAsset(teacher, { name: 'Video master' });
    const audio = await readyAsset(teacher, { mime: 'audio/mp4', name: 'Audio master' });

    const videoId = (await asActor(teacher,
      'select public.attach_lesson_media_asset($1,$2,$3,$4,$5) as id',
      [lesson, video.asset_id, 'video', '  Recorded lesson  ', 'enrolled'])).rows[0].id;
    const audioId = (await asActor(teacher,
      'select public.attach_lesson_media_asset($1,$2,$3,$4,$5) as id',
      [lesson, audio.asset_id, 'audio', 'Recitation', 'public_preview'])).rows[0].id;
    const linkId = (await asActor(teacher,
      'select public.add_lesson_resource($1,$2,$3,$4,$5) as id',
      [lesson, 'link', 'https://example.com/lesson', 'External lesson', 'enrolled'])).rows[0].id;

    const rows = (await q(
      `select id, position, resource_type, media_asset_id, external_url, display_name, access_classification
         from public.lesson_resources where lesson_id=$1 order by position`, [lesson])).rows;
    assert(rows.length === 3 && rows[0].id === videoId && rows[1].id === audioId && rows[2].id === linkId,
      'media and external resources did not share one append order');
    assert(rows[0].position === 1 && rows[1].position === 2 && rows[2].position === 3);
    assert(rows[0].resource_type === 'video' && rows[0].media_asset_id === video.asset_id && rows[0].external_url === null);
    assert(rows[0].display_name === 'Recorded lesson' && rows[0].access_classification === 'enrolled');
    assert(rows[1].resource_type === 'audio' && rows[1].media_asset_id === audio.asset_id && rows[1].access_classification === 'public_preview');
    assert(rows[2].external_url === 'https://example.com/lesson', 'the external-URL path was removed');

    const directAsset = await readyAsset(teacher, { name: 'Additional recording' });
    await asActor(teacher,
      'select public.attach_lesson_media_asset($1,$2,$3,$4,$5)',
      [lesson, directAsset.asset_id, 'video', 'Additional recording', 'enrolled']);
    assert((await q('select count(*)::int n from public.lesson_resources where lesson_id=$1', [lesson])).rows[0].n === 4,
      'the supported media writer did not append the fourth resource');
  });

  await test('the attachment RPC and direct-write guard refuse ineligible and unplayable media', async () => {
    const { lesson } = await lessonFor();
    const insert = `insert into public.lesson_resources
      (lesson_id, resource_type, media_asset_id, display_name, position)
      values ($1,$2,$3,'Rejected fixture',1)`;
    const attach = `select public.attach_lesson_media_asset($1,$2,$3,$4,$5)`;

    const pending = (await register(teacher, { name: 'Pending video' })).rows[0];
    await rejects(() => asDatabaseOwner(teacher, insert, [lesson, 'video', pending.asset_id]), /media asset is not available for lesson use/i);
    await rejects(() => asActor(teacher, attach, [lesson, pending.asset_id, 'video', 'Pending video', 'enrolled']), /media asset is not available for lesson use/i);

    const noRendition = (await register(teacher, { name: 'Confirmed master only' })).rows[0];
    await asActor(admin, 'select public.confirm_media_upload($1)', [noRendition.asset_id]);
    await rejects(() => asDatabaseOwner(teacher, insert, [lesson, 'video', noRendition.asset_id]), /media asset is not available for lesson use/i);
    await rejects(() => asActor(teacher, attach, [lesson, noRendition.asset_id, 'video', 'Master only', 'enrolled']), /media asset is not available for lesson use/i);

    const encoding = (await register(teacher, { name: 'Rendition not confirmed' })).rows[0];
    await asActor(admin, 'select public.confirm_media_upload($1)', [encoding.asset_id]);
    await asActor(admin,
      'select * from public.register_media_rendition($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [encoding.asset_id, '480p', 'video/mp4', 1048576, 854, 480, 1200, 600, null]);
    await rejects(() => asDatabaseOwner(teacher, insert, [lesson, 'video', encoding.asset_id]), /media asset is not available for lesson use/i);
    await rejects(() => asActor(teacher, attach, [lesson, encoding.asset_id, 'video', 'Unconfirmed rendition', 'enrolled']), /media asset is not available for lesson use/i);

    const posterOnly = (await register(teacher, { name: 'Poster only' })).rows[0];
    await asActor(admin, 'select public.confirm_media_upload($1)', [posterOnly.asset_id]);
    const poster = (await asActor(admin,
      'select * from public.register_media_rendition($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [posterOnly.asset_id, 'poster', 'image/jpeg', 1000, 854, 480, 1200, 600, null])).rows[0].rendition_id;
    await asActor(admin, 'select public.confirm_media_rendition($1)', [poster]);
    await rejects(() => asDatabaseOwner(teacher, insert, [lesson, 'video', posterOnly.asset_id]), /media asset is not available for lesson use/i);
    await rejects(() => asActor(teacher, attach, [lesson, posterOnly.asset_id, 'video', 'Poster only', 'enrolled']), /media asset is not available for lesson use/i);
  });

  await test('media kind, resource type, availability, ownership and direct updates are guarded', async () => {
    const { lesson } = await lessonFor();
    const video = await readyAsset(teacher, { name: 'Video' });
    const audio = await readyAsset(teacher, { mime: 'audio/mp4', name: 'Audio' });
    const insert = `insert into public.lesson_resources
      (lesson_id, resource_type, media_asset_id, display_name, position)
      values ($1,$2,$3,'Wrong kind',1)`;
    const attach = `select public.attach_lesson_media_asset($1,$2,$3,$4,$5) as id`;

    await rejects(() => asDatabaseOwner(teacher, insert, [lesson, 'audio', video.asset_id]), /media asset is not available for lesson use/i);
    await rejects(() => asActor(teacher, attach, [lesson, video.asset_id, 'audio', 'Video as audio', 'enrolled']), /media asset is not available for lesson use/i);
    await rejects(() => asDatabaseOwner(teacher, insert, [lesson, 'video', audio.asset_id]), /media asset is not available for lesson use/i);
    await rejects(() => asActor(teacher, attach, [lesson, audio.asset_id, 'video', 'Audio as video', 'enrolled']), /media asset is not available for lesson use/i);
    await rejects(() => asDatabaseOwner(teacher, insert, [lesson, 'document', video.asset_id]), /media asset is not available for lesson use/i);
    await rejects(() => asActor(teacher, attach, [lesson, video.asset_id, 'document', 'Document', 'enrolled']), /unsupported resource type/i);

    const held = await readyAsset(teacher, { name: 'Held video' });
    await asActor(admin, 'select public.quarantine_media_upload($1,$2)', [held.asset_id, 'fixture: test refusal']);
    await rejects(() => asDatabaseOwner(teacher, insert, [lesson, 'video', held.asset_id]), /media asset is not available for lesson use/i);
    await rejects(() => asActor(teacher, attach, [lesson, held.asset_id, 'video', 'Held', 'enrolled']), /media asset is not available for lesson use/i);

    const deleted = await readyAsset(teacher, { name: 'Withdrawn video' });
    await asActor(teacher, 'select public.delete_media_asset($1,$2)', [deleted.asset_id, 'fixture: test refusal']);
    await rejects(() => asDatabaseOwner(teacher, insert, [lesson, 'video', deleted.asset_id]), /media asset is not available for lesson use/i);
    await rejects(() => asActor(teacher, attach, [lesson, deleted.asset_id, 'video', 'Withdrawn', 'enrolled']), /media asset is not available for lesson use/i);

    const otherLesson = await lessonFor(otherTeacher);
    await rejects(() => asDatabaseOwner(otherTeacher, insert, [otherLesson.lesson, 'video', video.asset_id]), /media asset is not available for lesson use/i);
    await rejects(() => asActor(otherTeacher, attach, [otherLesson.lesson, video.asset_id, 'video', 'Not theirs', 'enrolled']), /media asset is not available for lesson use/i);

    const attached = (await asActor(teacher, attach, [lesson, video.asset_id, 'video', 'Valid video', 'enrolled'])).rows[0];
    await rejects(() => asDatabaseOwner(teacher,
      'update public.lesson_resources set resource_type=$2 where id=$1', [attached.id, 'audio']),
      /media asset is not available for lesson use/i);
  });

  // -------------------------------------------------------------------
  console.log('\nAudit trail');
  // -------------------------------------------------------------------

  await test('registration, confirmation and deletion are all audited', async () => {
    const r = (await register(teacher)).rows[0];
    await asActor(admin, 'select public.confirm_media_upload($1)', [r.asset_id]);
    await asActor(teacher, 'select public.delete_media_asset($1,$2)', [r.asset_id, 'superseded by a re-upload']);

    const actions = (await q(
      `select action from public.governance_audit_events
        where target_type='media_asset' and target_id=$1 order by occurred_at`,
      [r.asset_id])).rows.map((x) => x.action);

    assert(actions.join(',') === 'media.upload_registered,media.upload_confirmed,media.upload_deleted',
      `audit actions were [${actions.join(', ')}]`);
  });
}
