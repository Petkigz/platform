'use client';

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

import { Say } from '@/components/say';
import {
  WITHDRAW_REASON_MAX,
  batchOf,
  codeStateOf,
  seatOutcomeOf,
  shownCodesOf,
  type CodeState,
  type SeatOutcome,
} from '@/lib/seat-desk';
import type { SeatCode, SeatOrder } from '@/lib/seats';

/** What the desk says, already in the reader's language. */
export type SeatWords = {
  empty: string;
  /** What stands where a course's title should be when the course has none. */
  untitled: string;
  /** Has a `{reference}` gap. */
  oInvoice: string;
  /** What is said of each order, by the order's id: the numbers and the day already written. */
  orders: Record<
    string,
    {
      version: string | null;
      recorded: string | null;
      bought: string;
      made: string;
      used: string;
      withdrawn: string;
      left: string;
    }
  >;

  iLabel: string;
  iHelp: string;
  iDo: string;
  iDoing: string;
  iAll: string;

  nTitle: string;
  nOnce: string;
  nBody: string;
  nLost: string;
  nLocked: string;
  nCopy: string;
  nCopied: string;
  nCopyFailed: string;
  nPrint: string;
  nHide: string;
  /** Has a `{tail}` gap. */
  nTail: string;

  cTitle: string;
  states: Record<CodeState, string>;
  /** "Made: …" and "Used: …" for each code, by the code's id, the moments already written. */
  codes: Record<string, { made: string | null; used: string | null }>;
  cWhy: string;

  wOpen: string;
  wLabel: string;
  wUnused: string;
  wUsed: string;
  wKept: string;
  wDo: string;
  wCancel: string;
  wDone: string;
  wDoneUsed: string;
  wAlready: string;

  /** A sentence for every name the route answers with, but not knowing, which has one for each of the two writes. */
  reasons: Record<Exclude<SeatOutcome, 'unconfirmed'>, string>;
  unsure: { issue: string; withdraw: string };
};

type Said = { where: string; tone: 'ok' | 'warn' | 'error'; text: string };
type Write = 'issue' | 'withdraw';

/**
 * What is typed reads its own way, whatever the page: a reason in English on
 * an Arabic page, one in Arabic on an English page. Empty, the box stands as
 * the page does.
 */
function ownWay(value: string): 'auto' | undefined {
  return value === '' ? undefined : 'auto';
}

const BADGE: Record<CodeState, string> = {
  unused: 'badge neutral',
  used: 'badge ok',
  withdrawn: 'badge neutral',
  'withdrawn-used': 'badge neutral',
};

/**
 * Making, keeping and withdrawing an institution's codes.
 *
 * **The codes exist once.** They are made on the server, only a fingerprint
 * of each is stored, and they come back in the answer to the request that
 * made them: the block this draws is the only place they ever appear. So
 * while they are on the screen nothing else on the page can be pressed, the
 * page is not read again (a reading that failed, or that found the session
 * ended, would replace this page and the codes with it), and closing or
 * reloading the tab asks first. A link to another page of the site is not
 * guarded: nothing here can stop it.
 *
 * **Administrators only, and in the reader's language.** The page draws this
 * only for an administrator and hands it its words, because the catalogue
 * stays on the server. A course's title, an invoice's reference, the note
 * staff wrote and the reason an administrator typed are whatever was typed.
 *
 * **A refusal is a name.** The route answers `{ ok: false, code }` with that
 * name's own status and `words.reasons` has the sentence. A name that arrives
 * with another status, no name, an answer that says codes were made and
 * holds none, or no answer at all is not knowing: the desk says so, says to
 * look at the list before trying again, and reads the page again unless
 * nothing answered. It is never called a failure to connect, because a
 * request that got no answer may still have been carried out.
 *
 * **One request at a time.** A second press while one is being answered asks
 * nothing: two presses on "Make the codes" made two batches and showed one.
 *
 * What is said is drawn inside the order it is about, under the button that
 * was pressed. It used to be drawn once, above every order.
 */
export function SeatDesk({ orders, words }: { orders: SeatOrder[]; words: SeatWords }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const inFlight = useRef(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [said, setSaid] = useState<Said | null>(null);

  const [counts, setCounts] = useState<Record<string, string>>({});
  const [fresh, setFresh] = useState<{ orderId: string; codes: string[] } | null>(null);
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');
  const [withdrawing, setWithdrawing] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const sheet = useRef<HTMLDivElement>(null);
  const showing = fresh !== null;
  const locked = busy !== null || pending || showing;

  // Closing or reloading the tab while the codes are on the screen asks first.
  useEffect(() => {
    if (!showing) return undefined;
    const hold = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', hold);
    return () => window.removeEventListener('beforeunload', hold);
  }, [showing]);

  // The button that was pressed is disabled once the codes arrive, so whoever
  // is reading with a screen reader is taken to the codes.
  useEffect(() => {
    if (showing) sheet.current?.focus();
  }, [showing]);

  // A reason is typed as soon as its box opens.
  useEffect(() => {
    if (withdrawing) document.getElementById(`why-${withdrawing}`)?.focus();
  }, [withdrawing]);

  /** Asks the route for one thing. Answers what came back on success, and null (having said why) otherwise. */
  async function ask(
    body: Record<string, unknown>,
    where: string,
    write: Write,
  ): Promise<Record<string, unknown> | null> {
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

    if (status >= 200 && status < 300 && json?.ok === true) return json;

    const named = status >= 400 ? seatOutcomeOf(status, json?.code) : 'unconfirmed';
    const tone = named === 'unconfirmed' || named === 'refused' || named === 'closed' ? 'warn' : 'error';
    setSaid({ where, tone, text: named === 'unconfirmed' ? words.unsure[write] : words.reasons[named] });
    // The page may be behind what the database holds: read it again. Not when
    // nothing answered: with no connection Next gives up on reading and loads
    // the address afresh, which puts the browser's own "no internet" page
    // where this one was, with everything that was typed gone.
    const behind =
      named === 'unconfirmed' ||
      named === 'order_not_found' ||
      named === 'code_not_found' ||
      named === 'not_enough' ||
      named === 'closed';
    if (behind && answered) startTransition(() => router.refresh());
    return null;
  }

  async function make(event: FormEvent, order: SeatOrder) {
    event.preventDefault();
    if (inFlight.current || showing) return;
    const where = `issue:${order.orderId}`;
    const count = batchOf(counts[order.orderId] ?? '');
    if (count === null) {
      setSaid({ where, tone: 'error', text: words.reasons.count });
      return;
    }
    // The page can only be behind in one direction: codes are made and never
    // unmade, so what it says is left is never less than what is left.
    if (count > order.remaining) {
      setSaid({ where, tone: 'error', text: words.reasons.not_enough });
      return;
    }
    const out = await ask({ action: 'issueSeats', orderId: order.orderId, count }, where, 'issue');
    if (!out) return;
    const codes = shownCodesOf(out.codes);
    if (!codes) {
      // Said to be done, with no codes in the answer: codes may exist that nobody was shown.
      setSaid({ where, tone: 'warn', text: words.unsure.issue });
      startTransition(() => router.refresh());
      return;
    }
    setCopied('no');
    setCounts((current) => ({ ...current, [order.orderId]: '' }));
    setWithdrawing(null);
    setReason('');
    // The page is not read again until the codes are hidden.
    setFresh({ orderId: order.orderId, codes });
  }

  function hide() {
    setFresh(null);
    setCopied('no');
    startTransition(() => router.refresh());
  }

  async function copyAll(codes: string[]) {
    try {
      await navigator.clipboard.writeText(codes.join('\n'));
      setCopied('yes');
    } catch {
      // Refused, or not offered at all on a page that was not served securely.
      setCopied('failed');
    }
  }

  async function withdraw(event: FormEvent, code: SeatCode) {
    event.preventDefault();
    if (inFlight.current || showing) return;
    const where = `void:${code.id}`;
    if (reason.trim() === '') {
      setSaid({ where, tone: 'error', text: words.reasons.reason });
      return;
    }
    const out = await ask({ action: 'voidSeat', codeId: code.id, reason }, where, 'withdraw');
    if (!out) return;
    if (out.voided !== true) {
      setSaid({ where, tone: 'warn', text: words.unsure.withdraw });
      startTransition(() => router.refresh());
      return;
    }
    setWithdrawing(null);
    setReason('');
    if (out.alreadyVoided === true) {
      setSaid({ where, tone: 'warn', text: words.wAlready });
    } else {
      setSaid({ where, tone: 'ok', text: out.entitlementRevoked === true ? words.wDoneUsed : words.wDone });
    }
    startTransition(() => router.refresh());
  }

  function notice(about: Said) {
    return (
      <div
        className={about.tone === 'ok' ? 'notice' : `notice ${about.tone}`}
        role={about.tone === 'error' ? 'alert' : 'status'}
        data-seat-said={about.tone}
      >
        {about.text}
      </div>
    );
  }

  /** What was last said, if it was said about this order or this code. */
  function about(where: string) {
    return said && said.where === where ? notice(said) : null;
  }

  /** The codes that were just made: the only time they are drawn. */
  function newCodes(codes: string[]) {
    return (
      <div
        className="notice warn seat-new"
        data-seat-new
        ref={sheet}
        tabIndex={-1}
        role="group"
        aria-labelledby="seat-new-title"
      >
        <h3 id="seat-new-title">{words.nTitle}</h3>
        <p>
          <strong>{words.nOnce}</strong> {words.nBody}
        </p>
        <pre dir="ltr" className="inst-pre seat-sheet">
          {codes.join('\n')}
        </pre>
        <div className="seat-buttons">
          <button type="button" className="btn secondary" onClick={() => void copyAll(codes)} data-seat-copy>
            {words.nCopy}
          </button>
          <button type="button" className="btn secondary" onClick={() => window.print()}>
            {words.nPrint}
          </button>
          <button type="button" className="btn" onClick={hide} data-seat-hide>
            {words.nHide}
          </button>
        </div>
        <p role="status" data-seat-copied={copied}>
          {copied === 'yes' ? words.nCopied : copied === 'failed' ? words.nCopyFailed : ''}
        </p>
        <p>{words.nLost}</p>
        <p>
          <Say text={words.nTail} parts={{ tail: <code dir="ltr">{(codes[0] ?? '').slice(-4)}</code> }} />
        </p>
        <p>{words.nLocked}</p>
      </div>
    );
  }

  // What was said about an order or a code that is no longer on the page is
  // still said: above the orders, since its own place is gone.
  const places = new Set<string>();
  for (const order of orders) {
    places.add(`issue:${order.orderId}`);
    for (const code of order.codes) places.add(`void:${code.id}`);
  }
  const homeless = said && !places.has(said.where) ? said : null;
  // The same for the new codes: they are drawn whatever became of their order.
  const adrift = fresh && !orders.some((order) => order.orderId === fresh.orderId) ? fresh.codes : null;

  if (orders.length === 0) {
    return (
      <div className="seat-desk">
        {homeless && notice(homeless)}
        {adrift && newCodes(adrift)}
        <p className="empty" data-seat-none>
          {words.empty}
        </p>
      </div>
    );
  }

  return (
    <div className="seat-desk">
      {homeless && notice(homeless)}
      {adrift && newCodes(adrift)}

      {orders.map((order) => {
        const facts = words.orders[order.orderId];
        const mine = fresh && fresh.orderId === order.orderId ? fresh.codes : null;
        return (
          <section className="card seat-order" key={order.orderId} data-seat-order={order.orderId}>
            <div className="outline-h">
              <h2>
                <bdi>{order.courseTitle === '' ? words.untitled : order.courseTitle}</bdi>
              </h2>
              {facts?.version && <span className="muted seat-small">{facts.version}</span>}
            </div>

            <ul className="seat-facts" data-seat-facts>
              <li>
                <Say text={words.oInvoice} parts={{ reference: <bdi>{order.invoiceReference}</bdi> }} />
              </li>
              {facts?.recorded && <li>{facts.recorded}</li>}
            </ul>
            {order.note && (
              <p className="muted">
                <bdi>{order.note}</bdi>
              </p>
            )}

            {facts && (
              <ul className="seat-counts" data-seat-counts>
                <li>{facts.bought}</li>
                <li>{facts.made}</li>
                <li>{facts.used}</li>
                <li>{facts.withdrawn}</li>
                <li>{facts.left}</li>
              </ul>
            )}

            {order.remaining > 0 ? (
              <form className="inst-fields" onSubmit={(event) => make(event, order)} data-seat-form="issue">
                <label htmlFor={`count-${order.orderId}`}>{words.iLabel}</label>
                <input
                  id={`count-${order.orderId}`}
                  className="seat-count"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={counts[order.orderId] ?? ''}
                  onChange={(event) =>
                    setCounts((current) => ({ ...current, [order.orderId]: event.target.value }))
                  }
                  disabled={locked}
                  aria-describedby={`count-help-${order.orderId}`}
                />
                <p className="muted seat-small" id={`count-help-${order.orderId}`}>
                  {words.iHelp}
                </p>
                <button
                  type="submit"
                  className="btn"
                  disabled={locked}
                  aria-busy={busy === `issue:${order.orderId}`}
                >
                  {busy === `issue:${order.orderId}` ? words.iDoing : words.iDo}
                </button>
                {about(`issue:${order.orderId}`)}
              </form>
            ) : (
              <>
                <p className="muted" data-seat-all>
                  {words.iAll}
                </p>
                {about(`issue:${order.orderId}`)}
              </>
            )}

            {mine && newCodes(mine)}

            {order.codes.length > 0 && (
              <>
                <h3>{words.cTitle}</h3>
                <ul className="seat-codes">
                  {order.codes.map((code) => {
                    const state = codeStateOf(code);
                    const when = words.codes[code.id];
                    const where = `void:${code.id}`;
                    return (
                      <li key={code.id} className="seat-code" data-seat-code={state}>
                        <div className="seat-code-head">
                          <code dir="ltr" id={`tail-${code.id}`}>
                            …{code.tail}
                          </code>
                          <span className={BADGE[state]}>{words.states[state]}</span>
                        </div>
                        {when?.made && <p className="muted seat-small">{when.made}</p>}
                        {when?.used && <p className="muted seat-small">{when.used}</p>}
                        {code.voided && code.voidedReason && (
                          <p className="muted seat-small">
                            {words.cWhy} <bdi>{code.voidedReason}</bdi>
                          </p>
                        )}
                        {!code.voided &&
                          (withdrawing === code.id ? (
                            <form
                              className="inst-fields"
                              onSubmit={(event) => withdraw(event, code)}
                              data-seat-form="withdraw"
                            >
                              <label htmlFor={`why-${code.id}`}>{words.wLabel}</label>
                              <input
                                id={`why-${code.id}`}
                                dir={ownWay(reason)}
                                value={reason}
                                maxLength={WITHDRAW_REASON_MAX}
                                onChange={(event) => setReason(event.target.value)}
                                disabled={locked}
                                aria-describedby={`why-note-${code.id}`}
                              />
                              <div id={`why-note-${code.id}`} className="seat-note">
                                <p className={code.claimed ? 'notice warn' : 'muted seat-small'}>
                                  {code.claimed ? words.wUsed : words.wUnused}
                                </p>
                                <p className="muted seat-small">{words.wKept}</p>
                              </div>
                              <div className="seat-buttons">
                                <button
                                  type="submit"
                                  className="btn secondary"
                                  disabled={locked}
                                  aria-busy={busy === where}
                                >
                                  {words.wDo}
                                </button>
                                <button
                                  type="button"
                                  className="btn secondary"
                                  disabled={locked}
                                  onClick={() => {
                                    setWithdrawing(null);
                                    setReason('');
                                    setSaid((current) => (current?.where === where ? null : current));
                                  }}
                                >
                                  {words.wCancel}
                                </button>
                              </div>
                            </form>
                          ) : (
                            <button
                              type="button"
                              className="btn secondary seat-open"
                              disabled={locked}
                              aria-describedby={`tail-${code.id}`}
                              onClick={() => {
                                setWithdrawing(code.id);
                                setReason('');
                              }}
                            >
                              {words.wOpen}
                            </button>
                          ))}
                        {about(where)}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
