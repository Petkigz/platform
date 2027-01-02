import { ageBandLabel } from './age-band.ts';
import { AGE_BANDS, AUDIENCE_BANDS, type AgeBand, type Audience } from './audience.ts';
import type { MessageKey } from './i18n/messages/en.ts';

// ---------------------------------------------------------------------------
// What a course is, on its teacher's page (`/teach/[courseId]`): who it is
// for, the language it is taught in, the subjects it is filed under, whether
// finishing it earns a certificate, and the appeal against a rejection.
//
// Five small forms, each a script in the browser, and one set of names for
// what any of them can be refused with. Nothing here asks the database: this
// file reads what it answered. The page is written in the reader's language
// and says a refusal by its name; the database's own sentence goes to the
// server's log and no further.
// ---------------------------------------------------------------------------

type Row = Record<string, unknown>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const body = (raw: unknown): Row => (raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Row) : {});
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const length = (value: string) => [...value].length;
const idOf = (value: unknown): string | null => (typeof value === 'string' && UUID.test(value) ? value.toLowerCase() : null);

// ---------------------------------------------------------------------------
// The course itself
// ---------------------------------------------------------------------------

export const AUDIENCES = ['child', 'adult', 'both'] as const;

export function isAudience(value: unknown): value is Audience {
  return typeof value === 'string' && (AUDIENCES as readonly string[]).includes(value);
}

export type CourseRow = {
  id: string;
  slug: string;
  title: string;
  createdBy: string;
  audience: Audience;
  ageBands: AgeBand[];
  languageCode: string | null;
};

/**
 * The course, as the page asked for it. A row with no id, no title or no
 * author is not a course this page can show: it answers `null`, and the page
 * says the course could not be read. An audience the page has no radio for
 * is unread too, because a form drawn with none of the three chosen would be
 * saved as whichever the teacher happened to press. A band nobody knows is
 * left out: the boxes are the five this file lists.
 */
export function readCourse(raw: unknown): CourseRow | null {
  const row = body(raw);
  const id = idOf(row.id);
  const createdBy = idOf(row.created_by);
  const title = text(row.title);
  const slug = text(row.slug);
  if (!id || !createdBy || !title || !slug || !isAudience(row.audience)) return null;
  const bands = Array.isArray(row.age_bands) ? row.age_bands : [];
  const language = text(row.language_code);
  return {
    id,
    slug,
    title,
    createdBy,
    audience: row.audience,
    ageBands: AGE_BANDS.filter((band) => bands.includes(band)),
    languageCode: language || null,
  };
}

// ---------------------------------------------------------------------------
// Names
// ---------------------------------------------------------------------------

/**
 * Everything any of the five forms can be refused with. `unsure` is not a
 * refusal: it is no answer, or one nobody could read, and the page says to
 * look before doing it again.
 */
export const SETTING_REFUSALS = [
  'signedOut', 'notYours', 'gone', 'locked', 'audience', 'band', 'language', 'subjects', 'noSubject', 'design', 'held',
  'reason', 'notRejected', 'appealed', 'refused', 'unsure',
] as const;
export type SettingRefusal = (typeof SETTING_REFUSALS)[number];
export type SettingFailure = { ok: false; code: SettingRefusal };

export const SETTING_REFUSAL_KEY: Record<SettingRefusal, MessageKey> = {
  signedOut: 'tcrs.eSignedOut',
  notYours: 'tcrs.eNotYours',
  gone: 'tcrs.eGone',
  locked: 'tcrs.eLocked',
  audience: 'tcrs.eAudience',
  band: 'tcrs.eBand',
  language: 'tcrs.eLanguage',
  subjects: 'tcrs.eSubjects',
  noSubject: 'tcrs.eNoSubject',
  design: 'tcrs.eDesign',
  held: 'tcrs.eHeld',
  reason: 'tcrs.eReason',
  notRejected: 'tcrs.eNotRejected',
  appealed: 'tcrs.eAppealed',
  refused: 'tcrs.eRefused',
  unsure: 'tcrs.eUnsure',
};

/** What was done. `same` is every form's "it already said this": asked, answered, and nothing to change. */
export const SETTING_NOTES = ['audience', 'language', 'subjects', 'certOn', 'certOff', 'same', 'appeal'] as const;
export type SettingNote = (typeof SETTING_NOTES)[number];

export const SETTING_NOTE_KEY: Record<SettingNote, MessageKey> = {
  audience: 'tcrs.nAudience',
  language: 'tcrs.nLanguage',
  subjects: 'tcrs.nSubjects',
  certOn: 'tcrs.nCertOn',
  certOff: 'tcrs.nCertOff',
  same: 'tcrs.nSame',
  appeal: 'tcrs.nAppeal',
};

/**
 * What a form is told when its request was carried out. The subjects say how
 * many the version is now filed under, and a certificate switched on says the
 * design it was saved with, which the database may have kept from before.
 */
export type SettingDone =
  | { ok: true; note: 'audience' | 'language' | 'certOff' | 'same' | 'appeal' }
  | { ok: true; note: 'subjects'; count: number }
  | { ok: true; note: 'certOn'; design: string | null };
export type SettingOutcome = SettingDone | SettingFailure;

export function settingStatusOf(code: SettingRefusal): number {
  if (code === 'signedOut') return 401;
  if (code === 'notYours') return 403;
  if (code === 'gone') return 404;
  if (code === 'locked' || code === 'held' || code === 'notRejected' || code === 'appealed') return 409;
  if (code === 'unsure') return 502;
  return 422;
}

// ---------------------------------------------------------------------------
// Checked before anybody is asked
// ---------------------------------------------------------------------------

/**
 * The name of a certificate's design: the database's own limit
 * (`set_course_certificate_policy()` refuses a longer one).
 */
export const DESIGN_MAX = 80;
/**
 * What an appeal says. This limit is the site's and not the database's,
 * which asks only that an appeal says something: a longer one sent to the
 * database's own address is kept whole.
 */
export const REASON_MAX = 2000;
/** More subjects than the register has ever held is not a list the page sent. */
export const SUBJECTS_MAX = 200;

export type AudienceInput = { courseId: string; audience: Audience; ageBands: AgeBand[] };

/**
 * Who a course is for. The bands are the five this site has, in its order,
 * and each must be one the audience can have: the database refuses the same,
 * and this costs no round trip. No band at all is an answer: it means every
 * age the audience allows.
 */
export function checkAudience(raw: unknown): { ok: true; value: AudienceInput } | SettingFailure {
  const row = body(raw);
  const courseId = idOf(row.courseId);
  if (!courseId) return { ok: false, code: 'refused' };
  if (!isAudience(row.audience)) return { ok: false, code: 'audience' };
  if (!Array.isArray(row.ageBands)) return { ok: false, code: 'refused' };
  const allowed = AUDIENCE_BANDS[row.audience];
  for (const band of row.ageBands) {
    if (typeof band !== 'string') return { ok: false, code: 'refused' };
    if (!(allowed as readonly string[]).includes(band)) return { ok: false, code: 'band' };
  }
  const asked = row.ageBands as string[];
  return { ok: true, value: { courseId, audience: row.audience, ageBands: AGE_BANDS.filter((band) => asked.includes(band)) } };
}

const LANGUAGE_CODE = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/u;

/** The language a course is taught in: a code from the register, and the database says whether it is on it. */
export function checkLanguage(raw: unknown): { ok: true; value: { courseId: string; languageCode: string } } | SettingFailure {
  const row = body(raw);
  const courseId = idOf(row.courseId);
  if (!courseId) return { ok: false, code: 'refused' };
  const languageCode = typeof row.languageCode === 'string' ? row.languageCode : '';
  if (!LANGUAGE_CODE.test(languageCode)) return { ok: false, code: 'language' };
  return { ok: true, value: { courseId, languageCode } };
}

/** The register's own rule for a code (`quran`, `quran.tajweed`), with a length nobody reaches. */
const SUBJECT_CODE = /^[a-z0-9][a-z0-9_.-]{0,63}$/u;

/**
 * The subjects a version is filed under: the whole list, at least one. A
 * code said twice is said once. Something that is not a code did not come
 * from the page's boxes.
 */
export function checkSubjects(raw: unknown): { ok: true; value: { versionId: string; codes: string[] } } | SettingFailure {
  const row = body(raw);
  const versionId = idOf(row.versionId);
  if (!versionId || !Array.isArray(row.codes) || row.codes.length > SUBJECTS_MAX) return { ok: false, code: 'refused' };
  const codes: string[] = [];
  for (const code of row.codes) {
    if (typeof code !== 'string' || !SUBJECT_CODE.test(code)) return { ok: false, code: 'refused' };
    if (!codes.includes(code)) codes.push(code);
  }
  if (codes.length === 0) return { ok: false, code: 'subjects' };
  return { ok: true, value: { versionId, codes } };
}

export type CertificateInput = { versionId: string; enabled: boolean; design: string | null };

/**
 * Whether finishing a version earns a certificate, and the design it is
 * printed on. No design is allowed here, because the database keeps the one
 * chosen before; the form itself asks for one before it switches a
 * certificate on. A name too long is refused and not shortened.
 */
export function checkCertificate(raw: unknown): { ok: true; value: CertificateInput } | SettingFailure {
  const row = body(raw);
  const versionId = idOf(row.versionId);
  if (!versionId || typeof row.enabled !== 'boolean') return { ok: false, code: 'refused' };
  if (row.design !== undefined && row.design !== null && typeof row.design !== 'string') return { ok: false, code: 'refused' };
  const design = text(row.design);
  if (length(design) > DESIGN_MAX) return { ok: false, code: 'design' };
  return { ok: true, value: { versionId, enabled: row.enabled, design: design || null } };
}

/** An appeal against a rejection: which decision, and what the review missed. */
export function checkAppeal(raw: unknown): { ok: true; value: { decisionId: string; reason: string } } | SettingFailure {
  const row = body(raw);
  const decisionId = idOf(row.decisionId);
  if (!decisionId) return { ok: false, code: 'refused' };
  const reason = text(row.reason);
  if (length(reason) < 1 || length(reason) > REASON_MAX) return { ok: false, code: 'reason' };
  return { ok: true, value: { decisionId, reason } };
}

// ---------------------------------------------------------------------------
// What the database said, as a name
// ---------------------------------------------------------------------------

/**
 * A test reads the migrations and fails if `set_course_audience()`,
 * `set_course_language()`, `set_version_subjects()`,
 * `set_course_certificate_policy()` or `appeal_review_decision()` raises a
 * sentence that is not listed there with its name. Two refusals come from
 * somewhere else: the trigger that freezes a version's subjects once it is
 * no longer a draft, and the index that allows one open appeal to a person
 * and a decision.
 */
export function settingRefusalOf(error: { message?: string | null; state?: string | null } | null | undefined): SettingFailure {
  const state = String(error?.state ?? '');
  // No state, or a connection that failed: not an answer from the database at all.
  if (state === '' || state.startsWith('08')) return { ok: false, code: 'unsure' };
  // PostgREST's own refusals of a session: the token ran out or was not read.
  if (/^PGRST30\d$/u.test(state)) return { ok: false, code: 'signedOut' };
  const said = String(error?.message ?? '');
  if (/^sign in to (?:say who a course is for|tag a course|decide what a course finishes with|appeal a decision)$/u.test(said)) return { ok: false, code: 'signedOut' };
  if (/^language:not_signed_in$/u.test(said)) return { ok: false, code: 'signedOut' };
  if (/^only the author, the platform admin or a governance admin may change who a course is for$/u.test(said)) return { ok: false, code: 'notYours' };
  if (/^only the author (?:may tag this course version|of this version may decide what it finishes with|of that course may appeal this decision)$/u.test(said)) return { ok: false, code: 'notYours' };
  if (/^language:not_yours$/u.test(said)) return { ok: false, code: 'notYours' };
  if (/^(?:no such course|language:course_not_found|review decision not found)$/u.test(said)) return { ok: false, code: 'gone' };
  if (/^course version \S+ not found$/u.test(said)) return { ok: false, code: 'gone' };
  if (/^cannot modify subject mapping of course version \S+, which is \S+ and therefore locked \(D5\)$/u.test(said)) return { ok: false, code: 'locked' };
  if (/^course version \S+ is retired; it cannot change what it promises$/u.test(said)) return { ok: false, code: 'locked' };
  if (/^an audience is child, adult or both — not /u.test(said)) return { ok: false, code: 'audience' };
  if (/^\S+ is not a band the \S+ audience may claim$/u.test(said)) return { ok: false, code: 'band' };
  if (/^language:not_available$/u.test(said)) return { ok: false, code: 'language' };
  if (/^a course needs at least one subject, or it can never be found in the catalogue$/u.test(said)) return { ok: false, code: 'subjects' };
  if (/^no such subject area\(s\): /u.test(said)) return { ok: false, code: 'noSubject' };
  if (/^a certificate (?:needs the name of the design it was made from|template name is at most 80 characters)$/u.test(said)) return { ok: false, code: 'design' };
  if (/^\d+ (?:learner is|learners are) already holding a certificate from this version; turning it off would withdraw what they were given$/u.test(said)) return { ok: false, code: 'held' };
  if (/^say what you are appealing$/u.test(said)) return { ok: false, code: 'reason' };
  if (/^that decision was \S+, so there is nothing to appeal$/u.test(said)) return { ok: false, code: 'notRejected' };
  // One open appeal to a person and a decision: the index says so in the database's words, which name it.
  if (state === '23505' && said.includes('ga_one_open_per_appellant')) return { ok: false, code: 'appealed' };
  // A grant or a policy: the caller may not do this at all.
  if (state === '42501') return { ok: false, code: 'notYours' };
  return { ok: false, code: 'refused' };
}

const count = (value: unknown): number | null => (typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : null);

/**
 * What a script makes of a reply. Done is a 2xx that says `ok: true` and
 * names what was done. A refusal is a name this file knows. Anything else (a
 * gateway's page, a reply with no name, a 2xx that does not say it was done)
 * is `unsure`: nobody can tell the reader whether it was saved.
 */
export function settingOutcomeOf(status: number, json: unknown): SettingOutcome {
  const reply = body(json);
  if (status >= 200 && status < 300) {
    const note = SETTING_NOTES.find((name) => name === reply.note);
    if (reply.ok !== true || !note) return { ok: false, code: 'unsure' };
    if (note === 'subjects') {
      const subjects = count(reply.count);
      // Saved, and the reply does not say how many: the page is read again to find out.
      return subjects === null || subjects < 1 ? { ok: false, code: 'unsure' } : { ok: true, note, count: subjects };
    }
    if (note === 'certOn') {
      const design = text(reply.design);
      return { ok: true, note, design: design && length(design) <= DESIGN_MAX ? design : null };
    }
    return { ok: true, note };
  }
  const code = SETTING_REFUSALS.find((name) => name === reply.code);
  if (!code || reply.ok !== false) return { ok: false, code: 'unsure' };
  return { ok: false, code };
}

// ---------------------------------------------------------------------------
// The words the scripts are handed
// ---------------------------------------------------------------------------

/**
 * Everything the five forms say, already in the reader's language. Sentences
 * with a gap keep it (`{count}`, `{number}`): the script fills it, a number
 * in the reader's digits.
 */
export type SettingWords = {
  /** The language the words are in: a number is written its way. */
  code: string;
  saving: string;
  audience: {
    title: string;
    lede: string;
    options: Record<Audience, { label: string; hint: string }>;
    ages: string;
    allAges: string;
    /** What each box says: "Ages 5–7" in the reader's words and digits, and the word for adults. */
    bands: Record<AgeBand, string>;
    save: string;
  };
  language: { title: string; lede: string; field: string; rtl: string; save: string; unread: string };
  subjects: { title: string; lede: string; group: string; save: string; fixed: string; fixedNone: string; unread: string };
  certificate: {
    title: string;
    version: string;
    lede: string;
    box: string;
    design: string;
    designHint: string;
    published: string;
    inReview: string;
    retired: string;
    save: string;
    unread: string;
  };
  appeal: { open: string; title: string; lede: string; field: string; example: string; file: string; cancel: string };
  notes: Record<SettingNote, string>;
  refusals: Record<SettingRefusal, string>;
};

/** The age at which a learner is an adult here, which two sentences name. */
export const ADULT_AGE = 18;

/** The limits a refusal names, for each refusal that names any. */
const LIMITS: Partial<Record<SettingRefusal, { max: number }>> = {
  design: { max: DESIGN_MAX },
  reason: { max: REASON_MAX },
};

/** The words of the five forms, from a translator. `number` writes a figure in the reader's digits. */
export function settingWords(code: string, t: (key: MessageKey, vars?: Record<string, string | number>) => string, number: (value: number) => string): SettingWords {
  const adults = t('tcrs.audAdult');
  // "Ages 5–7" the way every other page here says it, with the two ages in the reader's digits.
  const band = (code: AgeBand) => ageBandLabel(code, { ages: (from, to) => t('family.ages', { from: number(from), to: number(to) }), adult: adults });
  return {
    code,
    saving: t('tcrs.saving'),
    audience: {
      title: t('tcrs.audTitle'),
      lede: t('tcrs.audLede'),
      options: {
        child: { label: t('tcrs.audChild'), hint: t('tcrs.audChildHint', { max: number(ADULT_AGE) }) },
        adult: { label: adults, hint: t('tcrs.audAdultHint', { min: number(ADULT_AGE) }) },
        both: { label: t('tcrs.audBoth'), hint: t('tcrs.audBothHint') },
      },
      ages: t('tcrs.audAges'),
      allAges: t('tcrs.audAllAges'),
      bands: Object.fromEntries(AGE_BANDS.map((code) => [code, band(code)])) as Record<AgeBand, string>,
      save: t('tcrs.audSave'),
    },
    language: {
      title: t('tcrs.lngTitle'),
      lede: t('tcrs.lngLede'),
      field: t('tcrs.lngField'),
      rtl: t('tcrs.lngRtl'),
      save: t('tcrs.lngSave'),
      unread: t('tcrs.lngUnread'),
    },
    subjects: {
      title: t('tcrs.subTitle'),
      lede: t('tcrs.subLede'),
      group: t('tcrs.subGroup'),
      save: t('tcrs.subSave'),
      fixed: t('tcrs.subFixed'),
      fixedNone: t('tcrs.subFixedNone'),
      unread: t('tcrs.subUnread'),
    },
    certificate: {
      title: t('tcrs.certTitle'),
      version: t('tcrs.version'),
      lede: t('tcrs.certLede'),
      box: t('tcrs.certBox'),
      design: t('tcrs.certDesign'),
      designHint: t('tcrs.certDesignHint'),
      published: t('tcrs.certPublished'),
      inReview: t('tcrs.certInReview'),
      retired: t('tcrs.certRetired'),
      save: t('tcrs.certSave'),
      unread: t('tcrs.certUnread'),
    },
    appeal: {
      open: t('tcrs.apOpen'),
      title: t('tcrs.apTitle'),
      lede: t('tcrs.apLede'),
      field: t('tcrs.apField'),
      example: t('tcrs.apExample'),
      file: t('tcrs.apFile'),
      cancel: t('tcrs.apCancel'),
    },
    notes: Object.fromEntries(SETTING_NOTES.map((name) => [name, t(SETTING_NOTE_KEY[name])])) as Record<SettingNote, string>,
    refusals: Object.fromEntries(
      SETTING_REFUSALS.map((name) => {
        const limit = LIMITS[name];
        return [name, t(SETTING_REFUSAL_KEY[name], limit ? { max: number(limit.max) } : undefined)];
      }),
    ) as Record<SettingRefusal, string>,
  };
}
