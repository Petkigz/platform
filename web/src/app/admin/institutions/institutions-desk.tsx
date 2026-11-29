'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { fill, formatNumber } from '@/lib/i18n/format';
import type { LocaleCode } from '@/lib/i18n/locales';
import {
  CODE_MAX,
  FINDING_MAX,
  INSTITUTION_KINDS,
  INVOICE_MAX,
  NAME_MAX,
  NOTE_MAX,
  STAFF_REASON_MAX,
  STALE,
  codeOf,
  emailOf,
  invoiceOf,
  nameOf,
  noteOf,
  reasonOf,
  seatPriceOf,
  seatsOf,
  staffOutcomeOf,
  type InstitutionKind,
  type StaffOutcome,
  type StaffWords,
} from '@/lib/institution-staff';

/**
 * The four forms on `/admin/institutions`.
 *
 * Opening an institution, changing an administrator and recording an order
 * are the owner's; deciding a domain claim is the owner's and governance's.
 * The page draws each form only for somebody the database would let use it,
 * and the database is still what decides.
 *
 * **They carry no sentence of their own.** The page hands each its words in
 * the reader's language, because the catalogue stays on the server. A name,
 * a domain, an address and a reference are whatever was typed.
 *
 * **A refusal is a name** (`institution-staff.ts`). A name arriving with
 * another status, no name, or no answer at all is not knowing, and is never
 * called a failure to connect: a request that got no answer may still have
 * been carried out. What a field is refused for is checked here first, by
 * the rule the route uses, so that most refusals cost no request.
 *
 * **One request at a time** in each form: a second press while one is being
 * answered asks nothing.
 *
 * What is said is drawn under the button that was pressed. It used to be
 * drawn once, above everything on the page.
 */

type Answer = { ok: true; data: Record<string, unknown> } | { ok: false; code: StaffOutcome };

function useAsk() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);

  async function ask(body: Record<string, unknown>): Promise<Answer | null> {
    if (inFlight.current) return null;
    inFlight.current = true;
    setBusy(true);
    let answer: Answer;
    let answered = true;
    try {
      const res = await fetch('/api/institution', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
      answer =
        res.status === 200 && json !== null && json.ok === true
          ? { ok: true, data: json }
          : { ok: false, code: staffOutcomeOf(res.status, json?.code) };
    } catch {
      answer = { ok: false, code: 'unconfirmed' };
      answered = false;
    }
    inFlight.current = false;
    setBusy(false);
    // What the page shows is read again after a change, and after a refusal
    // that says it may no longer be so. Not when nothing answered: a reading
    // that fails would put the page that says the site broke over this one.
    if (answered && (answer.ok || STALE.includes(answer.code))) startTransition(() => router.refresh());
    return answer;
  }

  return { ask, busy: busy || pending };
}

function Refusal({ code, words, unsure }: { code: StaffOutcome | null; words: StaffWords; unsure?: string }) {
  if (code === null) return null;
  return (
    <div className="notice error" role="alert" data-idir-refusal={code}>
      {code === 'unconfirmed' && unsure ? unsure : words.refusals[code]}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Open an institution
// ---------------------------------------------------------------------------

export type OpenWords = {
  code: string;
  codeHint: string;
  name: string;
  kind: string;
  kinds: Record<InstitutionKind, string>;
  adminEmail: string;
  adminEmailHint: string;
  why: string;
  whyHint: string;
  open: string;
  opened: string;
};

export function OpenInstitution({ words, own }: { words: StaffWords; own: OpenWords }) {
  const { ask, busy } = useAsk();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [kind, setKind] = useState<InstitutionKind>('madrasah');
  const [adminEmail, setAdminEmail] = useState('');
  const [reason, setReason] = useState('');
  const [refusal, setRefusal] = useState<StaffOutcome | null>(null);
  const [done, setDone] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setDone(false);
    const fault: StaffOutcome | null = !codeOf(code)
      ? 'code'
      : !nameOf(name)
        ? 'name'
        : !emailOf(adminEmail)
          ? 'email'
          : !reasonOf(reason, STAFF_REASON_MAX)
            ? 'reason'
            : null;
    setRefusal(fault);
    if (fault) return;

    const answer = await ask({ action: 'create', code, name, type: kind, adminEmail, reason });
    if (answer === null) return;
    if (!answer.ok) {
      setRefusal(answer.code);
      return;
    }
    setDone(true);
    setCode('');
    setName('');
    setAdminEmail('');
    setReason('');
  }

  return (
    <form className="pcon-fields" onSubmit={submit} data-idir-form="open" noValidate>
      <label htmlFor="idir-code">{own.code}</label>
      <input
        id="idir-code"
        value={code}
        maxLength={CODE_MAX}
        onChange={(event) => setCode(event.target.value)}
        dir="ltr"
        autoCapitalize="none"
        spellCheck={false}
        aria-describedby="idir-code-hint"
        disabled={busy}
      />
      <p className="muted pcon-small" id="idir-code-hint">{own.codeHint}</p>

      <label htmlFor="idir-name">{own.name}</label>
      <input
        id="idir-name"
        value={name}
        maxLength={NAME_MAX}
        onChange={(event) => setName(event.target.value)}
        dir="auto"
        disabled={busy}
      />

      <label htmlFor="idir-kind">{own.kind}</label>
      <select
        id="idir-kind"
        value={kind}
        onChange={(event) => setKind(event.target.value as InstitutionKind)}
        disabled={busy}
      >
        {INSTITUTION_KINDS.map((value) => (
          <option key={value} value={value}>{own.kinds[value]}</option>
        ))}
      </select>

      <label htmlFor="idir-admin">{own.adminEmail}</label>
      <input
        id="idir-admin"
        type="email"
        value={adminEmail}
        onChange={(event) => setAdminEmail(event.target.value)}
        dir="ltr"
        autoComplete="off"
        aria-describedby="idir-admin-hint"
        disabled={busy}
      />
      <p className="muted pcon-small" id="idir-admin-hint">{own.adminEmailHint}</p>

      <label htmlFor="idir-why">{own.why}</label>
      <input
        id="idir-why"
        value={reason}
        maxLength={STAFF_REASON_MAX}
        onChange={(event) => setReason(event.target.value)}
        dir="auto"
        aria-describedby="idir-why-hint"
        disabled={busy}
      />
      <p className="muted pcon-small" id="idir-why-hint">{own.whyHint}</p>

      <button type="submit" className="btn" disabled={busy}>{own.open}</button>
      {busy && <span className="muted" role="status">{words.working}</span>}
      <Refusal code={refusal} words={words} />
      {done && <div className="notice" role="status" data-idir-done="open">{own.opened}</div>}
    </form>
  );
}

// ---------------------------------------------------------------------------
// Decide a domain claim
// ---------------------------------------------------------------------------

export type DomainWords = {
  none: string;
  look: string;
  finding: string;
  findingHint: string;
  verify: string;
  reject: string;
  verified: string;
  rejected: string;
};

export type WaitingClaim = {
  id: string;
  domain: string;
  /** "Claimed by: …", already written in the reader's language. */
  by: string;
  /** "Claimed: …", or null when the day is not known. */
  since: string | null;
  /** The record to look for, exactly as the administrator was given it. */
  record: string;
};

/**
 * Every claim that is waiting, and what was last decided.
 *
 * A decided claim leaves the list when the page is read again, and its form
 * goes with it. So what was decided is said here, above the list, with the
 * domain it was about.
 */
export function DomainChecks({ claims, words, own }: { claims: WaitingClaim[]; words: StaffWords; own: DomainWords }) {
  const [decided, setDecided] = useState<{ domain: string; verified: boolean } | null>(null);

  return (
    <div className="idir-claims" data-idir-form="domains">
      {decided && (
        <div className="notice" role="status" data-idir-done={decided.verified ? 'verified' : 'rejected'}>
          <p><strong><bdi dir="ltr">{decided.domain}</bdi></strong></p>
          <p>{decided.verified ? own.verified : own.rejected}</p>
        </div>
      )}
      {claims.length === 0 ? (
        <p className="muted" data-idir-state="no-claims">{own.none}</p>
      ) : (
        <ul className="pcon-rows">
          {claims.map((claim) => (
            <li key={claim.id} data-idir-claim={claim.id}>
              <DomainCheck claim={claim} words={words} own={own} onDecided={setDecided} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DomainCheck({
  claim,
  words,
  own,
  onDecided,
}: {
  claim: WaitingClaim;
  words: StaffWords;
  own: DomainWords;
  onDecided: (decided: { domain: string; verified: boolean }) => void;
}) {
  const { ask, busy } = useAsk();
  const [finding, setFinding] = useState('');
  const [refusal, setRefusal] = useState<StaffOutcome | null>(null);

  async function decide(verified: boolean) {
    if (!reasonOf(finding, FINDING_MAX)) {
      setRefusal('finding');
      return;
    }
    setRefusal(null);
    const answer = await ask({ action: 'verifyDomain', domainId: claim.id, verified, reason: finding });
    if (answer === null) return;
    if (!answer.ok) {
      setRefusal(answer.code);
      return;
    }
    onDecided({ domain: claim.domain, verified });
  }

  return (
    <div className="pcon-fields">
      <p><strong><bdi dir="ltr">{claim.domain}</bdi></strong></p>
      <p className="muted pcon-small">{claim.by}</p>
      {claim.since && <p className="muted pcon-small">{claim.since}</p>}
      <p>{own.look}</p>
      <pre className="idir-record" dir="ltr">{claim.record}</pre>

      <label htmlFor={`idir-finding-${claim.id}`}>{own.finding}</label>
      <input
        id={`idir-finding-${claim.id}`}
        value={finding}
        maxLength={FINDING_MAX}
        onChange={(event) => setFinding(event.target.value)}
        dir="auto"
        aria-describedby={`idir-finding-hint-${claim.id}`}
        disabled={busy}
      />
      <p className="muted pcon-small" id={`idir-finding-hint-${claim.id}`}>{own.findingHint}</p>

      <div className="pcon-buttons">
        <button type="button" className="btn" disabled={busy} onClick={() => decide(true)}>{own.verify}</button>
        <button type="button" className="btn secondary" disabled={busy} onClick={() => decide(false)}>{own.reject}</button>
      </div>
      {busy && <span className="muted" role="status">{words.working}</span>}
      <Refusal code={refusal} words={words} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Change an administrator
// ---------------------------------------------------------------------------

export type ChangeWords = {
  title: string;
  body: string;
  email: string;
  why: string;
  whyHint: string;
  up: string;
  down: string;
  upDone: string;
  downDone: string;
};

export function AdminChange({ institutionId, words, own }: { institutionId: string; words: StaffWords; own: ChangeWords }) {
  const { ask, busy } = useAsk();
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [refusal, setRefusal] = useState<StaffOutcome | null>(null);
  const [done, setDone] = useState<'admin' | 'member' | null>(null);

  async function change(makeAdmin: boolean) {
    setDone(null);
    const fault: StaffOutcome | null = !emailOf(email) ? 'email' : !reasonOf(reason, STAFF_REASON_MAX) ? 'reason' : null;
    setRefusal(fault);
    if (fault) return;

    const answer = await ask({ action: 'setAdmin', institutionId, email, makeAdmin, reason });
    if (answer === null) return;
    if (!answer.ok) {
      setRefusal(answer.code);
      return;
    }
    setDone(makeAdmin ? 'admin' : 'member');
    setEmail('');
    setReason('');
  }

  return (
    <details className="idir-change" data-idir-form="admin">
      <summary>{own.title}</summary>
      <div className="pcon-fields">
        <p className="muted pcon-small">{own.body}</p>
        <label htmlFor={`idir-member-${institutionId}`}>{own.email}</label>
        <input
          id={`idir-member-${institutionId}`}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          dir="ltr"
          autoComplete="off"
          disabled={busy}
        />
        <label htmlFor={`idir-member-why-${institutionId}`}>{own.why}</label>
        <input
          id={`idir-member-why-${institutionId}`}
          value={reason}
          maxLength={STAFF_REASON_MAX}
          onChange={(event) => setReason(event.target.value)}
          dir="auto"
          aria-describedby={`idir-member-hint-${institutionId}`}
          disabled={busy}
        />
        <p className="muted pcon-small" id={`idir-member-hint-${institutionId}`}>{own.whyHint}</p>
        <div className="pcon-buttons">
          <button type="button" className="btn secondary" disabled={busy} onClick={() => change(true)}>{own.up}</button>
          <button type="button" className="btn secondary" disabled={busy} onClick={() => change(false)}>{own.down}</button>
        </div>
        {busy && <span className="muted" role="status">{words.working}</span>}
        <Refusal code={refusal} words={words} />
        {done && (
          <div className="notice" role="status" data-idir-done={done}>
            {done === 'admin' ? own.upDone : own.downDone}
          </div>
        )}
      </div>
    </details>
  );
}

// ---------------------------------------------------------------------------
// Record what a school bought
// ---------------------------------------------------------------------------

export type OrderWords = {
  institution: string;
  course: string;
  courseHint: string;
  count: string;
  countHint: string;
  invoice: string;
  invoiceHint: string;
  price: string;
  currency: string;
  priceHint: string;
  note: string;
  why: string;
  whyHint: string;
  record: string;
  /** "Recorded. Codes the school can make now: {count}", with the gap left open. */
  recorded: string;
};

/**
 * Recording a school's order.
 *
 * This is the whole of "checkout" for an institution: no payment is taken
 * here, so the owner writes down what was agreed against the invoice's
 * reference, and the school's administrators can then make the codes.
 *
 * **It was written on 2026-10-29 and never drawn**: the page imported it
 * and did not render it, so for a month no order could be recorded from any
 * page, while the school's desk told schools that staff would record theirs.
 *
 * It sends `seen`, how many orders the institution had when the page was
 * read. An order recorded since (by a press whose answer was lost, in
 * another tab, by another owner) moves that number and the route refuses,
 * instead of writing the same invoice down a second time.
 *
 * The price is optional on purpose. A bursary or a trial is a real
 * arrangement, and a zero would be a claim about money nobody made. It is
 * sent as it was typed: the route reads it in the currency's own smallest
 * unit, and never as a fraction.
 */
export function RecordOrder({
  institutions,
  courses,
  words,
  own,
  locale,
}: {
  /** `orders` is how many the institution had when the page was read. */
  institutions: { id: string; name: string; orders: number }[];
  courses: { id: string; title: string }[];
  words: StaffWords;
  own: OrderWords;
  /** The language the page is written in for this reader: a count is written in its digits. */
  locale: LocaleCode;
}) {
  const { ask, busy } = useAsk();
  const [institutionId, setInstitutionId] = useState(institutions[0]?.id ?? '');
  const [courseId, setCourseId] = useState(courses[0]?.id ?? '');
  const [seats, setSeats] = useState('');
  const [invoice, setInvoice] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('');
  const [note, setNote] = useState('');
  const [reason, setReason] = useState('');
  const [refusal, setRefusal] = useState<StaffOutcome | null>(null);
  const [done, setDone] = useState<number | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setDone(null);
    const priced = seatPriceOf(price, currency);
    const fault: StaffOutcome | null =
      seatsOf(seats) === null
        ? 'seats'
        : !invoiceOf(invoice)
          ? 'invoice'
          : !priced.ok
            ? priced.fault
            : !noteOf(note)
              ? 'note'
              : !reasonOf(reason, STAFF_REASON_MAX)
                ? 'reason'
                : null;
    setRefusal(fault);
    if (fault) return;

    const answer = await ask({
      action: 'recordSeats',
      institutionId,
      courseId,
      seats,
      invoiceReference: invoice,
      unitPrice: price,
      currency,
      note,
      reason,
      seen: institutions.find((row) => row.id === institutionId)?.orders ?? 0,
    });
    if (answer === null) return;
    if (!answer.ok) {
      setRefusal(answer.code);
      return;
    }
    setDone(typeof answer.data.seats === 'number' ? answer.data.seats : seatsOf(seats));
    setSeats('');
    setInvoice('');
    setPrice('');
    setCurrency('');
    setNote('');
    setReason('');
  }

  return (
    <form className="pcon-fields" onSubmit={submit} data-idir-form="order" noValidate>
      <label htmlFor="idir-order-institution">{own.institution}</label>
      <select
        id="idir-order-institution"
        value={institutionId}
        onChange={(event) => setInstitutionId(event.target.value)}
        disabled={busy}
      >
        {institutions.map((row) => (
          <option key={row.id} value={row.id}>{row.name}</option>
        ))}
      </select>

      <label htmlFor="idir-order-course">{own.course}</label>
      <select
        id="idir-order-course"
        value={courseId}
        onChange={(event) => setCourseId(event.target.value)}
        aria-describedby="idir-order-course-hint"
        disabled={busy}
      >
        {courses.map((row) => (
          <option key={row.id} value={row.id}>{row.title}</option>
        ))}
      </select>
      <p className="muted pcon-small" id="idir-order-course-hint">{own.courseHint}</p>

      <label htmlFor="idir-order-count">{own.count}</label>
      <input
        id="idir-order-count"
        className="pcon-number"
        inputMode="numeric"
        value={seats}
        maxLength={3}
        onChange={(event) => setSeats(event.target.value)}
        aria-describedby="idir-order-count-hint"
        disabled={busy}
      />
      <p className="muted pcon-small" id="idir-order-count-hint">{own.countHint}</p>

      <label htmlFor="idir-order-invoice">{own.invoice}</label>
      <input
        id="idir-order-invoice"
        value={invoice}
        maxLength={INVOICE_MAX}
        onChange={(event) => setInvoice(event.target.value)}
        dir="auto"
        aria-describedby="idir-order-invoice-hint"
        disabled={busy}
      />
      <p className="muted pcon-small" id="idir-order-invoice-hint">{own.invoiceHint}</p>

      <label htmlFor="idir-order-price">{own.price}</label>
      <input
        id="idir-order-price"
        className="pcon-number"
        inputMode="decimal"
        value={price}
        maxLength={20}
        onChange={(event) => setPrice(event.target.value)}
        aria-describedby="idir-order-price-hint"
        disabled={busy}
      />
      <label htmlFor="idir-order-currency">{own.currency}</label>
      <input
        id="idir-order-currency"
        className="pcon-number"
        value={currency}
        maxLength={3}
        onChange={(event) => setCurrency(event.target.value.toUpperCase())}
        dir="ltr"
        autoCapitalize="characters"
        spellCheck={false}
        aria-describedby="idir-order-price-hint"
        disabled={busy}
      />
      <p className="muted pcon-small" id="idir-order-price-hint">{own.priceHint}</p>

      <label htmlFor="idir-order-note">{own.note}</label>
      <input
        id="idir-order-note"
        value={note}
        maxLength={NOTE_MAX}
        onChange={(event) => setNote(event.target.value)}
        dir="auto"
        disabled={busy}
      />

      <label htmlFor="idir-order-why">{own.why}</label>
      <input
        id="idir-order-why"
        value={reason}
        maxLength={STAFF_REASON_MAX}
        onChange={(event) => setReason(event.target.value)}
        dir="auto"
        aria-describedby="idir-order-why-hint"
        disabled={busy}
      />
      <p className="muted pcon-small" id="idir-order-why-hint">{own.whyHint}</p>

      <button type="submit" className="btn" disabled={busy}>{own.record}</button>
      {busy && <span className="muted" role="status">{words.working}</span>}
      <Refusal code={refusal} words={words} unsure={words.unsureOrder} />
      {done !== null && (
        <div className="notice" role="status" data-idir-done="order">
          {fill(own.recorded, { count: formatNumber(locale, done) })}
        </div>
      )}
    </form>
  );
}
