# Phase 2 — hosted security and privacy review

**Status: open. This is evidence from a read-only review of the connected
non-production Supabase project, not a release sign-off.** No hosted database,
Auth, storage or deployment settings were changed. No application rows were
read during the privilege checks.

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
`20261281181000`–`20261281186000` remain unapplied.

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
version. The local repository check confirms **393 migration files with 393
distinct prefixes**. Compared by version, the six local migrations after the
hosted head are, in order:

1. `20261281181000_plan_catalogue_owner_boundary.sql`
2. `20261281182000_owner_governance_staff_boundaries.sql`
3. `20261281183000_policy_change_email.sql`
4. `20261281184000_reviewer_public_profile_projection.sql`
5. `20261281185000_reviewer_subject_authorization_public_projection.sql`
6. `20261281186000_reviewer_authorization_private_register.sql`

This reconciles the **version ledger**, not the live schema: the migration table
does not store file checksums, and the query cannot rule out out-of-band schema
changes. A fresh read-only branch inventory found only the default `main` branch;
there is no isolated hosted branch available for comparison. No branch was
created, and no default-branch diff or migration apply was attempted. Do not
apply only the newest migration or apply remotely without ordered reconciliation
and approval. Before any protected apply, obtain and verify the required
account-bearing backup/restore evidence, compare the hosted schema with the
ordered local result, and use the protected migration workflow. No migration was
applied during this review.

## Other evidence gaps

- Backup unit tests passed **11/11** locally. This is not an encrypted,
  account-bearing hosted backup or restore. The recorded artifact remains
  inaccessible, its recorded and GitHub metadata sizes differ by 178 bytes, and
  no hosted restore, RPO/RTO or confirmed backup-retention decision exists.
- The previous synthetic PostgreSQL/Supabase drill proves a local scratch
  copy/restore path only. It does not prove hosted Auth coverage or recovery of
  the connected project's account data.
- Vercel project and team listing were denied, and the subsequent credential
  validation returned **Invalid credentials**. Repair the Vercel connection in
  Arena before another project lookup. No deployment target, hosted header
  check or production runtime was verified.
- Legal/jurisdictional retention periods and qualified child-privacy review
  remain open. Do not turn local tests, project health, or RLS-enabled counts
  into a claim that these external gates are complete.

## Local verification on this tree

- `DB_SUITES='review,reviewer register' npm run test:db` — **65 passed, 0
  failed**, including anonymous projection, direct signed-in field denial,
  owner/staff register access, unrelated-user scoping, board-member denial, and
  authoritative-count coverage.
- Full `npm run test:db` on all migrations — **2,930 passed, 0 failed** across
  **191 suites**, after applying the complete local chain in PGlite.
- Full `npm run test:web` — **3,181 passed, 0 failed**. The focused
  `review.test.ts` and `review-requirements.test.ts` modules also pass **24/24**
  and **16/16** respectively.
- `npm run typecheck` passed for web and mobile; `npm run lint` passed. Biome
  emitted a non-fatal notice that `web/biome.json` is schema 2.6.5 while the
  installed CLI is 2.6.10.
- `node scripts/repo-check.mjs` and `git diff --check` passed. The repository
  check counted **393 migration files**, **191 suites**, and no structural
  problems.
- `node scripts/platform-grants-check.mjs` — **393 migrations**, **1,246
  API-role privileges** identical with and without modeled Supabase defaults.
- `node --test scripts/hosted-backup.test.mjs` — **11 passed, 0 failed** in the
  prior local verification; it does not exercise a hosted backup or restore.
- `npm run test:password-route` passed against synthetic Auth/REST. It rejects a
  forged unsigned recovery proof before any password update. The isolated smoke
  is now wired into `.github/workflows/ci.yml`; its first CI result is pending.
  This is not hosted Auth evidence.

All of these are local PGlite, unit, lint and structural checks. They do not
verify hosted PostgREST/RLS, Auth, backup, restore, or deployed behavior.
