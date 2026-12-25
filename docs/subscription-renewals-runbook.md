# Subscription-renewal worker — local review notes

**Not a deployment approval.** This is the local runbook for the guarded cron
handler, durable worker cursor, payer-mandate scaffolding and private operations
added on branch `arena/4f30fd1d-platform`. The latest candidate migration is
`20261281198000_subscription_mandate_revocation_followup.sql`; it is local-only.
The full local database suite and focused D4 selection are recorded below after
this migration's local validation. This is local PGlite validation only, not hosted
SQL/RLS/PostgREST or provider verification. Nothing here has been applied to a
hosted database or deployed. The recurring-provider registry and approved
action-origin list are empty; no concrete provider-side mandate enrollment,
revocation or callback adapter is integrated. A private durable revocation
follow-up queue and finance/platform operations path are implemented locally,
but cases remain unresolved until a reviewed adapter confirms provider-side
revocation. The `commerce.subscriptions` code gate stays in place. The cron
handler is not registered in `web/vercel.json`; scheduling requires separate
deployment approval. Do not set up or enable live collection from this
document.

## What the scheduled route does

- `GET /api/cron/subscription-renewals` is the local cron handler. It is not
  listed in `web/vercel.json` and no Vercel schedule is configured; `POST`
  requests use the same bearer-secret gate for a future scheduler integration.
  If scheduling is approved later, use the intended five-minute cadence only
  after the provider and deployment gates are reviewed.
- It requires `Authorization: Bearer <CRON_SECRET>`, a configured Supabase URL,
  and the server-only `SUPABASE_SERVICE_ROLE_KEY`. It never uses a browser or
  user session.
- It takes a service-only 120-second database lease, processes one page of at
  most 50 due cycles, and stores the keyset cursor only after that page finishes.
  The page limit cannot exceed 100. Reaching the end resets the cursor and
  releases the lease. A failed load releases the lease without advancing the
  cursor; an invocation that disappears leaves a lease that can be replaced
  after expiry.
- The caller passes an empty recurring-provider registry today. It can still
  reconcile only if a reviewed provider adapter is later registered, and it can
  enforce the decided grace expiry. It cannot use a one-off checkout adapter.
  `SUBSCRIPTION_RENEWALS_ENABLED` must be exactly `true` before the worker will
  try a new collection, and the database independently checks
  `commerce.subscriptions`, current mandate/consent, due time, and pinned price.
  Missing either switch means no new charge. At present there is no registered
  adapter in the route, so a new collection cannot be sent even if the
  environment variable is mis-set.
- The worker records a durable claim and stable idempotency key before a provider
  request. An uncertain request stays unresolved and is reconciled with that
  same key; it is not turned into permission for a second charge. A cancelled
  subscription is never charged again. **Owner decision (2026-10-15):** if a
  provider confirms a capture already in flight when cancellation occurs, book
  that paid term while keeping cancellation in force. Do not create another
  attempt or restore renewal eligibility/grace. Test this policy with the
  selected provider before any production approval.

## Monitoring

The route emits structured `subscription_renewal_worker` log events. They
contain only the run state and aggregate counts (`scanned`, `settled`,
`reconcile`, `failed`, `suspended`, `manualReview`, `disabled`, `ineligible`,
`wait`, `claimLost`, `stale`, and `notFound`). They deliberately exclude account
IDs, amounts, phone numbers, mandate references, provider references, and raw
provider/database errors. The successful response has the same aggregate-only
shape.

| Response/log | Meaning | Action |
| --- | --- | --- |
| `200 busy` | Another invocation still holds the lease. | Usually normal overlap; investigate only if recurring over several schedule ticks. |
| `200 complete` / `200 continued` | A page completed; the cursor was reset or advanced. | Review aggregate counts. `continued` means more rows remain for later ticks. |
| `401 bad_secret` | The caller's bearer token does not match `CRON_SECRET`. | Reconcile the protected scheduler and deployment secret; do not print either value in logs. |
| `503 no_secret` / `not_configured` | Scheduler or Supabase service configuration is absent. | Configure the required server-side secrets before expecting work. |
| `503 worker_failed` / `checkpoint_failed` / `worker_unavailable` | The page could not be completed or safely checkpointed. | Inspect the sanitized function log and database health. The cursor is not intentionally advanced on a failed load; allow the lease to expire before retrying if the checkpoint outcome is uncertain. |
| `manualReview > 0` | A row was invalid or a database/provider result could not be confirmed. | Use an approved, access-controlled operational process to identify and review the cycle. Do not infer or force a payment outcome from aggregate logs. |
| `reconcile > 0` | At least one claimed attempt remains pending/unknown. | The same provider/idempotency key must establish a terminal outcome. Until a provider is integrated, this may remain blocked; do not create a new attempt manually. |

The private finance/platform-admin workbench is `/admin/renewal-attempts`, backed
by same-origin `POST /api/admin/renewal-attempts`. It lists unresolved attempts,
allows an audited manual-review note, and can reconcile through the original
idempotency key only when that attempt's recurring provider is registered. A
manual review cannot settle, fail, retry or restore access. `/admin/renewals`
remains a projection, not an attempt console. With the current empty provider
registry, provider reconciliation returns unavailable and the attempt stays
unresolved.

The same private workbench includes provider-side mandate revocation follow-up,
backed by same-origin `POST /api/admin/mandate-revocations`. Local opt-out,
subscription cancellation/expiry, account closure and reference replacement
atomically capture the opaque mandate reference in the restricted queue before
the local authorization clears it. Stale enrollment cleanup persists a case
before attempting provider cleanup. Finance/platform admins can add a private
note or request reconciliation through a registered recurring adapter; review
notes never resolve the case. Provider-confirmed revocation erases the reference;
pending, failed or unknown outcomes retain it and remain in the queue. An
unresolved queue row blocks a new payer-facing mandate setup for that
subscription; it is cleared only by provider-confirmed revocation. The payer can
withdraw local renewal authority on `/subscriptions`, where the page clearly
says that a queued provider-side revocation is not yet confirmed. With the
current empty registry no adapter call is possible. Never paste the full RPC
result, phone number, mandate reference, idempotency key, provider reference, or
raw provider response into a public issue or scheduler log.

## Local validation (2026-10-15)

- Ten selected database suites passed **99/99**. The full local `npm run test:db`
  invocation exceeded 30 minutes and was stopped while still running, so a full
  suite pass is not established. The focused renewal-settlement and
  mandate-operations selection passed **15/15**. After the evidence-visibility
  regression was added, the Group 5 database suite passed **23/23**.
- Full web suite: **3,243/3,243 across 35 suites**; the focused mandate and
  operations tests passed **7/7**. `npm run typecheck:web`, `npm run lint`, and
  `npm run check:repo` passed. Biome printed a non-fatal schema-version notice.
- The PostgREST snapshot check reports **207 relations, 467 foreign keys and
  405 migrations**. The platform grants check reports **1,235 modeled
  API-role privileges**, identical with and without modeled defaults.
- `git diff --check` and the document-count regressions passed. These are local
  PGlite and source-tree checks only; they are not hosted SQL/PostgREST or
  provider verification. No migration was applied, provider was called, schedule
  registered, or deployment made.

The owner confirmed on 2026-10-15 that raw `orders.payment_evidence` remains
visible to every active billing-account member and privileged staff under the
existing `orders_read` policy. Its scope is regression-tested; no access policy
change was needed. The durable revocation follow-up remains separate and local-only.

## Recovery principles

1. **Do not advance a cursor or mark an unknown payment failed by hand.** A
   provider timeout may have happened after a capture. Reconcile the persisted
   attempt with the same idempotency key through a reviewed recurring adapter.
2. **Do not create a replacement charge while an attempt is unresolved.** The
   open durable attempt blocks another claim. If the provider cannot establish
   the result, leave it open for manual review rather than guessing.
3. **For an expired lease, let the service-only acquisition RPC replace it.**
   Do not grant direct table access or delete/reset the state row to clear a
   scheduler alarm. Its last completed cursor is retained for recovery.
4. **For a repeated failure, stop and review before enabling anything.** Check
   migration status, the 60-second route timeout versus the 120-second lease,
   Supabase RPC availability, and provider-specific timeouts/idempotency. Do not
   set `commerce.subscriptions` to a dashboard-enabled state to bypass the code
   gate.
5. **Before a production approval:** select and review a recurring-capable
   provider; verify it honors the durable enrollment-session UUID passed as the
   idempotency key and can look up setup by that key when the first provider
   reference was lost; keep unknown enrollment outcomes blocked until
   provider-confirmed resolution; exercise the durable private revocation queue
   across success, pending, failure and unknown results. Complete and
   provider-test consented enrollment, local-first/provider-side revocation,
   callback and status reconciliation; verify the configured HTTPS return origin
   and approved action origins; exercise confirmed success/failure/unknown states
   and the approved cancellation race; review the private per-attempt operations
   and audit path; separately approve and configure scheduler/secrets/alerts;
   run migrations and tests through the approved deployment process; and obtain
   explicit review/approval. None of those steps is done by this local change.
