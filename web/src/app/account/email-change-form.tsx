'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  submitAccountEmailChange,
  type AccountEmailChangeAvailability,
} from '@/lib/email-change';

/** The account page supplies its own server-rendered words. */
export type EmailChangeFormWords = {
  heading: string;
  body: string;
  providerManaged: string;
  unavailable: string;
  noPassword: string;
  currentPassword: string;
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
      const supabase = createClient();
      const result = await submitAccountEmailChange({
        async verifyCurrentPassword(email, password) {
          const { data, error: verifyError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          return { authenticated: Boolean(data.session && data.user), error: verifyError };
        },
        async updateEmail(email, emailRedirectTo) {
          const { error: updateError } = await supabase.auth.updateUser(
            { email },
            { emailRedirectTo },
          );
          return { error: updateError };
        },
      }, {
        currentEmail,
        currentPassword,
        newEmail: newAddress,
        origin: window.location.origin,
      });

      if (!result.ok) {
        // Wrong password, invalid/same address, and provider refusals get one
        // useful sentence; Auth's technical response is never copied to the page.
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
              <input
                id="account-current-password"
                type="password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                disabled={busy}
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
