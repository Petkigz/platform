'use client';

import { useId, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import {
  DESTINATION_MAX,
  checkPayoutAsk,
  moneyOutcomeOf,
  type MoneyNote,
  type MoneyOutcome,
  type MoneyRefusal,
  type MoneyWords,
  type PayableCurrency,
} from '@/lib/teacher-money';

/**
 * One request to `/api/teach/payouts`, and what came of it as a name. A
 * reply nobody can read, and a request that never came back, are `unsure`:
 * a request for money may have been recorded, and saying "it failed" would
 * invite a second one.
 */
async function send(payload: Record<string, unknown>): Promise<MoneyOutcome> {
  try {
    const response = await fetch('/api/teach/payouts', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return moneyOutcomeOf(response.status, await response.json().catch(() => null));
  } catch {
    return { ok: false, code: 'unsure' };
  }
}

/**
 * The request form.
 *
 * It carries no sentence of its own: the page hands it `words` in the
 * reader's language, and each currency with its amount already written out.
 * Disabled while payouts are off, with the reason stated rather than hidden.
 *
 * A refusal is said by its name. Until 2026-11-30 the route's English
 * sentence was printed, or the database's; a request that never came back
 * threw inside the handler and the form said nothing at all; nothing stopped
 * a second press while the first was on its way (two requests for money, or a
 * request and a refusal that says one is already waiting: the one just made);
 * and when the currency just
 * asked for was the only one, the page reloaded under the reader, the form
 * was replaced by "nothing can be requested" and the sentence that said the
 * request was recorded went with it. What was done now stays above whatever
 * the form has become.
 */
export function PayoutRequestForm({
  currencies,
  enabled,
  words,
}: {
  currencies: PayableCurrency[];
  enabled: boolean;
  words: MoneyWords;
}) {
  const router = useRouter();
  const id = useId();
  const [currency, setCurrency] = useState(currencies[0]?.currency ?? '');
  const [destination, setDestination] = useState('');
  const [acknowledge, setAcknowledge] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<MoneyRefusal | null>(null);
  const [done, setDone] = useState<MoneyNote | null>(null);
  const [, startTransition] = useTransition();
  // From the press until its answer the form takes no second one. `busy` greys
  // the button out, but only once the page has drawn again: Enter held down
  // asks twice before that.
  const inFlight = useRef(false);

  // The currency chosen may have left the list when the page was read again.
  const chosen = currencies.find((c) => c.currency === currency) ?? currencies[0] ?? null;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || !chosen) return;
    setRefusal(null);
    setDone(null);
    const payload = { action: 'request', currency: chosen.currency, destination, acknowledgeTax: acknowledge };
    // What a person can put right is said without asking anybody.
    const checked = checkPayoutAsk(payload);
    if (!checked.ok) {
      setRefusal(checked.code);
      return;
    }
    inFlight.current = true;
    setBusy(true);
    const outcome = await send(payload);
    inFlight.current = false;
    setBusy(false);
    if (!outcome.ok) {
      setRefusal(outcome.code);
      // What nobody knows, and what somebody else changed, are both answered by reading the page again.
      if (outcome.code === 'unsure' || outcome.code === 'waiting' || outcome.code === 'nothing' || outcome.code === 'off') {
        startTransition(() => router.refresh());
      }
      return;
    }
    setDone(outcome.note);
    setDestination('');
    setAcknowledge(false);
    startTransition(() => router.refresh());
  }

  const said = (
    <>
      {done && (
        <div className="notice" role="status" data-tmon-done={done}>
          {words.notes[done]}
        </div>
      )}
      {refusal && (
        <div className="notice error" role="alert" data-tmon-refusal={refusal}>
          {words.refusals[refusal]}
        </div>
      )}
    </>
  );

  if (!enabled) {
    return (
      <div className="tmon-form" data-tmon-form="off">
        {said}
        <div className="notice warn">
          <p><strong>{words.off}</strong></p>
          <p>{words.offBody}</p>
        </div>
      </div>
    );
  }

  if (!chosen) {
    return (
      <div className="tmon-form" data-tmon-form="nothing">
        {said}
        <p className="muted">{words.nothing}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card pcon-fields tmon-form" data-tmon-form="open" noValidate>
      <h2 className="tmon-head">{words.ask}</h2>

      <label htmlFor={`${id}-currency`}>{words.currency}</label>
      <select id={`${id}-currency`} value={chosen.currency} onChange={(e) => setCurrency(e.target.value)} dir="ltr" disabled={busy}>
        {currencies.map((c) => (
          <option key={c.currency} value={c.currency}>
            {c.amount}
          </option>
        ))}
      </select>
      <p className="muted pcon-small">{words.estimate}</p>

      <label htmlFor={`${id}-where`}>{words.where}</label>
      <textarea
        id={`${id}-where`}
        value={destination}
        onChange={(e) => setDestination(e.target.value)}
        rows={2}
        maxLength={DESTINATION_MAX}
        dir="auto"
        aria-describedby={`${id}-where-hint`}
        disabled={busy}
      />
      <p className="muted pcon-small" id={`${id}-where-hint`}>{words.whereHint}</p>

      <label className="tmon-agree">
        <input type="checkbox" checked={acknowledge} onChange={(e) => setAcknowledge(e.target.checked)} disabled={busy} />
        <span>{words.tax}</span>
      </label>

      {said}

      <button className="btn" type="submit" disabled={busy}>
        {busy ? words.working : words.submit}
      </button>
    </form>
  );
}

/** Cancel a request finance has not begun to send. The row it sits in is read again afterwards. */
export function CancelPayoutButton({
  payoutId,
  words,
}: {
  payoutId: string;
  words: { cancel: string; working: string; refusals: Record<MoneyRefusal, string> };
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<MoneyRefusal | null>(null);
  const [, startTransition] = useTransition();
  const inFlight = useRef(false);

  async function cancel() {
    if (inFlight.current) return;
    inFlight.current = true;
    setRefusal(null);
    setBusy(true);
    const outcome = await send({ action: 'cancel', payoutId });
    inFlight.current = false;
    setBusy(false);
    if (!outcome.ok) setRefusal(outcome.code);
    // Whatever was answered, the row may no longer be what it says: cancelled, taken up by finance, or nobody knows.
    if (outcome.ok || outcome.code === 'unsure' || outcome.code === 'tooLate' || outcome.code === 'gone') {
      startTransition(() => router.refresh());
    }
  }

  return (
    <div className="pcon-act" data-tmon-cancel={payoutId}>
      <button className="btn tiny ghost" type="button" onClick={cancel} disabled={busy}>
        {busy ? words.working : words.cancel}
      </button>
      {refusal && (
        <div className="notice error" role="alert" data-tmon-refusal={refusal}>
          {words.refusals[refusal]}
        </div>
      )}
    </div>
  );
}
