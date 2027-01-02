// What the staff page for the reviewer register says is what the database does.
//
// `/admin/reviewers` was put into the reader's language on 2026-11-29, and
// with that it began to say several things in so many words: who may read the
// register, that a subject which is "granted" may still not be in force and
// why, that a last day typed into it lasts the whole of that day, that a
// decision the register already held changes nothing, and that a declaration
// recorded as barring can be heard again. `reviewer_register.test.mjs` pins
// the chain that makes somebody a reviewer. This pins those sentences, so
// that a change to a policy or a function that makes one of them untrue fails
// here and somebody rewrites the sentence (`web/src/lib/reviewer-desk.ts`,
// `rreg.` in the catalogue).

export async function run(ctx) {
  const { q, test, assert, rejects, asUser, committed, newUser, newProfile, grantRole, bootstrapAdmin } = ctx;

  const owner = await bootstrapAdmin('desk-owner@example.com');
  await newProfile(owner, 'Desk Owner');
  const person = async (email, name, role) => {
    const user = await newUser(email);
    await newProfile(user, name);
    if (role) await committed(() => grantRole(user, role, owner));
    return user;
  };
  const governance = await person('desk-governance@example.com', 'Desk Governance', 'governance_admin');
  const support = await person('desk-support@example.com', 'Desk Support', 'support_agent');
  const board = await person('desk-board@example.com', 'Desk Board', 'scholarly_panel_member');
  const waitingUser = await person('desk-waiting@example.com', 'Desk Waiting');
  const verifiedUser = await person('desk-verified@example.com', 'Desk Verified');

  const subject = (await committed(() => q(
    `insert into public.subject_areas (code, name, status) values ($1,'Desk Tajweed','active') returning id`,
    [`desk.tajweed.${crypto.randomUUID().slice(0, 8)}`]))).rows[0].id;

  /** A decision that lasts: later tests read back what an earlier one recorded. */
  async function act(actor, sql, params = []) {
    await q('begin');
    await q(`select set_config('request.jwt.claims',$1,true)`, [JSON.stringify({ sub: actor, role: 'authenticated' })]);
    await q('set local role authenticated');
    try {
      const result = await q(sql, params);
      await q('commit');
      return result.rows[0]?.r;
    } catch (e) {
      await q('rollback');
      throw e;
    }
  }
  const register = (actor, bio) => act(actor, 'select public.register_as_reviewer($1) as r', [bio]);
  const record = (actor, profile, type, title) =>
    act(actor, 'select public.record_reviewer_qualification($1,$2,$3,$4,$5,$6) as r', [profile, type, title, null, subject, null]);
  const setStatus = (actor, profile, status, note = null) =>
    act(actor, 'select public.set_reviewer_status($1,$2,$3) as r', [profile, status, note]);
  const check = (actor, qualification, decision, until = null) =>
    act(actor, 'select public.verify_reviewer_qualification($1,$2,$3) as r', [qualification, decision, until]);
  const grant = (actor, profile, scope, status, until = null) =>
    act(actor, 'select public.set_reviewer_authorization($1,$2,$3,$4,$5) as r', [profile, subject, scope, status, until]);
  const declare = (actor, type, description) =>
    act(actor, 'select public.declare_reviewer_conflict($1,$2,$3) as r', [type, description, null]);
  const assess = (actor, declaration, status, notes = null) =>
    act(actor, 'select public.assess_reviewer_conflict($1,$2,$3) as r', [declaration, status, notes]);
  const authorised = async (user, scope = 'scholarly') =>
    (await q('select public.is_authorised_reviewer($1,$2,$3) as ok', [user, subject, scope])).rows[0].ok;
  const grantRow = async (id) =>
    (await q('select status, effective_from, effective_until from public.reviewer_subject_authorizations where id = $1', [id])).rows[0];

  /** The end of a day in UTC, as `lastDayOf()` sends a day typed into the page. */
  const endOfDay = (offsetDays) => {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offsetDays, 23, 59, 59, 999)).toISOString();
  };
  const startOfToday = () => {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
  };

  const waiting = await register(waitingUser, 'I teach tajweed in Mbarara.');
  const verified = await register(verifiedUser, 'I studied in Madinah.');
  const waitingCredential = await record(waitingUser, waiting.reviewerProfileId, 'ijazah', 'Ijazah in Hafs');
  const verifiedCredential = await record(verifiedUser, verified.reviewerProfileId, 'degree', 'BA Sharia');
  await setStatus(governance, verified.reviewerProfileId, 'active');
  const declaration = await declare(verifiedUser, 'family', 'My brother wrote one of these courses.');

  // ---------------------------------------------------------------------
  console.log('\nWho reads the register');

  /** One question as one person, in a transaction of its own: a refused read would spoil the next. */
  const reads = async (who, sql, params = []) => {
    try {
      return await asUser(who, async () => (await q(sql, params)).rows[0].n);
    } catch (e) {
      return `refused ${e.code}`;
    }
  };
  const seen = async (who) => ({
    profiles: await reads(who, 'select count(*)::int n from public.reviewer_profiles where id = any($1)', [[waiting.reviewerProfileId, verified.reviewerProfileId]]),
    credentials: await reads(who, 'select count(*)::int n from public.reviewer_qualifications where id = any($1)', [[waitingCredential.qualificationId, verifiedCredential.qualificationId]]),
    declarations: await reads(who, 'select count(*)::int n from public.reviewer_conflict_declarations where reviewer_profile_id = $1', [verified.reviewerProfileId]),
    names: await reads(who, 'select count(*)::int n from public.user_profiles where user_id = any($1)', [[waitingUser, verifiedUser]]),
    subjects: await reads(who, 'select count(*)::int n from public.subject_areas where id = $1', [subject]),
  });
  const whole = { profiles: 2, credentials: 2, declarations: 1, names: 2, subjects: 1 };

  await test('the owner, governance staff and a support agent read the whole register', async () => {
    for (const [name, who] of [['owner', owner], ['governance', governance], ['support', support]]) {
      const got = await seen(who);
      assert(JSON.stringify(got) === JSON.stringify(whole), `${name} read ${JSON.stringify(got)}`);
    }
  });

  await test('a member of the convened board reads no qualification, which is what the page tells them', async () => {
    // `rreg.boardOnly`: "This page cannot show you the qualifications that are
    // waiting: only the owner and the governance team can read them." If a
    // policy is changed so that the board can read them, this fails, and the
    // sentence and the page's `checksCredentials` branch are to be changed
    // with it.
    await q(`update public.platform_settings set value_text = 'true' where key = 'governance.scholar_board_active'`);
    try {
      const got = await seen(board);
      assert(got.credentials === 0, `a board member read ${got.credentials} qualifications`);
      assert(got.declarations === 0, `a board member read ${got.declarations} declarations`);
      // The verified reviewer is public to every signed-in person; the applicant is not.
      assert(got.profiles === 1, `a board member read ${got.profiles} profiles`);
      // And still the database lets them decide the one thing they cannot see.
      const done = await check(board, waitingCredential.qualificationId, 'verified');
      assert(done.changed === true, 'a convened board member could not check a credential');
    } finally {
      await q(`update public.platform_settings set value_text = 'false' where key = 'governance.scholar_board_active'`);
    }
    const after = (await q(`select value_text from public.platform_settings where key = 'governance.scholar_board_active'`)).rows[0].value_text;
    assert(after === 'false', 'the board was left convened');
  });

  await test('an applicant reads their own entry and nobody else’s', async () => {
    const got = await seen(waitingUser);
    assert(got.credentials === 1, `an applicant read ${got.credentials} qualifications`);
    assert(got.declarations === 0, `an applicant read somebody else’s declaration`);
  });

  // ---------------------------------------------------------------------
  console.log('\nA last day lasts the whole of that day');

  await test('a qualification valid until today is accepted until today ends', async () => {
    // Until 2026-11-29 the page sent the first moment of the day typed, and the
    // database, rightly, called that a window that had already closed.
    await rejects(() => check(owner, verifiedCredential.qualificationId, 'verified', startOfToday()),
      /a validity window that closed on/);
    const done = await check(owner, verifiedCredential.qualificationId, 'verified', endOfDay(0));
    assert(done.changed === true, 'the end of today was not accepted as a last day');
    const row = (await q('select verification_status, valid_until from public.reviewer_qualifications where id = $1', [verifiedCredential.qualificationId])).rows[0];
    assert(row.verification_status === 'verified', 'the qualification was not recorded as checked');
    assert(new Date(row.valid_until).toISOString() === endOfDay(0), `the last day was stored as ${new Date(row.valid_until).toISOString()}`);
  });

  let granted;
  await test('a grant whose last day is today is in force today', async () => {
    granted = await grant(governance, verified.reviewerProfileId, 'scholarly', 'active', endOfDay(0));
    assert(granted.changed === true && granted.status === 'active', 'the grant was not made');
    assert(await authorised(verifiedUser) === true, 'a grant that ends tonight did not authorise today');
    await rejects(() => grant(governance, verified.reviewerProfileId, 'technical', 'active', startOfToday()),
      /an authorisation that expired on/);
  });

  // ---------------------------------------------------------------------
  console.log('\nGranted is not the same as in force');

  await test('deciding what the register already holds changes nothing, and says so', async () => {
    const again = await grant(governance, verified.reviewerProfileId, 'scholarly', 'active', endOfDay(0));
    assert(again.changed === false, 'the same grant twice reported a change');
    assert(again.authorizationId === granted.authorizationId, 'the same grant twice wrote a second row');
  });

  await test('a suspended reviewer keeps a row that says granted, and may review nothing', async () => {
    await setStatus(governance, verified.reviewerProfileId, 'suspended', 'A complaint is being looked at.');
    assert((await grantRow(granted.authorizationId)).status === 'active', 'suspending the reviewer rewrote the grant');
    assert(await authorised(verifiedUser) === false, 'a suspended reviewer was still authorised');
    await setStatus(governance, verified.reviewerProfileId, 'active');
    assert(await authorised(verifiedUser) === true, 'reinstating the reviewer did not bring the grant back');
  });

  await test('a qualification that lapses takes the grant with it, and the row still says granted', async () => {
    // The table wants the check to come before the last day, so both are moved
    // back: a credential checked two days ago that ran out a minute ago.
    const before = (await q('select verified_at from public.reviewer_qualifications where id = $1', [verifiedCredential.qualificationId])).rows[0].verified_at;
    await q(`update public.reviewer_qualifications
                set verified_at = now() - interval '2 days', valid_until = now() - interval '1 minute'
              where id = $1`, [verifiedCredential.qualificationId]);
    try {
      assert((await grantRow(granted.authorizationId)).status === 'active', 'the grant row changed');
      assert(await authorised(verifiedUser) === false, 'a lapsed qualification still authorised');
    } finally {
      await q(`update public.reviewer_qualifications set valid_until = $2, verified_at = $3 where id = $1`, [verifiedCredential.qualificationId, endOfDay(0), before]);
    }
    assert(await authorised(verifiedUser) === true, 'the qualification was not put back');
  });

  await test('a grant whose last day is over is not in force, and the row still says granted', async () => {
    await q(`update public.reviewer_subject_authorizations
                set effective_from = now() - interval '2 days', effective_until = now() - interval '1 minute'
              where id = $1`, [granted.authorizationId]);
    assert((await grantRow(granted.authorizationId)).status === 'active', 'the grant row changed');
    assert(await authorised(verifiedUser) === false, 'a grant whose window closed still authorised');
  });

  // ---------------------------------------------------------------------
  console.log('\nA declaration that bars can be heard again');

  await test('recorded as barring, then resolved, and each answer twice changes nothing', async () => {
    await rejects(() => assess(governance, declaration.declarationId, 'disqualifying'), /say why this declaration is being disqualifying/);
    const bars = await assess(governance, declaration.declarationId, 'disqualifying', 'He edits his brother’s courses.');
    assert(bars.changed === true && bars.status === 'disqualifying', 'the declaration was not recorded as barring');
    const again = await assess(governance, declaration.declarationId, 'disqualifying', 'He edits his brother’s courses.');
    assert(again.changed === false, 'the same answer twice reported a change');
    // The page offers the control again, because the database does.
    const resolved = await assess(governance, declaration.declarationId, 'resolved');
    assert(resolved.changed === true && resolved.status === 'resolved', 'a barring declaration could not be heard again');
    // A support agent, who reads all of it, decides none of it.
    await rejects(() => assess(support, declaration.declarationId, 'under_assessment'), /only a governance admin may assess/);
  });
}
