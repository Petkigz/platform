'use client';

import { useState } from 'react';
import {
  validateAccountEmailChange,
  type AccountEmailChangeAvailability,
} from '@/lib/email-change';
import { PasswordInput } from '@/components/password-input';

/** The account page supplies its own server-rendered words. */
export type EmailChangeFormWords = {
  heading: string;
  body: string;
  providerManaged: string;
  unavailable: string;
  noPassword: string;
  currentPassword: string;
  showPasswordLabel: string;
  hidePasswordLabel: string;
  newAddress: string;
  submit: string;
  working: string;
  requested: string;
  failed: string;
  unreachable: string;
};

export function EmailChangeForm({
  currentEmail,
  availability,
  words,
}: {
  currentEmail: string;
  availability: AccountEmailChangeAvailability;
  words: EmailChangeFormWords;
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [requested, setRequested] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const validation = validateAccountEmailChange({
        currentEmail,
        currentPassword,
        newEmail: newAddress,
      });
      if (!validation.ok) {
        setError(words.failed);
        return;
      }
      const response = await fetch('/api/account/email-change', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ currentPassword, newEmail: validation.email }),
        cache: 'no-store',
      });
      const result = await response.json().catch(() => null) as { ok?: unknown } | null;
      if (!response.ok || result?.ok !== true) {
        // Provider detail and password-verification errors stay private.
        setError(words.failed);
        return;
      }

      setCurrentPassword('');
      setNewAddress('');
      setRequested(true);
    } catch {
      setError(words.unreachable);
    } finally {
      setBusy(false);
    }
  }

  const unavailableMessage = availability === 'provider_managed'
    ? words.providerManaged
    : availability === 'no_password'
      ? words.noPassword
      : availability === 'ready'
        ? null
        : words.unavailable;

  return (
    <section className="card" style={{ display: 'grid', gap: '0.65rem', maxWidth: '42rem' }}>
      <h2 style={{ marginTop: 0 }}>{words.heading}</h2>
      {unavailableMessage ? (
        <p className="muted" style={{ margin: 0 }}>{unavailableMessage}</p>
      ) : (
        <>
          <p className="muted" style={{ margin: 0 }}>{words.body}</p>
          {requested ? (
            <div className="notice" role="status">{words.requested}</div>
          ) : (
            <form onSubmit={submit} noValidate style={{ display: 'grid', gap: '0.65rem' }}>
              <label htmlFor="account-current-password">{words.currentPassword}</label>
              <PasswordInput
                id="account-current-password"
                ariaLabel={words.currentPassword}
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                disabled={busy}
                showPasswordLabel={words.showPasswordLabel}
                hidePasswordLabel={words.hidePasswordLabel}
              />
              <label htmlFor="account-new-sign-in-email">{words.newAddress}</label>
              <input
                id="account-new-sign-in-email"
                type="email"
                dir="ltr"
                autoComplete="email"
                maxLength={320}
                required
                value={newAddress}
                onChange={(event) => setNewAddress(event.target.value)}
                disabled={busy}
              />
              {error && <div className="notice error" role="alert">{error}</div>}
              <button type="submit" className="btn" disabled={busy}>
                {busy ? words.working : words.submit}
              </button>
            </form>
          )}
        </>
      )}
    </section>
  );
}
