// Draft curriculum writers lock the version, audit edits and refuse removals
// that would throw away citations, learner state, or anything else attached.
export async function run(ctx) {
  const {
    q, test, assert, rejects,
    bootstrapAdmin, newInstructor, newUser, newProfile,
    newCourse, newVersion, newSection, newLesson, newPlayableAsset,
  } = ctx;

  const admin = await bootstrapAdmin('curriculum-edit-admin@example.com');
  const teacher = await newInstructor('curriculum-edit-teacher@example.com', admin);
  const stranger = await newInstructor('curriculum-edit-stranger@example.com', admin);

  async function asActor(actor, sql, params = []) {
    await q('begin');
    await q("select set_config('request.jwt.claims', $1, true)", [
      JSON.stringify({ sub: actor, role: 'authenticated' }),
    ]);
    await q('set local role authenticated');
    try {
      const result = await q(sql, params);
      await q('commit');
      return result;
    } catch (error) {
      await q('rollback');
      throw error;
    }
  }

  async function draft() {
    const course = await newCourse(teacher, { status: 'active' });
    const version = await newVersion(course, teacher);
    return { course, version };
  }

  async function externalResource(lesson, position, name, over = {}) {
    const result = await q(
      `insert into public.lesson_resources
         (lesson_id, resource_type, external_url, display_name, position, access_classification)
       values ($1,$2,$3,$4,$5,$6) returning id`,
      [lesson, over.kind ?? 'video', over.url ?? `https://example.org/${position}.mp4`, name,
       position, over.access ?? 'enrolled']);
    return result.rows[0].id;
  }

  async function learnerProgress(course, version, lesson) {
    const user = await newUser(`curriculum-progress-${crypto.randomUUID()}@example.com`);
    await newProfile(user, 'Curriculum learner');
    const learner = (await q(
      `insert into public.learner_profiles
         (display_name, learner_type, age_band, linked_user_id)
       values ('Curriculum learner','adult','18+',$1) returning id`, [user])).rows[0].id;
    const enrolment = (await q(
      `insert into public.course_enrolments
         (learner_profile_id, course_id, course_version_id, source, status)
       values ($1,$2,$3,'free','active') returning id`, [learner, course, version])).rows[0].id;
    const progress = (await q(
      `insert into public.lesson_progress (course_enrolment_id, lesson_id)
       values ($1,$2) returning id`, [enrolment, lesson])).rows[0].id;
    return { user, learner, enrolment, progress };
  }

  await test('the author can rename draft sections and lessons and edit only external resource details', async () => {
    const { version } = await draft();
    const section = await newSection(version, { title: 'First section' });
    const lesson = await newLesson(section, { title: 'First lesson' });

    const sectionChanged = await asActor(teacher,
      'select public.set_draft_section_title($1,$2) as changed', [section, '  Foundations  ']);
    const lessonChanged = await asActor(teacher,
      'select public.set_draft_lesson_title($1,$2) as changed', [lesson, '  Introduction  ']);
    assert(sectionChanged.rows[0].changed === true && lessonChanged.rows[0].changed === true,
      'a real title change was not reported');
    assert((await asActor(teacher, 'select public.set_draft_section_title($1,$2) as changed', [section, 'Foundations'])).rows[0].changed === false,
      'a no-op section rename was reported as a change');
    assert((await q('select title from public.course_sections where id=$1', [section])).rows[0].title === 'Foundations');
    assert((await q('select title from public.lessons where id=$1', [lesson])).rows[0].title === 'Introduction');

    const external = await externalResource(lesson, 1, 'Original name', {
      kind: 'document', url: 'https://example.org/old.pdf', access: 'public_preview',
    });
    const changed = await asActor(teacher,
      'select public.edit_draft_lesson_resource($1,$2,$3) as changed',
      [external, '  Revised handout  ', '  https://example.org/new.pdf  ']);
    assert(changed.rows[0].changed === true, 'resource edit did not report a change');
    const row = (await q(
      `select display_name, external_url, resource_type, access_classification, media_asset_id
         from public.lesson_resources where id=$1`, [external])).rows[0];
    assert(row.display_name === 'Revised handout' && row.external_url === 'https://example.org/new.pdf',
      'the resource name or URL was not normalized and updated');
    assert(row.resource_type === 'document' && row.access_classification === 'public_preview' && row.media_asset_id === null,
      'editing changed the resource kind, access, or library identity');
    assert((await asActor(teacher,
      'select public.edit_draft_lesson_resource($1,$2,$3) as changed',
      [external, 'Revised handout', 'https://example.org/new.pdf'])).rows[0].changed === false,
      'a no-op resource edit was reported as a change');
    await rejects(() => asActor(teacher,
      'select public.edit_draft_lesson_resource($1,$2,$3)', [external, 'Name', 'http://example.org/file']),
    /lesson content must be served over https/i);

    const asset = await newPlayableAsset(teacher, admin);
    const libraryResource = (await asActor(teacher,
      'select public.attach_lesson_media_asset($1,$2,$3,$4,$5) as id',
      [lesson, asset, 'video', 'Library item', 'enrolled'])).rows[0].id;
    await asActor(teacher,
      'select public.edit_draft_lesson_resource($1,$2,$3)', [libraryResource, 'Library item renamed', null]);
    const libraryRow = (await q(
      `select display_name, external_url, resource_type, access_classification, media_asset_id
         from public.lesson_resources where id=$1`, [libraryResource])).rows[0];
    assert(libraryRow.display_name === 'Library item renamed' && libraryRow.external_url === null
      && libraryRow.resource_type === 'video' && libraryRow.access_classification === 'enrolled'
      && libraryRow.media_asset_id === asset, 'editing changed a library asset’s identity or eligibility');
    await rejects(() => asActor(teacher,
      'select public.edit_draft_lesson_resource($1,$2,$3)',
      [libraryResource, 'Library item', 'https://example.org/converted.mp4']),
    /media-library resource cannot be changed to an external URL/i);

    await rejects(() => asActor(stranger,
      'select public.set_draft_section_title($1,$2)', [section, 'Not yours']),
    /only the course author may edit draft content/i);
    const audit = (await q(
      `select action, detail from public.governance_audit_events
        where actor=$1 and target_id in ($2,$3,$4,$5)
          and action in ('course.section_renamed','course.lesson_renamed','lesson.resource_edited')`,
      [teacher, section, lesson, external, libraryResource])).rows;
    const actions = audit.map((event) => event.action).sort();
    assert(actions.join(',') === [
      'course.lesson_renamed', 'course.section_renamed', 'lesson.resource_edited', 'lesson.resource_edited',
    ].sort().join(','), `successful edits were not audited exactly once: ${actions.join(',')}`);
  });

  await test('resource removal refuses saved positions and citations, blocks direct cascades, then compacts positions', async () => {
    const { course, version } = await draft();
    const section = await newSection(version);
    const lesson = await newLesson(section);
    const saved = await externalResource(lesson, 1, 'Saved position');
    const cited = await externalResource(lesson, 2, 'Cited resource');
    const tail = await externalResource(lesson, 3, 'Tail resource');

    const learning = await learnerProgress(course, version, lesson);
    await q(
      `insert into public.lesson_resource_positions (lesson_progress_id, lesson_resource_id, seconds)
       values ($1,$2,37)`, [learning.progress, saved]);
    await rejects(() => asActor(teacher,
      'select public.remove_draft_lesson_resource($1)', [saved]),
    /lesson resource still has citations or saved learner positions/i);
    await rejects(() => q('delete from public.lesson_resources where id=$1', [saved]),
      /lesson resource still has citations or saved learner positions/i);
    assert((await q('select 1 from public.lesson_resource_positions where lesson_resource_id=$1', [saved])).rows.length === 1,
      'a direct delete cascaded away a learner position');

    const source = (await q(
      `insert into public.content_sources (course_version_id, source_type, title, created_by)
       values ($1,'book','Cited edition',$2) returning id`, [version, teacher])).rows[0].id;
    const citation = (await q(
      `insert into public.content_source_links (content_source_id, lesson_resource_id, anchor)
       values ($1,$2,'page 4') returning id`, [source, cited])).rows[0].id;
    await rejects(() => asActor(teacher,
      'select public.remove_draft_lesson_resource($1)', [cited]),
    /lesson resource still has citations or saved learner positions/i);
    await rejects(() => q('delete from public.lesson_resources where id=$1', [cited]),
      /lesson resource still has citations or saved learner positions/i);
    assert((await q('select 1 from public.content_source_links where id=$1', [citation])).rows.length === 1,
      'a direct delete cascaded away a source citation');

    await q('delete from public.lesson_resource_positions where lesson_resource_id=$1', [saved]);
    assert((await asActor(teacher,
      'select public.remove_draft_lesson_resource($1) as removed', [saved])).rows[0].removed === true,
    'an uncited resource with no saved position could not be removed');
    let order = (await q(
      'select id, position from public.lesson_resources where lesson_id=$1 order by position', [lesson])).rows;
    assert(order.length === 2 && order[0].id === cited && order[0].position === 1
      && order[1].id === tail && order[1].position === 2, 'the list did not compact after removing position one');

    await q('delete from public.content_source_links where id=$1', [citation]);
    assert((await asActor(teacher,
      'select public.remove_draft_lesson_resource($1) as removed', [cited])).rows[0].removed === true,
    'a citation-free resource could not be removed');
    order = (await q(
      'select id, position from public.lesson_resources where lesson_id=$1 order by position', [lesson])).rows;
    assert(order.length === 1 && order[0].id === tail && order[0].position === 1,
      'the remaining resource did not compact to position one');

    const asset = await newPlayableAsset(teacher, admin);
    const libraryResource = (await asActor(teacher,
      'select public.attach_lesson_media_asset($1,$2,$3,$4,$5) as id',
      [lesson, asset, 'video', 'Retained master', 'enrolled'])).rows[0].id;
    assert((await asActor(teacher,
      'select public.remove_draft_lesson_resource($1) as removed', [libraryResource])).rows[0].removed === true,
    'a library resource could not be removed');
    const master = (await q('select status, deleted_at, purged_at from public.media_assets where id=$1', [asset])).rows[0];
    assert(master.status === 'available' && master.deleted_at === null && master.purged_at === null,
      'removing a library attachment deleted or tombstoned its master');
  });

  await test('lesson and section removal keep reports, transcripts and learner history until cleared', async () => {
    const { course, version } = await draft();
    const occupied = await newSection(version, { title: 'Occupied', position: 1 });
    const removable = await newSection(version, { title: 'Empty', position: 2 });
    const last = await newSection(version, { title: 'Last', position: 3 });
    const firstLesson = await newLesson(occupied, { title: 'First', position: 1 });
    const protectedLesson = await newLesson(occupied, { title: 'Has history', position: 2 });
    const lastLesson = await newLesson(occupied, { title: 'Last', position: 3 });

    await rejects(() => asActor(teacher,
      'select public.remove_draft_section($1)', [occupied]), /section still contains lessons/i);
    await rejects(() => q('delete from public.course_sections where id=$1', [occupied]),
      /section still contains lessons/i);
    assert((await asActor(teacher,
      'select public.remove_draft_section($1) as removed', [removable])).rows[0].removed === true,
    'an empty section could not be removed');
    assert((await q('select position from public.course_sections where id=$1', [last])).rows[0].position === 2,
      'the section list did not compact after a middle removal');

    await q('insert into public.lesson_transcripts (lesson_id, body) values ($1,$2)',
      [protectedLesson, 'Teacher-authored transcript']);
    const report = (await q(
      `insert into public.content_reports (course_version_id, lesson_id, report_category, description)
       values ($1,$2,'technical_fault','A report tied to this lesson') returning id`,
      [version, protectedLesson])).rows[0].id;
    const learning = await learnerProgress(course, version, protectedLesson);

    await rejects(() => asActor(teacher,
      'select public.remove_draft_lesson($1)', [protectedLesson]),
    /lesson still has attached content, citations, transcript, assessments or learner records/i);
    await rejects(() => q('delete from public.lessons where id=$1', [protectedLesson]),
      /lesson still has attached content, citations, transcript, assessments or learner records/i);
    assert((await q('select lesson_id from public.content_reports where id=$1', [report])).rows[0].lesson_id === protectedLesson,
      'a direct delete nulled a moderation report’s lesson reference');

    await q('delete from public.content_reports where id=$1', [report]);
    await rejects(() => asActor(teacher,
      'select public.remove_draft_lesson($1)', [protectedLesson]),
    /lesson still has attached content, citations, transcript, assessments or learner records/i);
    await q('delete from public.lesson_transcripts where lesson_id=$1', [protectedLesson]);
    await q('delete from public.lesson_progress where id=$1', [learning.progress]);
    assert((await asActor(teacher,
      'select public.remove_draft_lesson($1) as removed', [protectedLesson])).rows[0].removed === true,
    'the lesson could not be removed after its dependants were cleared');
    const remaining = (await q(
      'select id, position from public.lessons where section_id=$1 order by position', [occupied])).rows;
    assert(remaining.length === 2 && remaining[0].id === firstLesson && remaining[0].position === 1
      && remaining[1].id === lastLesson && remaining[1].position === 2,
    'lesson positions did not compact after removing the middle lesson');

    assert((await asActor(teacher,
      'select public.remove_draft_lesson($1) as removed', [firstLesson])).rows[0].removed === true);
    assert((await asActor(teacher,
      'select public.remove_draft_lesson($1) as removed', [lastLesson])).rows[0].removed === true);
    assert((await asActor(teacher,
      'select public.remove_draft_section($1) as removed', [occupied])).rows[0].removed === true,
    'the now-empty section could not be removed');
    assert((await q('select position from public.course_sections where id=$1', [last])).rows[0].position === 1,
      'the last section did not compact after the occupied section was removed');

    const events = (await q(
      `select action from public.governance_audit_events
        where actor=$1 and target_id in ($2,$3,$4,$5,$6)
          and action in ('course.lesson_removed','course.section_removed')`,
      [teacher, protectedLesson, firstLesson, lastLesson, occupied, removable])).rows;
    assert(events.length === 5, `expected five successful removal audit events, got ${events.length}`);
  });

  await test('lesson removal protects assessments and completion requirements, and an empty draft cannot be submitted', async () => {
    const { version } = await draft();
    const section = await newSection(version);
    const lesson = await newLesson(section);

    const assessment = (await asActor(teacher,
      'select public.create_assessment($1,$2,$3,$4) as id',
      [version, 'Draft assessment', 'practice', lesson])).rows[0].id;
    await rejects(() => asActor(teacher,
      'select public.remove_draft_lesson($1)', [lesson]),
    /lesson still has attached content, citations, transcript, assessments or learner records/i);
    await q('delete from public.assessments where id=$1', [assessment]);

    const policy = (await asActor(teacher,
      `insert into public.course_completion_policies (course_version_id, completion_mode)
       values ($1,'requirements') returning id`, [version])).rows[0].id;
    await asActor(teacher,
      `insert into public.course_completion_requirements
         (completion_policy_id, type, target_lesson_id, position)
       values ($1,'lesson_completion',$2,1)`, [policy, lesson]);
    await rejects(() => asActor(teacher,
      'select public.remove_draft_lesson($1)', [lesson]),
    /lesson still has attached content, citations, transcript, assessments or learner records/i);
    await q('delete from public.course_completion_policies where id=$1', [policy]);
    assert((await asActor(teacher,
      'select public.remove_draft_lesson($1) as removed', [lesson])).rows[0].removed === true,
    'a lesson could not be removed after its assessment and completion requirement were cleared');

    const empty = await draft();
    await rejects(() => asActor(teacher,
      'select public.set_course_version_status($1,$2,$3,$4)',
      [empty.version, 'submitted', teacher, 'empty curriculum test']),
    /has no lessons and cannot be sent for review/i);
    const sectionWithLesson = await newSection(empty.version);
    await newLesson(sectionWithLesson);
    const submitted = await asActor(teacher,
      'select version_status from public.set_course_version_status($1,$2,$3,$4)',
      [empty.version, 'submitted', teacher, 'curriculum ready']);
    assert(submitted.rows[0].version_status === 'submitted',
      'a draft with a lesson was not allowed to be sent for review');
  });

  await test('direct append still works for a draft, but table updates and deletes remain closed', async () => {
    const { course, version } = await draft();
    const section = (await asActor(teacher,
      `insert into public.course_sections (course_version_id, title, position)
       values ($1,'Directly appended',1) returning id`, [version])).rows[0].id;
    const lesson = (await asActor(teacher,
      `insert into public.lessons (section_id, title, position, type, is_preview)
       values ($1,'Directly appended lesson',1,'video',false) returning id`, [section])).rows[0].id;
    assert((await q('select 1 from public.course_sections where id=$1', [section])).rows.length === 1
      && (await q('select 1 from public.lessons where id=$1', [lesson])).rows.length === 1,
    'the existing direct append path no longer works in a draft');

    await rejects(() => asActor(teacher,
      'update public.course_sections set title=$2 where id=$1', [section, 'Bypass']), /permission denied/i);
    await rejects(() => asActor(teacher,
      'delete from public.course_sections where id=$1', [section]), /permission denied/i);
    await rejects(() => asActor(teacher,
      'update public.lessons set title=$2 where id=$1', [lesson, 'Bypass']), /permission denied/i);
    await rejects(() => asActor(teacher,
      'delete from public.lessons where id=$1', [lesson]), /permission denied/i);
    await rejects(() => asActor(teacher,
      `insert into public.lesson_resources (lesson_id, resource_type, external_url, display_name, position)
       values ($1,'video','https://example.org/bypass.mp4','Bypass',1)`, [lesson]), /permission denied/i);

    await asActor(teacher,
      'select public.set_course_version_status($1,$2,$3,$4)', [version, 'submitted', teacher, 'curriculum insert lock test']);
    await rejects(() => asActor(teacher,
      `insert into public.course_sections (course_version_id, title, position)
       values ($1,'Locked section',2)`, [version]), /cannot modify sections of course version/i);
    await rejects(() => asActor(teacher,
      `insert into public.lessons (section_id, title, position, type, is_preview)
       values ($1,'Locked lesson',2,'video',false)`, [section]), /cannot modify lessons of course version/i);
    await rejects(() => asActor(teacher,
      'select public.set_draft_section_title($1,$2)', [section, 'No longer editable']),
    /only draft course content can be edited/i);
    await rejects(() => asActor(teacher,
      'select public.remove_draft_lesson($1)', [lesson]),
    /only draft course content can be removed/i);
  });
}
