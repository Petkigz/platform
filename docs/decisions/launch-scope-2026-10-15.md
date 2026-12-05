# Launch-scope decisions — 2026-10-15

This record captures the owner's decisions for notifications, offline learning,
account settings, media delivery, and cohorts/assignments. These are scope and
security decisions only. They do **not** authorize deployments, feature-flag
changes, provider setup, or production data changes.

## Notifications and reminders

**Decision:** Initial launch scope is the in-app notification/reminder centre
plus email. SMS and push are out of scope for this launch.

**Still required before outbound email:** configure and verify the Resend key,
sender/domain, `CRON_SECRET`, worker identity and scheduler, then test delivery
end to end. `delivery.notifications` stays off until those checks pass.

## Offline learning

**Decision:** True offline playback is a product requirement; a saved copy that
must contact the server for its playback key does not satisfy it. Existing
entitlement rules remain unchanged: Plus only, at most three devices, and a
30-day save expiry.

**Still required:** design and test encrypted key availability while
offline, expiry and revocation behavior, device-clock handling, and the
erasure/evidence path for local copies. Do not describe the current path as fully
offline or enable it on the strength of this decision alone.

## User profiles and account settings

**Decision:** Email changes require server/Auth-enforced reauthentication; a
client-side current-password check is insufficient. Keep
`ACCOUNT_EMAIL_CHANGE_READY=0`. Continue with the existing profile fields only
(display name, preferred language, and time zone); do not add profile fields
without an explicit purpose and scope.

**Still required:** implement the enforced reauthentication, configure and test
the old-address notification, verify delivery to both addresses, and test the
deployed callback before considering the feature for enablement.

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
indeterminate scans; name the safeguarding lead; and document who may access a
submission and what a teacher does when a concern is raised. This does not
change the existing child-coursework retention rules or approve wider school
retention.
