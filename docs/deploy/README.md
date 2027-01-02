# Deploying AyahSpring

Zero to a running site: the database, the first owner, the web app, media, the
encoder, email and Google sign-in — in the order that works, with the commands
written out.

**Read this as two things at once.** It is the thing you follow at the keyboard,
and it is the record of what a deployment *is*, so that in six months — or in a
new session with no memory of this one — the state of the running system can be
reconstructed rather than guessed at. Where a step has an output you can look at,
the output is printed below the command.

**This is an unverified deployment plan, not a promise of free, no-card
production hosting.** Check current eligibility, signup, quotas and terms before
creating accounts. Vercel Hobby is restricted to non-commercial personal use and
is not an appropriate assumption for a paid learning business. R2 has a free
allowance, but its subscription/signup requirements must be checked; do not assume
no card is required. No alternative commercial host has been proven to run this app.
The owner has not approved paid services.

**Current environment note:** The owner states there is one hosted Supabase
project under development, with no separate test/staging project and no local
application host. Historical “test project” labels in this runbook are legacy
workflow terminology, not a second database. The domain will be added when the
project is ready; no domain or deployment change is implied by this runbook.

**Cloudflare Workers feasibility probe (local only):** An isolated copy used
OpenNext Cloudflare 1.20.12, Wrangler 4.162.0 and Next.js 16.4.2, which the
app was pinned to at the time (it is on 16.4.5 since 2026-11-23).
In the sandbox, Next's production build compiled, but adapter bundling did not
complete within three minutes and exited 137 after an attempted stop; the cause
is not established. Subsequently, GitHub Actions run `43692527936` completed the
bundle and tested the homepage and a malicious language redirect in Wrangler's
local Workers runtime without credentials or external services. An earlier run
failed because Wrangler reported localhost rather than 127.0.0.1; the probe now
accepts either loopback host on the expected port. This is a narrow local smoke
test, not a hosted deployment, a bundle-size or free-quota check, an Auth/RLS
test, or validation of other routes and features. The experimental dependency
audit reported a high-severity `glob` CLI advisory
and a moderate `minimatch` advisory through build dependencies; assess and
resolve applicable advisories before adopting them. An older compatible adapter,
1.19.11, also had a high-severity middleware/cache advisory
([GHSA-2vc4-c4r6-p6v6](https://github.com/advisories/GHSA-2vc4-c4r6-p6v6));
1.20.12 is outside that advisory's affected range. These dependencies were not
added to the application. See [OpenNext's setup and limitations](https://opennext.js.org/cloudflare/get-started)
and check current versions, free-plan limits and terms before another experiment.
A second isolated probe, GitHub Actions run `43692993427`, used Next 16.4.5
instead of the app's then-pinned 16.4.2 to satisfy OpenNext Cloudflare 1.20.17,
with Wrangler 4.162.0. Its local build, Wrangler `deploy --dry-run` (no upload),
and the same local runtime smoke passed. Follow-up run `43694107734` also loaded
an emitted static asset and verified that `/admin`, `/learn` and the prayer page
redirect when Supabase is unconfigured and that an admin flag write returns 503.
That unconfigured case does not test authenticated authorization or RLS.
Run `43695931326` rebuilt with a synthetic loopback Auth/settings server and
exercised the actual prayer route in local Workers: anonymous redirect, simulated
signed-in flag off/on/outage/off and no-store headers passed. This is not real
Supabase Auth, PostgREST, RLS, browser geolocation or a hosted Worker; local
loopback fetch behavior need not match hosted Workers egress. Wrangler reported
**20,310.28 KiB uncompressed** (about 4,131 KiB gzipped), below Cloudflare's currently documented
[64 MiB uncompressed Worker limit](https://developers.cloudflare.com/workers/platform/limits/).
This was a different, experimental Next version, not a verified upgrade or a
measurement of every future build. The isolated `npm audit` reported no high or
critical vulnerabilities but three moderate affected packages: OpenNext via
`glob`, plus `glob` and `minimatch` (advisories
[GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) and
[GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249)).
A subsequent isolated candidate uses a committed probe-only lockfile in
`scripts/cloudflare-probe-lock/`, and overrides OpenNext's `glob` dependency
from its declared 13.x range to 14.0.6. Run `43699014825` passed the two local
Workers smoke tests, produced the same 20,310.28 KiB bundle, and reported zero
npm audit findings at that time. This major-version override is outside the
adapter's declared range: the narrow smoke tests do not establish complete
compatibility, and advisories can change. Neither the candidate Next version nor
the adapter was added to the application dependencies. Review the override and
re-audit before adopting or deploying it. The main app now has web, mobile and a
shared learning-core workspace; the isolated probe remains web-only, but copies
`packages/learning-core` because the web package imports it. Its candidate
manifest and lockfile now track that workspace boundary. A fresh local `npm ci`
for the isolated probe passed, while `npm audit --audit-level=low` reported eight
findings (one low, four moderate and three high) in the probe dependency graph.
The suggested forced/out-of-range changes were not applied; review and test
compatible upgrades before using the probe as a hosted-workaround. No Worker
was deployed. The owner confirmed their Workers plan is Free for a guarded
provider-hosted test without real user data. A candidate preview-only Basic-auth
gate was tested in local
Workers in run `43700125387`: absent secret, wrong credentials and direct static
asset requests were blocked, while correct synthetic credentials served the home
page and an asset. Follow-up run `43702472771` also built and displayed a
prominent data-free test notice injected only into the disposable preview copy;
the application source was not modified by the injection. `run_worker_first` is
essential to prevent the platform's asset handling from bypassing that gate. It is a basic data-free preview guard,
not production authentication, does not provide rate limiting or revocation of
browser-cached credentials, and has not been tested on hosted Cloudflare. Never
connect real user data, real Supabase credentials or privileged keys to it.
Cloudflare currently documents 10 ms CPU per request and 128 MB per isolate on
the free plan; a local
smoke or size check does not demonstrate those limits will suffice for real
server-rendered and authenticated traffic. No hosted Worker, cache, R2 binding,
service secret, or production configuration was created. Do not treat a
successful build alone as proof of deployment readiness.

**Current-branch Cloudflare preview (not production):** The repository now has a
candidate data-free preview configuration for the existing test Worker
`ayahspring-test-43719307687-1`. In Cloudflare Workers Builds, keep tracking
branch `arena/4f30fd1d-platform`, enable Preview builds, leave Root directory at
the repository root, and use:

```text
Build command:   npm run build:cloudflare --workspace @ayahspring/web
Preview command: npm run preview:cloudflare --workspace @ayahspring/web
```

The Wrangler `previews` block now explicitly defines the preview-safe variables
and bindings; Wrangler does not inherit the production `vars`, service bindings,
or image binding into a Worker Preview. Static assets and compatibility settings
remain at top level. Production custom domains/routes are not copied to a branch
Preview; use the Cloudflare-generated preview URL instead. Do not add real
Supabase credentials or user data to this preview.

The password is a per-preview secret, not a dashboard Production variable or a
build variable. After authenticating Wrangler with Cloudflare, run this from
`web/` to set it for the Arena preview; Wrangler prompts for the value and
creates a new preview deployment:

```sh
npx wrangler preview secret put PREVIEW_PASSWORD \
  --name arena-4f30fd1d-platform
```

Use a randomly generated 32–128 character value containing only letters,
numbers, `_` or `-`. The Basic Auth username is `preview`. Never put the secret
in Git or share it in chat. The branch preview build `971fef75-67f2-4636-81ef-c03f38e35c53`
completed, but it returned 503 until the secret is set. A separate production-
context build `ef89b7e4-2c9c-4398-b3ce-e8b376e33f0a` failed; it is not the Arena
branch Preview. Vercel production settings were not changed.

---

## The shape of it

```
browser ──▶ Vercel            the Next.js app: screens, server actions, route handlers
              │
              ├──▶ Supabase    Postgres (140+ tables, 280+ policies) + sign-in
              ├──▶ Cloudflare R2   the bytes: masters and encoded copies
              └──▶ Resend      email, when the outbox is switched on

your machine ──▶ ffmpeg worker    encodes uploads into copies a browser can play
a scheduler  ──▶ /api/cron        claims and sends queued email
```

Two of those are *your machine*, not a service: the encoder and the scheduler. The
encoder cannot live on Vercel — it downloads a multi-gigabyte master, runs ffmpeg
against it and uploads the result, which is not what a serverless function is for.

---

## 0. Before you start

Candidate services to evaluate (free allowances and no-card signup are not guaranteed):

| # | Service | What for |
|---|---|---|
| 1 | [supabase.com](https://supabase.com) | Postgres, sign-in, the whole schema |
| 2 | [vercel.com](https://vercel.com) | hosting the app |
| 3 | [cloudflare.com](https://cloudflare.com) | R2 buckets for media |
| 4 | [resend.com](https://resend.com) | email (3 000 a month, 100 a day) |
| 5 | [console.cloud.google.com](https://console.cloud.google.com) | Google sign-in |

Plus, on the machine that will run the encoder: **Node 20 or newer**, `git`, and
`ffmpeg` (step 6).

Do not provide a card or subscribe to a paid service without the owner's approval.
A test deployment may not need a custom domain, payment provider or SMS account;
production email, payments and phone sign-in have their own requirements.

### 0.1 The preflight, which you run again after every step

```bash
npm run preflight
```

It reads `web/.env.local`, works out which parts of the platform are dark, and
prints **the steps below that are not satisfied yet, in this document's order**. It
exits non-zero while anything is blocking, so it belongs at the top of a deploy
script as much as in a terminal.

It exists because of a real evening: an earlier version of step 6.3 exported
`NEXT_PUBLIC_SUPABASE_URL` while the encoder asked for `SUPABASE_URL`, and the
message named a variable this document never mentioned. The values were right and
the deployment was impossible, and nothing in the repository could see it — the app
builds with no environment at all, the test suites inject their own, and the
structural check compares *this document to the example file* rather than either
of them to what a process reads.

What it checks is worth knowing, because it decides how far you can trust it:

- **Is each capability configured**, not "do the variables exist": no R2
  credentials and no byte can be uploaded or played.
- **Is what is set the right shape** — a URL that is not a URL, a key that is not
  a key, a vault secret shorter than the thing it seals, a `NEXT_PUBLIC_` prefix on
  a secret that would then ship to every browser, and two different Supabase
  projects under the two names that are supposed to hold one.
- **Which step fixes it.** Every finding carries the section number below.

It never touches the network, and that is deliberate: a checker that needs
credentials to tell you about your credentials is useless in the moment it is
needed. It reads values; it cannot prove they work — **step 4.4 is the smoke test
that signs in, and step 5.5 is the one that sends a byte to storage.**

---

## 1. The database

### 1.1 Create the project

Supabase dashboard → **New project**.

- **Region:** `eu-central-1` (Frankfurt) is the closest to Uganda of the free
  regions. Region cannot be changed later without a new project.
- **Password:** generate one and keep it. It is the database password, not a login.
- **Plan:** free.

Free tier, in the terms that matter here: 2 projects, 500 MB database, **no
backups**, and the project **pauses after 7 days with no activity**. A paused
project is a site that returns errors until somebody opens the dashboard and
restores it. Do not assume an hourly scheduler prevents a free project from
being paused; the provider decides what counts as activity.

### 1.2 Collect four values

Project Settings → **API**: the **Project URL**, the **anon** key, the
**service_role** key (reveal it; never put it in a browser bundle).

Project Settings → **Database** → *Connection string*: the **Session pooler**
URI, which looks like

```
postgresql://postgres.<ref>:<password>@aws-0-eu-central-1.pooler.supabase.com:5432/postgres
```

Take the **pooler**, not the direct connection. The direct hostname is IPv6-only,
and a machine without IPv6 (most home connections) will time out with no useful
error.

### 1.3 Apply the migrations

405 files in `supabase/migrations/`, ordered by filename — the 14-digit
prefix is a timestamp, and the order is not cosmetic: a table
cannot be referenced before it exists. The hosted project is recorded at 394
versions through `20261281187000_guardian_consent_write_boundary.sql`. That file
and the six preceding migrations removed direct authenticated writes on guardian
relationships and verification cases and were applied together by the protected
workflow described below.

The 395th file,
`20261281188000_reviewer_audited_write_boundary.sql`, the 396th file,
`20261281189000_coursework_file_scan_gate.sql`, the 397th file,
`20261281190000_subscription_renewal_policy_gate.sql`, the 398th file,
`20261281191000_subscription_renewal_grace_and_consent.sql`, the 399th file,
`20261281192000_subscription_renewal_attempt_store.sql`, the 400th file,
`20261281193000_subscription_renewal_settlement.sql`, the 401st file,
`20261281194000_subscription_renewal_worker.sql`, the 402nd file,
`20261281195000_subscription_renewal_worker_state.sql`, the 403rd file,
`20261281196000_phone_and_prompt_consent_export.sql`, the 404th file,
`20261281197000_subscription_renewal_mandate_and_operations.sql`, and the
405th file, `20261281198000_subscription_mandate_revocation_followup.sql`, are
**local-only candidates**. None has been applied to Supabase or included in the
verified hosted history.
Do not run a general `supabase db push` or loop over the full local directory
against the connected project: the reviewed hosted runner is pinned to the exact
394-version history and fails closed when it sees any extra local migration. A
hosted apply requires separate approval and a newly reviewed plan.

The reviewer-privacy migrations
`20261281184000_reviewer_public_profile_projection.sql`,
`20261281185000_reviewer_subject_authorization_public_projection.sql` and
`20261281186000_reviewer_authorization_private_register.sql` implement the
owner-confirmed anonymous authorization scope: only reviewer, subject and scope
identifiers for current authorizations of active, non-deleted reviewers; no
status, approver, timestamp, pending, expired or revoked records. The 86000
migration also limits ordinary signed-in direct reads to the same
identifier columns and provides `reviewer_authorization_register()` for full
authorization details only to the reviewer owner or governance/platform admins.
`count_authorised_reviewers()` returns only a count and calls the authoritative
`is_authorised_reviewer()` predicate, including effective dates and verified,
unexpired subject qualifications. A convened scholarly-board member may make a
credential decision through a separate function but cannot read the private
register or qualification queue; the existing page explains this limitation.
A separately approved, minimal board credential-read projection remains open.
**Apply status:** GitHub run `49296633371` on commit `14f5f7d` completed
successfully. The guarded runner passed the readiness gate, local checks, hosted
rollback rehearsal, exact CLI dry-run, apply and post-apply verification. It
requires the exact 394-version chain, tested schema/API-grant fingerprints,
unchanged guarded-table aggregate counts and exactly one expected policy-email
template. A separate read-only query against Supabase ref
`glhxtsgrhhvtbsnlxgxu` confirms 394 migration rows, latest
`20261281187000`, and all seven requested versions. Read-only role checks also
confirm the reviewer-column boundaries and no direct guardian-table DML for
`anon`/`authenticated`; these do not test HTTP/PostgREST behavior. Do not rerun
this chain.

The owner clarifies this is the sole hosted project under development; Supabase
metadata does not label deployment stage. The protected migration workflow's
backup-readiness gate was an owner attestation, not independent recovery proof.
Hosted backup run `45846024710` succeeded and restored to disposable GitHub-runner
scratch, but it reported no Auth rows at the time; the latest count-only read
found 3 `auth.users` rows, without reading identities or emails. Run `49296632715` was skipped by the commit-prefix gate, while
`49296632759` was a synthetic drill only. The artifact size difference is between
the encrypted file and GitHub's packaged artifact; the extracted-file hash has
not been checked. Current account-bearing and durable recovery remain
unverified. Read-only reviewer privilege checks also found authenticated
reviewer-table DML grants scoped by RLS. The hosted roles catalog marks
`support_agent`, `finance_admin`, `governance_admin` and `platform_admin` as
privileged; no user-role assignments were queried. The write policies use broad
`is_privileged` authority, while the audited status and authorization RPCs
require `governance_admin` or `platform_admin`. For an active authenticated
holder of a broader role, direct SQL-role writes could bypass that narrower
gate, validation and audit. This is not proven HTTP/PostgREST behavior; no
reviewer DML was attempted.
The migration workflow did not exercise hosted HTTP/PostgREST behavior. No Auth
setting, deployment or domain was changed or verified. Application and release
readiness remain separate; see `docs/security/phase-2-hosted-review.md` for
scope and evidence limits.

Migration `20261281183000_policy_change_email.sql` queues a service email in
the same
transaction as publication for confirmed addresses that accepted an earlier
version of that same acceptance-required policy; the existing suppression list
and dispatcher remain authoritative. The message includes the effective date
and a configured policy link, not the full policy text. The existing in-app
notice is unchanged. Migration `20261281183000` was applied in run
`49296633371`; it inserts the reviewed template row but neither the RPC nor the
tests send an email. Actual delivery remains subject to the separate outbox,
provider and dispatch controls.

Migration `20261281182000_owner_governance_staff_boundaries.sql` limits manual
`instructor` grants to `platform_admin` or `governance_admin`, preserves the
teaching-application decision flow and other ordinary-role grant rules, and
removes authenticated direct writes on role assignments and appeal rows so
filing and decisions go through audited RPCs. Staff appeal reads and decisions
are limited to platform/governance; appellants keep their own filing, while
support and finance cannot read the queue or decide appeals. Migration
`20261281182000` was applied in run `49296633371`; the runner verified the
expected schema/grants, but no HTTP/PostgREST behavior was tested.

Historical local checks on the 390-migration tree passed 2,925/2,925 PGlite
assertions and 3,180/3,180 web tests; on migration 392, the full local PGlite
run passed 2,927/2,927 across 191 suites. On the preceding 393-file tree,
`DB_SUITES='review,reviewer register' npm run test:db` passed 65/65, and the
full local run passed 2,930/2,930 across 191 suites. On the hosted 394-version
chain, the full local run passed 2,932/2,932. **Before the D4 renewal-policy gate
candidate was added, the 396-migration checkpoint** had a full `npm run test:db` run that passed
**2,935/2,935** across 191 suites; the focused coursework-files suite passed
39/39. The focused reviewer selection passed
102/102, including 64/64 for `reviewer register` plus `suspension sets
approvals aside`; the exact hosted migration-394 guard passed 15/15, and
`node --test scripts/hosted-backup.test.mjs` passed 11/11.
At that checkpoint, `node scripts/postgrest-schema-snapshot.mjs --check` passed with
200 relations and 450 foreign keys. The matching
`node scripts/platform-grants-check.mjs` reported 1,230 modeled API-role privileges
on the same 396-file checkpoint, identical with and without modeled Supabase defaults. The
full web suite passed 3,182/3,182; web typecheck and lint passed. After those
checkpoint documentation edits, `npm run check:repo` and `git diff --check` passed.
These local checks are not hosted PostgREST/RLS, Auth, backup or restore evidence.
The protected workflow `49296633371` applied exactly seven reviewed migrations
through `20261281187000`; it verifies the hosted 394-version chain, not the six
local-only candidates (395th through 400th). Hosted-backup unit tests do not
exercise a hosted backup or restore.

The current local tree contains 405 migrations. The 397th,
`20261281190000_subscription_renewal_policy_gate.sql`, updates the local
subscription-switch preconditions; the 398th,
`20261281191000_subscription_renewal_grace_and_consent.sql`, adds local-only
mandate-gated grace and phone-prompt consent paths; the 399th,
`20261281192000_subscription_renewal_attempt_store.sql`, adds a restricted
attempt ledger with durable claims and non-success outcomes; the 400th,
`20261281193000_subscription_renewal_settlement.sql`, adds the local atomic
success-settlement writer; the 401st,
`20261281194000_subscription_renewal_worker.sql`, adds service-role-only due-cycle
paging and access expiry; the 402nd,
`20261281195000_subscription_renewal_worker_state.sql`, adds a service-only lease
and durable cursor; the 403rd,
`20261281196000_phone_and_prompt_consent_export.sql`, adds the caller's stored
phone and renewal-prompt consent to their own data export; the 404th,
`20261281197000_subscription_renewal_mandate_and_operations.sql`, adds exact-term
payer enrollment-session RPCs and private finance/platform-admin attempt
operations; and the 405th,
`20261281198000_subscription_mandate_revocation_followup.sql`, adds a private
durable provider-revocation queue and blocks new mandate setup while an older
provider-side revocation remains unresolved. None has been applied to Supabase.
The local TypeScript worker and cron handler are not registered in
`web/vercel.json`; no automatic schedule is configured or deployed. New
collection defaults off, the recurring-provider registry and action-origin
allowlist are empty, and provider-side mandate enrollment/revocation/callback
integration remains incomplete. Payer consent UI/API and private
review/reconciliation UI/API now exist locally, but have not been provider-tested
or deployed. The cancellation-race policy honors a provider-confirmed in-flight
capture as a paid term while keeping cancellation in force; do not start another
attempt or restore renewal eligibility/grace. Provider-specific verification is
required before production approval. Local tests use fake provider results and
synthetic database rows only; no provider call, deployed worker run or live
charge has occurred. The schema snapshot counts below are refreshed from all
405 local migrations.

Migration `20261281181000_plan_catalogue_owner_boundary.sql` limits plan, price,
entitlement and feature-tier writes to `platform_admin`, and limits the feature-tier
rule readers to privileged staff; its local PGlite `plans`, `feature_tiers` and
`products` suites passed 61/61, including the unaffected staff-only product-price
path. Migration `20261281181000` was applied in run `49296633371`; its actual
hosted behavior was verified by the runner's schema/grant checks, not by an HTTP
or PostgREST probe. Earlier, the chargeback migration
`20261281180000_payment_dispute_chargeback_ledger.sql`,
records an externally provider-confirmed chargeback event through a
finance/platform-admin-only writer; dispute/chargeback rows are finance/platform-admin-only,
direct writes use audited RPCs, and support/governance cannot read chargeback
ledger/reference rows through related tables. Shared audit metadata omits
provider/evidence references, chargeback reason and dispute-resolution notes. The
migration does not call a payment provider or move funds. Its focused local PGlite
dispute, payer-statement, API-privilege and staff-attention suites passed 45/45. The web
app now has an exact same-origin, finance/platform-admin-only `/api/admin/disputes`
recording path and `/admin/disputes` form for a `lost` case. The operator must
attest that the provider has already recorded the event; the SQL writer requires
the same explicit attestation, but does not independently verify the provider.
It records the evidence reference (not an upload) and writes a distinct internal
settled debit; it never contacts a provider or initiates a transfer. A missing
migration or stale PostgREST schema hides the form and the API fails closed.
The synthetic admin-route smoke exercises Origin rejection, the confirmation
check, role gating and RPC arguments; it is not a hosted Auth/RLS/provider test.
Historical local migration context: `20261281179000_api_role_context_compatibility.sql`
preserves trusted SQL-owner calls to entitlement/share helpers while keeping
browser-role lookups caller-scoped; `20261281178000_notification_email_only_enforcement.sql`
suppresses new SMS messages and excludes legacy queued SMS from dispatch;
`20261281177000_notification_email_launch_scope.sql` clarifies the email-only
flag; and `20261281176000_signed_in_free_media_previews.sql` removes anonymous
lesson-resource SELECT. Their earlier full local PGlite checks passed 2,913
assertions; the local run including chargeback candidate
`20261281180000_payment_dispute_chargeback_ledger.sql` passed 2,919/2,919 across
191 suites in 24m46s. These are historical local checks, not hosted API tests.
The earlier committed migration `20261281175000_api_routine_execute_boundaries.sql`
was recorded by the workflow as version `20261281175000` on the connected
project's default branch. The workflow described that target as a test project,
but the current connector does not identify the connected project's environment;
do not infer production status or safety from the historic label.

The guarded workflow in `.github/workflows/supabase-test-387.yml` and
`scripts/hosted-migration-387.mjs` remains **stale and must not be triggered**:
it pins a 382-version hosted prefix and five files 76000–80000. The protected
387-to-394 workflow is the only reviewed path for this chain and completed in
run `49296633371`; the hosted ledger now records all 394 versions.

A new local, protected 387-to-394 path is now defined by
`scripts/hosted-migration-394.mjs`, its 15 regression tests, and
`.github/workflows/supabase-test-394.yml`. It preserves the seven existing
migration versions and refuses anything except the exact 387-version history,
reviewed migration bytes, and tested 387/394 schema/grant/routine/policy
fingerprints. Before CLI apply it rehearses all seven in one hosted transaction
and rolls back, checks that only the documented policy-email template row is
added, requires a fresh CLI dry-run naming exactly the seven files, pins TLS to
the known Supabase ref, and requires protected-environment, migration-readiness
and account-bearing backup/restore attestations. A partial history or uncertain
apply is never resumed automatically.

This is the protected 387-to-394 runner/workflow, and it **has completed**.
GitHub run `49296633371` on commit `14f5f7d` passed the protected readiness gate,
repository checks, full local DB suite, hosted rollback rehearsal, exact CLI
dry-run, apply and post-apply verification. A separate read-only query to ref
`glhxtsgrhhvtbsnlxgxu` reports 394 migration rows, latest
`20261281187000`, and all seven requested IDs. The runner's success condition
also checks the tested schema/API-grant fingerprints, guarded-table counts and
the expected template row. Do not rerun this chain.

The owner attested the target and account-backup/restore readiness. The project
metadata does not independently label the environment, and this session did not
inspect a current backup artifact or restore evidence; the latest repository
backup-workflow run (`49296632715`) was skipped. The migration run did not test
hosted Auth, HTTP/PostgREST or application behavior and is not release sign-off.
See `docs/security/phase-2-hosted-review.md` for the evidence limits and other
gates.
The preceding committed migration is `20261281174000_refund_feature_gate.sql`:
`commerce.refunds` stops new
refund requests and approval/decline transitions at the database boundary while
off, but lets a provider settlement finish for a refund approved before the switch
was turned off. The preceding
`20261281173000_subscription_learner_removal.sql` lets a billing-account member
remove one learner from an active or still-paid cancelled subscription, releases
only that learner's allocation, revokes only their grants sourced by that
subscription, and records audit history without changing the subscription's
status or paid-through date. Progress, other learners and grants from other
sources remain untouched; a full-plan refund remains separate. Migration
`20261281172000_draft_curriculum_edit_remove.sql` adds audited draft-only section,
lesson and resource edits/removals, serializes outline writes and dependent writes,
and blocks submission of an empty draft. The earlier
`20261281171000_lesson_library_resource_writer.sql` guards attachment eligibility
and supports external URLs.

**Pre-apply connected-project migration history (historical snapshot):** the
Supabase connector then returned **387 rows and 387 distinct versions**, through
`20261281180000_payment_dispute_chargeback_ledger`. That snapshot preceded
protected run `49296633371`. The run applied and verified the seven ordered
versions `20261281181000`–`20261281187000`; a later read-only ledger query reports
394 rows and the expected latest version `20261281187000`. The connector does not
identify this project's environment as test, staging or production. The runner
checked exact history and schema/grants, but migration history alone cannot rule
out unrelated out-of-band changes or verify HTTP/PostgREST behavior. The earlier
five local migrations,
`20261281176000_signed_in_free_media_previews.sql`,
`20261281177000_notification_email_launch_scope.sql`,
`20261281178000_notification_email_only_enforcement.sql`,
`20261281179000_api_role_context_compatibility.sql` and
`20261281180000_payment_dispute_chargeback_ledger.sql`, have local PGlite
coverage; the selected local PGlite dispute, payer-statement, API-privilege
and staff-attention suites passed 45/45. Direct authenticated finance inserts
into `financial_transactions` are denied and direct UPDATE/DELETE return no
ledger rows. The candidate records an externally provider-confirmed event, not a provider
integration or funds transfer. A disposable PostgreSQL 17.11 scratch-database test
now passes four approval/settlement-versus-chargeback interleavings through
`npm run test:refund-chargeback-locks:postgres`. A second real-PostgreSQL scratch
test passes child-login role locks, guardian/revocation races, consent expiry and
guarded recovery races. Both tests are wired in
`.github/workflows/resume-postgres-races.yml`; CI run `47646101279` passed the
selected PostgreSQL interleavings on this tree. These tests verify local
migration-chain lock protocols on PostgreSQL 17.11, not managed GoTrue, hosted
JWT behavior or production. After adding the required
provider-confirmation attestation argument to the SQL writer, the chargeback
race test was rerun and again passed all four interleavings. The current local
web suite passes 3,182/3,182. `npm run test:password-route` also called the real
password-change Next route against synthetic Auth/REST and rejected an unsigned,
forged recovery cookie before the password writer; this is not hosted evidence.
`scripts/admin-route-smoke.mjs` confirms that missing or cross-origin writes are
rejected before the chargeback RPC, and the focused
`/admin/disputes` browser edge sweep passed five widths (320, 375, 768, 1024,
1440 px) with a synthetic lost case. The full static-route edge sweep passed 107
routes / 214 page loads at 320 and 1440 px; 50 pages redirected to `/learn`
under its role-less synthetic account, so those destinations are not role-based
page coverage. Responsive CI run `47646101113` also passed all jobs, including the
synthetic lost-case dispute-form sweep; it is still fixture-based rather than live
role/session evidence. These local checks do not change the hosted status: the chargeback
candidate and interface remain local-only.
The last hosted-test migration was applied to the test project's default `main` branch
solely for direct PostgREST verification, and its migration-history version matches
the local filename. No production migration or deployment occurred. Before applying
the preceding migration, the hosted history was verified to match its exact local
prefix, and a guarded DDL rehearsal verified the expected function, triggers, grants
and flag state before rolling back. A guarded transaction applied that migration and
recorded its version/name and five statement entries. Post-apply source verification
caught a comment-only formatting mismatch in the copied trigger function; a second guarded
transaction restored the exact local function source and statement metadata
without changing the migration version or history chain. The final hosted
function-body hash matches the locally tested source, and history then contained
381 entries through `20261281174000`. A
safe live insert check produced the expected disabled-feature refusal and left
no row behind. `commerce.refunds` remains `false`.

**Read-only connector recheck (2026-12-06):** the project reference resolves to
`platform`, marked `ACTIVE_HEALTHY`; Auth, DB, REST and Storage health checks
were healthy, and the database reports PostgreSQL 17.11. The project record says
it was created 2026-11-12, before this recheck; `supabase.list_projects` returned
an empty list despite the reference-specific project result. The migration history
still ends at `20261281175000`; `payment_dispute_chargebacks` is absent, and
`payment_disputes.pd_read`/`pd_write` still use broad `staff_only()` conditions.
The authenticated role retains broad table grants for the dispute tables and
provider-reference table; metadata alone does not establish caller scope. A
read-only SQL-role check on this project found `anon` SELECT on
`payment_disputes` denied, and `authenticated` with no subject claim saw zero
rows. This does not exercise a JWT-backed PostgREST request or verify access for
a real user. The new chargeback restrictions remain local only. No hosted writes
were made.

The same read-only Auth response reports signup enabled; email confirmation
required; Google sign-in enabled with `skip_nonce_check` enabled; six-character
password minimum; password-update settings that require neither the current
password nor reauthentication; no custom SMTP host; and old-address email-change
notifications disabled. Locally, `/account/password` now checks the current
password through a non-persistent Auth client before an ordinary update, with
separate server-verified recovery and child-first-password paths. Recovery uses
a 15-minute HMAC-signed HttpOnly proof and requires the server-only
`PASSWORD_RECOVERY_PROOF_SECRET`; unsigned or altered proof is rejected. This
protects the app form only; it does not change the hosted Auth setting or prevent
direct Auth API updates. Provider-wide reauthentication remains an external
release gate. Redirect configuration includes localhost, a current
`platform-petkigz.vercel.app` origin, a preview wildcard and a separate
`platform-ten-rose.vercel.app` callback. Do not copy these settings to production
without reconciling the project identity, nonce setting, password policy,
notification delivery and callback origins. No provider secret values are
recorded here.

**Credential exposure follow-up:** an earlier connector response included the
OAuth client-secret field. Its value is intentionally not recorded or repeated.
Treat that credential as exposed until the project owner confirms notification,
rotates it at the OAuth provider and in Supabase, and verifies sign-in with the
replacement configuration. Those actions have not been verified here; no hosted
Auth write was made.

Migration 381 was applied once through a guarded Supabase database transaction
for the existing test project only; no production project was touched and no
Vercel deployment occurred. No migration-381 GitHub workflow was added. The
migration-380 workflow below is only for migration 380: do not re-trigger or
reuse it for 381. Do not repeat the 381 transaction. If an apply outcome or
baseline is uncertain, inspect history and schema before any reconciliation or
retry. This is test-project-only, not a production workflow.

**Migration 380 test-project workflow (completed):** the one-time workflow is
`.github/workflows/supabase-test-380.yml`; its protected run `47311592032`
applied and verified migration 380 on the test project. It was designed for 380
only and must not be re-triggered or reused for 381.

**Test project status:** owner-approved GitHub run `43611493767` applied the
initial chain to `glhxtsgrhhvtbsnlxgxu` and completed its version/name history
check. A separate read-only query found 342 history entries, 185 public base
tables and zero Auth users. This is a test deployment of the database only—not
proof of live Auth, application behaviour or production readiness. The initial
apply job must not be rerun against it. Later protected run `47311592032` applied
and verified migration 380; the guarded transaction above then applied migration
381. Production remains untouched. For any other project or later migration,
review history, backups, target and a separate migration plan first. An
interrupted or partial application needs explicit reconciliation, not blind retry.

For another project or any future migration, use a tracked migration workflow:
inspect the remote migration history, compare it to the local files, and dry-run
the pending changes before applying anything. In a disposable PostgreSQL 17.11
instance with the test-only Supabase
harness, Supabase CLI 3.1.0 dry-ran and applied the full chain, recorded matching
versions and names, and reported no pending migrations on a second dry run. A
separate two-file failure probe committed the first file and its history entry,
while rolling back the second file and leaving it unrecorded. This is not a
hosted Supabase test: the harness does not reproduce the real Auth service,
ownership, privileges, extensions or network failure behavior. The subsequent
hosted apply succeeded, but does not verify real Auth requests or runtime
behaviour. Do not assume that a dry run verifies trigger permissions.
After a successful application, verify that the history contains every expected
version, through `20261281145000_assessment_answer_integrity.sql`, as well as running
the checks in section 2. The initial hosted apply stopped at 1350. The ten
after it (1360–1450) were approved for the test project on 2026-11-17 and go
through their own one-time job and were applied that day; see "The ten after
the first 342" below. On any other project 1360–1430 require a reviewed,
coordinated app/database rollout. 1440
(`platform_default_grants`) and 1450 (`assessment_answer_integrity`) are the
two that matter most before any person is given an
account: see "What the platform grants on its own" and "Who may write a mark"
below. **1450 must be applied after 1440, never before:** 1440 takes every
grant away and makes again the ones it lists, and it was written before 1450
existed, so run second it would close the function learners save answers
through and reopen the table that function replaced. Resource resume requires app/database coordination, stale-worker draining and verification. Do not apply these changes alone. A history entry
alone does not prove the schema works.

#### What the platform grants on its own

A hosted project is created with default privileges that grant everything the
migrating role makes in `public` to `anon`, `authenticated` and `service_role`
by name. `revoke … from public` in a migration does not take those back, so on
a hosted project functions the migrations closed stayed open to `anon`,
including some that do not check their caller (`notify_user`, the teacher
ledger functions). `20261281144000_platform_default_grants.sql` removes the
platform's grants and makes again, by name, the ones the migrations meant.

- **Any project that has run migrations up to 1430 and not 1440 must not hold
  real accounts.** The existing test project has had 1440 since 2026-11-17
  (it went from 1350 to 1450 in one approved step) and has no users.
- After applying, check from the SQL editor. Both must return no rows:

  ```sql
  -- server-only functions a browser role can still call
  select p.oid::regprocedure
    from pg_proc p
   where p.pronamespace = 'public'::regnamespace
     and p.proname in ('notify_user', 'reverse_earnings_for_refund',
                       'accrue_instructor_earnings', 'recompute_order_totals',
                       'grant_subscription_plan_entitlements',
                       'instructor_payout_totals')
     and (has_function_privilege('anon', p.oid, 'execute')
          or has_function_privilege('authenticated', p.oid, 'execute'));

  -- anything a visitor who is not signed in may change
  select c.relname
    from pg_class c
   where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
     and (has_table_privilege('anon', c.oid, 'update')
          or has_table_privilege('anon', c.oid, 'delete')
          or has_table_privilege('anon', c.oid, 'truncate'));
  ```

- The migration fixes default privileges for objects made by the role that
  runs it. Run every later migration as that same role (`postgres` on a hosted
  project), or the platform's defaults for another role apply again.
  `scripts/platform-grants-check.mjs` guards the repository; it does not look
  at a project.

#### Who may write a mark

Until `20261281145000_assessment_answer_integrity.sql`, a signed-in learner
could insert an answer with its mark already on it, and the marking skipped
any answer that looked marked: a wrong answer, a self-written score, and the
attempt came out passed. That verdict is what completion rules and
certificates read. The same migration lets a learner change an answer (they
could not, and were told they had) and lets a practice assessment be handed in
(none could be).

- **Any project that holds real accounts and has not run 1450 can have its
  assessment results forged by the people sitting them.** The existing test
  project has had 1450 since 2026-11-17 and has no users, attempts or
  responses.
- It needs the application from the same commit or later: older code writes
  to the table directly and every save is then refused.
- After applying, check from the SQL editor. The first must return no rows,
  the second one row:

  ```sql
  -- a browser role that can still write the answer sheet directly
  select r.rolname, p.privilege
    from (values ('anon'), ('authenticated')) r(rolname),
         (values ('insert'), ('update'), ('delete')) p(privilege)
   where has_table_privilege(r.rolname, 'public.assessment_responses', p.privilege);

  -- the one writer, for signed-in callers only
  select 1
   where has_function_privilege('authenticated',
           'public.save_assessment_response(uuid, uuid, jsonb)', 'execute')
     and not has_function_privilege('anon',
           'public.save_assessment_response(uuid, uuid, jsonb)', 'execute');
  ```

#### Optional GitHub Actions preview for the existing test project

The `Supabase test migration dry-run` workflow is a **preview only**: it has no
apply job. It is restricted to this session branch and a specific trigger commit;
normal pushes do not run it. It uses the test project ref
`glhxtsgrhhvtbsnlxgxu`, CLI 3.1.0, `--dry-run` and `--skip-vault`. On a local
blank PostgreSQL probe, this CLI dry-run did not create the migration-history
table. The owner-approved GitHub run `43589350162` connected to the hosted test
project and reported 342 pending files; the owner shared the count and list,
whose first and last names match the local chain. A separate read-only connector
check found zero public tables, zero Auth users and empty migration history. The
full displayed list was not independently compared file by file at that stage.
The dry run did not execute migrations or verify hosted Auth, RLS or runtime
behaviour; the separate initial apply described above subsequently succeeded.

Before triggering it, the owner must configure a GitHub environment named
`ayahspring-test-dry-run` in repository **Settings → Environments**:

1. Add a required reviewer and allow this branch to deploy. Confirm approvals
   work for your account (including self-review settings). An environment name
   alone does **not** require approval. If required review is unavailable, stop;
   do not assume the workflow is protected.
2. Add the environment secret `AYAHSPRING_TEST_DATABASE_URL` privately in GitHub,
   never in chat, source files, a commit message or logs. Use the **session
   pooler** connection for the existing AyahSpring test project, port 5432 and
   database `postgres`. The project-specific pooler username must be
   `postgres.glhxtsgrhhvtbsnlxgxu`. The password in this URL is ignored: the
   provider's placeholder is acceptable. The preview discards URL options and
   forces `sslmode=verify-full` with the pinned public Supabase CA. The CA is
   from the [Supabase CLI source](https://github.com/supabase/cli/blob/d6a376c82436c908efa142f4c17977f477c264b8/apps/cli-go/internal/gen/types/templates/prod-ca-2021.crt),
   expires in April 2031, and must be reviewed when Supabase rotates it. A local
   CLI test verified that a trusted test CA succeeds and a mismatched hostname
   fails; the hosted pooler connection remains unverified until this preview runs.
3. Add the **raw database password**, not URL-encoded, as a separate environment
   secret named `AYAHSPRING_TEST_DATABASE_PASSWORD`. The preview encodes it for
   the connection; never put it in chat, a variable, a file, or a commit.
4. After reviewing the workflow and setting approval, add the environment
   variable `AYAHSPRING_TEST_DRY_RUN_READY` with value `yes`. Do not place the URL
   or password in this variable. Missing secrets or an unexpected target refuse to start.

Tell the builder when the environment is configured; do not send its secret. A
subsequent commit whose message starts with `test: preview ayahspring test migrations`
triggers the preview (Git may append attribution trailers). Review the exact commit
and approve the job in Actions;
if it is not awaiting the expected approval, stop and check environment rules.
The run prints only recognized migration filenames, not raw provider output or
credentials. A failure is deliberately generic; do not paste a connection URL or
unredacted logs into chat. A successful preview is not permission to apply the
chain: compare all pending versions against the local tree, inspect the remote
history, and review Auth ownership and the recovery plan first. A separate,
reviewed apply procedure and approval will be necessary.

The workflow installs the pinned CLI before providing the secret, but the CLI
itself must receive the connection string. Treat the checked-out commit and its
dependencies as trusted code; environment approvals and branch restrictions are
important. Never expose the environment secret to untrusted pull-request code.
The test-project URL check is a guard, not proof of the server's identity or an
assurance that the selected database is empty; inspect the project independently.

#### Prepared initial apply — separate approval and environment

`.github/workflows/supabase-test-apply.yml` is an **actual database write**, not
another preview. It is not triggered by ordinary pushes or by the preview marker.
Its distinct environment `ayahspring-test-migration-apply` must be explicitly
created with required reviewers before any secret or readiness variable is added;
a named environment alone is not a protection rule. If approval is unavailable,
stop. Create environment secrets `AYAHSPRING_TEST_DATABASE_URL` and
`AYAHSPRING_TEST_DATABASE_PASSWORD` in that environment, privately in GitHub,
using the same session pooler details and raw password as the preview. Add the
variable `AYAHSPRING_TEST_APPLY_READY` = `yes` only after reviewing the code and
protection rules. Never send either secret in chat. Approval in this environment
means **apply the full migration chain to the existing test project**.

The one-time job accepts only the test-project target and the pinned reviewed
migration-file digest. It checks the database and actor, zero Auth users, zero
public relations/functions and empty migration history, runs a fresh dry-run
whose pending filenames must match the full local chain, and repeats the empty
check before applying. It verifies all version/name pairs afterward. The checks
and apply use separate sessions: they cannot exclude an external writer racing
the check. Before starting, keep other writers and Supabase automatic GitHub
deploy/branching off. The GitHub concurrency group only serializes jobs using the
same group, not other services. Never use this initial-only job on a populated
project. Review the exact commit before approving it.

#### The ten after the first 342 — approved 2026-11-17

**Status: applied on 2026-11-17** by the owner-approved GitHub run
`44131878224` (commit `9996437`). The job is spent: run again it would apply
nothing and only repeat the comparison.

**Two migrations were written after the ten** and each went to the hosted
project by a job reviewed for exactly that one file (below):
`20261281146000_merge_request_privacy.sql` and
`20261281147000_sponsorship_checkout.sql`, both on 2026-11-19. The job
above could apply neither: it applies exactly the ten it was reviewed for
and refuses a tree with more. The next migration needs a job of its own in
the same way. Two more went that way on 2026-11-24, in one job (the 355th
and 356th, below), and the 357th by a job of its own the same day. The
hosted project is at 358 since 2026-11-25. This tree has 368. The 358th,
`20261281151000_teaching_answer_told.sql`, went by a job of its own (below);
the owner asked for it on 2026-11-24 and approved the run on 2026-11-25.
Because the branch by then held more migrations, that job checked out the
commit it was reviewed at (`fbf6341`, which ends at that file) and applied
from that tree. The 359th to the 368th
(`20261281152000_refunds_policy_plan_given_back.sql`,
`20261281153000_discussion_boards.sql`,
`20261281154000_translate_button.sql`,
`20261281155000_child_login_from_twelve.sql`,
`20261281156000_board_reports_owner_told_export_says.sql`,
`20261281157000_board_agreement_first.sql`,
`20261281158000_board_words_kept_owner_told.sql`,
`20261281159000_owner_alert_email.sql`,
`20261281160000_privacy_notice_boards_draft.sql` and
`20261281161000_board_post_off_the_board_kept.sql`) have a job since
2026-11-26, when the owner asked for one: see "The 359th to the 368th" below.
**It ran on 2026-11-26** (run `45771990920`, approved by the owner, finished
11:38 UTC): the hosted project is at 368.

The 369th, `20261281162000_provider_events.sql` (what the email provider says
about a message after accepting it, section 7.7), was added on 2026-11-26
after that job was written, had a job of its own, and **was applied on
2026-11-27** (see "The 369th was applied" below).

The 370th, `20261281163000_duplicate_subjects_retired.sql`, was written on
2026-11-27 after the deployed home page listed Aqeedah twice and Islamic
history twice: two seed migrations had spelled two codes differently. It
retires the first seed's `aqidah` and `islamic-history` (what the Retire
button on `/admin/subjects` does; they can be reactivated there) and keeps
`aqeedah` and `history`, which have subdivisions. It moves and deletes
nothing, and leaves a duplicate alone if anything points at it. **Applied on 2026-11-27**: trigger commit `e0ed95b`, run `45965517473`,
job `apply-370`, approved by the owner, success at 08:33 UTC, on a project
that by then held the owner's account. Read back through the connector
afterwards: 370 entries ending at `20261281163000`; `aqidah` and
`islamic-history` retired, `aqeedah` and `history` active, all 37 rows
still there, 9 disciplines readable; and the deployed home page, fetched
from outside, lists 9 subjects with no name twice. The job is spent: never
run it again and never push its trigger words again.
Its job is `scripts/hosted-migration-370.mjs`, run by the workflow "Apply
Supabase test migration 370" on a commit that begins with that workflow's
trigger words, behind the same environment and approval. It is the first
job that does not refuse a project holding accounts, because the site is
deployed; instead its rehearsal on the hosted database must show the two
duplicates retired, the two that stay active and the number of subjects
unchanged, or nothing is applied.

The 371st, `20261281164000_review_decided_in_own_name.sql`, was written on
2026-11-27 and **was applied on 2026-11-28**: trigger commit `0da5804`, run
`46104196908`, job `apply-371`, approved by the owner, success at 07:13 UTC.
Read back through the read-only connector at 07:18: 371 entries ending at
`20261281164000`, both functions asking whose name, both triggers in place,
one account and no review assignment. The job is spent: never run it again
and never push its trigger words again. It closes six things measured on a database
built from the 370, signed in as an ordinary account through the API:

- `set_course_version_status()` and `re_pin_enrolment()` believed the actor
  they were handed. An account with no role moved a submitted version to
  approved by naming an administrator (whose id is on every assignment that
  administrator made); an author approved their own course the same way.
  Publishing was refused by the publication gate. Read from the two
  functions and not tried: a published version could have been retired,
  and anybody's enrolment moved to another published version of its course.
- Anybody holding the reviewer role could approve or return any submitted
  version with no assignment and no decision.
- The reviewer named on an assignment could point it at another course
  version (and so read it and play its lessons, or record an approval of a
  course they wrote), change its scope, who assigned it and when it is due,
  and reopen one that staff had cancelled or that they had declined.
- A decision could be recorded on an assignment only offered, declined or
  cancelled, and several on one assignment; such an approval counted towards
  publication.
- A reviewer who had declared a conflict about a course could still decide it.

It adds no table or column and changes no row. Its one-time job is
`scripts/hosted-migration-371.mjs`, run by the workflow "Apply Supabase test
migration 371" on a commit that begins with that workflow's trigger words,
behind the same environment and approval as the ten before it (the owner
asked for it on 2026-11-28: "Prepare 371"). Before it applies anything it
asks the hosted database, with a signed-in person's claims set, to move a
course version that does not exist in somebody else's name: that must NOT be
refused before the migration, must be refused inside the rehearsal and
again after the apply, and every assignment and decision must be exactly as
it was. Read through the read-only connector on 2026-11-27, before it ran:
the hosted project was at 370, its `set_course_version_status()` did not
check the caller and the guard trigger was absent, so the holes were there;
and it held one account, no course version, no enrolment, no reviewer, no
assignment, no decision and no re-pin, so there was nothing they could have
been used on. Suite:
`supabase/tests/review_own_name.test.mjs`.

The 372nd, `20261281165000_role_questions_about_oneself.sql`, was written on
2026-11-28 and **was applied the same day**: trigger commit `e621a58`, run
`46120599322`, job `apply-372`, approved by the owner, success at 07:32 UTC.
Read back through the read-only connector afterwards: 372 entries ending at
`20261281165000`, the five functions in place, the nine running with the
caller's rights, `anon` and `authenticated` without execute on
`account_has_role` and `account_is_privileged`, the teacher-page policy
using `teaches_in_public`, and one account, one role assignment and no
teacher page as before. The job is spent: never run it again and never push
its trigger words again. Until it was applied, anybody, signed
in or not, could ask the hosted database whether any account id belonged to
staff and which role it held: `has_role(uuid, text)` and
`is_privileged(uuid)` answered about any id to `anon` and `authenticated`, and
seven functions built on them (`can_appoint_teacher`,
`can_decide_guardian_consent`, `can_decide_sponsorship`,
`can_moderate_boards`, `can_work_incidents`, `may_change_control`,
`may_write_setting`) to anybody signed in. Nothing could be written that way.
The migration answers a caller about itself, which is all the application
asks, and refuses `anon` and `authenticated` about anybody else (42501);
functions that run with the owner's rights and the server's key ask as
before. It adds five functions, changes how nine run and one policy, and
changes no table, column or row. Each question about the caller costs about
twice what it did (measured in the test engine, not on a server).

Its one-time job is `scripts/hosted-migration-372.mjs`, run by the workflow
"Apply Supabase test migration 372" on a commit that begins with that
workflow's trigger words, behind the same environment and approval as the
eleven before it. It was started on 2026-11-28, after the 371st had run
and the owner wrote "done . continue as planned", and waited for the owner's
approval. It refuses unless the hosted history is exactly
the 371. Before it applies anything it asks the hosted
database, as `authenticated` and as `anon`, about an account id that belongs
to nobody: that must be answered before the migration, refused inside the
rehearsal and again after the apply, a signed-in caller must still be
answered about itself, and every role assignment and teacher page must be
exactly as it was. To ask, the job's connection has to become each of the
two roles (`set local role`); if the hosted `postgres` may not, the job says
so and applies nothing (read through the connector on 2026-11-28: it is a
member of both). Suite: `supabase/tests/role_questions.test.mjs`.

Read back afterwards through the read-only connector, separately from the job:

- the history records 352 entries, the last ten being 1360–1450 in order;
- there is still no Auth user and no learner;
- the hosted database and the tested database built from all 352 agree hash
  for hash on every function, table, view, sequence and column name in
  `public` (2,775), on every privilege `anon` and `authenticated` hold (1,453,
  down from 3,067) and on the defaults for the migrating role's next object
  (4, down from 24);
- `anon` can no longer execute `notify_user`; a signed-in person can execute
  `save_assessment_response` and cannot insert into `assessment_responses`;
  the old lesson-wide resume writer is closed to them.

That is the history and the privileges. It is not a request made through
PostgREST as a real signed-in person, and no application build that matches
these migrations is deployed.

The owner approved 1440 and 1450 for the test project. They cannot be applied
alone: the grants migration names functions that 1360 and 1380 create, and the
CLI applies files in order. Asked, the owner chose **all ten, in order**
(1360–1450), on a project that has no user and no row.

`.github/workflows/supabase-test-advance.yml` runs
`scripts/hosted-migration-advance.mjs` in the same protected environment as
the first apply, so the job and its secrets wait for the owner's approval. It
runs only for a commit whose message starts
`test: advance ayahspring test migrations`. Approval there means **apply these
ten to the test project**. Before applying, the job:

1. checks the local files are the 342 of the first day, byte for byte,
   followed by exactly the ten that were reviewed, byte for byte;
2. checks the hosted history is exactly those 342, and that there is still no
   Auth user and no learner;
3. **rehearses on the hosted database itself**: all ten inside one transaction,
   which is then rolled back. If any statement fails there, the job names the
   file and the database's error code and applies nothing;
4. reads, inside that transaction, every privilege `anon` and `authenticated`
   would hold in `public`, and the defaults for the next object, and compares
   them line by line with the database the suites run on (built in the job
   from `supabase/tests/harness.sql` and the 352 files). Any difference is
   listed by name and nothing is applied;
5. checks nothing of the rehearsal is left;
6. runs the CLI's own dry-run, which must name exactly the ten.

Then the CLI applies them, and the job reads the history (352, in order) and
repeats the comparison in step 4 on what is really there.

What made step 4 worth trusting: before this was written, the hosted database
at 342 and the tested database built to the same 342 were compared through the
read-only connector. They agree hash for hash on every function, table, view,
sequence and column name in `public` (2,761), on every privilege the two roles
hold (3,067) and on the defaults for new objects (24). So the harness's copy
of the platform's defaults is the platform's, as of that reading.

What the job cannot do:

- It cannot undo a migration the CLI has committed. The CLI commits file by
  file; a failure at the seventh leaves six applied. The job says how many are
  recorded. Run again it applies only from exactly 342, only reports at 352,
  and refuses anything between: continuing from a partial apply was not
  reviewed. Reconcile by hand.
- The rehearsal runs the ten in one transaction and the CLI runs them in ten.
  Something that only works one way would not be seen. None of the ten has a
  statement that ends or escapes a transaction; the job checks that too.
- Its checks and the CLI use separate sessions. Nothing stops another writer
  between them. Nothing else should be writing.
- It proves the history and the two roles' privileges. It proves nothing about
  Auth, PostgREST, the application, or `supabase_admin`'s own defaults, which
  still grant to the API roles for anything that role creates. No migration
  runs as that role.

**The 353rd, `20261281146000_merge_request_privacy.sql`.** Its own job, built
the same way: `scripts/hosted-migration-one-more.mjs`, run by the workflow
"Apply Supabase test migration 353" on a commit whose message starts
`test: apply ayahspring test migration 353`, behind the same environment and
the same approval. It starts only from exactly the 352 with the migration's
own change absent, rehearses the one migration on the hosted database and
rolls it back, compares the two roles' privileges with the tested database
built from all 353, and applies only if the CLI's dry-run names exactly that
one file. At 353 it only repeats the comparison. It does not switch
`platform.account_merge` on. The two earlier jobs are spent and unchanged.
**Done:** run `44505560049`, approved by the owner on 2026-11-19, succeeded;
the test project records 353. This job is now spent too.

**The 355th and the 356th** are in the tree and **not on the test project**:
`20261281148000_notification_facts.sql` (a notification kept as what it is
made of, so that it can be said in the reader's language) and
`20261281149000_policy_version_shown.sql` (agreeing to a policy names the
version that was read). The first adds one nullable column and one function,
and replaces seven functions with their earlier definitions plus the facts.
The second adds one function. Neither changes a row or turns a switch on.
Their job is `scripts/hosted-migration-356.mjs`, run by the workflow "Apply
Supabase test migrations 355 and 356" on a commit whose message starts
`test: apply ayahspring test migrations 355 and 356`, behind the same
environment and the same approval. It starts only from exactly the 354 with
neither migration's own change there, rehearses both on the hosted database
in one transaction and rolls it back, compares the two roles' privileges
with the tested database built from all 356, and applies only if the CLI's
dry-run names exactly those two files. The CLI applies each file in its own
transaction: if the second failed after the first was recorded, the job
would say the history records 355 and would not start again; that state
needs a person. At 356 it only repeats the comparison.
**Done:** run `45358527173`, approved by the owner on 2026-11-24, succeeded;
the test project records 356. Read through the connector afterwards, the
history ends with `notification_facts` and `policy_version_shown`. (The
job's log cannot be read from the workspace; every step's result can, and
the last step succeeds only when the history and the two roles' privileges
are as expected.) Not shown by it: Auth, a request through PostgREST, or the
application, which has not been deployed. This job is now spent too.

**The application and the 356th go in that order.** From this commit
`POST /api/policies` calls the two-argument `accept_policy()`. An
application deployed against a database without the 356th cannot record an
agreement: the button says it could not confirm, and nothing is written.
Apply the migration first.

**The 357th, `20261281150000_plan_refund_ends_plan.sql`** (a plan ends when
the order that paid for it has been refunded in full). It replaces one
function and adds nothing: no table, column, function or grant, and no row
changes. Its job is `scripts/hosted-migration-357.mjs`, run by the workflow
"Apply Supabase test migration 357" on a commit whose message starts
`test: apply ayahspring test migration 357`, behind the same environment and
the same approval. It starts only from exactly the 356, so it cannot run
before the job above has; it rehearses on the hosted database and rolls
back, compares the two roles' privileges with the tested database built from
all 357, and applies only if the CLI's dry-run names exactly that one file.
**Done:** run `45386711064`, approved by the owner on 2026-11-24, succeeded;
the test project records 357. Read through the connector afterwards, the
history ends with `plan_refund_ends_plan`. This job is now spent too.

**The application and the 357th go in that order too.** From this commit the
plan pages tell a buyer in the EU, the EEA or the UK that the plan ends when
all of the money has been returned. On a database without the 357th a
refunded plan runs to the end of its period, and that sentence is not true.
Plans are switched off; apply the migration before they are switched on.

**The 358th, `20261281151000_teaching_answer_told.sql`** (somebody who
applied to teach is written a message when the application is answered).
**Asked for by the owner on 2026-11-24.** It adds one word to the closed list of
notification kinds (two check constraints, two functions) and replaces
`decide_teaching_application()` and `my_teaching_application()` with their
earlier definitions plus the message and one field. No table, column,
function or grant is added and no row changes. Its job is
`scripts/hosted-migration-358.mjs`, run by the workflow "Apply Supabase test
migration 358" on a commit whose message starts
`test: apply ayahspring test migration 358`, behind the same environment and
the same approval. It starts only from exactly the 357, rehearses on the
hosted database and rolls back, compares the two roles' privileges with the
tested database built from all 358, and applies only if the CLI's dry-run
names exactly that one file.
**Done:** run `45465390298`, started from commit `f663fc8` on 2026-11-24,
approved by the owner on 2026-11-25, succeeded at 15:19 UTC; every step of
the job passed. Read through the connector afterwards, the test project's
history is 358 long and ends with `teaching_answer_told`
(`20261281151000`). The job's log cannot be fetched from the workspace, so
what it printed was not read; each step's result was. This job is now spent
too. Every later push to the branch started a run of the same workflow that
was skipped, cancelled or left pending; none of them is to be approved.

**The 359th to the 368th, in one job.** **Asked for by the owner on
2026-11-26** ("write a hosted job for the migrations"). The ten are: a new
version of the refunds policy (a plan can be given back, and then ends); the
two discussion boards; the translate button's allowance; a child's own
sign-in from twelve; the count of board reports for the owner and what the
export leaves out; agreeing before writing on a board; what a closed account
wrote kept without the account, and a message to the owner for a report; the
private register for the owner's email alert; version 3 of the privacy
notice **as a draft**; and a post that is off the board being off it for its
writer too. Every switch they add is off, `delivery.notifications` stays
off, and the privacy notice in force stays version 2. Its job is
`scripts/hosted-migration-368.mjs`, run by the workflow "Apply Supabase test
migrations 359 to 368" on a commit whose message starts
`test: apply ayahspring test migrations 359 to 368`, behind the same
environment and the same approval. It starts only from exactly the 358 with
no Auth user and no learner, rehearses all ten on the hosted database in one
transaction and rolls back, compares the two roles' privileges with the
tested database built from all 368, and applies only if the CLI's dry-run
names exactly those ten files. The CLI applies each file by itself: if it
stopped part of the way, a second run would not carry on, and the history
and schema would have to be compared by hand. The workflow checks out the
commit the job was reviewed at, so a migration added to the branch later
does not go with it. Read through the connector on 2026-11-26 before the job
was written: the test project records 358, ends at `20261281151000`, has no
Auth user and no learner, and its refunds policy in force is the version the
359th was written to follow.

**Run on 2026-11-26:** trigger commit `9c6b4e3`, run `45771990920`, job
`apply-359-to-368`, approved by the owner, success at 11:38:15 UTC. Read back
through the read-only connector a quarter of an hour later, separately from
the job: the history records 368 entries and ends at `20261281161000`; there
is no `provider_events` table (the 369th is not there); no Auth user and no
learner; `community.student_board`, `community.teacher_board`,
`delivery.notifications`, `family.child_login` and `platform.email_auth` are
all off; the privacy notice in force is version 2 with version 3 a draft; the
refunds policy in force is version 3. The job is spent: never run it again,
and never push its trigger prefix again.

**The 369th was applied on 2026-11-27.** The owner asked for it; trigger
commit `03b0f0d`, run `45955982524`, job `apply-369`, approved by the owner,
success at 07:07 UTC. Read back through the connector afterwards, separately
from the job: 369 entries, ending at `20261281162000`; `provider_events`
exists, holds nothing, and `anon` cannot read it; still no Auth user. The
job is spent: never run it again and never push its trigger words again.
What it was: the 369th is
`20261281162000_provider_events.sql`: somewhere to write down what a mail
provider says happened to a message after it was handed over. One table
(`provider_events`), a few columns on `outbound_messages`, and two functions,
of which the one that writes may be called by the server's own role only. It
changes no existing row and turns no switch on. Its job is
`scripts/hosted-migration-369.mjs`, run by the workflow "Apply Supabase test
migration 369" on a commit whose message starts with that workflow's own
trigger words (read them in `.github/workflows/supabase-test-369.yml`; they
are not repeated here so that nobody pastes them by accident), behind the
same environment and approval. It starts only from exactly the 368 with no
Auth user and no learner, so **it has to run before anybody signs up**, which
meant before the deployed site was given to anyone; it did.

**The 358th went first, so the order below can no longer be kept on the
test project.** No application has been deployed there, so nothing is
running against it that knows only eight kinds. What it means now: **do not
deploy an application built before commit `fbf6341` to this project.** One
built from that commit or later is right for it.

**The application goes before the 358th, not after.** This is the other way
round from the 356th and 357th. An application built before this commit
knows eight kinds of notification. Against a database that has the 358th it
is handed nine: `/notifications` then says the switches could not be read,
and an answer to an application is shown as a message with no name, in its
stored English. An application built from this commit works against either
database: without the 358th it lists eight switches and `/teach/apply` says,
truthfully, that no message is sent when the answer comes.

**The 359th and 360th. Not applied, not asked for, and no job written.**
`20261281152000_refunds_policy_plan_given_back.sql` publishes version 3 of
the refunds policy (one paragraph: a plan bought in the EU, Iceland,
Liechtenstein, Norway or the UK can be given back within fourteen days). It
retires version 2, so on a project with accounts, every account that must
agree to that policy is asked again at its next opening.
`20261281153000_discussion_boards.sql` adds the two discussion boards: two
switches (`community.student_board`, `community.teacher_board`, both off),
four tables with row security on and no policy or grant, the board
functions, and a trigger on `user_profiles` that takes a closed account's
words off the boards. It changes no existing function and no existing row.
The application can go before or after it: with the switches off no page
asks the database for a board except `/discuss` itself, which says the
discussion could not be read on a database that does not have the functions.
`/admin/boards` needs the migration.

**The 354th, `20261281147000_sponsorship_checkout.sql`** (a sponsor pays a
pledge through checkout). Its
job is `scripts/hosted-migration-354.mjs`, run by the workflow "Apply
Supabase test migration 354" on a commit whose message starts
`test: apply ayahspring test migration 354`, behind the same environment and
the same approval. It starts only from exactly the 353 with the migration's
own column absent, rehearses on the hosted database and rolls back, compares
the two roles' privileges with the tested database built from all 354, and
applies only if the CLI's dry-run names exactly that one file. Both switches
the migration serves ship off, and the job turns neither on.
**Done:** run `44582224581`, approved by the owner on 2026-11-19, succeeded;
the test project records 354. (A first run was cancelled before asking for
approval, because the earlier migration workflows share a concurrency group
and every push starts all of them; this job has a group of its own.) This
job is now spent too.
- The application that matches 1360–1450 has **not** been deployed. Any older
  build pointed at this project will be refused by the database when it saves
  a resume position or writes an answer row directly. That is the intended
  order for a project nobody uses and the wrong order for one somebody does;
  `resume-rollout.md` is still the plan for the second kind.

A local PostgreSQL 17.11 test with the test-only Auth harness exercised the
actual orchestration, CLI dry run, application and matching history for the full
chain. It does not reproduce hosted Auth, RLS, privileges, concurrent writers,
network interruption or every possible failure. If an apply fails, times out,
is cancelled, or its result is uncertain, some earlier migrations may already
be committed. **Do not retry automatically or reset the database.** Stop and
inspect remote migration history and schema before a reviewed recovery. Success
is not proof of real Auth behaviour, application safety, or deployment readiness.
A successful initial apply is not a general ongoing migration procedure.

**Do not use the former raw `psql` file loop.** It did not register migration
history, could stop partway, and could leave a schema that a later CLI push would
try to apply again. Do not paste individual failed files into the SQL editor and
continue: that also risks making schema and migration history disagree. If a
migration fails or the result is uncertain, stop and inspect both the schema and
history before choosing a recovery procedure; do not blindly retry or mark a
version applied.

Some migrations attach triggers to `auth.users`, a Supabase-owned table. Trigger
creation was simulated locally, but the hosted Auth API, trigger ownership and
permissions have not been verified for the complete chain. An ownership error is
a blocker to investigate, not a reason to assume the SQL editor has sufficient
privileges or to bypass history.

**Existing installations:** the subscription safety migration preserves the current
`commerce.subscriptions` value. If it is already on, review existing customer
commitments and switch it off through the admin controls; the new CODE gate only
prevents runtime re-enabling. The local policy includes mandate-limited 168-hour access grace and restricted
consent/reference storage. Local-only migration
`20261281192000_subscription_renewal_attempt_store.sql` adds a restricted durable
attempt ledger with guarded claims, reads and non-success outcome writes;
`20261281193000_subscription_renewal_settlement.sql` adds a service-role-only
atomic writer that validates the persisted success identity and pinned amount,
then records the paid renewal order and capture while advancing subscription
period/access. `20261281194000_subscription_renewal_worker.sql` adds restricted
keyset cycle loading and grace-expiry RPCs. The TypeScript attempt-store
validates those replies, and `web/src/lib/subscription-renewal-worker.ts` runs a
bounded one-page batch through injected loader/store/recurring-registry seams.
The batch defaults new collection off, preserves reconciliation of an existing
open attempt, and isolates sanitized per-cycle failures. Fake-provider tests
cover the separate recurring adapter registry and batch path. There is still no
production caller, scheduler, registered recurring provider or provider-side
mandate enrollment/revocation/callback integration. Tests contact no provider
and make no live charge; the synthetic settlement order exists only in the
local database test harness. This is
separate from the locally implemented, purpose-specific renewal-phone-prompt
consent UI.
Switching off checkout does not by itself cancel subscriptions or resolve
existing commitments; no migration in this D4 work is approved for the hosted
project.

---


The 373rd, `20261281166000_course_address_in_its_own_letters.sql`, was written
on 2026-11-29. It replaces one check, on `courses.slug`, so that a course's
address can be written in the letters of its title (the owner's decision of
that day), and changes no row, function, policy or privilege; every address
the old check took, the new one takes. Until it was applied the hosted
database refused an address in other letters, and the application then made
the course at an address nobody chose (`course-3f9a2c1b0d`).

**Applied to the hosted project on 2026-11-29**: trigger commit `5701f09`, run
`46244176985`, job `apply-373`, approved by the owner, success at 10:25 UTC
(77 seconds; every step of the job succeeded). The job's log could not be
fetched from the workspace that wrote it (the download ends in EOF), so its
own lines have been read by nobody there; what is known is the job's result
and the read-back. Read back through the read-only connector afterwards, one
SELECT, separately from the job: 373 entries, 373 distinct, ending at
`20261281166000`; `courses_slug_check` is the new check, with the refused
characters exactly as the migration lists them, and the only check on that
column; the checks on `instructor_public_profiles.slug`,
`learning_paths.slug` and `policy_documents.slug` still hold the Latin
pattern, and `live_sessions.room_slug` its own; no course. The workflow is
marked SPENT: never run it again, never push its trigger words again.

Its one-time job is `scripts/hosted-migration-373.mjs`, run by the workflow
"Apply Supabase test migration 373" on a commit that begins with that
workflow's trigger words, behind the same environment and approval as the
twelve before it. The owner asked for it on 2026-11-29 ("write the job .and
continue"). Read through the read-only connector before it was written to
the end, one SELECT: PostgreSQL 17.11; 372 entries ending at
`20261281165000`; the check on `courses.slug` exactly as the first migration
wrote it and the only check on that column; the Latin pattern in three other
checks; no course.

It refuses unless the hosted history is exactly the 372 and the check is the
old one. It does not only read the check's text: it takes the check's own
expression from the catalogue and asks it about thirty-eight addresses (four
plain, nine in other letters, twenty-five that must never be an address: an
empty one, hyphens out of place, a capital, a space, and characters that
cannot be seen). Nothing is inserted to ask. Then it runs the migration on
the hosted database inside one transaction and rolls it back, and requires
of what it left: the new check, answering "taken" to the plain addresses and
to the ones in other letters and "refused" to all twenty-five; still one
check on the column; the three other checks unchanged; the same number of
courses with the same mark over every id, address and title; and `anon` and
`authenticated` holding exactly what the tested database gives them. Only
then the CLI's own dry run must name that one file and no other, and it
applies. Afterwards it reads all of that again from the applied database.
`courses` is locked for a second or two, twice.

What it does not prove: Auth, PostgREST or the application. It makes no
course, so no course has been made at such an address on the hosted project
by anybody (still true after the apply: the table is empty). Taking it back by hand (the old check restored, the history
entry removed) is possible only while no course has an address in other
letters; after the first one the old check would refuse to be added.

The 374th, `20261281167000_review_by_a_verified_reviewer.sql`, and the 375th,
`20261281168000_suspension_sets_approvals_aside.sql`, were written on
2026-11-29 and **applied to the hosted project the same day** by their one
job (below): owner-approved run `46268574747`, every step a success. Read
back through the read-only connector afterwards, one SELECT, separately from
the job: 375 entries, 375 distinct, ending at `20261281168000`; the twelve
functions, the sixteen triggers on the four tables and the new table with
its columns, constraints, indexes and policy, all 44 lines exactly those of
the tested database; `anon` cannot read the table or ask for the list,
`authenticated` can read (through the policy) and cannot write, and nobody
signed in can ask the rule directly; no reviewer, review, decision or course
version, and no approval recorded as set aside. The workflow is marked SPENT:
never run it again, never push its trigger words again. Before that run, the
hosted database did what the 373 do: a
governance administrator can give a review to somebody the register holds as
an applicant (the page offers only verified reviewers; the route behind it and
the table take any profile id), and on a course version that names no subject
that person's approval is the one approval publication asks for. The
374th refuses an assignment to anybody the register does not hold as
`active`, and a decision by a reviewer who is no longer `active`. It replaces
two trigger functions and changes no table, row, policy or grant. Suite:
`supabase/tests/review_verified_reviewer.test.mjs`.

The 375th is the owner's answer (2026-11-29) to what the 374th left open: a
suspended reviewer loses access to the courses assigned to them, and what they
approved needs a fresh review. At the moment a reviewer's status becomes
`suspended` the database cancels the reviews they have open, records each
approval they gave in `review_approvals_set_aside` (one row for each; the
decision itself is never altered, and reinstating the reviewer removes no
row), and reopens each requirement that no longer has enough standing
approvals. The publication gate and the requirement recount count only
approvals that stand. The review records and the unpublished material of a
version are closed to an assigned reviewer who is not `active`. Staff are
given `versions_awaiting_re_review()`; the author of a version can read that
an approval of it was set aside. Suites:
`supabase/tests/suspension_sets_aside.test.mjs` and, on real PostgreSQL, the
six races in `supabase/tests/review_suspension_lock_protocol.postgres.mjs`.

What it leaves as it is, each of them a decision the owner can reverse: a
course already published stays published, and is listed for staff as waiting
for a fresh review; a fresh review that returns or rejects a published course
is recorded and shown to staff, and does not take the course down by itself;
making a reviewer `inactive` (no longer reviewing) sets nothing aside; the
`reviewer` role is not taken away, so somebody suspended can still do what
that role alone allows (grading by hand, for one); and it does not look back
at anybody suspended before it was applied.

Their one-time job is `scripts/hosted-migration-375.mjs`, run by the workflow
"Apply Supabase test migrations 374 and 375" on a commit that begins with
that workflow's trigger words, behind the same environment and approval as
the thirteen before it. Read through the read-only connector before it was
finished, one SELECT, nothing written: PostgreSQL 17.11; 373 entries ending
at `20261281166000`; the seven functions the two migrations replace, and the
thirteen triggers on the four tables they touch, line for line those of the
database the suites run on (each function by whether it runs with its owner's
rights, its settings and a digest of its body); none of the five functions,
three triggers or the table they add; no reviewer, review, decision or course
version.

It refuses unless the hosted history is exactly the 373 and those lines are
what the tested database holds after the same 373
(`scripts/hosted-migration-375.facts.json`, which the test rebuilds from the
migrations). It refuses if anybody already suspended holds an approval or an
open review: not looking back was decided for a project where nobody did, and
the job checks that instead of trusting it. Then it runs both migrations on
the hosted database inside one transaction and rolls it back, and requires of
what they left: the twelve functions, the triggers and the new table with its
columns, constraints, indexes and one policy, line for line those of the
tested database after all 375; every reviewer, review, decision, requirement
and course version as it was (counts and a mark over each id and state); no
approval recorded as set aside; and `anon` and `authenticated` holding exactly
what the tested database gives them. Only then the CLI's own dry run must name
those two files and no other, and it applies. Afterwards it reads all of that
again from the applied database. Writes to `reviewer_profiles` and
`content_review_decisions` wait for a second or two, twice.

What it does not prove: how the rules behave on the hosted engine, on Auth,
on PostgREST or in the application. It suspends nobody and gives no review;
that the same functions are in place is what it shows.

The 376th, `20261281169000_compare_what_was_read_under_the_lock.sql`, was
written on 2026-11-29 on the owner's "do the migration". **It is on the
hosted project**: run `46298259163` applied it the same day (trigger commit
`ffbe6c6`, the tree pinned at `986929b`, approved by the owner). That job is
spent: never run it again, and never push its trigger words again. Before
it, the hosted database did what the 375 do: staff who decided a learner's
review, or wrote down an order for seats, were answered on what was in the
database at that moment, whatever the page they pressed showed. The
application narrowed that by looking first; the look and the write were two
statements, and a learner's change or a second press could arrive between
them.

The migration closes that in the database. Two functions take one more
argument, which may be left out: `moderate_course_review(..., p_read)` the
review's `updated_at` as staff read it, and
`record_institution_seat_order(..., p_seen)` how many orders the page showed
for the institution. Each takes a lock first (`for no key update`, on the
review's row or the institution's), so two callers wait for one another, and
then compares: a different clock is refused as `course_review:edited` while
the review still waits and `course_review:decided` once it does not; a
different count as `institution:orders_changed`. All three carry SQLSTATE
55000, to which the request server answers HTTP 500 (PostgREST 16.6 answers
500 to the whole class, as it does to P0002); the application reads the code
and the words, never the status, and answers the browser 409. A changed
argument list is a new function to PostgreSQL, so the migration drops the two
as they were and makes two in their place, and grants them again by name. It
changes no table, index, policy or trigger and writes no row. Suites:
`supabase/tests/course_reviews.test.mjs` and `institution_seats.test.mjs`
(one engine, one connection, so they show the comparison and not the
waiting), and on real PostgreSQL the nine races in
`supabase/tests/stale_read_lock_protocol.postgres.mjs`. Neither is enough
alone: nine deliberate changes to the migration were each seen by one of the
two, and five of them by only one.

**The migration first, then this application.** While the job waited, the
application that sent the new argument was told by the request server, before
anything ran, when the database had no function that took it (`PGRST202`),
and then looked first and wrote as before, so either could be deployed
first. With the migration on the hosted project that older half was removed
(`decideAfterLooking()` in `web/src/lib/reviews.ts`, and the same in
`recordSeats` of `web/src/app/api/institution/route.ts`): there is now one
way to decide a review or record an order, and it says what was read. On a
database without the migration that one request is refused (a decision as
`refused`, an order as `unconfirmed`), nothing is written, and nothing is
tried a second way; so any other database this application is pointed at
needs all 376 first. An application that does not send the argument is
still answered by the new functions as it was by the old ones, because the
argument has a default.

What it does not do: it does not make the comparison compulsory (a caller
that leaves the argument out is answered as before, apart from the lock); it
does not stop an order being recorded twice on purpose, from a page read
again in between; and it does not notice a change that leaves `updated_at`
as it was, which would take two changes beginning in the same microsecond.

Its one-time job was `scripts/hosted-migration-376.mjs`, run by the workflow
"Apply Supabase test migration 376" on a commit that began with that
workflow's trigger words, behind the same environment and approval as the
fourteen before it. Read through the read-only connector before it was
finished, one SELECT, nothing written (2026-11-29): PostgreSQL 17.11; 375
entries, 375 distinct, ending at `20261281168000`; the two functions the
migration replaces line for line those of the database the suites run on
(whether each runs with its owner's rights, its settings, what it returns,
its arguments with their defaults, and a digest of its body), no other
function of either name, neither of the two it makes, and the two triggers on
the three tables; no learner's review, no seat order, and one institution,
the `default` one the migrations make.

It refused unless the hosted history was exactly the 375 and those eight lines
are what the tested database holds after the same 375
(`scripts/hosted-migration-376.facts.json`, which the test rebuilds from the
migrations). Then it runs the migration on the hosted database inside one
transaction and rolls it back, and requires of what it left: the eight lines
of the tested database after all 376 (the two old argument lists gone, the
two new ones there with their defaults and bodies, one function of each name,
the triggers as they were); every learner's review, institution and seat
order as it was (counts, and a mark over each id with what the two functions
compare or change); and `anon` and `authenticated` holding exactly what the
tested database gives them. Only then the CLI's own dry run must name that
one file and no other, and it applies. Afterwards it reads all of that again
from the applied database. The migration takes no lock on any table: a
decision or an order that arrives meanwhile is answered by the function as it
was or as it is. The request server reads the new argument lists a moment
after the migration commits (the hosted project has the two event triggers
that tell it to, `pgrst_ddl_watch` and `pgrst_drop_watch`, both enabled).

Read again through the read-only connector after the run, one SELECT, nothing
written (2026-11-29): 376 entries, 376 distinct, ending at `20261281169000`;
the eight lines exactly those of the facts file's `after`, digests included
(the two old argument lists absent, the two new ones there, one function of
each name, the two triggers as they were); on both functions `anon` cannot
execute, `authenticated` can, and nothing is granted to `public`; no
learner's review, no seat order, and the one `default` institution, as
before.

The 377th, `20261281170000_a_rating_counts_while_its_words_wait.sql`, was
written on 2026-11-29 on the owner's "Go with your recommendation for item 7"
(`docs/remaining.md`, the last list, item 7). **It is on the hosted
project**: run `46318269443` applied it the same day (trigger commit
`5e25e97`, the tree pinned at `0f86fe9`, approved by the owner). That job is
spent: never run it again, and never push its trigger words again. Before
it, the hosted database did what the 376 do: a learner's rating sent with
words was in neither the average nor the count of a course until staff had
published the words.

What it does: `course_review_summary()` counts a review that is `visible` or
`pending`, where it counted only `visible`. A rating counts from the moment
it is given; the words beside it still wait for staff and are shown to nobody
but their writer and staff until then, by the same policy as before. A
withdrawn review counts for nothing, as before. The function is replaced
where it stands (the same argument, the same answer, the same owner and the
same callers), and three descriptions are written again (of the function, of
the table and of the column that holds the state). It changes no table,
column, index, policy, trigger or grant, and writes no row.

What follows from it and was not changed: withdrawing is still the whole
review, so a review that waits and is withdrawn takes its rating out of
numbers it was already in; a learner whose review was withdrawn may write
again, and the new rating counts at once; publishing a review that waits no
longer moves any number; and the count on a course page can be larger than
the number of reviews a visitor can read there, as it already could for
ratings with no words.

**The switch, and the order.** The application asks the function the same
question before and after. What changed with it is two sentences: a learner
whose words wait is told "Your rating is counted", and staff are told above
the queue that the rating of a review waiting there is counted already. Both
are true only of a database that has the migration. Read through the
read-only connector while this was written, SELECTs only, nothing written
(2026-11-29): `learning.reviews` is `false` on the hosted project and it
holds no learner's review, so nobody can be shown either sentence about a
review of their own; the switch was not to be put on before the job had run,
and it was not. Any other database this application is pointed at needs all
377.

Its one-time job was `scripts/hosted-migration-377.mjs`, run by the workflow
"Apply Supabase test migration 377" on a commit that began with that
workflow's trigger words, behind the same environment and approval as the
fifteen before it. Read through the read-only connector before it was
finished (2026-11-29): PostgreSQL 17.11; 376 entries ending at
`20261281169000`; one function named `course_review_summary`; and the eight
lines the job compares exactly those of the database the suites run on after
the same 376 (`scripts/hosted-migration-377.facts.json`, `before`), digests
included: the function (whether it runs with its owner's rights, its
settings, what it returns, its argument and a digest of its body), the one
function of that name, the three descriptions, the one policy on
`course_reviews` with a digest of its condition, row security on and not
forced, and the one trigger. The query that adds up what the function counts
was run there as well: no review, none waiting, none withdrawn, none counted.

It refused unless the hosted history was exactly the 376, those eight lines
were as expected, and the function there counted exactly the reviews that are
visible. Then it runs the migration on the hosted database inside one
transaction and rolls it back, and requires of what it left: the eight lines
of the tested database after all 377 (the new body and the three new
descriptions; the policy, row security and the trigger as they were); every
learner's review as it was (counts, and a mark over each id with its state,
its rating and its clock); the function, asked there over the reviews that
are there, counting exactly those that are not withdrawn; and `anon` and
`authenticated` holding exactly what the tested database gives them. Only
then the CLI's own dry run must name that one file and no other, and it
applies. Afterwards it reads all of that again from the applied database and
says how many ratings whose words wait began to be counted. The migration
takes no lock on any table: a visitor who asks for a course's ratings
meanwhile is answered by the function as it was or as it is.

What the job does not prove: what the request server answers, or what a
course page shows. No review is written and no page is read. That a visitor
asking the real request server is given a count with the waiting rating in
it, and cannot read the words, is asked in the contract walk
(`scripts/postgrest-contract.mjs`), on another engine. The plan was also run
once by hand against a real PostgreSQL (19.0, with the real driver and a
stand-in for the CLI) holding three reviews, one of each state: it counted
one before, two in rehearsal and two after, and a second run applied
nothing.

Read again through the read-only connector after the run, two SELECTs,
nothing written (2026-11-29): 377 entries, 377 distinct, ending at
`20261281170000`; the eight lines exactly those of the facts file's `after`,
digests included (the new body and the three new descriptions; one function
of the name; the policy, row security and the trigger as they were); `anon`
and `authenticated` can execute the function, and nothing is granted to
`public`; no learner's review, none waiting, none withdrawn, none counted;
`learning.reviews` still `false`. So no rating began to be counted by the
run: there was none. **Not seen on the hosted project:** the function
answering for a course with a waiting review, because no review exists
there; and what the hosted request server answers a visitor who asks.

What it does not prove: how the two functions behave on the hosted engine, on
PostgREST or in the application. It decides no review and records no order;
that the same functions are in place is what it shows. The contract walk
(`scripts/postgrest-contract.mjs`, in CI) is what puts the two routes in
front of a real request server: a review changed since it was read, one
decided twice, and an order pressed twice, each refused by the database
itself with its SQLSTATE. That is PostgREST 16.6 on a database thrown away
afterwards, not the hosted project's own request server: nothing has called
either function there.

The 374th by itself does not look back either. Whether an approval by
somebody unverified was ever recorded is a
question for the data, and this asks it (one SELECT, nothing written; the
suite runs these same lines against a decision made that way):

```sql
-- decisions by somebody the register did not hold as verified at the time
select d.id as decision, d.decided_at, d.decision as said, d.review_scope,
       d.course_version_id, cv.version_status,
       rp.id as reviewer_profile, rp.reviewer_status, rp.verified_at
  from public.content_review_decisions d
  join public.content_review_assignments a on a.id = d.review_assignment_id
  join public.reviewer_profiles rp on rp.id = a.reviewer_profile_id
  join public.course_versions cv on cv.id = d.course_version_id
 where rp.verified_at is null or rp.verified_at > d.decided_at
 order by d.decided_at;
```

It finds a decision by somebody never verified, or verified only afterwards.
It cannot find one by a reviewer who was suspended at the time and has been
reinstated since: the register keeps the day somebody was verified and not
the days they were suspended (`governance_audit_events` has those, under
`reviewer.status_set`). Read on the hosted project through the read-only
connector on 2026-11-29: no row, and nothing it could be about (no reviewer
profile, no assignment, no decision, no course version). The hole was not
used there.

## 2. Check that it landed

Paste [`docs/deploy/verify.sql`](./verify.sql) into the **SQL editor** and run it.
One statement, twelve rows, nothing written.

On a brand-new project it reads:

| fact | value | what it means |
|---|---|---|
| `tables` | ~153 | the schema is here at all |
| `policies` | ~280 | row level security rules; the count alone does not prove correct access |
| `signup trigger` | `present` | creates a profile when somebody signs up; without it a new account cannot be given a role |
| `roles` | 10 | the role vocabulary the writers will accept |
| `people` | 0 | accounts that have a profile |
| `staff` | **0** | nobody can administer this deployment yet — **this is the number to watch** |
| `settings` | 102 | every flag and threshold, whether or not anybody changed one |
| `features on` | 2 | true boolean settings, not a list of launched features; inspect their names |
| `subject areas` | 11 | the top-level shelves a course can be filed under |
| `courses` | 0 | a course is written by a teacher, not by the platform |
| `published versions` | 0 | nothing a visitor can study yet |
| `audit events` | ~10 | the governance record; only what the seed itself wrote |

These counts can change as migrations land. In the initial hosted test project,
`staff = 0` and `published versions = 0` mean no owner or published course exists
yet. The two true booleans are `family.guardian_verification` and
`platform.withdrawal_right`; do not switch off safeguards to force a zero count.
The aggregate alone cannot establish readiness: review the individual settings
and their preconditions. If `signup trigger` says `MISSING`, investigate before
proceeding — a signed-up account would have no profile. Trigger presence does
not prove that an actual Auth request succeeds.

The hosted test project's read-only check also found 282 policies and no public
base tables with RLS disabled. This is an inventory, not an authorization test.
A separate read-only SQL transaction under the `anon` role saw zero of the 102
seeded settings and 37 subject areas. Under `authenticated` with no `auth.uid()`,
settings were also hidden. Both roles saw zero profiles and guardian links;
the no-UID role saw zero support cases, support messages and assignment
submissions. The project had zero Auth users, and those private tables had no
test records, so the zero counts do not prove isolation between real users. These
were database role checks, not requests through PostgREST or real JWTs.
Auth, database and REST health checks were healthy. Auth currently has email
signup and confirmation enabled, no custom SMTP, Google sign-in disabled, and
its site URL set to localhost with no additional redirect URLs. A provider-hosted
app URL and appropriately configured redirects are needed before real callback
testing; Google and email delivery need separate setup. Do not disable email
confirmation merely to make testing appear to work.

`supabase/tests/deploy_runbook.test.mjs` executes this file, so it cannot quietly
stop matching the schema it describes.

---

## 3. The first owner

There is deliberately no "first user becomes admin" rule — that is how a stranger
ends up owning a platform. So the first privileged role is granted by hand, once,
in the SQL editor, and every role after it is granted from `/admin/roles` by
somebody who already has one.

**3.1 Sign up in the app.** Once the web app is running (step 4) — or immediately,
in the dashboard under **Authentication → Users → Add user** — create your own
account with the address you will actually use. Confirm it if the email
confirmation is on.

**3.2 Grant yourself the owner role.** SQL editor, one block:

```sql
-- Applies only to the statement below: a session setting, not a stored value.
set app.bootstrap_privileged_roles = 'on';

insert into public.user_role_assignments (user_id, role_id)
select u.id, r.id
  from auth.users u
  join public.roles r on r.code = 'platform_admin'
 where u.email = 'you@example.com'
   and not exists (
     select 1 from public.user_role_assignments a
      where a.user_id = u.id and a.role_id = r.id and a.revoked_at is null
   );
```

Replace `you@example.com`. Read the result: `INSERT 0 1` means it worked.
`INSERT 0 0` means the address matched no user, or you already did this.

Run `verify.sql` again: `staff` should now be 1.

Why the `set` line exists: the trigger behind that table refuses to grant a
powerful role with no assigner, because a role that can appoint itself is not a
role. The setting is the one door that is open exactly once, is never written to
the database, and has to be typed on purpose — the check is in
`supabase/tests/deploy_runbook.test.mjs`, including the refusal when the line is
missing.

**3.3 Identify the refund-approving owner (one-time setup).** A platform-admin
role does not by itself identify the owner. Until this step is done, no account
can approve refunds. After granting your own role above, run this in the trusted
SQL editor, replacing the address with your own account:

```sql
select public.bootstrap_refund_approval_owner(u.id)
  from auth.users u
 where u.email = 'you@example.com';
```

Check that exactly one row was returned. Zero rows means the account was not
found. The function refuses an account that is not an active platform admin and
refuses a second setup; it records the bootstrap in the audit log. Application
accounts cannot run it or change the binding. If account recovery or transfer of
ownership is needed, there is no visual handover yet: stop refund approvals and
plan a separately audited trusted-database recovery. Never delete or replace this
binding casually. A request opened by the owner cannot be approved by that same
owner, so it needs a separate real-world resolution, not a bypass.

This applies to new decisions after the migration. Review any previously approved
pending refunds before taking any provider action: they may have been approved by
finance under the old rule. The migration does not retroactively undo transfers or
re-decide old requests. Provider submission and callbacks are not established by
this setting.

**Safeguarding owner setup (one time, trusted database operator).** This is a
separate binding from refund approval: a platform-admin role alone does not name
the safeguarding lead. After the owner's account and role exist, use the trusted
SQL editor, replacing the address with the identified owner's sign-in address:

```sql
select public.bootstrap_safeguarding_owner(u.id)
  from auth.users u
 where u.email = 'you@example.com';
```

Confirm exactly one row returned; zero means the account was not found. The
function refuses a non-admin and a second setup. Application accounts cannot
appoint or change the owner. Account recovery and ownership transfer need a
separately audited trusted-database process; there is no visual transfer yet.
The configured owner can open and acknowledge concerns on `/admin/coursework`.
The queue draws from recorded coursework concerns, including older records and
all ages so an erased or changed learner record cannot hide a child's concern.
An acknowledgement is not a resolution; no email or delivery confirmation exists.
This queue does not fix coursework file-access rules or malware scanning. Keep
assignments and cohorts off until those safeguards are implemented and verified.

**3.4 Guardian verification is already on. Nothing to press.**
`family.guardian_verification` ships `true` since `20261281019000_guardian_verification_on.sql`,
because the owner decided on 2026-11-01 that every child is enrolled behind a verified
guardian, in every country, knowingly ahead of the legal review. It is the one flag
whose *on* state is the stricter one: while it is off, a child profile can be enrolled
with nothing but an adult's word; while it is on, a child enrolment requires a session
acting as a **verified** guardian with learning authority for that exact child, and a
family member reaches a child's progress, grades, enrolments and certificates only
through a current consent.

It stays `admin_setup`-gated, so if the legal review says something different it is
one press on `/admin/flags` to switch off.

Three things are true the moment it is on, and none of them is a bug:

* **Every verification approved before 2026-11-01 has lapsed**, because those were
  approved before the machinery recorded a lifetime. Any child already enrolled keeps
  their access — the gate is on *new* enrolments and on the guardian's reach into the
  record — but the guardian will be asked to re-verify.
* **A children's policy version is in force, and it is version 3.** Every consent
  records `consented_policy_version_id`, so a parent's agreement names the words they
  were shown. Version 1 (2026-10-28) said the verification switch was off; version 2
  (2026-11-02) stated the rule and stopped promising a handover nobody could perform;
  version 3, the same day, states the handover that now exists at `/handover`. Older
  consents name the version in force when they were decided, which is the truth about
  what was in force, and the console shows the difference rather than papering over it.
* **The test suite runs the gate in the configuration it ships in only in the suites
  that own it.** Most database suites predate the switch and build households with no
  verification, so they run with the gate off and the debt is written down in
  `supabase/tests/run.mjs`. The target is every fixture carrying a verification, after
  which that list disappears; `flags`, `family`, `guardians` and `learner switcher` run
  with it on today.

**The reviewer's checklist** is `docs/safeguarding/guardian-verification-checklist.md`,
and the same nine steps are rendered on `/admin/guardians` (`REVIEWER_CHECKLIST` in
`web/src/lib/guardian-consent.ts`). A test holds the two together. Read it before
the first decision, not after the first mistake.

**3.3a Live classes: the room host is the one thing not built here.**
`delivery.live_room_base` ships **empty**, and an empty value is not a bug — it is the
platform refusing rather than pretending. With it empty, `join_live_session()` checks the
entitlement and the clock, then answers
`reason: 'no_room_host'` — *"live rooms are not connected yet; the class is scheduled and
will not open a room."* Nothing records attendance, and no learner is handed a URL that
does not carry a class.

Everything around the room is built and tested: scheduling with the zone a teacher typed
beside the UTC instant, the join window, per-person entitlement, arrival and departure,
the teacher's roll, cancelling with a reason every learner is told, and attaching the
address of a recording the teacher made elsewhere. The video is the part the platform
does not own.

**What to do when a host exists.** Set the base URL on `/admin/settings` (or
`platform_settings.value_text`) to the origin the room server answers on, for example
`https://rooms.ayahspring.com`. A room is that base plus `/room/<room_slug>`, where the
slug comes from the session row, so the host must serve that path and must know the same
room names. Nothing else needs changing or redeploying.

**What has not been verified, and must not be claimed.** No room server has ever been
configured in this repository's environment, so not one minute of audio or video has been
carried by it. There is no integration with the host's own API: attendance is *arrival
through this platform*, not the host telling us who was present, so a learner who gets
the URL some other way and attends is not counted. And a room server is a server to
patch, monitor and pay for — the honest description of this feature today is "scheduled
classes with a door, and no room behind the door".

**The choice that is still open** is which host: a self-hosted Jitsi on a small VM (cost and suitability unverified,
and requiring security review), a commercial service with credentials, or the
public `meet.jit.si` (free today, and the wrong answer for a child's classroom — the
rooms are on a service the platform does not control). The owner has deliberately left
this as a documented gap rather than pinning a host.

**3.4 Check the withdrawal question, which is already on.** Nothing to press. The
migrations publish refunds policy **version 2** (the paragraph stating the 14-day
right and the waiver) and switch `platform.withdrawal_right` on in the same step,
because turning a CODE flag on is a deploy and not a click. What is worth checking
on a fresh deployment:

* `/courses/<slug>/buy` for a buyer in an EU country shows **one unticked** box
  under the withdrawal paragraph. `select public.withdrawal_offer('DE');` should
  answer `"canWaive": true` with a `policyVersionId`; the same call for `'UG'`
  should answer `"statutory": false`. If `canWaive` is false with reason
  `no_policy_in_force`, the refunds version did not publish and **everybody keeps
  the 14 days** — which is the safe failure, but it is a failure to notice.
* `select public.withdrawal_wording();` and the opening of `/policies/refunds`
  should be the same paragraph. A test holds them equal; a person should still
  read them once.
* **A lawyer still has to read that paragraph.** The published version's approval
  reason says it is unreviewed, in the record rather than in a comment. When it has
  been read, publish a corrected version from `/admin/policies` — a correction is a
  new version, never an edit to the one buyers already agreed to.
* Refunds now close at **14 days** for a buyer in a 14-day market who did not waive,
  and at 72 hours everywhere else. `/orders` prints which rule applies and the date;
  `refund_standing(<order>)` is the same answer in SQL.

**3.5 Check the study assistant, which is deployed off.** Nothing to press, and
nothing to configure: `learning.ai_support` is CODE-gated, so `/admin/flags` will
refuse to switch it on and that refusal is correct — turning it on is a deploy, one
migration that sets `value_text` to `'true'` under
`set_config('app.bypassing_code_flag', 'on', true)`, exactly as
`platform.withdrawal_right` was switched on. What exists behind it is a boundary,
not a bot: `ai_support_ask()` returns
lessons the asker may open, or nothing, or a refusal that opens a support case for a
teacher. There is no provider, no key to set, no cost ceiling to pick and no
generated text anywhere in the payload.

What is worth checking before you would enable it:

* `select public.ai_support_is_ruling('Is it haram to miss a prayer?');` → `true`;
  `select public.ai_support_is_ruling('Where is the letter ha produced?');` →
  `false`. The list is fifty lowercase phrases in a table-valued function, and
  editing it is a migration rather than a click, on purpose: a phrase list is a
  safety boundary and a boundary that can be edited in a form at 2 a.m. is not one.
* `select public.ai_support_summary(30);` → zeros, or a permission error for a
  support agent who is not privileged. `/admin/ai-support` renders the same numbers.
* `/learn/ask` says what the assistant is and is not, whether or not the flag is on,
  and `/learn` links to it either way. A learner who was told the feature exists
  should never meet a 404.
* **A refusal only reaches a case while `platform.support` is on.** With the help
  desk closed the refusal still lands and still says "ask your teacher in the
  lesson" — the boundary does not depend on the desk — but nothing is filed.
  `/admin/ai-support` counts the difference rather than hiding it.

Recitation is a different flag (`learning.recitation`, also CODE) and this unit did
not touch it: a wrong correction on religious content is worse than none, and no
ASR has been validated against makharij.

From here, everything is a screen: `/admin/roles` grants the next person a role,
with a written reason, out of an audit trail.

---

## 4. The web app

### 4.1 The environment

Copy `web/.env.example` into the deployment's environment variables. The public
Supabase pair is required for the app; add the recovery signing secret if
password-reset links are to complete an app-mediated password change.

| Variable | What breaks without it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | nothing loads: no catalogue, no sign-in |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the browser cannot reach the database; every screen is empty or refuses |
| `PASSWORD_RECOVERY_PROOF_SECRET` | the recovery OTP may verify, but the app refuses the recovery exception unless it can sign and verify a short-lived proof; generate 32 random bytes with `openssl rand -base64 32`, keep server-only, and never prefix with `NEXT_PUBLIC_` |
| `SUPABASE_SERVICE_ROLE_KEY` | optional for ordinary sign-in; required for coursework upload confirmation, payment webhook, trusted child-login creation and owner-reviewed removal, and private safeguarding alerts — it bypasses every policy in the schema, so it is server-only and never prefixed `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SITE_URL` | certificates print a path instead of a full verification address |

Then, in the order you get to them:

| Variable | What it turns on | Step |
|---|---|---|
| `PASSWORD_RECOVERY_PROOF_SECRET` | HMAC signing of the 15-minute proof cookie minted after a verified recovery OTP; without it the app fails closed and asks for the current password | 4.1 |
| `OFFLINE_VAULT_SECRET` | saving a lesson to a device, encrypted; unset means the save refuses rather than storing a lesson in the clear | 5 |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | uploads and playback; `/api/media` otherwise says storage is not configured | 5 |
| `R2_MASTERS_BUCKET`, `R2_RENDITIONS_BUCKET` | optional; the defaults must match what the database derives | 5 |
| `MEDIA_WORKER_EMAIL`, `MEDIA_WORKER_PASSWORD` | the encoder's own sign-in | 6 |
| `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO` | anything sends at all | 7 |
| `CRON_SECRET`, `EMAIL_WORKER_EMAIL`, `EMAIL_WORKER_PASSWORD` | the unattended mail run | 7 |
| `RESEND_WEBHOOK_SECRET` | a bounce or a spam complaint that comes after Resend accepted a message is learned of, and the address is not written to again | 7.7 |
| `RETENTION_WORKER_EMAIL`, `RETENTION_WORKER_PASSWORD` | the unattended retention cleanup — the job that makes the privacy notice's three and seven years true. Must be an account holding `platform_admin`, because only the owner may delete a record; unset means the route refuses and `/admin/retention` still works by hand | 4 |
| `PAYMENT_PROVIDER` | how a provider is named; unset means checkout says payments are not configured rather than pretending | — |
| `MTN_MOMO_SUBSCRIPTION_KEY`, `MTN_MOMO_API_USER`, `MTN_MOMO_API_KEY`, `MTN_MOMO_BASE_URL`, `MTN_MOMO_TARGET_ENVIRONMENT`, `MTN_MOMO_CALLBACK_URL`, `MTN_MOMO_COUNTRY`, `MTN_MOMO_CURRENCY` | MTN collections, one account: the country is `MTN_MOMO_COUNTRY` (Uganda when unset) and the currency that country's unless `MTN_MOMO_CURRENCY` says otherwise (MTN's sandbox takes only EUR). **Each further country has its own names with its two letters in them**, `MTN_MOMO_GH_SUBSCRIPTION_KEY` and so on, for the eleven countries MTN's Open API serves (UG GH CI ZM CM BJ CG SZ GN ZA LR); its provider id is `mtn_momo_gh` and its callback `/api/payments/webhook/mtn_momo_gh` | — |
| `MTN_MOMO_DISBURSEMENT_SUBSCRIPTION_KEY`, `MTN_MOMO_DISBURSEMENT_API_USER`, `MTN_MOMO_DISBURSEMENT_API_KEY` | refunds going back out through MTN | — |
| `AIRTEL_CLIENT_ID`, `AIRTEL_CLIENT_SECRET`, `AIRTEL_BASE_URL`, `AIRTEL_COUNTRY`, `AIRTEL_CURRENCY`, `AIRTEL_REFUND_PATH` | Airtel Money, one account: the country is `AIRTEL_COUNTRY` (Uganda when unset) and the currency that country's. **Each further country has its own names**, `AIRTEL_KE_CLIENT_ID` and `AIRTEL_KE_CLIENT_SECRET` and so on, for thirteen countries (UG KE TZ RW ZM MW CD CG GA TD NE MG SC); its provider id is `airtel_money_ke` | — |
| `MPESA_KE_CONSUMER_KEY`, `MPESA_KE_CONSUMER_SECRET`, `MPESA_KE_SHORTCODE`, `MPESA_KE_PASSKEY`, `MPESA_KE_CALLBACK_URL`, `MPESA_KE_TILL`, `MPESA_KE_BASE_URL` | M-Pesa in Kenya, direct, through Safaricom's Daraja API (the prompt on the handset). **Written from public descriptions of Daraja and run against nothing: no Daraja app exists, and a live one needs a paybill or till in the name of a registered business.** The first five are all needed. `MPESA_KE_CALLBACK_URL` is this deployment's own `https://<domain>/api/payments/webhook/mpesa_ke`; each payment is given that address with its order added under a code, because Safaricom's status answer names no order. `MPESA_KE_TILL` makes payments "Buy Goods" to a till. `MPESA_KE_BASE_URL` is Safaricom's test host unless set to `https://api.safaricom.co.ke`. The provider's id is `mpesa_ke`; where pawaPay was also given M-Pesa in Kenya, this one is offered and pawaPay's stands behind it | — |
| `PAWAPAY_API_TOKEN`, `PAWAPAY_BASE_URL`, `PAWAPAY_PROVIDERS`, `PAWAPAY_CUSTOMER_MESSAGE` | pawaPay, an aggregator: M-Pesa, Orange Money, Moov, telebirr and others, and MTN and Airtel where there is no direct account, through one token. **Written from pawaPay's documentation and run against its sandbox only** (deposits and their status, 2026-11-19; no callback, refund or live payment, and M-Pesa in Kenya was not on that sandbox account). `PAWAPAY_BASE_URL` is the sandbox unless set to `https://api.pawapay.io`. `PAWAPAY_PROVIDERS` lists, by pawaPay's own codes (`MPESA_KEN, MTN_MOMO_UGA`), the operators pawaPay has enabled on the account; an operator not listed is never offered. Each becomes a provider named for operator and country (`pawapay_mpesa_ke`). In pawaPay's dashboard the deposit callback URL is `https://<domain>/api/payments/webhook/pawapay`, and "only accept signed requests" stays off. **Before any of this: run the workflow "pawaPay sandbox probe"** with a sandbox token saved as the repository secret `PAWAPAY_SANDBOX_TOKEN` (not an application variable; it is read by that workflow and nothing else). pawaPay's dashboard wants callback URLs before it will generate a token: for the probe, turn on its switch for polling instead and leave them empty. The workflow starts on a commit whose message begins `test: pawapay sandbox probe`. It sends pawaPay's test numbers through the adapter and says where the adapter is wrong | — |

**`NEXT_PUBLIC_ALLOW_MISSING_SUPABASE` must not be set in production.** It exists
so `next build` can run in CI without a live project; it makes the app pretend a
database is not required.

Generating the offline secret:

```bash
openssl rand -base64 32
```

The secret issues each save's key, but the browser now caches that key wrapped
with a non-extractable origin-local WebCrypto key. Rotating the server secret
changes keys issued to future saves; it does **not** revoke cached keys on a
disconnected device. Existing local saves may remain playable until their
30-day expiry or the device reconnects and receives an authorization refusal.
Do not treat secret rotation as emergency revocation, and decide a rotation and
recovery procedure before enabling offline saves.

### 4.2 Deploy

The repository is an npm workspace: the lockfile and the build both live at the
root, and the app itself is in `web/`.

`web/vercel.json` carries the framework, the install command (`cd .. && npm
ci`) and the build command (`cd .. && npm run build`), and `web/package.json`
asks for Node 22, the version the tests run on. The two `cd ..`s are the
workspace. So only three things are set by hand on Vercel, and the order
matters because **the repository's default branch, `main`, holds only the
first commit and has no `web/` folder**: Vercel builds `main` on import, and
that first build is expected to fail or to publish an empty page.

1. vercel.com → **Add New… → Project** → **Import** `Petkigz/platform` (if the
   repository is not listed: "Adjust GitHub App Permissions" and allow it).
   Press **Deploy** without changing anything. Ignore the result of this
   first build.
2. In the new project → **Settings → Build and Deployment → Root
   Directory**: type `web`, save. Leave "Include files outside the root
   directory in the Build Step" on. Leave every command override off.
3. **Settings → Environments → Production → Branch Tracking**: set the
   production branch to `main`, the release merge target, and save. Keep
   `arena/4f30fd1d-platform` and other development branches in **Preview**;
   their Vercel checks and preview URLs are not production releases.
4. **Settings → Environment Variables**: add only the values needed for the
   chosen environment. For a password-recovery test, include the public Supabase
   pair and `PASSWORD_RECOVERY_PROOF_SECRET`; set the service-role key only for
   workflows that require it. `OFFLINE_VAULT_SECRET` is needed for offline saves.
5. After the release has merged to `main`, open **Deployments** and verify that
   the newest **Production** deployment was built from `main` and is Ready.
   Do not promote or redeploy `arena/4f30fd1d-platform` as Production. Before
   that merge, its Vercel check is only a Preview and does not verify production.

If the build fails with "no such file: package-lock.json", the root
directory or the install command is the one that is wrong. Do not override
the output directory: `next build` writes `.next` inside `web/`, and the
preset expects exactly that.

Build locally first if you want to find a problem before Vercel does:

```bash
npm ci && npm run build
```

**Vercel production-branch verification is still outstanding.** An earlier
repository note reported that project `platform` tracked
`arena/4f30fd1d-platform` for Production and named
`https://platform-ten-rose.vercel.app`; that setting conflicts with the release
target and is retained here only as an unverified historical report. The
required Production tracking target is `main`; development branches belong in
Preview. The Vercel connection denied the current read-only project search for
insufficient access, so this repository change does **not** establish that the
remote project setting was changed or that a Production deployment from `main`
was verified. Before relying on the merge as a release, someone with access to
the Vercel project must confirm/set Production Branch Tracking to `main`, then
verify a Ready Production deployment whose source is `main`. No Vercel setting
or deployment was changed in this session.

### 4.3 Supabase side of sign-in

Authentication → **URL Configuration**:

- **Site URL:** your address, e.g. `https://ayahspring.vercel.app`
- **Redirect URLs:** add `https://ayahspring.vercel.app/auth/callback` and, for
  local work, `http://localhost:3000/auth/callback`

Authentication → **Providers** → **Email**: on, with confirmation required for
any public deployment. Until a verified SMTP sender is configured in step 7,
confirm only isolated test accounts from the dashboard; do not disable email
confirmation on a public project just to make setup easier.

**Before enabling real sign-in:** keep Google OIDC nonce checking enabled (or
leave Google sign-in off); use exact production callback URLs and remove localhost,
retired hosts and unreviewed preview wildcards from production redirects. Set the
Auth password minimum to at least the app's eight-character requirement, require
current-password/reauthentication for sensitive changes where supported, and test
password reset, recovery and session revocation. Keep secure email change on and
old-address change notifications on where supported. Leave
`ACCOUNT_EMAIL_CHANGE_READY` unset until confirmation links, sender identity,
notifications and server-side behavior have all been verified. Auth settings
are provider configuration, not SQL migrations.

**Leave phone sign-in off** until an SMS provider exists. The code path is built
and tested; Supabase's phone provider needs Twilio or similar, which is the first
thing in this document that costs money. A phone field with no deliverer behind it
is worse than no phone field.

### 4.4 The smoke test

| Address | Expect |
|---|---|
| `/` | the marketing page renders, in your device's language |
| `/catalogue` | loads and says there is nothing to study yet (it is true; `courses = 0`) |
| `/signin` | the form; a wrong password is refused in words, not an error page |
| `/dashboard` | after signing in, you are somewhere sensible rather than bounced |
| `/admin` | if step 3 worked, the admin home with the "before anyone can study here" panel |

---

## 5. Media storage

Cloudflare dashboard → **R2**. The free allowance is 10 GB of storage and a
million operations a month, and R2 does not charge for egress — which is the
whole reason it was chosen over a video platform.

**5.1** Create two buckets, named exactly as the schema derives them:

- `ayahspring-masters` — the file as uploaded, never served to a learner directly
- `ayahspring-renditions` — the copies a browser plays

If you would rather name them something else, set `R2_MASTERS_BUCKET` and
`R2_RENDITIONS_BUCKET`, and know that `/api/media` refuses to sign when the
browser and the database disagree about the name.

**5.2** R2 → **Manage API tokens** → *Create API token*, permission **Object Read
& Write**, scoped to those two buckets. Note the Account ID, the Access Key ID
and the Secret Access Key.

**5.3** Bucket → **Settings** → **CORS policy**. This is the step that is easiest
to get wrong and most expensive to debug: the browser uploads parts directly to
storage, and it must be allowed to read each part's `ETag` back.

```json
[
  {
    "AllowedOrigins": ["https://ayahspring.vercel.app"],
    "AllowedMethods": ["GET", "PUT", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

Without `ExposeHeaders: ["ETag"]` every part uploads successfully and the last
step has nothing to say about them — an upload that fails after 100 % of the
bytes have moved.

New coursework uploads also send a signed `If-None-Match: *` header. The CORS
policy must allow that header (the wildcard above does); a restrictive existing
policy must explicitly allow `If-None-Match` and `Content-Type`. Test an upload,
a repeated PUT and the on-screen confirmation retry against the real bucket.
Cloudflare documents atomic conditional PutObject writes at
https://developers.cloudflare.com/r2/api/s3/api/; this repository has not yet
verified the behavior on the deployed bucket. Old unsigned-condition links,
separate storage credentials, and a delete followed by a new PUT are not covered.
This does not verify file contents or scan them for malware.

**5.4** Set the three R2 variables in the app's environment and redeploy.

**5.5** Test: `/teach/media` → upload a 10 MB video. It becomes a row marked
*pending*; `/admin/media` verifies it against storage and confirms it. What you
should see after confirmation is the file listed as available and **no** playable
copy yet — that is step 6.

---

## 6. The encoder

The one part of the platform that runs on a machine you control, because ffmpeg
needs a disk, minutes of CPU and the whole file.

**6.1** Install ffmpeg on that machine:

```bash
# Debian / Ubuntu
sudo apt install -y ffmpeg
# macOS
brew install ffmpeg
```

Check both binaries are on the PATH — the worker uses `ffprobe` to learn what the
file actually is before it plans anything:

```bash
ffmpeg -version && ffprobe -version
```

**6.2** Make a staff account for the worker. It signs in like a person, because
every writer in this schema checks that a *privileged human* called it — there is
no service key, on purpose, so that the worker's work is attributable and can be
switched off by revoking a role. Create an account (any address you control), then
as the owner: `/admin/roles` → grant **platform_admin**, with a written reason.

**6.3** Run it once, in the foreground, against the file from step 5.5:

```bash
export MEDIA_WORKER_EMAIL='worker@ayahspring.com'
export MEDIA_WORKER_PASSWORD='…'
export NEXT_PUBLIC_SUPABASE_URL='https://<ref>.supabase.co'
export NEXT_PUBLIC_SUPABASE_ANON_KEY='…'
export R2_ACCOUNT_ID='…'
export R2_ACCESS_KEY_ID='…'
export R2_SECRET_ACCESS_KEY='…'

npm run worker:transcode -- --asset <media asset id> --limit 1
```

The worker reads `SUPABASE_URL` and `SUPABASE_ANON_KEY`, and falls back to the
`NEXT_PUBLIC_` pair above — it is a plain Node process, so the prefix means
nothing to it. Either name works; the values are the same two from step 1.2. If it
exits naming a variable, that variable is the one missing — it never guesses a URL,
because a worker pointed at the wrong project would encode into somebody else's
bucket.

Then check `/teach/media`: the file should now show a playable copy, and the
lesson that uses it should play in a browser.

**6.4** Leave it running. It reads the `delivery.transcode` flag and exits if the
flag is off, so turning the feature off is a switch, not a `kill`:

```bash
# /etc/systemd/system/ayahspring-transcode.service
[Unit]
Description=AyahSpring transcode worker
After=network-online.target

[Service]
WorkingDirectory=/srv/platform
EnvironmentFile=/srv/platform/.env.worker
ExecStart=/usr/bin/npm run worker:transcode -- --limit 2
Restart=on-failure
RestartSec=60

[Install]
WantedBy=multi-user.target
```

`--limit 2` keeps a pass to two masters so a large queue does not hold the
machine for hours; the loop comes back. On a machine that is not always on, a
`cron` entry every ten minutes is the same thing.

**6.5** `delivery.transcode` is CODE-gated: `/admin/settings` cannot enable it.
Use only a reviewed, protected deploy after the worker, ffmpeg, R2 credentials,
staff identity and learner playback route are ready. For the authorized one-asset
Preview check, `.github/workflows/media-transcode-preview.yml` pins the approved
asset UUID, refuses any other target, runs with `--asset … --limit 1`, and keeps
its `media-transcode-preview` reviewer approval. Do not run an unfiltered queue
for that check. Keep this switch false until those preconditions are satisfied.

**What a failure looks like now.** If an encode fails and leaves the file with no
playable copy, the uploader and the course's author are told inside the app, with
the encoder's own reason and a link to the screen that retries it. `failure_reason`
is on `/admin/media` for staff as well.

---

## 7. Email

Nothing sends until this step, and everything degrades honestly without it: a
message is queued, and the dispatcher claims **nothing** while no key is set —
deliberately, because claiming is what starts a message's five attempts and a run
without credentials would dead-letter the whole outbox in one pass.

**7.0 Before anything is deployed: ask Resend itself.** The Resend side can be
finished and proved with no application running. `scripts/resend-probe.mjs`
reads the settings the way the application does, asks Resend how the sender's
domain and each of its DNS records stand, looks up the DMARC record in public
DNS, and, only if it is given one address, sends **one** message to it through
the application's own sender and says what the application would have
recorded. It prints no key and no whole address.

What the owner does, once:

1. Make the account at resend.com and do 7.1 below (the domain and its DNS
   records). Verification can take from minutes to a day.
2. Resend → **API Keys** → create one with **Sending access**, limited to
   that domain. That is the key the application gets too: it can send and do
   nothing else.
3. GitHub → the repository → **Settings → Secrets and variables → Actions**:
   - secret `RESEND_API_KEY`: the key;
   - secret `RESEND_PROBE_TO`: your own inbox, where the one test message goes
     (leave it out and nothing is sent);
   - variable `EMAIL_FROM`: the sender, for example
     `no-reply@ayahspring.com`, on the domain you verified.
   Do not send the key in a chat or put it in a file.
4. Tell the builder. The workflow "Resend probe" runs on a commit whose
   message begins `test: resend probe`, and leaves what it found on the run.

With a sending-only key Resend will not say how the domain stands, so the
probe judges it by the send: a message accepted from that sender is a
verified domain. To see the records one by one before DNS has settled, use a
**Full access** key for the probe and replace it with a sending-only one
afterwards.

The probe proves the provider's side and nothing else. For the application to
send, the same key and sender still have to be in the application's
environment (7.2), with the scheduler (7.5) and the switch (7.3). **Never run
against Resend yet**: the owner has not said the account exists.

**7.1** Resend → **Domains** → add `ayahspring.com`. It gives you three DNS
records: a **DKIM** `TXT`, an **SPF** `TXT` (`v=spf1 include:…`) and a **DMARC**
`TXT` starting at `p=none`. Add all three at your DNS host. They are free and they
are the difference between a receipt arriving and a receipt in a spam folder.

**7.2** Create an API key, then set in the app's environment:

```
RESEND_API_KEY=re_…
EMAIL_FROM=no-reply@ayahspring.com
EMAIL_REPLY_TO=privacy@ayahspring.com
```

`EMAIL_FROM` must be on the domain you just verified.

**7.3** Switch delivery on: `/admin/settings` → `platform.email_auth` → on. That
flag's precondition is the three DNS records and one sent message whose
authentication result you have read in Resend's log.

**7.4** Send one by hand: `/admin/messages` → **Send what is due now**. It runs the
same pass a scheduled run would, with your session, and reports what the database
said: claimed, sent, put back on the queue, suppressed. A message that cannot be
settled is listed by address and reason rather than swallowed.

**7.5** The unattended run. The route is `POST /api/cron/dispatch-messages` and it
wants a bearer token:

```bash
curl -sS -X POST https://ayahspring.vercel.app/api/cron/dispatch-messages \
  -H "Authorization: Bearer $CRON_SECRET"
```

- `CRON_SECRET` — 32 random bytes, `openssl rand -base64 32`. Compared in constant
  time, so a wrong token cannot be guessed by timing.
- `EMAIL_WORKER_EMAIL`, `EMAIL_WORKER_PASSWORD` — a staff account that claims and
  settles the messages. Same reasoning as the encoder: a machine writer is subject
  to the same refusals as a person.

**The clock is in the repository** (added 2026-11-26): the workflow
"Scheduler" (`.github/workflows/scheduler.yml`, `scripts/scheduler-run.mjs`).
Every ten minutes it calls `dispatch-messages`, `owner-alert` and
`safeguarding-alert`; once a day, `retention`. It does nothing until both of
these exist under GitHub → the repository → **Settings → Secrets and variables
→ Actions**:

- the **variable** `AYAHSPRING_SITE_URL`: the deployment's `https://` address;
- the **secret** `CRON_SECRET`: the same value the deployment holds.

Three things to know. GitHub runs a schedule only from the default branch, so
the clock starts when this work is merged to `main`. GitHub may start a
scheduled run some minutes late. And in a public repository GitHub switches
schedules off after sixty days with no commit, asks by email first, and one
click switches them on again. The log of a run shows, for each route, the HTTP
status and one word, and never what the route answered: the repository's logs
are public. A `503` (that route is not set up on the deployment yet) does not
fail the run; a `401` (the two secrets differ) does. The same script runs from
any machine: `AYAHSPRING_SITE_URL=… CRON_SECRET=… node scripts/scheduler-run.mjs retention`.

Any other scheduler does the same job. One such as [cron-job.org](https://cron-job.org) can call this hourly:
URL as above, method POST, header `Authorization: Bearer <secret>`. Confirm its
current terms and no-card eligibility before relying on it. This job does not
guarantee that a free Supabase project remains active.

**7.6** The retention cleanup. Two things the privacy notice promises to delete on
a date: a support case three years after it closes, and a record that a teacher
was checked seven years after the later of the check and their eighteenth
birthday. `POST /api/cron/retention` does both, in bounded batches:

```bash
curl -sS -X POST https://ayahspring.vercel.app/api/cron/retention \
  -H "Authorization: Bearer $CRON_SECRET"
```

- `RETENTION_WORKER_EMAIL`, `RETENTION_WORKER_PASSWORD` — the same staff account
  the mail run uses is fine, but it **must hold `platform_admin`**: the database
  only lets the owner delete a record, and that check is what stops a stray token
  emptying the register. Unset, the route answers 503 and deletes nothing.
- Run it daily from the same free scheduler. It is idempotent and takes at most
  500 records per clock per call; a backlog drains over consecutive runs rather
  than holding a lock behind a live support queue.
- `/admin/retention` shows what is due, what will be due next, and — the part
  worth reading — how many cases nobody has closed, because those have no clock
  at all. The owner can run the same cleanup by hand from that page, which is the
  whole job until there is a scheduler.

**7.7** What became of a message afterwards (added 2026-11-26, migration
`20261281162000_provider_events.sql`). "Sent" in `/admin/messages` means Resend
accepted the message. A mailbox that does not exist is usually found out
minutes later, and Resend says so only by calling a webhook. Without one, the
platform never learns of the bounce and writes to the dead address again,
which is how a sending domain loses its reputation.

1. Resend → **Webhooks** → **Add webhook**. Endpoint:
   `https://<the site>/api/email/webhook`. Events: `email.delivered`,
   `email.delivery_delayed`, `email.bounced`, `email.complained`,
   `email.failed`, `email.suppressed`. Nothing else: opens and clicks are not
   tracked, and are thrown away if sent.
2. Copy the webhook's **signing secret** (it begins with `whsec_`) into the
   deployment's environment as `RESEND_WEBHOOK_SECRET`, and redeploy.
   `SUPABASE_SERVICE_ROLE_KEY` must be set too.

What the route does: checks Resend's signature over the exact bytes that
arrived and refuses a call older than five minutes (`401`); answers `503` and
reads nothing while no secret is set; records each event once (Resend sends an
unanswered event again). A **complaint** or a bounce Resend calls
**permanent** puts the address on the do-not-send list; a delay or a temporary
bounce is shown and suppresses nothing. The address suppressed is the one the
platform itself sent that message to, never one named in the call. The result
is in `/admin/messages` under each sent message ("The provider says: …").
Private alerts to the owner are not in the outbox, so a report about one of
them is recorded and changes nothing.

**Not yet met Resend.** The signature check passes the example Svix publishes
for checking an implementation; no real Resend webhook has called this route,
because there is no Resend account and no deployment.

### When the accounts exist: what to connect, in order

Written on 2026-11-26, when the owner said the domain and the funded accounts
come later and asked for everything else to be ready. Each line is a
connection, not a build. The owner's page `/admin/connections` shows which of
these the deployment has been given (names of missing variables, never a
value).

1. **The database's last migration.** Done: all 369 are applied (above).
2. **A deployment** (section 4): the environment in 4.1, starting with the
   three Supabase variables and `NEXT_PUBLIC_SITE_URL`. Until the domain is
   owned, the site's address is the one the host gives; change
   `NEXT_PUBLIC_SITE_URL` and redeploy when the domain arrives.
3. **The domain.** At the host, add the domain; at the DNS host, the records
   the host asks for.
4. **Resend** (7.0 to 7.2): the account, the domain's three DNS records,
   `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`. Run the probe (7.0).
5. **Sign-in emails.** Supabase sends confirmation and password-reset emails
   itself, not this application. Supabase → Authentication → Emails → SMTP
   settings: enter Resend's SMTP details, so they come from the same domain.
   Without this they come from Supabase's built-in sender, which is for trying
   things out and not for the public. For self-service email changes, also keep
   **Secure email change** on, use a confirmation-link template, enable the
   **Email changed notification** sent to the old address, and verify delivery
   of both messages. Only then set `ACCOUNT_EMAIL_CHANGE_READY` to `1` in the
   web deployment. Otherwise leave it unset or `0`; `/account` keeps email
   editing unavailable. This message comes from Supabase Auth, not the app
   outbox. The UI asks for the current password first, but that check is not
   enforced by Supabase Auth on direct `updateUser` API calls. Before enabling,
   decide whether the provider's secure email-change confirmations and any
   available reauthentication/MFA satisfy the current-password requirement;
   do not represent the client-side check as server-enforced.
6. **The webhook** (7.7): `RESEND_WEBHOOK_SECRET`.
7. **The scheduler** (7.5): `CRON_SECRET` and the two worker accounts in the
   deployment; `AYAHSPRING_SITE_URL` and `CRON_SECRET` in GitHub; this branch
   merged to `main`.
8. **The switches** (7.3 and `/admin`): connecting switches nothing on.
9. Later, each by its own section: media storage (5), Google sign-in (8), a
   payment provider (9).

---

## 8. Google sign-in

Five steps, all in dashboards, in [`docs/google-sign-in.md`](../google-sign-in.md):
a Google OAuth client, the client id and secret pasted into Supabase, the redirect
URI, and then `auth.google_sign_in` on at `/admin/settings`.

The code is finished: `/auth/callback` exchanges the code for a session, refuses
to forward to an address that is not a relative path, and `handle_new_user()`
prefers the name Google supplies. **No email is needed** for Google sign-in, which
is one more reason it is worth doing before step 7 is finished.

---

## 9. What is left, and is not a deployment task

Once you can sign in as the owner, `/admin` tells you the rest itself — a panel
titled **"Before anyone can study here"**, one row per missing thing, each linking
to the screen that fixes it: a subject to file courses under, a reviewer who is
verified, a course, something published.

Then the feature switches. `/admin/settings` lists the settings with what each one
gates and what has to be true first. The register with the reasoning is
[`FLAGS.md`](../../FLAGS.md); the short version:

- **43** are a runtime toggle. Flip them when you want them.
- **15** need something outside the code first — an email provider, a guardian
  review capacity, a moderation policy.
- **33** cannot be switched on at all yet. They are blocked on a fact or a
  decision, not on a deploy, and the database refuses them.

Payments are last on purpose. Checkout is built to the provider boundary, and
MTN's sandbox is self-serve and free; a merchant account is a business step, not a
deployment one.

### The one deletion that is not a deployment task

`/account/delete` scrubs this database. It cannot delete the sign-in: that row is
`auth.users`, and it belongs to Supabase Auth. Closing an account therefore leaves
a live sign-in, and for three units the answer to that was a sentence in a
document — which is how a closed account went on being able to sign in.

It is a queue now, and the step is ordered, because the second half refuses to
happen before the first:

1. A person closes their account at `/account/delete`. The receipt tells them the
   sign-in is still with the authentication provider and that staff remove it.
2. Sign in as the owner and open **`/admin/retention` → Sign-ins still at the
   provider**. That number is every closed account whose sign-in still exists.
3. In the Supabase dashboard, **Authentication → Users**, find the row by the id
   printed under the entry, and delete it. The profile and everything hanging off
   it deliberately no longer cascade from that row, so the delete no longer takes
   a support case, an audit trail or a teacher's earnings with it. If it is
   refused, read the reason rather than working around it.
4. Back on `/admin/retention`, press **Record it deleted at the provider** on that
   entry. The database asks `auth.users` first: if the row is still there the press
   is refused and nothing is written. If it is gone, `erased_identities` records the
   date and who did it, and the audit log gets `identity.removed`.
5. The count falls by one. At zero, every closed account's sign-in has been
   deleted.

**Do the round trip in one sitting.** A delete done on Friday and recorded on
Monday is a weekend in which the screen says the opposite of the truth — and the
refusal at step 4 exists precisely so that cannot be recorded as if it had
happened.

`identity_lookup()` answers the follow-up — *is it gone?* — from a fingerprint of
the address, and audits every time it is asked. It never returns a name.

---

## 10. The six ways this bites

1. **The project pauses** after seven idle days and the site is down until you
   restore it. An hourly cron is not a guaranteed prevention.
2. **The IPv6 connection string** times out with no useful error. Use the session
   pooler.
3. **R2 without `ExposeHeaders: ["ETag"]`** uploads every byte and then cannot
   finish. It looks like a network problem and is a CORS header.
4. **The encoder without a staff account** exits immediately — by design. A worker
   that cannot prove a person authorised it is a worker that can do nothing.
5. **`NEXT_PUBLIC_ALLOW_MISSING_SUPABASE=1`** left in production: the app builds,
   runs, and pretends the database is optional.
6. **Email before DNS**: messages send, land in spam, and the failure looks like
   silence.

---

## 11. Done

A deployment is finished when all of these are true, in this order:

- [ ] `npm run preflight` exits 0, with nothing dark but payments
- [ ] `verify.sql` reports `signup trigger = present` and **`staff` ≥ 1**
- [ ] `/admin` shows the setup panel rather than an error
- [ ] you can sign up, sign out and sign back in
- [ ] `/teach/media` accepts an upload and `/admin/media` confirms it
- [ ] the encoder turns that upload into a copy a browser plays
- [ ] one email sent by hand appears in an inbox, not a spam folder
- [ ] the hourly cron run returns a count rather than a 401
- [ ] the setup panel empties: a subject, a verified reviewer, a course, a
      published version

---

## 12. Backups, and what free does not include

The current hosted instance has no separately confirmed provider backup or
point-in-time recovery evidence. The owner says it is the only hosted project,
under development; there is no separate test/staging database or local app host.
Legacy `TEST` strings in workflow, environment and secret names do not identify
another Supabase project. This runbook's backup source is the configured URL for
that sole hosted project. A disaster-recovery destination is a separate decision;
this document does not authorize creating or overwriting one.

**Owner-selected recovery targets:** RPO no more than 24 hours; RTO within 24
hours; keep a private encrypted copy for 30 days, with its decryption key held
separately. These are policy targets, not evidence of operation. The optional
weekly schedule and a GitHub Actions artifact in this public repository (90-day
artifact retention) do not meet the selected cadence/privacy targets. No private
destination or region, separate key custodian/access controls or restore-test
cadence has been verified. The one authorized run's summary reports an
account-bearing encrypted artifact and matching scratch restore. Its 2026-12-15
timestamps follow the historical 2026-10-15 review and precede the 2026-12-16
follow-up; they are not future-dated relative to that follow-up, so the
date-order discrepancy is resolved. One run does not establish a recurring
RPO. The package is public and is not a private durable copy; no hosted restore has been
verified. That run is a one-off public-artifact exception only, not the ongoing policy.

### 12.1 What the job does

`scripts/hosted-backup.mjs`, run by the workflow "Back up the hosted Supabase
project and rehearse a restore" (`.github/workflows/supabase-test-backup.yml`):

1. reads the project inside one READ ONLY transaction and takes its measure:
   for every table in `public`, and for every table of the Auth service
   (accounts, identities, sessions and the rest), the number of rows and a fingerprint of them; the sequences; how many
   functions, policies, triggers, indexes and constraints there are; every
   privilege `anon` and `authenticated` hold; the migration history;
2. has the Supabase CLI write three files (roles, schema, data), which is the
   method Supabase documents;
3. puts the three into an **empty disposable scratch database on the ephemeral
   GitHub runner** (a temporary local Supabase stack of the same PostgreSQL
   major version that has never seen the hosted project; this does not deploy
   or serve the application locally), in one transaction, after taking away
   defaults a fresh Supabase database would otherwise hand `anon` and
   `authenticated`;
4. measures the scratch database the same way and compares. A table with a
   different number of rows, or the same number and different rows, is named.
   So is any privilege the two API roles hold on one side and not the other;
5. then, if the environment holds the secret
   `AYAHSPRING_BACKUP_PASSPHRASE` (twenty characters or more), packs the three
   files and the measure into one archive, encrypts it (GnuPG, AES-256,
   symmetric), decrypts it again to check it opens to the same bytes, and
   keeps the encrypted file as the run's artifact for 90 days.
   If step 3 or 4 failed, the copy is kept all the same, with `UNPROVEN` in
   its name, and the run is red: read why before relying on it.

It writes nothing to the project. It prints no row, no value and no address:
this repository and its logs are public. Without the passphrase the run still
does steps 1 to 4 and **keeps nothing**, and says so.

### 12.2 Starting it

- The configured one-off route is a push on `arena/4f30fd1d-platform` with
  subject prefix `backup: hosted Supabase project`; it was used once under the
  owner's limited authorization. GitHub run `49537225810` for commit `87ad01e`
  completed successfully after the environment gate and produced the encrypted
  artifact documented below. Do not make another trigger push, manually dispatch
  another run, or try an alternate approval route.
- Manual *Run workflow* is available only when the workflow file exists on the
  repository's default branch. It was absent from the last checked default-branch
  snapshot; do not rely on manual dispatch. The protected migration workflows
  were skipped for the reviewed push; no hosted migration ran.
- Weekly (Sunday 03:17 UTC) runs only when the file is on `main` and repository
  variable `AYAHSPRING_BACKUP_SCHEDULE` is `yes`; even if enabled, that cadence
  does not meet the selected 24-hour RPO.

Each run waits for owner approval through the legacy GitHub Actions environment
`ayahspring-test-dry-run`, which holds database secrets. That identifier is a
GitHub approval/secrets boundary, not another Supabase project. Keep the
existing environment and secret names until their settings are deliberately
migrated. Read-only behavior does not by itself authorize repeat runs.

To keep copies: GitHub → Settings → Environments → `ayahspring-test-dry-run`
→ *Add environment secret* → name `AYAHSPRING_BACKUP_PASSPHRASE`, value a long
passphrase that is also written down somewhere that is not GitHub. **Whoever
loses the passphrase loses every copy made with it.** This run secret is not
proof of the selected separate key custody: name the custodian, protect and
audit access to the recovery key outside the public artifact store, and verify
a decryption rehearsal before relying on it.

### 12.3 What has been tried, and what has not

**Reported account-bearing backup and scratch restore (read-only GitHub
check-run summary):** run `49537225810` is reported completed successfully on commit
`87ad01e`; its job steps all report success. The summary reports PostgreSQL
17.11, 196 tables, 854 functions, 272 policies, 225 triggers and 537 rows in
222 tables, with 394 hosted versions recorded. Six non-empty Auth tables are in the
copy: `flow_state` (6), `identities` (4), `mfa_amr_claims` (6), `refresh_tokens`
(9), `sessions` (6), and `users` (3). The report says the data dump copied
195 public tables and six Auth tables; 10 empty storage/webhook tables and 20
empty Auth tables were left out. The runner put the copy back into empty
PostgreSQL 17.11 scratch and
reported identical table rows, sequences, shape counts, 1,240 `anon`/
`authenticated` privileges and four defaults. This is an account-bearing
backup and scratch-database rehearsal, not a hosted restore or an RTO test.

The job reports encrypted file `ayahspring-2026-12-15.tar.gz.gpg`, 557,915 bytes,
SHA-256 `519a8d4d5370992e878e9c7fac7a7702f459a4c8dbb18b22b807e8fddb7ba24f`; GPG
reopened it to identical bytes. GitHub artifact `ayahspring-backup-49537225810`
(ID `16878543160`) is an unexpired 558,093-byte package configured for 90 days.
The 178-byte difference is packaging overhead, not proof of corruption. The
artifact package was not downloaded, so its embedded `.gpg` hash has not been
independently compared with the job report; raw log retrieval returned EOF, but
the GitHub check-run annotation exposed this summary. The repository is public,
so this encrypted artifact is publicly downloadable and does not meet the
selected private 30-day retention target. Preserve it until a verified private
copy exists; no private destination, separate key custody, or hosted restore has
been verified. The weekly optional schedule also fails the selected 24-hour RPO.

- **The drill** (workflow "Backup drill on a scratch database", no secret, no
  approval): a scratch database built from this repository's migrations (369
  at the time) and two invented accounts was copied with the same CLI commands, thrown
  away, started again empty and filled from the copy. Run `45835315132` on
  2026-11-26: PostgreSQL 17.11, 194 tables, 812 functions, 282 policies, 205
  triggers and 480 rows came back the same, with the same 1,477 privileges of
  `anon` and `authenticated` and the same 4 defaults. A row deleted afterwards
  and a table handed to `anon` afterwards were each noticed. The drill runs
  again whenever a migration is added, so a migration that cannot be restored
  is known the day it is written. The later drills `49296632759` and
  `49537225818` also passed with invented accounts; neither is a copy of the
  hosted project.
- The first drill failed, usefully: the data held Supabase's own storage
  tables, and the database's owner may not write one of them (`permission
  denied for table buckets_vectors`). The copy now leaves out the `storage`
  and `supabase_functions` schemas, counts their rows, and says so loudly if
  one ever holds any. The platform keeps its files in R2 and uses neither.
- **The first run against the project itself failed, also usefully.** Run
  `45836395176` on 2026-11-26, approved by the owner: the copy was taken
  (PostgreSQL 17.11; 193 tables, 810 functions, 281 policies, 205 triggers,
  476 rows; schema 2,723,614 bytes, data 226,222 bytes), and
  then would not go back: `column "client_auth_method" of relation
  "custom_oauth_providers" does not exist`. Supabase runs a newer Auth
  service on the project than the one a scratch database of CLI 3.1.0 starts
  with, and the copied Auth tables did not fit. The drill could not have
  seen it, because both of its sides were the same version. Nothing was
  kept from that run.
- What changed because of it:
  - an Auth table that holds nothing is left out of the data. Nothing is
    lost, and the run names how many were left out;
  - for an Auth table that does hold rows, any column the project has and
    the scratch database lacks is added to the scratch database before the
    copy goes in, and the run names each one. This touches the scratch
    database only, never the project;
  - every Auth table is now measured and compared, not only `users` and
    `identities`;
  - a copy whose rehearsal fails is **still encrypted and kept**, with
    `UNPROVEN` in its name and the run red. The only copy of a project must
    not be thrown away because a scratch database would not take it;
  - the drill now makes its source's Auth newer on purpose (a new column
    with a value, a new column on an empty table, a table found nowhere
    else). Run `45844781633`: the column was added and reported, and all
    194 tables and 480 rows came back the same.
- **Earlier successful backup run against the sole hosted project (artifact
  not extracted here).** Run `45846024710` completed with the passphrase secret in
  place. It reports PostgreSQL 17.11, 193 tables, 810 functions, 281 policies,
  205 triggers and 476 rows. The copy contains schema 2,723,614 bytes and data
  218,326 bytes (192 `public` tables; no Auth table held a row at that time, so
  26 Auth tables were omitted along with the 10 storage/webhook tables). The
  report says it was restored into empty PostgreSQL 17.11 scratch on the runner
  and matched table rows, sequences, counts, 1,476 API-role privileges and four
  defaults. It reports encrypted file `ayahspring-2026-11-26.tar.gz.gpg`,
  528,746 bytes, SHA-256
  `0085de3582e742a5bbcaa9754a5b6811a2f164f235d4ceba3a0293babbeb82a3`; GPG
  reopened it to identical bytes. GitHub reports 528,924 bytes for the
  uploaded artifact package. Because the artifact wraps the file, these sizes
  are not directly comparable; the 178-byte difference alone is not a
  corruption finding. The extracted `.gpg` hash has not been compared with the
  log digest. The artifact's configured retention is 90 days; check its current
  expiry in GitHub before relying on it.
- **Limit of the earlier run `45846024710`:** it reported no Auth rows at the
  time and did not show a current account-bearing copy. Run `49296632715` was
  skipped by its commit-message gate; run `49296632759` was a synthetic scratch
  drill. The completed run `49537225810` now supplies account-bearing-copy and
  disposable-scratch-restore evidence, but not private durable retention or a
  hosted restore. The earlier approval API call returned 403; no alternate
  approval route or second run was attempted.
- **Not performed:** a restore to another hosted project or back into the sole
  hosted project. The scratch database is temporary and local to the GitHub
  runner; it is only a rehearsal target, not application hosting. Any hosted
  recovery destination or in-place restore would need separate explicit
  approval.

### 12.4 Putting a copy back for real

For a disaster-recovery event only, after explicit approval of a separate
empty restore target, use its database address in `$NEW`. Set `$BACKUP_GPG` to
the encrypted `.gpg` file extracted from the selected run's artifact; verify its
reported hash before decrypting. This is a runbook sketch, not a direction to
create another project or overwrite the sole hosted project; this exact command
line has not been run:

```bash
gpg --decrypt "$BACKUP_GPG" | tar -xz
psql "$NEW" -v ON_ERROR_STOP=1 --single-transaction \
  -c 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated' \
  -c 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon, authenticated' \
  -c 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated' \
  -f roles.sql -f schema.sql -c 'SET session_replication_role = replica' -f data.sql
```

The three `ALTER DEFAULT PRIVILEGES` lines come first on purpose: without
them a fresh project gives `anon` and `authenticated` everything on each
table as it is created, and the copy only states what differs from that.
Then:

- the migration history is **not** in the copy (the CLI leaves that table
  out). `manifest.json` in the archive lists what was applied; mark them with
  `supabase migration repair --status applied <version>…` before the next
  `db push`, or the CLI will try to apply all of them again;
- compare `manifest.json`'s row counts with the new project's;
- set the new project's address and keys in the app's environment, and the
  Auth settings (site address, redirect addresses, mail, Google) again by
  hand: they belong to the project, not to the database.

### 12.5 What the copy does not hold

- **The media.** Masters and renditions are in R2, not in the database. They
  are the files a teacher already has, which is the honest answer until the
  platform is bigger than a free tier.
- Auth settings, API keys, the database password, environment variables.
- Supabase's own storage and webhook tables (unused; see 12.3).
- Anything written after the copy was taken. The configured optional weekly
  schedule, if enabled, can leave nearly seven days between scheduled copies
  (longer if a run fails), exceeding the selected 24-hour RPO. No compliant
  cadence has been operationally verified.
- GitHub artifacts expire after 90 days. This repository is public, so the
  encrypted artifact is publicly downloadable; it is not the selected private
  30-day retention copy. A separately held decryption key, custodian, access
  audit and private durable destination have not been verified. Do not treat
  the one-off run artifact or a passphrase stored only in GitHub as proof of the
  selected policy.

### Local quiz draft model

The optional, self-hosted teacher quiz drafting setup and its limits are described
in [local-quiz.md](local-quiz.md). It is off until the owner enables it.

### Historical mixed-purpose assignment files

After deploying `20261281041000_coursework_attachment_boundary.sql`, ask a
trusted database operator to review historical assignment attachments that are
not correctly declared coursework. The migration blocks new mixed-purpose
attachments and new lesson references to currently attached legacy files; it does not
change old rows, revoke old signed links, remove lesson resources, or make these
files private. Keep assignments and cohorts off until the remaining safeguarding
work and this review are complete. A one-off count (not a complete privacy audit):

```sql
select count(*) as attachments_needing_review,
       count(*) filter (where exists (
         select 1 from public.lesson_resources lr where lr.media_asset_id = asa.media_asset_id
       )) as also_used_as_lesson_resources
from public.assignment_submission_assets asa
join public.media_assets ma on ma.id = asa.media_asset_id
where ma.purpose <> 'coursework'
   or not exists (select 1 from public.coursework_upload_declarations d
                  where d.asset_id = asa.media_asset_id and d.submission_id = asa.submission_id)
   or exists (select 1 from public.lesson_resources lr where lr.media_asset_id = asa.media_asset_id);
```

Have the safeguarding owner and an authorized operator assess each affected
record and its access, lesson references, retention and already-issued links.
Do not automatically delete or reclassify the files: that could destroy evidence
or change teaching materials. A visual remediation workflow and a complete file
access audit are not yet implemented.

After `20261281042000_coursework_rendition_boundary.sql`, deploy the updated
transcode worker before restarting it. It refuses coursework before downloading;
the database refuses new or modified coursework rendition rows and hides existing
ones from application playback, including staff. Previously created rendition
objects and signed URLs remain in storage, and existing mixed-purpose records need
review. A detached historical library file with no surviving assignment or
declaration cannot be identified reliably by this guard. Storage credentials and
other master-file paths are not restricted by this change.

After deploying `20261281043000_coursework_master_access.sql`, ordinary master
opening and direct media-asset row reads use the stricter coursework rule. It
covers all coursework (including adult work), so verify that learners and their
current, verified guardians can use their files and that the separately configured
safeguarding owner and each assignment author can open the relevant attached files.
Unattributed or conflicting contexts are limited to the named owner. Legacy
library files whose assignment attribution has already been lost cannot be
identified by this rule. Other administrative RPCs may still expose metadata or
storage coordinates, and direct storage credentials and existing signed links
are not revoked. Keep assignments and cohorts off until the full access, upload,
scanner, retention and remediation work is complete.

After applying `20261281044000_coursework_upload_authority.sql`, deploy the web
route too. Coursework declaration, confirmation and reattachment require the
learner or a current verified guardian with progress permission; confirmation and
reattachment also require the original uploader. Staff cannot use the generic
library confirmation on coursework. This affects adult coursework as well as
children's files. A previously issued signed upload URL remains usable until it
expires; the database rechecks authority at confirmation. Migration 1150 and its
matching web route replace the earlier direct confirmation door: configure the
server-only Supabase service role key before deploying both together. The route
checks storage-reported size; no malware scanner is connected, and a later object
replacement is still possible. Existing database calls to the old confirmation
RPC will be refused. Test the coordinated deployment on a non-production project
first; do not treat the size check as content verification.

After `20261281045000_coursework_review_privacy.sql`, deploy the web application.
Only the configured safeguarding owner can read the general review register and
summary; assignment authors can record reviews on their own attached files. Other
staff and household members cannot record reviews or see review state through the
submission-file list. A review is an attestation, not proof of viewing or a
complete access log. Other submission and retention metadata paths still require
review; leave the assignments and cohorts switches off.

After `20261281046000_assignment_submission_read_boundary.sql`, assignment text,
feedback, revision snapshots and attachment lists use the narrower coursework
reader rule for all ages. Confirm the named safeguarding owner is configured and
verify access with real learner, guardian and marker accounts before enabling
anything. This does not yet constrain every export or write path; keep assignments
and cohorts off until the remaining safeguarding work is complete.

After `20261281047000_assignment_write_authority.sql`, saving, submitting,
reopening and removing assignment files require the learner or a current verified
guardian with progress permission. Only the person who created the assignment can
grade it; a staff or safeguarding-owner role alone is not a marking assignment.
This applies to all ages. Test any existing assignments that were created by staff
on a teacher's behalf: the current schema identifies the creator as the marker,
and has no visual marker-reassignment workflow. Other export and administrative
paths remain unaudited, so keep assignments and cohorts off.

After `20261281048000_export_learner_boundary.sql`, the personal-data export's
learner study sections and counts require the linked learner or a currently
verified guardian with progress permission and unexpired consent, for all ages.
The download explains this scope. Other personal records remain exportable. This
does not review account closure, administrative exports or retention paths.

**Account-closure caution:** after
`20261281049000_account_erasure_coursework_guard.sql`, closing a guardian's
account no longer blanks another learner's submission merely because the guardian
created it. Self-service closure is technically refused when it would tombstone
a child with a separate login or any assignment submission; migration 540 narrows
that restriction to separate logins or held coursework. Affected requests require
individual review via privacy@ayahspring.com. This does not resolve every child-retention or
guardianship issue: an unlinked child without submissions may still be tombstoned,
and another active family member is not necessarily a verified guardian. Review
other erasure and retention paths and concurrency before relying on this workflow.
Existing deployments remain exposed until the migration is applied.

After `20261281050000_coursework_retention_privacy.sql`, only the named active
safeguarding owner can view or manage coursework holds and storage records. A
storage-deletion record is an attestation, not proof of deletion. Regular
platform-admin retention runs retain their existing authorization. After
`20261281051000_coursework_retention_lock.sql`, scheduled coursework cleanup
locks each media row and rechecks the hold before tombstoning. A separate
PostgreSQL 16.15 test on 2026-11-05 exercised both lock orders using the actual
hold and cleanup functions against a minimal schema. The normal test harness has
one connection; repeat simultaneous hold and cleanup transactions end-to-end
with the deployed schema. Test in an isolated sandbox with a
fake due file: hold it in one uncommitted session, start cleanup in another,
commit the hold, and confirm cleanup leaves it intact; also test cleanup winning
the lock first. Other deletion paths need review: generic quarantine can make coursework
unavailable, and historic unattached files may not be covered. Do not rely on a hold as a
complete preservation guarantee. Deploy and test owner
setup; keep assignments and cohorts off.

After `20261281052000_coursework_withdrawal_boundary.sql`, generic media-library
withdrawal refuses coursework and historical library assets attached to a
submission. This does not delete or reclassify existing objects. Learners may
still detach draft files; that does not delete their bytes. There is no dedicated
coursework withdrawal workflow yet: direct affected requests to
privacy@ayahspring.com and review orphaned uploads, quarantine, and child-record
cleanup before enabling assignments or cohorts.

After `20261281053000_child_record_hold_boundary.sql`, the normal child-record
cleanup defers a due child record when an attached coursework file is held. The
run reports deferred counts and continues with other due children. On 2026-11-05,
a PostgreSQL 16.15 test exercised both lock orders against the actual wrappers in
a minimal schema with a stub erasure function. Repeat the concurrent test with
the deployed schema.
The owner chose the 30-day erasure exception to the ordinary coursework year,
unless a safeguarding hold prevents removal. Other removal and storage paths are
not fully protected.
Keep assignments and cohorts off pending review.

After `20261281054000_coursework_erasure_exception.sql`, an unlinked child's
unheld coursework follows the 30-day erasure clock when the last family account
closes. Its text is retained until the record cleanup; detached coursework-purpose
objects are queued for immediate storage deletion, not falsely marked deleted.
Historical mixed-purpose attachments need individual review. A separate
child login or held coursework pauses self-service closure for individual review.
The children's policy is republished as a new version with the owner's decision
and the storage limitation. The cleanup and storage deletion must actually be
operated and verified; they are not guaranteed by a database date. Legal review,
other removal paths and the existing child-account guardianship gap still matter.

Migration `20261281055000_coursework_open_ended_clock.sql` stops the ordinary
coursework clock when a cohort has no recorded end, without blocking the child
erasure exception or a safeguarding hold. The named safeguarding owner can see
the affected class names and file count; the list is paginated at 100 classes. Migration 560 adds a one-time visual
attestation of a missing end for a closed class, restricted to the named owner.
The owner must verify the date, give a reason and confirm that files may become
due immediately. The record is not independent proof; existing end dates and
other cases need individual review. Do not invent dates. This does not verify
storage deletion.

After `20261281057000_inactive_staff_role_boundary.sql`, privileged role checks
require an active, undeleted profile. Existing unrevoked assignments are retained
and work again if the account is reinstated. The authentication provider identity
may still exist, and non-privileged learner, guardian, author and ownership paths
have not all been checked against account status. This is not complete session
revocation. Review named-owner closure and recovery; deploy the migration.

After `20261281058000_named_owner_account_boundary.sql`, self-service account
closure and absorbing an account in a merge are paused for individual review
if the account is the named safeguarding or refund-approval owner. The operator
must arrange a safe transfer or recovery first; no visual workflow for this is
shipped. Bootstrap, closure and accepted merge lock the profile. On 2026-11-05,
PostgreSQL 16.15 tested both lock orders for both appointments and both operations
using the actual wrappers in a minimal schema with stub closure and merge bodies;
repeat with the deployed schema. Previously closed or suspended appointments do
not repair themselves.

After `20261281059000_coursework_inactive_actor_boundary.sql`, coursework reads and learner study exports
and the hand-in, grading and review writers require an active, undeleted account.
This is not a general session revocation: other data and endpoints still need
review, and signed URLs already issued may work until expiry. Test concurrency
and complete the other safeguarding checks on the deployed system before opening
assignments or cohorts.

Migration `20261281065000_child_login_creation_switch.sql` supersedes the
creation pause introduced in 600. It removes neither guardian verification nor
the revoked legacy reservation/attachment grants. It preserves the existing `family.child_login` value; if already on, creation
will resume when the new code and migrations are deployed. Existing linked
accounts are unaffected. Before deploying to production, configure the server-only
Supabase service role key and test creation and recovery in a non-production
project. The admin dashboard controls the flag. Local
tests use a simulated Auth provider. Pending attempts may require owner review;
the named owner can complete an existing uniquely marked identity. Migration 730 also adds an owner-reviewed deletion action for an eligible detached marked identity, not yet verified with real Supabase. Detaching a child learner does not
remove the provider identity or revoke sessions. Migration 1290 and the family card implement guardian password recovery locally for verified, exclusive marked child identities. Test the actual hosted Auth update before enabling it; a changed password does not guarantee session revocation. These migrations are present on the test project, but hosted Auth behaviour remains unverified.


Migration 670 makes a private identity-removal task when a child login is detached
and backfills disabled child-login rows still present. The safeguarding owner can
see it on the guardian-consent page. Migration 730 adds an owner-reviewed provider deletion action for eligible marked identities; other cases remain manual. Verify the exact user in Supabase Authentication, especially for older unmarked identities. The record button checks Auth-table absence, not session revocation or
provider copies. A matching identity that reappears puts the task back in the list.
Do not assume completed erasure: reconciliation, in-flight-provider coordination,
cleanup of identifying attempt/task data and session revocation remain unfinished.


Migration 680 removes child-linked attempt and task rows when a child learning
record is purged, after retaining private pseudonymous recovery evidence. The
safeguarding owner sees possible surviving or late-created identities on the
guardian-consent page. A fingerprint is not anonymous, and absence from Auth is
not proof a request cannot still complete. Identity deletion, session revocation,
recovery-evidence cleanup remain separate. Migration 690 adds an owner-only visual review and cleanup action for child-linked rows on already-erased records; it rechecks safeguarding holds.


Migration 700 adds 50-per-page navigation to the four private child-login owner
queues. The lists are live, not snapshots; refresh and revisit earlier pages when
cases change. Pagination does not itself delete an identity or revoke a session.


Migration 710 adds an identity-helper database block for eligible detached child
logins and a private owner control for older tasks. It does not delete an Auth
identity or revoke provider sessions, cover every endpoint, terminate in-flight
transactions or invalidate issued signed URLs. IDs remain in a private deny list;
do not remove them without a tested expiry/revocation design. Verify real Supabase,
deployed-schema concurrency and paths not using `current_user_id()`.


Migration 730 adds an owner-reviewed provider-deletion path for a detached,
verified marked child identity. Before an Auth deletion the database trigger
rechecks the marker, address, other account uses and app records that would
cascade. The dashboard can request the deletion through the server-only service
client and records current Auth absence only after a database check. Legacy,
changed or shared identities require individual review. This path is not yet
verified against real Supabase, its managed Auth schema or deployed concurrency;
do not claim provider sessions, issued JWTs or external copies are gone. A late
creation with the marker remains a recovery case, and the private authorization,
deny and recovery records are personal data without automated cleanup.


Migration 750 adds an owner-only coursework quarantine review list and a release
that restores a known previous status. Older quarantines without that captured
state require individual review; the release neither scans nor verifies storage
objects and does not release safeguarding holds. Test these controls and the
`media_assets` trigger on a non-production deployment before relying on them.


### The owner's email alert for a reported board post (`20261281159000`)

When a post on a discussion board is reported, an alert is queued for each
account holding `platform_admin`, in a private register (`owner_alerts`) that
no signed-in account reads. Nothing is sent until all of these are true:
`delivery.notifications` is on; the server has `SUPABASE_SERVICE_ROLE_KEY`,
`RESEND_API_KEY`, `EMAIL_FROM` and `CRON_SECRET`; the sender domain is verified
with the provider; the owner's own email address is confirmed in Supabase
Auth; and a scheduler sends a POST to `/api/cron/owner-alert` with
`Authorization: Bearer <CRON_SECRET>`. Set `NEXT_PUBLIC_SITE_URL` if the email
is to carry the address of the desk; without it the email says to sign in and
open `/admin/boards`. Each request handles at most one alert, and an owner is
sent at most one every fifteen minutes however many posts are reported. The
email says that a post was reported and where the desk is; it carries no
words of the post, no name and no identifier. The scheduler's answer is
`{ok: true}` with HTTP 200 whatever the queue held, and HTTP 503 only when the
email provider is not configured; monitor for the 503. An alert whose report
has been dealt with before its turn, or whose reader is no longer the owner,
is dropped unsent. The owner reads how their own alerts stand on
`/admin/boards`. This route has never been called against a real provider.

### Private safeguarding alerts (migration 790)

The owner must be bootstrapped as the active safeguarding owner, with a verified
email in Supabase Auth. Configure the server-only `SUPABASE_SERVICE_ROLE_KEY`,
`RESEND_API_KEY`, `EMAIL_FROM`, and `CRON_SECRET`; configure and verify the sender
domain and turn on `delivery.notifications` only after testing. Schedule a POST to
`/api/cron/safeguarding-alert` with `Authorization: Bearer <CRON_SECRET>`. The scheduler response does not reveal whether a concern exists or was sent; the owner checks the private dashboard for status. It returns HTTP 503 if email-provider configuration is missing, regardless of the queue; configure scheduler failure monitoring. Other queue and provider outcomes still return 200 to protect concern privacy, so scheduler success is not proof of delivery. Provider requests use a 10-second timeout; a timeout can still follow provider acceptance and retries may duplicate email. One
request handles at most one alert. Scheduler frequency and provider limits affect
how quickly a backlog is processed; the free provider quota may be exhausted.
No card or paid plan is assumed. Never expose the service key or scheduler secret
to a browser. The owner sees alert status and can retry a failed alert on the
coursework page. The generic email contains no case details; a provider reference
is acceptance, not delivery or receipt. Test missing keys, unverified address,
flag-off, rate limits, lost responses, concurrency and real delivery in a
non-production project. This has not been deployed or tested with live providers.

Migration 800 adds a private, append-only alert history, visible to the named
owner in the coursework dashboard, including after acknowledgement or retry.
It retains identifiers and provider references as personal data; a retention
and cleanup policy remains outstanding. It cannot reconstruct transitions from
before it was installed and does not prove delivery or receipt.

Migration 810 changes the staff storage overview to library-only aggregates;
the actual quota calculation is unchanged and can include private coursework.
The displayed percentage is therefore not total quota use. Unattributed legacy
files and storage-provider access remain separate review and deployment gaps.

Migration 820 stops new private-coursework metadata entering the shared
multipart-abandonment audit through that RPC; existing entries, the separate
and the later external abort race still need review. It does not delete storage
objects or prove that none exist. Migration 830 restricts the unfinished-upload
listing to exact library matches for staff while the named safeguarding owner
can inspect unknown entries; unknown or private entries are not actionable from
that library cleanup interface. Verify bucket lifecycle configuration separately.

Migration 840 limits coursework storage-deletion statements to coursework
assets. It does not verify storage deletion: the legacy shared audit action name
`retention.coursework_bytes_deleted` represents an owner statement, not proof.

Migration 850 restricts coursework and concern records in the shared audit to
the current safeguarding owner and filters security-signal counts accordingly.
It does not erase historical disclosure, classify attribution that no longer
exists, or constrain storage-provider credentials. Verify on the deployed schema.

Migration 860 adds owner-only pagination to the coursework storage register.
A deletion statement remains an unverified statement; paging is not object
removal. Migration 870 adds owner-only pagination to the hold register as well.

Migration 880 adds owner-only pagination to the coursework review register.
The order may change when a review is recorded, so revisit the first page.
The register is not proof that anyone opened a file or that an alert was received.

The coursework pending-transfer retry introduced by
`20261281116000_coursework_retry_transfer.sql` needs the matching web route and
create-only R2/CORS configuration. Test an interrupted upload, **Check upload
again**, and **Resend same file** on a non-production bucket. A retry uses the
existing pending entry; it does not prove bytes match the declared digest or
remove a previously uploaded object. Signed URLs already issued can remain
usable until expiry. The local coursework scan gate is described below; no live
ClamAV or R2 scan has been performed.

### Coursework malware scan gate and local quarantine inspection

`COURSEWORK_CLAMAV_SOCKET` is a local Unix socket path to an isolated, maintained
ClamAV daemon on the same Node server. It is required to confirm a coursework
hand-in: a missing or unreachable socket, failed EICAR readiness check, storage
error, timeout, malformed scanner result, size mismatch, or hash mismatch cannot
make the file available. Do not expose the socket to a network or send child
files to an external scanner without an approved data arrangement. The deployment
operator must separately secure the daemon, set scan/archive limits, keep
signatures current, and verify that the chosen host can reach the socket.

The local upload path obtains the asset target from a service-role-only RPC that
rechecks the uploader, active guardian authority, draft and assignment. It makes a
no-redirect R2 GET bounded to the 25 MiB coursework limit, checks the reported
and streamed sizes, and hashes the exact bytes sent to ClamAV INSTREAM. Before
fetching the private object, the daemon must detect the harmless EICAR sample both
plain and inside a ZIP. A clean verdict is accepted only when the scanner receipt
matches the exact bytes and their SHA-256 matches the digest declared before the
PUT. A service-role-only transaction records an append-only receipt bound to the
current bucket, key, checksum and size before it attaches the file. The coursework
read gate requires the latest matching clean receipt for normal learners,
verified guardians and course staff; unscanned/legacy files fail closed. The
named safeguarding owner retains the existing private incident-review exception.

An infected result or a clean result with a checksum mismatch records a private
scan result, quarantines the file and places it in the existing owner-only
coursework quarantine queue. The upload is not attached and is not released. An
owner may restore the previous state only after review; normal access remains
blocked until the latest scan receipt is clean. The scan gate does not delete or
replace storage objects. The application's coursework PUT is create-only; this
prevents browser retries from replacing the object, but the bucket/key policy and
any other credentialed writers still require external verification. Previously
issued signed URLs can remain usable until expiry.

This code is **not proof that a file is safe**: ClamAV can miss threats, and the
EICAR test does not prove signature freshness, format coverage, or safe handling
of encrypted files and archive limits. The in-process scan cap is one request per
Node process, not a deployment-wide rate limit. The owner-initiated scan of an
already quarantined file remains non-mutating and does not release it.

For a locally configured daemon, run
`COURSEWORK_CLAMAV_SOCKET=/absolute/path/to/clamd.sock npm run test:clamav:integration`
from the repository root. The opt-in probe sends only synthetic content: a clean
sample, EICAR, EICAR inside a ZIP, and a 25 MiB clean stream. It does not test
R2, prove that every archive type or byte is covered, validate production daemon
limits or signature freshness, or exercise a hosted deployment. No live ClamAV,
R2 or hosted Auth/RLS/storage test has been performed. Keep
`learning.assignments` and `learning.cohorts` off until real scanner/storage
verification, safeguarding ownership and escalation, alerts, hosted behavior,
and a separate enablement decision are complete.

### The Translate button's key

`GOOGLE_TRANSLATE_API_KEY` is a Google Cloud Translation key (Basic, v2),
read on the server only. In Google Cloud, restrict it to the Cloud
Translation API. It must never be given a `NEXT_PUBLIC_` name. Without it
the Translate button is drawn nowhere and `/api/translate` answers `closed`,
whatever the `platform.translate` switch says; with it and the switch on, a
signed-in reader who presses Translate sends that text to Google. Set the
key, read the two limits in `FLAGS.md`, and publish a privacy notice that
names Google before switching it on. Nothing has been sent to Google from
this code yet: make the first request by hand on the test deployment and
read what comes back, in a language with a region in its name
(`zh-hans`, `fa-af`) as well as a plain one.

`TRANSLATE_TEST_ENDPOINT` is for tests: where the request goes instead of
Google. It is ignored when `NODE_ENV` is `production`, so setting it on a
deployment does nothing. Leave it unset.


Encrypted and unsupported contents, old signatures and compromised scanners can
be missed. Scan output is not a permanent record. The in-process scan cap is not
a distributed rate limit. Run a real daemon and provider integration test before
relying on it; no live ClamAV or R2 test has been performed here.

### Discussion moderation test and rollout

Keep `learning.discussion` off until the reviewer and escalation arrangements
are ready and the hosted flow has been tested. Apply migrations 1310 and 1320
with the corresponding web deployment: older moderation clients use revoked
RPC signatures and must be refreshed. The moderation queue remains readable
when posting is off. Check pending questions, peer replies, reports, stale review
conflicts and withdrawn parent questions with separate test accounts; review
legacy threads and decisions rather than silently publishing them. A queue and a
successful API response are not proof that a human reviewed content promptly.

For a repeatable local lock experiment only, create a disposable **empty**
PostgreSQL database named `ayahspring_discussion_lock_test`, set `PGHOST` to its
absolute local Unix socket directory and set `PGPORT` and `PGUSER` as needed.
With `DISCUSSION_LOCK_TEST=1`, run `npm run test:discussion-locks:postgres`.
The script applies every migration and leaves synthetic fixtures behind; never
point it at an existing project or data. It checks selected interleavings, not
all possible races or the hosted PostgREST/browser integration.

The discussion and content-report queues show up to 50 items per page, with
next and first-page links. Counts are page counts, not totals; pages can change
as people work. Check the first page again regularly. Verify pagination against
the hosted Supabase/PostgREST deployment before relying on it.

### Companion counter and unfinished worship tools

`companion.dhikr_counter` is a separate, default-off switch on the feature
screen. `/learn` links signed-in users to the counter only while it is enabled.
The count is held in page memory, not saved to account or browser storage;
reloading clears it, though browsers may restore a page temporarily on Back.
It is currently English-only and needs translation, accessibility and hosted
browser review before enabling. An already-open page can remain usable after the
switch is turned off until it is reloaded.

Migration 1330 marks the unimplemented ayah-of-the-day, Quran-sync, prayer-tools
and calendar switches as requiring code. It preserves existing enabled values;
if any were already enabled, review them and switch them off in the admin screen.
The separate counter switch does not mean those services or their content exist.

### Guarded, data-free Workers preview preparation

The separate `cloudflare-test-preview.yml` is an experimental first-deployment
path, not a production deployment. Its isolated build is labelled, has no
Supabase URL or key, and includes no storage, email or payment bindings. A
missing `PREVIEW_PASSWORD` makes the Worker fail closed, including assets.
Run `43703022206` tested the deployment configuration and labelled gate in
local Workers, after correcting OpenNext's required `html_handling: none` and
`not_found_handling: none`. **Nothing has been deployed or verified on
Cloudflare.**

Before triggering, the owner must configure GitHub environment
`ayahspring-worker-test` with Petkigz as the sole required reviewer, and add
its environment variables `CF_PREVIEW_READY` = `free-data-free` and
`CF_PREVIEW_ACCOUNT_ID` = the target Cloudflare account ID. Store a short-lived,
account-scoped Cloudflare API token in the environment secret
`CF_PREVIEW_API_TOKEN`, never in chat or the repository. Cloudflare's Workers
Scripts write permission can affect other Workers in the account; use the
narrowest practical scope and avoid R2, KV, routes, zone, and unrelated access.
Creating a Worker may need account-level Workers permissions. If those are not
acceptable, do not proceed. Cloudflare's free Workers plan and workers.dev
subdomain must already be active; don't accept a paid upgrade or new charges.

Only a push whose commit message starts with `test: publish guarded datafree
preview` on the session branch can start the job. It checks the reviewer and
builds/tests before exposing the token. It generates a unique name from the
Actions run ID and attempt and demands a specific API not-found response before
creation. This reduces accidental overwrite risk but is not an atomic create:
an external writer could create the same name between preflight and deploy.
It refuses ambiguous responses. Failed deploys can still leave partial
resources; inspect Cloudflare before retrying. The workflow does not delete
anything automatically.

After an approved successful deployment, privately add a strong unique
`PREVIEW_PASSWORD` as a Worker secret in the Cloudflare dashboard. The Basic
username is `preview`. Never paste passwords or tokens into chat. Check that
unauthenticated HTML and assets are blocked, authenticated pages show the test
notice, and no real accounts or data are used. Basic auth has no rate limiting
and browsers may cache credentials; it is not production authentication. Delete
the specific test Worker manually when finished and revoke the temporary API
token. Hosted runtime, Free CPU/memory limits, real Auth/RLS and account
isolation remain unverified.

Hosted test follow-up: approved run `43718519738` failed during deployment;
the dashboard showed no projects and its suppressed diagnostic did not reveal
the cause. Approved run `43719307687` then reported successful creation of
`ayahspring-test-43719307687-1`. After the owner privately configured the
password, unauthenticated requests to the homepage and `/favicon.ico` returned
"Test preview access required"; the owner confirmed Firefox opened the page
after login and displayed the test notice. Another browser reported
`ERR_TOO_MANY_RETRIES`; its cause has not been established. These checks do not
prove resistance to brute force, hosted Auth/RLS, Free-tier performance, or
production readiness. The newer homepage and course-discovery changes are not
in this deployed Worker. Delete the specific temporary Worker and revoke its
API token when the test is complete.

The local learner-dashboard route smoke (`scripts/learner-dashboard-route-smoke.mjs`)
uses a synthetic loopback Auth/REST service and fabricated accounts and course
rows. It checks anonymous redirect, own/child labels, flag off/on/outage,
profile failure, no-store, gated calls, and overlapping independent REST reads.
It is not a hosted latency benchmark or a real Auth, JWT or RLS isolation test.

The local catalogue route smoke (`scripts/catalogue-route-smoke.mjs`) uses
synthetic loopback responses to exercise filters, a country-specific sample
price, unpublished-version exclusion, lesson-search flags and outages,
analytics, `no-store` and concurrent independent work. It does not exercise
hosted PostgREST filtering, actual prices, JWT validation, RLS or real-world
latency.

Media resume work is incomplete; see [resume reliability](../resume-reliability-work.md).
The updated player uses revision-checked writes, prompts on conflicts and offers
optional best-effort device recovery. Pending migration 1370 retires old
unconditional learner write paths, but neither it nor migration 1360 has been
applied to the hosted project. They and the app need a reviewed coordinated
rollout. The exit flush is best effort; a browser can stop before a queued write
begins or finishes. A lost response may still hide a later commit. Real hosted
media/resume and Auth/RLS have not been verified.
