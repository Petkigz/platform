// A course's address in the letters of its title (migration 20261281166000).
//
// The owner's decision, 2026-11-29: a course whose title is not in Latin
// letters keeps it in its own language. The application makes the address
// from the title (`web/src/lib/course-address.ts`, tested beside it); this
// suite holds what the column itself takes and refuses, whoever writes to it.

export async function run(ctx) {
  const { q, test, assert, rejects, bootstrapAdmin, newInstructor, newCourse } = ctx;

  const admin = await bootstrapAdmin('address-admin@example.com');
  const teacher = await newInstructor('address-teacher@example.com', admin);

  const CHECK = /courses_slug_check/;

  await test('course address: every form the old check took is still taken', async () => {
    for (const slug of ['a', '0', 'a-b', 'address-tajwid-for-beginners', 'course-3f9a2c1b0d', 'a1-b2-c3', 'x'.repeat(200)]) {
      await newCourse(teacher, { slug });
    }
  });

  await test('course address: the letters of the title are taken', async () => {
    const slugs = [
      'مقدمة-في-التجويد', 'তাজবিদ-পরিচিতি', '泰吉威德入门', 'தஜ்வீத்-அறிமுகம்', 'таджвид-первый-урок', 'τατζουίντ',
      'tajweed-مقدمة', 'تجويد-1', 'baslangıc', 'تَجْوِيد', 'می\u200cخواهم', '한국어-강좌', 'ไทย๑๒๓', '𠀀-𠀁',
    ];
    for (const slug of slugs) {
      const id = await newCourse(teacher, { slug, title: slug });
      const back = await q('select id from public.courses where slug = $1', [slug]);
      assert(back.rows.length === 1 && back.rows[0].id === id, `${slug} is found by its address`);
    }
    // The unique index still keeps one address to one course.
    await rejects(() => newCourse(teacher, { slug: 'مقدمة-في-التجويد' }), /courses_slug_key|duplicate key/);
  });

  await test('course address: what a Latin keyboard types is as it was, character for character', async () => {
    // Each of the first 127 characters between two letters: taken exactly when
    // the old pattern took it.
    for (let code = 1; code < 128; code += 1) {
      const ch = String.fromCharCode(code);
      const slug = `adr${code}a${ch}b`;
      if (/[a-z0-9]/.test(ch) || ch === '-') await newCourse(teacher, { slug });
      else await rejects(() => newCourse(teacher, { slug }), CHECK);
    }
    for (const slug of ['', '-a', 'a-', 'a--b', '-', 'Tajwid', 'مقدمة-', '-مقدمة', 'مقدمة--في']) {
      await rejects(() => newCourse(teacher, { slug }), CHECK);
    }
  });

  await test('course address: nothing that cannot be seen, and nothing that turns the text round', async () => {
    const unseen = [
      '\u0080', '\u0085', '\u00a0', '\u00ad', '\u034f', '\u061c', '\u115f', '\u1160', '\u1680', '\u17b4', '\u180b', '\u180e',
      '\u2000', '\u200b', '\u200e', '\u200f', '\u2028', '\u2029', '\u202a', '\u202e', '\u202f', '\u205f', '\u2060', '\u2066',
      '\u2069', '\u206f', '\u3000', '\u3164', '\ue000', '\uf8ff', '\ufe00', '\ufe0f', '\ufeff', '\uffa0', '\ufffc', '\ufffd',
      '\u{e0001}', '\u{e0041}', '\u{e0100}',
    ];
    for (const ch of unseen) {
      await rejects(() => newCourse(teacher, { slug: `مقدمة${ch}تجويد` }), CHECK);
    }
    // The two joiners Persian and the Indic scripts spell with are not in that list.
    await newCourse(teacher, { slug: 'نیم\u200cفاصله' });
    await newCourse(teacher, { slug: 'ക്ഷ\u200dത്ര' });
  });

  await test('course address: an address that was given out is not changed by the new check', async () => {
    const before = await q(`select slug from public.courses where slug = 'course-3f9a2c1b0d'`);
    assert(before.rows.length === 1, 'the address nobody chose is still there');
    // The comment says what the check is for, to whoever reads the schema.
    const said = await q(
      `select obj_description(c.oid, 'pg_constraint') as d from pg_constraint c
        where c.conname = 'courses_slug_check' and c.conrelid = 'public.courses'::regclass`);
    assert(said.rows.length === 1 && /own script/.test(said.rows[0].d ?? ''), 'the check says what it is for');
    // The other three addresses are as they were: typed by a person, Latin only.
    const others = await q(
      `select conrelid::regclass::text as t, pg_get_constraintdef(oid) as d from pg_constraint
        where contype = 'c' and pg_get_constraintdef(oid) like '%slug%' and pg_get_constraintdef(oid) like '%a-z0-9%'`);
    const tables = others.rows.map((r) => r.t).sort();
    assert(!tables.some((t) => /(^|\.)courses$/.test(t)), 'courses no longer holds the old pattern');
    assert(tables.length >= 2, `the other addresses keep theirs (${tables.join(', ')})`);
  });
}
