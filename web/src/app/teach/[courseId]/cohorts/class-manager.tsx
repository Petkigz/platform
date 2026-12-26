'use client';

import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { LocalTime } from '@/components/local-time';
import { fill, formatNumber } from '@/lib/i18n/format';
import type { LocaleCode } from '@/lib/i18n/locales';
import {
  CLASS_ABOUT_MAX,
  CLASS_NAME_MAX,
  checkClassSize,
  checkClassWindow,
  checkNewClass,
  classEditOutcomeOf,
  classIsSettable,
  classMovesFrom,
  type ClassCard,
  type ClassEditFailure,
  type ClassEditOutcome,
  type ClassEditWords,
  type ClassMove,
} from '@/lib/class-edit';

/**
 * The dated classes of one course, for the teacher who wrote it: a form
 * that makes one, and each class with what can still be done to it.
 *
 * It carries no sentence of its own: the page hands it `words` in the
 * reader's language, and what was done and what was refused are said by
 * name, under the place where the button was pressed. Until 2026-11-30 it
 * was English for every reader and printed the route's sentence, or the
 * database's; it closed a class to new joiners and cancelled one at a
 * single press, though neither can be undone; it said "registration
 * closes" with a day still to come of a class already closed, and of a
 * cancelled one; it wrote a moment with the browser's own
 * `toLocaleString()`, in whatever language the browser was in and without
 * its zone; and the field for the day joining closes was first drawn from
 * the server's clock and then from the reader's, which a browser reports as
 * a page that does not match what it was sent.
 */

/**
 * One request to `/api/teach/classes`, and what came of it as a name. A
 * reply nobody can read, and a request that never came back, are `unsure`:
 * it may have been saved, and saying "it failed" would be a guess.
 */
async function send(payload: Record<string, unknown>): Promise<ClassEditOutcome> {
  try {
    const response = await fetch('/api/teach/classes', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return classEditOutcomeOf(response.status, await response.json().catch(() => null));
  } catch {
    return { ok: false, code: 'unsure' };
  }
}

type Checked = { ok: true } | ClassEditFailure;
const UNCHECKED: Checked = { ok: true };

/** What every part of the list is handed: one request at a time for all of it, and what came of the last. */
type Edit = {
  words: ClassEditWords;
  /** Where a request is on its way from, or `null`. Everything that sends is greyed out meanwhile. */
  busy: string | null;
  /** Sends one request from a place, or says the refusal a check already found. `null`: another was on its way. */
  run: (at: string, payload: Record<string, unknown>, checked?: Checked) => Promise<ClassEditOutcome | null>;
  /** What was said at a place, to be drawn there. */
  saidAt: (at: string) => ClassEditOutcome | null;
  number: (value: number) => string;
};

/** What came of the last press, under the place it was pressed in. */
function Said({ edit, at }: { edit: Edit; at: string }) {
  const said = edit.saidAt(at);
  if (!said) return null;
  if (!said.ok) {
    return <div className="notice error" role="alert" data-tcls-refusal={said.code} data-tcls-at={at}>{edit.words.refusals[said.code]}</div>;
  }
  return <div className="notice" role="status" data-tcls-done={said.note} data-tcls-at={at}>{edit.words.notes[said.note]}</div>;
}

/** What a button says: its own words, or that its request is on its way. */
const saying = (edit: Edit, at: string, words: string) => (edit.busy === at ? edit.words.saving : words);

/** A sentence with a moment in it: the words either side of `{date}`, and the moment on the reader's own clock. */
function withMoment(sentence: string, iso: string, code: string): ReactNode {
  const at = sentence.indexOf('{date}');
  if (at === -1) return <>{sentence} <LocalTime iso={iso} locale={code} /></>;
  return <>{sentence.slice(0, at)}<LocalTime iso={iso} locale={code} />{sentence.slice(at + '{date}'.length)}</>;
}

/** What a `datetime-local` field holds for a moment, on the clock of the device it is drawn on. */
function fieldOf(iso: string): string {
  const when = new Date(iso);
  if (!Number.isFinite(when.getTime())) return '';
  return new Date(when.getTime() - when.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

/** The moment a `datetime-local` field holds, or `''` when it holds none. */
function momentOf(field: string): string {
  if (!field) return '';
  const when = new Date(field);
  return Number.isFinite(when.getTime()) ? when.toISOString() : '';
}

/** The form that makes a class. What was typed stays where it is when it is refused. */
function NewClass({ edit, courseId, versions }: { edit: Edit; courseId: string; versions: { id: string; number: number }[] }) {
  const id = useId();
  const { words } = edit;
  const [versionId, setVersionId] = useState(versions[0]?.id ?? '');
  const [name, setName] = useState('');
  const [about, setAbout] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [places, setPlaces] = useState('');
  const [joinBy, setJoinBy] = useState('');

  async function make(event: React.FormEvent) {
    event.preventDefault();
    const payload = {
      action: 'make',
      courseId,
      versionId,
      name,
      about,
      startsAt: momentOf(startsAt),
      endsAt: momentOf(endsAt) || null,
      places: places.trim() === '' ? null : places.trim(),
      joinBy: momentOf(joinBy) || null,
    };
    const outcome = await edit.run('new', payload, checkNewClass(payload));
    if (outcome?.ok) {
      setName(''); setAbout(''); setStartsAt(''); setEndsAt(''); setPlaces(''); setJoinBy('');
    }
  }

  if (versions.length === 0) {
    return (
      <div className="card tcls-card" data-tcls-form="none">
        <h2>{words.form.title}</h2>
        <p className="muted">{words.form.noPublished}</p>
      </div>
    );
  }

  return (
    <form className="card tcls-card tcls-form" onSubmit={make} data-tcls-form="new" noValidate>
      <h2>{words.form.title}</h2>
      <p className="muted">{words.form.lede}</p>

      <label htmlFor={`${id}-version`}>{words.form.version}</label>
      <select id={`${id}-version`} value={versionId} onChange={(event) => setVersionId(event.target.value)}>
        {versions.map((version) => (
          <option key={version.id} value={version.id}>{fill(words.form.versionOption, { number: edit.number(version.number) })}</option>
        ))}
      </select>

      <label htmlFor={`${id}-name`}>{words.form.name}</label>
      <input id={`${id}-name`} dir="auto" maxLength={CLASS_NAME_MAX} value={name} onChange={(event) => setName(event.target.value)} />

      <label htmlFor={`${id}-about`}>{words.form.about}</label>
      <textarea id={`${id}-about`} dir="auto" rows={3} maxLength={CLASS_ABOUT_MAX} value={about} onChange={(event) => setAbout(event.target.value)} />

      <label htmlFor={`${id}-starts`}>{words.form.starts}</label>
      <input id={`${id}-starts`} type="datetime-local" value={startsAt} onChange={(event) => setStartsAt(event.target.value)} />

      <label htmlFor={`${id}-ends`}>{words.form.ends}</label>
      <input id={`${id}-ends`} type="datetime-local" value={endsAt} onChange={(event) => setEndsAt(event.target.value)} aria-describedby={`${id}-ends-hint`} />
      <p className="muted" id={`${id}-ends-hint`}>{words.form.endsHint}</p>

      <label htmlFor={`${id}-places`}>{words.form.places}</label>
      <input id={`${id}-places`} className="tcls-number" inputMode="numeric" value={places} onChange={(event) => setPlaces(event.target.value)} aria-describedby={`${id}-places-hint`} />
      <p className="muted" id={`${id}-places-hint`}>{words.form.placesHint}</p>

      <label htmlFor={`${id}-join`}>{words.form.joinBy}</label>
      <input id={`${id}-join`} type="datetime-local" value={joinBy} onChange={(event) => setJoinBy(event.target.value)} aria-describedby={`${id}-join-hint`} />
      <p className="muted" id={`${id}-join-hint`}>{words.form.joinByHint}</p>

      <p className="muted">{words.form.clock}</p>
      <div className="tcls-acts">
        <button type="submit" className="btn" data-tcls-act="make" disabled={edit.busy !== null}>{saying(edit, 'new', words.form.create)}</button>
      </div>
      <Said edit={edit} at="new" />
    </form>
  );
}

/**
 * How many places a class has, beside the class. The number is published:
 * a learner reads how many are taken and sees a class with none left as
 * full, so whoever set it has to be able to change it. It cannot go below
 * the people already in the class, and that is said before it is tried.
 */
function Size({ edit, card }: { edit: Edit; card: ClassCard }) {
  const id = useId();
  const { words } = edit;
  const at = `size:${card.id}`;
  const [places, setPlaces] = useState(card.places === null ? '' : String(card.places));
  const typed = places.trim();
  const unchanged = typed === (card.places === null ? '' : String(card.places));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const payload = { action: 'size', classId: card.id, places: typed === '' ? null : typed };
    const checked = checkClassSize(payload);
    // Fewer than are in it already: said here, with nothing sent. The database says the same when it is asked.
    const tooSmall = checked.ok && checked.value.places !== null && card.active !== null && checked.value.places < card.active;
    await edit.run(at, payload, tooSmall ? { ok: false, code: 'tooSmall' } : checked);
  }

  return (
    <form className="tcls-set" onSubmit={save} data-tcls-set="size" noValidate>
      <label htmlFor={`${id}-size`}>{words.size.label}</label>
      <div className="tcls-acts">
        <input id={`${id}-size`} className="tcls-number" inputMode="numeric" value={places} onChange={(event) => setPlaces(event.target.value)} aria-describedby={`${id}-size-hint`} />
        <button type="submit" className="btn secondary" data-tcls-act="size" disabled={edit.busy !== null || unchanged}>{saying(edit, at, words.size.save)}</button>
      </div>
      <p className="muted" id={`${id}-size-hint`}>{words.form.placesHint} {words.size.hint}</p>
      <Said edit={edit} at={at} />
    </form>
  );
}

/**
 * The moment joining closes, beside the class it governs: "two more days"
 * is decided once a class is running. The field is filled once the page is
 * in a browser, because only a browser knows the clock the teacher reads.
 */
function JoinBy({ edit, card }: { edit: Edit; card: ClassCard }) {
  const id = useId();
  const { words } = edit;
  const at = `window:${card.id}`;
  const [field, setField] = useState('');
  const [drawn, setDrawn] = useState('');
  useEffect(() => {
    const now = fieldOf(card.joinClosesAt);
    setField(now);
    setDrawn(now);
  }, [card.joinClosesAt]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const payload = { action: 'window', classId: card.id, joinBy: momentOf(field) };
    // A day that has passed is said here, with nothing sent. The database says the same when it is asked.
    const checked = checkClassWindow(payload);
    await edit.run(at, payload, checked.ok ? UNCHECKED : checked);
  }

  return (
    <form className="tcls-set" onSubmit={save} data-tcls-set="window" noValidate>
      <label htmlFor={`${id}-window`}>{words.joinBy.label}</label>
      <div className="tcls-acts">
        <input id={`${id}-window`} type="datetime-local" value={field} onChange={(event) => setField(event.target.value)} aria-describedby={`${id}-window-hint`} />
        <button type="submit" className="btn secondary" data-tcls-act="window" disabled={edit.busy !== null || field === '' || field === drawn}>{saying(edit, at, words.joinBy.save)}</button>
      </div>
      <p className="muted" id={`${id}-window-hint`}>{words.joinBy.hint} {words.form.clock}</p>
      <Said edit={edit} at={at} />
    </form>
  );
}

/** One class: what it is, how many are in it, and what can still be done to it. */
function OneClass({ edit, card, courseId, enabled }: { edit: Edit; card: ClassCard; courseId: string; enabled: boolean }) {
  const { words } = edit;
  const at = `class:${card.id}`;
  /** The move that is being asked about before it is made, because it cannot be undone. */
  const [asking, setAsking] = useState<Exclude<ClassMove, 'open'> | null>(null);
  const moves = classMovesFrom(card.status);
  const move = (to: ClassMove) => edit.run(at, { action: 'move', classId: card.id, to });

  return (
    <article className="card tcls-card" data-tcls-class={card.id} data-tcls-status={card.status ?? 'unknown'}>
      <div className="tcls-row">
        <h3 className="tcls-name"><bdi>{card.name}</bdi></h3>
        {card.status ? <span className={`badge ${card.status === 'open' ? '' : 'neutral'}`}>{words.statuses[card.status]}</span> : null}
      </div>
      {card.about ? <p className="tcls-about"><bdi>{card.about}</bdi></p> : null}
      <ul className="tcls-facts">
        {card.versionNumber !== null ? <li>{fill(words.version, { number: edit.number(card.versionNumber) })}</li> : null}
        <li>{withMoment(words.starts, card.startsAt, words.code)}</li>
        <li>{card.endsAt ? withMoment(words.ends, card.endsAt, words.code) : words.noEnd}</li>
        {card.window ? (
          <li data-tcls-window={card.window}>
            {card.window === 'closed' ? words.window.closed : card.window === 'atStart' ? words.window.atStart : withMoment(words.window.at, card.joinClosesAt, words.code)}
          </li>
        ) : null}
        {card.active === null || card.left === null ? (
          <li data-tcls-count="unread">{words.countUnread}</li>
        ) : (
          <>
            <li data-tcls-count={card.active}>{fill(words.members, { count: edit.number(card.active) })}</li>
            {card.left > 0 ? <li>{fill(words.left, { count: edit.number(card.left) })}</li> : null}
          </>
        )}
        <li>{card.places === null ? words.noLimit : fill(words.limit, { count: edit.number(card.places) })}</li>
      </ul>

      <div className="tcls-acts">
        <Link className="btn secondary" href={`/teach/${courseId}/cohorts/${card.id}`}>{words.toRoster}</Link>
        {moves.includes('open') && (
          <button type="button" className="btn" data-tcls-act="open" disabled={edit.busy !== null || !enabled} onClick={() => move('open')}>
            {saying(edit, at, words.moves.open)}
          </button>
        )}
        {moves.includes('closed') && (
          <button type="button" className="btn secondary" data-tcls-act="ask-closed" disabled={edit.busy !== null || asking !== null} onClick={() => setAsking('closed')}>
            {words.moves.closed}
          </button>
        )}
        {moves.includes('cancelled') && (
          <button type="button" className="btn secondary" data-tcls-act="ask-cancelled" disabled={edit.busy !== null || asking !== null} onClick={() => setAsking('cancelled')}>
            {words.moves.cancelled}
          </button>
        )}
      </div>

      {asking && (
        <div className="notice warn tcls-ask" role="group" data-tcls-asking={asking}>
          <p>{words.sure[asking]}</p>
          <div className="tcls-acts">
            <button
              type="button"
              className="btn"
              data-tcls-act={asking}
              disabled={edit.busy !== null}
              onClick={async () => { const to = asking; setAsking(null); await move(to); }}
            >
              {words.moves[asking]}
            </button>
            <button type="button" className="btn secondary" data-tcls-act="keep" disabled={edit.busy !== null} onClick={() => setAsking(null)}>
              {words.keep}
            </button>
          </div>
        </div>
      )}

      <Said edit={edit} at={at} />

      {classIsSettable(card.status) && (
        <>
          <Size edit={edit} card={card} />
          <JoinBy edit={edit} card={card} />
        </>
      )}
    </article>
  );
}

export function ClassManager({
  courseId,
  enabled,
  versions,
  classes,
  words,
}: {
  courseId: string;
  /** Whether dated classes are switched on. Off, nothing is made or opened; the rest still works. */
  enabled: boolean;
  /** The published versions a class can be made for, newest first. */
  versions: { id: string; number: number }[];
  classes: ClassCard[];
  words: ClassEditWords;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [said, setSaid] = useState<{ at: string; outcome: ClassEditOutcome } | null>(null);
  const [, startTransition] = useTransition();
  // From the press until its answer nothing here takes a second one. `busy`
  // greys the buttons out, but only once the page has drawn again.
  const inFlight = useRef(false);

  async function run(at: string, payload: Record<string, unknown>, checked: Checked = UNCHECKED): Promise<ClassEditOutcome | null> {
    if (inFlight.current) return null;
    if (!checked.ok) {
      // Refused here, before anybody was asked: nothing was sent.
      setSaid({ at, outcome: checked });
      return checked;
    }
    inFlight.current = true;
    setBusy(at);
    setSaid(null);
    const outcome = await send(payload);
    inFlight.current = false;
    setBusy(null);
    setSaid({ at, outcome });
    // The page is read again so that what it shows is what was saved.
    if (outcome.ok) startTransition(() => router.refresh());
    return outcome;
  }

  const edit: Edit = {
    words,
    busy,
    run,
    saidAt: (at) => (said?.at === at ? said.outcome : null),
    number: (value) => formatNumber(words.code as LocaleCode, value),
  };

  return (
    <div className="tcls" data-tcls="classes" data-tcls-enabled={enabled ? 'on' : 'off'}>
      {!enabled && <div className="notice warn" data-tcls-off="">{words.off}</div>}
      {enabled && <NewClass edit={edit} courseId={courseId} versions={versions} />}
      {classes.length === 0 ? (
        <p className="empty" data-tcls-empty="">{words.none}</p>
      ) : (
        classes.map((card) => <OneClass key={card.id} edit={edit} card={card} courseId={courseId} enabled={enabled} />)
      )}
    </div>
  );
}
