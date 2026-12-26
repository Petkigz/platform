import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { directorySummary, parseDirectory } from '@/lib/directory';
import { fetchRoleRoster } from '@/lib/roles';
import { RoleForm } from './role-form';
import { RoleGrantForm } from './role-grant-form';

export const dynamic = 'force-dynamic';

/**
 * Who may do what.
 *
 * This page did not exist, and neither did any way to reach the table behind it.
 * The authorisation model is capability-based — every check in the schema reads
 * these roles — so without it there was no way through the product to appoint an
 * instructor, a reviewer, or another admin. A teacher could sign up and could
 * never teach.
 *
 * Grouped by role rather than by person, because the question this page answers
 * is "who can administer this platform right now", and the privileged group is
 * the one that matters.
 */
export default async function AdminRolesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  if (!isSupabaseConfigured()) redirect('/');

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/sign-in?next=/admin/roles');

  const { data: privileged } = await supabase.rpc('is_privileged', { p_user_id: user.id });
  if (privileged !== true) redirect('/');

  // `assign_role()` keeps the broad ordinary-role rule except for manual
  // instructor appointments, which belong to the platform or governance admin.
  // Only the platform admin may appoint a privileged role. The form offers what
  // the function allows; the RPC remains the authority if a request is forged.
  const { data: platformAdmin } = await supabase.rpc('has_role', {
    p_user_id: user.id,
    p_role_code: 'platform_admin',
  });
  const { data: governanceAdmin } = await supabase.rpc('has_role', {
    p_user_id: user.id,
    p_role_code: 'governance_admin',
  });
  const canAppointPrivileged = platformAdmin === true;
  const canAppointInstructor = canAppointPrivileged || governanceAdmin === true;

  const { roles, assignments } = await fetchRoleRoster(supabase);

  // The roster above only has accounts that already hold a role. Search the
  // staff directory separately so an owner can appoint a first role to any
  // existing account without inventing a second identity lookup.
  const { q } = await searchParams;
  const query = typeof q === 'string' ? q.trim().slice(0, 200) : '';
  const { data: directoryData, error: directoryError } = await supabase.rpc('staff_directory', {
    p_kind: 'accounts',
    p_search: query || null,
    p_limit: 50,
  });
  if (directoryError) throw new Error(directoryError.message);
  const directory = parseDirectory(directoryData);
  if (directory.kind !== 'accounts') throw new Error('The account directory returned the wrong list.');
  const activeAccounts = directory.rows.filter((account) => account.status === 'active');

  // Names for everyone who holds a role. RLS decides which profiles come back;
  // nothing here filters by the reader.
  const holderIds = Array.from(new Set(assignments.map((a) => a.user_id)));
  const { data: profileRows } = await supabase
    .from('user_profiles')
    .select('user_id, display_name')
    .in('user_id', holderIds.length > 0 ? holderIds : [user.id]);

  const profiles = new Map(
    ((profileRows ?? []) as unknown as {
      user_id: string;
      display_name: string | null;
    }[]).map((p) => [p.user_id, p]),
  );

  const privilegedRoles = roles.filter((r) => r.is_privileged);
  const otherRoles = roles.filter((r) => !r.is_privileged);
  const grantableRoles = canAppointPrivileged
    ? roles
    : otherRoles.filter((r) => r.code !== 'instructor' || canAppointInstructor);

  const nameOf = (id: string) => {
    const p = profiles.get(id);
    // The profile carries no address (that lives with the sign-in service and
    // is not readable from here). Asking for one made the whole read fail on a
    // real database, and every holder was then listed as "someone".
    return p?.display_name ?? 'someone';
  };

  return (
    <div className="container section">
      <p className="eyebrow">
        <Link href="/admin">Admin</Link>
      </p>
      <h1>Roles</h1>
      <p className="lede">
        {assignments.length} active assignment
        {assignments.length === 1 ? '' : 's'} across {roles.length} roles.
      </p>
      <p className="muted">
        Roles decide what a person may do, and every check in the database reads
        them. Privileged grants and all revocations need a written reason, which
        goes on the audit trail. The last privileged account cannot be removed —
        appoint someone else first.
      </p>
      {!canAppointPrivileged && (
        <p className="notice">
          The privileged roles — support, governance, finance and platform admin
          — belong to the platform admin. Manual instructor appointments belong
          to the platform or governance admin; teaching applications still use
          their existing owner/governance decision flow. Your other ordinary-role
          grants follow the existing staff rule.
        </p>
      )}

      <section className="section" aria-labelledby="grant-role-heading">
        <div className="outline-h">
          <h3 id="grant-role-heading">Grant a role to an account</h3>
        </div>
        <p className="muted">
          Search active accounts by name or email, including accounts with no
          role. Grants are audited; privileged roles require a written reason
          and are only available to the platform admin. A manual instructor
          grant requires the platform or governance admin; other ordinary-role
          grants keep the existing staff-wide rule.
        </p>
        <form method="get" className="row" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
          <label className="eyebrow" htmlFor="role-account-search" style={{ alignSelf: 'center' }}>
            Find account
          </label>
          <input
            id="role-account-search"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="A name or email address"
            autoComplete="off"
            maxLength={200}
            style={{ flex: '1 1 18rem' }}
          />
          <button type="submit" className="btn secondary">Search</button>
          {query && <Link className="btn ghost" href="/admin/roles">Clear</Link>}
        </form>
        <p className="muted">{directorySummary(directory, 'account')}</p>
        <p className="meta">{activeAccounts.length} active account{activeAccounts.length === 1 ? '' : 's'} in these results.</p>
        {activeAccounts.length > 0 && grantableRoles.length > 0 ? (
          <RoleGrantForm
            accounts={activeAccounts}
            roles={grantableRoles}
            actorUserId={user.id}
          />
        ) : (
          <p className="empty">
            {activeAccounts.length === 0
              ? 'No active accounts match this search.'
              : 'No roles are available to grant from this account.'}
          </p>
        )}
      </section>

      {([
        ['Privileged', privilegedRoles],
        ['Everyone else', otherRoles],
      ] as const).map(([heading, group]) => (
        <section className="section" key={heading}>
          <div className="outline-h">
            <h3>{heading}</h3>
          </div>

          {group.map((role) => {
            const holders = assignments.filter((a) => a.role_code === role.code);
            return (
              <div className="card" key={role.code} style={{ marginBottom: '0.75rem' }}>
                <p style={{ margin: 0 }}>
                  <strong>{role.name}</strong>{' '}
                  <span className="meta">{role.code}</span>
                </p>
                {role.description && (
                  <p className="muted" style={{ margin: '0.25rem 0' }}>
                    {role.description}
                  </p>
                )}
                {holders.length === 0 ? (
                  <p className="muted" style={{ margin: '0.25rem 0 0' }}>
                    Nobody holds this role.
                  </p>
                ) : (
                  <ul style={{ margin: '0.5rem 0 0', paddingInlineStart: '1.25rem' }}>
                    {holders.map((h) => (
                      <li key={`${h.user_id}-${h.role_code}`}>
                        {nameOf(h.user_id)}{' '}
                        <span className="muted">
                          · since {new Date(h.assigned_at).toLocaleDateString()}
                          {h.assigner?.display_name
                            ? ` · granted by ${h.assigner.display_name}`
                            : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </section>
      ))}

      <section className="section">
        <div className="outline-h">
          <h3>Change roles held by someone</h3>
        </div>
        <p className="muted">
          This section shows current role holders. Use the form above to grant a
          first role or add another role to an account.
        </p>

        {assignments.length === 0 ? (
          <div className="empty">
            Nobody has a role yet, so there is nobody here to change.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {holderIds.map((id) => {
              const held = assignments
                .filter((a) => a.user_id === id)
                .map((a) => a.role_code);
              // Support/finance can still revoke an instructor assignment, but
              // cannot select it as a new grant. Governance and the owner may do
              // both; every other ordinary-role rule is unchanged.
              const changeableRoles = canAppointPrivileged
                ? roles
                : otherRoles.filter((role) =>
                    role.code !== 'instructor' || canAppointInstructor || held.includes('instructor'));
              return (
                <RoleForm
                  key={id}
                  userId={id}
                  userName={nameOf(id)}
                  roles={changeableRoles}
                  held={held}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
