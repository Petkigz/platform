'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { AccountRow } from '@/lib/directory';
import type { RoleRow } from '@/lib/roles';

/**
 * Appoints a role to any active account found by the staff directory, including
 * accounts with no previous role assignment. The server remains the authority:
 * this form calls the same audited role API as the existing-holder editor.
 */
export function RoleGrantForm({
  accounts,
  roles,
  actorUserId,
}: {
  accounts: AccountRow[];
  roles: RoleRow[];
  actorUserId: string;
}) {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [roleCode, setRoleCode] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const account = accounts.find((candidate) => candidate.userId === userId);
  const role = roles.find((candidate) => candidate.code === roleCode);
  const alreadyHeld = Boolean(account?.roles.includes(roleCode));
  const selfPrivilegedGrant = userId === actorUserId && Boolean(role?.is_privileged);
  const needsReason = Boolean(role?.is_privileged);
  const missingReason = needsReason && reason.trim().length === 0;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);

    if (!account || !role) {
      setError('Choose an account and a role.');
      return;
    }
    if (alreadyHeld) {
      setError('That account already holds this role.');
      return;
    }
    if (selfPrivilegedGrant) {
      setError('A privileged role must be granted to someone else.');
      return;
    }
    if (missingReason) {
      setError('Granting a privileged role needs a written reason.');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/admin/roles', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: 'assign',
          userId,
          roleCode,
          reason: reason.trim() || undefined,
        }),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setError(result.error ?? 'Could not grant that role.');
        return;
      }

      setMessage(`${role.name} granted to ${account.name}.`);
      setReason('');
      router.refresh();
    } catch {
      setError('The role request could not be sent. Check your connection and try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={submit} style={{ display: 'grid', gap: '0.5rem' }}>
      <label className="eyebrow" htmlFor="grant-role-account">
        Account
      </label>
      <select
        id="grant-role-account"
        value={userId}
        onChange={(event) => setUserId(event.target.value)}
        required
      >
        <option value="">Choose an account…</option>
        {accounts.map((candidate) => (
          <option key={candidate.userId} value={candidate.userId}>
            {candidate.name}
            {candidate.email ? ` — ${candidate.email}` : ''}
            {candidate.roles.length > 0
              ? ` · holds ${candidate.roles.join(', ')}`
              : ' · no role yet'}
          </option>
        ))}
      </select>

      <label className="eyebrow" htmlFor="grant-role-code">
        Role
      </label>
      <select
        id="grant-role-code"
        value={roleCode}
        onChange={(event) => setRoleCode(event.target.value)}
        required
      >
        <option value="">Choose a role…</option>
        {roles.map((candidate) => (
          <option key={candidate.code} value={candidate.code}>
            {candidate.name}
            {candidate.is_privileged ? ' (privileged)' : ''}
          </option>
        ))}
      </select>

      {role?.description && <p className="muted" style={{ margin: 0 }}>{role.description}</p>}
      {alreadyHeld && <p className="notice" role="status">This account already holds that role.</p>}
      {selfPrivilegedGrant && (
        <p className="notice" role="status">Choose another account; you cannot grant a privileged role to yourself.</p>
      )}

      <label className="eyebrow" htmlFor="grant-role-reason">
        Reason{needsReason ? ' (required)' : ' (optional)'}
      </label>
      <textarea
        id="grant-role-reason"
        rows={2}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder={needsReason
          ? 'Why does this person need this staff role?'
          : 'Why is this role being granted?'}
        required={needsReason}
        maxLength={500}
      />

      <div>
        <button
          type="submit"
          className="btn"
          disabled={saving || !account || !role || alreadyHeld || selfPrivilegedGrant || missingReason}
        >
          {saving ? 'Saving…' : 'Grant role'}
        </button>
      </div>

      {message && <div className="notice info" role="status">{message}</div>}
      {error && <div className="notice error" role="alert">{error}</div>}
    </form>
  );
}
