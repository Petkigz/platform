'use client';

import { useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import { Say } from '@/components/say';
import { ACCENTS, dnsRecord, safeLogoUrl, type MyInstitution } from '@/lib/institution';
import {
  DISPLAY_NAME_MAX,
  KEY_NAME_MAX,
  LOGO_URL_MAX,
  REASON_MAX,
  TAGLINE_MAX,
  adminOutcomeOf,
  type AdminOutcome,
} from '@/lib/institution-admin';

/** What the three cards say, already in the reader's language. */
export type AdminWords = {
  bTitle: string;
  bBody: string;
  bLogoAlt: string;
  bName: string;
  bTagline: string;
  bTaglineExample: string;
  bTone: string;
  /** The five tones by the name the database keeps. */
  tones: Record<string, string>;
  bLogo: string;
  /** Has a `{scheme}` gap. */
  bLogoHelp: string;
  save: string;
  saving: string;
  saved: string;

  dTitle: string;
  dBody: string;
  dLabel: string;
  dClaim: string;
  dClaiming: string;
  dClaimed: string;
  dNone: string;
  /** The four states of a claim by the name the database keeps. */
  statuses: Record<string, string>;
  dRecord: string;
  dNote: string;

  kTitle: string;
  /** Has `{endpoint}` and `{header}` gaps. */
  kBody: string;
  kName: string;
  kNameExample: string;
  kCreate: string;
  kCreating: string;
  kCreated: string;
  kOnce: string;
  kNone: string;
  kActive: string;
  kRevoked: string;
  /** "Last used: …" for each key that has been used, by the key's id, the moment already written. */
  used: Record<string, string>;
  kNeverUsed: string;
  kRevokedWhy: string;
  kNoReason: string;
  kWhy: string;
  kWhyExample: string;
  kRevoke: string;
  kRevokedDone: string;

  /** A sentence for every name the route answers with; `logo` has a `{scheme}` gap and `domain` an `{example}` gap. */
  reasons: Record<AdminOutcome, string>;
};

type Said = { where: string; tone: 'ok' | 'warn' | 'error'; text: string };

/** Names a sentence leaves a gap for: they are the same in every language and read left to right. */
const NAMES: Record<string, ReactNode> = {
  scheme: <code dir="ltr">https://</code>,
  example: <bdi dir="ltr">school.example</bdi>,
  endpoint: <code dir="ltr">GET /api/institution/v1/report?from=&amp;to=</code>,
  header: <code dir="ltr">Authorization: Bearer ayi_…</code>,
};

/**
 * What is typed reads its own way, whatever the page: a school's English name
 * on an Arabic page, an Arabic one on an English page. Empty, a box stands as
 * the page does, so the example in it reads the right way.
 */
function ownWay(value: string): 'auto' | undefined {
  return value === '' ? undefined : 'auto';
}

/**
 * The fields an institution's administrators fill in.
 *
 * Three cards, each behind its own switch, and each says what it cannot do.
 * The branding card says there is no colour picker and no upload. The domain
 * card says a claim is not a verified domain and that staff check the record.
 * The key card shows the secret once and then cannot show it again.
 *
 * **Administrators only, and in the reader's language.** The page draws this
 * only for an administrator and hands it its words, because the catalogue
 * stays on the server. What staff wrote beside a claim, and the reason and
 * the names an administrator typed, are whatever was typed.
 *
 * **A refusal is a name.** The route answers `{ ok: false, code }` with that
 * name's own status and `words.reasons` has the sentence. A name that arrives
 * with another status, no name, or no answer at all is `unconfirmed`: the
 * card says it does not know and the page is read again. A request that got
 * no answer may still have been carried out, so it is never called a failure
 * to connect; the page is not read again then, as there is likely nothing to
 * read it from, and what was typed stays where it is.
 *
 * **One request at a time.** A second press while one is being answered asks
 * nothing: two presses on "Create a key" made two keys and showed one.
 *
 * What a card says is drawn inside that card, beside the button that was
 * pressed. It used to be drawn once, above all three.
 */
export function InstitutionConsole({ board, words }: { board: MyInstitution; words: AdminWords }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const inFlight = useRef(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [said, setSaid] = useState<Said | null>(null);

  const [displayName, setDisplayName] = useState(board.branding?.displayName ?? '');
  const [tagline, setTagline] = useState(board.branding?.tagline ?? '');
  const [accent, setAccent] = useState(board.branding?.accent ?? 'green');
  const [logoUrl, setLogoUrl] = useState(board.branding?.logoUrl ?? '');

  const [domain, setDomain] = useState('');
  const [keyName, setKeyName] = useState('');
  const [newKey, setNewKey] = useState<string | null>(null);
  const [reasons, setReasons] = useState<Record<string, string>>({});

  const isAdmin = board.role === 'admin';
  const logo = safeLogoUrl(board.branding?.logoUrl ?? null);
  const locked = busy !== null || pending;

  /** Asks the route for one thing. Answers what came back on success, and null (having said why) otherwise. */
  async function ask(body: Record<string, unknown>, where: string): Promise<Record<string, unknown> | null> {
    if (inFlight.current) return null;
    inFlight.current = true;
    setBusy(where);
    setSaid(null);

    let status = 0;
    let json: Record<string, unknown> | null = null;
    let answered = true;
    try {
      const res = await fetch('/api/institution', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      status = res.status;
      json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    } catch {
      // No answer. Whether it was done is not something this page knows.
      answered = false;
    }
    inFlight.current = false;
    setBusy(null);

    if (status >= 200 && status < 300 && json?.ok === true) {
      startTransition(() => router.refresh());
      return json;
    }
    const named = status >= 400 ? adminOutcomeOf(status, json?.code) : 'unconfirmed';
    const tone = named === 'unconfirmed' || named === 'refused' || named === 'closed' ? 'warn' : 'error';
    setSaid({ where, tone, text: words.reasons[named] });
    // The page may be behind what the database holds: read it again. Not when
    // nothing answered: with no connection Next gives up on reading and loads
    // the address afresh, which puts the browser's own "no internet" page
    // where this one was, with everything that was typed gone.
    const behind =
      named === 'unconfirmed' || named === 'key_not_found' || named === 'already_revoked' || named === 'closed';
    if (behind && answered) startTransition(() => router.refresh());
    return null;
  }

  /** What was last said, if it was said about this card. */
  function about(where: string) {
    if (!said || said.where !== where) return null;
    return (
      <div
        className={said.tone === 'ok' ? 'notice' : `notice ${said.tone}`}
        role={said.tone === 'error' ? 'alert' : 'status'}
        data-iadm-said={said.tone}
      >
        <Say text={said.text} parts={NAMES} />
      </div>
    );
  }

  async function saveBranding(event: FormEvent) {
    event.preventDefault();
    const out = await ask({ action: 'branding', displayName, tagline, accent, logoUrl }, 'branding');
    if (out) setSaid({ where: 'branding', tone: 'ok', text: words.saved });
  }

  async function claimDomain(event: FormEvent) {
    event.preventDefault();
    if (domain.trim() === '') return;
    const out = await ask({ action: 'claim', domain }, 'claim');
    if (out) {
      setDomain('');
      setSaid({ where: 'claim', tone: 'ok', text: words.dClaimed });
    }
  }

  async function createKey(event: FormEvent) {
    event.preventDefault();
    if (keyName.trim() === '') return;
    const out = await ask({ action: 'createKey', name: keyName }, 'createKey');
    if (!out) return;
    if (typeof out.key !== 'string' || out.key === '') {
      // Said to be done, with no key in the answer: a key may exist that nobody was shown.
      setSaid({ where: 'createKey', tone: 'warn', text: words.reasons.unconfirmed });
      return;
    }
    setNewKey(out.key);
    setKeyName('');
    setSaid({ where: 'createKey', tone: 'ok', text: words.kCreated });
  }

  async function revokeKey(event: FormEvent, keyId: string) {
    event.preventDefault();
    const where = `revoke:${keyId}`;
    const out = await ask({ action: 'revokeKey', keyId, reason: reasons[keyId] ?? '' }, where);
    if (out) setSaid({ where, tone: 'ok', text: words.kRevokedDone });
  }

  return (
    <div className="stack">
      {board.flags.branding && isAdmin && (
        <section className="card" data-iadm-card="branding">
          <h2>{words.bTitle}</h2>
          <p className="muted">{words.bBody}</p>

          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt={words.bLogoAlt} className="inst-logo" />
          )}

          <form className="inst-fields" onSubmit={saveBranding} data-iadm-form="branding">
            <label htmlFor="brand-name">{words.bName}</label>
            <input
              id="brand-name"
              dir={ownWay(displayName)}
              value={displayName}
              maxLength={DISPLAY_NAME_MAX}
              onChange={(event) => setDisplayName(event.target.value)}
              disabled={locked}
            />

            <label htmlFor="brand-tagline">{words.bTagline}</label>
            <input
              id="brand-tagline"
              dir={ownWay(tagline)}
              value={tagline}
              maxLength={TAGLINE_MAX}
              onChange={(event) => setTagline(event.target.value)}
              disabled={locked}
              placeholder={words.bTaglineExample}
            />

            <label htmlFor="brand-accent">{words.bTone}</label>
            <select
              id="brand-accent"
              value={accent}
              onChange={(event) => setAccent(event.target.value)}
              disabled={locked}
            >
              {ACCENTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {words.tones[option.value] ?? option.value}
                </option>
              ))}
            </select>

            <label htmlFor="brand-logo">{words.bLogo}</label>
            <input
              id="brand-logo"
              dir="ltr"
              inputMode="url"
              autoCapitalize="none"
              spellCheck={false}
              value={logoUrl}
              maxLength={LOGO_URL_MAX}
              onChange={(event) => setLogoUrl(event.target.value)}
              disabled={locked}
              placeholder="https://"
              aria-describedby="brand-logo-help"
            />
            <p className="muted" id="brand-logo-help">
              <Say text={words.bLogoHelp} parts={NAMES} />
            </p>

            <button type="submit" className="btn" disabled={locked} aria-busy={busy === 'branding'}>
              {busy === 'branding' ? words.saving : words.save}
            </button>
            {about('branding')}
          </form>
        </section>
      )}

      {board.flags.sso && isAdmin && (
        <section className="card" data-iadm-card="domain">
          <h2>{words.dTitle}</h2>
          <p className="muted">{words.dBody}</p>

          <form className="inst-fields" onSubmit={claimDomain} data-iadm-form="claim">
            <label htmlFor="claim-domain">{words.dLabel}</label>
            <input
              id="claim-domain"
              dir="ltr"
              inputMode="url"
              autoCapitalize="none"
              spellCheck={false}
              value={domain}
              maxLength={300}
              onChange={(event) => setDomain(event.target.value)}
              placeholder="school.example"
              disabled={locked}
            />
            <button
              type="submit"
              className="btn secondary"
              disabled={locked || domain.trim() === ''}
              aria-busy={busy === 'claim'}
            >
              {busy === 'claim' ? words.dClaiming : words.dClaim}
            </button>
            {about('claim')}
          </form>

          {board.domains.length === 0 ? (
            <p className="muted" data-iadm-none="domains">
              {words.dNone}
            </p>
          ) : (
            <div className="stack inst-rows">
              {board.domains.map((row) => (
                <div key={row.id} className="card" data-iadm-domain={row.status}>
                  <div className="outline-h">
                    <strong>
                      <bdi dir="ltr">{row.domain}</bdi>
                    </strong>
                    <span className={row.status === 'verified' ? 'badge ok' : 'badge neutral'}>
                      {words.statuses[row.status] ?? row.status}
                    </span>
                  </div>
                  {row.claimToken && (
                    <>
                      <p className="muted">{words.dRecord}</p>
                      <pre dir="ltr" className="inst-pre">
                        {dnsRecord(row.claimToken)}
                      </pre>
                    </>
                  )}
                  {row.note && (
                    <p className="muted">
                      {words.dNote} <bdi>{row.note}</bdi>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {board.flags.api && isAdmin && (
        <section className="card" data-iadm-card="keys">
          <h2>{words.kTitle}</h2>
          <p className="muted">
            <Say text={words.kBody} parts={NAMES} />
          </p>

          <form className="inst-fields" onSubmit={createKey} data-iadm-form="createKey">
            <label htmlFor="key-name">{words.kName}</label>
            <input
              id="key-name"
              dir={ownWay(keyName)}
              value={keyName}
              maxLength={KEY_NAME_MAX}
              onChange={(event) => setKeyName(event.target.value)}
              placeholder={words.kNameExample}
              disabled={locked}
            />
            <button
              type="submit"
              className="btn secondary"
              disabled={locked || keyName.trim() === ''}
              aria-busy={busy === 'createKey'}
            >
              {busy === 'createKey' ? words.kCreating : words.kCreate}
            </button>
            {about('createKey')}
          </form>

          {newKey && (
            <div className="notice warn" data-iadm-key>
              <strong>{words.kOnce}</strong>
              <pre dir="ltr" className="inst-pre">
                {newKey}
              </pre>
            </div>
          )}

          {board.keys.length === 0 ? (
            <p className="muted" data-iadm-none="keys">
              {words.kNone}
            </p>
          ) : (
            <div className="stack inst-rows">
              {board.keys.map((key) => (
                <div key={key.id} className="card" data-iadm-row={key.revokedAt ? 'revoked' : 'active'}>
                  <div className="outline-h">
                    <strong>
                      <bdi>{key.name}</bdi>
                    </strong>
                    <span className={key.revokedAt ? 'badge neutral' : 'badge ok'}>
                      {key.revokedAt ? words.kRevoked : words.kActive}
                    </span>
                  </div>
                  <p className="meta">
                    <code dir="ltr">ayi_{key.prefix}_…</code>
                  </p>
                  <p className="meta">{words.used[key.id] ?? words.kNeverUsed}</p>
                  {key.revokedAt ? (
                    <p className="muted">
                      {words.kRevokedWhy} <bdi>{key.revokedReason ?? words.kNoReason}</bdi>
                    </p>
                  ) : (
                    <form
                      className="inst-fields"
                      onSubmit={(event) => revokeKey(event, key.id)}
                      data-iadm-form="revokeKey"
                    >
                      <label htmlFor={`revoke-${key.id}`}>{words.kWhy}</label>
                      <input
                        id={`revoke-${key.id}`}
                        dir={ownWay(reasons[key.id] ?? '')}
                        value={reasons[key.id] ?? ''}
                        maxLength={REASON_MAX}
                        onChange={(event) =>
                          setReasons((current) => ({ ...current, [key.id]: event.target.value }))
                        }
                        disabled={locked}
                        placeholder={words.kWhyExample}
                      />
                      <button
                        type="submit"
                        className="btn secondary"
                        disabled={locked}
                        aria-busy={busy === `revoke:${key.id}`}
                      >
                        {words.kRevoke}
                      </button>
                    </form>
                  )}
                  {about(`revoke:${key.id}`)}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
