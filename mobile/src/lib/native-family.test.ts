import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SupabaseClient } from '@supabase/supabase-js';

import {
  addNativeChild,
  createNativeFamily,
  declareNativeAdult,
  fetchNativeChildCourses,
  fetchNativeFamilyOverview,
  fetchNativeOwnLearner,
  joinNativeFamilyAsAdult,
  leaveNativeFamilyAsAdult,
  NATIVE_CHILD_NAME_MAX,
  NATIVE_FAMILY_NAME_MAX,
  parseNativeAdultDeclaration,
  withdrawNativeAdultDeclaration,
} from './native-family.ts';

const FAMILY_ID = '10000000-0000-4000-8000-000000000001';
const USER_ID = '10000000-0000-4000-8000-000000000006';
const CHILD_ID = '20000000-0000-4000-8000-000000000002';
const ADULT_ID = '30000000-0000-4000-8000-000000000007';
const ENROLMENT_ID_1 = '30000000-0000-4000-8000-000000000003';
const ENROLMENT_ID_2 = '40000000-0000-4000-8000-000000000004';
const ENROLMENT_ID_3 = '50000000-0000-4000-8000-000000000005';
const DECLARATION = {
  required: true,
  declared: true,
  withdrawn: false,
  statementVersion: 1,
  statement: 'I am 18 or older, and I am responsible for the children I add.',
  declaredAt: '2026-10-15T10:00:00Z',
  withdrawnAt: null,
};

function mockClient(options: {
  rows?: Record<string, { data: unknown; error?: unknown }>;
  rpcReplies?: Record<string, { data: unknown; error?: unknown }>;
  rpcThrows?: string[];
} = {}): { client: SupabaseClient; calls: Array<Record<string, unknown>> } {
  const calls: Array<Record<string, unknown>> = [];
  const tableRows = options.rows ?? {};
  const rpcReplies = options.rpcReplies ?? {};

  const client = {
    from(table: string) {
      const query = {
        select(columns: string) {
          calls.push({ type: 'select', table, columns });
          return query;
        },
        eq(column: string, value: unknown) {
          calls.push({ type: 'eq', table, column, value });
          return query;
        },
        is(column: string, value: unknown) {
          calls.push({ type: 'is', table, column, value });
          return query;
        },
        order(column: string, options?: unknown) {
          calls.push({ type: 'order', table, column, options });
          return query;
        },
        maybeSingle() {
          calls.push({ type: 'maybeSingle', table });
          return Promise.resolve(tableRows[table] ?? { data: null });
        },
        then(onFulfilled: (value: unknown) => unknown, onRejected?: (reason: unknown) => unknown) {
          const reply = tableRows[table] ?? { data: [] };
          return Promise.resolve(reply).then(onFulfilled, onRejected);
        },
      };
      return query;
    },
    async rpc(name: string, args?: Record<string, unknown>) {
      calls.push({ type: 'rpc', name, args });
      if (options.rpcThrows?.includes(name)) throw new Error('private connection detail');
      return rpcReplies[name] ?? { data: null, error: null };
    },
  } as unknown as SupabaseClient;

  return { client, calls };
}

test('adult declaration parser accepts the stored statement version and rejects malformed state', () => {
  assert.deepEqual(parseNativeAdultDeclaration(DECLARATION), DECLARATION);
  assert.equal(parseNativeAdultDeclaration({ ...DECLARATION, statementVersion: 0 }), null);
  assert.equal(parseNativeAdultDeclaration({ ...DECLARATION, required: 'true' }), null);
  assert.equal(parseNativeAdultDeclaration({ ...DECLARATION, statement: '  ' }), null);
  assert.deepEqual(parseNativeAdultDeclaration({ ...DECLARATION, required: false, statement: '' }), {
    ...DECLARATION,
    required: false,
    statement: '',
  });
});

test('family overview maps caller-visible records and uses only RLS reads plus the declaration RPC', async () => {
  const { client, calls } = mockClient({
    rows: {
      families: { data: [{ id: 'family-a', name: 'A home' }, { id: 'family-b', name: null }] },
      learner_profiles: { data: [
        { id: 'child-a', family_id: 'family-a', display_name: 'Amina', learner_type: 'child', age_band: '8-10', status: 'active', deleted_at: null },
        { id: 'child-b', family_id: 'family-a', display_name: 'Archived learner', learner_type: 'child', age_band: '11-13', status: 'archived', deleted_at: null },
        { id: 'deleted', family_id: 'family-a', display_name: 'Hidden', learner_type: 'child', age_band: '5-7', status: 'active', deleted_at: '2026-01-01T00:00:00Z' },
        { id: 'adult', family_id: 'family-a', display_name: 'Adult', learner_type: 'adult', age_band: null, status: 'active', deleted_at: null },
        { id: 'unknown-status', family_id: 'family-a', display_name: 'Unknown', learner_type: 'child', age_band: '5-7', status: 'erased', deleted_at: null },
      ] },
      family_memberships: { data: [
        { family_id: 'family-a', membership_type: 'owner', status: 'active' },
        { family_id: 'family-b', membership_type: 'billing_manager', status: 'active' },
      ] },
    },
    rpcReplies: { my_adult_declaration: { data: DECLARATION, error: null } },
  });

  const overview = await fetchNativeFamilyOverview(client, 'user-1');
  assert.deepEqual(overview, {
    families: [
      {
        id: 'family-a',
        name: 'A home',
        membershipType: 'owner',
        children: [
          { id: 'child-a', displayName: 'Amina', ageBand: '8-10', status: 'active' },
          { id: 'child-b', displayName: 'Archived learner', ageBand: '11-13', status: 'archived' },
        ],
      },
      { id: 'family-b', name: null, membershipType: 'billing_manager', children: [] },
    ],
    declaration: DECLARATION,
  });
  assert.deepEqual(calls.filter((call) => call.type === 'rpc'), [
    { type: 'rpc', name: 'my_adult_declaration', args: undefined },
  ]);
  assert.ok(calls.some((call) => call.type === 'eq' && call.table === 'family_memberships' && call.column === 'user_id' && call.value === 'user-1'));
  assert.ok(calls.some((call) => call.type === 'eq' && call.table === 'family_memberships' && call.column === 'status' && call.value === 'active'));
  assert.ok(calls.some((call) => call.type === 'eq' && call.table === 'learner_profiles' && call.column === 'learner_type' && call.value === 'child'));
  assert.ok(calls.some((call) => call.type === 'is' && call.table === 'learner_profiles' && call.column === 'deleted_at' && call.value === null));
  assert.deepEqual(calls.filter((call) => call.type === 'select').map((call) => call.table), [
    'families', 'learner_profiles', 'family_memberships',
  ]);
});

test('the own-learner reader uses the signed-in caller’s RLS-visible profile only', async () => {
  const { client, calls } = mockClient({
    rows: {
      learner_profiles: {
        data: {
          id: ADULT_ID,
          display_name: 'Adult learner',
          family_id: FAMILY_ID,
          learner_type: 'adult',
        },
      },
    },
  });

  assert.deepEqual(await fetchNativeOwnLearner(client, USER_ID), {
    id: ADULT_ID,
    displayName: 'Adult learner',
    familyId: FAMILY_ID,
    learnerType: 'adult',
  });
  assert.deepEqual(calls, [
    { type: 'select', table: 'learner_profiles', columns: 'id, display_name, family_id, learner_type' },
    { type: 'eq', table: 'learner_profiles', column: 'linked_user_id', value: USER_ID },
    { type: 'is', table: 'learner_profiles', column: 'deleted_at', value: null },
    { type: 'maybeSingle', table: 'learner_profiles' },
  ]);
});

test('the own-learner reader distinguishes no profile from failed or malformed reads', async () => {
  const empty = mockClient({ rows: { learner_profiles: { data: null } } });
  assert.equal(await fetchNativeOwnLearner(empty.client, USER_ID), null);

  const failed = mockClient({ rows: { learner_profiles: { data: null, error: { code: '42501' } } } });
  await assert.rejects(fetchNativeOwnLearner(failed.client, USER_ID), /Your learning profile could not be loaded/u);

  const malformed = mockClient({ rows: { learner_profiles: { data: {
    id: 'not-a-uuid', display_name: 'Amina', family_id: null, learner_type: 'adult',
  } } } });
  await assert.rejects(fetchNativeOwnLearner(malformed.client, USER_ID), /Your learning profile could not be loaded/u);

  const invalidUser = mockClient();
  await assert.rejects(fetchNativeOwnLearner(invalidUser.client, 'not-a-uuid'), /Your learning profile could not be loaded/u);
  assert.deepEqual(invalidUser.calls, []);
});

test('an RLS read failure is not represented as an empty family list', async () => {
  const { client } = mockClient({ rows: { families: { data: null, error: { code: '42501' } } } });
  await assert.rejects(fetchNativeFamilyOverview(client, 'user-1'), /Family information could not be loaded/u);
});

test('a declaration service outage does not hide family rows but returns unknown status', async () => {
  const { client } = mockClient({
    rows: {
      families: { data: [{ id: 'family-a', name: null }] },
      learner_profiles: { data: [] },
      family_memberships: { data: [{ family_id: 'family-a', membership_type: 'owner', status: 'active' }] },
    },
    rpcThrows: ['my_adult_declaration'],
  });
  assert.deepEqual(await fetchNativeFamilyOverview(client, 'user-1'), {
    families: [{ id: 'family-a', name: null, membershipType: 'owner', children: [] }],
    declaration: null,
  });
});

test('child course progress is read through learner-scoped RLS and the server summary RPC', async () => {
  const { client, calls } = mockClient({
    rows: {
      course_enrolments: { data: [
        { id: ENROLMENT_ID_1, status: 'active', courses: { title: 'Foundations', slug: 'foundations' } },
        { id: ENROLMENT_ID_2, status: 'completed', courses: [{ title: 'Tajwid', slug: 'tajwid' }] },
        { id: ENROLMENT_ID_3, status: 'future-status', courses: { title: 'Another course', slug: 'another' } },
      ] },
    },
    rpcReplies: {
      enrolment_progress_summary: {
        data: [{ lessons_total: '5', lessons_done: '3', percent_complete: '60.00' }],
        error: null,
      },
    },
  });

  assert.deepEqual(await fetchNativeChildCourses(client, CHILD_ID), [
    { enrolmentId: ENROLMENT_ID_1, title: 'Foundations', status: 'active', lessonsDone: 3, lessonsTotal: 5, percentComplete: 60 },
    { enrolmentId: ENROLMENT_ID_2, title: 'Tajwid', status: 'completed', lessonsDone: 3, lessonsTotal: 5, percentComplete: 60 },
    { enrolmentId: ENROLMENT_ID_3, title: 'Another course', status: 'unknown', lessonsDone: 3, lessonsTotal: 5, percentComplete: 60 },
  ]);
  assert.ok(calls.some((call) => call.type === 'eq' && call.table === 'course_enrolments' && call.column === 'learner_profile_id' && call.value === CHILD_ID));
  assert.ok(calls.some((call) => call.type === 'is' && call.table === 'course_enrolments' && call.column === 'deleted_at' && call.value === null));
  assert.deepEqual(calls.filter((call) => call.type === 'rpc'), [
    { type: 'rpc', name: 'enrolment_progress_summary', args: { p_enrolment_id: ENROLMENT_ID_1 } },
    { type: 'rpc', name: 'enrolment_progress_summary', args: { p_enrolment_id: ENROLMENT_ID_2 } },
    { type: 'rpc', name: 'enrolment_progress_summary', args: { p_enrolment_id: ENROLMENT_ID_3 } },
  ]);
});

test('unavailable or malformed child progress is never presented as zero', async () => {
  const malformed = mockClient({
    rows: {
      course_enrolments: { data: [{ id: ENROLMENT_ID_1, status: 'active', courses: { title: 'Foundations', slug: 'foundations' } }] },
    },
    rpcReplies: {
      enrolment_progress_summary: {
        data: [{ lessons_total: '5', lessons_done: '3', percent_complete: 'not-a-number' }],
        error: null,
      },
    },
  });
  assert.deepEqual(await fetchNativeChildCourses(malformed.client, CHILD_ID), [
    { enrolmentId: ENROLMENT_ID_1, title: 'Foundations', status: 'active', lessonsDone: null, lessonsTotal: null, percentComplete: null },
  ]);

  const rpcFailure = mockClient({
    rows: {
      course_enrolments: { data: [{ id: ENROLMENT_ID_1, status: 'active', courses: null }] },
    },
    rpcReplies: { enrolment_progress_summary: { data: null, error: { code: '42501' } } },
  });
  await assert.rejects(fetchNativeChildCourses(rpcFailure.client, CHILD_ID), /Child learning information could not be loaded/u);
  await assert.rejects(fetchNativeChildCourses(rpcFailure.client, 'not-a-uuid'), /Child learning information could not be loaded/u);
});

test('joining a family returns the caller’s adult learner identity and preserves RPC outcomes', async () => {
  const moved = mockClient({
    rpcReplies: {
      claim_family_adult_learner: {
        data: { learnerProfileId: ADULT_ID, created: false, joined: true, displayName: 'Samira' },
        error: null,
      },
    },
  });
  assert.deepEqual(await joinNativeFamilyAsAdult(moved.client, FAMILY_ID), {
    ok: true,
    learner: { id: ADULT_ID, displayName: 'Samira', familyId: FAMILY_ID, learnerType: 'adult' },
    created: false,
    joined: true,
  });
  assert.deepEqual(moved.calls, [{
    type: 'rpc',
    name: 'claim_family_adult_learner',
    args: { p_family_id: FAMILY_ID },
  }]);

  const created = mockClient({
    rpcReplies: {
      claim_family_adult_learner: {
        data: { learnerProfileId: ADULT_ID, created: true, joined: false, displayName: 'Samira' },
        error: null,
      },
    },
  });
  const result = await joinNativeFamilyAsAdult(created.client, FAMILY_ID);
  assert.equal(result.ok && result.created, true);
  assert.equal(result.ok && result.joined, false);
});

test('adult family mutations treat refusals, malformed replies, and lost connections honestly', async () => {
  const joinCases: Array<{ error: unknown; code: string }> = [
    { error: { code: '42501', message: 'you are not a member of this family' }, code: 'not_member' },
    { error: { code: 'P0002', message: 'family 10000000 not found' }, code: 'no_family' },
    { error: { code: '23514', message: 'your learning already belongs to another family; leave that family first' }, code: 'other_family' },
    { error: { code: '42501', message: 'sign in to learn as yourself in a family' }, code: 'signed_out' },
    { error: { code: '23514', message: 'this account already has a child profile' }, code: 'refused' },
    { error: { code: '08006', message: 'connection lost' }, code: 'unconfirmed' },
    { error: { message: 'unknown response' }, code: 'unconfirmed' },
  ];
  for (const { error, code } of joinCases) {
    const mocked = mockClient({
      rpcReplies: { claim_family_adult_learner: { data: null, error } },
    });
    assert.deepEqual(await joinNativeFamilyAsAdult(mocked.client, FAMILY_ID), { ok: false, code });
  }

  const malformed = mockClient({
    rpcReplies: { claim_family_adult_learner: { data: {
      learnerProfileId: ADULT_ID, created: true, joined: true, displayName: 'Samira',
    }, error: null } },
  });
  assert.deepEqual(await joinNativeFamilyAsAdult(malformed.client, FAMILY_ID), { ok: false, code: 'unconfirmed' });

  const thrown = mockClient({ rpcThrows: ['claim_family_adult_learner'] });
  assert.deepEqual(await joinNativeFamilyAsAdult(thrown.client, FAMILY_ID), { ok: false, code: 'unconfirmed' });

  const invalidId = mockClient();
  assert.deepEqual(await joinNativeFamilyAsAdult(invalidId.client, 'not-a-uuid'), { ok: false, code: 'no_family' });
  assert.deepEqual(invalidId.calls, []);
});

test('leaving a family verifies the server result and explains seat and membership refusals', async () => {
  const success = mockClient({
    rpcReplies: {
      release_family_adult_learner: {
        data: { learnerProfileId: ADULT_ID, released: true },
        error: null,
      },
    },
  });
  assert.deepEqual(await leaveNativeFamilyAsAdult(success.client, FAMILY_ID), {
    ok: true,
    learnerProfileId: ADULT_ID,
  });
  assert.deepEqual(success.calls, [{
    type: 'rpc',
    name: 'release_family_adult_learner',
    args: { p_family_id: FAMILY_ID },
  }]);

  const leaveCases: Array<{ error: unknown; code: string }> = [
    { error: { code: '42501', message: 'this learning holds a seat on the family plan' }, code: 'seat_held' },
    { error: { code: 'P0002', message: 'this account does not learn inside that family' }, code: 'not_here' },
    { error: { code: '42501', message: 'sign in first' }, code: 'signed_out' },
    { error: { code: '08006', message: 'connection lost' }, code: 'unconfirmed' },
  ];
  for (const { error, code } of leaveCases) {
    const mocked = mockClient({
      rpcReplies: { release_family_adult_learner: { data: null, error } },
    });
    assert.deepEqual(await leaveNativeFamilyAsAdult(mocked.client, FAMILY_ID), { ok: false, code });
  }

  const incomplete = mockClient({
    rpcReplies: { release_family_adult_learner: { data: { released: false }, error: null } },
  });
  assert.deepEqual(await leaveNativeFamilyAsAdult(incomplete.client, FAMILY_ID), { ok: false, code: 'unconfirmed' });
});

test('family creation uses the authenticated RPC and bounds its optional name', async () => {
  const { client, calls } = mockClient({
    rpcReplies: { create_family: { data: FAMILY_ID, error: null } },
  });
  assert.equal(await createNativeFamily(client, '  A home  '), FAMILY_ID);
  assert.deepEqual(calls, [{ type: 'rpc', name: 'create_family', args: { p_name: 'A home' } }]);

  calls.length = 0;
  assert.equal(await createNativeFamily(client, 'x'.repeat(NATIVE_FAMILY_NAME_MAX + 1)), null);
  assert.deepEqual(calls, []);
});

test('child creation uses the owner-gated RPC, age-band allowlist, and shared name bound', async () => {
  const { client, calls } = mockClient({
    rpcReplies: { add_child_to_family: { data: CHILD_ID, error: null } },
  });
  assert.equal(await addNativeChild(client, {
    familyId: FAMILY_ID,
    displayName: '  Amina  ',
    ageBand: '8-10',
  }), CHILD_ID);
  assert.deepEqual(calls, [{
    type: 'rpc',
    name: 'add_child_to_family',
    args: { p_family_id: FAMILY_ID, p_display_name: 'Amina', p_age_band: '8-10' },
  }]);

  calls.length = 0;
  assert.equal(await addNativeChild(client, {
    familyId: FAMILY_ID,
    displayName: 'x'.repeat(NATIVE_CHILD_NAME_MAX + 1),
    ageBand: '8-10',
  }), null);
  assert.equal(await addNativeChild(client, {
    familyId: FAMILY_ID,
    displayName: 'Amina',
    ageBand: '18+' as never,
  }), null);
  assert.deepEqual(calls, []);
});

test('declaration writes use their exact versioned RPCs and return parsed database state', async () => {
  const { client, calls } = mockClient({
    rpcReplies: {
      declare_adult: { data: DECLARATION, error: null },
      withdraw_adult_declaration: { data: { ...DECLARATION, declared: false, withdrawn: true, withdrawnAt: '2026-10-16T10:00:00Z' }, error: null },
    },
  });
  assert.deepEqual(await declareNativeAdult(client, 1), DECLARATION);
  assert.deepEqual(await withdrawNativeAdultDeclaration(client), {
    ...DECLARATION,
    declared: false,
    withdrawn: true,
    withdrawnAt: '2026-10-16T10:00:00Z',
  });
  assert.deepEqual(calls, [
    { type: 'rpc', name: 'declare_adult', args: { p_version: 1 } },
    { type: 'rpc', name: 'withdraw_adult_declaration', args: undefined },
  ]);
  calls.length = 0;
  assert.equal(await declareNativeAdult(client, 0), null);
  assert.deepEqual(calls, []);
});
