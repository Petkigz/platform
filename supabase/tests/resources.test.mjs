// Lesson content.
//
// A teacher could create a course, a section, and a lesson, and there was no way
// to attach anything to the lesson. lesson_resources is what the learner page
// reads to show a video or a reading, and nothing in the application wrote to
// it. Every lesson was an empty page.
//
// The write policies also used can_read_version() — a read predicate as a write
// gate. Whether that was exploitable is determined empirically below rather than
// asserted, because the same claim was made for course_version_subjects and was
// wrong.

export async function run(ctx) {
  const {
    q, test, assert, rejects,
    asUser, asAnon,
    newUser, newProfile,
    newInstructor, newReviewer, satisfyReview, bootstrapAdmin,
    newCourse, newVersion, newSection, newLesson,
  } = ctx;

  const admin    = await bootstrapAdmin('res-admin@example.com');
  const teacher  = await newInstructor('res-teacher@example.com', admin);
  const reviewer = await newReviewer('res-reviewer@example.com', admin);

  const scalar = async (sql, params) => (await q(sql, params)).rows[0];
  const count = async (sql, params) =>
    (await q(`select count(*)::int n from (${sql}) t`, params)).rows[0].n;

  const transition = (versionId, status, actor) =>
    q('select id from public.set_course_version_status($1,$2,$3,$4)',
      [versionId, status, actor, 'resource test']);

  /** Act as a user and COMMIT. The writer reads the actor from the session. */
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

  const addResource = (who, lessonId, opts = {}) =>
    asActor(who, 'select public.add_lesson_resource($1,$2,$3,$4,$5) as id', [
      lessonId,
      opts.type ?? 'video',
      opts.url ?? 'https://cdn.example.com/lesson.mp4',
      opts.name ?? 'The lesson',
      opts.access ?? 'enrolled',
    ]);

  /** A course with one lesson, optionally published. */
  async function authored({ publish = false, preview = false } = {}) {
    const course  = await newCourse(teacher, { status: 'active' });
    const version = await newVersion(course, teacher);
    const section = await newSection(version);
    const lesson  = await newLesson(section, { is_preview: preview });

    if (publish) {
      await transition(version, 'submitted', teacher);
      await transition(version, 'approved', reviewer);
      await satisfyReview(version, reviewer, admin);
      await transition(version, 'published', admin);
    }

    return { course, version, section, lesson };
  }

  const resourcesOf = async (lessonId) =>
    (await q(
      `select display_name, resource_type, external_url, position, access_classification
         from public.lesson_resources where lesson_id = $1 order by position`,
      [lessonId])).rows;

  // -------------------------------------------------------------------
  console.log('\nAttaching content');
  // -------------------------------------------------------------------

  await test('an author can attach a video to a lesson', async () => {
    const { lesson } = await authored();

    assert((await resourcesOf(lesson)).length === 0, 'precondition: no content yet');

    const id = (await addResource(teacher, lesson)).rows[0].id;
    assert(id, 'add_lesson_resource returned no id');

    const rows = await resourcesOf(lesson);
    assert(rows.length === 1, `found ${rows.length} resources, expected 1`);
    assert(rows[0].display_name === 'The lesson');
    assert(rows[0].resource_type === 'video');
    assert(rows[0].external_url === 'https://cdn.example.com/lesson.mp4');
    assert(rows[0].access_classification === 'enrolled');
  });

  await test('resources are appended in order without colliding', async () => {
    const { lesson } = await authored();

    // lesson_resources_position_key is unique per lesson, so positions must be
    // assigned rather than guessed.
    await addResource(teacher, lesson, { name: 'First', url: 'https://cdn.example.com/1.mp4' });
    await addResource(teacher, lesson, { name: 'Second', url: 'https://cdn.example.com/2.mp4' });
    await addResource(teacher, lesson, { name: 'Third', url: 'https://cdn.example.com/3.mp4' });

    const rows = await resourcesOf(lesson);
    assert(rows.length === 3, `found ${rows.length}, expected 3`);
    const positions = rows.map((r) => r.position).join(', ');
    assert(positions === '1, 2, 3', `positions were [${positions}]`);
    const names = rows.map((r) => r.display_name).join('|');
    assert(names === 'First|Second|Third', `names were [${names}]`);
  });

  await test('a resource needs a name learners will see', async () => {
    const { lesson } = await authored();

    await rejects(() => addResource(teacher, lesson, { name: '   ' }),
      /needs a name/i);
  });

  await test('a resource needs an HTTPS URL until uploads are wired', async () => {
    const { lesson } = await authored();

    await rejects(() => addResource(teacher, lesson, { url: '' }),
      /needs an HTTPS URL/i);
  });

  await test('content must be served over https', async () => {
    const { lesson } = await authored();

    await rejects(
      () => addResource(teacher, lesson, { url: 'http://cdn.example.com/lesson.mp4' }),
      /over https/i);
  });

  await test('an unsupported resource type is refused by name', async () => {
    const { lesson } = await authored();

    await rejects(() => addResource(teacher, lesson, { type: 'hologram' }),
      /unsupported resource type: hologram/i);
  });

  await test('a public preview is allowed only on a preview lesson, and marked as one', async () => {
    const { lesson } = await authored({ preview: true });

    await addResource(teacher, lesson, {
      name: 'Taster',
      url: 'https://cdn.example.com/taster.mp4',
      access: 'public_preview',
    });

    const rows = await resourcesOf(lesson);
    assert(rows[0].access_classification === 'public_preview',
      `access was ${rows[0].access_classification}`);
  });

  await test('preview toggles are author-only, draft-only, and audited', async () => {
    const { lesson } = await authored();
    const enabled = await asActor(teacher,
      'select public.set_lesson_preview($1, true) as changed', [lesson]);
    assert(enabled.rows[0].changed === true, 'preview toggle did not report a change');
    await addResource(teacher, lesson, { access: 'public_preview', name: 'Sample' });

    const stranger = await newUser('res-preview-stranger@example.com');
    await newProfile(stranger, 'Preview Stranger');
    await rejects(() => asActor(stranger,
      'select public.set_lesson_preview($1, false)', [lesson]), /only the course author/i);

    const disabled = await asActor(teacher,
      'select public.set_lesson_preview($1, false) as changed', [lesson]);
    assert(disabled.rows[0].changed === true, 'preview toggle did not report a change');
    const rows = await resourcesOf(lesson);
    assert(rows[0].access_classification === 'enrolled',
      'disabling preview did not downgrade public resources');
    assert((await scalar('select is_preview from public.lessons where id = $1', [lesson])).is_preview === false,
      'lesson is still marked as a preview');
    assert(await count(
      `select 1 from public.governance_audit_events
        where target_type='lesson' and target_id=$1 and action='lesson.preview_changed'`,
      [lesson]) === 2, 'expected both preview changes in the audit trail');
  });

  await test('preview toggles respect the published-version lock', async () => {
    const { lesson } = await authored({ publish: true });
    await rejects(() => asActor(teacher,
      'select public.set_lesson_preview($1, true)', [lesson]), /locked with the course version/i);
  });

  // -------------------------------------------------------------------
  console.log('\nWho may attach content');
  // -------------------------------------------------------------------

  await test('a stranger cannot add content to someone else\'s lesson', async () => {
    const { lesson } = await authored();
    const stranger = await newUser('res-stranger@example.com');
    await newProfile(stranger, 'Stranger');

    await rejects(() => addResource(stranger, lesson),
      /only the author may add content/i);

    assert((await resourcesOf(lesson)).length === 0,
      'a stranger must not be able to add content');
  });

  await test('an anonymous caller is refused', async () => {
    const { lesson } = await authored();

    await q('begin');
    await q(`select set_config('request.jwt.claims', '', true)`);
    await q('set local role authenticated');
    await rejects(
      () => q('select public.add_lesson_resource($1,$2,$3,$4,$5)',
        [lesson, 'video', 'https://cdn.example.com/x.mp4', 'X', 'enrolled']),
      /sign in to add lesson content/i);
    await q('rollback');
  });

  await test('content cannot be added once the version is published', async () => {
    // lesson_resources_lock freezes this table at publication, exactly as it
    // does sections and lessons. A course is authored, then frozen.
    const { lesson } = await authored({ publish: true });

    await rejects(() => addResource(teacher, lesson), /locked \(D5\)/i);

    assert((await resourcesOf(lesson)).length === 0,
      'a published lesson must not have gained content');
  });

  // -------------------------------------------------------------------
  console.log('\nDirect table writes are refused');
  // -------------------------------------------------------------------

  await test('a reader cannot insert a resource directly', async () => {
    // Migration 379 revokes direct DML on lesson_resources. The API role must
    // be refused here regardless of the draft/published row policy; authors
    // write through the supported resource RPCs.
    const { lesson } = await authored({ publish: true });
    const reader = await newUser('res-reader@example.com');
    await newProfile(reader, 'Reader');

    let message = null;
    await asUser(reader, async () => {
      try {
        await q(`insert into public.lesson_resources
                   (lesson_id, resource_type, external_url, display_name, position, access_classification)
                 values ($1,'video','https://cdn.example.com/x.mp4','X',1,'enrolled')`, [lesson]);
      } catch (e) {
        message = String(e.message);
      }
    });

    assert(message !== null, 'a reader was able to insert lesson content');
    // Permission denial is expected; a policy or publication lock remains a
    // valid defense-in-depth refusal. Success is never acceptable here.
    assert(/permission denied|row-level security|new row violates|locked \(D5\)/i.test(message),
      `refused for an unrecognised reason: ${message}`);

    assert((await resourcesOf(lesson)).length === 0,
      'the insert must not have landed');
  });

  await test('a reader cannot directly insert into a draft lesson', async () => {
    // On a draft the D5 lock does not apply. The API role now has no direct
    // DML grant on lesson_resources, so permission denial is the primary
    // boundary; the writer RPC remains the supported path for authors.
    const { lesson } = await authored({ publish: false });
    const reader = await newUser('res-reader2@example.com');
    await newProfile(reader, 'Reader Two');

    await asUser(reader, async () => {
      await rejects(() => q(`insert into public.lesson_resources
                   (lesson_id, resource_type, external_url, display_name, position, access_classification)
                 values ($1,'video','https://cdn.example.com/x.mp4','X',1,'enrolled')`, [lesson]),
        /permission denied|row-level security|new row violates/i);
    });
  });

  // -------------------------------------------------------------------
  console.log('\nThe learner can see it');
  // -------------------------------------------------------------------

  await test('attached content is readable back for the lesson page', async () => {
    const { lesson } = await authored();
    await addResource(teacher, lesson, { name: 'Video', url: 'https://cdn.example.com/v.mp4' });
    await addResource(teacher, lesson, {
      name: 'Reading',
      url: 'https://cdn.example.com/r.pdf',
      type: 'document',
    });

    // This is the query lib/lessons.ts runs. Before the writer existed it
    // always returned an empty list, which is what made every lesson blank.
    const rows = await q(
      `select id, lesson_id, resource_type, display_name, position, external_url,
              media_asset_id, access_classification
         from public.lesson_resources
        where lesson_id = $1
        order by position`, [lesson]);

    assert(rows.rows.length === 2,
      `the lesson page would show ${rows.rows.length} items; expected 2`);
    assert(rows.rows[0].resource_type === 'video');
    assert(rows.rows[1].resource_type === 'document');
  });

  await test('free-preview resources require sign-in and remain controlled by learning.previews', async () => {
    const { lesson, section, version } = await authored({ preview: true });
    const nonPreviewLesson = await newLesson(section, { position: 2, title: 'Enrolled lesson' });
    await addResource(teacher, lesson, {
      name: 'Taster', access: 'public_preview',
      url: 'https://cdn.example.com/taster.mp4',
    });
    await addResource(teacher, nonPreviewLesson, {
      name: 'Misclassified taster', access: 'public_preview',
      url: 'https://cdn.example.com/misclassified.mp4',
    });
    await transition(version, 'submitted', teacher);
    await transition(version, 'approved', reviewer);
    await satisfyReview(version, reviewer, admin);
    await transition(version, 'published', admin);
    const learnerUser = await newUser('res-preview-learner@example.com');
    await newProfile(learnerUser, 'Preview Learner');
    const learnerId = (await q(
      `insert into public.learner_profiles (display_name, learner_type, age_band, linked_user_id)
       values ('Preview Learner', 'adult', '18+', $1) returning id`, [learnerUser])).rows[0].id;
    const original = (await scalar(
      `select value_text from public.platform_settings where key='learning.previews'`)).value_text;

    try {
      await q(`update public.platform_settings set value_text='false' where key='learning.previews'`);
      const anonOff = await asAnon(() => count(
        'select 1 from public.lesson_resources where lesson_id=$1', [lesson]));
      const learnerOff = await asUser(learnerUser, () => count(
        'select 1 from public.lesson_resources where lesson_id=$1', [lesson]));
      const canOff = (await scalar(
        'select public.can_access_lesson($1,$2) as allowed', [learnerId, lesson])).allowed;
      assert(anonOff === 0 && learnerOff === 0 && canOff === false,
        `flag-off exposure: anon=${anonOff}, learner=${learnerOff}, access=${canOff}`);

      await q(`update public.platform_settings set value_text='true' where key='learning.previews'`);
      const anonOn = await asAnon(() => count(
        'select 1 from public.lesson_resources where lesson_id=$1', [lesson]));
      const anonNonPreview = await asAnon(() => count(
        'select 1 from public.lesson_resources where lesson_id=$1', [nonPreviewLesson]));
      const learnerOn = await asUser(learnerUser, () => count(
        'select 1 from public.lesson_resources where lesson_id=$1', [lesson]));
      const canOn = (await scalar(
        'select public.can_access_lesson($1,$2) as allowed', [learnerId, lesson])).allowed;
      const canNonPreview = (await scalar(
        'select public.can_access_lesson($1,$2) as allowed', [learnerId, nonPreviewLesson])).allowed;
      assert(anonOn === 0 && anonNonPreview === 0 && learnerOn === 1 && canOn === true && canNonPreview === false,
        `flag-on exposure: anon=${anonOn}, nonpreview=${anonNonPreview}, learner=${learnerOn}, access=${canOn}, nonpreviewAccess=${canNonPreview}`);
    } finally {
      await q(`update public.platform_settings set value_text=$1 where key='learning.previews'`, [original]);
    }
  });

  // -------------------------------------------------------------------
  console.log('\nAudit trail');
  // -------------------------------------------------------------------

  await test('the SQL anon role has neither a table grant nor a readable free-preview resource', async () => {
    const { lesson } = await authored({ preview: true });
    await addResource(teacher, lesson, {
      name: 'Private before sign-in',
      access: 'public_preview',
      url: 'https://cdn.example.com/private-before-sign-in.mp4',
    });

    assert(!(await scalar(
      `select has_table_privilege('anon', 'public.lesson_resources', 'select') as allowed`,
    )).allowed, 'anon inherited SELECT on lesson_resources');

    await q('begin');
    await q(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ role: 'anon' })]);
    await q('set local role anon');
    try {
      await rejects(
        () => q('select external_url from public.lesson_resources where lesson_id = $1', [lesson]),
        /permission denied for table lesson_resources/i,
      );
    } finally {
      await q('rollback');
    }
  });

  await test('attaching content is audited', async () => {
    const { lesson } = await authored();
    await addResource(teacher, lesson);

    const rows = (await q(
      `select detail from public.governance_audit_events
        where target_type = 'lesson' and target_id = $1 and action = 'lesson.resource_added'`,
      [lesson])).rows;

    assert(rows.length === 1, `found ${rows.length} audit rows, expected 1`);
    assert(JSON.stringify(rows[0].detail).includes('video'),
      'the audit row does not record what was attached');
  });
}
