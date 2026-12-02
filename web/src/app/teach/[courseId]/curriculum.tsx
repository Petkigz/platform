'use client';

import { useId, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { fill, formatNumber } from '@/lib/i18n/format';
import type { LocaleCode } from '@/lib/i18n/locales';
import type { AuthoredLesson, AuthoredSection, AuthoredVersion } from '@/lib/authoring';
import type { LessonSource } from '@/lib/provenance';
import { compatibleLibraryAssets, parseAttachableMediaAssets, type LibraryMediaAsset } from '@/lib/media';
import {
  CONTENT_KINDS,
  MEDIA_CONTENT_KINDS,
  NAME_MAX,
  SOURCE_FIELD_MAX,
  SOURCE_KINDS,
  SOURCE_NOTES_MAX,
  SOURCE_PLACE_MAX,
  SOURCE_TITLE_MAX,
  TITLE_MAX,
  TRANSCRIPT_MAX,
  checkContent,
  checkEditContent,
  checkLibraryContent,
  checkLesson,
  checkRemoveContent,
  checkRemoveLesson,
  checkRemoveSection,
  checkRenameLesson,
  checkRenameSection,
  checkSection,
  checkSource,
  checkTranscript,
  curriculumOutcomeOf,
  isVersionStatus,
  type ContentAccess,
  type ContentKind,
  type CurriculumFailure,
  type CurriculumOutcome,
  type CurriculumWords,
  type Movable,
  type SourceKind,
} from '@/lib/curriculum-edit';

/**
 * The curriculum of one version: its sections, the lessons in them, what a
 * lesson holds, a lesson's transcript and its sources, and the buttons that
 * move the version.
 *
 * The rule that shapes it is D5: a version that is no longer a draft is
 * frozen. So such a version is drawn to be read, with a sentence that says
 * why, and not with controls greyed out: a greyed button invites a search
 * for what un-greys it, and here there is nothing.
 *
 * It carries no sentence of its own: the page hands it `words` in the
 * reader's language, and what was done and what was refused are said by
 * name, under the place where the button was pressed. Until 2026-11-30 it
 * was English for every reader and printed the route's sentence, or the
 * database's; it threw inside the handler when a reply could not be read;
 * it took a second press while the first was on its way; a lesson's row did
 * not wrap on a phone; and it had a "Withdraw" button for a version in
 * review that the database has always refused, and no button for the one
 * move the database does allow a teacher after a rejection, back to draft.
 */

/**
 * One request to `/api/teach/curriculum`, and what came of it as a name. A
 * reply nobody can read, and a request that never came back, are `unsure`:
 * it may have been saved, and saying "it failed" would be a guess.
 */
async function send(payload: Record<string, unknown>): Promise<CurriculumOutcome> {
  try {
    const response = await fetch('/api/teach/curriculum', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return curriculumOutcomeOf(response.status, await response.json().catch(() => null));
  } catch {
    return { ok: false, code: 'unsure' };
  }
}

type Checked = { ok: true } | CurriculumFailure;
const UNCHECKED: Checked = { ok: true };

/** What every part of the curriculum is handed: one request at a time for all of it, and what came of the last. */
type Edit = {
  words: CurriculumWords;
  /** Where a request is on its way from, or `null`. Everything that sends is greyed out meanwhile. */
  busy: string | null;
  /** Sends one request from a place, or says the refusal a check already found. `null`: another was on its way. */
  run: (at: string, payload: Record<string, unknown>, checked?: Checked) => Promise<CurriculumOutcome | null>;
  /** What was said at a place, to be drawn there. */
  saidAt: (at: string) => CurriculumOutcome | null;
  number: (value: number) => string;
};

/** What came of the last press, under the place it was pressed in. */
function Said({ edit, at }: { edit: Edit; at: string }) {
  const said = edit.saidAt(at);
  if (!said) return null;
  if (!said.ok) {
    return <div className="notice error" role="alert" data-tcur-refusal={said.code} data-tcur-at={at}>{edit.words.refusals[said.code]}</div>;
  }
  const sentence = said.note === 'newDraft'
    ? fill(edit.words.notes.newDraft, { number: edit.number(said.number) })
    : edit.words.notes[said.note];
  return <div className="notice" role="status" data-tcur-done={said.note} data-tcur-at={at}>{sentence}</div>;
}

/**
 * An arrow, drawn and not typed: a button whose only content is a character
 * is an empty button in a font that has no such character, and this one has
 * no border to be found by.
 */
function Arrow({ up }: { up: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={up ? 'M8 13V3M3.5 7.5 8 3l4.5 4.5' : 'M8 3v10M3.5 8.5 8 13l4.5-4.5'} />
    </svg>
  );
}

/** Up and down, for a section, a lesson or a content. The arrows point the same way in every language. */
function Arrows({ edit, at, what, id, title, first, last }: {
  edit: Edit; at: string; what: Movable; id: string; title: string; first: boolean; last: boolean;
}) {
  const move = (direction: 'up' | 'down') => edit.run(at, { action: 'move', what, id, direction });
  return (
    <span className="tcur-arrows">
      <button
        type="button"
        className="btn secondary"
        aria-label={fill(edit.words.moveUp, { title })}
        data-tcur-act="up"
        disabled={edit.busy !== null || first}
        onClick={() => move('up')}
      ><Arrow up /></button>
      <button
        type="button"
        className="btn secondary"
        aria-label={fill(edit.words.moveDown, { title })}
        data-tcur-act="down"
        disabled={edit.busy !== null || last}
        onClick={() => move('down')}
      ><Arrow up={false} /></button>
    </span>
  );
}

/** What a button says: its own words, or that its request is on its way. */
const saying = (edit: Edit, at: string, words: string) => (edit.busy === at ? edit.words.saving : words);

/** Edit one existing section or lesson title through its guarded draft writer. */
function RenameControl({ edit, at, what, id, initial }: {
  edit: Edit; at: string; what: 'section' | 'lesson'; id: string; initial: string;
}) {
  const fieldId = useId();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(initial);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (what === 'section') {
      const payload = { action: 'editSection', sectionId: id, title };
      const outcome = await edit.run(at, payload, checkRenameSection(payload));
      if (outcome?.ok) { setTitle(title.trim()); setOpen(false); }
    } else {
      const payload = { action: 'editLesson', lessonId: id, title };
      const outcome = await edit.run(at, payload, checkRenameLesson(payload));
      if (outcome?.ok) { setTitle(title.trim()); setOpen(false); }
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        className="btn ghost"
        aria-label={`${edit.words.edit}: ${initial}`}
        data-tcur-act={`edit-${what}`}
        disabled={edit.busy !== null}
        onClick={() => { setTitle(initial); setOpen(true); }}
      >{edit.words.edit}</button>
    );
  }

  return (
    <form onSubmit={save} className="tcur-form tcur-inline-edit" data-tcur-form={`edit-${what}`}>
      <label htmlFor={fieldId}>{edit.words.edit} · <bdi>{initial}</bdi></label>
      <input id={fieldId} aria-label={`${edit.words.edit}: ${initial}`} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={TITLE_MAX} dir="auto" />
      <div className="tcur-acts">
        <button type="submit" className="btn secondary" disabled={edit.busy !== null}>{saying(edit, at, edit.words.save)}</button>
        <button type="button" className="btn ghost" disabled={edit.busy !== null} onClick={() => setOpen(false)}>{edit.words.cancel}</button>
      </div>
    </form>
  );
}

type RemovalKind = 'section' | 'lesson' | 'content';

/** Ask for confirmation, then let the database refuse anything with dependants. */
function RemoveControl({ edit, at, what, id, label }: {
  edit: Edit; at: string; what: RemovalKind; id: string; label: string;
}) {
  const [confirm, setConfirm] = useState(false);

  async function remove() {
    if (what === 'section') {
      const payload = { action: 'removeSection', sectionId: id };
      const outcome = await edit.run(at, payload, checkRemoveSection(payload));
      if (outcome?.ok) setConfirm(false);
    } else if (what === 'lesson') {
      const payload = { action: 'removeLesson', lessonId: id };
      const outcome = await edit.run(at, payload, checkRemoveLesson(payload));
      if (outcome?.ok) setConfirm(false);
    } else {
      const payload = { action: 'removeContent', resourceId: id };
      const outcome = await edit.run(at, payload, checkRemoveContent(payload));
      if (outcome?.ok) setConfirm(false);
    }
  }

  if (!confirm) {
    return (
      <button
        type="button"
        className="btn ghost"
        aria-label={`${edit.words.sources.remove}: ${label}`}
        data-tcur-act={`remove-${what}`}
        disabled={edit.busy !== null}
        onClick={() => setConfirm(true)}
      >{edit.words.sources.remove}</button>
    );
  }

  return (
    <span className="tcur-remove-confirm" role="group" aria-label={edit.words.sources.sure}>
      <span>{edit.words.sources.sure}</span>
      <button type="button" className="btn secondary" data-tcur-confirm={`remove-${what}`} disabled={edit.busy !== null} onClick={() => void remove()}>
        {saying(edit, at, edit.words.sources.remove)}
      </button>
      <button type="button" className="btn ghost" disabled={edit.busy !== null} onClick={() => setConfirm(false)}>{edit.words.cancel}</button>
    </span>
  );
}

/** Edit only a resource's learner-visible name and external URL; library identity, kind and access stay fixed. */
function ResourceEditor({ edit, resource, at }: {
  edit: Edit; resource: AuthoredLesson['resources'][number]; at: string;
}) {
  const id = useId();
  const w = edit.words.content;
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(resource.resourceName);
  const [link, setLink] = useState(resource.externalUrl ?? '');
  const libraryAsset = resource.mediaAssetId !== null;

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const payload = { action: 'editContent', resourceId: resource.id, name, link: libraryAsset ? null : link };
    const outcome = await edit.run(at, payload, checkEditContent(payload));
    if (outcome?.ok) {
      setName(name.trim());
      setLink(link.trim());
      setOpen(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        className="btn ghost"
        aria-label={`${edit.words.edit}: ${resource.resourceName}`}
        data-tcur-act="edit-content"
        disabled={edit.busy !== null}
        onClick={() => { setName(resource.resourceName); setLink(resource.externalUrl ?? ''); setOpen(true); }}
      >{edit.words.edit}</button>
    );
  }

  return (
    <form onSubmit={save} className="tcur-form tcur-inline-edit" data-tcur-form="edit-content">
      <label htmlFor={`${id}-name`}>{w.name}</label>
      <input id={`${id}-name`} value={name} onChange={(event) => setName(event.target.value)} maxLength={NAME_MAX} dir="auto" />
      {!libraryAsset && (
        <>
          <label htmlFor={`${id}-link`}>{w.link}</label>
          <input id={`${id}-link`} value={link} onChange={(event) => setLink(event.target.value)} inputMode="url" dir="ltr" placeholder="https://" aria-describedby={`${id}-hint`} />
          <p className="muted" id={`${id}-hint`}>{w.linkHint}</p>
        </>
      )}
      <div className="tcur-acts">
        <button type="submit" className="btn secondary" disabled={edit.busy !== null}>{saying(edit, at, edit.words.save)}</button>
        <button type="button" className="btn ghost" disabled={edit.busy !== null} onClick={() => setOpen(false)}>{edit.words.cancel}</button>
      </div>
    </form>
  );
}

/** A lesson's transcript: read on a version that is frozen, written on a draft. */
function Transcript({ edit, lesson, initial, editable }: { edit: Edit; lesson: AuthoredLesson; initial: string; editable: boolean }) {
  const id = useId();
  const at = `transcript:${lesson.id}`;
  const [typed, setTyped] = useState(initial);
  const w = edit.words.transcript;
  if (!editable && !initial) return null;

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const payload = { action: 'transcript', lessonId: lesson.id, text: typed };
    await edit.run(at, payload, checkTranscript(payload));
  }

  return (
    <details className="tcur-fold" data-tcur-transcript={initial ? 'written' : 'none'}>
      <summary>{initial ? w.open : w.add}</summary>
      {editable ? (
        <form onSubmit={save} className="tcur-form">
          <p className="muted" id={`${id}-hint`}>{w.hint}</p>
          <textarea
            aria-label={w.open}
            aria-describedby={`${id}-hint`}
            value={typed}
            // The limit is the database's and counts characters; a browser's counts something
            // shorter for some scripts, so this stops only what would be refused anyway.
            maxLength={TRANSCRIPT_MAX}
            rows={8}
            dir="auto"
            onChange={(event) => setTyped(event.target.value)}
          />
          <div className="tcur-acts">
            <button className="btn secondary" type="submit" data-tcur-act="transcript" disabled={edit.busy !== null || typed === initial}>
              {saying(edit, at, w.save)}
            </button>
          </div>
          <Said edit={edit} at={at} />
        </form>
      ) : (
        <p className="tcur-written" dir="auto">{initial}</p>
      )}
    </details>
  );
}

/** A lesson's sources: listed on every version, added and removed on a draft. */
function Sources({ edit, versionId, lesson, sources, editable }: {
  edit: Edit; versionId: string; lesson: AuthoredLesson; sources: LessonSource[]; editable: boolean;
}) {
  const id = useId();
  const at = `sources:${lesson.id}`;
  const w = edit.words.sources;
  const [kind, setKind] = useState<SourceKind>('quran');
  const [fields, setFields] = useState({ title: '', author: '', edition: '', place: '', used: '', link: '', notes: '' });
  const [asking, setAsking] = useState<string | null>(null);
  if (!editable && sources.length === 0) return null;

  const set = (name: keyof typeof fields) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFields((before) => ({ ...before, [name]: event.target.value }));

  async function add(event: React.FormEvent) {
    event.preventDefault();
    const payload = { action: 'source', versionId, lessonId: lesson.id, kind, ...fields };
    const outcome = await edit.run(at, payload, checkSource(payload));
    if (outcome?.ok) {
      setFields({ title: '', author: '', edition: '', place: '', used: '', link: '', notes: '' });
      setKind('quran');
    }
  }

  async function remove(sourceId: string) {
    const outcome = await edit.run(at, { action: 'unsource', sourceId });
    if (outcome) setAsking(null);
  }

  return (
    <details className="tcur-fold" data-tcur-sources={sources.length}>
      <summary>{fill(w.count, { count: edit.number(sources.length) })}</summary>
      {sources.length > 0 && (
        <ul className="tcur-sources">
          {sources.map((source) => (
            <li key={source.id} data-tcur-source={source.id}>
              <span className="tcur-name">
                {Object.hasOwn(w.kinds, source.sourceType) ? <span className="badge neutral">{w.kinds[source.sourceType]}</span> : null}{' '}
                <strong><bdi>{source.title}</bdi></strong>
                {source.referenceLocator ? <> · <bdi>{source.referenceLocator}</bdi></> : null}
              </span>
              {editable && (asking === source.id ? (
                <span className="tcur-acts" data-tcur-asking>
                  <span>{w.sure}</span>
                  <button type="button" className="btn secondary" data-tcur-act="unsource" disabled={edit.busy !== null} onClick={() => remove(source.id)}>
                    {saying(edit, at, w.remove)}
                  </button>
                  <button type="button" className="btn ghost" disabled={edit.busy !== null} onClick={() => setAsking(null)}>{edit.words.cancel}</button>
                </span>
              ) : (
                <button type="button" className="btn ghost" data-tcur-act="ask-unsource" disabled={edit.busy !== null} onClick={() => setAsking(source.id)}>
                  {w.remove}
                </button>
              ))}
            </li>
          ))}
        </ul>
      )}
      {editable && (
        <form onSubmit={add} className="tcur-form">
          <p className="muted">{w.lede}</p>
          <label htmlFor={`${id}-kind`}>{w.kind}</label>
          <select id={`${id}-kind`} value={kind} onChange={(event) => setKind(event.target.value as SourceKind)}>
            {SOURCE_KINDS.map((name) => <option key={name} value={name}>{w.kinds[name]}</option>)}
          </select>
          <label htmlFor={`${id}-title`}>{w.name}</label>
          <input id={`${id}-title`} name="title" value={fields.title} onChange={set('title')} maxLength={SOURCE_TITLE_MAX} dir="auto" />
          <label htmlFor={`${id}-author`}>{w.author}</label>
          <input id={`${id}-author`} name="author" value={fields.author} onChange={set('author')} maxLength={SOURCE_FIELD_MAX} dir="auto" />
          <label htmlFor={`${id}-edition`}>{w.edition}</label>
          <input id={`${id}-edition`} name="edition" value={fields.edition} onChange={set('edition')} maxLength={SOURCE_FIELD_MAX} dir="auto" />
          <label htmlFor={`${id}-place`}>{w.place}</label>
          <input id={`${id}-place`} name="place" value={fields.place} onChange={set('place')} maxLength={SOURCE_PLACE_MAX} dir="auto" />
          <label htmlFor={`${id}-used`}>{w.used}</label>
          <input id={`${id}-used`} name="used" value={fields.used} onChange={set('used')} maxLength={SOURCE_FIELD_MAX} dir="auto" />
          <label htmlFor={`${id}-link`}>{w.link}</label>
          {/* Not `type="url"`: a browser's own refusal of an address is in the browser's language and words. */}
          <input id={`${id}-link`} name="link" value={fields.link} onChange={set('link')} inputMode="url" dir="ltr" placeholder="https://" />
          <label htmlFor={`${id}-notes`}>{w.notes}</label>
          <textarea id={`${id}-notes`} name="notes" value={fields.notes} onChange={set('notes')} maxLength={SOURCE_NOTES_MAX} rows={2} dir="auto" />
          <div className="tcur-acts">
            <button className="btn secondary" type="submit" data-tcur-act="source" disabled={edit.busy !== null}>
              {saying(edit, at, w.add)}
            </button>
          </div>
        </form>
      )}
      <Said edit={edit} at={at} />
    </details>
  );
}

/** A lesson's content: an existing library file or the existing external-link path. */
function ContentForm({ edit, lesson, at }: { edit: Edit; lesson: AuthoredLesson; at: string }) {
  const id = useId();
  const w = edit.words.content;
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<'external' | 'library'>('external');
  const [kind, setKind] = useState<ContentKind>('video');
  const [name, setName] = useState('');
  const [link, setLink] = useState('');
  const [access, setAccess] = useState<ContentAccess>('enrolled');
  const [assetId, setAssetId] = useState('');
  const [libraryAssets, setLibraryAssets] = useState<LibraryMediaAsset[] | null>(null);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryFailed, setLibraryFailed] = useState(false);
  const libraryRequest = useRef(false);

  const mediaOptions = kind === 'video' || kind === 'audio'
    ? compatibleLibraryAssets(libraryAssets ?? [], kind)
    : [];

  async function readLibrary(retry = false) {
    if (libraryRequest.current || (!retry && libraryAssets !== null)) return;
    libraryRequest.current = true;
    setLibraryLoading(true);
    setLibraryFailed(false);
    try {
      const response = await fetch('/api/teach/curriculum', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'mediaLibrary' }),
      });
      const raw: unknown = await response.json().catch(() => null);
      if (response.ok && raw && typeof raw === 'object' && !Array.isArray(raw)) {
        const reply = raw as { ok?: unknown; assets?: unknown };
        if (reply.ok === true && Array.isArray(reply.assets)) {
          setLibraryAssets(parseAttachableMediaAssets(reply.assets));
          return;
        }
      }
      setLibraryFailed(true);
    } catch {
      setLibraryFailed(true);
    } finally {
      libraryRequest.current = false;
      setLibraryLoading(false);
    }
  }

  function chooseSource(value: 'external' | 'library') {
    setSource(value);
    setAssetId('');
    if (value === 'library') {
      if (kind !== 'video' && kind !== 'audio') setKind('video');
      void readLibrary();
    }
  }

  if (!open) {
    return (
      <button type="button" className="btn ghost tcur-open" data-tcur-act="open-content" onClick={() => setOpen(true)}>{w.add}</button>
    );
  }

  async function add(event: React.FormEvent) {
    event.preventDefault();
    // Only a lesson anybody may open can hold something anybody may open.
    const who = lesson.isPreview ? access : 'enrolled';
    if (source === 'library') {
      const payload = { action: 'mediaContent', lessonId: lesson.id, assetId, kind, name, access: who };
      const outcome = await edit.run(at, payload, checkLibraryContent(payload));
      if (outcome?.ok) {
        setName('');
        setAssetId('');
        setAccess('enrolled');
        setOpen(false);
      }
      return;
    }

    const payload = { action: 'content', lessonId: lesson.id, kind, name, link, access: who };
    const outcome = await edit.run(at, payload, checkContent(payload));
    if (outcome?.ok) {
      setName('');
      setLink('');
      setAccess('enrolled');
      setOpen(false);
    }
  }

  return (
    <form onSubmit={add} className="tcur-form" data-tcur-form="content">
      <label htmlFor={`${id}-source`}>{w.source}</label>
      <select
        id={`${id}-source`}
        name="source"
        value={source}
        onChange={(event) => chooseSource(event.target.value as 'external' | 'library')}
      >
        <option value="external">{w.external}</option>
        <option value="library">{w.library}</option>
      </select>
      <label htmlFor={`${id}-kind`}>{w.kind}</label>
      <select
        id={`${id}-kind`}
        name="kind"
        value={kind}
        onChange={(event) => {
          setKind(event.target.value as ContentKind);
          if (source === 'library') setAssetId('');
        }}
      >
        {(source === 'library' ? MEDIA_CONTENT_KINDS : CONTENT_KINDS).map((value) => (
          <option key={value} value={value}>{edit.words.kinds[value]}</option>
        ))}
      </select>
      {source === 'library' ? (
        <>
          <label htmlFor={`${id}-media`}>{w.mediaFile}</label>
          {!libraryLoading && !libraryFailed && libraryAssets !== null && mediaOptions.length > 0 ? (
            <select
              id={`${id}-media`}
              name="mediaFile"
              value={assetId}
              onChange={(event) => {
                const selected = mediaOptions.find((asset) => asset.id === event.target.value);
                setAssetId(event.target.value);
                if (selected) setName(selected.displayName);
              }}
            >
              <option value="">{w.mediaFile}</option>
              {mediaOptions.map((asset) => (
                <option key={asset.id} value={asset.id}>{asset.displayName} · {asset.mimeType}</option>
              ))}
            </select>
          ) : null}
          {libraryLoading && <p className="muted" role="status">{w.libraryLoading}</p>}
          {!libraryLoading && libraryFailed && (
            <div role="alert" className="tcur-library-error">
              <span>{w.libraryUnread}</span>{' '}
              <button type="button" className="btn ghost" data-tcur-act="retry-library" onClick={() => void readLibrary(true)}>{w.libraryRetry}</button>
            </div>
          )}
          {!libraryLoading && !libraryFailed && libraryAssets !== null && mediaOptions.length === 0 && (
            <p className="muted" role="status">{w.noMedia}</p>
          )}
        </>
      ) : (
        <>
          <label htmlFor={`${id}-link`}>{w.link}</label>
          <input
            id={`${id}-link`}
            name="link"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            inputMode="url"
            dir="ltr"
            placeholder="https://"
            aria-describedby={`${id}-hint`}
          />
          <p className="muted" id={`${id}-hint`}>{w.linkHint}</p>
        </>
      )}
      <label htmlFor={`${id}-name`}>{w.name}</label>
      <input id={`${id}-name`} name="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={NAME_MAX} dir="auto" />
      {lesson.isPreview && (
        <>
          <label htmlFor={`${id}-who`}>{w.who}</label>
          <select id={`${id}-who`} name="who" value={access} onChange={(event) => setAccess(event.target.value as ContentAccess)}>
            <option value="enrolled">{w.enrolled}</option>
            <option value="public_preview">{w.everyone}</option>
          </select>
        </>
      )}
      <div className="tcur-acts">
        <button
          type="submit"
          className="btn secondary"
          data-tcur-act={source === 'library' ? 'mediaContent' : 'content'}
          disabled={edit.busy !== null || (source === 'library' && (libraryLoading || !assetId))}
        >{saying(edit, at, w.add)}</button>
        <button type="button" className="btn ghost" disabled={edit.busy !== null} onClick={() => setOpen(false)}>{edit.words.cancel}</button>
      </div>
    </form>
  );
}

function LessonRow({ edit, courseId, versionId, lesson, index, count, editable, previewsEnabled, sources, transcript, sectionAt }: {
  edit: Edit;
  courseId: string;
  versionId: string;
  lesson: AuthoredLesson;
  sectionAt: string;
  index: number;
  count: number;
  editable: boolean;
  previewsEnabled: boolean;
  sources: LessonSource[];
  transcript: string;
}) {
  const id = useId();
  const at = `lesson:${lesson.id}`;
  const w = edit.words;
  return (
    <li data-tcur-lesson={lesson.id}>
      <div className="tcur-row">
        <span className="tcur-name" id={`${id}-title`}>
          <span className="tcur-no">{edit.number(lesson.position)}.</span> <bdi>{lesson.title}</bdi>
        </span>
        {editable && <>
          <RenameControl edit={edit} at={at} what="lesson" id={lesson.id} initial={lesson.title} />
          <RemoveControl edit={edit} at={sectionAt} what="lesson" id={lesson.id} label={lesson.title} />
          <Arrows edit={edit} at={at} what="lesson" id={lesson.id} title={lesson.title} first={index === 0} last={index === count - 1} />
        </>}
      </div>
      <div className="tcur-row tcur-facts">
        {editable ? (
          <label className="tcur-tick">
            <input
              type="checkbox"
              checked={lesson.isPreview}
              disabled={edit.busy !== null}
              aria-describedby={`${id}-title`}
              data-tcur-act="preview"
              onChange={(event) => edit.run(at, { action: 'preview', lessonId: lesson.id, isPreview: event.target.checked })}
            />
            <span>{w.freePreview}</span>
          </label>
        ) : lesson.isPreview && previewsEnabled ? (
          <span className="badge" data-tcur-preview>{w.freePreview}</span>
        ) : null}
        {lesson.resources.length > 0
          ? <span className="badge neutral" data-tcur-contents={lesson.resources.length}>{fill(w.contents, { count: edit.number(lesson.resources.length) })}</span>
          : editable ? <span className="badge neutral tcur-warn" data-tcur-contents="0">{w.noContent}</span> : null}
        {/* On a draft and on a frozen version alike: "what does a learner see" is a
            question the editor cannot answer, and publishing to find out is not an option. */}
        <Link href={`/teach/${courseId}/preview/${lesson.id}`} className="tcur-see" aria-describedby={`${id}-title`}>{w.see}</Link>
      </div>

      {lesson.resources.length > 0 && (
        <ul className="tcur-contents">
          {lesson.resources.map((resource, resourceIndex) => (
            <li key={resource.id} className="tcur-row" data-tcur-content={resource.id}>
              <span className="tcur-name">
                {Object.hasOwn(w.kinds, resource.resourceType) ? <>{w.kinds[resource.resourceType]} · </> : null}
                <bdi>{resource.resourceName}</bdi>
                {resource.access === 'public_preview' && <> <span className="badge">{w.openToAll}</span></>}
              </span>
              {editable && <>
                <ResourceEditor edit={edit} resource={resource} at={at} />
                <RemoveControl edit={edit} at={at} what="content" id={resource.id} label={resource.resourceName} />
              </>}
              {editable && (
                <Arrows
                  edit={edit}
                  at={at}
                  what="content"
                  id={resource.id}
                  title={resource.resourceName}
                  first={resourceIndex === 0}
                  last={resourceIndex === lesson.resources.length - 1}
                />
              )}
            </li>
          ))}
        </ul>
      )}

      {editable && <ContentForm edit={edit} lesson={lesson} at={at} />}
      <Said edit={edit} at={at} />
      <Transcript edit={edit} lesson={lesson} initial={transcript} editable={editable} />
      <Sources edit={edit} versionId={versionId} lesson={lesson} sources={sources} editable={editable} />
    </li>
  );
}

function SectionCard({ edit, courseId, versionId, section, index, count, editable, previewsEnabled, sourcesByLesson, transcriptsByLesson }: {
  edit: Edit;
  courseId: string;
  versionId: string;
  section: AuthoredSection;
  index: number;
  count: number;
  editable: boolean;
  previewsEnabled: boolean;
  sourcesByLesson: Record<string, LessonSource[]>;
  transcriptsByLesson: Record<string, string>;
}) {
  const id = useId();
  const at = `section:${section.id}`;
  const w = edit.words;
  const [title, setTitle] = useState('');
  const [isPreview, setIsPreview] = useState(false);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    const payload = { action: 'lesson', sectionId: section.id, title, isPreview };
    const outcome = await edit.run(at, payload, checkLesson(payload));
    if (outcome?.ok) {
      setTitle('');
      setIsPreview(false);
    }
  }

  return (
    <div className="card tcur-section" data-tcur-section={section.id}>
      <div className="tcur-row">
        <h3 className="tcur-name">
          <span className="tcur-no">{edit.number(section.position)}.</span> <bdi>{section.title}</bdi>
        </h3>
        {editable && <>
          <RenameControl edit={edit} at={at} what="section" id={section.id} initial={section.title} />
          <RemoveControl edit={edit} at="foot" what="section" id={section.id} label={section.title} />
          <Arrows edit={edit} at={at} what="section" id={section.id} title={section.title} first={index === 0} last={index === count - 1} />
        </>}
      </div>

      {section.lessons.length === 0 ? (
        <p className="empty">{w.noLessons}</p>
      ) : (
        <ul className="tcur-lessons">
          {section.lessons.map((lesson, lessonIndex) => (
            <LessonRow
              key={lesson.id}
              edit={edit}
              courseId={courseId}
              versionId={versionId}
              lesson={lesson}
              sectionAt={at}
              index={lessonIndex}
              count={section.lessons.length}
              editable={editable}
              previewsEnabled={previewsEnabled}
              sources={sourcesByLesson[lesson.id] ?? []}
              transcript={transcriptsByLesson[lesson.id] ?? ''}
            />
          ))}
        </ul>
      )}

      {editable && (
        <form onSubmit={add} className="tcur-form tcur-add" data-tcur-form="lesson">
          <label htmlFor={`${id}-title`}>{w.lesson.field}</label>
          <input id={`${id}-title`} name="title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={TITLE_MAX} dir="auto" />
          <label className="tcur-tick">
            <input type="checkbox" checked={isPreview} onChange={(event) => setIsPreview(event.target.checked)} />
            <span>{w.freePreview}</span>
          </label>
          <div className="tcur-acts">
            <button type="submit" className="btn secondary" data-tcur-act="lesson" disabled={edit.busy !== null}>{saying(edit, at, w.lesson.add)}</button>
          </div>
        </form>
      )}
      <Said edit={edit} at={at} />
    </div>
  );
}

export function Curriculum({
  courseId,
  version,
  sourcesByLesson,
  transcriptsByLesson,
  previewsEnabled,
  copyFromVersionId,
  words,
}: {
  courseId: string;
  version: AuthoredVersion;
  sourcesByLesson: Record<string, LessonSource[]>;
  transcriptsByLesson: Record<string, string>;
  previewsEnabled: boolean;
  /** The published version a new draft is copied from, when the course has no draft. */
  copyFromVersionId: string | null;
  words: CurriculumWords;
}) {
  const id = useId();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [said, setSaid] = useState<{ at: string; outcome: CurriculumOutcome } | null>(null);
  const [sectionTitle, setSectionTitle] = useState('');
  const [, startTransition] = useTransition();
  // From the press until its answer nothing here takes a second one. `busy`
  // greys the buttons out, but only once the page has drawn again.
  const inFlight = useRef(false);

  async function run(at: string, payload: Record<string, unknown>, checked: Checked = UNCHECKED): Promise<CurriculumOutcome | null> {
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

  // A state this page has no word for is not a draft: nothing is offered, and nothing is said about why.
  const status = isVersionStatus(version.status) ? version.status : null;
  const editable = status === 'draft';
  const hasLesson = version.sections.some((section) => section.lessons.length > 0);

  async function addSection(event: React.FormEvent) {
    event.preventDefault();
    const payload = { action: 'section', versionId: version.id, title: sectionTitle };
    const outcome = await run('foot', payload, checkSection(payload));
    if (outcome?.ok) setSectionTitle('');
  }

  return (
    <section className="tcrs-section tcur" data-tcur="builder" data-tcur-status={status ?? 'unknown'}>
      <h2>{words.title}</h2>
      <div className="tcur-head">
        <p className="tcur-version">
          <strong>{fill(words.version, { number: edit.number(version.versionNumber) })}</strong>{' '}
          {status ? <span className="badge neutral">{words.statuses[status]}</span> : null}
        </p>
        <div className="tcur-acts">
          {copyFromVersionId && (
            <button
              type="button"
              className="btn secondary"
              data-tcur-act="newDraft"
              aria-describedby={`${id}-new`}
              disabled={busy !== null}
              onClick={() => run('head', { action: 'newDraft', versionId: copyFromVersionId })}
            >
              {saying(edit, 'head', words.newDraft)}
            </button>
          )}
          {status === 'draft' && (
            <button
              type="button"
              className="btn"
              data-tcur-act="submit"
              aria-describedby={hasLesson ? undefined : `${id}-empty`}
              disabled={busy !== null || !hasLesson}
              onClick={() => run('head', { action: 'submit', versionId: version.id })}
            >
              {saying(edit, 'head', words.submit)}
            </button>
          )}
          {status === 'rejected' && (
            <button
              type="button"
              className="btn"
              data-tcur-act="reopen"
              disabled={busy !== null}
              onClick={() => run('head', { action: 'reopen', versionId: version.id })}
            >
              {saying(edit, 'head', words.reopen)}
            </button>
          )}
        </div>
      </div>
      {copyFromVersionId && <p className="muted tcur-note" id={`${id}-new`}>{words.newDraftNote}</p>}
      {editable && !hasLesson && <p className="muted tcur-note" id={`${id}-empty`} data-tcur-empty>{words.refusals.empty}</p>}
      <Said edit={edit} at="head" />

      {status && status !== 'draft' && <div className="notice" data-tcur-locked={status}>{words.locked[status]}</div>}
      {!previewsEnabled && <div className="notice warn" data-tcur-previews="off">{words.previewsOff}</div>}
      {editable && <p className="muted tcur-note" data-tcur-remove-hint>{words.removeHint}</p>}

      {version.sections.length === 0 ? (
        <div className="empty" data-tcur-sections="0">{words.noSections}</div>
      ) : (
        version.sections.map((section, index) => (
          <SectionCard
            key={section.id}
            edit={edit}
            courseId={courseId}
            versionId={version.id}
            section={section}
            index={index}
            count={version.sections.length}
            editable={editable}
            previewsEnabled={previewsEnabled}
            sourcesByLesson={sourcesByLesson}
            transcriptsByLesson={transcriptsByLesson}
          />
        ))
      )}

      {editable && (
        <form onSubmit={addSection} className="tcur-form tcur-add" data-tcur-form="section">
          <label htmlFor={`${id}-section`}>{words.section.field}</label>
          <input
            id={`${id}-section`}
            name="title"
            value={sectionTitle}
            onChange={(event) => setSectionTitle(event.target.value)}
            maxLength={TITLE_MAX}
            dir="auto"
          />
          <div className="tcur-acts">
            <button type="submit" className="btn" data-tcur-act="section" disabled={busy !== null}>{saying(edit, 'foot', words.section.add)}</button>
          </div>
        </form>
      )}
      <Said edit={edit} at="foot" />
    </section>
  );
}
