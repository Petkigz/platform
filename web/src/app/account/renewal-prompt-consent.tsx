'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import type { RenewalPromptConsentAction } from '@/lib/renewal-prompt-consent';
import { renewalPromptConsentWriteConfirmed } from '@/lib/renewal-prompt-consent';

export type RenewalPromptConsentWords = {
  heading: string;
  body: string;
  allow: string;
  withdraw: string;
  working: string;
  saved: string;
  failed: string;
};

/** Purpose-specific permission for renewal reminders by phone, separate from payment authorization. */
export function RenewalPromptConsent({
  initialConsented,
  mayOptIn,
  words,
}: {
  initialConsented: boolean;
  mayOptIn: boolean;
  words: RenewalPromptConsentWords;
}) {
  const router = useRouter();
  const [consented, setConsented] = useState(initialConsented);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // An existing opt-in can always be withdrawn, including after phone
  // collection is switched off. A new opt-in requires a saved number and the
  // phone feature to be enabled; the database rechecks both conditions.
  if (!consented && !mayOptIn) return null;

  async function changeConsent() {
    if (busy) return;
    const action: RenewalPromptConsentAction = consented ? 'opt-out' : 'opt-in';
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch('/api/account/renewal-prompt-consent', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ action }),
      });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok || !renewalPromptConsentWriteConfirmed(action, result)) {
        setError(words.failed);
        return;
      }
      const optedIn = action === 'opt-in';
      setConsented(optedIn);
      setMessage(words.saved);
      router.refresh();
    } catch {
      // A lost reply does not say whether the database changed.
      setError(words.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card" style={{ maxWidth: '42rem', marginTop: '1rem' }}>
      <h2 style={{ marginTop: 0 }}>{words.heading}</h2>
      <p className="muted">{words.body}</p>
      {error && <p className="notice error" role="alert">{error}</p>}
      {message && <p className="notice" role="status">{message}</p>}
      <button className="btn secondary" type="button" onClick={changeConsent} disabled={busy}>
        {busy ? words.working : consented ? words.withdraw : words.allow}
      </button>
    </section>
  );
}
