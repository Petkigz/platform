import nodeAssert from 'node:assert/strict';

// The scheduler cursor is private lease state. These tests prove that only the
// service-role RPC can mutate it, completed pages advance it, failures preserve
// it, and stale invocations cannot overwrite a replacement lease.

export async function run(ctx) {
  const { q, test, assert: check, rejects } = ctx;

  async function asServiceRole(sql, params = []) {
    await q('begin');
    await q("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ role: 'service_role' })]);
    await q('set local role service_role');
    try {
      const result = await q(sql, params);
      await q('commit');
      return result;
    } catch (error) {
      await q('rollback');
      throw error;
    }
  }

  const acquire = (seconds = 120) => asServiceRole(
    'select public.acquire_subscription_renewal_worker_lease($1) result', [seconds],
  ).then((result) => result.rows[0].result);
  const checkpoint = (token, end, subscription, seconds = 120) => asServiceRole(
    'select public.checkpoint_subscription_renewal_worker_lease($1,$2,$3,$4) result',
    [token, end, subscription, seconds],
  ).then((result) => result.rows[0].result);
  const release = (token) => asServiceRole(
    'select public.release_subscription_renewal_worker_lease($1) result', [token],
  ).then((result) => result.rows[0].result);

  await test('worker cursor state and lease functions are private to the trusted RPC caller', async () => {
    const table = 'public.subscription_renewal_worker_state';
    for (const role of ['anon', 'authenticated', 'service_role']) {
      for (const right of ['SELECT', 'INSERT', 'UPDATE', 'DELETE']) {
        const allowed = (await q('select has_table_privilege($1,$2,$3) allowed', [role, table, right])).rows[0].allowed;
        check(allowed === false, `${role} has direct ${right} on scheduler state`);
      }
    }

    const functions = [
      ['public.acquire_subscription_renewal_worker_lease(integer)', true],
      ['public.checkpoint_subscription_renewal_worker_lease(uuid,timestamptz,uuid,integer)', true],
      ['public.release_subscription_renewal_worker_lease(uuid)', true],
    ];
    for (const [signature, serviceExpected] of functions) {
      check((await q("select has_function_privilege('anon',$1,'execute') allowed", [signature])).rows[0].allowed === false,
        `anon can execute ${signature}`);
      check((await q("select has_function_privilege('authenticated',$1,'execute') allowed", [signature])).rows[0].allowed === false,
        `authenticated can execute ${signature}`);
      check((await q("select has_function_privilege('service_role',$1,'execute') allowed", [signature])).rows[0].allowed === serviceExpected,
        `service_role execution grant is wrong for ${signature}`);
    }

    await rejects(() => asServiceRole(
      'select * from public.subscription_renewal_worker_state',
    ), /permission denied for table subscription_renewal_worker_state/i);
  });

  await test('acquisition is exclusive, continuation persists a keyset cursor, and only the lease holder releases it', async () => {
    const first = await acquire();
    check(first.kind === 'acquired' && typeof first.token === 'string');
    nodeAssert.equal(first.cursor, null);
    const firstToken = first.token;
    nodeAssert.deepEqual(await acquire(), { kind: 'busy' }, 'an unexpired lease was acquired twice');

    const end = '2026-10-15T12:00:00.000Z';
    const subscription = 'ba0dd98a-d892-44d9-9088-c3597494d421';
    nodeAssert.equal(await checkpoint(firstToken, end, subscription), 'continued');
    nodeAssert.deepEqual(await acquire(), { kind: 'busy' }, 'checkpoint dropped the lease before the page finished');
    nodeAssert.equal(await release('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'), 'stale');
    nodeAssert.equal(await release(firstToken), 'released');

    const saved = (await q(`select after_current_period_end, after_subscription_id, lease_token
      from public.subscription_renewal_worker_state where worker_key='subscription_renewals'`)).rows[0];
    nodeAssert.equal(new Date(saved.after_current_period_end).toISOString(), end);
    nodeAssert.equal(saved.after_subscription_id, subscription);
    nodeAssert.equal(saved.lease_token, null);

    const second = await acquire();
    check(second.kind === 'acquired');
    nodeAssert.notEqual(second.token, firstToken);
    nodeAssert.equal(new Date(second.cursor.currentPeriodEnd).toISOString(), end);
    nodeAssert.equal(second.cursor.subscriptionId, subscription);
    nodeAssert.equal(await checkpoint(firstToken, null, null), 'stale', 'the old owner cleared a new lease');
    nodeAssert.equal(await checkpoint(second.token, null, null), 'released');

    const reset = await acquire();
    check(reset.kind === 'acquired');
    nodeAssert.equal(reset.cursor, null, 'end-of-scan did not reset the durable cursor');
    nodeAssert.equal(await release(reset.token), 'released');
  });

  await test('an expired lease can be replaced without losing the last completed cursor', async () => {
    const current = await acquire(30);
    check(current.kind === 'acquired');
    const end = '2026-10-14T08:30:00.000Z';
    const subscription = '4b8bbda0-5bc0-4d15-9c7e-59660c386d98';
    nodeAssert.equal(await checkpoint(current.token, end, subscription, 30), 'continued');
    await q(`update public.subscription_renewal_worker_state
      set lease_expires_at=clock_timestamp()-interval '1 second'
      where worker_key='subscription_renewals'`);

    const replacement = await acquire(30);
    check(replacement.kind === 'acquired');
    nodeAssert.notEqual(replacement.token, current.token);
    nodeAssert.equal(new Date(replacement.cursor.currentPeriodEnd).toISOString(), end);
    nodeAssert.equal(replacement.cursor.subscriptionId, subscription);
    nodeAssert.equal(await checkpoint(current.token, null, null), 'stale');
    nodeAssert.equal(await release(replacement.token), 'released');
  });

  await test('invalid lease bounds and incomplete cursors are refused', async () => {
    await rejects(() => acquire(29), /worker lease must be between 30 and 300 seconds/i);
    await rejects(() => acquire(301), /worker lease must be between 30 and 300 seconds/i);
    const current = await acquire();
    check(current.kind === 'acquired');
    await rejects(() => checkpoint(current.token, '2026-10-15T12:00:00Z', null),
      /complete or empty keyset cursor/i);
    await rejects(() => checkpoint(current.token, null, 'ba0dd98a-d892-44d9-9088-c3597494d421'),
      /complete or empty keyset cursor/i);
    await rejects(() => checkpoint(current.token, null, null, 29),
      /worker lease must be between 30 and 300 seconds/i);
    nodeAssert.equal(await release(current.token), 'released');
  });
}
