'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useT } from '@/lib/i18n/client';

/**
 * The password-change form. The route verifies an ordinary account's current
 * password on the server; only a confirmed recovery link or a child's first
 * password may omit it. Provider password-policy messages still reach the form
 * in the provider's own words rather than being replaced with a guess.
 */
export function PasswordForm({ requireCurrentPassword }: { requireCurrentPassword: boolean }) {
  const router = useRouter();
  const t = useT();
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (password !== confirmation) {
      setError(t('auth.noMatch'));
      return;
    }
    if (!password) {
      setError(t('auth.enterPassword'));
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/account/password', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword: password }),
      });
      const result = await response.json().catch(() => null) as {
        ok?: unknown;
        message?: unknown;
      } | null;
      if (!response.ok || result?.ok !== true) {
        // Supabase's password-policy explanation is passed through by the
        // server route; our own failures use the translated fallback.
        setError(typeof result?.message === 'string' && result.message
          ? result.message
          : t('auth.somethingWrong'));
        return;
      }
      router.replace('/learn');
      router.refresh();
    } catch {
      setError(t('auth.offline'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit} style={{ display: 'grid', gap: '0.65rem', maxWidth: '34rem' }}>
      {requireCurrentPassword && (
        <>
          <label htmlFor="current-password">{t('auth.password')}</label>
          <input
            id="current-password"
            type="password"
            autoComplete="current-password"
            maxLength={1024}
            required
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            disabled={busy}
          />
          <Link href="/forgot-password">{t('auth.forgot')}</Link>
        </>
      )}
      <label htmlFor="new-password">{t('auth.newPassword')}</label>
      <input
        id="new-password"
        type="password"
        autoComplete="new-password"
        maxLength={1024}
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        disabled={busy}
      />
      <label htmlFor="confirm-password">{t('auth.confirmPassword')}</label>
      <input
        id="confirm-password"
        type="password"
        autoComplete="new-password"
        maxLength={1024}
        required
        value={confirmation}
        onChange={(event) => setConfirmation(event.target.value)}
        disabled={busy}
      />
      {error && <div className="notice error" role="alert">{error}</div>}
      <button type="submit" className="btn" disabled={busy}>
        {busy ? t('auth.updating') : t('auth.updatePassword')}
      </button>
    </form>
  );
}
