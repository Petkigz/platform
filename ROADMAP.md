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

**Progress: 38 done · 6 part · 2 todo · 13 blocked · 0 conflict  (59 total)**

The progress split above is the sum of the marks in this file and is updated
when a task changes state. The technical figures from the tree — the migrations,
the running schema, the App Router and the two test suites — are dated readings,
not status marks. The current branch candidate and verification are recorded
separately below. The previous line said *11 done · 9 part · 16 todo · 13 blocked
· 4 conflict (53 total)*, which was wrong about the total before it was wrong
about the split: the checklist had grown to 59 rows and the header had not. The five conflict rows are resolved below, each with the
date of the decision that ended it and where that decision is recorded.

## At a glance — done, missing and next

The 59-row checklist is the source of truth: **38 done, 6 in progress, 2 ready
but not started, and 13 blocked**. `[x]` completes only the scope described in
that row; it does not mean a feature is enabled, hosted, deployed or approved for
release.

- **Done (38):** requirements and launch criteria; web foundation (authentication,
  roles, catalogue, support); learning foundation (course authoring, lessons,
  assessments, completion, certificates); administration/review/governance;
  checkout and order history; analytics. Task rows below give the scope and
  evidence.
- **In progress (6):** security, backups and child-privacy follow-up; refunds,
  reconciliation and payment administration; security/privacy/performance
  validation; production deployment preparation; Android app; iOS app.
- **Ready, not started (2):** international currency, language and payment
  expansion; mobile-store submissions.
- **Blocked (13):** account settings; live storage/video delivery; cohorts and
  assignments; guardian controls; MTN and Airtel provider integration; recurring
  subscriptions; marketplace earnings and payouts; notifications; verified
  offline learning; real payment testing; approved initial learning content.
  Several blocked rows already have local code; their external, operational or
  review gates are called out in the task details.

**D4 renewals:** the policy, consent, worker, attempt/settlement and operations
code is implemented and locally tested, but none of the nine D4 migrations has
been applied to Supabase or deployed. `commerce.subscriptions` stays code-gated;
the recurring-provider registry and approved mandate-action origins are empty.
No D4 provider call or scheduled worker run has occurred, and no live renewal has
been charged. The D4 path cannot charge. Provider-specific mandate
enrollment/revocation/callback integration, sandbox validation and separately
authorized deployment remain open.

**Latest recorded verification:** the repository check finds **405 migrations**
and **195 registered database suites**. The complete web suite passed
**3,243/3,243 tests across 311 files**; ten selected DB suites passed **99/99**.
The full DB run exceeded 30 minutes and was stopped, so full database-suite
verification remains open. `npm run check:repo`, `git diff --check`, the web
typecheck and focused lint passed in the recorded validation; see `NEXT.md` for
scope and evidence.

The owner has clarified there is one hosted Supabase project under development,
with no separate test/staging project or local app host. Historical use of
“test project” in this roadmap and workflow names is not evidence of another
instance; the current database branch is `main`.

**A technical number in this file is a measurement with a date, not a memory.**
Where a figure appears without a date it is the 2026-11-03 reading: 164 ordinary
public tables, 283 policies, 80 flags and 18 controls, 128 page routes and 117
route handlers. At that reading, the local tree had 387 migration files. The
latest local candidate then was `20261281180000_payment_dispute_chargeback_ledger.sql`:
its selected local PGlite dispute, payer-statement, API-privilege and
staff-attention tests passed 45/45. The writer records a separately provider-
confirmed event; it does not contact a provider or move funds. It had not been
applied to a hosted project. The four preceding local-only migrations,
`20261281176000_signed_in_free_media_previews.sql`,
`20261281177000_notification_email_launch_scope.sql`,
`20261281178000_notification_email_only_enforcement.sql` and
`20261281179000_api_role_context_compatibility.sql`, were applied in the local
PGlite harness only; none was applied to a hosted project. The committed
API-routine EXECUTE-boundary migration `20261281175000_api_routine_execute_boundaries.sql`
was recorded as applied on the connected project's default branch for direct
API verification; the earlier workflow described the target as a test project,
but the current connector does not label its environment. Do not treat that
historic label as proof of production status or safety. Before migration 600,
the database suite passed 2 598 assertions in 170 suites; after migrations 600–650,
58 focused child-login, handover, flag and RPC-contract checks passed. The full database rerun, previously pending after concurrent source changes, passed in CI on `c936de2` (run `47326692566`). The web suite passed 2 072 tests.

**Hosted migration status:** the owner-approved, protected 387-to-394 workflow
run `49296633371` succeeded on commit `14f5f7d`, applying the exact seven
migrations to Supabase ref `glhxtsgrhhvtbsnlxgxu`, database branch `main`. The
owner clarified this is the sole hosted project under development; historical
`test`/`non-production` workflow labels do not describe a separate project.
The runner verified the 394-version history, expected schema/API-grant
fingerprints, guarded-table aggregate counts and one policy-email template; an
independent read-only query confirmed all seven requested IDs. This is not
release sign-off or an HTTP behavior test.

Follow-up hosted SQL-role checks confirm `anon` cannot read reviewer
`internal_notes` or authorization status/approver fields, and neither `anon` nor
`authenticated` has direct guardian-table DML. `anon` has no direct reviewer
DML; hosted `authenticated` has table-level INSERT/UPDATE/DELETE on
`reviewer_profiles` and `reviewer_subject_authorizations`, plus 42
INSERT/UPDATE column-privilege rows across reviewer tables. RLS scopes profile
writes to the caller's own profile or privileged users, with the
`protect_reviewer_verification` trigger blocking self-verification.
Authorization INSERT/UPDATE and privileged profile UPDATE use the broad
`is_privileged()` predicate. The hosted roles catalog marks `support_agent`,
`finance_admin`, `governance_admin` and `platform_admin` as privileged; no
user-role assignments were queried. The audited `set_reviewer_status()` and
`set_reviewer_authorization()` RPCs require governance/platform admin. This is a
SQL-role boundary finding, not proof of PostgREST/HTTP exposure; no hosted
reviewer DML or JWT-backed HTTP test was performed.

The owner authorized a local-only candidate migration,
`20261281188000_reviewer_audited_write_boundary.sql`. It revokes table- and
column-level direct DML on all four reviewer-register tables and adds audited
biography-update and self-withdrawal RPCs. An active reviewer can still
withdraw; a suspended reviewer cannot. Focused PGlite regression suites passed
64/64, and the pinned hosted migration-394 guard tests passed 15/15 while
rejecting the extra 395th local migration. **The migration has not been applied
to Supabase**; the hosted grant finding remains open, and the local tests do not
verify HTTP behavior. The completed seven-migration hosted apply must not be
repeated or extended without separate approval.

Read-only catalog queries succeeded against Supabase ref
`glhxtsgrhhvtbsnlxgxu`. Supabase `get_project` confirms `platform`,
`ACTIVE_HEALTHY`, `eu-west-1` and PostgreSQL 17.11, but does not identify the
environment. The latest read-only health response reports Auth, DB, REST,
Realtime and Storage `ACTIVE_HEALTHY`; Realtime metadata separately reports
`db_connected=false`, `replication_connected=false` and `connected_cluster=0`.
Treat that discrepancy as Realtime connectivity needing follow-up, not as an
HTTP test or proof of full service operation. A count-only `auth.users` query
returned 3; no identity rows were read and no hosted writes were made. The
latest Supabase `list_projects` call succeeded and included the known `platform`
ref; it does not establish deployment stage or change the owner's stated scope.
An earlier Vercel project-list response was anomalous; fresh Vercel
`list_projects` and `list_teams` calls both returned `Access denied` for token
permissions or team scope, and the prior
credential validation returned `Invalid credentials`. No Vercel project,
deployment or domain lookup succeeded; runtime remains unverified. The branch
listing contains only default `main`; after the protected apply, the migration
ledger contains 394 versions through `20261281187000`. No isolated branch is
available for hosted schema comparison. The earlier pre-apply catalog snapshot
showed RLS enabled, not forced, and authenticated INSERT/UPDATE/DELETE grants
on both guardian tables. Before migration `20261281187000`, the RLS policies
narrowed relationship writes: `gr_insert` permitted a privileged actor or an
active non-billing family member but did not bind `guardian_user_id` to the
actor or require pending status. No relationship INSERT trigger existed; the
DELETE grant had no matching policy. The verification-case `ALL` policy was
limited to governance/platform admins. Together with the active-row constraints,
current-consent predicate and `can_access_learner()`, the pre-apply snapshot
showed a high-priority database-role path around the reviewed consent RPC. The protected migration workflow
has since applied the reviewed boundary; it verified the expected schema/grant
fingerprint. No HTTP/PostgREST request or exploit test was attempted.

Migration `20261281187000_guardian_consent_write_boundary.sql` revokes direct
DML, retains the checked consent RPCs, and leaves account closure, accepted
account-merge decisions and platform-admin retention jobs behind their existing
scoped SECURITY DEFINER paths. The 396-migration checkpoint passed full
PGlite 2,935/2,935 across 191 suites, including the ACL-matrix regression. The
395th migration is the local-only reviewer-boundary candidate; the 396th is the
coursework file-scan gate; the 397th is the D4 subscription policy gate; the
398th is the D4 grace and consent implementation; the 399th is the local-only
D4 attempt ledger and restricted claim/outcome RPCs; the 400th is the local-only
atomic renewal success-settlement writer; the 401st is the local-only renewal
worker loader/access-expiry RPC; the 402nd adds the local service-only scheduler
lease and durable cursor; the 403rd adds the caller's phone and renewal-prompt
consent to their own data export; the 404th adds payer-consented mandate
enrollment plus private finance/platform-admin operations; and the 405th adds
durable private mandate-revocation follow-up and blocks new setup while an older
provider-side revoke is unresolved. The current local tree has 405 migrations.
These eleven candidates (395th–405th) are not applied to Supabase. The owner confirmed that `orders.payment_evidence` keeps the existing visibility to active billing-account members and privileged staff; the Group 5 RLS tests cover it without changing policy. The D4 cron handler remains unscheduled in `web/vercel.json`; no
automatic renewal schedule is configured or deployed. The focused guardian
selection passes 22/22; the broader child/access and lifecycle selections
previously passed 155/155 and 90/90. Fresh Vercel `list_projects` and
`list_teams` calls returned `Access denied` for token permissions or team scope;
prior credential validation returned `Invalid credentials`. Deployed runtime
remains unverified. The board credential queue still needs a separately
approved read projection. Reviewer projection migrations are applied, but
hosted API behavior remains untested. Account-bearing/hosted backup and restore,
independent backup-artifact review, Auth remediation and OAuth-secret rotation,
RPO/RTO, retention policy and qualified child-privacy/legal review remain open.
The seven database migrations were applied; no Auth setting or deployment was
changed. See `docs/security/phase-2-hosted-review.md` for evidence and limits.

---

## Phase 1 — Define the project  (6/6 done)

- [x] Confirm the platform's purpose and target users — *DECISIONS.md: children and adults, Islamic faith, worldwide*
- [x] Define young learner and adult learner experiences — *project record `learner_type`, `courses.audience`; SCREENS.md §3–4*
- [x] List all user roles and permissions — *10 roles, matrix derived from the migrations and enforced by `supabase/tests/authorization.test.mjs`. See `docs/decisions/authorization-matrix.md`.*
- [x] Finalize the full feature requirements — **80 flags and 18 controls in FLAGS.md, each with a precondition that describes the software as it is today** (measured 2026-11-02; the row said 47, which was the count on 2026-10-15). Eleven were retired on 2026-11-02 — seven with no written precondition, four whose features had shipped — because a switch nothing reads is a promise rather than a feature
- [x] Choose a distinctive platform name — *AyahSpring. Trademark/domain clearance still open.*
- [x] **Define first-release success criteria** — **Broader-pilot direction settled 2026-12-01:** multiple teachers, multiple courses and paid checkout in the initial acceptance criteria. **Minimum acceptance baseline:** at least one teacher and at least one course for the initial journey/checkout checks. **Broader-pilot minimum:** at least two teachers and at least two courses, the minimum implied by “multiple.” **Success checks:** at least one learner discovers a course, enrolls, studies, completes an assessment and verifies an eligible certificate; one paid checkout succeeds in a sandbox, with no live charge. The 2026-11-23 free-first/client-release and registered-business/live-payment-account gate remains; sandbox checkout does not authorize live money. See `DECISIONS.md` and D9 in `docs/remaining.md`.

## Phase 2 — Design and technical planning  (5/6 done)

- [x] Create the visual identity and design system — **Baseline documented and implemented:** white/green palette and one shared eight-pointed mark; local sans, shared system-serif display, Arabic Naskh and monospace roles; type scale, leading, spacing, surface, radius and elevation tokens. Decorative illustration is deliberately omitted for launch; the CSS-built abstract geometric motif is sufficient. `docs/design-system.md` records the rules; `web/src/lib/design-system.test.ts` protects the font roles and token contract. No remote font dependency was introduced.
- [x] Design the key web and mobile screens — **Six responsive-web screen blueprints are documented:** catalogue, course detail, buy confirmation, lesson study, guardian view for one child, and public certificate verification. Each specifies desktop/phone hierarchy, language direction, privacy and key empty/error/access states. The sequence follows the accepted learner journey; `SCREENS.md` separates blueprint scope from implementation readiness. `docs/remaining.md` D11 records the scope. The shared Expo app now has initial native learner routes, but broader Android/iOS implementation and device review remain separate Phase 7 work.
- [x] Choose the programming languages and frameworks — *Next.js + TypeScript, Supabase/PostgreSQL, Expo/React Native*
- [x] Design the database and backend architecture — **159 tables in `public`, row-level security on every one, 282 policies, 610 functions, modular monolith** (measured 2026-11-02). The row said *85 tables, 121 endpoints*: the table count was the day-one plan, and 121 was **app routes** — pages and route handlers together — measured on 2026-10-22, not the page count it was later quoted as
- [~] Plan security, backups and child privacy — **One hosted Supabase project under development; no separate test/staging project or local app host (owner clarification).** The protected run `49296633371` applied the exact seven migrations to ref `glhxtsgrhhvtbsnlxgxu`, database branch `main`; do not rerun them. Historical `test`/`non-production` workflow labels are not evidence of another instance. The reviewer public projections and guardian write boundary are applied and were checked by the runner's schema/grant fingerprint. Read-only SQL-role checks confirm `anon` cannot read reviewer `internal_notes` or authorization status/approver fields. `anon` has no direct reviewer-table DML; hosted `authenticated` has table-level INSERT/UPDATE/DELETE on `reviewer_profiles` and `reviewer_subject_authorizations` plus 42 INSERT/UPDATE column-privilege rows across reviewer tables. RLS limits profile writes to the caller's own row or privileged users, and `protect_reviewer_verification` blocks self-setting verified states/fields; authorization INSERT/UPDATE require `is_privileged`. The owner authorized local-only candidate `20261281188000_reviewer_audited_write_boundary.sql` with reviewer-focused PGlite regressions (102/102; an earlier full local DB run passed 2,945/2,945 across 193 suites, but the latest full run on the current tree exceeded 30 minutes and was stopped, so current full-suite verification remains open) and pinned migration-394 guard tests (15/15); it revokes direct DML on four reviewer-register tables, adds audited biography/self-withdrawal RPCs and preserves active self-withdrawal while refusing suspended self-withdrawal. **Not applied to Supabase:** the hosted SQL-role finding remains open; no hosted reviewer DML or JWT-backed HTTP/PostgREST behavior was tested. The guardian tables have no direct DML for `anon` or `authenticated` after migration 87000. Local PGlite suites passed, but do not establish hosted API behavior. Hosted-backup run `45846024710` succeeded, produced an encrypted artifact and restored to disposable GitHub-runner scratch; its report found no Auth rows at that time, while the latest count-only read found 3 `auth.users` rows; no identities or emails were read. Artifact package and encrypted-file sizes differ by 178 bytes; this alone does not establish corruption, but the extracted-file hash has not been checked. Run `49296632715` was skipped by its commit-prefix gate; `49296632759` was a synthetic drill, not a hosted backup. The one authorized backup run `49537225810` is reported completed successfully after the protected environment gate. Its check-run summary reports an account-bearing copy (three `auth.users` rows plus five other non-empty Auth tables) and a matching empty-PostgreSQL-17.11 scratch restore: 537 rows, all table rows/sequences and shape counts, 1,240 API-role privileges, and four defaults. The run's 2026-12-15 GitHub timestamps follow the historical 2026-10-15 review and precede the 2026-12-16 follow-up; they are not future-dated relative to that follow-up, so the date-order discrepancy is resolved. One run does not establish a recurring 24-hour RPO, private 30-day retention or hosted restore; see `docs/security/phase-2-hosted-review.md`. Encrypted file: 557,915 bytes; reported SHA-256 `519a8d4d5370992e878e9c7fac7a7702f459a4c8dbb18b22b807e8fddb7ba24f`; GitHub artifact package: 558,093 bytes, public and configured for 90 days. The package itself was not downloaded for independent hash verification. No second run or alternate approval path was attempted. A private durable copy and hosted restore remain unverified. Owner-selected policy targets are RPO ≤24h, RTO ≤24h, and 30-day private encrypted retention with the decryption key held separately; these are not operationally evidenced, and the optional weekly cadence/public 90-day artifact do not meet them. Auth hardening/OAuth-secret rotation remain open. The owner reports a qualified child-privacy/legal reviewer is engaged, but review scope/findings/evidence remain outstanding. Prior Vercel project/team reads were denied and credential validation failed; these endpoint-specific responses do not prove general connection failure or a deployment state. Runtime/domain state remains unverified. No hosted Auth setting, deployment, or domain was changed.
- [x] Set up the development environment and Git repository — **Node 22 workspaces (`npm ci` at the root installs the web app), PGlite for the database suite, and `.github/workflows/ci.yml` running the structural checks, both test suites, typecheck and the production build on every push. No secrets are needed: the suite runs in memory and the build succeeds with no Supabase project configured**

## Phase 3 — Core platform  (5/7 done)

- [x] Build the backend and database — **all five schema groups complete. 159 tables, RLS on every one, 282 policies, 610 functions, 2 530 assertions in 168 suites passing (`npm run test:db`).** Measured 2026-11-02; the figures in the original row were the reading on the day it was written. The API and application layer follow.
- [x] Build registration, login and password recovery — **Application flows are implemented.** Email/password sign-up, sign-in and recovery; phone OTP request/verify/resend; Google OAuth handoff; safe callback destinations; signup agreements; and profile creation in the database are covered by focused tests. Verification: `signup`, `google sign in` and `phone_numbers` DB suites passed; auth/OAuth/phone helper tests passed 53/53; phone and account route smokes passed against synthetic services. Live email/SMS delivery, provider callback allowlists and real OAuth remain unverified and require external Supabase/provider setup; those prerequisites are tracked under the blocked deployment task, not as unfinished application code.
- [x] Implement user roles and permissions — *capability-based, not role-based. 10 roles, 4 privileged, 16 capability functions. Three real defects found and fixed in `20261021000100_authz_fixes.sql`.*
- [!] Build user profiles and account settings — **Profile scope remains:** `/account` edits only display name, preferred language and IANA time zone through session-scoped RLS; export/closure, password update/recovery and optional phone contact are also present. `/account/password` now posts to a same-origin server route: ordinary changes verify the current password and matching Auth user server-side, while a verified recovery OTP can mint a 15-minute, user-bound HMAC proof using the server-only `PASSWORD_RECOVERY_PROOF_SECRET`; the database-confirmed child-first-password state retains its separate path. This removes direct browser `updateUser` calls; it does not change the hosted Auth setting that still permits direct Auth API updates without reauthentication. The email-change form now posts to a readiness-gated, same-origin server route. It checks the signed-in account's methods, verifies the current password with a non-persistent Supabase Auth client, requires the reauthenticated user ID to match the session, and only then requests `updateUser` through the existing safe code-exchange callback. **Decision (2026-10-15):** keep `ACCOUNT_EMAIL_CHANGE_READY=0`; `.env.example` remains `0`. Local helper tests cover ordering, a wrong password, missing session, mismatched user and provider errors. The current read-only Auth config confirms secure email change is on but old-address notifications and provider password-change reauthentication are off; live Auth behavior, delivery to both addresses and the deployed callback remain unverified, so the feature stays unavailable. Do not add profile fields without an explicitly approved purpose and scope.
- [x] Build the course catalogue, search and course pages — *`/catalogue` and `/courses/[slug]`. `subject_areas` seeded with 9 disciplines and 26 subdivisions. `supabase/tests/catalogue.test.mjs`.*
- [x] Build the help desk — *`/support` for the person asking, `/support/<caseNumber>` for the thread, `/admin/support` for the queue. `support_cases` and `support_case_messages` with session-bound writer functions, staff-only internal notes, and an audited state machine. Owner choice (2026-12-01): the owner and one named support staff member handle cases; either may answer, with first response targeted within two working days. The staff member's name remains open; the existing three-years-after-closure retention rule is unchanged. This records the service promise, not proof that support is staffed or active. `platform.support` ships off. `supabase/tests/support_cases.test.mjs`.*
- [!] Set up file storage, video delivery and deployment — *Cloudflare R2 remains selected for masters and delivery; Stream is declined because it cannot return an original upload. Teachers can upload to R2, the transcode worker exists behind `delivery.transcode`, and learner playback uses signed rendition URLs, but neither real R2 credentials/bucket/CORS nor a deployed ffmpeg worker has been verified. Worker deployment stays deferred until an approved host and budget are available. Staff upload confirmation currently checks storage presence/size, not content or malware. **Decision (2026-10-15):** free previews require sign-in. Locally, the preview page redirects signed-out visitors before reading resources, and migration `20261281176000_signed_in_free_media_previews.sql` revokes anonymous lesson-resource SELECT while preserving `learning.previews` and course-access checks for signed-in users. The DB suite now tests the actual SQL `anon` role. Real object delivery and hosted RLS remain unverified. Direct Vercel project/target inspection remains unavailable because the connected account lacks project-list access, although GitHub reports the Vercel deployment for branch commit `3e874c2` completed. Separately, the Cloudflare Workers Build preview for `arena/4f30fd1d-platform` completed as build `bdd18223-f015-4517-b5ac-1185bd0a4926`. The owner later said “it worked now” without specifying what worked or confirming `PREVIEW_PASSWORD` was set. The build result does not verify runtime behavior, password enforcement or data isolation, and is not production evidence; R2 credentials/bucket/CORS and ffmpeg hosting also remain unverified. The isolated Cloudflare compatibility probe remains a separate local-only experiment. See `docs/deploy/README.md` and `NEXT.md`.*

## Phase 4 — Learning systems  (10/12 done)

- [x] Build course sections and lessons — **Implementation complete.** Teacher course/version/section/lesson authoring, ordering and learner pages are built. Authors can rename draft sections and lessons, edit a resource's learner-visible name and external HTTPS URL without changing its kind, access or library identity, and remove only eligible empty or uncited draft items. Guarded, audited removals preserve reports, transcripts, assessments, completion requirements and learner history; drafts with no lessons cannot be submitted. Verification: 154 focused database assertions across authoring, ordering, sources, draft edits/removals and media contracts passed; the `/teach`, course-settings and curriculum browser route smokes passed locally. First-party upload, transcoding and playback still need R2 credentials and a deployed ffmpeg worker; those external prerequisites remain under the blocked storage task, not this authoring task.
- [x] Build the video/audio lesson player — **Implementation complete.** Native playback covers direct HTTPS MP4/WebM/OGV and MP3/M4A/AAC/OGG/WAV/FLAC. The first-party worker (`web/src/worker/transcode-worker.ts`) uses `ffprobe` to plan renditions and registers/confirms copies; `/api/media/playback` signs short-lived URLs only for playable renditions, and the lesson player offers quality selection (default 480p). `/api/media/download` is available behind `learning.offline`; masters are never served directly. Verification: focused database suites passed; 269 targeted media/playback/transcode web tests passed; `scripts/lesson-route-smoke.mjs` passed; and Chromium audio-resume smoke passed with local synthetic media. Real R2 upload, deployed ffmpeg encoding and first-party playback remain unverified until the external credentials/worker setup tracked under the blocked storage task; `delivery.transcode` stays off until then.
- [x] Track lesson progress and course completion — *`/learn` and `/learn/[enrolmentId]`, `POST /api/progress`. Progress pinned to the enrolled version; completion derived, never stored. `supabase/tests/progress.test.mjs`.*
- [x] Build quizzes, assessments and results — *`/learn/[enrolmentId]/assessment/[assessmentId]`, `POST /api/assessment`, and authoring tools in `/teach/<courseId>`. Automatic single/multiple-choice and true/false, attempt limits; identity-checked submission and server-side auto-grading; anonymized, course-author/staff manual-answer queue with audited marking and final scoring. Answer keys unreadable by clients; low-level actor-argument grading RPCs revoked. `supabase/tests/assessment.test.mjs`, `supabase/tests/assessment_grading_workflow.test.mjs`.*
- [x] Build marked homework feedback — *`assessment_responses.grading_feedback`, written with the mark and immutable with it; a comment field in the marking queue at `/teach/[courseId]`, and the learner's comments on the assessment page. The audit records that a comment was given, not what it says. `supabase/tests/marking_feedback.test.mjs`.*
- [!] Build dated cohorts and marked assignments — **Application flows exist:** dated cohorts pinned to published versions; opt-in join/leave and private rosters; assignments with relative or cohort deadlines, text/file hand-ins, revisions and private marking. **Local code-only coursework scan gate added:** assignment/cohort confirmation now requires a configured Unix-socket ClamAV scan; it tests EICAR plain and in ZIP before fetching, bounds reads to 25 MiB, checks the exact streamed size and SHA-256 against the server-recorded declaration, stores an append-only scan receipt, blocks normal reader access without a matching latest clean receipt, and sends infected or integrity-mismatched uploads to the private owner quarantine queue. Missing scanner, failed self-test, timeout, malformed response, missing object, or size/hash mismatch cannot make a file available. The test-only SQL helper proves only the database receipt/authorization boundary, not a live malware scan. The focused coursework-files suite passed 39/39; the latest complete web suite passed 3,243/3,243 across 311 test files. Current full DB verification remains open: the latest full run exceeded 30 minutes and was stopped; selected database coverage is summarized in NEXT.md. This is not deployment evidence: no real ClamAV daemon, R2 object, hosted API path or runtime was tested. Teacher media-library masters remain a separate unscanned upload path. **Decision (2026-10-15):** every assignment/cohort hand-in must be scanned before normal access; flagged files must stay held for manual review. Before either flag can be enabled, verify a maintained isolated scanner and its freshness/limits, real R2/bucket/CORS and object identity, service-role confirmation and deletion behavior, and hosted Auth/RLS/storage. Confirm the active safeguarding lead, access/escalation rules, reviewer capacity and end-to-end alerts. The local scan receipt is not a safety guarantee; the named safeguarding owner retains the existing private incident-review exception. Keep `learning.assignments` and `learning.cohorts` off.
- [x] Build young learner profiles and age-appropriate learning — *Age-banded child profiles and guardian-managed access are built; under-12 learners use a guardian sign-in, ages 11–13 need the guardian's recorded yes for a login, and ages 14–17 are not asked for one. Engagement is a private streak and eight-badge shelf derived from existing progress, with no points, leaderboards or cross-child comparisons; child visibility requires both `learning.streaks` and `family.engagement`, and no engagement data is stored. Verification: focused database suites passed 140 assertions across family, age declaration, child login, learner switching, streaks, progress records and child engagement; focused web tests passed 74/74; `scripts/family-route-smoke.mjs` passed; `scripts/drawn-pages-smoke.mjs` passed 64 browser drawings. Both engagement flags remain off until explicitly enabled; this is an enablement gate, not unfinished implementation.*
- [!] Build parent/guardian dashboard and controls — **Implementation is present:** `/family` creates families, adds learners and shows course progress; `/family/guardians` collects the guardian's statement and method with a write-only evidence reference; `/admin/guardians` supports staff decisions, expiry and audit. The migration sets `family.guardian_verification` to `true` behind the owner/setup gate, so this roadmap no longer describes it as off. Verification: focused `guardians`, `guardian_consent`, `learner switcher` and `families` database suites passed 51 assertions; the family route smoke passed synthetically. **Owner intervention is required for safe operation:** choose the controlled external evidence store/process, designate reviewers and confirm review capacity; the legal review of child-verification practice (including US under-13 requirements) remains outstanding. The repository cannot supply those external controls or staff capacity.
- [x] Build the adult learning dashboard and learning paths — *`/learn` is the shared learner dashboard; `/paths` and `/paths/[slug]` provide the guided catalogue and personalized required-course progress. With `learning.paths` enabled, `/learn` and `/family/[childId]` summarize active required courses matched to the learner's audience (or `both`). `/learn` uses only the signed-in learner's rows for path progress and carry-on while household course cards remain; the child page uses the existing guarded `learner_across_courses()` result. The flag remains off until curated path content is ready.*
- [x] Build certificates and certificate verification — *`/admin/certificates` lists eligible completions and supports staff-only issuance and reasoned revocation; client calls are session-bound. Holders can print/save their certificate as PDF from `/certificates/<number>`, and `/verify/<number>` remains public. `supabase/tests/certificates.test.mjs`.*
- [x] Build saved courses — *`course_wishlist` plus `/saved`, a save button on the course page and `POST /api/wishlist`. One row per account per course, owner taken from the session rather than supplied, an optional private note that carries the "who is this for" question so saving stays one tap, a 100-row ceiling, and removal that is not flag-gated so switching the feature off cannot trap a list. `supabase/tests/course_wishlist.test.mjs`.*
- [x] Build lesson notes and bookmarks — **implementation complete.** `lesson_notes`/`lesson_bookmarks`, the private lesson-page panel and `POST /api/lesson-study-tools` are covered by database ownership/RLS checks, session-scoped API tests, and the lesson browser smoke. Notes are limited to the learner's enrolled version; optional author transcripts are separate. Verification: focused database suite (6/6), helper unit tests (2/2), and `scripts/lesson-route-smoke.mjs` passed. The `learning.notes_bookmarks` flag remains off until the retention and family-sharing policy is decided; that is an enablement gate, not unfinished implementation.

**Teacher live-class management is built; the room is not.** `/teach/[courseId]/live` now schedules with the teacher's IANA time zone and refuses skipped or repeated daylight-saving times, previews the affected audience before cancellation, and reports checked notification receipts. Teachers can attach, replace and remove HTTPS recording links; the form sends the URL to the server, but saved addresses are never rendered back into page HTML or API replies. The page and `/api/teach/live` are covered by a synthetic authenticated route smoke in CI. This does not establish real Supabase JWT/RLS/SQL behavior or that a class has carried audio or video. The actual room/media host remains the documented gap in `NEXT.md` and `docs/deploy/README.md` §3.3a.

## Phase 5 — Payments and revenue  (2/6 done; the local renewal handler is unscheduled, and automated renewals remain blocked on provider integration, deployment and approval)

Re-audited 2026-10-19. These six rows all said blocked, and five of them were
wrong: the money code exists and is tested. Provider merchant/sandbox access
and credentials are not established, so no row below has been exercised against
a live provider; that is an external prerequisite, not a local build task.

- [x] Design the payment and order system — **38 money tables (schema Groups 4 and 5), all enforced in SQL: integer minor units with an explicit currency and no floating point anywhere (D4), order totals that must agree with their components, append-only status history, a `financial_transactions` ledger, and a provider-event inbox that dedupes on provider plus event id so one callback cannot confirm a payment twice. Not modelled: jurisdiction-specific tax**
- [!] Integrate and test MTN Mobile Money — **Adapter code is implemented and locally tested** against synthetic provider replies (shared MTN/Airtel provider suite passed 44/44); no MTN request or payment was made. The callback remains untrusted and only authenticated status re-query may settle an order; refunds correctly refuse without separate Disbursement credentials. **External blocker:** obtain MTN merchant/sandbox access, confirm API and settlement terms, and exercise the adapter with real provider credentials before enabling or claiming live support.
- [!] Integrate and test Airtel Money — **Its separate OAuth adapter is implemented and locally tested** in the shared synthetic provider suite (44/44); no Airtel request or payment was made. It keeps its market-specific credentials, currency/country rules and untrusted-callback status re-query. **External blocker:** obtain Airtel merchant/sandbox access, confirm API and settlement terms for the intended market, and exercise real provider flows before enabling or claiming live support.
- [x] Build checkout, receipts and transaction history — **Implemented for the current staff-priced course offers.** `/courses/[slug]/buy` → `POST /api/checkout` → `create_course_order()` derives the order from server-side ids and the buyer's country, records payment attempts, and refuses a purchase that grants nothing new. `/orders` reads the order state; `/orders/[id]/receipt` prints against the immutable order number and reports only completed refunds as returned; `/billing` shows the payer's per-currency statement; `/admin/orders` records reasoned adjustments on unpaid orders. Verification: focused order/receipt/statement DB suites passed 68 assertions; checkout, receipt, order and money web tests passed 81/81; `scripts/pawapay-route-smoke.mjs` passed against synthetic Auth/REST/provider services (no real money or hosted RLS), including the pawaPay, MTN and Safaricom request/re-query paths. **Kept separate, not silently treated as done:** real provider sandbox/callback validation is blocked under the payment-flow task; D12 teacher-set pricing remains off until the owner supplies intended currencies and minimum floor amounts; provider-evidence submission and chargeback posting remain unfinished under refunds/reconciliation.
- [!] Build subscriptions and access control — **Current implementation is verified:** `/plans`, plan checkout, paid-period access, household learner allocation/removal, reasoned cancellation, full-refund closure and the renewal projection. Migration `20261281173000_subscription_learner_removal.sql` was applied and verified on the Supabase project through protected workflow `47311592032`; no production change is implied. **Owner decisions resolved 2026-10-15; local implementation remains non-charging:** renew only through an explicit, consented provider mandate (never a payer-approved one-off checkout prompt); retain a phone for renewal prompts only after opt-in, with opt-out/deletion and no payment credential/token; attempt at period end, retry at +24h, +72h and +120h, preserve access through the seven-day retry grace and suspend access at +168h if unpaid; cancellation preserves only the paid period; do not prorate; apply plan changes at the paid-period boundary, including annual-to-monthly at annual term end; preserve the purchased plan version/price and retain records on suspension. The owner permits an opaque provider-issued mandate reference only alongside consent metadata. `web/src/lib/subscription-renewal-policy.ts` tests the schedule and term boundary. The local D4 migration enforces grant expiry through the 168-hour grace and adds restricted mandate/consent storage plus account-side, purpose-specific phone-prompt opt-in/opt-out; changing or clearing the number deletes that prompt consent. A separate provider-neutral recurring interface and injected renewal-cycle orchestrator are fake-provider-tested for idempotent claims, exact-amount settlement and unresolved-outcome reconciliation. Local-only migration `20261281192000_subscription_renewal_attempt_store.sql` and `web/src/lib/subscription-renewal-attempt-store.ts` add a restricted durable attempt ledger with atomic claims, attempt reads and non-success outcomes; it pins provider/idempotency data and blocks a retry while an outcome is unresolved. The local-only store and success-settlement writer in `20261281193000_subscription_renewal_settlement.sql` and `web/src/lib/subscription-renewal-attempt-store.ts` validate the persisted success identity and pinned amount/currency, then atomically write the paid renewal order/capture and advance the term/access; mismatch rollback and exact replay behavior are covered by local DB and adapter tests. Tests make no provider calls and no charge is made. The local TypeScript batch worker and SQL due-cycle loader use bounded keyset paging, default new collection off, and are covered with fake-provider and local DB tests; unresolved attempts remain eligible for reconciliation. Local-only migration `20261281195000_subscription_renewal_worker_state.sql` adds the service-only lease and durable cursor; failed pages try to release the lease without advancing it. A local `/api/cron/subscription-renewals` route exists, but no schedule is configured in `web/vercel.json`. The payer-consent UI/API and private finance/platform-admin operations UI/API are implemented locally. New local-only migration `20261281198000_subscription_mandate_revocation_followup.sql` durably queues opaque provider references on local opt-out, cancellation/expiry, account closure and stale enrollment cleanup; `/admin/renewal-attempts` now includes private review and provider-confirmed reconciliation, and a payer can explicitly withdraw local renewal authority. A reference is erased only after provider-confirmed revocation; unresolved cases remain queued. The recurring-provider registry and approved action-origin list are empty, and provider-side enrollment/revocation/callback integration remains incomplete. No automated schedule or deployment is active. The separate local-only migration `20261281196000_phone_and_prompt_consent_export.sql` adds the caller’s stored phone/country and renewal-prompt consent time/version to their own export with presence-only audit details. The owner chose on 2026-10-15 to honor a provider-confirmed capture already in flight at cancellation as a paid term while leaving cancellation in force; do not start another attempt or restore renewal eligibility/grace. Keep `commerce.subscriptions` code-gated; no D4 hosted migration, Vercel deployment, provider call or live renewal is authorized.
- [~] Build refunds, reconciliation and payment administration — **`/api/refunds`, `/admin/refunds`, `/admin/reconciliation`, `/admin/disputes`, `/admin/financial-adjustments`.** The database refuses refunds above the captured balance, and a requester may not approve their own request. **Refund gate completed locally:** migration `20261281174000_refund_feature_gate.sql` enforces `commerce.refunds` at the writer boundary. When off, new requests and approval/decline decisions are refused; settlement of refunds approved before shutoff remains allowed. The owner approval path still fails closed when no owner is configured. Verification: focused refund DB suite **35/35** and focused refund web tests **73/73** passed in their scoped runs; the latest complete web suite passed **3,243/3,243 across 311 test files**. Full database-suite verification remains open after the latest full DB run exceeded 30 minutes and was stopped. Lint, typecheck, repository checks and synthetic orders-route smoke passed in the recorded local validation. **Hosted status:** migration 381 is applied and verified on the existing Supabase test project only; `commerce.refunds` remains off. Production and Vercel were untouched. **Candidate chargeback slice, local only:** `20261281180000_payment_dispute_chargeback_ledger.sql` adds an append-only finance/platform-admin writer and read policy for an externally provider-confirmed event, a reference to evidence (not the evidence itself), and a distinct settled chargeback ledger movement. Payment-dispute and chargeback rows are finance/platform-admin-only, with direct writes revoked in favor of audited RPCs; support/governance cannot read chargeback ledger/reference rows through related tables. Shared audit metadata omits provider/evidence references, chargeback reason and dispute-resolution notes. A `lost` case alone still moves no money and changes no statement total; the writer requires a separate confirmation, a settled credit capture and checks the cumulative dispute/capture balance against completed and pending refunds. `my_statement()` shows only recorded movements in its totals and leaves unrecorded dispute value in the waiting section. The selected local PGlite dispute, payer-statement, API-privilege and staff-attention suites passed 45/45; role checks also deny direct finance inserts into `financial_transactions` and return no rows for direct ledger UPDATE/DELETE, preserving the audited-writer path. A disposable PostgreSQL 17.11 scratch-database test, `npm run test:refund-chargeback-locks:postgres`, now passes four interleavings: chargeback before refund approval, refund approval before chargeback, chargeback before refund settlement, and refund settlement before chargeback. CI run `47646101279` passed the selected PostgreSQL interleavings; this verifies the local migration chain on the runner, not the hosted project. The web app now includes an exact same-origin, finance/platform-admin-only `/api/admin/disputes` recording action and `/admin/disputes` form for lost cases. Both route and SQL writer require an explicit operator attestation that the provider already recorded the event; that attestation is not independently provider-verified. Amount, event/evidence references and reason are validated; the page lists recorded ledger transactions, with the form withheld if the migration/API schema is missing. The synthetic Next route smoke rejects missing/cross-site Origin and unconfirmed requests before the writer, then checks the RPC arguments. A focused browser edge sweep with one synthetic lost case passed at 320, 375, 768, 1024 and 1440 px. The form writes only the internal settled ledger movement; it does not upload evidence, call a provider or initiate a transfer. The candidate and interface have not been applied to a hosted project. A new read-only query of the known test reference found no `payment_dispute_chargebacks` table; the remote migration history ends at `20261281175000`, and `payment_disputes` still has the prior broad `staff_only()` read/insert policies. Do not treat the candidate's local protections as hosted. **Still incomplete:** provider initiation and verified settlement/callback operation with real credentials, evidence storage/submission, payment reversal, hosted validation and approval for any deployment. **Anything that moves money waits on a provider — and by hand it is finance's alone** *(2026-11-01)*: `record_payment_success()` and `complete_refund()` require a finance admin or the owner, and only the service that verifies a signature may set `signature_verified = true`. The dispute writer is internal only: finance/platform admins open a case against an exact transaction and record audited transitions; resolution notes stay on the finance-only case row and are omitted from shared audit metadata.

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

- [~] Build the Android app experience — *the shared Expo app now covers catalogue, sign-in/account, course, lesson and assessment flows; the learner assessment saves/resumes answers and uses the database submission and attempt-limit rules. Marked results include manual teacher comments without exposing automatic-question correctness. Android JavaScript export and typecheck pass. Full journey/device QA, signed build and release configuration remain; no Android device has been tested.*
- [~] Build the iOS app experience — *the same Expo routes and assessment flow bundle for iOS. iOS JavaScript export and typecheck pass. Full journey/device QA, signed build and release configuration remain; no iOS simulator or device has been tested.*
- [!] Implement notifications and reminders — **Implemented locally:** in-app centre, derived class/renewal reminders, event writers/outbox, Resend dispatcher and policy-change email queueing. **Decision (2026-10-15):** launch scope is in-app plus email only; SMS and push are out. Migrations `20261281177000_notification_email_launch_scope.sql` and `20261281178000_notification_email_only_enforcement.sql` document email-only scope and suppress new SMS rows while excluding legacy queued SMS from worker results. The local candidate `20261281183000_policy_change_email.sql` queues a service notice in the publication transaction for confirmed addresses that accepted an earlier version of the same acceptance-required policy; it respects suppression, includes the effective date and configured policy link, and leaves the in-app notice unchanged. **No email is sent by publication; `delivery.notifications` remains off.** The latest full DB invocation exceeded 30 minutes and was stopped, so current full-suite verification remains open; see NEXT.md for selected DB results. Provider setup and real delivery remain unverified. Before outbound email, verify `RESEND_API_KEY`, sender/domain DNS, protected `CRON_SECRET`, the staff worker account, the deployed dispatch invocation and end-to-end delivery.
- [!] Implement offline learning where supported — *Plus-only entitlement, three-device cap and 30-day expiry remain unchanged. Local implementation now fetches the per-save key at save time, wraps it under a non-extractable origin-local WebCrypto key in IndexedDB, and opens playback without requesting the key. Online opens use a separate status-only authorization check; offline opens use the saved expiry and a 5-minute high-water clock guard. Fake IndexedDB tests cover offline key availability, expiry, clock rollback, online revocation response and local erase ordering; SQL regressions cover Plus/device/save revocation. **Local page-fallback slice now implemented and focused-tested:** a separately bundled, generic shell is pre-cached by a worker registered only from authenticated `/downloads` when the flag reads true; only a failed same-origin `/downloads` navigation falls back, never personalized HTML, API/session responses or media. Sign-out and an online false/unreadable flag clear the shell and unregister the worker. A Node in-memory Cache API/network harness bundles and executes the worker, testing install/activate, exact asset precache, online-navigation non-caching, rejected-fetch fallback marking, API pass-through, direct-asset handling and sign-out cleanup. Lifecycle tests also cover false/unreadable-flag cleanup while preserving unrelated root workers and attempting all shell-cache deletions after worker API errors. **Still not full verified offline support:** detailed remaining steps, evidence matrix and blockers are tracked in [`docs/offline-learning-roadmap.md`](docs/offline-learning-roadmap.md). the normal page remains server-rendered, physical Android/Chrome behavior is untested, local clocks/storage are not tamper-proof, and a disconnected device cannot learn of revocation until reconnecting. Keep `learning.offline` off until browser/device tests, local-copy erasure/evidence semantics and secure `OFFLINE_VAULT_SECRET` configuration are verified.*
- [x] Add analytics and reporting — **Implementation complete.** The nine-event vocabulary is closed in `analytics_event_codes` and instrumented at all owning pages/routes (lesson/course/plan views, catalogue search, checkout, download, live join, and the two refusal paths). Signed-out visitors are not tracked; the flag ships off under owner control. Admin/staff reports and the teacher course aggregates are implemented; cohort learner progress is separately limited to active members in the pinned course version and excludes self-paced learners. Retention was decided on 2026-10-22: keep event rows indefinitely, append-only, and de-identify actor references on account closure. Verification: focused `analytics events` and `learner analytics` DB suites passed 43 assertions; analytics and cohort helper tests passed 43/43; a new wiring test now requires every DB-accepted event code to appear at its live call site; TypeScript typecheck passed. No real-world analytics has been enabled or deployed.
- [ ] Prepare international currencies, languages and payment expansion

## Phase 8 — Launch and scale  (3/8 done)

- [x] Test all roles and complete user journeys — *two suites, both against the real schema with no fixtures standing in for people: `first_day.test.mjs` walks the four customer journeys (owner appoints and publishes, teacher authors to publication past a reviewer, stranger becomes a learner and finishes to a verified certificate, parent adds a child and watches them learn) and ends by running `docs/deploy/verify.sql` on the platform they just used; `staff_day.test.mjs` walks the three staff roles through one day and pins who may appoint, refund, verify and decide. Between them they found three defects no feature suite could see, all fixed: a new teacher could not read back the version they had just created, certificates could be issued but never asked for, and the least-privileged staff role could appoint a platform admin and revoke the owner's. **Not covered, and deliberately:** the scholarly panel (dormant per P6, so there is no role journey to walk until it is switched on) and the paid journey (now part of D9's initial acceptance criteria, with a sandbox test specified but not yet run; sandbox credentials and an end-to-end verification are still needed, P12)* **Mis-marked until 2026-11-02:** the row described finished work and the conflict mark had never been removed, which is why the header counted five conflicts while this section listed four
- [~] Run security, privacy and performance checks — **Open, not release sign-off:** the latest complete web suite passed **3,243/3,243 across 311 test files**; ten selected DB suites passed **96/96**. The latest full DB run exceeded 30 minutes and was stopped, so a full-suite pass is not established. The focused coursework-files suite previously passed 39/39. `npm run typecheck:web`, `npm run lint`, `npm run check:repo`, the PostgREST schema snapshot check, the platform-grants check and `git diff --check` pass. See `docs/security/phase-2-hosted-review.md` for evidence. The hosted ledger is at 394 versions; local-only candidates 395–405 cover the reviewer write boundary, coursework scan gate and nine D4 renewal/consent/operations migrations; all remain unapplied. Hosted reviewer SQL-role grants remain an open finding, and no JWT-backed PostgREST/HTTP behavior has been tested. Account-bearing recovery and hosted restore remain open; RPO/RTO/retention targets are selected but their implementation and evidence are outstanding. Auth hardening/OAuth-secret rotation and Vercel runtime/domain verification remain open. The qualified child-privacy/legal reviewer is engaged per the owner, but findings/evidence are pending. Prior Vercel endpoint denials and failed credential validation do not prove a general connection failure or a deployment state.
- [!] Test real payment flows and failure cases — **D9 requires a successful sandbox checkout for initial acceptance; no live charge is authorized. Real/production provider flows remain unverified pending merchant credentials and the registered-business/live-payment-account gate; see `docs/remaining.md`.**
- [!] Publish approved initial learning content — **D10 selects Prayer Foundations as a shared course with common outcomes: the target is ten lesson entries, with a soft maximum of 12; the graded assessment counts within both. Beyond 12 requires a scope review or follow-on course (a content-design ceiling, not a platform cap). Learner bands are 5–8, 9–11, and 12–16; ages 17+ follow adult learning. Age-appropriate materials remain to be designed. Arabic and English are to be developed in parallel; neither is offered until both have independent review. A clearly labeled machine-translation fallback may serve editions outside that initial pair when no edition with independent subject-qualified review is available, but cannot bypass the Arabic/English review gate. Each fallback edition must receive a bilingual human translation-accuracy check before any learner sees it; this does not replace independent subject-qualified review of course content. The owner selected potential availability across all learner bands only after age-appropriate safeguards and review arrangements are designed; no band may receive fallback before then. Learners under 18—including 17-year-olds in the adult-learning band—require guardian or teacher approval before their first fallback use; continuous supervision is not required. The owner set the privacy boundary: an external translation provider may be used only after its retention and model-training terms are reviewed; learner or account data must never be sent to it. This does not approve any provider; provider selection, cost, further child-safety safeguards and assessment rules remain open, including whether a fallback edition that has received the required bilingual human translation-accuracy check but has not received independent subject-qualified review of its course content may affect graded results or credentials; the owner deferred that question until provider, privacy, child-safety and review safeguards are considered. The owner selected the English base notice “Machine-translated; may be inaccurate.” It does not separately state review status. On a learner's first fallback use, show it inline immediately above the fallback content; do not show it on later visits or leave a persistent marker. Use the selected English base notice unchanged across all learner bands; no simplified age-specific variants are selected. The owner chose to keep work at neutral topic-map level until the source set and qualified reviewer are identified. The owner deferred further work on age-appropriate fallback safeguards, a translation-provider candidate and terms, and safeguards for recording live sessions until the source/reviewer gate is resolved or the relevant item-specific prerequisite is ready. Some teachers and instructors may prefer live/video teaching, while others may prefer written work; obtaining written documentation for some teachings may be harder. A lesson may use written materials, video, or both, as available and preferred; no single format or pairing is required for every lesson. Independent subject-qualified review still applies to the learner-facing materials provided. Whether to record live sessions and any related consent, privacy, retention, rights, and accessibility safeguards remain open. The assessment is assigned to the final integrated-practice/review entry and is age-banded across all learner groups with common outcomes; the owner selected a short-quiz format with age-appropriate question styles. The owner selected age-banded quiz lengths of 10 questions for ages 5–8, 12 for ages 9–11, 15 for ages 12–16, and 20 for 17+ adult learners. The credential policy requires completing required course work and passing the quiz for a course-completion record, plus a separate achievement certificate for passing. The required/optional lesson list is deferred until the topic map, source set, and qualified reviewer are settled. The owner selected age-adapted passing thresholds for the common outcomes: at least 7 correct out of 10 questions for ages 5–8, 9 out of 12 for ages 9–11, 12 out of 15 for ages 12–16, and 16 out of 20 for 17+ adult learners. The graded short quiz allows each learner up to five attempts in the initial set, with the same cap across all age bands. After those are exhausted, one additional set of up to five attempts is allowed after a 24-hour cooldown. After the additional set is exhausted, one course retake may grant one further set of up to five quiz attempts, with the same cap across all age bands as the initial and post-cooldown sets. The retake requires the learner to complete the required course work again before receiving its attempt set. Each separate reset may grant one set of up to five quiz attempts, using the same cap across all age bands as the initial, post-cooldown, and course-retake sets. The learner's course teacher/instructor or an authorized course administrator may approve a reset on a case-by-case basis; no fixed trigger is set. For the standard shared Prayer Foundations quiz, at most one separate reset may be granted per learner. Questions in the shared Prayer Foundations quiz have equal weight and are scored all-or-nothing: correct answers earn full item credit; incorrect answers earn zero. Exact questions and question-specific scoring details for the shared Prayer Foundations quiz remain open. The owner also decided that instructors and teachers may give their own tests in their respective courses. For each course, its instructor decides whether a test is supplemental, required, or replaces another course assessment; whether it affects course completion or credentials; and its scoring approach. The selected question counts and passing thresholds apply only to the shared Prayer Foundations quiz. Each instructor-created test follows the shared quiz's attempt schedule: up to five initial attempts; after those are exhausted, one additional set of up to five after a 24-hour cooldown; after that set is exhausted, one course retake may grant up to five further attempts after required coursework is repeated; and one separate reset may grant up to five attempts. A course teacher/instructor or an authorized course administrator may approve a reset case by case, with no fixed trigger. At most one separate reset may be granted per learner per instructor-created test. The standard shared Prayer Foundations quiz retains its at-most-one-separate-reset-per-learner limit. This does not relax the common-outcome, source-selection, subject-qualified-review, or Arabic/English offer gates. The draft is `docs/content/prayer-foundations-outline.md`, not approved religious teaching. Content authoring and review remain open. D9's broader pilot still requires at least two teachers and at least two courses; its one-teacher/one-course acceptance baseline does not by itself satisfy pilot scope.**
- [~] Deploy production website and backend — *the runbook is written and half of it executes itself: `docs/deploy/README.md` covers the project, the migrations, the first owner role, the environment, R2, the encoder, email and Google sign-in in order, with the output each step should produce; `docs/deploy/verify.sql` answers "did the schema land" in twelve rows; and both pieces of SQL a person pastes are executed by `supabase/tests/deploy_runbook.test.mjs`, so the instructions cannot quietly stop working. `check:repo` refuses a deployment variable the runbook never names. **What is left is production setup and credentials, not code**: Supabase `get_project` reports `platform` (`glhxtsgrhhvtbsnlxgxu`) `ACTIVE_HEALTHY`, but its environment is unconfirmed; Vercel project/runtime scope remains unresolved after an anomalous Supabase-shaped response, denied team listing and `Invalid credentials` validation result. No production Supabase target, R2 bucket, ffmpeg host, or payment-provider setup has been verified*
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
| 2 | Architecture, database plan, design system and key screen designs are documented and consistent. **MET for current web scope** — architecture record, `docs/design-system.md`, and six key responsive-web blueprints in `SCREENS.md`; native Android/iOS implementation remains in Phase 7. |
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
