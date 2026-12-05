# ROADMAP

The master checklist — all **59** tasks, reconciled against what already exists.

This replaces the raw 8-phase list. Nothing was removed; every task is here,
marked with its real state so we never redo finished work or build on sand.
Owner launch-scope choices for notifications, offline learning, account settings,
media delivery and cohorts/assignments are recorded in
[`docs/decisions/launch-scope-2026-10-15.md`](docs/decisions/launch-scope-2026-10-15.md).

- `[x]` **DONE** — already settled or designed. Evidence in brackets.
- `[~]` **PART** — started, incomplete. What's missing is named.
- `[ ]` **TODO** — ready to start now.
- `[!]` **BLOCKED** — cannot be finished without a fact or a decision.
- `[X]` **CONFLICT** — contradicts a recorded decision. Resolve before doing it.

**Progress: 36 done · 6 part · 4 todo · 13 blocked · 0 conflict  (59 total)**

The progress split above is the sum of the marks in this file and is updated
when a task changes state. The technical figures from the tree — the migrations,
the running schema, the App Router and the two test suites — are dated readings;
they did not change with this status update. The previous line said *11 done ·
9 part · 16 todo · 13 blocked · 4 conflict (53 total)*, which was wrong about
the total before it was wrong about the split: the checklist had grown to 59 rows
and the header had not. The five conflict rows are resolved below, each with the
date of the decision that ended it and where that decision is recorded.

**A technical number in this file is a measurement with a date, not a memory.**
Where a figure appears without a date it is the 2026-11-03 reading: 164 ordinary
public tables, 283 policies, 80 flags and 18 controls, 128 page routes and 117
route handlers. The current local tree has 386 migrations. The four latest local migrations,
`20261281176000_signed_in_free_media_previews.sql`,
`20261281177000_notification_email_launch_scope.sql`,
`20261281178000_notification_email_only_enforcement.sql` and
`20261281179000_api_role_context_compatibility.sql`, have only been applied
in the local PGlite harness; none was applied to a hosted project. The committed
API-routine EXECUTE-boundary migration `20261281175000_api_routine_execute_boundaries.sql`
was applied only to the connected non-production Supabase test project's default
branch for direct API verification. No production migration or deployment occurred. Before migration 600,
the database suite passed 2 598 assertions in 170 suites; after migrations 600–650,
58 focused child-login, handover, flag and RPC-contract checks passed. The full database rerun, previously pending after concurrent source changes, passed in CI on `c936de2` (run `47326692566`). The web suite passed 2 072 tests.

---

## Phase 1 — Define the project  (6/6 done)

- [x] Confirm the platform's purpose and target users — *DECISIONS.md: children and adults, Islamic faith, worldwide*
- [x] Define young learner and adult learner experiences — *project record `learner_type`, `courses.audience`; SCREENS.md §3–4*
- [x] List all user roles and permissions — *10 roles, matrix derived from the migrations and enforced by `supabase/tests/authorization.test.mjs`. See `docs/decisions/authorization-matrix.md`.*
- [x] Finalize the full feature requirements — **80 flags and 18 controls in FLAGS.md, each with a precondition that describes the software as it is today** (measured 2026-11-02; the row said 47, which was the count on 2026-10-15). Eleven were retired on 2026-11-02 — seven with no written precondition, four whose features had shipped — because a switch nothing reads is a promise rather than a feature
- [x] Choose a distinctive platform name — *AyahSpring. Trademark/domain clearance still open.*
- [x] **Define first-release success criteria** — **Broader-pilot direction settled 2026-12-01:** multiple teachers, multiple courses and paid checkout in the initial acceptance criteria. **Minimum acceptance baseline:** at least one teacher and at least one course for the initial journey/checkout checks. **Broader-pilot minimum:** at least two teachers and at least two courses, the minimum implied by “multiple.” **Success checks:** at least one learner discovers a course, enrolls, studies, completes an assessment and verifies an eligible certificate; one paid checkout succeeds in a sandbox, with no live charge. The 2026-11-23 free-first/client-release and registered-business/live-payment-account gate remains; sandbox checkout does not authorize live money. See `DECISIONS.md` and D9 in `docs/remaining.md`.

## Phase 2 — Design and technical planning  (3/6 done)

- [~] Create the visual identity and design system — **colour settled: white and green. Tokens in `web/src/app/globals.css`. The mark is one eight-pointed star in `web/src/lib/brand.ts`, used by the header, favicon, app icon, share card, certificate and receipt. Type and illustration still open**
- [~] Design the key web and mobile screens — **every screen in the plan is now built, and the inventory is the app.** `SCREENS.md` holds the rows, the routed count and the four screens still unbuilt (1 ready to design, 4 blocked). The row said *50 screens inventoried, 0 designed; 38 are unblocked*, which describes a plan made before the pages existed. **D11 remains open:** the earlier five-screen priority recommendation was not adopted; its premise is stale. Whether a new design pass is needed and which screens it should prioritize remain undecided (see `docs/remaining.md`).
- [x] Choose the programming languages and frameworks — *Next.js + TypeScript, Supabase/PostgreSQL, Expo/React Native*
- [x] Design the database and backend architecture — **159 tables in `public`, row-level security on every one, 282 policies, 610 functions, modular monolith** (measured 2026-11-02). The row said *85 tables, 121 endpoints*: the table count was the day-one plan, and 121 was **app routes** — pages and route handlers together — measured on 2026-10-22, not the page count it was later quoted as
- [~] Plan security, backups and child privacy — **RLS is complete: 159 tables, all covered, all ten of the record's required access tests enforced. Retention and RPO/RTO still open**
- [x] Set up the development environment and Git repository — **Node 22 workspaces (`npm ci` at the root installs the web app), PGlite for the database suite, and `.github/workflows/ci.yml` running the structural checks, both test suites, typecheck and the production build on every push. No secrets are needed: the suite runs in memory and the build succeeds with no Supabase project configured**

## Phase 3 — Core platform  (5/7 done)

- [x] Build the backend and database — **all five schema groups complete. 159 tables, RLS on every one, 282 policies, 610 functions, 2 530 assertions in 168 suites passing (`npm run test:db`).** Measured 2026-11-02; the figures in the original row were the reading on the day it was written. The API and application layer follow.
- [x] Build registration, login and password recovery — **Application flows are implemented.** Email/password sign-up, sign-in and recovery; phone OTP request/verify/resend; Google OAuth handoff; safe callback destinations; signup agreements; and profile creation in the database are covered by focused tests. Verification: `signup`, `google sign in` and `phone_numbers` DB suites passed; auth/OAuth/phone helper tests passed 53/53; phone and account route smokes passed against synthetic services. Live email/SMS delivery, provider callback allowlists and real OAuth remain unverified and require external Supabase/provider setup; those prerequisites are tracked under the blocked deployment task, not as unfinished application code.
- [x] Implement user roles and permissions — *capability-based, not role-based. 10 roles, 4 privileged, 16 capability functions. Three real defects found and fixed in `20261021000100_authz_fixes.sql`.*
- [!] Build user profiles and account settings — **Profile scope remains:** `/account` edits only display name, preferred language and IANA time zone through session-scoped RLS; export/closure, password update/recovery and optional phone contact are also present. The email-change form now posts to a readiness-gated, same-origin server route. It checks the signed-in account's methods, verifies the current password with a non-persistent Supabase Auth client, requires the reauthenticated user ID to match the session, and only then requests `updateUser` through the existing safe code-exchange callback. **Decision (2026-10-15):** keep `ACCOUNT_EMAIL_CHANGE_READY=0`; `.env.example` remains `0`. Local helper tests cover ordering, a wrong password, missing session, mismatched user and provider errors. The previously read live Auth settings had secure email change enabled but the old-address notice disabled; live Auth behavior, delivery to both addresses and the deployed callback remain unverified, so the feature stays unavailable. Do not add profile fields without an explicitly approved purpose and scope.
- [x] Build the course catalogue, search and course pages — *`/catalogue` and `/courses/[slug]`. `subject_areas` seeded with 9 disciplines and 26 subdivisions. `supabase/tests/catalogue.test.mjs`.*
- [x] Build the help desk — *`/support` for the person asking, `/support/<caseNumber>` for the thread, `/admin/support` for the queue. `support_cases` and `support_case_messages` with session-bound writer functions, staff-only internal notes, and an audited state machine. Owner choice (2026-12-01): the owner and one named support staff member handle cases; either may answer, with first response targeted within two working days. The staff member's name remains open; the existing three-years-after-closure retention rule is unchanged. This records the service promise, not proof that support is staffed or active. `platform.support` ships off. `supabase/tests/support_cases.test.mjs`.*
- [!] Set up file storage, video delivery and deployment — *Cloudflare R2 remains selected for masters and delivery; Stream is declined because it cannot return an original upload. Teachers can upload to R2, the transcode worker exists behind `delivery.transcode`, and learner playback uses signed rendition URLs, but neither real R2 credentials/bucket/CORS nor a deployed ffmpeg worker has been verified. Worker deployment stays deferred until an approved host and budget are available. Staff upload confirmation currently checks storage presence/size, not content or malware. **Decision (2026-10-15):** free previews require sign-in. Locally, the preview page redirects signed-out visitors before reading resources, and migration `20261281176000_signed_in_free_media_previews.sql` revokes anonymous lesson-resource SELECT while preserving `learning.previews` and course-access checks for signed-in users. The DB suite now tests the actual SQL `anon` role. Real object delivery and hosted RLS remain unverified; see `NEXT.md`.*

## Phase 4 — Learning systems  (10/12 done)

- [x] Build course sections and lessons — **Implementation complete.** Teacher course/version/section/lesson authoring, ordering and learner pages are built. Authors can rename draft sections and lessons, edit a resource's learner-visible name and external HTTPS URL without changing its kind, access or library identity, and remove only eligible empty or uncited draft items. Guarded, audited removals preserve reports, transcripts, assessments, completion requirements and learner history; drafts with no lessons cannot be submitted. Verification: 154 focused database assertions across authoring, ordering, sources, draft edits/removals and media contracts passed; the `/teach`, course-settings and curriculum browser route smokes passed locally. First-party upload, transcoding and playback still need R2 credentials and a deployed ffmpeg worker; those external prerequisites remain under the blocked storage task, not this authoring task.
- [x] Build the video/audio lesson player — **Implementation complete.** Native playback covers direct HTTPS MP4/WebM/OGV and MP3/M4A/AAC/OGG/WAV/FLAC. The first-party worker (`web/src/worker/transcode-worker.ts`) uses `ffprobe` to plan renditions and registers/confirms copies; `/api/media/playback` signs short-lived URLs only for playable renditions, and the lesson player offers quality selection (default 480p). `/api/media/download` is available behind `learning.offline`; masters are never served directly. Verification: focused database suites passed; 269 targeted media/playback/transcode web tests passed; `scripts/lesson-route-smoke.mjs` passed; and Chromium audio-resume smoke passed with local synthetic media. Real R2 upload, deployed ffmpeg encoding and first-party playback remain unverified until the external credentials/worker setup tracked under the blocked storage task; `delivery.transcode` stays off until then.
- [x] Track lesson progress and course completion — *`/learn` and `/learn/[enrolmentId]`, `POST /api/progress`. Progress pinned to the enrolled version; completion derived, never stored. `supabase/tests/progress.test.mjs`.*
- [x] Build quizzes, assessments and results — *`/learn/[enrolmentId]/assessment/[assessmentId]`, `POST /api/assessment`, and authoring tools in `/teach/<courseId>`. Automatic single/multiple-choice and true/false, attempt limits; identity-checked submission and server-side auto-grading; anonymized, course-author/staff manual-answer queue with audited marking and final scoring. Answer keys unreadable by clients; low-level actor-argument grading RPCs revoked. `supabase/tests/assessment.test.mjs`, `supabase/tests/assessment_grading_workflow.test.mjs`.*
- [x] Build marked homework feedback — *`assessment_responses.grading_feedback`, written with the mark and immutable with it; a comment field in the marking queue at `/teach/[courseId]`, and the learner's comments on the assessment page. The audit records that a comment was given, not what it says. `supabase/tests/marking_feedback.test.mjs`.*
- [!] Build dated cohorts and marked assignments — **Application flows exist:** dated cohorts pinned to published versions; opt-in join/leave and private rosters; assignments with relative or cohort deadlines, text/file hand-ins, revisions and private marking. Upload confirmation currently checks R2 object presence/size then calls the trusted DB writer; it does not scan bytes. The local ClamAV adapter handles bounded files up to 25 MiB and is used only for owner-initiated quarantine inspection, not as an upload/access gate; teacher media masters may be much larger. **Decision (2026-10-15):** every uploaded file must scan before access and flagged files must stay held for manual review. Before either flag can be enabled, implement a scan gate for every upload path, bind a clean result to the exact scanned bytes, fail closed for missing/timeout/indeterminate/hash mismatch, and route flagged files to the private review queue. Also verify real R2/bucket/CORS, service-role confirmation and object deletion; confirm the active safeguarding lead, access/escalation rules and end-to-end alerts; test hosted Auth/RLS/storage. Focused local cohorts/coursework suites pass, but no real R2, ClamAV daemon, hosted database or deployed delivery path was tested. Keep `learning.assignments` and `learning.cohorts` off.
- [x] Build young learner profiles and age-appropriate learning — *Age-banded child profiles and guardian-managed access are built; under-12 learners use a guardian sign-in, ages 11–13 need the guardian's recorded yes for a login, and ages 14–17 are not asked for one. Engagement is a private streak and eight-badge shelf derived from existing progress, with no points, leaderboards or cross-child comparisons; child visibility requires both `learning.streaks` and `family.engagement`, and no engagement data is stored. Verification: focused database suites passed 140 assertions across family, age declaration, child login, learner switching, streaks, progress records and child engagement; focused web tests passed 74/74; `scripts/family-route-smoke.mjs` passed; `scripts/drawn-pages-smoke.mjs` passed 64 browser drawings. Both engagement flags remain off until explicitly enabled; this is an enablement gate, not unfinished implementation.*
- [!] Build parent/guardian dashboard and controls — **Implementation is present:** `/family` creates families, adds learners and shows course progress; `/family/guardians` collects the guardian's statement and method with a write-only evidence reference; `/admin/guardians` supports staff decisions, expiry and audit. The migration sets `family.guardian_verification` to `true` behind the owner/setup gate, so this roadmap no longer describes it as off. Verification: focused `guardians`, `guardian_consent`, `learner switcher` and `families` database suites passed 51 assertions; the family route smoke passed synthetically. **Owner intervention is required for safe operation:** choose the controlled external evidence store/process, designate reviewers and confirm review capacity; the legal review of child-verification practice (including US under-13 requirements) remains outstanding. The repository cannot supply those external controls or staff capacity.
- [x] Build the adult learning dashboard and learning paths — *`/learn` is the shared learner dashboard; `/paths` and `/paths/[slug]` provide the guided catalogue and personalized required-course progress. With `learning.paths` enabled, `/learn` and `/family/[childId]` summarize active required courses matched to the learner's audience (or `both`). `/learn` uses only the signed-in learner's rows for path progress and carry-on while household course cards remain; the child page uses the existing guarded `learner_across_courses()` result. The flag remains off until curated path content is ready.*
- [x] Build certificates and certificate verification — *`/admin/certificates` lists eligible completions and supports staff-only issuance and reasoned revocation; client calls are session-bound. Holders can print/save their certificate as PDF from `/certificates/<number>`, and `/verify/<number>` remains public. `supabase/tests/certificates.test.mjs`.*
- [x] Build saved courses — *`course_wishlist` plus `/saved`, a save button on the course page and `POST /api/wishlist`. One row per account per course, owner taken from the session rather than supplied, an optional private note that carries the "who is this for" question so saving stays one tap, a 100-row ceiling, and removal that is not flag-gated so switching the feature off cannot trap a list. `supabase/tests/course_wishlist.test.mjs`.*
- [x] Build lesson notes and bookmarks — **implementation complete.** `lesson_notes`/`lesson_bookmarks`, the private lesson-page panel and `POST /api/lesson-study-tools` are covered by database ownership/RLS checks, session-scoped API tests, and the lesson browser smoke. Notes are limited to the learner's enrolled version; optional author transcripts are separate. Verification: focused database suite (6/6), helper unit tests (2/2), and `scripts/lesson-route-smoke.mjs` passed. The `learning.notes_bookmarks` flag remains off until the retention and family-sharing policy is decided; that is an enablement gate, not unfinished implementation.

**Teacher live-class management is built; the room is not.** `/teach/[courseId]/live` now schedules with the teacher's IANA time zone and refuses skipped or repeated daylight-saving times, previews the affected audience before cancellation, and reports checked notification receipts. Teachers can attach, replace and remove HTTPS recording links; the form sends the URL to the server, but saved addresses are never rendered back into page HTML or API replies. The page and `/api/teach/live` are covered by a synthetic authenticated route smoke in CI. This does not establish real Supabase JWT/RLS/SQL behavior or that a class has carried audio or video. The actual room/media host remains the documented gap in `NEXT.md` and `docs/deploy/README.md` §3.3a.

## Phase 5 — Payments and revenue  (2/6 done; live payment work remains blocked on provider access and owner decisions)

Re-audited 2026-10-19. These six rows all said blocked, and five of them were
wrong: the money code exists and is tested. What is missing is a merchant
account, so nothing below can be exercised against a live provider — which is a
business fact, not a build task.

- [x] Design the payment and order system — **38 money tables (schema Groups 4 and 5), all enforced in SQL: integer minor units with an explicit currency and no floating point anywhere (D4), order totals that must agree with their components, append-only status history, a `financial_transactions` ledger, and a provider-event inbox that dedupes on provider plus event id so one callback cannot confirm a payment twice. Not modelled: jurisdiction-specific tax**
- [!] Integrate and test MTN Mobile Money — **Adapter code is implemented and locally tested** against synthetic provider replies (shared MTN/Airtel provider suite passed 44/44); no MTN request or payment was made. The callback remains untrusted and only authenticated status re-query may settle an order; refunds correctly refuse without separate Disbursement credentials. **External blocker:** obtain MTN merchant/sandbox access, confirm API and settlement terms, and exercise the adapter with real provider credentials before enabling or claiming live support.
- [!] Integrate and test Airtel Money — **Its separate OAuth adapter is implemented and locally tested** in the shared synthetic provider suite (44/44); no Airtel request or payment was made. It keeps its market-specific credentials, currency/country rules and untrusted-callback status re-query. **External blocker:** obtain Airtel merchant/sandbox access, confirm API and settlement terms for the intended market, and exercise real provider flows before enabling or claiming live support.
- [x] Build checkout, receipts and transaction history — **Implemented for the current staff-priced course offers.** `/courses/[slug]/buy` → `POST /api/checkout` → `create_course_order()` derives the order from server-side ids and the buyer's country, records payment attempts, and refuses a purchase that grants nothing new. `/orders` reads the order state; `/orders/[id]/receipt` prints against the immutable order number and reports only completed refunds as returned; `/billing` shows the payer's per-currency statement; `/admin/orders` records reasoned adjustments on unpaid orders. Verification: focused order/receipt/statement DB suites passed 68 assertions; checkout, receipt, order and money web tests passed 81/81; `scripts/pawapay-route-smoke.mjs` passed against synthetic Auth/REST/provider services (no real money or hosted RLS), including the pawaPay, MTN and Safaricom request/re-query paths. **Kept separate, not silently treated as done:** real provider sandbox/callback validation is blocked under the payment-flow task; D12 teacher-set pricing remains off until the owner supplies intended currencies and minimum floor amounts; provider-evidence submission and chargeback posting remain unfinished under refunds/reconciliation.
- [!] Build subscriptions and access control — **Current implementation is verified:** `/plans`, plan checkout, paid-period access, household learner allocation/removal, reasoned cancellation, full-refund closure and the renewal projection. Migration `20261281173000_subscription_learner_removal.sql` was applied and verified on the Supabase test project through protected workflow `47311592032`; production was not touched, and the migration-380 authorization protections remain intact. Focused `subscriptions`, `renewal projection` and `plan refund` DB suites passed 38 assertions; subscription web tests passed 26/26; `scripts/subscriptions-route-smoke.mjs` passed with synthetic services/no money. **Owner/provider intervention required before renewal code can be completed safely:** decide whether renewals are fresh payer-confirmed mobile-money prompts or automatic charges, what authorization/contact data may be retained for retries, and the schedule for three attempts within the seven-day grace. Existing annual plans also need an explicit interpretation of the monthly-upgrade rule. Real provider credentials and a reliable worker are external prerequisites; no Vercel deployment or live renewal is authorized.
- [~] Build refunds, reconciliation and payment administration — **`/api/refunds`, `/admin/refunds`, `/admin/reconciliation`, `/admin/disputes`, `/admin/financial-adjustments`.** The database refuses refunds above the captured balance, and a requester may not approve their own request. **Refund gate completed locally:** migration `20261281174000_refund_feature_gate.sql` enforces `commerce.refunds` at the writer boundary. When off, new requests and approval/decline decisions are refused; settlement of refunds approved before shutoff remains allowed. The owner approval path still fails closed when no owner is configured. Verification: focused refund DB suite **35/35**; all local DB suites **2,904/2,904**; focused refund web tests **73/73**; full web suite **3,088/3,088**; lint, typecheck, repository checks and synthetic orders-route smoke passed. **Hosted status:** migration 381 is applied and verified on the existing Supabase test project only; `commerce.refunds` remains off. Production and Vercel were untouched. **Still incomplete:** provider initiation and verified settlement/callback operation with real credentials, provider-evidence submission, payment reversal and chargeback ledger posting; a dispute outcome does not itself change the payer statement balance. **Anything that moves money waits on a provider — and by hand it is finance's alone** *(2026-11-01)*: `record_payment_success()` and `complete_refund()` require a finance admin or the owner, and only the service that verifies a signature may set `signature_verified = true`. The dispute writer is internal only: finance/platform admins open a case against an exact transaction and record audited, noted transitions.

*The note this phase carried — "build the `PaymentProvider` boundary now with no
implementation" — is done and was the right call. `lib/payments/provider.ts`
defines the boundary, `lib/payments/registry.ts` holds the adapters, and a
registered provider with no credentials reports `available === false` so checkout
is never offered against a provider that cannot run. Two adapters are now
registered, which is more than the note asked for; neither has been paid real
money through.*

## Phase 6 — Marketplace and governance  (6/8 done)

- [x] Build instructor applications and verification — **RESOLVED 2026-10-26** (*DECISIONS.md: "Applying is not appointing"*), and not by removing the screen. The curated cohort stayed and the queue was built: anyone may apply with their qualifications and a sample lesson, `submit_teaching_application()` creates one row and **no role**, and `decide_teaching_application()` — owner or governance, never a support agent — is the only code that ever creates an `instructor` automatically. A decline carries a written reason because the applicant reads it. "Curated" turned out to mean *decided*, not *closed*
- [x] Build course creation and curriculum tools — **Implementation complete.** `/teach` creates courses and drafts, builds and reorders outlines, adds lessons/content/sources, submits versions for review and copies published versions into new drafts. Author-owned, draft-only edit/removal writers are audited, guard against dependent learner/history records, compact positions, and retain removed media masters; empty drafts cannot be submitted. HTTPS resources and eligible caller-visible audio/video assets are supported. Verification: 154 focused database assertions across authoring, version copy, ordering, sources, draft edits/removals and media contracts passed; `scripts/teach-route-smoke.mjs`, `scripts/teach-course-route-smoke.mjs` and `scripts/teach-curriculum-route-smoke.mjs` passed locally. R2 credentials and a deployed ffmpeg worker are still needed for real first-party upload/transcoding/playback; that external setup remains under the blocked storage task, not an unfinished curriculum implementation.
- [x] Build scholar/content reviewer workflows — **RESOLVED 2026-10-27.** P6 (2026-10-15) deferred the panel rather than deleting it, and the machinery was then built and left dormant: `teaching.panel` and `governance.panel_required` both ship off, and publication in the meantime runs through the reviewer register at `/admin/reviewers` and `enforce_publication_gate()`. The nine tables were not excess — they are the deferred end-state, and building them is what turned a trap into a decision: with `governance.panel_required` on and no way to approve a case, every publication on the platform would have waited for ever
- [x] Build course approval and revision history — **`/review` is live: accept or decline an assignment, record a decision with a mandatory rationale, version transitions applied. `/admin/appeals` is live too — privileged staff read the queue and decide, and `decide_appeal()` refuses to let the original decision-maker resolve an appeal against their own decision. Review decisions are append-only, so the history is the record. A reviewer can now watch the lessons they are judging: while an assignment is accepted or in progress, its version's delivery copies play on the assignment page, and stop the moment it is completed, declined or cancelled**
- [!] Build marketplace commissions and instructor earnings — **accrual is built, payout is deferred behind `teaching.payouts`**. A sale accrues a teacher's share (50%), snapshots the share it accrued under, and since 2026-10-22 **bears its share of any order-level discount** rather than leaving the platform to absorb it. What does not exist is the money leaving: no provider, no payout policy, no tax treatment
- [!] Build payouts and instructor analytics — **3 tables with no fields and no endpoints**
- [x] Build admin dashboard and moderation tools — **Implementation complete.** `/admin` exposes the 88-flag register plus six governance/money controls; the database refuses runtime activation of `code`-gated flags, and tests keep the register aligned with `FLAGS.md`. Moderation queues cover content reports, appeals, discussion and board reports, guardian verification, support and course reviews. Cohort analytics are scoped by `cohort_learner_progress()` and exclude self-paced learners. Verification: focused DB suites passed 186 assertions across flag/register gates, staff queues, roles, reports/appeals, discussion, guardian verification, support and reviews; learner-analytics DB suite passed 25/25; `scripts/admin-route-smoke.mjs` and `scripts/teach-roster-route-smoke.mjs` passed. Feature switches remain subject to their documented preconditions; this completion is not approval to enable them.**
- [x] Build learner ratings and reviews — *`course_reviews` plus the ratings panel on `/courses/[slug]` and the held-text queue at `/admin/course-reviews`. Enrolled learners only, one review each, an account reviews as itself, the author cannot review their own course, and text is held until a person publishes it. A rating alone is counted immediately. Satisfaction only: nothing here is read by the publication workflow. `supabase/tests/course_reviews.test.mjs`.*

## Phase 7 — Mobile and advanced features  (1/6 done)

- [ ] Build the Android app experience — *one Expo codebase: this and iOS are the same build, not two tasks*
- [ ] Build the iOS app experience
- [!] Implement notifications and reminders — **Implemented:** in-app centre, derived class/renewal reminders, event writers/outbox and a Resend email dispatcher. **Decision (2026-10-15):** launch scope is in-app plus email only; SMS and push are out. Migration `20261281177000_notification_email_launch_scope.sql` documents email-only scope without changing the flag; migration `20261281178000_notification_email_only_enforcement.sql` suppresses new SMS rows and excludes legacy queued SMS from worker results. `delivery.notifications` remains off. Before outbound email, verify `RESEND_API_KEY`, sender/domain DNS, protected `CRON_SECRET`, staff worker account, scheduler and end-to-end delivery. Local contract/DB and route-smoke tests do not establish provider setup or real delivery.
- [!] Implement offline learning where supported — *Plus-only entitlement, three-device cap and 30-day expiry remain unchanged. Local implementation now fetches the per-save key at save time, wraps it under a non-extractable origin-local WebCrypto key in IndexedDB, and opens playback without requesting the key. Online opens use a separate status-only authorization check; offline opens use the saved expiry and a 5-minute high-water clock guard. Fake IndexedDB tests cover offline key availability, expiry, clock rollback, online revocation response and local erase ordering; SQL regressions cover Plus/device/save revocation. **Local page-fallback slice now implemented and focused-tested:** a separately bundled, generic shell is pre-cached by a worker registered only from authenticated `/downloads` when the flag reads true; only a failed same-origin `/downloads` navigation falls back, never personalized HTML, API/session responses or media. Sign-out and an online false/unreadable flag clear the shell and unregister the worker. A Node in-memory Cache API/network harness bundles and executes the worker, testing install/activate, exact asset precache, online-navigation non-caching, rejected-fetch fallback marking, API pass-through, direct-asset handling and sign-out cleanup. Lifecycle tests also cover false/unreadable-flag cleanup while preserving unrelated root workers and attempting all shell-cache deletions after worker API errors. **Still not full verified offline support:** detailed remaining steps, evidence matrix and blockers are tracked in [`docs/offline-learning-roadmap.md`](docs/offline-learning-roadmap.md). the normal page remains server-rendered, physical Android/Chrome behavior is untested, local clocks/storage are not tamper-proof, and a disconnected device cannot learn of revocation until reconnecting. Keep `learning.offline` off until browser/device tests, local-copy erasure/evidence semantics and secure `OFFLINE_VAULT_SECRET` configuration are verified.*
- [x] Add analytics and reporting — **Implementation complete.** The nine-event vocabulary is closed in `analytics_event_codes` and instrumented at all owning pages/routes (lesson/course/plan views, catalogue search, checkout, download, live join, and the two refusal paths). Signed-out visitors are not tracked; the flag ships off under owner control. Admin/staff reports and the teacher course aggregates are implemented; cohort learner progress is separately limited to active members in the pinned course version and excludes self-paced learners. Retention was decided on 2026-10-22: keep event rows indefinitely, append-only, and de-identify actor references on account closure. Verification: focused `analytics events` and `learner analytics` DB suites passed 43 assertions; analytics and cohort helper tests passed 43/43; a new wiring test now requires every DB-accepted event code to appear at its live call site; TypeScript typecheck passed. No real-world analytics has been enabled or deployed.
- [ ] Prepare international currencies, languages and payment expansion

## Phase 8 — Launch and scale  (3/8 done)

- [x] Test all roles and complete user journeys — *two suites, both against the real schema with no fixtures standing in for people: `first_day.test.mjs` walks the four customer journeys (owner appoints and publishes, teacher authors to publication past a reviewer, stranger becomes a learner and finishes to a verified certificate, parent adds a child and watches them learn) and ends by running `docs/deploy/verify.sql` on the platform they just used; `staff_day.test.mjs` walks the three staff roles through one day and pins who may appoint, refund, verify and decide. Between them they found three defects no feature suite could see, all fixed: a new teacher could not read back the version they had just created, certificates could be issued but never asked for, and the least-privileged staff role could appoint a platform admin and revoke the owner's. **Not covered, and deliberately:** the scholarly panel (dormant per P6, so there is no role journey to walk until it is switched on) and the paid journey (now part of D9's initial acceptance criteria, with a sandbox test specified but not yet run; sandbox credentials and an end-to-end verification are still needed, P12)* **Mis-marked until 2026-11-02:** the row described finished work and the conflict mark had never been removed, which is why the header counted five conflicts while this section listed four
- [~] Run security, privacy and performance checks — **Local review underway:** `npm audit --audit-level=moderate` found 0 vulnerabilities; the full web suite now passes 3,125/3,125, including bundled offline-worker and shell-lifecycle coverage; repository checks, lint, typecheck and the production build passed. A fresh root `npm test` rerun timed out after 20 minutes in `test:db`; it reported no failing assertion before timeout, so the aggregate run remains incomplete. Global `X-Content-Type-Options`, `Referrer-Policy` and host-only HSTS (`max-age=31536000`, no subdomain/preload scope) are configured; `X-Powered-By` is disabled, and focused tests cover the headers. No blanket frame-denial header is set because it could block Arena's cross-origin preview; CSP and an origin-aware frame policy remain unconfigured. Read-only hosted metadata found 195 public tables with RLS enabled (40 have no explicit policy, hence default-deny; three still have authenticated table grants), but this is not an API-role privacy test. More seriously, 135 of 842 public-schema routines retain `EXECUTE` for `PUBLIC`, including 60 `SECURITY DEFINER` routines. ACL checks confirm anon and authenticated can execute data-returning helpers including `enrolment_progress_summary(uuid)` (which has no caller check) and `can_access_course_version` (which accepts an arbitrary learner ID). Treat this as a high-priority potential privacy exposure; no PostgREST request or row data was used, so exploitability and actual disclosure are not yet verified. `20261281144000_platform_default_grants.sql` revokes grants from named API roles but does not close `PUBLIC` execution. **Recommended next:** review an explicit routine allowlist/revoke migration and add direct anon/authenticated API regression tests before sign-off. Auth metadata has secure email change on but the old-address notification off, no custom SMTP host, and Google OIDC `skip_nonce_check` on; the email-change gate remains off. The local server route now reauthenticates before requesting an update, but live Auth behavior and notification delivery remain unverified. The same snapshot says password updates require neither the current password nor reauthentication, and accepts six-character passwords while the signup form asks for eight; `/account/password` calls `updateUser` directly. Review those settings and password-recovery compatibility before enabling stronger provider policy. Vercel exposes no projects to this connection, so deployed headers could not be checked. The production build emitted 77 static pages. The 121 client JS chunks total 2.27 MB raw / 696 KB gzip across all chunks; server SSR chunks total 18.44 MB raw, including a 13.76 MB locale-catalogue chunk. This is not a per-route download budget or a runtime measurement. **Still open:** browser edge sweep (Playwright/Chrome paths are unset and no local Chromium binary is available), hosted RLS/privacy tests including routine grants, review of the Google nonce setting, email-provider/callback verification, and realistic load/performance testing. Local checks are not a release security sign-off.
- [!] Test real payment flows and failure cases — **D9 requires a successful sandbox checkout for initial acceptance; no live charge is authorized. Real/production provider flows remain unverified pending merchant credentials and the registered-business/live-payment-account gate; see `docs/remaining.md`.**
- [!] Publish approved initial learning content — **D10 settles prayer foundations as the first course topic. D9 sets a broader pilot with at least two teachers and at least two courses; the one-teacher/one-course acceptance baseline does not by itself satisfy pilot scope. One-journey and sandbox-checkout checks are specified. The syllabus and lesson count are also open (the eight-to-ten lesson recommendation was not adopted). Topic selection is not content approval; authoring and review remain outstanding.**
- [~] Deploy production website and backend — *the runbook is written and half of it executes itself: `docs/deploy/README.md` covers the project, the migrations, the first owner role, the environment, R2, the encoder, email and Google sign-in in order, with the output each step should produce; `docs/deploy/verify.sql` answers "did the schema land" in twelve rows; and both pieces of SQL a person pastes are executed by `supabase/tests/deploy_runbook.test.mjs`, so the instructions cannot quietly stop working. `check:repo` refuses a deployment variable the runbook never names. **What is left is accounts and credentials, not code**: no Supabase project, no R2 bucket, no ffmpeg host, no provider key*
- [ ] Submit mobile apps for review and publication — *Apple $99/yr, fee waiver worth checking; Google $25 once*
- [x] Launch in Uganda and monitor feedback — **RESOLVED 2026-10-15**, the day the recorded decision was taken: worldwide ambition, Uganda important and not exclusive. What is left of this row is not a decision but a deployment, which the blocked storage row and D9 in `docs/remaining.md` both describe. The operator is AyahSpring, operated from Uganda — and the platform does not narrow to it
- [x] Plan international expansion based on evidence — **RESOLVED 2026-10-22**, in the shape this row asked for. Expansion is not a second launch; it is **the buyer's country choosing the price**: an exact match on the payer's country, then the price's declared default for its currency, then a refusal rather than a guess — resolved inside `create_course_order()`, so a posted price id is no longer trusted

---

## The conflicts, and how each one ended

The list here used to be four *warnings* — things a reader must not do — written
when the source plan still contradicted the recorded decisions. Every one of them
is now closed, and the difference between a warning and a record is that a record
carries a date. The five rows above marked `[X]` are resolved; this is the same
five, in order of the decision that ended them.

1. **"Initial market: Uganda" / "Launch in Uganda."** Closed **2026-10-15** —
   worldwide ambition, Uganda important but not exclusive. The architecture is
   country-agnostic, and the operator being *AyahSpring, operated from Uganda* is a
   fact about who runs the platform, not a limit on who may buy from it.
2. **"Choose a distinctive platform name."** Closed **2026-10-15** — AyahSpring.
   Trademark and domain clearance remain open, and they are a task, not a conflict.
   ("Noor Academy" is a live competitor and is not this platform's name.)
3. **"Choose the programming languages and frameworks."** Closed **2026-10-15** —
   Next.js, Supabase, Expo.
4. **Phase 6 as written assumes an open marketplace and a scholarly panel.** Closed
   in two halves: **2026-10-15** for the panel (P6 — deferred, then built dormant on
   2026-10-27) and **2026-10-26** for applications (a queue with a decision, not an
   open marketplace). Both halves were resolved by keeping the machinery and taking
   the decision out of the code.
5. **The fifth conflict was not a conflict.** *Test all roles and complete user
   journeys* described finished work and had been marked `[X]` by mistake. It is
   closed **2026-11-02** by correcting the mark.

## The real critical path

Not Phase 1. It's:

> **First-release acceptance criteria → visual identity → Group 1 backend → auth →
> catalogue → a multi-teacher, multi-course pilot with real learners and paid
> checkout in the acceptance criteria.**

Everything else is either already done or blocked on a fact.

---

# Before anything is built

**Read `IRREVERSIBLE.md` first.** Nine decisions are expensive to reverse and
must be settled before code. Everything else can change later, cheaply and on
purpose. The most urgent is **multi-tenancy** — `tenant: 0` in the project
record, and retrofitting it touches nearly every table.

---

# Completion gates

Adopted from the 14-phase master plan. These are the strongest thing in it: a
phase is not finished because its tasks are ticked, it is finished when the
gate statement is **true and tested**.

| Phase | Gate — must be true before moving on |
|---|---|
| 1 | A written requirements document defines every major module and user role. **MET** — project record + these six files |
| 2 | Architecture, database plan, design system and key screen designs are documented and consistent. **NOT MET** — design system and screen designs missing |
| 3 | Users can securely register, log in, access permitted areas and manage their profiles |
| 4 | A learner can discover a course, study its lessons, complete assessments and receive a certificate when eligible |
| 5 | Children can learn in their own environment; guardians can safely manage profiles and view appropriate progress |
| 6 | Adult learners can follow structured learning paths and track progress across subjects |
| 7 | Payments correctly grant and revoke access; transactions can be reconciled and audited |
| 8 | Qualified instructors can submit courses, get them approved, sell them and track earnings — **deferred; conflicts with the curated-cohort decision** |
| 9 | Religious courses cannot bypass review, and every decision is traceable — **replace panel with light peer review per P6** |
| 10 | The platform can be operated without editing production database records directly |
| 11 | Web and mobile clients use the same account, course, progress and payment systems |
| 12 | New countries can be introduced through configuration, not a rewrite |
| 13 | Secure enough for launch, critical journeys work, backups tested, incident procedures in place |
| 14 | Growth is based on measured demand, sustainable operating costs and verified educational quality |

# Rules for not getting lost

Adopted verbatim from the master plan. These are correct and worth keeping
where they can be seen every session.

1. **One active task at a time.** Don't start five modules because a tool suggests them.
2. **Test before ticking.** A feature is complete only when it works and its edge cases are tested.
3. **Commit working code to Git.** Never end a long session with no recoverable version.
4. **Record decisions.** Document *why*, in `DECISIONS.md`.
5. **Don't postpone security.** Auth, permissions, child privacy and payment integrity belong in the original design.
6. **Comprehensive architecture, staged releases.** Design for the whole system; don't require every feature before the first release.
7. **Never put live secrets or production credentials into AI prompts or source control.**

---

# Phase 1 — true state (8 of 9 complete)

| Task | State | Evidence |
|---|---|---|
| 1.1 Choose and verify the final platform name | **PART** | AyahSpring chosen; trademark/domain clearance open |
| 1.2 Mission, audience, value proposition | **DONE** | record: mission, vision, 6 values |
| 1.3 Young learner experience | **DONE** | record + `SCREENS.md` §3 |
| 1.4 Adult learner experience | **DONE** | record + `SCREENS.md` §4 |
| 1.5 List all user roles | **DONE** | 10 roles |
| 1.6 Complete feature list | **DONE** | 80 flags and 18 controls |
| 1.7 Free / paid / subscription / marketplace revenue | **DONE** | record `revenue_model` |
| 1.8 Launch requirements, Uganda and international | **DONE** | Worldwide ambition; Uganda is important, not exclusive (DECISIONS.md, 2026-10-15). First-release acceptance criteria remain a separate open item. |
| 1.9 Project folder, master checklist, decision log | **DONE** | the six files in this repo |

**The master plan says the next step is "choosing a distinctive platform name
and writing the final requirements document." Both already exist.** Following
it literally restarts work that finished today.
