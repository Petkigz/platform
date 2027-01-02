# What is left

Three different things get called "remaining", and confusing them is how a
session spends a day building something nobody asked for. So:

- **A decision** — only you can make it. Code, content or policy is blocked
  behind it, or a switch sits off until it is answered.
- **An adjustment** — nobody has to decide anything. A document, a sentence or a
  flag row disagrees with the software, and I fix it.
- **An account** — not a decision and not code. A credential, a licence or a
  provider that has to exist before something can be switched on.

> **Before anything else, 2026-11-17.** Two findings from the first run of the
> pages against a real request server change what "works" means here, and one
> needs the owner. (1) The hosted platform grants every function to visitors
> who are not signed in unless a migration takes it back by name; the
> migrations did not, and some server-only functions were callable by anybody.
> Repaired in migration `20261281144000`, **applied to the hosted test project
> on 2026-11-17** and read back: the two browser roles hold there exactly what
> they hold in the tested database. (2) About thirty
> reads treated a single related row as a list and came back empty, two asked
> for columns that do not exist and seven named a relation the server refuses
> to guess; on a real database every lesson was "not found". Repaired, with a
> test that reads every select against the schema. Both are written up in
> `NEXT.md` under "Implementation history".
>
> **And a third, the same day, from sitting a quiz as a learner for the first
> time.** A learner could write their own mark and pass any assessment; could
> not change an answer, and was told it was saved; and could never hand in a
> practice quiz. Repaired in migration `20261281145000`, applied to the hosted
> test project after `20261281144000` in the same approved step. The
> application that matches it is not deployed. Also in `NEXT.md`.

Measured at `84df989`, 2026-11-02: **231 migrations**, **2 517 database
assertions in 166 suites**, **2 026 web tests**, **142 tables**, 109 rows in
`platform_settings` — 93 boolean feature flags and 16 controls. **Two flags are
on**: `platform.withdrawal_right` (a statutory right, CODE-gated so it cannot be
switched off from a dashboard) and `family.guardian_verification`.

---

## Part 1 — Decisions and their implementation history

The subsections record decisions and dated implementation history, not a current
readiness checklist. Later progress notes supersede earlier descriptions of missing
code. `DECISIONS.md`, the current migrations and the audit at the end of this
document are the sources to check before enabling or deploying a feature.

**Owner response, 2026-11-03:** proceed with the recommendations for D1–D8.
The owner later revised several choices as listed below. Parts have been implemented;
other implementation and verification remain outstanding. Approval is not evidence
that a feature is safe to enable. In particular, D1 needs
its file-access paths and same-day escalation verified before assignments or cohorts
are enabled; in-app notification creation alone does not prove the owner received it.
D4 and D5 require enforcement, not just terms. D7 and D8 remain deferred as described.

**Revised owner answers (2026-11-03):** The answers below supersede the original
recommendations wherever they differ. Implementation and verification remain open.

- **D1:** marker and owner access (alongside the learner and verified guardian);
  an owner queue now, with an email alert when a provider is configured. A queued
  alert is not proof of delivery or receipt.
- **D2:** optional author-provided transcripts, rather than no transcripts.
- **D3:** alert at 80% of a monthly storage budget. The amount and currency have
  not yet been supplied; estimated costs also need a price source.
- **D4:** the recommended subscription terms.
- **D5:** owner approval for every refund, with the requester unable to approve
  their own request. Approval is not a transfer.
- **D6:** allow learners and authors to reply, subject to moderation.
- **D7:** prioritize all four features; sources, licences, calculation methods
  and scholarly accuracy still need to be established.
- **D8:** reviewed platform help and a small model temporarily hosted on the
  owner's PC. The quiz prototype exists, but its secure remote connection and
  live model testing are not complete. The existing learner assistant remains
  retrieval-only; no paid provider has been selected.

The original recommendations below are retained for context, not as the current
answers where these differ.

### D1. Who may look at a file a child hands in, and what a teacher does with a worry

**Blocks** `learning.assignments`, `learning.cohorts`, and any reliance on the
coursework review register. Both machinery halves are built — the retention clock
and the recorded review — and `/admin/coursework` shows what nobody has looked at.
The owner has decided who may open a child's file and how concerns should reach
them. The dated progress notes below describe access and queue code that was later
implemented. End-to-end escalation, file safety and deployment verification remain open.

**Safety gate:** assignments and cohorts are deployment-gated while the access,
owner queue, file safety and deletion work remains incomplete. The migration
preserves any existing switch value; an already-enabled deployment needs an
operator to turn it off. The gate does not itself fix those safeguards.

**Media write boundary:** authenticated accounts can no longer directly insert
media rows or change their storage coordinates, ownership, purpose or lifecycle.
Checked upload and lifecycle writers remain, as do limited descriptive edits. This
migration needs deployment and does not itself fix the existing broad read/signing
paths, revoke previously issued URLs, scan files, or control storage credentials.

**Personal-data exports:** the learner, assignment, assessment and offline-device
study sections and their counts now include a learner only for their linked account
or a currently verified guardian with progress permission and unexpired consent.
This applies to all ages, independently of the general guardian switch. Other
personal records such as a caller's own invitations and guardian relationships
remain in the export. Review the separate account-closure/erasure path and other
administrative and retention paths; do not assume the entire data-rights workflow
has the same boundary. The account-closure safeguard now preserves another learner's submission when
its creator closes their account, and pauses closure for review when it would
tombstone a child with a separate login or held coursework. Affected
people are directed to privacy@ayahspring.com. This is not a complete child
retention or guardianship solution: unlinked children without held coursework can
still be tombstoned, another active family member need not be a verified guardian,
and other closure/retention and concurrency paths need review. Deploy the migrations.

**Submission write authority:** saving a draft, submitting, reopening and
removing an attachment now require the learner or a currently verified guardian
with progress permission. Only the assignment creator (the marker in the current
schema) can grade; a staff or safeguarding-owner role alone is not a grading
assignment. The stricter rule applies to all ages. Other export, retention and
administrative paths still need review. Deploy the migration; keep assignments
and cohorts off.

**Retention privacy:** hold details, storage keys, retention plans, hold and
release, and recording storage deletion are limited to the configured active
safeguarding owner. A held file cannot be recorded as purged. Storage deletion is
a human statement, not checked by the database; the form asks for an explicit
attestation. The regular platform-admin retention job still runs separately.
The scheduled coursework cleanup now locks each media row and rechecks its hold
before tombstoning. The normal harness is single-connection. On 2026-11-05, a separate
PostgreSQL 16.15 test using a minimal schema and the actual hold/cleanup functions
verified both lock orders; repeat an end-to-end test with the deployed schema
before relying on it. Other deletion paths still need review:
generic media withdrawal now refuses coursework, including historical
library files attached to submissions. Child-record cleanup now defers a child record while its attached coursework is
held and reports the deferral; it rechecks after locking the relevant assets.
Generic quarantine, other deletion paths, and historical unattached files need
review. The stored
bytes may remain, but a hold is not a complete preservation guarantee. Storage
access and historic attestations also need review. Deploy the migrations and keep assignments and cohorts off.

**Child-record cleanup:** due child records with an attached open coursework
hold are deferred, and the run reports them rather than saying nothing was due.
Other due children can still be processed. On 2026-11-05, PostgreSQL 16.15
with a minimal schema and a stub erasure function exercised both lock orders for
the actual hold/child-cleanup wrappers; repeat with the deployed schema. The owner decided on 2026-11-05 that 30-day erasure takes priority over the
ordinary one-year coursework clock unless a safeguarding hold prevents removal.
Other removal paths and concurrent operations still need review on the deployed
system; a hold is not a complete preservation guarantee. Deploy the migration.

**Coursework withdrawal:** the generic library withdrawal RPC now refuses all
coursework and historical mixed-purpose submission attachments, whether or not
held. The learner can still remove an attachment from a draft under the existing
rules; this does not delete the stored object. Requests to withdraw a coursework object outside the erasure clock require
individual review via privacy@ayahspring.com until a dedicated workflow exists. Existing uploads and objects are not changed. Apply the migration;
review orphaned uploads, quarantine and child-record cleanup separately.

**Submission read boundary:** direct assignment submission text, feedback,
revision snapshots and attachment references, plus the file-list RPC, now use
the learner, current verified guardian with progress permission, assignment author
or named safeguarding-owner rule. It applies to all ages and does not rely on
the general guardian switch. Other SECURITY DEFINER exports and write paths still
need review; this is not a complete safeguarding boundary. Deploy the migration
and keep assignments and cohorts off.

**Review privacy:** the review register and its summary are now restricted to
the separately configured safeguarding owner. Recording a review is limited to
the assignment author or that owner when they can open the file; a household or
verified guardian cannot review its own file, and conflicting historic contexts
fail closed. Other staff and guardians do not receive review state through the
submission-file list. A review is a person's attestation, not proof that they
opened a file or a complete viewing log. Other submission, retention, storage and
administrative metadata still need an access audit. Deploy the migration and web
changes, and keep assignments and cohorts off.

**Upload authority:** a new coursework declaration, confirmation or legacy
reattachment requires the actual learner or a currently verified guardian with
progress permission; the confirmer and reattacher must also be the uploader.
The check applies to all coursework, even with the general guardian flag off.
The generic staff confirmation cannot promote coursework. Deploy the migration
and updated web route. Previously issued upload links remain valid until expiry,
and, until migration 1150 and its matching web route are deployed, a direct
database RPC can bypass the size check. Neither path scans files. Other metadata, administrative and storage-credential
paths still need review, and assignments/cohorts remain off.

**Master-file containment:** the checked master route and ordinary media-asset
row reads now require the learner, a current verified guardian with progress
permission, the assignment author for an attached available file, or the named
active safeguarding owner. This conservative boundary applies to all coursework,
not just files currently labelled as a child's. Unattributed or conflicting
contexts fail closed except to that owner. It also covers currently attached
legacy library files, but cannot identify legacy library files after attribution
has been lost. The upload, other metadata and administrative RPCs still need a
full audit, and existing signed URLs and storage credentials are unaffected.
Deploy the migration and bootstrap the safeguarding owner; assignment and cohort
flags must remain off until all safeguarding gaps are addressed.

**Rendition containment:** lesson rendition reads and the transcode worker now
exclude coursework and currently attached legacy files, including old rendition
rows. The worker checks before downloading; existing object-store bytes and
previously issued links are not revoked. Legacy library attachments that were
already detached and lost their attribution cannot reliably be identified by this
check. Deploy the migration and updated worker; direct master access, staff
metadata paths, existing copies and other safeguarding gaps remain unresolved.

**Attachment boundary:** new assignment attachments must be declared coursework
for that submission and cannot also be lesson resources. Existing attachments
are not reclassified or deleted; older library-labelled attachments and any lesson
references to them need a careful review. This migration must be deployed and does
not fix all file-read, upload, scanning or retention paths.

**Upload-path containment:** the general library resume lookup excludes coursework,
and library multipart operations require the signed-in uploader and a live library
asset even when a staff account can read the row. This needs web deployment. It does
not change the coursework upload permission checks, revoke a previously issued URL,
or prevent a recipient from saving or copying bytes. Further file-access work remains.

**Owner concern queue:** recorded coursework concerns now appear in a queue
available only to a separately configured safeguarding owner; an acknowledgement
is recorded, not treated as resolution; acknowledged items can be revisited and
reopened. A concern repeated after acknowledgement creates a new queue item.
Existing concerns are included, including
records whose learner details have been erased, and all ages are included to avoid
losing a concern when a learner's classification changes. The queue and identity
migration must be deployed and the owner bootstrapped by a trusted database operator;
until then access fails closed. Migration 790 adds private, generic owner email
alerts when configured, but does not establish delivery confirmation or a complete
escalation workflow. Existing coursework file access and other staff review paths
have not yet been brought into line with the owner's exact access rule; the queue is
not a claim that all concern metadata or files are private to the owner.

**Implementation started, 2026-11-03:** `20261281027000_coursework_review_note.sql`
fixes a loss of information: a second concern by the same reviewer with different
wording is now appended, not mistaken for a double-click. The same normalized note
still deduplicates, and audit entries do not copy the note. This is not delivery
or owner acknowledgement. The switches remain off pending the access and escalation
work described above.

**Recommendation:** the marker and the owner; a concern is recorded on the file
with a sentence and goes to you the same day; the file is never forwarded, never
shown to another learner's family, and never copied out of the platform. Written
into the safeguarding policy as a new version, not an edit.

### D2. Do lessons carry transcripts?

**Progress:** optional author-provided transcripts are implemented. Authors edit
them on draft lessons; the text is reviewed with the version, copied into new
draft versions and frozen after submission. The notes/bookmarks flag does not
gate transcripts. They are not shown in public previews, and no speech-to-text
is provided. Authors can select a transcript as quiz source text when the local
quiz feature is enabled. Lesson search can match transcript text only for a
session allowed to read it. The schema and search migrations are
`20261281032000_lesson_transcripts.sql` and
`20261281033000_transcript_search.sql`; each deployment must apply both before
using the feature. Quran sync and recitation have separate sourcing and
implementation requirements; a transcript does not complete them.

Historically, before transcripts were implemented, a lesson had only a title,
a description and media, with no stored body text. Optional transcripts now
provide authored text, and lesson search includes only transcripts the caller
may read.

**Earlier recommendation, superseded:** no transcripts for now. The owner instead
chose optional author-provided transcripts.

### D3. The upload spend alert's number

**Blocks** `platform.cost_controls`. The 50 GB quota is built and enforced before
a byte moves. The alert is not, and cannot be honestly: it needs a price per
gigabyte or a monthly budget in a currency.

**Recommendation:** no alert. 50 GB *is* the ceiling, and an alert that fires at
80% of a cap you already enforce adds a notification and no money saved. If you
want one, give me a number and a currency and it is an hour's work.

### D4. Subscription terms

**Owner decisions:** renew only through an explicit, consented provider mandate; a payer-approved one-off checkout prompt is not a renewal. Retain a phone for renewal prompts only after opt-in, support opt-out/deletion, and retain no payment credential/token. Attempt at the paid-period boundary, then retry at +24h, +72h and +120h; preserve access through the seven-day retry grace and suspend access at +168h if unpaid. Cancellation preserves only the already-paid period. Do not prorate. Apply plan changes at the paid-period boundary, including annual-to-monthly at the end of the annual term. Preserve the purchased plan version/price and retain records on suspension. The owner permits an opaque provider-issued mandate reference with consent metadata. For a cancellation race, honor a provider-confirmed in-flight capture as a paid term while keeping cancellation in force; do not start another attempt or restore renewal eligibility/grace.

**Local work:** `web/src/lib/subscription-renewal-policy.ts` tests retry/suspension timing and term boundaries. The local D4 migrations extend subscription grants through the 168-hour grace (exclusive at the boundary), trim access on cancellation, add restricted consent/mandate-reference storage, and provide a restricted attempt ledger in `20261281192000_subscription_renewal_attempt_store.sql`. The database claim serializes on the subscription, checks the subscriptions code gate, current explicit consented mandate, scheduled due time and pinned recurring price, then persists the provider association and stable idempotency key. Open attempts block another claim; the non-success writer rejects `succeeded`, and a missing reconciliation reference cannot erase one already known. The service-role-only `settle_subscription_renewal()` in `20261281193000_subscription_renewal_settlement.sql` validates the persisted cycle/provider/attempt/idempotency key and amount/currency, then atomically creates the paid renewal order and settled capture, advances the subscription term and occupied learner access, and marks the attempt succeeded. Mismatches leave no partial writes and a replay does not extend the term twice. `20261281194000_subscription_renewal_worker.sql` adds service-role-only due-cycle paging and idempotent access expiry; `20261281195000_subscription_renewal_worker_state.sql` adds a private service-only lease and durable cursor. The local cron route is not registered in `web/vercel.json`, so there is no automatic or deployed schedule. It returns and logs aggregate-only outcomes, never account IDs, amounts or mandate/provider references. `/account` offers purpose-specific phone-prompt opt-in and opt-out; changing or clearing a number deletes that prompt consent. Consent records store no phone number, payment credential or token. Closing an account deletes the stored phone and phone-prompt consent, and locally revokes mandate references that account authorized; an already-claimed attempt remains reconcilable. The provider-neutral recurring boundary, recurring-only registry, orchestrator and worker have fake-provider coverage for validation, durable claim-before-charge, exact-amount settlement, retries, reconciliation, cursor paging and failure isolation. Tests use synthetic provider results and local database rows only; no provider call or external/live charge is made. `20261281196000_phone_and_prompt_consent_export.sql` adds the stored contact number/country and opt-in timestamp/version to the person's own JSON/CSV/print export and audits presence without copying the phone into audit detail. `20261281197000_subscription_renewal_mandate_and_operations.sql` adds the exact payer-scoped offer, explicit-consent enrollment session and provider-confirmed completion RPCs, plus private service-only review/reconciliation RPCs. `/subscriptions` and `/api/subscriptions/mandate` implement a payer-facing authorization flow separate from phone prompts; the recurring provider registry and action-origin allowlist are empty, so enrollment fails closed. `/admin/renewal-attempts` and `/api/admin/renewal-attempts` expose private finance/platform-admin review and original-key reconciliation; manual review cannot settle or invent an outcome. The local-only `20261281198000_subscription_mandate_revocation_followup.sql` adds a private revocation queue: local opt-out, account closure, cancellation/expiry and replacement capture the opaque mandate reference in the same transaction that withdraws local authority. When the provider confirms enrollment but SQL rejects it for stale state, changed terms, an existing authorization, a provider-reference mismatch or an unresolved prior revocation, the completion RPC inserts its private follow-up in the same transaction; the route's later enqueue is idempotent. A service-only lease, audited provider-result writer, private notes and a second operations section keep unresolved cases visible without exposing the mandate reference to the browser. Provider-confirmed revocation erases the queued reference; unknown, pending or failed outcomes remain open and block new mandate setup and renewal claims for that subscription. Enqueue, enrollment start/completion and renewal claims share the subscription-row lock; account closure takes parent locks before authority rows. PGlite regressions cover the late-callback/claim ordering and account-closure path, but no two-session PostgreSQL lock test ran in this environment. `/subscriptions` now offers a payer-initiated local withdrawal that warns provider-side status is not yet confirmed. `SUBSCRIPTION_RENEWALS_ENABLED` defaults off, and the database independently preserves the `commerce.subscriptions` code gate. The cancellation-race settlement behavior follows the owner-approved policy; provider-specific verification remains outstanding.

**Still blocked:** no recurring provider is selected or registered. Provider-side mandate enrollment/revocation/callback integration and provider-specific testing remain incomplete, as do deployment review and monitoring. The local provider-neutral contract passes the durable enrollment-session UUID as the idempotency key and supports lookup by that key when no provider reference was saved. Before registering an adapter, verify its start and lookup operations honor that contract. Durable private revocation follow-up now exists locally, but queued cases remain unresolved until a reviewed adapter confirms revocation; an unknown remote mandate must not be treated as cleared. The route is local and unscheduled; none of the D4 migrations has been applied or deployed. Keep `commerce.subscriptions` code-gated. All nine D4-related migrations (`20261281190000` through `20261281198000`, including the separate export migration) remain local-only; no D4 hosted change, scheduled worker run, provider call or live renewal has occurred.

### `orders.payment_evidence` visibility

**Decision (2026-10-15):** retain the current audience: all active members of the owning billing account, regardless of invoice/payment-management flags, plus privileged staff through `is_billing_member()`. This includes raw evidence as part of the selected order row; unrelated users remain excluded by `orders_read`. The Group 5 RLS regression now verifies payer access, an active invoice-only member, a privileged support agent, and stranger denial. No grant, projection, or policy change was needed.

### D5. Refund authority limits

**Progress:** direct request writes are refused. New approvals require a single
explicitly configured owner account, not merely an admin role; the requester
cannot decide their own request. Until the trusted one-time owner bootstrap is
performed, approvals fail closed. The migration and setup must be deployed; old
pending approvals need review before provider action. The owner cannot approve a
request they opened, and ownership recovery/transfer has no visual workflow yet.
Approval records a pending internal transaction; it does not send money. Direct
authenticated ledger insertion is also refused; this prevents forged ledger
entries, not transfers through external systems.

`commerce.refunds` is enforced at the database writer boundary by migration
`20261281174000_refund_feature_gate.sql`: while off, it refuses new refund
requests and approval/decline transitions, including requests opened on a
customer's behalf. Settling a refund that was approved before the switch was
turned off remains allowed, so an in-flight verified provider response is not
stranded. The `refunds` database suite passed 35/35 tests, and the full local
PGlite database suite passed 2,904/2,904; focused refund/order-outcome web
tests passed 73/73 and the full web package suite passed 3,088/3,088. Web lint,
typecheck, repository checks and the synthetic orders route smoke passed. On
2026-10-15 migration 381 was applied and verified on the existing Supabase test
project only; the hosted history records the exact local version/name. A
transactional live insert check confirmed the off-switch refusal without leaving
a row. `commerce.refunds` remains false; production was untouched and no Vercel
deployment occurred. Provider initiation, verified callback operation and safe
handling of prior approvals still need deployment and provider work.

**Decision (2026-11-03):** the owner approves every refund, not the earlier
percentage-based recommendation. The requester cannot approve their own request.

### D6. Discussion — who answers

**Security audit in progress:** migration 1310 restricts direct discussion writes,
keeps pending-body edits and audited staff moderation, blocks hard deletes and
unreviewed metadata changes, restricts replies to visible top-level posts, and
hides replies from other readers when their root is withdrawn. It also aligns
report visibility and enforces a 4,000-character limit for new database writes.
Existing content and older moderation actions are not retroactively validated.
Moderation also checks the displayed body and state atomically before applying
a decision; stale decisions fail. Further real PostgreSQL concurrency, hosted
deployment and moderation-policy/operational review are still required before
enabling.

**Progress, 2026-11-03:** Learner replies already go through the moderation
queue; course-author posts appear immediately. The author can now open the
live thread from the preview of a published lesson when discussion is enabled,
without enrolling as a learner. Readers can report a visible reply, and the report
writer checks the post visibility before accepting it. This does not itself approve the moderation
policy or turn the feature on; deployment and an end-to-end moderation review
remain necessary.

**Blocks** `learning.discussion` and `platform.moderation`. The thread, the report
route and the moderation queue all exist.

**Recommendation:** at launch, learners ask and *the course author answers*;
peer-to-peer replies off. A teacher with an audience behind them needs one queue,
not two. `teaching.qa_capacity` (a cap on open questions per teacher) becomes worth
building the day there are more than 30 learners on one course.

### D7. Companion and worship content — four decisions, one shape

**Owner choices:** suggest regional prayer methods only after verification, allow
changes, and calculate location on-device without saving it. Show a labelled
calculated Hijri date. Investigate Quran sources and their individual rights; do
not assume licensing or review.

An independent default-off `companion.hijri_date` display at `/companion/hijri`
uses the browser's Umm al-Qura civil calendar and device time zone. It labels the
method, midnight rather than sunset rollover, and the need to check local
announcements. Browser data may differ or be unavailable. This is a date display,
not a complete calendar, event schedule, or religious ruling. It is English-only;
translation, accessibility, date accuracy across supported browsers, and hosted
verification remain before enabling. `platform.calendar` remains CODE-gated.

**Started locally:** an independently switched, session-only counting tool is
available at `/companion/counter`. It offers count, undo and confirmed reset;
no count is saved to browser storage or sent to the platform. Reloading clears
it; browser back-navigation may temporarily restore the page. It prescribes no devotional text or number. The full prayer tools, ayah of the day, Quran sync and the full calendar are not implemented and
are now CODE-gated; any previously enabled values are preserved and require an
operator to review and turn them off. The counter is English-only and needs
translation and accessibility review; the counter and gates are not deployed.


An independent `companion.calculated_prayer_times` switch is default off.
`/companion/prayer-times` calculates estimates in page memory with the MIT-licensed
[Adhan JS](https://github.com/batoulapps/adhan-js) library. Users explicitly
choose method and Asr, choose a high-latitude rule where applicable, and confirm the device time zone;
coordinates come from permission-based browser location or manual entry and are
not sent to AyahSpring. The browser or OS may contact a location provider. The
library suggests Moonsighting Committee for the UK and North America; this is
not an authoritative region mapping. For a small set of device time zones, the
screen now offers an optional example method based on the documented library
recommendation (UK and North America) or the timetable comparisons below (Cairo,
Nairobi, Karachi and Singapore). A user must explicitly apply it; time zone is
not treated as proof of location or local practice. Other zones receive no
example. The user still selects Asr and any applicable night rule.
The Moonsighting Committee method has its own seasonal/high-latitude behaviour,
so the screen no longer asks for an ignored night-rule choice for that method.
Polar fallback is disabled; unavailable or inconsistent days explain why no
complete set is shown and direct learners to their local authority.
The tool rejects invalid or out-of-order results: a local Tromsø polar-night
probe produced an Asr later than Maghrib from the underlying library. The
calculation now checks neighbouring astronomical dates and selects a unique
candidate whose sunrise and Dhuhr fall on the device's civil day. This fixes the
previously refused Kiritimati test without shifting timestamps by 24 hours;
unmatched or ambiguous dates still fail closed. This check does not verify that
coordinates match the time zone. A test reproduces the
[upstream v4.4.6 Raleigh example](https://github.com/batoulapps/adhan-js/blob/v4.4.6/test/adhan.test.ts) and checks a New York DST boundary; these are not
independent scholarly or astronomical verification. A London Moonsighting
Committee example agrees with [one published timetable](https://hnco.org.uk/prayer-timetable/prayer-times-london)
but the source calculation and exact coordinates may not be independent.
Three Singapore dates (1 January, 15 April and 15 October 2026) were compared
with the [MUIS official 2026 timetable](https://www.muis.gov.sg/resources/islamic-calendar/):
at coordinates 1.3521, 103.8198 the Singapore estimate differs by at most one
minute in these samples, including sunrise and Maghrib. It is not the official
timetable; the tool links to MUIS when this method is chosen. One Nairobi MWL
example was compared with [a published timetable](https://www.prayertime.online/kenya/nairobi/)
and differed by at most one minute. The sources may use different coordinates,
rounding or shared calculation code. Two more 15 October comparisons used
[an Egyptian-method Cairo timetable](https://sajda.com/en/prayer-times/egypt/cairo/360630)
and [a Karachi-method, Hanafi timetable](https://hamariweb.com/islam/pt_city.aspx?id=1);
representative coordinates produced results within one minute. These are
third-party sources, not verified official timetables or evidence of independent
algorithms. The tests are samples, not proof of local
endorsement or worldwide accuracy. Do not silently adjust estimates to fit.
Tests also exercise six time zones, DST and high-latitude cases. An open display is cleared
when a date or zone change is detected (focus, visibility change or periodic
check); it does not recalculate itself.
A local headless Chromium component probe with simulated London geolocation and
clock exercised granted and denied location, selection and calculation, invalid
coordinates, midnight invalidation, polar rejection and the MUIS link. It used an
isolated React bundle with mocked location, not the authenticated Next route,
hosted browser, actual device location provider, or a screen-reader test. A
second local component probe exercised explicit suggestion acceptance and
clearing results after a method change. It is
not a production-readiness verification.
The real Next route was also exercised in a local Chromium browser against a
synthetic Auth/flag server: anonymous redirect, off/on/off, a simulated flag RPC
outage, a mocked location and calculation. The browser requests observed in that
probe did not contain its test coordinates. An already-open tool remained usable
after the flag was switched off until reload, which then hid it. The repeatable
`npm run test:prayer-route` checks the HTTP route's authentication redirect,
off/on/off and RPC-error fail-closed behaviour and no-store headers using synthetic
responses. Neither test proves real Supabase Auth, RLS, a real location provider,
hosted operation, network privacy under every browser extension, or a screen-reader
experience. The switch does not remotely revoke an already open page.
A local 360-pixel Chromium component preview with simulated London location
exercised the suggestion, location and calculation without horizontal overflow.
The check exposed a full-width checkbox; the confirmation now uses an inline
checkbox and clickable label. This is not a screen-reader or hosted-device test.
The repeatable `npm run test:prayer-component` bundles the real React component
into jsdom and simulates a successful location and calculation, a pending and
then denied refresh, a successful retry, and an unavailable location API. It checks
that refresh clears the old result, coordinates and time-zone confirmation and
that calculation cannot proceed without a new location. This is not a real
browser or location-provider test. A separate source-level regression checks
that the reset occurs before any browser outcome.

**Companion screens in the reader's language (2026-11-16).** The prayer tool,
the Hijri date, the private counter, their three pages and the three dashboard
cards were the last learner screens written only in English. Their 80 sentences
now live in the catalogue (`companion.*` in `web/src/lib/i18n/messages/en.ts`)
with a translation for each of the 50 other languages in
`web/src/lib/i18n/messages/companion.ts`. Dates, times and the accuracy figure
are formatted for the reader's language; the prayer names and the calculation
method names are proper names and are left as they are.
`web/src/lib/companion-i18n.test.ts` fails if a language is short a sentence or
if an English sentence is written back into a component, and
`npm run test:prayer-route` now renders the real route in Arabic (chosen by
cookie) and Swahili (asked for by the device) and refuses an English button on
either.

**The prayer tool in a real browser, and as a timetable (2026-11-16).** Until
now the tool had been run in Node and in a simulated DOM, never in a browser.
`scripts/companion-browser-smoke.mjs` drives Chromium against the real route:
typed coordinates and a granted device location both give the six Kampala times
`adhan` gives in Node for 15 October 2026 (5:23, 6:32, 12:36, 15:49, 18:39,
19:44, Muslim World League, standard Asr); a refused location leaves the fields
empty and typing still works; nothing is calculated without the time-zone
confirmation; and after the coordinates are entered the tab sends no request
that contains them, the synthetic backend receives none, and cookies, local and
session storage, IndexedDB and the cache hold none. Thirteen hours on, the
result is withdrawn because the date changed. The same script lays out all
three tools at 320, 390, 768, 1440 and 2560 pixels in English, Arabic, Tamil
and Swahili and fails on sideways scroll, clipped text or a control under 44
pixels. (Tamil took Burmese's place when Burmese was held for review, below;
Burmese is now the language the script uses to check the fallback itself.)

The rows used to read "Oct 15, 2026, 5:23 AM GMT+3" six times. They are now
clock times, with the date once in the heading and the zone and its offset once
in the summary. `web/src/lib/prayer-timetable.ts` keeps the two cases where that
would mislead: a time after midnight carries its own date (London on 21 June:
Isha is marked "Jun 22", from a real calculation), and on a day the clocks
change every row carries its own offset. The Hijri date is now written in the
reader's language; the calendar is requested as an option rather than a tag on
the locale, because a browser that does not know the language discards the tag
with it and would have printed a Gregorian date under a Hijri heading.

What this still is not: a real location provider (the script hands the browser
its coordinates), Safari or Firefox, the production build (`next dev`), real
Auth or RLS, or any judgement of a method. It shows a browser computes what the
library computes; whether the library's method is right for a place remains the
reader's and their community's decision, as the page says.

**No other page pays for them.** The layout serialises the reader's catalogue
into every page so client components can translate, and the companion sentences
are more than a third of all the words (about 7 KB in English, 18 KB in Burmese,
before compression). The first version of this change shipped them with every
page; the dashboard smoke test caught it by finding "Open prayer times" on a
page whose switch was off. The layout now sends `shellMessagesFor()` — the
catalogue without `companion.*` — and each companion page wraps its tool in a
second provider holding only `companionMessagesFor()`. A nested provider asks
the one above it for anything it lacks, so it can add sentences and never
remove one. The English source for these sentences is still in the shared
client script, where it is fetched once and cached rather than sent per page.

**What that does not establish.** Every one of these translations was written
by the builder and none has been read by a first-language speaker, so every
language still says so on `/language`. Confidence is uneven, and the screens
carry religious caveats where a wrong word matters more than usual:

- Reasonable confidence, still unreviewed: Arabic, Urdu, Persian, Dari, Turkish,
  Indonesian, Malay, Bengali, Hindi, French, Spanish, Portuguese, Swahili,
  Afrikaans, both Chinese scripts, Vietnamese, Thai, Filipino, Uzbek, Kazakh,
  Azerbaijani, Tajik, Kyrgyz, Turkmen, Tamil, Nepali.
- Low confidence, likely to contain wrong or unnatural wording: Wolof, Fulfulde,
  Bambara, Dhivehi, Tigrinya, Amharic, Oromo, Somali, Igbo, Yoruba, Hausa,
  Kinyarwanda, Luganda, Lingala, Malagasy, Chichewa, Shona, Sesotho, Zulu,
  Xhosa, Pashto, Sinhala, Burmese. The Wolof, Fulfulde, Bambara and Dhivehi
  texts in particular should be treated as placeholders that a speaker must
  rewrite, not as translations to correct lightly.

A self-review before commit found and fixed errors of exactly this kind: Hausa
said "seventy" for "one seventh", Swahili said "sunset" where the sentence is
about sunrise, Chichewa and Yoruba named the wrong fraction, Zulu and Xhosa had
lost the minus signs from the coordinate range, and the Amharic and Dhivehi
texts contained stray characters from other scripts. That those were found by
the author rereading is a reason to expect more that were not. **Before a
companion switch is turned on for a language in the low-confidence list, a
first-language speaker should read its 80 lines** through the existing
`/admin/translations` review loop. The switches ship off, so nothing here is
reachable until the owner turns one on.

**Held until a speaker has read them (owner's decision, 2026-11-16).** Asked
whether languages the builder cannot write properly should fall back to English
until a speaker reviews them, the owner said yes. The whole low-confidence list
above — twenty-three languages — now has its companion text *held*:
`web/src/lib/i18n/messages/held.ts` names them, and a reader in any of them gets
the prayer times, Hijri date and counter screens, and the three dashboard cards,
in English. For nineteen of them that is inside a navigation and footer that
stay in their own language; the other four are withheld whole (next paragraph
but one). The twenty-seven languages in the first list are served as before,
still unreviewed and still saying so.

- *Held is not deleted.* The drafts stay in `companion.ts`. Readers are served
  `CATALOGUES`, which leaves held keys out; the correction sheet (`/contribute`),
  the owner's queue and the audit read `WRITTEN`, which keeps them. A reviewer
  opening a held part sees the draft in each box and a notice that readers
  cannot see it yet. The companion tools are now a named part on that sheet.
- *The number tells the reader.* `/language` counts what is shown, so each of
  the nineteen reads 8% there (192 of 2443 sentences; it was 71% of 272, then
  64% of 302 when the learner dashboard was added in twenty-seven languages
  only, 59% of 325 with the course page, 55% of 347 with the lesson page,
  50% of 384 with the assessment page, 43% of 444 with the assignment page,
  39% of 494 with its files part and the assessment list, 38% of 506 with the
  list of dated classes, 36% of 527 with the report form on the lesson, 36%
  of 534 with the page for a wrong address, 35% of 544 with the notes about a
  recording that cannot play, 34% of 567 with the practice questions and the
  study tools, 33% of 581 with the sources card, 32% of 591 with the page for
  a page that broke, 28% of 677 with the lesson players and their saved-place
  messages, 27% of 700 with the discussion on the lesson page, 24% of 798
  with the account page and its profile form, 21% of 898 with the family
  pages and their forms, 20% of 977 with the buy page and its form, 19% of
  1020 with the page for closing an account, 18% of 1078 with the pages for
  a copy of your data, 17% of 1130 with the reading settings, 16% of 1199
  with the page for putting a copy back and of 1228 with the phone card,
  15% of 1315 with the merge screen, 14% of 1383 with the two sharing
  screens, 13% of 1434 with the two for inviting a friend and of 1514 with
  the pages of sponsored seats, 12% of 1568 with my orders and of 1665 with the notification centre, 11%
  of 1707 with the two plans pages and of 1736 with the page an account's
  plans are kept on, of 1769 with the policy pages and of 1814 with the
  institution page, of 1849 with the page that asks to teach, of 1854 with
  five sentences put back on the plans page, of 1864 with ten for
  notifications, of 1869 with five for telling of a changed document, of
  1871 with two for a plan given back, of 1901 with thirty for a school's
  code, of 1905 with four for an answer to an application to teach, 10% of
  1957 with fifty-two for the two discussion boards, of 2027 with seventy
  for the Translate button, a child's first password and the staff page for
  teachers, 9% of 2078 with fifty-one for a child's own login on the family
  page and of 2167 with eighty-nine for progress and achievements, then this
  8% of 2323 with a hundred and fifty-six for certificates, turning
  eighteen, a guardian's consent and the two pages where a certificate is
  checked, of 2357 with thirty-four for the public course page, then this
  with twenty-eight for live classes),
  in the reader's own
  language,
  with the existing sentence that the rest is in English. No new sentence was
  written for this, because it would have had to be written in the same
  twenty-three languages.
- *A held page says it is English.* The three companion pages carry
  `lang="en" dir="ltr"` while held, so a Pashto reader does not get
  English set right-to-left, and a screen reader does not read it in the wrong
  voice. Dates and times inside are still formatted for the reader's language;
  those come from the browser, not from the builder.
- *Releasing a language* is deleting its line in `held.ts` after a speaker's
  corrections for that part have been applied. It is a reviewed code change, not
  an admin switch: turning a companion flag on does not release anything.
- *The test that caused this is changed.* `i18n.test.ts` used to require every
  African language to be shown at 100%, which could only be met by writing
  sentences nobody could vouch for. It now requires every African language to be
  *written* whole and allows only a named hold to keep a sentence from a reader.
  (Relaxed once more for the learner dashboard: see the paragraph on it below.)
  `held-translations.test.ts` pins the rest: a hold can never take the
  navigation, sign-in or the language page; held text is English wherever a
  reader can meet it; and no learner page may read `WRITTEN`.
- *Checked in a browser.* `scripts/companion-browser-smoke.mjs` opens the three
  tools in Burmese: Burmese navigation, English tool, no message key and no
  Burmese sentence on the page, and the tool still calculates six rows. It does
  the direction check in Pashto, opens the correction sheet on the Hausa
  companion part (eighty boxes, each with the draft, and the notice; no notice
  on the Hausa navigation or on Swahili), and reads 20% on `/language` in Hausa.

**Four languages withheld whole (owner's second answer, 2026-11-16).** Asked
whether the rest of the interface in Wolof, Fulfulde, Bambara and Dhivehi should
fall back to English as well — their companion text was placeholder quality and
nobody had checked the rest — the owner said yes. Every part of those four is
now held (`[WHOLE_LANGUAGE]` in `held.ts`). A language with nothing left to show
is treated as one the site does not have:

- *It is not offered.* It is not a button in the picker (47 languages, from 51);
  `/api/locale` refuses it with the same 400 as an unknown code; a cookie set
  before it was withheld is ignored. `<html lang>` is never one of the four.
- *Asking for one is answered in English, every time* (owner's third answer the
  same day). The first version gave a phone sending `wo, fr, en` French, as for
  any language the site lacks; told of that, the owner chose English in every
  case. `chooseLocale()` now stops at the first preference the register knows:
  offered gives that language, withheld gives English and nothing further down
  the list is read, unknown is skipped. A stale cookie for one of the four gives
  English too, rather than handing the choice to the device. A device that lists
  French *before* Wolof still reads French. `/language` then prints the existing
  sentence that the device asked for a language the interface does not have yet.
- *It is still listed and still correctable.* `/language` shows each of the four
  under the coverage sentence at 0%, by its own name, linked to its correction
  sheet when the sheet is open. `/contribute` lists all 51 and opens any part of
  a withheld language with the draft and a notice that the language is not
  offered yet. The files are untouched: 272 sentences each.
- *What the site says about itself was corrected.* `/about` said the interface
  "speaks fifty-one languages"; it now says forty-seven are offered, names the
  four, and says where English is shown instead. The accessibility page listed
  Dhivehi among the right-to-left languages a reader can choose; it now lists
  five. Tests tie both sentences to the register.
- *Checked in a browser* (same script): a browser that had chosen Wolof gets an
  English page marked `lang="en"`; the picker has 47 languages and none of the
  four; Wolof is listed at 0% with its link; the route refuses it; a
  Wolof-then-French device gets English with that sentence, a French-then-Wolof
  device gets French, and a stale Wolof choice on a French device gets English;
  the sheet opens Wolof with its draft. (The device cases are real only since
  this change: the first version of the script set `Accept-Language` as an extra
  header, which Chromium's locale emulation overwrote, so its "Wolof then
  French" browser was in fact sending plain French. The header is now rewritten
  on each request, and a control case — Swahili first from a French-emulating
  browser must give Swahili — fails if that stops working.)

Releasing one of the four is the same kind of change as releasing a part:
replace `[WHOLE_LANGUAGE]` with the list of parts still unread (or delete the
line), after a speaker's corrections are in the file. Until the navigation,
sign-in and language-page parts have been read it cannot be partly released:
`held-translations.test.ts` refuses a language that is on offer with its frame
held.

**The learner dashboard is written in twenty-seven languages and in no other
(owner's "continue", 2026-11-16).** `/learn` was English inside a translated
frame. Its greeting, shortcuts, notices, empty state, course cards and carry-on
card are now thirty catalogue sentences (`learn.*`), written for the
twenty-seven languages with nothing held. For the twenty-three above nothing was
written: not a held draft, nothing.

- *Their readers get the whole dashboard in English*, marked
  `lang="en" dir="ltr"`, with Latin digits, inside navigation that stays in
  their language (or, for the four withheld, inside an English page).
- *The rule is named and tested.* `UNWRITTEN_WHILE_HELD` in `held.ts` lists the
  parts a held language may lack. The test that required every African language
  to be written whole now allows exactly those parts for exactly those
  languages; an unheld language must still have every sentence. The owner's
  audit panel does not list the 1,725 absent lines (75 for each of 23) as findings and says, in its
  list of what it does not check, that it leaves them out.
- *The correction sheet offers the part.* "The learner dashboard" is a part on
  `/contribute` for all fifty languages; for a held language each box opens on
  the English sentence, since there is no draft.
- *Still English on `/learn` in every language:* nothing, since
  2026-11-25. The streak strip, the live classes card and the memorisation
  card were the three parts that were; each is in the twenty-seven
  languages now, unreviewed, and each is behind a switch that is off. The learner-profile prompt shown to a new account is now
  translated on this page (seven more `learn.*` sentences) and, since
  2026-11-18, on `/account`, `/family` and the buy page, which is every page
  that shows it.
- *The public course page (`/courses/[slug]`), 2026-11-25.* The page, its
  enrol button and the card about who teaches are in the twenty-seven
  languages (`cpage.`, 34 sentences, unreviewed); the button says a refusal
  by the name `/api/enrol` gives it. The dated classes, saving for later,
  reviews and the sample lesson followed the same day (`cparts.`, 86
  sentences, unreviewed), each behind a switch that is off; nothing on the
  page is marked as English now. **Still English with no
  mark, on pages of their own:** saved courses, downloads, learning paths, asking a
  teacher, support, `/about` and the scholars' panel. *(All seven were
  written in the twenty-seven languages by 2026-11-27, unreviewed, and
  so was `/review`, the queue and a reviewer's place on the register
  (`review.`, 96 sentences, unreviewed), and on 2026-11-28 the page of
  one assignment, `/review/[assignmentId]` (`ra.`, 53 sentences and a
  54th on 2026-11-29 for a reviewer who is no longer verified,
  unreviewed), and since 2026-11-30 the two panels it shares with the
  staff pages as well (`vpan.`, below). Also on 2026-11-28, the top of
  the staff console, `/admin`: what is waiting, the queues, what a new
  platform still needs, the headings and the name of every staff screen
  (`staff.`, 89 sentences, unreviewed), and then the sentence beside
  each of its 43 links and the word for the console in the main
  navigation (`console.`, 44 sentences, unreviewed; they state what a
  screen will and will not do, so a speaker's reading matters more for
  them than for a heading), and then the owner's switchboard: the
  counts, the groups of flags, how each is gated, the switch and its
  refusals, the translation line and the revenue share form (`switch.`,
  53 sentences, unreviewed; sentences about money and about who may
  decide). **Still English there, and marked as English:** what the
  database writes: what a flag still needs, a group or a queue the page
  has no words for, and the database's own sentence when it refuses.
  Every other staff page is still English, with no mark. The same day,
  the teacher's dashboard, `/teach` (`teach.`, 63 sentences, unreviewed):
  everything but the takedown notice and its answer, the conduct card,
  the authorisations and the agreement, which stand in one block marked
  as English; the pages under `/teach` other than `/teach/apply` are
  still English with no mark. The same day, what an institution's
  administrators fill in on `/institution` (`iadm.`, 64 sentences,
  unreviewed; sentences about keys and about who may join). The same day,
  the desk for a school's codes on `/institution/seats` (`seat.`, 59
  sentences, unreviewed; sentences about a code being shown once and about
  withdrawing one somebody used). On 2026-11-29, the staff page for
  scholarly panels, `/admin/panels` (`pcon.`, 99 sentences, unreviewed;
  sentences about quorum, about dissolving a panel and about who can be
  seated; a panel's name, a person's name, a course's title and a recorded
  decision stay as written). The same day, by the owner's two answers: on
  a right-to-left page what was typed stands at the right with everything
  else, and a new course's address is its title in its own letters
  (migration 20261281166000, **not applied to the hosted project**, where
  such a course still gets a random address until the owner approves that
  step). Also on 2026-11-29, the staff page for the reviewer register,
  `/admin/reviewers` (`rreg.`, 105 sentences, unreviewed; sentences about
  a grant that is recorded and not in force, about a last day, and about
  what a declaration bars; a person's name, a qualification's title, a
  subject and a recorded reason stay as written).
  The same day, the staff queue of learner reviews,
  `/admin/course-reviews` (`crq.`, 35 sentences, unreviewed; sentences
  about what publishing and withdrawing do to a rating, and about a review
  changed after it was read), and one sentence on the course page
  rewritten in all twenty-seven because it was false (`cparts.revHeld`).
  And the staff desk for institutions, `/admin/institutions` (`idir.`, 108
  sentences, unreviewed; sentences about what an institution's
  administrators can and cannot read, about a price left empty, and about
  what to do when nobody knows whether an order was recorded; Dari made
  from the Persian by substituting words, and looked at less than any
  other).
  And the page that gives a course to a reviewer, `/admin/reviews`
  (`rasg.`, 52 sentences, unreviewed; sentences about an approval set
  aside, about a published course staying published until staff take it
  down, about who may not review what, and about what to do when nobody
  knows whether a review was assigned).
  And, on 2026-11-30, the two panels under a version of a course (`vpan.`,
  101 sentences, unreviewed): what the version needs before it can
  publish, what was checked and what changed in it, on `/admin/reviews`
  and `/review/[assignmentId]`. They are sentences about a waiver, about
  who may review a subject and about a change in a course's religious
  content; the words for "waive" in the Turkic languages, Tajik,
  Afrikaans and Filipino are the ones a speaker should look at first.
  The teacher's course page, `/teach/[courseId]`, showed the same panels
  in English until its own frame was translated the same day (below);
  they are in the reader's language there too now.
  And, the same day, a teacher's money (`tmon.`, 87 sentences,
  unreviewed): `/teach/earnings` and `/teach/payouts`, the form that asks
  to be paid and what it is refused with. One of them is the sentence
  about tax that a teacher ticks before asking (`tmon.formTax`); it is
  the first a speaker should read, in every language, and the form it
  belongs to is not drawn while `teaching.payouts` is off. Filipino keeps
  three English words (*finance*, *ledger*, *payout*).
  And, the same day, finance's side of the same requests (`apay.`, 93
  sentences, 66 of them written for it and unreviewed): `/admin/payouts`,
  its three forms and the refund hold. They are sentences somebody acts
  on with money; the one that says what recording a payment does and
  that it cannot be undone (`apay.payWarn`), and the one for when nobody
  knows whether it was recorded (`apay.eUnsure`), are the first a speaker
  should read. In Persian the title says معلمان and the page under it
  مدرسان; the other languages were not checked for the same.
  And, the same day, a teacher's page for one course (`tcrs.`, 94
  sentences, 81 of them written for it and unreviewed):
  `/teach/[courseId]`, its four cards, the rejected versions and the
  appeal. The sentence for when nobody knows whether something was saved
  (`tcrs.eUnsure`) and the one that says a rejection is not final
  (`tcrs.rejLede`) are the first a speaker should read. In Arabic the
  page says الإصدار for a version and the panels under it say النسخة.
  And, the same day, the curriculum builder on that page (`tcur.`, 82
  sentences, 70 of them written for it and unreviewed): sections,
  lessons, content, transcripts, sources, and sending a version for
  review; laid out for a phone of 320 pixels. The first a speaker should
  read are `tcur.newDraftNote`, `lockedPublished`, `previewsOff`,
  `trHint`, `nPreviewOff`, `srcLede` and `eLocked`. The states of a
  version and the kinds of content and of source are not copies: the
  builder asks `pcon.` and `lesson.` for them, so a hold on either of
  those for a language shows those words in English inside it. In Arabic
  the badge for a retired version says مسحوبة (from `pcon.`) and the
  sentence under it متقاعد.
  And, the same day, a teacher's dated classes (`tcls.`, 50 sentences,
  all written for it and unreviewed): `/teach/[courseId]/cohorts`, making
  a class, opening, closing and cancelling it, its places and the day
  joining closes; laid out for a phone of 320 pixels. The first a speaker
  should read are `tcls.closeSure`, `cancelSure`, `sizeHint`, `off`,
  `newLede` and `clock`. A class's states, its dates, its limit and when
  its registration closes are not copies: the page asks `course.` and
  `cparts.` for them, so a hold on either for a language shows those
  words in English inside it. The field a teacher fills in says "Joining
  closes" and the fact under a class says "Registration closes".
  And, the same day, the page of one class (`tros.`, 26 sentences, all
  written for it and unreviewed): `/teach/[courseId]/cohorts/[cohortId]`,
  who is in the class and how far each of them has got; laid out for a
  phone of 320 pixels. The first a speaker should read are `tros.what`,
  `copy`, `off`, `notYours`, `fewer` and `sheetNote`. A class's state and
  dates, a learner's enrolment, an age band and the count of lessons are
  not copies: the page asks `course.`, `cparts.`, `learn.` and `family.`
  for them. **The file a teacher downloads from that page is English in
  every language,** and so is what its route answers when it refuses;
  the page says the file is English. What a teacher sees when a copy
  cannot be recorded has not been looked at.
  And, the same day, a teacher's assignments (`tasg.`, 86 sentences, all
  written for it and unreviewed): `/teach/[courseId]/assignments`,
  making an assignment, opening, closing and cancelling it, the rule for
  revising, and marking; laid out for a phone of 320 pixels. The first a
  speaker should read are `tasg.closeSure`, `cancelSure`, `markHint`,
  `revHint`, `newLede`, `unscanned` and `off`. What a teacher does there
  has an address of its own (`/api/teach/assignments`) that answers by
  name; it still sends an English `message` beside the name, which the
  page does not print. **A piece of work is named by eight letters of
  its number and not by its learner,** as before. The changed
  `scripts/postgrest-contract.mjs` could not be run before the push.
  **Still English on the course page:** the import of an outline, the
  quiz drafts and the assessments, marked as English and said to be.
  Three other pages under a course (`live`, `reports`, `preview`) are
  still English.
  **Nothing on the site edits or deletes** a section, a lesson or a
  content once it is made, or renames, re-dates or deletes a class; the
  database has no function for it.
  For each of the nineteen languages that have something held, `/language`
  now counts 192 of 4366 sentences shown, 4.40%, and prints 4% (4280 before a teacher's assignments, 4.49%, when it first printed 4% where it
  printed 5%; 4254 before the page of one class, when it was 4.51% and still printed 5%; 4204 before a teacher's dated classes; 4122 before the curriculum builder; 4028 before a teacher's course page; 3935 before finance's desk; 3848 before a teacher's money; 3747 before the two panels; 3696 before the page that assigns reviews; 3588 before the desk for institutions; 3553 before the queue; 3550 before the one sentence added to `ra.` that day, 3551
  before the two that say what a suspension does); with the staff page for panels it was 5.57% of 3445, with
  the desk for codes 5.74% of 3346, with
  the administrators' cards 5.84% of 3287, with `/teach` 5.96% of
  3223. What those readers are shown did not get
  smaller; what is counted got bigger.)* The saved-courses list still
  prints the sentence a route sends.
- *Numbers and dates in the languages a browser has no data for,
  2026-11-25: fixed for four functions, measured and open for the rest.*
  Chromium 158 holds less language data than the server. For Kazakh, Uzbek
  and Azerbaijani it wrote "2026 M12 5 17:28 GMT+5", for Tajik, Kyrgyz,
  Turkmen and Nepali the English form inside a sentence in the language,
  and a Kazakh "4,3" as "4.3"; so did twenty held languages. Now
  `formatNumber`, `formatPercent`, `formatDateTime` and `formatDay` write
  twenty-seven languages from a generated table
  (`lib/i18n/thin-locales.ts`), the same on both sides, so
  `components/local-time.tsx` and the eighteen client components that
  format for themselves are right without being changed. **Checked:** the
  table against Node, 54,783 forms; Node against Chromium 158, 12,699
  answers in fifty-one languages with the browser's clock in UTC, Almaty
  and Kathmandu, none different (4,848 were, before); and the same
  12,699 on the build machine's Chrome 158, none different. **Not
  checked:** a whole page opened in one of these languages after the
  change; any browser that is not Chromium underneath; a speaker's eye
  on any of it.
  **Still different between server and browser, measured, not fixed:** a
  list joined with "and" (`family/said-list.tsx`, used by the restore
  form; nineteen languages), the names of countries in the phone form
  (twenty) and of languages (twenty-six), and the prayer tool, which
  writes its long date and its times with the browser's data (the date
  differs in all twenty-seven, the times in twenty-four). A zone is written as its distance
  ("GMT+3") even where Node has letters for it ("EEST" in Kazakh); that
  is deliberate, see `DECISIONS.md`.
- *Memorisation (`/hifz`), 2026-11-25.* The list, its form and its
  refusals are in the twenty-seven languages (`hifz.`, 58 sentences,
  unreviewed), behind `learning.hifz`, off. `/api/hifz` answers by a name
  and the board says it; what the database wrote is not printed. The name
  of a passage is what the learner typed; the example in the form
  ("Al-Fatihah 1–7") is the same in every language. Drawn in a browser at
  390 pixels in French, Arabic, Tamil, Swahili, Kazakh and English against
  a pretend backend; never against a real one.
- *The course page (`/learn/[enrolmentId]`) followed, on the same rule.*
  Sixteen `course.*` sentences in the same twenty-seven languages
  (`messages/course.ts`): the heading line, the carry-on card (the dashboard's
  words), the progress bar and the sentence under it, the two completion
  notices, the outline and the mark-complete control with its "could not
  confirm" message. Still English on it for every reader, and marked as
  English: the reasons a course is not yet complete (the database writes them
  in `evaluate_completion`), and the assessment, assignment and cohort lists.
  Titles a teacher wrote are shown as written. The assessment and assignment
  pages are not translated; the 404 page is English too. *(Since then the
  three lists, both pages and, on 2026-11-17, the 404 page have been written;
  the reasons a course is not complete are still English.)*
- *The lesson page (2026-11-17).* Same twenty-seven languages, twenty-two
  sentences: breadcrumb, state badges, headings, the kind of each material,
  the no-access sentence, mark complete, back to course, the previous/next
  bar. The length of a lesson comes from the runtime's locale data rather than
  from a sentence written here. **Still English for every reader, and marked
  as English:** the players and every saved-place and recovery message
  (including the long privacy notice for keeping a place on the device),
  and an open discussion. *The report form at the foot of
  the lesson was added on 2026-11-17:* twenty-one more sentences, the seven
  kinds of problem by name, and a sentence for each way sending can fail. The
  same form opened under an answer in the discussion is still English,
  because the discussion is. *The notes for a recording that cannot play
  followed the same day:* ten sentences, and the report form beside them is
  in the reader's language as well. *Practice questions, and the learner's
  own note and bookmark, followed too:* twenty-three sentences; a check or a
  save that fails is answered in the reader's language, never with the
  server's English sentence. *The sources card followed:* fourteen
  sentences, ten of them the kinds of source (Qur’an, hadith, tafsir, fiqh
  reference, fatwa and five more) named in each language by the builder.
  Checked over
  HTTP in six languages and in Chromium in Arabic and Tamil at three widths,
  on a synthetic backend; no button pressed, no real recording, and only a
  lesson with one video. *(Since 2026-11-18 the players are the reader's as
  well, and so is an open discussion, with the report form under each post:
  see the next two entries. No part of a translated lesson is English now.)*
- *The discussion on the lesson page (2026-11-18).* Twenty-three sentences in
  the same twenty-seven languages, **read by no speaker**; a held language
  reads it in English inside its English lesson. It ships switched off
  (`learning.discussion`), so today a learner still meets only the closed
  card. Written: the introduction that says learner posts are reviewed first,
  the badges on a learner's own held or withdrawn post, reply, report, ask,
  and a sentence for each way a post can fail (nothing written, too long,
  switched off meanwhile, the question no longer open for replies, signed
  out, refused, and not confirmed). A name the profile does not have is
  "Someone" in the reader's language. What people wrote keeps its own
  direction and its line breaks. **Fixed with it, in every language:** a
  half-written question was sent as a reply when a reply was opened; the
  writer of a reply that a moderator took down saw no mark on it and took it
  for published; the database's own sentence was printed to the learner; a
  post too long, or a reply to a withdrawn question, was answered "discussion
  is not open". **Not done:** a learner cannot edit or delete their own held
  post from this page (the database allows editing the wording while it is
  held); a post is not dated on the page; the moderator's reason for
  withdrawing a post is not shown to its writer; the teacher's and staff's
  moderation queue (`/admin/discussion`) is English. **Checked** over HTTP in
  English, Arabic, French and Hausa, and in Chromium in Arabic and French at
  320 and 1440 wide, where each failure is produced by a stand-in database
  answering with the migrations' own codes and sentences through the real
  route. **Not checked:** the real database refusing a post, row-level
  security on a real thread, a real moderator's decision arriving, or any
  language but those four in a browser.
- *The lesson players and what they say about a saved place (2026-11-18).*
  Eighty-six sentences in the same twenty-seven languages (`messages/
  player.ts`): what a browser that cannot play says, speed and repeat, every
  saved-place, conflict and recovery message, quality names, saving a lesson
  to the device, and each way those can fail. A held language reads all of it
  in English with the rest of its lesson. **This includes the notice a
  learner reads before letting this browser keep a temporary place** — who
  can see what is kept, what turning it off removes, that the account must be
  confirmed online first, and that the seven-day limit is cleared on a later
  visit. The builder recommended leaving that one notice English until a
  speaker had read it; the owner chose to translate it. **No speaker has read
  any of the twenty-seven, and consent given in those languages rests on the
  builder's wording until one has.** It is the first thing to put in front of
  a reviewer. The sentences are sent only to a lesson page that has something
  to play, not with every page, and are in no script. Dates in the saved-place
  panel are now written in the page's language with the time zone named;
  they were in the browser's own language with none. **Still English there:**
  "1080p — full HD" and "720p — HD", the list of lessons saved on a device,
  the player on the marker's review page and the staff's master player.
  Where the server answers with an English sentence and no code
  (`/api/media/playback`, `/api/media/download`, `lesson_download_standing`),
  another language gets the player's own shorter sentence, which says less
  about why. Checked over HTTP in Arabic, French, Hausa and Pashto, and in
  Chromium in Arabic and Tamil at 320, 390 and 1440 wide on a synthetic
  backend, where the player reaches only its "could not load your saved
  place" state and the choice about this browser is shown and off. **Not
  checked in any language but English:** a place being saved, the choice
  between two places, recovery after a reload, the audio player's speed and
  repeat controls, and saving to a device; the English of those is exercised
  by the four component tests and `media-resume-browser-smoke.mjs`, which the
  wording change did not break.
- *The page for a page that broke (2026-11-17).* `app/error.tsx`, ten
  sentences in the same twenty-seven languages; a held language reads it in
  English as a whole. It is drawn in the browser, so these ten are the only
  learner sentences sent with every page. Its sentence about a lesson now
  says a place is saved "about every ten seconds", which is what the player
  does; it said "at most a few seconds". **Still English for every reader:**
  `app/global-error.tsx`, shown when the frame around every page fails,
  because the frame is what knows the language. Checked in Chromium in
  Arabic, Hausa, Pashto and English at 320 and 1440 wide by making the
  account page fail on a synthetic backend; **not checked** in a production
  build, where the reference shown is the server's digest.
- *The account page (2026-11-18).* `/account` and its profile form,
  ninety-eight sentences in the same twenty-seven languages
  (`messages/account.ts`); a held language reads the page in English, whole,
  marked as English. **Unreviewed**, and this page describes what closing an
  account removes and keeps, what a download contains and who is told what:
  a reviewer of any language should be shown `account.closeBody`,
  `account.dataBody` and `account.dataRestore` early. **Still English on it
  for every reader, and marked:** the title of a document waiting for
  agreement. The phone card (switched off) is in the reader's language since
  2026-11-18 (`messages/phone.ts`, twenty-nine sentences, unreviewed; checked
  by `scripts/phone-route-smoke.mjs` on a stand-in that answers as if the
  switch were on). **`platform.phone_format` must stay off:** closing an
  account does not remove a stored number (`erase_my_account()` never
  touches `user_contact_details`) and `export_my_data()` does not include
  it. Both need a migration that has not been written. The merge screen
  (`/account/merge`, switched off) is in the reader's language since
  2026-11-18 (`messages/merge.ts`, eighty-four sentences, unreviewed;
  checked by `scripts/merge-route-smoke.mjs` on a stand-in that answers as
  if the switch were on and merges nothing). The owner decided on
  2026-11-18 that asking is answered the same way for every address **and**
  limited to five asks in twenty-four hours; migration
  `20261281146000_merge_request_privacy.sql` does both and stops telling the
  asking account anything about the other one. **`platform.account_merge`
  stays off on the hosted project until that migration is applied there.**
  A merge has never been run through the route against a real database.
  The two sharing screens (`/account/sharing` and `/share/invite/<token>`;
  inviting and accepting are switched off) are in the reader's language
  since 2026-11-19 (`messages/share.ts`, sixty-eight sentences, unreviewed;
  checked by `scripts/sharing-route-smoke.mjs` on a stand-in that answers
  as if the switch were on and shares nothing). Ending a share now works
  with the switch off, which the route used to refuse although the
  database allows it. **Still English there:** the invitation email itself,
  which `invite_learning_share()` writes in English in the database for
  every reader, and "A course" in place of a certificate's course title if
  the database ever returned none. No invitation has been sent, accepted
  or ended through these screens against a real database.
  The two screens for inviting a friend (`/account/referrals` and
  `/referral/<code>`; the programme is switched off) are in the reader's
  language since 2026-11-19 (`messages/refer.ts`, fifty-one sentences,
  unreviewed; checked by `scripts/referral-route-smoke.mjs` on a stand-in
  that mints nothing and discounts nothing). **Still English there:** the
  discount line on the buy page and the staff page, which read
  `lib/referrals.ts`. **Known and not fixed:** `my_referrals()` returns the
  letter "A" for somebody with no name (what is left of its own "A
  friend"), which the page shows as "A friend" in the reader's language, so
  a person whose whole name is the letter A is shown that way too; and a
  reward stopped by the yearly limit is told to the person who invited as
  "Bought a course" with no reward and no explanation beside it. No code
  has been minted, used or rewarded through these screens against a real
  database, and no discount has been taken off a real order.
  The page of sponsored seats (`/account/sponsorship`; sponsoring is
  switched off) is in the reader's language since 2026-11-19
  (`messages/sponsor.ts`, thirty-five sentences, unreviewed; checked by
  `scripts/sponsorship-route-smoke.mjs` on a stand-in that sponsors
  nobody). It now prints an amount in major units; it printed minor units,
  so 19.99 read as 1999. **The sentence about zakat is one of the
  thirty-five and no speaker or scholar has read any translation of it.**
  The two pages its links go to, `/sponsor` and `/sponsor/apply`, are in the
  reader's language since 2026-11-19 (forty more sentences in the same
  twenty-seven languages, `tmp-words/u23`, **unreviewed**; checked by
  `scripts/sponsor-pool-route-smoke.mjs`, with a browser in five languages).
  Their refusals have names and statuses and neither prints the database's
  words. **Still English there:** whatever staff wrote as a reason, which is
  printed as written; a course's title and a learner's name, which are
  theirs; and the staff desk. **Not exercised:** a real request, decision or
  pledge through either page; the other twenty-two languages in a browser.
  A learner's name with brackets in it is drawn out of order in the
  right-to-left chooser (an `<option>` cannot hold a `<bdi>`).
  **Known and not fixed:** nothing in the product tells a sponsor how to
  pay a pledge; the page now says only that it collects no payment and
  that staff record one when it arrives. **Since 2026-11-19 a pledge can be
  paid through checkout** (`/account/sponsorship/pay/<id>`, migration
  `20261281147000_sponsorship_checkout.sql`, five more sentences in the
  same twenty-seven languages, unreviewed): where both switches are on and a
  payment service can collect exactly the pledge's amount, the page links
  there and says nothing is taken until the sponsor pays. **Not shown by any
  test:** a real provider or a real callback. The pay page was opened in a
  test browser in five of the twenty-seven languages. **Known:** a sponsored seat pays the
  teacher no share, by hand or at checkout, because neither path writes
  earnings; no tax or transfer fee is added to a pledge; the order a pledge
  is paid through has one line and no product, and `/orders` (in the
  reader's language since 2026-11-23) shows it by the line's own English
  title; money that arrives for
  a pledge called off in the meantime is recorded in the audit trail and,
  since later the same day, drawn first on the staff desk
  (`/admin/sponsorships`), which cannot tell whether the order has since
  been refunded and says so; a line cannot be marked as dealt with. The migration is on the
  hosted test project since 2026-11-19, with both switches off. No request, pledge or recorded
  payment has been read through this page from a real database.
  **The pages it links to** are in the reader's language: `/policies`,
  `/institution` and `/teach/apply` since 2026-11-23 (see their own entries
  below), and `/account/password` and `/forgot-password` from an earlier
  unit. *(Corrected 2026-11-24: this line said the two password pages
  were still English. They were not: both ends of a reset were translated
  together, as `DECISIONS.md` records, and `/forgot-password` was read again
  in Arabic, Swahili and Hausa on the day of the correction. The one
  sentence there that is not translated is the sign-in service's own
  refusal of a new password, shown as it arrives on purpose.)*
  (`/notifications` is in the reader's language
  since 2026-11-23, `messages/notify.ts`, forty-two sentences, unreviewed;
  the text of a stored message is still the English the database wrote, and
  the page says so. Checked by `scripts/notifications-route-smoke.mjs` on a
  stand-in. **Not exercised:** a notification written by a real payout or
  class and read through it.)
  The preferred-language field is stored and read by nothing; the page now
  says so under the field, and whether to wire it or remove it is undecided.
  On a wide screen the page is one 42rem column at the start of the line with
  the rest of the width empty; that was not changed here. Checked by
  `scripts/account-route-smoke.mjs` on a synthetic backend: HTTP in English,
  Arabic, French, Hausa, Pashto and Wolof, five ways of signing in, and every
  refusal of the profile route; Chromium in English, Arabic and Tamil at 320,
  390 and 1440 wide, and the form pressed in Arabic through two typing
  mistakes, a database refusal, a good save and a lost connection. **Not
  checked:** a real database or row-level security (the stand-in enforces
  nothing, so "limited to the signed-in account" is the request the page
  makes, not a rule that was tested), the cards behind switches (sponsoring,
  inviting, applying to teach, the phone card), an account that signs in by
  phone code, a closed or suspended account in a language other than
  English, and any of the other twenty-four languages in a browser.
- *Where the owner said things stand (2026-11-23; reconciled with D9 on
  2026-12-01).* **Not ready for clients**: the owner's words are that a lot
  still needs adjusting and adding. The 2026-11-23 statement said the initial
  client-facing release should be free; real-money collection must wait for a
  registered business and a live payment account. D9 sets the acceptance
  baseline to at least one teacher and at least one course, with one complete
  learner journey and one successful paid checkout in a sandbox, with no live
  charge. The broader pilot requires at least two teachers and at least two
  courses; the one/one baseline does not satisfy the broader-pilot requirement.
  This does not authorize live collection or revise the free-release statement. **Asked for and not built yet:** notifications stored as what
  happened and its values, so
  that they can be said in the reader's language (a migration to four functions);
  telling somebody at their next visit, or by a notification, that a policy
  has a new version, and never on a page that is already open; the database
  refusing an agreement to a version the reader was not shown. (Both built
  on 2026-11-24; see the two entries below.)
- *A changed policy told at the next opening (2026-11-24).* Somebody signed
  in who agreed to a document that has since changed is told by a notice
  under the page, asked for once each time the application is opened (a
  tab), and by a section at the top of `/notifications`. A version published
  during a session is not announced on it. The notice can be put away for
  those versions on that device. Agreeing sends the version the page showed,
  and the database refuses when that is not the one in force (migration
  356). Five more sentences, **read by no speaker**. **Not done:** the
  migration is not on the hosted test project; the document is still
  English in every language; the notice does not come back after it is put
  away, even though the agreement is still owed (the document's page,
  `/account` and `/notifications` say it); it is not a kept message, so it
  has no unread mark and is not in the export; a device that keeps nothing
  asks on every page. **Not checked:** two people at the same instant (the
  suites run on one connection); a screen reader; the other twenty-four
  languages in a browser; a real database through PostgREST, except for the
  one refusal the contract workflow asks for.
- *Notifications said in the reader's language (2026-11-24).* A message
  written from now on is kept as what it is made of (migration 355) and
  `/notifications` says it in the reader's language: ten more sentences in
  `messages/notify.ts` and one rewritten, **read by no speaker**. An amount
  is now said as money; the stored English sentence prints the figure in
  minor units, which is a hundred times too many for a currency with cents.
  **Not done:** the migration is not on the hosted test project; a message
  already written stays English (its amount and its reason exist only
  inside its sentences); a reason somebody typed is shown as typed, in
  whatever language they typed it; the two reminders still take a plan's
  name off the end of an English title; the export of a person's data
  still carries the English sentences and not the facts. Checked by the
  database suites (each writer's facts, the new function's privileges), a
  test that each rewritten function is its earlier definition plus the
  facts, and `scripts/notifications-route-smoke.mjs` on a stand-in in
  English, Arabic and French. **Not checked:** against a real database
  through PostgREST; the other twenty-four languages on the page.
- *The plans page's specifics (2026-11-23).* Back on `/subscriptions` at the
  owner's word: when the paid period began, which kind of place each learner
  is in, a child's ages, and what Plus adds. Five more sentences in
  `messages/subs.ts`, **read by no speaker**. What Plus adds is said only
  while saving lessons is switched on. Checked by
  `scripts/subscriptions-route-smoke.mjs` on a stand-in, in English and
  Arabic over HTTP and in a browser at three widths. **Not checked:** a real
  plan or a real family; the other twenty-five languages on the page.
- *Applying to teach (2026-11-23).* `/teach/apply` is in the reader's
  language for the twenty-seven languages with nothing held
  (`messages/tapply.ts`, thirty-five sentences, **read by no speaker**) and in
  English, marked, for the nineteen: the rule that applying is not being
  appointed, the four boxes and what is wrong with each, an application that
  is waiting, refused, taken back or approved, and applications being closed.
  **Not translated, for any reader:** what the applicant wrote and the note
  the owner leaves. They are shown as written, and the page says the owner
  reads an application untranslated. An owner who reads only English
  receives whatever language the applicant wrote in; nothing tells the
  applicant which languages the owner reads.
  **The staff queue that answers an application (`/admin/teachers`) is in
  twenty-seven languages since 2026-11-24**, fifty-five sentences read by no
  speaker; a refusal from its route is still an English sentence, shown
  beside a translated one and marked as English.
  **A Translate button and a child's login from twelve (2026-11-24,
  migrations 361 and 362, switched off, not on the hosted test project).**
  Under a board post, a support message, a reported post, a held lesson
  post, an application to teach and the answer to one, a signed-in reader
  can press Translate; a machine's translation is drawn under the original
  with a line that says so. The service is Google Cloud Translation, and
  **no request has ever been made to it from this code**: the key, the shape
  of the request and Google's names for the languages are unchecked against
  Google. **Before the switch is turned on:** a key on the server; a privacy
  notice that says text a reader asks to translate is sent to Google (not
  written; a new version of a published policy is the owner's to word); a
  look at the two limits. No translation is stored, so the same post
  translated twice is paid for twice. Seventy sentences in twenty-seven
  languages, **read by no speaker**: thirteen for the button, two for a
  child choosing a password, fifty-five for `/admin/teachers`, the first
  staff page in the reader's language. **The other staff pages are still
  English.** A child's own login is now for twelve and over: `14-17` open,
  `11-13` with the guardian's recorded yes and no date of birth, younger
  refused; existing logins kept. The child is sent to choose their own
  password at first sign-in, and that redirect **is not run by any test**:
  no test here signs in through the form. The card on the family page that
  makes a login is still in English. Whose password is in force is noted by
  a trigger on Supabase Auth's own table, unchecked against hosted Auth.
  Checked by `scripts/translate-route-smoke.mjs` and
  `scripts/family-route-smoke.mjs` on synthetic backends (the first with a
  stand-in for Google), over HTTP and in a browser, and by
  `supabase/tests/translate_button.test.mjs` and `child_login.test.mjs`
  against the real migrations.
  **Two discussion boards (2026-11-24, migrations 359 and 360, switched off,
  not on the hosted test project).** `/discuss`: one board for students
  with a class somebody paid for and one for teachers, each under a username
  of the writer's choosing, with a staff queue at `/admin/boards`. Fifty-two
  sentences in twenty-seven languages, **read by no speaker**; four of them
  are the promise the boards make about who can find out who wrote a post.
  **What people write** is shown as written; since migration 361 a reader
  can ask for a machine translation of it when that switch is on. The staff
  queue is in English.
  **Answered by the owner on 2026-11-25 and built (migration 363, not on
  the hosted test project):** what somebody wrote on a board stays out of
  their data export, and the export and `/account/export` say so; a
  reported post is counted on the owner's home page and on no other
  role's, and no message is sent, so the owner has to open `/admin` to
  find out. Governance can still moderate and is not given the count.
  **Before either switch is turned on, these are not built:** there is no
  search, no editing of a post, and no way
  to follow a thread; a username cannot be changed after the first post, and
  one family sign-in has one username whoever is typing.
  **Under 18:** a child without a login of their own gets in through the
  family account that looks after them, when the child has a paid class.
  That is the builder's reading of "the same as adults" and has not been
  put to the owner as a question; `DECISIONS.md` says what follows from it.
  Checked by `scripts/boards-route-smoke.mjs` on a synthetic backend in
  which every username, post and reason is invented, over HTTP and in a
  browser, and by `supabase/tests/discussion_boards.test.mjs` against the
  real migration. Not checked: anything on a hosted database; a real
  second person; twenty-four of the languages on any page.
  **Telling the applicant when an answer comes (2026-11-24, migration 358,
  not on the hosted test project):** deciding now writes the applicant one
  message on `/notifications`, said in the reader's language: the outcome,
  and that what was written with it is on the application page. The owner's
  reason is not copied into the message. The page promises a message only
  when the database says this person will get one; a reader who switched the
  kind off, or a database without the migration, is told no message is sent.
  Four more sentences, **read by no speaker**. Nothing is sent outside the
  site. **Not built:** telling the owner that an application arrived.
  Keeping what was typed if the page is left before
  sending. A limit on the box for qualifications in the database (the form
  stops at 4,000 characters; the table has only a minimum).
  Checked by `scripts/teach-apply-route-smoke.mjs` on a synthetic backend in
  which every applicant, sentence and answer is invented: HTTP in English and
  Arabic and one held language; signed out; open and closed; each of the four
  states of an application, with and without a note; five ways the read can
  fail; twelve typing mistakes and every sentence sending and taking back
  raise, as the route answers them; Chromium in English, Arabic and Tamil at
  320, 390 and 1440 wide, and the form and the button pressed in Arabic at
  390. **Not checked:** a real database, row-level security or the table's
  own constraints (`supabase/tests/teaching_applications.test.mjs` runs
  those, not this); the flag being on anywhere (it is off); twenty-four
  languages in a browser; a screen reader announcing the sentence under a
  box.
- *The institution page (2026-11-23).* What a member reads on `/institution`
  is in the reader's language for the twenty-seven languages with nothing
  held (`messages/inst.ts`, forty-five sentences, **read by no speaker**) and
  in English, marked, for the nineteen: whether their address could join and
  what joining adds to the counts, the institution's name and when they
  joined, the counts between two dates, the table by course, the file, and
  leaving.
  **Still English, for every reader:** the headings inside the file; an
  institution's and a course's own names; what staff or an administrator
  typed. (The two pages this one links to were English until 2026-11-24;
  see the next item.)
  **The three cards an administrator fills in (2026-11-28)** — how it
  looks, the domain, the keys — and the line about seats above them are
  in the reader's language for the same twenty-seven (`messages/iadm.ts`,
  sixty-four sentences, **read by no speaker**), and saving, claiming,
  creating a key and revoking one are answered by name with a sentence
  for each of thirteen names. Four things the table refuses with no name
  are named before the database is asked. A record to publish and a new
  key are shown whole on a phone.
  **Not built:** the enrolments by month on the page (the database returns
  them and they are in the file, under an English heading); a member being told which institution their address matches before
  they press Join (the board does not say).
  Checked by `scripts/institution-route-smoke.mjs` on a synthetic backend in
  which every institution, course and number is invented: HTTP in English
  and Arabic and one held language; signed out; could join, no match and
  joining closed; a member and an administrator; each read that can fail;
  both refused pairs of dates; every sentence joining and leaving raise as
  the route answers it; Chromium in English, Arabic and Tamil at 320, 390
  and 1440 wide, and both buttons pressed in Arabic at 390, with the file
  read back; since 2026-11-28 the administrator's cards in all
  twenty-seven languages at 320 with the largest text, and used in Arabic
  at 390 through every refusal, with the connection cut, a key made,
  shown once and gone when the page is opened again. **Not checked:** a
  real database or row-level security (that a member receives no domains
  or keys is the database's code, run in
  `supabase/tests/institutions.test.mjs`, not here); the SQLSTATE each of
  the four functions raises (typed into the stand-in); a real
  institution's logo; a record checked in real DNS; a member's half in
  twenty-four of the languages in a browser.
- *A school's code, and what a school bought (2026-11-24).* `/institution/claim`
  is in the reader's language for the twenty-seven languages with nothing
  held (`messages/inst.ts`, thirty more sentences, **read by no speaker**)
  and in English, marked, for the nineteen: the form, who the course is for,
  each refusal, what the school sees and that it can withdraw a code. On
  `/institution/seats` the heading, what a member is told, codes being
  switched off and a read that failed are in the reader's language.
  *(2026-11-28)* **The administrator's desk on `/institution/seats` is in
  the reader's language too** (`messages/seat.ts`, fifty-nine sentences,
  **read by no speaker**): orders, making codes, withdrawing one, how a
  school buys. Making and withdrawing are answered by name, and when no
  answer came the desk says it does not know, not that nothing happened.
  **Still English, for every reader:** a course's own title, and what
  staff or an administrator typed (a reference, a note, a reason).
  **Not checked for the desk:** a real administrator's session, row-level
  security or the two functions themselves from the app (their refusals
  are typed into the stand-in; the functions are run by
  `supabase/tests/institution_seats.test.mjs`, not by this); paper (the
  print rules are asked about in Chromium's print mode; nothing was
  printed); the desk in a browser in any language but Arabic and, for one
  screen, English; Firefox and WebKit.
  **Not built:** a school's name on the page where its code is used (the
  database returns only the course); telling a learner that the school
  withdrew their code, other than the course no longer opening; a way to
  move a used code to another learner (a code is one learner, once; the
  school withdraws it and gives another).
  *(2026-11-29)* **The staff desk on `/admin/institutions` is in the
  reader's language** (`messages/idir.ts`, 108 sentences, **read by no
  speaker**) and was rewritten: open an institution, check a domain,
  change an administrator, record an order. *What was wrong with it:* the
  form that records an order was imported by the page and drawn nowhere
  from 2026-10-28, so no order could be recorded from the site at all;
  governance was shown no form for the domain check the database allows
  it; a price was multiplied by a hundred whatever the currency (and the
  function that prints one, `seatPriceSentence()`, divided by a hundred),
  so a price in shillings or dinars would have been recorded wrongly had
  the form been reachable; the page said seats could not be bought. The hosted
  project held no institution and no order on that day, so nothing
  recorded is wrong.
  **Not checked:** a real owner's session, row-level security or any of
  the seven functions from the app (their refusals are typed into the
  stand-in; the functions are run by `supabase/tests/institutions.test.mjs`
  and `institution_seats.test.mjs`); any button in a browser; the page at
  320 pixels; a record looked up in real DNS (a person does that, and
  types what they found).
  **Closed, and on the hosted project since 2026-11-29:** *an order written
  down twice is twice the codes.* The form sends how many orders the
  institution had, and the 376th migration
  (`20261281169000_compare_what_was_read_under_the_lock.sql`, on the
  owner's "do the migration") has the database compare that count under
  the institution's lock: two presses that arrive together are judged one
  after the other and the second is refused. Nothing in the database is
  unique on an invoice reference, and rightly (one invoice can pay for two
  courses). The same migration closes the same gap in the staff queue of
  learner reviews. Its hosted job ran once, approved by the owner (run
  `46298259163`; `docs/deploy/README.md`), and the look-first half the
  application kept for a database without the migration was taken out the
  same day: `recordSeats` and `decideHeldReview()` ask once, and a
  database that has no function for the argument is a refusal, never the
  older two statements. What the migration does not stop: the same order
  recorded twice on purpose, from a page read again in between; there is
  no page that removes an order. **Not seen:** either function called on
  the hosted project. The job put them there and compared them line for
  line with the tested database; it decided no review and recorded no
  order, `commerce.institutions` is off there, and no browser has pressed
  either button.
  **Not built:** no page shows a recorded price to anybody. The owner
  types it, the database keeps it, and neither this page nor the school's
  desk prints it (`seatPriceSentence()` is English and is called by no
  page).
  **Still English:** the requirement panel and the panel of checks
  (shared by `/admin/reviews`, `/review/[assignmentId]` and
  `/teach/[courseId]`; on the first two they sit inside a mark that says
  they are English, and the rest of each page is in the reader's
  language; `/admin/reviews` since 2026-11-29); the ijazah console.
  Checked by `scripts/seats-route-smoke.mjs` on a synthetic backend in which
  every school, course, learner and code is invented: HTTP in English and
  Arabic and one held language; signed out; an account on its own and a
  family; a family that could not be read, four ways; a member, an
  administrator, not joined, and a reply that could not be read, four ways;
  nine shapes that are not a code and five that are not a learner, which
  reach no database; each of the nine sentences `claim_institution_seat()`
  raises, as the route answers it; a refusal with no name and no answer at
  all; Chromium in English, Arabic and Tamil at 320, 390 and 1440 wide, and
  the form used in Arabic at 390. **Not checked:** a real database or
  row-level security (that a code works once, for a learner the account may
  act for, is the database's code, run in
  `supabase/tests/institution_seats.test.mjs`, not here); a real code used
  through this page anywhere; the flag being on anywhere (it is off); the
  administrator's desk being pressed; twenty-four languages in a browser.
- *The policy pages (2026-11-23).* `/policies` and `/policies/[slug]` are in
  the reader's language for the twenty-seven languages with nothing held
  (`messages/policy.ts`, thirty-three sentences, **read by no speaker**) and
  in English, marked, for the nineteen.
  **The documents themselves are English for every reader:** title, summary,
  change note and text, shown as the owner wrote them and marked as English,
  with one sentence on the page saying so. A reader with no English is
  therefore asked to agree to a text they cannot read. Translating a policy
  is a decision about which text binds, and is the owner's.
  **Agreeing is checked against the version on the page, with one gap left.**
  The route refuses when the live version is not the one the page showed.
  If the owner publishes in the instant between that check and the write,
  the agreement is recorded for the newer version and the page says so.
  Closing that needs `accept_policy()` to take the expected version: a
  migration, **not written**.
  **Not built:** earlier versions for a reader to look back at; a translated
  document; anything on `/admin/policies`, which is unchanged and English.
  Checked by `scripts/policies-route-smoke.mjs` on a synthetic backend in
  which every document is invented: HTTP in English, Arabic and Hausa,
  signed out and signed in; each read that can fail, one at a time; a draft,
  a document for reading only and one that asks for agreement; each of the
  writer's three sentences as the route answers it, and a version that is
  not the live one; Chromium in English, Arabic and Tamil at 320, 390 and
  1440 wide, and the button pressed in Arabic at 390, including a version
  published while the page was open. **Not checked:** a real database (the
  stand-in refuses only what it is told to); that a signed-out visitor is
  allowed to read the register by the real grants; the teacher dashboard's
  use of the same button, other than that it compiles; the seven real
  documents on these pages; twenty-four languages in a browser.
- *The page an account's plans are kept on (2026-11-23).* `/subscriptions`
  is in the reader's language for the twenty-seven languages with nothing
  held (`messages/subs.ts`, **read by no speaker**)
  and in English, marked, for the nineteen. No plan has been sold anywhere,
  so no reader has seen a card on it. **Still English on it for every
  reader:** a plan's own name, the names of the subject and the product it
  opens, and the shelf names Basic and Plus, marked as English.
  **What cancelling a paid plan does today is very little, and the page says
  so:** the database keeps the access that was paid for until the period
  ends, returns nothing, and stops anybody else being added. Nothing renews,
  so there is no later payment for cancelling to stop.
  **Built locally:** an active billing-account member can remove one learner
  from an active or cancelled subscription while its paid period is still
  current. The writer releases only that learner's allocation, revokes only
  their active/suspended grants sourced by this subscription, records grant
  events and a governance audit event, and leaves course progress, independent
  grants, other learners, subscription status and the paid-through date
  unchanged. It is repeat-safe. Whole-plan refunds remain a separate `/orders`
  operation and still end the whole plan. Apply the local migration before
  enabling the route on a deployment.
  **Not built:** renewal; a refund request from this page (refunds remain
  separate on `/orders`); a success sentence saying "added" or "cancelled"
  (the card changes instead, and is marked to be read out).
  **A recorded reason nobody wrote.** An order cancelled before it was paid
  is stored with the sentence "Cancelled by the buyer before payment. No
  reason was asked for." in the column where a subscriber's reason goes,
  because the writer refuses a cancellation with none. Anybody reading
  cancellation reasons later should expect it.
  Checked by `scripts/subscriptions-route-smoke.mjs` on a synthetic backend
  in which no money exists: HTTP in English and Arabic, a held language marked
  in English, each read that can fail, six plans in six states, named refusals
  from the add, remove and cancel writers, and Chromium in English, Arabic and
  Tamil at 320, 390 and 1440 wide. In Arabic at 390, add, per-learner removal,
  unpaid-order cancellation and paid-plan cancellation are exercised. The
  browser checks are optional when the responsive browser variables are set.
  **Not checked here:** hosted Supabase Auth/RLS or concurrency; the row
  policies that decide which plans and learners a reader sees; two people
  adding to the last place at once; twenty-four languages in a browser.
  `supabase/tests/subscriptions.test.mjs` separately exercises the local
  PostgreSQL-compatible harness, not the hosted project.
- *The plans pages (2026-11-23).* `/plans` and `/plans/[id]` are in the
  reader's language for the twenty-seven languages with nothing held
  (`messages/plans.ts`, forty-two sentences, **read by no speaker**) and in
  English, marked, for the nineteen. Both are closed while
  `commerce.subscriptions` is off, which is how the platform ships, so no
  reader has seen either. **Still English on them for every reader:** a
  plan's own name and description, the names of the subject and the product
  it opens (all typed by staff, shown as written), and the two shelf names,
  Basic and Plus, which are marked as English. `/subscriptions`, which both
  link to and where a waiting order is cancelled, is in the reader's
  language since later the same day (below).
  **Not built:** renewal (a plan ends when its period does, and the pages
  say so); a retry of a plan order whose payment failed (the buyer cancels
  the waiting order on `/subscriptions` and starts again, and the page says
  that rather than "try again"); a discount code on a plan; tax or a fee on
  a plan; a trial; and **the 14-day withdrawal question** the course buy
  page asks a buyer in the EU, EEA or UK. The plan page does not ask it and
  the old one did not either, so a plan sold to such a buyer starts with the
  right to withdraw intact and nothing recorded about it. **The owner decided
  on 2026-11-23 that a plan asks nothing, and on 2026-11-24 that such a
  buyer gets the money back when they ask within fourteen days.** The
  database already gave them the fourteen days to ask in; since migration
  357 a refund in full ends the plan, for every learner on it, at that
  moment. Both plan pages and `/subscriptions` say so to a buyer whose
  account is in one of those countries or has no country. **Not done:** the
  refunds policy does not say it (a new version is the owner's to approve);
  a refund in part ends nothing and leaves the plan running; what a learner
  enrolled in under the plan is left as it was.
  Checked by `scripts/plans-route-smoke.mjs` on a synthetic backend and a
  synthetic provider, in which no money exists: HTTP in English, Arabic and
  Hausa; each read that can fail, one at a time; a visitor's prices and an
  account's; each of the order writer's twelve sentences as the route
  answers it; Chromium in English, Arabic and Tamil at 320, 390 and 1440
  wide for the list, and the form pressed in Arabic at 390. **Not
  checked:** a real database (the stand-in refuses only what it is told to,
  so which price an account may be charged is the page's reading of the
  writer's rule, compared with the migration by a person and not by a
  test); a plan order turning into access; a payment arriving for a plan; a
  price in a currency with decimals through a real provider; two services
  at once; twenty-four languages in a browser.
- *The family pages (2026-11-18).* `/family`, its three forms (create a
  family, add a child, the adult's own card) and `/family/[childId]`, a
  hundred sentences in the same twenty-seven languages
  (`messages/family.ts`); a held language reads both pages in English, whole,
  marked as English. **Unreviewed**, and these pages tell a parent what
  happens to a child's record and to their own learning: a reviewer of any
  language should be shown `family.leaveNote`, `family.adultWhyAlone`,
  `family.adultWhyNone`, `family.childNote` and the three "could not confirm"
  sentences early. Words a reviewer should look at for sense as well as
  grammar: "guardian" (`family.roleGuardian`), "removed" for a membership
  that was revoked, and the counts in Arabic, Urdu and others, which are
  written "label: number" so that one sentence serves every plural form.
  **Still English on them for every reader, and marked:** the declaration
  card (see `DECISIONS.md` for why it is not simply translated) and the
  streak strip; both are behind switches that are off. A course with no
  title reads "Untitled course", which is English.
  **A child's own login is in the twenty-seven languages since 2026-11-25**
  (`child-login-card.tsx`, fifty-one sentences, `family.login*`, read by no
  speaker): making a login, setting a new password, detaching it, and
  seventeen refusals said by name; the card no longer prints a sentence the
  server wrote. Behind `family.child_login`, off. The sentence a guardian
  declares a child's age with (`family.loginConfirmTwelve`) stays
  translated by the owner's decision of 2026-11-25 (`DECISIONS.md`); it
  should still be read by a speaker of each language before that switch is
  turned on, and none has. Checked
  over HTTP in English, Arabic and Tamil and in a browser at 390 px in
  Arabic and Tamil up to the route's "no service key" answer; **not
  checked:** a login made, reset or detached, because no script has the
  service key.
  Linked from here and English when this page was written:
  `/family/guardians`, `/handover`, `/progress` and the certificates. Since
  2026-11-25 all four are in the twenty-seven languages, unreviewed; the
  sheet of one certificate stays English on purpose, with a note saying so.
  Checked by `scripts/family-route-smoke.mjs` on a synthetic backend: HTTP in
  English, Arabic, French, Hausa, Pashto and Wolof; the first visit with no
  family; the four states of the adult's card; the declaration card asked
  and made; one learner's page with four courses in three groups and an
  empty one; and, with `learning.paths` off and on, child-only and shared-path
  summaries using required courses (the `learner_across_courses()` reply is
  synthetic, so this is not an RLS test); and every refusal of the three
  routes with its name and status.
  Chromium in English, Arabic and Tamil at 320, 390 and 1440 wide on both
  pages, the add-a-child form and the adult's card pressed in Arabic and the
  create form in French, each through refusals, "could not confirm", and a
  good write; a lost connection on the add-a-child form. **Not checked:** a
  real database or row-level security (the stand-in enforces nothing; that a
  billing-only member sees no children is the database's rule and was not
  exercised here); the streak strip, which the stand-in never returns; a family with more than one household on the
  account; the declaration button pressed; the other twenty-four languages
  in a browser; and whether the database really raises the sentences the
  codes are chosen from in every case — that is read from the migrations by
  hand, and a reworded `raise exception` would turn a named refusal into
  "That did not work" without failing a test.
- *The buy page (2026-11-18).* `/courses/<slug>/buy` and its form,
  seventy-nine sentences in the same twenty-seven languages
  (`messages/buy.ts`); a held language reads it in English, whole, marked as
  English. **Unreviewed, and this is the page that takes money**: a reviewer
  of any language should be shown `buy.unconfirmed`, `buy.whyProvider`,
  `buy.approve`, `buy.accessNote`, `buy.closedBody`, `buy.noProviderBody` and
  `buy.whyWithdrawal` first, because each tells a buyer whether they have
  been charged or should press again. Words to look at for sense: "checkout"
  (`buy.eyebrow`), "one-off purchase", "mobile money", and the country
  sentences, which end in a colon and a country name the runtime supplies
  and nobody has read.
  **Still English on it for every reader, and marked:** the 14-day
  withdrawal box, with the two sentences under it and the link to the policy
  (`DECISIONS.md` says why it is not simply translated), and a charge the
  database names itself. A provider's name, an amount and the course's title
  are as they are written. `/policies/refunds`, which it links
  to, is English; `/plans` is in the reader's language since 2026-11-23. `/orders` is in the reader's language since 2026-11-23
  (`messages/orders.ts`, fifty-four sentences, unreviewed; checked by
  `scripts/orders-route-smoke.mjs` on a stand-in in which no money exists,
  with a browser in five languages). **Still English from it:** the staff
  refund screens, a course's title, and what staff wrote beside an
  adjustment, which is printed as written. **Not exercised:** a real order,
  refund request or code through it.
  The receipt (`/orders/<id>/receipt`) is in the reader's language since
  2026-11-23 too (`messages/receipt.ts`, eighteen sentences, unreviewed;
  checked by `scripts/receipt-route-smoke.mjs` on a stand-in in which no
  money exists, with a browser in five languages, on a screen and as
  print). It is a receipt only for an order that was paid; anything else
  says no payment has been confirmed, on paper too. It no longer prints
  what staff typed when recording a payment by hand. **Still English on
  it:** a course's title, the names of the account and the learner, and a
  note beside an adjustment. **Not exercised:** an order read from a real
  database through it, a sheet actually printed, or that somebody else's
  order is refused (that is the row policies' to show; the stand-in only
  shows that an order which is not returned is a 404).
  `/billing`, the statement it links to, is in the reader's language since
  2026-11-23 too (`messages/billing.ts`, thirty-seven sentences, unreviewed;
  checked by `scripts/billing-route-smoke.mjs` on a stand-in in which no
  money exists, with a browser in five languages). It no longer prints the
  sentence `my_statement()` writes beside each thing that is waiting, nor a
  stored state; it says its own, and a state it has no word for has an
  amount and no sentence. A statement that cannot be read is said as that
  (the page used to throw). **Still English on it:** a course's title, the
  account's name, and what the payer typed. **Not exercised:** a statement
  read from a real database through it, or any language but five in a
  browser.
  Checked by `scripts/buy-route-smoke.mjs`, which starts the site twice
  against a synthetic backend: once with no payment provider, which is how
  the site stands, and once with the MTN adapter pointed at the script
  itself. HTTP in English, Arabic, French, Hausa, Pashto and Wolof; nobody
  to buy for; four reasons a course is not sold to this buyer; checkout
  closed; a family; a family whose first learner has the course; the
  withdrawal box offered and not offered; and every refusal of both routes
  with its name and status, including the twenty-three the order writer
  raises. Chromium in English, Arabic and Tamil at 320, 390 and 1440 wide
  with the fullest page and a worked-out price; the form pressed in Arabic
  through nobody chosen, three answers about a code, a price with a
  discount, tax and a fee, a mistyped number, three refusals, "could not
  confirm", a lost connection, a provider that fails, two presses at once
  and a confirmation; and in French with no provider.
  **Not checked, and it matters more here than anywhere:** a real database
  (the stand-in refuses only what the script tells it to, so that the writer
  raises those twenty-three keys, prices by country, and refuses a learner
  who is not the buyer's is read from the migration, not exercised); a real
  provider (the adapter has never spoken to MTN or Airtel; no credentials
  exist; no money has moved; **MTN is sent the number with its plus sign and
  Airtel without, and which each accepts has not been verified**; the
  pawaPay adapter of 2026-11-19, which reaches M-Pesa, Orange Money and
  forty-two other operators, is written from pawaPay's documentation and
  **has met pawaPay's sandbox only** (2026-11-19: deposits and their status
  for MTN and Airtel in Uganda and five other operators, with test numbers;
  no callback, no refund, no handset, no production). **M-Pesa in Kenya and
  in Lesotho were not on the sandbox account**, so the one service the owner
  named first is confirmed by documentation alone. M-Pesa in Kenya now has
  an adapter of its own as well (`mpesa.ts`, Safaricom's Daraja API,
  2026-11-19), **which has been sent to Safaricom not once**. **No real
  payment can be taken through any of them without business verification**
  (the owner, 2026-11-19): pawaPay's for a live account, Safaricom's for a
  paybill or till); what happens after the hand-off (the payment webhook is now
  driven through its route against a stand-in by
  `scripts/pawapay-route-smoke.mjs`; a payment worker that polls, and the
  order turning into access in a real database, are not); a redirecting provider, since both
  adapters ask the handset instead; two providers at once, so the "Pay with"
  choice was never drawn; a number from outside Uganda typed
  without its plus, which is read as Ugandan and refused or misread; the
  other twenty-four languages in a browser; and Tamil letters themselves,
  which the test browser on the builder's machine draws as boxes for want of
  a font (the layout was measured, the glyphs were not seen).
- *A copy of your data (2026-11-18).* `/account/export`, its print page and
  the download buttons, fifty-eight sentences in the same twenty-seven
  languages (`messages/export.ts`); a held language reads them in English,
  whole, marked as English. **Unreviewed.** A reviewer of any language
  should be shown `export.lede`, `export.printCounts`, `export.outTokensNote`
  and `export.limit` first, then `account.dataBody` on the account page,
  rewritten in all twenty-seven because the old one said "everything".
  **Still English on the print page for every reader, and marked:** the
  section and column names, which are the stored names.
  **Not exercised:** the real hourly limit and audit line, a real copy
  through Auth and RLS, a print dialog or a printer, and Excel opening the
  spreadsheet.
- *Closing an account (2026-11-18).* `/account/delete` and its form,
  forty-three sentences in the same twenty-seven languages
  (`messages/close.ts`); a held language reads it in English, whole, marked
  as English. **Unreviewed, and this is the page where a wrong sentence
  promises a deletion that does not happen.** Every hedge in the English
  ("can remain", "may identify you", "tries to", "is not proof") was written
  into each language on purpose, and nobody who speaks any of them has
  confirmed that it survived. A reviewer of any language should be shown
  `close.goesAnswers`, `close.staysSupport`, `close.undoSignIn`,
  `close.alreadyNote` and `close.unconfirmed` first, then
  `account.closeBody` on the account page, which was rewritten in all
  twenty-seven because the old one said closing "removes your name from
  everything it touched", and it does not.
  **Still English on it for every reader, and marked:** "Deleted learner",
  the string the database writes on a certificate in place of the holder's
  name, printed as it will be seen.
  **The address it tells people to write to is privacy@ayahspring.com, six
  times, and that address does not work**: the domain is not the owner's.
  The page said so before this change and still does; it is the owner's
  disclosure to change, and it is the one a person refused closure is sent
  to.
  Checked by `scripts/close-route-smoke.mjs` on a synthetic backend: HTTP in
  English, Arabic, French, Hausa, Pashto and Wolof; an account with no name;
  an account already closed; and the route's answer to every refusal the
  migrations raise, word for word as they raise it, plus an unnamed one, a
  reply that says nothing, a reply that says "not closed" and a gateway's
  page. Chromium in English, Arabic and Tamil at 320, 390 and 1440 wide; the
  button's colour measured; the form pressed in Arabic through three
  refusals, an unreadable answer, a lost connection and a closure.
  **Not checked:** a real database, so nothing here shows what
  `erase_my_account()` removes or keeps, or that the two lists on the page
  are true of it (the database suite tests the function; no test compares it
  with these sentences); real Auth, so whether the session really ends is
  not shown, only that the cookie is cleared; the other twenty-four
  languages in a browser; Tamil letters, which the builder's test browser
  draws as boxes.
- *What it did to the nineteen.* They read 59% on `/language` after the course
  page and **55% after the lesson page**. The test
  that stops a mostly-English language being offered had its floor at 60 and
  is now at 50, which is what its own sentence ("most of whose screens are
  English") says. That was the builder's change, not the owner's, and it is
  not a place to keep moving, and has not moved again: it fails at 388
  sentences, forty-one more than there are, and the assessment and assignment
  pages will very probably cross it. A second check (80% of a language
  *written*) failed at 78% with the lesson page and was changed by the builder
  to leave out the screens deliberately not written for a held language; see
  `DECISIONS.md`. **The owner chose on 2026-11-17 to leave them in the picker
  with the falling number**; the half floor is removed and nothing in the
  tests caps how much English these nineteen show. The language page is what
  tells their readers.
- *Checked by request and in a browser* against a synthetic backend: English,
  Arabic, French, Hausa, Pashto, Wolof; Arabic and Tamil at three widths. The
  carry-on fixture now gives the child newer activity than the signed-in adult,
  and asserts that the adult card still points to the adult's course while both
  household course cards remain visible. This is UI behavior only, not an RLS
  test. See `scripts/learner-dashboard-route-smoke.mjs`.

The same pass shortened the green header button, which printed "Your area —
signed in as (name)" with the middle in English in every language; the name is
now in the accessible name only.

What none of this does: it does not judge the other 192 sentences of the
*nineteen* partly held languages (navigation, sign-in, catalogue, front page),
which were written by the same builder with the same limits and are still
shown. Which languages were "placeholder quality" and which merely
"low-confidence" was the builder's own estimate, not a speaker's. Nor does it
make the twenty-seven served languages reviewed. And no speaker has been found
for any language: until one is, the four stay unavailable and the nineteen stay
in English on the companion screens, indefinitely.

**The test project is at 358; the tree is at 363.** The 358th went on
2026-11-25. The 359th to the 363rd have no job and none has been asked
for. No application has been deployed there, so nothing about Auth, a
request through PostgREST or a page is shown by that; one built before
commit `fbf6341` must not be deployed to it, because it knows eight kinds
of notification and the database now has nine. The next migration needs a
job of its own, as each of these did.

The existing Supabase test project has the first 358 of the tree's 369 migrations applied
(the 358th, `20261281151000_teaching_answer_told.sql`, by run
`45465390298`, approved by the owner on 2026-11-25; the 353rd, `20261281146000_merge_request_privacy.sql`, and the 354th,
`20261281147000_sponsorship_checkout.sql`, each by a job of its own on
2026-11-19, runs `44505560049` and `44582224581`; the 355th,
`20261281148000_notification_facts.sql`, and the 356th,
`20261281149000_policy_version_shown.sql`, by one job on 2026-11-24, run
`45358527173`; the 357th, `20261281150000_plan_refund_ends_plan.sql`, by
run `45386711064` the same day; all approved by the owner): the initial
342 via the owner-approved GitHub run `43611493767`, and 1360–1450 via the
owner-approved run `44131878224` on 2026-11-17. A read-only check after the
first found 185 public base tables and zero Auth users; after the second, zero
Auth users and the same names and browser-role privileges as the tested
database. The signup and child-identity
triggers exist, and the prayer and Hijri switches remain off; this does not test
real Auth requests, RLS, hosted app operation or religious accuracy. Vercel's
default scope and reported default team returned no projects, while the team-list
request was denied; other team access remains unverified. A standalone,
labelled interactive preview is a temporary component demo, not an
authenticated hosted deployment, and does not establish deployment readiness.
The screen is English-only. Local religious review, more regional guidance,
independent calculation and date/time-zone/high-latitude verification, privacy,
accessibility, translation and hosted-browser review remain before enabling. It
does not implement qibla, adhkar, notifications or the full prayer tools suite.

**Source investigation (15 October 2026; recheck before use):**
- [Tanzil Arabic text terms](https://tanzil.net/docs/text_license) permit
  verbatim use with attribution, link and notice; changing the text is prohibited.
  Its [translations page](https://tanzil.net/trans/) separately restricts those
  translations to non-commercial use without permission. Do not conflate them.
- [QuranEnc translation terms](https://quranenc.com/en/home/api/) describe
  republication subject to conditions including no modification, publisher and
  source attribution, version and updates. Confirm the selected edition and the
  planned excerpt/display satisfy all terms before use.
- [Quran Foundation developer terms](https://api-docs.quran.foundation/legal/developer-terms/)
  permit qualifying in-app commercial experiences subject to conditions and
  source-specific rights; raw-content redistribution differs. Recordings may have
  separate owners. Its [audio API](https://api-docs.quran.foundation/docs/sdk/javascript/audio/)
  describes optional timing metadata, not a guarantee of coverage or rights for a
  particular reciter. Verify terms, access, audio and timings per resource.

These are candidates, not clearance, content selection or scholarly approval. No
Quran content, audio, or timing data has been imported or enabled.

**Blocks** `companion.ayah_daily`, `learning.quran_sync`, `companion.prayer_tools`,
`platform.calendar`.

- Ayah of the day needs **audio and tafsir licensing** — whose recording, whose
  translation.
- Quran sync needs a **timing dataset**, licensed or generated.
- Prayer times need a **calculation method** per region and a position on whether
  a location is stored, derived, or asked each time.
- The full Hijri calendar needs reviewed date sources and behaviour; a calculated
  civil date can differ from local announcements and is not a sunset calendar.

**Recommendation:** do none of these before the first paid course. Each is a
licensing and scholarly-accuracy question, and a wrong prayer time is worse than no
prayer time — the platform's own rule about religious content.

### D8. AI — provider and cost ceiling

**Owner choice:** use reviewed, non-generative platform help for everyone, and
run a small model on the owner's computer temporarily while a separate server is
considered. `/support` now searches published help articles; platform admins manage
them visually on `/admin/ai-support`. Three initial navigation articles are published. Eight additional navigation
articles are saved as private drafts for an administrator to review, edit and
publish before they can appear to learners. The owner should review and expand
the library before launch. This library contains platform instructions,
not religious rulings. It does not yet answer every AyahSpring question or generate
quizzes. The app must be connected to the PC securely before the model can serve a
separately hosted website: the current quiz prototype is loopback-only and will not
reach the owner's PC from Vercel or another host. Do not expose Ollama publicly.

**Started:** course authors can request up to three unreviewed quiz drafts from
teaching material they paste, using the local `qwen3:4b` model through Ollama on
the web server. No quiz is saved or published; a teacher must review and manually
add approved questions. Setup and the remaining limitations are in
`docs/deploy/local-quiz.md`. The switch remains off until setup and review testing.
This does not yet implement a platform-wide assistant, automatic retrieval of
multiple lessons for teachers, word of the day, or a calendar. The learner assistant remains
retrieval-only. No model performance has been tested on the owner's machine.

**Blocks** `learning.ai_quiz_gen`, and the answer half of `learning.ai_support`.
The support boundary is built and needs no provider: retrieval from the learner's
own enrolled lessons, no citation means no answer, a ruling-shaped question fails
closed to a teacher as a support case.

**Recommendation:** leave quiz generation off. Ship the retrieval-only assistant
behind `learning.ai_support` when you are ready to answer the cases it escalates,
because that is the only part that costs you time rather than money.

---

## Part 2 — Decisions about the product, not about code

These product choices shape release scope, content and operating promises. Record
only the parts the owner settled; keep missing counts, values and criteria open
rather than filling them from a recommendation.

### D9. First release scope and success criteria — decided

On 2026-12-01 the owner chose a broader pilot: **multiple teachers and multiple
courses, with paid checkout included in the initial acceptance criteria.** The
minimum acceptance baseline, clarified in this conversation, is **at least one
teacher and at least one course**; it does not replace the broader-pilot scope.

**Acceptance criteria clarified in this conversation:**
- Baseline: at least one teacher and at least one course.
- Broader pilot: at least two teachers and at least two courses, the minimum
  implied by “multiple.” The one/one baseline alone does not satisfy this.
- At least one learner completes an end-to-end journey: discovers a course,
  enrolls, studies, completes an assessment, and verifies an eligible
  certificate.
- A paid checkout completes successfully in a sandbox; no live charge is part
  of this test.

The 2026-11-23 owner statement that the client-facing first release should be
free, and that real-money collection should wait for a registered business and a
live payment account, is unchanged. A successful sandbox checkout does not
authorize live collection. Production-provider access and live-money operation
remain separate external work; no production provider was specified.

**Earlier recommendation, not adopted as the full pilot:** one published course,
one teacher, one real learner, and the money path tested end to end in a
sandbox. Its one-teacher/one-course scale now defines only the acceptance
baseline; the broader pilot requires at least two teachers and two courses. The
learner-journey and sandbox checks form part of the adopted acceptance criteria.

### D10. Prayer Foundations — topic and course scope selected; content approval open

**Owner choices:** Prayer Foundations is the first course; the target is ten
lesson entries, with an approved soft maximum of 12. The graded assessment counts
as one lesson entry within both the target and soft maximum and is assigned to the
final integrated-practice/review entry. Within the shared course, age-banded
assessment versions cover 5–8, 9–11, 12–16, and adult learning for ages 17+,
while measuring common outcomes. Any expansion beyond 12 requires a scope review
or a follow-on course; this is a content-design ceiling, not a platform cap.
Age-appropriate materials for these groups still need to be designed. The Arabic
and English editions are to be developed in parallel, and neither is offered
until both have been independently reviewed. A clearly labeled
machine-translation fallback may serve editions outside that initial pair when no
edition with independent subject-qualified review is available; it cannot replace
or bypass the review gate for Arabic or English. Each fallback edition must receive
a bilingual human translation-accuracy check before any learner access; this
check does not replace independent subject-qualified review of course content.
The owner selected this English base notice:
“Machine-translated; may be inaccurate.” It does not separately state review
status. On a learner's first fallback use, show the notice inline immediately
above the fallback content; do not show it on later visits or leave a persistent
marker. Use the selected English base notice unchanged across all learner bands;
no simplified age-specific variants are selected.

**Authoring formats and supply risk:** some teachers and instructors may prefer
live/video teaching, while others may prefer written work; obtaining written
documentation for some specific teachings may be harder. A lesson may use written
materials, video, or both, as available and preferred; no single format or pairing
is required for every lesson. Independent subject-qualified review still applies
to the learner-facing materials provided. Whether to record live sessions and any
related consent, privacy, retention, rights, and accessibility safeguards remain
open.

The owner chose to keep work at neutral-topic-map level until the source set and
qualified reviewer are identified. The owner deferred further work on
age-appropriate fallback safeguards, a translation-provider candidate and terms,
and safeguards for recording live sessions until the source/reviewer gate is
resolved or the relevant item-specific prerequisite is ready. The draft is at
[`docs/content/prayer-foundations-outline.md`](content/prayer-foundations-outline.md);
it is not approved religious teaching. The owner selected a short-quiz format
with age-appropriate question styles for each band and common outcomes. The owner
selected age-banded quiz lengths of 10 questions for ages 5–8, 12 for ages 9–11,
15 for ages 12–16, and 20 for 17+ adult learners. The credential policy requires
completing the required course work and passing the quiz for a course-completion
record, plus a separate achievement certificate for passing.
The required/optional lesson list is deferred until the topic map, source set,
and qualified reviewer are settled. The owner selected age-adapted passing
thresholds for the common outcomes: at least 7 correct out of 10 questions for
ages 5–8, 9 out of 12 for ages 9–11, 12 out of 15 for ages 12–16, and 16 out of
20 for 17+ adult learners. The graded short quiz allows each learner up to five
attempts in the initial set, with the same cap across all age bands. After those
are exhausted, one additional set of up to five attempts is allowed after a
24-hour cooldown. After the additional set is exhausted, one course retake may
grant one further set of up to five quiz attempts, with the same cap across all
age bands as the initial and post-cooldown sets. The retake requires the learner
to complete the required course work again before receiving its attempt set.
Each separate reset may grant one set of up to five quiz attempts, using the same
cap across all age bands as the initial, post-cooldown, and course-retake sets.
The learner's course teacher/instructor or an authorized course administrator
may approve a reset on a case-by-case basis; no fixed trigger is set. For the
standard shared Prayer Foundations quiz, at most one separate reset may be
granted per learner. Questions in the shared Prayer
Foundations quiz have equal weight and are scored all-or-nothing: correct answers
earn full item credit; incorrect answers earn zero. Exact questions and
question-specific scoring details for the shared Prayer Foundations quiz remain
open.

The owner also decided that instructors and teachers may give their own tests in
their respective courses. For each course, its instructor decides whether a test
is supplemental, required, or replaces another course assessment; whether it
affects course completion or credentials; and its scoring approach. The selected
question counts and passing thresholds apply only to the shared Prayer Foundations
quiz. Each instructor-created test follows the shared quiz's attempt schedule: up
to five initial attempts; after those are exhausted, one additional set of up to
five after a 24-hour cooldown; after that set is exhausted, one course retake may
grant up to five further attempts after required coursework is repeated; and one
separate reset may grant up to five attempts. A course teacher/instructor or an
authorized course administrator may approve a reset case by case, with no fixed
trigger. At most one separate reset may be granted per learner per
instructor-created test. The standard shared Prayer Foundations quiz retains its
at-most-one-separate-reset-per-learner limit. This does not relax the
common-outcome, source-selection, subject-qualified-review, or Arabic/English
offer gates. The owner selected
potential fallback
availability across all learner bands,
but none may receive it until age-appropriate safeguards and review arrangements
are designed. Each fallback edition must receive a bilingual human translation-
accuracy check before any learner access; this does not replace independent
subject-qualified review of course content. Learners under 18—including
17-year-olds in the adult-learning band—need guardian or teacher approval before
their first machine-translation fallback use; continuous supervision is not
required. The owner set a privacy
boundary for an external translation provider: its retention and model-training
terms must be reviewed before use, and learner or account data must never be
sent to it. No provider is approved or selected; provider choice, cost, and
further child-safety details remain open. The owner selected this English base
notice: “Machine-translated; may be inaccurate.” It does not separately state
review status. On a learner's first fallback use, show the notice inline
immediately above the fallback content; do not show it on later visits or leave
a persistent marker. Use the selected English base notice unchanged across all
learner bands; no simplified age-specific variants are selected.
Whether a fallback edition that has received the required bilingual human
translation-accuracy check but has not received independent subject-qualified
review of its course content may affect graded results or credential eligibility
is deferred until provider, privacy, child-safety, and age-appropriate review
safeguards are considered.
The earlier eight-to-ten-lesson recommendation is superseded by the owner's
ten-entry target and 12-entry soft maximum; this does not approve the topic
headings or lesson content.

### D11. Key-screen design scope — baseline documented

The old five-screen recommendation was never adopted, and its premise
("50 inventoried, 0 designed") is stale. This design pass now records a fresh,
journey-led baseline in `docs/design-system.md`: catalogue, course detail, buy
confirmation, lesson study, one-child guardian view, and public certificate
verification. The order follows the first-release learner journey and includes
its child/guardian boundary; it is the scope of this design deliverable, not a
new product-growth or live-payment decision. `SCREENS.md` distinguishes these
six blueprints from its `READY`/`BLOCKED` implementation-dependency counts.

D11 is closed for the documented responsive **web** design scope. Native Android
and iOS implementations remain separate Phase 7 work, with device/browser review
still required; this does not claim that native screens are designed or built.

**Historical recommendation, not adopted:** `/`, `/courses/[slug]`, the lesson
page, `/learn`, and the certificate.

### D12. Price floors per currency — policy decided; values and enforcement open

**Owner choice (2026-12-01):** future teacher-set pricing uses a fixed minimum
floor per currency and no ceiling. The intended currencies and exact floor amounts
remain open; the earlier one-hour-of-local-minimum-wage recommendation was not
adopted.

`teaching.set_pricing` is an off `ADMIN + SETUP` flag, not evidence that teachers
can set prices. The inspected migrations, web source and tests contain no
instructor price-setting path or floor enforcement. `FLAGS.md` now records the
owner's policy, but the original seed metadata in
`20261024000100_flag_register.sql` still carries the superseded ceiling wording;
a forward metadata migration is needed before the runtime dashboard reflects the
choice. Queue it only after the guarded subscription-removal migration 380 is
resolved: `scripts/hosted-migration-380.mjs` and its tests pin the exact
one-pending-file chain and will refuse an added migration. Do not edit that
reviewed migration or weaken its guard to bundle unrelated metadata. No hosted
migration or deployment has occurred. Keep the pricing flag off until floor
values are selected and enforcement exists.

### D13. The help desk's promise — response policy decided; staff name open

**Owner choice (2026-12-01):** the owner and one named support staff member handle
cases; either may answer, with a first-response target within two working days. The
staff member is not yet named. The existing support-case retention period remains
three years after closure; it was not changed by this answer.

---

## Part 3 — Adjustments I should make, needing no decision

These are defects in the record, not gaps in the software. Each is small and each
makes a document stop lying.

### A1. Seven flags with no written precondition — **done 2026-11-02**

`FLAGS.md` states its own rule: *a flag with no written precondition is a bug
waiting to be enabled.* Seven rows carried an empty `preconditions` field:
`commerce.free`, `family.profiles`, `learning.progress`, `platform.audit`,
`platform.maintenance_mode`, `teaching.dashboard`, `teaching.invites`.

This entry first said nine, and it was wrong twice over. Two of the nine —
`governance.panel_required` and `governance.scholar_board_active` — are *controls*,
not flags: they carry a value and their `description` says what it decides, and
both are enforced by a trigger rather than by a switch. And the sentence "six of
those seven gate nothing at all" was too generous to `learning.progress`, which
does gate something real.

Checked one at a time against the tree, the seven split three ways: one gates a
screen (`learning.progress` — a UI gate only, since `record_lesson_position()`
writes the position regardless), five name work that shipped
(`family.profiles`, `teaching.dashboard`), duplicated another key
(`teaching.invites`), or never had anything behind it (`commerce.free`,
`platform.audit`), and one was never built and could not be a toggle
(`platform.maintenance_mode`). `20261281025000` wrote the precondition for the
first and removed the other six; the check that found the seventh —
`platform.terms_versioning`, whose precondition claimed readiness while nothing
read the key — is `supabase/tests/register_truth.test.mjs`.

**The rule that came out of it:** a flag may be unread only while its precondition
says what is missing; a row that claims it is ready must be read by code. That is
now enforced, so this defect cannot return quietly.

### A2. Ten more stale preconditions — **done 2026-11-02**

Promotions, the storage quota and lesson search were corrected on 2026-11-02.
Ten more named work that had shipped. This entry said eight; it listed ten.

| Row | Said | Is |
|---|---|---|
| `platform.admin_settings` | "Must be built **first**" | `/admin` and `/admin/settings` are the switchboard — **row removed** |
| `learning.certificates.simple` | "Template chosen; certificate numbering scheme" | `certificate_number_seq`, `template_version`, and the real gate is per course: `certificate_enabled`. **Row removed** |
| `learning.certificates.verification` | "Verification page deployed; token format fixed" | `/verify`, `/verify/[number]`, revocation with a reason. There is no token: the number *is* the capability. **Row removed** |
| `teaching.authoring` | "Authoring flow tested; media upload limits" | 8 GiB per file and 50 GB per account, both enforced; the quota the sentence still called missing shipped in `20261229000100`. **Row removed** |
| `learning.provenance` | "needs a UI, not a schema" | corrected — `content_sources`, the route, the editor and the learner's line |
| `learning.audience_sections` | "Learner switcher designed" | **wrong twice**: it is not the switcher, which does not exist, and what it gates are the audience doors `/adults` and `/young` — corrected |
| `learning.age_bands` | "Bands chosen" | corrected — five values, as a check constraint |
| `platform.data_export` | "cheaper than retrofit across 85 tables" | corrected — JSON, CSV, print and a restore all ship; what is left is PDF |
| `delivery.analytics` | "Decide who reads the report" | corrected — decided (staff) and refused by name in three functions |
| `learning.ai_support` | "provider chosen; cost ceiling" | corrected — retrieval-only, no provider, no invoice |

**Fix:** `20261281026000` rewrites six rows and removes four, and
`preconditions_proved.test.mjs` holds each surviving sentence to the mechanism it
names — the constraint's five values, the refusal string in `pg_proc`, the quota
asserted before a byte moves. Four rows went rather than being reworded because
their true sentence is *there is nothing here to switch*: the feature shipped, it
is on for everybody, and a row saying otherwise tells the owner a control exists
that does not.

### A3. `ROADMAP.md` was quoting day-one numbers as current facts — **done 2026-11-02**

It said **47 flags**, **85 tables**, **121 endpoints** and "38 screens unblocked",
with a progress line reading *11 done · 9 part · 16 todo · 13 blocked · 4 conflict
(53 total)*. Measured on 2026-11-02: **80 flags and 18 controls**, **159 tables**
with RLS on every one and 282 policies, **128 page routes and 115 route handlers**,
and a checklist of **59** rows split *20 · 21 · 7 · 6 · 5* — the header was wrong
about the total before it was wrong about the split.

The `[X] CONFLICT` rows were worse than stale, and there were **five**, not four:
each recorded a conflict that had been **resolved**, so they invited a future
session to reopen closed decisions. All five now carry the date that ended them —
2026-10-15 for worldwide-not-Uganda-first and for the panel (P6), 2026-10-22 for
expansion-by-price-market, 2026-10-26 for applications, 2026-10-27 for the panel
machinery being built dormant. The fifth was never a conflict at all: *"Test all
roles and complete user journeys"* described finished work and had been marked
`[X]` by mistake, which is why the header counted five and the section below it
listed four.

**Fix:** `ROADMAP.md` recounted, its phase headers re-derived from its own rows
(they said 6/6 and 5/6 for phases that are 5/6 and 3/6), and a check added to
`scripts/repo-check.mjs` that fails when the progress line and the marks disagree —
the specific defect here was a header nobody counted.

### A4. The screen count disagreed with the tree — **done 2026-11-02**

`SCREENS.md` quoted **121 page routes** from a production build while **128**
`page.tsx` files sat on disk, and the difference had never been explained. It
turned out not to be a difference at all: the two numbers were not measuring the
same thing.

**121 was app routes** — pages and route handlers together — measured on
2026-10-22, when the tree held 63 pages and 57 handlers. `NEXT.md` records it in
exactly that unit (*"121 app routes"*). It was later quoted in `SCREENS.md` as
"121 page routes", so it was wrong in kind before it was wrong by seven.

**The three files it excluded were never page routes.** `/sign-out` and
`/auth/confirm` are `route.ts` handlers; the not-found page is `not-found.tsx` in
the app root, which Next serves as `/_not-found` and which no `page.tsx` produces.
Subtracting them from a count of `page.tsx` files was a second arithmetic error on
top of the first. Today: **128 page routes**, every one of them a screen, plus
**115 route handlers**; no duplicates, no parallel or intercepted routes, no
`_`-prefixed folder hiding a page. So the answer to *which files are not routes* is
**none** — there is no exception to state.

The reconciliation also found four pages that were routed and documented
**nowhere**: `/account/export/print`, `/account/restore`, `/admin/promotions` and
`/teach/promotions`. All four are now rows in `SCREENS.md` §11, which also said
"50" while holding 66.

**Fix:** the counts corrected, the four rows added, and `scripts/repo-check.mjs`
now fails when a `page.tsx` is not named in `SCREENS.md` — accepting the three
ways the file cites a route — and when the stated count is not the number of pages.

### A5. The register has never been read end to end in one pass — **done 2026-11-02**

Everything in Part 3 was found by reading rows against code. Nothing in CI did
that: `flags.test.mjs` proves `FLAGS.md` and `platform_settings` **agree with each
other**, which is precisely why two rows can agree and both be wrong.

**Fix:** `supabase/tests/register_truth.test.mjs` — eight checks, each failing with
the row's key and the name it could not find:

1. **No switch waits on a precondition nobody wrote**, and a row claiming readiness
   must be read by code (`FLAGS.md`'s own rule, finally enforced).
2. **Every bare identifier in backticks exists** in the schema — relations,
   columns, functions, types, enum labels, check-constraint literals and role
   codes, in one vocabulary.
3. **Every `name()` exists** as a function.
4. **Every route exists** as a page or a handler, with `[param]` matched as a shape.
5. **Every setting key exists** in the register.
6. **Every table named as a table exists.**
7. **Every source file named** (`lib/digest.ts`) exists in the tree.
8. **Every migration named in a document** is a file, across seven documents.

Not hypothetical: run against the real defect that started this, it fails with
*`platform.search → lesson_bodies`* and *`platform.search → lib/search-engine.ts`* —
an invented column and an invented file, which is exactly the shape of the sentence
that sent a reader to index something no lesson has.

Two of the eight were written before A1 rather than after, deliberately: the check
converted a page of notes into measurements and found the seventh blank row
(`platform.terms_versioning`) that the notes had missed. The order of the units is
in the report; the order of the reasoning was the other way round.

---

## Part 4 — Not decisions: accounts, credentials and licences

External setup is only one kind of remaining work. Providers, their current terms,
no-card signup, pricing, operational procedures and integration testing all need
verification; code, safeguarding, privacy and owner decisions also remain open.
The owner has not approved paid services.

| Need | What remains |
|---|---|
| Email provider and sending domain | Verify signup and delivery; configure SPF, DKIM and DMARC before relying on messages. |
| Phone OTP provider, if phone OTP is offered | Verify provider eligibility, charges and the working registration and recovery integration. |
| Payment merchant and payout arrangements | Choose and test a provider, settlement and country-specific tax handling; a refund approval does not move money. |
| Media storage and an ffmpeg worker | Test storage, CORS, upload, processing and playback; R2 has a free allowance but no-card signup is unverified. |
| Google OAuth client | Configure and test Google sign-in. |
| Legal and safeguarding review | Review policies, child protection and relevant market requirements; review is not replaced by an account or credential. |
| Mobile store accounts, if native apps are released | Check current store requirements and costs before committing to publication. |

See `docs/deploy/README.md` for the unverified deployment plan and free-tier limits.
No provider signup or production deployment is assumed complete.

---

## The short version

- D1–D8 have owner choices, some revised after the original recommendations. Code
  exists for parts of several decisions; the individual sections identify gaps.
- D9, D10, D12 and D13 have owner choices. Part 2 keeps open the pilot
  acceptance checks and checkout test environment; for D10, source selection and
  qualified review (work stays at map level until resolved), format-flexible
  authoring/review and safeguards for written or video materials and any live-session
  recording, age-appropriate materials for the selected youth bands and adult
  learners, the required/optional lesson list (deferred until the topic map,
  source set and qualified reviewer are settled), exact questions and
  question-specific scoring details for the shared Prayer Foundations quiz;
  fallback provider selection and cost; its retention and model-training terms must be
  reviewed before use, and learner or account data must never be sent to it;
  implement the required bilingual translation-accuracy check for each fallback
  before any learner access; this is separate from independent subject-qualified
  review of course content;
  guardian or teacher approval before an under-18 learner's first fallback use
  (including 17-year-olds; continuous supervision not required); remaining
  child-safety safeguards;
  age-appropriate safeguards and review arrangements
  before any band may use fallback; and the deferred assessment-use decision
  on whether a fallback edition that has received the required bilingual human
  translation-accuracy check but has not received independent subject-qualified
  review of its course content may affect grades or credentials; the intended
  currencies and floor amounts; and
  the support-staff name. The fallback scope is set: it may serve editions outside
  the initial Arabic/English pair, but cannot bypass their review gate. Each
  fallback edition must receive a bilingual human translation-accuracy check before
  any learner access; this does not replace independent subject-qualified review
  of course content. The English base notice is set:
  “Machine-translated; may be inaccurate.” It does not
  separately state review status. On a learner's first fallback use, show it
  inline immediately above the fallback content; do not show it on later visits
  or leave a persistent marker. Use the selected English base notice unchanged
  across all learner bands; no simplified age-specific variants are selected.
  The graded assessment is assigned to the
  final
  integrated-practice/review entry; its short-quiz format and age-appropriate
  question styles are settled. The owner selected age-adapted passing thresholds
  for the common outcomes: at least 7 correct out of 10 questions for ages 5–8,
  9 out of 12 for ages 9–11, 12 out of 15 for ages 12–16, and 16 out of 20 for
  17+ adult learners.
  The owner selected age-banded quiz lengths of 10 questions for ages 5–8,
  12 for ages 9–11, 15 for ages 12–16, and 20 for 17+ adult learners. The owner
  also decided that instructors and teachers may give their own tests in their
  respective courses. For each course, its instructor decides whether a test is
  supplemental, required, or replaces another course assessment; whether it
  affects completion or credentials; and its scoring approach. The selected
  question counts and passing thresholds apply only to the shared Prayer
  Foundations quiz. Each instructor-created test follows the shared quiz's
  attempt schedule: up to five initial attempts; after those are exhausted, one
  additional set of up to five after a 24-hour cooldown; after that set is
  exhausted, one course retake may grant up to five further attempts after
  required coursework is repeated; and one separate reset may grant up to five
  attempts. A course teacher/instructor or an authorized course administrator
  may approve a reset case by case, with no fixed trigger. At most one separate
  reset may be granted per learner per instructor-created test. The standard
  shared Prayer Foundations quiz retains its at-most-one-separate-reset-per-
  learner limit. This does not relax the common-outcome, source-selection,
  subject-qualified-review, or Arabic/English offer gates. The graded short quiz
  allows each learner up to five
  attempts in the initial set, with
  the same cap across age bands. After those are exhausted, one
  additional set of up to five attempts is allowed after a 24-hour cooldown. After
  the additional set is exhausted, one course retake may grant one further set of
  up to five quiz attempts, with the same cap across all age bands as the initial
  and post-cooldown sets. The retake requires the learner to complete the
  required course work again before receiving its attempt set.
  Each separate reset may grant one set of up to five quiz attempts, using the
  same cap across all age bands as the initial, post-cooldown, and course-retake
  sets. The learner's course teacher/instructor or an authorized course
  administrator may approve a reset on a case-by-case basis; no fixed trigger is
  set. For the standard shared Prayer Foundations quiz, at most one separate
  reset may be granted per learner. The credential
  split is also set: a
  course-completion record requiring completion of required work and a passing
  quiz; a separate achievement certificate also marks passing. The required/optional
  lesson list is deferred until the topic map, source set and qualified reviewer are
  settled. The topic map is a draft, not approved teaching.
  D11 remains an unadopted screen-order recommendation whose premise needs
  reassessment; don't treat it as an owner decision.
- A1–A5 were completed on 2026-11-02.
- Remaining work is not limited to paid services or nine accounts. It includes
  implementation, privacy and security work, testing, content, operational setup,
  licensing, owner decisions and external review.


**2026-11-05 retention decision:** When a guardian closes their account, the owner
chose the 30-day erasure exception for the child's coursework, unless a safeguarding
hold prevents it. Ordinary coursework still follows the one-year rule. The erasure code and children's policy now state that exception. Deletion of
stored bytes is a separate step that is not yet automated or verified. A separate child login
must not be silently closed with a guardian's account.

**Open-ended class retention:** Coursework in a cohort with no recorded end no
longer gets an ordinary deadline based on hand-in; the erasure exception and
holds still apply. The identified safeguarding owner can see affected class names
and counts under Handed-in files. The owner can attest a verified missing end for a closed class in that screen,
with a reason and explicit confirmation that files may become due. It is not
independent proof, and existing end dates and other states still require individual
review; do not guess. The list is paginated at 100 classes.
Deploy migrations 550 and 560. Day-based retention comparisons, other removal paths and
deployed-schema concurrency still need review. Keep assignments and cohorts off.

**Account-status authorization:** Privileged role checks now require an active,
undeleted profile as well as an unrevoked role. A suspended or closed staff member
cannot use paths guarded by these checks, including the owner retention and refund
writers; reinstatement restores an unrevoked role. This does not disable the
provider identity or cover every path: non-privileged role membership remains a
fact for screening, and learner, guardian and author authorization may rely on
identity or relationships rather than privileged roles. Review those paths and
account merge and closure beyond the named-owner boundary below. Deploy migration 570.

**Named-owner continuity:** Self-service closure and merging the absorbed account
are refused while it is the named safeguarding or refund-approval owner. A
separate manual recovery or transfer must be arranged; no visual owner-transfer
workflow exists yet. The merge preview tells only the parties to a real pending
request, and a decline remains possible. Bootstrap, closure and merge acceptance
lock the same profile. On 2026-11-05, PostgreSQL 16.15 tested both lock orders
for both appointments and both operations using the actual wrappers in a minimal
schema with stub closure and merge bodies; repeat against the deployed schema.
Existing installations with a closed/suspended named owner need operator
review. Deploy migration 580.

**2026-11-05 code audit:** The old `next lint` command failed under Next 16. It
was replaced with a focused Biome lint gate, included in CI and `npm test`. It
checks the specific duplicate and correctness hazards listed in `web/biome.json`,
not the full recommended rule set. A one-time recommended-rules run reported 110
errors and additional warnings across the web source and tests; these need
individual review before enabling that broader ruleset. No exact duplicate source
files were found in the scanned web, script and database-test code; that is not a
semantic duplicate-code audit. Dependency audit reported no known vulnerabilities
on the checked lockfile, not a guarantee that dependencies are safe.

**Playback audit:** A pending playback URL request could finish after a later
selection or unmount and overwrite the newer state. The player now cancels the
previous request, ignores late results even if abort is ignored, binds a URL to
the selected rendition and clears stale poster state. Automated tests exercise
request ordering and the component wiring; a real browser/network test is still
needed. Existing signed URLs remain valid until they expire.

**Coursework inactive-session audit:** The coursework text, revision, attachment, learner study-export
and master-file read predicates now require an active, undeleted account; learner
and guardian hand-in, author grading and coursework review writers recheck it
and hold the profile lock through the transaction. This covers those paths, not
every learner, guardian, author, personal-export section or media endpoint. Previously issued
signed URLs can still work until expiry. Deployed concurrency and live-browser
checks remain necessary. Deploy migration 590; keep assignments and cohorts off.

**Account closure wording and retained text:** Closure clears the current answer
body on the closing account's linked learner profile, but earlier revision
snapshots and attached objects can remain; the account page now says so. Review
whether the adult closure/retention and safeguarding-hold rules adequately cover
those snapshots before enabling coursework. Support-message name redaction only
matches the profile display name; it cannot establish that all identifiers were
removed. Identity removal is a separate step checked against `auth.users`; it
is not proof of deletion of all external-provider copies. Existing sessions and
previously issued signed links need a separate revocation review.

**Child login creation (2026-11-05):** The earlier attachment RPC allowed an
authenticated caller to link an existing account without proving trusted creation.
Migration 600 removed the old reservation and attachment grants; they remain
removed. Migrations 610–640 added a current verified-guardian check, a durable
attempt, a service-only completion tied to auth app metadata, retry recovery,
verified-guardian detachment and a private pending-attempt readout.

Migration 650 restores creation through the rebuilt route and changes the flag
to ADMIN + SETUP. It preserves the existing flag value, so creation resumes
when the new code and migrations are deployed if the flag was already on;
existing linked accounts are unaffected. Before production deployment, configure
the server-only Supabase service role key and test the full path in a
non-production Supabase project. Local cross-layer tests use
a simulated Auth provider, not Supabase's real API or deployed concurrency.

Pending attempts may need individual owner review; the guardian-consent page
is paginated and can complete a uniquely marked existing identity after rechecking guardian permission. Detachment itself does not delete the auth identity or revoke existing sessions; migration 730 adds a separate owner-reviewed provider deletion path for eligible marked identities, not yet tested with Supabase. Password recovery is implemented locally for eligible marked identities, but hosted Auth integration remains untested. If a retry recovers an earlier identity,
the original password remains in effect. The older general profile-management
predicate still needs review on its other paths. Do not delete guardian verification
machinery. No migration has been deployed as part of this work.


**Child-login erasure interaction found in audit (2026-11-05):** A local PGlite
probe created a pending `child_login_attempts` row for a child whose record was
due, then called the child-record purge. The purge returned `erased: true`, but
the attempt row (including username and guardian/learner references) remained.
Completed attempts can also remain after detachment. The existing child-record
suite's learner-reference sweep did not catch this case because its fixture had no
child-login attempt. A pending attempt can represent an Auth creation still in
flight, so blindly deleting the row could lose the only recovery marker for an
orphaned identity. Reconciliation and a privacy-safe retention/identity-removal
workflow are needed; the queue shows pending attempts, and its completion action cannot remove an identity. Do
not represent child identity data or provider accounts as fully erased. This is a
local reproduction, not a deployed-system test.


**Child-login removal tasks:** Migration 670 makes detachment and a durable removal
 task one database transaction and backfills still-present historical detachments.
The named safeguarding owner can see outstanding tasks on the guardian-consent
page and record absence only after the original Auth ID and any identity with the
expected trusted marker are absent from `auth.users`. A matching identity that
reappears makes the task visible again. Older unmarked identities require individual
review; neither the queue nor its recording button deletes a provider identity,
revokes sessions or verifies external copies. Existing rows already removed before
this migration cannot be reconstructed from `child_logins`. Task and attempt data
can still identify a child after the learning-record purge; safe cleanup and
in-flight-provider coordination remain unfinished. No migration has been deployed.


**Child-login data after learning-record purge:** Migration 680 changes the
successful purge to remove attempt and removal-task rows that name the child,
guardian or username. Before removing them it stores a private recovery marker,
a normalized-address fingerprint and, when known, an identity ID; the safeguarding
owner can view possible matching identities on the guardian-consent page. A late
provider creation remains discoverable. Held child records are not purged or
changed by this step. The fingerprint, marker and identity ID are still personal
data, and Auth identities, sessions, audit records and provider copies may remain.
The queue does not delete identities or know that an in-flight request is finished;
there is no automated cleanup of the recovery markers yet. Records already erased
before this migration need individual review; migration 690 adds an owner-only visual
queue and a hold-aware action for removing their child-linked login rows.
Local tests cover pending, completed, legacy and held cases, including a late
marked identity; deployed-schema concurrency and real Supabase remain untested.


**Earlier erased records:** Migration 690 lets the safeguarding owner find and
clean child-linked login rows left on already-erased records, through the guardian
consent dashboard. The action keeps pseudonymous recovery markers and rechecks
safeguarding holds; it cannot purge a live child record. It does not delete an
Auth identity, revoke sessions or remove recovery evidence. No migration has been
deployed; real provider and deployed concurrency testing remain outstanding.


**Owner queue pagination:** Migration 700 adds paginated private readers for
pending attempts, sign-in removal tasks, erasure-recovery markers and older erased
records. The guardian-consent page has separate navigation for each queue; existing
one-argument readers remain available. Lists can change while a person is browsing,
so refresh and revisit earlier pages after processing cases. This does not automate
identity deletion, session revocation or recovery-marker cleanup.


**Database session boundary for detached trusted child logins:** Migration 710
adds a private deny list checked by `current_user_id()`. Detachment blocks an
exclusive child identity only when a completed attempt and current Auth marker and
address match; an unmarked legacy account or one with another learner, active
family/guardian link or non-learner role is not automatically blocked. The owner
can see the status and apply the same check to a previously detached marked
identity. This blocks later database calls that use the identity helper, not every
API, every already-running transaction, existing signed URLs, provider sign-in or
provider sessions. A private ID remains in the deny list; its safe cleanup is not
automated. Provider deletion, broad authorization audit, concurrency testing and
real Supabase validation remain necessary. No migration has been deployed.


**Late completion after detachment:** Migration 720 rechecks that a completed
attempt still has its active child link before reporting an idempotent success. A
delayed retry after removal is refused instead of falsely saying the child remains
linked. This does not remove or revoke the provider identity.


**Owner-reviewed Auth removal:** Migration 730 adds a private owner action for a
verified marked, detached, exclusive child identity. A durable deletion authorization
and an `auth.users` before-delete trigger recheck the identity and conflicting use
in the deletion transaction. The server verifies the provider result and records
current database absence, including after a lost reply; an uncertain result is not
reported as success. This is locally tested with PGlite and a simulated provider,
not a tested Supabase integration. The trigger's managed-schema permissions,
full-schema concurrency, session behavior and provider cascade effects must be
verified in a non-production Supabase project before use. Legacy, changed or
shared identities still need individual review; late identities may reappear.
Private deletion authorization, recovery and session-denial records remain personal
data, and no safe automatic cleanup is implemented. No migration has been deployed.


**Coursework upload retry:** Migration 740 and the web changes let the original
uploader check a pending hand-in again without sending the bytes a second time.
A previously confirmed available attachment can also be checked again after a
lost response. The database locks the asset and refuses a confirmation if it was
quarantined, even if the attachment already exists; an incomplete or lost response
is not treated as success. Object checks verify reported size, not file safety or
checksum. Older quarantines without a recorded prior state, pending uploads whose bytes never arrived,
other media paths and real storage/deployed concurrency testing remain open. This
migration has not been deployed and does not change the assignment feature flags.


**Coursework quarantine recovery:** Migration 750 captures the previous pending
or available state when a coursework file is newly quarantined. The named active
safeguarding owner can review a paginated list, see a recorded reason and attest
release in the coursework dashboard; the file returns only to its previous state.
An original pending upload still needs confirmation. The action does not remove a
retention hold, verify object bytes, scan malware or prove the review occurred.
Historical quarantines with unknown prior state require individual review rather
than promotion by guesswork. Other moderation paths, deployed concurrency, storage
operations and real Supabase permissions remain to be tested. This migration and
UI are not deployed, and existing feature-switch values are unchanged.

**Unattached quarantined uploads:** Migration 760 keeps a quarantined upload
visible in its submission's file list even if it was never attached, so the
learner sees that it is held for review instead of seeing it disappear. The
existing submission-access and review-privacy checks still apply. This does
not scan files or release a quarantine. It has not been deployed.

**Coursework quarantine authority:** Migration 770 closes a guessed-ID path in
which unrelated privileged staff could quarantine a private coursework file.
Authorized staff who can open that file, including the named safeguarding owner,
retain quarantine; ordinary library moderation is unchanged. The check uses the
asset and actor locks but does not prove every deployed concurrency interleaving.
No migration is deployed, and this change does not scan or delete objects.

**Open safeguarding queue:** Migration 780 adds keyset pagination, allowing the
owner to see later open concerns without acknowledging earlier ones merely to
reach them. Timestamp ties use the review ID, and the original reader remains
available. Lists can change, so revisit earlier pages. This is not an email alert,
delivery receipt or resolution, and has not been deployed.


**Private concern alerts:** Migration 790 creates a separate private alert
register, not the staff-visible message outbox. New and previously unacknowledged
concerns can prompt a generic email to the current active owner's verified Auth
address when the email provider, service-role key, notification flag and scheduler
are configured. The message contains no child, concern or file details. The owner
can see pending, in-flight, failed or provider-accepted status and retry a failed
alert visually; the provider's reference is not proof of delivery or receipt.
A lost reply may cause a duplicate; an acknowledgement or owner change during an
in-flight provider request cannot recall that request. Scheduling frequency, free
provider limits, actual delivery and real Supabase role/lease behavior need a
non-production test. No alert or migration has been deployed. This does not complete
same-day escalation, file scanning or storage deletion.


**Safeguarding alert history:** Migration 800 keeps a private append-only
record of alert state changes and provider references even when a concern is
reopened or an alert is retried. The owner can browse the history visually;
the journal does not contain the address or case text. Prior transitions cannot
be reconstructed if dispatch ran before the migration. These pseudonymous
records are personal data, and no retention or automated deletion process for
them is implemented. Provider acceptance is not delivery or receipt. This has
not been deployed or verified on a real Supabase project.

**Staff storage overview:** Migration 810 excludes coursework and currently
attached or declared legacy coursework from per-uploader library aggregates.
The dashboard labels the figures as only the library portion; actual upload
allowances still count all applicable master files. Detached legacy files with
no remaining attribution cannot be classified reliably. This change does not
protect storage credentials, bucket listings, or establish actual object size.

**Multipart cleanup:** Migration 820 prevents the direct library abandonment
RPC from writing private coursework keys and sizes into the staff-visible
shared governance audit, including for currently attached legacy files. It does
not remove any historical audit entries. Migration 830 restricts the staff unfinished-multipart listing to exact
bucket/key matches for library assets; the named safeguarding owner may inspect
unrecognized entries, which cannot be ended in the library interface. Old audit
entries are not repaired. Database authorization cannot hold an asset lock
across a later external storage request; concurrent attachment and abort behavior
requires a separately designed guard and live verification. Unattributed legacy
files cannot reliably be identified as coursework. Bucket lifecycle expiry must
be configured and verified rather than assumed.

**Deletion statements:** Migration 840 rejects a coursework deletion statement
for a library asset. The owner interface now treats an interrupted or ambiguous
response as unknown and asks for a register check before retrying. A recorded
statement remains unverified; the legacy shared audit action name says
`coursework_bytes_deleted` even though it records only an owner's statement.
Historical audit records and actual object deletion have not been verified.

**Shared audit privacy:** Migration 850 restricts historic and future coursework
and concern events in the shared audit to the named safeguarding owner, and
filters the security-signals definer aggregate by the same boundary. Ordinary
library moderation events remain visible to staff. The audit entries themselves
are not removed; previous exposure and unattributed historical media cannot be
undone or reliably classified. Other database definer paths and real deployments
still require audit; storage credentials are outside this RLS boundary.

**Storage queue access:** Migration 860 gives the safeguarding owner a
keyset-paginated visual storage register, so held or unresolved entries on the
first page no longer make later entries unreachable. Entries can move as holds
or statements change; a fresh first-page review may be needed. Migration 870 also pages the owner hold register, including when multiple
holds share a timestamp. These pages do not delete or verify objects.

**Review form and repeat review:** The owner can open an already-reviewed file,
record another review and place a hold from that row. Review responses now
report network or malformed-reply ambiguity instead of claiming failure or
inventing a clear result. The form says email alerts may be sent only when
configured and are not proof of delivery; staff must still contact the lead
directly. Migration 880 pages the owner review register rather than stopping
after its first 200 files; a fresh first-page review is needed when files change
state while browsing.

**Held coursework byte deadlines:** newly opened holds preserve any existing
storage-deletion deadline and restore it on release, even if it has passed.
Historical holds did not capture the deadline; where none is known the system
still assigns thirty days after release, so the owner must review those cases
individually rather than assume that date satisfies the closure-erasure decision.
Neither the deadline nor an owner's statement removes or verifies stored bytes.
Apply the migration and test against the deployed system and object storage.

**Storage queue hold warnings:** the owner page now identifies open holds on
queued objects and suppresses the deletion-statement action while held. Hold
status is a point-in-time view and can change; neither the screen nor the
statement can prevent or verify independent object-store operations. Review the
hold immediately before acting. Deploy and test against the hosted system.

**File-opening cache controls:** the application responses containing signed master,
playback and download addresses request private, no-store handling; the coursework
redirect already does so. This does not control copies made by an authorised reader
or prove how the object-storage response itself is cached. Verify actual R2 response
headers and intermediate caches in the deployed environment before relying on them.

**Batched database regression:** frozen revision `feb0274` ran all 170 database
suites in their normal order within eight fresh PGlite databases (22 suites in each
of the first seven batches, 16 in the last): 2,625 assertions passed and none
failed. The normal test-only coursework and guardian-fixture settings were retained.
This covers the migrations at that revision, including the hold-status storage
queue. It is not the single shared-database run: interactions between suites in
different batches are not exercised. PGlite also does not prove concurrent hosted
PostgreSQL, Supabase Auth, storage or provider behavior. The earlier shared run was
interrupted and has no final result.

**Revision-file provenance:** the local migration preserves private asset-ID
provenance for legacy library-labelled files still referenced by a current
attachment, declaration or revision, and captures future legacy references. This
keeps such files out of ordinary library playback, staff listings and generic
withdrawal even after those references disappear. A current single revision
context permits the learner, verified guardian, assigned marker and named owner to
open the file; multiple contexts fail closed except to the owner. An owner-only,
paginated review list identifies surviving mixed-use evidence without changing or
deleting objects or lesson references. Existing lesson playback for a mixed file
may be restricted for privacy and needs individual review. The asset-ID evidence
is still personal data and needs a verified cleanup route. Historic use whose
references had already disappeared before migration cannot be reconstructed.

**Child revision erasure (local migration 920):** the record purge can remove
append-only revisions only inside a private transaction-scoped erasure capability.
It locks submissions and referenced assets, rechecks holds on attachments,
declarations and snapshots, and queues exclusively attributable coursework
objects immediately. Shared and legacy-library objects are not automatically
deleted: a private owner review register retains their learner and asset IDs,
which are still personal data. Ordinary retention also avoids known shared or
review-flagged objects. The local PGlite regression covers a real marked and
reopened revision, a detached snapshot hold, release, pending uploads, mixed-use
exceptions and ordinary revision protection.

**Shared child-erasure cases (local migration 950):** a later child purge
now preserves an earlier unresolved review of the same file, records the later
child's own review context, and does not claim nothing remains. A local test
exercises both the purge update and attachment-cascade paths. This is still an
unresolved individual review, not storage deletion or full erasure.

**Guardian closure (local migration 930):** the last-guardian precheck also
locks submission and referenced asset rows, then rechecks holds on attachments,
declarations and revisions. Local tests cover snapshot-only and pending-upload
holds, release, and the existing account and child-record behavior. Hosted
PostgreSQL concurrency and lock ordering remain unverified.

**Detached coursework retention (local migration 940):** the private clock now
includes surviving declarations and revision references as well as current
attachments, grouped by asset and submission. The latest known reference is a
conservative anchor; an open-ended class still has no ordinary deadline. Held
files remain held, and a file referenced by multiple submissions is excluded
from automatic expiry even when they belong to the same learner. Local tests
cover pending and detached files, holds, newer revisions, invalid JSON and a
multi-submission conflict. Cleanup rechecks under submission and asset locks;
some existing upload-confirmation paths take these locks in the opposite order,
so PostgreSQL may abort a conflicting transaction and the real deployment needs
concurrency testing and retry review. The PGlite test does not prove interleavings.

**Shared retention review (local migration 960):** due coursework files that
are skipped because of multiple contexts, lesson use or an unresolved erasure
review appear in a separate, paginated owner-only list. Retention due and held
counts now count distinct files rather than submission rows. The list identifies
cases; the later guarded action described below can queue an eligible case but
does not delete stored bytes. Local tests
cover owner access, pagination boundaries, holds and distinct held counts.

**Reviewed erasure actions (local migration 970):** the safeguarding owner can
visually queue an available coursework-purpose exception when no surviving
submission, declaration, revision, lesson, rendition, hold or duplicate object
key is found. After separately recording a storage-deletion statement, the owner
can remove each learner-specific review entry. These actions do not delete bytes
or verify the statement, remove all audit information, or prove complete erasure;
reasons remain in a restricted audit. Pending, quarantined, legacy library,
shared or otherwise ambiguous cases are refused for separate handling. Local
regressions cover denial, holds, quarantine, pending files, duplicate keys,
multiple child entries, retry behavior and the statement boundary.

**Still open:** legacy mixed-use exceptions, shared files with surviving uses,
and shared cases that are not yet due or have separate erasure, lesson or storage
issues do not yet have full resolution workflows.
Historical cases without surviving references cannot be identified reliably.
Storage tombstones and owner statements are not proof of byte deletion; external
object-key reuse after a check, hosted PostgreSQL concurrency and storage remain
unverified.
Existing links and external copies cannot be recalled.

**Legacy-provenance regression:** frozen revision `9672670` ran all 170 database
suites in eight fresh PGlite batches: 2,627 assertions passed and none failed.
A separate upgrade probe applied the migration to a prior schema with both an
existing attachment and a snapshot-only legacy file; both were classified as
coursework. The batches do not test cross-batch fixture interactions, real
PostgreSQL interleavings, hosted Supabase or object-storage behavior.

**Current frozen database regression:** revision `ac58a2f` ran all 170 suites
in eight independent fresh PGlite databases: 2,632 assertions passed, zero
failed. This includes local migrations 920–960 but is not a shared-database,
hosted Supabase, object-storage or PostgreSQL concurrency test. An additional
exploratory order that put course assignments after the coursework review suite
failed five assertions because those suites assume different global flag and
owner fixtures; the normal frozen batch order and the isolated assignments suite
passed. The affected coursework suites now restore their original flags and safeguarding owner in `finally` blocks. The alternative shared-database order was rerun with 149 assertions passing, including the five that failed before; broader ordering and hosted behavior remain separate questions.

**Reviewed-erasure regression:** frozen revision `148ef1c` ran all 170 database
suites in eight independent PGlite batches: 2,632 assertions passed and none
failed. The new visual action also passed the 120-assertion shared coursework and
RPC batch, 2,123 web tests, lint, typecheck, repository checks and build. This
is not evidence of hosted concurrency, object-store deletion, or safe resolution
of the legacy and still-shared cases the action deliberately refuses.

**Fixture-isolation regression:** frozen revision `a96dd20`, including the
suite cleanup changes, passed all 170 database suites and 2,632 assertions in
eight independent PGlite batches. The previously failing alternative shared
order passed 149 assertions in one PGlite database. Neither run establishes
hosted concurrency or provider behavior.

**Storage-key collision audit (local migration 980):** the master-location
unique index excludes tombstones, so another asset can subsequently name the
same bucket/key. The owner storage page now shows the backend and flags known
same-key records or extra renditions for individual review; a routine deletion
statement is refused while those database conflicts remain. Older RPCs still
exist for compatibility, so older clients do not show the warning. The check
is conservative across backends and is only a database snapshot: another object
or reference can appear after it, and it cannot stop external storage deletion.
If a conflicting object was already deleted, use the incident register rather
than treating it as routine cleanup. A local regression covers an active key
collision, a historical rendition, refusal and the non-conflicting path; the
150-assertion alternative shared coursework batch and 2,124 web tests passed.
Hosted concurrency, cross-provider location identity and actual bytes remain
unverified.


**Shared retention action (local migration 990):** after individual review, the
safeguarding owner can queue a coursework master only when every surviving
submission context is due and none has a hold, lesson use, separate erasure
review or known storage conflict. The action locks submissions and the asset,
rejects a context set that changed while waiting, and records a private reason.
This is a tombstone and queue entry, not a verified object deletion. Pending or
quarantined and older library files remain separate; hosted concurrency and
external storage changes remain unverified. The alternative shared coursework
batch passed 150 assertions and web tests passed 2,125.

**Storage collision regression:** frozen revision `b2000e0` passed all 170
database suites and 2,633 assertions in eight independent PGlite batches. It
covers migration 980, not the later shared-retention action (990), and is not a
hosted PostgreSQL or object-storage test.

**Shared-action regression:** frozen revision `8e04521` passed all 170 database
suites and 2,633 assertions in eight independent PGlite batches, including
migration 990. This is not a multi-session or hosted storage test.

**Erasure review collision recheck (local migration 1000):** both the queue and
review-entry removal actions now use the same conservative cross-backend key and
rendition check as the storage queue. A collision discovered after a deletion
statement prevents removal of the child-specific review entry. Local tests cover
both newly discovered collisions; the 150-assertion alternative shared batch,
repo check, typecheck and lint passed. External changes and hosted concurrency
remain unverified.

**Holds on older hand-ins (local migration 1010):** the named owner can place
and release a safeguarding hold on a library-labelled asset with preserved
coursework provenance, from the existing visual review and holds registers.
The asset is not reclassified, deleted or made more accessible; unrelated library
assets remain ineligible. The child-record purge and last-guardian closure checks
honour these holds, and retention-plan/cleanup hold totals include them even
when no ordinary deadline is known. Local tests cover placement, closure and
purge blocking, release and an unrelated library refusal. The alternative
shared batch passed 151 assertions, closure batch 56, and web 2,126; lint,
typecheck, repo check and build passed. Holds cannot lock external storage, and
legacy mixed-use resolution, hosted concurrency and byte deletion remain open.

**Offline booking boundary (local migration 1020):** an entitled learner's
existing lesson-save function now rejects a selected master with coursework or
preserved legacy coursework provenance, rolling back the booking and device
writes without disclosing the private context. Ordinary lesson saves remain
available. Offline entitlement/save tests passed 27 assertions; repo check,
typecheck and lint passed. This does not undo past disclosures or device copies.
A further audit is needed: offline-download records can outlive their lesson
resource, and current child-erasure/review and retention paths do not yet record
or consistently account for that evidence before records are removed. Do not
assume review or storage deletion has removed a copy on a learner's device.

Frozen revision `e215833` passed all 170 database suites and 2,634 assertions
across eight independent PGlite databases. This is not a hosted PostgreSQL
concurrency test and does not include migration 1020.

**Offline safe-resource selection (local migration 1030):** the booking first
selects an eligible ordinary lesson asset instead of letting an earlier mixed-use
resource block later safe resources; the outer lock-and-recheck still applies.
If no eligible file exists, the booking and device writes roll back. Offline
suites passed 27 assertions, including a mixed lesson with a later safe file;
repository checks passed. The offline-copy evidence gap above remains open.

**Offline evidence during child erasure (local migration 1040):** a surviving
saved-lesson row, including an expired or removed booking, is treated as evidence
of a possible device copy, not proof that bytes exist or were deleted. Child
purge captures that evidence before removing the child's offline rows, including
an offline-only coursework association. A held offline-only file blocks child
purge and last-guardian closure. The private owner page lists surviving records
and preserved evidence; acknowledgement requires a note and explicitly does
not attest device deletion. Routine retention/storage and owner erasure actions
hold back while relevant save records or unacknowledged evidence remain. Other
learners' records are not removed. Acknowledged evidence and the action remain
in the private audit when a later review entry is cleared. Missing historical
records cannot establish that no device copies exist; no remote deletion is
implemented. Legacy mixed-use files still require individual handling.

Focused child-erasure/closure/offline tests passed 67 assertions; the alternative
shared coursework/RPC order passed 153; web passed 2,127; lint, typecheck,
repository checks and build passed. PGlite does not verify concurrent hosted
Postgres or actual device/storage deletion. A further audit remains necessary
for non-child submission cascades: a historical file shared with offline or
lesson use may be tombstoned by an older detach trigger outside the child purge
path. The new evidence list does not itself resolve that path.

**Non-child shared detach (local migration 1050):** new ordinary submission
cascades preserve a coursework master when a surviving submission, lesson or
offline booking is known, and put it in an owner-only detached review register.
After all known uses, holds, erasure reviews and storage conflicts end, the
owner can queue the eligible master visually; this is not verified deletion.
A later child purge transfers a pending detached marker into its child-erasure
review so the two workflows do not block one another. Existing tombstones and
past cascades cannot be reconstructed from this trigger and still need audit;
pending/quarantined or already-tombstoned review cases need separate handling.
Hosted PostgreSQL interleavings and external storage are not verified.

Retention/holds passed 41 assertions, alternative shared coursework/RPC order
155, web 2,128, and lint, typecheck, repository checks and build passed.
A separate offline audit remains: the save booking currently chooses a lesson's
first eligible master while the browser may download a different selected
resource; resaving can overwrite the master ID in the booking. Consequently the
surviving record is incomplete evidence of which assets were saved in the past.
Do not assume it is a complete device-copy ledger.

**Selected-resource offline bookings (local migration 1060):** the player now
books the resource it actually asks to save, and the download URL route requires
an unexpired, unremoved booking for that exact resource and an entitled learner
on a non-revoked device. An older open browser tab may need a refresh. A private
booking history retains each asset associated with a save while that booking and
asset exist, so resaving another resource does not silently overwrite all prior
association evidence. Existing current booking associations are backfilled;
previously overwritten associations and downloads outside this flow cannot be
reconstructed. Booking evidence is conservative: it does not establish that
bytes were fetched, retained or deleted. Child erasure, holds, detached review,
retention and owner lists now consult that history. Historical copies and
external/device deletion remain unverified.

The resource/child/closure group passed 70 assertions, an alternative shared
coursework/offline/RPC order passed 166, and web passed 2,129. A PGlite upgrade
probe backfilled 11 existing current associations and passed its 10 fixture
assertions. Lint, typecheck, repository checks and build passed. Concurrent
hosted booking, erasure and storage operations still need real PostgreSQL tests.

Frozen revision `0cee1e1` passed all 170 database suites and 2,639 assertions
across eight independent PGlite databases. It predates migration 1060; batches
do not test all inter-suite orders or hosted PostgreSQL concurrency.

**Offline vault access and honest network state (local migration 1070):** key
requests now check the current learner/family, course and live Plus grant, saved
copy and device, and known coursework provenance rather than relying on staff's
broad row visibility. Prior known coursework associations on the same booking
also prevent reopening its key. A saved lesson with valid access remains openable
when an operator turns off new bookings. Save/standing/URL checks now also
recheck a Plus grant's end time: a PostgreSQL CHECK constraint is not rerun just
because time passes. Clients that have already kept plaintext or a key cannot
be remotely forced to discard it.

**Historical state at this migration-1070 checkpoint (superseded by the current
local key-cache work recorded in `NEXT.md` and the 2026-10-15 launch-scope
decision):** `/downloads` was server-rendered and every playback fetched its key.
The subsequent local implementation wraps a save key in IndexedDB and uses a
keyless authorization refresh while online. The remaining constraints still
apply: offline revocation cannot reach a disconnected device, local clocks and
storage are not tamper-proof, and existing local/copy bytes cannot be remotely
verified. Do not treat the local implementation as a launch-ready offline
feature; target-browser behavior and the complete expiry/revocation/erasure
process still require verification.

Offline entitlement/save/standing tests passed 39 assertions, the alternative
shared coursework/offline/RPC order passed 166, and web passed 2,131; lint,
typecheck, repository checks and build passed. Frozen `52117c0` passed all 170
database suites and 2,640 assertions in eight PGlite batches; it predates
migration 1070. Hosted database interleavings and real device/storage behavior
remain unverified.

**Saved-lesson removal (local migration 1080):** server removal is retryable
when a response is lost. The client no longer silently deletes its local copy
when server removal is unconfirmed, and reports a browser-storage failure after
confirmed server removal. A separate, explicitly confirmed local-only removal
says that the server record and device slot may remain. The misleading “Ready
offline” badge now says “Saved on device”. Offline save/entitlement tests passed
28 assertions, alternate shared coursework/offline/RPC order 166, web 2,133,
and lint, typecheck, repository checks and build passed. A visual device-slot
management screen is still needed; none of this makes playback fully offline.

**Saved-device management (local migration 1090):** learners and eligible family
members can now list and remove their saved-lesson devices visually from the
saved-lessons page. Device removal is retryable after a lost response and ends
server-side saves without claiming to erase a remote device or recall a retained
key. List failures and uncertain actions are shown rather than treated as empty
or successful. Offline save/entitlement tests passed 28 assertions; web passed
2,135; lint, typecheck, repository checks and build passed. This resolves the
missing device-management screen noted above, not the separate full-offline
playback gap.

**Detached-review marker recheck (local migration 1100):** a later ordinary
submission cascade now preserves an already unresolved detached review instead
of tombstoning the file after other uses disappear. The trigger rechecks the
marker after acquiring the asset lock. Retention/holds passed 41 assertions and
the repository check passed; real concurrent PostgreSQL behavior is still
unverified.

Frozen revision `e2061cc` passed all 170 database suites and 2,640 assertions
across eight independent PGlite databases. This includes the offline-key,
removal and device-management migrations, but predates migration 1100. The
latter passed its focused 41-assertion retention/holds rerun after the lock
recheck. Batched tests do not establish all suite orders or hosted concurrency.

**Quarantine register authority (local migration 1110):** the owner-only
quarantine list now explicitly checks active-owner status, and a regression
covers suspended owners. The pre-existing `has_role` helper already refused
inactive privileged roles, so this is defense in depth, not a newly closed
exposure. A lost release response is shown as unconfirmed and requires a refresh
rather than implying that no write occurred. Coursework file and review suites
passed 61 assertions; lint, typecheck and repository checks passed. Hosted
behavior remains untested.

**Unknown-state quarantine review (local migration 1120):** an active named
owner now has visual, audited choices for some older quarantines without a
recorded prior state. An unattached declared coursework upload can be returned
to pending, where the uploader must still confirm it. A file with a surviving
attachment or revision context can be made available only after the owner
attests to checking upload completion. Neither choice asserts that the unknown
old state was restored, that storage was verified, or that malware was scanned;
releasing quarantine also does not remove an existing retention hold. The
server rechecks evidence and authority. Unattributable files and cases without
these contexts still need separate individual handling. The app does not yet
provide a verified storage inspection or malware scan, so the owner must not
claim those checks happened merely because the button exists.

Coursework file/review suites passed 61 assertions, including pending and legacy
revision recovery, authorization, hold preservation and non-coursework refusal.
Alternative shared coursework/offline/RPC order passed 166; web passed 2,136;
lint, typecheck, repository checks and build passed. Hosted interleavings and
actual storage inspection remain unverified.

**Coursework upload safety messaging:** removed an outdated teacher-screen
claim that file uploads were not connected. The teacher and owner screens now
state that handed-in files are not malware-scanned. The coursework confirmation
response also states that content and malware were not verified. A storage HEAD
only compares the reported length at one instant: it does not check the digest,
prevent a same-size replacement, or (before migration 1150) run on a direct
authorized confirmation RPC. This is honest disclosure, not a malware-scanning or integrity fix. Web passed
2,137 assertions; lint, typecheck, repo checks and build passed.

Frozen revision `590ca7c` passed all 170 database suites and 2,640 assertions
across eight independent PGlite databases, including unknown-state quarantine
review. It predates the later messaging-only changes; hosted concurrency and
storage behavior remain unverified.

**Quarantine storage-size check:** the named active owner can run a read-only
HEAD check from the private queue for an eligible quarantined coursework asset.
The browser receives only the reported and declared sizes, never the signed
storage URL. A match is not a content/digest verification, malware scan, proof
of the earlier state, or a guarantee that the object will not later change. A
provider refusal does not prove absence; a storage request may count against the
configured provider's usage. The check needs configured storage and has only
been tested locally with simulated responses. Coursework file/review suites
passed 61/61, web 2,139/2,139, and lint, typecheck, repo checks and build passed.

**Quarantine household access:** the access audit found that the household
branch of `may_read_coursework_master` did not check quarantine status. A learner
or verified guardian could therefore obtain a new master target even when the
file was quarantined. Migration 1140 rejects new household access while the file
is quarantined and keeps the named owner able to review it. Normal access returns
on release. It uses `CREATE OR REPLACE` so the function reference used by RLS is
preserved. A previously signed link, or one issued by a request already in
flight, can remain usable until it expires; previously copied files cannot be
recalled. This is a local database fix and is not deployed. File/review suites
passed 62/62, a shared coursework/offline/RPC order passed 167/167, and lint,
typecheck and repo checks passed. Real hosted concurrent behavior is unverified.

Frozen revision `3dfb504` passed all 170 database suites and 2,641 assertions
across eight independent PGlite databases after the quarantine access fix. This
is not a hosted Supabase or multi-session concurrency test.

**Trusted coursework confirmation:** migration 1150 removes the authenticated
RPC's direct execution grant. The matching web route authenticates the caller,
checks storage-reported size and calls a service-role-only RPC with the checked
coordinates. The database locks and compares the record, then rechecks uploader,
active learner/guardian authority, submission state and quarantine using the
existing state machine. Retries remain idempotent. The server-only Supabase
service role key is required; without it the UI is told before a new transfer
starts, rather than leaving an upload unable to confirm. Deploy the migration
and matching web route together, with the key configured; older direct-RPC
clients will no longer work. Nothing here scans malware, verifies content or
prevents a signed PUT or other storage writer from replacing an object after the
HEAD. Library confirmation still has its own direct staff RPC. Real Supabase,
R2, concurrent interleavings and coordinated rollout remain unverified.

Local verification: a shared coursework/offline/RPC order passed 168 assertions;
the test harness supplies a test-only server stand-in and does not contact real
storage. Web passed 2,140 tests; lint, typecheck, repo checks and build passed.

Frozen revision `80f2cdc` passed all 170 database suites and 2,642 assertions
across eight independent PGlite databases. The test-only confirmation stand-in
simulates the server step; it does not perform a storage HEAD. Hosted Supabase,
real storage and cross-session races still require deployment testing.

Server service-key checks now reject blank and common example values before
starting coursework transfers (and before the other server-only workflows use
them). This detects obvious configuration mistakes, not whether a real-looking
key is valid or authorized. Web passed 2,141 tests; lint, typecheck, repository
checks and build passed.


**Create-only coursework upload links:** new single-PUT links now sign an
`If-None-Match: *` condition. Cloudflare documents atomic conditional
PutObject writes; if the provider enforces it as documented, reusing that link
cannot overwrite an object while it exists. The browser sends the signed header,
and an uncertain transfer can still be checked using the existing retry action.
The condition does not cover older links, separate credentials, deletion followed
by recreation, wrong initial bytes, or malware. Bucket CORS must allow the new
header, and the actual R2 behavior and browser flow still need deployment testing.
The signing vector was independently checked against botocore 1.43.126.

Local checks for the create-only change: 2,143 web tests passed, including a
simulated 412 retry and an independent signing vector; lint, typecheck,
repository checks and build passed. No real R2 request was made.

The learner file picker now counts visible attachments rather than pending
upload declarations against its ten-file limit. A failed transfer therefore no
longer blocks a new upload merely by leaving a pending entry. The display says
"up to" because hidden or concurrently changed attachments may still affect the
server's authoritative check. Pending records and any storage objects remain;
this change does not remove or delete them. Web passed 2,144 tests, with lint,
typecheck, repository checks and build passing before the final wording change.

**Upload-size enforcement gap:** the 25 MiB coursework limit is checked against
the declared size and by the normal browser picker; the signed PUT uses an
unsigned payload and does not itself enforce that byte limit. Someone holding an
upload URL can send more bytes, and the later HEAD mismatch refuses confirmation
but does not remove the oversized object or recover storage costs. Create-only
signing does not fix this. A hard provider-enforced size constraint or a bounded
trusted upload path needs design and real-provider testing without breaking normal
uploads or silently introducing a paid service.

**Pending coursework transfer retry:** the original uploader can now select the
same file to resend into its existing pending declaration instead of creating a
new one. The retry RPC locks and checks the file and draft, current learner or
verified-guardian authority, open assignment, attachment limit and recorded
size, type and declared digest. It refuses quarantined, completed, deleted or
unrelated files. The browser hashes the selected file, but a malicious client
can lie about that digest: neither this RPC nor a storage HEAD verifies content
or scans malware. If a prior transfer completed, create-only storage may refuse
the retry; the existing visual check-upload action can confirm the pending entry.
Already issued upload URLs cannot be revoked by this database change. Pending
records are not removed, and provider-side objects are not deleted. Deploy the
migration and web route together and test with real storage/CORS; concurrent
PostgreSQL and in-flight upload behavior are not established by PGlite.

Local file/review tests passed 65 assertions, a shared coursework/offline/RPC
order passed 170 before a further suspension check was added, file tests then
passed 37, and web passed 2,147 tests. Lint, typecheck, repo checks and build
passed. The database tests use a simulated server-confirmation fixture, not R2.

Frozen revision `efb017c` passed all 170 database suites and 2,644 assertions
across eight independent PGlite databases. This does not prove hosted storage or
multi-session interleavings.

**Media response caching:** all JSON responses from the upload API, including
signed upload/part URLs, confirmations and errors, now ask browsers and shared
caches not to store them. File-open errors and sign-in redirects receive the same
private/no-store policy as successful redirects. This does not change the object
response from storage, retract URLs already issued, or prove that every proxy
obeys HTTP cache controls. Web passed 2,149 tests; lint, typecheck, repository
checks and build passed. Hosted cache behavior remains unverified.

**Assignment result limits:** assignment, submission, revision and file-reference
reads now use ordered pages and exact RLS-filtered counts instead of assuming a
single PostgREST response contains everything. Large ID filters are batched and
teacher file-list requests are limited to eight at a time. Missing counts,
duplicates, unexpected empty pages and count changes fail rather than presenting
a partial list as complete. These are separate requests, not a database snapshot:
concurrent changes that leave counts unchanged may still affect the result, and a
busy list may need a refresh. The interface still renders the collected list in
full; scalable visual pagination and hosted load testing remain open. Local web
passed 2,154 tests; lint, typecheck, repo checks and build passed.

A further local test exercises assignment pagination through the installed
Supabase client against simulated PostgREST responses, including a server cap
smaller than the requested range; it does not contact hosted Supabase. Web now
passes 2,155 tests, with lint, typecheck and repository checks passing.

Assignment API responses, including write results and errors, now request
`private, no-store` consistently as the file-list success already did. This is a
cache instruction, not a way to retract copies or control all intermediaries.
Web checks passed locally (2,156 tests, lint, typecheck, repository checks and
build); deployment headers still need verification in the hosted environment.
Coursework review and owner retention-action responses now also request private,
no-store caching on successes and errors. This does not verify object deletion or
prevent copying, and deployed proxy behavior remains to be checked. Local web
checks passed: 2,157 tests, lint, typecheck, repository checks and build.

The owner storage queue now warns per object when its byte deadline is in the
future or missing, shows the full recorded timestamp, and points to incident
reporting if an object was already deleted. A deletion statement remains a
statement, including when a premature deletion needs to be recorded; it is not
permission to delete or proof of deletion. These warnings reflect the server time
and data at page render, not a lock on storage or a guarantee that holds and uses
have not changed. Recheck before acting. Local web: 2,158 tests, lint, typecheck,
repository checks and build passed.

**Pending-declaration growth audit:** the ten-file database check counts attached
files, not pending declarations. A signed-in authorized uploader can therefore
create repeated pending declarations while the draft remains open; each can have
its own upload target. The list RPC builds a single JSON result, so many pending
records can also make the list slow or large. The older migration's description
of the ten-file limit should not be read as a cap on pending uploads. Retrying the
same declaration reduces accidental duplication but does not enforce a bound. A
safe remedy needs a usable cancellation/recovery path, treatment of held or
quarantined evidence, and protection against an in-flight or previously signed
PUT arriving after cleanup. A simple permanent cap or blind deletion would strand
legitimate uploads or risk evidence; neither has been introduced. Together with
the unsigned-PUT size gap above, this remains a storage-abuse and cost risk.

**Coursework retention time boundary:** the former coursework clock compared
calendar dates, so cleanup or shared-file review could tombstone an object early
on the anniversary date, before the actual time of day. Migration 1170 keeps
UTC date summaries for display but compares exact UTC instants for normal
coursework cleanup, the plan, and shared-file review; the simulated `p_now` cannot
advance cleanup past the database's clock. The normal anniversary is computed
in UTC, and the separate erased-record clock uses 720 hours. This does not
restore already tombstoned files, delete storage objects, or guarantee timely
cleanup; it also does not change the separate date-based learner-record cleanup
or prove live concurrent transactions. Historical early actions, if any, require
individual review. Focused tests cover the instant just before and at expiry,
same-day shared contexts, erasure-clock precision and session timezone.

Local checks: 2,645 assertions in 170 suites across eight PGlite databases,
2,158 web tests, lint, typecheck, repository checks and build passed. The first
shard run exposed a pre-existing test that searched arbitrary course titles for
financial words; its assertion now checks field names and the affected shard was
rerun. Shards share state only within each batch and do not prove PostgreSQL
concurrency or hosted object-store behavior.

**Child record deadline:** migration 1180 also changes the separate learner-record
plan and scheduled cleanup to compare the actual closure timestamp plus 720
hours, rather than treating midnight on the thirtieth date as the deadline. The
cleanup locks and rechecks the child profile's type, state and clock before
calling the existing hold-aware erasure writer, and counts only a new successful
erasure. This supersedes the preceding note about that cleanup remaining
date-based. The calendar date is still displayed in summaries. A test covers
one microsecond before and at the deadline and a future-dated request; a source
check covers the profile recheck. No test here proves concurrent PostgreSQL
interleavings, restores prior erasures, deletes storage bytes or guarantees a job
runs on time. The separate support-case three-year clock still uses calendar dates
and needs its own boundary audit.

For this change, 170 database suites passed 2,646 assertions across eight
separate PGlite databases; the relevant batch was repeated after adding the
profile-lock source assertion. An initial eight-process attempt was stopped
under resource pressure and is not counted. Web passed 2,158 tests, and lint,
typecheck, repository checks and build passed. Live deployment remains unverified.

**Support-case retention boundary:** migration 1190 replaces the date-only
three-year comparison with the exact UTC calendar anniversary. The plan and run
use the same boundary; the run locks and rechecks each case's current close time
before deleting its messages, then counts actual deletions. Tests cover one
microsecond before and at the deadline, a leap-day anniversary, a non-UTC session,
future-date clamping, and the presence of the lock/recheck. This supersedes the
preceding note that this boundary needed an audit. Historical early deletions
cannot be reconstructed by this change. Real multi-session PostgreSQL behavior
and deployment remain unverified.

Support cases have no safeguarding-specific category. Their three-year cleanup
must not be mistaken for the separate safeguarding record policy: a safety concern
could have been included in free-text support content and would not be identified
automatically. The scope of any such legacy cases and how to preserve or review
them need individual assessment; the earlier deadline fix did not classify or
recover them. A later, narrower scheduled-cleanup pause is described below.

Local regression: 2,647 assertions in 170 suites across eight separate PGlite
databases (the affected batch was repeated after adding timezone/leap checks),
2,158 web tests, lint, typecheck, repository checks and build passed. These are
not live-provider or multi-session tests.

**Retention console reliability:** the owner can now run the cleanup even when
the three displayed record counts are zero, because coursework may still be due.
An interrupted, failed or malformed response is treated as an unknown outcome,
with a prompt to refresh and check the audit before retrying; it is not called a
failed run. A missing plan is no longer replaced by a zero plan. Responses request
private, no-store caching, and the page no longer claims all other personal data
is gone or that setting a secret schedules a job. The returned counts describe
database actions, not verified object deletion. Local web: 2,160 tests, lint,
typecheck, repository checks and build passed. Live job, proxy and browser behavior
still need verification. The support-case legacy-case classification and full-preservation gaps described above remain open.


**Support case scheduled-cleanup pause:** the identified active safeguarding
owner can pause or release scheduled cleanup for an identified support case from
its existing page, and page through private paused-case and action-history lists.
The normal retention plan and job exclude paused cases, lock and recheck the case,
and continue to process other eligible cases. The hold table and event history
are private; these controls do not grant additional case access. This is deliberately
not called a complete evidence-preservation hold: other message deletion paths,
backups and external copies are not prevented. Migration 1220 later added a local
account-closure exception, described below. Existing
unidentified safety concerns are not automatically classified or protected.
After release, a due case can be deleted immediately. Pause events and reasons
remain personal data after deletion; the case-specific history screen no longer
shows them once the case is gone, and their retention and visual review/erasure
need further work. Reasons should not contain names or sensitive details.

Local regression: 2,648 assertions in 170 suites across eight separate PGlite
databases, 2,162 web tests, lint, typecheck, repository checks and build passed.
The SQL tests cover owner-only access, no starvation, cleanup, history and release;
PGlite does not prove real concurrent sessions. Deploy and verify on hosted
PostgreSQL before relying on this control. Other preservation paths remain open.
The affected database batch was repeated after adding requester and anonymous
access checks. This cleanup pause does not itself create a safeguarding concern
or send an alert; the owner must handle and record the concern separately.

### Owner decision: held support cases and account closure

The owner chose to preserve the whole held support case and its messages during
account closure, including identifying information, while allowing the account
to close. Migration 1220 implements that exception locally for the account
closure writer, including messages authored on others' cases. Deferred work
records the actor and, where needed, their display name privately; release applies
the pending erasure and removes those tasks in the same transaction. A released
due case can then be deleted by scheduled cleanup. Existing support access rules
still apply: the pause does not make the case owner-only. It cannot restore lost
information or protect against other paths and external copies. The migrations
are not deployed, and privacy/safeguarding review and hosted concurrency testing
remain necessary. Other closure guards can still require individual review.

**Closed-account support boundary (migration 1210):** local code prevents a
closed or deleted profile from reading support cases/messages through their
policies, from opening, replying to or closing cases through those RPCs, and
from accessing the data-export RPC that bypasses support RLS. Migration 1220
restores the post-closure export/tombstone while omitting and explicitly noting
support content. The writers serialize on the same profile row used by account closure. Active staff
and requesters retain their existing access. This does not revoke provider
sessions, invalidate already-started reads or signed links, cover other app
features, or by itself preserve evidence against account-erasure redaction. The existing
support read policy still permits privileged staff; the cleanup pause itself does
not make a support case owner-only. Hosted migrations and concurrent-session
verification are still required.

**Migration 1220 verification:** 170 suites and 2,650 assertions passed across
eight separate PGlite databases; 2,162 web tests, lint, typecheck, repository
checks and build passed. The batches do not prove all cross-suite interactions,
and PGlite does not prove real PostgreSQL concurrency. A full single-database
run of the previous migration did not finish in 30 minutes. Deploy and test the
hold, release, concurrent account closure and public privacy wording together.

**Held-message deletion boundary (migration 1230):** the database now refuses
message deletion while a case pause exists, including deletion outside the
scheduled job. Release removes the pause and applies deferred account erasure
in the same transaction; failure rolls the whole release back. Competing case
and message lock orders can deadlock and must be retried. The safeguard does not itself stop edits to case content, privileged trigger bypass, loss of external copies or changes to linked records. Migration 1250 adds private prior versions for edits, described below. Migration 1240 later adds a separate guard for child-record purge, described below. No live concurrency or deployment test has been
performed.

Local migration 1230 regression: 2,650 assertions in 170 suites across eight
separate PGlite databases, plus the focused support, account-erasure, retention
and child-record suites together (67 assertions). Lint, typecheck and repository
checks passed. Separate databases do not test every cross-suite interaction.

**Held case child-link boundary (migration 1240):** child-record purge now
defers unlinking an identified child from a held case. The child record itself
can still be erased/anonymised on its normal clock, so retaining the link does
not preserve the child record or reconstruct a name. A private deferred-link
task is removed and the link cleared when the owner releases the pause, in the
same transaction as other deferred case erasure. The purge receipt reports
retained held-case links and does not claim nothing remains. Other case edits,
merges, provider copies and previously lost information remain outside this
change. Real concurrent-session and deployment testing remains necessary.

Migration 1240 local verification: 2,651 assertions in 170 suites across eight
separate PGlite databases, 2,162 web tests, lint, typecheck, repository checks
and build passed. The batches do not cover every cross-suite interaction, and
they do not prove PostgreSQL concurrency.

**Held case prior versions (migration 1250):** edits to held case and message
rows save their previous values in a private, owner-only paginated view while
ordinary case and account-merge workflows continue. These copies may contain
sensitive information and are deleted atomically on release; the owner is warned
before releasing. Current case access rules remain unchanged. This captures
updates after a hold is active, not content lost before it was placed, external
copies, separately stored records or privileged trigger bypass. Real PostgreSQL
concurrency, rollback and deployment behavior still need verification; conflicting
message/case lock orders can abort transactions and require retry.

Migration 1250 local verification: 2,652 assertions in 170 suites across eight
separate PGlite databases, 2,163 web tests, lint, typecheck, repository checks
and build passed. Focused tests also exercised support, retention, child purge and
account merge together. Separate databases do not prove every shared-state order
or real concurrent transactions.

**Coursework file-list aggregation (migration 1260):** the existing authorized
file list now uses one ordered JSON aggregate instead of repeatedly appending to
a growing array. Attached files appear in attachment order, followed by pending
or quarantined declarations in stable creation/ID order. Its permissions and
response shape are unchanged. This does not bound the number of pending uploads
or the response size, prove a performance improvement on the hosted database,
remove storage objects, or fix oversized signed PUTs. A paginated interface and
safe pending-upload recovery and cleanup remain necessary.

Migration 1260 local verification: 2,653 assertions in 170 suites across eight
separate PGlite databases, including a 62-entry list with household and marker
access checks; 66 focused file/review assertions, lint, typecheck and repository
checks passed. The prior web tree passed 2,163 tests and build. No hosted load
test or production deployment is implied.

**Child-login detachment acknowledgement:** the family API and card now require
an explicit, well-shaped database detachment receipt before showing success.
Malformed requests are refused before the RPC; an interrupted call, unexpected
response or unrecognized upstream error is reported as unconfirmed, not as a
failed or successful detachment. The JSON content-type check adds a browser
request boundary but is not a complete CSRF audit. This does not delete the
provider identity, revoke its sessions, or replace the
owner-reviewed removal workflow. A lost reply still requires a refresh or review;
hosted provider and concurrency testing remain open.

Local verification for the detachment acknowledgement: 2,167 web tests, lint,
typecheck, repository checks and build passed. The database was unchanged; its
most recent separate-batch run passed 2,653 assertions in 170 suites.

**Child-login creation receipt:** the server adapter now validates reservation and
provider identity IDs and checks that the database completion receipt names the
requested child and username before reporting success. A mismatch or malformed
reply is uncertain, not proof the login failed; the existing marked-identity
recovery remains available and does not reset a password. This is local response
validation, not live Auth verification, global session revocation or password
recovery.

Local creation-receipt verification: 29 child-login database assertions passed,
including the handler against real migration functions with a simulated Auth
provider and lost reply. The web suite passed 2,169 tests; lint, typecheck,
repository checks and build passed. This is not a hosted provider test.

**Coursework file pages (migration 1270):** learner and marker screens now load
25 entries at a time, with a visual “Show more files” control and totals from the
current page snapshot. The new owner/learner/guardian/marker-authorized RPC
returns no storage coordinates and applies the same review privacy rules as the
existing list. Failed, malformed, duplicated or count-changing pages are not
presented as complete. Pages are separate snapshots: concurrent changes with the
same count can still be missed, and a refresh is necessary. The older all-files
RPC and API remain for compatibility, and the database still counts the whole
list; this is not a pending-upload cap, storage cleanup, or an oversized-PUT fix.
Hosted load and concurrency tests are still needed.

**Coursework removal acknowledgement:** the removal API now echoes the requested
submission and file identifiers only after the database call succeeds; the client
rejects missing or mismatched acknowledgements and tells the learner to refresh.
If the subsequent file-list read fails, the interface says so rather than implying
it has verified the updated list. The identifiers bind the server response to the
request, not an independent database receipt; removal still only detaches the file
and does not prove deletion of its stored object. A lost reply remains ambiguous.

**Master-file response validation:** both master preview and coursework open use
the same database-gated target reader. It now refuses malformed, multiple or
wrong-asset target rows rather than signing the first row or coerced coordinates;
an RPC failure or lost reply also does not produce a signed link. This validates
the response shape, not the database authorization or the stored bytes. It does
not revoke an already-issued bearer link, provide malware scanning, or establish
that the hosted storage configuration behaves as expected. Older comments that
said learners can never reach a master were corrected: authorized coursework
readers can do so under the database rules.

**Safeguarding alert setup visibility:** the owner concern queue now shows a
visual, owner-only checklist for missing provider settings, scheduler secret,
service role, notifications switch and the signed-in owner's email verification.
The check does not expose secrets or claim the scheduler is running, credentials
are valid or email was received. Those still require an actual configured end-to-end
test. A malformed sender result is recorded as uncertain instead of aborting the
lease handler; this does not make an unconfigured provider deliver mail.

**Quarantine inspection recheck:** a size inspection now validates that its
single database target is the requested file, and re-reads the authorized target
after contacting storage. A changed file record, quarantine state or owner access
makes the result unavailable. The browser also rejects internally inconsistent
size reports. This remains a point-in-time HEAD size check, not a content scan or
proof of deletion, and changes after the recheck cannot be ruled out. The real
storage and concurrent authorization behavior still need deployment testing.

**Cloudflare test-host investigation:** the owner reports having Supabase,
Google Cloud, Cloudflare R2, Resend and cron-job.org accounts, and chose a
provider subdomain for testing without buying a domain. This is not evidence of
configured credentials, permissions, a deployed website or working email. In a
separate disposable copy, vinext 1.4.5's static check reported 6/6 imports and
1/1 config option supported; its generated Cloudflare setup built successfully.
An unauthenticated local Worker preview served the home and sign-in pages and
correctly refused an unconfigured storage request and scheduler POST. The
preview did not reach a real Cloudflare deployment, Supabase, R2 or Resend and
did not test sign-in, private routes, uploads, server actions, deletion,
concurrency, or the free-plan CPU and bundle limits. The generated setup used
Node 22.22.3 even though `cf` declared a newer supported Node version; the
experimental dependency tree reported 5 moderate and 1 high npm audit findings.
Those dependencies and configuration were not added to the application. Do not
interpret the compatibility report or build as production readiness. The test
copy uses no credentials and was not deployed.

Without a domain, `onboarding@resend.dev` is limited by Resend to the email
address on its account, and the Supabase default mailer is limited to authorized
project team addresses. `privacy@ayahspring.com` is not a working contact merely
because it is in the site copy. Do not accept real users or present test email as
production-ready until an accessible contact and working sending arrangement
have been established and the owner has agreed to any changed disclosures.

**Email refusal classification:** generic invalid-email and address messages can
refer to the sender or reply-to, so the Resend adapter no longer automatically
suppresses the recipient for those ambiguous errors. It considers only an
explicit recipient or `to`-field message from a 400/422 response; unrelated JSON
fields are not searched. Other refusals retry and can reach the existing
operator-review/dead-letter workflow. This does not verify delivery or provide a
signed, asynchronous provider bounce webhook; existing suppression records are
not changed, and explicit validation errors are not independent proof of a
mailbox's status. Review historical suppressions individually where applicable.

**Coursework upload target validation:** the web route now refuses ambiguous or
malformed registration responses and will not sign an object key whose asset ID
differs from the declared asset or requested retry. It still uses the database
for authority and the existing storage presigner for key shape. This does not
prevent an oversized direct PUT, scan contents, verify a checksum, guarantee
storage-key uniqueness against concurrent external writes, or remove an upload
that may already have been registered when its response is lost.

**Upload confirmation response audit:** the server now rejects a mismatched
asset row, malformed or unsafe byte lengths and a non-UUID coursework attachment
receipt. Storage HEAD requests have a timeout, reject redirects and request no
caching. A lost confirmation response says the result is uncertain, rather than
claiming that no write happened. This is still only a size check, not malware or
content verification; storage and database changes are not one atomic operation,
and actual R2/Supabase behavior remains untested.

**Coursework file-opening privacy:** the master-file redirect now requests no
referrer, and the owner quarantine-size HEAD rejects redirects rather than
following them. Both continue to avoid caching. This limits accidental referrer
and redirect exposure; it does not hide the signed bearer URL from the authorized
recipient or revoke it, scan the file, or replace hosted browser/storage tests.

### Child-login password recovery: authorization boundary still open

Password recovery is **implemented locally, not yet verified with hosted Auth**. A verified guardian's permission can
be revoked, consent can expire, or a child login can be detached between an
application-level authorization check and the Supabase Auth password update.
An identity may also acquire another role or family relationship, making a
password change affect more than the child's login. A service-role Auth call
following only an RPC check is therefore not a safe recovery implementation.

A local, discarded prototype reserved a short-lived reset and used a deferred
`auth.users` password-update trigger to verify and consume it within the Auth
transaction. A simulated Auth transaction in the PGlite child-login suite
passed basic success, replay, missing-marker and revoked-guardian checks (30
suite assertions), but this is not a concurrency test or hosted-provider test.
The prototype was not retained or deployed: in particular, checking identity
exclusivity does not serialize with concurrent role and relationship changes,
and existing-row reactivation needs protection as well as new inserts. A
trigger on a provider-owned table also needs confirmation of hosted privileges,
transaction behavior, upgrade compatibility and side effects on ordinary Auth
flows. Upstream Auth source currently shows password and app-metadata writes as
separate statements in one admin-update transaction; that is not a guarantee
about the project's hosted version.

Migration 1290 adds a new reservation and a deferred guarded Auth update, with identity and authority locks and a one-use receipt. Before enabling recovery, test additional concurrency schedules and deadlocks, the actual hosted Supabase Auth endpoint, and provider upgrade behavior. A successful password change must not be
represented as ending existing sessions unless session revocation is separately
implemented and verified. Do not log or store the new plaintext password.

The proposed identity-lock subset now has a repeatable **local PostgreSQL**
experiment: `supabase/tests/child_login_lock_protocol.postgres.mjs`. It applies
all migrations to an explicitly named empty local database, then checks that a
profile row lock blocks a new role reference, an existing assignment row lock
blocks reactivation, and a waiting recheck sees a committed role. Run only on a
disposable database: set `CHILD_LOGIN_LOCK_TEST=1`, `PGHOST` to an absolute
Unix socket directory, `PGDATABASE=ayahspring_child_lock_test`, and `PGPORT`
and `PGUSER` as appropriate, then `npm run test:child-locks:postgres`. The
script refuses an already-populated database and leaves its fixtures in place.

The extended test now covers selected recovery races against guardian revocation, detachment, role addition and Auth-linked contact creation, plus success. PostgreSQL 16.11 passed with all 336 migrations. It does not establish every ordering, hosted Auth behavior, session revocation or the absence of other conflicting uses. Do not enable recovery on this basis alone.

A further PostgreSQL 16.11 test exercises the actual creation and detachment
RPCs against a competing guardian revocation and creation while consent
expires during a lock wait. Migration 1280 changes the guardian predicate to
check wall-clock time and to be volatile. The expiration race failed with the
original predicate and passed with 1280; the sampled revocation races passed
with 1280. These do not implement password recovery or prove all schedules.
The existing empty AyahSpring Supabase project was inspected: PostgreSQL 17.11,
Auth v2.197.0 and no application tables or Auth users. A rolled-back test
confirmed the management connection can create a deferred trigger on
`auth.users`. A separate rolled-back SQL simulation updated password and
metadata in separate statements and consumed a marker with a deferred trigger;
this was not an Auth API request. An attempt to simulate the Auth database role was denied because
`postgres` cannot assume `supabase_auth_admin`. The failed transaction rolled
back. This is not a live Auth API test, and no app migrations were deployed.


**Local child password recovery implementation:** migration 1290 and the
family card/API, behind a separate default-off admin setup switch, allow a current verified guardian to set a new password for a
trusted marked child identity. A short-lived reservation is rechecked and
consumed in a deferred Auth password trigger; responses depend on its matching
receipt, and an uncertain provider reply is not reported as failure or success.
Passwords are not stored by the application. The test provider updates password
and app metadata in separate SQL statements in one transaction, as observed in
GoTrue v2.197.0 source; it is not the hosted Auth API. Existing sessions may
remain active. Old, unmarked or shared identities require separate review.
The migration and UI are not deployed, and real provider compatibility,
privileges, lock-order deadlocks, account-erasure paths, and production
operability remain to be verified. A service-role key alone is not proof of a
working or safe deployed flow.


**D1 alert transport and scheduler setup:** the Resend transport now uses a
10-second abort signal and refuses redirects. A timeout is an uncertain provider
outcome, not proof the email was not sent; a later retry can duplicate it. The
private alert cron now returns HTTP 503 for missing provider configuration,
independently of whether any concern exists. All private queue outcomes still
share a 200 response: scheduler success does not prove delivery, and the owner
must inspect the private queue. Real scheduler and provider delivery remain
untested. This change also affects ordinary Resend email transport.

**D1 local malware-scanner building block:** `coursework-clamav.ts` sends a
bounded in-memory snapshot (up to 25 MiB) only to a configured local Unix
socket using ClamAV INSTREAM, hashes the actual snapshot, and treats timeouts,
malformed replies and daemon errors as unavailable. The tests use a simulated
socket server; no real ClamAV installation or signature database was tested.
It is now connected to an owner-only, on-demand quarantine inspection, but not to upload or access gates. Before enforcing scanning, run an isolated, maintained scanner, bind results to immutable object bytes, and gate every relevant access path. A clean result would never prove that a
file is harmless. No file bytes are sent to a third-party scanning service.

**D1 storage presence check:** migration 1300 and the owner storage queue add a
read-only R2 master HEAD check with a second owner/target check afterwards. A
404 is displayed only as the provider's point-in-time response, not as verified
deletion; permissions, bucket identity, other copies, later recreation, in-flight
uploads and holds still require attention. It does not delete objects, mark the
queue complete, or verify all renditions. Automatic deletion remains unsafe until
an external-write protocol handles concurrent holds, shared keys, in-flight PUTs,
and indeterminate DELETE/HEAD outcomes. Actual R2 behavior is untested.


**D1 quarantine scanning (local code):** the owner-only quarantine queue can now
request a non-mutating scan of the downloaded master through a local ClamAV Unix
socket. Storage downloads are bounded and the owner/target are rechecked after
scanning; detected infections do not automatically release quarantine. This is
not upload scanning, content disarm, malware protection for ordinary downloads,
or proof the object remains unchanged. A real daemon and R2 have not been tested.
The sandbox could not fetch the ClamAV release asset: its redirected host is
outside the allowed network. A no-match report is not a safety guarantee.

**R2 deletion boundary:** Cloudflare's conditional-operations documentation
(https://developers.cloudflare.com/r2/api/s3/conditional-operations/) lists
conditional PUT and COPY, not conditional DELETE; its S3 compatibility page
(https://developers.cloudflare.com/r2/api/s3/api/) lists DeleteObject but no
atomic If-Match deletion guarantee. Do not rely on an assumed conditional DELETE
for a held or replaced object. Database holds cannot by themselves cancel a
request already sent to storage. A safe automated workflow needs a documented,
tested protocol for in-flight uploads, holds, object identity and ambiguous
replies, and operator-visible incident handling; a subsequent HEAD is only a
point-in-time observation, not proof that all copies are gone.


The on-demand scanner now first checks that the local daemon detects the harmless
EICAR test sample, and compares the scanner receipt to the downloaded bytes.
A failed self-test prevents the file download and scan. This does not prove
signature freshness or comprehensive protection; real ClamAV and R2 remain
untested and scanning is not an upload/download gate.

Do not infer signature freshness directly from the timestamp in clamd's
`VERSION` response: ClamAV 1.5.4 formats it with `ctime`, in the daemon's local
timezone, without a timezone offset. See [version output](https://github.com/Cisco-Talos/clamav/blob/clamav-1.5.4/clamd/session.c)
and [time formatting](https://github.com/Cisco-Talos/clamav/blob/clamav-1.5.4/libclamav/others_common.c).
The application cannot establish that timezone from the response. A freshness
gate needs an independently verified timezone and update mechanism (and
real-daemon integration tests), or another trustworthy freshness signal. EICAR
detection alone does not prove freshness.

The on-demand scan's readiness check also requires detection of EICAR inside a
ZIP before it fetches a private file. A passing check is not proof that other
archives, encrypted content, scan limits or current signatures are covered. The
ZIP check and integration probe have only been exercised against simulated
sockets so far; the real daemon and R2 still need testing.

The discussion and report queues now show the parent question for replies and
refuse decisions without the context. Migration 1320 compares the reviewed
question and reply under database locks, and will not publish a reply to a hidden
question. A local PostgreSQL 17.11 experiment applied all migrations and passed
three selected body-edit and parent-withdrawal races. This is not proof of every
interleaving or the hosted Supabase/PostgREST and browser flows. Moderation needs
an operating policy, assigned reviewers and escalation before enabling it; review
legacy threads and previous moderation decisions. A single-process full database run was stopped before completion. All 170 suites
subsequently passed as eight separate PGlite batches (2,660 assertions); this
does not test interactions across batch boundaries.

The discussion moderation and content-report queues now use oldest-first keyset
paging with a timestamp and UUID tie-breaker. The displayed count is a page
count, not a total. Pages are not a snapshot: decisions and new reports can
change the queue between requests, so moderators should return to the first
page. The query and cursor are tested with simulated clients; verify paging and
authenticated RLS against hosted PostgREST before enabling discussion.


A read-only test on the empty AyahSpring Supabase project’s PostgreSQL 17.11
checked a 90-row synthetic CTE across a 50-row timestamp/UUID boundary: 50 and
40 rows, with 90 distinct results. No tables or users were created. A local test
now also exercises the actual Supabase client’s encoded REST URLs with simulated
responses. Neither test exercises hosted PostgREST, RLS, logged-in users or the
moderation UI; those remain deployment checks.

### Owner decision: what a reviewer's suspension leaves as it is (2026-11-29)

The owner decided on 2026-11-29 that a suspended reviewer loses access to the
courses assigned to them and that what they approved needs a fresh review.
Migration 375 does that (`NEXT.md`, the entry of that day). Building it meant
settling six things nobody had been asked about. Each is how the system
behaves now, each was chosen as the smaller act, and each is the owner's to
reverse:

1. **A course already published stays published.** Its approval is set aside
   and it is listed for staff as waiting for a fresh review; learners keep it
   meanwhile. Taking a published course down because of who approved it is an
   act with consequences for the people enrolled, so a person does it (staff
   can retire a version), and the suspension does not.
2. **A fresh review that goes against a published course does not take it
   down.** The decision is recorded and staff are shown how many decisions
   went against the version. The other choice is that a rejection unpublishes.
3. **Reinstating a reviewer restores nothing.** The approvals stay set aside
   and the reviews stay cancelled; the courses are reviewed again.
4. **"No longer reviewing" is not a suspension.** Making a reviewer `inactive`
   stops new work (migration 374) and sets nothing aside.
5. **The `reviewer` role stays.** Suspension is a state on the register, and
   the role is a separate grant. Somebody suspended who still holds the role
   can do what the role alone allows: marking a hand-marked answer is the one
   found, and the dashboard still shows them the link to `/review`. Taking
   the role away is done on `/admin/roles`.
6. **Nobody suspended before the migration is looked back at.** The hosted
   project held no reviewer when this was written, and the job that applies
   the migration refuses to start if anybody suspended holds an approval or
   an open review by then.

Also decided, and smaller: the author of a version can read that an approval
of it was set aside (the publication gate tells them the same thing when they
ask to publish); the reviewer, a learner and another reviewer of the same
version cannot.

A seventh thing is not about suspension; it is numbered on so that the
other documents can point at it. It was described here on 2026-11-29 as not
decided, and decided by the owner the same day ("Go with your recommendation
for item 7"):

7. **A learner's rating counts from the moment it is given; only the words
   wait** *(decided 2026-11-29; migration 377,
   `20261281170000_a_rating_counts_while_its_words_wait.sql`)*.
   Until that migration a rating with no words counted at once, a rating
   sent with words was held whole until staff published the review, and a
   learner who added words to a rating that already counted took it out of
   the average until then. `course_review_summary()` now counts every
   review that is not withdrawn. The words of a review that waits are shown
   to nobody but their writer and staff, as before. The course page tells
   the learner "Your rating is counted" again (`cparts.revHeld`, the
   sentence of 2026-11-25 put back in all twenty-seven languages), and the
   staff queue says that the rating of a review waiting there is counted
   already (`crq.rule`).
   **On the hosted project since 2026-11-29** (run `46318269443`, approved
   by the owner; see `docs/deploy/README.md`). `learning.reviews` was off
   there and no review existed when it ran, so no number moved and nobody
   had been shown a sentence that was not yet true.
   What was settled with it, as the smaller act, and is the owner's to
   reverse:
   - **Withdrawing is still the whole review.** When staff withdraw a
     review that waits, its rating leaves numbers it was already in; before
     the migration it had never been in them. The reason is written, the
     learner reads it, and the decision is in the audit trail. The other
     rule is that staff refuse the words and the rating stays: that needs a
     fourth state and a second kind of decision, and was not built.
   - **A learner whose review was withdrawn may write again, and the new
     rating counts at once**, with words (which wait) or without. Without
     words it always did.
   - **Nothing is looked back at.** A review that waited on the day the job
     ran would have begun to count that day; there was none.
