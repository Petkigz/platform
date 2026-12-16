# Phase 2 — hosted security and privacy review

**Status: open; not release sign-off.** Evidence includes read-only checks and
the guarded migration run against Supabase ref `glhxtsgrhhvtbsnlxgxu`. The owner
has clarified this is the sole hosted Supabase project under development, with
no separate test/staging project or local app host. Historical `test` and
`non-production` workflow names do not identify another instance. The Supabase
`get_project` call confirms the name `platform`, status `ACTIVE_HEALTHY`, region
`eu-west-1` and PostgreSQL 17.11; it does not label deployment stage. The latest
read-only Supabase `list_projects` call succeeded and included the known
`platform` ref; it does not determine deployment stage or change the owner's
active-project scope. The latest Vercel credential
validation returned `Invalid credentials`; fresh read-only Vercel `list_projects`
and `list_teams` calls both returned `Access denied` for token permissions or
team scope. No Vercel project, domain or deployment lookup succeeded, and no
Vercel change was made. Its deployment scope remains unverified. The seven
database migrations were subsequently applied through the protected workflow
recorded below; no hosted Auth, storage or deployment setting was changed. No learner or
application-content rows or reviewer identities were read; Auth-user existence
was checked separately as recorded below.

## Current migration-394 outcome

The owner confirmed the intended target and readiness, and GitHub run
`49296633371` on commit `14f5f7d` completed successfully. Every job step passed,
including the readiness gate, repository checks, full local DB suite, hosted
rollback rehearsal, exact CLI dry-run, apply and post-apply verification. The
runner only returns success after verifying the exact 394-version history,
tested schema/API-grant fingerprints, guarded-table aggregate counts and the one
expected policy-email template. A separate read-only query to Supabase ref
`glhxtsgrhhvtbsnlxgxu` confirms **394 migration rows**, latest
`20261281187000`, and **seven** requested versions in the range; the ordered
names match the reviewed chain. Follow-up read-only privilege checks confirm
that `anon` lacks table-wide SELECT on reviewer profiles and cannot SELECT
`internal_notes`, while the public bio column is granted; reviewer-authorization
status/approver columns and the private-register function are not available to
`anon`, and the authenticated private-register RPC remains executable. The same
checks find no table-level guardian INSERT/UPDATE/DELETE grants for `anon` or
`authenticated`, and no column-level INSERT/UPDATE grants.

A further read-only effective-privilege query found no direct reviewer-table
DML for `anon`, but `authenticated` has table-level INSERT, UPDATE and DELETE
grants on both `reviewer_profiles` and `reviewer_subject_authorizations`. The
RLS policies allow profile INSERT only when `user_id = current_user_id()` and
profile UPDATE only for the owner or a privileged caller; the hosted
`protect_reviewer_verification` rejects non-privileged self-setting of `active`
or `suspended` status and self-recorded `verified_at`/`verified_by`; it
explicitly exempts callers for whom `is_privileged()` is true. Authorization
INSERT/UPDATE and privileged profile UPDATE policies use the broad
`is_privileged(current_user_id())` predicate. A read-only hosted roles catalog
query confirms `support_agent`, `finance_admin`, `governance_admin` and
`platform_admin` are all flagged `is_privileged = true`; no user-role assignments
were queried. The audited `set_reviewer_status()` and
`set_reviewer_authorization()` functions instead require `governance_admin` or
`platform_admin`. For an active authenticated holder of the broader roles, the
grants and RLS predicates indicate a direct SQL-role path that could bypass the
narrower RPC role gate, its validation and governance audit; review whether this
is intended before release. Ordinary signed-in users cannot write authorization
rows under these policies. The tables have authenticated DELETE grants but
neither has a DELETE policy. No hosted DML was attempted. These are SQL-role,
policy and trigger checks, not JWT-backed PostgREST/HTTP tests. A post-apply guardian
policy query showed only SELECT policies on
`guardian_relationships` (`gr_read`) and `guardian_verification_cases`
(`gvc_read_admin`). At that post-apply check, Auth, DB, REST and pooler reported
`ACTIVE_HEALTHY`; Realtime and other services were not included. No
user/content rows were read in that check.

## Latest read-only connector refresh

A new `get_project` read still resolves ref `glhxtsgrhhvtbsnlxgxu` to
`platform`, `ACTIVE_HEALTHY`, `eu-west-1`, PostgreSQL 17.11; it does not label
deployment stage. The refreshed `list_projects` call succeeded and included the
known `platform` ref; the owner's stated active-project scope remains governing.
The latest health response reports Auth, DB, REST, Realtime
and Storage as `ACTIVE_HEALTHY`. Realtime's attached metadata separately reports
`db_connected=false`, `replication_connected=false` and `connected_cluster=0`;
treat that status/telemetry discrepancy as connectivity needing follow-up, not
as an HTTP test or proof of full service operation. A count-only read of
`auth.users` returned **3**; no identities or emails were queried. These were
read-only connector checks, with no hosted writes. The hosted reviewer
privilege finding remains SQL-role/catalog evidence; the connector has not
performed a JWT-backed PostgREST request.

A separate read-only `get_auth_config` snapshot reported email and Google sign-in
enabled, phone sign-in disabled, signup enabled, email auto-confirm disabled,
JWT expiry 3,600 seconds, password minimum length 6, and HIBP password checks
disabled. It reported both `refresh_token_rotation_enabled=true` and
`security_refresh_token_rotation_enabled=null` (reuse interval 10 seconds), so
the rotation fields need reconciliation. It also reported current-password and
reauthentication requirements disabled, Google nonce-check skipping enabled,
and a Vercel-hosted `site_url` with localhost and wildcard preview redirects.
These are configuration observations, not a policy decision or sign-in test;
no Auth setting was changed. The response included the Google OAuth client
secret unredacted. Its value is deliberately not repeated or stored here; treat
the existing secret as potentially exposed, rotate it through the Google and
Supabase control planes, then verify OAuth sign-in before retiring the old
credential. The available Supabase Auth update tool does not accept that
provider secret, and no replacement secret was available in this session. The
owner selected out-of-band rotation through Google and Supabase, then a safe
sign-in verification; rotation has not yet been reported complete. No secret was
provided here, and no Auth configuration or OAuth credential was changed. The
broader Auth-hardening policy remains unselected; the connector cannot update
all of the observed password, reauthentication, nonce-check, and provider-secret
controls.

The protected migration workflow's target/readiness/backup variables passed as
owner attestations; that is not independent recovery evidence. The earlier
hosted backup run `45846024710` succeeded and restored to disposable scratch, but
reported no Auth rows at that time. The authorized run `49537225810` on
commit `87ad01e` is reported completed successfully; all job steps passed. Its
check-run summary reports a PostgreSQL 17.11 copy with 394 migrations and six
non-empty Auth tables, including `users` (3), `identities` (4), `sessions` (6),
`refresh_tokens` (9), `flow_state` (6), and `mfa_amr_claims` (6). The runner
restored it to empty PostgreSQL 17.11 scratch and reported matching 537 rows,
all table rows/sequences and shape counts, 1,240 API-role privileges and four
defaults. The encrypted file was 557,915 bytes, SHA-256
`519a8d4d5370992e878e9c7fac7a7702f459a4c8dbb18b22b807e8fddb7ba24f`; the job
reported that GPG reopened it to identical bytes. Artifact
`ayahspring-backup-49537225810` is an unexpired 558,093-byte public package with
90-day retention. The package was not downloaded for an independent comparison
of its embedded file hash; raw log retrieval returned EOF, though the check-run
annotation exposed the summary. This is GitHub-reported account-bearing
backup and scratch-restore evidence, not proof of a currently recent copy, a
private durable copy, hosted restore, or RTO. The optional weekly schedule and
public artifact do not meet the selected
24-hour RPO / 30-day private retention targets; key custody and private storage
remain unverified. Run `49296632715` was skipped and `49296632759` was synthetic.
No alternate approval path or second backup run was attempted. `gh run view`
reports this run `completed/success`, with `createdAt` (`2026-12-15T12:12:47Z`)
and `updatedAt` (`2026-12-15T12:23:35Z`). These follow the historical
2026-10-15 review date; at the 2026-12-16 follow-up they are the previous day's
timestamps, not future-dated, so the date-order discrepancy is resolved. Keep
the run date as reported. One run does not establish a recurring 24-hour RPO,
private 30-day retention or hosted restore. The migration-394 workflow was
skipped for the push, so no hosted apply ran. The owner clarified
that this is the sole hosted project under development; legacy workflow/secret
names do not mean it is a separate test project. The backup run did not test
hosted Auth, JWT-backed PostgREST/HTTP or application behavior and is not
release sign-off.

## Local-only reviewer write-boundary candidate (not applied)

The owner authorized a local-only remediation and regression tests. The new
candidate `20261281188000_reviewer_audited_write_boundary.sql` revokes table-
and column-level INSERT/UPDATE/DELETE from `PUBLIC`, `anon` and `authenticated`
on `reviewer_profiles`, `reviewer_qualifications`,
`reviewer_subject_authorizations` and `reviewer_conflict_declarations`. Existing
read projections and the SECURITY DEFINER writer RPCs remain; biography edits
and self-withdrawal now have caller-bound audited RPCs. An active reviewer can
still withdraw to `inactive`, with the prior verifier and timestamp retained
in the audit detail; a suspended reviewer cannot self-withdraw.

Local PGlite regression suites for `reviewer register` and `suspension sets
approvals aside` passed **64/64**, including effective table/column privilege
checks and authenticated direct-write denials. The 394-runner guard suite passed
**15/15** and confirms the extra 395th local migration makes its pinned 387→394
chain fail closed. The generated PostgREST relation snapshot now records 395
local migrations. None of these checks touched Supabase.

**This candidate has not been applied to the hosted project.** The hosted
catalog results above remain the current state: authenticated table/column
DML grants were observed, including a possible SQL-role path around the narrower
audited RPC gate. This remains an open hosted boundary issue until separately
authorized and verified. The local `SET ROLE`/PGlite tests are not JWT-backed
PostgREST/HTTP tests, and do not establish reachability or exploitability over
the hosted API. The migration apply in GitHub run `49296633371` remains the
completed 394-version chain; do not rerun or extend it without a new explicit
approval.

## Pre-apply read-only refresh (metadata-only snapshot)

A fresh Supabase `get_project` call confirms this ref is `platform`,
`ACTIVE_HEALTHY`, in `eu-west-1`, on PostgreSQL 17.11. It has no deployment-stage
label; the owner has since clarified this is the sole hosted project under
development, with no separate test/staging instance. A fresh
service-health check reports Auth, database, Postgres user, pooler, REST,
Storage and PgBouncer healthy; Realtime is `UNHEALTHY` with `Service health
check failed`. REST service metadata lists `public,graphql_public` as its
schemas; this is configuration metadata, not a role-specific HTTP test. Health
does not establish release readiness. The branch inventory contains only the
default `main` entry, not an isolated database
branch. A bounded aggregate against
`supabase_migrations.schema_migrations` returns **387 rows / 387 distinct
versions**, latest `20261281180000`.

Fresh catalog checks show RLS enabled but not forced on both
`guardian_relationships` and `guardian_verification_cases`. `anon` has no
table-level SELECT, INSERT, UPDATE or DELETE grants on either. `authenticated`
has table-level SELECT on `guardian_relationships` and INSERT/UPDATE/DELETE on
both tables, but no TRUNCATE, REFERENCES or TRIGGER privilege. The case table
has no table-level SELECT grant; column-level SELECT includes `id`, `status` and
`guardian_statement`, but excludes `evidence_reference`. RLS further scopes
writes: `gr_insert` permits an active, non-billing family member of the learner
or a privileged actor, without binding `guardian_user_id` to the caller or
requiring the inserted row to stay pending; `gr_update` likewise permits a
family member or privileged actor. There is no relationship DELETE policy, so
the table-level DELETE grant alone does not authorize an authenticated row
deletion under RLS. The case table's `gvc_admin` `ALL` policy is restricted to
governance/platform admins. The relationship triggers are UPDATE-only; no
relationship INSERT trigger is installed. The case table has an AFTER INSERT or
status-update trigger. These catalog results identify a database-role path
around the checked consent RPC for eligible family members and a direct admin
write path on cases, but do **not** prove PostgREST/HTTP reachability. No write
was attempted and no learner/application rows were queried.

The earlier Vercel project-list response for `platform` unexpectedly contained
Supabase-shaped project records, so it is not reliable evidence of Vercel project
scope or deployment state. Supabase project details above come from its direct
`get_project` call; Vercel runtime/domain behavior remains unverified. No
external configuration was changed.

## Other read-only hosted checks

Supabase metadata has no deployment-stage field, but the owner has since
clarified that this is the sole hosted project under development, with no
separate test/staging project or local app host. Legacy `test` names in GitHub
workflow/environment/secret identifiers are not evidence of another project.
In this earlier read-only snapshot, the direct Supabase `list_projects` call
was denied, while `get_project` for the known ref confirmed `platform`,
`ACTIVE_HEALTHY`, `eu-west-1` and PostgreSQL 17.11. The latest connector refresh
now succeeds for `list_projects`, as noted above. Vercel's earlier `list_projects`
response returned Supabase-shaped
records; its latest credential validation again failed with `Invalid
credentials`, so Vercel project/runtime scope remains unverified. Read-only
branch, ledger and catalog queries succeeded against the Supabase ref. The
owner's scope statement governs this sole-project context; obtain explicit
scope for any different hosted change.

The last retrieved Auth configuration snapshot reports Google sign-in enabled with
`external_google_skip_nonce_check = true`; email signup enabled, phone signup
disabled, and signup not globally disabled; password changes do not require the
current password or provider-side reauthentication; secure email changes are
enabled but email-change notifications are disabled. The hosted minimum password
length is six and the breached-password check is off; review these against the
approved account-security policy. TOTP enrollment/verification and refresh-token
rotation are enabled. The configured site URL is `platform-petkigz.vercel.app`;
the redirect allow-list also contains `platform-ten-rose.vercel.app`, localhost,
and wildcard `platform-*-petkigz.vercel.app` URLs. Vercel and deployed callbacks
were not checked, so reconcile these with the approved current domains before
release. The Auth response again included a non-null Google OAuth secret field;
its value is intentionally not reproduced or stored here. Treat it as exposed
and rotate it with Google and Supabase, then verify the replacement.

A catalog-only screen of 52 public tables whose names match child/learner/family/
guardian/consent/age/phone/coursework/assessment/progress terms found RLS enabled
on all 52. The core child tables in that set have no `anon` table grants. This is
a name-based metadata screen; it does not prove API behavior or policy safety.
The current setting `family.guardian_verification` is `true`.

**High-priority hosted authorization finding — guardian consent can be bypassed
at the SQL-role boundary.** `authenticated` has table-level `INSERT`, `UPDATE`
and `DELETE` grants on `guardian_relationships`, with RLS enabled but not
forced. The `gr_insert` check permits an active non-billing family member or a
privileged actor; it does not bind `guardian_user_id` to the caller or require a
new row to remain pending. `gr_update` likewise allows a family member or
privileged actor. There is no relationship INSERT trigger. The only relationship
triggers are `BEFORE UPDATE`; for non-privileged actors they block moving a
non-active row to active and changing `verified_at`, but cannot validate an
INSERT. Constraints require an active row to have `verified_at` and require a
non-null expiry (when consent enforcement is on) to be later than that timestamp;
they do not establish that an approved review occurred. The hosted
`guardian_consent_is_current()` checks active status, `verified_at`, not-deleted
state and, while enforcement is on, a future expiry. `can_access_learner()` then
accepts a current relationship matching the caller in the child-family branch;
its separate guardian-only branch additionally checks `can_view_progress`.
Together with `family.guardian_verification=true`, the pre-apply catalogs
indicated an eligible family member could create a current relationship outside
the reviewed submission/decision RPC. This was a metadata-derived risk; no write
was attempted during that read-only review. Migration `20261281187000` was later
applied through the protected workflow, with its expected schema/grant fingerprint
verified. No HTTP exploit was tested.

`guardian_verification_cases` also has authenticated table-level DML grants, but
its `gvc_admin` `ALL` policy restricts row access to governance/platform admins.
Those admins can therefore write cases directly rather than use
`decide_guardian_consent()`, bypassing its function-level reason, 1–36-month
validity and audit-event checks (the table constraints and trigger still apply).
No HTTP/PostgREST request was attempted; this remains a database-role finding,
not a confirmed HTTP exploit. The owner later confirmed the intended pre-launch
target and the protected workflow applied the remediation below.

Migration `20261281187000_guardian_consent_write_boundary.sql` removes direct
DML on both tables, drops the relationship write policies, and keeps the
verification-case policy SELECT-only. The web consent helper uses the
submission, decision, revocation, parent-read and staff-register RPCs; a source
search found no direct browser write query for either table under `web/src`.
This is static source review, not deployed-client or PostgREST verification.
Local regression tests exercise the checked RPC path and reject direct writes.
The migration was applied in protected run `49296633371`, whose final checks
verified the expected schema/grants. Actual HTTP/PostgREST behavior remains
unverified.

The latest focused `DB_SUITES='guardians,guardian_consent' npm run test:db`
passed **22/22**, including a new ACL-matrix regression for anon grants,
authenticated direct DML, non-DML table privileges and column-limited case reads.
The broader child/access selection passed **155/155** after the direct-DML denial
assertions but before that additional ACL test; the separate account-merge,
child-record, identity-erasure, data-rights and guardian selection passed
**90/90** with the candidate applied. That lifecycle run exercised self-scoped
account closure, a surviving-account-authorized merge decision, and the
platform-admin-gated retention job. These are synthetic PGlite compatibility and
authorization checks, not hosted verification.

At this pre-apply checkpoint, a manual dispatch attempt returned HTTP 403
`Resource not accessible by integration`. The GitHub Actions environment
`ayahspring-test-dry-run` has a required reviewer (`Petkigz`); this is an
approval/secrets boundary, not a separate Supabase project. Subsequent read-only
review found a successful hosted backup run (`45846024710`), a skipped push run
(`49296632715`, due to its commit-message gate), and a successful synthetic
drill (`49296632759`). The old artifact and scratch rehearsal do not establish a
current account-bearing backup or hosted restore.

## Pre-apply follow-up verification — 2026-12-14 UTC

Fresh metadata-only queries against the connected project named `platform`
returned `anon_reviewer_profiles_select = true` and
`anon_internal_notes_select = true`. They also returned
`anon_authorizations_select = true`, `anon_status_select = true`,
`anon_approver_select = true`, and
`authenticated_authorizations_select = true`. The `rsa_read` policy on
`reviewer_subject_authorizations` still has roles `{anon, authenticated}` and
`USING (true)`. This reconfirms the database-role capability documented below;
it does not prove a successful HTTP/PostgREST read. No reviewer rows, notes,
authorization records, or identities were queried. No hosted migration, setting,
branch, or deployment was changed. This result is for the connected project only
and is not production verification.

A read-only inventory found `anon` table grants on **35 public tables**: 33
`SELECT` and 2 `INSERT`; RLS is enabled on every table in that inventory. The two
anonymous INSERT grants are only `translation_reviews` and
`translation_proposals`; their RLS checks require `platform.translation_reviews`,
which currently reads `false`. `content_reports` has an anonymous INSERT policy
in metadata but no `anon` table INSERT privilege, so that policy alone does not
authorize a direct anonymous insert. Three granted SELECT tables (`institutions`,
`lesson_transcripts`, `roles`) have no matching `anon` SELECT policy and remain
default-denied by RLS. The broad `USING (true)` SELECT policies include the
public currency, language, plan-entitlement and policy-document catalogues, plus
`reviewer_subject_authorizations`; the last is the unresolved exposure above.
`reviewer_profiles` is row-filtered to active profiles but its table grant still
exposes private columns. Other catalog entries were reviewed as metadata only;
no application rows were read.

The same metadata-only settings query found `learning.previews = false`,
`platform.translation_reviews = false`, and `teaching.public_profile = false`.
No feature setting was changed and no worker was run. A name-based scan of
anonymous table grants for child, learner, guardian, family, coursework,
assignment, offline, assessment, enrolment, profile, phone and consent tables
returned no matches. This is a name-based metadata screen, not a semantic or
PostgREST privacy test.

A fresh relation-catalog query counted **196 public tables** (195 ordinary and
one partitioned), all with RLS enabled and none without it. RLS presence does
not establish that each policy is safe or that the API behaves as intended.

On the same date, a read-only migration-ledger query returned **387 rows / 387
distinct versions**, latest `20261281180000`; the ledger tail from
`20261281175000` through `20261281180000` matches the history below. This is
ledger evidence only, not a live-schema comparison. At that snapshot, the six
local candidates `20261281181000`–`20261281186000` and the local candidate
`20261281187000_guardian_consent_write_boundary.sql` were unapplied.

Read-only GitHub metadata confirms backup run `45846024710` succeeded and
lists an artifact not marked expired, package size **528,924 bytes**. Its job
report records the encrypted file as **528,746 bytes** with SHA-256
`0085de3582e742a5bbcaa9754a5b6811a2f164f235d4ceba3a0293babbeb82a3`; the script
also reported that GPG reopened it to identical bytes. GitHub's artifact size
measures the uploaded package, not just the `.gpg` file, so the 178-byte
difference is not by itself evidence of corruption. The downloaded artifact's
extracted hash was not compared with the recorded SHA. The workflow restored to
disposable runner scratch, not another hosted project. The report said no Auth
tables held rows at that time; a later read-only count found an Auth user, so
this does not prove a current account-bearing recovery.

On the same date, `DB_SUITES='review,reviewer register' npm run test:db`
passed **65/65**; `node --test scripts/hosted-backup.test.mjs` passed **11/11**;
and `npm run check:repo` plus `git diff --check` passed. These are local
verification only; they do not remediate or verify the hosted project or prove
a hosted backup/restore.

## Finding: anonymous access includes reviewer internal notes

The project grants the SQL API role `anon` table-level `SELECT` on
`public.reviewer_profiles`. Its row policy exposes active, non-deleted reviewer
profiles. A metadata-only privilege check returned `true` for both
`has_table_privilege('anon', 'public.reviewer_profiles', 'SELECT')` and
`has_column_privilege('anon', 'public.reviewer_profiles', 'internal_notes',
'SELECT')`; the equivalent check for `authenticated` on `internal_notes` returned
`false`. Therefore, if an active reviewer profile has an internal note, the
anonymous API role is permitted to read it. This confirms a database-role
capability, not a successful HTTP PostgREST response. No profile rows or note
contents were queried.

The fix is migration
`supabase/migrations/20261281184000_reviewer_public_profile_projection.sql`.
It removes the broad `anon` table grant and grants only the public profile
projection (`id`, `reviewer_status`, `public_bio`, `verified_at`). The review
suite tests a readable public projection and refuses both `internal_notes` and
`SELECT *` while running as the actual SQL `anon` role. This migration was
applied in protected run `49296633371`; the runner verified the expected schema
and grants. A hosted role/PostgREST request was not made, so actual HTTP denial
has not been independently tested.

The new `asSqlAnon()` test helper is deliberately distinct from the older
`asAnon()` helper, which models an authenticated connection with no JWT subject
and does not test `anon` grants.

## Finding: reviewer authorizations were public without a status or field boundary

The original local policy calls the authorizations “readable” and explicitly
applies `rsa_read` to `anon, authenticated` with `USING (true)`; the initial
migration also grants `anon` table-level `SELECT`. That is evidence that some
public verification was intended. However, the repository has no implemented
anonymous reviewer-directory consumer. The register screen and reviewer-count
code access this table from authenticated flows, while its rows also contain
pending, expired, suspended and revoked states, approver ids, and effective and
administrative timestamps. The historical policy does not establish that those
fields or every historic row were meant to be public.

A read-only catalog query on the connected project confirmed the same hosted
`rsa_read` policy (`roles = {anon,authenticated}`, `qual = true`) and `anon`
SELECT privileges on the `status` and `approver` columns. No authorization rows
or reviewer identities were queried.

**Owner-confirmed anonymous scope:** a reader may see only reviewer, subject
and scope identifiers for authorizations whose status is active, whose effective
window contains the current time, and whose reviewer is active and not deleted.
The direct anonymous projection excludes status, approver, timestamps, pending,
expired, suspended and revoked records. This scope was owner-confirmed as an
implementation requirement and was applied through protected run `49296633371`.
The runner verified schema/grants; a hosted role/PostgREST query was not made.

Local migration
`supabase/migrations/20261281185000_reviewer_subject_authorization_public_projection.sql`
replaces the unrestricted policy and removes `anon` table-wide SELECT. The next
migration,
`supabase/migrations/20261281186000_reviewer_authorization_private_register.sql`,
revokes broad direct SELECT from both `anon` and `authenticated`, granting direct
access only to the reviewer/subject/scope identifier projection. Full
authorization details are available only through the caller-scoped
`reviewer_authorization_register(uuid[])` RPC to the reviewer owner or
`governance_admin`/`platform_admin`. Other signed-in readers, including a
convened scholarly-board member, cannot read approver or timestamp fields and
cannot use that RPC to broaden their access. The direct authenticated projection
is constrained by RLS; governance/platform admins and reviewer owners use the
RPC for the full rows they are permitted to see.

### Board credential-check compatibility

The board's credential decision is deliberately a different capability from
reading the reviewer register. While `governance.scholar_board_active` is true,
`scholarly_panel_member` may call `verify_reviewer_qualification()` (through the
same gated API route) but is not a governance/platform administrator. The new
`reviewer_authorization_register()` therefore returns no private authorization
rows to a board member, and `reviewer_qualifications_read` still returns no
qualification rows to that non-privileged role. The `/admin/reviewers` page
already says that waiting qualifications are hidden from board members; without
a separate qualification-read projection, it cannot present the credential
queue or its decision controls. This is fail-closed and respects the approved
privacy boundary, but the board credential-check workflow is not usable through
the page. Do not widen the private register RPC or general qualification policy
to solve it. A separately approved, minimal board credential-check projection
and UI remain an open product/security decision; local SQL tests should keep
proving the board cannot read authorization metadata meanwhile.

The focused SQL-role regressions cover anonymous fields and row eligibility,
direct signed-in column denial, the owner/staff RPC boundaries, unrelated-user
scoping and count semantics. They run locally only. Both privacy migrations
were applied in the approved ordered chain; the runner verified expected schema
and grants. Hosted policy behavior through JWT-backed PostgREST/API requests
remains unverified.

## `countAuthorisedReviewers()` compatibility

`fetchVersionReviewState()` is called by `/teach/[courseId]`,
`/review/[assignmentId]` and `/admin/reviews`; each page authenticates before the
helper runs. The helper now calls `count_authorised_reviewers(uuid,text)`, which
returns only an integer to a signed-in caller and counts distinct reviewer
profiles through the authoritative `is_authorised_reviewer()` predicate. It
therefore includes active profile state, `effective_from`/`effective_until`,
and the verified, unexpired qualification for that subject. It reads no
authorization table columns in the browser and does not provide anonymous
execution. The local SQL-role regressions include a future authorization start
and an expired qualification; the web test checks the RPC name, arguments,
count validation and refusal handling. This addresses the earlier count-parity
gap locally; hosted RPC grants, RLS/JWT behavior and PostgREST compatibility
remain unverified.

## Pre-apply read-only hosted snapshot (historical)

- Auth, database, REST and Storage health endpoints reported active/healthy.
  Service health is not a privacy or production-readiness test.
- The public schema contained **196 tables**, all with RLS enabled, and **276
  policies**. The `anon` role had **33 table-level SELECT grants**; the
  `payment_disputes` table did not grant it SELECT. RLS and grant counts alone
  do not prove that each policy or exposed column is appropriate. The remaining
  public grants, including intentional catalogue reads and gated submissions,
  still need object-by-object review.
- At least one row exists in `auth.users` (existence only was checked; no count
  or identity was read). The connected project therefore cannot be treated as
  an empty-account backup target.
- Its migration-history table contains **387 rows**, latest
  `20261281180000_payment_dispute_chargeback_ledger`. The current local tree is
  newer and has pending local migrations. Do not apply the newest local file by
  itself; reconcile the complete ordered history in the protected migration
  workflow first.
- Supabase Auth reports Google sign-in enabled while OIDC nonce checking is
  skipped; password updates do not require the current password or
  reauthentication at the provider; and old-address email-change notifications
  are disabled. The application-only password check does not change these
  provider settings. Do not enable the affected release flows until the Auth
  configuration is reviewed, corrected through the approved provider path, and
  verified with real sign-in and password-change tests. The connector response
  also included a plaintext provider-secret field; no value is recorded here.
  Rotate the affected OAuth credential with its provider and Supabase before
  production use, then verify the replacement configuration.

## Pre-apply migration-history reconciliation (historical snapshot)

A fresh read-only query of `supabase_migrations.schema_migrations` returned
**387 rows and 387 distinct versions**, from `20261015000100` through
`20261281180000`. A bounded query from `20261281170000` onward returned 11 rows and ended at
`20261281180000_payment_dispute_chargeback_ledger`; it returned no later hosted
version. At that recorded comparison the local repository had **393 migration files
with 393 distinct prefixes**. The local tree then had **394 files**; its
additional candidate `20261281187000_guardian_consent_write_boundary.sql` was
still unapplied at that snapshot. The seven migrations after that hosted head
were, in order:

1. `20261281181000_plan_catalogue_owner_boundary.sql`
2. `20261281182000_owner_governance_staff_boundaries.sql`
3. `20261281183000_policy_change_email.sql`
4. `20261281184000_reviewer_public_profile_projection.sql`
5. `20261281185000_reviewer_subject_authorization_public_projection.sql`
6. `20261281186000_reviewer_authorization_private_register.sql`
7. `20261281187000_guardian_consent_write_boundary.sql`

This pre-apply query reconciled the **version ledger**, not the live schema: the
migration table does not store file checksums, and it could not rule out
out-of-band schema changes. At that point the connector did not identify the
project's environment and the migration had not yet been applied. The later
protected run `49296633371` applied and verified the reviewed seven-file chain
against tested schema/grant fingerprints. The project environment is still not
labeled by Supabase metadata, and the runner does not test HTTP/PostgREST or
application behavior.

## Other evidence gaps

- Backup unit tests passed **11/11** locally; they do not prove hosted backup
  or restore. GitHub reports run `49537225810` completed successfully, and its
  summary describes an account-bearing encrypted artifact and matching scratch
  restore. The 2026-12-15 run predates the 2026-12-16 follow-up; that single run does not establish a recurring backup cadence. Its six
  non-empty Auth tables include `users` (3) and `identities` (4). The public
  558,093-byte artifact package was not downloaded, and no independent embedded-
  file hash comparison was made. The owner selected RPO ≤24 hours, RTO ≤24 hours
  and 30-day private encrypted retention with separate key custody; these
  targets are not operationally evidenced. The weekly optional schedule and
  public 90-day artifact do not satisfy them. Private durable storage and hosted
  restore remain unverified.
- The synthetic drill `49296632759` proves a restore path for its invented
  database only. It does not prove recovery of the sole hosted project or its
  current Auth rows.
- Vercel remains unverified. The latest `validate_credential` returned
  **Invalid credentials** and `list_projects`/`list_teams` returned **Access
  denied**. No project, deployment, domain, hosted-header check or production
  runtime was verified. These endpoint-specific failures do not establish a
  Vercel deployment state; review token permissions and team scope. The owner
  plans to choose/add a domain when the project is ready; no domain was provided
  or changed here.
- Legal/jurisdictional retention requirements and the qualified child-privacy
  review remain open. The owner reports that a qualified reviewer is engaged,
  but scope, findings and written evidence are pending. Do not turn local tests,
  project health, or RLS-enabled counts into a claim that these external gates
  are complete.

## Remaining Phase 2 evidence and follow-up

1. **Migration apply — complete.** The owner authorized the exact seven-file
   chain against the sole hosted project under development. Protected run
   `49296633371` applied it to ref `glhxtsgrhhvtbsnlxgxu`, database branch
   `main`; the runner verified the 394-version history, tested schema/grant
   fingerprints, guarded-table counts and expected template row. A separate
   read-only query confirmed 394 versions through `20261281187000`. No second
   project or database branch was created. Do not rerun the chain.
2. **Backup and recovery — account-bearing copy and scratch restore now evidenced;
   durable private and hosted recovery remain open.** Hosted backup run
   `45846024710` succeeded but reported no Auth rows at that time. Run
   `49296632715` was skipped by its commit-message gate; `49296632759` and
   `49537225818` were synthetic drills. GitHub reports run `49537225810`
   completed successfully with six non-empty Auth tables (including 3 users and
   4 identities) and a matching scratch restore. The 2026-12-15 timestamps precede
   the 2026-12-16 follow-up, so they are not future-dated; the date-order conflict
   is resolved, but one run does not establish a recurring RPO or private recovery.
   The check-run summary reports
   537 rows, 1,240 API-role privileges and four defaults matched. It produced
   the unexpired public artifact `ayahspring-backup-49537225810` (558,093-byte
   package). The job's encrypted-file SHA-256 is recorded above, but the package
   was not downloaded for independent verification. A private durable copy and
   hosted restore remain unverified. The selected targets are RPO ≤24 hours,
   RTO ≤24 hours, and 30-day private encrypted retention with a separately held
   key; the optional weekly schedule/public 90-day artifact do not meet them.
   Storage provider/region, key custodian/access audit, and restore-test cadence
   remain unspecified. R2 objects and Auth settings/keys need separate recovery
   paths because the database dump omits them.
3. **Hosted behavior — read-only smoke harness prepared; hosted execution pending.**
   The apply runner verified schema and grant fingerprints but did not issue
   JWT-backed PostgREST/HTTP requests or exercise application journeys.
   `scripts/hosted-postgrest-smoke.mjs` is an opt-in, GET-only check for a
   dedicated test user: it verifies the Auth `/user` response, reads only that
   user's `user_profiles.user_id`, checks that an anonymous request cannot see
   that row, and optionally checks cross-user filtering with a second test
   account. It pins requests to the known Supabase project, rejects service-role
   keys/tokens, prints no IDs, emails, tokens, keys, or response rows, and never
   writes. Run it only from a trusted operator machine with a short-lived,
   dedicated test-user token held in the environment: set the exact project URL
   and public anon/publishable key, read the token with a non-echoing prompt,
   run `npm run smoke:hosted-postgrest`, then unset the token. Do not paste or
   commit credentials. `npm run test:hosted-postgrest-smoke` uses mocked fetch only and
   does not contact Supabase. No hosted HTTP request has been made. The test does
   not exercise DML, the reviewer-write boundary, application journeys, or
   exploitability. Current role metadata shows authenticated table-level
   reviewer DML grants, scoped by RLS and a self-verification guard trigger; see
   the current privilege finding above. No HTTP exploit was tested.
4. **Recovery/privacy policy — targets selected; implementation and evidence
   remain open.** The owner selected RPO ≤24 hours, RTO ≤24 hours, and a 30-day
   private encrypted copy with the decryption key held separately. The optional
   weekly schedule and public 90-day artifact do not satisfy those targets.
   The owner selected plan-only for the private destination and hosted restore;
   no provider/region or approved restore target has been named, so no transfer
   or hosted restore was attempted. Specify a compliant backup frequency,
   private storage provider/region, named
   key custody and access controls/audit, deletion at the 30-day boundary, and
   restore-test cadence; then verify a time-validated account-bearing backup
   and authorized restore against the RTO. The owner reports a qualified
   child-privacy/legal reviewer is engaged; review scope, findings and evidence
   are still pending, as are jurisdiction-specific retention/deletion findings.

The owner authorized the seven-migration apply and confirmed the target/readiness
prerequisites. GitHub run `49296633371` on `arena/4f30fd1d-platform` commit
`14f5f7d` completed successfully; all steps passed, including the protected
gate, full local DB tests, hosted rollback rehearsal, exact CLI dry-run, apply
and the runner's post-apply history/schema/grant/count checks. A separate
read-only Supabase query confirms **394 migration rows**, latest
`20261281187000`, and all **seven** requested versions in order. The apply is
complete; do not rerun it.

The migration workflow's account-backup/restore readiness passed as an owner
attestation. The earlier hosted backup run and its artifact metadata were
reviewed; its payload was not downloaded or hash-checked here. GitHub reports
run `49537225810` completed successfully and its summary describes an
account-bearing encrypted artifact with a matching disposable-scratch restore;
its 2026-12-15 timestamps precede the 2026-12-16 follow-up, so they are not
future-dated relative to that review. The single run still does not prove a
recurring RPO or private durable recovery. No private copy or hosted restore was performed. The push run
`49296632715`
skipped on its message guard; `49296632759` was synthetic. This does not
establish durable recovery or release readiness. No hosted Auth setting, OAuth
credential, deployment or domain was changed. The latest Auth-config read
exposed the Google OAuth secret in its connector response; the value was not
copied into this repository and is not repeated here. No HTTP/PostgREST exploit
was tested. Supabase metadata does not label deployment stage; the owner states
this is the sole hosted project under development.

## Local verification on this tree

- The full local `npm run test:db` run on all **396 local migrations** passed
  **2,935/2,935** assertions across **191 suites**; the focused coursework-files
  suite passed **39/39**. PGlite uses synthetic data;
  this does not verify the hosted database or API.
- The focused reviewer selection
  (`review`, `reviewer register`, `review by a verified reviewer`, and
  `suspension sets approvals aside`) passed **102/102**. Within that, the
  `reviewer register` plus `suspension sets approvals aside` selection passed
  **64/64**, including effective table/column privilege and direct-write denial
  checks. The local candidate remains unapplied to Supabase.
- `node --test scripts/hosted-migration-394.test.mjs` passed **15/15** and
  confirms the pinned hosted 387-to-394 runner fails closed when the 395th
  local-only reviewer migration is present. `node --test
  scripts/hosted-backup.test.mjs` passed **11/11**; these are unit tests, not a
  hosted backup or restore. Push-triggered GitHub PostgREST contract run
  `49537225654` passed against disposable PostgreSQL/PostgREST with a stand-in
  sign-in service, and scratch backup drill `49537225818` passed with synthetic
  data. Neither contacted the hosted project or proves hosted JWT/API behavior.
- `npm run test:hosted-postgrest-smoke` passed **7/7** with a mocked Fetch
  transport; these unit tests contact no hosted service. The opt-in
  `npm run smoke:hosted-postgrest` has not been run against Supabase.
- `node scripts/postgrest-schema-snapshot.mjs --check` passed with **200
  relations, 450 foreign keys and 396 local migrations**. The local
  `node scripts/platform-grants-check.mjs` reports **1,230 modeled API-role
  privileges** with and without modeled Supabase defaults. These are modeled
  local results, not hosted grants.
- The full web suite passes **3,182/3,182**; the focused scanner, upload-safety,
  quarantine-scan and media-verification web tests pass **30/30**. Web typecheck
  and lint pass. `npm run check:repo`, the schema-snapshot check and
  `git diff --check` pass after the current documentation updates.

These local PGlite, unit, snapshot and structural checks use synthetic data.
They do not verify hosted PostgREST/RLS, Auth, backup, restore or deployed
behavior.
