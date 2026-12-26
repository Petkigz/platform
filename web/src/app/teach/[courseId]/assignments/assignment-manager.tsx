'use client';

import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import { LocalTime } from '@/components/local-time';
import { RevisionFiles } from '@/components/revision-files';
import { wantsLessMotion } from '@/lib/a11y';
import {
  appendCourseworkFilePage,
  courseworkFileHref,
  describeFileKind,
  parseCourseworkFilePage,
  parseFirstCourseworkFilePage,
  type CourseworkFile,
} from '@/lib/coursework';
import { fill, formatBytes, formatNumber } from '@/lib/i18n/format';
import type { LocaleCode } from '@/lib/i18n/locales';
import {
  ASSIGNMENT_INSTRUCTIONS_MAX,
  ASSIGNMENT_MARK_FEEDBACK_MAX,
  ASSIGNMENT_TITLE_MAX,
  assignmentEditOutcomeOf,
  assignmentMovesFrom,
  assignmentRuleIsSettable,
  checkAssignmentEdit,
  checkMark,
  checkNewAssignment,
  checkRevisingRule,
  dueWithinClass,
  type AssignmentCard,
  type AssignmentClass,
  type AssignmentEditFailure,
  type AssignmentEditOutcome,
  type AssignmentEditWords,
  type AssignmentMove,
  type WorkCard,
} from '@/lib/assignment-edit';

/**
 * The assignments of one course, for the teacher who wrote it: a form that
 * makes one or changes a draft, and each assignment with what can still be
 * done to it and the work learners handed in.
 *
 * It carries no sentence of its own: the page hands it `words` in the
 * reader's language, and what was done and what was refused are said by
 * name, under the place where the button was pressed. Until 2026-11-30 it
 * was English for every reader and printed the route's sentence, or the
 * database's; it closed an assignment and cancelled one at a single press,
 * though neither can be undone; it wrote a moment with the browser's own
 * `toLocaleString()`; it showed an assignment's state as the database's own
 * word; it said one thing for every change ("Saved."), at the top of the
 * page and away from what was pressed; and a score that was not a number
 * was dropped without a word.
 */

/**
 * One request to `/api/teach/assignments`, and what came of it as a name. A
 * reply nobody can read, and a request that never came back, are `unsure`:
 * it may have been saved, and saying "it failed" would be a guess.
 */
async function send(payload: Record<string, unknown>): Promise<AssignmentEditOutcome> {
  try {
    const response = await fetch('/api/teach/assignments', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return assignmentEditOutcomeOf(response.status, await response.json().catch(() => null));
  } catch {
    return { ok: false, code: 'unsure' };
  }
}

type Checked = { ok: true } | AssignmentEditFailure;
const UNCHECKED: Checked = { ok: true };

/** What every part of the list is handed: one request at a time for all of it, and what came of the last. */
type Edit = {
  words: AssignmentEditWords;
  /** Where a request is on its way from, or `null`. Everything that sends is greyed out meanwhile. */
  busy: string | null;
  /** Sends one request from a place, or says the refusal a check already found. `null`: another was on its way. */
  run: (at: string, payload: Record<string, unknown>, checked?: Checked) => Promise<AssignmentEditOutcome | null>;
  /** What was said at a place, to be drawn there. */
  saidAt: (at: string) => AssignmentEditOutcome | null;
  number: (value: number) => string;
};

/** What came of the last press, under the place it was pressed in. */
function Said({ edit, at }: { edit: Edit; at: string }) {
  const said = edit.saidAt(at);
  if (!said) return null;
  if (!said.ok) {
    return <div className="notice error" role="alert" data-tasg-refusal={said.code} data-tasg-at={at}>{edit.words.refusals[said.code]}</div>;
  }
  return <div className="notice" role="status" data-tasg-done={said.note} data-tasg-at={at}>{edit.words.notes[said.note]}</div>;
}

/** What a button says: its own words, or that its request is on its way. */
const saying = (edit: Edit, at: string, words: string) => (edit.busy === at ? edit.words.saving : words);

/** A sentence with one gap, and what stands in the gap drawn as its own piece of the page. */
function withPiece(sentence: string, gap: string, piece: ReactNode): ReactNode {
  const at = sentence.indexOf(gap);
  if (at === -1) return <>{sentence} {piece}</>;
  return <>{sentence.slice(0, at)}{piece}{sentence.slice(at + gap.length)}</>;
}

/** A sentence with a moment in it: the moment is on the reader's own clock. */
const withMoment = (sentence: string, iso: string, code: string) => withPiece(sentence, '{date}', <LocalTime iso={iso} locale={code} />);

/** What a `datetime-local` field holds for a moment, on the clock of the device it is drawn on. */
function fieldOf(iso: string | null): string {
  if (!iso) return '';
  const when = new Date(iso);
  if (!Number.isFinite(when.getTime())) return '';
  return new Date(when.getTime() - when.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

/** The moment a `datetime-local` field holds, or `null` when it holds none. */
function momentOf(field: string): string | null {
  if (!field) return null;
  const when = new Date(field);
  return Number.isFinite(when.getTime()) ? when.toISOString() : null;
}

/** What a field holds for a number the database gave: plain digits, which every keyboard can change. */
const typedOf = (value: number | null) => (value === null ? '' : String(value));

/**
 * The form that makes an assignment, or changes a draft. What was typed
 * stays where it is when it is refused. Which version a draft belongs to
 * and who it is for do not change, so a draft being changed shows them and
 * does not offer them.
 */
function DraftForm({
  edit,
  versions,
  classes,
  editing,
  onDone,
}: {
  edit: Edit;
  versions: { id: string; number: number }[];
  classes: AssignmentClass[];
  editing: AssignmentCard | null;
  onDone: () => void;
}) {
  const id = useId();
  const { words } = edit;
  const at = editing ? `edit:${editing.id}` : 'new';
  const [versionId, setVersionId] = useState(versions[0]?.id ?? '');
  const [classId, setClassId] = useState('');
  const [title, setTitle] = useState(editing?.title ?? '');
  const [instructions, setInstructions] = useState(editing?.instructions ?? '');
  const [days, setDays] = useState(typedOf(editing?.days ?? null));
  // A moment is drawn on the clock of the device, which the server does not know: it is put in once the page is in a browser.
  const [dueAt, setDueAt] = useState('');
  const [points, setPoints] = useState(typedOf(editing?.points ?? null));
  const [late, setLate] = useState(editing?.late ?? false);
  const drawn = editing?.dueAt ?? null;
  useEffect(() => { setDueAt(fieldOf(drawn)); }, [drawn]);

  const forClass = editing ? editing.classId !== null : classId !== '';
  const offered = classes.filter((c) => c.versionId === versionId);
  const itsClass = editing ? null : offered.find((c) => c.id === classId) ?? null;

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const fields = {
      title,
      instructions,
      days: forClass ? null : days.trim() === '' ? null : days.trim(),
      dueAt: forClass ? momentOf(dueAt) : null,
      late,
      points: points.trim() === '' ? null : points.trim(),
    };
    const payload = editing
      ? { action: 'edit', assignmentId: editing.id, ...fields }
      : { action: 'make', versionId, classId: classId === '' ? null : classId, ...fields };
    const checked = editing ? checkAssignmentEdit(payload) : checkNewAssignment(payload);
    // A deadline outside its class: said here, with nothing sent. The database says the same when it is asked.
    const inside = dueWithinClass(fields.dueAt, editing ? editing.classStartsAt : itsClass?.startsAt ?? null, editing ? editing.classEndsAt : itsClass?.endsAt ?? null);
    const outcome = await edit.run(at, payload, checked.ok ? (inside ? UNCHECKED : { ok: false, code: 'dueRange' }) : checked);
    if (!outcome?.ok) return;
    if (editing) { onDone(); return; }
    setTitle(''); setInstructions(''); setDays(''); setDueAt(''); setPoints(''); setLate(false);
  }

  if (!editing && versions.length === 0) {
    return (
      <div className="card tasg-card" data-tasg-form="none">
        <h2>{words.form.newTitle}</h2>
        <p className="muted">{words.form.noPublished}</p>
      </div>
    );
  }

  return (
    <form id="tasg-form" className="card tasg-card tasg-form" onSubmit={save} data-tasg-form={editing ? 'edit' : 'new'} noValidate>
      <h2>{editing ? words.form.editTitle : words.form.newTitle}</h2>
      <p className="muted">{words.form.lede}</p>

      {editing ? (
        <ul className="tasg-facts">
          {editing.versionNumber !== null ? <li>{fill(words.version, { number: edit.number(editing.versionNumber) })}</li> : null}
          <li>{editing.classId === null ? words.ownPace : <bdi>{editing.className ?? ''}</bdi>}</li>
        </ul>
      ) : (
        <>
          <label htmlFor={`${id}-version`}>{words.form.version}</label>
          <select id={`${id}-version`} value={versionId} onChange={(event) => { setVersionId(event.target.value); setClassId(''); }}>
            {versions.map((version) => (
              <option key={version.id} value={version.id}>{fill(words.form.versionOption, { number: edit.number(version.number) })}</option>
            ))}
          </select>

          <label htmlFor={`${id}-for`}>{words.form.forWhom}</label>
          <select id={`${id}-for`} value={classId} onChange={(event) => setClassId(event.target.value)}>
            <option value="">{words.form.forAll}</option>
            {offered.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </>
      )}

      {forClass ? (
        <>
          <label htmlFor={`${id}-due`}>{words.form.dueAt}</label>
          <input id={`${id}-due`} type="datetime-local" value={dueAt} onChange={(event) => setDueAt(event.target.value)} aria-describedby={`${id}-due-hint`} />
          <p className="muted" id={`${id}-due-hint`}>{words.form.dueHint} {words.form.clock}</p>
        </>
      ) : (
        <>
          <label htmlFor={`${id}-days`}>{words.form.dueDays}</label>
          <input id={`${id}-days`} className="tasg-number" inputMode="numeric" value={days} onChange={(event) => setDays(event.target.value)} aria-describedby={`${id}-days-hint`} />
          <p className="muted" id={`${id}-days-hint`}>{words.form.dueHint}</p>
        </>
      )}

      <label htmlFor={`${id}-title`}>{words.form.title}</label>
      <input id={`${id}-title`} dir="auto" maxLength={ASSIGNMENT_TITLE_MAX} value={title} onChange={(event) => setTitle(event.target.value)} />

      <label htmlFor={`${id}-instructions`}>{words.form.instructions}</label>
      <textarea id={`${id}-instructions`} dir="auto" rows={4} maxLength={ASSIGNMENT_INSTRUCTIONS_MAX} value={instructions} onChange={(event) => setInstructions(event.target.value)} />

      <label htmlFor={`${id}-points`}>{words.form.points}</label>
      <input id={`${id}-points`} className="tasg-number" inputMode="decimal" value={points} onChange={(event) => setPoints(event.target.value)} aria-describedby={`${id}-points-hint`} />
      <p className="muted" id={`${id}-points-hint`}>{words.form.pointsHint}</p>

      <label className="tasg-tick" htmlFor={`${id}-late`}>
        <input id={`${id}-late`} type="checkbox" checked={late} onChange={(event) => setLate(event.target.checked)} aria-describedby={`${id}-late-hint`} />
        <span>{words.form.late}</span>
      </label>
      <p className="muted" id={`${id}-late-hint`}>{words.form.lateHint}</p>

      <div className="tasg-acts">
        <button type="submit" className="btn" data-tasg-act={editing ? 'edit' : 'make'} disabled={edit.busy !== null}>
          {saying(edit, at, editing ? words.form.save : words.form.create)}
        </button>
        {editing && (
          <button type="button" className="btn secondary" data-tasg-act="stop" disabled={edit.busy !== null} onClick={onDone}>{words.form.stop}</button>
        )}
      </div>
      <Said edit={edit} at={at} />
      <p className="muted">{words.form.filesNote}</p>
    </form>
  );
}

/**
 * Whether marked work may be revised. It sits beside the assignment and not
 * in the draft's form because it is the one thing that can still change
 * after learners begin: the words and the deadline are fixed when an
 * assignment opens, and what happens after a mark is not.
 */
function Rule({ edit, card }: { edit: Edit; card: AssignmentCard }) {
  const id = useId();
  const { words } = edit;
  const at = `rule:${card.id}`;
  const [allowed, setAllowed] = useState(card.revising);
  const [versions, setVersions] = useState(typedOf(card.versions));
  const typed = versions.trim();
  const unchanged = allowed === card.revising && (allowed ? typed === typedOf(card.versions) : card.versions === null);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const payload = { action: 'rule', assignmentId: card.id, allowed, versions: allowed && typed !== '' ? typed : null };
    const checked = checkRevisingRule(payload);
    await edit.run(at, payload, checked.ok ? UNCHECKED : checked);
  }

  return (
    <form className="tasg-set" onSubmit={save} data-tasg-set="rule" noValidate>
      <h4>{words.revising.title}</h4>
      <label className="tasg-tick" htmlFor={`${id}-allow`}>
        <input id={`${id}-allow`} type="checkbox" checked={allowed} onChange={(event) => setAllowed(event.target.checked)} />
        <span>{words.revising.allow}</span>
      </label>
      <label htmlFor={`${id}-count`}>{words.revising.count}</label>
      <div className="tasg-acts">
        <input id={`${id}-count`} className="tasg-number" inputMode="numeric" value={versions} disabled={!allowed} onChange={(event) => setVersions(event.target.value)} aria-describedby={`${id}-count-hint`} />
        <button type="submit" className="btn secondary" data-tasg-act="rule" disabled={edit.busy !== null || unchanged}>{saying(edit, at, words.revising.save)}</button>
      </div>
      <p className="muted" id={`${id}-count-hint`}>{words.revising.countHint} {words.revising.hint}</p>
      <Said edit={edit} at={at} />
    </form>
  );
}

/**
 * What was handed in, as links.
 *
 * Opening one asks again whether this reader may, and then hands over an
 * address that works for a short while. That address can stay in the
 * browser's history, and nothing stops somebody who may read a file from
 * keeping a copy.
 */
function WorkFiles({ edit, files, workId }: { edit: Edit; files: unknown; workId: string }) {
  const { words } = edit;
  const [page, setPage] = useState(() => parseFirstCourseworkFilePage(files));
  const [reading, setReading] = useState(false);
  const [changed, setChanged] = useState(false);
  useEffect(() => { setPage(parseFirstCourseworkFilePage(files)); setChanged(false); }, [files]);
  const list = page?.files ?? null;

  async function more() {
    if (!page?.nextCursor || reading) return;
    setReading(true);
    setChanged(false);
    try {
      const query = new URLSearchParams({ submission: workId, page: '1', after: page.nextCursor });
      const response = await fetch(`/api/assignments?${query}`, { cache: 'no-store' });
      const result = await response.json().catch(() => null) as { ok?: unknown; page?: unknown } | null;
      const next = response.ok && result?.ok === true ? parseCourseworkFilePage(result.page) : null;
      const combined = next && appendCourseworkFilePage(page, next);
      if (combined) setPage(combined);
      else setChanged(true);
    } catch {
      setChanged(true);
    } finally {
      setReading(false);
    }
  }

  /** What one file's line says: its kind, its size, and whether it arrived. */
  const describe = (file: CourseworkFile): string => {
    const kind = describeFileKind(file.mimeType);
    const bytes = Number(file.byteSize);
    const parts = [kind === 'PDF' ? 'PDF' : kind === 'image' ? words.files.kindImage : kind === 'audio' ? words.files.kindAudio : words.files.kindOther];
    if (Number.isFinite(bytes) && bytes > 0) parts.push(formatBytes(words.code as LocaleCode, bytes));
    if (file.status === 'pending') parts.push(words.files.pending);
    else if (file.status === 'quarantined') parts.push(words.files.held);
    else if (file.status !== 'available') parts.push(words.files.unavailable);
    return parts.join(' · ');
  };
  /** Whether anybody has looked at it, beside the file: the teacher marking the work is who sees it first. */
  const review = (file: CourseworkFile): ReactNode => {
    if (file.review === 'clear') return file.reviewedAt ? withMoment(words.files.clearOn, file.reviewedAt, words.code) : words.files.clear;
    if (file.review === 'concern') return file.reviewedAt ? withMoment(words.files.concernOn, file.reviewedAt, words.code) : words.files.concern;
    return words.files.noReview;
  };

  // A list that could not be read is not an empty one.
  if (list === null) return <p className="notice warn" data-tasg-files="unread">{words.files.listUnknown}</p>;
  if (list.length === 0) return null;

  return (
    <div className="tasg-files" data-tasg-files={list.length}>
      <h5>{words.files.title}</h5>
      <p className="notice warn">{words.files.unscanned}</p>
      <ul>
        {list.map((file) => (
          <li key={file.assetId}>
            {file.attachmentId ? (
              <a href={courseworkFileHref(file.assetId)} target="_blank" rel="noreferrer"><bdi>{file.name ?? words.files.unnamed}</bdi></a>
            ) : (
              <bdi>{file.name ?? words.files.unnamed}</bdi>
            )}
            <span className="muted">{describe(file)}</span>
            <span className="muted" data-tasg-review={file.review}>{review(file)}</span>
          </li>
        ))}
      </ul>
      {page?.nextCursor && (
        <>
          <p className="muted">{fill(words.files.showing, { shown: edit.number(page.files.length), total: edit.number(page.attachedCount + page.pendingCount) })}</p>
          <div className="tasg-acts">
            <button type="button" className="btn secondary" data-tasg-act="more-files" disabled={edit.busy !== null || reading} onClick={() => void more()}>{words.files.showMore}</button>
          </div>
        </>
      )}
      {changed && <p className="notice warn" role="alert" data-tasg-files="changed">{words.files.listChanged}</p>}
    </div>
  );
}

/** A score as the page writes it: by itself, or of the points the work is marked out of. */
function scoreOf(edit: Edit, earned: number, points: number | null): string {
  return points === null
    ? fill(edit.words.work.score, { earned: edit.number(earned) })
    : fill(edit.words.work.scoreOf, { earned: edit.number(earned), possible: edit.number(points) });
}

/** One learner's work on one assignment: what was handed in, and the mark it gets or got. */
function Work({ edit, card, work }: { edit: Edit; card: AssignmentCard; work: WorkCard }) {
  const id = useId();
  const { words } = edit;
  const at = `work:${work.id}`;
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');

  async function mark(event: React.FormEvent) {
    event.preventDefault();
    // Work that gets feedback and no score has no field for one, and sends none.
    const payload = { action: 'mark', workId: work.id, score: card.points === null || score.trim() === '' ? null : score.trim(), feedback };
    const checked = checkMark(payload);
    // More than the work is marked out of: said here, with nothing sent. The database says the same when it is asked.
    const over = checked.ok && checked.value.score !== null && card.points !== null && checked.value.score > card.points;
    await edit.run(at, payload, checked.ok ? (over ? { ok: false, code: 'score' } : UNCHECKED) : checked);
  }

  return (
    <div className="tasg-work" data-tasg-work={work.id} data-tasg-work-status={work.status ?? 'unknown'}>
      <ul className="tasg-facts">
        {/* The first letters of the record's own name for it: the page has no name of a person to put here. */}
        <li>{withPiece(words.work.piece, '{code}', <bdi dir="ltr">{work.id.slice(0, 8)}</bdi>)}</li>
        {work.status ? <li>{words.work.statuses[work.status]}</li> : null}
        {work.version > 1 ? <li>{fill(words.work.version, { number: edit.number(work.version) })}</li> : null}
        {work.late ? <li>{words.work.late}</li> : null}
        {work.handedInAt ? <li>{withMoment(words.work.handedIn, work.handedInAt, words.code)}</li> : null}
      </ul>

      {work.earlier === null ? (
        <p className="notice warn" data-tasg-earlier="unread">{words.work.earlierUnread}</p>
      ) : work.earlier.length > 0 ? (
        <div className="tasg-earlier" data-tasg-earlier={work.earlier.length}>
          <h5>{work.earlier.length === 1 ? words.work.earlierOne : words.work.earlierMany}</h5>
          {work.earlier.map((version) => (
            <div key={version.id} className="tasg-earlier-one">
              <ul className="tasg-facts">
                <li>{fill(words.work.version, { number: edit.number(version.version) })}</li>
                {version.score !== null ? <li>{scoreOf(edit, version.score, card.points)}</li> : null}
                {version.markedAt ? <li>{withMoment(words.work.markedOn, version.markedAt, words.code)}</li> : null}
              </ul>
              {version.feedback ? <p className="tasg-text" dir="auto">{version.feedback}</p> : null}
              <RevisionFiles assetIds={version.fileIds} words={words.files.earlier} locale={words.code as LocaleCode} />
            </div>
          ))}
        </div>
      ) : null}

      {work.text ? <div className="tasg-text" dir="auto" data-tasg-text="">{work.text}</div> : null}
      {work.filesAsked ? <WorkFiles edit={edit} files={work.files} workId={work.id} /> : null}

      {work.status === 'graded' ? (
        <div className="notice" data-tasg-mark="">
          {work.score !== null ? <p><strong>{scoreOf(edit, work.score, card.points)}</strong></p> : null}
          {work.feedback ? <p className="tasg-text" dir="auto">{work.feedback}</p> : null}
        </div>
      ) : work.status === 'submitted' ? (
        <form className="tasg-set" onSubmit={mark} data-tasg-set="mark" noValidate>
          {card.points !== null && (
            <>
              <label htmlFor={`${id}-score`}>{fill(words.work.scoreField, { points: edit.number(card.points) })}</label>
              <input id={`${id}-score`} className="tasg-number" inputMode="decimal" value={score} onChange={(event) => setScore(event.target.value)} />
            </>
          )}
          <label htmlFor={`${id}-feedback`}>{words.work.feedback}</label>
          <textarea id={`${id}-feedback`} dir="auto" rows={3} maxLength={ASSIGNMENT_MARK_FEEDBACK_MAX} value={feedback} onChange={(event) => setFeedback(event.target.value)} aria-describedby={`${id}-mark-hint`} />
          <div className="tasg-acts">
            <button type="submit" className="btn" data-tasg-act="mark" disabled={edit.busy !== null}>{saying(edit, at, words.work.mark)}</button>
          </div>
          <p className="muted" id={`${id}-mark-hint`}>{words.work.markHint}</p>
        </form>
      ) : work.status === 'draft' ? (
        <p className="muted" data-tasg-drafting="">{words.work.drafting}</p>
      ) : null}
      <Said edit={edit} at={at} />
    </div>
  );
}

/** One assignment: what it is, what can still be done to it, and the work learners handed in. */
function OneAssignment({ edit, card, enabled, editing, onEdit }: { edit: Edit; card: AssignmentCard; enabled: boolean; editing: boolean; onEdit: (card: AssignmentCard) => void }) {
  const { words } = edit;
  const at = `assignment:${card.id}`;
  /** The move that is being asked about before it is made, because it cannot be undone. */
  const [asking, setAsking] = useState<Exclude<AssignmentMove, 'open'> | null>(null);
  const moves = assignmentMovesFrom(card.status);
  const move = (to: AssignmentMove) => edit.run(at, { action: 'move', assignmentId: card.id, to });

  return (
    <article className="card tasg-card" data-tasg-assignment={card.id} data-tasg-status={card.status ?? 'unknown'}>
      <div className="tasg-row">
        <h3 className="tasg-name"><bdi>{card.title}</bdi></h3>
        {card.status ? <span className={`badge ${card.status === 'open' ? '' : 'neutral'}`}>{words.statuses[card.status]}</span> : null}
      </div>
      <ul className="tasg-facts">
        {card.versionNumber !== null ? <li>{fill(words.version, { number: edit.number(card.versionNumber) })}</li> : null}
        {card.classId === null ? <li>{words.ownPace}</li> : card.className !== null ? <li><bdi>{card.className}</bdi></li> : null}
        <li data-tasg-due="">
          {card.classId !== null
            ? (card.dueAt ? withMoment(words.due, card.dueAt, words.code) : words.noDeadline)
            : (card.days !== null ? fill(words.dueDays, { count: edit.number(card.days) }) : words.noDeadline)}
        </li>
        <li>{card.late ? words.lateTaken : words.lateRefused}</li>
        <li data-tasg-rule="">
          {!card.revising ? words.rule.once : card.versions === null ? words.rule.noLimit : fill(words.rule.limit, { count: edit.number(card.versions) })}
        </li>
      </ul>
      {card.instructions ? <p className="tasg-text" dir="auto">{card.instructions}</p> : null}

      {moves.length > 0 && (
        <div className="tasg-acts">
          {card.status === 'draft' && (
            <button type="button" className="btn secondary" data-tasg-act="ask-edit" disabled={edit.busy !== null || !card.classOpen || editing} onClick={() => onEdit(card)}>
              {words.edit}
            </button>
          )}
          {moves.includes('open') && (
            <button type="button" className="btn" data-tasg-act="open" disabled={edit.busy !== null || !enabled || !card.classOpen} onClick={() => move('open')}>
              {saying(edit, at, words.moves.open)}
            </button>
          )}
          {moves.includes('closed') && (
            <button type="button" className="btn secondary" data-tasg-act="ask-closed" disabled={edit.busy !== null || asking !== null} onClick={() => setAsking('closed')}>
              {words.moves.closed}
            </button>
          )}
          {moves.includes('cancelled') && (
            <button type="button" className="btn secondary" data-tasg-act="ask-cancelled" disabled={edit.busy !== null || asking !== null} onClick={() => setAsking('cancelled')}>
              {words.moves.cancelled}
            </button>
          )}
        </div>
      )}
      {card.status === 'draft' && !card.classOpen ? <p className="muted" data-tasg-shut="">{words.editShut}</p> : null}

      {asking && (
        <div className="notice warn tasg-ask" role="group" data-tasg-asking={asking}>
          <p>{words.sure[asking]}</p>
          <div className="tasg-acts">
            <button
              type="button"
              className="btn"
              data-tasg-act={asking}
              disabled={edit.busy !== null}
              onClick={async () => { const to = asking; setAsking(null); await move(to); }}
            >
              {words.moves[asking]}
            </button>
            <button type="button" className="btn secondary" data-tasg-act="keep" disabled={edit.busy !== null} onClick={() => setAsking(null)}>
              {words.keep}
            </button>
          </div>
        </div>
      )}

      <Said edit={edit} at={at} />
      {/* While a draft's words are in the form, what came of saving them is said there; once they are saved, here. */}
      {editing ? null : <Said edit={edit} at={`edit:${card.id}`} />}

      {assignmentRuleIsSettable(card.status) && <Rule edit={edit} card={card} />}

      <div className="tasg-works" data-tasg-works={card.work === null ? 'unread' : card.work.length}>
        <h4>{words.work.title}</h4>
        {card.work === null ? (
          <p className="notice warn" role="alert">{words.work.unread}</p>
        ) : card.work.length === 0 ? (
          <p className="muted">{words.work.none}</p>
        ) : (
          card.work.map((work) => <Work key={work.id} edit={edit} card={card} work={work} />)
        )}
      </div>
    </article>
  );
}

export function AssignmentManager({
  enabled,
  versions,
  classes,
  assignments,
  words,
}: {
  /** Whether assignments are switched on. Off, none is made or opened; the rest still works. */
  enabled: boolean;
  /** The published versions an assignment can be made for, newest first. */
  versions: { id: string; number: number }[];
  /** The open classes an assignment can be made for. None when dated classes are switched off. */
  classes: AssignmentClass[];
  assignments: AssignmentCard[];
  words: AssignmentEditWords;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [said, setSaid] = useState<{ at: string; outcome: AssignmentEditOutcome } | null>(null);
  /** The draft whose words are in the form, or `null` while the form makes a new one. */
  const [editingId, setEditingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  // From the press until its answer nothing here takes a second one. `busy`
  // greys the buttons out, but only once the page has drawn again.
  const inFlight = useRef(false);

  async function run(at: string, payload: Record<string, unknown>, checked: Checked = UNCHECKED): Promise<AssignmentEditOutcome | null> {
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

  // Only a draft can be changed: one that was opened or cancelled since is no longer in the form.
  const editing = assignments.find((card) => card.id === editingId && card.status === 'draft') ?? null;

  function startEditing(card: AssignmentCard) {
    setEditingId(card.id);
    setSaid(null);
    // A stylesheet cannot stop a scroll a script asked for, so the reading
    // setting and the device are asked here. The form is drawn first.
    requestAnimationFrame(() => {
      document.getElementById('tasg-form')?.scrollIntoView({ behavior: wantsLessMotion() ? 'auto' : 'smooth', block: 'start' });
    });
  }

  return (
    <div className="tasg" data-tasg="assignments" data-tasg-enabled={enabled ? 'on' : 'off'}>
      {!enabled && <div className="notice warn" data-tasg-off="">{words.off}</div>}
      {(enabled || editing) && (
        <DraftForm key={editing?.id ?? 'new'} edit={edit} versions={versions} classes={classes} editing={editing} onDone={() => setEditingId(null)} />
      )}
      {assignments.length === 0 ? (
        <p className="empty" data-tasg-empty="">{words.none}</p>
      ) : (
        assignments.map((card) => <OneAssignment key={card.id} edit={edit} card={card} enabled={enabled} editing={editing?.id === card.id} onEdit={startEditing} />)
      )}
    </div>
  );
}
