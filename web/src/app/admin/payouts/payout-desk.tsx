'use client';

import { createContext, useContext, useId, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { fill, formatNumber } from '@/lib/i18n/format';
import type { LocaleCode } from '@/lib/i18n/locales';
import { amountOf } from '@/lib/sponsorship-outcome';
import { readDigits } from '@/lib/revenue-share';
import {
  FAILED_MAX,
  HOLD_MAX,
  SENT_MAX,
  WHY_MAX,
  checkFailed,
  checkPaid,
  checkPolicy,
  deskOutcomeOf,
  type DeskDone,
  type DeskOutcome,
  type DeskRefusal,
  type DeskWords,
} from '@/lib/payout-desk';

/**
 * One request to `/api/admin/payouts`, and what came of it as a name. A
 * reply nobody can read, and a request that never came back, are `unsure`:
 * a payment may have been recorded as sent, and saying "it failed" would
 * invite a second one.
 */
async function send(payload: Record<string, unknown>): Promise<DeskOutcome> {
  try {
    const response = await fetch('/api/admin/payouts', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return deskOutcomeOf(response.status, await response.json().catch(() => null));
  } catch {
    return { ok: false, code: 'unsure' };
  }
}

/** What was done to whose request, kept where it outlives the row it was done in. */
type Said = { who: string; currency: string; done: DeskDone };

const DeskContext = createContext<{ said: Said | null; say: (said: Said | null) => void }>({ said: null, say: () => {} });

/**
 * The desk: everything under it shares one place where what was done is
 * said. A request that is recorded as paid, as failed or as cancelled leaves
 * the waiting list when the page is read again, and the row's own script
 * goes with it. Until 2026-11-30 the sentence that said the payment was
 * recorded went too, a moment after it appeared.
 */
export function PayoutDesk({ children }: { children: React.ReactNode }) {
  const [said, say] = useState<Said | null>(null);
  const value = useMemo(() => ({ said, say }), [said]);
  return <DeskContext.Provider value={value}>{children}</DeskContext.Provider>;
}

/** Where what was done is said: above the waiting list, which the request has just left. */
export function DeskSaid({ words }: { words: DeskWords }) {
  const { said } = useContext(DeskContext);
  if (!said) return null;
  const { done } = said;
  const amount = done.note === 'paid' && done.amountMinor ? amountOf(done.amountMinor, said.currency) : null;
  return (
    <div className="notice" role="status" data-apay-done={done.note}>
      <p><strong dir="auto">{said.who}</strong></p>
      <p>{words.notes[done.note]}</p>
      {done.note === 'paid' && (
        <>
          {amount && <p>{lead(words.paidAmount, 'amount')}<bdi dir="ltr">{amount}</bdi></p>}
          {done.entries !== null && <p>{fill(words.paidCount, { count: formatNumber(words.code as LocaleCode, done.entries) })}</p>}
        </>
      )}
    </div>
  );
}

/** The words of a sentence up to its gap: the value is drawn after them, set apart. */
function lead(sentence: string, gap: string): string {
  return sentence.split(`{${gap}}`)[0] ?? '';
}

type Mode = 'idle' | 'pay' | 'fail' | 'cancel';

/**
 * What finance may do with one waiting request.
 *
 * It carries no sentence of its own: the page hands it `words` in the
 * reader's language. `today` is what recording the request as paid would
 * record, already written out; without it (nothing is payable any more, or
 * the figure could not be read) recording it as paid is not offered, because
 * a button must not confirm an amount nobody can name.
 *
 * A refusal is said by its name. Until 2026-11-30 the route's English
 * sentence was printed, or the database's; a request that never came back
 * threw inside the handler and the row said nothing at all; and nothing
 * stopped a second press while the first was on its way.
 */
export function PayoutActions({
  payoutId,
  who,
  currency,
  today,
  canCancel,
  words,
}: {
  payoutId: string;
  who: string;
  currency: string;
  today: string | null;
  canCancel: boolean;
  words: DeskWords;
}) {
  const router = useRouter();
  const id = useId();
  const { say } = useContext(DeskContext);
  const [mode, setMode] = useState<Mode>('idle');
  const [provider, setProvider] = useState('');
  const [reference, setReference] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<DeskRefusal | null>(null);
  const [, startTransition] = useTransition();
  // From the press until its answer the row takes no second one. `busy` greys
  // the buttons out, but only once the page has drawn again.
  const inFlight = useRef(false);

  function open(next: Mode) {
    if (inFlight.current) return;
    setRefusal(null);
    setMode(mode === next ? 'idle' : next);
  }

  async function act(payload: Record<string, unknown>, checked: { ok: true } | { ok: false; code: DeskRefusal }) {
    if (inFlight.current) return;
    setRefusal(null);
    // What a person can put right is said without asking anybody.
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
      if (outcome.code === 'unsure' || outcome.code === 'gone' || outcome.code === 'notWaiting' || outcome.code === 'nothing') {
        startTransition(() => router.refresh());
      }
      return;
    }
    say({ who, currency, done: outcome });
    setMode('idle');
    startTransition(() => router.refresh());
  }

  const pay = { action: 'complete', payoutId, provider, reference };
  const fail = { action: 'fail', payoutId, reason };

  return (
    <div className="pcon-act" data-apay-actions={payoutId}>
      <div className="pcon-buttons">
        {today && (
          <button className="btn tiny" type="button" onClick={() => open('pay')} aria-expanded={mode === 'pay'} disabled={busy} data-apay-open="pay">
            {words.pay}
          </button>
        )}
        <button className="btn tiny ghost" type="button" onClick={() => open('fail')} aria-expanded={mode === 'fail'} disabled={busy} data-apay-open="fail">
          {words.fail}
        </button>
        {canCancel && (
          <button className="btn tiny ghost" type="button" onClick={() => open('cancel')} aria-expanded={mode === 'cancel'} disabled={busy} data-apay-open="cancel">
            {words.cancel}
          </button>
        )}
      </div>

      {mode === 'pay' && today && (
        <form className="pcon-fields" noValidate data-apay-form="pay" onSubmit={(e) => { e.preventDefault(); void act(pay, checkPaid(pay)); }}>
          <label htmlFor={`${id}-who`}>{words.who}</label>
          <input id={`${id}-who`} value={provider} onChange={(e) => setProvider(e.target.value)} maxLength={SENT_MAX} dir="auto" aria-describedby={`${id}-who-hint`} disabled={busy} />
          <p className="muted pcon-small" id={`${id}-who-hint`}>{words.whoHint}</p>

          <label htmlFor={`${id}-reference`}>{words.reference}</label>
          <input id={`${id}-reference`} value={reference} onChange={(e) => setReference(e.target.value)} maxLength={SENT_MAX} dir="ltr" autoComplete="off" aria-describedby={`${id}-reference-hint`} disabled={busy} />
          <p className="muted pcon-small" id={`${id}-reference-hint`}>{words.referenceHint}</p>

          <p className="notice warn">{words.payWarn}</p>
          <button className="btn" type="submit" disabled={busy}>
            {busy ? words.working : <>{lead(words.payConfirm, 'amount')}<bdi dir="ltr">{today}</bdi></>}
          </button>
        </form>
      )}

      {mode === 'fail' && (
        <form className="pcon-fields" noValidate data-apay-form="fail" onSubmit={(e) => { e.preventDefault(); void act(fail, checkFailed(fail)); }}>
          <label htmlFor={`${id}-what`}>{words.what}</label>
          <textarea id={`${id}-what`} value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={FAILED_MAX} dir="auto" aria-describedby={`${id}-what-hint`} disabled={busy} />
          <p className="muted pcon-small" id={`${id}-what-hint`}>{words.whatHint} {words.failNote}</p>
          <button className="btn" type="submit" disabled={busy}>
            {busy ? words.working : words.failConfirm}
          </button>
        </form>
      )}

      {mode === 'cancel' && canCancel && (
        <form className="pcon-fields" noValidate data-apay-form="cancel" onSubmit={(e) => { e.preventDefault(); void act({ action: 'cancel', payoutId }, { ok: true }); }}>
          <p className="muted pcon-small">{words.cancelNote}</p>
          <button className="btn" type="submit" disabled={busy}>
            {busy ? words.working : words.cancelConfirm}
          </button>
        </form>
      )}

      {refusal && (
        <div className="notice error" role="alert" data-apay-refusal={refusal}>
          {words.refusals[refusal]}
        </div>
      )}
    </div>
  );
}

/**
 * The days an earning waits before it can be asked for.
 *
 * The field opens with the days as the page writes them, in the reader's
 * digits, and reads what is typed in any of the digits this site writes. A
 * figure that is not a whole number is refused here and not rounded.
 */
export function HoldForm({ days, words }: { days: number | null; words: DeskWords }) {
  const router = useRouter();
  const id = useId();
  const n = (value: number) => formatNumber(words.code as LocaleCode, value);
  const [typed, setTyped] = useState(days === null ? '' : n(days));
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<DeskRefusal | null>(null);
  const [saved, setSaved] = useState<number | null>(null);
  const [, startTransition] = useTransition();
  const inFlight = useRef(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    setRefusal(null);
    setSaved(null);
    const digits = readDigits(typed);
    // Nothing typed, or something that is not digits, is not a number of days; neither is a figure too long to be one.
    const holdDays = digits !== null && /^\d{1,3}$/u.test(digits) ? Number(digits) : Number.NaN;
    const payload = { action: 'policy', holdDays, reason };
    const checked = checkPolicy(payload);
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
      if (outcome.code === 'unsure') startTransition(() => router.refresh());
      return;
    }
    if (outcome.note === 'policy') {
      setSaved(outcome.days);
      setTyped(n(outcome.days));
    }
    setReason('');
    startTransition(() => router.refresh());
  }

  return (
    <form onSubmit={save} className="card pcon-fields tmon-form" data-apay-form="hold" noValidate>
      <h2 className="tmon-head">{words.holdTitle}</h2>
      {days !== null && <p className="muted" data-apay-hold-now={days}>{fill(words.holdNow, { count: n(days) })}</p>}
      <p className="muted pcon-small">{words.holdBody}</p>

      <label htmlFor={`${id}-days`}>{words.days}</label>
      <input
        id={`${id}-days`}
        className="pcon-number"
        inputMode="numeric"
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        maxLength={String(HOLD_MAX).length + 2}
        autoComplete="off"
        aria-describedby={`${id}-days-hint`}
        disabled={busy}
      />
      <p className="muted pcon-small" id={`${id}-days-hint`}>{words.daysHint}</p>

      <label htmlFor={`${id}-why`}>{words.reasonLabel}</label>
      <input id={`${id}-why`} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={WHY_MAX} dir="auto" aria-describedby={`${id}-why-hint`} disabled={busy} />
      <p className="muted pcon-small" id={`${id}-why-hint`}>{words.reasonHint}</p>

      {saved !== null && (
        <div className="notice" role="status" data-apay-done="policy">
          {fill(words.notes.policy, { count: n(saved) })}
        </div>
      )}
      {refusal && (
        <div className="notice error" role="alert" data-apay-refusal={refusal}>
          {words.refusals[refusal]}
        </div>
      )}

      <button className="btn" type="submit" disabled={busy}>
        {busy ? words.working : words.holdSave}
      </button>
    </form>
  );
}
