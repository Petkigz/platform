# Phase 2 — hosted security and privacy review

**Status: open; not release sign-off.** Evidence comes from read-only checks
against Supabase ref `glhxtsgrhhvtbsnlxgxu`. The Supabase `get_project` call
confirms the name `platform`, status `ACTIVE_HEALTHY`, region `eu-west-1` and
PostgreSQL 17.11; it does not identify the environment as production, staging or
test. The direct project-list request was denied, and the Vercel project-list
response was anomalous; a fresh Vercel credential validation returned `Invalid
credentials`. Vercel project/runtime scope is therefore unverified and the
connection needs repair. No hosted database, Auth, storage or deployment settings were changed. No learner
or application-content rows or reviewer identities were read; Auth-user
existence was checked separately as recorded below.

## Latest read-only refresh (metadata only)

A fresh Supabase `get_project` call confirms this ref is `platform`,
`ACTIVE_HEALTHY`, in `eu-west-1`, on PostgreSQL 17.11. It has no environment
label, so production/staging/test remains owner-confirmation only. A fresh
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

Project environment identification remains unresolved. The direct Supabase
`list_projects` call was denied, but `get_project` for the known ref succeeded
and directly confirmed `platform`, `ACTIVE_HEALTHY`, `eu-west-1` and PostgreSQL
17.11. None of those fields labels it test, staging or production. The Vercel `list_projects` response unexpectedly returned Supabase-shaped
records; a fresh `validate_credential` call failed with `Invalid credentials`.
Do not treat the list response as Vercel project/runtime evidence; repair the
Vercel connection in Arena before further Vercel checks. Read-only branch,
ledger and catalog queries also succeeded against this Supabase ref. Confirm the
environment with the project owner before any hosted change.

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
Together with `family.guardian_verification=true`, the catalogs indicate an
eligible family member could create a current relationship outside the reviewed
submission/decision RPC. This is a metadata-derived risk; no write was attempted.

`guardian_verification_cases` also has authenticated table-level DML grants, but
its `gvc_admin` `ALL` policy restricts row access to governance/platform admins.
Those admins can therefore write cases directly rather than use
`decide_guardian_consent()`, bypassing its function-level reason, 1–36-month
validity and audit-event checks (the table constraints and trigger still apply).
No hosted write was attempted; actual PostgREST/HTTP reachability remains
unverified. Treat this as an open SQL-role-level release blocker, not a
confirmed HTTP exploit or production finding until the target environment is
identified.

Local migration
`20261281187000_guardian_consent_write_boundary.sql` removes direct DML on both
tables, drops the relationship write policies, and keeps the verification-case
policy SELECT-only. The web consent helper uses the submission, decision,
revocation, parent-read and staff-register RPCs; a source search found no direct
browser write query for either table under `web/src`. This is static source
review, not deployed-client or PostgREST verification. Local regression tests
exercise the checked RPC path and reject direct writes. This seventh candidate
is **local only** and has not been applied to any hosted project.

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

The requested backup dispatch was rejected by GitHub with HTTP 403
`Resource not accessible by integration`; it created no run. A read-only check
confirmed `ayahspring-test-dry-run` has required reviewer `Petkigz`. The
workflow's documented branch-push trigger remains available, but no environment
approval was made and no secrets were released by these checks.

## Follow-up verification — 2026-12-14 UTC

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
ledger evidence only, not a live-schema comparison. The six local candidates
`20261281181000`–`20261281186000` were present at that snapshot; the current
local candidate `20261281187000_guardian_consent_write_boundary.sql` is also
unapplied.

Read-only GitHub artifact metadata for backup run `45846024710` reports a
successful run and an unexpired artifact of **528,924 bytes**. The recorded
report says **528,746 bytes**, so the **178-byte discrepancy remains**. I did
not download the backup payload. The workflow's successful restore was to its
runner scratch database, not a hosted restore; it does not prove an
account-bearing recovery.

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

The local fix is migration
`supabase/migrations/20261281184000_reviewer_public_profile_projection.sql`.
It removes the broad `anon` table grant and grants only the public profile
projection (`id`, `reviewer_status`, `public_bio`, `verified_at`). The review
suite now tests a readable public projection and refuses both `internal_notes`
and `SELECT *` while running as the actual SQL `anon` role. This migration is
**local only**; it has not been applied to the hosted project. Treat the finding
as an open release blocker until the approved migration path applies the fix and
a hosted role/PostgREST check confirms the private columns are denied.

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
expired, suspended and revoked records. This scope is confirmed as a local
implementation requirement; it is not hosted verification or permission to
apply a migration remotely.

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
scoping and count semantics. They run locally only. Neither privacy migration
has been applied to the hosted project; hosted policy, grants and PostgREST
behavior remain unverified until the complete ordered chain is reconciled,
approved and checked against the hosted API.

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

## Read-only hosted snapshot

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

## Migration-history reconciliation

A fresh read-only query of `supabase_migrations.schema_migrations` returned
**387 rows and 387 distinct versions**, from `20261015000100` through
`20261281180000`. A bounded query from `20261281170000` onward returned 11 rows and ended at
`20261281180000_payment_dispute_chargeback_ledger`; it returned no later hosted
version. At that recorded comparison the local repository had **393 migration files
with 393 distinct prefixes**. The current local tree has **394 files**; its
additional candidate `20261281187000_guardian_consent_write_boundary.sql` remains
unapplied. Compared by version, the current seven local migrations after the
hosted head are, in order:

1. `20261281181000_plan_catalogue_owner_boundary.sql`
2. `20261281182000_owner_governance_staff_boundaries.sql`
3. `20261281183000_policy_change_email.sql`
4. `20261281184000_reviewer_public_profile_projection.sql`
5. `20261281185000_reviewer_subject_authorization_public_projection.sql`
6. `20261281186000_reviewer_authorization_private_register.sql`
7. `20261281187000_guardian_consent_write_boundary.sql`

This reconciles the **version ledger**, not the live schema: the migration table
does not store file checksums, and the query cannot rule out out-of-band schema
changes. The current connector does not identify the project's environment, and
no default-branch diff or migration apply was attempted. Do not apply only the
newest migration or apply remotely without ordered reconciliation and approval.
Before any protected apply, obtain and verify the required account-bearing
backup/restore evidence, compare the hosted schema with the ordered local result,
and use the protected migration workflow. No migration was applied during this
review.

## Other evidence gaps

- Backup unit tests passed **11/11** locally. This is not an encrypted,
  account-bearing hosted backup or restore. The recorded artifact remains
  inaccessible, its recorded and GitHub metadata sizes differ by 178 bytes, and
  no hosted restore, RPO/RTO or confirmed backup-retention decision exists.
- The previous synthetic PostgreSQL/Supabase drill proves a local scratch
  copy/restore path only. It does not prove hosted Auth coverage or recovery of
  the connected project's account data.
- Vercel project discovery is inconclusive: a project-list response returned
  Supabase-shaped records, and credential validation returned **Invalid
  credentials**. Repair the Vercel connection in Arena before further project
  checks. No Vercel deployment target, hosted-header check or production runtime
  was verified.
- Legal/jurisdictional retention periods and qualified child-privacy review
  remain open. Do not turn local tests, project health, or RLS-enabled counts
  into a claim that these external gates are complete.

## Remaining Phase 2 evidence sequence (planned; not executed)

1. **Confirm target environment and authority.** The owner says the product is
   not launched and has requested the ordered `20261281181000`–`20261281187000`
   chain for Supabase ref `glhxtsgrhhvtbsnlxgxu`. The connector identifies a
   healthy project named `platform` and only/default database branch `main`, but
   does not identify the environment. Confirm that this is the intended
   pre-launch/test target before triggering the test-only workflow; do not infer
   environment from the project name, health or migration history. Confirm the
   Vercel project separately; Vercel credential validation currently fails.
2. **Obtain an account-bearing encrypted backup.** Use an owner-authorized,
   credentialed workflow after its permissions/approval gate is repaired; do not
   retry the failed dispatch unchanged. Include the database and Auth rows, and
   separately inventory/recover R2 objects because they are outside Supabase's
   database dump. Record artifact byte size and SHA-256, encryption/key custody,
   access controls and expiry; resolve the existing 178-byte metadata mismatch
   without placing payloads or secrets in repository logs.
3. **Rehearse restore in isolation.** Restore to a separately approved empty
   target—not the project's default `main`—on a compatible PostgreSQL major.
   Verify schema, migration history, aggregate table/Auth coverage, sequences,
   grants and RLS, plus required R2 object integrity, without printing personal
   data. Record start/finish times and any missing columns or objects. A scratch
   runner rehearsal alone is not hosted/account-bearing recovery evidence.
4. **Set recovery and privacy policy.** The owner, operations lead and qualified
   privacy/legal reviewer must choose numeric RPO/RTO, backup frequency,
   retention/deletion periods, storage region, encryption-key custody, access
   audit and restore-test cadence. Record those decisions before production
   release; none is inferred or selected in this report.

The owner has authorized applying the seven migrations, but no hosted apply or
account-bearing backup/restore has been performed. A new local guarded
387-to-394 runner and protected workflow have been added; they have not been
triggered and will refuse until the pending migration is tracked, the target is
confirmed, and the protected backup/readiness attestations are present. These
evidence steps are not permission to access accounts, create a branch/project,
restore data, change Auth, or rotate the Google credential.

## Local verification on this tree

- Focused `DB_SUITES='guardians,guardian_consent' npm run test:db` passed
  **22/22** with the ACL-matrix regression for anon table privileges,
  authenticated DML/non-DML privileges and column-limited case reads. The broader
  child/access selection passed **155/155** after direct-DML denial assertions.
- Full `npm run test:db` on all **394 local migrations** passed **2,932/2,932**
  assertions across **191 suites**, including the ACL-matrix test. This is local
  PGlite evidence, not hosted verification. The runbook suite passed **14/14**
  after its workspace-script check was corrected.
- `DB_SUITES='review,reviewer register' npm run test:db` reran and passed
  **65/65**, covering the local anonymous projections and reviewer/staff/board
  boundaries. `node scripts/platform-grants-check.mjs` reran with **394
  migrations** and **1,240 modeled API-role privileges**, identical with and
  without modeled Supabase defaults. Compared with the previous 1,246 count, the
  six removed privileges are the direct INSERT/UPDATE/DELETE grants on the two
  guardian tables. These are local checks, not hosted verification.
- The earlier full web suite passed **3,181/3,181**; it was not rerun in this
  continuation. `npm run typecheck`, `npm run lint`, focused review tests
  (24/24 and 16/16), hosted-backup unit tests (11/11), and the synthetic
  password-route smoke also passed in earlier local verification. The backup
  test does not exercise hosted backup/restore; the password smoke does not
  verify hosted Auth.
- `npm run check:repo` passed after the runner/workflow edits: **394 migration
  files, 191 suites**, with no structural problems. The new
  `node --test scripts/hosted-migration-394.test.mjs` guard suite passed
  **15/15**; it pins the 387/394 chain, PGlite schema fingerprints, the
  one-template data transition, target/readiness gates, and fail-closed apply
  paths. This test exercises no hosted write. `git diff --check` also passed.

These are local PGlite, unit, lint and structural checks using synthetic data.
They do not verify hosted PostgREST/RLS, Auth, backup, restore, or deployed
behavior.
