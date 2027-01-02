# Launch-scope decisions — 2026-10-15

This record captures the owner's decisions for notifications, offline learning,
account settings, media delivery, and cohorts/assignments. These are scope and
security decisions only. They do **not** authorize deployments, feature-flag
changes, provider setup, or production data changes.

## Notifications and reminders

**Decision:** Initial launch scope is the in-app notification/reminder centre
plus email. SMS and push are out of scope for this launch. The
`delivery.notifications` flag controls outbound email only; in-app notifications
are separate.

**Local enforcement:** migration `20261281177000_notification_email_launch_scope.sql`
clarifies the flag's email-only purpose without changing its off value. Migration
`20261281178000_notification_email_only_enforcement.sql` suppresses newly queued
SMS and ensures a worker never receives legacy queued SMS; the database test
covers both paths. The in-app centre remains independent.

**Still required before outbound email:** configure and verify the Resend key,
sender/domain, protected `CRON_SECRET`, worker identity and scheduler, then test
delivery end to end. `delivery.notifications` stays off until those checks pass.

## Offline learning

**Decision:** True offline playback is a product requirement; a saved copy that
must contact the server for its playback key does not satisfy it. Existing
entitlement rules remain unchanged: Plus only, at most three devices, and a
30-day save expiry.

**Local implementation and tests:** the server issues a per-save key at save
time; IndexedDB stores the media ciphertext and that key wrapped by a
non-extractable, origin-local WebCrypto key. Playback unwraps it locally without
requesting the key. Online playback uses a separate status-only request to
refresh authorization and trusted server time; offline playback uses the saved
expiry and a monotonic local clock guard. Fake IndexedDB tests cover offline key
availability, expiry, clock rollback, a server refusal after revocation, and
local deletion only after a matching server-removal response. Database tests
cover Plus/device/save revocation.

**Local page fallback (implemented and unit-tested):** a separately bundled,
static shell is pre-cached by a service worker registered only from the
authenticated `/downloads` page when `learning.offline` reads true. It is used
only after a same-origin GET navigation fails; personalized Next HTML,
API/session responses and media are never cached. Sign-out and an online false
or unreadable flag clear the shell cache and unregister the worker. A Node
in-memory Cache API/network harness now bundles and executes the worker, covering
install/activate, the exact generic-asset precache, online `/downloads`
non-caching, rejected-fetch fallback marking, API pass-through, unmarked direct
assets and successful sign-out cleanup. Lifecycle tests also ensure a false or
unreadable flag attempts cache removal even when worker lookup, messaging,
unregister or an individual cache deletion fails, while leaving unrelated root
workers alone. The normal `/downloads` page remains server-rendered. These local
tests are not evidence of target-browser support. See the ordered verification
checklist and blocked-item breakdown in [`docs/offline-learning-roadmap.md`](../offline-learning-roadmap.md).

**Still required before enablement:** the worker and shell have not been
verified in target browsers/devices. Browser storage and clocks are not
tamper-proof; a disconnected device cannot learn of revocation until it
reconnects, and deleting an IndexedDB row is not proof of physical erasure.
Keep `learning.offline` off until browser/device, expiry, revocation, clock and
erasure/evidence checks pass and `OFFLINE_VAULT_SECRET` is securely configured.
Rotation of that secret cannot revoke keys already cached on a disconnected
device.

## User profiles and account settings

**Decision:** Email changes require server/Auth-enforced reauthentication; a
client-side current-password check is insufficient. Keep
`ACCOUNT_EMAIL_CHANGE_READY=0`. Continue with the existing profile fields only
(display name, preferred language, and time zone); do not add profile fields
without an explicit purpose and scope.

**Local implementation:** the account form now posts to a readiness-gated server
route. It checks the user's sign-in methods, verifies the submitted current
password with a non-persistent Auth client, confirms the reauthenticated user ID
matches the existing session, and only then requests the email update through the
safe callback. Focused tests exercise ordering and refusal cases; this has not
been tested against a live Supabase Auth project.

**Still required before considering enablement:** keep
`ACCOUNT_EMAIL_CHANGE_READY=0`; configure and test the old-address notification,
verify delivery to both addresses, and test the deployed callback.

## File storage and video delivery

**Decision:** Cloudflare R2 remains the selected storage. Free previews require
sign-in; signed-out preview access is not in scope. Real ffmpeg-worker deployment
is deferred until a hosting target and acceptable budget are approved.

**Still required:** R2 credentials and bucket/CORS verification, a worker host
with ffmpeg, and a staff identity for the worker. No provider secrets or
production deployment are authorized by this decision.

## Dated cohorts and marked assignments

**Decision:** Every uploaded file must be scanned before it is made accessible.
Files flagged by the scanner are held for manual review. Keep both
`learning.cohorts` and `learning.assignments` off until the scanner and the
safeguarding escalation process are verified.

**Still required:** integrate and test a real maintained scanner against the
actual storage path; define fail-closed behavior for timeouts and unavailable or
indeterminate scans; and document who may access a submission and what a teacher
does when a concern is raised. The existing `platform.safeguarding_lead` control
names the platform-owner office, but the active safeguarding-owner account,
responsible human and monitored alert path must be confirmed before either flag
can be enabled. This does not change the existing child-coursework retention
rules or approve wider school retention.
