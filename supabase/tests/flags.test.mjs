// The feature-flag register.
//
// The invariant that matters: a CODE-gated flag cannot be turned on at
// runtime. That rule exists because the whole architecture is "build it all,
// enable it later from the admin dashboard" — and some of those features need
// a deploy, a provider, or a policy document first. If the dashboard could
// flip them, the promise would be a lie and the feature would break in front
// of a user.
//
// It is enforced by a trigger rather than by the UI hiding the control,
// because a UI that hides something is not a control.
//
// The register is also the documentation: FLAGS.md is what a person reads
// before flipping anything, so the last test here holds the file against the
// table. A key in one and not the other is a ghost flag — either a feature the
// dashboard can switch that nobody wrote down, or a promise in the docs that
// the database does not keep.

import { readFileSync } from 'node:fs';

/**
 * Parse the two tables in FLAGS.md. The flag table is
 * `| Flag | Gates | Type | Preconditions |` where "Type" is the gate; the
 * controls table is `| Key | Type | Gate | Current value | What it decides |`
 * where "Type" is the SQL value type. Same shape, different meaning, so they
 * are read separately rather than by column position.
 */
function documentedFlags(markdown) {
  const gates = { ADMIN: 'admin', 'ADMIN + SETUP': 'admin_setup', CODE: 'code', NONE: null };
  // "ADMIN+SETUP", "admin + setup" and "ADMIN + SETUP" are one gate.
  const gateOf = (label) => {
    const normalized = String(label ?? '').toUpperCase().replace(/\s*\+\s*/, ' + ').trim();
    if (!Object.prototype.hasOwnProperty.call(gates, normalized)) {
      throw new Error(`FLAGS.md: unknown gate "${label}"`);
    }
    return gates[normalized];
  };
  const flags = new Map();
  const controls = new Map();
  let section = null;
  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    if (line.startsWith('| Flag |')) { section = 'flags'; continue; }
    if (line.startsWith('| Key |')) { section = 'controls'; continue; }
    if (!line.startsWith('|')) { section = null; continue; }
    const cells = line.split('|').map((c) => c.trim());
    // The |---|---| rule under a header is a row of this shape and says nothing.
    if (cells.slice(1, -1).every((c) => /^:?-{2,}:?$/.test(c))) continue;
    if (!section || !cells[1]?.startsWith('`')) continue;
    const key = cells[1].replace(/^`|`$/g, '');
    if (!key) continue;
    if (section === 'flags') flags.set(key, gateOf(cells[3]));
    else controls.set(key, { valueType: cells[2], gate: gateOf(cells[3]) });
  }
  return { flags, controls };
}

export async function run(ctx) {
  const {
    q, test, assert, rejects,
    asUser, committed,
    newUser, newProfile, grantRole, bootstrapAdmin,
  } = ctx;

  const admin = await bootstrapAdmin('flag-admin@example.com');
  const staffId = await newUser('flag-governance@example.com');
  await newProfile(staffId, 'Governance Admin');
  await committed(async () => {
    await grantRole(staffId, 'governance_admin', admin);
  });

  const nobody = await newUser('flag-nobody@example.com');
  await newProfile(nobody, 'Nobody');

  const count = async (sql, params) =>
    (await q(`select count(*)::int n from (${sql}) t`, params)).rows[0].n;

  // -------------------------------------------------------------------
  // The seed
  // -------------------------------------------------------------------
  await test('incomplete coursework, subscriptions and D7 switches cannot be enabled or demoted by an admin', async () => {
    for (const key of ['learning.assignments', 'learning.cohorts', 'commerce.subscriptions', 'companion.ayah_daily', 'learning.quran_sync', 'companion.prayer_tools', 'platform.calendar']) {
      const row = (await q('select value_text, gate_type from public.platform_settings where key=$1', [key])).rows[0];
      assert(row.value_text === 'false' && row.gate_type === 'code', `${key} is not off and deployment-gated`);
      await rejects(() => asUser(admin, () => q(
        "update public.platform_settings set value_text='true' where key=$1", [key])), /CODE-gated/i);
      await rejects(() => asUser(admin, () => q(
        "update public.platform_settings set gate_type='admin' where key=$1", [key])), /metadata is managed/i);
      const after = (await q('select value_text, gate_type from public.platform_settings where key=$1', [key])).rows[0];
      assert(after.value_text === 'false' && after.gate_type === 'code', `${key} changed through the runtime door`);
    }
  });

  await test('D7 deployment gates preserve previously enabled and disabled values', async () => {
    const migration=readFileSync('supabase/migrations/20261281133000_companion_counter_and_gates.sql','utf8');
    await q('begin');
    try {
      await q("set local app.bypassing_code_flag='on'");
      await q("update public.platform_settings set value_text='true' where key in ('companion.ayah_daily','learning.quran_sync')");
      await ctx.exec(migration);
      const rows=(await q("select key,value_text,gate_type from public.platform_settings where key in ('companion.ayah_daily','learning.quran_sync','companion.prayer_tools','platform.calendar') order by key")).rows;
      assert(rows.length===4,'the gate did not cover all four features');
      for(const r of rows) {
        const expected=['companion.ayah_daily','learning.quran_sync'].includes(r.key) ? 'true' : 'false';
        assert(r.value_text===expected && r.gate_type==='code',`migration changed ${r.key} from ${expected}`);
      }
    } finally {await q('rollback');}
  });

  await test('the session counter ships off and can be switched independently by an administrator', async () => {
    const row=(await q("select value_text,gate_type from public.platform_settings where key='companion.dhikr_counter'")).rows[0];
    assert(row.value_text==='false' && row.gate_type==='admin_setup', 'the counter did not ship off and independently switchable');
    await asUser(admin,async()=>{
      await q("update public.platform_settings set value_text='true' where key='companion.dhikr_counter'");
      assert((await q("select public.setting_bool('companion.dhikr_counter',false) v")).rows[0].v===true,'admin could not enable counter');
      assert((await q("select public.setting_bool('companion.prayer_tools',false) v")).rows[0].v===false,'counter enabled unbuilt prayer tools');
    });
    await asUser(nobody,async()=>{
      const result=await q("update public.platform_settings set value_text='true' where key='companion.dhikr_counter' returning key");
      assert(result.rows.length===0,'non-admin changed the counter switch');
    });
  });

  await test('calculated Hijri date is independently switched off by default', async () => {
    const row=(await q("select value_text,gate_type from public.platform_settings where key='companion.hijri_date'")).rows[0];
    assert(row.value_text==='false' && row.gate_type==='admin_setup','date display must ship off');
    await asUser(admin,async()=>{
      await q("update public.platform_settings set value_text='true' where key='companion.hijri_date'");
      assert((await q("select public.setting_bool('companion.hijri_date',false) v")).rows[0].v===true,'admin cannot enable');
    });
    await asUser(nobody,async()=>{
      const result=await q("update public.platform_settings set value_text='true' where key='companion.hijri_date' returning key");
      assert(result.rows.length===0,'non-admin changed switch');
    });
  });

  await test('calculated prayer times are independently switched off by default', async () => {
    const row=(await q("select value_text,gate_type from public.platform_settings where key='companion.calculated_prayer_times'")).rows[0];
    assert(row.value_text==='false' && row.gate_type==='admin_setup','prayer times must ship off');
    await asUser(admin,async()=>{
      await q("update public.platform_settings set value_text='true' where key='companion.calculated_prayer_times'");
      assert((await q("select public.setting_bool('companion.calculated_prayer_times',false) v")).rows[0].v===true,'admin cannot enable');
      assert((await q("select public.setting_bool('companion.prayer_tools',false) v")).rows[0].v===false,'broader prayer tools unexpectedly enabled');
    });
    await asUser(nobody,async()=>{
      const result=await q("update public.platform_settings set value_text='true' where key='companion.calculated_prayer_times' returning key");
      assert(result.rows.length===0,'non-admin changed switch');
    });
  });

  await test('child login can be switched on only by an administrator after deployment', async () => {
    const row = (await q("select value_text, gate_type from public.platform_settings where key='family.child_login'")).rows[0];
    assert(row.value_text === 'false' && row.gate_type === 'admin_setup', 'the creation switch did not ship off');
    await asUser(admin, async () => {
      await q("update public.platform_settings set value_text='true' where key='family.child_login'");
      const current = (await q("select value_text from public.platform_settings where key='family.child_login'")).rows[0];
      assert(current.value_text === 'true', 'admin could not enable child login creation');
    });
    await asUser(nobody, async () => {
      const result = await q("update public.platform_settings set value_text='true' where key='family.child_login' returning key");
      assert(result.rows.length === 0, 'a non-admin could enable the child login switch');
    });
  });

  await test('the restored creation migration preserves both enabled and disabled values', async () => {
    const migration = readFileSync('supabase/migrations/20261281065000_child_login_creation_switch.sql', 'utf8');
    for (const value of ['true', 'false']) {
      await q('begin');
      try {
        await q("update public.platform_settings set value_text=$1 where key='family.child_login'", [value]);
        await ctx.exec(migration);
        const row = (await q("select value_text,gate_type from public.platform_settings where key='family.child_login'")).rows[0];
        assert(row.value_text === value && row.gate_type === 'admin_setup', `migration changed ${value} or the gate`);
      } finally { await q('rollback'); }
    }
  });

  await test('child-login containment preserves an enabled flag but removes the application attachment grant', async () => {
    const migration = readFileSync('supabase/migrations/20261281060000_child_login_creation_containment.sql', 'utf8');
    await q('begin');
    try {
      await q("set local app.bypassing_code_flag = 'on'");
      await q("update public.platform_settings set value_text='true', gate_type='admin' where key='family.child_login'");
      await ctx.exec(migration);
      const row = (await q("select value_text, gate_type from public.platform_settings where key='family.child_login'")).rows[0];
      assert(row.value_text === 'true' && row.gate_type === 'code', 'existing setting was not preserved');
      const access = (await q("select has_function_privilege('authenticated', 'public.attach_child_login(uuid,uuid)', 'execute') as allowed")).rows[0];
      assert(access.allowed === false, 'authenticated may still attach an arbitrary user');
      const reserve = (await q("select has_function_privilege('authenticated', 'public.reserve_child_login(uuid,text)', 'execute') as allowed")).rows[0];
      assert(reserve.allowed === false, 'an older route can still reserve before creating an auth identity');
    } finally { await q('rollback'); }
    await q("select set_config('app.bypassing_code_flag','on',false)");
    try { await q("update public.platform_settings set value_text='true' where key='family.child_login'"); }
    finally { await q("select set_config('app.bypassing_code_flag','',false)"); }
    try {
      await asUser(admin, async () => {
        await q("update public.platform_settings set value_text='false' where key='family.child_login'");
        assert((await q("select value_text from public.platform_settings where key='family.child_login'")).rows[0].value_text === 'false', 'operator cannot switch off the existing flag');
      });
    } finally { await q("update public.platform_settings set value_text='false' where key='family.child_login'"); }
  });

  await test('subscription gate preserves an already-enabled value, and an admin can switch it off', async () => {
    const migration = readFileSync('supabase/migrations/20261281037000_subscriptions_terms_gate.sql', 'utf8');
    await q('begin');
    try {
      await q("set local app.bypassing_code_flag = 'on'");
      await q("update public.platform_settings set value_text='true', gate_type='admin_setup' where key='commerce.subscriptions'");
      await ctx.exec(migration);
      const row = (await q("select value_text, gate_type from public.platform_settings where key='commerce.subscriptions'")).rows[0];
      assert(row.value_text === 'true' && row.gate_type === 'code', 'migration changed the live value or failed to gate it');
    } finally { await q('rollback'); }
    // Test runtime disable separately, with an authenticated administrator.
    await q("select set_config('app.bypassing_code_flag','on',false)");
    try { await q("update public.platform_settings set value_text='true' where key='commerce.subscriptions'"); }
    finally { await q("select set_config('app.bypassing_code_flag','',false)"); }
    try {
      await asUser(admin, async () => {
        await q("update public.platform_settings set value_text='false' where key='commerce.subscriptions'");
        const row = (await q("select value_text from public.platform_settings where key='commerce.subscriptions'")).rows[0];
        assert(row.value_text === 'false', 'operator cannot switch off an enabled subscription flag');
      });
    } finally { await q("update public.platform_settings set value_text='false' where key='commerce.subscriptions'"); }
  });

  await test('the whole register is seeded, with a gate type on every flag', async () => {
    const total = await count(`select 1 from public.platform_settings`);
    assert(total >= 86, `expected at least 86 flags, found ${total}`);

    // platform_settings is a generic settings table: governance.panel_required
    // and governance.min_approvals live here too and are not feature flags.
    // flag_group is what marks a seeded flag, so that is the population to
    // assert over.
    const flags = await count(
      `select 1 from public.platform_settings where flag_group is not null`);
    assert(flags >= 86, `expected at least 86 seeded flags, found ${flags}`);

    const untyped = await count(
      `select 1 from public.platform_settings
        where flag_group is not null and gate_type is null`);
    assert(untyped === 0, `${untyped} flag(s) have no gate type`);

    const blank = await count(
      `select 1 from public.platform_settings
        where flag_group is not null and length(btrim(description)) = 0`);
    assert(blank === 0, `${blank} flag(s) have no description`);
  });

  await test('every flag group is populated', async () => {
    const groups = (await q(
      `select flag_group g, count(*)::int n from public.platform_settings
        group by flag_group order by flag_group`)).rows;

    const named = groups.filter((r) => r.g);
    assert(named.length >= 6, `expected at least 6 groups, found ${named.length}`);
    for (const g of named) {
      assert(g.n > 0, `group '${g.g}' is empty`);
    }
  });

  // The one flag that is on, and why. Everything else ships off.
  //
  // `platform.withdrawal_right` is the checkout's 14-day withdrawal question. The
  // owner decided on 2026-11-01 that it should be asked and answered at checkout,
  // so it is on — and it is on in a way that cannot take a right away: with no
  // refunds policy in force the box disappears and everybody keeps the 14 days.
  // The list is deliberately short and each entry carries its reason; a second
  // entry needs a second decision, not a second line.
  const DELIBERATELY_ON = {
    'platform.withdrawal_right':
      'owner decision 2026-11-01: the 14-day withdrawal question is asked at checkout',
    'family.guardian_verification':
      'owner decision 2026-11-01: every child is enrolled only behind a verified guardian',
  };

  await test('everything ships off, except what the owner switched on', async () => {
    // The architecture promise: built to completion, enabled later. A flag
    // found on at seed time means something was released by accident.
    const on = (await q(
      `select key from public.platform_settings
        where value_text = 'true' and gate_type is not null
        order by key`)).rows.map((r) => r.key);
    const unexpected = on.filter((key) => !(key in DELIBERATELY_ON));
    assert(unexpected.length === 0, `feature flag(s) shipped enabled: ${unexpected.join(', ')}`);
  });

  await test('the switches the owner turned on are on, and say why', async () => {
    for (const [key, why] of Object.entries(DELIBERATELY_ON)) {
      const row = (await q(
        'select value_text from public.platform_settings where key = $1',
        [key])).rows[0];
      assert(row.value_text === 'true', `${key} is ${row.value_text}: ${why}`);
    }

    // Guardian verification, specifically: the children's policy states that every
    // child is enrolled behind a verified guardian, and this row is what makes the
    // software agree with the document.
    const gv = (await q(
      `select preconditions, gate_type from public.platform_settings
        where key = 'family.guardian_verification'`)).rows[0];
    assert(gv.gate_type === 'admin_setup',
      'verification is a human review queue, so it stays a setup question');
    assert(/2026-11-01/.test(gv.preconditions),
      'the register does not say when the switch moved');
  });

  await test('the register has one row per key', async () => {
    // key is the primary key, so this cannot fail — but FLAGS.md held two
    // duplicate keys before they were merged, and the seed would have silently
    // collapsed them. Assert the merge actually happened.
    const keys = await count(`select key from public.platform_settings`);
    const distinct = await count(`select distinct key from public.platform_settings`);
    assert(keys === distinct, `${keys} rows but ${distinct} distinct keys`);

    for (const k of ['learning.wishlist', 'teaching.applications']) {
      const n = await count(`select 1 from public.platform_settings where key = $1`, [k]);
      assert(n === 1, `'${k}' has ${n} rows; the duplicate should have been merged`);
      const pre = (await q(
        'select preconditions p from public.platform_settings where key = $1', [k])).rows[0].p;
      assert(pre && pre.length > 10,
        `'${k}' lost its preconditions in the merge`);
    }
  });

  // -------------------------------------------------------------------
  // The gate
  // -------------------------------------------------------------------
  await test('a CODE-gated flag cannot be enabled at runtime', async () => {
    const key = (await q(
      `select key from public.platform_settings where gate_type = 'code' limit 1`)).rows[0].key;

    await rejects(() => q(
      `update public.platform_settings set value_text = 'true' where key = $1`, [key]),
      'a CODE-gated flag was enabled through the ordinary path');

    const still = (await q(
      'select value_text v from public.platform_settings where key = $1', [key])).rows[0].v;
    assert(still === 'false', `the CODE flag is now '${still}'`);
  });

  await test('inserting a CODE flag already enabled is refused too', async () => {
    await rejects(() => q(
      `insert into public.platform_settings (key, description, value_type, value_text, gate_type)
       values ('test.code_probe', 'Probe', 'boolean', 'true', 'code')`),
      'a CODE flag was inserted enabled');
  });

  await test('a deploy can still enable one, via the bypass', async () => {
    const key = (await q(
      `select key from public.platform_settings where gate_type = 'code' limit 1`)).rows[0].key;

    await committed(async () => {
      await q(`set local app.bypassing_code_flag = 'on'`);
      await q(`update public.platform_settings set value_text = 'true' where key = $1`, [key]);
    });

    const now = (await q(
      'select value_text v from public.platform_settings where key = $1', [key])).rows[0].v;
    assert(now === 'true', 'the bypass did not let a migration enable the flag');

    // Put it back, so the "everything ships off" invariant holds for reruns.
    await q(`update public.platform_settings set value_text = 'false' where key = $1`, [key]);
  });

  await test('an ADMIN flag can be flipped, and setting_bool follows', async () => {
    const key = (await q(
      `select key from public.platform_settings where gate_type = 'admin' limit 1`)).rows[0].key;

    await q(`update public.platform_settings set value_text = 'true' where key = $1`, [key]);
    let v = (await q('select public.setting_bool($1, false) v', [key])).rows[0].v;
    assert(v === true, `setting_bool returned ${v} after enabling '${key}'`);

    await q(`update public.platform_settings set value_text = 'false' where key = $1`, [key]);
    v = (await q('select public.setting_bool($1, false) v', [key])).rows[0].v;
    assert(v === false, `setting_bool returned ${v} after disabling '${key}'`);
  });

  await test('a value that does not match its declared type is refused', async () => {
    await rejects(() => q(
      `insert into public.platform_settings (key, description, value_type, value_text)
       values ('test.bad_bool', 'Probe', 'boolean', 'yes')`),
      "a boolean setting accepted 'yes'");

    await rejects(() => q(
      `insert into public.platform_settings (key, description, value_type, value_text)
       values ('test.bad_int', 'Probe', 'integer', 'twelve')`),
      "an integer setting accepted 'twelve'");
  });

  // -------------------------------------------------------------------
  // Who may touch it
  // -------------------------------------------------------------------
  await test('an ordinary user can neither read nor write the register', async () => {
    await asUser(nobody, async () => {
      const seen = await count(`select 1 from public.platform_settings`);
      assert(seen === 0, `an ordinary user read ${seen} flags`);
    });

    await asUser(nobody, async () => {
      const before = await count(
        `select 1 from public.platform_settings where value_text = 'true'`);
      await q(`update public.platform_settings set value_text = 'true'`);
      const after = await count(
        `select 1 from public.platform_settings where value_text = 'true'`);
      assert(before === after,
        `an ordinary user enabled ${after - before} flag(s)`);
    });
  });

  await test('a non-platform privileged role reads the register and cannot flip it', async () => {
    // governance_admin is privileged but not platform_admin. Reading is staff
    // work — knowing a feature is off is part of the job. Writing is not: a
    // switch is the owner's decision, and since 2026-10-24 the table refuses a
    // non-owner rather than trusting the dashboard to hide the toggle.
    //
    // Two transactions, because a statement that raises aborts the one it is
    // in — the read has to finish before the refusal is provoked.
    await asUser(staffId, async () => {
      const seen = await count(`select 1 from public.platform_settings`);
      assert(seen >= 86, `a governance admin read only ${seen} flags`);
    });

    const row = (await q(
      `select key, value_text from public.platform_settings
        where gate_type = 'admin' and setting_kind = 'flag' limit 1`)).rows[0];

    await rejects(
      () => asUser(staffId, async () => {
        await q(`update public.platform_settings set value_text = $1 where key = $2`,
          [row.value_text === 'true' ? 'false' : 'true', row.key]);
      }),
      /only the platform admin/);

    const after = (await q(
      'select value_text v from public.platform_settings where key = $1', [row.key])).rows[0].v;
    assert(after === row.value_text, 'the switch moved');
  });

  // -------------------------------------------------------------------
  // The register is the documentation
  // -------------------------------------------------------------------
  await test('FLAGS.md and platform_settings describe the same register', async () => {
    const markdown = readFileSync(
      new URL('../../FLAGS.md', import.meta.url), 'utf8');
    const { flags, controls } = documentedFlags(markdown);
    const rows = (await q(
      `select key, value_type, gate_type from public.platform_settings order by key`)).rows;
    const inDb = new Map(rows.map((r) => [r.key, r]));

    // A floor, not a count. The contract is the set comparison below — neither
    // side may hold a key the other lacks — and that comparison already fixes the
    // size. This only catches a parser that lost the table altogether, which is
    // how a document silently stops being checked.
    assert(flags.size >= 80, `FLAGS.md documented only ${flags.size} flags`);
    assert(controls.size === 20, `expected the 20 controls in FLAGS.md, found ${controls.size}`);

    // Neither side may hold a key the other lacks. Reported as a set rather
    // than a count, because a count hides a swap.
    const undocumented = [...inDb.keys()].filter((k) => !flags.has(k) && !controls.has(k));
    const ghostFlags = [...flags.keys()].filter((k) => !inDb.has(k));
    const ghostControls = [...controls.keys()].filter((k) => !inDb.has(k));
    assert(undocumented.length === 0,
      `in the database but not in FLAGS.md: ${undocumented.join(', ')}`);
    assert(ghostFlags.length === 0,
      `documented but absent from platform_settings: ${ghostFlags.join(', ')}`);
    assert(ghostControls.length === 0,
      `controls documented but absent: ${ghostControls.join(', ')}`);

    // The gate is the safety claim, so a disagreement here is the serious one:
    // the docs would be telling an admin a flag is CODE-gated and unflippable
    // when the dashboard is about to let them flip it, or the reverse.
    for (const [key, gate] of flags) {
      const row = inDb.get(key);
      const dbGate = row.gate_type ?? null;
      assert(dbGate === gate,
        `${key}: FLAGS.md says gate ${gate}, platform_settings says ${dbGate}`);
      assert(row.value_type === 'boolean',
        `${key}: a documented flag is value_type ${row.value_type}, not boolean`);
    }
    for (const [key, doc] of controls) {
      const row = inDb.get(key);
      assert(row.value_type === doc.valueType,
        `${key}: FLAGS.md says ${doc.valueType}, platform_settings says ${row.value_type}`);
      assert((row.gate_type ?? null) === (doc.gate ?? null),
        `${key}: FLAGS.md says gate ${doc.gate}, platform_settings says ${row.gate_type}`);
    }

    // Everything the register holds must be off until it is switched on, which
    // is what makes "built to completion, enabled later" a promise rather than
    // a hope. The controls are excluded: they carry values, not features.
    const enabled = rows.filter((r) => flags.has(r.key) && r.value_type === 'boolean');
    void enabled;
    const on = (await q(
      `select key from public.platform_settings where value_text = 'true' order by key`)).rows
      .map((r) => r.key)
      .filter((key) => !(key in DELIBERATELY_ON));
    assert(on.length === 0, `flags shipped on: ${on.join(', ')}`);
    assert(enabled.length === flags.size, 'a documented flag is not a boolean switch');
  });

  await test('a precondition describes the software as it is, not the month it was written', async () => {
    // Two rows had drifted far enough to be false, which is worse than vague: a
    // reader acts on them. `platform.cost_controls` said "Nothing exists" about a
    // quota that ships, and `platform.search` blamed a missing index when what is
    // missing is a decision about transcripts — the kind of sentence that sends
    // the next session to index a column that does not exist.
    const cost = (await q(
      `select preconditions, gate_type, value_text from public.platform_settings
        where key = 'platform.cost_controls'`)).rows[0];
    assert(!/nothing exists/i.test(cost.preconditions),
      'the storage control still claims nothing exists');
    assert(/media_upload_allowance\(\)/.test(cost.preconditions),
      'the row does not name the function that enforces the quota');
    assert(/spend alert/i.test(cost.preconditions),
      'the row no longer says which half is missing');

    const search = (await q(
      `select preconditions from public.platform_settings
        where key = 'platform.search'`)).rows[0];
    assert(/transcripts/i.test(search.preconditions),
      'the search row does not acknowledge stored transcripts');
    assert(/lesson search includes optional author-provided transcripts/i.test(search.preconditions),
      'the search row does not describe transcript search');
    const relation = (await q("select to_regclass('public.lesson_transcripts') as name")).rows[0].name;
    assert(relation === 'lesson_transcripts', 'the transcript relation does not exist');
    assert(!/index over lesson bodies/i.test(search.preconditions),
      'the search row still promises an index over a column that does not exist');

    // Both corrections leave the switch exactly as it was. A sentence changing
    // is not a feature shipping.
    assert(cost.gate_type === 'admin' && cost.value_text === 'false',
      'the storage control was switched or re-gated while its sentence was fixed');
  });

  await test('notification delivery is explicitly email-only and remains off', async () => {
    const row = (await q(
      `select value_text, description, preconditions
         from public.platform_settings where key = 'delivery.notifications'`,
    )).rows[0];
    assert(row.value_text === 'false', 'the migration enabled outbound notifications');
    assert(/outbound email delivery only/i.test(row.description), 'the flag still implies SMS or push delivery');
    assert(/SMS and push are not part of this launch/i.test(row.preconditions), 'the launch boundary is missing');
    assert(/CRON_SECRET/.test(row.preconditions) && /scheduler/i.test(row.preconditions),
      'the enablement checklist omits the secret or scheduler');
  });

  await test('setting_bool stays readable by everyone', async () => {
    // The app gates features for ordinary users too, so the accessor has to
    // work even though the table is not readable. This is why there is a
    // SECURITY DEFINER function rather than a plain select.
    await asUser(nobody, async () => {
      const v = await q(`select public.setting_bool('learning.progress', true) v`);
      assert(v.rows[0].v === false,
        'setting_bool leaked the register or returned the wrong default');
    });
  });
}
