'use client';

import { useId, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { fill, formatNumber } from '@/lib/i18n/format';
import type { LocaleCode } from '@/lib/i18n/locales';
import { AGE_BANDS, AUDIENCE_BANDS, type AgeBand, type Audience } from '@/lib/audience';
import { textProps, type Language } from '@/lib/language';
import {
  AUDIENCES,
  DESIGN_MAX,
  REASON_MAX,
  checkAppeal,
  checkAudience,
  checkCertificate,
  checkLanguage,
  checkSubjects,
  settingOutcomeOf,
  type SettingFailure,
  type SettingOutcome,
  type SettingWords,
} from '@/lib/course-settings';

/**
 * The five small forms of a teacher's course page: who the course is for,
 * the language it is taught in, the subjects a version is filed under, what
 * finishing it earns, and the appeal against a rejection.
 *
 * None carries a sentence of its own: the page hands each `words` in the
 * reader's language. What was done and what was refused are said by name.
 * Until 2026-11-30 each printed the route's English sentence, or the
 * database's; two of the five threw inside the handler when the request
 * never came back and said nothing at all; and three took a second press
 * while the first was on its way.
 */

/**
 * One request to `/api/teach/settings`, and what came of it as a name. A
 * reply nobody can read, and a request that never came back, are `unsure`:
 * it may have been saved, and saying "it failed" would be a guess.
 */
async function send(payload: Record<string, unknown>): Promise<SettingOutcome> {
  try {
    const response = await fetch('/api/teach/settings', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return settingOutcomeOf(response.status, await response.json().catch(() => null));
  } catch {
    return { ok: false, code: 'unsure' };
  }
}

/** What one form has in common with the other four: one request at a time, and what came of the last. */
function useSetting() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<SettingOutcome | null>(null);
  const [, startTransition] = useTransition();
  // From the press until its answer the form takes no second one. `busy`
  // greys the button out, but only once the page has drawn again.
  const inFlight = useRef(false);

  async function save(payload: Record<string, unknown>, checked: { ok: true } | SettingFailure): Promise<SettingOutcome | null> {
    if (inFlight.current) return null;
    if (!checked.ok) {
      // Refused here, before anybody was asked: nothing was sent.
      setSaid(checked);
      return checked;
    }
    inFlight.current = true;
    setBusy(true);
    setSaid(null);
    const outcome = await send(payload);
    inFlight.current = false;
    setBusy(false);
    setSaid(outcome);
    // The page is read again so that what it shows is what was saved.
    if (outcome.ok) startTransition(() => router.refresh());
    return outcome;
  }

  return { busy, said, save, refuse: (failure: SettingFailure) => setSaid(failure), quiet: () => setSaid(null) };
}

/** What came of the last press, under the form it was pressed in. */
function Said({ said, words }: { said: SettingOutcome | null; words: SettingWords }) {
  if (!said) return null;
  if (!said.ok) {
    return <div className="notice error" role="alert" data-tcrs-refusal={said.code}>{words.refusals[said.code]}</div>;
  }
  const sentence = said.note === 'subjects'
    ? fill(words.notes.subjects, { count: formatNumber(words.code as LocaleCode, said.count) })
    : words.notes[said.note];
  return <div className="notice" role="status" data-tcrs-done={said.note}>{sentence}</div>;
}

const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((value) => b.includes(value));

/**
 * Who the course is for.
 *
 * Two questions, in this order, because the second follows from the first:
 * an audience decides which door the course stands behind, and the ages say
 * how far inside that audience it reaches. A course for young learners
 * cannot claim adults, and the other way round; the database refuses both,
 * and this form never offers a box that would be refused.
 *
 * **No age ticked means every age the audience allows.** That is what every
 * course meant before the question was asked, so leaving the boxes alone
 * changes nothing about a course that is already published.
 */
export function AudienceCard({
  courseId,
  initialAudience,
  initialBands,
  words,
}: {
  courseId: string;
  initialAudience: Audience;
  initialBands: AgeBand[];
  words: SettingWords;
}) {
  const id = useId();
  const { busy, said, save, quiet } = useSetting();
  const [audience, setAudience] = useState<Audience>(initialAudience);
  const [bands, setBands] = useState<AgeBand[]>(initialBands);
  const w = words.audience;

  // Changing the audience can strand an age the new audience cannot have, so
  // the ticks are narrowed as the choice moves, not left for the database to refuse.
  function choose(next: Audience) {
    setAudience(next);
    setBands((before) => before.filter((band) => AUDIENCE_BANDS[next].includes(band)));
    quiet();
  }

  function toggle(band: AgeBand) {
    setBands((before) => (before.includes(band) ? before.filter((b) => b !== band) : AGE_BANDS.filter((b) => b === band || before.includes(b))));
    quiet();
  }

  const dirty = audience !== initialAudience || !sameSet(bands, initialBands);

  function press() {
    const payload = { action: 'audience', courseId, audience, ageBands: bands };
    void save(payload, checkAudience(payload));
  }

  return (
    <div className="card tcrs-card" data-tcrs-card="audience">
      <h2 className="eyebrow">{w.title}</h2>
      <p className="muted">{w.lede}</p>

      <div className="tcrs-choices" role="radiogroup" aria-label={w.title}>
        {AUDIENCES.map((value) => (
          <label key={value} className="tcrs-choice">
            <input type="radio" name={`${id}-audience`} value={value} checked={audience === value} disabled={busy} onChange={() => choose(value)} />
            <span>
              <strong>{w.options[value].label}</strong>
              <span className="muted">{w.options[value].hint}</span>
            </span>
          </label>
        ))}
      </div>

      <fieldset className="tcrs-set">
        <legend className="eyebrow">{w.ages}</legend>
        <div className="tcrs-boxes">
          {AUDIENCE_BANDS[audience].map((band) => (
            <label key={band} className="tcrs-box">
              <input type="checkbox" value={band} checked={bands.includes(band)} disabled={busy} onChange={() => toggle(band)} />
              <span>{w.bands[band]}</span>
            </label>
          ))}
        </div>
        {bands.length === 0 && <p className="muted" data-tcrs-all-ages>{w.allAges}</p>}
      </fieldset>

      <div>
        <button type="button" className="btn" data-tcrs-save disabled={busy || !dirty} onClick={press}>
          {busy ? words.saving : w.save}
        </button>
      </div>
      <Said said={said} words={words} />
    </div>
  );
}

/**
 * The language the course is taught in.
 *
 * One list and one button, because that is the whole decision. It changes
 * nothing about what the course contains: a course stays in one language,
 * and this is the label a learner reads before opening it.
 *
 * The list is what the site offers, not what has been used: a teacher
 * starting the first course in a language is the first person to use it.
 * `languages` is `null` when the list could not be read, and then nothing
 * can be chosen and the form says so; before, an unread list was an empty
 * one, drawn as a control with nothing in it.
 */
export function LanguageCard({
  courseId,
  initialCode,
  languages,
  words,
}: {
  courseId: string;
  initialCode: string | null;
  languages: Language[] | null;
  words: SettingWords;
}) {
  const id = useId();
  const { busy, said, save, quiet } = useSetting();
  const [code, setCode] = useState(initialCode ?? '');
  const w = words.language;

  const chosen = languages?.find((entry) => entry.code === code) ?? null;
  // A language taken off the list since the course chose it is still what the course says.
  const listed = languages?.some((entry) => entry.code === (initialCode ?? '')) ?? false;

  function press() {
    const payload = { action: 'language', courseId, languageCode: code };
    void save(payload, checkLanguage(payload));
  }

  return (
    <div className="card tcrs-card tcrs-narrow" data-tcrs-card="language">
      <h2 className="eyebrow">{w.title}</h2>
      <p className="muted">{w.lede}</p>

      {languages === null ? (
        <div className="notice warn" data-tcrs-unread="languages">{w.unread}</div>
      ) : (
        <>
          <label htmlFor={`${id}-language`}>{w.field}</label>
          <select
            id={`${id}-language`}
            value={code}
            disabled={busy}
            onChange={(event) => {
              setCode(event.target.value);
              quiet();
            }}
          >
            {!listed && <option value={initialCode ?? ''} dir="ltr">{initialCode ?? ''}</option>}
            {languages.map((entry) => (
              <option key={entry.code} value={entry.code} {...textProps(entry.code)}>
                {entry.englishName === entry.nativeName ? entry.englishName : `${entry.englishName} — ${entry.nativeName}`}
              </option>
            ))}
          </select>
          {chosen?.direction === 'rtl' && <p className="muted" data-tcrs-rtl>{w.rtl}</p>}
          <div>
            <button type="button" className="btn" data-tcrs-save disabled={busy || code === (initialCode ?? '')} onClick={press}>
              {busy ? words.saving : w.save}
            </button>
          </div>
        </>
      )}
      <Said said={said} words={words} />
    </div>
  );
}

export type SubjectChoice = { code: string; name: string; isTopLevel: boolean };

/**
 * The subjects a version is filed under.
 *
 * This is how a course is found: the catalogue's subject filter and the
 * badges on every card read it, and a course with none is under none.
 *
 * Offered only while the version is a draft. The database freezes the
 * subjects of a version that has left draft, as it does its sections and
 * lessons, so offering this later would be offering something that can only
 * be refused. The names are the register's own and are shown as written.
 */
export function SubjectsCard({
  versionId,
  editable,
  subjects,
  initial,
  words,
}: {
  versionId: string;
  editable: boolean;
  subjects: SubjectChoice[] | null;
  initial: string[] | null;
  words: SettingWords;
}) {
  const { busy, said, save, quiet } = useSetting();
  const [selected, setSelected] = useState<string[]>(initial ?? []);
  const w = words.subjects;

  if (subjects === null || initial === null) {
    return (
      <div className="card tcrs-card" data-tcrs-card="subjects">
        <h2 className="eyebrow">{w.title}</h2>
        <div className="notice warn" data-tcrs-unread="subjects">{w.unread}</div>
      </div>
    );
  }

  const name = (code: string) => subjects.find((subject) => subject.code === code)?.name ?? code;

  if (!editable) {
    return (
      <div className="card tcrs-card" data-tcrs-card="subjects" data-tcrs-fixed>
        <h2 className="eyebrow">{w.title}</h2>
        <p className="muted">
          {initial.length === 0 ? w.fixedNone : fill(w.fixed, { count: formatNumber(words.code as LocaleCode, initial.length) })}
        </p>
        {initial.length > 0 && (
          <div className="tcrs-boxes">
            {initial.map((code) => <span className="badge neutral" key={code} dir="auto">{name(code)}</span>)}
          </div>
        )}
      </div>
    );
  }

  function toggle(code: string) {
    setSelected((before) => (before.includes(code) ? before.filter((c) => c !== code) : [...before, code]));
    quiet();
  }

  function press() {
    const payload = { action: 'subjects', versionId, codes: selected };
    void save(payload, checkSubjects(payload));
  }

  const groups: [string | null, SubjectChoice[]][] = [
    [null, subjects.filter((subject) => subject.isTopLevel)],
    [w.group, subjects.filter((subject) => !subject.isTopLevel)],
  ];

  return (
    <div className="card tcrs-card" data-tcrs-card="subjects">
      <h2 className="eyebrow">{w.title}</h2>
      <p className="muted">{w.lede}</p>
      {groups.map(([heading, group]) => (group.length === 0 ? null : (
        <fieldset className="tcrs-set" key={heading ?? 'top'}>
          {heading && <legend className="eyebrow">{heading}</legend>}
          <div className="tcrs-boxes">
            {group.map((subject) => (
              <label key={subject.code} className="tcrs-box">
                <input type="checkbox" value={subject.code} checked={selected.includes(subject.code)} disabled={busy} onChange={() => toggle(subject.code)} />
                <span dir="auto">{subject.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )))}
      <div>
        {/* With nothing ticked the button still answers: it says a course needs one, which a greyed button cannot. */}
        <button type="button" className="btn" data-tcrs-save disabled={busy || sameSet(selected, initial)} onClick={press}>
          {busy ? words.saving : w.save}
        </button>
      </div>
      <Said said={said} words={words} />
    </div>
  );
}

/**
 * Whether finishing this version earns a certificate.
 *
 * Two fields, because the decision has two parts: whether, and the design it
 * is printed on. The design is kept when the switch goes off, so that
 * turning it on again does not ask for it twice.
 *
 * A version that is neither a draft nor a rejected one is frozen, and this
 * says why instead of failing when pressed. `policy` is `null` when what the
 * version promises could not be read; before, that was the page that says
 * the site broke.
 */
export function CertificateCard({
  versionId,
  versionNumber,
  versionStatus,
  policy,
  words,
}: {
  versionId: string;
  versionNumber: number;
  versionStatus: string;
  policy: { enabled: boolean; templateVersion: string | null } | null;
  words: SettingWords;
}) {
  const id = useId();
  const { busy, said, save, refuse, quiet } = useSetting();
  const [enabled, setEnabled] = useState(policy?.enabled ?? false);
  const [design, setDesign] = useState(policy?.templateVersion ?? '');
  const w = words.certificate;
  const version = fill(w.version, { number: formatNumber(words.code as LocaleCode, versionNumber) });

  if (policy === null) {
    return (
      <div className="card tcrs-card tcrs-narrow" data-tcrs-card="certificate">
        <h2 className="eyebrow">{w.title}</h2>
        <p className="muted">{version}</p>
        <div className="notice warn" data-tcrs-unread="certificate">{w.unread}</div>
      </div>
    );
  }

  const frozen = versionStatus !== 'draft' && versionStatus !== 'rejected';
  const dirty = enabled !== policy.enabled || (enabled && design.trim() !== (policy.templateVersion ?? ''));

  async function press() {
    // A certificate with no design named is refused here: the database would say the same a round trip later.
    if (enabled && !design.trim()) {
      refuse({ ok: false, code: 'design' });
      return;
    }
    const payload = { action: 'certificate', versionId, enabled, design: design.trim() || null };
    const outcome = await save(payload, checkCertificate(payload));
    // The design it was saved with, which the database may have kept from before.
    if (outcome?.ok && outcome.note === 'certOn' && outcome.design) setDesign(outcome.design);
  }

  return (
    <div className="card tcrs-card tcrs-narrow" data-tcrs-card="certificate" data-tcrs-frozen={frozen ? versionStatus : undefined}>
      <h2 className="eyebrow">{w.title}</h2>
      <p className="muted">{version}</p>
      <p className="muted">{w.lede}</p>

      <label className="tcrs-box">
        <input
          type="checkbox"
          checked={enabled}
          disabled={busy || frozen}
          onChange={(event) => {
            setEnabled(event.target.checked);
            quiet();
          }}
        />
        <span>{w.box}</span>
      </label>

      {enabled && (
        <div className="tcrs-field">
          <label htmlFor={`${id}-design`}>{w.design}</label>
          <input
            id={`${id}-design`}
            value={design}
            maxLength={DESIGN_MAX}
            dir="auto"
            autoComplete="off"
            disabled={busy || frozen}
            aria-describedby={`${id}-design-hint`}
            onChange={(event) => {
              setDesign(event.target.value);
              quiet();
            }}
          />
          <p className="meta" id={`${id}-design-hint`}>{w.designHint}</p>
        </div>
      )}

      {frozen ? (
        <p className="muted" data-tcrs-why-frozen>
          {versionStatus === 'published' ? w.published : versionStatus === 'retired' ? w.retired : w.inReview}
        </p>
      ) : (
        <div>
          <button type="button" className="btn" data-tcrs-save disabled={busy || !dirty} onClick={() => void press()}>
            {busy ? words.saving : w.save}
          </button>
        </div>
      )}
      <Said said={said} words={words} />
    </div>
  );
}

/**
 * Contest a reviewer's rejection.
 *
 * This is the teacher's door. A gate with no appeal is only a refusal, and
 * the person whose course was rejected has the most at stake in it being
 * looked at again. One appeal may be open to a person and a decision, which
 * the database holds; filing the same argument again is not an appeal.
 *
 * Once filed, the page is read again and says the appeal is waiting, where
 * this form stood.
 */
export function AppealForm({ decisionId, words }: { decisionId: string; words: SettingWords }) {
  const id = useId();
  const { busy, said, save, quiet } = useSetting();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const w = words.appeal;

  async function press() {
    const payload = { action: 'appeal', decisionId, reason };
    const outcome = await save(payload, checkAppeal(payload));
    if (outcome?.ok) {
      setOpen(false);
      setReason('');
    }
  }

  if (!open) {
    return (
      <div className="tcrs-appeal" data-tcrs-card="appeal">
        {said?.ok ? (
          <Said said={said} words={words} />
        ) : (
          <button type="button" className="btn ghost" data-tcrs-open onClick={() => setOpen(true)}>{w.open}</button>
        )}
      </div>
    );
  }

  return (
    <div className="card tcrs-card tcrs-appeal" data-tcrs-card="appeal">
      <h3 className="eyebrow">{w.title}</h3>
      <p className="muted">{w.lede}</p>
      <label htmlFor={`${id}-reason`}>{w.field}</label>
      <textarea
        id={`${id}-reason`}
        rows={3}
        dir="auto"
        value={reason}
        maxLength={REASON_MAX}
        disabled={busy}
        placeholder={w.example}
        onChange={(event) => {
          setReason(event.target.value);
          quiet();
        }}
      />
      <div className="tcrs-acts">
        <button type="button" className="btn" data-tcrs-save disabled={busy} onClick={() => void press()}>
          {busy ? words.saving : w.file}
        </button>
        <button
          type="button"
          className="btn ghost"
          disabled={busy}
          onClick={() => {
            setOpen(false);
            quiet();
          }}
        >
          {w.cancel}
        </button>
      </div>
      <Said said={said} words={words} />
    </div>
  );
}
