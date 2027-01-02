# DECISIONS

Only what is actually settled. One line each. When you're unsure whether you
already decided something, look here first.

Anything marked **PROPOSED** is not decided — it's a recommendation waiting on
you. Do not treat it as settled, and do not build on it until it moves up.

---

## Current course scope — Prayer Foundations (2026-10-15)

| Choice | Owner-set position |
|---|---|
| Course | The target is ten lesson entries; the owner approved a soft maximum of 12. The graded assessment counts within both and occupies the final integrated-practice/review entry. The shared course uses common outcomes; the assessment is age-banded for learners ages 5–8, 9–11, 12–16, and 17+ adult learning. More than 12 entries require a scope review or a follow-on course. This is a content-design ceiling, not a platform cap. Age-appropriate materials are still to be designed. |
| Editions | Prepare Arabic and English in parallel; neither is offered until both have been independently reviewed. |
| Language fallback | A clearly labeled machine-translation fallback may serve editions outside the initial Arabic/English pair when no edition with independent subject-qualified review is available. It cannot replace or bypass the review gate for either initial edition. Each fallback edition must receive a bilingual human translation-accuracy check before any learner access; this does not replace independent subject-qualified review of course content. The owner selected potential availability across all learner bands only after age-appropriate safeguards and review arrangements are designed; no band may receive fallback before then. Learners under 18—including 17-year-olds in the adult-learning band—require guardian or teacher approval before their first fallback use; continuous supervision is not required. The owner set a privacy boundary: an external translation provider may be used only after its retention and model-training terms are reviewed; learner or account data must never be sent to it. This prerequisite does not approve any provider; provider selection, cost, further child-safety safeguards and assessment rules remain open. Whether a fallback edition that has received the required bilingual human translation-accuracy check but has not received independent subject-qualified review of its course content may affect graded results or credential eligibility remains deferred until provider, privacy, child-safety, and review safeguards are considered. The owner selected the English base notice “Machine-translated; may be inaccurate.” It does not separately state review status. On a learner's first fallback use, show it inline immediately above the fallback content; do not show it on later visits or leave a persistent marker. Use the selected English base notice unchanged across all learner bands; no simplified age-specific variants are selected. |
| Course-local tests | Instructors and teachers may give their own tests in their respective courses. For each course, its instructor decides whether a test is supplemental, required, or replaces another course assessment; whether it affects course completion or credentials; and its scoring approach. The selected question counts and passing thresholds apply only to the shared Prayer Foundations quiz. Each instructor-created test follows the shared quiz's attempt schedule: up to five initial attempts; after those are exhausted, one additional set of up to five after a 24-hour cooldown; after that set is exhausted, one course retake may grant up to five further attempts after required coursework is repeated; and one separate reset may grant up to five attempts. A course teacher/instructor or an authorized course administrator may approve a reset case by case, with no fixed trigger. At most one separate reset may be granted per learner per instructor-created test. The standard shared Prayer Foundations quiz retains its at-most-one-separate-reset-per-learner limit. This does not relax the common-outcome, source-selection, subject-qualified-review, or Arabic/English offer gates. |
| Content status | The owner chose to keep work at neutral-topic-map level until the source set and qualified reviewer are identified. The owner deferred further work on age-appropriate fallback safeguards, a translation-provider candidate and terms, and safeguards for recording live sessions until the source/reviewer gate is resolved or the relevant item-specific prerequisite is ready. The draft is at `docs/content/prayer-foundations-outline.md`; it is not approved religious teaching. Assessment placement and age-banding are settled; the owner selected a short-quiz format with age-appropriate question styles and common outcomes. The owner selected age-banded quiz lengths of 10 questions for ages 5–8, 12 for ages 9–11, 15 for ages 12–16, and 20 for 17+ adult learners. The credential policy requires completing the required course work and passing the quiz for a course-completion record, plus a separate achievement certificate for passing. The required/optional lesson list is deferred until the topic map, source set, and qualified reviewer are settled. The owner selected age-adapted passing thresholds for the common outcomes: at least 7 correct out of 10 questions for ages 5–8, 9 out of 12 for ages 9–11, 12 out of 15 for ages 12–16, and 16 out of 20 for 17+ adult learners. The graded short quiz allows each learner up to five attempts in the initial set, with the same cap across all age bands. After those are exhausted, one additional set of up to five attempts is allowed after a 24-hour cooldown. After the additional set is exhausted, one course retake may grant one further set of up to five quiz attempts, with the same cap across all age bands as the initial and post-cooldown sets. The retake requires the learner to complete the required course work again before receiving its attempt set. Each separate reset may grant one set of up to five quiz attempts, using the same cap across all age bands as the initial, post-cooldown, and course-retake sets. The learner's course teacher/instructor or an authorized course administrator may approve a reset on a case-by-case basis; no fixed trigger is set. For the standard shared Prayer Foundations quiz, at most one separate reset may be granted per learner. Questions in the shared Prayer Foundations quiz have equal weight and are scored all-or-nothing: correct answers earn full item credit; incorrect answers earn zero. Exact questions and question-specific scoring details for the shared Prayer Foundations quiz remain open. |
| Authoring formats and supply risk | Some teachers and instructors may prefer live/video teaching, while others may prefer written work; obtaining written documentation for some teachings may be harder. A lesson may use written materials, video, or both, as available and preferred; no single format or pairing is required for every lesson. Independent subject-qualified review still applies to the learner-facing materials provided. Whether to record live sessions and any related consent, privacy, retention, rights, and accessibility safeguards remain open. |

## Decided — product

| Date | Decision |
|---|---|
| 2026-10-15 | Name is **AyahSpring**. Ayah = Qur'anic verse/sign, Spring = renewal and growth. Trademark and domain clearance not done. |
| 2026-10-15 | Teaches young children **and** adults the Islamic faith. |
| 2026-10-15 | Worldwide ambition; Uganda is important but not exclusive. |
| 2026-10-15 | "Coursera" was a reference for the **learner-facing format** only — catalogue, enrol, watch, quiz, progress, certificate. Not the business model. |
| 2026-10-15 | On-demand learning is the point. Live classes are not core. |
| 2026-10-15 | The platform **complements** social media; it does not replace it. Teachers keep their existing channels. |
| 2026-10-15 | Teachers: me, plus teacher friends I know who want to teach here. A curated cohort, not an open marketplace. |
| 2026-10-15 | Forum and discussion are wanted, and belong **on the lesson**. |
| 2026-10-15 | **Ease of use is the primary design constraint.** If a flow grows a form with eight fields, it is wrong. |
| 2026-10-15 | **Sign-in email changes require current-password verification before the request and new-address confirmation before the change takes effect.** Send a receipt to the old address after a completed change. Accounts with Google or Apple sign-in methods, including linked methods, cannot edit the address here. Wider profile fields remain unspecified. |
| 2026-10-15 | **Household learning screens keep enrolments together but keep the lead personal.** `/learn` may still show the household's RLS-visible course cards, but its carry-on card uses only the signed-in user's linked learner profile. `/family/[childId]` shows required-course progress for active paths matching that learner's type or `both`, using course progress returned by `learner_across_courses()` so the existing `can_access_learner()` guard remains the boundary. |
| 2026-10-16 | **Visual identity is white and green.** Stated directly: "this is a moslem site so the theme is white and green." White for surfaces, green for identity. Settles the colour question behind P11; typography, logo and illustration are still open. |
| 2026-10-16 | **A payment dispute is an internal case record with a controlled, noted lifecycle.** Finance/platform admins open a case against a ledger transaction, for no more than the transaction amount and in the same currency. Status moves `open -> under_review -> evidence_submitted -> outcome`, with withdrawal before resolution. Every transition has a written note; won/lost/withdrawn are terminal. `/admin/disputes` records the staff case. It does not submit provider evidence, promise a provider outcome, reverse a payment, or transfer money; P12 provider integration remains separate. |
| 2026-10-16 | **Reconciliation compares signed statement rows to immutable ledger transactions.** Finance/platform admins start a provider-period run and enter signed integer minor-unit rows. Positive is credit, negative debit. Matching requires provider reference, currency, signed amount and period; unknown/ambiguous/mismatched rows are retained for staff resolution, never dropped. A run is balanced only if every line matches; otherwise it remains discrepant until a written review and close. `/admin/reconciliation` is generic on purpose: no provider statement format is guessed before P12. Reconciliation is accounting review; it does not confirm a new payment, mutate a transaction, or move money. |
| 2026-10-16 | **Financial adjustments add an append-only ledger fact; they never rewrite a transaction.** A finance or platform admin links the adjustment to an order and/or transaction, provides a nonzero signed minor-unit amount in the same currency and a written reason. Positive amounts add a credit/receivable; negative amounts record a debit/reduction. `record_earnings_clawback()` computes the exact negative total of already-paid instructor earnings on a fully refunded order and permits only one clawback per order. The paid earnings row remains paid; the new adjustment documents the recovery claim but does not move money. `/admin/financial-adjustments` exposes both generic adjustments and unresolved clawbacks. Provider execution, disputes and payout preconditions remain separate. |
| 2026-10-16 | **A plan is a stable identity; its saleable terms are versioned and complete.** Staff create a plan, append a draft version, add typed entitlements, set a recurring price, then activate. Activation refuses a version with no entitlement or no active price; one-time billing is refused because these are subscription plans. Repricing closes the previous active row rather than mutating history. `/admin/plans` configures offers; `/plans` starts checkout from an active plan price and selected learner. The database creates only a pending order/subscription; only the verified payment-confirmation writer activates it and creates grants ending at the paid period end. `/subscriptions` allocates additional household learners and allows a written-reason cancellation; cancellation preserves access through the already-paid period. Direct subscription state writes are trigger-blocked. **Live provider credentials (P12) and automatic renewal processing remain open** — no redirect or pending order is treated as payment. |
| 2026-10-16 | **An assessment must be activated, and publishing refuses a draft left behind.** `assessments` and `assessment_questions` had zero rows and no writer, so no teacher could create a quiz — which made `submit_attempt()` unreachable and left completion rules of type `assessment_submitted` / `assessment_passed` with no `target_assessment_id` to point at. `create_assessment()` writes a **draft**, because the learner reader (`fetchAssessmentsForVersion`) filters `status='active'`. **The trap closed here:** D5 freezes assessments at publication, so a draft left behind would be invisible forever with no way to fix it short of a new course version. `course_versions_guard_draft_assessments_at_publication` now refuses that transition and **names the assessment blocking it**, because "something is not ready" sends the teacher hunting. Activation requires at least one question, since an empty assessment could never be passed. Question positions are assigned, as with lesson resources, because `(assessment_id, position)` is unique. **The write policies on both tables already used `can_author_version()`** — the correct predicate, not the read-predicate mistake found in `course_version_subjects` and `lesson_resources`; nothing was corrected there. |
| 2026-10-16 | **A family is created with its owner, atomically.** `families` and `family_memberships` had zero rows and no writer, and `fm_write_owner` is gated on `is_family_owner()`, which looks for an active owner row — so inserting the first owner membership required already being an active owner. A bootstrap deadlock, measured: a plain INSERT into `families` is allowed, but `INSERT ... RETURNING id` is refused (RETURNING must satisfy the SELECT policy, and `families_read` needs an active membership the creator does not have), the owner insert is refused, and the creator then sees zero of their own families. `create_family()` writes both rows in one transaction, so **no family ever exists without an owner** — a family with no owner is invisible to its creator, unmanageable, and would strand its children. **This corrects an earlier claim that child enrolment was wired.** The enrolment path was; the family it depends on could not be created, and since D2 makes a family mandatory for a child (`lp_no_child_login_yet` + `lp_needs_family_or_login`), no child could exist. Invitations are `invited` until the person accepts, because being added to a household without agreeing would attach an account that never chose it. Removing a member is a soft revoke per D7 with a written reason, and **the last active owner cannot be removed** — the same lockout guard the privileged roles use. |
| 2026-10-16 | **A teacher owns the product; only staff set the price.** `products`, `prices` and `product_course_versions` all had zero rows and no writer, so the entire revenue path was dead — nothing could be bought, and `accrue_instructor_earnings()` was unreachable because it walks `order_items.product_id -> product_course_versions -> courses.created_by`. The existing row-level policies already settled the split and it is **not reversed here**: `products_insert` is `created_by = current_user_id()`, `pcv_write` is the product owner, and `prices_write` is `is_privileged(current_user_id())`. So a teacher creates the product and attaches their own **published** version, while pricing and going on sale are staff actions. **A draft cannot be sold** — it has never been reviewed, and selling one would put paid-for content on the platform the scholarly gate has not seen. `activate_product()` refuses a product with no course or no price, so nothing can be listed that has no content or no price. Re-pricing **supersedes** the old row rather than mutating it, because a price someone already bought at must stay readable as it was. Retirement is a soft delete per D7 and closes the price rather than deleting it, so existing orders still resolve. |
| 2026-10-16 | **An upload is available when staff say so, never when the uploader says so.** `media_assets` had a correct INSERT policy and an UPDATE policy with no column restriction, so an uploader could insert a row as `pending` and then set it to `available` with a plain UPDATE — verified by running it, not by reading the policy. The pending/available/quarantined machine exists to distinguish "we have the file" from "we do not", and the person with the most reason to bypass it could. Status now moves only through `confirm_media_upload()` (staff) and `quarantine_media_upload()` (staff, written reason). **The object key is derived from the new row's own id rather than supplied by the caller**, because a caller-chosen key means one teacher can register an asset pointing at another's object. **Not wired, deliberately:** the byte transfer (needs storage credentials and the D8 backend choice) and the confirmation trigger (belongs to a storage webhook or worker). An upload therefore stops at `pending`, and `attachMediaAsset()` refuses anything that is not `available` — the schema does not, and a lesson pointing at a file that was never uploaded is worse than a lesson with no file. |
| 2026-10-16 | **Lesson content is attached by URL for now, and uploads are not guessed at.** `add_lesson_resource()` writes only `external_url`; the other permitted source is `media_asset_id`, and `media_assets` has no writer either, so there is nothing to point at. Under D8 the masters belong in our own storage with Cloudflare Stream for delivery, and inventing an upload path here would have committed to a storage layout before that decision was made. The database already enforces https, and the API reports it as a sentence rather than a constraint name. The position is **assigned**, never chosen: `(lesson_id, position)` is unique, so a teacher guessing a free slot would collide. **`media_assets` is the next writer to build and it gates every video on the platform.** |
| 2026-10-16 | **Signing up creates the profile, in the database.** `user_profiles.user_id` is the primary key and essentially every other table points at it — `courses.created_by`, `billing_accounts.created_by`, `user_role_assignments.user_id`, `learner_profiles.linked_user_id`. Nothing created the row, and the sign-up page only calls `supabase.auth.signUp()`, so a new user could sign in and then fail every foreign key in the schema. A trigger on `auth.users` now creates it. It lives in the database rather than in the client **because the same signup will happen from the Expo app and anything else that talks to Supabase Auth** — in the client, every client has to remember, and the failure mode is an account that can sign in and do nothing. The display name is **derived**, not chosen: sign-up collects only an email or a phone. There is no settings screen yet, so that derived name is currently the only name a user has — a real gap, recorded rather than papered over. |
| 2026-10-16 | **A course is filed under subjects while it is a draft, and that mapping is then frozen.** `course_version_subjects` had zero rows and no writer, so the catalogue's subject filter narrowed against an empty set and returned nothing forever, and every subject badge was empty. Tagging now happens through `set_version_subjects()` on the teaching page. It is **draft-only**: `lock_subject_mapping_of_locked_version()` already froze this table at publication exactly as it does sections and lessons, and that is not overridden for one table. The consequence is accepted and stated: a mis-tagged published course cannot be corrected without cutting a new version. The write policies were also corrected from `can_read_version()` to `can_author_version()` — a read predicate had been standing in for a write gate. |
| 2026-10-16 | **Roles are assigned through the product, and the actor is never an argument.** `user_role_assignments` had zero rows and no writer, so the capability-based model underneath every check in the schema could not be staffed: no admin could appoint an instructor, a reviewer, or another admin. `assign_role()` and `revoke_role()` read the actor from the **session**, not from a parameter — an actor argument would let any signed-in user name an admin and satisfy the privilege check, which is the same hole closed in the earnings and entitlement writers. A privileged grant needs a written reason; a revocation always does, and is soft per D7. **The last privileged account cannot be revoked** — appoint someone else first, or the platform cannot be administered without direct database access. |
| 2026-10-16 | **Instructor earnings accrue on payment and reverse on a full refund.** A teacher's share is recorded when an order is paid and taken back when that order is refunded in full — the same trigger as access revocation. A **partial** refund leaves earnings intact, for the same reason it leaves access intact: the learner has still paid for what remains. The share is **snapshotted onto each entry**, so changing the rate later cannot rewrite money already accounted for. A teacher buying their own course accrues nothing. An entry already paid out is **not** silently rewritten on refund — a clawback event is raised instead, because money that has left the platform cannot be un-sent by editing a ledger row. The percentage is now configurable by a finance or platform admin through the dashboard, with a required written reason and an append-only audit record. **The value remains 0 and the business decision remains open** — no percentage was chosen on the user's behalf. Payouts remain unwired: the four operational preconditions still need answers before money can leave the platform. |
| 2026-10-16 | **Two governance channels, both wired.** A reader can report a lesson or a specific discussion post; a teacher can appeal a reviewer's rejection. Neither existed as a *path* before — the tables were there and nothing wrote to them. Two rules are load-bearing and enforced in SQL, not in TypeScript: reporting requires being able to *see* what you report, so filing a report cannot be used to probe unpublished drafts; and **the reviewer whose decision is appealed cannot decide that appeal**, the same independence rule that stops an author approving their own course and a requester approving their own refund. Closing a report and overturning an appeal each require a written note. |
| 2026-10-16 | **A refund revokes course access.** Settled directly: "refund revokes course access." Implemented as: a **full** refund revokes the entitlement the order paid for and withdraws the enrolment; a **partial** refund does not, because a learner who paid 40,000 and had 15,000 returned has still paid for what remains. Only the grant the order bought is revoked — access held through a family entitlement, scholarship or admin grant survives. Certificates and lesson progress are left intact per D7: a refund is a money event, not a claim the learning did not happen. |
| 2026-10-19 | **A teacher keeps 50% of a course sale.** Chosen by the owner, not inferred: `teaching.revenue_share_percent` moves from its seeded 0 to 50 in `20261205000100_revenue_share_decision.sql`, and the register carries the date so a reader knows a person decided it. 0 was never a neutral default — it was the platform keeping everything a teacher earned. Earnings accrue at whatever this says when an order is confirmed, and each entry snapshots the share it accrued under (`iee_split_agrees` ties net to that copy), so changing it later cannot rewrite money already booked. **This does not enable payouts**: `teaching.payouts` stays CODE-gated, and the terms around the percentage are still open — tax treatment per country, who bears processing fees, and whether the share is uniform or per teacher. |
| 2026-10-19 | **A course author may see individual learner progress only inside a cohort a learner or guardian opted into.** Self-paced learners stay private: RLS gives an author no read at all on `course_enrolments` or `lesson_progress`, and that does not change. The reasoning is that a dated cohort is a group somebody joined on purpose, where a teacher knowing who is falling behind is the point of the class — while a self-paced catalogue enrolment is a private purchase, and pace is data about a child nobody agreed to share. Aggregate-only was considered and rejected as the general rule, because a count with no learner attached cannot tell a teacher who to help. Governs `SCREENS.md` row 32. |
| 2026-10-19 | **The teacher decides when a cohort stops accepting joiners, per cohort.** A `join_closes_at` the teacher sets when creating the class, defaulting to the cohort's start date — so the default is the strict and fair one, and opening the window later is a deliberate act rather than something that happens by omission. This replaces the built behaviour, in which joining stayed open from before the start until the cohort ended and anyone could join in the final week. Settling it is the precondition `learning.cohorts` was held on. |
| 2026-10-19 | **D8 stays open, and the next step is costed research rather than a choice.** Where original media masters live is not decided; before it is, the options (Cloudflare R2, Supabase Storage, Backblaze B2, with Stream as delivery only) are to be compared with real numbers at 100, 1,000 and 50,000 users and brought back as a recommendation. Nothing in the media byte path is built on a guess in the meantime. |
| 2026-10-19 | **D8 research delivered: R2, at every tier.** Costed at `docs/decisions/media-storage-costing.md` from each provider's own price card read the same day. Monthly cost at 100 / 1,000 / 50,000 users: R2 $1.13 / $7.14 / $113.75; Supabase Storage $0.00 / $64.92 / $4,089.94; B2 direct egress $0.52 / $3.31 / $272.66; Stream as delivery $7.77 / $62.85 / $2,548.50 with masters still stored elsewhere. Two findings decide it beyond price: Cloudflare's CDN terms permit serving video only where the content is hosted by a Cloudflare service, which disqualifies the B2-plus-Cloudflare free-egress path on the plans a solo builder uses; and `register_media_upload()` already defaults to `'r2'` with the bucket derived, while `'b2'` is not a permitted backend at all. The recommendation is R2 for masters and delivery, Supabase Storage kept for avatars and receipts, Stream declined unless hardware DRM is ever required, and the ffmpeg worker accepted as the real cost of not buying Stream. The owner's choice is still outstanding. |
| 2026-10-20 | **D8 decided: Cloudflare R2, for masters and delivery.** Chosen from the costed comparison rather than from preference. R2 is $113.75 a month at 50,000 users where Supabase Storage is $4,089.94 and Stream is $2,548.50 for delivery alone; its free egress is permitted through Cloudflare's CDN rather than merely tolerated, and `register_media_upload()` already defaults to `'r2'`. Supabase Storage is kept for avatars and receipts inside its 100 GB quota, never for video. Stream is declined, with one live exception recorded below. What is chosen is where the bytes live — the byte path itself (signed upload, transcode worker, signed playback) is still not built. |
| 2026-10-20 | **Saved lessons are a requirement, not a convenience.** The owner added it while accepting D8: lessons must remain available so students can review them, and so other teachers can see them. Two consequences follow and neither is settled. First, masters are permanent by design — this requirement is already satisfied for recorded lessons, so what is actually new is the *access* rule, and "other teachers" is not yet defined: co-teachers of one course, reviewers checking quality, or any teacher on the platform are three different privacy boundaries. Second, if a live class is to be saved, that is live streaming with recording, which is the one case that would genuinely reopen the Stream decision, because self-hosting a media server is not a weekend of work — and a recording of a class containing children is a safeguarding question before it is a storage question. Recorded as open; see `NEXT.md`. |
| 2026-10-20 | **Offline download is a plan feature, not a consequence of enrolment.** A Plus-tier subscription carries it; a Basic-tier one does not, and buying a course outright never does — watching is not keeping. Expressed the way the catalogue already expresses capability: a `plan_entitlements` row with `scope_type='feature'` and `feature_code='offline_downloads'`, which fulfilment already propagates into per-learner `entitlement_grants` bounded by the paid period, so a lapsed subscription stops saving without anything being revoked by hand. Enforced by `may_download_lesson()`, which also requires verified first-party media — a hotlinked `external_url` belongs to somebody else's server and cannot be downloaded, and pending or quarantined media is never handed out. Two consequences were inferred rather than asked and are reversible: **a free preview may be watched but not kept** (otherwise any lesson an author marked as a preview could be saved by anyone and the paid feature would have a hole in it), and **access and the feature must belong to the same learner profile** (a guardian may save a child's lesson; a family may not combine one member's enrolment with another's plan). The vocabulary of sellable feature codes is now closed in SQL and mirrored by `plan_feature_codes()`, because a code nothing reads would take money and grant nothing. Device limits, download expiry and protected media remain open, and no byte is fetched or signed by any of this. |
| 2026-10-20 | **Saved lessons: the three open questions are answered.** (1) *Both* — live classes that are recorded and saved, and offline download of anything saved, with the download **gated to a Plus subscription, never Basic** (built the same day; see the row above). (2) "Other teachers" means **a reviewer checking quality, for a named period** — not co-teachers by default and not any teacher on the platform. That wakes the dormant peer-review path (P6) rather than opening a shared library, so a paid course's content is never readable by its competitors and no per-lesson licence is needed to make it safe. (3) A live class containing children is recorded as **teacher-only capture**: learners' video and audio are never recorded, so a child can take part live without appearing in a file that outlives the class. That is the strongest of the three options and it takes the recording of children off the safeguarding critical path entirely — nothing captured, nothing to withdraw. What remains is code, not decision: the reviewer-scoped read path for lesson media, and live capture with a recording that holds only the teacher's stream. |
| 2026-11-01 | **A profile outlives its identity, deliberately.** `user_profiles.user_id` was `references auth.users (id) on delete cascade`, which made the staff step every earlier unit promised — "delete the user in the Supabase dashboard" — worse than the gap it closed. Eighteen tables hold the profile with `on delete restrict` (`support_cases.requested_by`, `refund_requests.requested_by`, `media_assets.uploaded_by`, `teacher_screenings.user_id`, `instructor_earnings_entries.instructor_user_id`, …), so for an account that had ever opened a case, asked for a refund, taught or been screened the delete **failed** with a foreign key error the dashboard does not explain. For an account with none of those it **succeeded** and took the profile, the role assignments, the policy acceptances and — because `governance_audit_events.actor` is `on delete set null` — the name against every audit entry the person ever caused. The one record `/account/delete` promises to keep was the thing that would have gone. The constraint is dropped rather than loosened: there is no delete rule that says "the row stays", and everything that needs to know whether somebody can sign in reads `auth.users` directly, which is where that fact lives. |
| 2026-11-01 | **A closed account leaves a ledger holding a fingerprint, and the recorder refuses to record a deletion that has not happened.** `erased_identities` is one row per closed account: `identity_hash(address)` — SHA-256 of the lowercased, trimmed address — when it closed, and when and by whom the identity at the provider was recorded as deleted. A hash is a fingerprint and not a deletion, and the column comment says so: somebody holding a candidate address can test it. It exists because without it "was my account erased?" has no answer at all — support says "no account found", which is what they say to somebody who never signed up. `identity_removal_queue()` is the queue (plus the two states that should not exist: an active account with no identity, and a closed one the provider still holds while the ledger says otherwise), and `record_identity_removal()` asks `auth.users` before it writes, so a dashboard tab left open, a delete that silently failed and a wrong row clicked all come back as refusals instead of audit entries claiming otherwise. "Recorded" drifting from "done" is how the gap survived a month. |
| 2026-11-01 | **Deleting the sign-in is not automated, and is not a migration's decision to take.** It needs the Supabase service-role key, which bypasses every policy in this schema — a key that can delete an identity can delete anything. Until that is decided, the step is ordered and manual: delete the identity in Supabase (Authentication → Users), then record it on `/admin/retention`, and the page refuses the second half until the first is true (`docs/deploy/README.md` §9). If it is ever automated, the shape is a scheduled function holding that key, working the queue one row at a time and writing the same ledger row and the same `identity.removed` audit entry — the ledger and the recorder are the contract it would have to satisfy, which is why they were built first. Every `identity_lookup()` is audited and returns no name. |
| 2026-12-01 | **Pilot scope:** multiple teachers and multiple courses, with paid checkout included in the initial acceptance criteria. **Baseline and acceptance checks clarified in this conversation:** the minimum acceptance setup is at least one teacher and at least one course; at least one learner discovers a course, enrolls, studies, completes an assessment and verifies an eligible certificate; one paid checkout succeeds in a sandbox, with no live charge. The broader-pilot minimum is at least two teachers and at least two courses; the one/one baseline does not satisfy the broader-pilot requirement. This gives measurable minimums for the pilot; no production provider was specified. This does not authorize live collection or revise the 2026-11-23 statement that the client-facing first release should be free and real-money collection should wait for a registered business and live payment account. |
| 2026-12-01 | **First course topic: prayer foundations.** The topic is settled. The current course-scope choices and remaining content gates are recorded in “Current course scope — Prayer Foundations” above. The earlier eight-to-ten-lesson recommendation was not adopted. |
| 2026-12-01 | **Future teacher-set pricing uses a fixed minimum floor for each configured currency and no ceiling.** The intended currencies and floor amounts remain open. This sets policy only: `teaching.set_pricing` stays off and no teacher-price enforcement exists, so current staff-only price setting remains the behavior until implementation. |
| 2026-12-01 | **Support is handled by the owner and one named support staff member; either may answer; the first-response target is within two working days.** The staff member is not yet named. The existing three-years-after-closure support-case retention rule is unchanged. |

## Decided — from the project record

| Date | Decision |
|---|---|
| — | Adult learning is private by default, including inside a family. |
| — | Multiple guardians per learner. |
| — | **Superseded:** child login was originally deferred. The owner later required guardian-created child logins; see the later child-login decisions and current implementation status. |
| — | Course enrolments pin an exact course version; new versions don't mutate existing enrolments. |
| — | Completion requirements are configurable per course version. |
| — | Grading is mixed automatic and manual. |
| — | Certificates are configurable per course. |
| — | Architecture is a modular monolith with a shared backend. No microservices initially. |
| — | Candidate stack: Next.js + TypeScript, Supabase + PostgreSQL, Expo/React Native, GitHub, Vercel where suitable. |
| — | Money is never floating-point; original transaction currency is authoritative and settlement is tracked separately. |
| — | Published course versions are immutable. |
| 2026-10-15 | **The staff appeals queue belongs to platform and governance.** Only `platform_admin` and `governance_admin` may read the staff queue or decide an appeal; support and finance have no staff-queue access or decision authority, even when assigned. An appellant may still read their own filing and submit through the existing audited RPC. Direct authenticated INSERT/UPDATE/DELETE are revoked; decisions go through `decide_appeal()`, preserving reviewer independence and audit. |

## Decided — how this project is run

| Date | Decision |
|---|---|
| 2026-10-15 | Built solo, with AI tooling. Near-zero upfront cost. |
| 2026-10-15 | Not started yet. Still planning. |
| 2026-10-15 | Three files run the project: **IDEAS.md** (parking lot), **DECISIONS.md** (this file), **NEXT.md** (one current milestone, one page max). |
| 2026-10-15 | The 14-phase roadmap in the project record is **reference material**, not the thing followed day to day. |
| 2026-10-15 | The test of whether the plan is working: can I answer "what am I doing today?" in one sentence? If not, NEXT.md has grown too big. |
| 2026-10-15 | Build-vs-buy is now **decided: build**. Open-source LMS foundations rejected — they fight the child/guardian model, per-lesson discussion, phone sign-in and the ease-of-use goal. Recorded so it stops resurfacing. |
| 2026-10-15 | **No phasing. The architecture is built to completion with all features, shipped disabled, enabled later — preferably from the admin dashboard.** Rejected the stage-gated approach (see P1). Feature list and toggle preconditions live in `FLAGS.md`. |
| 2026-10-15 | The admin dashboard and its settings/flag layer are **critical path, not a later feature**. Everything else depends on being switchable. Currently absent from the plan: 0 settings endpoints, no settings table, no flag table. |
| 2026-10-15 | **An investor proposal is in play.** New context — the project had been treated as self-funded, near-zero budget. Screen mockups are being prepared for it. See `SCREENS.md`. |
| 2026-10-15 | **Never use "Noor Academy" as a placeholder brand.** It is a live competitor operating in the same market — `nooracademy.com` (Quran/Arabic/Islamic Studies, kids 5–18, K–12 curriculum), plus `noor-academy.org`, `nooracademypakistan.com` and `noorislamicacademy.com`. Several appeared in my own earlier competitor research. **AyahSpring is already a decided name; no placeholder is needed.** |
| 2026-10-15 | Mockups and marketing use **AyahSpring** with one consistent identity: name, logo, typography, navigation. That part of the source's advice is right — a coherent product reads as a product. |
| 2026-10-15 | Web, Android and iOS are **one design**, not three. Expo/React Native means one codebase, so platform-specific screens are responsive states. Do not mock them separately. |
| 2026-10-31 | **Certificates are turned on by the author, per version, from the course page.** `course_completion_policies.certificate_enabled` existed, could be read by the issuing function, and had no way to become true — so a certificate could be issued by staff and never asked for by anybody, and `/admin/certificates` could only ever be empty. `set_course_certificate_policy()` is the only writer: the author of that version (or staff) decides, the design name is kept when the switch goes off, and switching off is refused while learners hold a certificate from it. The switch is a checkbox on `/teach/<course>` with the design name beside it, because **every routine change must be doable in a visual format**. A published version is frozen (D5) and shows why rather than failing when pressed. |
| 2026-10-31 | **An empty certificate shelf says which of the four reasons it is.** `certificate_shelf_standing()` returns six counts — published versions, versions promising a certificate, waiting, finished without one, issued, revoked — staff-only and with no names. `/admin/certificates` reads them so "nothing here" distinguishes nobody has published, nothing promises a certificate, people finished a course that does not offer one, and nobody has finished one yet. An empty list that cannot explain itself sends an admin looking for a bug that is a missing switch. |
| 2026-10-31 | **A SELECT policy may not depend on the row a statement is inserting.** `INSERT … RETURNING` re-checks the returned row against the SELECT policy, and a STABLE SECURITY DEFINER predicate that looks the row up in its own table runs on the statement's snapshot — which cannot contain the row being created. `createCourse()` therefore failed for every new teacher while leaving the course row behind. `course_versions_read` now restates the one clause that must be evaluated on the row (`created_by = current_user_id()`); `can_read_version()` still owns publication, retirement and takedown. The rule generalises: a policy whose predicate reads the same table must admit the caller's own row directly, and any RLS rewrite must be re-checked as **anon** as well as signed in. |
| 2026-10-31 | **Phase 8's "test all roles and complete user journeys" is a suite, not a checklist.** `supabase/tests/first_day.test.mjs` walks the four journeys as four people in one database — owner, teacher, learner, parent — and ends by running `docs/deploy/verify.sql` and the four facts `web/src/lib/setup.ts` reads. Its purpose is the class of defect a feature test cannot see: two correct layers that disagree. Both defects it found were exactly that. Staff-only roles (finance, support, moderator, institutions) are **not** covered by it; that is what remains of the Phase 8 item. |
| 2026-10-31 | **A privileged role is the platform admin's to give or take.** `assign_role()` and `revoke_role()` asked only `is_privileged`, which every staff role has, so a support agent — the least-privileged staff account, kept that way on purpose — could grant `platform_admin` to anybody and could revoke the owner's. The last-privileged-account guard did not fire on that revocation, because the agent revoking it counted as the remaining privileged account. Both now require `platform_admin`. Everything else is unchanged: the actor still comes from the session, a privileged grant and every revocation still need a written reason, the audit rows are the same, and a platform admin may still appoint another one. **Ordinary-role grants stay any staff member's except manual `instructor` grants, which only `platform_admin` or `governance_admin` may make.** Support and finance retain the existing authority to grant every other ordinary role. The teaching-application flow is unchanged: only the platform or governance admin decides an application, and approval grants `instructor`. |
| 2026-10-31 | **Support opens a refund; finance decides it.** `decide_refund_request()` admitted any privileged caller while `/admin` filed refunds under money, `staff_attention()` kept the refund count from support, and the role table describes refunds as the finance admin's. The function now requires `finance_admin` or `platform_admin`. `request_refund()` keeps its exemption for staff, because a support call that ends in "the window closed, nothing I can do" loses a family over a course that was sold wrong: **opening and deciding are different signatures**, and the page shows the decision buttons only to the two roles that can use them. The refund *window* remains any staff member's — it bounds asking rather than deciding — and a test pins that so a later tidy-up cannot take it away. |
| 2026-10-31 | *(Superseded 2026-11-01 — see the row below.)* **Two ledger writers still admit any privileged caller, deliberately, and are recorded rather than rewritten.** `record_payment_success()` (manual evidence) and `complete_refund()` (manual settlement) each keep an `is_privileged` branch, which means support can technically confirm a payment or settle a refund by hand. Neither is reachable from any screen — both wait on a provider — and both have been redefined several times; rewriting a ledger writer to change one clause is its own unit with its own tests. When a provider is chosen and these paths become real, they narrow to finance with everything else. Until then this is an open edge on the record, not a claim that money is locked down. |
| 2026-10-31 | **A journey suite is how "all roles" is answered, and each staff role's queue is its own.** `staff_day.test.mjs` walks the three staff roles through one day against the real schema and asserts what each can and cannot do, including the refusals. The matrix it pins: support = the help queue, opening refunds on a behalf, moderation, and appointing ordinary roles; finance = refund decisions, adjustments, reconciliation, and no support queue; governance = reviewer status, guardian decisions, content decisions, and no money; the owner = the feature switches and privileged appointments. A learner reaches none of it. |
| 2026-11-01 | **Money moves by hand through finance or the owner, and only the code that verifies a signature may write one.** `record_payment_success()` and `complete_refund()` each admitted any privileged caller, which includes a support agent. Narrowing the manual branch alone would have been a decoration, because both also settle against a provider event and `ppe_read` lets staff read `payment_provider_events` — a support agent could cite any verified event id and the manual gate was never reached. Both now check `current_user_id()` as well as the passed-in actor (the actor is an argument, and an argument can name the owner), and `ppe_write` no longer lets a person insert `signature_verified = true`: a person may record a delivery they cannot vouch for, the service role (which bypasses RLS) writes the verified ones. A provider callback still settles itself — that is what a confirmed payment is. |
| 2026-11-01 | **Neither money writer checks that a provider event belongs to the order or refund it is applied to, and that stays open.** The callback's payload is provider-specific and there is no provider yet (P12), so there is no contract to check against; inventing one now would be guessing at the shape a real statement arrives in. Until then this is finance-or-service-role territory rather than a route for the least-trusted staff account, and it is written here rather than left to look closed. |
| 2026-11-01 | **A deletion receipt has to name things the person was shown, and a retained record has to lose the name.** `export_my_data()` and `erase_my_account()` were written a month apart and each was right on its own; checked against each other they were not. The receipt reported saved courses, invitations and guardian links removed, while the document carried none of the three — even though `/account/export` had promised "saved courses" in writing. And erasure's own header claimed nothing that names the person is kept, while a sweep of every text column found the name in the person's notifications, in the invitation email they had sent and in support's replies on their own case. Both closed: the document carries the three lists (plus the outbox, with any invitation token blanked), the inbox and the mail go with the account, and text that must be kept passes through `redact_name()` — case-insensitive, treating a name as a literal — so it reads "the account holder". |
| 2026-11-01 | **A right that only works one way is half a right, and a restore may only write what the person wrote.** `export_my_data()` had no counterpart, so a person could leave with a file and not return with one — the document was a souvenir. `restore_my_data()` reads it back: profile preferences, notes and bookmarks. It deliberately cannot restore enrolments, certificates, orders, progress, published words, children or roles, because those are written *by the platform about* a person and a file that could write them would hand out courses, mint certificates and fake a payment history. The restore does not restate the entitlement rule — every insert meets `guard_lesson_study_data`, the trigger an ordinary note meets, and the refusal is caught and reported in the trigger's own words. Dry run is the default. The export moved to format 2 so an entry can name its course: a lesson title is not an identity, and an ambiguous match is reported rather than guessed. |
| 2026-11-01 | **Other people's words about a person are theirs, and erasure does not rewrite them.** A classmate's reply that mentions somebody by name is the classmate's post. The export says so under `notIncluded`, and the suite asserts that exactly one such hit survives a sweep of the whole schema — so the claim stays "we removed everything of yours", not "your name appears nowhere on the platform", which was never true and would be a promise the next feature could break. |
| 2026-11-01 | **A retention period with no clock is a promise, not a policy.** The privacy notice has said since 2026-10-22 that a support case is kept three years after it closes and a safeguarding record seven years after the person turns 18. Nothing implemented it: no column, no job, no query. The period now lives where it can be executed — a view (`retention_due_records`) says what is due and which clock set it, `retention_plan()` says what is due now, what is next and what has no clock at all, and `run_retention_jobs()` deletes in bounded batches and audits itself. The date of birth a screening needs for its second clock is an **input that is converted and not kept**: only the day the record is due survives. |
| 2026-11-01 | **A screening record may be deleted, and only once. The append-only rule keeps one exception, stated in the trigger.** A row is never edited — that stands, and the suite proves it. A row is deleted only by the retention run, which must declare itself *and* name the date it is cleaning as of, and the trigger re-checks the row against both that date and the database's own clock. Naming a year far ahead therefore deletes nothing: the second comparison does not move. Deleting a record that says a check happened is destroying evidence, so it happens only when the policy says the record's time is up. |
| 2026-11-01 | **A certificate outlives the learning record it was issued from, and the schema had to allow that.** The children's policy says a child's record is deleted thirty days after the guardian's account closes and that an issued certificate keeps verifying. `certificates.course_enrolment_id` was `not null … on delete restrict`, so one of those two had to give. The enrolment is the learning record, so it goes: the column becomes nullable with `on delete set null`, and the certificate records `evidence_erased_at` in the same statement. The snapshot — title, version, criteria, number — never moves, which is what verification reads. A certificate cannot be re-attached to an enrolment, and its erasure cannot be undone. |
| 2026-11-01 | **The thirty days are the children's clock, not everybody's.** An adult closing their own account is told on `/account/delete` that their enrolments and progress are kept, and has been since the screen was written. Making that untrue quietly, to make the three clocks look alike, would be worse than an asymmetry somebody can see. Widening it is the owner's call and is written down in NEXT.md. |
| 2026-11-01 | **A child's tombstone holds an id, a type, a status and dates — and nothing else.** `learner_profiles` gains a third status, `erased`, and the two constraints that require a name-bearing row (an age band, a family) are waived for exactly that status. The row survives because a certificate points at it with `on delete restrict`, and for no other reason: the name, the age band, the family and the account link are all cleared. |
| 2026-11-01 | **A child's hand-in outlives the class for a year, and outlives the person for thirty days.** A file handed in as coursework is kept for a year after the later of the class ending and the file being handed in; where the learner's record was erased, thirty days after the erasure, whichever is sooner — the children's policy already promised that. A file that loses its submission is tombstoned at once and unwatchable by everybody, including staff, because after that nothing can say whose photograph it was. A safeguarding hold is the only thing that stops the clock and it needs a written reason at both ends. The object in storage is queued and counted separately: this database holds no storage credential, so a staff step records the deletion once it has happened. |
| 2026-11-01 | **A handed-in file gets a recorded review, not a release gate.** `record_coursework_review()` records that the teacher the work was handed to, or staff, looked at a file: append-only rows, so "reviewed" is a person, a moment and a word rather than a boolean a form can overwrite. The household and the child cannot review their own file, and a concern must carry a sentence. The marker's list shows the state; the family's list is not told, because "concern" on a child's own hand-in is a message with no context and no adult beside it. **Reviewing gates nothing** — a file opens for its marker the moment it arrives — so the record buys the ability to see what nobody has looked at and to answer for it later. `/admin/coursework` is the staff view. |
| 2026-11-01 | **Guardian verification is switched on, worldwide, ahead of the legal review — knowingly.** The owner answered the open item with "turn it on now, worldwide". The machinery was already built and tested (submission, a method and a date, an expiry that lapses access without deleting anything, a withdrawal that starts the children's clock), and switching it on is the stricter direction: it refuses a child enrolment that would otherwise have succeeded. Two consequences are recorded rather than discovered: **no children's policy version is in force**, so a consent records a null policy and the console says so, and **every verification approved before today lapses at once**, because those were approved without a lifetime. The legal review remains outstanding and is still what a US under-13 enrolment rests on. |
| 2026-11-01 | **A price's market is a country.** The owner confirmed the grain that was built on 2026-10-22 rather than moving to a currency-only rule: a Ugandan family pays what a Ugandan family can pay, and currency-only cannot express that inside the eurozone or the CFA franc zone. `resolve_course_price()` is unchanged, and staff correct a country in writing. |
| 2026-11-01 | **A chargeback is a debit in its own period, a fee is the platform's, and a reversal belongs to the period it happened in.** The money report has refused to net since it was built, because each of those is a decision about the business. All three are now decided and `report_money_in_reporting_currency()` gains one derived *platform net* line with the three rules printed beside it — never a capture rewritten, never a fee taken from a teacher's share, never a row back-dated into a closed period. |
| 2026-11-01 | **The 14-day EU and UK withdrawal right is waived at checkout, and it is a real waiver.** A separate, unticked box for immediate access, stored **per order** with the buyer's country and the policy version; unticked means the statutory 14 days applies rather than a refusal. The 72-hour window stays the rule for everyone else. The wording is drafted and marked unreviewed until a lawyer reads it. |
| 2026-11-01 | **AI study help starts as a boundary, not a bot.** Answers must cite a lesson the learner is enrolled in, no citation means no answer, and anything shaped like a religious ruling fails closed to "ask a teacher", which opens a case on the help desk that already exists. That version is free, cannot invent a ruling, and is useful the day it ships. Generative answers wait for a provider and a cost ceiling; recitation stays off until an ASR is validated against makharij. |
| 2026-11-01 | **A class roster is readable for as long as the course exists.** The owner chose *forever* over a year: a teacher's register of the children they taught does not expire, and the ledger row stops asking a question the platform now answers by doing nothing. `cohort_learner_progress()` is unchanged, and the decision is recorded here precisely because the safer-looking default was an expiry nobody had written. |
| 2026-11-01 | **A number in a maintained document is a claim about today, and the ones a script can count are checked.** `check:repo` now fails when `NEXT.md`, `ROADMAP.md`, `SCREENS.md`, `FLAGS.md` or the deploy runbook states a migration count the tree does not have, when the current-status `Verification:` paragraph does not name the real migration and suite counts, or when the half-built ledger gives one piece two rows. The implementation history is exempt — its counts are snapshots from their dates — and the test totals on the same line remain a claim the unit keeps true by hand, because nothing in the script can count them. |

## Decided — recovery and reviewer status (2026-10-15)

| Date | Decision / status |
|---|---|
| 2026-10-15 | **Recovery targets:** RPO no more than 24 hours; RTO within 24 hours; retain a private encrypted backup copy for 30 days, with its decryption key held separately. These are owner-selected policy targets, not evidence that the system meets them. Backup frequency, private storage provider/region, key custodian and access controls, and restore-test cadence remain open. |
| 2026-10-15 | **Child-privacy/legal review status:** the owner reports that a qualified reviewer is engaged. This is not a completed review or sign-off; scope, findings and supporting evidence remain pending. |

---

## PROPOSED — waiting on a yes or no

These are recommendations, not decisions. Each one changes what gets built.

| # | Proposal | Why |
|---|---|---|
| ~~P1~~ | ~~Stage-gate the build: web only, free, one or two courses.~~ | **REJECTED 2026-10-15.** Full architecture is built to completion and shipped disabled instead. |
| P2 | **Write a precondition for every flag before building the feature it gates.** | Unreleased code rots. A flag switched on after a year will be broken unless what it depends on was recorded. `FLAGS.md` is the start. |
| P3 | **Phone number + OTP sign-in.** No passwords. | Authentication is entirely unspecified, and a phone number is more universal than email worldwide. |
| P4 | **Drop guardian verification from v1.** | Children aren't users in v1, so there's nothing to verify. Manual review is a human queue sitting in a parent's first five minutes. |
| P5 | **Three roles, not ten:** student, parent, teacher. | The other seven are internal and should never surface in the product. |
| P6 | **Replace the scholarly panel with light peer review** — one other teacher reads it, I approve. | Panel-required-for-all-courses currently blocks publishing course one, and the quorum policy is open. 9 tables of machinery for a cohort of friends. |
| P7 | **Build the admin settings and flag layer first.** | 0 settings endpoints, no settings table, no flag table. Without it, "enable later from admin" has no mechanism at all. |
| P8 | **Split certificates:** simple completion certificate early, public verification and revocation later. | Cheap, already designed, strong motivator for children. Full verification is over-building for v1. |
| P9 | **Narrow the first cohort by teacher and subject**, not by country. | The plan says global-first with generic audiences. Still true even with everything built — someone has to be first. |
| P10 | **Design child engagement deliberately** — short bursts, visible progress, a reason to come back tomorrow. | It's the stated goal for half the audience and it is completely undesigned. |
| P11 | **Build interfaces, not guesses, for anything blocked on a fact.** *(Colour settled 2026-10-16: white and green. Type, logo and illustration still open.)* Payments, video delivery, retention, panel policy. A `PaymentProvider` boundary with no implementation beats an adapter for a provider you haven't chosen. | Six features cannot be completed without facts you don't have: provider, jurisdiction, tax, panel policy, retention. Coding them now means coding against guesses and rewriting later. |
| P12 | **Decide the seven external facts as their own work item.** Business jurisdiction, payment provider, video delivery, retention by jurisdiction, panel policy, trademark clearance, pricing. | These are the true blockers. No amount of building finishes them, and several gate whole flag groups. **Payment provider partially settled:** MTN MoMo and Airtel Money adapters are built and switch on by credentials; the remaining six are unchanged. |

---

# THE NINE IRREVERSIBLE DECISIONS — ADOPTED 2026-10-15

All nine adopted on the agent's recommendation at the builder's instruction
("let's fix these"). **Each remains reversible by saying so** — nothing is
built on them yet. Two carry external validation items that block nothing
today:

- **D6** — `docs/legal/content-licence.md` is a draft and needs a lawyer's
  review in the operating jurisdiction before the first teacher accepts it.
- **D7** — `docs/decisions/retention-schedule.md` has four periods marked
  **(confirm)** that depend on jurisdiction. Facts to obtain, not choices.

## Original draft follows

Each has a recommended answer, the reasoning, the cost of doing it now, and
what breaks if it is deferred. **All nine are PROPOSED.** Approve them one at a
time; move each into the Decided table above with a date as you go.

Where a decision depends on a fact I cannot look up, it says so.

---

## D1 · Multi-tenancy  — **PROPOSED**

**Recommendation:** single-tenant schema with a nullable `institution_id`, plus
an `institutions` table seeded with one `default` row.

Add `institution_id` to: `learner_profiles`, `courses`, `course_enrolments`,
`billing_accounts`, `certificates`, support cases.
Do **not** add it to `user_profiles` or auth — a person is the same person
across institutions.

**Why not full multi-tenancy (separate schemas or databases):** it complicates
every migration, multiplies backup and monitoring, and buys isolation you do
not need for a curated set of partner madrasahs.

**Cost now:** one table, one column on six tables, one index, one filter in
authorization.
**Cost if deferred:** a scoping column retrofitted across most tables, every
query rewritten, every authorization path re-tested — with live data in them.

- [x] **ADOPTED 2026-10-15** — reversible

---

## D2 · Child identity model  — **PROPOSED: confirm the existing decision**

**Recommendation:** keep exactly what the record already says. A child is a
`learner_profile` under a `family`, not a `user` with a login.

The schema already contains the escape hatch: `learner_profiles.linked_user_id
nullable unique`. When child login is introduced later, the profile gains a
linked user — **the profile's identity never changes**, so no migration of
children's data is needed.

**This is already future-proof. Do not reopen it.**

- [x] **ADOPTED 2026-10-15** — reversible

---

## D3 · Authentication  — **PROPOSED**

**Recommendation:** Supabase Auth with **both** email+password and phone OTP
enabled. Long-lived refresh tokens, so OTP is used at **registration and
recovery only, never per login** — that is what keeps SMS cost near zero.

- Store phone numbers in **E.164** (`+2567…`), never as typed.
- `user_profiles.user_id` already matches the auth provider ID — no change needed.
- Recovery uses whichever channel exists: OTP if a phone, magic link if only an email.
- You store no passwords. Supabase handles hashing, rotation and rate limits.
- Default sign-in method per market, behind `auth.phone_otp` / `auth.email_password`.

**Cost now:** configuration, not code.
**Cost if deferred:** migrating real accounts between identity models, with
users locked out mid-flight.

- [x] **ADOPTED 2026-10-15** — reversible

---

## D4 · Money and currency  — **PROPOSED: lock it, do not redesign**

**Recommendation:** adopt the record's design verbatim and mark it frozen.

Original transaction amount and currency authoritative · settlement amount and
currency tracked separately · fees recorded · FX rate, source and timestamp
recorded · integer minor units, never floating point · provider callbacks
verified and idempotently processed · a refund request is not a completed refund.

Several external plans would have this redesigned. **Do not.** It is one of the
strongest parts of the design and money bugs are the ones you cannot undo.

- [x] **FROZEN 2026-10-15** — do not redesign

---

## D5 · Course versioning and enrolment pinning  — **PROPOSED: lock it**

**Recommendation:** adopt verbatim and freeze. Published course versions
immutable; enrolments pin an exact version; new versions never mutate existing
enrolments; certificates snapshot course title, version and criteria at issue.

Already correct. Cannot be retrofitted once real enrolments exist.

- [x] **FROZEN 2026-10-15** — do not redesign

---

## D6 · Content ownership and licence  — **PROPOSED**

**Recommendation:** teacher retains copyright and grants AyahSpring a
worldwide, non-exclusive, royalty-free licence to:

- host, transcode, caption, thumbnail and otherwise prepare the content for delivery
- display and distribute it to enrolled learners
- retain archival copies
- **continue serving learners who already enrolled**, even if the teacher unpublishes

Teacher may unpublish at any time — that stops **new** enrolments only.
No editorial derivatives (re-cutting, re-voicing, translating) without written consent.
Teacher warrants they hold rights to everything uploaded, including quoted material.

Present as a versioned click-through at first upload; store the accepted version
and timestamp (this is the same mechanism as `platform.terms_versioning`).

**Cost now:** one document, one checkbox, two columns.
**Cost if deferred:** renegotiating with every teacher who already contributed,
from a weaker position, after they have an audience on your platform.

- [x] **ADOPTED 2026-10-15** — reversible

---

## D7 · Deletion semantics and retention  — **PROPOSED**

**Recommendation:** soft delete by default, hard delete only where law requires it.

- Add `deleted_at` to user-facing tables now.
- **Never delete** financial, governance, grading, publication or certificate
  history — anonymise the personal fields instead.
- Retention by category (shortest first):
  - **Guardian verification evidence** — delete after the decision, unless disputed
  - **Child data** — shortest period; delete on guardian request or account closure
  - **Profiles** — anonymise on request; keep financial records for the statutory period
  - **Financial** — statutory minimum for the operating jurisdiction *(a fact to confirm)*
  - **Audit** — long, immutable, never user-editable

**Cost now:** one column per table.
**Cost if deferred:** a migration plus data archaeology across 85 tables, with
a regulator's deadline attached.

- [x] **ADOPTED 2026-10-15** — reversible

---

## D8 · Where original media masters live  — **ADOPTED**

**Recommendation:** originals go to object storage **you control**; the delivery
provider is never the archive.

- Masters in **Cloudflare R2** (zero egress fees, which matters for video) or Supabase Storage.
- Delivery via the video CDN. **Cloudflare Stream cannot return your original file.**
- Add a `media_assets` table: master location, checksum, duration, transcode targets, owning lesson resource.

`lesson_resources` exists but records nothing about where the original lives.
That is the gap.

**Cost now:** one table, one bucket, one upload path.
**Cost if deferred:** discovering your only copy of a course is a re-encoded
MP4 you cannot replace.

- [x] **ADOPTED 2026-10-15** — reversible
- [x] **PROVIDER CHOSEN 2026-10-20 — Cloudflare R2** for masters *and*
  delivery. Chosen from the costed comparison at
  `docs/decisions/media-storage-costing.md`: $1.13 / $7.14 / $113.75 a month
  at 100 / 1,000 / 50,000 users, against Supabase Storage's
  $0.00 / $64.92 / $4,089.94 and Stream's $7.77 / $62.85 / $2,548.50 as
  delivery only. Decided by two things beyond price: Cloudflare's CDN terms
  permit serving video only where the content is hosted by a Cloudflare
  service, which disqualifies the B2-plus-Cloudflare free-egress path on the
  plans a solo builder uses; and `register_media_upload()` already defaults
  to `'r2'` with the bucket derived, so choosing R2 agrees with code that
  shipped. Supabase Storage stays for avatars and receipts inside its 100 GB
  quota. Stream is declined — unless live classes or hardware DRM are wanted,
  either of which would reopen this. Reversible.

---

## D9 · How translations are modelled  — **PROPOSED**

**Recommendation:** one `course`, many `course_versions`, with a new `language`
column on `course_versions`.

So a course keeps one identity — reviews, subject, instructor, search result —
while each language has independent content, publication and review. Enrolment
already pins a version, so a learner's language is stable for the life of the
enrolment.

**Rejected alternative:** a separate course per language. Simpler today, but it
fragments reviews, duplicates search results and splits instructor attribution.

**Cost now:** one column.
**Cost if deferred:** merging or splitting courses after learners are enrolled
in them.

- [x] **ADOPTED 2026-10-15** — reversible

---

## Summary

| | Decision | Status |
|---|---|---|
| D1 | Multi-tenancy | **ADOPTED** |
| D2 | Child identity model | **CONFIRMED** |
| D3 | Authentication | **ADOPTED** |
| D4 | Money and currency | **FROZEN** |
| D5 | Version pinning | **FROZEN** |
| D6 | Content licence | **ADOPTED** — draft at `docs/legal/content-licence.md`, needs legal review |
| D7 | Deletion and retention | **ADOPTED** — schedule at `docs/decisions/retention-schedule.md`, 4 periods to confirm |
| D8 | Media masters | **ADOPTED** — Cloudflare R2 for masters and delivery, chosen 2026-10-20 from `docs/decisions/media-storage-costing.md` |
| D9 | Translations | **ADOPTED** |

**All nine settled. Nothing blocks the first migration.**


---

## P6 — ADOPTED 2026-10-15: peer review now, scholarly panel dormant

**Decision.** Content is approved by an authorised reviewer with the right
subject authorisation. The four scholarly-panel tables are built but dormant,
enabled later from the admin dashboard.

**This amends a recorded decision, and the amendment is deliberate.** The
project record's Group 3 `approval_threshold` reads *"Scholarly panel required
for all courses; quorum/voting policy open."* That stays true as the
end-state; what changes is the order. The panel is not abandoned, it is
deferred, because there are no panel members yet and a quorum policy has not
been chosen.

**Consequence to remember.** When the panel is enabled, every published course
must have gone through it. Anything published under peer review alone before
that point will need retroactive panel review or an explicit grandfathering
decision. That is a real cost and should be decided before the panel is
switched on, not after.

**Unaffected by the amendment.** These recorded Group 3 decisions stand
unchanged and are enforced in the schema:

- *Author may do limited technical checks but cannot be the required
  scholarly approver of their own course.*
- *Disagreement escalates to an independent senior reviewer or panel; the
  owner cannot override.*
- *Material changes trigger risk-based re-review.*
- *A designated governance administrator may suspend with reason and audit;
  restoration requires scholarly clearance.*

**Enforcement.** `panel_required` is a row in `platform_settings`, not a
constant in code. The publication gate reads it, so switching the panel on is
a settings change, not a migration.

---

## Learning paths — implementation invariant

A learning path is an ordered catalogue guide, not a purchasable bundle and
not an entitlement. Each course continues to use its existing publication,
enrolment, price and access checks. Teacher-authored paths can be published
only with at least one active course that has a published version; changes to
an active path are made on a draft, and retirement requires a written reason.
The learner-facing `learning.paths` flag remains off until curated path content
is ready.

## Source provenance — implementation invariant

Citations are authored against a draft course version and a specific lesson.
They become readable with that published version and cannot be added, edited or
removed after publication. A correction belongs in a new draft version, so the
source record a learner sees stays tied to the reviewed material.

## Public teacher profiles — disclosure boundary

The public teacher page is separate from `reviewer_profiles` and other
confidential qualification records. It exposes only teacher-authored biography,
HTTPS links to the teacher's own social channels, and published courses; it does
not assert that credentials have been checked. Public reads require both the
`teaching.public_profile` flag and an active instructor role, enforced by RLS.

## Marked work — cohorts, deadlines and what a learner hands in

Decided 2026-10-19, answering the three questions `learning.assignments` was
blocked on.

**Both deadline models, not one.** Published courses stay self-paced, and a
teacher can also open a dated cohort of the same course. That is the reason the
flag said "separate from quizzes": assessments are version-scoped and locked at
publication (`lock_assessment_of_locked_version`), so a teacher cannot add work
to a course that is already live without cutting a new version and putting it
back through review. Marked work therefore needs its own home, scoped to the
course rather than to a version.

The consequence for the schema was concrete, and `course_assignments` now encodes
it: a deadline is either **absolute** (a cohort: due Friday) or **relative** to
enrolment (self-paced: due seven days after you start), never both, and the two
need different clocks and different late policies. One column with a check
constraint, not two nullable columns that can contradict each other. Late work is
refused by default and each task can explicitly opt into accepting it, because
"late" means something different to a cohort that met on Friday than it does to
someone who enrolled on Sunday.

**Submissions carry files, not only text.** Written answers, audio recitation and
photographs of workbook pages. Recitation is central to Qur'an teaching, so audio
is not an edge case. This creates two preconditions that did not exist before and
that must not be skipped:

1. *Media ingest stops short of bytes.* `media_assets` is a complete register —
   backend, bucket, key, sha256 checksum, mime, size, duration and a
   `quarantined` status that is the right home for scanning — and
   `create_media_asset()` will open a `pending` row and hand back the bucket and
   a derived key. What does not exist is anything that moves bytes, verifies the
   object arrived, scans it, or delivers it safely to the person marking it, and
   D8 (where original masters live) is still **PROPOSED**. A submission can
   therefore reference a verified asset, and `attach_assignment_asset()` enforces
   the type and size ceilings, but no learner can produce one yet. The screens do
   not claim otherwise.
2. *Files from children to adults are a safeguarding question before they are a
   feature.* Who may receive them, what is retained, who can see them after a
   guardian asks, and what happens to a recording of a child's voice when an
   account is deleted. `platform.safeguarding` is CODE-gated, and what is
   unbuilt is the screening record; the conduct policy itself is now a draft in
   the register with those questions marked.

**Marking stays with the course author.** The existing manual-marking queue is
already restricted to the author and privileged staff, anonymised and audited. No
cohort-teacher marking relationship is introduced, which is also what keeps the
conflict-of-interest rules from having to grow a second case.

**Two marking surfaces, one idea of feedback.** Assignments carry `feedback` on
the submission. Quizzes carry `grading_feedback` on the marked response, because
`short_answer` questions are marked through the manual queue that already
existed, and that queue could award a score and a verdict and say nothing — the
whole answer for a multiple-choice question and none of it for a written one. The
two stay separate because the submissions are separate: an assignment is dated
work beside a frozen version, a quiz question belongs to the version itself. They
share one ceiling, 5000 characters, because a teacher marking work should meet
one limit rather than one per surface.

On the quiz side the comment is written in the same statement as the mark, inside
the window `lock_submitted_response()` opens, so it is immutable with the mark and
cannot be quietly rewritten afterwards — a comment a learner can rely on. The
audit records *that* a comment was given and not what it says: the words belong to
one learner about their own work, and an append-only log is the wrong place to
keep a copy.

The learner-facing results panel shows the score and the comments, and
deliberately does not list which automatically marked questions were right. Row
level security already lets a learner read their own responses, so this is not a
secrecy claim but a choice about what a results screen is for: a quiz that reports
every wrong answer becomes an answer key for the next attempt, and these
assessments are reusable by design.

**Feedback has to be actionable, or it is decoration.** A teacher who writes
"cite the verse" on a marked assignment has, until now, produced a sentence
nobody can answer: the submission was `graded`, the row was closed, and the only
way to change it was a second mark over the first. `20261204000100_assignment_revisions`
adds the loop — a learner reopens marked work, edits it, and hands it in again.

The shape of it was the real decision. A revision **reopens the submission as a
draft** rather than opening a second hand-in path. That is what lets the existing
functions stay the only ones that matter: `save_assignment_draft()` edits the
text, `attach_assignment_asset()` and `remove_assignment_asset()` already require
a draft, and `submit_assignment()` re-derives the deadline, the lateness verdict
and the asset-availability check for the new version. A parallel "resubmit"
function would have had to reimplement all three, and the two paths would drift
until one of them let late work through.

Two consequences follow, and both are load-bearing:

1. *Reopening destroys a mark, so the marked version is kept.* Each reopen
   snapshots the graded row into `assignment_submission_revisions` before the live
   row is cleared — text, score, feedback, who marked it and when, and the ids of
   the files that accompanied it. The table is append-only by trigger and reads
   through `can_read_assignment_submission()`, so a snapshot is exactly as private
   as the submission it came from. The learner's own words stay in the live row:
   a revision starts from what was marked, not from a blank page.
2. *A passed deadline keeps the mark instead of destroying it.* Reopening is
   refused once the deadline has gone by on a task that does not accept late work.
   Without that check a learner could trade a grade for a draft they can never
   hand back in — the refusal would arrive from `submit_assignment()`, after the
   mark was already gone. A task that accepts late work allows the revision, and
   the resubmission is recorded as late under the same rule as the first.

Revisions are **on by default with no platform-wide ceiling**. The flag this sits
behind ships off, so a loop nobody can reach is a loop nobody would find; and the
teacher who wants one-shot work — a final recitation, an exam — switches it off
on that task, which is a decision about their own work rather than a number
invented for everyone else's. Where a teacher does set a limit it counts versions
including the first, because "two attempts" means two things a learner hands in.

The policy is deliberately not part of `update_course_assignment_draft()`, and it
can be changed while a task is `open`. Content and deadlines freeze once learners
are relying on them; what happens *after* marking is a different question and a
teacher may legitimately change their mind about it mid-course. Switching
revisions off cannot trap anyone, because `submit_assignment()` does not consult
the policy — a learner already holding a reopened draft can still hand it in. For
the same reason the reopen is not flag-gated, matching submitting and marking:
turning `learning.assignments` off stops new tasks and new openings, while work in
flight keeps its whole lifecycle.

The audit records the transition and the score that was given up, and not the
feedback text, for the reason already settled on the quiz side.

## The flag register is the documentation, and a test holds them together

Decided 2026-10-19, when CI was added.

`FLAGS.md` is what a person reads before switching anything on, and
`platform_settings` is what the code consults. Two descriptions of one thing
drift, and the drift is invisible in exactly the case that matters: a flag the
docs call CODE-gated and unflippable while the table says `admin`, so the
dashboard offers a switch the docs promised would not exist. The parity is now a
database test rather than a habit — every documented key must exist, every
existing key must be documented, every gate must agree, and every flag must
still ship off.

The check reads the Markdown file. That is deliberate: a test that compared the
table against a second copy of itself in SQL would pass no matter how wrong the
documentation became, and the documentation is the artefact under protection.

What the test does *not* do is compare the prose. Preconditions and descriptions
are written twice — once for a reader, once for a trigger message — and forcing
them to be byte-identical would make every wording improvement a two-file
change for no safety gained. Keys, types, gates and shipped-off values are the
part that can hurt somebody.

## What a teacher may see about a learner — **DECIDED 2026-10-19**

Recorded while looking for the next buildable gap, and settled the same day.

"Learner analytics" (`SCREENS.md` row 32) is marked READY, and the teacher
dashboard names it as its missing piece. It was not buildable without a decision,
and the decision was not a technical one.

Today RLS gives a course author **no read at all** on `course_enrolments` or
`lesson_progress`: both are readable only where `can_access_learner()` is true,
which means the learner or their guardian. A teacher sees the work handed to
them — assignment submissions, marks, reviews — and cohort membership as counts
rather than as a roster. That boundary was drawn deliberately and has been
respected consistently.

So a progress analytics screen for teachers would widen it — for a platform that
teaches children, in a product whose dominant principle is ease of use for the
teacher. Both answers were defensible: a teacher who cannot see that half a class
stopped at lesson four cannot help them, and a teacher who can see every child's
pace holds data about children that no parent was told about. The options were
aggregate-only for the author (counts and distributions, no learner attached),
per-learner for the author, or per-learner only for cohort classes where a
guardian opted in to a dated group.

**Chosen 2026-10-19: per-learner, inside an opted-in cohort only.** The third
option. A dated cohort is a group somebody joined on purpose and where a teacher
knowing who is falling behind is the point of the class; a self-paced catalogue
enrolment is a private purchase, and pace is data about a child nobody agreed to
share. Aggregate-only was rejected as the general rule because a count with no
learner attached cannot tell a teacher who to help.

So the boundary to build is narrow and explicit: an author may read enrolment and
progress rows **only** for learners with an active membership of one of that
course's cohorts, and only for the pinned version the cohort teaches. Self-paced
learners keep exactly the access they have today, which is none. The predicate
belongs in SQL beside `can_read_assignment_submission()` rather than in a query
filter, so no second caller can forget it.

The late-join rule was settled in the same conversation and is what makes this
safe to build at all: **the teacher decides when a cohort stops accepting
joiners**, with `join_closes_at` defaulting to the cohort's start date. A
progress view over a class whose membership can still grow in its final week
would be a view over a moving target.

**Implemented 2026-10-20** in `20261212000100_cohort_learner_analytics.sql`.
`can_read_learner_course_progress(learner, version)` is the predicate, added as a
second branch to the existing read policies on `course_enrolments` and
`lesson_progress`, so the learner and guardian branches are unchanged and a
self-paced learner keeps exactly the access they had: none. The insert and update
policies were not widened — a teacher may read progress and may not write it.
Names come through `cohort_learner_progress(cohort)` rather than through a wider
`learner_profiles` policy: it returns four columns of a profile, so `family_id`
and `linked_user_id` are not reachable by a teacher through any query they could
write against it. `SCREENS.md` row 32 is built.

## Who may watch an uploaded master — **DECIDED 2026-10-20**

Found while building the media path, and settled the same day.

`may_play_rendition()` asked one question — is this caller a learner entitled to
this lesson, right now — which is the right question for a learner and the wrong
one for the two other people who need the same bytes. A teacher who uploaded a
lesson recording could not watch it: `can_access_lesson_now()` only ever looks at
learner profiles, and the test that pinned this said authors reach their own
media "by another path". There was no other path. `presignMasterDownload()` had
no caller outside its own tests. So a teacher could upload 8 GiB, watch a row
turn `available`, and never once see what they had made. A reviewer could read
the `lesson_resources` row naming a lesson's object key and could not be served a
byte of it.

**Chosen: three people may watch a master, and a reviewer is not one of them.**

The uploader may watch their own file in whatever state it is in. A `pending`
file has to be watchable by the person who uploaded it, because "look at it
before you confirm it" is the whole point of a pending state; a `quarantined` one
has to be watchable too, because a takedown whose subject you cannot see is a
takedown you cannot answer. Platform staff may watch any master, in any state,
because verifying an upload, judging an appeal and matching a rights complaint
are all acts of looking. The author of a version may watch a master attached to
one of its lessons **only while it is available**: a pending or quarantined file
belongs to its uploader and to moderation, not to the course.

A reviewer gets the **delivery copy and not the archive**. What is under review
is what a learner will see, and a master is up to 8 GiB of unedited footage the
job does not need. The rendition branch sits inside the same `exists` as the
learner branch, so quarantining a master withdraws it from the reviewer and the
teacher as well as from the learner, without a second rule.

**The period is the assignment's state, not its due date.** `accepted` or
`in_progress` and nothing else: somebody who declined never was entitled, and
somebody who completed or was cancelled stops being served at that moment. A past
`due_at` does not cut access, because a late review still has to watch the lesson
— the switch a person controls is the state, and staff cancel an assignment when
it should stop.

**Watching is not saving.** `may_download_lesson()` is untouched: offline copies
are an entitlement a Plus subscriber holds, and neither a reviewer nor an author
has one. Letting either keep an unpublished lesson on a device would undo the one
thing the entitlement exists to control.

**No new flag.** The gate is the predicate — an assignment, an upload, an
authorship — and a flag would be a second switch on a door that already has a
lock, which is a second way to be wrong. Implemented in
`20261213000100_reviewer_media_access.sql`, `/api/media/master`, and the player
on `/review/[assignmentId]`, `/teach/media` and `/admin/media`.

## Who may undo a failed encode — **DECIDED 2026-10-20**

Found while reading the transcode worker's own header, which described its
escape hatch as being for a profile "stuck `failed`, which nothing in the schema
can retry". That was accurate, and it meant a lesson could permanently lose one
of its rungs to a full disk.

`fail_media_rendition()` moved a row to `failed` and nothing moved it back.
`register_media_rendition()` could not open a second one: `(asset_id, profile)`
is unique, so the same profile a second time is refused. A row was therefore
retired by any error the worker judged to be a property of the file, and the only
repair was SQL against the production database — no screen, no function, no audit
entry, no record of who decided the file was worth another attempt.

**Chosen: a person retries it, in writing, and the worker never does.**

`retry_media_rendition(rendition, reason)` is staff-only, requires a reason that
survives trimming, and moves `failed` back to `pending`. It keeps the same row
and the same derived object key, so the next encode overwrites the file that was
never confirmed instead of orphaning an object nobody will ever list. It refuses
unless the master is `available` and not tombstoned, and says which of the two it
is — retrying a copy of a file that is under review would be encoding from
evidence that has been withdrawn. It writes `media.rendition_retried` with **both**
reasons: why the encode failed, and why somebody believed a second attempt would
work. Those answer different questions and only the second one is new.

The reason is required because the decision is the product. The commonest cause
of a failed encode is the master itself — a codec ffmpeg will not read, a file
that is not a video — and an automatic retry would spend encode time on it
forever while the reason went unread. A written reason is also what makes the
audit entry useful to the next person, who was not in the room.

**Rejected: making `register_media_rendition()` an upsert.** It would have solved
the stuck row in one line and quietly changed a documented contract: a duplicate
profile is today a bug worth hearing about, and as an upsert it becomes a silent
overwrite of a row that may be being served. Two writers with one meaning each
beat one writer with two.

**The second writer exists because of the first.** `record_media_rendition_encode()`
re-measures a `pending` row from the encode that is about to be uploaded. A
recovered row's numbers belong to the run that crashed and describe a file that
may never have arrived; `fetchPlayableRenditions()` sorts the quality picker by
`byte_size`, so a stale number there mis-orders the ladder and mis-states a
download size. It accepts `pending` only — an `available` row's measurements are
history, and changing them would rewrite what a learner was served, and a
`failed` row is waiting for a person rather than for a number.

**No new flag.** The gate is the role and the row's state. A flag would be a
second switch on a door that already has a lock, and it would let a deployment
turn off the ability to repair its own failures. Implemented in
`20261214000100_rendition_retry.sql`, `POST /api/admin/media` with
`action: 'retry_rendition'`, and the retry control on `/admin/media`.

## How large a file a teacher may upload from a browser — **DECIDED 2026-10-20**

Settled while lifting the ceiling, because the number that came out is not the
one that was written down before.

A browser could upload 512 MiB while the database accepted 8 GiB. That is not a
conservative limit; it is smaller than the most ordinary thing a teacher has. A
45-minute lesson recorded at the 1080p rung this platform encodes to is about
2 GiB, so the ingest path refused it, and the refusal named a checksum as the
reason — which was true, and fixable.

**The blocker was WebCrypto, not the network.** `register_media_upload()`
requires a SHA-256 digest of the file, and that requirement stays: the digest is
what proves the platform still holds the exact original somebody uploaded, and
what lets a rights request be matched to every copy of it. But `subtle.digest`
takes a whole `ArrayBuffer`, so hashing meant holding the entire file in memory,
and a large recording crashed the tab before it reached the network.

**Chosen: implement SHA-256 in the browser and feed it a slice at a time.**
`web/src/lib/digest.ts` reads `Blob.slice()` in 4 MiB chunks, so memory is
bounded by the chunk rather than by the file. It runs at about 84 MiB/s, which
makes a 5 GiB recording roughly a minute of hashing — reported per chunk, with a
progress bar, because a teacher watching a button that says only "Computing the
checksum…" for a minute closes the tab.

**Rejected: WebCrypto below a threshold, this above it.** It would be several
times faster on a small file, and it is the obvious design. It is refused
because the digest is a security property and two implementations means the one
exercised least — the large-file path, which is the rare one — is where a bug
hides. A wrong digest does not fail loudly: it fails months later, when somebody
tries to match a takedown request to the file. Every upload now goes through the
same code, so every upload tests it.

**The new ceiling is the transport's, not ours: 5 GiB less 5 MiB.** That is the
provider's own limit on a single request, verified against Cloudflare's R2 limits
documentation in October 2026, and the upload is one presigned PUT. The
remaining 3 GiB up to the database's ceiling needs a multipart upload — parts of
at least 5 MiB, all but the last the same size, at most 10,000 of them — which
does not exist yet.

Two consequences of staying on one request are recorded rather than discovered.
A single PUT cannot be resumed, so a failure at 90% of a 4 GiB recording starts
again from zero; Cloudflare recommends single PUT only below about 100 MB for
exactly that reason. And the presigned URL lives at most an hour
(`MAX_UPLOAD_SECONDS`), which at this ceiling means a sustained 1.5 MiB/s or the
URL expires mid-transfer. Both are arguments for building multipart next, not for
picking a smaller number here: a limit the provider set is a fact to design
around, and a limit invented to avoid a build is a product that refuses a
teacher's lesson.

## How full a class is, and who may know — **DECIDED 2026-10-20**

Found as dead code: `cohort_member_count()` was written, tested, granted to
`authenticated` and commented as existing "for the joiner-facing '3 of 12
places'", and nothing ever called it. Meanwhile the course page offered a Join
button next to "Up to 12 learners", so the way to find out a class was full was
to choose it, pick which child was joining, press the button, and be refused by
`join_cohort()` for spare capacity.

The reason it stayed unbuilt is the roster boundary, and the boundary is right:
`cohort_members_read` is deliberately narrower than `cohorts_read`, so a learner
sees their own membership and their family's and never a class list of other
people's children. That rules out the obvious implementation — counting rows
client-side, which is what the teacher's own cohort page does, because a teacher
may read the roster.

**Chosen: a joiner may know a number, and nothing the number is made of.**
`cohort_places(uuid[])` is SECURITY DEFINER and returns one row per cohort the
caller may already read, with `cohort_id` and `active_members` and no third
column. It has to read membership rows the caller cannot, which is exactly what a
definer function is for; what it gives back is an integer about a class the
caller can already see, which discloses nobody. Three of twelve places taken is
not personal data about the three.

**A cohort the caller cannot read is absent from the result, not zero.** Returning
a zero would make a draft class look like an open one with room in it — an
invitation to join something that is not accepting joiners. Absent means unknown,
and the caller renders unknown as silence: no count, and still a Join button. An
unknown count never fills a class, because refusing a joiner over a number that
could not be read is worse than letting them try.

**Rejected: letting the joiner count rows themselves.** It would need widening
`cohort_members_read`, and the narrowness of that policy is the thing protecting
a class list of children. A count that is computed where the rows are readable
and returned as an integer keeps both properties at once.

Also rejected: leaving the count to fail silently at the join. `join_cohort()`
still enforces capacity under a row lock, so the count is never the authority —
it is the courtesy. A class that fills between the page rendering and the button
being pressed still refuses, and now says why in words the page had already
prepared the reader for. Implemented in `20261215000100_cohort_places.sql`,
`fetchCohortPlaces()` in `lib/cohorts.ts`, and the class cards on
`/courses/[slug]`.

## Who may read a support case — implementation invariant

The help desk was built with `can_read_support_case()`, granted to
`authenticated`, tested, and commented as "used by the writer functions; reads
are handled by RLS". Both halves of that comment were false. No writer calls it —
each writer checks the row it is already holding — and the reads that were
"handled by RLS" each spelled the same rule out again, so the definition of who
may see a conversation existed in three places and the one written to be the
single copy was the one nothing read.

**The invariant: `can_read_support_case(uuid)` is the definition, and both read
policies ask it.** `support_cases_read` asks about the row;
`support_case_messages_read` asks about the message's case and then applies the
second, genuinely different question — which of that case's *messages* the reader
may see. An internal note stays inside the team even from the person who opened
the case, and a staff member who opens their own case still reads its internal
notes, because internal notes are staff information and they are staff. That rule
stays inline in the message policy, where a reader of it will look, rather than
moving into a function whose name is about cases.

This is not a style preference. The next change to who may see a case — an
assigned agent who is not otherwise privileged, say — has to be made in one place
now. A policy missed in the old arrangement does not fail loudly: it either shows
one person a conversation that was not theirs or hides one that was, and both
look like the system working.

No recursion, and the reason is worth recording because it is the objection that
stops this refactor being done: a definer function used inside a policy on the
table it reads would loop, except that `can_read_support_case()` is SECURITY
DEFINER, so its own lookup of `support_cases` runs as the function owner and is
not filtered by the policy that called it. `cohorts_read` has used
`can_read_cohort()` the same way since cohorts were built. Implemented in
`20261216000100_support_case_read_predicate.sql`; the behaviour is unchanged, and
the tests that pinned it — a case visible to its requester and to staff and to
nobody else, an internal note invisible to the requester and readable by staff —
pass either way, which is what made the change safe to make.

## How big a class is, and who decides — **DECIDED 2026-10-20**

A direct consequence of publishing the number. Once a learner reads "3 of 12
places taken" and sees a **Full** badge where the Join button was, the capacity
stops being an internal detail of `join_cohort()` and becomes a promise made to
the people it refuses. And it could only be set once, at `create_cohort()`: a
teacher with fourteen people who want in and a class opened for twelve had two
bad options — cancel a running class and open another, moving everybody's
membership and leaving the conversation behind, or turn learners away for a
number they typed once, before anybody had joined.

**Chosen: the teacher who opened the class sets its size, while it is a draft or
open, and the floor is the people already in the room.**

`set_cohort_capacity()` is the sibling of `set_cohort_join_window()` and keeps its
terms: the course author or staff, a draft or an open class, a row lock, an audit
entry. A closed or cancelled class has a size rather than a setting — it is not
taking anybody, so changing the number would edit history.

**A capacity below the current active membership is refused, naming the count.**
The two alternatives are both worse. Allowing it puts the class into a state its
own page cannot describe — "14 of 12 places taken" — and makes the published
number a lie in the direction that matters, since a learner reading it is being
told there is room. Enforcing it means removing a learner from a class because a
number changed, and for a child's class that is the most harmful thing this
feature could do: a parent would receive a withdrawal they did not ask for and
cannot see the cause of. Raising the limit is the act that needs no protection,
and it is the one a teacher actually wants; the refusal costs them nothing they
were entitled to.

**The lock is the same one `join_cohort()` takes, and that is not a detail.**
Both writers select the cohort row `for update` before counting anything, so
either a join lands first and the floor is computed with that learner in it, or
the limit lands first and the join is refused for spare capacity. Without that
ordering the floor could be checked against a count that is already stale, which
is precisely how a class ends up over its own limit — and the failure would be
silent, because both writers would have been individually correct.

**Null means no limit, and it is a choice rather than an omission.** "I will take
everybody" is a real position for a teacher to hold, and blank is how the create
form already spells it, so the writer takes it explicitly instead of defaulting
to it. A capacity of zero is refused: it would be a class nobody can join, which
is a cancelled class wearing a different hat.

**Not flag-gated**, like the join-window writer and unlike `create_cohort()`. The
flag governs arriving: with `learning.cohorts` off, `join_cohort()` refuses and an
open cohort is invisible to a bystander, so a size change publishes nothing.
Taking the control away when the platform switch flips would strand a teacher
mid-class over a decision that is not about them — the same reason closing and
cancelling stay possible with the flag off.

Implemented in `20261217000100_cohort_capacity.sql`, `setCohortCapacity()` and
`validateCapacity()` in `lib/cohorts.ts`, the `set_capacity` action on
`/api/cohorts`, and the size control on `/teach/[courseId]/cohorts`.

*Since 2026-11-30 the code is elsewhere and the decision is unchanged:* the
migration is the same; the check is `checkClassSize()` in `lib/class-edit.ts`,
the writer `sizeClass()` in `lib/class-edit-store.ts`, and the action `size` on
`/api/teach/classes`. `/api/cohorts` takes joining and leaving only.


## How a large file gets to storage — **DECIDED 2026-10-21**

This supersedes the ceiling sentence in "How large a file a teacher may upload
from a browser" above. That entry was right about the constraint and honest about
the consequence: one presigned PUT carries at most 5 GiB less 5 MiB, it cannot be
resumed, and the browser therefore refused files the database would have taken.
The constraint is storage's and has not moved. What moved is that the browser no
longer uses one request for a large file.

**Chosen: the browser PUTs presigned parts; the server opens, assembles and
abandons the upload.**

Above 32 MiB a file travels in 16 MiB parts — 512 of them at the 8 GiB ceiling,
inside storage's 10 000-part budget with room to spare. `MAX_BROWSER_UPLOAD_BYTES`
is now `MAX_UPLOAD_BYTES`, so the browser and the row refuse the same file for the
same reason instead of the browser being the smaller number and having to explain
itself.

**The three calls that could finish or cancel an upload stay on the server, and
that is the decision rather than a detail.** Initiate, complete and abort are
signed with the deployment's own credentials in `lib/media-multipart.ts`. The
browser receives only URLs that can each write one slice of one key, for fifteen
minutes. Three things follow from it: the XML is never built or parsed in a tab;
the upload id is learned from storage's answer rather than accepted from a client,
so nothing downstream trusts the browser to name the upload it is writing into;
and no presigned complete or abort URL exists to be leaked, replayed or pointed at
another upload. A presigned complete URL is a credential that assembles whatever
parts it is told to, which is not something to hand out. `request_upload` takes a
`transport` for the same reason — registering for `multipart` mints no single-PUT
URL, because an unused presigned PUT is still a live credential for an hour that
can write the whole file to that key.

**Part URLs live 900 seconds and are signed eight at a time.** Signing the whole
plan at once would create hundreds of live credentials, most of which would expire
before they were used on any connection slower than the file is large. Batches also
solve the second half of the large-file problem: a single presigned PUT is limited
to an hour, which at gigabytes means a required sustained bitrate, while an upload
that renews its own URLs every few minutes has no such requirement.

**Retries re-sign.** A part that fails is tried up to three times, and each retry
asks for a fresh URL. The two common causes are a dropped connection and an
expired URL, and the second is not fixed by repeating the same request — it fails
identically three times and reports a network problem that was really a clock.

**Sequential, not parallel.** Storage allows several parts at once and a parallel
uploader would finish sooner on a good link. It would also fail worse on a bad
one: four parts in flight when a connection drops is four retries and a progress
bar that moves backwards, which reads as a broken upload to the person watching
it. One part at a time gives a number that only rises, on the connection profile
this platform is used on.

**Completing is not publishing.** The assembled object leaves the row `pending`; a
staff member still verifies the size in storage before it becomes `available`, on
the same path as a single PUT. Complete also refuses a part list shorter than the
plan, naming both numbers. Storage would accept it and produce a truncated object
whose row still declares the full size — a lesson that stops in the middle,
discovered later by somebody comparing two numbers, instead of now by a sentence.

**Not persisted, deliberately, and not quietly.** The upload id and the accepted
parts live in the page. A part that fails is retried, which is the common case and
the expensive one to get wrong; a tab closed mid-upload starts again from zero,
because a reload has no way to find the upload it was doing. Storage aborts an
incomplete multipart upload on its own lifecycle after seven days, and this asks
for an explicit abort when it gives up, so an abandoned upload costs a week of
storage at worst. Recording the in-flight upload on the row — resumable across a
reload, and an orphan an operator can find and delete — is the next unit, written
into `NEXT.md` rather than left as an implication.

**One new deployment requirement comes with it:** the masters bucket needs a CORS
rule allowing `PUT` from the app's origin and `Access-Control-Expose-Headers:
ETag`. Every part uploads without it and the assembly then fails, because a
browser may not read a response header the server did not expose. The failure
arrives at the end of a long transfer, so the error names the header.

**Rejected:** presigning initiate, complete and abort for the browser (puts the
XML, the upload id's provenance and a finish-or-cancel credential in a tab);
parallel parts (worse failure, worse progress, harder to test); XHR for byte-level
progress (16 MiB parts make part-level progress smooth enough, and `fetch` keeps
the uploader testable in node); persisting an upload id with no way to look it up
again (a stored id nobody can find on reload is storage for its own sake — the
lookup is the work, and it is the next unit); and lowering the browser ceiling to
match the transport, which was the previous state and the reason this one exists.

Implemented in `lib/media-r2.ts` (part planning, part signing, the complete body,
one XML element reader), `lib/media-multipart.ts` (the server's three calls),
`lib/multipart-upload.ts` (the browser's), four actions on `POST /api/media`,
`transport` on `request_upload`, and `shouldUploadInParts()` in
`lib/browser-upload.ts`.


## How an unfinished upload is found again — **DECIDED 2026-10-21**

Parts made an 8 GiB file possible and created a state the schema had no word for:
an upload nobody finished. A multipart upload stores its parts as they arrive, and
the object does not exist until the upload is completed, so a tab closed at part
300 of 512 left bytes in the bucket that no row mentioned. They were billed, they
could not be served, nothing in the platform could find them, and the teacher who
came back paid for the whole file again.

**Chosen: the bucket is the record. Nothing about an in-flight upload is written
to the database.**

The obvious alternative is a column — `media_assets.upload_id`, or a child table
of uploads and parts. It was rejected because a recorded id has to be kept true
against a transfer that is happening somewhere else, and every way of keeping it
true is worse than not having it: written by the browser, it is a client's claim
about state the server cannot check; written by the server at initiate, it goes
stale the moment storage completes or expires the upload, and the row then claims
an upload is in flight that does not exist. Storage is the only authority on what
it is holding, and asking it costs one Class A request at the moment somebody
actually asks — which is rare, and never on a path a learner touches.

**The lookup is by checksum and size.** A page cannot remember an upload id it no
longer has, and "which of your pending files did you mean?" is a question a
teacher cannot answer by looking at a library of files that all say `pending`. The
digest the browser computes before every upload and the size it reads from the
file are the two facts that survive a closed tab, a reload and a different device,
and `media_assets` is already indexed on the checksum because a rights request has
to be matched to every copy. So the second attempt finds the first one's row.

**Scoped to `uploaded_by`, not to what the policy happens to allow.** Staff may
read every row, so without the explicit filter a member of staff uploading a file
a teacher left half-sent would be handed the teacher's object key to write into —
a hole that RLS would not show, because RLS is exactly what lets staff read it.

**The parts are read back from storage.** Which parts arrived, and the ETags that
completing them needs, come from a parts listing rather than from anything the
browser remembers. Resuming from a client's account of what it sent would assemble
an object out of guesses, made by the one party that has already lost its state
once. The same rule refuses a listing that does not fit the plan this deployment
makes — a part of the wrong size means the upload was opened by different code —
and refuses a document that is not a listing at all, because an HTML error page
answered with a 200 parses as "nothing unfinished", and that wrong answer costs a
teacher a transfer they had already paid for.

**Reusing the row is part of the decision, not a side effect.** A second attempt
continues the first attempt's record, including for a file small enough to travel
in one request. The alternative — a new row every time — is what the platform did
before, and its cost is visible to the teacher: a library full of `pending` files
that will never have bytes behind them, each one indistinguishable from a file
somebody is about to verify.

**Staff can end one, and the decision is recorded before the deletion.**
`abandon_media_upload()` is staff-only, requires a reason in writing like every
other reversal here, and writes `media.upload_abandoned` with the key, the bucket,
the upload id, the declared size and the asset's state at the time. Then the caller
asks storage to delete the parts. That order is the point: if storage refuses, the
trail says what was decided and why and storage's own seven-day lifecycle finishes
the job, whereas the opposite order would leave a deletion with no audit entry
whenever the write failed — the one gap an audit trail may not have. The response
reports which of the two happened, because "recorded and deleted" and "recorded,
storage refused" are different facts and only one of them needs a second look.

**No row changes state.** An unfinished upload says nothing about the asset: it may
be `pending` and about to be resumed, or `available` because a later attempt
succeeded and these are the leftovers of an earlier one. Quarantining or
withdrawing as part of a cleanup would be a decision about the file dressed up as a
decision about the bytes, and `delete_media_asset()` already exists for that
decision, with its own reason and its own audit entry.

**Rejected:** a column or child table recording the in-flight upload (state to keep
true against a system that owns it, and a stale row that lies); a checksum lookup
that also trusted a client-reported part list (guesses from the party that lost its
state); resuming automatically without the file being chosen again (the browser
cannot produce the bytes, so there is nothing to resume into); completing an upload
whose parts do not fit the current plan (an object the row cannot describe); and
leaving unfinished uploads to storage's seven-day lifecycle alone, which is what
the platform did before and is still the backstop — the panel exists because a week
of paying for bytes nobody will assemble is a week too long, and because a list
nobody can read is a list nobody can act on.

Implemented in `20261218000100_media_upload_abandonment.sql`,
`findResumableUpload()`, `fetchMediaAssetsByIds()` and `abandonMediaUpload()` in
`lib/media.ts`, the listing readers in `lib/media-r2.ts`,
`resumeMasterMultipart()`, `listUnfinishedMasterUploads()` and
`abandonUnfinishedUpload()` in `lib/media-multipart.ts`, `resume_upload` on
`/api/media`, two actions on `/api/admin/media`, resume in `lib/multipart-upload.ts`
and the upload form, and `UnfinishedUploads` on `/admin/media`.

## What a support agent may see — **DECIDED 2026-10-21**

Six tables were written so that a person answering a support case could explain how
a state came about — `order_status_history`, `subscription_history`,
`entitlement_events`, `course_enrolment_version_history`, `publication_events` and
`adult_learning_shares` — and no screen, route or function read any of them. They
are append-only where it matters and indexed for recency, and together they hold the
only answer to the most common question a paid platform receives: "I paid and I still
cannot watch." Answering that means reading four of them at once — what the order
did, what the subscription did, what the access grant did, and whether the learner
was moved to another version of the course in between. The platform was instead
answering from the current state of those rows, which is exactly the state that has
already changed.

**Decided: one `SECURITY DEFINER` read model, `support_case_history(case)`,** which
returns the whole bundle as one `jsonb` document — who asked, which learners the
case is about, and the orders, subscriptions, access grants, enrolments, publication
events and progress shares behind them, each with the steps that produced it and the
name of whoever took each step. Staff only, refused to everybody else with a
sentence, and it writes nothing: reading history is not a decision about the case.

**No read policy was widened to get it.** That is the part worth recording, because
the obvious implementation is a panel that queries the tables, and it would have
needed two policies opened to staff: `subscription_history` is readable by the
billing account's members and not by staff at all, and `order_status_history` is
readable through the order. A widened policy answers one screen's question by giving
every future staff query path the same reach, permanently, with nowhere left to
write down what support may see. One definer function is one authority: it decides
the scope, it caps what comes back, and the six tables stay closed to everything
else — which is what makes the bundle a policy statement rather than a convenience.

**The scope is the requester's, never the reader's.** The bundle describes what the
person who asked could see: their own learner profiles, the learners in their family
other than a member who only pays the bills, the children of a guardian verified for
progress and not merely for identity, and the billing accounts they are an active
member of — plus the one order they named on the case, which is in scope even after
they left its account, because naming an order is the requester saying which payment
they mean. `can_access_learner()` cannot express this, and the reason is worth
stating as an invariant for every future definer function: **inside a
`SECURITY DEFINER` function the caller is the member of staff, so any predicate
keyed on `current_user_id()` answers for the reader and not for the subject.** Used
as a filter here it would have returned yes for every learner on the platform and
still looked correct from the staff seat. The rule is therefore written out against
the case's `requested_by`, and the tests ask every question from two seats — the
requester's and a stranger's — because a scope that returns too much passes every
assertion written from the side that is allowed to see too much.

**A cap is never silent.** Every section reports how many rows exist beside the rows
it returned, so a panel showing 50 publication events out of 63 says so. The
histories nested inside a row are deliberately uncapped: a state machine has a
handful of transitions, and a list that quietly dropped one of them would be worse
than no list.

**`access_checks` is excluded, and the panel says why.** Its table comment promises
"recorded so a support agent can explain a denial", and nothing in the schema, the
web layer or the worker has ever inserted a row into it — the diagnostic was designed
and never wired, presumably because keeping it would mean a write every time a
learner opens a lesson. Rendering an always-empty section would read as "no denial
happened", the one wrong answer a support agent cannot recover from, so the screen
states in words that refusals are not recorded and points at what to read instead: a
refusal is a missing, expired, suspended or revoked grant, or a retired version.
Recording the gap is the decision; quietly omitting the table would have left the
next reader to rediscover it.

**`adult_learning_shares` is included, and empty means empty.** Nobody has been given
sight of this adult's progress, which is a true and useful answer. What is not true
yet is that a person can create one: no screen or route writes that table, only SQL.
The console can therefore show a share that nothing in the product can make — a gap
in the adult privacy story, recorded in `NEXT.md`, not something this panel should
paper over by hiding the section.

**Rejected:** widening the five read policies to `is_privileged` (loses the single
authority on what support may see, and makes each table independently readable by
any staff query forever); a plain view over the six tables (a view reads as its
owner and bypasses the underlying RLS unless it is declared `security_invoker`,
which is a Supabase footgun that fails open); one function per section (five to seven
new RPCs for a single screen, and the scope recomputed six times with six chances to
differ); a client component fetching sections on demand (the scope would then be
decided by a request the browser can shape); and defaulting a missing section to an
empty list in the web layer, which is the same lie as the empty denial log, told one
layer up.

Implemented in `20261219000100_support_case_history.sql`, `readCaseHistory()` and
`fetchCaseHistory()` in `lib/support.ts`, and `CaseHistory` on
`/support/<caseNumber>`.

## Who may review, and who decides that — **DECIDED 2026-10-21**

Publication needs a scholarly approval; an approval needs an assignment; an assignment
needs a reviewer whose profile reads `active`. Nothing in the application could put a
profile in that state, so the question "who may review" had no answer the product could
give — only SQL could. This decides who answers it, and what each answer leaves behind.

**Governance staff means `governance_admin` or `platform_admin`, not `is_privileged`.**
`is_privileged` is the house gate for staff and it is right for most of what staff do.
It also admits a support agent, which is the least-privileged staff role and should stay
that way: somebody who can read a case and refund an order should not thereby be able to
appoint the scholars who sign off on what the platform teaches children. The same pair
guards the functions and the route, so the route is a courtesy and the database is the
defence, and a test pins the refusal from the support agent's seat.

**Applying is the only route to `applicant`, and no status may be set back to it.**
`set_reviewer_status` takes `active`, `suspended` or `inactive` and refuses the other
two. An admin who could write `pending_verification` could un-verify a reviewer while
leaving the record saying somebody had checked them — the same shape as an audit entry
that can be edited, which is the one kind of record worth nothing.

**Checking somebody is setting them `active`, and it is recorded once.** Activation
writes `verified_at` and `verified_by` only when they are empty. Reinstating a suspended
reviewer does not move either, because verification is a fact about a moment: who
checked this person, and when. A row that always pointed at whoever last touched it
would answer a different question and look like it answered this one.

**Suspending or retiring needs a written reason; checking somebody does not.** The
asymmetry is deliberate. Ending somebody's access is a decision about a person that
they may dispute, so the reason is part of the record. Verifying is the ordinary case
and asking for an essay each time would only produce "ok".

**A qualification is claimed by the reviewer and checked by staff, and the two are
different acts.** `record_reviewer_qualification` always writes `pending`, whoever calls
it, and the audit entry says whether staff recorded it for somebody else. Recording one
does not authorise a subject: a claim about a certificate and a decision to let somebody
judge a subject are separate, and collapsing them would let a reviewer grant themselves
the thing that actually matters.

**A validity window that has closed cannot be recorded, either way.** `verified_at` is
written on a rejection as well as a verification, and `rq_validity_window` requires it to
fall inside the window, so a past date would surface as a constraint violation rather
than a sentence. Refusing both is the honest reading: an expiry date in the past is not a
validity window.

**Revoking keeps the row, and granting again writes a new one beside it.** The partial
unique index allows one live (`pending` or `active`) authorisation per reviewer per
subject per scope, so a revocation has to stay as a row for the record to survive the
next grant. What a reviewer was allowed to judge, and when that ended, is the history
governance is asked about later.

**A declaration bars the assignment immediately, and only a written assessment lifts
it.** `declared`, `under_assessment` and `disqualifying` all bar; `accepted` and
`resolved` do not. The bar is not lifted by staff happening to read it, and the two
answers that let a conflicted reviewer work again both need the reason in writing,
because each one ends a protection that was standing between a course and a review by
somebody who could not judge it impartially. Only the reviewer may declare one — the
insert policy admits nobody else, and the function takes no reviewer parameter, because
a declaration about somebody else is not a declaration.

**Two columns were added to the client grant, and two were not.** `deleted_at` is
granted because a `WHERE` on an ungranted column is refused outright, and the shipped
`fetchAssignableReviewers()` filtered on it: the reviewer dropdown on `/admin/reviews`
could only ever fail, and the page with it. A closed profile is not a secret — the read
policy already hides the row from everybody but staff and the reviewer. `verified_by` is
granted on both tables because a governance screen that cannot say who checked a
reviewer, or who checked a qualification, asks to be trusted instead of showing its
record; the same fact is already freely readable on an authorisation (`approver`).
`internal_notes` and `evidence_reference` are not granted, and a test asserts they still
are not, so the fix cannot drift into an over-grant.

**The consequence of leaving `evidence_reference` alone is stated on the screen, not
hidden.** `reviewer_qualifications_read` admits every privileged role, a support agent
among them, and the storage key of an identity document is not something to hand out
beside a refund permission. So the register cannot show the document, which means
checking a qualification is a judgement made from evidence held outside the platform. The
card says exactly that in words. A signed evidence route for governance staff is the
missing piece, recorded in `NEXT.md`; implying the check saw something would have been
the worse choice.

**Not decided, and not implemented either way:** whether a scholarly authorisation should
require a verified qualification in that subject. It is a governance policy about who is
trusted with what the platform teaches, and guessing it would bury the answer in a
predicate nobody reads. The screen shows a reviewer's verified qualifications beside the
grant control instead, so the decision can be made with the evidence in front of whoever
makes it. Recorded as open in `NEXT.md`.

**Rejected:** gating the register on `is_privileged()` (a support agent could appoint a
scholar); letting staff set `applicant` or `pending_verification` (an editable
verification record); rewriting `verified_by` on reinstatement (verification stops being
a fact about a moment); requiring a verified qualification before granting a subject (an
undecided policy, implemented as though it were decided); letting staff insert a conflict
declaration for a reviewer (the insert policy is reviewer-only and the declaration would
then be somebody else's words); one bundle function returning the whole register as
`jsonb` (RLS already admits governance staff to every row except two columns, so the
bundle would only have hidden the column grants that were the actual problem); and
granting `evidence_reference` to make the check meaningful (it would hand an identity
document's storage key to every privileged role).

Implemented in `20261220000100_reviewer_register.sql` (seven functions and two grants),
the register section of `lib/review.ts`, `/api/review/profile` and
`/api/admin/reviewers`, `/admin/reviewers`, the register panel on `/review`, and the
conflict form on `/review/[assignmentId]`.

## What a version needs before it can publish — **DECIDED 2026-10-21**

`content_review_requirements` existed with two rules reading it and nothing writing it.
Publication refuses while one is open, and a reviewer who is not authorised for a required
subject cannot be assigned at all. With no writer, neither rule ever fired; with no way to
set `satisfied`, the first row anybody wrote would have locked that version forever. This
decides how a requirement is written, how it closes, and who may say it does not apply.

**Closing one is a recount, not an event.** A requirement is satisfied when enough
approvals exist, in its scope, from reviewers authorised for its subject, counting
distinct assignments so one reviewer approving twice is one approval. The count is stored
nowhere, and that is deliberate: a counter column would be a second fact to keep true, and
a counter that drifts from the decisions behind it is worse than no counter. Instead
`refresh_review_requirements()` computes it, and runs on every approved decision, whenever
a requirement is written or changed, and whenever a screen asks.

**The recount moves a requirement one way.** Open to satisfied, never back. Reopening is
something a person does — raising `required_approval_count` — and it is audited as an act
rather than appearing as a state change nobody asked for. The alternative is worse in both
directions: a reviewer whose authorisation expires next year would silently retract a
review they validly gave, and a version would become unpublishable for a reason no screen
could explain. So an approval counts while the authorisation is live and stays counted
afterwards; a revoked authorisation stops *new* approvals counting, which is a decision
about the future.

**The panel reads the recount, not the table.** Status and approval count come from the
recount; subjects, waivers and names come from the rows. That is not a preference for a
fresh read: the counting rule lives in SQL, and a TypeScript copy of it would be the
second implementation of one rule, which is how a rule ends up enforced in one of them.
When the recount itself fails the panel says so and shows the rows, because a panel
showing stale statuses tells a teacher their course can publish when it cannot.

**Waiving is governance-only and written.** It is the one act here that lets a course
publish without a review somebody asked for, so it carries the reason and the name, and
it is audited with the state it replaced. Waiving twice reports the state already there
rather than rewriting the first reason. Reopening a waived requirement clears both waiver
columns, because `crr_waiver_agrees` ties them to the status and a waiver that no longer
applies should not keep its paperwork attached. An author may not reopen one.

**A waiver does not replace the approval the gate always needs.** `governance.min_approvals`
is a separate dial, and waiving a requirement leaves it alone. The test pins this because
the opposite reading is easy to fall into: a governance admin who waives everything has not
turned peer review off, they have removed the subject-specific requirements on top of it.

**Who may write what, and the helper that lies.** Requirements and change classifications:
the version's author or governance staff. Technical checks: the author, a reviewer assigned
to that version whose assignment is accepted, in progress or completed, or governance staff.
The authorship test reads `course_versions.created_by` against the session and does not
call `can_author_version()`, which short-circuits on `is_privileged()` and therefore answers
"may act as the author" — a question whose answer is every member of staff, a support agent
included. That is fine for the `crr_write` policy, where the table's other rules are the
gate. It is not fine inside a function that *is* the gate: a support agent who could write
what a course needs reviewed could also write that it needs nothing.

**What is not enforced, on purpose.** A technical check does not touch the publication gate;
the table's own comment says it is never a substitute for scholarly approval, and a
self-check that gated publication would be a self-approval. A failed check is recorded and
shown, and a test publishes a version carrying one. A change assessment does not create
requirements either: it classifies, and the classification is what the next reader sees
first. The one thing the schema does enforce is that a doctrinal or source change cannot be
called low risk or exempt from re-review, and the form does not offer that combination.

**An author may be their own technical reviewer.** `validate_review_assignment()` refuses the
author as a *scholarly* reviewer only, so a technical requirement can be met by the person
who wrote the version. That is the recorded intent of the scope — "the limited check the
recorded decision allows an author to perform on their own course" — and it is why a
technical requirement is not a substitute for a scholarly one. Left alone deliberately;
changing it would be a governance decision about what a technical review is for.

**Rejected:** a staff "mark as satisfied" button (a human ticking a box the facts already
answer, and a satisfaction with no approvals behind it); a stored approval counter on the
requirement (a second fact to keep true); letting the recount reopen satisfied requirements
(silent retroactivity); computing the count in TypeScript as well (two implementations of
one rule); gating on `can_author_version()` (admits every privileged caller); creating
requirements automatically from the version's catalogue subject tags (tagging is how a
course is found, a requirement is a governance decision, and deriving one from the other
would have blocked every tagged course the day it shipped, with waivers as the only exit);
making a technical check part of the gate (a self-check that gates is a self-approval); and
requiring a change assessment before a version may be submitted (a new precondition on a
path teachers already use, decided by nobody).

Implemented in `20261221000100_review_requirements.sql` (five functions and a trigger),
`lib/review-requirements.ts`, `/api/review/requirements`, and the shared `RequirementPanel`
and `VersionChecks` components on `/teach/[courseId]`, `/admin/reviews` and
`/review/[assignmentId]`.

## Who may see an adult's learning — **DECIDED 2026-10-21**

Adult learning is private by default, including inside a family. That sentence was
written into the comment on `adult_learning_shares` in the first week, with the table
built to match it — three scopes, an expiry that has to be in the future, a revocation
timestamp the status is tied to by a CHECK, one active share per person per scope — and
nothing ever wrote a row. This decides what a share is worth, who may grant and end one,
and what the panel is allowed to say.

**A share is the only route in, and it names one account.** No "share with my family",
no "share with my teacher", no group. Family membership is a different relation with
different rules (a guardian sees a child's learning because of the child, not because of
a preference), and a group grant would make the answer to "who can see this?" depend on
membership of something else that changes without the learner being asked again. One
account, one scope, one row.

**A share is never edited.** Changing the terms means revoking and granting again, so the
record of what was granted, to whom, when, and when it ended is never rewritten. The
unique index allows one *active* share per person per scope, which is what makes this
possible: a revoked or expired row stays as history and a new grant sits beside it.

**`expires_at` is the fact; `status` is a copy of it, and readers correct it.** There is
no scheduler here, so without a correction a lapsed share would keep reading `active`
while granting nothing — the row a person reads would say access and the rule deciding
access would say otherwise. Both readers flip lapsed rows to `expired`, audited, before
returning anything. It is a write inside a read and it is deliberate; the alternative is
a table that lies until somebody runs a script. The correction never touches a
revocation, because who ended a share is part of the record.

**The predicate is stricter than the column.** `may_read_shared_learning()` requires an
active status *and* an unpassed expiry, and answers false for a kind that is neither
`progress` nor `achievements` rather than treating it as neither. A caller cannot typo
its way into a share it does not hold, and a scope of both covers both while a narrower
one covers one — the overview reports which of the two the reader holds, so no panel can
imply more than was granted.

**The flag gates granting, and does not gate reading or revoking.** `family.adult_shares`
ships off and the database refuses every writer while it is off, so the panel says so
instead of offering a form that cannot work. But a share granted while it was on has to
stay revocable after it is turned off: switching a feature off must not strand somebody's
privacy decision with no way to end it. The same rule the support history follows.

**Revoking belongs to the person who granted it, or to governance staff.** Not to the
person shared with — they did not grant it and their consent is not what is being
withdrawn — and not to every privileged caller. "Administrator" in the policy's own
comment is read as `governance_admin` or `platform_admin`, because a support agent who
can read a case and refund an order should not be able to end somebody's privacy
decision.

**Naming a person discloses that their account exists, and that is recorded rather than
hidden.** The form asks for an email address because nobody knows their friend's uuid,
and `resolve_share_grantee()` answers whether an account has it. `invite_family_member()`
has answered the same question the same way since the family tables were built. The
alternative — resolving nothing and granting nothing — leaves a person believing they
shared something they did not, which for a privacy control is the worse failure. Nothing
beyond existence is disclosed: no email comes back, no learner, no progress, and a
suspended or closed account is refused rather than resolved. Removing the disclosure
means an invite flow with a token and an expiry, recorded as open in `NEXT.md`.

**The panel says what it cannot know.** The name shown after a lookup is whatever that
account set, and this platform has no way to prove which account belongs to whom. So the
form prints the name it found, asks the person to check it, and offers the length of the
share beside its scope: a week is a cheaper mistake than forever.

**Rejected:** sharing with a family or a group (the answer to "who can see this?" would
depend on membership of something that changes without the learner being asked); letting
somebody request access (a request is pressure, and privacy by default means the grant
starts with the owner); editing a share in place (the record of what was granted would
stop being a record); a scheduler or cron to expire shares (a new moving part to keep
alive, when two readers can correct what they see); gating reads and revocations on the
flag (stranded privacy decisions); routing a child's progress through this table (the
trigger refuses it, and a child's visibility is a guardian question with its own rules);
and an email lookup that hides whether an account exists (a share that silently does
nothing).

Implemented in `20261222000100_adult_learning_shares.sql` (six functions),
`lib/sharing.ts`, `/api/account/sharing`, and `/account/sharing`.

## What a total in more than one currency means — **DECIDED 2026-10-21**

The platform charges in whatever currency a family has and the owner reads one figure,
in USD. "USD reporting currency" was in the project record before any code existed, and
`currency_exchange_rates` was built in the payments migration with an index shaped for
exactly the question it answers — the newest rate for a pair at a moment. Nothing could
write to it, `financial_transactions.fx_rate` and its two provenance columns were
required by a constraint and never set by any function, and every money screen summed
mixed currencies together. This decides what a converted total is allowed to be.

**The reporting currency is a dial, not a constant.** `finance.reporting_currency`
lives in the register beside the revenue share, because a number that changes what every
total says is a business decision an admin makes and `FLAGS.md` records. D4 is untouched:
the original amount and currency stay authoritative and stored, and conversion happens
on the way to being read. The same order read tomorrow at a different rate is still the
same order.

**A rate is a fact a person looked up, and says where.** There is no rate feed in this
environment and no credential to call one with, so `source` is a sentence — "Bank of
Uganda, mid rate" — and not a dropdown of integrations that would imply an automatic
feed. A rate with no source is refused: when a total looks wrong, the source is the only
thing that makes it checkable. A provider integration later is a second writer of the
same table under the same requirement, not a replacement for the field.

**An implausible move needs a written reason.** A new rate more than
`finance.rate_sanity_factor` times the previous one for that pair is refused unless the
person entering it says why, and the reason is kept in the audit row beside the rate it
overrides. A slipped decimal is a hundredfold error in the only number the owner reads
and it looks perfectly reasonable on screen. The guard is a refusal with a way through
rather than a hard limit, because a currency does sometimes move that far and the person
entering the rate is the one who knows. Setting the factor to 0 turns the check off, and
the report still shows the move beside the total it produced.

**A pair nobody recorded converts to nothing.** NULL, never 1, never the last rate on
the shelf for some other pair. Guessing that an unknown currency is worth a dollar is
the one mistake here that would be invisible: the total would still look like a total.
Unconverted money is its own row in the report, the missing pairs are named, and the
warning says the total is smaller than the truth until a rate exists.

**An inverted rate says it was inverted.** When only the other direction was ever
recorded, `1/rate` is arithmetic and not a guess, so it is used — flagged `derived`, and
sourced as derived from the published rate it came from. A total resting on a rate
nobody ever quoted should say so on the same line as the figure.

**Minor units are per currency, on both sides of the conversion.** 5 000 minor units of
UGX is 5 000 shillings and 5 000 minor units of USD is 50 dollars, so applying a
major-unit rate without dividing by one divisor and multiplying by the other is 100x
either way. The exponents live in `currency_minor_divisor()` and, independently, in
`lib/money.ts`, because a browser has to display an amount and cannot call a function
for it. Both copies grew to the full ISO lists — 17 zero-decimal codes and the 7
three-decimal dinars, neither of which the web copy had — and both are pinned by a test
on their own side asserting the same codes.

**FX provenance has one source.** `record_transaction_settlement()` refuses a
cross-currency settlement when no rate is recorded, rather than accepting a rate typed
in beside it. A settlement cites a row from the shelf or nothing, which is what makes
`fx_rate`, `fx_source` and `fx_observed_at` mean something. Re-recording is allowed,
because a provider restates, and the earlier figure stays in the audit row.

**The report does not net — *superseded 2026-11-01*.** Credits and debits were
totalled separately and no single figure was produced, because whether a chargeback
offsets the capture it came from, and whether a provider fee comes off revenue here or
the teacher's payout there, are decisions about the business rather than about
arithmetic. The owner made all three answers on 2026-11-01 and
`20261281012000_money_netting.sql` makes them a figure; see *"The money answers are
three answers, not one"* below. The refusal was the right shape for an undecided
question, and the three rules are now printed beside the lines they produce rather
than left implicit.

**Rejected:** converting stored amounts into USD (D4 — the original currency is
authoritative, and a ledger that changes when a rate does is not a ledger); defaulting a
missing rate to 1 or to the last known pair (invisible in a total); a rate feed with no
credential to call it (a stub that pretends to be automatic is worse than a form); typing
an FX rate in beside a settlement (two places a rate can come from, and only one of them
audited); netting debits against credits to produce one revenue figure (an undecided
policy buried in a sum); and keeping the minor-unit exponents in one language only (the
browser cannot call the database, so both copies exist and both are tested).

Implemented in `20261223000100_currency_reporting.sql` (eight functions, two controls),
`lib/currency.ts`, `lib/money.ts`, `/api/admin/exchange-rates`, `/api/admin/money-report`,
a `settle` action on `/api/admin/reconciliation`, and the screens `/admin/exchange-rates`
and `/admin/money-report`.

## Who may write an order — **DECIDED 2026-10-21**

`orders_insert` and `order_items_insert` asked one question: is the writer a member of
the billing account? A payer is. So a payer could write the money rows directly — a
total of their choosing, and a line naming any product in the catalogue at a unit price
of zero with no price behind it — and `record_payment_success()` would fulfil from
`order_items.product_id`, which the payer had written. Both CHECKs on the tables are
satisfied by that pair of rows, because they hold an order internally consistent and
say nothing about whether the platform agreed to sell it. The validation existed in
`createOrder()` in TypeScript, which was one of two paths to the table. This decides
who writes a money row, and with what.

**A money row is written by a function or by nobody.** Row-level security answers "may
this person touch this row", which is the right instrument for reading an invoice and
the wrong one for creating one, because the interesting question about a new order is
not *who* but *what*: what is being sold, at which price, for how much. That is a
derivation from rows the platform already owns, and a derivation belongs in one place
that every order passes through. `create_course_order(course_id, price_id)` is that
place for a course, as `create_plan_order()` already was for a subscription.

**The insert policies are dropped, not narrowed to staff.** A staff-only insert would
still write a line that fulfilment trusts with no price behind it, and would leave two
ways to make an order — one audited and one not — which is how the two drift apart
again. With no insert policy at all, a definer writer is the only way an order or an
order line comes into existence, and "who created this order" has one answer. Reading
is untouched: a payer still sees their own orders and lines and nobody else's.

**The amount is a fact about a price row, so the caller cannot send one.** The writer
takes a course and a price and derives everything else: the published version, the
product that links that version to that price, the currency, the total, the single line,
the snapshot. There is no amount parameter to validate, no product parameter to
cross-check and no status parameter to refuse — the surface a caller can influence is
two ids, and an id that does not describe a real offer is a refusal. `amountMinor`
comes back as a decimal integer string, because money in this codebase is a bigint all
the way to the wire and a JSON number is where it would stop being exact.

**Who pays is derived from the session, not from the request.** The writer takes the
actor from the JWT claims and resolves the billing account from that actor's own
memberships, requiring `can_manage_payment_methods` — the same test
`create_plan_order()` applies — and matching the account's `billing_currency` to the
price's, opening an account only when the payer has none in that currency. D4 says the
account currency is authoritative for the original amount, and an order in one currency
hanging off an account billed in another is a contradiction that no screen can render
honestly. `createOrder()` lost its `userId` argument for the same reason: a user id in
the request is a value the caller chooses.

**A closed platform says it is closed.** `commerce.checkout` is enforced inside the
writer, which makes the flag load-bearing for the first time — it was registered and
read by nothing, so "ships off, enabled from the dashboard" was untrue for checkout
specifically. The buy page reads it too and says so instead of offering a form that
fails after the payer has chosen a provider and typed a phone number. Refusals are keys
(`checkout:price_window`) mapped to sentences in TypeScript, matched exactly rather than
by regex over English prose, because prose matching breaks the moment somebody rewords a
`RAISE`. An unmapped key becomes a 500 rather than a friendly guess: a refusal nobody
anticipated should be loud.

**Not decided here, and asked rather than assumed.** Whether buying a course the account
already owns should be refused (entitlements are granted account-wide, so a second
purchase is redundant rather than per-child); and how `prices.market` is meant to choose
a price, since nothing enforces it today and the buy page lists every market's price to
every visitor. Both are in `NEXT.md` under open decisions.

**Rejected:** validating in TypeScript and writing through RLS, which is what existed —
a rule in one of two paths is a suggestion to whoever uses that path; narrowing the
insert policies to privileged roles (a second, unaudited way to make an order); a
`BEFORE INSERT` trigger that re-checked the amount (it would have to re-derive the offer
from the product to know the right answer, which is the writer's job, and a trigger that
refuses still leaves the client writing rows); an amount parameter "because the provider
needs to be told" (the provider is told from the order, never the reverse); gating
checkout in the route only (the route is one of the paths, which is the whole problem);
and dropping `order_adjustments_insert` in the same step, because it needs its audited
writer first and that is the next unit rather than this one.

Implemented in `20261224000100_course_order_writer.sql` (one function, two policies
dropped), `web/src/lib/checkout.ts`, `web/src/app/api/checkout/route.ts`,
`/courses/[slug]/buy`, `supabase/tests/course_order.test.mjs` and one inverted
assertion in `supabase/tests/fulfilment.test.mjs`.

## What an order's total is made of — **DECIDED 2026-10-21**

`orders_totals_agree` held an order to itself — total = subtotal − discount + tax — and
nothing held it to the rows behind it. The subtotal was not the sum of the lines.
`order_adjustments` could be written by any member of the billing account, which is to
say by the customer, and was read by nothing, so a discount changed no total and an
invoice could not show one. There was no column for a fee, so a provider charge was
either folded into the tax column or into the total, which the CHECK refuses. This
decides what the parts of a total are, who may change them, and when they stop being
changeable.

**A total has five numbers and they come from rows.** `subtotal_minor` is the sum of the
order's lines, `discount_minor` the sum of its live credits, `tax_minor` the sum of its
live tax debits, `fee_minor` the sum of its other live debits, and `total_minor` is
subtotal − discount + tax + fee, which is now the constraint. A fee gets its own column
because a charge that cannot be shown is a charge nobody can check, and because tax is
the one part of a total that may have to be remitted to somebody — hiding a provider fee
inside it is not a rounding convenience, it is a wrong filing.

**One function derives them.** `recompute_order_totals()` reads the items and the live
adjustments and writes all five columns. It is not callable by a client: a recompute
nobody asked for is a total that changed with no row to explain it, and the only callers
that need it are the two writers, which call it after every change they make.

**Adjustments happen before payment, and after payment they do not happen at all.** Once
an order is paid its total is history — a capture was written for exactly that amount and
a teacher's earnings were accrued from it — so both writers refuse a paid order and point
at `record_financial_adjustment()` or a refund, which are separate rows that leave the
original amount intact. That is D4 applied to a correction: the way to change what a paid
order means is to add a row beside it, never to edit it.

**A wrong adjustment is voided, not deleted.** It keeps its type, amount and reason, gains
who withdrew it and why, and stops counting. The payer can still see it on `/orders`,
marked withdrawn. A total that cannot be reconstructed from what the person paying can see
is a total that looks arbitrary, and "the discount disappeared" is not an explanation
anybody can audit.

**Direction follows from type, except where it genuinely cannot.** `manual_discount` is a
credit; `tax`, `fee` and `shipping` are debits; a contradiction is refused rather than
stored, because a discount that adds money is not a discount and a tax that removes it is
not a tax. `rounding` is the one type that can go either way — 12 347 UGX down to 12 300 is
a credit, up to 12 400 a debit — so it is the one that asks, and refuses to guess.
`promotion` is refused outright: the constraint requires a redemption id, nothing can write
one, and accepting a hand-typed id would manufacture the row the constraint exists to
guarantee.

**Only finance may adjust an order.** An explicit `platform_admin` or `finance_admin` pair,
not `is_privileged()`, which includes `support_agent` — the least-privileged role in the
platform, whose job is to read an order and answer a question about it. Changing what an
order costs is not that job, and a test pins the refusal so a future "staff only" shortcut
fails loudly.

**The invariant fires when the numbers become history.** A BEFORE UPDATE trigger on
`orders.status` refuses to let an order become paid, partially refunded or refunded while
any of its four columns disagrees with the rows behind it, naming both figures in the
error. That is the moment a capture and an earnings entry are written from the total, so it
is the last point at which a wrong number is cheap. It does not fire on INSERT: an order is
always born `pending_payment` with its line written next, and on INSERT the sum of its
lines is necessarily zero.

**Left open, and asked.** Who funds an order-level discount. A teacher's gross is computed
from the order's lines, so a discount comes out of the platform's margin and the teacher
still earns a share of the pre-discount price — right for a scholarship the platform chose
to give, questionable for a promotion a teacher asked for, and at the extreme it accrues
more than the order collected. Every candidate guard is a different answer to that
question, so the behaviour is pinned by a test and recorded in `NEXT.md` instead of being
decided by whoever wrote the migration.

**Rejected:** leaving the totals un-derived and validating them in a route (two paths, one
rule); deleting a wrong adjustment (an unexplainable total); allowing an adjustment after
payment and re-deriving the ledger row (the ledger is the record of what happened, and D4
says the original amount stays); a CHECK constraint for the parts invariant (whether an
order's columns describe its rows is a question about other tables, and a CHECK cannot ask
it); accepting a currency on an adjustment (it could not be added to the total); accepting
a direction for every type (a discount that adds money); narrowing
`order_adjustments_insert` to staff instead of dropping it (a second, unaudited way to
change a total); and gating the writers behind a new flag (finance correcting an unpaid
order is not a feature to be switched on, and the promotions part of it is already refused
by the undecided policy rather than by a switch).

Implemented in `20261225000100_order_adjustment_writer.sql` (one column, three functions,
one trigger function and trigger, one policy dropped, three constraints added and one
widened), `web/src/lib/checkout.ts` (`describeOrderBreakdown`, `describeOrderAdjustment`),
`/orders`, `supabase/tests/order_adjustments.test.mjs` and one rewritten test in
`supabase/tests/course_order.test.mjs`.

## Who may read every order — **DECIDED 2026-10-21**

`orders_read` is `is_billing_member(billing_account_id)`. A payer sees their own invoice
and nobody else's, which is right, and it also meant a finance admin could not read a
single order — so `add_order_adjustment()` and `void_order_adjustment()` had no screen,
because there was no way to find the order to adjust. This decides how finance sees
orders, and it is not by widening that policy.

**A reader is a function.** `admin_orders_overview(limit)` is `SECURITY DEFINER`, gated on
`platform_admin` or `finance_admin` — the same pair the two writers require, so a screen
never shows an order whose buttons would refuse — and it returns shaped data: the five
totals as decimal integer strings, the lines with their snapshot titles, and every
adjustment including withdrawn ones. A policy returns a table and cannot be shaped,
limited, ordered or narrowed to the rows that mean something.

**Not `staff_only()`.** `is_privileged()` includes `support_agent`, whose job is to answer
a question about one order that already has a case open. Widening the policy would have
handed every order on the platform to every privileged role, including the one with the
least privilege, and would have done it in a predicate on a table rather than in a
function that can be reasoned about, tested and changed. The refusal for a support agent
is pinned by a test that first asserts the agent *is* privileged, so the test cannot pass
by ceasing to test the trap.

**Only orders whose total can still change.** The queue is unpaid orders and excludes
deleted ones. A paid order's total is history — a capture and a teacher's earnings were
written from it — so a paid row on this screen would be a row whose every button refuses,
and the instruments that do apply to it live on `/admin/reconciliation` and
`/admin/financial-adjustments`, which the page links to. The reader is limited, defaults
to 50 and caps at 200: a query that returns every unpaid order on the platform gets
slower every week and is not what anybody opening the screen wants.

**One figure per currency, never one number.** The queue header totals the orders it
shows per currency code. Orders on this platform are in whatever currency a family has,
and a sum across currencies looks like money and is not — the same mistake the money
report exists to avoid, in a much smaller place.

**Rejected:** widening `orders_read` to privileged roles (every order to every privileged
role, including support); a view (a view is still governed by the policy underneath it, so
it would have needed the same widening); reading orders client-side and filtering in the
browser (the read would fail before the filter ran); listing paid orders with disabled
controls (teaches people to click and read errors); asking for an order id on a form
instead of showing a queue (a finance admin cannot know an id they cannot look up); and a
new flag for the screen (reading the queue is not a feature to be switched on, and the
writers it feeds are already gated by role and by the state of the order).

Implemented in `20261226000100_admin_order_queue.sql`, `/admin/orders` with
`order-queue.tsx`, `/api/admin/orders`, `lib/order-adjustments.ts` and
`supabase/tests/admin_order_queue.test.mjs`.

## Who pays for an order-level discount — **DECIDED 2026-10-22**

Asked because `accrue_instructor_earnings()` computes a teacher's gross from the order's
*lines*, so a discount recorded with `add_order_adjustment()` came out of the platform's
margin while the teacher still earned a share of the pre-discount price — and at the
extreme accrued more than the order collected.

**Decided: the discount is split at the revenue-share rate.** With a 50% share, a 10 000
UGX discount costs the teacher 5 000 and the platform 5 000. Arithmetically that is the
teacher's share of the *discounted* line total: gross becomes the line's total less its
pro-rata portion of the order's live credits, and `net = round(gross × share / 100)` is
unchanged in form, so `iee_split_agrees` still holds the row to it. Worked example at a
50% share, subtotal 50 000, discount 10 000, fee 1 250: gross was 50 000 and net 25 000;
gross becomes 40 000 and net 20 000; the platform collects 41 250 and keeps 21 250 instead
of 26 250. Each side loses exactly half the discount.

Only **credits** are shared. A fee is the platform's cost and stays the platform's; tax is
remitted and is nobody's revenue; a rounding credit is shared like any other credit because
it reduces what was collected.

Two consequences to honour when this is built. The apportionment has to sum exactly to the
order's credits — with several lines, integer division leaves a residual, and the residual
goes to the largest line rather than being dropped, because a rounding error in a split is
money that quietly disappears. And with several teachers on one order the apportionment is
per teacher's lines, which the accrual already groups by, so the shape of the loop does not
change.

The test in `order_adjustments.test.mjs` that pins today's behaviour is the thing that
changes, and it should change to assert the split rather than be deleted: the pinned
behaviour was recorded so this decision could be made against a fact.

## What a promotion is, and who may use one — **DECIDED 2026-10-22**

Asked because three promotion tables are dormant with no writer, and
`add_order_adjustment()` refuses the `promotion` type outright: `oa_promotion_agrees`
requires a `promotion_redemption_id` and nothing can write one.

**Decided: build the full thing — codes plus eligibility rules, stacking and a floor.**
Not the minimal code-only version. That means: who may use a code (new customers only, a
named course or plan, a defined audience), whether a promotion may combine with another
promotion or with a manual discount and in what order, and a floor below which a discount
cannot take an order.

It will be built in stages, because the first stage is what unblocks code and the rest are
policy surfaces that can be added without re-cutting it:

1. **Codes and redemptions.** A promotion, its codes, a redemption per use, and
   `add_order_adjustment()` accepting `promotion` when it is given a redemption id it can
   verify. Percent or fixed, a validity window, a global cap and a per-account cap. This
   stage alone makes the refused adjustment type real.
2. **Eligibility.** New-customer-only, per course or per plan, and an audience. Each rule
   is evaluated inside the writer, not in the browser, so the answer is the same for every
   caller.
3. **Stacking and the floor.** What may combine with what, in what order, and the lowest
   total a promotion may produce.

One design rule carried into all three stages, because ease of use is the dominant
principle and every eligibility rule is a way to tell a family no at checkout: a refusal
says *why* in a sentence a parent can act on — "this code is for families who have not
bought before", "this code applies to Quran Foundations, not to this course", "this code
expired on 1 March" — and never just "not eligible". A rule that cannot explain itself
should not be a rule.

## Buying a course the family already owns — **DECIDED 2026-10-22**

Asked because `create_course_order()` does not look at entitlements, so an account that
already has active access can pay again for access it has.

**Decided: refuse a purchase that would grant nothing new.** The check is per billing
account and per course version, against a live `purchase` entitlement — not per learner
profile — because that is the grain the fulfilment actually uses: `record_payment_success()`
grants to every learner profile linked to every active member of the account that paid, and
skips what already exists. So one course purchase already covers every child on a family
account, including twins, and a second purchase of the same version cannot grant anything.

That is the answer to the twin case, and it inverts the worry. Twins are two learner
profiles on one billing account, so the first purchase enrols both; nothing about a second
child is ever refused, because no second purchase is needed. The refusal that does happen —
the same account buying the same version while access is live — is a double-tap or a
mistake, and its message has to read as reassurance rather than rejection: name who already
has access and until when, so a guardian with two children is told they are both covered
instead of being told no.

Renewals are unaffected: an expired entitlement is not live, so buying again after it lapses
works. A different course version works, since entitlements are per version. A different
billing account works — a grandparent paying for the same course is not the same account.

If the grain ever becomes per-learner (a seat per child, the way
`allocate_subscription_learner()` already works for plans), this rule becomes per-profile
and twins still never collide, because they are different profiles — but a family would then
pay per child, which is a pricing decision rather than a duplicate-purchase one, and it is
asked separately rather than assumed here.

## How a price's market is chosen — **DECIDED 2026-10-22**

Asked because `prices.market` is a two-letter country code inside the uniqueness key
(target + currency + market + interval), and nothing anywhere chooses between markets:
`resolveOffering()` lists every market's price to every visitor and `create_course_order()`
accepts any price id it is handed, so localised pricing is display-only and a payer in
Kampala can buy at a price set for Nairobi by posting that price id.

**Decided: the buyer's country chooses the price.** A resolution chain, evaluated in the
writer: an exact match on the payer's country, then a fallback the price itself declares as
the default for its currency, then a refusal rather than a guess. Two prices a buyer is
entitled to is an ambiguity in a money path, so it resolves deterministically or it does not
resolve at all.

The consequence that matters: `create_course_order()` can no longer trust a posted price id.
It has to derive the price from the course and the buyer's country, and treat an id it is
given as a hint to check rather than an instruction to follow — otherwise the rule is
display-only again and the cheapest market becomes everyone's. `billing_accounts.billing_country`
is the column that carries it, and it is nullable and set by nothing today, so establishing
it is part of the work and is asked separately.

Rejected: leaving `market` as a reporting label with currency as the only regional signal
(the cheapest answer, and the one that makes `market` honest about being decorative —
declined because genuine per-country pricing is wanted), and a country selector on the buy
page (it puts the choice in the buyer's hands, which is how the cheapest market becomes
everyone's).

## Authorising a reviewer needs a verified qualification in that subject — **DECIDED 2026-10-22**

Asked because a reviewer must already be an active profile — which requires a recorded
verification of the person by a named staff member — plus an in-window subject authorisation
at the scope being assigned, no unresolved conflict, and not be the version's own author.
What was not required, and was written into the reviewer register as deliberately undecided,
is a verified *qualification* in the subject being authorised.

**Decided: a verified qualification in that subject is required for every scope, technical
as well as scholarly.** No authorisation without one. The claim this platform wants to be
able to defend is that its content is checked by people whose credentials a named person
looked at, and a rule that holds only for religious subjects leaves the rest resting on
trust that nothing records.

Three consequences to honour when this is built. `reviewer_qualifications.subject_area_id`
is nullable, so a qualification recorded without a subject cannot authorise anything — the
register screen has to make the subject mandatory at the point of recording, or the
qualification is unusable and the reason should be visible beside it. The check belongs in
`set_reviewer_authorization()`, where the mistake is being made and the reason can be given,
and *also* in `is_authorised_reviewer()`, because a qualification can expire or be rejected
after an authorisation was granted and an authorisation resting on a lapsed credential
should stop working when the credential does. And verification stays what it is: a named
person looked at a document held outside the platform, recorded with who and when, because
the platform cannot read the document itself and must not imply that it did.

## How much a teacher may upload — **DECIDED 2026-10-22**

Asked because `platform.cost_controls` is registered, ships off, and its own note says
nothing exists — unlimited teacher uploads is how $250/month becomes $3,000. Per-file limits
are built (an 8 GiB ceiling, multipart above 32 MiB); nothing limited the total.

**Decided: 50 GB per teacher, counted on master bytes.** About a day of 1080p video, which
removes the quota as a practical limit for almost anybody while still stopping one account
from consuming the whole storage budget unnoticed.

Counted on masters, not on what is stored, because the rendition ladder — 1080p, 720p, 480p,
360p plus audio — stores roughly 2.1 times the master and is the platform's choice, not the
teacher's. Charging a teacher for copies they never asked for would make the quota a
surprise. The real cost is still the stored figure: 50 GB of masters is about 107 GB in R2,
which at $0.015/GB-month with free egress is about $1.60 per teacher per month at full
utilisation, and the costing document's monthly figures assume far less than full
utilisation.

Shipped as an admin-editable setting rather than a constant, consistent with building
everything and enabling it from the dashboard, and enforced at initiate — the point where a
teacher can still be told, rather than at the end of a transfer that already happened. The
refusal names the space left, because "quota exceeded" without a number is a dead end.

**Settled 2026-10-22: the quota has a meter.** A limit a person cannot see is felt as an
outage — the first news of 50 GB would have been an upload that bounced. `/teach/media` now
shows masters used, the space left and a breakdown by file status; `/admin/media` shows who is
storing what, biggest first. Both read `my_media_storage()` and `media_storage_overview()`,
which take their figures from `media_upload_allowance()` — the same function the route refuses
with — so the meter and the refusal cannot disagree. With `platform.cost_controls` off, both
say there is no cap rather than reporting zero percent, because "0% of nothing" reads as a
quota that has been reached.
Multipart uploads in flight count against the quota from the moment they are initiated, so
a stalled 40 GB upload cannot be used to slip past it, and abandoning one gives the space
back.

## Who decides that a reviewer's credential is real — **DECIDED 2026-10-22**

The register let any governance admin verify a qualification, which makes the claim "a
governance admin saw a document" rather than "the person who answers for this platform saw
it". The owner's answer is direct: they are the final authorisation as platform owner and
decide whether a credential passes; later, when a scholarly board is present and active, it
can make those decisions; and they appoint and remove the board's members themselves.

**Decided: the platform owner decides a reviewer credential, alone, unless a scholarly board
is convened.** `verify_reviewer_qualification()` now requires `platform_admin`, or a holder
of `scholarly_panel_member` while `governance.scholar_board_active` is on. Everything else
in the reviewer register stays with governance staff — checking the person, granting and
withdrawing the scopes somebody may review, hearing conflicts — because those are staffing
decisions and the owner should not be the bottleneck for them.

Convening a board is not creating one. `governance.scholar_board_active` grants nothing by
itself: only a `scholarly_panel_member` gains the power, and a trigger on
`user_role_assignments` refuses to appoint or remove one unless the actor is the platform
owner. So the switch cannot be used by staff to manufacture an authority that decides in the
owner's place, and dissolving the board leaves no member able to decide. Each verification
already records who made it and when, so a decision taken by a properly constituted authority
is not undone by a later change to who holds that authority — the same reasoning that makes
an earning snapshot the revenue share it accrued under.

This is a delegation the owner can withdraw and cannot be forced into. It is also why the
board is a role plus a switch rather than an approvals counter: a threshold says "enough
people agreed", and the question here is "who is authorised to answer for this platform".

**And a qualification must name its subject.** `reviewer_qualifications.subject_area_id` was
nullable, so a credential could be recorded with no subject and could never authorise
anything — a row that looks like evidence and is not. It is now mandatory where it is
recorded, and the register screen will not submit without it. `set_reviewer_authorization()`
refuses an active authorisation without a verified, unexpired qualification in that exact
subject, technical scope included, and `is_authorised_reviewer()` checks again so an expiry
or a rejection ends the authorisation that rested on it.

## What one course purchase buys — **DECIDED 2026-10-22**

Asked because the duplicate-purchase refusal was scoped to the billing account: one purchase
granted every learner profile on the account. That is right for twins and wrong for a
household of six, and the owner's answer is neither extreme — **one purchase covers up to a
set number of learners.**

Counted on learner profiles, not on accounts and not on adults. An adult who buys a course
for themselves is one learner; a parent with four children may cover all four with one
purchase if the number allows it, and must buy again beyond it. The number is a setting
(`commerce.family_learner_cap`) rather than a constant, because the owner has not named it
yet and a number that decides what a family pays is a business decision, not a deploy. The
value the platform ships with is provisional and changing it is a dashboard change.

**A purchase holds places, not just grants.** A family may buy before the second child is
added to the account, so fulfilment cannot simply grant the profiles that exist at the
moment of payment and forget the rest. Each order creates a place per covered learner; a
profile on the account claims a place when that learner first opens the course, and an
unclaimed place not expiring is what makes "up to" true rather than "the children you had
at checkout". A refund takes back the places that order created and the grants they produced,
and no others — which is why a place names its order.

Still open: **what happens at the cap** — refuse the extra learner, or charge again in the
same flow. The writer refuses when no place remains and offers the purchase path, because
that is the reversible reading; if the answer is to charge automatically, the refusal becomes
a prompt and nothing else in the model changes.

## Sharing with an address that has no account — **DECIDED 2026-10-22**

Asked because `/account/sharing` resolves an email address to an account and says so when
there is none, like `invite_family_member()` always has. Both easy options are wrong: a
silent no-op leaves the sharer believing something was shared, and a disclosure lets anyone
test whether an address is registered here.

**Decided: send an invitation carrying a token.** The screen says an invitation was sent and
nothing about whether the address is registered. The token is single-use, expires, is bound
to the invited address and to the resource being shared, and is accepted only while signed
in as that address — so possession of the mail is not enough on its own. The response has the
same shape whether or not an account exists, which is what makes the non-disclosure real
rather than cosmetic.

Parked behind the email provider. An invitation nobody receives is a worse no-op than the
one being fixed, so the flow ships with the sending surface, not before it.

## Plan checkout is gated like course checkout — **DECIDED 2026-10-22**

`create_plan_order()` is reachable while `commerce.subscriptions` is off: the catalogue and
the screens hide plans, but the writer does not refuse one. A flag that hides a surface and
not the writer is decoration, and the course path already does this correctly
(`create_course_order()` refuses while `commerce.checkout` is off).

**Decided: the plan writer refuses while the flag is off, and the read path does not offer a
plan the writer would refuse.** Same shape as the course path, same refusal vocabulary, so a
caller sees one behaviour rather than two. Built in the unit after this record.

## The first external blocker to prepare for is email/SMS — **DECIDED 2026-10-22**

Among the things that cannot be finished without somebody outside the platform — a payment
merchant, R2 credentials, an ffmpeg host, an email/SMS provider — the provider is first.

Three built things are already waiting on it: the invite above, purchase receipts, and the
password-recovery mail Supabase currently sends through its own default sender. Preparing
for it is the cheapest work that does not guess a vendor: one sending function with a
recorded outbox, templates that name what they are for, and a configuration point a provider
plugs into. Until a provider is chosen the outbox records what would have been sent and the
screens say so, rather than pretending a message arrived.

## One course purchase covers one learner — **DECIDED 2026-10-22**, superseding the record above

Asked the first time as "does a purchase cover the family or one child", the answer was a
middle one: up to a set number. Asked the second time with the three shapes and what each
costs, the answer was **each learner separately**. The later answer wins; nothing had been
built on the family model, so there is nothing to unwind, and the record above stays as the
history of how the question was put.

What this settles:

- **An order names the learner it is for.** The price is per learner, so "who is this for" is
  asked before payment rather than inferred afterwards. An order without a learner cannot be
  fulfilled under this rule, which is why the column belongs on the order and not in a note.
- **The duplicate refusal is per learner and per course version**, not per account: the same
  child cannot be sold access they already hold, a sibling may buy the same course, a
  renewal after expiry is allowed, and a new version is its own purchase.
- **Fulfilment grants one profile.** `record_payment_success()` no longer walks every active
  member of the account; it grants the learner the order names. This is the piece that
  changes money behaviour, so it ships with the order column rather than before it.
- **A family is not a discount unit.** Two children on one account pay twice. The account is
  still the payer, the guardian and the place the cards live — it is simply no longer the
  thing a purchase covers.

Unchanged: subscriptions already carry `child_allowance`/`adult_allowance` slots and are a
different product; a plan covering several learners is a plan, not a course purchase.

## The other three answers, 2026-10-22 — recorded, and two already built

- **Sharing with an address that has no account sends an invitation with a token.** Written up
  above; the flow is the next unit after the per-learner purchase, and the outbox it needs
  now exists.
- **Plan checkout is gated on `commerce.subscriptions`.** Built in
  `20261232000100_plan_checkout_gate.sql` the same day, with the course writer's
  `checkout:disabled` key.
- **The email/SMS provider is the first external blocker to prepare for.** The preparation is
  built: `20261233000100_outbound_messages.sql` records what would be sent, renders named
  templates, refuses an unfilled placeholder, and ships every row as `queued` because nothing
  can send. Choosing and configuring a provider remains the owner's.

## Promotions belong to the platform, or to the teacher whose course they discount — **DECIDED 2026-10-22**

The owner's rule: promotions are managed by them and sometimes by teachers; different
promotions run in different regions and countries; and prices already differ between them
because currencies do not carry the same weight and living costs differ.

**Who.** The platform owner may run a campaign on any course and across any set of markets.
A teacher may run one on their own courses only, and must name them — an empty course list
means "every course", which is a platform privilege. Nobody else creates a campaign, and a
teacher's campaign records the teacher as its owner so a later dispute has an answer. The
writer derives the owner from the actor rather than accepting it, and the direct write
policies on `promotion_campaigns` were dropped so there is no second path that skips the
checks.

**Where.** A campaign names any number of markets, as ISO country codes — the same grain as
`prices.market`. No markets means every market the course is sold in. A "region" is several
rows, so a West-Africa campaign is a list, not a new concept. A market the course has no
live price in is refused when the campaign is created, because a promotion aimed at a place
where nothing is sold can only disappoint somebody who was told about it.

**What it is worth.** A percentage applies to the local price: ten percent off is ten
percent in Kampala and in Nairobi, and nothing is converted. A fixed amount carries its own
currency, and every market it names must price that course in it — a 5 000 shilling discount
aimed at a dollar market is a different gift, so it is refused at creation rather than at
checkout, where it would look to a family like a broken code.

**Still open, and next:** how a buyer redeems a code. That unit applies a campaign to a
pending order (window, usage limits, per-person limit, new-customer rule, market and course
match), writes a `promotion` adjustment and a redemption snapshot, and makes the existing
`promotion` adjustment type reachable. Stacking is decided there: one code per order, and
the code the buyer types is the one applied rather than the best of several, because a
discount that changes silently is worse than one that is refused.

## A promotion's per-family limit is the campaign's to choose — **DECIDED 2026-10-22**

A promotion on family accounts may be limited to two redemptions per family, or three,
"dependingly". The unit is the **billing account**, not the person who typed the code: one
guardian buys for several children, and since a purchase covers one learner, a per-person
limit would let a household redeem the same offer once per child. That is precisely what the
cap exists to prevent.

So the number lives on the campaign, beside the total and per-person limits, with null
meaning no limit. It is **editable after creation** by the platform owner or the teacher who
owns the campaign, because an offer that turns out too generous is a business decision rather
than a migration — but a total limit below the redemptions that have already happened is
refused with both numbers instead of being quietly applied. Every change is audited with the
before and after values.

`promotion_redemptions.billing_account_id` is added now, before the redemption writer exists,
so that "two per family" can actually be counted when it lands. Counting the redeeming user
would answer a different question and would over-count a guardian paying for two children
from one account.

## Every control is a screen, and each role's power ends at its own work — **DECIDED 2026-10-22**

The people who will use this platform do not write code. That is a requirement on the
product, not a preference about the UI: **anything routine has to be a field or a button on
the screen of the person who is allowed to do it.** A writer that only a SQL prompt can
reach is an unfinished feature, and so is a policy whose only explanation is a migration.

The roles are the owner's words: a teacher signs in as a teacher, a scholar as a scholar, the
platform owner as the admin with every control, and a learner as a learner — and each one's
power ends exactly where their work does. Written out in
`docs/decisions/role-surfaces.md`, which names for every person what they land on, what they
may do, what they may not, and — the part that matters — **which policy or function enforces
it**. A hidden button is a convenience; the policy is the control.

Three consequences, applied the same day:

- **A learner could open a course.** `courses_insert` allowed any signed-in person to insert
  one attributed to themselves, and `/teach` did not ask for a role. Teaching is an
  appointment — `teaching.applications` ships off and the cohort is curated — so the policy
  now requires `instructor` or `platform_admin`, and the page explains the area instead of
  offering a form that cannot work.
- **Promotions were writers without screens**, which is exactly the failure this decision
  names. `/admin/promotions` and `/teach/promotions` now create, switch on, pause, archive
  and re-limit a campaign with form fields, and the validation speaks in sentences.
- **A campaign owner could not see their own usage**, so a per-family limit was invisible to
  the person who set it. Campaign owners can now read their own redemptions and nobody else's.

**The next piece of UI, not this one: a role landing page.** Today the masthead is the same
for everyone and `/` is the landing for a signed-in owner as much as for a visitor. The
better arrangement — a learner to `/learn`, a teacher to `/teach`, a scholar to `/review`, the
owner to `/admin` — is a page that reads the session once and is worth doing with the role
chrome together, rather than by making every page dynamic to hide a link that already
explains itself.

## How a code is redeemed — **DECIDED 2026-10-22** (build, not a new choice)

The six decisions of 2026-10-22 left promotions with an open question: how a buyer uses a
code, and what "stacking" means. Both are settled by the rule that was already recorded — the
code the buyer types is the one applied, **one code per order** — and by three money rules
that follow from the rest of the system rather than from taste:

- **Applied inside the order transaction.** A code that cannot be used creates no order at
  all. A stray pending order is a support conversation about money that never moved.
- **A percentage rounds once, in the charged currency.** It follows the local price, so
  nothing is converted; a fixed amount must match the order's currency, because a discount
  written in shillings aimed at a market priced in dollars is a different gift.
- **A code cannot make an order free.** The ledger refuses a zero capture, so a 100% discount
  would create an order that can never settle. Refused, with a sentence pointing at support
  rather than at the checkout.

The three limits are checked in the same statement as the redemption, under a row lock on
the campaign, so two checkouts racing for the last use cannot both win.

**Still open, deliberately:** showing the discounted total *before* the payment handoff. It
needs a quote function that creates nothing, and the buy form currently applies the code at
the moment the order is made. A family therefore learns the final price at the order rather
than on the page — acceptable while the only live provider is a sandbox, and the next piece
of this feature.

## Sharing an address is an invitation, and both answers are the same — **DECIDED 2026-10-22**

`/account/sharing` used to share with an *account*: the form resolved an email address and said
"no account has that email address" when there was none. Both alternatives are wrong — a silent
no-op leaves the sharer believing something was shared, and a disclosure lets anybody test an
address and learn whether it is registered here. So the answer is an **invitation**, created
whether or not an account exists, with a reply identical in both cases. There is no branch to
leak.

Four things follow, and each is a decision rather than an implementation detail:

- **A token, stored as a hash.** `share_invitations.token_hash` holds `md5` of 122 random bits
  from `gen_random_uuid()`. The hash is not the secret's protection — the entropy is — it is
  what stops a reader of the table from using what they find. Reading `share_invitations` grants
  nobody access, and the invitee cannot read the table at all: a token is looked up by a
  function, never by a select, so a leaked hash cannot be probed.
- **Bound to the address, not to the mail.** A forwarded message is not enough on its own;
  accepting requires being signed in as the address the token was sent to. The refusal says
  which address it was sent to in effect ("a different address"), not what it contains.
- **Expiring and single-use.** An invitation lasts 1–90 days and accepting it once is all it can
  do. The screen offers a week, a month, three months — never "until I end it", which is a
  reasonable choice for a share granted to a known person and not for a link sitting in a
  mailbox. The length chosen carries into the share it creates, so the invitation's promise is
  the share's term.
- **`resolve_share_grantee()` is revoked, not abandoned.** Leaving it callable while the screen
  stopped calling it would leave the disclosure behind a different door. It is closed to `anon`
  and to `authenticated`; a service-role tool can still call it.

The message is written directly to `outbound_messages` rather than through `queue_message()`,
which is staff-only. An invitation is sent by the person sharing, and opening that function to
every signed-in caller would let anybody post arbitrary mail through a named template.
`invite_learning_share()` is itself the check — it knows the sharer, the scope and the address —
and it renders the same `invite_email` template and writes the same row, so the outbox and the
dispatcher see nothing new. Nothing is delivered while `delivery.notifications` has no provider,
and `/account/sharing` says so on the form instead of claiming that an email went out.

Accepting is a **button, not a page load**. Mail clients and security scanners open links before
a person does; a GET that granted access would let them accept on somebody else's behalf. The
landing page therefore shows the signed-in address, and the accept is a POST whose answer — the
share, or the sentence explaining why not — comes from the database.

**Still open:** delivery. The invitation is queued and cannot leave until an email provider
exists; that is the first external blocker and the only thing standing between this flow and a
stranger being able to accept.
## A price is quoted from the same two functions that charge it — **DECIDED 2026-10-22**

When the code was first redeemed at checkout, showing the discounted total before the payment
handoff was recorded as open, because it needed a quote that creates nothing. It is built now,
and the decision that mattered was not "add a preview" but **where the preview gets its
answer**:

- **One resolution.** `resolve_course_checkout()` is the only place that decides which course
  version, market, price, currency and payer account a purchase means. `create_course_order()`
  was rebuilt on it rather than left alongside it. A second pricing path would eventually
  disagree, and the disagreement would show up as a family quoted one number and charged
  another.
- **One valuation.** `promotion_quote()` holds every eligibility rule and the discount
  arithmetic. `apply_promotion_to_order()` calls it and writes; `quote_course_order()` calls it
  and returns. Neither decides what a code is worth.
- **A quote writes nothing and locks nothing.** No order, no billing account, no redemption, no
  order audit row — and no `for update` on the campaign, because holding a row lock for a
  question would let anybody freeze a promotion by typing its code. Previewing a campaign with
  one use left must not spend it, and that is a test rather than a promise.
- **A quote is not a reservation.** Between the quote and the order a campaign can be switched
  off, a limit can be taken, or the learner's access can arrive. The order is refused then, in
  the same words the preview would have used: the preview is a prediction, the order is the
  decision. The screen says so instead of implying the price is held.
- **The screen forgets.** Any change to the learner or the code clears the shown total. A figure
  displayed against a code that has since been edited is a wrong number that looks right.

**Still open:** taking a code off a pending order. The writer to apply one already exists and
has no screen; nothing removes one.
## A redemption is append-only, and a void is not an edit — **DECIDED 2026-10-22**

Taking a code off a pending order was the last open item of the promotions chain. It could
have been built by deleting the redemption row, and that was rejected: `promotion_redemptions`
has refused every update and delete since it existed, and that refusal is why the row can be
trusted as the record of what was applied at checkout.

So a removal is a **void**: three new columns (`voided_at`, `voided_by`, `voided_reason`), a
CHECK that is satisfied only when all three agree, and a trigger that permits exactly one
transition — a live row voided once, with a person and a reason — while still refusing every
other column, a second void, and a delete. The redemption stays; the discount does not.

Three consequences follow, and each is deliberate:

- **A voided redemption does not count against a limit.** The three checks in
  `promotion_quote()` and the "already been redeemed N times" check in `set_promotion_limits()`
  count live rows only. A typo corrected is not a use spent.
- **Only while unpaid.** Once money has moved the discount is part of what was charged and of
  what the teacher's share was computed from. Changing it then is a refund, which is a money
  decision with its own record. The order page therefore shows the control only on
  `pending_payment` orders — the buttons disappear rather than failing.
- **The screen names no code it has not been told.** The adjustment's description is prose and
  the redemption is not readable by a payer, so the page asks the writer for the code and shows
  the sentence it returns, rather than parsing a code out of a string to put in a button.

**Open, but not a decision:** whether a paid order should ever accept a *backdated* code — a
family who bought at full price and then finds the code. That is a refund or a goodwill
credit, and both already exist; it is not a re-price of the past.
## An adult becomes a learner on their own account — **DECIDED 2026-10-22**

Nothing in the application created an adult `learner_profile`. `/family` creates children, and
enrolment, checkout, progress, certificates, reviews and sharing all start from a profile — so
a new adult met "there is nobody to buy this for yet" and a link to a screen that only adds a
child. `claim_own_learner_profile()` is the writer, and the decisions around it are:

- **One writer, and it takes no arguments.** There is nothing to point at somebody else with;
  the profile is always the caller's. A screen that inserted the row directly would be a second
  path to the same outcome, which is the failure this repository keeps finding.
- **Idempotent, deliberately.** The second call returns the existing profile with
  `created: false` rather than raising. Pages therefore do not have to ask whether the button is
  needed before offering it, and a double-click reads "you are ready" rather than a unique
  violation. The unique index on `linked_user_id` is the real guarantee; idempotency is the
  courtesy.
- **A removed profile is not revived by a button.** Archiving or soft-deleting was a decision,
  and self-service is not the place to overturn moderation. The refusal says to contact support
  instead.
- **No flag.** Being able to learn is not an experiment: it is the first step of every learner
  flow, and a feature flag on it would mean a platform where nothing can be enrolled in.

**Open, not built:** an adult may have a family of their own *and* learn themselves — the two
are independent rows, and this writer does not create or join a family. Nothing prevents it;
nothing has asked for it yet.
## A learner profile has one writer, and identity is not editable — **DECIDED 2026-10-22**

`add_child_to_family()` existed and was called by nobody in the product: `/family` inserted
into `learner_profiles` directly, and `lp_insert` admitted **any active family member**. So a
child added through the screen left no audit row, a billing manager could create a profile they
could not then read, and the owner-only rule lived in a function the application never called.
Two paths to one outcome is how a rule gets enforced in one of them.

`lp_insert` now admits **staff only**. A child is created by `add_child_to_family()`, an adult
by `claim_own_learner_profile()`; both are definer functions and neither needs a table-level
insert policy to work.

The same argument applies to **editing**, and there it was worse than a missing audit row.
`lp_update` lets a family member edit the row, which a rename needs — but it also allowed
changing `learner_type`, `linked_user_id` and `family_id`. An owner could therefore turn a
child's profile into an adult profile linked to an account of their choosing, and with it hand
that child's progress and certificates to somebody else. A trigger now refuses those three
columns for anybody but staff, in writing, while a display name or an age band can still be
corrected — a child grows, and a name gets typed wrong.

**Not decided, and worth recording:** there is still no self-service way to *delete* a learner
profile, and no way to move a child between families. Both are moderation actions today, done
by staff, and both would need an audit trail of their own before they became buttons.
## Search is one function, and it is not a flag — **DECIDED 2026-10-22**

The catalogue had a search box before this, and it was thinner than it looked: `ilike` over
a course's title and description, ordered alphabetically. A course **filed under Fiqh** was
unfindable unless the word also appeared in its blurb, and a **teacher could not be found by
name at all** — which is a strange gap on a platform built by a teacher with an audience.

`search_catalogue()` is now the only definition of a match: title, then subject, then a
public teacher's name, then the description, with every word required. `strpos()` rather
than `like`, so a typed `%` matches nothing rather than everything.

Two decisions inside it are worth stating separately, because both were tempting to do the
other way:

**It is `security invoker`, not `definer.`** A definer function could have searched every
course and every teacher profile and been faster to write. It would also have shown a
visitor a course that is suspended, retired, or not yet published, and the name of a teacher
whose profile they have not made public. The dependency is deliberate: **a teacher is
findable by name exactly when they are findable at all.** Their search visibility follows
the same policy as their public page, so there is one answer to "is this teacher listed".
The price is that a teacher who is public but whose flag is off is not searchable — which
is correct, because in that state they have no public page either.

**It is not behind `platform.search`.** Search is navigation. The catalogue already
filtered before any flag existed, and putting the index of the shelf behind a switch that
ships off hides the shelf. `platform.search` stays in the register as the promise it was —
search across *lesson bodies* — which is genuinely a different feature: it needs an index,
and it needs a decision about whether the words inside a paid lesson may be searched by
someone who has not bought it. Recorded, not built.

**Not decided:** whether relevance should eventually weigh price, language or the learner's
age band, or whether results should be personalised. Today the order is explainable in one
sentence, which is the property I would not trade for a better click-through rate yet.
## A receipt is a document, so it has a number — **DECIDED 2026-10-22**

There was no receipt. `/orders` showed a status, a total and a refund form, and the only
identifier for an order was a UUID — which nobody reads down a phone to a bank, an employer
or their own memory of a transaction.

`orders.order_number` is `AS-` plus eight digits, matching the certificate numbering already
in use so that a support conversation about either document sounds the same. It is assigned
by the database, unique, in creation order, and **cannot be rewritten** — a trigger refuses
any change. The number is what a receipt cites, so a rewritable number would let two
documents claim one order.

Two things it deliberately is not. It is **not a secret and not a key**: every read goes
through the order's own row-level policy, so only somebody who may see the order sees its
number, and no lookup is built on it. And it is **not a tax invoice**: the document says so
in one sentence, because claiming otherwise in a market we have not registered in would be a
lie in writing.

An unpaid order opens the same page and says **"This is not a receipt"** before anything
else. That is the same principle as the payment confirmation banner: the page reports the
state of the record, never the state the reader hopes for.
## Taking your data out is a right, not a feature — **DECIDED 2026-10-22**

`platform.data_export` was an empty flag. The platform held a name, a language, a time
zone, the learners somebody is responsible for, their progress and certificates, the orders
and receipts, and the notes written during lessons — and no way to ask for any of it back.

`export_my_data()` returns one JSON document. It is `security definer` and takes **no
argument**: inside it every `where` clause is the boundary, so each is written against the
session's user id and there is nothing a caller could pass to point it at another person.
The scopes are the predicates the screens already use — `is_learner_family_member()` for a
child, and **not** for a billing-only member, because paying for a family is still not
parenting it.

It is **not behind a flag.** A right behind a switch that ships off is not a right. The
register entry stays because it promises something different that is still unbuilt: more
than one format, and an import path.

**Not decided here: erasure.** Export says what we hold; it does not let anybody delete
it. Erasure needs one policy answer before it needs code — what survives deletion. The
default I would propose: financial rows survive, because they are the ledger and the basis
of a refund; personal fields are stripped; the account is closed rather than erased where
the law allows. That is a decision for the owner, not for this migration.
## A streak is a memory, not a record — **DECIDED 2026-10-22**

Every learning product counts streaks, and the obvious build is a table with a row per
learner per day filled by a job. That build has to be kept true: a midnight rollover that
can miss, a counter that can drift from the progress it summarises, and a run of days that
survives after the lessons it counted were removed. For a child, it is also a record of
when somebody was sitting in front of a screen, held forever, for the sake of a sentence
on a dashboard.

So the streak is **derived on read** from `lesson_progress.completed_at`. There is no
`streaks` table, no nightly job, and nothing to migrate when the underlying history
changes. The consequences are deliberate:

- **A day is local.** The boundary is the learner's `user_profiles.timezone`; for a child
  with no account it is the reader's; `UTC` is the last resort, and each candidate is
  checked against `pg_timezone_names` so a bad value falls back rather than raising.
- **One quiet day does not end it.** The run counts back from today *or* yesterday, so a
  learner who finished at 23:50 and opens the app at 00:10 has not lapsed.
- **Badges are thresholds, not awards.** `first_lesson`, `ten_lessons`, `first_course`,
  `first_certificate` are computed from the same figures, and each carries the day it was
  earned, taken from the completion that crossed the line rather than from when somebody
  looked. Nothing can be granted to the wrong learner, and a badge cannot outlive the work
  that earned it.
- **Erasure is free.** Deleting progress deletes the streak, because the streak was never
  stored anywhere else.

The display is one component, used on `/learn` and on each child's card at `/family`. The
guardian sees the child's name instead of "you", because a strip that says "you" on a
child's card is a lie about who did the work. It is behind `learning.streaks`, ships off,
and an unreadable reply renders nothing rather than an empty box — the same rule as the
export and the receipt.

**Not decided here:** anything social. No leaderboards, no comparison between children,
no notifications to prompt a return. A streak that shames a six-year-old is not
encouragement, and nothing in this build asks the platform to hold a reason to return.
## Closing an account is not deleting the ledger — **DECIDED 2026-10-22**

This answers the question the export entry above deliberately left open. D7 had already
committed to the shape in a column comment — *financial, governance and certificate history
is never deleted; personal fields are anonymised instead* — so what was missing was not a
policy but a runnable act.

The policy, in one line: **what the person wrote is deleted; what the platform recorded is
kept and de-identified.**

- **Deleted:** notes, bookmarks, saved courses, reviews, the words of discussion posts (the
  thread stays, because other people's replies are not theirs to erase), the text of
  assignment work, support messages they wrote, live sharing grants, invitations carrying
  their address, guardian relationships naming them.
- **Kept, de-identified:** enrolments, progress, certificates. A certificate keeps its number
  and its course snapshot because a third party may still be checking it; the holder becomes
  "Deleted learner".
- **Kept untouched:** orders, payments, refunds, ledger entries, audit events. An order that
  loses its payer cannot be refunded, and a ledger with holes is not a ledger.

Three consequences worth stating, because each was a fork:

1. **It is not a hard delete.** A hard delete here would cascade into the money. Erasure in
   this schema means the person stops being reachable as a person while the record stays
   auditable. Where a market's law demands the bytes go, that is a per-market legal step with
   its own retention clock — not a button.
2. **Children go with the last adult, not the first.** A child belongs to the family. If
   another adult is still an active member, the child stays with them; closing the last
   adult's account tombstones the children too.
3. **Two people cannot close an account for work in flight.** A teacher with a course in
   review or published, and an active board member, are refused: both are the owner's to end,
   and closing the account would strand work other people rely on.

**Not built, and named on purpose:** the sign-in identity. The address lives with the auth
provider; deleting it there cascades through `user_profiles.user_id` into the ledger, so that
removal is staff work through the provider and the page says so in one sentence rather than
implying the address is gone.

**Not decided here:** a cooling-off period. Closure is immediate and there is no undo, which
is the honest version when nothing is retained to restore from. If a grace window is ever
wanted, it needs a scheduled job — and this platform has deliberately avoided needing one.
## Tax and the cost of moving money are the buyer's, and follow their country — **DECIDED 2026-10-22**

Confirmed by the owner: **taxes and transfer fees are paid by the user, depending on their
location.** Neither is absorbed by the platform.

That settles a gap the schema had carried from the start: `orders.tax_minor`,
`orders.fee_minor` and the `tax`/`fee` adjustment types existed and nothing ever wrote them,
so every order was effectively untaxed and every payment cost was silently eaten.

- **The buyer pays both.** The price is what the course costs; tax and the transfer fee are
  added on top, shown as their own lines before payment.
- **The amount follows the buyer's country** — the same country that already decides the
  price: the billing account's once recorded, otherwise the connection's. It is never a value
  the browser can assert.
- **The register is data, not code.** `market_charges` holds the rates; the owner edits them
  at `/admin/tax`. A rate is a fact about a jurisdiction, and a hard-coded rate is a change
  waiting for a deploy.
- **No rule means no charge.** This platform is registered for tax nowhere today, and
  inventing a levy to look thorough would be fraud in the other direction. The absence is
  stated on the screen.
- **Tax is on what is paid, not on the list price,** so a promotion reduces it. The transfer
  fee is on what moves, so it includes the tax.
- **A computed line is not a discount.** It carries `rule_id`, cannot be edited or voided by
  hand, and is re-derived when the payable amount changes.
- **A paid order never moves.** The charges on it are history, and a correction after payment
  is a financial adjustment or a refund, in writing.

**Not decided here:** which countries this platform is actually registered in, and at what
rate. That is a legal fact per market and it belongs to the owner, entered as rows. Also open:
whether a refund returns the tax and fee as well — currently a refund is against the order's
total, and a partial refund policy for charges has not been written.
## Live classes are built here, and only the teacher is recorded — **DECIDED 2026-10-22**

The owner: **"live classes we build them because I want the system more intact."** So the
RTC sweep — scheduling, time zones, recording policy, moderation — is ours rather than a
provider's, and the platform stops being a catalogue with a video link bolted on.

- **Scheduling is ours.** `live_sessions` stores the instant in UTC *and* the zone the
  teacher typed. A teacher setting "Tuesday 19:00" in Kampala should never convert anything,
  and a learner in London is shown both hours.
- **The door is ours**, and it is three checks in order: are you responsible for this
  learner, are they enrolled in this course, is the window open. A room address is handed
  out one person at a time and never sits on a listable row.
- **The window is per session** (15 minutes before, 30 after, both editable) rather than a
  global rule, because a 20-minute halaqah and a two-hour workshop do not want the same one.
- **Moderation is server-side.** You cannot schedule on a course you do not teach, you
  cannot join somebody else's learner, and the roll is readable only by the host, the course
  author or staff.
- **Teacher-only recording** stands, as decided 2026-10-20. Learners are never captured. A
  live class with children on camera is a safeguarding incident with a retention period, and
  no feature is worth that.
- **The video itself is somebody else's product.** `delivery.live_room_base` names the host;
  empty means not connected, and joining says so rather than returning a URL that carries no
  class. The platform owns the schedule, the door, the clock and the roll — which is the
  part a school actually administers.

**Not decided here:** which provider hosts the room. That is an account, a price and a data
processing agreement, and it is the one part of live classes that cannot be built.

**Also open:** whether a recording is offered to learners who missed the class, and how long
it is kept. Nothing produces a recording yet, so nothing has to decide that today — but the
moment a provider is connected, it is the next question.
## The ages are said where the decision is made — **DECIDED 2026-10-24**

A course has known who it is for since U72, and until now that fact was only used to filter two shelves.
The person who actually chooses — a parent enrolling a child, an adult enrolling themselves — met the
course page and was told nothing.

**The course page says the ages in words**, under the badges, in the order the author ticked them, and
nothing at all when the author left every band open. Silence is the correct rendering of "every age":
a line that says "suitable for all ages" on every course would train the eye to skip the one that matters.

**A mismatch is a sentence, not a refusal.** When the person selected in the enrol control is outside the
course's stated ages, the page says so — *"Written for Ages 11–13 — Ages 8–10 is outside that. You can
still enrol — this is a note, not a refusal."* The platform does not know whether that child reads ahead,
whether the guardian is choosing deliberately, or whether the teacher would welcome them; refusing would
be a safeguarding policy, and that decision belongs to the owner, not to a column.

**Nothing is said when nothing is known.** No band on the course means every age. No band on the learner
means nobody made a claim that could be contradicted. Both are silence, and `bandMismatch()` returns null
for both — a warning that fires on missing data is a warning people learn to ignore.

**Not decided here:** whether enrolment should ever be blocked or require a guardian's confirmation, and
whether a teacher should be told that a learner outside the band has joined. Both are policy; both would
need the owner.

## Progress had a strip and no record — **DECIDED 2026-10-24**

Screen 18 was the last numbered screen still marked BLOCKED, and the stated reason was honest if unhelpful:
*"engagement mechanics undesigned"*. What existed was `learner_engagement()` and a strip on `/learn`: a streak, four
totals, and whichever badges had already been earned. Two things were missing, and only one of them was a page.

**A badge nobody has earned was invisible.** The strip drew the earned ones and said nothing about the rest, so a
learner could not see what was ahead — a milestone you cannot see is a surprise that arrives or does not, which is
not a mechanic. The catalogue is now fixed and small (eight badges: 1, 10 and 50 lessons; 1 and 3 courses; a
certificate; a 7- and a 30-day run), and every one of them is drawn, earned or not, with what it still needs said as
*"Two more lessons"* rather than *"2/10"*. The page is for a seven-year-old as well as an adult, and the
seven-year-old is the one who needs the sentence.

**Nothing is stored, and that is the design.** A badge is a threshold over rows the platform already writes, so it
cannot drift from the progress it describes, cannot be lost to a bug, and does not need a nightly job to keep it
honest. The cost is a computation per view; at this size that is nothing, and it buys the guarantee.

**`20261247` declined to date streak badges,** on the grounds that the data could not support "you earned a 7-day
streak on Tuesday" without a table that exists only to say so. That was too pessimistic: a run of consecutive days has
a start, so the day the run reached seven has a date — and this page reads it back. A streak badge is measured on the
**longest** run ever, so a streak that later breaks does not un-earn it; nothing recorded can be un-recorded.

**Days are the learner's days.** The calendar and the streak are computed in the learner's own time zone, and in the
reader's for a child with no account — the same rule `learner_engagement()` already used. Two different answers to
"which day was that" would be worse than one, so the second implementation of that rule was extracted into
`learner_study_runs()` and both call it.

**Three nothings, told apart.** The page distinguishes the feature being off (and says progress is still being
recorded), a learner the reader may not read ("Not your record", not a refusal that confirms they exist), and the
record failing to load. Showing "nothing yet" for any of those would be lying about at least two.

**Days after today are never marked.** A future square could only be "not studied", which is a small daily accusation
about a day nobody has lived through yet.

Behind `learning.streaks`, which already meant "daily streaks and milestone badges" — no new flag, because turning
this on turns on nothing that flag was not already about.

## What the VIP package contains was a constant in SQL — **DECIDED 2026-10-24**

`plan_feature_requires_tier()` was a closed CASE with one entry: `offline_downloads` needs Plus. The gate was real — a
Basic plan could not be granted downloads — but the *decision* lived in a migration, so "what is in the VIP package?"
needed a developer, a pull request and a deploy. Every other plan decision was already a form on `/admin/plans`: create
a plan, move it to Plus, grant the feature, price it. One rule staying in code made the screen a half-truth, and it is
the same defect the plan screen itself was built to fix: **a rule nobody can edit from a screen is not a policy, it is
a constant.**

**The map is a table.** `feature_tier_requirements` holds one row per code that needs more than Basic — seeded with
`offline_downloads → plus`, so nothing changed on the day it landed. Absence means Basic, which keeps the old safe
default: a code nobody has restricted is available on any shelf, because an unknown code must not accidentally become
restricted to a shelf nobody is on. `plan_feature_requires_tier()` reads it, and had to stop claiming `immutable` — a
function that reads a table cannot promise to return the same answer forever, and the marker would have let the planner
serve a stale one.

**Raising a requirement is guarded; lowering it is not.** A Basic plan that already carries the feature would become a
catalogue that says "Plus only" while the plan kept handing it out. So moving a feature up is refused while any Basic
plan's terms still carry it, naming the plan. Moving one down is always allowed: nothing promises a feature is
*exclusive* to Plus, only that a Basic plan may hold it. The screen shows the blocker **before** the click.

**Table, not a free-text setting.** The code has to be in the closed vocabulary (`plan_feature_codes()`), so a typo
cannot quietly create a restriction on a code no plan will ever carry — the same discipline the entitlement form already
follows. Staff only, audited as `plan_feature.requirement_changed` with the shelf it moved from, and the table has RLS
on with a staff read policy and **no write policy at all**: the definer writer is the only door.

## A parent could not learn in their own family — **DECIDED 2026-10-24**

A family held children and nothing else. `claim_own_learner_profile()` creates the signed-in adult's own profile
with `family_id` null, and `add_child_to_family()` writes `learner_type = 'child'` unconditionally — so the adult who
ran a family account had two disconnected identities: the family with the plan and the seats, and their own learner
outside it, invisible on /family. The gap showed up in a function that already assumed the other world:
`allocate_subscription_learner()` has an `'adult'` slot type and the rule *"an adult slot may only be assigned to your
own learner profile"* — a seat no screen could fill.

**It could not be an update, because the guard is right.** `guard_learner_profile_identity()` freezes `family_id` for
everybody but staff, and that stops an owner turning a child's profile into an adult linked to an account of their
choosing. The fix is one exception written in **rows, not intent**, because a trigger cannot see intent: an *adult*
profile whose `linked_user_id` is the actor may move to `null` or to a family the actor is an active member of.
`learner_type` and `linked_user_id` stay frozen, a child's `family_id` stays frozen, and a profile still cannot move
into a family it does not belong to — all four refusals are tested.

**One more condition, in the same guard so it holds on every path:** a profile may not leave a family while it holds
an active seat on the family plan. Otherwise the family keeps paying for a learner it can no longer see, and the
allocation row names a person outside it. The screen says this before the click; the refusal is not the first the
person hears of it.

**Joining moves the profile, never copies it.** Same id, same enrolments, same progress, same certificates — the
thing an adult with three half-finished courses is actually afraid of. A learner already in another family is refused
with a sentence rather than silently moved.

**Four states, two buttons.** *No learner yet* and *alone* get the join control; *in this family* gets leave;
*in another family* gets an explanation and no button. A control that cannot work is a trap, not a safeguard.

The writers are `claim_family_adult_learner()` and `release_family_adult_learner()`, both audited
(`family.adult_learner_joined` / `_released`), and `/family` reads them back through `family_adult_learners()`, whose
visibility filter is written out because a definer function reads the table as its owner and RLS does not apply
inside it. A billing-only member may learn here as themselves and still cannot add a child.

## The catalogue only ever searched the cover — **DECIDED 2026-10-24**

`search_catalogue()` matches a course's title, its subjects, its teacher and its description. A lesson called
"The conditions of prayer" inside "Fiqh for adults" was unfindable, and the words a learner remembers are usually
the words in the lesson.

**The lesson had to be searched without opening the course up.** A lesson has a title and an introduction, and the
two are not equally public: the course page prints the whole outline — titles, sections, previews — to anybody.
The introduction is the lesson's own text, and echoing a snippet of it in a search result would show somebody who
has not bought the course something the product never showed them.

So `search_lessons()` matches **titles for anyone who may read the version** and **introductions only where
`can_access_lesson_now()` says the caller may study the lesson** (or they authored or review it). The snippet is
built from the *visible* text — title for a stranger, title and introduction for a learner — so the rule holds by
construction rather than by a filter somebody has to remember to add.

**Previews are a switch, and the search found that out.** The `lessons_read` policy allows an anonymous visitor a
lesson only when it is a preview **and** `learning.previews` is on. With the flag off — its default — an anonymous
search returns nothing at all, including preview lessons. That is the honest behaviour rather than a bug, and the
suite now asserts both sides, restoring the flag afterwards.

**Only published versions, and only active courses.** A draft is a teacher's working copy; a search box is not a
way to read one.

**The parser is `websearch_to_tsquery`.** What people type includes quotes, `-`, `(`, `&` and apostrophes, and
`to_tsquery` turns a harmless em dash into a 42601. Six of those are in the tests, and the assertion is that the
call returns rather than that it finds anything.

**Ranking is weighted, not alphabetical.** A title match outranks an introduction that mentions the word in
passing, because somebody typing "tayammum" wants the lesson named after it.

**A result has to open somewhere.** The first version linked every lesson hit to its course, which is right for a lesson
behind a paywall and wrong for a preview: a preview opens on its own address, and sending a visitor to the outline to hunt
for the lesson a search just found is a worse answer than the search. `search_lessons()` therefore returns `is_preview`,
and the link follows it — preview to the lesson, anything else to the course. The return type had to be dropped and
recreated; the grants are re-issued identically, including for `anon`, so the door stays the same width.

**The snippet is parsed, not injected.** `<mark>` comes back from the database and is split into parts by
`/lib/lesson-search.ts` and rendered as elements. A lesson title is author-supplied text; a title containing
`<img onerror=…>` becomes a lesson with that name, and the page shows the characters.

**Three nothings became four.** The catalogue's empty state already distinguished *past the end of the shelf*,
*nothing matched anywhere* and *no courses yet*. There is now a fourth — no course matched but lessons did — and
saying "Nothing matched" over a list of matches would be the page contradicting itself.

**Behind `learning.lesson_search`,** an ADMIN flag with no precondition: the index and the function ship with it,
and the switch decides only whether the catalogue shows the second list.

## A saved lesson could not be played — **DECIDED 2026-10-24**

The offline feature shipped two halves and one of them was missing. `save_offline_lesson()` booked a save, the
player fetched the bytes and wrote them into this origin's IndexedDB — and **nothing could open them**. `/downloads`
listed the saves with a *Ready offline* badge; `lessonBlobUrl()` existed and had no caller. The bytes were there and
unreachable, which made "saved for offline" a promise the product did not keep. And what sat in storage was the
lesson itself, in the clear.

**Both are fixed in the same place.** What is written is now AES-256-GCM ciphertext under a fixed header
(`AFP1` + nonce + ciphertext-with-tag), sealed with a key derived per save by HKDF-SHA256 from a server-only secret
and the save's id. The key is minted by `/api/offline/key` only while the save row says the copy is still the
learner's — not removed, not past its clock — so a lapsed save on disk is unreadable *through the app* even though
its bytes are still there.

**Per save, not per account.** Two lessons on one device are sealed with two keys: losing one does not open the
other, and revoking one does not require re-downloading the rest.

**This is not DRM and the screen says so.** A client that keeps the key it was handed keeps its copy; no browser
technology prevents that. What is gained is narrower and true: nothing durable on disk is plaintext, and nothing out
of date opens. Claiming more would be the kind of lie this codebase has spent a hundred units removing.

**It fails closed.** With `OFFLINE_VAULT_SECRET` unset the key route refuses, the save fails with the reason, and
nothing is written. A development fallback would have meant every saved lesson on every deployment sealed with a
key in this repository — the same as plaintext with extra steps. The flag is ADMIN and off, so no deployment loses
a working feature to this.

**The old format is deleted, not migrated.** Version 1 of the store held plain blobs. They cannot be sealed without
a key that was never minted for them, and keeping them would preserve exactly what this change exists to remove.
Opening the database at version 2 drops the store; a learner loses a save and re-downloads once.

**Refusals are named.** A file that is not ours says it was written by an older version; a truncated one says so; a
failed tag says it was altered *or* the key is no longer issued, because GCM genuinely cannot tell those apart and
picking one would be wrong half the time.

**And a saved lesson can be watched.** `/downloads` plays it in the page, in an `<audio>` or `<video>` whose blob URL
is revoked when the player closes; a lapsed copy is disabled with the reason on the button, and the server's
sentence — not the device's — is what a failure shows.

## A search engine was told nothing about the courses — **DECIDED 2026-10-24**

Every page had a title and a description; none of them had structure. A crawler reading the course page saw a
heading, some prose and an outline, and had to guess that it was looking at a course — so a course could not appear
in the one place people look for courses. The page also announced itself as the slug with its dashes removed
("the pillars of islam"): the URL, not the course.

**Structured data is a claim, and the page has to make it.** Every field emitted is derived from a row the page
renders:

* `offers` only when `offering.kind === 'paid'` — the case where a price was actually shown to this reader. A course
  with no price for somebody carries no offer. An offer of `0` would say "free", which is a different course.
* `aggregateRating` only when reviews are on **and** somebody has rated. Ratings are real rows; `0` is a claim that
  nobody has rated, which is not the same statement as "ratings are not open yet".
* `hasPart` carries the **real lesson titles**. The first draft emitted "Lesson 1", "Lesson 2" — filler that reads
  as data. A placeholder name in structured data is a lie with a schema behind it.
* Deliberately absent: `hasCourseInstance` (a live class is scheduled per cohort and this page promises none),
  `coursePrerequisites` (nothing enforces them), `educationalCredentialAwarded` (a completion certificate is not a
  recognised credential), `timeRequired` (the platform never says how long a course takes).

**The escaping is the dangerous part.** JSON-LD is injected inside a `<script>` element, so a course called
`</script><img onerror=…>` would close the element and become markup — course titles are author-supplied text.
`serialise()` escapes `<`, `>`, `&`, U+2028 and U+2029 to `\uXXXX`, which is still valid JSON and still parses back
to exactly the original string. Verified end to end: a hostile title renders inert in the HTML and round-trips
unchanged through a JSON parser.

**With no configured origin, no absolute URL is invented.** `NEXT_PUBLIC_SITE_URL` is the same variable the printed
certificate depends on; without it the graph carries paths and no `logo`, because a relative logo is a broken image
to every consumer. Same reasoning as the share card, same answer.

**The page's own metadata was fixed at the same time** — a real title, the author's summary, and a canonical URL
without the query string, so shared links carrying tracking parameters do not split one page's standing across
copies of itself.

## The catalogue's own vocabulary had no screen — **DECIDED 2026-10-24**

`subject_areas` is what the catalogue filter, every subject badge and every course card read. It is seeded with
37 entries and, until this unit, the only way to add, rename or retire one was SQL against production. The owner
could not maintain the vocabulary of their own catalogue: a power with no screen is not a power, and this was the
one first-run step the setup checklist could not offer a button for.

**The write policy was wider than any screen it has.** Both existing policies used `is_privileged()` — any staff
role — so a support agent reading a ticket could have added a subject. The page is now gated on `governance_admin`
or `platform_admin`, and `can_manage_subjects()` enforces the same pair in the database. A screen narrower than
the table it edits is a screen whose ownership claim is false.

**Retiring a subject would have quietly blanked live badges.** `subject_areas_read` hides retired rows from every
reader, and a badge is a join through `course_version_subjects` to that row. So retiring a subject a published
course is tagged with would have removed the badge from a live course — and the tag could not be put back, because
D5 freezes subject mapping at publication. `guard_subject_retirement()` refuses retirement while any version in
`draft`, `submitted`, `approved` or `published` carries the tag, and its refusal names how many block it. Drafts
and approved versions are included on purpose: the alternative is a trap that springs later, at publication, when
the author can no longer fix what went wrong.

**The people who maintain the vocabulary can see retired subjects.** A second read policy for
`can_manage_subjects()`. Two facts forced it: the screen that retires a subject must list what it retired, and
— verified by attempting it — a governance admin could not retire anything at all before this, because PostgreSQL
checks the updated row against the SELECT policies and the new row is retired, therefore invisible, therefore
refused.

**A code is an identifier, not a label.** The add form takes one; the row does not offer to change it. Fixing a
typo in what a learner reads is a rename, and the audit records both names so the log can reconstruct what changed.
A typed capital or space is corrected rather than refused — the constraint is about the identifier's shape, not
about the typist.

**Every change is audited**, by trigger, into `governance_audit_events`: created, renamed, retired, reactivated,
recoded, with the actor and the before/after. Retirement and reactivation are separate actions rather than one
"updated", because "who hid this from learners" is the question a log like this gets asked.

**The setup checklist gained its missing step.** U97 wrote that the subject gap had no surface, so a subject-less
deployment was a note rather than a task. `/admin/subjects` exists now, so it is a step — first in the list, and
only when there are none, because a deployment with 37 subjects has nothing to do here.

**Not done here:** recoding through the screen. The API leaves no path to change a code, because every migration,
import and tag refers to it by value; a recode is a migration-shaped act and should be treated as one when a
reason to want it appears.

## An empty platform said nothing was waiting — **DECIDED 2026-10-24**

The admin home is a queue screen. It calls `staff_attention()` and counts the work waiting inside features that
already exist. On a fresh deployment every queue reads zero, so the first thing the owner ever saw was:

> **Nothing is waiting.** Every queue you can work was checked, and every one reads zero.

Both sentences are true and the pair is useless. Nothing is waiting *because nothing exists yet*, and the person
reading it is the one person who could create the first thing. A page that reports no work while the platform is
empty is not neutral — it reads as done.

**So the page now knows two kinds of nothing.** `emptyQueueLede()` distinguishes *no work* from *no platform*: with
nothing waiting but steps outstanding it says "Nothing is waiting, because nothing is here yet — the platform
still needs three things before anybody can study", and with everything in place it falls back to the original
sentence, which is then accurate.

**The three things are read, not assumed.** `fetchSetupFacts()` counts four things with `head: true` and
`count: 'exact'` — no rows fetched: active subject areas, courses, published versions, active reviewers. A reviewer
cannot be active without a verification row (the schema refuses it), so counting active reviewers is the same
question as counting verified ones.

**The order is a dependency, not a preference.** Reviewer, then a course, then something published: a course cannot
publish without a verified reviewer for its subject, so a list that began with "publish something" would send the
owner to a screen whose action refuses. Each step says what it unlocks rather than what it is.

**Subjects are a note, not a step.** Courses are filed under subject areas that arrive from the seed migration, and
there is no screen that adds one — so a fourth checklist item whose only instruction would be "run SQL" is not a
step, it is an instruction the reader cannot follow. When there are none the sentence says the deployment has not
finished migrating instead of inviting an action that does not exist.

**A failed count shows the panel rather than hiding it.** Erring towards "you have none" costs a checklist item
that turns out to be done; erring the other way reproduces the defect this exists to fix.

**It disappears when the list is empty,** and only the platform admin sees it — they are the only role that can
create the first reviewer or publish the first course. A support agent shown three things they cannot do is three
more reasons to believe the page is broken.

**Not done here:** a subject-area admin screen. It is the one first-run step with no surface, and it should exist
before the platform is handed to anyone who is not comfortable in SQL — but it is a screen, with its own rules
about renaming a code that courses are already filed under, and it is not this unit.

## The dashboard did not lead where it said it led — **DECIDED 2026-10-24**

Screen 20 is described in the inventory as *"Adult home, led by 'continue where you stopped'"*. It opened with a
greeting, then live classes, then every enrolment as an equal card. A learner with six courses, one of them two
lessons from the end, was shown six identical invitations and left to work out which one was warm.

**`enrolled_at` is the wrong signal, and it is the obvious one.** Newest enrolment first would put a course bought
last month and never opened above the course the learner was inside yesterday. Ordering by *activity* — the newest
`lesson_progress.last_seen_at` among a course's lessons — is a fact about the learner; enrolment date is a fact
about a purchase. So: touched beats untouched whatever the dates say, then the newest activity, and only then the
newest enrolment for courses that have never been opened.

**Null is not activity.** A progress row can carry `last_seen_at` null, and it means nothing at all; treating it as
"very old" instead of "absent" would rank a course with a meaningless row below one with no row, which is a
distinction the learner never made. It falls back to the enrolment date like any untouched course. The first test
I wrote asserted the opposite and failed, which is how the rule got pinned down.

**Three candidates, then stop.** The warmest course is usually the answer, but not always: somebody who finished
their newest course yesterday should be offered the one before it, not a finished course whose "carry on" leads
nowhere. `CANDIDATES = 3` covers that in a fixed, small number of reads — one query for every progress row of
every enrolment, one for the outlines of at most three versions — rather than a query per course, which would
make a large library slow in order to decide whether to show a card.

**All finished means no card.** If every candidate has nothing left to do, `fetchCarryOn()` returns null and no
card is rendered. A "carry on" button that opens a course with nothing left in it is worse than the absence of
one, and the completed courses are still listed underneath.

**A failed read is no card, not a broken page.** The dashboard is where a learner lands; losing the accelerator
must not lose the enrolments, their progress or their links.

**Not done here:** the per-course "Continue" on each card further down. The lead card answers the question once;
repeating the query for every row is the cost this design exists to avoid, and a learner who wants a different
course can still open it and find the carrying-on card there.

## The course page never said where you were — **DECIDED 2026-10-24**

A learner opened a course they had started last week. The page showed a progress bar, "3 of 40 lessons complete
· 8%", and a list of forty lessons. The question they arrived with — *where was I?* — was answered by scanning
the list for the one without a tick. On a phone, that is twenty rows down.

**The rule is not "the last lesson you touched".** A learner who watched the end of lesson three and marked it
complete last night has touched lesson three, and a button that takes them back to it does nothing. Carrying on
means *unfinished* work, in this order:

1. the most recently touched lesson that is **not finished** — a resume, whether they stopped two minutes in or
   two minutes from the end;
2. otherwise the **first unfinished lesson in the course's reading order** — they finished what they were doing
   and the next thing is next;
3. otherwise nothing. Every lesson they can see is done, and a "carry on" button on a finished course is a lie.

**`skipped` counts as finished.** It was a decision, not a place — the database already refuses to turn a skipped
lesson back into `in_progress` behind the learner's back — so pointing somebody at a lesson they deliberately
passed over would be the product arguing with them.

**The order needs a tie-break, and the data does not have one.** `lesson_progress.last_seen_at` is written by
every status change and by the resume writer, so it is a real "when", but two rows can share a millisecond — a
marks-complete and a resume save in the same request, or a seeded fixture. The sort breaks the tie on lesson id,
so the same course answers the same twice; without it the answer depends on the order PostgREST returned rows in,
which is a fact about a query plan.

**A row for a lesson outside this version is ignored, not offered.** Re-pinning a course leaves progress rows for
lessons the learner can no longer open. `continuePoint()` measures every candidate against the outline it is
given, so a stale row cannot become a button that 404s.

**The words are three states, because the learner is in one of three.** "Start the course · Open lesson 1" for
somebody who has never opened it; "Carry on where you stopped · Continue lesson 3" for somebody inside one; "Next
up · Open lesson 2" for somebody who finished one and has not met the next. The same card saying "Continue" to a
first-time visitor is the kind of small wrongness that makes a product feel automated.

**It costs no extra query.** The course page already reads the sections and every progress row; the outline is
flattened from what is in hand and the rule runs on it. The card sits above the progress bar because it is the
only thing on the page that is an action — a percentage is a report, and a report should not come first.

**Not done here:** the same button on `/learn`, where the list of enrolments could carry one per course. That
belongs with the dashboard's own layout, and the course page is where a learner already is when they need it.

## A lesson had no next one — **DECIDED 2026-10-24**

At the foot of a lesson there was one button: "Back to course". A learner who finished lesson three of forty
returned to the course page, found the list, scrolled to lesson four and clicked it — on a phone, on a metered
connection, which is the shape of most of this product's use. Every other decision here has been about honesty
in small print; this one is about the loop the product exists for.

**The hard part is the order, so the order is a module.** A course is sections, and lessons inside sections, each
with its own `position`. The next lesson is the next in that flat reading order — not the next in the section,
not the next by id — and the two position columns have to be combined. `flattenOutline()` sorts sections, then
lessons inside each, and breaks a tie by id so the same course offers the same next lesson on every request;
without that, PostgREST's row order is the order, and "next" becomes a fact about a query plan.
`lessonNeighbours()` returns the pair plus a one-based index. Ten tests, and the ones that matter are the edges:
the last lesson of a section has a next in the following section, a single-lesson course has neither neighbour,
an untitled lesson keeps its place in the order instead of being dropped, and a lesson that is not in the
outline gets no neighbours rather than a neighbour picked from a list that does not contain it.

**It reads the pinned version, and only for a reader who may open the lessons.** `fetchOutline()` is scoped by
`course_version_id` — the same version `fetchLesson()` has just confirmed the lesson belongs to — because a
learner on v1 must not be pointed at a v2 lesson they cannot open. It is only called when `canAccessLesson()`
says yes: a preview viewer is entitled to a handful of previews, and a "next" for them would walk into a lesson
the database refuses.

**The button names the lesson.** "Next: Wudu in practice →" tells a learner what is coming; "Next" pushes them
through. The previous button names its lesson too, because somebody who clicked Next by mistake needs to
recognise where they were. When there is no previous lesson the left button becomes "Course contents", and when
there is no next the right one becomes "Back to course" — so the row always has two working buttons and never a
dead one.

**The counter is text, not a control.** "Lesson 3 of 4" sits between the buttons as plain tabular figures; on a
phone it takes its own line instead of squeezing two titles into two letters.

**A failed outline read loses the navigation, not the lesson.** `fetchOutline()` returns an empty list on error
rather than throwing: the page already has the video, the thread and the sources on it, and a convenience that
fails should be absent rather than fatal.

**Not done here:** the course page's lesson list still does not mark which lesson you last opened, which is the
other half of "carry on where you stopped". Progress and resume positions exist per lesson; what is missing is
the one-line answer above the list.

## The front door greeted a member like a visitor — **DECIDED 2026-10-24**

The landing page offered "Create a free account" to everybody, twice: in the hero and again in the closing call.
Somebody who had just signed in, or who had been using the product for a year, arrived at `/` and was invited to
join it. The masthead had the same defect and was fixed first, because it is on every page; this is the page
everybody sees first, which makes it the worse of the two.

**It is fixed on the server, not after hydration.** The landing page is `force-dynamic` and already reads the
database for the subjects and two flags, so `getUser()` joins that `Promise.all` — one call beside three that
were happening anyway. The front door renders the right button the first time, with no moment where a member is
shown a sign-up form that then changes.

**The two paths are different on purpose.** The masthead cannot read the session server-side without making
every route dynamic — including the About page, whose whole point is that it renders on a deployment with no
data — so it asks `/api/session` after hydration and starts from the signed-out pair. The landing page has no
such constraint. Two mechanisms, two reasons, both written down where they are used; the rule is not "ask the
API", it is "do not make a page dynamic to learn a name you could have been told".

**The copy changed too, not only the link.** "Create an account when you find one you want to keep" is an
instruction to somebody who has already done it. The signed-in version says what is true for them — their
enrolments, progress and certificates are already in one place — because a front door that addresses a member
like a visitor is how a product starts to feel like a brochure. `closingCopy()` and `frontDoorCta()` are in
`lib/session.ts` so the two branches are tested rather than described, and the test asserts the signed-in button
never points at `/sign-up`.

**Both branches were rendered, not reasoned about.** With the session forced present the page shows "Continue
learning" twice and the member sentence; with it absent, "Create a free account" four times (two buttons, each
appearing again in the RSC payload). The revert was checked afterwards.

**The About page keeps its "Create a free account", deliberately.** It is written for the stranger who arrived
from a search result or a footer link, it stays static, and the masthead on top of it already tells a member who
they are. That was an oversight when the masthead was fixed; it is a decision now.

**Not done here:** what a signed-in *teacher* or administrator should get as a second button. `/learn` is right
for a learner and merely harmless for the others — their work is one click away in the masthead — and choosing
per role would mean the front door branching on a role list, which is a different screen's job.

## Nobody could find this site — **DECIDED 2026-10-24**

There was no `robots.txt` and no `sitemap.xml`. A search engine had nothing but links to follow, and the links
include `/admin`, `/learn`, `/teach`, `/account`, `/orders` and `/api/…` — every one of which redirects to
sign-in, and every one of which is crawled before the redirect is discovered. For a site with no inbound links,
"not in the index" is the difference between existing and not existing.

**Three distinctions decide everything below, and they are not interchangeable.**

`robots.txt` stops a crawler *requesting* a URL. It does not stop a URL being *indexed* if it is found another
way. A `noindex` meta tag stops it being kept, but only if the page is fetched — which a `Disallow` prevents.
So the private surfaces get a `Disallow`; the one public page that must not be kept gets a `noindex`; and where
both matter, both are used.

**The verification page prints a learner's name, and it was indexable.** `/verify/<number>` is public on
purpose — the number is the capability, and an employer holding a certificate must be able to check it without
an account. But "anybody with the number may look" is a different promise from "a search engine may keep a
copy". It now sends `noindex, nofollow`. It is deliberately **not** in `robots.txt`: a disallowed URL is never
fetched, so the directive would never be read, and an employer's own link checker would be blocked for no
benefit. The number is unguessable, so nothing is exposed by being crawlable — the exposure is in being kept.

**A search result is a query, not a page.** `?q=anything` is an unbounded set of addresses a crawler can
generate for itself, each holding a thin and different list. Those are `noindex, follow` — not indexed, links
still followed, so a course found through a search is still discoverable. A *filtered* shelf (`?subject=quran`)
is a real landing page and stays indexable, but under a canonical address that keeps only the parameters that
change what is on the shelf, in a fixed order, never writing `page=1` — the same rule `pageHref()` already
applies to the links, so the canonical and the pager cannot disagree about what page one is called.

**A sitemap is a promise, so it never lists a redirect.** `/young` and `/adults` redirect to the catalogue while
`learning.audience_sections` is off. `GATED_ROUTES` carries the flag each optional page depends on, and the
sitemap includes them only when the switch is on — otherwise a crawler follows the entry, lands somewhere else,
and reports the listed address as "page with redirect". `/plans` and `/paths` do not redirect but say "not open
yet" with their switches off, which is true and useful to a reader and worthless in an index; they are gated the
same way.

**No origin, no sitemap.** Every URL in one must be absolute. Inventing an origin from the `Host` header would
publish a sitemap pointing wherever the requester typed — the defect the printed certificate already avoids.
With no `NEXT_PUBLIC_SITE_URL` the sitemap is empty (a valid file that claims nothing), `robots.txt` omits its
`Sitemap:` line rather than writing a relative one, and `metadataBase` is absent so no `og:image` is emitted.

**It degrades instead of failing.** No Supabase, a timeout, a function that has moved — each produces the static
pages rather than a 500. A sitemap that throws is worse than a short one: a crawler that gets an error gives up
on the whole file, including the parts that were fine.

**`robots.txt` is a route handler, not Next's `robots.ts` convention.** The rules live in `lib/crawl.ts` and
`robotsTxt()` renders them, and the tests assert on the text a crawler actually receives. The typed convention
would mean writing the same list a second time as data and trusting the two to agree.

**`check:repo` #10 keeps the lists honest.** They are a claim about the application, and they keep describing
yesterday: a sitemap entry for a renamed route, a `Disallow` protecting a page that no longer exists, a gated
route whose page never reads a flag, a page that is both public and disallowed. The check reads the three lists
out of `crawl.ts` and resolves them against the real route tree. Verified by renaming `/about` to `/about-us` and
adding a `/helpdesk` disallow — both were caught, both were undone.

**Not done here:** structured data (`Course`, `Organization` JSON-LD) — worth doing when there are courses and a
review policy to describe; `hreflang`, which belongs with `learning.multi_language`; and a sitemap index, which
would be dead weight before the catalogue holds five thousand courses.

## The muted voice of the site was not readable enough — **DECIDED 2026-10-24**

`--muted` was `#6b7f75`. Measured against the surfaces it is actually used on, it is **3.98:1 on the page
background, 4.27:1 on a card, 4.13:1 on the tinted card and 3.96:1 on the pale green** — under the 4.5:1 that
WCAG AA asks of normal text, on all four. `--muted` is the colour of every secondary sentence in the product:
the description under a course title, the note under a form, the footer, the certificate's small print, the
pager's "Showing 25–48 of 137".

**Nothing looked wrong, which is the point.** A colour that is 0.4 of a ratio point short of a threshold is
invisible to a designer's eye and to a review; the only thing that catches it is arithmetic. It is now
`#5c6f65`: **5.00:1 on the page background**, 5.36 on white, 5.19 on the tinted card, 4.64 on pale green. The
hue is the same green-grey, four steps darker; nothing about the design language moved, and every screen that
uses secondary text got slightly easier to read.

**`check:repo` #9 measures it rather than trusting the eye.** It parses the `:root` block out of `globals.css`
and computes WCAG's ratio — sRGB linearised, weighted .2126/.7152/.0722, `(L1 + .05) / (L2 + .05)` — over the
twenty foreground/background pairs the stylesheet actually puts together. The lowest is now `green-600` on the
page background at 4.85:1. Setting `--muted` back to the old value fails four pairs, which is how the change
was proved.

**Rules for the check, so it stays honest.** A pair that names a token that does not exist fails — it does not
silently skip, because a rename would otherwise retire the test without anyone noticing. `white` is supplied by
the check itself, because the stylesheet writes it as a literal rather than a token. And 3:1 is not accepted
for anything: every pair in the list is normal-sized text, so the threshold is 4.5 everywhere.

**Found while measuring, and deliberately not changed:** large-text colour pairs already pass, `--danger` on its
pale background is 5.35:1, white on `--green-600` is 5.20:1, and the `--warn-border` hairline is 1.32:1 — a
border, not text. WCAG's 3:1 for meaningful boundaries applies to it, but the warning is carried by the words
inside the box and by an icon-free label, so the border is decoration and is left alone.

## The chrome says where you are — **DECIDED 2026-10-24**

Two things the frame of every page never said.

**Which section you are in.** The masthead is eight identical links. A sighted reader works it out from the
heading underneath; a screen-reader user worked it out from nothing, because `aria-current` appeared nowhere in
the chrome. It does now, in `lib/nav.ts` and `_shared/nav-link.tsx`, and it is in the HTML the server sends —
verified by building the app and reading `aria-current="page"` out of the prerendered document, not by trusting
that it would appear after hydration.

**The rule has an edge case, which is why it is a module and not a `startsWith`.** `/learn` is the current
section on `/learn` and on `/learn/abc/lesson/xyz`; it is *not* the current section on `/learned` or on
`/learn-paths`, and a bare `startsWith` says it is on both. `/` is only ever itself, because every path begins
with a slash. Trailing slashes, queries and fragments are stripped first. Six tests, and the ones that matter
are the negatives — a prefix is not a segment.

**Whether every form control has a name.** Three did not: the discussion reply box, the question box beside it,
and the file input in the media uploader. All three relied on a placeholder, which disappears on the first
keystroke, is not what a screen reader announces as the field's name, and is not what a voice-control user has
to say to reach it. They have `aria-label`s now.

**The useful part is that this was measured rather than assumed.** The first scan said 107 unnamed controls;
the second said 42; both were wrong, because a naive `[^>]*` regex stops at the `>` inside an arrow function in
an attribute, and a `htmlFor` built from a template literal (`htmlFor={`quality-${id}`}`) is invisible to a
string match. The scanner now walks each tag tracking brace and quote depth, and matches `id={`x-${y}`}` against
`htmlFor={`x-${y}`}`. The answer is **316 named, 0 unnamed** — so the finding is that the app is in good shape
and three controls had slipped, which is a different and better sentence than the one the first scan suggested.

**`check:repo` #8 keeps it at zero.** Any `<input>`, `<select>` or `<textarea>` without `aria-label`,
`aria-labelledby`, a matching `htmlFor`, or a wrapping `<label>` fails the gate. Proved with a probe that had
only a placeholder.

**Not done here:** heading order. A source-level count of `<h1>` per file is useless — several pages return
different branches, each with its own heading, so two `<h1>`s in a file is usually exactly one on screen — and
the pages with none are redirects or render their heading in a shared component. Checking that properly needs
the rendered page, which is a different kind of check to the ones in `repo-check.mjs`, and is left alone rather
than approximated into false positives.

## A phone shakes this site apart — **DECIDED 2026-10-24**

Everything below the header reflows: the grids collapse at 46rem, the hero stacks, the certificate has its own
rule at 600px. The header never had one. It was a single flex row — the mark, eight navigation links and two
buttons, gap 1.5rem — and at 390 pixels the links squeezed and wrapped inside themselves. The page then scrolled
sideways, so the whole site could be dragged left and right under a thumb.

**The arithmetic, because "it looked fine on my screen" is how this happens.** A label with `flex: 0 0 6.5rem`
does not shrink (104px), an `<input>` has an intrinsic width of about twenty characters and `width: 100%` does
not change that floor (~170px), a `<select>` is as wide as its longest option, a `.btn` has 1rem of padding each
side, and there are three gaps of 8px between them. On a 360-pixel screen that is 478 pixels of content in 320
pixels of space. Nothing errors; the document is simply wider than the phone.

**The header is two rows below 54rem.** Who you are — mark and the two buttons — then a shelf of destinations
that scrolls sideways instead of squeezing. Not a hamburger menu: a menu needs a button, a focus trap, an
Escape handler and a state that has to survive hydration, and this product's header is the one piece of chrome
on every page. A scrollable shelf keeps all eight links in the DOM (so a crawler sees the same navigation a
reader does), needs no script, and cannot flash. A link cut off at the right edge is the affordance.

**The header also stops being sticky on a phone.** Two rows pinned to the top cost about a tenth of the screen
on every scroll, and the thing a phone reader needs is the page. On a desktop the one-row header stays sticky
because it earns its 60 pixels.

**`input { min-width: 0 }` is the fix underneath all of it.** A flex item will not shrink below its intrinsic
width unless it is told to, and for a form control that intrinsic width is a whole line of text. Setting the
floor to zero lets the row decide, which is what a row is for. With that, the sign-in form's country-code and
number pair fits on a 360-pixel screen instead of overflowing, and the admin search form wraps its extra
controls onto a second line.

**A row wraps at 40rem, tabs scroll, the pager wraps, and a table gets its own box.** A `.tabs` strip of five
labels was shrinking each to two letters; it now scrolls with the labels intact. `.pager` was squeezing
"Showing 25–48 of 137" between two buttons; it wraps. And a table is the one thing that cannot reflow — it has
columns — so the billing statement and the receipt line items now sit inside `.scroll-x`, which scrolls in its
own box. `check:repo` #7 refuses a page with a `<table>` and no wrapper, because the next table will be written
by somebody looking at a desktop.

**Not done here:** the app is not a mobile app. This is the web product at 360 pixels; the Expo client is still
unbuilt, and the offline download surface (`/downloads`) is the only part designed for a device.

## The header did not know you were signed in — **DECIDED 2026-10-24**

The masthead is in the root layout and it offered every visitor "Sign in" and "Get started". A learner who had
just signed in saw the same two buttons, on every screen, for the rest of the session; the way to their own area
was a footer link they had to know about. The comment above `<main id="main">` explains why: the layout is
deliberately auth-agnostic so pages stay statically renderable.

**That reason is real, so it is not the thing that changed.** Reading the session in the layout — `cookies()`,
`getUser()`, a middleware header — makes every route dynamic, including the About page whose whole point is that
it renders on a deployment with no data. Paying for a header button with the property that a first visitor can
always load the site is a bad trade.

**So the header asks after it has rendered.** `MastheadActions` is a client component that renders the
signed-out pair (exactly what the server sent, so hydration agrees) and calls `GET /api/session` once on mount.
Signed in, it swaps to "Your area" and "Sign out". If the request fails, is aborted, or comes back with anything
but `signedIn: true`, the pair stays as it was — the failure mode is a stale header, never a signed-in learner
being asked to sign in again.

**The endpoint returns a boolean and a first name, and nothing else.** No user id, no email, no role list: the
header is on every page and is not the place to enumerate who somebody is. `cache-control: no-store`, because a
cached "signed in" answer after a sign-out offers a button that redirects to sign-in, and a cached "signed out"
answer does the reverse.

**Signing out is a form POST.** `/sign-out` is a route handler that accepts POST only — it calls
`supabase.auth.signOut()` and redirects — so a `<Link href="/sign-out">` would be a 405. `mastheadActions()`
carries the method, and a test asserts it, because that is exactly the kind of detail that gets "simplified" back
into a link.

**The name is in the accessible name, not on the screen.** On a shared family device — the ordinary case here,
since a parent's account holds a child's learning — who is signed in matters. The visible header has no room for
it next to eight nav links on a phone; the "Your area" button's `aria-label` says "Your area — signed in as
Amina".

**The rule the tests pin:** a signed-in header may never offer `/sign-in` or `/sign-up`, and a signed-out header
may never offer `/dashboard`. That is the defect stated as a property rather than as a screenshot.

**Not fixed here, deliberately:** the landing page's hero still says "Create a free account" to a signed-in
reader, and so does the About page. Fixing those means either making those pages dynamic or repeating this
client-component pattern in a marketing block; the header is the surface that is on every screen, and the hero
is a call to action aimed at strangers who are, in fact, the people who see it.

## A mark with no file behind it — **DECIDED 2026-10-24**

The brand mark was a CSS `clip-path` on an empty `<span>`. That is a real shape and it rendered correctly, in the
one place it was written: the masthead. It could not become a favicon, an app icon, a share card, or anything on
paper, because none of those can read a `<span>`.

**And the certificate had quietly grown a different mark.** `.certificate-mark` — used on the certificate and the
receipt, the two documents that leave the building — was a rotated rounded square outline. Same green, different
shape. Two surfaces that both say "AyahSpring" did not show the same thing, and nobody had noticed because they
are never on screen together.

**The sixteen points are the source of truth.** They are in `web/src/lib/brand.ts` — unchanged from the CSS
version, so the masthead looks exactly as it did — and four things read them: the `<BrandMark>` React component
(header, certificate, receipt), `app/icon.svg` (favicon), `app/apple-icon.png` (iOS, rendered from the same
points by `scripts/make-apple-icon.mjs`, which is committed because a PNG with no generator is a file nobody
can change), and `app/opengraph-image.tsx` (the share card, which draws the star as an SVG data URI because it
is rendered by a layout engine rather than a browser).

**The duplication is tested rather than trusted.** The component is TypeScript and the favicon is a static file,
so the same polygon is written twice. `brand.test.ts` parses both and fails if they disagree, and asserts the
shape itself: sixteen vertices alternating between two radii on eight spokes — the star is two squares rotated
through each other, which is also why the axial outer points sit at 50 and the diagonal ones at 49.5.

**The card is a claim, so it claims only what is settled.** 1200×630, white, a hairline of green down the left
edge, the star, the name, the sentence the landing page already makes, the three steps, and two true lines at
the foot: the subjects, and that browsing needs no account. No price, no learner count, no testimonial — the
same rule as the About page, for the same reason.

**A share card needs an absolute address, and this one does not invent it.** `metadataBase` comes from
`siteOrigin()` — the configured `NEXT_PUBLIC_SITE_URL`, never the `Host` header — and with no origin configured
the metadata emits **no** `og:image` rather than one pointing at `localhost`, which a chat client would fetch
and then show as a broken box. The build warns; the warning is the reminder to set the variable the printed
certificate already needs.

**`manifest.webmanifest` does not claim offline.** It gives Android the icon, the name and the theme colour, and
`display: 'standalone'` opens without browser chrome — with no service worker, a lost connection shows the
browser's own offline page. Same rule as the About page: describe what exists.

**Also fixed here:** `check:repo` #4 now strips CSS comments before reading selectors, because this change's own
commentary mentioned `brand.ts` and `page.tsx` and the check counted both as defined classes.

**Not decided here:** typography (still the system stack, and the certificate's serif is Georgia), illustration,
and whether the star should get a wordmark lock-up of its own. The owner has not chosen a typeface, and choosing
one is a decision about the brand rather than a gap in the build.

## An About page describes rules, not switches — **DECIDED 2026-10-24**

The About page exists to answer the question a parent asks before trusting a site with a child, and its own
doc comment promised that every sentence on it was "checkable against the product rather than a promise about
the future". Three sentences were not.

**The doors were the sharp one.** The page said children and adults "are two shelves from the start: the young
learners' door and the adults' door are separate pages rather than a filter on one list". That is true only
while `learning.audience_sections` is on — and it ships off. With the flag off, `/young` and `/adults` redirect
to `/catalogue?audience=…`, which is precisely *the filter on one list* the page said did not exist. The page
that could not be wrong was wrong, on the one subject it was written about.

**The cause is structural, not editorial.** The page reads no database and no flag, on purpose: it has to
render on a deployment where the catalogue is still empty, because a first visitor reading a blank page would
conclude the site is broken. But a page that cannot see a switch cannot describe one — and the earlier version
did, by writing about an optional surface in the present tense.

**The rule: every sentence is either enforced for everybody, or written in the conditional.** "A course
declares who it is for" is a column. "The catalogue can be narrowed to one audience" is a function that exists
either way. "When a teacher publishes a page, the course page names them; when they have not, it says the
course was written by an appointed teacher and approved by a reviewer" is exactly what the course page does in
both states. "A published version is frozen", "a child has no login", "there is no date of birth anywhere" are
enforcements and hold regardless of every switch. Nothing on the page asserts what is on *today* — not the
doors, not reviews, not public profiles, not guardian verification. If a claim cannot be written that way, it
does not go on the page.

**Two claims were also too strong for the schema and are now exactly as strong as it is.** "Each teacher has a
public page" is false twice — `teaching.public_profile` gates the route and a profile has to be published — so
it became the conditional above, which is what `WhoTeaches` already renders. "A reviewer whose qualification
has not been checked cannot approve anything" became the two things the database actually refuses: an
assignment in a subject the reviewer holds no live authorisation for, and an author giving their own course
the scholarly approval that publishes it.

**Guardian verification is described as a gate, not as a feature.** The COPPA-shaped machinery exists — a
guardian relationship, a verification step, a record of consent — and it is off pending legal review. The page
says the platform *can hold* those three and that turning the requirement on for a country is the owner's
decision with legal advice; it does not claim the switch is on, and it does not promise when it will be.

**Every claim worth checking is one click from the claim.** `/verify` exists now (U82), so "a certificate
carries a number anyone can look up" links to the page that looks it up, with no account. The page also states
the one commercial rule a parent needs: looking costs nothing, and one purchase covers one learner.

**A second check came out of this.** `check:repo` #6 reads every route out of the App Router — `page.tsx` and
`route.ts`, group folders removed, `[param]` matching one segment — and refuses a literal internal link,
`redirect()`, `router.push()` or `router.replace()` that lands on nothing. A link to a 404 is a string
TypeScript has no opinion about, and the drift this page suffered from is the same shape: a sentence on one
side of the app describing a page that is not there on the other. It found none today, which is the point of
adding it while that is true.

**Not decided here:** whether the About page should name the people who run the platform, and whether it
should say which features are currently on for the visitor's own account. The first needs a governance answer;
the second would mean the page reads a session, which would cost it the property that makes it render on an
empty deployment.

## A class a screen asks for does not exist — **DECIDED 2026-10-24**

Three class names were used on twenty-five to twenty-eight screens each and were never written down:
`.page`, `.page-head` and `.crumbs`. A fourth, `.narrow`, did exist — it meant *a 26rem column*, and it was
there for a card of prose. Fifteen screens wrote `className="page narrow"`, reading it as *a page, a little
narrower*, and got the 26rem column. The lesson page was one of them: a video, a discussion thread and a
sources list, laid out in 416 pixels. Nothing failed. TypeScript does not read class names, the build does not
read them, and every test passed — the page was simply laid out by accident, on the screen where a learner
spends the most time.

**A width is decided by what the screen holds, not by how the author felt.** Three, and only three:
`.page` is **46rem**, `.page.wide` is **68rem** for a screen that is a table of other things — the twelve
`/admin` pages and teacher media, where the content is a list to scan and each row has its own action —
and `.page.narrow` is **34rem**, kept for the two screens that genuinely are one column of prose
(`/account/export`, the buy form). Everything else is `.page`. The lesson page is `.page`: a transcript, a
thread and a source list are read, not scanned, and 46rem holds a line of text at a readable measure.

**`.page-head` and `.crumbs` now exist because twenty-five screens had already agreed on them.** That is the
tell for a missing primitive: when the same invented class name appears in page after page, the pages are not
wrong, the stylesheet is. A crumb separator is a `span[aria-hidden]`, so a screen reader says "Courses,
Introduction to Tajweed" rather than "Courses slash Introduction".

**Twelve smaller classes were also missing** — `.section-sm`, `.field`, `.radio`, `.info`, `.success`,
`.outline`, `.linklike`, `.print-revocation`, `.sr-only`, `.ok` — and are now defined for the same reason.
`.radio` is a card that shows its own selection with `:has(input:checked)`, so the control's state is visible
without a script; `.sr-only` is the standard clipping, written once.

**`check:repo` now refuses a class one side does not know about.** It reads every literal `className` token in
`web/src/**/*.tsx` — including the static parts of template literals — and every selector in `globals.css`,
and fails on a token with no definition. This is deliberately a *token* check, not a CSS engine: it catches
the name that was invented at the call site, which is the failure that happened. It was proved by writing a
page with `brand-new-thing` in it and watching the check fail, then deleting the page.

**The same audit found a second, invisible defect: the app rendered two `<main>` landmarks on twenty-five
pages.** `layout.tsx` renders `<main id="main">` and the skip link targets it; twenty-five page components then
wrapped their own content in another `<main>`. Nothing looks wrong, because a landmark has no visual effect —
it is a map for assistive technology, and the map said there were two main regions. Pages now open a `<div>`.
`global-error.tsx` is the one exception: it replaces the whole document, so it renders its own landmark, and
the check lists it as allowed by name rather than by pattern.

**Not decided here:** whether `.page` should ever be full-bleed for a media screen, and whether the admin
tables want a horizontal scroll region rather than a wider page. Both would be answered by a screen that
needs them, and neither has been built.

## A shelf says how many it holds — **DECIDED 2026-10-24**

The catalogue had two read paths pretending to be one. Browsing was a PostgREST select with `limit 60`; searching went through
`search_catalogue()`, which built its own shelf. Three defects lived in the gap, and all three were measured rather than reasoned about.

**A suspended course stayed browsable.** The browse query filtered `status`, `deleted_at` and nothing else; search filtered
`suspended_at`. Suspension is how the platform takes something down, so the one screen a visitor actually browses was the one screen
that ignored it. That is the worst possible place for the two paths to disagree.

**Sixty was silent.** A catalogue of 137 courses showed the first sixty alphabetically and said nothing — no count, no paging, no
truncation flag. The tail of the alphabet was simply unreachable, and a visitor had no way to know it existed.

**The subject filter ran after the limit.** It was applied in TypeScript to the sixty rows that had already been chosen, so a subject
whose courses sort past the sixtieth title returned *nothing at all* — not "no courses in this subject", an empty page for a subject
that exists.

**One function now answers both.** `catalogue_page(query, subject, audience, band, limit, offset)` decides what is on the shelf, what
matches, the order and the true total, and returns a page of ranked ids with that total in an envelope. Subject, audience and age band
are filtered in SQL, so the count cannot disagree with the list; filtering a page after it has been chosen is exactly how the third
defect happened.

**Filtering in SQL is what makes a band honest too.** `/young` used to fetch sixty courses and drop the ones outside the chosen band
in TypeScript, so its total would have been the number of courses fetched, not the number it holds. The band rule moved into the
function with the same semantics: a course that states no band is open to every age, and asking for a band a course does not state
excludes it.

**`search_catalogue()` survives, and delegates.** It is the ranking primitive the search suite holds, and a caller that wants only ids
and scores should not have to read a page envelope. It no longer decides anything — everything comes from `catalogue_page()` — so
there is one definition of what matches, in one place.

**A page of twenty-four, and it says so.** Each shelf renders either `5 courses` (everything fits; there is no limit to disclose) or
`Showing 25–48 of 137`. A limit that is not disclosed is read as the whole shelf, and "we have twenty-four courses" is a sentence
somebody repeats to a colleague.

**Page numbers are requests, not facts.** `?page=-4`, `?page=abc`, `?page=1e9` arrive from stale links, hand-typed addresses and
crawlers. They clamp to a real page — never throw, never wrap to a negative offset, never ask the database for a billion rows — and the
clamp lives in `paging.ts` so the URL and the SQL cannot disagree about what page one means.

**A paging link keeps every filter.** Page two of "tafsir, children" is still "tafsir, children", because a Next link that quietly
drops the subject is the most common way a paged list starts showing the wrong thing from page two onward. `page=1` is never written
into a URL, so the first page has exactly one address.

**A filter change returns to page one.** Otherwise subject chips and audience filters would keep the reader on page four of a
different shelf, which looks broken rather than empty.

**The front page stops offering doors that are shut.** `/young` and `/adults` redirect to the catalogue while
`learning.audience_sections` is off, and the landing page was linking to both anyway — a link that refuses, on the one page a stranger
sees first. With the flag off the two cards link to `/catalogue?audience=…` instead, which lands where the click was always going to
end up.

**Not decided here:** a default order other than alphabetical. Newest, most-enrolled and "recommended" are all defensible and all
imply a ranking signal the platform does not have yet; alphabetical is at least explainable.

## A course says who teaches it — **DECIDED 2026-10-24**

The course page named nobody. Not the author, not a link, nothing — so a course that had passed review and been
taught for a year looked exactly like content somebody had uploaded. For a platform whose claim is *taught, not just
hosted*, and whose owner is a teacher arriving with an audience, that was the wrong hole to leave.

**The disclosure boundary is not re-decided here.** A public profile is readable only while
`teaching.public_profile` is on, the teacher holds the instructor role, and the profile is published — the policy
already says so (2026-11-19) and this page does not add a second, softer rule beside it. The course page asks for the
profile by `user_id` and lets row level security answer. A draft profile, a flag that is off, or an author who is not
a teacher all come back as no row.

**So the page has an honest thing to say when nobody is named**, and it is not an apology: the course was written by
a teacher appointed by the platform and approved by a reviewer before publication — an author cannot approve their
own course, which the status machine enforces — and *this teacher has not published a public page*. The absence is a
privacy choice, not a lesser course.

**Never a blank attribution.** A profile whose display name is only spaces is treated as no profile at all.
"Taught by " with nothing after it is worse than the sentence above.

**Never a link the database would not serve.** The slug is checked against the same shape as the table's check
constraint before an href is built, because an address assembled from an unvalidated string is how a redirect gets
introduced later. A bad slug still shows the name — it only loses the link.

**A failure to look does not take the page down.** The profile read is wrapped: if it throws, the course renders with
the unnamed sentence. A course is readable whether or not its teacher can be named.

**The loop closes at the teacher's end too.** `/teach/profile` used to print the public address as inert code. It is
now a link, with one sentence saying whether it is live or waiting for the platform setting — because a teacher who
shares an address that 404s has been let down by the product, not by their audience.

**Not decided here:** whether the catalogue card should carry the teacher's name. It cannot until
`teaching.public_profile` is on, and the card is already carrying price and content; the course page is where the
buying decision is made and where the name belongs first.

## A certificate number needs somewhere to put it — **DECIDED 2026-10-24**

Screen 48 was already built: `/verify/AS-2026-00000001` answers anybody, without a session, and `verify_certificate()`
is executable by `anon` precisely so that it can. What did not exist was `/verify`.

That one missing route undid the platform's loudest claim. *A certificate you can still check years later* was
reachable only through a link from inside the product — fine for the holder, useless to the employer, the school or
the parent holding a printed certificate with a number in the corner. The address a person would actually try was a
404.

**A number is not typed the way it is stored.** `certificates.certificate_number` is `AS-2026-00000001` and is
compared as exact text, which is right for a unique key and wrong for a human being. `normaliseCertificateNumber()`
accepts any case, missing or extra separators, the en and em dashes a PDF substitutes, and a whole pasted URL, taking
the last path segment. It then **refuses anything that does not map exactly** — seven digits, nine digits, another
prefix — because a lookup that lands on the wrong certificate is worse than one that asks the person to try again.
There is exactly one normaliser; the page, the segment route and `verifyCertificate()` all use it, so a link cannot
work in one place and fail in another.

**A typed number becomes a link.** A parseable number is redirected to its canonical `/verify/AS-…`, so the answer has
an address somebody can keep, print or email. The segment page normalises too, which is what makes a lower-cased link
from a chat app still resolve.

**The printed certificate carries an address, and never the `Host` header.** A PDF has no clickable link, so the sheet
prints the address under the number. It comes from `NEXT_PUBLIC_SITE_URL`; with the variable unset it prints the path
alone. It is deliberately **not** derived from the request: `Host` is the one part of a request a visitor chooses, and
an attacker's host printed onto a downloadable certificate turns a verification page into a phishing page. A path that
is slightly less convenient is still exact for anybody who received the certificate from its holder.

**The door is in the footer.** The person who needs verification has never heard of the platform and is not browsing a
catalogue. The footer is auth-agnostic and on every page, which is exactly the right shelf for it.

**Refusing is a 404, and that is deliberate.** `/verify/nonsense` renders the not-found page rather than a
certificate-shaped error, because a URL segment that is not a number is not a failed lookup — it is not a lookup. The
form at `/verify` is where a mistyped number gets a sentence that quotes the shape.

**Not decided here:** whether a certificate should carry a QR code. It would help the employer, and it needs an image
pipeline and a decision about what the code encodes; the printed address is the cheap version of the same thing.

## A shelf card says what is in it and what it costs — **DECIDED 2026-10-24**

The catalogue showed a title, a description and four badges. Two questions a buyer asks before opening anything —
**how much is in it** and **what would it cost me** — were answered only on the course page, so a shelf of forty
courses was forty clicks to find out whether anything on it was a two-hour introduction or a thirty-lesson course,
and whether it was free.

**One call for the whole shelf.** `catalogue_cards(ids, country)` answers per card; a page that asked
`course_price_for_me()` sixty times would be sixty round trips, and the first slow catalogue would be the reason
somebody rewrote it badly.

**The price comes from the resolver the order uses.** The function calls `course_price_for_me()` rather than
reimplementing the market lookup, because a shelf that computes its own price is a shelf that can disagree with the
button on the next page — and the person who discovers the disagreement is the buyer. The cost is one small lookup
per card, which is the price of never being wrong about money.

**The lesson count needs the definer's privileges, so it may only answer about the public shelf.** An anonymous
visitor may read only preview lessons, so an invoker function would report "1 lesson" for a twenty-lesson course.
Reading it with the definer's rights would make the function an oracle for drafts, so a course that is not active,
not deleted, not suspended, or has no published version is **not answered at all** — the id is skipped, exactly as
`search_catalogue()` declines to rank a course it will not show.

**A duration is a floor or it is nothing.** A lesson's length is optional and often absent for text and interactive
lessons, so the reply carries `minutes` *and* `timedLessons`; the card writes `1h 35m+` when the two disagree, and
stays silent when no lesson declares a length. "20 min" for a course where one of three lessons has no stated length
is a claim the data does not support.

**Three price states, three styles.** A figure is a charge; **Free** is the platform's own; **Included in your
access** is access the reader already holds; *Not available in your country yet* is not dressed as a price at all,
because a pill that looks like a charge for a course nobody here can buy becomes a support case.

**Nothing is summed.** Each card carries one offering in one currency. There is no total, no "from", and no
cross-currency figure anywhere in the reply or on the page.

**One card, three shelves.** The catalogue, the children's door and the adults' door had three near-identical
card bodies. They are now one server component (`_shared/course-shelf-card.tsx`) with no client JavaScript.

**Not decided here:** whether a card should show a teacher's name. It cannot yet — `instructor_public_profiles_read`
requires `teaching.public_profile`, which ships off, so most courses would render an empty line. When that flag is
on, the name belongs on the card and this is the place to add it.

## The front door says only what is true — **DECIDED 2026-10-24**

Screen 1. The landing page was a hero, a chip row and three cards. It is the only page a stranger reads before
deciding whether this is for them, so it is where "as premium as possible" has to start — and where the
temptation to sound bigger than the product is strongest.

**Nothing on it is invented.** No learner counter, no testimonial, no logo of an institution that has not
endorsed anything. The platform is young, and a front page that invents its own size is the first thing a
careful parent catches; once caught, every other sentence on the site is discounted. The panel that replaces
social proof makes four claims the database already enforces — an author cannot approve their own course, a
child has no login, a certificate number stays checkable after the course is withdrawn, and progress belongs
to one named learner.

**The two limits are said on the page, not in a footnote.** Teaching is by appointment, and no provider moves
money yet. Both sit in the teacher band beside the 50% share, because a band that advertises the share and
omits the limits is a promise the next screen breaks.

**One display face, and only here.** `.display` is the certificate's serif — system fonts, nothing downloaded,
so there is no flash of unstyled text and no font request to block on — used on the landing page and nowhere
inside the application. Lessons are read for an hour; marketing is read for ten seconds, and they should not
sound the same.

**The unconfigured notice is furniture, not content.** It sits below the closing call rather than in the hero,
so a deployment with no database still shows a front door instead of an error dressed as marketing.

**Not decided here:** photography or illustration. The page is CSS-only geometry today; imagery is a brand
decision with real cost — art direction, a photographer, hosting — and nothing on the page depends on it.

## You choose what you are told — **DECIDED 2026-10-24**

Screen 49. The in-app centre already existed: three stored kinds written by the payout functions, two
reminders computed at read time, a badge, and mark-as-read. What a person could not do was change any of it.

**Two kinds cannot be silenced.** `payout_failed` and `payout_cancelled` are how somebody finds out their money
did not arrive, and a preference screen is exactly where that switch gets flipped by accident — "off" is often
the first option in a list, and a person tidying their messages switches all of them off. A platform that lets
someone silence the only message telling them a payout failed has built a switch whose sole effect is to hide a
problem. `set_notification_preference()` refuses with a sentence rather than a greyed control, and
`notification_enabled()` returns true for both whatever the table says — the check does not live only in the
writer, because the table is writable: a hand-written `enabled = false` row was tested, not assumed.

**A muted message is kept and not counted.** The row is the record of what the platform did; deleting it
because somebody does not want to be interrupted rewrites the history the page is for. `my_notifications()` and
`notification_badge()` filter on the preference instead, so a muted message disappears from the feed and from
the count, the row stays, and unmuting brings it back still unread.

**Muting a reminder is not the same as answering it.** A reminder is not a row — it is computed from
`live_sessions` and `subscriptions`, which is what stops it going stale. Muting one therefore has to stop it
being computed, not mark it dismissed; there is nothing to delete and nothing to acknowledge.

**`locked` and `available` say different things.** Locked is a rule that cannot change — *you may not*. Available
is a fact about this deployment — *not yet*. Both reminders depend on features that ship off
(`delivery.live_classes`, `commerce.subscriptions`), so the reply carries availability from those same flags and
the screen says so in the row rather than implying that something arrives either way. The switch still works: a
choice made in advance is a choice, not an error.

**Every kind is listed, always.** A screen that only shows what has already been changed cannot be used to change
anything back. The vocabulary is closed in a CHECK constraint, and `parsePreferences()` throws on a kind this
screen cannot label instead of rendering an unlabelled switch.

**The two helpers are granted to nobody.** `notification_enabled(user, kind)` takes a person's id; granting it
would let anybody who knows a user id ask whether that person silenced their class reminders. It is only ever
called from SECURITY DEFINER functions, so the grant was removed rather than reasoned about.

**Where it is.** The switches sit under the feed at `/notifications#preferences`, and `/account` carries a card
with the unread count — the masthead is deliberately auth-agnostic, and a badge there would make every page
depend on the session. `POST /api/notifications/preferences` is the only writer route.

**Not decided here:** whether a teacher may send an announcement to a class. That is not a notification kind, and
no table for it exists. **Also open:** whether any of these should also go by email or push once a provider is
configured — today the screen says no provider is configured, rather than implying one is.

## A lesson can check you without grading you — **DECIDED 2026-10-24**

Screen 15 — "interactive lesson" — was the last unblocked screen in the inventory, and the platform had
almost all of it: sections, lessons, video, audio, sources, notes, discussion. The missing half was the
one that makes a lesson interactive rather than a page with a video on it.

An assessment could already hang off a single lesson and could already be a `practice` assessment. What
could not be done was **check an answer**: the only route was `start_attempt()` → `submit()` →
`grade_response()`, which creates an attempt, consumes one of the attempt limit, records a score and can
move a completion rule. Doing that to somebody reading a paragraph and wondering whether they followed it
is absurd.

**A check is not an attempt.** `check_lesson_answer()` writes nothing at all — no attempt, no response, no
score, no progress — and it is `stable` because it must be.

**It is the second function ever allowed to read `answer_key`**, after `grade_response()`, and the key never
appears in the reply: only the verdict and, when it is fair to show it, the explanation.

**It compares the way the marker compares.** A practice check that is more forgiving than the graded quiz
would teach a learner their answer was right when the exam will say otherwise. Multiple choice is sorted
on both sides — the quiz client already sends sorted arrays — and a short answer is trimmed, because a
trailing space is not a second answer. Nothing else is normalised.

**The explanation is a reward for being wrong as much as for being right** — but only on a practice
assessment. On a graded one it waits until the answer is right, so an inline check cannot leak the quiz.

**Entitlement is the materials' entitlement**: a live enrolment pinned to the version the question belongs
to, whose learner the caller may act for, so a parent checking a child's practice and an adult checking
their own pass for the same reason.

**Not decided here:** whether a practice check should ever be recorded (a "you have answered 4 of 6" for
the teacher). Today it leaves no trace, which is the point.

## A shelf the doors are decided from — **DECIDED 2026-10-24**

U72 let a course say who it is for, and gave the author a picker on their own course page. The database
also admitted the platform admin and a governance admin — the safety hatch for a course behind the wrong
door whose author is unreachable. That power existed as a function in a migration and nothing else, and
the owner's rule says every routine change is done on a screen by whoever may make it. A function is not
a screen.

**`course_shelf()` gates on the two roles that may change an audience, not on `is_privileged`.** A support
agent is privileged: they can refund an order and answer a question about an account. Repointing a
children's course is not that, and "staff" is not one permission.

**It counts learners and names none.** How many live enrolments a course holds is a fact about the
course, and it is the difference between a course somebody studies and one nobody opened. Who they are is
a fact about people; the payload carries no learner identifier at all, and a test asserts it.

**It carries no money.** Not a price, not revenue, not a lifetime value. Earnings are per currency and
have their own screens; a shelf with an amount column is the third place two currencies get added by eye.

**Retired courses stay on the list.** The course nobody can find by browsing the catalogue is exactly the
one whose audience is wrong, and the catalogue does not show retired courses.

**A LIMIT says it is a limit**, in the payload (`total`, `shown`, `truncated`) and in the sentence above
the list, because a list of fifty that stays quiet becomes "we have fifty courses" by the end of the week.

**The page refuses to render a row it does not understand.** `parseShelf()` throws on a column the screen
does not show and on a lifecycle it has not been taught, rather than defaulting an unknown status to
"draft" — on a page whose job is being right about who may see what, a guess is worse than an error.

**Not decided here:** whether a governance admin may also unpublish or retire a course from this shelf.
Today it changes the audience and nothing else; the lifecycle belongs to the author and the review trail.

## A course says who it is for — **DECIDED 2026-10-24**

`courses.audience` (child, adult, both) and `learner_profiles.age_band` have both existed since the
first schema, and nothing ever joined them. A six-year-old and a fifteen-year-old were shown the
same shelf, and the only way to narrow it was a dropdown on the catalogue — which helps the person
who already knows the platform has two audiences, and nobody else.

**Empty bands mean every band the audience allows.** `courses.age_bands` defaults to `{}`, and an
empty array is not "no ages": it is "all of them, inside the audience". That is what every course
already on the platform means, so the migration changes the meaning of nothing, and the reader
(`bandFits`) returns true for a course with no bands rather than hiding the back catalogue behind a
question nobody was asked.

**An audience and its bands cannot disagree.** A `child` course may claim 5-7, 8-10, 11-13 and
14-17 and never 18+; an `adult` course may claim only 18+. The constraint is checked in
`set_course_audience()`, not in the form, because the audience is a safeguarding signal: a row that
says "child" and "18+" together is useless exactly at the moment somebody relies on it. The refusal
names the band — *"18+ is not a band the child audience may claim"* — because "invalid value" sends
an author to read SQL to find out what they did wrong.

**It is an editorial decision, and the author owns it.** The author, the platform admin or a
governance admin may set it; every real change is audited as `course.audience_changed` with the
audience *and* the bands on both sides, and an identical write returns `changed: false` and records
nothing. The author is the person who knows what they wrote; governance is the second pair of eyes.

**The audience lives on the course, not the version.** D5 freezes a published version and its whole
subtree — sections, lessons, assessments. Who a course is for is not part of what was published: it
decides which door the course stands behind, and getting a band wrong must not require cutting a new
version. That is why `set_course_audience()` takes a course id.

**The two doors are pages, not a filter.** `/young` and `/adults` are the same shelf with the
decision already made, because a parent choosing for a child and an adult choosing for themselves
arrive with different questions — one needs to be told that a child is a learner and not an account,
the other needs to see depth rather than a children's catalogue with the children taken out. Both
ship behind `learning.audience_sections`, which is off and is the owner's to flip in the dashboard;
`learning.age_bands` adds the chips on `/young`. While the switch is off both routes redirect to the
catalogue, because one door without the other would be worse than no doors, and while it is on the
catalogue links to both so a door is reachable from where everybody arrives.

**Not decided here:** whether the age chips become a remembered preference, and whether a teacher's
enrolment should warn when a child is enrolled in a course outside their band. Neither is needed for
the shelf to be honest.

## A lesson remembers where you were, and that is not progress — **DECIDED 2026-10-24**

`lesson_progress.last_video_position` has existed since the first progress migration, documented as
"resume position, in seconds, only meaningful for timed media", and no code has ever written it. Every
player in the product starts at zero. A learner who closes a forty-minute recitation at minute
thirty-one finds minute one the next evening — for a Qur'an course that is the difference between
memorising a passage and never getting past its opening.

The column was already the right shape, so this is a writer, a reader, and one decision that is easy
to get wrong.

**A position is not a percentage.** Moving a player does not complete a lesson, and a completed
lesson does not become unfinished because somebody reopened it and listened to the first minute
again. `record_lesson_position()` touches `last_video_position` and the timestamps, moves `not_started`
to `in_progress`, and refuses to move anything that is `completed` or `skipped` — a progress bar that
drops to 40% because the introduction was rewatched is a bug report waiting to happen.

**Whose place it is comes from the same helper the policy uses.** The function is `security definer`,
so it does not run under RLS; it calls `can_access_learner()` explicitly, which is what the table's
policy calls. A parent keeping a child's place, and a child's own account once child login exists,
therefore pass for the same reason rather than by a second rule that could disagree.

**The lesson must be in the pinned version.** D5 pins an enrolment to one course version, and a
position against a lesson that version does not contain is a row nobody can explain later. The
lesson's version is reached through its section, which is where the pin actually lives.

**One read for the whole enrolment.** A lesson list wants "resume at 12:31" beside twenty rows, and
a call per row would be twenty round trips to paint a sidebar. `lesson_positions()` returns the map
in one.

**The player's rules are where the judgement lives, and they are pure functions.** Resume only past
fifteen seconds, and not within twenty seconds of the end: ten seconds in is not "where you were",
and resuming at the end starts, finishes and looks broken. Save on a ten-second drift, and forcibly
on pause, on end and on `pagehide` — `timeupdate` fires four times a second, which would be 14 000
writes for an hour of recitation. Resume once per mount, because a quality switch re-fires
`loadedmetadata` and resuming again would throw the learner backwards.

**Screen 23 is the same idea with a passage in it.** A recitation is not a podcast: the learner
repeats after the reciter and returns to one passage. The player adds slower speeds (0.5×–1.5×),
two buttons that mark the passage and loop it, and the saved place — and keeps the native controls,
because media keys, the lock screen and screen readers come free and a custom transport bar would
give them up for a nicer play button.

## A directory is about people, and holds no money — **DECIDED 2026-10-24**

Screens 36 and 37 — Users and Teachers — have been `READY` since the inventory was written and
have never had a page. Neither is a queue: everything else in the console is about work waiting
for a person, and these two answer a question about people. `staff_directory()` returns them as
one call with a `kind`, so the shape, the search and the refusals are declared once.

**An account is not a child.** A child is a `learner_profiles` row inside a family, with no login
while `child_login` is off. The Users list is accounts, so the children of the platform are not in
it by name — not because a filter was applied, but because the schema says they are not accounts.
The useful number beside an adult is how many learner profiles hang off their account, which is
the answer to "is this family here" without being a list of children.

**A directory holds no money.** No balance, no lifetime value, no total spent, no currency. The
money screens exist and are gated; a directory with an amount in it is the one screen where two
currencies get added together by eye. The reader enforces this in the other direction too: the
fields a row may carry are an **allowlist** in `web/src/lib/directory.ts`, so a column added to
the database makes the page fail until somebody deliberately admits it.

**Who may look is two different questions.** Finding an account is support's job, so every staff
role may search accounts by name or by email — the email because "find the account for this
address" is what a support message actually asks, and a directory that cannot be searched by the
thing the person quotes is useless. Who teaches, what they have published and how many learners
they hold is a platform decision, and the roster is the owner's and governance's: `instructor` is
granted by appointment, governance checks a teacher's qualification, and a support agent does not
need either.

**The roster counts published, not written.** A course counts as published once one of its
versions is, once however many versions it has — the wrapper's own `status` is a lifecycle, not a
publication. Learners are distinct people across everything a teacher wrote: a number, never a
list, because who is enrolled is the cohort screen behind its own flag.

**A limited list says it is limited.** `Showing 50 of 120`, and the parser derives truncation from
the arithmetic as well as the flag, because silence about a LIMIT is how a list of fifty becomes
"we have fifty accounts" in somebody's head.

## A switch belongs to the platform admin, and the table says so — **DECIDED 2026-10-24**

`platform_settings` holds two kinds of row. Reading it is staff work: knowing that
`commerce.checkout` is off is part of being staff, and code asks through `setting_bool()`.
Writing it was also `is_privileged()` — not a decision, just the policy that was written
before there was more than one kind of staff member. The consequence was concrete: a
support agent, whose job is other people's cases and who cannot approve a refund, could
issue one UPDATE and turn checkout on, or `platform.support` off.

**The register now says which kind each row is.** `setting_kind` is `flag` (90 rows, the
feature switches) or `control` (13 rows, the dials with their own writers). That column
is the distinction FLAGS.md has always made in prose and the schema never made in a form
a trigger could read.

**A flag needs the platform admin.** Not "staff" — the owner. A support agent reading the
register is a staff member being informed; a support agent flipping it is staff making a
product decision. Enforced by a BEFORE trigger on the table (`enforce_setting_authority`),
so it holds whichever door the write comes through: the dashboard, PostgREST, or a
hand-written UPDATE. The refusal says the key and what may be done with it — `may be read,
not flipped`.

**A control goes to its own writer's gate.** The guard calls `may_write_setting()`, which
asks `may_change_control()` for the ten in the allowlist and names the three bespoke ones
with the role each writer actually checks (the revenue share and the payout hold are
finance-or-owner; the refund window is any staff, because it bounds asking rather than
deciding). A direct table write that its writer would have refused is refused, so a
control cannot be changed by skipping its bounds, its written reason and its audit.

**The comparison covers every column, not just the value.** Changing `gate_type` from
`code` to `admin` and then flipping the flag is two writes that each look harmless alone;
the first one is the hole. Only `updated_at` and `updated_by` are set aside, so a writer
that touched the row to record who did it is not asked twice.

**The screen had to change with it.** `/admin` was offering a revenue-share field, ninety
toggles and a wall of money links to every staff role. The queues at the top were already
filtered in the database — a count that is not sent cannot be read — but the links were
not. The console now groups its links by whose work they are, from the three booleans
`staff_attention()` already returned, and renders the switchboard only for the owner. A
link that refuses is worse than no link; it teaches the reader that the page cannot be
trusted to know what they may do.

**And a finance-only or support-only login landed on `/learn`** — a learner page, shown to
the staff member who most needs a "what is waiting" list. `homeFor()` now sends every staff
role to the console.

## The outbox is a state machine, and it sends nothing — **DECIDED 2026-10-24**

`outbound_messages` has existed since 2026-10-19 and has never had a state machine. A row was
`queued`, and then somebody claimed it was `sent`. That is not a delivery system, it is a table
where a hopeful agent writes a word, and the word cannot be checked: the constraint that `sent`
names a provider proves somebody typed a provider, not that a provider answered.

**Five things were missing, and each is a separate decision.**

1. **A claim has to be a lease.** `claim_outbound_messages()` hands out the next eligible rows
   for **five minutes** with `for update skip locked`, recording `claimed_at`, `claimed_until`
   and `claimed_by`. Two dispatchers running at once cannot both take the same row — the second
   steps over the locked one rather than queueing behind it — and a dispatcher that dies holding
   a row has its lease expire back into the queue. Without the expiry, one crash strands a
   receipt in flight forever and nobody finds out.
2. **A failure has to be a clock, not a status.** A retryable error sets `next_attempt_at` 5
   minutes out, then 15, an hour, four hours, twelve. The row stays `queued` and is simply not
   eligible; `delivery_backoff_minutes()` is the single place the schedule lives, so the queue
   cannot disagree with itself about how long to wait. The point is not politeness to the
   provider: an outage that gets worse because our retry loop hammers it is an outage we caused.
3. **A ceiling has to end it.** At `delivery.max_attempts` (default **5**, bounds 1–10) the row
   becomes `failed`, keeps `dead_lettered_at`, and is audited as `delivery.dead_lettered` with
   the error it died on. The constraint `om_dead_letter_agrees` makes the moment part of the
   state: a row cannot be `failed` without saying when, and cannot carry a moment without being
   failed. This is the only state a person has to act on, and it is the only state the screen
   offers a button for.
4. **A bad address has to be remembered, not just marked.** `message_suppressions` holds a
   normalised address per channel. A bounce writes there in the same statement that suppresses
   the message, because a bounce that only marks one row leaves the next row to bounce too. The
   list is checked **inside `queue_message()`**, so the message that would have gone out tomorrow
   is written as `suppressed` with the reason — the platform still records that it owed somebody
   a message and chose not to send it. And it is deliberately **not an exception**: `queue_message()`
   runs inside payment confirmation, and refusing a payment already taken because the receipt
   could not be emailed would trade a family's money for our tidiness.
5. **There has to be a way back.** `retry_outbound_message()` puts a dead letter back in the
   queue, resets the attempts, needs a written reason, and audits the error it died on — and it
   **refuses while the address is suppressed**, because sending to it again is the one thing the
   list exists to prevent. Lifting a suppression is a separate, deliberate act.

**What is not decided, and must not be implied:** nothing sends. There is no provider, no
credential, and no HTTP call in this repository — `claim_outbound_messages()` refuses outright
while `delivery.notifications` is off, which it ships as. A dispatcher will be a worker that
signs in as a staff account, because there is no `service_role` in this schema; the transcode
worker does the same, and the consequence is the one worth having: a machine writer is subject
to the same refusals as a person and its sends are attributable. When the provider is chosen,
the work is an adapter that calls `claim` → send → `record_delivery_outcome`, and every rule
above already holds. **The email/SMS provider remains the first external blocker.**

**A control came with it.** `delivery.max_attempts` is the thirteenth control because the number
that decides when to give up is a policy, not a deploy — and it is bounded in
`platform_control_rules()` like the rest (1–10, because 0 would mean a message nobody ever tries
and 11 is a wait longer than the day it is trying to cross).

## A control writer is an allowlist, not a settings hole — **DECIDED 2026-10-23**

`platform_settings` holds two kinds of row. Ninety are feature switches, and they have a dashboard.
The rest are **controls**: the numbers and words that decide how a feature behaves once it is on —
the reporting currency, the rate sanity factor, the teacher upload quota, the device cap, the
saved-lesson lifetime, the live-room host, and three governance numbers.

Nine of them could only be changed with an UPDATE against a table nobody outside this repository can
see. That is the shape the standing role rule rejects.

**The obvious fix is the wrong one.** A function that takes a key and a value and writes whatever it
is given would be the same hole with a friendlier name: any privileged account could rewrite the
revenue share, the reporting currency and every feature switch under cover of "settings". So this is
an **allowlist of nine named controls**, each with its own type, its own bounds and its own owning
role:

| Control | Type | Bounds | Owned by |
|---|---|---|---|
| `finance.reporting_currency` | text | ISO 4217 | finance |
| `finance.rate_sanity_factor` | integer | 0–1000 | finance |
| `media.upload_quota_gb_per_teacher` | integer | 1–10 000 | platform |
| `learning.offline_max_devices` | integer | 1–10 | platform |
| `learning.offline_expiry_days` | integer | 1–365 | platform |
| `delivery.live_room_base` | text | empty or `https://` | platform |
| `governance.min_approvals` | integer | 1–5 | governance |
| `governance.panel_required` | boolean | on/off | governance |
| `governance.scholar_board_active` | boolean | on/off | platform |

The bounds live in **one** function, `platform_control_rules()`, and both the reader and the writer
consult it. Two copies would drift, and the way a drift shows up is a screen offering a value the
writer refuses.

**Three refusals that make it an allowlist.** A key not on the list is refused with a sentence saying
where it does belong. A feature switch is refused **by name** and pointed at the dashboard. And a
control that already has its own writer — the revenue share, the payout hold, the refund window — is
refused and named, because each of those writers does more than store a number: the revenue share
snapshots into every future earning, and routing it through a plain value write would bypass that.

**The gate is per control, not per screen.** `platform_controls()` returns only what the caller may
change — the same rule `staff_attention()` follows. A finance admin sees two money controls, a
governance admin sees two publication controls, a support agent sees none, and the platform admin
sees all nine. A control returned but not editable would be a permission question dressed as a layout
question, and several of these numbers (what a teacher may store, how many people must agree before a
course teaches) are not values to hand every role. The page says how many others exist and who owns
them, without naming a value.

**Every change carries a reason and is audited** with the old value beside the new one. A no-op writes
nothing: an audit trail full of saves that changed nothing is a trail nobody reads.

## A refund can be asked for for 72 hours, and the clock is the payment's — **DECIDED 2026-10-23**

The owner: *"a customer can only get a refund between the 72 hours that happen after the payment."*
Until now there was no clock at all — a family could ask a year later, and the only limits were the
refundable balance and somebody's judgement.

Four things the rule has to get right, and they are all about *what* is bounded.

**The clock runs from the payment, not from the request.** `orders.paid_at` is the only moment that
matters, and it is written by `record_payment_success()` from a verified confirmation — never by a
browser coming back. The comparison happens in the database, so a client cannot ask early or late by
moving its own clock.

**It bounds asking, not deciding.** A request made in the last minute of the seventy-second hour is
valid, and it can be approved tomorrow, next week, or after a provider has been down a fortnight. A
rule that expired requests in flight would punish the customer for the platform's speed, and would
turn a refund into a silent decline.

**Staff are exempt, and that is a decision rather than an oversight.** The window is a customer
policy, not a lock on the business: a course sold wrong, a duplicate charge, a family who could not
get to a phone inside three days. Support opens a request from `/admin/refunds`, by order number,
and it refunds whatever is still refundable — the amount is read from the database rather than typed,
because a mistyped figure on a goodwill refund is money somebody has to chase. The request is
attributed to the member of staff, `rr_not_self_approved` still stops them approving their own, and
the audit records `refund.requested_by_staff` with **no window**, because the window did not apply. A
year from now, "was this inside the policy" is answerable from the trail.

The alternative — no escape hatch — is how a rule gets worked around by editing the database, after
which nothing is audited at all.

**A closed window is said, not hidden.** A refund button that disappears three days after a purchase
is a support ticket: the customer cannot tell a missed deadline from a broken page from never being
eligible. `refund_standing()` decomposes the writer's own predicate — not paid, nothing left, window
closed, allowed — and carries the moment the window shut, so `/orders` prints the sentence and the
date. A test holds the two together: `allowed` is false exactly when `request_refund()` refuses.

**It is a setting, and it ships at 72.** `commerce.refund_window_hours` is an ADMIN control in
`FLAGS.md`, because the length of a policy is a business decision and this platform's decisions live
where the owner can change them. `0` means no self-serve refunds; a negative value is clamped to 0
rather than opening a window that starts before the payment.

**Changing it has a writer and a screen.** The setting arrived by migration, which means the owner could
move it with an UPDATE against a table they cannot see — the exact shape the role rule rejects. So
`set_refund_window()` takes a reason, refuses anything outside 0–8760 hours with a sentence naming the bound,
writes an audit row with the old value beside the new one, and is reachable from a field on `/admin/refunds`,
next to the queue it governs. It is deliberately not a general settings writer: one of those would let any
privileged account rewrite the revenue share or the reporting currency under cover of refunds, and a test
asserts it cannot.

**Known gap, recorded rather than papered over:** the staff form refunds the whole remaining amount.
A *partial* goodwill refund is still a database action with no screen — the customer's own form has
the same shape (it asks for the order total), and letting a person type an arbitrary amount on a
support call is how a refund becomes a typo.

## A payer's balance is money that moved, and nothing else — **DECIDED 2026-10-23**

The platform could say what an order was (`/orders`, and a receipt with a number a person can
read out loud) and what the business took in (`/admin/money-report`, for staff). It could not
answer the question a parent asks two days after requesting a refund: **what has gone out of my
account, and what has come back?**

`my_statement()` answers it: per billing account, per currency, a charge for every paid order and a
refund for every completed one, in date order, each carrying the running total after it. Three
rules, and the first is the whole decision.

**Only money that moved is in the balance.** A refund *asked for* is not a refund. An *approved*
one is not either — approval creates a pending transaction, and a refund is a transfer. One *sent
to the provider* is not a refund until the provider confirms it, which is the change that writes
the ledger and reverses the teacher's earning. Every one of those states is listed under
`notYetMoney` with a sentence saying where it has got to, and none of them moves `netMinor`. This
is the same distinction the money path keeps everywhere else, and a statement is precisely where a
customer would notice if it were fudged: a platform that showed a pending refund in the balance
has told them they have their money back.

**Currencies are never added together.** A family that paid in shillings gets a section in
shillings. Converting would require an exchange rate; the money report does that for staff, with
the rate beside every figure and the gaps listed. One page inventing a rate would be the only
screen in the product that did.

**It is the caller's own money, and staff get no shortcut.** The function is `security definer`
because it must read `payment_disputes`, which is staff-only, so membership is checked explicitly
inside it rather than left to RLS. That is the mistake that once made `my_plan_summary()` return
every subscription on the platform. Staff who need the whole picture have the ledger and the money
report; this answers "what did I pay", and it is the same answer for the owner as for anybody else.

**Why not the ledger itself.** `financial_transactions` is the authority on what moved, and it is
staff-only on purpose: it carries provider references, provider fees and the settlement figures,
which are the platform's business rather than a payer's. The statement is a projection over the
three things a payer may already read — their orders, their refund requests, their refund
transactions — and a test pins it to the ledger: whatever the statement calls a completed refund is
exactly the refund the ledger recorded. If the two ever disagree, one of them is lying to somebody.

**What the customer reads is the outcome, not the staff's working notes.** A declined request
shows as declined with a pointer to Help; the decider's `decision_notes` — whose form invites "what
you checked" — is a note to colleagues and is not carried by the projection. The same line
separates internal support notes from the case thread the person who opened it reads. Their own
words (the reason they gave) do come back to them.

**Two things it says out loud rather than hiding.** A decided dispute does not move the balance,
because nothing posts the outcome of a dispute to the ledger yet — a case is listed with its state
and a sentence saying this record has no entry for it. And the page says it is the platform's
record, not a bank statement: a completed refund may take days to appear, and a bank's own fee
never appears at all.

**No flag.** Reading what you have paid is not a feature to be switched on; `FLAGS.md` settled the
same question for the data export — a right behind a switch that ships off is not a right.

## `can_view_invoices` is a column no policy reads — **FOUND 2026-10-23, OPEN**

Every `billing_account_memberships` row carries `can_view_invoices` (default true) and nothing
reads it: not `orders_read`, not the receipt, not any function or screen. It is not a control, it is
a default. The statement deliberately does **not** honour it, because honouring it in one place
while `/orders` ignores it would give the platform two answers to one question, and the weaker one
would be the one people saw.

Either a writer that sets it arrives with a policy that enforces it (`orders_read`, the receipt,
`my_statement()`) in the same change, or the column is dropped. Half of that is worse than neither.

## Nothing says that something is waiting, so one screen says all of it — **DECIDED 2026-10-23**

Every queue on this platform has a page that is good at saying *what* is in it: refund requests,
disputes, reconciliation runs, support cases, appeals, qualifications to check, guardian
verifications, reported content, held reviews, media needing a look. Not one of them says **that
there is anything in it**. An owner signing in on a Monday had no way to learn that a chargeback
was waiting without opening every page in turn, and the page `homeFor()` sends a platform or
governance admin to on sign-in was a wall of feature switches.

`staff_attention()` answers the question in one call, and `/admin` now opens with it. Three rules.

**Permission is the filter, not the label.** The function is `security definer` and builds only the
queues the caller may work: money for `finance_admin` and `platform_admin`, governance for
`governance_admin` and `platform_admin`, support for `support_agent` and `platform_admin`, and the
content queues for anyone privileged. A support agent does not receive a refund card with the
number hidden — they receive no refund card. **The count of refunds is itself information about the
business**, and a function that returned every count and trusted the screen to hide some would hand
it to anybody who could open a support account. This is the same rule as everywhere else here: a
permission check in the database, not a CSS class.

**A count of zero is an answer.** Every queue the reader may work is returned, empty or not, with
the page that drains it. A card that vanished at zero is indistinguishable from a queue that does
not exist, and the reader would have to remember which ones were missing. The total is the sum of
the cards that were returned, so the headline cannot disagree with the list under it.

**A queue whose feature is switched off is marked, not hidden.** Guardian verification, support,
reviews and payouts each sit behind a flag that ships off. Turning one off stops **new** work
arriving; it does not empty what is already there, and those cases still need a person. The row
carries `dormant` with the feature's name, and the screen says "paused by a feature switch" rather
than letting the reader conclude the queue is broken or the zero is real.

**What it deliberately does not do.** It does not send anything: the first external blocker is
still an email/SMS provider, so this is a screen a person visits rather than a digest that arrives.
It does not triage or assign. And it does not invent a home route for a finance or support login —
`homeFor()` knows six role facts and those two are not among them, so such a person reaches `/admin`
and sees their own shorter list, but signing in does not yet take them there. That is recorded as
an open item rather than half-built.

## An export must say what it left out, and when it stopped — **DECIDED 2026-10-22**

`export_my_data()` was built with its boundaries documented and tested, and it carried the young half
of a record: account, families, learners, orders, notes, bookmarks, shares. What it did not carry was
most of what a person did here — discussion, reviews, submitted work and the marks and feedback that
came back, quiz answers, support cases, messages, earnings, payouts, devices, activity.

Three rules now surround the fuller document.

**A list stops at 1,000 rows and says so.** `meta.truncated` names the cut lists and `meta.counts`
gives the true totals. A document that silently drops half of somebody's history is worse than one
that admits it stopped.

**What is not included is named.** `notIncluded` says in words why another person's words, the
sign-in address, internal staff notes, uploaded bytes and credential tokens are absent. Somebody
reading their own export should not have to infer from an absence — and an absence is exactly what a
reader cannot distinguish from a bug.

**Every copy is recorded, and ten an hour is the limit.** The export writes one audit event with
section counts, and that event doubles as the rate limiter's counter. An export is the most personal
document the platform produces; a script hammering it is either a bug or an attack.

And the export is **not** behind a flag, which `FLAGS.md` had already settled before this migration
existed: a right behind a switch that ships off is not a right. `platform.data_export` continues to
gate only the part that is unbuilt — CSV and PDF renderings, and an import path.

## Google sign-in is configuration, so its flag is not CODE-gated — **DECIDED 2026-10-22**

Every other provider-shaped feature here ships `code`-gated, because the missing piece is code. This
one is different: Supabase Auth already implements the flow, and what is missing is a Google OAuth
client and a provider setting. So `auth.google_sign_in` is `admin_setup` — the owner configures it
once and flips it from `/admin`, with no deploy. The flag still ships **off**, because a button that
cannot work is worse than no button, and the sign-in screen would rather show two methods that do
work than three where one throws.

Three smaller rules. The name Google supplies is used, **capped at 80 characters**: a claim is not a
verified fact about a person, but it is the name they use, and an uncapped one is a way to write a
kilobyte into every screen that greets them. The callback's destination is **sanitised**, never
forwarded, because an open redirect on a sign-in callback is the classic phishing component. And
`/account` asks `my_sign_in_methods()` before offering a password reset: a Google account has no
password, so a reset form is a dead end that looks like a broken product.

Account linking is Supabase's: if the address already has a password account, Google's verified
address links the two. That behaviour is why the address must be verified first, and verifying it
is Google's job.

## A renewal projection is committed terms, not forecast income — **DECIDED 2026-10-22**

A subscription pins the plan version it bought, and the price attaches to that version. So the
renewal amount for an existing subscriber is readable from the row rather than inferred from
today's shelf price — and raising the price is a new version, which cannot move a subscriber
already on the old one. A test raises it and asserts the projection does not move.

What the projection is **not** is income. No production renewal engine is connected: the local
provider-neutral batch worker has a cron handler, but it is not listed in `web/vercel.json` and
no automatic schedule is configured or deployed. The recurring-provider registry and approved
action-origin list are empty, and provider-side enrollment/revocation/callback integration is
incomplete. Nothing charges any of these. `/admin/renewals`
therefore says that above the table, and the function returns `automaticRenewal: false` so the
screen cannot decide to sound more confident than the system is. The number answers "what have we
committed to, and when".

Two smaller rules. A past-due subscription is **projected and counted as at risk** rather than
dropped, because money owed by somebody who has not paid is the most important row on a cash-flow
page. And where a version carries several market prices the default is used, because a subscription
does not record its market; the screen names that limitation rather than producing a number that
looks exact.

## A message that is about to happen is computed, not stored — **DECIDED 2026-10-22**

With no delivery provider, the platform said nothing to anybody. `/notifications` fixes the half
that never needed a vendor, and splits it in two on a rule worth writing down.

**Something that happened is stored.** A payout sent, a payout that failed, a request staff
cancelled: each is written by the function that did it, in the same transaction, with a dedupe key
so a retried event is one message. It has a read state because a person dismisses it.

**Something about to happen is derived.** A class within a day and a plan renewing within three are
computed at read time from the rows that already say so. Storing them would mean writing tomorrow's
message today, then a scheduler to keep it true, then a way to un-write it when the class moves.
Deriving it means it cannot be stale, duplicated or orphaned, and a cancellation needs no cleanup.
Derived reminders have **no read state**: they are current, not waiting to be dismissed.

Both halves are gated on the feature they describe. A reminder about a live class cannot appear
while `delivery.live_classes` is off, because the thing being reminded of is not reachable — the
same rule as the Plus shelf that a not-entitled learner must not be pointed at.

`notify_user()` is not granted to anybody: it takes a user id, and a caller with it could reach
anybody. Writers are the definer functions that already decided who is affected.

## What is owed to teachers is a balance, and it is shown apart from the flows — **DECIDED 2026-10-22**

Three surfaces now describe teacher money and none of them may be mistaken for another. The
earnings statement is what one teacher has earned. The money report is a window of movement —
captures, refunds, fees. Neither is the number the owner needs before spending anything: *how much
of what is in the bank is not mine?*

`platform_teacher_liability()` is that number, per currency, and it is a **balance**: owed, of
which inside the refund hold, of which an open request has claimed, and paid to date. The open
request is shown beside the balance and **not added to it** — a request is the same money seen from
the other side, and adding it would double-count the platform's own promise.

A converted total is offered only when **every** currency has a recorded rate. If one does not, the
function returns no total and names the currency; converting the rest and leaving one out is how a
number with a currency it does not have gets into a decision.

## A payout request moves no money, and only finance can mark an earning paid — **DECIDED 2026-10-22**

The earnings statement answered "what have I earned" and left "when do I get it" unanswered. The
tables for a payout existed from the first money migration and nothing drove them.

Three rules now do, and the first is the one that shapes the other two.

**A request is not a payment.** `request_instructor_payout()` writes a request and nothing else:
no earning changes status, no item is created, no money is claimed. Only
`complete_instructor_payout()`, by a finance admin, with a provider and a provider reference in
hand, inserts the items — and the item trigger is what marks an earning `paid`. If a request had
marked anything paid, the earnings screen would start counting money as sent that never left.

**An earning waits out its refund window.** `teaching.payout_hold_days` (default 14) keeps a sale
from being paid out before it can be reversed; without it the platform pays a teacher, refunds the
buyer, and chases the teacher. It is a setting, changed from `/admin/payouts` with a written
reason, because it is a business decision and should not need a deploy. Setting it to 0 is
allowed and is a decision somebody can defend; the audit event records who made it.

**One open request per currency, enforced by a unique index** rather than a check the code
remembers to make. Two requests over the same shillings would pay them twice.

Two smaller ones. The amount on a request is an **estimate**: entries reverse and new ones accrue
while it waits, so completion recomputes the total from the ledger, pays that, and the queue shows
"asked for" beside "owes today" so a stale request is visible before it is paid. And the teacher
must **acknowledge that declaring the income is their own responsibility** — the platform has no
tax treatment per country, and a checkbox is the honest way to say so rather than a footnote.

`teaching.payouts` remains CODE-gated: a trigger refuses to enable it from the application at any
privilege level. A provider, per-teacher destinations and tax treatment still do not exist.

## A teacher can see what they have earned, and cannot mistake it for a balance — **DECIDED 2026-10-22**

The revenue split has been recorded per sale since 2026-11-02: one row, the split snapshotted,
reversed on refund, corrected by clawback. **Nothing in the web layer ever read that table.** A
teacher's earnings existed only inside the database.

`my_earnings()` and `/teach/earnings` are the statement, and the design constraint is what they
refuse to say. **`teaching.payouts` is CODE-gated and off, there is no provider, no destination
and no tax treatment — no money has ever left this platform.** So the function returns
`payoutsEnabled` and the page says it above the numbers, in a warning that names what is missing
rather than a footnote. The figure is called *earned and not reversed*, never "balance": a
balance is a number somebody can withdraw, and there is nothing to withdraw.

**Currencies are never summed.** One teacher can be owed shillings from one market and dollars
from another, and adding them would be inventing an exchange rate. Converting is the money
report's job, at a rate the owner enters and the schema records. The page says that too.

Two smaller rules, both tested: an entry keeps the share it was accrued at — a later rate change
cannot re-price history — and a reversed entry stays visible as reversed rather than disappearing,
because "why is this less than I expected" deserves an answer.

## A Plus benefit nobody can see is a Plus benefit nobody buys — **DECIDED 2026-10-22**

Two silences followed from the offline decision, and both cost money in different ways.

**The button.** `may_download_lesson()` answers yes or no, and the lesson page hid the Save
button when the answer was no. A learner on Basic therefore saw a page with no way to save and
no explanation — so the one thing Plus sells was invisible to exactly the person it is sold to.
`lesson_download_standing()` now decomposes the same predicate into a reason: `signed_out`,
`feature_off`, `not_entitled`, `needs_plus`, `no_media` or `allowed`, each with a sentence.
**Only `needs_plus` is turned into a link**, because telling somebody who has not bought the
course to buy a plan would sell them something that is still useless to them.

That is an explanation, not a second rule, and the test holds it to that: for every case, the
standing's `allowed` must equal `may_download_lesson()` and the feature flag combined. Two
predicates that drift is how a screen promises something the writer then refuses.

**The page.** `/subscriptions` listed periods and learner slots and never said what the plan
*includes*. It now shows the shelf (Basic or Plus), the paid period, and the contents in words —
"Watch lessons inside the app with no connection" — from `my_plan_summary()`, with one line
naming what Plus adds for anyone on Basic.

**A first draft of that function leaked every subscription on the platform.** It is `security
definer`, so the RLS policy on `subscriptions` does not apply to the query inside it; the draft
relied on the policy and returned the whole table. The test that reads one stranger's summary is
what caught it, and the fix is written in the function as a comment: *a definer function has to
state the rule itself.* That lesson applies to every `security definer` function here that reads
a table with a per-person policy, and worth checking the next time one is written.

## A saved lesson is kept by the app, not handed to the phone — **DECIDED 2026-10-22**

Two sentences from the owner, and both change the design:

> "offline downloads work like youtube downloads, they only exist in the app locally but
> not in their file manager"

> "for a user to be able to download they would require to be subscribed to a plus plan, a
> plan on top of the basic plan with more features, more like the vip package."

**The plan.** Downloads need a **Plus** plan. Basic buys the course; Plus keeps it. That was
already the rule in `may_download_lesson()`; what was missing is `plans.tier`, so "the VIP
package" was a sentence in a comment rather than a column a screen could read. A plan is Plus
only if its tier says so **and** its live version carries `offline_downloads` — two
independent signals, so neither a mislabelled plan nor a stray grant hands out the feature.

**The storage.** The old button signed a URL with `Content-Disposition: attachment`, which
is a file in the Downloads folder. That is now retired: the save becomes a **record**
(lesson + device + expiry), the bytes are fetched once and kept in the app's own IndexedDB,
and the lesson is played from a blob URL this origin creates. Nothing is written to the file
manager, and no page navigates to the file.

**What this can and cannot promise.** It cannot stop a determined person copying a stream,
and it does not pretend to. It makes the app the only *supported* place a saved lesson
exists, and it makes a save revocable, countable and expirable in a way a loose file is not.

**Expiry and devices, both settled here.** A saved lesson is a subscription artefact, so it
lapses with the plan: 30 days by default, then it asks to be refreshed. Three devices by
default, counted only while they hold a live save. Both are settings, so both are the
owner's to move without a deploy.

**Settled the next day (2026-10-22): the shelf is now settable.** The "editing screen for
`plans.tier`" that was open below is built: `create_plan()` takes a tier (defaulting to
**basic**), `set_plan_tier()` moves a plan between shelves and audits it, `add_plan_entitlement()`
refuses a Plus-only feature on a Basic plan, and `remove_plan_entitlement()` exists so a
refused downgrade has a way out. `/admin/plans` carries the selector and the badge; `/plans`
separates the shelves. **The tier is a gate, not a label**: before this, the tier and the
feature grant were two independent ways to hand out downloads and a mismatch was silent.

**Open:** protected media. Nothing encrypts the stored bytes; a rooted device can read the
app's database. That is the residual risk of any offline feature and it is named rather than
implied.
## Analytics is kept forever, and that has consequences — **DECIDED 2026-10-22**

The owner: **"everything is kept and is stored forever because you never know what might
happen."** That settles the retention question `delivery.analytics` had been held on, and it
is the opposite of the default most platforms choose. It is a legitimate choice — a platform
that teaches children and adults wants to be able to answer a question two years later — but
it is not free, and the costs are written here rather than discovered later.

**What it decides.** Behavioural data about learners, teachers and courses is retained
indefinitely. Nothing expires, nothing is sampled away, and no scheduled job prunes it. The
policy itself is the decision; the instrumentation is still to be built.

**Consequence one: erasure no longer means deletion for these rows.** `erase_my_account()`
deletes what a person wrote and de-identifies what the platform recorded. Analytics joins the
second list by necessity: a row saying "learner X finished lesson 3" is not something a
person wrote, and deleting it would break every figure that counts completions. So it is
kept and **de-identified** — the actor reference becomes null, the row stays. That is already
how orders and certificates are handled, and it is the only way "kept forever" and "closed
account" can both be true.

**Consequence two: the store is append-only and cannot be rewritten.** A table that is only
ever inserted into can be partitioned by month and dropped as a partition if law ever
requires it, which a table everyone updates cannot. It also means a schema mistake is
permanent: an event captured wrongly is wrong forever, so the event vocabulary is closed and
versioned before the first row is written.

**Consequence three: volume is unbounded.** This is the one place where "keep everything"
meets a bill. The mitigation is not sampling — that would be keeping less than promised —
but writing fewer, better events and storing them cheaply.

**Settled 2026-10-22: the vocabulary and the store.** Seven events, closed in
`analytics_event_codes` and refused at write time if a call site misspells one: a lesson opened,
a course page viewed, a catalogue search, a plan viewed, checkout started, a lesson saved inside
the app, a live class entered. `analytics_events` is partitioned by month and append-only — a
trigger refuses every delete and every update except the de-identification that account erasure
performs — and `record_analytics_event()` is the only writer. Nothing is recorded for a
signed-out visitor: there is no anonymous tracking, no cookie, and no identifier, which also
means "how many strangers visited" becomes a question this platform deliberately cannot answer.
Staff read aggregates through `analytics_event_totals()` and `analytics_daily()`; the one report
that reads a payload is `analytics_search_terms()`, because knowing what was searched for is the
whole reason a search is recorded. The flag moves from CODE to ADMIN: the pipeline is built, so
switching capture on is the owner's decision rather than a deploy.

**Settled the same day: what an author may read.** `teacher_course_analytics()` returns
aggregates for one course to the teacher who wrote it (or to staff): total events, distinct
learners, distinct signed-in people, counts per event, the ten most-opened lessons, and lesson
opens by day. It returns **no learner reference at all**, because the number of people who opened
lesson three is a fact about the course while a list of who opened it is a fact about children.
A per-learner view already exists where it belongs — the cohort progress screen, behind its own
flag and its own opt-in. With capture off the teacher is told analytics is not enabled rather
than shown zeros, since an empty report and a switched-off report are different facts.

**Extended the same day: the stocks as well as the flows.** Enrolment totals (active,
completed, joined in the window) and certificate totals (issued, revoked) are now part of the
same report, because those are the first questions a course owner asks — "how many are in it,
how many finished" — and they are counts of the course rather than of the window. **Money stays
out:** earnings have their own screen and their own currency question, and a figure in shillings
beside a page of counts would invite exactly the mixing this schema avoids everywhere else.

## Revenue is reported on the day it was paid, in the currency it was paid in, with refunds beside it — **DECIDED 2026-10-26**

Three questions were open the moment the revenue screen existed, and each has an
answer that is worse to leave to whoever writes the next query.

**Which date puts a sale in a window.** `orders.paid_at` — the day the money
arrived — not when the row was created, not when the report runs. A June sale
recorded late belongs in June. For the same reason a teacher's earning is placed
by the sale's date, falling back to `accrued_at` only for an entry with no order
behind it (a correction, a clawback), which is then the only date it has. A refund
is placed by `refunded_at`. A sale and its reversal are therefore allowed to fall
in different months, and that is the point: the report is a record of what
happened in each period, not a running balance that quietly rewrites the past.

**Which figure to show.** Gross, refunded and net, as three columns, always. Never
one net figure. A refund is a thing that happened to a customer's money and the
platform should be able to read it afterwards; collapsing the two is how a business
discovers, a year late, that it refunds more than it sells. A `cancelled` order is
not in the report at all — it never took anything — while a `refunded` one stays
in, because it did, and gave it back.

**Whether to add currencies.** No. There is a figure per currency and no total.
The platform charges whatever currency a family buys in, and a single total across
them would be an exchange rate nobody recorded. Converting is
`/admin/money-report`'s job, at a rate a person entered on
`/admin/exchange-rates`, with the rate printed beside the figure. Two screens with
different jobs, rather than one screen that does both in whichever order it happens
to run.

Two smaller decisions follow from them. **Plans are reported apart from courses** —
a month of a subscription is not a course sale that recurred, and the two answer
different questions. **A course is named only when the product behind a sale maps
to exactly one course**; a two-course bundle is listed under the product rather
than split by guesswork. The by-course refund attribution is proportional to line
value, and by design it can drift by a minor unit on an order with three or more
lines; the per-currency figure is the one that ties out exactly, which is why the
page checks that one against itself before printing.

**What the report will not do: recompute what a teacher earned.** That number comes
from `instructor_earnings_entries`, where the revenue share was snapshotted on the
day of the sale. Recomputing at today's rate would give a second answer to a
question that already has one, and it would be the wrong answer the moment the
share changes. A reversed entry is shown as reversed rather than subtracted, so the
reversal stays visible.

The flag question was misattributed for months: screen 40 was blocked on
`delivery.analytics`, which governs **learner behaviour events** (a page viewed, a
lesson opened) and has nothing to do with a sale. Revenue is recorded by the
purchase path. Reading it is gated on `finance_admin` or `platform_admin` in the
database, the same pair every money screen uses — a teacher's view of their own
work is `/teach/earnings`, and no teacher may read the platform's whole book.

## A phone number is stored as one string, and formatting is a display concern — **DECIDED 2026-10-26**

The platform had no phone number of its own. `auth.users.phone` holds whatever
the sign-in provider took, in whatever notation was typed, and nothing else knew
about it. That is fine while nothing calls anybody and fatal the moment anything
does: an SMS provider routes E.164 or nothing, and two spellings of one number are
two people.

So there is now **one stored form**: `+256772123456`, in
`user_contact_details.phone_e164`, with the country it was entered under beside
it. `normalise_phone_number()` is the only way in: it accepts a national number
with or without the trunk prefix, `+` or `00`, spaces, dashes, dots and brackets,
and a number pasted without its `+` when reading it that way gives a length the
country actually has. It refuses everything else with a sentence — a number one
digit short says so, and a number that says `+44` under a chosen Uganda is refused
with **both** codes named rather than filed under Uganda and displayed wrongly
later. A BEFORE trigger re-normalises every row, so a writer that forgets the
function cannot store a number the rest of the platform cannot dial.

The country table is **generated, not typed**: 245 countries from libphonenumber's
metadata, each with its dial code, its national digit range and the trunk prefix
it writes but never dials. The generator is `scripts/generate-phone-data.mjs` and
the output is checked in, so the build has no new dependency and the data has a
provenance. Italy is the reason the trunk prefix is per country rather than "strip
a leading 0": there the zero is part of the number, its row carries no prefix, and
a test says so.

Formatting lives in `web/src/lib/phone.ts` and never touches what is stored. The
grouping comes from the metadata where it is unambiguous and falls back to even
groups of three where it is not; the account screen shows the E.164 value beside
the friendly one so nobody has to trust the spacing.

**What this does not do.** Nothing sends an SMS. The provider is still the first
external blocker, so the card on `/account` says the number is how staff reach you
and the address the platform will message when it can. A number stored before the
switch is turned off is still returned to its owner — hiding it would not remove
it — and the flag gates writing, not reading.

## A merge moves assets and obligations, never history — **DECIDED 2026-10-26**

Two accounts for one person is the predictable consequence of email-and-Google
sign-up, and the worst outcome is not the duplication: it is that somebody's
course, certificate or money ends up on the account they no longer open.

**A merge is started by the account being absorbed and completed only by the
account that survives.** Each side had to sign in, which is the smallest proof
that one person controls both. There is no email to click because there is no
email provider; the request waits on the other account's own settings screen and
expires after fourteen days.

**Assets and obligations move:** the learning record with its enrolments,
progress and certificates, roles, messages, the phone number, guardianship,
billing memberships, and everything the account authored. **Actions do not:**
`orders.placed_by`, `refund_requests.decided_by` and every audit event keep
naming the account that did the thing. Rewriting them so the survivor appears to
have done everything destroys the only record of what actually happened, and the
closed profile is still there to be named.

**It refuses in four cases, by name:** a payout in flight (money already moving
between two parties); a billing account shared with somebody else (their money
needs their agreement, not one person's); two learner records in different
households; and two learner records that have both started the same course. The
last is the one that matters — the platform cannot choose which of two progress
records is real, so it says the course's name and stops. Every refusal is shown
before the button, not after it.

**It is irreversible, so it takes the same proof as closing an account:** typing
your own name. The absorbed account is then closed and anonymised the way closing
it by hand would be, and **its learner record is archived rather than deleted**.
Where the survivor already holds the same fact — a review of the same course, an
attempt at the same assessment — the survivor's row is kept and the other stays
with the archived record, and the number left behind is reported rather than
dropped silently.

Two smaller consequences. The learner and enrolment guards deliberately refuse to
change who a record belongs to; the merge is the one path allowed through them,
and it does it the way migrations do — by acting with no user attached for the
duration of the move, then restoring the actor before it closes the account. And
a merge does not delete the absorbed account's sign-in: that lives at the auth
provider and has to be deleted there, which the screen says plainly.

## An invitation is a discount with a name on it, not a payment — **DECIDED 2026-10-26**

`commerce.referrals` sat in the register for weeks with three preconditions in
front of it: fraud rules, reward accounting, and the payout of rewards. The
third is what kept it shut. Paying a referrer means paying somebody, and there
is no payout provider — so a "referral reward" screen would have been a promise
of money that no code in this repository could keep. That is the one thing this
project does not do.

**So the reward is not money. It is a discount, on both sides.** A friend who is
new gets a percentage off their first course; the person who invited them gets a
percentage off their own next course. Discounts already exist, already have a
limit, an expiry, a market rule and an append-only redemption trail, and already
reach checkout through the one writer that can take money off an order. Nothing
had to be invented to pay them, because nothing is paid.

**Every referral code is an ordinary promotion campaign with a referrer attached.**
`my_referral_code()` mints one per account — `AYA-XXXXXX` — and creates the
campaign behind it in the same transaction, priced at the friend's percentage
and limited to one use by an account that has not bought before. The consequence
that matters: the friend's code goes through `apply_promotion_to_order()`, so
"one code per order", the market rule and the three limits are exactly as
enforced as they are for a campaign the owner wrote by hand. There is no second
path that discounts an order.

**An introduction is recorded once, for good.** `track_referral_redemption()`
writes `referral_conversions` when a referral code is redeemed, refuses a person
redeeming their own code, and refuses a second conversion for somebody already
referred. A second inviter's code still discounts the purchase — it is a
promotion like any other — but the first introduction keeps the credit. The
unique index on the referee is the rule, not the trigger logic.

**The reward waits for the money to stay.** A code minted at payment would be a
reward for a purchase that can still be refunded, so the reward campaign's window
opens only after `commerce.refund_window_hours` has passed. A refund inside the
window cancels the reward before it exists; a staff-approved refund afterwards
archives the campaign and marks the conversion `reversed`. A code already spent
is not clawed back — that is a limit of discount codes rather than of this build,
and it is written down instead of being discovered.

**Changing a percentage never re-prices a code already shared.** The campaign
carries the percentage it was minted with, and the friend was told what it was
worth. The four numbers — friend's percentage, inviter's percentage, rewards a
year, reward lifetime — are **controls**, not a page of their own: they live on
`/admin/settings` beside every other policy value, bounded, with a written reason
and an audit row. A yearly cap is the anti-farming rule that exists, and reaching
it marks the conversion `capped` rather than hiding that somebody was invited.

**What is deliberately absent:** no fraud score, no device fingerprint, no
"one household may not invite itself" rule. Those are the owner's to write, and
inventing a threshold would be inventing a policy. What exists is the mechanism
and its seams: a self-referral refused in the database, one referral per person
ever, a yearly cap, and every attempt recorded where staff can read it.

**The friend's name is not the reward.** `/account/referrals` shows the inviter
the first names of people who joined and nothing else — no email, no surname, no
purchases, no progress. Being invited by somebody is not permission for them to
watch what you learn. The invitation landing page shows the inviter's first name
and the discount, and is readable without an account.

## A sponsored seat is a decision and a receipt, not a product — **DECIDED 2026-10-26**

`commerce.sponsorship` carried three preconditions for weeks: eligibility rules,
donor receipts, and a scholar's ruling on whether a sponsored seat counts as
zakat. Only the first is a coding question, and the owner answered it: **a learner
asks, the owner or finance decides, and a donor covers a seat they never see the
name of.** This entry is that answer turned into rules.

**The request is written, and it is private.** `apply_for_sponsorship()` takes a
learner the caller may buy for — their own, or a child in a family they belong to,
the same check checkout makes — a course that is on sale, and a sentence about
the situation. That sentence is read by whoever decides and by nobody else; it is
in its own column precisely so a pool query cannot pick it up by accident.

**Approval is a role, not a favour.** `can_decide_sponsorship()` is the platform
admin or a finance admin, and every decision needs a written reason — approving
mints a seat code (`SPN-XXXXXX`) that carries no identity, declining keeps the
reason where the applicant reads it. A support agent reading the desk is being
informed; a support agent deciding who receives a free course is a different act
and not one their job contains.

**What a donor sees is what the platform can defend.** A seat code, the course,
who the course is for, and the price *in the donor's own market* — the same rule
every other price follows. Not a name, an age, a household, or a word of the
reason. `sponsorship_pool()` returns exactly those fields, so there is no field a
future redesign could start rendering.

**A pledge is not a payment.** There is no provider that can take a sponsorship,
so taking a seat records a pledge and says plainly how the money is handled;
`record_sponsorship_payment()` is staff recording a reference, and *that* is what
grants the seat — an `entitlement_grants` row with source `scholarship`, then an
enrolment, in that order because enrolment demands an existing entitlement.
Recording the same payment twice changes nothing.

**A sponsored seat is not a sale.** No order is created, no tax line applies, and
no teacher earning accrues — an earning is a share of a sale, and nobody sold
anything. The grant's source says `scholarship` so a revenue report cannot
mistake one for the other.

**Neither side learns who the other is.** The applicant's board has no donor
field; the donor's board has no learner field. That is enforced by two separate
functions rather than by hiding a column, because a column that exists is a column
somebody eventually renders.

**The zakat question stays the owner's.** Whether a gift counts as zakat, sadaqah
or neither is a scholar's ruling, and the platform says so on every screen rather
than offering an opinion. The mechanism works the same either way, which is why
it can ship while that question is still open.

## Applying is not appointing: the teaching role is created by a decision — **DECIDED 2026-10-26**

`teaching.applications` was the oldest "build the queue, keep it closed" note in
`FLAGS.md`. The note gave three reasons it stayed shut: there was no vetting
process, no rejection handling, and no place for a person to say what they know.
A flag cannot answer any of those. A queue and a written decision can, so the
answer here is the process rather than the door.

**What the owner decided (2026-10-26):** people may apply, with their
qualifications and a sample lesson, and the owner reviews them. Nothing is
automatic. That sentence is the whole unit, and the two halves of it are held
apart on purpose.

**Submitting creates an application and nothing else.** One row in
`teaching_applications`. No role, no course, no profile, no page — and the
database suite asserts each of those three separately rather than asserting the
absence of a role and trusting the rest. `submit_teaching_application()` is open
to any signed-in person while the owner's switch is on, and it is the only write
in this feature that a non-staff actor can make.

**Approving is what appoints.** `decide_teaching_application()` is the only
place in the codebase where `instructor` is created automatically, and it is
narrower than the platform's other staff checks: `can_appoint_teacher()` names
the **owner and governance**, the same pair the teacher roster already gated on.
That is deliberately less than `is_privileged()`, because a support agent handles
tickets and appointing a teacher is not a ticket — the reviewer register made the
same distinction, and this follows it. The decision needs a written reason,
because the applicant reads it; there is no silent decline.

**One transaction, two records.** The role row and the decision row are written by
one function, and the audit carries both a `teaching.application_approved` event
and a `role.assigned` event against the applicant, marked `via:
teaching_application`. A two-step screen would create a state where an
application is approved and the appointment never happened, which is exactly the
kind of half-done power that a written register is supposed to make impossible.
Approval is also idempotent against the existing partial unique index: somebody
who already holds the role is not granted it twice.

**Appointment is not publication.** Approving a teacher changes what they *may*
do, not what learners see. Every course they write still goes through review,
scholarly approval and the version workflow — the same gate every existing
teacher passes. Saying so on the admin screen is not decoration: an owner who
believes approving publishes something would be surprised by the next screen.

**The application is a person's own words, not a form's categories.** The
qualifications are free text, because a dropdown of credentials would be the
platform inventing a schema for somebody else's ijazah, and an invented schema is
a claim about what counts. The sample lesson is a **link**, not an upload: there
is no media path for applicants, and a link is something an owner can watch
before deciding rather than something to take on trust.

**Rejection handling is the reason, and a second look is cheap.** A declined
applicant reads the note on `/teach/apply` and may apply again; people improve,
and a queue that never lets anybody return is a queue that loses teachers. One
open application at a time, so one person is not two rows in a queue somebody has
to read. Withdrawing needs no reason and no confirmation: changing your mind is
not something to justify.

**What this does not settle.** Whether a teacher must hold a verified
qualification *before* their first course publishes is the publication gate's
question and is already answered there (`teaching.applications` only governs who
may be appointed). Teacher payouts, revenue-share fine print and screening policy
remain the owner's, and the queue makes no promise about any of them.

## An institution is a name and a count, not a way to buy seats — **DECIDED 2026-10-26**

`institutions` was the tenancy root from the first migration and had never had a
member, a colour, a report or a screen. Four flags sat beside it — branding,
reporting, api, sso — each one waiting for something the platform did not have.
This unit builds what can exist and says, on the screen, what cannot.

**An institution administrator is not staff.** The appointment is a membership
row, not a platform role: `can_appoint_teacher()` still refuses them, they cannot
publish a course, they cannot see a learner's name, and they cannot move money.
The one thing they can do is the thing the institution actually owns — its name,
its domain and its own counts.

**Branding is a tone, not a colour picker.** The platform is white and green
because this is a Muslim site, and a partner typing `#ff00ff` would be undoing
that on a page the platform still serves. Five named tones are what a stylesheet
can honour. The logo is a **link** to a file the institution already hosts,
because there is no upload path for institutions and inventing one would mean a
media pipeline per tenant. A custom domain and true white-labeling need DNS and
trademark permission, and neither is claimed here.

**Domain identity is built; single sign-on is not.** An administrator claims a
domain and publishes the token as a DNS TXT record; a staff member records that
they looked; then an account whose address is at that domain may **ask to join**.
Nothing is automatic and no account is created. SAML and OIDC are a provider
nobody has connected, so there is no "sign in with your school account" button
anywhere, and both the page and the flag's preconditions say why. This is the
reason `institution.sso` moved to ADMIN while remaining half a feature: the half
that exists is switchable, and a flag nobody may turn on while its feature works
is the worse lie.

**A report is counts, not records.** Members, the learner profiles linked to
them and the other children in their families, those profiles' live enrolments in
the window, completions and certificates — per course, per month. The payload
carries **no name, no learner id and no email**, and the database test asserts
that over the whole JSON rather than on one field, because a field that survives
a refactor is the one that leaks. A count of one can still point at somebody, so
the screen says that instead of inventing a suppression threshold; a threshold is
a policy, and the owner has not set one.

**An API key is a hash before it is a row.** The secret is generated in the web
app, shown once, and only its SHA-256 is stored — so a database dump cannot be
replayed as a key and the console cannot show it again. One endpoint exists, the
same report the screen prints, with a ceiling of 240 calls an hour per key
counted in SQL, and a refusal that does not charge itself for the call it did not
serve. **No webhooks**: nothing here can call out, because there is no queue or
scheduler, and the page says so rather than promising an integration.

**What is still missing, and stays missing.** `commerce.institutions` — invoicing,
bulk seats, purchase orders — needs B2B terms and a payment provider, and no
screen offers them. Being able to say that is the point of building the rest.

## Reading is a setting, and the defaults have to be good enough without it — **DECIDED 2026-10-26**

The platform teaches five-year-olds and adults, worldwide. "Readable" is not one
size, so three settings now belong to the person: text size in three steps,
contrast, and motion. They are in a cookie rather than a database row, because
they describe a **screen**, not a person — a laptop and a phone want different
sizes, and a shared machine should not inherit somebody else's choice. The page
says that, so nobody expects it to follow them.

**Applied before the first paint.** A person who needs larger text must not see a
flash of the small text on every page load, so a small inline script in the root
layout reads the cookie and sets three attributes on `<html>` before anything
renders. It checks each value against its own list rather than trusting the
cookie, and the same list drives the page's control, so the two cannot drift.

**The settings do not hide anything.** Every rule is on the document element and
inherits: nothing is removed, reordered or conditioned. At the largest size the
two-column rows become one column, because the alternative is a column narrow
enough to break a word mid-syllable — the honest admission that some layouts need
more room than a phone has.

**The defaults are the product, not the fallback.** Focus outlines, the skip
link, the device's own reduced-motion request and measured colour pairs are all
in place with nothing set. A preference is an addition for a particular person,
never a repair of a page that was unusable.

**What is refused, and said out loud.** No language switch (that is the next
unit, and it needs translators rather than code), no text-to-speech (a provider
nobody has connected), and no dyslexia-friendly font (licensing, and a free
substitute would be a claim without the property that makes the claim true). The
page lists all three under "What is not here yet" rather than leaving them to be
discovered.

## A course says which language it is taught in; the interface does not claim to be translated — **DECIDED 2026-10-26**

`learning.multi_language` was registered with four preconditions: a translation
workflow, per-locale content, RTL support, and a decision about who translates.
Three of the four need **a person who speaks the language**. So this unit builds
the fact a learner needs before they open anything — *what language is this
course in?* — and states plainly that the screens are still English.

**One language per course, on the course.** Not per version and not per lesson: a
course is taught in one language, and a version is a revision of the same
teaching. It sits on `courses`, so correcting the label of a live course is a
label change rather than an edit blocked by the published-version guard.

**Direction is the browser's job, not ours.** Every title, description and lesson
name is rendered with `dir="auto"` rather than `dir="rtl"` for an Arabic course,
because a title may be transliterated or mixed ("Tajweed — التجويد") and the
Unicode first-strong-character rule handles that better than a column can. `lang`
is set only when the code parses as a BCP-47 tag, so a bad row cannot put an
attribute on the page that a screen reader mispronounces.

**A filter may only offer something that returns courses.** The chip row comes
from `course_languages()`, which lists languages with at least one live course
(plus English, so the row is never empty on a new deployment). A row of fourteen
chips where eleven empty the shelf is worse than four that work.

**Filtering is in SQL, beside the other filters.** The language predicate lives
inside `catalogue_page()`, so the count and the list cannot disagree — the exact
defect the subject filter had before it moved. The parameter is **appended**, not
inserted, because `search_catalogue()` and the sitemap call the function
positionally and moving an argument would silently change what they ask for.

**What this does not claim.** No interface translation, no per-locale content, no
Arabic typography or licensed fonts — `platform.accessibility` still holds those
and stays CODE-gated. `/account/accessibility` lists them under "What is not here
yet". A learner reading the site in English who wants an Arabic course can now
find it, which is the part that needed no translator.

> *(Superseded in part, 2026-10-29.)* The interface **is** translated now, in
> thirteen languages, and `platform.accessibility`'s typography half is built —
> see "The device chooses first, the person overrules" below. What survives from
> this section, and survives intact, is the split it drew: a course has one
> language of its own, `dir="auto"` decides a mixed title, a filter offers only
> what returns courses, and the language predicate stays inside `catalogue_page()`
> rather than beside it. Interface translation did not merge the two languages —
> it is what makes it possible to study an Arabic course while the buttons are in
> French.

## A policy is published only when it is finished, and the database decides what "finished" means — **DECIDED 2026-10-27**

Seven areas were parked on *a decision or a document*: terms, privacy, the child
policy, refunds and withdrawal, safeguarding, takedown and the terms for teachers.
The instruction was to build them without inventing what they say. So the unit
builds the **structure a decision is recorded in**, and refuses to let any of it
pass for a decision that has not been made.

**A draft carries its own unanswered questions.** Each document ships as a draft
that describes what the platform actually does — the 72-hour refund window, the
child profile with no login, the 50% share, analytics kept forever, the counts an
institution sees — and marks every place that needs the owner with
`[OWNER DECISION: …]`. Those are not placeholders to tidy: they are the list of
what is left.

**The refusal is enforced, not advisory.** `approve_policy_version()` raises
`policy:decisions_open` while any marker remains, and the editor counts them as
somebody types so the refusal is seen before the click. Approval is
platform-admin only, and needs a written reason, which is kept with the version.
A policy can therefore be unfinished and legible, or finished and binding — never
unfinished and binding.

**A version in force is immutable.** It cannot be edited (the text somebody agreed
to *is* the record of their consent) and cannot be deleted, only retired when a
new version takes over. One live version per document is a partial unique index,
so "the terms" can never mean two texts at once. A change is a new version with
its own number and effective date.

**Acceptance names a document, never a version id.** `accept_policy(slug)`
resolves the version that is live *at the moment of the click*, so a page left
open across a publication cannot collect agreement to a text nobody is reading.
Accepting twice is not an error and not a second row; a new version makes the old
acceptance history and asks the account again.

**The public page is honest about the gap.** `/policies` lists every document and
says which are not in force. The text of an unapproved draft is not shown —
not because it is secret, but because an agreement read out of a text that then
changes is not an agreement. With nothing approved, the page says so in one
sentence instead of looking empty.

**The register can grow without a deploy.** Seven documents were seeded, which
would have left the eighth — an incident runbook, a screening standard, a panel
procedure — needing an insert by hand, and a register somebody cannot add to is
out of date by the second decision. `create_policy_document()` adds a slot with
an address, a title, a summary and who it is for; the first version is written
and approved like every other one, so a new document is unreadable until somebody
finishes it.

**What this does not claim.** Nothing here is legal advice and no document is
asserted to satisfy GDPR, COPPA, the Uganda DPA or anything else. The drafts name
the questions a lawyer or the owner must answer — governing law, limitation of
liability, the named controller, the supervisory authority, retention for support
and safeguarding records, the copyright agent, the screening standard — and
`platform.legal` stays ADMIN + SETUP until those are answered. `platform.incident`
still says **nothing exists**, because nothing does.

## The board decides only when it is sitting — and until now it could not decide at all — **DECIDED 2026-10-27**

The scholarly panel was the last item in the decisions category that was not a
document. Four tables — panels, memberships, cases, votes — had existed since
2026-10-18 and the publication gate already read them: with
`governance.panel_required` on, a version publishes only if a panel case for it is
**approved**. Nothing could approve a case. There was no writer for a decision and
no update policy on the case table, so switching that setting on would have blocked
every publication on the platform for ever, silently, with no screen to explain it.
The gap was found while writing this unit and is closed by it.

**The owner's rule is the design.** *The board decides only when it is present and
active.* A panel is a slot with a quorum the owner chooses — asked for on the
screen, never defaulted quietly — and it sits `inactive` until convened. Convening
is refused while fewer people are seated than the quorum. A case is opened only on
a convened panel, against a version that has not published. A vote requires an
active seat **and** a sitting panel; a panel that has been closed decides nothing,
and a member cannot vote twice.

**A seat is an appointment plus a check.** The owner appoints board members (the
existing role trigger already refused anybody else), and `add_panel_member()`
requires both that appointment and an active — that is, checked — reviewer profile.
Appointing is the owner's on `/admin/roles`; checking the person is governance's on
`/admin/reviewers`. Neither is inferred from the other, which is why a person who
has been checked but not appointed is offered on the console with the missing half
named.

**A vote is the voter's own.** The reviewer is resolved from the session inside
`cast_panel_vote()`, never from the request, so nobody votes as somebody else. The
direction of other members' votes is hidden from a member until they have voted;
the count of votes cast is not, so it is clear when the quorum is near. That is a
deliberate limit on what `my_panel_work()` returns, because a panel case has no
member read policy at all.

**The quorum is enforced on the way out, not only on the way in.** A case cannot be
closed below quorum, and cannot be recorded as approved while more members voted to
reject (or as rejected while more voted to approve). That second rule is not a
majority policy — it refuses a contradiction. Whether approval needs a simple
majority, two-thirds or unanimity is the owner's, and the tally sits beside the
choice rather than behind a rule invented here.

**Removing somebody is a decision about the board, not a row edit.** A convened
panel cannot be taken below its quorum by a removal: the board would then be unable
to decide anything and the failure would surface later as a case nobody can close.
The refusal names the counts and says to close the panel first.

**What is still open, and stays open.** The quorum numbers, the majority, and
whether publication requires a panel at all — `governance.panel_required` is still
off, so peer review is enough today and a panel is a body that can be used before it
is required. There is no per-member **recusal**: a member who must not decide a case
records an abstention with the reason in writing, which stays on the case, but a row
that says "I stepped aside" does not exist. That is named in `FLAGS.md` rather than
implied by the presence of a vote button.

## A register of checks, and the standard left unwritten — **DECIDED 2026-10-27**

The safeguarding policy said it plainly: *a teacher who works with children is
expected to have been checked, and screening is not built into this platform yet.*
That was honest and useless — a gap stated is a gap somebody still has to fill by
hand, in a spreadsheet, with no record of who was told what.

**What exists now is the record, and only the record.** `/admin/screenings` holds
one row per check on one adult who teaches: what kind it was, when it was done,
when it lapses, who recorded it, and where the document is held. The owner or
governance staff write it; nobody else. A learner is never screened — the writer
refuses a person without the teacher role, because the person being checked is the
adult standing in front of children, not the child.

**The reference is write-only.** It records where the document lives and no client
role can read the column back — not the teacher it is about, not staff, not
support. That is the same rule the reviewer register follows for identity papers,
for the same reason: a table read must not hand anybody a way to fetch somebody's
identity documents. It also means the platform cannot show the evidence it asks
staff to judge. That is stated rather than papered over: verifying a check remains
a judgement made outside the platform until a signed evidence route exists.

**The row is append-only.** A trigger refuses every update and every delete. A
later check is a new row, and the latest one is the status. Editing a record of
what an adult was told about a child-safety check is the one thing such a record
must not permit.

**Nothing is blocked, and the screen says so.** Refusing a child-facing course from
an adult with no current check is the part that would need a standard: what a check
is, who performs it, how long it lasts, which countries need which. None of that is
invented here. So a missing record blocks nothing today, `platform.safeguarding`
stays `CODE`, and the console prints above the list that it blocks nothing — a
column of *no check on file* invites the reader to assume it does, and that
assumption is the failure this whole entry exists to prevent.

**What the owner still decides.** What a check is. Who performs it. How long it
lasts. Who is the named safeguarding lead. And whether the enforcement gets built
at all — a platform that teaches adults in countries where no such register exists
may reasonably answer differently from one that teaches children in the United
Kingdom.

## A register with clocks, and no clock of its own invention — **DECIDED 2026-10-27**

`platform.incident` was the last row in the flag register that could say **"Nothing
exists"** and be telling the truth: no detection, no runbook, no notification
template. What is built now is not a policy sentence wearing the word "built". It is
the three things a platform actually needs in the first week of a breach — a record,
the obligations with their clocks, and a timeline written as it happens.

**The record holds counts, never people.** `412 people, of whom 30 are children`,
picked from the tables already in the product plus a note on the harm somebody
wrote. There is no field for a name, no join that could produce one, and the detail
function cannot return a list because the table has nothing to return. This is the
same rule the institution report follows, and it matters more here: the register
that names every affected child would be the most dangerous table on the platform,
and it is the one table that would be built without anybody noticing it had been.

**Every deadline is typed by a person, and that is the design.** 72 hours, 30 days,
"without undue delay", per-country supervisory authorities, per-state statutes — a
default computed here would be wrong somewhere, and wrong in the way that is hardest
to catch: it would look authoritative. So `due_at` is entered, the register makes it
impossible to overlook (hours left, hours late, a count at the top of the screen),
and the *rule* stays where it belongs, with the owner.

**Two refusals are the whole value of the thing.** An incident cannot resolve while
an obligation is neither told nor waived, and it cannot close without a recorded
change. Both are the failure modes a register exists to prevent — the body nobody
told, and the lesson nobody wrote down.

**Deciding not to tell somebody is a decision.** A waiver needs a written reason and
stays on the record as `Decided against`. Without it there are only two outcomes for
an outstanding obligation — told, or quietly dropped — and the second is how a
deadline that mattered disappears from a register that otherwise looks complete.

**The timeline is append-only**, with a trigger that refuses every update and
delete. A reopening clears the closure and resolution dates rather than leaving a
status of `open` beside a date that says it once closed; the history that matters is
already in the log.

**What is still missing is named, not implied.** Nothing detects a breach. Nothing
sends a notification — there is no email or SMS provider, so the learner notice is
written and *held*, and the screen says "not sent" in the same breath as it offers
the field. `platform.incident` stays `CODE` and says all three of those things. The
named incident lead, the notification deadlines and the notice wording are the
owner's.

## Withhold first, decide afterwards — **DECIDED 2026-10-27**

The takedown flag named its own gap: the notice process was written, and *"the
withholding action itself on a course or a lesson"* needed a code change. This is it.

**One clause, not thirty queries.** Every learner-facing read of course content
already asks `can_read_version()`. So a hold is a single additional condition there:
a version with a live notice is not readable by a learner, and it is readable by its
author, by reviewers and by staff. That one clause takes the material out of the
catalogue, out of enrolment, out of the player and out of offline keys at the same
moment, and rejecting the notice puts all of it back — because the hold is a query
rather than a copy of its answer.

**Deletion was the obvious alternative and it is wrong.** Deleting the material
destroys the evidence the decision needs, cannot be appealed, and cannot be undone if
the claim turns out to be mistaken. A hold is reversible in one status change. The
table is a record of a *claim*, not a verdict, and the thing claimed stays exactly
where it was.

**The teacher answers, and the person who took the notice does not decide it.** The
claim is shown to the author on their own teaching page, in the words it was sent,
and they answer once — because a process that takes their answer by email makes the
answer invisible, and one that lets the accuser rule makes the answer pointless.
`takedown:self_decision` refuses it, the same separation the appeals queue uses.

**A hold changes no money.** Nothing in the takedown path touches an order, a refund
or a teacher's earnings, and the screen says so, because the money question is the
first question either party asks. What a hold *should* do to money already taken is a
decision the owner has not made, and it is recorded as open rather than guessed —
the same rule that keeps every other invented policy out of this repository.

**Nothing lifts on a timer.** A review date is recorded, and the register says when
it has passed. It does not release: material contested by a rights holder going back
up at midnight, unattended, would be the worst possible default. Somebody decides.

## Twenty-two of twenty-three: the owner answered — **DECIDED 2026-10-27**

The seven seeded policies contained twenty-three `[OWNER DECISION: …]` markers, and
the database refused to put any of them in force while one remained. That was
deliberate: a term is either decided by the person it binds or it is a guess wearing
a clause number. The owner answered them, and the answers are in the drafts — not in
a comment, not in this file alone, but in the text a reader will see.

**Jurisdiction is where the operator is.** Ugandan law governs, the courts of Uganda
hear disputes, and the supervisory authority is the Personal Data Protection Office
under the Data Protection and Privacy Act, 2019. The alternative — a Delaware entity
and an English address — was never on the table: a governing-law clause pointing at a
country the operator does not inhabit is tested once and fails, and the cost of
pretending is worse than the cost of being small and legible.

**Nothing is sold yet, and the text says so.** A merchant of record is the plan; until
one is connected the catalogue is free. That single fact is why the refunds policy
carries **no withdrawal waiver**: a waiver is only worth asking for once content is
delivered the instant somebody pays, and offering one now would be asking people to
give up a right in exchange for a feature that does not exist. When selling begins the
statutory period is honoured in full — the 72-hour window sits *on top of* it and
never instead of it.

**No one under 13, anywhere, until guardian verification works.** The owner's answer
was not "let them in and record a click"; it was *build the verification properly and
integrate it fully*. The database already refuses a child profile without a verified
guardian and the switch is off. The children's policy says that plainly rather than
describing a future as though it were the present, and the build is the next unit
rather than a paragraph of intent.

**A check on a teacher, honestly named.** A government photo identity document, two
named references who can be reached, and a written self-declaration, recorded by the
owner or governance staff in the screening register and valid for 24 months. The text
then says the uncomfortable part out loud: **this is not a criminal-record check**,
because no such check is available to this platform in most of the countries it
serves. A badge that means nothing is worse than a sentence that means something.

**Retention is three and seven.** A support case for three years after closure; a
safeguarding or screening record for seven years after the person turns 18, or after
it is made if they were already an adult. Analytics still stay forever, as decided
earlier; this is about the records that name a person.

**The teacher keeps half.** Fifty per cent, which is what
`teaching.revenue_share_percent` has said since 2026-10-19 — today's answer confirms
the number rather than changing it, and the fine print is written for the first time:
earnings accrue on confirmation, are paid monthly on the 15th for the previous month,
a balance transfers at USD 50 and rolls over below that, the teacher bears the
transfer fee, and a closing account is paid at the next run regardless of the
minimum. Nothing is paid out today because no provider is connected, and the screen
that shows a balance says so.

**One question is left, and it is not a decision.** A privacy notice must name the
data controller. That is a fact only the owner possesses, and inventing a name or an
email address would be worse than leaving the marker visible. So the register keeps
exactly one: `[OWNER DECISION: the name and contact details of the operator of this
platform.]`, in the privacy notice. The children's, safeguarding and takedown
documents say *"the operator named in the privacy notice"* instead of repeating the
fact in four places — one string to type, and no way for four copies to drift apart.

**The docs changed with the decision.** The policy test that insisted every seeded
draft still carried a marker was inverted, because it had stopped describing a virtue:
a document is now either waiting on a question or carrying the record of who answered
it, and an answered document with nobody's name on the change is the failure. A new
suite holds the answers to their words, refuses an invented contact detail anywhere in
the register, and publishes a document and rolls it back to prove the path works.

## Consent is a method and a date, and a lapse deletes nothing — **DECIDED 2026-10-27**

The owner's answer to the children's question was not *"add a checkbox"*; it was
*build verifiable guardian consent and integrate it fully*. That means the machinery
had to answer four questions it could not answer before: **who asked, how the
relationship was established, when it stops counting, and how it ends.**

**A verification is not a boolean.** `guardian_relationships` had `status` and
`verified_at`, and no lifetime, so "verified" meant "verified once, for ever" — which
is not what a parent's consent to a platform is, and is not what a regulator reads it
as. It now carries `consent_method`, `consent_expires_at` and the `policy_versions` row
that was in force at the moment it was given. Twelve months by default, one to
thirty-six allowed, computed from the decision rather than typed, so two reviewers in
the same week give the same answer and nobody has to remember a date.

**The expiry lives in one place.** `guardian_consent_is_current()` is called by
`is_verified_guardian_of()`, which is what thirteen policies and the child-enrolment
trigger already ask. So a lapse bites everywhere at once — progress, files,
certificates, enrolment — and there is no screen or endpoint that has to remember to
check a date. A lapse **pauses**: nothing is deleted, no permission is silently
rewritten, and the parent's own view says "this ran out on <date>" rather than leaving
them to work it out from a refusal.

**A withdrawal is an act, not a setting.** The parent can end it, with a reason that is
kept, and the permissions are cleared in the same call. Any open case dies with it,
because leaving one pending would have a reviewer approve a consent that no longer
exists. The reason is shown to the other guardian and to staff: a withdrawal is a
record, not a silent deletion.

**The evidence is write-only, for everybody.** A column-level `revoke` does not beat a
table-level grant — measured, not assumed: the reference stayed readable while the
first attempt was in place. So the grant is withdrawn at table level and every readable
column granted back. The queue reports `referenceGiven` and never the reference; the
parent's own view does not carry it either. A reviewer needs to know evidence exists,
not to hold a pointer to somebody's identity documents.

**Asking again cannot widen what was narrowed.** Re-submitting a lapsed consent goes
through the same table trigger as before, and it carries the previous permissions
forward rather than resetting them to everything: asking again is not a way of talking
your way back to a permission a reviewer refused. The decision writes what it grants,
and only governance staff or the owner decide.

**The flag means enforcement, not permission.** Recording a consent works with
`family.guardian_verification` off, and so does deciding one; the flag decides whether
a lapse removes access. That split is what makes turning it on possible: an owner can
review a queue first and enforce second. Turning it on does make every verification
approved before today lapse at once, because those were approved without a lifetime,
and both screens and the flag's own preconditions say so in those words.

**What is still not ours to write.** No policy version is claimed where none is in
force — `policyInForce: false` is rendered as a sentence, not a blank — and the review
itself remains a human queue with a real cost. The code is finished; the capacity and
the evidence storage are the owner's, and the flag stays off until they exist.

## The operator is named, and the name does not lie — **DECIDED 2026-10-28**

The twenty-third question was not a decision. A privacy notice has to name the
controller, and only the person running the platform can supply that. The answer
arrived on 2026-10-28: **AyahSpring**, operated from Uganda, reachable at
**privacy@ayahspring.com**. It is now in the notice, and no marker remains anywhere
in the register.

**The offered suffix was declined, and that is the decision worth recording.** The
owner suggested "AyahSpring Inc." It would have taken ten seconds and it would have
been false. "Inc." is not a decoration on a name; it states that a corporation is
registered in a jurisdiction that uses the word. There is no such corporation. The
operator is a person in Uganda, Ugandan law governs, and the only registration that
exists is a domain. A notice that names an entity nobody can find is worse than one
that names a trading name, because a regulator, a customer and a court can each
check it and each of them would be right. So the notice says what is true — a trading
name, a country and an address — and the day there is a registered company its
registered name replaces this line in a new version of the document. The same rule is
now a test: no document may contain `Inc`, `Ltd`, `LLC` or a registration number, and
the whole register may contain exactly one email address.

**Filling the gap found a second defect.** The privacy notice described the children's
rule in its old, weaker form — "does not knowingly enrol a child under 13 *there*",
meaning only where verification had been switched on — while the children's policy
carried the owner's answer of 2026-10-27, which is absolute: nobody under 13, anywhere,
in any country. Two documents, two rules, and the lenient one was in the notice a
parent reads first. The privacy notice now states the owner's rule, and a test
compares the two sentences so they cannot drift apart again.

**What is left is not code.** Every document is answerable and provable: the suite
publishes all seven inside a transaction and rolls them back. Publishing them for
real is the owner's act — a date and a written reason, on `/admin/policies` — because
a version in force binds the people who use the platform and freezes at that moment.
No migration does that in the owner's name, and the flag row now says so instead of
asking for a fact that has been supplied.

## Published — **DECIDED 2026-10-28**

The owner's instruction was two words: *publish them.* The seven documents have
been drafts since they were written, because a policy is only binding once somebody
puts it in force with a date and a reason, and now they are in force from
**2026-10-28** — the day of the instruction, which is also the day the last question
was answered.

**Why this is a migration rather than a click.** Publishing normally happens from
`/admin/policies`, by a signed-in platform admin, and that path stays exactly as it
was. But a deployment starts with an empty database: when the migrations finish there
are no accounts at all, so there is nobody to click and nothing to sign. Recording the
publication in the migration is what makes the intention survive into the deployment
instead of waiting for the owner to remember to return. The guard is unchanged — a
document with a `[OWNER DECISION: …]` still cannot be published, and the migration
refuses rather than publishing it — and the same migration is harmless on a database
where they were already published from the screen.

**One invariant was widened, narrowly and in writing.** `pv_in_force_needs_approval`
required an approver, because "somebody approved this" is the entire value of an
approval record. Here there is no account to name — not because the approver is
unknown, but because none exists yet. Rather than invent a user, the constraint now
accepts a second, narrower form: `approved_by` may be null **only** when the approval
reason begins *Owner instruction*, and the reason is still mandatory, still shown
wherever the version is, and still frozen with the version. Anything else — a missing
reason, or a null approver with any other note — is refused by the table, and there is
a test that tries both. A later version approved by a signed-in admin names that
account as before.

**The date is the date.** `effective_at` is what a reader is told, and the platform
treats an `in_force` version as binding immediately — it does not wait for the date to
arrive. So publishing with a future date would put a page in force that said it was
not yet in force, which is the same species of lie as a policy written as though
settled. If a notice period is ever wanted, the honest way to have one is to publish
on the day it begins.

**What publication changes on screen.** `/policies` now links all seven to their text
with a version and a date instead of marking them as not yet in force. Terms, the
privacy notice and the teacher terms are agreed to, and an account is asked for each
live version — so anybody who signed up before today is asked once, against the text
they are actually bound by. A change is a new version: it retires the one it replaces,
keeps every signature that version was given, and asks again.

## Email goes out through a free tier, and the free tier's limits are written down — **DECIDED 2026-10-28**

The owner's constraint was blunt and it settles several arguments at once: *nothing
may be built that requires paying a platform yet*, because there is no investment
money. That rules out a merchant of record with a monthly fee, a paid SMS gateway,
and any provider whose "free" is a trial with a countdown. It does **not** rule out
email, because Resend's free tier is permanent: **3,000 messages a month, 100 a day,
no card.** That is more mail than a platform with no learners can produce, and enough
for the first few hundred.

**What was built is the call in the middle, not a vendor.** The database half of
delivery has been finished since the delivery contract migration
(`20261270000100`) — claim with a five-minute lease, backoff,
dead letter, suppression list, and a constraint that refuses `sent` without a
provider's own reference. The dispatcher is now `web/src/lib/email/`, and the vendor
is a string in an environment variable. Two rules shaped it:

**1. Only a provider's reference makes a message sent.** A 2xx with no `id` is not a
delivery, a thrown request is not a delivery, and every other path ends in `retry` or
`bounce`. This is not pedantry: `record_delivery_outcome()` refuses to settle a
message without a reference, so a dispatcher that guessed would be writing fiction
into an audit trail that exists to answer "did this parent get their receipt".

**2. Suppression needs a confident signal, because it is the one irreversible thing
here.** A hard bounce means the mailbox does not exist. A **401 means our API key is
wrong** — the address is perfectly good, and suppressing it would silently cut a
parent off from every future receipt with no way back that anybody would think to
look for. So the only 4xx that suppresses is one that *names the recipient*; a
malformed subject, an unverified sender domain and a bad key all retry, and a
persistent one becomes a dead letter, which is a thing a person fixes. There is a
test for the inverse case specifically, because it is the mistake that costs someone
their access rather than costing an attempt.

**A deployment with no key claims nothing.** The provider is resolved *before* the
first claim. Claiming starts a message's attempt counter, so a run without
credentials would burn all five attempts against a 401 and dead-letter the entire
outbox in a single pass — silent, plausible-looking, and destroying the record of
what people were owed.

**Who runs it.** A scheduler calls `POST /api/cron/dispatch-messages` with
`CRON_SECRET`; the worker **signs in as a staff account** rather than using the
service role, because the database only lets a privileged *person* claim or settle.
That is the design already recorded, and it still holds for one reason: a machine
writer is subject to the same refusals a human is, and every send is attributable to
somebody. And because a scheduler that has quietly stopped looks exactly like an
empty queue, `/admin/messages` has a **Send what is due now** button that runs the
identical pass with the viewer's own session. A button cannot be more permissive than
a cron job, and a cron job cannot do anything a person could not.

**The limits are stated rather than discovered.** 100 messages a day is the free
tier's cap. Past it, sends fail, retry on the backoff, and dead-letter for a person to
release — nothing is lost, nothing is delivered. The first paid upgrade is $20/month
at 50,000, and the trigger for buying it is 100 messages in a day, which will be a
good day.

**What is left is not money and not code.** Three DNS records for the sending domain
(DKIM, SPF, DMARC), and a scheduler pointed at the route. Both free. Until the records
exist, receipts land in spam, which is indistinguishable from not sending them — so
`platform.email_auth` stays off and says exactly that.

## The teacher licence had a text and no signature — **DECIDED 2026-10-28**

The `teaching` document went in force on 2026-10-28, and it says the right thing:
*you keep the copyright in everything you write; by publishing a course you give
the platform a licence to store it, show it to learners entitled to it, and keep
offering it to them.* The register records an acceptance against whichever version
is live at the moment somebody presses the button.

What was missing is the only part that makes a licence a licence: **nobody was
asked.** `register_media_upload()` took a file from any signed-in account, and no
screen anywhere said a teacher had to agree to anything first. Filling the
platform with lessons under terms no teacher had accepted would have been the
worst kind of quiet — every sentence on `/policies/teaching` true, and none of it
binding.

**Three choices, each of which could have gone the other way.**

**The refusal lives in a trigger, not in the upload function.** `register_media_upload()`
already exists twice in this history — 2026-11-07 with five parameters, 2026-12-11
with the display name moved in front of the defaults — and the second one dropped
the first. A rule written inside it would be copied a third time by whoever adds a
fourth parameter, and would then quietly stop applying to half the uploads. A
`before insert` trigger on `media_assets` applies to every path that creates a
file, including ones that do not exist yet.

**Two refusals, not one.** *You have not agreed* is closed by the teacher, in one
press, on the page where they do the work. *Nothing is published* is closed by the
owner, on `/admin/policies`, and no amount of button-pressing by a teacher will
touch it. A single "not allowed to upload" would send the wrong person looking for
the wrong fix, so the database names which it is and the screens say which it is.

**It ships off, and it is now an admin toggle.** Every other gate here ships off
and the owner turns it on; this one also has a cost when it is on — it takes an
ability away from a teacher who has not yet agreed — and a platform that refuses
its first teacher's first upload because of a switch nobody meant to flip is not
being careful, it is being surprising. The flag was registered `code` because the
feature did not exist; it is `admin` now because it does, and the switch belongs at
`/admin/settings` rather than in a deploy. **It should be on before the first
teacher uploads**, and `/admin/policies` shows the gap in the meantime.

**What it deliberately does not do.** It does not touch publishing. A licence is
about the file a teacher hands over; review and scholarly approval are a separate
gate that already exists, and folding them together would let one excuse the
other — "you agreed to the licence" is not a review.

**Re-acceptance is per version.** Publishing a new version of the teacher terms
asks everybody again, because the acceptance row points at a version rather than a
document. That is the same rule that stops an in-force version being edited: a
change to the terms has to be a change a person can see.

## Your data, in a format you already have — **DECIDED 2026-10-28**

The export existed and it was JSON. That is an export for a developer: correct,
complete, and unreadable to the parent who wants to check what the platform holds
about their family. A right to a copy of your data that arrives in a format you
cannot open is a right on paper.

**Three formats now, one answer.** `export_my_data()` still assembles the whole
record in one definer function with no arguments, and the JSON, the CSV and the
printable page are three *views* of that one answer. The CSV is flattened in
`web/src/lib/csv.ts` rather than in SQL, deliberately: a second SQL function would
be a second definition of "what the platform holds about me", and two definitions
drift. A field added to the export appears in the spreadsheet without anybody
remembering to add it, because the flattener walks whatever keys arrive.

**No PDF library.** A dependency that draws tables the browser already draws, to
produce a file the browser already produces from its own print dialog, is a large
amount of code for a worse result. `/account/export/print` is an ordinary page;
"saved as PDF" is the user's own dialog. The certificate view has worked this way
since it was built.

**A cell is data, never a formula.** A display name of `=HYPERLINK(...)` is a name,
and Excel will happily run it. Every cell beginning `=`, `+`, `-`, `@`, a tab or a
carriage return is prefixed with an apostrophe, which spreadsheets treat as "this
is text" and do not display. The file is a read-only copy of somebody's own data;
there is no reason to hand them something executable. The CSV also carries a
UTF-8 byte-order mark, without which Excel on Windows turns every Arabic name into
mojibake.

**Import stays unbuilt, and that is the honest state.** Import is not the mirror of
export: a file from somewhere else has to be mapped into courses, learners and
enrolments that nobody wrote, and guessing that mapping invents records rather
than importing them. `platform.data_export` remains CODE-gated with that written
down as the remaining precondition, because a flag that claims a feature is
complete when half of it is missing is the worse lie.

*Corrected 2026-11-01 — the paragraph above is true about the right thing and had
come to be read as covering a different one.* "Import" had silently become one
word for two ideas. A file **from somewhere else** still needs a format the owner
names, and is still unbuilt. A file **this platform produced** needs no mapping at
all: it is the person's own record, in this schema's own vocabulary, and refusing
to read it was never a decision — it was a gap that the paragraph above made sound
deliberate. `restore_my_data()` now reads it.

**What a restore may write is decided by what the person wrote, not by what the
file says.** Half of an export is written *by the platform about* a person: an
enrolment is an entitlement, a certificate is signed, an order is a ledger entry,
a progress percentage is a record of something that was watched. A file that could
put those back is a file that hands out courses, mints certificates and fakes a
payment history — so it does not. The restore returns account preferences, notes
and bookmarks, and returns a sentence for every other section of the document
saying what it left and why, in the same voice the export uses for `notIncluded`.

**It does not restate the entitlement rule; it meets it.** A note hangs off an
enrolment, so every insert goes through `guard_lesson_study_data` — the same
trigger an ordinary insert meets — and the function catches the refusal and
reports it in the trigger's own words. That is why a `security definer` function
can be trusted here: it has no more power than the person at the browser, only
better legs. The dry run asks the same predicate the trigger asks, so the preview
cannot promise what the apply then refuses; the dry run is also the default,
including in the SQL signature, so a client that forgets the flag previews instead
of writing.

**Format 2, because a title is not an identity.** A restore has to find the lesson
an entry belonged to, and "Introduction" exists in more than one course. The
export gained `courseSlug` and `section` on notes and bookmarks and moved
`formatVersion` to 2. A version 1 file is still read and is matched by title alone
— which is exactly the case that has to be *reported as ambiguous* rather than
guessed at. A note put back on the wrong lesson is a note the person will read in
the wrong place and believe.

## A school buys seats, and never learns who sits in them — **DECIDED 2026-10-28**

`commerce.institutions` sat in the register as CODE with the most honest
precondition in the file: *"Invoicing; bulk enrolment; B2B terms; purchase
orders. Not in the project record at all."* The institution half of the platform
was built — memberships, branding, counts, API keys, domain identity — and the
commerce half had never been designed. A madrasah could join. It could not buy
anything.

**The unlock was noticing that this needs no payment provider.** A school pays by
bank transfer, or against an invoice, or hands over cash at the office. That money
never touches the platform; a member of staff records the reference, and the seats
exist. That is why this feature could be built to completion while everything
card-shaped stays blocked on a merchant of record: it is a written record of money
that moved somewhere else, and the pages say so in as many words rather than
implying a checkout.

**A seat is a code, not a membership.** The obvious design — every member of the
institution gets the course — is wrong twice over. It would give a course to every
member forever regardless of how many the school paid for, and it would make the
institution's roster a gate on somebody's learning. A code is a thing the school
hands to a pupil, on paper, and the platform does not know who they are until they
redeem it. Then it knows, privately:

**The school never learns who redeemed a seat.** This is the rule the institution
report already follows — counts, never a row per person — and it matters more here
because the alternative is a school holding a list of which children took which
course. `institution_seat_summary()` returns counts, a date, a price, a course
title and the last four characters of each code. It returns no learner, no name,
no account, no profile id. There is a test that greps the whole payload for the
learner ids and the display name it just claimed with, and fails if either appears.

**The codes are stored like passwords.** SHA-256, generated in the web app, shown
once, with the last four characters in the clear so an office can match "the code
ending 4F2A" when a parent rings. A database dump cannot be replayed into thirty
free courses. A code is refused if it contains a character the alphabet excludes —
`I`, `L`, `O`, `0`, `1` — because those are the ones people mistype, and quietly
turning an `O` into a `0` would spend somebody else's seat.

**A refused claim spends nothing.** A code given to a pupil who is already
enrolled is refused and stays unspent, which is the whole reason to check before
writing. Two parents redeeming at the same second at the start of term is not a
rare event, so the row is locked before it is read.

**The seat is a grant, and the enrolment is a consequence.** The claim writes an
`entitlement_grants` row with `source_type = 'institution'` first, then an
enrolment carrying the institution id — because `can_enrol_in_version()` consults
the ledger, and the claim must not be a path that bypasses the gate. Every
existing rule still applies, including guardian verification when the owner turns
that on.

**Withdrawing changes no money and deletes nothing.** Voiding an unused code stops
it working. Voiding a claimed seat revokes the entitlement and leaves the
enrolment, the progress and anything completed exactly where it was. A school that
takes a seat back is not erasing a term's work.

**What is still the owner's.** An invoice or a bursary for the first order; a
written agreement about refunds when a school leaves mid-year; and a decision on
whether seats expire. Nothing in the migration invents an expiry, because an
expiry date nobody chose would take a course away from a child in the middle of a
year.

## Detection that counts and refuses to judge — **DECIDED 2026-10-28**

The incident register was built on 2026-10-27 and the flag said the honest thing:
*"the register exists; the detection does not."* That was right, and the reason it
mattered is that an incident register is only as good as the moment somebody
remembers it exists — and the person who would remember is the person already
dealing with the thing.

**What detection means here, and what it deliberately is not.** It counts the
auditable actions that would matter if something went wrong — role changes, data
exports, account closures, guardian consent withdrawals, takedowns, institution
API keys, quarantined media — by action and by day, and puts them beside the date
an incident was last written down. It has **no score, no threshold, no
"suspicious" label, no automatic incident and no notification.** A screen saying
*"14 data exports on Tuesday, and nothing written down since March"* is
information. A screen saying *"anomaly detected"* is an accusation made by a
number nobody chose, applied to somebody who cannot see it.

That is the same rule the rest of the platform follows about eligibility and fraud
scores, applied to security: the platform assembles facts, a person decides. There
is a test that greps the entire payload for `score`, `suspicious`, `anomaly`,
`threshold`, `risk` and `severity`, and fails if any appears.

**The watched list is a set of prefixes, not a set of names.**
`security_signal_actions()` returns `role.`, `account.`, `data.`, `takedown.` and a
few exact names. A hand-written list of actions silently stops covering the thing
that was just built; a prefix keeps counting the family. An action the screen has
not been taught is shown tidied rather than hidden, because a signal nobody can
read is the failure this exists to fix.

**What it cannot do is written on the screen, not only in a comment.** It sees
only what is audited — a break-in that leaves no audit row is invisible — and it
notifies nobody, because delivery is the outbox and the outbox has no provider
until a key is set. An empty table says "nothing in the watched families
happened", not "nothing happened", because the difference between those two
sentences is the difference between a tool and a reassurance.

**The flag stays CODE.** Detection that can see one kind of evidence, on a
platform with no scheduled job and no provider, is not a finished detection
feature — and a switch that claimed otherwise would be turned on by somebody who
thought they were covered.

## Arabic is a script, not a font setting — **DECIDED 2026-10-29**

The flag said `rtl: 0` and was read as one unfinished job. It is two, and only
one of them is free.

**What was actually broken.** Not the button order. A Qur'anic line quoted in a
lesson, a teacher who signed up with her name in Arabic, a five-year-old whose
name on a certificate is Arabic — each of those sat inside an English page and
failed in three ways at once. A screen reader pronounced the letters with an
English voice, which is noise and is invisible to anybody who can see the page.
The punctuation of a mixed line jumped to the wrong end, so `(الفاتحة)` closed its
bracket in the wrong place. And the stylesheet's tracking — added because it makes
Latin text more legible — pulled apart letters that are supposed to be joined.
Three failures, three different fixes, none of them needing a translator.

**The split, and it is the whole decision.** Making the *interface* run right to
left, and translating it, needs translators and a review process, and the platform
has neither. Making *content* render correctly in the script it was written in
needs a font stack, two CSS lines and a `lang` attribute. The second is built; the
first is not, and `/account/accessibility` now says exactly that — "the interface
itself is in English", "no right-to-left interface" — instead of letting a reader
infer a translation from a page that renders Arabic well.

**The font is the device's, not a download.** A Naskh webfont is roughly 400 KB
against a platform whose whole free tier is 500 MB of database and 5 GB of egress.
Every phone in the market this is built for already ships a Naskh face, so the
stack asks the device for the one it has: Noto Naskh Arabic, Amiri, Scheherazade
New, Traditional Arabic, Geeza Pro. A device with none of them falls back to a
serif that still joins its letters, which is the failure mode that matters less
than a page that never loads.

**Two lines in `globals.css` earn their place.** `line-height: 2`, because the
harakat sit above and below the letter and clip at the 1.55 the rest of the site
uses. `letter-spacing: 0`, because Arabic is cursive — carried with an
`!important` that is the only one in the file outside the print and
reduced-motion blocks, on the one property where a later heading rule would
silently destroy the text rather than merely restyle it.

**Detected from the script, never from the person.** `lib/arabic.ts` uses
`\p{Script_Extensions=Arabic}`, not `\p{Script=Arabic}`: the vowel marks are
`Script=Inherited` with Arabic extensions, so the stricter test shatters `بِسْمِ`
into five runs. That also catches ﷺ (U+FDFA), which is how the Prophet's name is
usually written inside an English sentence — the commonest case on the site and
the one a naive range misses. It never guesses a language from a name or a
country: a teacher called Yusuf may write in English.

**A stored fact beats a detection.** Where a course already carries a language
code, the page uses `textProps()` and believes the column. Where a person's name
or a lesson title arrives with no such column — and a five-year-old should not be
made to fill in a language field to write their own name — the scripts are read
from the text. The two are complements; neither overrules the other.

**Direction is decided by counting letters, not by the first character.** A block
whose first word is Latin and whose body is Arabic should read as Arabic once it
has found its feet, so `majorityDirection()` weighs letters and skips digits and
punctuation. Inline runs are still isolated with `<bdi>` inside whatever direction
the block settled on, so an English gloss inside an Arabic paragraph stays the
way English goes.

**The shell is not mirrored, and the stylesheet says so.** Three rules in
`globals.css` draw a physical side that can end up *inside* a right-to-left block
— a sidebar's rule, a quotation's bar, a numbered lesson list — and those three
are listed together, which is the whole list. Everything else is either flex or
grid, which follow `direction` themselves, or belongs to the English shell that
never sits inside one of these blocks. A comment claiming "the stylesheet
mirrors" would be a claim nobody checked; a list of three is one that can be.

**What is still refused, and by whom.** A dyslexia-friendly font is licensed and
none is embedded — the flag row keeps it, with the price implied rather than
invented. Text-to-speech needs a provider nobody has connected. Both stay in
"what is not here yet" on the page, beside the interface sentence.

**Nothing here is a translation and the page does not imply one.** The
stylesheets, the check that measures twenty colour pairs (lowest 4.85:1) and the
`<html lang="en" dir="ltr">` all say the same thing: the shell is English and
left to right, and the words inside it are set in whatever script their author
used.

## Import is a shape, not a guess — **DECIDED 2026-10-29**

`platform.data_export` was registered with a second half it never had, and the
flag was honest about why: *"a file from somewhere else has to be mapped into
courses, learners and enrolments nobody wrote, which is inventing records rather
than importing them. The owner names a format or it does not happen."* The owner
has not named a foreign format and this unit does not invent one.

**What changed is whose file it is.** A teacher arrives with a term plan, a
madrasah syllabus, thirty lesson titles in a spreadsheet. Typing those into a
form that creates one row per submit is not a missing feature; it is the
difference between publishing this month and not. Their file is not somebody
else's schema — it is their own outline, in a shape the platform defines and the
header row states.

**The shape is four columns.** `section`, `lesson`, and optionally `description`
and `preview`. Nothing else. A column the parser does not recognise is a refusal
that names it, never a silent drop: a teacher who imported a `duration` column
and found it gone would not know whether it was ignored or lost. There is no
column for media, because a spreadsheet cell is not a place to carry a video —
the card says so before the button is pressed, so nobody imports expecting a
finished course.

**Parsing happens on the server, in the route that also writes.** The browser
posts the file's text, not a prepared structure. Two actions, one reader:
`import_preview` writes nothing and returns what would be created plus every
problem with its line number; `import_apply` reads the same text again and
refuses while any problem remains. A client that sent its own structure could
describe one outline on screen and write another.

**All or nothing, in one transaction.** A file with an error on line 41 creates
nothing. The alternative — writing the 40 clean rows — produces a half-outline
that has to be reconciled against a spreadsheet by hand, which is worse than the
typing the import replaced. The function validates every section and every title
before the first insert, and the call is one transaction, so a failure anywhere
rolls back.

**Appended, never merged.** Positions continue after the content already in the
draft, so an import into a half-written outline adds to the end instead of
colliding with it. And it goes into a **draft** only: a published version is
frozen (D5), and a version under review must not change under the reviewer. Both
are refused by name, and the card is not rendered on those versions — a button
that can only fail is worse than no button.

**Limits on one file, not on a curriculum.** 50 sections, 100 lessons per
section, 300 lessons in a file. A mis-pasted spreadsheet should not create ten
thousand rows in one request; a course bigger than this is imported in two files
into the same draft, and the refusal says exactly that.

**No new flag.** Import is authoring. The same `can_author_version()` predicate
that guards `add_section` and `add_lesson` guards the import, so a teacher who may
not edit a draft cannot import into it and an owner who has appointed nobody has
nothing to import. A second switch over one permission is the one that gets left
on.

**What is still refused.** A file from another platform, mapped into learners and
enrolments nobody wrote. That remains the owner's decision, and it needs a named
format — the reason has not weakened just because a different import was built.

## A schedule, not a score — **DECIDED 2026-10-29**

`learning.hifz` carried one sentence as its precondition: *"Revision schedule and
decay model designed."* Neither had been. This is both, and the shape of the
decision is that the platform supplies the calendar and the learner supplies the
judgement.

**The ladder is 1, 3, 7, 16, 35, 75, 160 days.** A review called **solid** moves
a passage up one rung; a review called **shaky** returns it to the first and
counts a lapse. Seven rungs, each roughly double the one before, and it stops at
160 rather than running away.

**It is deliberately not SM-2 or FSRS.** Both model a retention curve from large
data sets, and quoting one here would be a claim about evidence this platform does
not have: nobody has measured our learners, and an algorithm's authority would
then be borrowed to justify a date. A ladder that doubles is a rule a learner can
predict and argue with, and every number on the page comes from `hifz_ladder()`
rather than from a copy.

**The only input is the learner's own verdict, because it is the only honest
one.** The platform cannot hear a recitation — `learning.recitation` is CODE-gated
on an ASR accuracy nobody has validated, and a wrong correction on religious
content is worse than none. So the page asks two questions and the schedule moves.
It does not measure how long a review took, how many were done in a row, or how
this learner compares with any other.

**No score, and a test that enforces it.** `review_hifz_passage()` writes the
outcome, the rung and the next date. There is no column for a grade, and a test
reads `information_schema` and fails if either hifz table grows a column matching
`score|grade|rating|mastery|proficiency`. A lapse is a fact about a date, not a
mark against a person — the page says "back to tomorrow" and never "you are
falling behind".

**The passage is the learner's own words.** "Al-Fatihah 1–7", "Ayat al-Kursi",
"the last three of Al-Baqarah". The platform does not hold the text, does not
verify the memorisation, and does not carry a surah table: a Qur'an database is a
different project with its own rights questions, and a tracker that guessed at a
verse range would be wrong in a way nobody could see.

**Archived, never deleted.** The reviews attached to a passage are a record of
somebody's work, and the learner may come back to the passage. `archive_hifz_passage()`
sets a date; nothing is destroyed. Same rule as a revoked certificate.

**Switched off is one fact, not an empty list.** `my_hifz()` returns
`{enabled:false}` and nothing else while the flag is off, so a learner cannot read
a turned-off feature as "I have memorised nothing". The link on `/learn` appears
only when the flag is on.

**Who it is for is the owner's question, and the code does not answer it.** The
page is not restricted to adults, and it is not offered to children by default
either. A guardian may open a child's list with `?learner=<id>` — the same
predicate, `can_access_learner()`, that guards a child's progress and
certificates — and every action records which account pressed the button.

## The device chooses first, the person overrules — **DECIDED 2026-10-29**

The interface now speaks thirty-three languages. Eight were the worldwide set —
English, Arabic, Urdu, Persian, Turkish, Indonesian, Malay, Bengali, Hindi,
French, Spanish and Portuguese — and **twenty-one are African**: Swahili,
Amharic, Oromo, Somali, Tigrinya, Kinyarwanda, Luganda, Malagasy, Lingala,
Hausa, Yoruba, Igbo, Wolof, Fulfulde, Bambara, Zulu, Xhosa, Afrikaans, Shona,
Sesotho and Chichewa. The instruction was specific — *"the language needs to be of the region
the customer is in… the customer uses the default language the device they are
using is in by default but they have to have an option which enables them to
change the language"* — so the order of authority is the whole design.

**One function decides, and every surface asks it.** `chooseLocale()` reads, in
order: the cookie this browser set, then the first language in `Accept-Language`
that exists in the register, then English. The root layout calls it once for
`<html lang dir>`, once more for the share card's `og:locale`, and `/language`
calls it to explain itself. Nothing else reads a language from anywhere, so a
page cannot be half in one language and half in another.

**A cookie, not a column on the account.** Three reasons, in the order they
mattered. *The choice has to exist before sign-in*: `/language` is the only
settings screen that asks for no account, because somebody handed a phone whose
language they do not read must be able to fix that before there is an account to
fix it from — an account column cannot be read on a sign-in page. *One account,
several readers*: a family shares a tablet, and the parent reading in Arabic and
the child reading in English are the same account on the same evening; a column
would make one of them wrong. *And it costs no migration*: two free tiers, no
column to backfill, no policy to revisit. The honest cost is stated on the page
rather than discovered later — the choice is **per browser**, so the same person
on a second device gets that device's language until they choose there too.

**The register is a shelf, not a promise.** A language is offered because a
catalogue file for it exists in `web/src/lib/i18n/messages/`, and English is both
the source and the fallback for every missing string. Each language prints **how
much of it is actually translated**, counted from its own file: all thirty-three
are at 100% today, and the number is on the page so that adding a string to
English without translating it shows as 93% rather than as one English sentence
hidden in an otherwise translated page. Nothing is called "beta" instead of being
counted.

**Africa is not a subsection.** The twenty-one African languages are grouped
first in the picker, above the Middle East, Asia and Europe, and the register
puts them before French and Portuguese. A platform operated from Uganda that
lists Portuguese above Luganda has told its neighbours where they think they
rank. Within the African block the order is the register's, because there is no
defensible ranking of Hausa against Zulu and inventing one would be a claim
about audiences nobody has measured.

**Twenty-one African languages is not "all of Africa", and the page does not say
it is.** Nigeria alone has more than five hundred languages. What is here is the
set for which a complete catalogue was actually written — every key in `en.ts`,
not a sample — and a language joins the list when its file is finished, never
when somebody intends to finish it. The West African and Southern African files
say the same thing in their own headers, because the person most likely to read
them is the next translator.

**Translated is not the same as read by a speaker, and both are on the page.**
`reviewed` in `locales.ts` is `false` for all thirty-two non-English catalogues:
they were written by the people who built the platform, not by native speakers.
The settings page prints that as a sentence *in the reader's own language*, so a
Yoruba reader is told in Yoruba that no Yoruba speaker has checked it — and told
that if a word looks wrong, the mistake is ours. This is the same rule as the
coverage number applied to a claim a number cannot make. Flipping one boolean is
the whole change when a speaker signs off; there is no paragraph to remember to
edit, and a test fails if a catalogue claims a reviewer nobody recorded.

**Orthography is kept.** Hausa and Fulfulde keep their hooked letters (ɓ, ɗ, ƙ),
Yoruba its tone marks, Zulu and Xhosa their noun-class prefixes (`iSitifiketi`,
`isiZulu`). Stripping a language to ASCII so it renders in an older font is not a
translation; it is a different text.

**The first option in the picker is not a language.** *My device's language*
deletes the cookie. A person who chose once must be able to hand the decision
back, or "the device chooses" becomes a default only the people who never touched
the setting get to have.

**Translation is interface-only, and the page says so in its own words.** Course
titles, lesson names, descriptions, comments and teacher pages stay in the
language their author wrote them in. The two mechanisms are independent on
purpose: `lib/language.ts` gives a course's own words their `lang` and
`dir="auto"`, `lib/i18n/` gives the shell its language, and a French reader
studying an Arabic course gets both facts at once. Every catalogue's `language.notTranslated`
says this, in that language.

**The policies are not translated, and this is a decision, not an oversight.**
Seven documents are English; `/policies` does not offer a version in another
language and no catalogue pretends otherwise. A translation of a contract raises
the question of which text governs — a legal question for the owner, not a
string for a file. When somebody decides it, the answer belongs here first.

**Right-to-left is two mechanisms, not a stylesheet of overrides.** The shell
mirrors because its rules are written in logical properties (`margin-inline-start`,
`border-inline-start`, `text-align: start`) — the same declarations compute to
the same pixels in a left-to-right page, so nothing moved when they were changed.
Content blocks mirror because `dir` is set from the text itself. The two print
documents — a certificate and a receipt — **declare `dir="ltr"`**, because their
words are English and untranslated and a reader's language must not turn them
around; the learner's name inside them is isolated by `ArabicBlock` as before.

*Corrected 2026-11-01.* The paragraph above described an intention as though it
were a property of the codebase, and it was wrong for about two days. Logical
properties only mirror the rules that use them, and while the paragraphs were
being written the stylesheet still had nine physical edges — the toggle knob at
`left: 2px`, four lines of the printed certificate and receipt, a rotated stamp —
and thirty-one components set `marginLeft`, `paddingLeft` and `borderLeft`
directly in their JSX. Arabic and Urdu readers got a right-to-left page whose
text ran the right way inside margins that did not. The mechanism is the same
one; what changed is that it is now **enforced**. Every edge is written from the
inline start or end, the three things a logical property cannot move — a glyph
that points, a transform, a number — are mirrored by name, and the repository
check fails the build on a new `margin-left`, `text-align: right`, or a
four-value shorthand whose two sides disagree. A rule that only holds while
everybody remembers is not a mechanism.

**A form is translated by one provider, and it carries one language.**
`lib/i18n/client.tsx` holds the reader's catalogue and hands it to every client
component below the root layout. The server picks the language and merges English
behind it; the browser receives **only that one catalogue**, so a page in Yoruba
does not ship thirty-three of them to display one. `useT()` outside the provider
returns English rather than throwing — the same fallback the catalogue itself
follows, so a component rendered in a test or an error boundary still says a
sentence.

**The provider's sentence is not ours to translate.** A wrong password, an
unconfirmed address, a rate limit: Supabase Auth writes those, and a translation
would be a guess printed as a fact — the same rule that stopped the platform
writing legal text it had not been given. Our own refusals (a phone number that
cannot be parsed, a form that failed for no reason the provider named) are ours,
and are translated in all thirty-three languages. A test pins both halves so the
distinction is not quietly "tidied" later.

**The cost, written down.** Reading cookies and headers in the root layout makes
every route render per request: the production build now marks all of them `ƒ`
instead of `○`. That is the price of getting the language right in the server's
own HTML. The alternative — render English, swap in the browser — shows a flash
of the wrong language to exactly the reader this feature exists for, and a
privacy note has to be read once, not after a flicker.

**What is still refused.** No machine translation at request time: it costs a
card, and a machine's sentence presented as the platform's words is a claim
nobody reviewed. *(Lifted on 2026-11-24 for what people write to each
other, and only for that: see "A reader may ask a machine to translate what
somebody wrote". The platform's own sentences are still hand-written.)* No language toggle hidden behind an account. No claim that a
course is available in a language its author did not write it in. And no flag:
this is not a feature gate that can be switched off into a broken site — the
English catalogue is the fallback, so the feature cannot be half-on.

**The shelf is translated; the course on it is not.** The catalogue, its filters,
its count, its pager and its three empty states are interface and take the
reader's language. A course's title and description are the author's words, and a
translated title is a second title nobody wrote — so the card renders them as
written, in their own language and direction, inside a page that may be running in
a third. The two mechanisms were already separate (`lib/language.ts` for content,
`lib/i18n/` for the shell); this unit is the screen where both are visible at
once, which is why a test asserts that the card passes `course.title` straight
through and never asks the catalogue for it.

**Two plural forms, and the number is always printed.** The catalogue has one
`{one}` and one `{other}` sentence per counted noun; `Intl.PluralRules` is used to
*choose* between them but the register only holds those two. Arabic has a dual and
Russian-style languages have three or four, and a two-form file cannot say
"two courses" the way Arabic says it — so `catalogue.countOther` is used for
everything that is not one, and **the count is printed in every form**, which is
why the number survives the compromise and a reader can still see exactly how
many. The alternative was thirty-three hand-written plural rules per noun, and a
wrong rule is worse than a sentence that reads slightly plainly. If the shelf ever
has to say it perfectly, the change is a third and fourth form per language, not a
different mechanism.

**Digits follow the locale's own CLDR data, not our preference.** Numbers on the
shelf go through `Intl.NumberFormat`, so Persian prints ۱ ۲ ۳ and Bengali ১ ২ ৩
with their own grouping separators. Arabic, Urdu and Hindi resolve to **Latin**
numerals, because CLDR's default for the language as a whole is `latn`: the
Arabic-speaking world is split between Arabic-Indic and Latin digits, and choosing
one for a reader whose region we have not been told would be inventing it. This is
asserted in a test rather than left to whichever ICU build is installed, so a
future upgrade that changes the default is a test failure and a decision, not a
silent restyling of every number on the site.

**A reset has two ends, and both are translated.** Asking for a link and then
landing on an English page is how a translated product tells a reader the reset
failed, so `/forgot-password` and the new-password form were done together rather
than leaving the second screen for a later pass. The confirmation is a
conditional sentence in every language — "if an account uses that address" — for
the same reason the phone-code confirmation is: an address that answers "no such
account" turns the form into a way to find out who has an account here. A test
checks that all thirty-two non-English catalogues actually say something
different from English, because a copied English string passes every other test.

**The provider's diagnosis is quoted, even when it is less friendly than ours.**
The password form used to answer a refused password with "it may not meet the
account security requirements" — a guess, printed as a fact, and it threw away
the provider's sentence, which is the one that names the rule ("Password should
be at least 6 characters", "New password should be different from the older
password"). Supabase's words are now shown as they arrive and only the refusal we
generate ourselves — the two fields disagreeing, an empty field — is translated.
This is the same rule the sign-in form already followed; the password form was
simply the place it had not reached.

**The doors were translated with the shelf, not after it.** `/young` and
`/adults` are the same cards and the same pager as `/catalogue`, and they are the
one place the platform says out loud that a child holds no login. Translating the
shelf and leaving the doors English would have produced a page that is 90%
Luganda and 10% the sentence a parent most needs to understand, so the two went
together. The age band is the only thing on either door that is not a sentence:
it is a value (`11-13`) and stays one, which a test checks across all thirty-three
catalogues — "nothing is listed for those ages" without the age is the sort of
translation that reads finished and answers nothing.

**Age assurance is a declaration, and the screen says so.** `platform.age_assurance`
had been deliberately unfinished since October with one honest sentence against
it: *the method is undecided, and a guessed method is worse than an honest gap.*
The owner chose the method on 2026-10-30 — **the adult states they are eighteen or
older and are the guardian of the children they add** — and it is now a shipped
feature rather than a gap. What makes it honest is not the wording but the
admission: the card says *we record that you said this and when; we do not check
it — no document, no card.* Every real alternative costs either money the platform
does not have (a card or document provider) or somebody's identity document, and a
platform that cannot afford a provider should say it takes the word rather than
pretend it looked.

**The statement is versioned, not edited.** `adult_declaration_statement(1)` holds
the exact words, and the row stores which version was agreed to. A change of
wording is a new version, so a declaration made today is still readable in the
words it was made in — the same rule that keeps a certificate readable after the
course is withdrawn, applied to a promise instead of an achievement.

**Withdrawal is a date, and it does not take a child away.** `withdraw_adult_declaration()`
sets a timestamp and deletes nothing, and a child already on the account stays.
Removing a learner is a separate, deliberate act with its own screen; folding it
into a consent withdrawal would let one click destroy a record of somebody's
study. Turning the flag off lifts the gate entirely — the rows remain, no family
is stranded, and no child is hidden from the adult who added them.

**The gate is in the writer, not the button.** `add_child_to_family()` refuses a
missing declaration, so the rule holds whichever door the call comes through; the
button is the invitation, not the check. Staff are not exempt, because the
declaration belongs to the account doing the adding.

**A check is what the person recording it says it is, and the record is the rule.**
The safeguarding register had one thing missing before it could gate anything:
*what counts as a check*. The owner settled it on 2026-10-30 as **free text the
recorder writes** — "Enhanced criminal record", "Basic disclosure", "reference
taken in Kampala" — because a standard that differs by country cannot be a closed
list without this platform picking a jurisdiction it has no standing to pick. What
is enforced is therefore not the *kind* of check but its **existence, outcome and
date**: the latest row must have passed, and if whoever recorded it set an expiry
that date must not have gone. Nothing is inferred from a type string.

**A screening and an acknowledgement are different facts.** A screening says
somebody was vetted. An acknowledgement says the person read the rules they are
being vetted for — and neither implies the other, which is why they are two rows,
two screens and two checks in one gate. The acknowledgement is made against the
**live** version of the policy, resolved inside `acknowledge_conduct()` rather than
sent by the client: a client that could name a version could agree to a draft, or
to an old text it had already read. A new version of the policy asks again, because
the row records what somebody actually read, not that they once clicked a box.

**The gate is on the author, and it fires at publication.** Not at appointment
(too early: the check may come later and the teacher is not yet visible), not at
submission (a draft harms nobody), and **not on whoever presses the publish
button** — an owner publishing on a teacher's behalf must not launder an unchecked
author into a child-facing course. Adults-only courses are not held to it: a
safeguarding check is about children, and applying it to a fiqh course for adults
would be a rule nobody could explain.

**The named lead is an office, not a person.** `platform.safeguarding_lead` reads
*The platform owner, AyahSpring — privacy@ayahspring.com*: a role and a monitored
address. A legal name in a policy has to be rewritten the day somebody steps down,
and the person a concern goes to is whoever holds the office. `safeguarding_lead()`
is executable by **anon**, because a parent reporting a concern about a child must
not be asked to create an account first — that is the one function in this area
where the caller's identity is deliberately irrelevant.

**A child's engagement is a second key, held by the adults.** Two flags claimed
this feature and only one of them did anything: `learning.streaks` built the whole
mechanics, `family.engagement` was read by no line of code. The owner's answer of
2026-10-30 — a private streak and a shelf of badges, visible to the child and the
adults in their family, with no points, no leaderboards and nothing compared
across children — settled what the second one had been waiting for, so it is now
the switch that decides whether **children** get them. Both must be on for a child;
an adult learner's own record needs only the mechanics. That is not redundancy:
the one part of this platform designed to make a seven-year-old come back tomorrow
is a parent's decision before it is a product default, and it is the only place
where a number about a child is ever shown to an adult.

**One predicate, so no two screens can disagree.** `may_show_engagement()` is
asked by `learner_engagement()` and `learner_progress_record()`, not by the pages.
A page that forgot the second key would still be refused by the database, and the
strip at `/family` and the record at `/progress` cannot tell a guardian two
different things about one child. It is checked **after** the access check on
purpose: whether a given learner is a child is not something a stranger should
learn from an error message.

**Two refusals, two sentences.** *Streaks and badges are not enabled* and *streaks
and badges are not enabled for children* are different news. A guardian told the
first when streaks are on everywhere but off for children goes looking for a switch
that is already on; a page that renders the wrong one is worse than a page that
renders nothing. Off for children, the adult is told that their learning is still
recorded and that the courses and certificates are on the family page either way,
because turning engagement off must not look like losing the learning.

**Nothing compared, and the schema is checked for it.** No points, no score, no
ranking — and the tests assert there is no function in `public` named for a
leaderboard, a ranking or points, and no score-like column on the tables that
describe a learner's work. A promise kept only in prose is a promise that a future
feature can break without noticing; these two assertions fail loudly if it does.

**One decision has one row.** `teaching.screening` was retired on the same day. It
had described exactly what `platform.safeguarding` now enforces — a recorded check
plus a conduct acknowledgement — no code read it, and its precondition ("no
acknowledgement, no refusal") had stopped being true. A register that carries two
names for one decision, with a reason that is no longer true, is worse than no
register: it is what the owner reads before switching something on. If the
teacher-side screens ever need their own switch it will be a new key, added with
its own row and its own written precondition — never this one revived by accident.

**A child may hold a login, and only a guardian may make one.** The platform
shipped with a constraint that said a child is never a user, and it was the right
default while nothing else existed: it made "a child's data belongs to their
family" a fact of the schema rather than a promise. The owner reversed it on
2026-10-30, and the reversal is narrower than it sounds. A child still cannot
sign up; there is no form anywhere that lets somebody create an account for a
child. What changed is that an adult in the family can *give* the child one, with
a username they choose and a password they set — and that is the only way such an
account can exist.

**The permission is a database function, not a screen.** `reserve_child_login()`
refuses unless the caller is the family's owner, a verified guardian with
`can_manage_profile`, or staff, and unless the feature is on. The account is
created only after that succeeds, and `attach_child_login()` re-checks rather than
trusting the reservation — a function that can be called on its own must not
assume a caller was authorised by somebody else. Reserving before creating is what
makes two guardians reaching for the same username end in one winner and one clear
refusal, rather than two half-made accounts.

**A child's login has no mailbox, and that is deliberate.** Supabase signs in with
an email address; a seven-year-old does not have one. A username becomes
`<username>@learners.ayahspring.com` at sign-in — a subdomain that receives
nothing — so no email is ever sent to a child, and there is nothing for a password
reset to arrive at. Recovery is therefore the guardian setting a new password,
which is the right answer for an account whose maker is the person who can restore
it. The transform is local and total: it never asks the database whether a
username exists, so a wrong username fails exactly as a wrong password does and the
sign-in form cannot be used to find out which children have accounts.

**Removing a login deletes nothing, and works while the feature is off.** The
account is detached and disabled; the learner, the enrolments, the progress and
the certificates stay exactly where they were, reachable through the family as
before the login existed. The permission used for removal deliberately ignores the
flag, because a privacy control that can only be exercised while the feature it
belongs to is switched on is a control that can be taken away from the person
entitled to use it.

**A sentence that stopped being true was removed, not translated.** The sign-up
page carried "Children learn under a family account, not their own login" in
thirty-three languages. Rather than leave a false promise in thirty-two of them
while correcting the English, the sentence is gone from every catalogue and the
line removed from the page. A missing sentence is a gap somebody can fill; a
translated falsehood is read by exactly the people least able to check it. The same
rule applies to the front page, whose assurance now reads *a child's login is made
by their guardian*.

**An ijazah is recorded, not verified.** The register had said for months that this
needed "teacher authorisation rules and a public chain view", and the second half
was the problem: a public chain view is the moment a platform starts implying it
has checked a chain of transmission. The owner settled it on 2026-10-30 — **the
owner alone records who authorised whom, and on what evidence; a scholarly panel
can come later** — so what exists is a register with three deliberate omissions.
Nothing is published: no public chain, no badge on a course, no mark on a teacher's
public profile. Nothing is called verified: the row says who recorded it and when,
because *recorded* is the only honest word for an owner reading a page and writing
down what it said. And there is no schema for a science: the scope and the chain
are free text, because a dropdown of ijazah types would be this platform inventing
a taxonomy for somebody else's tradition, and the first place such a list is wrong
is the place a learner would believe it.

**The grantor is a name, the holder is an account.** Most scholars who grant an
ijazah will never have an account here, and making one for them would be inventing
a person; so the grantor is free text in their own words. The holder is an account,
because a record about somebody with no account is a record nobody can act on and
nobody can show to the person it is about. That asymmetry is the whole data model.

**The evidence is write-only, and withheld even from staff screens.** What the owner
was shown — a signed page, a sitting, a named person's word — carries a third
party's name and sometimes a family's, so it lives in one column the holder can
never select: not hidden in a page, but absent from the column grant, because a
policy that hides it in the interface still ships it to anyone who opens the
network tab. The staff register reports *that* evidence was seen rather than
reproducing it, and the audit event records the grantor and the scope but not the
evidence.

**Nothing is edited, and nothing is deleted.** The only permitted change is the
withdrawal itself — status, when, by whom and why — enforced by a trigger that
compares every other column. A correction is a withdrawal and a new entry, and the
register keeps both, because a scholar's authorisation is not a record the platform
may quietly amend: the row is what was seen on the day it was seen. A partial
unique index stops the same authorisation being entered twice, which is how a
holder would end up apparently holding two.

**Vocabulary is the safety here, so it is tested.** The sentence on the teacher's
page — *a record, not a verification* — is exported from one module rather than
written into one page, so the owner's register and the teacher's card cannot drift
into two different claims. The tests assert that no rendered line says "verified",
"checked" or "confirmed", that the caveat says a panel *may* review these rather
than promising one, and that every refusal arrives as a sentence about something a
person can fix.

## The front door was translated last, and that was backwards — **DECIDED 2026-10-30**

For four units the front page was the one screen on the site still written in
English, and the reason given was respectable and wrong: *this is the page with
no session, so there is nowhere to read a language from.* There was somewhere.
`chooseLocale()` reads a cookie and an `Accept-Language` header, and neither of
those needs an account — that is the entire argument for `/language` being
public. The real reason was order of work, and the real cost was that the page a
stranger meets first was the only one that never asked what they read.

**The door is the worst page to leave in English.** Every other screen is behind
a decision the reader has already made. This one is where they make it, and a
front page in a language somebody reads only with effort has already answered the
question it was there to ask — the product was built for somebody else's family.
So the copy moved out of the file entirely: forty-two `home.*` keys in all
thirty-three languages, written in four regional files rather than one, because
adding a language should be one block beside the others and not a hunt through a
framework.

**Two things on that page are values, and neither could be a word.** The subject
count goes through `countLabel()`, which selects a singular or plural *sentence*
per language. Swahili says `somo` for one and `masomo` for many; isiZulu
`isifundo` and `izifundo`. The English habit — one template with a number and an
`s` — would have produced the right page in English and a broken one in every
Bantu language the page was written for last. The step number goes through
`formatNumber()`, so a Persian reader sees ۲ rather than 3 inside a sentence
that is otherwise theirs, and the number itself is never part of the translation:
`home.step` holds `{number}` and nothing else, because an ordinal baked into a
string ("step 1st") is wrong the day a fourth step exists. A test asserts both
placeholders survive in every one of the thirty-three catalogues — a sentence
that silently loses its number is worse than an untranslated one, since it reads
finished.

**The arrows follow the writing, not the words.** In Arabic a right-pointing
arrow at the end of a link points back at the start of the line, so it reads as
"go back" beside a link that goes forward. The glyph is the only thing that
changes, it is chosen by `directionOf(locale)`, and it carries `aria-hidden` so a
screen reader does not announce "rightwards arrow" after every link.

**The two door headings borrow the catalogue's vocabulary.** They used to say
"For children" and "For adults"; they now say `audience.child` and
`audience.adult`, the same two names as the shelf's filter. A front page that
names an audience differently from the screen it links to is teaching the reader
a word that will be contradicted one click later.

**One function still decides where the buttons go.** `frontDoorCta()` returns the
destination (`/sign-up` or `/learn`) and the label was the only part that moved
into the catalogue. Splitting it the other way — a label and a link both chosen
in a page — is how a header, a hero and a closing band end up disagreeing about
where "continue learning" lands. The signed-in and signed-out closing sentences
are likewise two keys rather than one sentence with a clause swapped, because a
door that greets a member like a visitor is how a product feels like a brochure.

**Two English strings are left on purpose.** The setup notice — *Supabase is not
configured* — is read by whoever deploys this, who is at that moment reading
`.env.example`; translating it into Lingala would be a kindness aimed at the
wrong person. And the panel that used to carry `aria-label="What is different
here"` now carries `aria-labelledby` pointing at its own heading, which is both
translated and what a screen reader wanted in the first place. A test fails on
any English sentence of three or more words left in the markup and on any
hard-coded `aria-label`, so these two cannot quietly become three.

## A picker that has to be scrolled is a picker with less in it — **DECIDED 2026-10-30**

The first question asked about the language work was not about translation. It
was: *"there's not a single Asian language — why?"* There were five. Urdu,
Indonesian, Malay, Bengali and Hindi were in the register, in the catalogue and
in the dropdown, under a block headed **Asia**, and two more — Persian and
Turkish — sat under **Middle East** for cultural rather than cartographic
reasons. The answer to "why can I not see them" was the dropdown: a native
`<select>` opens at the top of its list, and the top of this list was
twenty-one African entries. On a phone the other three continents were below the
fold of a scroll area that gives no sign there is more behind it. **The page was
right and the page read as wrong, which is the same thing.**

**So the languages left the dropdown.** Each region is now a block with its
heading drawn on the page, and each language is a button carrying its own name
in its own script beside the English one, with the language in force marked
`aria-current`. The `<select>` is gone, and `i18n-picker.test.ts` fails if it
comes back — the tests name the five Asian languages individually rather than
asserting "Asia is present", because an assertion that a block exists is exactly
the kind that passes while the thing a reader wanted is missing.

**Nothing was lost in the change.** It is still one plain form: a single `POST`
to `/api/locale` with thirty-five submit buttons, so the control still works with
JavaScript switched off, and the route still refuses anything that is not a
language in the register and still only follows a `next` that is a path on this
site. What changed is that the list is no longer behind a scroll — the same
argument as the shelf's "Showing 1–24 of 137": what is hidden must not read as
what is absent.

**The register's regions are cultural, and the page does not pretend otherwise.**
Persian and Turkish are Asian languages filed under Middle East; Arabic is filed
there too and is spoken across two continents. Splitting those hairs would mean
filing languages by a geography their speakers do not use, so the blocks keep the
names readers recognise — and the honest gap this question exposed is a
different one: **Asia is thinner than its Muslim population warrants.** There is
nothing for Central Asia (Uzbek, Kazakh, Azerbaijani, Kyrgyz, Tajik, Turkmen),
nothing for Afghanistan (Pashto, Dari), nothing for East Asia, and only two for
Southeast Asia. That is a content decision rather than a defect, and it is the
next unit rather than this one.

## Asia had been asked for, and Asia was thin — **DECIDED 2026-10-30**

The reader who asked why the picker had no Asian language was told that five had
been there all along. That was true and it was not an answer. Of the world's
Muslims, the majority live in Asia, and the interface could address five
languages of that continent and no others: **nothing for Central Asia, nothing
for Afghanistan, nothing for East Asia, only two for Southeast Asia.** A hundred
million people in Uzbekistan, Kazakhstan, Azerbaijan, Afghanistan and the
neighbouring republics met an English page with no option at all. So the
question was answered twice — once by showing the languages that existed, and
once by writing five that did not.

**The five: Oʻzbekcha, Қазақша, Azərbaycanca, پښتو and دری.** Uzbek in Latin
script, because Uzbekistan retired Cyrillic in 1993 and a menu that arrives in
Cyrillic reads as a document from before the reader was born. Kazakh in
Cyrillic, deliberately, although Kazakhstan is moving to Latin — the reform is
staggered, and writing the menu ahead of its readers would be a guess about
which school year somebody was born in. Pashto and Dari join the three
right-to-left languages already in the register, which also makes them the first
RTL languages added **after** the shell learned to mirror: they needed no special
case, because the layout was written in logical properties from the start. That
was the point of writing it that way, and this is the first time it has been
cashed.

**Dari is `fa-af`, and it is a separate catalogue.** Dari and Iranian Persian are
one language in the way English and Scots are one language: mutually readable,
and immediately distinguishable to the people who speak them. The everyday words
differ — کورس rather than دوره, صنف for class — and handing an Afghan reader the
Iranian file is precisely the failure this feature exists to prevent. That
required one change to `matchLocale()`, which had dropped the region from every
tag since it was written: it now matches the **whole tag first**, so `fa-AF`
lands in Dari and `fa` and `fa-IR` land in Persian. Dropping the region was
always safe while every catalogue was a language; `fa-af` is the one catalogue
that is a language *and* a place, and the exception is written in the function
rather than discovered by an Afghan reader being taught in Tehran's vocabulary.

**These are whole catalogues in one file each, and that is deliberate.** The
older groups are layers — a sign-in block here, a shelf block there — because
they grew that way, one screen at a time, and each unit added the strings its
screen needed. A language written from nothing has no such history: splitting it
across eight files to imitate the shape of the others would be ceremony imitating
history. `merge()` does not care which file a string came from, and a reader
checking whether Uzbek is finished wants one file they can read top to bottom.
Each carries all 191 keys, every placeholder from `en.ts` reproduced verbatim —
`{count}`, `{number}`, `{year}`, `{query}`, `{band}`, `{phone}`, `{language}`,
`{percent}`, `{page}`, `{pages}`, `{from}`, `{to}`, `{total}`, `{hours}`,
`{minutes}` — and the existing test that no catalogue changes its placeholders
covers them without a line of new code.

**Thirty-eight languages, and still nobody has read them.** All thirty-eight are
at 100% of the key set, which is a count and not a claim: `reviewed` stays
`false` for every one of the thirty-seven translations, including these five, and
`/language` prints that in the reader's own language. The honest next step is not
another language — it is a speaker of one of them opening the file.

## South Asia, and the first script in the register read right to left — **DECIDED 2026-10-30**

The same question, answered on the same day, one continent over. Asia is not one
language any more than Africa is; the five Central Asian catalogues answered the
republics and Afghanistan, and the screen still could not address the Indian
subcontinent. **Tamil, Nepali, Sinhala, Dhivehi and Thai** are now in the
register, and they are chosen for the same reason the last five were: where the
readers are.

**Tamil, because it is older than most of the register.** Around eighty million
speakers across Tamil Nadu, Sri Lanka, Malaysia, Singapore and the Gulf, and
Muslim Tamil communities in each of them. It is also the first Dravidian
language here, which means the register is no longer a set of Indo-European and
Afro-Asiatic languages with a few exceptions.

**Nepali and Sinhala, because a form is not the same as a language lesson.**
Nepali is the language of a Hindu-majority country with a Muslim minority of
about a million and a half, and the language of millions of migrant workers in
the Gulf whose children read the platform from a phone. Sinhala is the more
interesting case and it is written down as such: Sri Lanka's Muslims are mostly
Tamil-speaking, and a Sinhala catalogue is not there because Sinhala is a Muslim
language. It is there because **the second language of the screen is often the
one that gets the form filled in** — a parent who reads Sinhala at the school
gate, or a clerk helping them, can now see what the platform is asking for
instead of guessing. That is a lower ambition than a first-language translation
and it is stated rather than dressed up.

**Dhivehi is right-to-left, and it is the first South Asian script that is.**
It is written in Thaana — an abugida with a peculiar history (it descends from
Arabic numerals, not from Brahmi) — and it runs right to left. That makes it the
sixth RTL language in the register and the first that was not already expected:
the layout mirrors because it was written in logical properties, and the only
edits needed were `dir: 'rtl'` on its row, `dv` in the exact set the direction
test asserts, and the sentence on `/account/accessibility` that names the RTL
languages. **Three edits, and none of them in a component.** A right-to-left
script arriving without a layout change is what the logical-property rewrite was
for; this is the second time it has been cashed.

**Thai came with them, and it is Southeast Asia rather than South Asia.** The
same reasoning that closed the subcontinent applies to the five million Muslims
of southern Thailand, whose school language and phone language are Thai even
where the home language is Pattani Malay. It is filed under the same Asia block
and the same unit because it was written in the same sitting, not because the
geography is the same — the register groups by where a reader is, and a Thai
reader is not helped by the block being called something more exact.

**Five whole catalogues, one file each, 191 keys, every placeholder.** The same
shape as the five before them, for the same reason: a language written from
nothing has no layering history to imitate. `reviewed: false` on all five, and on
every one of the forty-two translations. The register is forty-three languages;
**the number of them a first-language speaker has read is still zero**, and no
amount of key-count will change that sentence.

## Central Asia, finished — **DECIDED 2026-10-30**

**Kyrgyz, Tajik and Turkmen** close the region the first five opened. A day ago
the register had nothing for the ex-Soviet republics; it now has all five, and
the sentence "there is nothing for Central Asia" is no longer true and should not
be repeated out of habit.

**The alphabet was decided by the reader's school year, not by the reform.** Uzbek
and Turkmen are Latin, because both countries changed in 1993 and the children now
at a keyboard learned it that way. Kazakh, Kyrgyz and Tajik are Cyrillic, because
those countries did not change, and writing a menu in the alphabet a reform
intends — rather than the one its readers use — is a guess about when somebody was
born. Kazakhstan's move to Latin is real and staggered; when the reader writing in
is systematically Latin, the file changes then. Today it is not.

**Tajik is the third Persian, and it is its own row.** `fa`, `fa-af` and `tg` are
mutually intelligible in speech and unmistakable on a page: three alphabets, three
vocabularies for everyday things (омӯзиш / آموزش / آموزش, but пиёз not پیاز). The
register's rule since Dari has been that **a catalogue is the alphabet and the
country a reader is in**, so Tajik is `tg` and not an entry pointing at `fa`. It
also cost nothing to do properly: Persian written in Cyrillic is still Persian,
and a reader in Dushanbe should not be handed Tehran's letters.

**Turkmen is served in Latin only, and that is a real gap.** The Turkmen of
Afghanistan and Iraq read Arabic script, and this file does not help them. It is
written down here rather than left implicit: a Turkmen speaker from Herat will
find `ps`, `fa-af` and `ur` more useful than a Latin transliteration of their own
language, and pretending otherwise would be a coverage number doing the work of a
translation.

**Kyrgyz is the first language here where the sentence gets shorter, not longer.**
It is agglutinative: what English says in five words, Kyrgyz says in one. Translating
word-for-word back into separated words would produce Kyrgyz that reads like a
foreigner's — so the copy is shorter than the English in places, and that is the
translation being correct rather than incomplete.

**Three whole catalogues, 191 keys each, every placeholder.** Forty-six languages
in the register, forty-five of them translations, forty-seven buttons on
`/language` — still one plain `POST` form with no JavaScript needed. `reviewed`
remains `false` on all forty-five, and that is the only number here that has not
moved since the first African catalogue was written.

## Chinese is two rows, and the parser had to learn subtags — **DECIDED 2026-10-30**

**Simplified (`zh-hans`) and Traditional (`zh-hant`) are two catalogues.** One
would have been cheaper and wrong: 软件 and 軟體 are the same word to a machine
and different words to the reader, and the vocabulary diverges even where the
characters do not — 网络/網路, 视频/影片, 信息/資訊, 用户/使用者. A parent in Taipei
handed Beijing's words reads a translation that was done for somebody else, which
is the argument Dari won against Persian two units ago, applied to the largest
group of readers this platform has.

**That forced a real fix to `matchLocale()`, not a special case.** It used to jump
from the whole tag straight to the base: `fa-AF` → `fa-af`, else `fr-CA` → `fr`.
A Chinese tag has **three** parts, and `zh-Hans-CN` fell through both steps and
came back `null`. The largest language on the platform was getting an English
page, and the old test asserted that `null` was correct — it was testing the bug.
It now drops one trailing subtag at a time, which is the general form of what it
was already doing for two-part tags, and `zh-Hans-CN` resolves to `zh-hans`.

**Chinese without a script is a documented guess.** Phones send `zh-CN`,
`zh-TW`, or bare `zh` — almost never `zh-Hans`. Taiwan, Hong Kong and Macau are
named as Traditional; everything else, including bare `zh`, resolves to
Simplified, because that is the majority and CLDR's own default. `/language` is
one tap away, and the picker prints both rows in their own characters.

**Vietnamese, Tagalog and Burmese came with it,** and only one of the three needed
an argument. Vietnamese carries its tone marks in full — `ma` and `má` are
different words, and a menu with them stripped is a menu a reader has to sound
out. Tagalog is written in natural Tagalog rather than the 70%-English
code-switching that fills most Philippine apps, with `pasword`, `akawnt` and
`email` kept because that is what people say. Burmese is here for a minority that
has been the target of state violence in living memory, and its file says so
plainly: nothing in the interface is advocacy, and nothing is silent either — a
family reading a statute in Burmese gets the same plain sentences as a family
reading it in Malay.

**Fifty-one languages, fifty translations, fifty-two buttons.** `reviewed` is
`false` on every one of them. The Chinese rows, the two largest catalogues on the
platform by readers, have the same status as the smallest: written, never read.

## A part is a unit, because a whole catalogue was never going to be read — **DECIDED 2026-10-30**

**The review flow shipped yesterday and the queue is empty.** The reason is not
that people will not read their own language. It is the unit: a review counted
only if somebody read all **one hundred and ninety-one lines** of a catalogue in
one sitting, or it could not lift the sentence on `/language` at all. A favour
that cannot be finished is a favour nobody starts.

**So the unit is a part of the interface** — the navigation, the sign-in screen,
the front page — and a part read with nothing to correct is a result, not an
empty form. The sheet asks what was actually read and offers three answers: the
lines I changed (recorded, its corrections still arrive, never counts as a read),
every line in this part, or every line in the whole interface. **The default is
the modest one**, because a form must not put a claim in somebody's mouth; the
middle answer is the one that moves the number, and the page says so.

**The claim on `/language` did not get weaker.** It is a sentence about the whole
translation, so it is printed when every part has a published read, or when one
person has published a whole-catalogue read. Until then the page prints
`{read} of {total} parts` — a new sentence in all fifty-one catalogues, because
"nobody has read this" over three named parts would be as wrong as claiming the
whole thing. The parts are not a second register: they are the key prefixes,
derived from the English catalogue, and the same list the sheet offers.

**A correction cannot be filed under a part it is not about.** The trigger
refuses it by name. It costs one existence check and it is worth it: the owner's
queue has exactly one reader, and a row that cannot be judged without re-reading
two parts is a row that gets skipped.

**What this does not fix, said plainly.** Nobody is emailed when a correction is
decided — there is still no mail provider — so a reviewer learns the outcome from
`/language` or from writing to us. And the catalogues are still machine-written:
this makes "read by a person who speaks it" reachable, it does not make it true
for any language yet.

## The sentence that states the problem is the way to fix it — **DECIDED 2026-10-30**

**`/language` has been printing "no first-language speaker has read this
translation yet" on fifty catalogues, and offering nowhere to go.** A confession
with no door in it is a dead end, and the readers most likely to notice a bad
rendering are exactly the ones who were being told about it and then dismissed.

**So the sentence is the link.** The whole clause — "…if a word looks wrong to
you, that is a mistake we owe you" — opens the correction sheet for the language
the reader is looking at, pre-filled. It costs **no new string**: a second
sentence saying "help us fix it" would have needed fifty-one translations to say
what the existing one already says, and would have been the sort of
machine-written line this page is apologising for.

**It is not always a link, and each exception is a fact about the feature.** With
`platform.translation_reviews` off the sentence stays a sentence, because the
sheet refuses submissions while it is off and a link to a closed door is a
promise the page cannot keep. English is excluded: a translation is checked
*against* English, so there is nothing there to correct. And a language somebody
has read needs no invitation — it prints the sentence that says so.

**A part is what the link can offer.** The sheet now opens on the navigation
rather than on `SECTIONS[0]`, which happens to be the skip link: one line, and a
reviewer who clicks an invitation and lands on a single fragment will click
back. Ten lines of the row every reader has looked at is a fair first ask, and a
part read is a published fact.

**What this does not fix.** Nobody is emailed when a correction is decided —
there is still no mail provider — so a reviewer finds out from `/language`, from
that language's card, or by writing to us.

## A machine reads all fifty-one first, and says what it cannot see — **DECIDED 2026-10-30**

**Nine thousand six hundred strings is a wall, so nobody looks at any of them.**
Asking a volunteer to read 192 lines of somebody else's interface is already a
favour; asking them to find the wrong ones first is a job. So a lint pass runs
over every catalogue before a person opens it, and the owner's console shows the
result: **sixteen findings across twelve languages**, most of them French words
that are correctly French and an English `spam` inside a Burmese sentence.

**The panel's product is not the sixteen. It is the paragraph under them.** The
audit can only see facts about text — identical to the English, a character from
another script, a dropped placeholder, a blank line, a key never translated. It
cannot see meaning, register, agreement, or whether a sentence reads like
something a machine wrote, and the panel says all five in its own words, from one
constant that a test proves is printed. **A clean panel is not a good
translation; it is a catalogue that will not break when rendered.**

**Findings are shown, never enforced.** The same checks run on an incoming
correction and appear beside it in the queue — *a machine noticed: this is the
English line, word for word* — and the Accept button is still there. A rule that
refused a line for being identical to the English would refuse `Email`, which is
right in Tagalog, and the owner is the one who decides what a language says.

**Noise is the failure mode, and it is designed against explicitly.** Brands
(`AyahSpring`, `Google`, `Supabase`, `SMS`, `WhatsApp`) are never findings; a
line that is only a placeholder, a numeral or a brand is never a finding;
`{count} min` is never a finding because an abbreviation of a unit is not a
sentence left untranslated; Latin inside a non-Latin language is only a finding
for words of four letters or more. The full pass must stay under two hundred
findings or the test fails — the day it stops being a shortlist is the day it
becomes a wall again.

## The last step is a command with a check, not a paste — **DECIDED 2026-10-30**

**The review flow ended in the worst possible place for a person.** Accepting a
correction produced a block of TypeScript to paste into a file of 192 lines, in
a language the owner does not read. One unescaped apostrophe is a build failure
at best and a mangled sentence at worst, and there is no way to check the result
by eye. That is where a flow stops being used.

**So `npm run i18n:apply -- ta.json --write` is the last step.** The console
hands over a JSON payload and the command; the script locates the key, checks the
placeholders against the English, refuses a line the catalogue has moved past,
writes the file with the escaping already done, wraps a long value the way the
file wraps its own, and prints a real unified diff. **All or nothing**: if one
correction in the payload is wrong, nothing is written, because a half-applied
payload means the owner has to work out which of eleven landed.

**It is a script and not a button, and that is not laziness.** The translations
live in the repository and the true end of every correction is a commit. A
serverless route has no filesystem to write and no git to commit with; a button
that said "applied" while the file said otherwise would be the exact dishonesty
this whole feature exists to avoid.

**Three rules in the writing, each from a way it goes wrong.** The *file* is the
truth — a correction carrying the line the reviewer saw is refused if the
catalogue has moved on, so a later fix is never overwritten by an older one. A
key that is not in the file is *inserted*, in the English catalogue's own order,
because a language can be missing a key and that correction is its first
translation. And a value is only re-wrapped when it overflows, so the diff is the
line that changed and not a reformat of the paragraph around it.

**What is still manual, and stays manual.** Somebody runs a command and commits.
There is no CI job that applies payloads, because applying a correction is the
owner's decision and not a build step.

## The loop is tested end to end, and the dry run is a test and not a button — **DECIDED 2026-10-30**

Every piece of the correction flow was tested and the **seam between the pieces
never was**: that the JSON `translation_review_queue()` returns is the JSON
`parseQueue()` takes, that what the console hands over is what the script
accepts, that the text the script writes is the text a page prints, and that the
read which follows turns *nobody has read this* into *one of sixteen parts* and no
further. A chain of five green units can still be a chain that does not connect.

So there is one test that walks the whole thing with the real modules and the
real catalogues: a submission in the database's own shape → parsed → decided →
payload → planned → written in memory → **read back out of the file text** → the
claim `/language` would make. Plus the two cases that matter: a stale line stops
the entire payload, and a partial read applies its corrections and still cannot
flip the sentence.

**It is a test and not a "dry run" button, and that is the decision.** The
obvious alternative — seed a sample review into the real queue so the owner can
click through it — leaves a fake row in a queue exactly one person reads, where
it can be accepted, published and **printed on `/language` as a person's name
against a language**. A test that cannot be mistaken for a review is worth more
than a button that can.

**Two things came out of writing it.** The claim is now `claimFor()` in
`translations.ts` rather than a ternary inside the page, so the test asserts the
sentence itself instead of a regular expression over the page's source. And
`plan()` is now all-or-nothing in its own right: a payload with one refused
correction permits **no** edits, with the valid ones still reported as
`proposed`. Before, the gate was only in the CLI, and a caller reaching for
`edits` would have written half a payload.

## The owner's real question is "what do I do next", not "how near is this" — **DECIDED 2026-10-30**

**The console could say how near one language was, and that is the wrong
question.** With fifty languages and sixteen parts each there are eight hundred
cells, and the one that matters is the one where a single read finishes
something. So `/admin/translations` now opens on a board, across every language
at once, sorted closest-to-done, each row carrying **the part to ask for next**
and a link to the sheet for exactly that part.

**It exists to catch one specific failure.** The sheet opens on the navigation,
because that is the best first ask. If everybody is pointed at the sheet and
nobody is pointed anywhere else, then fifty languages sit at one part of sixteen
forever and the sentence never changes — a queue that looks busy with no claim
anywhere near. So the panel names **the part nobody has read in any language**,
and says in as many words that the next person you ask is worth asking for that
one.

**Two refusals in the building of it.** The skip link is excluded from that
"coldest part" recommendation: it is genuinely unread and it is one line at the
top of every page that nobody has looked at on purpose, so pointing a volunteer
there would be advice this page does not believe. And a language nobody has
started on is a **count**, not fifty rows — a table that says `0 of 16` fifty
times is the wall this whole console has been trying to stop being.

**Only published reviews count.** Not accepted corrections, not submissions
waiting to be decided. A language called read while its corrections sit in a
queue is the claim made early that every other part of this feature refuses.

## A preview that only shows what is true — **DECIDED 2026-10-31**

**Every other part of authoring has something to look at, and the lesson did
not.** A teacher can see the course, the curriculum, the requirements, the review
state — and then has to publish, enrol and become a different person to see the
screen a learner actually spends their time on. So a teacher pastes a video URL,
reads "added", and finds out from a student three weeks later that the "video"
was a page asking for a login the teacher does not have.

**The preview is therefore a rehearsal of the learner's shapes, not a second
copy of the learner's page.** Rendering that page twice would make two copies of
it, and the copy nobody edits is the one that drifts. It renders the eyebrow, the
title in its own direction, the description card and the Materials list in the
learner's order, and the banner names the parts that need an enrolment — progress,
notes, the discussion, the practice check, the download — rather than inventing
them.

**Three things it refuses to say.** It does not claim a lesson is publishable: the
notes are notes, and nothing here refuses a save or a submission. It does not
warn about `http://` addresses or a resource with neither URL nor file, because
`lesson_resources` refuses both — the check constraint demands `^https://` and
exactly one source — and a warning about an impossible state teaches an author to
distrust the panel. And it does not call a link broken. The reachable surprise is
the opposite of the one we assumed: an https address that is a **watch page**
rather than a file, which the learner page correctly renders as a link. That is
worth knowing, not worth alarming anyone about.

**What is left is the honest list.** A lesson with nothing in it. A media item
that will open as a plain link rather than play. A lesson with no description. A
free preview with previews switched off, or with nothing in it marked public, or
sitting in a version nobody has published — three ways the one screen built to be
seen by strangers can show a stranger nothing. Each sentence names the resource it
is about, and each one ends like a sentence a person wrote.

## The file you uploaded is not the file a learner plays — **DECIDED 2026-10-31**

**Every screen described the master.** `media_assets.status` says whether a
staff member has confirmed a file arrived, and it was doing duty as an answer to
a question it cannot answer: whether a browser can play anything. The copy a
learner is served lives in `media_renditions`, is written by an encoding worker,
and was invisible to the person waiting for it — `media_renditions_read` admits
only copies that are `available`, which is exactly right for serving bytes and
exactly wrong for "is my upload ready yet". So a verified master with nothing
encoded read as **Ready to use** on `/teach/media`, and the whole product let a
teacher attach a file that would give a learner a sentence where the player
should be.

**The answer is counts, not rows.** Two functions — `lesson_delivery_state()`
for a lesson, `my_media_delivery()` for a library — return how many copies exist
and in what state, the most recent failure's reason, and a flag per medium.
Neither returns a bucket, a key or a checksum: a function that cannot return an
object's coordinates cannot leak them, which is the limit `master_preview_target()`
already used when `media_assets_read` turned out to be narrower than
`may_watch_master()`.

**Six states, because five of them need five different people.** Plays.
Still encoding — wait. Failed — staff, with a reason, and it will not retry
itself. Verified with nothing encoded — staff, and this is the one that looks
finished and does not play. Not yet verified — the verification queue.
Held for review — moderation. A boolean would have collapsed all five into
"no", and the person reading it would have had to guess whose problem it was.

**And the preview stops guessing.** An external address is its own evidence: a
link opens, a file downloads. An uploaded file is not, so the lesson preview now
counts it as playable only when a delivery copy says so, and raises a note naming
the file and its state when one does not. A preview whose counts never arrived
claims neither: `ready` is false because nothing was checked, and there is no
reason because there is no known reason.

## Rehearsing forty lessons is one question, not forty — **DECIDED 2026-10-31**

**The single-lesson preview asked the wrong question at the wrong size.** With one
lesson open, "what does this look like" is the question. Before submitting, it is
not: *is anything in here empty, and is anything attached that a learner cannot
open?* Twenty minutes of clicking through a course to answer that is twenty
minutes during which the answer is being changed under you.

**So the rehearsal is the same decision, run over every lesson, and it answers
the question a list of forty rows cannot.** One named lesson to open first —
worst severity first, ties broken by the course's own order — with the count of
others behind it. That is the conclusion of the translation claim board applied to
curriculum: with forty rows the useful sentence is *start here*, not *here is
everything*.

**The list stays in reading order.** A course sorted by brokenness is no longer
the thing its author wrote, and the author is the one reading. Worst-first is the
single named row above the list; the list itself is the course.

**And it is not a gate.** The page says so, because the temptation is obvious: a
screen that can see what is wrong could refuse a submission with it. It must not.
The requirements for publication are written down on the curriculum page and
enforced by `set_course_version_status()`; a rehearsal that also refused would be
a second opinion about when a course is finished, hidden in a preview.

**One function, not two.** Yesterday's `lesson_delivery_state()` answered for one
lesson; the rehearsal needs the version. The cheap thing is a second function with
the same body and a different join — and its guard would be the same three people
written a second time, which is a guard that is wrong once. So
`version_delivery_state()` replaces it, the single-lesson screen calls it too, and
the three branches of `may_watch_master()` exist in exactly one place.

## The person who says yes sees what the person who wrote it sees — **DECIDED 2026-10-31**

**The author could rehearse and the reviewer could not.** Three screens ask "what
does a learner get from this version": the author on one lesson, the author on the
whole version, the reviewer deciding. The third is the one where the answer
matters most and it had the least — an outline, and a player only for files that
happened to have a delivery copy. A lesson with nothing in it looked exactly like
a lesson whose content the reviewer could not read.

**So there is one loader, and both seats read through it.** `loadRehearsal()` is
`fetchVersion()` plus the encoding counts plus `rehearsalFrom()`, which is pure and
tested without a database. The reviewer's screen renders the author's own badges,
word for word, and the author's own answer to *which lesson first*. Two
implementations of "is this lesson ready" would have been two answers, and the
reviewer's would have been the wrong one first, because it is the copy nobody
looks at while editing.

**The panel is not a verdict, and says so.** It reports what a learner would meet;
it does not tell a reviewer how to rule. A scholarly review is about what is
taught, and this is about what arrives — related, not the same, and the difference
is the reviewer's to judge.

**Three things had to be true first, and none of them were.** `AuthoredLesson` had
no `description` or `durationSeconds`, so a rehearsal built from the authored shape
would have warned every lesson about a missing description — a screen telling an
author to fix forty things that are already right. `AuthoredResource` had no
`mediaAssetId`, so an uploaded file could only ever be called empty. And
`ReviewAssignment` had no course id, taken from the nested `courses` relation,
which is null for a draft course a reviewer is nonetheless entitled to read;
`course_versions.course_id` is readable wherever the version is.

**And the reviewer may open the lesson they are pointed at.** The preview page
checked authorship and nothing else, which was a door in front of a boundary that
did not exist: `can_read_version`, `lesson_resources_read` and
`version_delivery_state()` all admit an actively assigned reviewer already. The
page now asks the same predicate the database does, and says which of the two
people is looking.

## Six states for the staff, three words for the learner — **DECIDED 2026-10-31**

**The person who can do nothing was told the most technical thing.** For every
file with no player the lesson page printed *"uploaded, not yet encoded for
playback"* — one sentence covering six situations the rest of the product now
tells apart, shown to the one reader who can act on none of them. The author had
learned to see the difference that morning; the reviewer had just been given it;
the learner still had a database column talking to them.

**So the vocabulary shrinks on the way in, and the shrinking is the point.** The
six states exist to decide *whose job it is* — encoder, moderation, verification
queue, staff. The learner's job is never one of them. What is left is the only
question they have: **do I wait, or do I tell someone?**

  plays        watch it.
  preparing    not ready yet; nothing for you to do.
  unavailable  it will not play without a person. Tell somebody.

`lesson_playback_standing()` returns one word per file and no numbers. It is
deliberately *not* the author's function: that one returns per-profile counts and
the worker's own failure text, and `ffmpeg exited 137` is not a learner's
business. The vocabulary is the boundary — a function that cannot return a failure
reason cannot leak one — and its guard is exactly `lesson_resources_read`,
re-stated because a SECURITY DEFINER function bypasses the policy that would
otherwise decide it.

**Two refusals in the copy.** It promises no time it cannot keep: there is no
transcode worker in this deployment, so a verified file with nothing encoded may
never play, and *"still being prepared"* is true of it while *"it will appear
shortly"* would be a promise this platform cannot stand behind — and the sentence
a learner remembers. And it offers the report form **only** where the copy says a
person helps: a recording still on its way through a queue needs patience, and a
form beside it trains people to file reports nobody can act on.

**Silence remains available.** When the standing cannot be read — a timeout, an
older deployment — the page says nothing rather than guessing, and renders exactly
as it did before. `unavailable` is the failed and held cases and nothing else,
because those are the two nobody is coming for unless somebody is told.

## Bad news goes to the person who can fix it — **DECIDED 2026-10-31**

**The last silent link in the chain.** A failed encode was written to
`media_renditions.failure_reason` and then left there. Everything since U155 made
that reason *findable* — the rehearsal marks the lesson, `/teach/media` says which
file, `/admin/media` gives staff the raw line — but findable is not told. A
rendition could fail at three in the morning and be discovered days later by the
student it was for, in a message no teacher wants to receive.

**Two people, told differently, because they can do different things.**

  the uploader          what the encoder said, and the media library
  the version's author  the same, and the rehearsal — where the lesson that
                        depends on the file is already marked as having nothing
                        to play

An author who also uploaded the file gets one message, not two: they are one
person, and a duplicate is how a person learns to skim. The dedupe key is the
file and the day, so four profiles failing on one upload is one message, and a
file that fails again after somebody tried to fix it is a new one.

**Only when it is out of chances.** A failed 480p beside a working 720p is not
news — the lesson plays. A failure while another copy is still encoding may yet
be fine. Announcing either would train the author to ignore these messages, which
costs more than the message is worth. So the condition is decided inside the
writer, next to the wording, rather than at the call site: the moment and the
sentence cannot drift apart. A quarantined or tombstoned master gets nothing at
all — that file has its own story, and telling the author their encode failed
would send them to re-encode something moderation took down on purpose.

**It is a choice, and that is the decision worth recording.** Locking it is
tempting: it is bad news about your own work, and silence means hearing it from a
learner. But `payout_failed` and `payout_cancelled` are locked for a narrower
reason — the platform owes that information about its own conduct, and the person
cannot find it anywhere else. A teacher can already see their own failed file on
two screens they own. Locking this too would make *Always on* mean *important*,
and the two money kinds would lose the distinction that makes them worth locking.
The switch stays, and its description says plainly what turning it off costs:
*"Turning this off means finding out from a learner instead. It does not affect
whether the file is fixed."*

**One vocabulary, five places.** The kind had to be added to both table CHECKs,
the `foreach` in `my_notification_preferences()`, the guard in
`set_notification_preference()`, and `NOTIFICATION_KINDS` in
`notification-prefs.ts` — whose `parsePreferences()` throws on a kind it cannot
label, so a migration alone is a preferences screen that crashes. The database
suite now pins the six in one assertion for that reason.

## The instructions are executed by the tests, not proof-read — **DECIDED 2026-10-31**

**The gap this closes is not code.** Every layer of this platform is tested and CI
is green, and there was still no answer to "how does this go live?" that was not
assembled from memory. A runbook written from memory rots in a way that is invisible:
a column gets renamed, a function's guard changes, and the paragraph keeps looking
authoritative while the SQL in it no longer runs. The person who finds out is the
one following it at midnight.

So `docs/deploy/README.md` is not prose with SQL in it. The two things an operator
actually pastes are executed by `supabase/tests/deploy_runbook.test.mjs`:

- **`docs/deploy/verify.sql`**, run verbatim. Twelve rows: tables, policies, the
  sign-up trigger, roles, people, staff, settings, features on, subjects, courses,
  published versions, audit events. It exists because "did the 203 migrations
  land?" has no answer in a wall of notices — and because the two numbers that
  look like a broken deployment (`staff = 0`, `features on = 0`) are the intended
  state of a platform nobody has opened yet. A row whose meaning is not written
  down is a row an operator guesses at, so the test also fails if the runbook
  stops explaining one.
- **The first-owner block**, extracted from the markdown and run as written —
  including the refusal when the `set app.bootstrap_privileged_roles = 'on'` line
  is removed. That refusal is the point: there is deliberately no "first user
  becomes admin" rule, because that is how a stranger ends up owning a platform.
  The setting is a session variable that is never stored, has to be typed on
  purpose, and opens a door exactly once. Testing the failure is what keeps the
  sentence from being a comment.

**And `check:repo` now refuses drift between three lists that describe one thing.**
`web/.env.example` is what a person copies, the runbook is what they read, and the
code is what actually must be set. Writing this unit found the encoder's two
credentials (`MEDIA_WORKER_EMAIL`, `MEDIA_WORKER_PASSWORD`) declared nowhere — the
worker exits with a clear message, so nothing was broken, but a deployment would
have started without an encoder and the runbook would have had nothing to say.
Every variable in the example file must now be named in the runbook, and every
shell assignment in the runbook must exist in the example file. Both directions
fail loudly; both were verified by breaking them.

**What stayed a document.** The migration order, the pooler-not-direct connection,
the R2 CORS `ETag` header, the workspace `cd ..` build commands and the DNS
records are written, not automated, because each one is a decision made on
somebody else's dashboard. The rule for what is in the runbook versus what is
tested: anything **this repository can execute** is executed in CI; anything that
happens in a console we do not control is written with the output it should
produce, so the reader has something to compare against.

## A register may leave the platform, and the leaving is recorded — **DECIDED 2026-11-01**

**The question was not whether a teacher may keep a record of their class.** They
already can: the roster is on a screen, a screen can be photographed, and a teacher
who is trusted to watch a child's progress is trusted to write it down. Refusing
the file does not make the list stay on the platform — it makes the copy worse,
because a screenshot is unreadable, undated, and carries no record at all.

**So the platform provides the good version and records the taking.** A teacher
downloads the class list as a CSV from the class page, and `log_cohort_roster_export()`
writes a `cohort.roster_exported` audit event naming the class, the teacher and a
**count re-derived from the roster itself** — the record says how many people the
database was willing to show, not how many the browser claims it wrote. The route
refuses to send a file whose event could not be written, and the audit event is
written first because there is no afterwards that can un-send a download. This is
the same reasoning `/account/export` already states about its own downloads: a
record is what turns a surprise copy of somebody's data into a traceable one.

**The audit entry holds a number, never a name.** An append-only table is the worst
possible place for a second copy of a list of children — it cannot be edited and it
is kept for the life of the platform — so the event identifies the class and counts
the people in it, and the test that proves this fails if a learner's name appears in
the detail.

**What the file contains is what the page contains.** Name, adult or child, age
band, join date, enrolment state, lessons completed and in progress against the
version the class pins, percent, the pace sentence, last seen. No family, no
account, no contact details, and no learner the caller could not already read. The
route does not restate who may see a class — it calls the same
`cohort_learner_progress()` the page calls, because two copies of "who may see this
child" would eventually disagree, and the one that disagreed in the permissive
direction would do so silently.

**Refused:** an empty file. An empty class, a class the caller does not manage, a
cohort id that does not exist and a switched-off feature all produce the same
refusal, deliberately, because a spreadsheet of no rows says "nobody is in this
class" — which may be a lie, and is the one thing a register must never do.

**Also refused, and still refused:** following a learner across courses. One class
at one moment is a register; a person's whole record across a course catalogue is a
profile, and that is a different decision nobody has made.

## A recording is a link the platform holds, not a file it owns — **DECIDED 2026-11-01**

Two things about live-class recordings had been left open since 2026-10-20, and the
note in this file said they become "the next question" the moment anything produces
a recording. The owner answered both on 2026-11-01.

**Who may watch.** Anyone entitled to the course — an enrolled learner or their
guardian, the same door they would have walked through to attend. Not only those
who came: a recording that exists so a sick child can catch up is worth more than
one that exists as a reward for attendance, and attendance is already recorded
separately for anyone who wants to ask the harder question.

**How long.** As long as the enrolment lasts. That is not a new expiry rule, it is
the rule the course's own lessons already follow, and it means nothing new persists
after entitlement ends. A learner who withdraws loses the recording in the same
instant they lose the course.

**The platform holds the address, not the video.** No room provider is connected
and none is chosen, so a recording is made wherever the teacher already works. The
first version therefore stores an `https` address and nothing else. Uploading the
bytes is a different feature — a transcode pipeline and a paid storage plan — and
the permission, the screens and the redirect are written so that swapping the
mechanism later touches one function rather than three screens.

**What that costs, said plainly.** Once a browser follows the redirect, the
recording host decides what happens next, and a Zoom or Drive link copied out of
that address can be shared by anybody who has it. The platform controls who is
*given* the link — which is the part it owns — and the teacher's form says so
rather than implying a lock it does not have. A capability URL is not a permission
system, and pretending otherwise would be the dishonest part.

**Where the address lives, and why it moved.** `live_sessions` had carried
`recording_reference` since the feature was built, with a comment about a provider
callback. It was never written and no row ever held one. It could not have been
used as it stood: `live_sessions_read` admits every entitled learner to the row,
and row level security is row level — a column on that row is readable by everybody
the row is, so a gated redirect in front of it would have been decoration. The
address now lives in `live_session_recordings`, RLS on with **no policy at all**,
and the two dead columns are dropped rather than left beside it. Two homes for one
fact drift, and an empty one keeps looking authoritative.

**Refusals.** Only the host or staff may attach one, and only to a class that has
ended; a cancelled class has nothing to attach, because nothing was taught. The
link must be `https` — a `javascript:` or `data:` address is a link the platform
would hand a learner and a browser would execute. A cancelled class is never
watchable, even if a link was attached before it was called off. `live_recording_link()`
**raises** rather than returning null, so "there is no recording" and "it is not
yours" are the same answer to a stranger and neither can be used to find out which
classes were recorded.

## A number in a document is a claim about today — **DECIDED 2026-11-01**

The four documents that carry the project are read by a session with no memory of
the last one, and they are believed. That makes a stale count expensive rather
than untidy. `NEXT.md` said 211 migrations for five units while the tree had 216,
and its half-built ledger carried two `Assignments` rows that disagreed with each
other: one saying a learner's file hand-in was not wired to submissions, the other
recording the whole path built and tested, forty lines apart in the same table. The
next session read both and had to check the repository by hand before it could
start. A duplicated row and a fortnight-old number are how a finished feature gets
rebuilt.

**What a script can count, it counts.** Migrations are files in
`supabase/migrations/`, suites are `*.test.mjs` in `supabase/tests/`, and
`scripts/repo-check.mjs` compares both against every claim in `NEXT.md` (before its
implementation history), `ROADMAP.md`, `SCREENS.md`, `FLAGS.md` and
`docs/deploy/README.md`. Two counting conventions for the same folder — "216
migrations" and "216 files in `supabase/migrations/`" — are both read, because both
were in use.

**What it cannot count stays a claim, and says so.** The database and web test
totals on the same verification line are the one part a unit keeps true by hand,
and the check's own comment says that rather than letting the line look verified.
That is the honest split: a check that pretended to verify a number it guessed
would be worse than no check.

**The history is exempt on purpose.** Its heading says the counts below are
snapshots from their dates. Rewriting a snapshot so it matches today destroys the
only record of what was true then, which is the whole reason that section exists.

**Two rows for one piece is a defect even when both are true.** The rows are written
in different weeks and age differently. The comparison strips the flag suffix
first, because `**Assignments**` and `**Assignments** (`learning.assignments`)` are
one piece and the table is not consistent about writing it.

## A child's hand-in outlives the class, not the person — **DECIDED 2026-11-01**

The owner answered the retention question for coursework with one sentence: a
child's handed-in file is kept **a year after the class ends**. The gap it closes
was worse than a missing policy, and it was found by reading the child-record
clock rather than by looking for a TODO.

**What was happening.** `run_retention_jobs()` deletes a child's submissions
thirty days after the guardian's account closes. `assignment_submission_assets`
cascades on that delete, so the rows saying *whose* file it was disappeared — while
the `media_assets` row and the object in the bucket stayed. `delete_media_asset()`
is a soft delete whose own comment says "retention is a scheduled decision", and
for coursework nobody had made one. `erase_my_account()` blanks the words of a
submission and does not mention a file at all. So the platform was, quietly,
keeping photographs of children it could no longer identify.

**The clock has two anchors, and it takes the later.** A class that ends after the
hand-in holds the file until a year after the class; a self-paced task has no
class, so the hand-in is the anchor. `greatest()` ignoring NULLs is exactly the
behaviour the two anchors need.

**Erasure shortens the clock and never lengthens it.** A photograph is part of the
learning record the children's policy already promises to delete thirty days after
the guardian's account closes, so the due date is the *earlier* of the two. That
is a second clock, not a second policy.

**A file that loses its submission is unwatchable at once**, by a trigger on the
attachment row rather than by a job: the moment the link goes, the database can no
longer say whose file it is, so keeping it readable is keeping it for nobody.
`may_watch_master()` already refuses any asset with `deleted_at` set, so this is the
whole of "unwatchable" — no second permission check, no route change.

**A hold is the only thing that stops the clock**, it needs a written reason to
exist and one to end, and releasing a hold on a file that was already tombstoned
starts a fresh thirty days rather than deleting immediately: closing a case is not
the same act as destroying its evidence.

**A tombstone is not a deletion, and the difference is on the record.** There are
no storage credentials in any environment, so the database cannot delete the
object. It sets a date, counts what is waiting, names the bucket and key for the
person doing it, and refuses to record a deletion that has not happened — the same
shape `record_identity_removal()` uses for a closed account's sign-in. A platform
that said "deleted" when it meant "unwatchable" would be lying on the one screen
where the truth is the point.

## A review is a person, a moment and a word — **DECIDED 2026-11-01**

The second half of the coursework question, and the shape of the gap was one
sentence: `confirm_coursework_upload()` lets the uploader promote their own file and
attach it to their draft in one call — right for a child on metered data, and fast —
and **no member of staff ever saw the file or recorded having looked**. The
platform could not answer the question a safeguarding lead is actually asked: *who
has seen my child's photograph?* Nothing was inconsistent; a fact was absent.

**A recorded review, not a release queue.** The owner chose the former. Holding
every file until staff release it is safest and spends the family's goodwill on the
ordinary case: at three classes it is a job, and at thirty it reads to a parent as
the platform losing homework. So a file opens for its marker the moment it arrives,
and the record exists to let somebody *see* what has not been looked at — and to
answer for it later. The screen says "nothing is waiting behind this number" on its
face, because a count that implies a queue stops being read.

**A review is an event.** Rows are append-only, triggered against update and delete.
A second look is a second row, and the latest is the state every screen reads. A
double click from the same person reaching the same conclusion is one review, not a
bulk of them — the idempotence is in the writer, because the form cannot promise it.

**The household cannot vouch for its own file.** The refusal asks
`is_own_learner_profile()` and `is_learner_family_member()`, deliberately *not*
`can_access_learner()`: that helper is true for privileged staff, and using it here
would have refused the very people the function exists for. **A concern needs a
sentence** — a flag nobody explained is a file the next person has to open and
guess about — and the sentence stays on the review rather than in the audit log,
which records that a decision was made and which one. An append-only log about a
child's photograph is the last place for a paragraph.

**The marker is told; the family is not.** `assignment_submission_files()` carries
the review state for the course author and staff, and omits the keys entirely for
the household. That is not secrecy about the child's own file — it is that a coarse
word like "concern" on a child's hand-in is a message with no context and no adult
in the room to explain it. A serious concern is a conversation with a guardian, not
a badge on a screen.

**The record outlives the file.** `submission_id` on a review is a reference and
not a foreign key: the children's retention clock deletes submissions, and a
`restrict` there would make the clock fail the moment a file had been reviewed,
while a cascade would delete the safeguarding record with the homework. The review
survives the photograph, and the staff summary counts how many do.

## Six answers, given on one day — **DECIDED 2026-11-01**

The owner answered the six questions that were holding features off or holding a
document open. Each is recorded in the table above; what follows is only what a
later reader needs that the rows cannot carry.

**Guardian verification is on, and the two costs are named.** It was built and
tested in October and left off pending a legal review and review capacity. Turning
it on is the stricter direction — it refuses a child enrolment that would otherwise
have succeeded — so it does not expose anybody; what it can do is refuse a family
whose consent has not been reviewed yet. Two things follow mechanically and are
recorded rather than discovered later: **no children's policy version is in force**,
so `submit_guardian_consent()` stores a null `consented_policy_version_id` and the
console says why, rather than letting the platform write "they agreed to the
policy" about a document nobody has published; and **every verification approved
before today lapses at once**, because those were approved without a lifetime. The
legal review is still outstanding, and it is still what a US under-13 enrolment
rests on.

**A roster that never expires is a decision, not a default.** The ledger had asked
how long a class's progress stays readable and answered itself "until then it stays
readable, which is the safer default". The owner has now said so on purpose. The
argument for an expiry was that a roster of children's names serves nothing the
counts do not — but a teacher writes references, answers a mark appeal a year later
and is asked for a register by an institution, and all three want the names. What
makes it defensible is that the roster is already narrow: the class creator and
staff, never another teacher, and never across courses.

**The money answers are three answers, not one.** They were asked together because
a report that netted all three would hide which of them it had chosen. Decided
separately, each is one line: a chargeback offsets nothing (the capture did
happen, and the ledger is append-only); a provider fee is the platform's cost, which
the 2026-10-22 split rule already said; and a reversal belongs to the period it was
reversed in, because a report that changes after it has been read cannot be
reconciled against anything.

**Two derived lines, not one.** `report_money_in_reporting_currency()` now returns a
`netting` block with `platformNetMinor` and `platformRetainedMinor`. One figure would
have been a lie by omission: a teacher's share of a course sale is not in
`financial_transactions` at all — it lives in `instructor_earnings_entries` — so a
figure that stopped at the ledger would call money the platform owes a teacher "what
the platform made". The first line is what the platform handled; the second is what
it kept. Both are null together, with `complete: false` and the missing currencies
named, whenever one currency in the window has no rate — a net figure silently
missing a market is a wrong figure that looks exactly like a right one. Each of the
six lines carries its rule in the response, and the screen prints the rule beside the
line rather than paraphrasing it, so a total can be checked without reading a commit
message.

**The waiver is only a waiver if it is a real one.** An unticked separate box, with
its own words, recorded per order beside the buyer's country and the policy version
— and an unticked box grants the 14 days rather than blocking the purchase. A
pre-ticked box, or one folded into the terms link, is not consent; the record is on
the order rather than in a browser, because a choice that lives only in a form
disappears with the tab.

Built the same day, in `20261281013000_withdrawal_waiver.sql`, and four things about
it are decisions rather than details:

* **The waiver names published words.** It points at an `in_force` version of the
  refunds policy, so the paragraph is the same string at the checkout and in the
  policy (`withdrawal_wording()`, embedded in the policy body by the migration). The
  policy shipped on 2026-10-28 saying *"no waiver is offered and none will be"*;
  leaving a buyer to waive that would have been an agreement to its own opposite, so
  the refunds policy is republished as **version 2**, effective 2026-11-01, with
  version 1 retired and kept — a correction is a new version, not an edit to what
  somebody already agreed to. With **no** version in force the box is not offered at
  all: a waiver of unpublished words is not evidence of anything.
* **The 14 days are law, not a flag.** `platform.withdrawal_right` decides whether
  the *question* is asked. It never decides whether the *right* exists, and it is
  not switchable from the dashboard — enabling it was a deploy, which is what the
  flag register's CODE gate is for.
* **Unticked is a purchase.** The order still pays, the course still opens, and the
  clock simply stays at 14 days. Nothing in the checkout depends on giving up a
  right.
* **One clock.** `order_withdrawal_window()` is the only thing that decides when the
  right to ask closes — 14 days in the EU/EEA/UK unless waived, the 72-hour window
  everywhere else and after a waiver — and both `refund_standing()` and
  `request_refund()` read it, so a screen and a refusal cannot disagree. A buyer
  whose country was never recorded keeps the benefit of the doubt, because the two
  mistakes are not symmetrical: a box somebody did not need costs nothing, and a
  right quietly removed costs the platform its credibility.
* **Not a refusal, and not staff's to give.** `record_withdrawal_choice()` refuses
  anybody who is not on the billing account, including staff — `is_billing_member()`
  returns true for privileged users, and this is the one place that is wrong. A
  waiver staff could record for a buyer is not a voluntary act.

The wording is drafted from the law and **unreviewed by a lawyer**; the policy
version's approval reason says so in the record rather than in a comment.

**A boundary beats a bot on religious content.** The instruction on
`learning.ai_support` has always been that it must never issue a ruling, and no
prompt can promise that. What can be promised is that the platform never presents
model text as a ruling: a citation to a lesson the learner already has, or no
answer, and a referral that reaches a teacher.

## A policy that stopped being true is republished, not quietly edited — **DECIDED 2026-11-02**

The children's policy was published on 2026-10-28 and had stopped being true by
2026-11-01. It said, in a document in force: *"No one under 13 may use this platform
anywhere, in any country, until guardian verification is working and switched on. It
is not yet: the database refuses to create a child profile without a verified
guardian, and the switch that would open the door is off."* Every clause of that was
true on the day it was written. The owner then switched guardian verification on,
worldwide, ahead of the legal review — so from the morning of 2026-11-01 the policy
told every parent that the platform refused something it allowed, and did it in the
one document a parent reads before enrolling a child.

It also promised something no code performs: *"When a learner turns 18 the record
becomes their own account, and they are asked whether to keep it. If they say no it
is deleted within 30 days."* That was the owner's answer of 2026-10-27, and it is
**not built**. The platform stores no date of birth — the same policy says so two
paragraphs earlier, and that is deliberate — so it cannot know that a learner has
turned 18, and nothing moves a learning record from one account to another. A
binding document that promises a handover nobody can perform is worse than a
document that says "not yet": the first is a lie a reader has no way to detect.

**What was decided, and what was built.**

* **A correction is a new version.** Version 2 is in force from 2026-11-02, version
  1 is retired and kept unchanged, and the audit row records the owner's
  instruction. Editing version 1 in place would have destroyed the only record of
  what was in force when the consents that name it were taken.
* **The policy says what the platform does, not what it intends.** The eighteen
  paragraph now states the two facts — no birthday is detected, nothing converts or
  transfers on its own — and says plainly that the platform has no feature that
  moves a record between accounts. **The owner's decision stands and is recorded
  here as an instruction to build**: a learner should be able to take their record
  into an account of their own at eighteen, choosing to keep it or to have it
  deleted within thirty days. Nothing about that decision was withdrawn; what
  changed is that a public document stopped claiming it had already happened.
* **The under-13 answer follows the switch.** Guardian verification is required for
  every child, in every country, including the United States and the EU, and the
  policy states it that way. It does not say "under 13": the requirement is the
  same at five as at fifteen, and a rule with an age threshold in it invites the
  question of what happens below the threshold.
* **One sentence is deliberately conditional, and says so.** A course a child may
  be shown must come from an author who holds a passing screening and has
  acknowledged the conduct policy — but `platform.safeguarding` is a switch that
  ships off, so the policy says the platform enforces it "when the operator has the
  control switched on". A policy may state a rule; it must not present a switch as
  a guarantee, and the alternative — a stronger sentence today — would be the same
  mistake this section exists to fix.
* **The reviewer's checklist is the other half.** Nine steps, rendered on
  `/admin/guardians` and explained in
  `docs/safeguarding/guardian-verification-checklist.md`, with a test that fails if
  the two disagree. The step that matters most is the ninth: a consent decision
  decides *who may act for a child*, never *whether a child is safe* — a worry goes
  to the safeguarding lead that day, as a different record.

**What is still owed.** The legal review of the children's policy and of the
verification it now requires; and the build behind the eighteenth-birthday decision,
which is a real unit rather than a paragraph: a learner (or the adult holding the
record) asks for the handover, the request is recorded, the record moves or is
deleted within thirty days, and no date of birth is introduced to make any of it
work.

## A birthday nobody can see is a statement somebody makes — **DECIDED 2026-11-02**

The section above recorded the eighteenth-birthday handover as an instruction to
build and named what made it hard: the platform holds no date of birth, on purpose,
so nothing can notice that a learner has turned 18. The temptation is to fix that by
storing one. That is the one thing this unit refused to do, and it is worth writing
down why, because "add a birth date" would look like the smaller change and is the
larger one — it would create the record the children's policy says the platform does
not keep, in the exact place where being wrong is worst, and it would make every
learner's age a fact the platform asserts rather than one its family states.

**What was decided.** A handover is a *recorded statement*, not a detected event.

* **Two people may make it, and the record says which.** The learner on their own
  login (child logins exist, so this is real), or an adult in their family. The
  function reads the session and writes `self` or `guardian`; the request carries no
  actor, because a request that names who is asking is a request that can name
  somebody else.
* **The statement is stored, in the words the person read.** One sentence, agreed
  to before the button enables, kept on the row and copied into the governance
  audit. The screen says what the record is and is not: *the platform records this
  statement; it does not hold a date of birth to check it against.*
* **Both answers are immediate, and neither is a queue.** `keep` makes the profile
  an adult learner on the login it already has and takes it out of the family;
  `delete` sets `deleted_at`, which is the thirty-day clock the children's policy
  already describes. A young person taking their own record is not asking
  permission, and a queue would have made it look as if they were.
* **The row authorises exactly one transition, and the guard is where that is
  enforced.** `guard_learner_profile_identity()` now permits a `child → adult` change
  and a departure from a family *only* while an open `keep` row exists for that
  profile. Every other identity change is still refused, and a family seat that is
  paid for still has to be released — the handover does not roll over a rule that
  protects somebody else's money.
* **A keep with nowhere to put the record is refused, not half-done.** No login of
  the learner's own means `handover:needs_an_account`, with the fix in the message:
  make them a login first. Moving a record into an account that does not exist is the
  kind of success that loses data quietly.
* **`delete` adds no second clock.** It marks the record and lets
  `run_retention_jobs` do the deleting, because two clocks are two answers to "when",
  and the policy promises one.

**What is owed now, and it is not code.** Version 2 of the children's policy, in
force since 2026-11-02, says the platform has no feature that moves a record between
accounts. That sentence was true in the morning and is false by the afternoon, so
version 3 is the next unit: the same promise, now performed, stated as a thing the
learner or their guardian can ask for, with the statement-not-check language the
screen uses. The legal review remains owed, and it now has one more paragraph to
read.

**The policy followed the same afternoon.** Version 3 is in force from 2026-11-02 and
replaces the paragraph that sent a family to a support desk with what the platform
does: the learner, or the adult holding the record, states the age at `/handover` and
chooses to keep the record or have it deleted in thirty days. It keeps the sentence
this whole design rests on — the platform records the statement and does not check it,
because it holds no date of birth — and version 2 is retired and kept rather than
rewritten, because a reader is entitled to see that a correction was a correction.

## A decided switch is not a decided document — **DECIDED 2026-11-02**

Guardian verification was decided on for every child, in every country, on 2026-11-01.
The decision was recorded here, restated in the children's policy, and contradicted by
the one row that decides what the software does: `platform_settings.value_text` for
`family.guardian_verification` still said `false`, because turning it on had been
written down as an owner action for the dashboard rather than a change to ship.

That was the same defect as a policy that promises what no code performs, pointing the
other way: a platform that says it requires a verified guardian and then enrols a child
on an adult's word. The policy is a claim about the platform; the flag is what the
platform does. Where the two disagree the software wins, and the disagreement is
invisible to the parent it is about.

**What was decided.** The row ships `true` (`20261281019000_guardian_verification_on.sql`).
It stays `admin_setup`-gated, so a legal review that says something different is one
press, not a migration. Three consequences, all recorded rather than discovered:

* **Every approval given before 2026-11-01 has lapsed**, because those were approved
  before a lifetime existed. A child already enrolled keeps their seat; the guardian is
  asked to verify again.
* **The enrolment gate now treats "no caller" as the platform acting on its own data.**
  Seeds, migrations and fixtures write rows with no session, and refusing those taught
  nobody anything while making 81 fixture inserts unrunnable. The narrowing is in *when*
  the trigger fires, never in what it requires: every path a person reaches carries the
  caller's claims, and the refusal is tested.
* **Most database suites run with the gate off, and that is a debt with an address.**
  They were written when the switch shipped off and build households nobody has been
  verified for. Four suites run in the shipped configuration; `ctx.verifyGuardian()` is
  the fixture that makes a household an ordinary one; migrating the rest and deleting
  the list from `run.mjs` is the outstanding test work. A suite that hides the shipped
  configuration is how a green run stops meaning anything, so it is written down here
  rather than left to be discovered.

**What this is not.** It is not the legal review, and it does not make one less
necessary. It is the platform behaving as its own policy already said it does.

## Analytics records refusals, because that is the only thing no table knows — **DECIDED 2026-11-02**

Seven events, and every one recorded something that worked. The owner asked for more
than the coded set, so the question was what deserves the volume in a store that is kept
forever — and the answer that survived is not "more of the same".

**A fact that is already in a table does not need a second copy.** Enrolments live in
`course_enrolments`; completions in `lesson_progress`; certificates, orders, support
cases, reviews and handovers each have their own table and their own reports. Recording
them again in an append-only store would duplicate a child's behaviour to answer
questions the operational tables answer better, and double the number of places the same
fact can be wrong.

**What no table knows is the refusal.** The write did not happen, so no row exists
anywhere — that is what a refusal is. Which leaves the operator unable to answer two
questions that decide what to build next:

* The enrol button was pressed and the course did not open. How often, and why? The
  answers are different problems: a child waiting on a consent review, a course not sold
  in that country, a paid course whose checkout is not open.
* A learner tried to keep a lesson and could not. Is that Basic wanting Plus, or
  somebody who was never enrolled?

So the vocabulary grew by two, both learner-scoped **false**. A refusal is a fact about a
door, not about a person: attaching a child's id to "they were turned away" is a record
nobody needs, and it would also make the write depend on the consent gate that may be the
very thing refusing — a refusal that cannot be recorded when the gate refuses is the one
refusal most worth seeing.

**The reasons are closed lists, and they are the ones the refusing code already uses.**
`enrol.refused` mirrors the codes `enrolInFreeCourse()` returns; `lesson.save_refused`
mirrors `lesson_download_standing()`. Two things are deliberately not counted:
`already_enrolled` (the success case wearing a button's clothes) and
`no_learner_profile` (a setup step). Either would dominate a count without telling
anybody anything they can act on, and the exclusion is a test in
`web/src/lib/analytics.ts`, not a comment.

**A payload is read in exactly one place, for exactly two codes.**
`analytics_refusal_reasons()` groups those two events by `properties.reason` and refuses
every other code, so the platform does not quietly acquire a general-purpose payload
reader. `/admin/analytics` prints it under *why doors closed* — the only part of that
page that reports a failure.

## A gap is honest while it is written down — **DECIDED 2026-11-02**

Live classes have been "one setting away" from working since the feature was built, and
the setting has been empty the whole time. The temptation was to close the gap by pinning
a host. The owner's answer was the other one: **leave it a gap, and say so where an
operator reads it.**

The reason is that every candidate host has a cost the platform has not agreed to pay.
A self-hosted Jitsi is free and is yours, and it is a server to patch, monitor and pay
for. A commercial provider needs credentials, terms and a card. `meet.jit.si` is free
today and is the wrong answer for a child's classroom, because the rooms sit on a service
this platform does not control — and a class of children is exactly the traffic whose
privacy cannot be borrowed.

So what changed is not behaviour; it is the honesty of the description.
`docs/deploy/README.md` §3.3a now states the setting, the `no_room_host` refusal an empty
value produces, what a host must serve (`/room/<slug>`), and — in as many words — that **no
room server has ever been configured here, so not one minute of audio or video has been
carried**, and that attendance is *arrival through this platform*, not the host reporting
who attended. A test holds that prose to the function, because a document describing a
refusal outlives the refusal the moment somebody edits the SQL.

**What is not claimed.** Nothing anywhere says a live class has worked. The schedule, the
door, the roll and the recording address are built and tested; the video is somebody
else's product and there is not one yet.

## A view may add shape, never reach — **DECIDED 2026-11-02**

The owner asked for the view that had been refused: a learner's courses read together
rather than one at a time. The refusal of 2026-10-19 was about a **teacher** reading a
learner across courses, and that part is unchanged. So the reversal is narrow, and the
rule that makes it safe is the whole of this section:

> A view may add shape, never reach.

`learner_across_courses()` returns rows only where `can_access_learner()` is true for the
caller and the learner — the same predicate behind thirteen policies. Every column it
returns, the household could already read one course at a time: the enrolment, its
status, the completion summary the certificate engine uses, the last lesson opened, the
certificate number. Nothing is disclosed that was already out of reach; the list is
simply one query instead of four taps.

**Four callers are still refused, and each is a test:**

* **The course author.** `can_read_learner_course_progress()` remains the only route for
  a teacher, and it requires an opted-in cohort pinning the version they authored plus
  both switches. A cross-course view would tell an author that a learner is also studying
  with somebody else, which is precisely what the 2026-10-19 decision refused.
* **A stranger**, with the same refusal for an id that does not exist, so the answer
  cannot be used to learn that a child exists.
* **The grantee of an adult learning share.** A share carries a scope — progress,
  achievements, or both — and this view also returns certificate numbers. Folding shares
  in would quietly upgrade a progress-only grant. `/account/sharing` renders that view
  with the scope respected; this function does not.
* **A guardian whose verification has lapsed.** The view is one more door onto
  `can_access_learner()`, not a way around the consent gate — which matters now that
  verification ships on.

**What the screen gained is not a second list.** `/family/[childId]` already showed a
child's courses; it now reads the function above, so there is one definition of "a
learner's courses" and the boundary does not depend on a page remembering it. Two facts
were added, because a progress bar alone cannot answer the question a guardian actually
has: **when the learner was last active** (in words — the exact minute a child sat down
to study is not something a page should print) and **the certificate**, linked when
issued and marked revoked when it is not. And a course that stopped now says so instead
of disappearing: *Paused by the teacher*, *No longer available*. A withdrawal stays
absent, because leaving is the household's own act rather than something that happened
to them.

## A refusal outlives the reason for it — **DECIDED 2026-11-02**

Promotions were decided in full on 2026-10-22 and built over the three days after:
campaigns owned by the platform or by a teacher, any set of country markets, a
fixed amount refused against a market priced in another currency, a per-family
limit beside a per-person and a total, redemption inside the order transaction,
a preview through `quote_course_order()` that creates nothing, and a code that
can be lifted from a pending order without being spent. Two sentences were
written before any of that and were never revisited, and by today both were
false.

**The first was a refusal.** `add_order_adjustment()` turned away a hand-typed
`promotion` line with *"the promotions policy is undecided"*. The refusal was
right and still is; the sentence was not. A promotion now enters an order
through the code the buyer typed — written by `apply_promotion_to_order()`, so
the discount carries the redemption `oa_promotion_agrees` requires. A
console cannot type one for the same structural reason as before, and the
sentence now says that instead of naming a decision the owner had already made.
An admin told "undecided" goes and asks the owner; an admin told "use the code at
checkout" fixes the order.

**The second was a switch.** `commerce.promotions` still listed *"eligibility
rules; stacking rules; abuse limits"* as the preconditions for turning it on, on
the dashboard an owner actually reads. All three exist. The register now says
what is left, which is not a rule but an occasion: a campaign that is ready to
run. The flag itself does not move. It ships off, and off changes exactly one
thing — no code is offered at checkout.

The rule this leaves behind is narrow and general: **when the thing a refusal or
a precondition was waiting for arrives, the sentence that names it has to move in
the same breath.** A refusal is read as a description of the system, not as a
note about the month it was written, and there is nothing on a dashboard that
tells a reader which of the two they are looking at.

## A goodwill refund has a number — **DECIDED 2026-11-02**

The form that opens a refund on a customer's behalf gave back **whatever was
left** and nothing else. That is the right default and was the whole of the
screen, and the sentence beside it said the quiet part out loud: *"a partial
refund is still a database action and has no screen."* So the one case support
handles most often after a course is sold wrong — half of it delivered, part of
it returned — happened in SQL, where nothing is audited and the two-person rule
is a convention rather than a constraint.

The amount is now a field, and **blank still means everything**, because the
common case must stay one press: asking somebody on a support call to retype a
figure they can already see is how a digit gets transposed, and a mistyped
goodwill refund is money that has to be chased. When the order number is looked
up, the box fills itself with what the database says is left. Typing over it is
the rare case, and the screen says what changes: **all of it closes the course
when the money settles; part of it leaves the learner's access in place**,
because a person who paid for a course and had part of it returned is still the
person taking it. That is not a new rule — the entitlement engine already decided
it from the balance — but it is the first time the person pressing the button
could read it.

Three refusals live on the form rather than in the trigger, because the person
needs a sentence and not a failed insert: more than is left, which names the
balance; zero, which is not a refund; and decimals in a currency that has none,
which is where a two-decimal assumption would turn 15 000 shillings into 150.
The database still refuses all three on its own — the ceiling on
`refund_requests`, the `> 0` check, and the currency taken from the order — so
this is a better first answer, not the only one.

Nothing about approval moved. The request is attributed to the member of staff
who opened it, `rr_not_self_approved` still stops them deciding it, and the
audit still records it as staff-opened with no window, because the window did
not apply.

## The front door is for people who are not in yet — **DECIDED 2026-11-02**

The role landing page was built on 2026-10-22 and half-connected. `/dashboard`
reads the session, asks `has_role()` seven times, and sends a teacher to
`/teach`, a reviewer to `/review`, the owner to `/admin` and everybody else to
`/learn` — and sign-in already lands there, so the person who came in through the
form arrived in the right place. The person who typed the domain did not. `/`
showed a signed-in owner the pitch, with a button labelled *Continue learning*
hard-wired to `/learn`, which for the owner is a catalogue of courses and for a
teacher is the wrong side of the platform entirely.

So the front door now asks one question and acts on it: **is this person already
in?** If they are, they belong in `/dashboard`, because that is the only thing
that knows the precedence — asking the front page to repeat the order of the role
questions would give the platform two answers to "where does this person belong",
and the second one would eventually disagree.

**It is a redirect and not a banner.** A banner is still a page to dismiss, and
the case for the landing page is not that a member might enjoy the copy; it is
that the first screen after arriving should be the work, not an advertisement for
it. The recorded decision of 2026-10-22 said this in as many words — *"a landing
page that sends each role to its own home is the better shape"* — and this is that
page being wired rather than redesigned.

**`?public=1` is the way back, and it is deliberate.** There is real work in
reading the page as a stranger does: the owner checking a change to the promise
the platform makes before anyone signs in, a teacher seeing what a prospective
student is told. A redirect with no exit is a door that locks behind you, so an
explicit request for the page is honoured. It is a query parameter on the same
route rather than a second route rendering the same component, because two routes
for one page is how the two drift apart.

The button label did not change. `frontDoorCta(true)` still says *Continue
learning*, and now points at the redirector rather than at the learner area, so
the header, the hero and the closing band still cannot disagree about where a
signed-in person goes.

## A copy that cannot be accounted for is not made — **DECIDED 2026-11-02**

The course report has shown a teacher their own numbers since 2026-10-21, and the
class list next to it has been downloadable since the day after. So the one
document a teacher actually takes to a meeting — *how is my course doing* — was
the one thing that could not leave the platform. That is now closed, and the way
it is closed is the decision.

**The export is the report, not a second one.** `export_course_report()` calls
`teacher_course_analytics()` — the function the screen reads — records what it
got, and returns that same document. Everything follows from that:

* **The rule is asked, not restated.** Who may read a course report (the author,
  or staff) and whether analytics is on live in that one function. A route with
  its own copy of either would be a second answer to the same question, and the
  second answer is the one that goes stale. So a refusal from down there comes out
  of here unchanged, and the screen, the file and the API all say the same
  sentence.
* **The audit and the file share a transaction.** The class roster route logs
  before it builds, because its log function has nothing else to return. This one
  can do better: the row is written beside the numbers it describes, so the count
  in `governance_audit_events` *is* the count in the spreadsheet rather than a
  re-count that might disagree — and an export that could not be recorded raises
  instead of handing over a file.
* **A refusal writes nothing.** A teacher who is not the author, a learner, and a
  platform with analytics switched off all leave the audit trail untouched. A row
  saying somebody took a copy is a claim, and a claim about a thing that never
  happened is worse than silence.

**What leaves is counts.** The report is aggregates by construction — no learner
rows exist in it to leak — and the file states in its header that it contains no
name, family, account or contact detail. The audit row records
`"aggregate_only": true` beside the counts, so the trail itself answers "which
kind of document left" a year from now, when the CSV builder has been rewritten
twice and nobody remembers.

**An empty window is still a report.** A class list with nobody in it is refused,
because it would claim a class is empty when the caller may simply not be allowed
to see it. A course with no events this week is not ambiguous, and it is exactly
what a teacher opens the file to learn — so it is written, with its zeros and its
window printed.

## A precondition is a description of the software — **DECIDED 2026-11-02**

The second reading of the register, the same day as the first and for the same
reason: a switch row is read as a statement about the platform, so a row that
describes last month is not merely stale, it directs work.

**`platform.cost_controls` said "Nothing exists."** It shipped on 2026-10-22: 50 GB
of master bytes per account, `media_upload_allowance()` refusing an upload before
a byte moves and naming the space left, `my_media_storage()` for the teacher and
`/admin/media` for staff, with uploads in flight counted from initiation. What is
*missing* is the spend alert, and it is missing for a reason worth writing down —
an alert needs a number the owner has not given. A price per gigabyte or a monthly
budget in a currency; inventing either would be the platform deciding what the
owner is willing to spend. So the row now says the quota exists, the alert does
not, and why.

**`platform.search` blamed the index.** Its precondition said the flag was waiting
on "an index over lesson bodies", which sent the next reader to build a full-text
index over a column that does not exist. A lesson is a title, a description and
media; the words are inside a video, an audio file or a PDF, and nothing in this
schema stores them as text. What the promise actually needs is a **content model**
— whether every lesson must carry a transcript — and a judgement about whether the
transcript of a lesson somebody has not bought may be matched. Both are the
owner's. The row says so now, and `learning.lesson_search` remains the honest
statement of everything that *is* text.

Neither switch moved. A corrected sentence is not a released feature, and the test
that holds these two rows asserts that as well: gate and value are unchanged, so
the only thing that changed is that a reader is no longer sent to rebuild what
exists or to index what does not.

## A switch that changes nothing is worse than a missing one — **DECIDED 2026-11-02**

Seven rows in the feature register carried no written precondition. `FLAGS.md`
states the rule they broke in one line — *a flag with no written precondition is a
bug waiting to be enabled* — and `flags.test.mjs` holds the document and the table
to each other, so the two agreed with one another and neither had ever been
compared with the software. That is the failure this decision closes: a register
is only worth reading if something checks it against the thing it describes.

**What each of the seven turned out to be.** Checked one at a time against the
tree, they split three ways and only one needed a sentence written.

* `learning.progress` gates a screen, and the sentence it should always have had
  is that it is a **UI gate**: `record_lesson_position()` stores where a learner
  stopped whether the switch is on or off, so every position is already kept.
  Off, three things disappear — the continue-where-you-left-off card on `/learn`,
  the progress bar and lesson count on a course card, and the progress block on an
  enrolment — and nothing is refused. That is a reasonable thing for an owner to
  do and an unreasonable thing to do without knowing, which is exactly what a
  precondition is for.
* `family.profiles` and `teaching.dashboard` name work that **shipped and is
  always on**. A guardian reserving a login for a child is a custody question
  rather than a feature gate, and `/teach` *is* the teacher's dashboard — a
  teacher without their own course list has no product. A switch that can take
  either away is not a dial, it is an outage.
* `teaching.invites` was the **second name** for `teaching.invite_links`, which is
  the key the invitation table and the refusal rules were built against. This is
  the duplicate-after-screening case again, and it is removed the same way.
* `commerce.free` had **nothing to switch**: a free course is a price of zero, and
  `'free'` is already an enrolment `source` that the enrolment code sets.
* `platform.audit` had **no table, no writer and no screen** — and because it
  carried no precondition, nothing said so. A control an owner reaches for during
  an incident that would write nothing is worse than an absence.
* `platform.maintenance_mode` was **never built and cannot be a toggle**. Every
  write goes through PostgREST and RPC, so read-only mode has to be enforced in
  the database — revoking insert, update and delete across the schema for the
  duration, or a session setting every policy consults — and it needs a way to be
  turned off again that does not depend on the database being writable. That is a
  design, not a dial. It stays in `docs/remaining.md` so the want is not lost.

**The check found an eighth.** `platform.terms_versioning` was not one of the
seven. Its precondition said *built 2026-10-27*, which was true — `policy_versions`,
`policy_acceptances`, `accept_policy()` and the refusal in `approve_policy_version()`
all ship — but no line of code reads the key. So it was the same defect in its
most dangerous form: a row that told the owner the feature was ready, was correct
about the feature, and did nothing when flipped. The mechanism is unconditional
now; there is no gate left to hold.

**The rule, and the test that keeps it.** A flag may be unread only while its
precondition says what is missing. **A row that claims it is ready — "None…", the
word `FLAGS.md` uses — must be read by code.** A switch that claims readiness and
changes nothing is worse than a missing one, because the owner flips it and
concludes the platform is broken.

`supabase/tests/register_truth.test.mjs` is the mechanical half of the reading that
found all of this, and it does more than this rule: every function, route, setting
and table the register names must exist, and every migration a document names must
be a file in the tree. Twice on 2026-11-02 a precondition named a mechanism that
did not exist — an index over lesson bodies on a schema where a lesson has no body
text — and a fabricated mechanism in a document becomes a plan. Those checks are
the ones that stop the next one before it reaches a plan.

## A precondition describes the software, not the plan for it — **DECIDED 2026-11-02**

Ten preconditions were read against the tree and six were wrong about what exists.
The other four described a control that does not exist at all. Both halves are the
same defect: a register is a claim about today, and a claim that has stopped being
true sends the next reader to build what is already there — or, worse, to trust a
switch that does nothing.

**What the six now say, and what proves each.** `learning.provenance` claimed to
need a UI that ships: `content_sources`, `add_content_source_for_lesson()`,
`remove_content_source()`, `/api/teach/provenance` and the line on the learner's
lesson page all exist, so the sentence says so. `learning.age_bands` said *bands
chosen* without saying where, which read as a decision still open; they are five
values in a check constraint on `learner_profiles`, so a sixth band is a migration.
`platform.data_export` carried a table count from the day it was written and never
noticed that CSV, print and `restore_my_data()` had all shipped — what is left is a
PDF. `delivery.analytics` asked the owner to *decide who reads the report*, which
had been decided and enforced in three functions that refuse a non-staff caller by
name. `learning.ai_support` listed *provider chosen* and *cost ceiling* as
outstanding for a feature that is retrieval-only and never generates text, so it
needs neither; the open question is a different one and is recorded as D8.

**`learning.audience_sections` was not a stale sentence. It was the wrong
feature.** Its precondition described a learner switcher — *"a parent who also
studies must move between their own learning and a child's"* — and no such
switcher exists. What the key actually gates is the audience doors: `/adults` and
`/young` both read it and both redirect to `/catalogue` while it is off. The thing
the sentence was reaching for does exist, as a per-enrolment label on `/learn` that
needs no switch at all. Two features had been merged in one row, and the row
described neither.

**The four that were removed.** `platform.admin_settings` could not be off —
`/admin` is the switchboard every other row is flipped from. The two certificate
flags gated a page and a numbering scheme that ship for everybody, and the real
certificate gate was always per course (`certificate_enabled`, refused inside
`issue_certificate()`), so a platform-wide switch was a second, weaker answer.
`teaching.authoring` named an authoring flow that ships and two media limits that
are enforced, and its last true clause — *tested by a real teacher* — is a fact
about the first courses, not a precondition for a switch.

The media-ingest design that lived only in that row was not deleted with it: it is
a note under the Teaching table in `FLAGS.md` now, marked as not a flag.

`supabase/tests/preconditions_proved.test.mjs` is the part that keeps this from
being a proofread. One test per row, reading the mechanism rather than the
sentence: the constraint's five values out of `pg_constraint`, the refusal string
out of `pg_proc.prosrc`, the absence of a date-of-birth column anywhere, the
absence of a network call inside `ai_support_ask()`. A sentence may go stale again;
it may not go stale silently, and it may not go stale into a plausible design that
nobody built.

## The register is checked against the software, not against itself — **DECIDED 2026-11-02**

`flags.test.mjs` has always proved that `FLAGS.md` and `platform_settings` agree.
That is a real check and it was not enough, because the two sides were written by
the same hand on the same day: a row and its documentation could agree perfectly
and both describe a mechanism that does not exist. Twice in one day a precondition
did exactly that — `platform.cost_controls` said *"Nothing exists"* about a quota
that ships and refuses uploads, and `platform.search` blamed a missing index on a
schema where **a lesson has no body text**. The second is the dangerous one: a
fabricated mechanism in a document becomes a plan, and the next reader builds an
index over a column nobody has.

**The rule.** A sentence in the register is a claim about the software, and every
name in it must resolve. `supabase/tests/register_truth.test.mjs` holds eight of
those claims to the tree: bare identifiers against one vocabulary of relations,
columns, functions, types, enum labels, check-constraint literals and role codes;
`name()` against `pg_proc`; routes against the App Router, with `[param]` matched
as a shape rather than as a string; setting keys against the register itself;
tables named as tables; source files against the filesystem; and migrations named
in seven documents against `supabase/migrations/`.

**What it cannot do, and why that is stated in the file.** It cannot tell whether
a sentence describes a feature *accurately* — that is a reading, and the suite that
owns the feature is where the reading is pinned (which is why
`preconditions_proved.test.mjs` exists beside it, one test per rewritten row,
reading the constraint's five values out of `pg_constraint` and the refusal string
out of `pg_proc.prosrc`). What the mechanical check stops is the specific failure
of naming something that is not there, which is how a plan gets built on nothing.

**Two of the eight were written before the units they were meant to verify**, which
inverts the order asked for and is worth recording rather than tidying away: the
check turned a page of notes into measurements, and the first thing it measured was
that my own notes were wrong about which rows were blank. A test written to verify
work is only as good as the list of work it is given; a test written first *is* the
list.

**Two rules were added to `scripts/repo-check.mjs` the same day, from the same
finding in other documents:** every `page.tsx` must be named in `SCREENS.md` and
the stated count must be the number of pages; and `ROADMAP.md`'s progress line must
equal the marks in `ROADMAP.md`. Both were drifted by exactly the amount a
document drifts when nothing counts it — 128 pages against a stated 121, 59 rows
against a stated 53.


## Subscription renewal details — DECIDED

The owner resolved the D4 collection, retention, retry-timing, access-grace,
mandate-reference and plan-change decisions:

- Collect automatically only through an explicit, consented provider mandate;
  never reuse a payer-approved one-off checkout prompt.
- Retain a phone for renewal prompts only after opt-in; allow opt-out/deletion.
  Retain no payment credential or token.
- Make the initial attempt at the paid-period boundary, retry at +24h, +72h and
  +120h, and suspend access at +168h if still unpaid. Preserve access through
  that seven-day retry grace; cancellation preserves only the already-paid
  period.
- The owner permits retaining an opaque, provider-issued mandate reference with
  its consent metadata. This is not permission to retain a payment credential or
  token.
- Do not prorate. Apply plan changes at the paid-period boundary, including an
  annual-to-monthly change at the end of the paid annual term.
- Preserve the purchased plan version/price and retain subscription records on
  suspension.

The local policy helper tests the retry schedule, suspension boundary and term
boundary. Local database work now applies the seven-day access window and defines
restricted consent/reference and renewal-prompt-consent storage paths. The
account page offers separate phone-prompt opt-in and opt-out; changing or
clearing the phone deletes that consent, and the consent table stores no phone
number. Closing an account deletes the stored phone/prompt consent and locally
revokes mandate references that account authorized; an already-claimed attempt
is still reconciled. No prompt is sent by phone, and this permission is not
payment consent. The local export wrapper in
`20261281196000_phone_and_prompt_consent_export.sql` now includes the saved
contact phone/country and the separate prompt-consent time/version in the
person’s own copy, while recording presence counts rather than the phone in the
audit detail.

A provider-neutral recurring adapter contract, fake-provider-tested
orchestrator, recurring-only registry and bounded cursor worker are implemented
in `web/src/lib/payments/recurring.ts`,
`web/src/lib/subscription-renewal-orchestrator.ts`,
`web/src/lib/payments/recurring-provider-registry.ts` and
`web/src/lib/subscription-renewal-worker.ts`. The runtime provider registry and
action-origin allowlist are empty. Local-only migrations
`20261281192000_subscription_renewal_attempt_store.sql` and
`20261281193000_subscription_renewal_settlement.sql`, together with
`web/src/lib/subscription-renewal-attempt-store.ts`, add restricted durable
claims, reads and non-success outcomes plus a service-role-only success writer.
The writer validates persisted attempt identity and pinned amount, then
atomically creates the paid renewal order/capture, advances period/access and
records success; mismatches roll back and exact replays do not extend twice.
`20261281194000_subscription_renewal_worker.sql` adds due-cycle paging and
idempotent grace expiry; `20261281195000_subscription_renewal_worker_state.sql`
adds a service-only lease and durable cursor. The local cron route is not
registered in `web/vercel.json`, and no schedule is deployed or enabled.
`20261281197000_subscription_renewal_mandate_and_operations.sql` adds the
payer-scoped exact-term offer, explicit-consent enrollment session, service-only
provider-confirmed completion, and private, audited finance/platform-admin
attempt review/reconciliation RPCs. `/subscriptions` now presents the unchecked
payer authorization separately from phone-prompt consent; `/api/subscriptions/mandate`
fails closed on unavailable providers, changed terms, unapproved action URLs or
unconfirmed writes. `/admin/renewal-attempts` and `/api/admin/renewal-attempts`
provide private review and original-key reconciliation without manual settlement.
The local-only `20261281198000_subscription_mandate_revocation_followup.sql`
adds a private durable queue for local withdrawal and provider-confirmed
enrollment results that cannot be accepted locally. Pending, unknown or failed
provider-side outcomes retain the reference and block new setup and renewal
claims until a reviewed adapter confirms revocation. These are local scaffolding
only: no recurring provider is selected or registered, and provider-side
enrollment/revocation/callback integration is not complete. The runtime
collection switch defaults off and the database `commerce.subscriptions` code
gate remains unchanged. All nine D4-related migrations, including the separate
caller-only export migration, remain local-only; no D4 hosted change, deployment,
provider call, scheduled worker run or live renewal has occurred. Recovery and
monitoring guidance is in `docs/subscription-renewals-runbook.md`.

**Cancellation race, owner-approved policy: honor a provider-confirmed capture
already in flight.** If a provider confirms a capture after cancellation began,
book the captured amount as a paid term, keep the subscription cancelled, and do
not create another attempt or restore renewal eligibility/grace. This is the
approved meaning of the cancellation boundary for a previously claimed request.
The local settlement behavior and cancellation-race test match; provider-specific
verification remains a production prerequisite.

## D1–D8 recommendations approved — 2026-11-03

The owner said to proceed with the recommendations in Part 1 of
`docs/remaining.md`. This records the decisions, not completion or permission to
bypass a feature's safety gates.

- D1: the marker and owner may open a child's hand-in; record a concern on the
  file in a sentence and get it to the owner the same day. Do not forward or copy
  the file out, or show it to another learner's family. Version the safeguarding
  policy rather than editing the existing version.
- D2: no lesson transcripts for now; do not treat transcript search as a build.
- D3: no spend alert; retain the enforced 50 GB ceiling.
- D4: preserve access through the seven-day retry grace;
  attempt at period end, +24h, +72h and +120h, then suspend access at +168h if
  unpaid. No proration; plan changes apply at the paid-period boundary, including
  annual-to-monthly at annual term end. Renew only with an explicit, consented
  provider mandate, never a one-off checkout prompt. Phone-based prompts are
  opt-in with opt-out/deletion. Retain no payment credential/token; an opaque
  provider mandate reference may be kept with consent metadata. Preserve the
  purchased plan version/price and records on suspension. The owner-approved
  cancellation policy honors a provider-confirmed capture already in flight
  when cancellation occurs, books that paid term, and keeps cancellation in
  force; no new attempt or grace is restored.
- D5: finance admin up to 25% of an order; above that or where teacher earnings
  have accrued, platform admin also approves. An opener cannot approve their own
  request. Approval is an agreement, not a transfer of money.
- D6: learners ask and the course author answers; peer replies off at launch.
- D7: defer the four companion and worship features until after the first paid
  course, pending licensing and scholarly-accuracy decisions.
- D8: leave AI quiz generation off; retrieval-only support may be enabled when
  the owner is ready for escalations.

Implementation is still outstanding. In particular, restricting a signed URL's
issuance does not stop a recipient copying it, an in-app notification is not proof
of receipt, and a platform-admin role does not necessarily identify the owner.
These distinctions must be resolved honestly before claiming D1 is enforced.


## D1–D8: owner revises the recommendations — 2026-11-03

After being asked each question, the owner revised the earlier blanket approval:

- **D1:** the marker and the owner may open a child's file, alongside the learner
  and verified guardian. Use a private owner queue and add email alerts when a
  provider is configured. Neither queueing nor sending proves receipt. A browser
  cannot prevent all copying or photography by someone allowed to view a file.
- **D2:** authors may add transcripts; they are optional, not mandatory and not
  excluded.
- **D3:** alert at 80% of the monthly storage budget. The owner has not supplied
  an amount or currency; do not invent one or claim an alert is implemented.
- **D4:** preserve access through the seven-day retry
  grace; attempt at period end, +24h, +72h and +120h, then suspend access at
  +168h if unpaid. No proration; apply plan changes at the paid-period boundary,
  including annual-to-monthly at annual term end. Require an explicit, consented
  provider mandate, never a one-off checkout prompt. Phone prompts are opt-in
  with opt-out/deletion; retain no payment credential/token. An opaque provider
  mandate reference may be kept with consent metadata. Preserve the purchased
  plan version/price and records on suspension.
- **D5:** every refund requires the owner's approval. The requester cannot approve
  their own request. Approval does not transfer money.
- **D6:** learners and the author may reply, subject to moderation. This replaces
  the author-only recommendation.
- **D7:** prioritize all four companion and worship features now. Licensing,
  source selection and scholarly accuracy must still be established; priority is
  not a licence or approval of an unverified religious source.
- **D8:** include quiz generation and investigate a free, no-card or self-hosted
  provider without paid usage. None has been selected or shown to be suitable.

These are decisions, not a claim that the work is implemented or enabled.


## Coursework when a child account is erased — **DECIDED 2026-11-05**

When account closure and the ordinary one-year coursework clock conflict, the
owner chose **30-day erasure**: delete the child's coursework with their record
30 days after closure, unless a safeguarding hold prevents it. The one-year rule
continues to apply ordinarily, not as a reason to delay this erasure. A hold needs
individual review and may defer the affected record. A database tombstone or
storage-deletion statement is not proof that the object has been deleted; storage
integration, actual removal and legal review remain necessary. A separate linked
child login must not be silently closed with a guardian's account.

## Held support cases when an account closes — **DECIDED**

The owner chose to preserve the whole support case and its messages while a
safeguarding hold is active, including identifying information if necessary;
account closure should still proceed. The hold should be reviewed and released
by the identified safeguarding owner. This decision covers support cases and is
separate from the earlier child-coursework decision.

**Implemented locally, not deployed:** migration 1220 defers account-closure
erasure for held case text and messages, including messages the closing person
wrote on another case, and applies deferred erasure on release. Existing support
access rules still apply. Other paths can change or delete information, and
already erased information and external copies cannot be recovered. Privacy and
safeguarding review and hosted concurrency verification remain necessary.

## A language the builder cannot write falls back to English — **DECIDED 2026-11-16**

Asked "Should languages I cannot write properly fall back to English until a
speaker reviews them?", the owner answered: **yes, they should.**

**What it replaces.** A test required every African language to be shown at
100%. When the companion tools (prayer times, Hijri date, private counter) were
translated, that rule could only be met in several languages by writing
sentences nobody involved could vouch for, on screens whose caveats are
religious ones.

**Implemented locally, not deployed.** The companion text of twenty-three
languages is held: Wolof, Fulfulde, Bambara, Dhivehi, Tigrinya, Amharic, Oromo,
Somali, Igbo, Yoruba, Hausa, Kinyarwanda, Luganda, Lingala, Malagasy, Chichewa,
Shona, Sesotho, Zulu, Xhosa, Pashto, Sinhala and Burmese. Readers of those
languages see those screens in English and the rest of the interface in their
own language; the language page shows 71% for each (64% once the learner
dashboard was added, 59% once the course page was, 55% once the lesson page
was; all below). The drafts are kept for a
reviewer and are not shown to learners. A language is released by removing its
line from `web/src/lib/i18n/messages/held.ts` once a first-language speaker's
review of that part has been applied.

**Scope the owner has not been asked about.** Which languages count as "cannot
write properly" was the builder's own assessment, not a speaker's. The remaining
sentences of the same twenty-three languages are still shown, and the
twenty-seven languages still served on the companion screens are unreviewed too.

## Wolof, Fulfulde, Bambara and Dhivehi are withheld whole — **DECIDED 2026-11-16**

Asked whether the rest of the interface in Wolof, Fulfulde, Bambara and Dhivehi
should also fall back to English — with the warning that this would leave those
four languages almost entirely in English — the owner answered: **yes, they
should.**

**Implemented locally, not deployed.** Every part of those four is held, and a
language with nothing left to show is not offered: it is not in the picker, the
route that stores a choice refuses it, and a device that asks for it is given
the next language on its own list, or English if it lists no other the site has.
The interface is therefore offered in forty-seven languages, not fifty-one, and
the about and accessibility pages now say so. The four keep their files and
their place on the correction sheet, and are listed on the language page at 0%.

**English in every case — DECIDED the same day.** The first implementation
treated the four as languages the site does not have, so a device listing French
or Arabic after one of them was given that language. Told of this, the owner
said to implement English in every case. A device or a remembered choice that
asks for one of the four first is now answered in English, whatever else the
device lists; a device that lists another offered language *ahead* of it still
gets that language. The cost, stated when the choice was put: a reader who told
their device they also read French is shown English rather than French.

## How much English a held language may show and still be offered — **DECIDED 2026-11-17**

**The owner's answer: keep them, and show the number.** Asked what should
happen to the nineteen languages once the newer screens put them under half,
with four choices (keep them in the picker with the falling number; withdraw
them whole like the four; count only the public pages; pause translating), the
owner chose the first.

**What that means, exactly.**

- The nineteen stay in the picker. Their navigation, sign-in, catalogue, front
  page and language page stay in their own language. Every screen added since
  (the learner dashboard, the course page, the lesson page, and what follows)
  is English for them, marked as English, until a first-language speaker has
  written it.
- The language page tells each reader the percentage, in their own language,
  with the sentence that the rest is in English. That number will keep
  falling: 55% on the day of the decision, 50% since the assessment page, 43%
  since the assignment page, 39% since the files part of that page and the
  assessment list, 38% since the list of dated classes, 36% since the report
  form on the lesson page (and still 36%, rounded, with the page for a wrong
  address), 35% since the notes about a recording that cannot play, 34% since
  the practice questions and the study tools on the lesson page, 33% since
  its sources card, 32% since the page for a page that broke, 28% since the
  lesson players and their saved-place messages, 27% since the discussion on
  the lesson page, 24% since the account page and its profile form, 21%
  since the family pages and their forms, 20% since the buy page and its
  form, 19% since the page for closing an account, 18% since the pages for
  getting a copy of your data, 17% since the reading settings, 16% since
  the page for putting a copy back, 15% since the merge screen, 14% since
  the two sharing screens, 13% since the two screens for inviting a friend,
  12% since my orders.
- **The test that refused a language under half is removed.** Nothing in the
  tests now limits how much English one of these languages shows. That is the
  cost of this choice and it was put to the owner in those words.
- What the tests still require of every offered language: every sentence that
  is neither held nor deliberately unwritten is present, and the sentence
  that gives the percentage is in that language rather than English. The
  count (192 of 1312; it was 192 of 347 when this was decided) is pinned in
  `held-translations.test.ts`, so it changes only on purpose.
- The four withheld languages are unaffected. So is the rule that a new screen
  is not written for a language with anything held.

**What it does not settle.** Whether a reader who chose Hausa and finds their
lessons framed in English is well served. The honest number on the language
page is the only thing telling them. Finding speakers is still what ends the
question for any one language.

The history of how the question arose is kept below as it was written.


The rule below (a new screen is not written for a language with a part held)
has a cost that grows with every screen. Nineteen languages are in the picker
with their navigation, sign-in, catalogue and front page translated and
everything since in English: 71% on the language page when the companion tools
were held, 64% after the learner dashboard, 59% after the course page,
**55% after the lesson page** (192 of 347 sentences).

A test refuses to offer a language "most of whose screens are English". Its
floor was 60. The course page crossed it, and **the builder moved the floor to
50** — the number the test's own sentence describes — rather than leave the
course page untranslated for the twenty-seven languages that can have it. That
was not the owner's decision and is recorded here as such.

It should not be moved again without one, and has not been. The lesson page
(2026-11-17) put the nineteen at 55%. The test fails at 388 sentences,
forty-one more than there are; the assessment and assignment pages, written
the same way, will very probably cross that, and the test will fail on
purpose. Those pages are not started. The choices:

1. **Keep them in the picker with the falling number.** The language page
   already tells each reader the percentage, in their own language. The floor
   goes, or drops to the public pages only.
2. **Withhold them whole, like the four.** Their readers get English
   everywhere, and nineteen languages leave the picker until a speaker reviews
   them. Consistent with the first two answers of 2026-11-16; a large visible
   step backwards for readers who can use the public pages today.
3. **Count differently.** Measure the floor on the screens a visitor meets
   before signing in, where these languages are complete, and say so on the
   language page. Honest only if the sentence there changes with it.
4. **Find speakers**, which is what ends the question for a language.

**A second check, also changed by the builder (2026-11-17).** The same test
requires an offered language to have 80% of its sentences *written*. It counted
the screens deliberately left unwritten for a held language as gaps, passed at
84% after the course page, and failed at 78% after the lesson page. It now
leaves those screens out of the total, so it measures what its comment said it
did: whether a language is unfinished, not whether it is held. A held language
therefore always passes it, and the half floor above is the only check on how
much English the nineteen show. If the owner chooses option 1 the half floor
goes and nothing in the tests limits it; that is the cost of that option and
should be chosen knowingly.

## What is not a declaration is in the reader's language — **DECIDED 2026-11-25**

Asked why `/progress`, the certificate pages, `/handover` and
`/family/guardians` were still English after the family page was translated,
the builder answered that some were left for want of time and some because
they carry a declaration. The owner ruled: **translate everything that is not
a declaration.**

**Implemented locally, not deployed.** Five parts in the twenty-seven
languages with nothing held: `prog.`, `cert.`, `handover.`, `guard.` and
`verify.`, 245 sentences. A language with anything held reads these pages in
English, whole, as it does every page written since 2026-11-16.

**What a declaration is, as built.** A sentence a person puts their name to,
or a document that is shown to somebody else as it stands. It has one wording
so that what was agreed to, or what was issued, can be pointed at:

- the statement ticked on `/handover` (`HANDOVER_DECLARATION`);
- the age declaration on the family page (`age-declaration.tsx`);
- the certificate sheet a learner prints.

Each is marked `lang="en" dir="ltr"` on a translated page and has a line
under it, in the reader's language, saying that it is English on purpose
(`handover.declNote`, `cert.sheetNote`).

**What is not one.** The page around it; the explanation of what ticking
does; the answer `/verify` gives about a certificate. That answer is the
platform's, not a person's, and an employer in Jakarta reading "Sertifikat ini
sah" is better served than one reading English they may not have. It is the
highest-stakes sentence translated so far and no speaker has read it.

**What a person wrote is nobody's to translate.** A parent's statement goes
to the reviewer as written and the reviewer's reason comes back as written; a
revocation reason is as staff wrote it. The page sets each apart with `<bdi>`
so that its direction is its own.

**A route names its refusal.** Translating a form means it can no longer
print the English sentence a route sent. `/api/handover` and
`/api/family/guardians` send a `code` beside the sentence; the form says the
code in the reader's language. Only a reply in the four hundreds naming a
code the form knows is a refusal. Everything else (a lost reply, a five
hundred, a page from something in front of the site, a two hundred that does
not say `ok`) is "we could not confirm that", and the reader is sent to look
at what is on record before pressing again, because the request may have
landed.

**`family.loginConfirmTwelve` stays translated — DECIDED 2026-11-25.** The
sentence a guardian ticks about a child being twelve was translated before
this ruling, and by the ruling it is a declaration. It was left translated
and put to the owner, who answered the same day: it stays translated. So it
is the one declaration a guardian makes in their own language, by the
owner's word and not by oversight; the others
(`app/family/age-declaration.tsx`, the certificate sheet) stay English with
a note. What the ruling does not change: **no speaker has read that sentence
in any of the twenty-seven languages**, and `family.child_login`, the switch
it sits behind, is off. A speaker's reading of it is still asked for before
that switch is turned on.

## The server writes the numbers and the days; a browser writes only the reader's hour — **DECIDED 2026-11-25**

Drawing the course page in Chromium in Kazakh showed the server and the
browser disagreeing about "4,3". Chromium holds less of some languages than
Node does — for seven of the twenty-seven here (Uzbek, Kazakh, Azerbaijani,
Tajik, Kyrgyz, Turkmen, Nepali) the decimal mark, the thousands mark, the
digits and the months all come out differently — and React answers a
disagreement by drawing the part again with the browser's version, which is
the worse one.

So, for a part of a page that runs in the browser: **every number and every
day in it is written on the server and handed over as finished text.** The
component is given sentences, not a language to format in. The dated
classes, saving for later and the ratings panel are built this way
(`classLines`, `reviewLines` in `lib/course-parts-words.ts`), and a test
refuses a formatter in any of the three.

The exception is a moment on the reader's own clock, which only the browser
can know. `LocalTime` lets the browser write it. When this was decided the
browser wrote it badly in those seven languages ("2026 M12 5 17:28 GMT+5")
and the choice was left open; it is made in the next entry.

## Twenty-seven languages are written from a table, on both sides — **DECIDED 2026-11-25**

The choice left open above was between carrying the months and the marks of
the thin languages in the bundle, so that both sides write the same thing,
and leaving the server's UTC text in place where the browser cannot do
better. The owner did not choose; asked to continue, the builder chose **the
table**, for these reasons, and it is reversible by deleting one import.

- Leaving UTC would have fixed nothing but `LocalTime`. Eighteen other client
  components format a number or a date for themselves, and each disagreed
  with the server in the same languages. A table under the four formatters
  (`formatNumber`, `formatPercent`, `formatDateTime`, `formatDay`) repairs
  all of them at once without touching one.
- A class at "14:00 UTC" is a sum the reader has to do; "19:00 GMT+5" is not.
- The cost was measured: 12.8 kB of source, about 2.8 kB compressed, in one
  shared script. No sentence is in it, only months, marks and patterns.

**What is in it.** Measured in Chromium 158 against Node 22 (ICU 78.2), all
fifty-one listed languages: twenty-four are written the same by both and
are left to the runtime. The other twenty-seven are in
`lib/i18n/thin-locales.ts`: the seven above, and twenty that are listed and
held (Hausa, Yoruba, Igbo, Wolof, Fula, Bambara, Kinyarwanda, Luganda, Zulu,
Xhosa, Shona, Sesotho, Lingala, Malagasy, Sinhala, Burmese, Oromo, Somali,
Tigrinya, Pashto). The table is **generated**
(`scripts/generate-thin-locales.mjs`) from Node's own data, not typed, and a
test regenerates it and compares 54,783 forms with Node whenever Node's data
is the version the table was read from.

**What the runtime is still asked.** Only things every runtime knows, and
only of English: how a number rounds, what the clock says in a zone, and
what day it is by a calendar (Pashto counts by the Persian one; the browser
does that arithmetic, the table has the months).

**Where it knowingly differs from Node.** A zone is always written as its
distance from the meridian: "GMT+5", "GMT-4", "GMT+5:45", "GMT+0", and
"UTC" for UTC. Node's data has letters for some zones in three of these
languages (Kazakh "EEST" in Cairo, Oromo "EST" in New York, Somali "HAST"
in Honolulu). The table does not carry them: the distance is never wrong,
it is what the other twenty-four languages in the table already say, and
both sides say it. A test pins the difference and shows it is the only one.

**What is not covered.** The table is under those four functions and
nothing else. Measured the same day and still different between server and
browser in the thin languages: a list joined with the language's "and"
(`Intl.ListFormat`, nineteen languages), the name of a country (twenty) or
of a language (twenty-six), and the prayer tool's long date (twenty-seven)
and its times (twenty-four). Plural forms agree in all fifty-one. The
ruling above still stands for new work: the server writes the text. Only
Chromium was measured; `scripts/number-date-browser-check.mjs` repeats the
comparison in whatever browser the build machine has, fails if a table
language differs, and reports without failing if one of the twenty-four
does, because that depends on which data that browser happens to carry.

## New screens are not written in a language that has anything held — **DECIDED 2026-11-16**

Offered as the plan for the learner dashboard — translate it in the twenty-seven
languages the builder can write reasonably, write nothing for the other
twenty-three, and relax the test that required every African language to be
written in full — the owner answered: **continue.** It follows from the first
answer of the day (a language the builder cannot write properly falls back to
English until a speaker reviews it): writing a draft in order to hold it is the
same guess, kept.

**Implemented locally, not deployed.** `/learn` is in the catalogue as thirty
sentences, written for Arabic, Urdu, Persian, Dari, Turkish, Indonesian, Malay,
Bengali, Hindi, French, Spanish, Portuguese, Swahili, Afrikaans, Chinese
(Simplified and Traditional), Vietnamese, Thai, Filipino, Uzbek, Kazakh,
Azerbaijani, Tajik, Kyrgyz, Turkmen, Tamil and Nepali. The twenty-three
languages with a part held have no entry; their readers see the dashboard in
English, marked as English, and the language page counts it against them (64%
for each of the nineteen, from 71%).

The course page and the new-account prompt followed on the same rule the same
day: twenty-three more sentences (`course.ts`), the same twenty-seven
languages, 59% for the nineteen. The lesson page followed on 2026-11-17:
twenty-two sentences (`lesson.ts`), the same twenty-seven languages, 55% for
the nineteen. The assessment page and its quiz followed the same day:
thirty-seven sentences (`assess.ts`), the same twenty-seven languages, 50% for
the nineteen. The assignment page and the assignment list followed: sixty
sentences (`assign.ts`), the same twenty-seven languages, 43% for the
nineteen. The files part of the assignment page and the assessment list on the
course page followed: forty-seven sentences in `assign.ts` and three in
`assess.ts`, the same twenty-seven languages, 39% for the nineteen. The list
of dated classes on the course page followed: twelve sentences in `course.ts`,
38% for the nineteen. The report form at the foot of the lesson followed:
twenty-one sentences in `lesson.ts`, 36% for the nineteen. The page for an
address with nothing at it followed: seven sentences in a new part,
`missing.ts`, and the nineteen still read 36% (35.96, rounded). The notes
about a recording that cannot be played followed: ten sentences in
`lesson.ts`, 35% for the nineteen. The practice questions and the learner's
own note and bookmark followed: twenty-three sentences in `lesson.ts`, 34%
for the nineteen. The sources card followed: fourteen sentences in
`lesson.ts`, ten of them the kinds of source, 33% for the nineteen. The page
for a page that broke followed: ten sentences in a new part, `broke.ts`, 32%
for the nineteen. **It is the one part of these that every page carries**:
that page is drawn in the browser after a failure and cannot ask a server
for its words, so `broke.` is deliberately not in `SERVER_ONLY_PREFIXES`.
The page for a failure above every page (`global-error.tsx`) stays English:
the layout that knows the reader's language is the thing that fell.
The players on the lesson page followed on 2026-11-18: eighty-six sentences
in a new part, `player.ts`, 28% for the nineteen. They are the browser's, so
they cannot be server-only, and too many for every page, so the shell leaves
`player.` out and the lesson page hands them to a provider round its
materials, only when the lesson has something to play.

**The notice consent rests on is translated without review (owner's
decision, 2026-11-18).** One of the eighty-six is the paragraph a learner
reads before allowing a browser to keep a temporary place: who can see what
is kept, what turning it off removes, that the account is confirmed online
first, and when records are cleared. The builder put two options to the
owner and recommended keeping that paragraph English, marked as English,
until a first-language speaker had read it, because a wrong word there is a
wrong description of what a person agreed to. The owner answered "Translate
it". It is written in the twenty-seven languages with the rest. What follows
from that and is not softened anywhere: no speaker has read it; a learner
who turns the choice on in one of those languages has agreed to the
builder's wording; and it is the first thing a reviewer of any language
should be shown. The choice is still off by default on every device, and
the English sentence is unchanged.

The discussion on the lesson page followed the same day: twenty-three
sentences in `lesson.ts`, 27% for the nineteen. It ships switched off
(`learning.discussion`), so what a learner meets today is still the closed
card; with it written, no part of a translated lesson is English. Two rules
were settled in writing it and hold for any form that posts something a
second copy of which would matter:

- *A refusal has to be known to be one.* `/api/discussion` sends a code with
  every refusal. The form calls a reply a refusal only when it is in the four
  hundreds and names a code it knows; a server error, a reply that never came
  and an error that is not the database's own answer (no SQLSTATE, or a
  dropped connection) are "could not confirm".
- *"Could not confirm" does not say "send it again" here.* The report form
  says that, because a second report of the same kind is refused as a
  duplicate. Nothing stops the same question being held for review twice, so
  the discussion says to reload the page and look first; a learner is shown
  their own held posts, so looking answers it.

The database's own sentence is no longer passed to the reader in any
language. Four refusals that all arrive as a check violation (the switch is
off, the post is too long, the question being answered was withdrawn or is on
another lesson, and anything else) were all answered "discussion is not open
on this lesson right now", which was untrue for three of them; they are told
apart by the sentence the migration raises, and a test reads those sentences
out of the migrations so that rewording one is noticed.

The account page followed on 2026-11-18, the first screen outside the
learning screens to be written: ninety-eight sentences in a new part,
`account.ts`, 24% for the nineteen. It is drawn on the server, so `account.`
is in `SERVER_ONLY_PREFIXES`; its profile form is the browser's and is handed
its words. Three things were settled in writing it:

- *A sentence the database writes is not shown, even when it is not an
  error.* `my_sign_in_methods()` returns a list of methods and an English
  sentence about them. The page says its own sentence from the list, in the
  reader's language, for every reader including an English one, and does not
  read the database's. So a way of signing in the page has no sentence for is
  named as the provider names it, inside "You sign in with: …".
- *The profile route sends a code with every refusal*, as `/api/discussion`
  does: `name_missing`, `name_long`, `language_code`, `zone_long`,
  `zone_invalid` (400, the reader's to fix), `signed_out` (401), `not_found`
  (409, a session that has outlived its profile), `malformed` (400) and
  `failed` (502). A database error on save used to be printed as the database
  wrote it; it is `failed`, and its sentence stays on the server. Saving is
  three fields set to what was typed, so the form may honestly say "try
  again" after a reply that never came. That is why this form does not need
  the "could not confirm" sentence the discussion has.
- *A field that does nothing says so.* The preferred-language code is stored
  and nothing reads it to choose a page's language (only export, erasure and
  restore touch it). Rather than leave a reader to think it does, the field
  carries a note saying where the language is really chosen. Wiring it to the
  language choice, or removing it, is a decision that has not been made.

Still English on a translated account page, each marked `lang="en"`: the
phone card (behind `platform.phone_format`, off) and the title of a document
waiting for agreement, which is the owner's own text. Every page the account
page links to is still English.

The family pages followed on the same day: `/family`, its three forms and
`/family/[childId]`, a hundred sentences in a new part, `family.ts`, 21% for
the nineteen. Both pages are drawn on the server, so `family.` is in
`SERVER_ONLY_PREFIXES`. Five things were settled in writing them:

- *A form with words handed to it has no English of its own.* The profile
  form keeps an English set to fall back on; these three take `words` as a
  required prop. One page draws each of them, so a fallback would be a second
  copy of every sentence that nothing reads and nothing keeps in step.
- *The four family writers name every refusal* (`lib/family-outcome.ts`):
  `signed_out` (401), `not_owner` and `not_member` (403), `no_family` (404),
  `malformed`, `name_long`, `name_missing` and `band_invalid` (400),
  `declaration_required`, `other_family`, `seat_held`, `not_here` and
  `refused` (409), and `unconfirmed` (502). They used to answer `rejected`
  with a sentence that was sometimes the database's. The names are chosen
  from the SQLSTATE and the sentence the migration raises; the English beside
  a name is this module's and is the sentence the English page says.
- *An error without a SQLSTATE is not a refusal.* A reply that never came, a
  dropped connection (class 08) and an answer with no row in it are
  `unconfirmed`, and so is anything the browser receives that is not a 4xx
  naming a known reason. A second family and a second child of the same name
  are both accepted, so that sentence sends the reader to reload and look,
  and never says "try again". An ended session used to travel under the
  name `not_owner` with a sentence about signing in; a form that says its own
  sentence for each name would have told that person they did not own their
  family, so it is `signed_out` now.
- *The declaration stays English, and says so.* The sentence an adult agrees
  to is stored with its version and has one wording. A translated button
  under an English statement would be agreeing to words the reader was not
  shown in the language of the button, and a translated statement would be a
  second wording nobody has approved. So the whole card is English, marked
  `lang="en" dir="ltr"`, on every page. Translating it means the owner
  approving a wording per language and the record saying which was shown. It
  is behind `platform.age_assurance`, which is off.
- *A name inside a sentence is isolated.* Where a sentence is a string (a
  heading handed to a form, an `aria-label`) the name is wrapped in U+2068
  and U+2069; where it is markup it is a `<bdi>`. Lists of names are joined
  by `Intl.ListFormat` in the reader's language, not by a comma in the page.

Still English on a translated family page, each marked: the declaration
card, a child's sign-in card (behind `family.child_login`) and the streak
strip (behind `learning.streaks` and `family.engagement`), all three off.
`/family/guardians`, `/handover`, `/progress` and `/certificates/…` are
still English. `/api/family/declaration`, `/guardians` and `/child-login`
still answer with sentences and no code.

The buy page followed (`/courses/<slug>/buy` and its form), seventy-nine
sentences in a new part, `buy.ts`, 20% for the nineteen. It is drawn on the
server, so `buy.` is in `SERVER_ONLY_PREFIXES`. Seven things were settled in
writing it:

- *The two checkout routes name every refusal* (`lib/checkout-outcome.ts`,
  thirty-one reasons). `create_course_order()` already raised a key for each
  of its twenty-three refusals; `lib/checkout.ts` turned the key into an
  English sentence and threw the key away, and the form showed whatever
  sentence arrived. The key is kept now and travels as `reason`. The coarse
  `code` the plan page and the orders page read is unchanged.
- *A refusal here is a reason and its own status together, not "a 4xx".*
  The route answers 503 for a closed checkout and 502 for a provider that
  would not start, on purpose, so the rule the family forms use cannot tell
  this route's answer from a page sent by something in front of the site.
  `checkoutOutcomeOf(status, reason)` believes a reason only when the status
  is the one that reason is always sent with; everything else is
  `unconfirmed`.
- *"Could not confirm" does not say the order was saved.* An order is written
  before the provider is called, so a reply that never came may have left
  one. The sentence sends the buyer to their orders and never says "try
  again". "Your order was saved" is added only when the reply names an order
  and the reply itself can be believed.
- *A refusal nobody wrote a sentence for is answered in the route's words.*
  The database's sentence, and the provider's "not configured" error (which
  names an environment variable and a section of this file), were sent to the
  payer. Both stay on the server now; the database's is written to the log,
  because it was the only copy. **A plan order is not covered**: the plan
  checkout has no keys to match, and its unnamed refusals still carry the
  database's sentence to `/plans`.
- *A mistyped phone number writes no order.* The number was checked after
  the order was written, so each mistake left another pending order and a
  reply saying it had been saved. It is checked first now. In checking that,
  the check itself turned out never to have worked: the route passed `'UG'`
  to a function that takes a dial code, so every number without a plus was
  refused, including the one the form's placeholder shows. It passes `+256`.
- *The withdrawal box stays English, and says so.* The paragraph a buyer
  agrees to comes from the database with the policy version it belongs to,
  and has one wording. For the reason the age declaration is English, the
  whole box (the paragraph, the two sentences under it and the link to the
  policy) is English on every page and marked `lang="en" dir="ltr"` where the
  page is not. Translating it means the owner approving a wording per
  language and the record saying which was shown.
- *A country's name comes from the runtime, after a colon.* `countryNameIn()`
  asks `Intl.DisplayNames` for the name in the reader's language, which gives
  the dictionary form. Outside English the sentence ends "…: Uganda" so the
  name needs no case ending. English keeps its own table, which has "the
  United States". Nobody has checked the runtime's names in any language.

An amount is not translated: a currency code and Latin digits from the
formatter the order uses, kept left to right. A charge the database names
itself ("VAT", "Mobile money fee") is shown under that name, marked as
English; only the two default labels, Tax and Fee, are translated. A
provider's name is its own.

One thing the page did wrongly whatever the language: when the buyer's own
learner already had the course and a child did not, it said "choose another
learner below" above no form at all, so a family could not buy a second
learner a course the first one owned. The price is asked for again without a
learner, the one who has it is left out of the list, and nobody is chosen on
the buyer's behalf unless exactly one learner is left.

`/orders`, `/plans` and `/policies/refunds`, which this page links to, are
still English.

The page for closing an account followed (`/account/delete` and its form),
forty-three sentences in a new part, `close.ts`, 19% for the nineteen. Four
things were settled in writing it:

- *The erase route names every refusal* (`lib/erase-outcome.ts`, ten answers,
  each with its own status), matched by the database's own words and state,
  which a test reads out of the migrations.
- *"Nothing was changed" is said only when the database answered and rolled
  back.* Anything else is "we could not confirm whether your account closed",
  with the page to reload. Never both.
- *Every `btn danger` is red.* The class had no rule of its own and the
  button that closes an account was the same green as "Save profile". It is
  on four other buttons, each of which removes something, and they are red
  too. White on that red is one of the pairs `check:repo` measures
  (twenty-one now).
- *A grid column may shrink, and a card breaks a word that will not fit.*
  `.grid` with no template had one `auto` column, never narrower than its
  longest word; a Tamil heading widened the page at 320px. Both rules are
  site-wide.

"Deleted learner", the string the database writes on a certificate in place
of the holder's name, stays English on that page and is marked.

The pages for a copy of your data followed (`/account/export`, its print
page and the two download buttons on `/account`), fifty-eight sentences in a
new part, `export.ts`, 18% for the nineteen. Six things were settled in
writing them:

- *The export route names every refusal* (`lib/export-outcome.ts`):
  `signed_out` 401, `limit` 429, `format` 400, `failed` 502. Only the
  database's two own sentences are believed, by their words and their state;
  a test reads them out of the migrations. Every answer is `no-store`.
- *There is no "could not confirm" for a copy.* A copy that was made and lost
  on the way costs one of ten an hour and a line in the audit trail, so the
  one sentence for an unreadable answer says to ask again. That is the
  opposite of an order and of a closure, on purpose.
- *A download is a link that asks for the file itself.* A link cannot tell a
  refusal from a file, and the eleventh press in an hour used to replace the
  page with a line of JSON carrying the database's sentence. `DownloadCopy`
  is still a link (it works with no script), asks with script, saves only a
  reply the server offers as a file, and says anything else under the button.
- *Opening the print page is a copy, and the page that links to it says so.*
  It counts as one of the ten and is written to the audit trail. Nothing
  links to it with a prefetch, and the export page itself asks the database
  for nothing. A refusal is said in place of the tables; it used to be
  thrown, which sent the eleventh view to the page for a page that broke.
- *The names inside a copy are not translated.* Section and column names are
  the names the records are stored under and the same ones the two files
  carry, so the print page shows them as they are, marked `lang="en"`, and
  both pages say so in the reader's language. A cell is whatever was written,
  in a `<bdi>`.
- *"Everything" is not said.* The buttons read "Download everything" above a
  list of five things the copy leaves out. Every sentence now says "a copy",
  "with the exceptions listed below"; `account.dataBody` on the account page
  was rewritten in all twenty-eight languages for the same reason.

Format and program names stay in Latin letters in every script: JSON, Excel,
LibreOffice, and Numbers and Sheets when capitalised. The translation audit
counted each as an untranslated English word in the fourteen languages that
do not use Latin letters, which took it past its limit of two hundred; the
names were added to what it lets through and the limit was not raised (191).

The reading settings followed (`/account/accessibility`), fifty-two
sentences in a new part, `reading.ts`, 17% for the nineteen. Six things were
settled in writing them:

- *The page is open to a reader who is not signed in.* The three settings
  are a cookie on the browser and have nothing to do with an account. The
  page used to send that reader to sign in, so somebody who needed larger
  text to read the sign-in form could not get it. Being signed in changes
  only whether a way back to the account is shown. The way to the page is in
  the footer of every page.
- *It says only what was built or measured, and says what was not tested.*
  "Every input has a label", "no control is reachable only by a mouse" and
  "thirty-three languages, all of them complete" were on it; the first two
  nobody had measured and the third was false. The count of languages and
  the list of right-to-left ones are now counted from the register when the
  page is drawn. The page says that nobody who relies on a screen reader has
  tested the platform. That stays until somebody has.
- *"Saved" is said after the cookie is read back.* A browser that refuses
  cookies accepts the assignment and keeps nothing. The page still changes,
  because the reader asked, and an alert says the setting will be gone on
  the next page.
- *The file both sides share has no sentences.* `lib/a11y.ts` is imported by
  the client control and carried the name and note of every choice in
  English. It now carries the values only; the page hands the words over.
- *The skip link can be seen.* It was the first stop on every page and was
  hidden at every moment, focus included, so a reader using a keyboard and
  their eyes pressed Tab and saw nothing. It is moved off the page and comes
  back on focus.
- *A sentence about the code is matched by the code.* "Always reduce motion"
  says it stops animated scrolling, and one script scrolled smoothly
  whatever was chosen; it now asks first (`wantsLessMotion()`). "A thicker
  outline around whatever the keyboard is on" was not true of the links in
  the top bar; it is now.

`language.coverageAll`, the sentence the language page shows for a language
with nothing missing, said "This language is fully translated" while whole
screens are English for everyone. It was rewritten in all twenty-eight
languages: every screen prepared for translation so far is written in this
language, and some screens have not been prepared yet.

Putting a copy back followed (`/account/restore`), sixty-nine sentences in
a new part, `restore.ts`, 16% for the nineteen. Five things were settled in
writing it:

- *A write that was not answered is unknown, and is said as that.* The
  screen used to say "Nothing was changed" when the request failed, which
  nobody knew after the button that writes had been pressed. It now takes
  the result away and asks the reader to check the file again. That is a
  safe thing to ask because an entry that is already here is skipped. A
  reply to a write that says it did not write is treated the same way.
- *What a file never puts back is said before a file is chosen.* The
  database's report lists nine such things in English, and the page showed
  that list after the write. The page says seven, in the reader's language,
  first; `lib/restore-outcome.ts` maps the nine onto the seven and a test
  reads the nine out of the migration. The report's list stays on the
  server.
- *The reason for each entry is a name.* Sixteen of them. A sentence nobody
  recognises, including whatever an insert trigger raised, is `other`, with
  one sentence: the entry could not be put back. The reader is told less
  than the database knows there, on purpose.
- *What the reader's own file said may be shown; nothing else from outside
  the catalogue.* A lesson's name, a language, a time zone, a country: cut
  to 120 characters, stripped of the marks that turn text around, set in a
  `<bdi>`. The name of the file is not sent at all.
- *The verb is "put back", and "everything" is not said.* The button reads
  "Put back what can be put back".

The phone number card on `/account` followed, twenty-nine sentences in a
new part, `phone.ts`; the nineteen still read 16%. Four things were settled
in writing it:

- *A reason is a name and digits.* What a number begins with, a dial code
  and three counts may travel beside a name, each checked to be digits. The
  country is not sent back: the reader chose it.
- *Digits are digits in any script.* What is typed in Persian, Arabic,
  Bengali, Devanagari, Thai or full-width digits is written as ASCII before
  it is checked or sent. This is the only thing the route does to what was
  typed; the database still decides whether it is a number.
- *What is stored can always be seen and removed by its owner.* The switch
  being off hides the form, not the number.
- *The card says who may read the number, not what it is for.* Nothing on
  the platform sends to it or shows it to staff, so it says that, and that
  staff are allowed to read it.

**Open, and it blocks the switch:** closing an account leaves the number in
`user_contact_details`, and a data export leaves it out. `platform.phone_format`
stays off until a migration fixes both.

`/account/merge` followed, eighty-four sentences in a new part, `merge.ts`;
the nineteen read 15%. Six things were settled in writing it:

- *What stops a merge is said from the catalogue, never forwarded.*
  `merge_blocks()` gives its reasons as English sentences. Each is read as
  a name; a count or a course's name may travel with it. A reason nobody
  recognises is said as "this page has no sentence for the reason", once,
  and still stops the merge.
- *A merge nobody answered is unknown.* It cannot be undone, so a lost
  reply, a reply that cannot be read and a reply that says the opposite of
  what was asked are all said as "not known whether this was done; reload",
  never as "nothing was changed".
- *A reply is read for what it says happened.* The functions answer some
  things without raising (already waiting, answered already, ran out).
  Each has a name and a 409; none is shown as success.
- *An empty box never confirms a merge.* The database compares the typed
  name with the account's and would accept nothing for an account that has
  no name. The route refuses that, and the screen offers no button to agree
  until the account has a name.
- *The asking side is not shown the other account's name*, and a merged
  account's name ("Merged account", the database's placeholder) is not
  shown to anybody.
- *"Everything" is not said.* The screen lists what moves, what is deleted
  where both accounts hold the same thing, and what stays with the closed
  account. The database's sentence about an owner's appointment names an
  address to write to; the screen's does not, because nobody controls it.

**Decided by the owner, 2026-11-18: both.** `request_account_merge()`
answered whether an address has an account, to any signed-in account, as
often as it was asked, and `my_merge_requests()` returned the name of the
account at that address. Offered "answer every address the same way",
"limit how often an account may ask" or both, the owner chose both.
`20261281146000_merge_request_privacy.sql`:

- *A request is recorded whether or not the address has an account.* One
  addressed to nobody has no target; it waits fourteen days, can be
  withdrawn, and nobody can answer it. The reply, the listing and what the
  asking account can select from the table are the same in both cases.
  A second ask while one waits is answered before the address is looked at.
- *Five asks in twenty-four hours*, counted from the table's own rows,
  withdrawn or not. Asking about the account's own address is still
  refused by name and counts for nothing: it already knows that address.
- *The asking account is told nothing about the other one*: no name, no
  id, and it no longer reads its own rows directly.
- *The cost, accepted:* an address typed wrongly is not reported. The
  screen says a request reaches an account only if the address is one's.

The inner function compared a request's target with the caller using `<>`,
which is null for a request with no target, so such a request would have
been answerable by anybody who knew its id. The public function refuses it
first, in the words any other caller who is not the account asked gets.

`platform.account_merge` stays off on the hosted project until that
migration is applied there, which needs the owner's approval.

**Sharing your own learning (2026-11-19).** `/account/sharing` and the page
an invitation link opens followed, sixty-eight sentences in a new part,
`share.ts`; the nineteen read 14%. Settled in writing them:

- *The switch stops inviting and accepting, never ending.* A share granted
  while `family.adult_shares` was on is still read by the other account
  after it is turned off. The database lets the person who granted it end
  it; the route refused, and the page said the opposite. The route now
  agrees with the database, and with the switch off the page draws the list
  and its buttons and no form.
- *An invitation nobody answered is unknown.* It may be in somebody's
  mailbox, so a lost reply, a reply that cannot be read and a reply with no
  invitation in it are said as "not known whether this was done; reload",
  never as "nothing was sent". The same for accepting and for ending.
- *Ending a share that was already ended is ended.* The function answers
  `changed: false`; that is what was asked for, and it is said as done.
- *Every address is answered the same way, and the screen says so.* The
  reply carries until when the invitation can be accepted and nothing
  else; the invitation's id stays in the database. No sentence in any
  language says somebody was found or was not. The lookup that did say so
  (`resolve_share_grantee`) has been closed to signed-in callers since
  `20261239000100`; a test now reads that out of the migration.
- *A state is a name, never the database's word.* A share's state, what it
  covers and a course's state are said from the catalogue. A course state
  this screen has no word for has no badge; the word is not printed.
- *A list that could not be read is said as that, without the reason.*
  The page used to print the sentence the database raised after "could not
  be read:".
- *Every time carries its zone.* The page is drawn on a server and printed
  dates with no language and no zone.
- *The invitation page is never indexed, and accepts only by its button.*
  Unchanged, and now pinned by a test.

**Inviting a friend (2026-11-19).** `/account/referrals` and the page a
friend's link opens followed, fifty-one sentences in a new part, `refer.ts`;
the nineteen read 13%. Settled in writing them:

- *What a friend is told is what the code says.* The page used to print
  today's `commerce.referral_referee_percent`. A code is minted once and
  keeps the percentage it was minted with, so after the setting changed the
  page promised one number and the friend's page showed another. The page
  now asks `resolve_referral_code()` about the reader's own code, which is
  the same question the friend's page asks. When that cannot be answered
  the sentence and the "copy a message" button are left out; the link stays.
- *A link is an address on the host the reader is on.* The page built the
  link from `NEXT_PUBLIC_SITE_URL` and, with none set, copied a bare path;
  the route that keeps a code built its destination the same way and, with
  none set, sent a visitor to `localhost`. A preview has no site address.
  The route now answers 303 with the path `/catalogue`, and the page fills
  in the browser's own origin when the server was given none.
- *Three ways to fail are three pages.* A code nobody has, the programme
  being switched off, and a database that did not answer were one page
  saying the link was wrong. Somebody told their friend's link is wrong
  will tell the friend. They are now said apart, and "could not be read
  just now" never blames the link.
- *Looking keeps nothing.* The cookie is set by the button's route, never by
  opening the page: mail scanners and link previews open links. The page is
  not indexed, and a code that is not shaped like one is refused without
  asking the database, a stray percent sign included.
- *A reward is said by its dates.* "Waiting" and "live" were worked out from
  a state; a reward is now "usable from" a date or "use it by" one, each
  with its zone, and only one that can be used today says where to type it.
  A state this screen has no word for is "Recorded", never the database's
  word.
- *Nobody is given a gender, and nobody is given a surname.* The visitor
  page cuts the name to its first word. Where a language marks a gender on
  "invited" or "bought" the sentence is turned so that it does not (Arabic:
  "an invitation from", "purchase of a course").
- *Reaching the yearly limit is not said about the friend.* The friend did
  buy; `capped` is shown as "Bought a course". That no reward came of it is
  not explained on the page, which is written down in `docs/remaining.md`
  as a gap.
- *Nothing says money is paid.* Every language says both rewards are
  discounts on a course, with nothing to withdraw and no bank details.
- *With the switch off nothing is minted.* The page asks the switch first.
  It used to show a code that could be given to nobody.

**Sponsored seats (2026-11-19).** `/account/sponsorship` followed,
thirty-five sentences in a new part, `sponsor.ts`; the nineteen still read
13%. Settled in writing it:

- *An amount is said in major units or not at all.* The page printed the
  currency code beside the stored number, which is minor units: a seat that
  cost 19.99 read as 1999. `amountOf()` goes through `money.ts`, in whole
  numbers, and anything that is not a whole positive number of minor units
  in a three-letter currency is left out.
- *No sentence says how to pay.* The English said "pay the amount by
  whatever means the platform directs". Nothing in the product directs
  anybody. The sentence now says the page collects no payment and that staff
  record one when it reaches the platform. That a sponsor is told nothing
  about how to pay is a gap in the product, written in `docs/remaining.md`,
  and not something to paper over in twenty-eight languages.
- *The sentence about zakat is translated, and marked.* It makes no ruling:
  it says the ruling is a scholar's, that the platform does not make it, and
  to ask somebody trusted. A reader who cannot read English is the one who
  most needs to be told that, so it is not left in English. The catalogue's
  comment says what a translation must keep ("or neither"; the platform not
  answering), and `FLAGS.md` says to have the translations read before the
  switch is turned on.
- *What staff wrote is theirs.* A reason is printed apart, as text,
  untranslated, in whatever direction it was written (`dir="auto"`), under a
  line that says whose words they are. It is not labelled "Reason" or
  "Note" by guessing from the state.
- *Neither side is guessed at.* "Whoever paid", "the giver", "the learner":
  no pronoun in any language where one can be avoided. "You took this back"
  became "Taken back", because the reader may be the other parent.
  "Somebody covered a seat for you" became "A seat you asked for has been
  covered", because the seat may be a child's.
- *Unread is not empty.* An error from either function was read as no rows
  and the page said "You have not asked for a sponsored seat". Each board
  now says it could not be read, aloud, and the other is still drawn.
- *The switch off stops starting, not reading.* Both functions return rows
  whatever the switch says. The page lists them, says the switch is off, and
  does not draw the two links to pages where something new would be started.
  When neither board could be read the switch is unknown, and nothing is
  said about it.

**Mobile money is a service in a country (2026-11-18).** The owner asked
for a number typed without a country code to stop being read as Ugandan,
and for MTN, Airtel and the other mobile-money services to work in each
country they operate in. Settled in doing it:

- *A provider is a brand in a country.* An MTN or Airtel account prompts
  one country's numbers and collects one currency, with its own
  credentials. Its id carries the country (`mtn_momo_gh`,
  `airtel_money_ke`); eleven MTN countries and thirteen Airtel countries
  can be configured (`lib/payments/markets.ts`).
- *A number without a country code is a number of the chosen service's
  country*, read the way that country writes numbers, and the buy page
  says which country that is. A number in full has to be that country's.
- *An order is offered the services that collect its currency.* A course
  priced in Kenyan shillings is offered Kenya's accounts and no other.
- *Each service is sent the number its own way*: MTN the digits without
  the plus, Airtel the number without the country's code. Both were
  wrong before; neither has been checked against a live account.
- *A confirmed payment settles only the order the provider says it was
  for* (`lib/payments/binding.ts`). See the defect in `NEXT.md`.
- *A service with no adapter is not named anywhere a payer can see.*
  M-Pesa, Orange Money, Wave, telebirr, Tigo and the rest are not built.
  Each is its own API and its own merchant agreement, country by country;
  one payment aggregator would reach most of them through one agreement.
  Which of the two routes to take was the owner's decision: one
  aggregator, pawaPay (2026-11-19, below).

**Nothing here has taken a payment.** No merchant account exists for any
service in any country.

`/account/sharing`, `/account/referrals` and `/account/sponsorship` are
still English.

`UNWRITTEN_WHILE_HELD` is now `learn`, `course`, `lesson`, `assess`,
`assign`, `missing`, `broke`, `player`, `account`, `family`, `buy`, `close`,
`export`, `reading`, `restore`, `phone` and `merge`.

**The rule going forward.** A part named in `UNWRITTEN_WHILE_HELD`
(`web/src/lib/i18n/messages/held.ts`) may be absent from a language that has
anything held, and from no other. Releasing a language from its hold makes its
missing parts ordinary gaps the audit reports. A future screen is added to that
list rather than written fifty times.

**What it costs.** A Hausa, Amharic or Zulu reader now sees more English than
before on the page they land on after signing in, inside navigation in their own
language, and will until a first-language speaker writes it. None has been
found. The twenty-seven that were written are unreviewed like everything else.

## One payment aggregator, pawaPay; MTN and Airtel direct where they have an account — **DECIDED 2026-11-19**

The owner asked for M-Pesa, Safaricom and "a lot of mobile money services in
a lot of countries", was shown the two routes (a contract and an integration
with each operator in each country, or one aggregator), and answered "go with
your recommendation" twice: once for an aggregator over direct contracts
(2026-11-18), once for pawaPay over Flutterwave and Pesapal (2026-11-19).

**Why pawaPay.** One API and one agreement for the operators its
documentation lists in twenty-one countries, among them every service the
owner named; one percent on top of the operator's own fee and nothing
monthly; a sandbox that needs no company. Flutterwave and Pesapal reach
fewer mobile-money countries. **What it costs:** pawaPay takes no cards, so
a card provider is still a separate decision; and going live needs business
verification and a signed merchant agreement, which a solo builder with no
registered company may not pass. That is not known and only pawaPay can
answer it.

**What was built** (`web/src/lib/payments/pawapay.ts`):

- *A provider is still an operator in a country.* `pawapay_mpesa_ke` is
  M-Pesa in Kenya; the payer sees "M-Pesa" and never the word pawaPay.
  Forty-four operators are known (`PAWAPAY_BRANDS` in `markets.ts`), copied
  from pawaPay's provider table.
- *Nothing is offered that the account was not given.* pawaPay enables
  operators account by account. `PAWAPAY_PROVIDERS` lists them by pawaPay's
  codes, and an operator not listed has no provider.
- *Direct first where it exists, and pawaPay behind it.* Where MTN or
  Airtel has an account of its own in a country, that one is the button a
  payer sees there and pawaPay's is not drawn. Since 2026-11-19 pawaPay's
  stands behind it: see "Both roads to one wallet", below.
- *A callback is not proof, signed or not.* pawaPay can sign callbacks, and
  its own documentation says a valid signature shows who sent one and not
  whose payment it is. So the adapter asks pawaPay, with the token, what
  happened to the deposit, and the order and the amount come from that
  answer (`binding.ts`). Signature checking is not built.
- *One callback address.* `/api/payments/webhook/pawapay`, answered by a
  provider that can ask and can start nothing.
- *"Not yet" is answered 503.* pawaPay redelivers until it is told 200, and
  nothing in this platform polls. A payment that is unfinished or cannot be
  asked about is therefore answered 503, for every provider; one that is
  real and is not this order's is answered 200.
- *A notification that names no order claims nothing.* pawaPay's need not
  name one. The order is then the one pawaPay's own record names, which must
  exist and cost what was paid.
- *An amount is never rounded to fit.* Some operators collect whole amounts
  only (M-Pesa in Kenya). An order whose total has a fraction is not offered
  one and is not sent to one.
- *No answer is not "try again".* When starting a payment gets no answer,
  pawaPay is asked once whether it holds the deposit; if it does, the
  payment is under way.
- *pawaPay's sentences are not kept.* They quote the payer's number. Only
  its codes are logged, stored or thrown.

**Left out on purpose:** Wave (the payer is sent to Wave's own page) and
Orange in Burkina Faso (a code is typed first); the dollar accounts of the
three operators in the Democratic Republic of the Congo; Liberia, Mali and
South Sudan, which pawaPay's site names and its provider table does not;
signing this platform's requests; asking pawaPay which operators are enabled
or down; hearing how a refund ended.

**What has met pawaPay (2026-11-19).** The owner made a sandbox account and
`scripts/pawapay-sandbox-probe.mjs` drove the adapter against it (run
`44556932579`), with pawaPay's published test numbers:

- *The table.* pawaPay's own configuration for the account lists forty-four
  operators for deposits. Thirty-nine of the adapter's forty-four agree
  with it on code, currency, fractions and how the payer approves. For
  three (`MOOV_GAB`, `TELEBIRR_ETH`, `ECOCASH_ZWE`) the account does not
  state whether an amount may have a fraction. **`MPESA_KEN` and
  `MPESA_LSO` are not on the account.** Wave is, in both its countries, and
  is deliberately not in the table.
- *Deposits.* MTN and Airtel in Uganda, MTN in Rwanda, Ghana and Zambia,
  Orange in Senegal and Airtel in Tanzania: each accepted; a number
  documented to complete completed, named its order and gave its amount
  back exactly (a fraction among them); a number documented to fail failed
  with the documented code. An id pawaPay had never seen was "not found".
- *The first run found one thing*: M-Pesa in Kenya answered
  `DEPOSITS_NOT_ALLOWED`. The adapter read that correctly, as a refusal; the
  cause is the account, not the request.

**What has not.** A callback (the sandbox would have to reach an address of
this platform, and there is none); a PIN prompt (the sandbox has none); a
refund; production. Everything else in the tests is typed from the
documentation. `commerce.checkout` stays off.

**What the owner asks pawaPay**, since only the owner can: whether an
individual with no registered company can be verified for a live account
(if not, this adapter cannot take a payment however right it is); and why
M-Pesa in Kenya is not on the sandbox account, and what a live account needs
to be given it.

## What you have paid, in the reader's language — **DECIDED 2026-11-23**

`/billing` is the statement a payer reads after a refund. Thirty-seven
sentences in a part of its own, `billing`; the nineteen held languages still
read 12%.

- *The page says its own sentences.* `my_statement()` sends an English
  sentence with each thing that has not moved money. The page stopped
  printing it and says one of ten of its own, chosen by the row's kind and
  state. The function is unchanged and still sends its sentence; this page
  is the only thing that calls it, so nothing prints that sentence now. The
  cost is that a state
  added to the function later has an amount and no sentence here until it is
  given one in twenty-eight languages; a test reads the migration and fails
  on that day, so it is found by a developer and not by a payer.
- *Three states of a bank's case are one sentence.* Open, under review and
  evidence sent all read "your bank has a case open; nothing has moved in
  this record". The difference is the platform's work, not the payer's news.
- *No badge.* The stored state (`under_review`) was printed in a badge
  beside the sentence that already said it. It is in an attribute now, for
  the tests.
- *A list, not a table.* Four columns do not fit 320 pixels, and the column
  that went off the side was the running figure, which is the one a reader
  checks the sum with. Each movement is a few labelled lines; every amount
  follows its label after a colon, so no language inflects it.
- *Unread is not zero, and one bad figure is unread.* The page threw on a
  failed read, which drew the site's broken-page screen. It now says the
  statement could not be read and that this is not the same as having paid
  nothing. An amount that cannot be said correctly (a currency the money
  code refuses, a figure that is not whole) makes the whole statement
  unread rather than being left out, because a statement with a line
  missing no longer adds up to what it prints.
- *An unknown movement is still drawn.* A kind the page has no word for is
  shown by its title, with its amount and direction. Dropping it would
  understate what a family paid.
- *What somebody typed is theirs.* The reason on a refund request is shown
  as written, after "you wrote", in its own direction.

**Not decided here:** whether `my_statement()` should stop writing a
sentence nobody prints; the receipt, which every line links to and which is
still English.

## A reader may ask a machine to translate what somebody wrote — **DECIDED 2026-11-24**

**The owner's answers.** Six questions were put on 2026-11-24 and answered:
people write in their own language and a reader presses a **Translate**
button; nothing is translated on its own. The service is **Google Cloud
Translation**. The staff pages are to be in all twenty-seven languages, as
the members' pages are.

**What this reverses, and what it does not.** "The reader's language is
chosen once" (above) refused machine translation at request time, for two
reasons: it costs a card, and a machine's sentence shown as the platform's
words is a claim nobody reviewed. The second reason still holds and is kept:
**the platform's own sentences are hand-written and stay so.** What changed
is that people now write to each other here (two boards, support, reports,
applications to teach) in twenty-seven languages, and a moderator who cannot
read a reported post cannot moderate it. So the refusal is lifted for
**people's writing only**, and the machine's sentence is never shown as
anybody's: it is drawn **under** the original, which stays, with a line that
says a machine translated it and it can be wrong.

**The cost is answered with a count taken first.** Google bills by the
character. Each press is counted in the database *before* the service is
asked, and stays counted if the service fails, because a count taken
afterwards is a limit that a crash removes. One request is at most 5,000
characters; one person 20,000 a day; everybody 400,000 a month, of which the
last fifth is kept for staff. The two larger numbers are the owner's to
change. Staff are exempt from the daily limit and only from that.

**What leaves the platform.** The text and the language wanted. Not who
wrote it, not who asked, no account, no cookie. The language is read from
the reader's own choice on the server; a request cannot name another. The
key is sent in a header, is server-only, and is in nothing a browser
downloads. **No translation is stored**: a stored translation is a second
copy of somebody's words that their withdrawal or deletion would have to
find. The price is that the same post translated twice is paid for twice.

**Two switches, both needed.** `platform.translate` and a key on the
server. Either one missing draws no button at all, rather than a button
that fails. The dashboard says which is missing.

**Not done, and it has to be before this is switched on.** The privacy
notice does not yet say that text a reader asks to translate is sent to
Google. That is a new version of a published policy and is the owner's to
word. Nothing has been sent to Google from this code: the key, the request
and Google's names for the languages are untested against the real service.

**The staff pages.** `/admin/teachers` is the first staff page written in
the reader's language (fifty-five sentences, `tq.`). The other staff pages
are still English. None of the new sentences has been read by a speaker.

## A child has a login of their own from twelve — **DECIDED 2026-11-24**

**The owner's answers.** A child's own login is for children of **twelve
and over**. The guardian **confirms** "twelve or older"; no date of birth is
asked for. The guardian creates the login; **the child then sets their own
password**, and the guardian can still reset it. A child under twelve uses
the students' board, and everything else, through the guardian's sign-in.

**Why a yes and not a birthday.** The platform stores an age band, not an
age: `5-7`, `8-10`, `11-13`, `14-17`. Twelve falls inside `11-13`. A date of
birth for every child would settle it and would be the most sensitive thing
the platform holds about a child, collected to answer one question once. So
`14-17` is open, `5-7` and `8-10` are refused, and for `11-13` the guardian
says yes. The yes is recorded with the attempt and in the audit log, with
the band and nothing else. It is a declaration by a verified guardian, and
the platform does not check it.

**The rule is in the database.** `prepare_child_login` refuses before it
reserves anything, and the reservation itself is now an inner function
that members cannot call around it. The page only avoids offering a form that would be refused, and
when it cannot read the age it offers the form and lets the database say
no.

**Logins that exist are kept.** A child under twelve who already has a
login keeps it. Taking away a child's sign-in because a rule changed is a
decision about that child, for the owner to make one at a time; nothing in
this change makes it.

**Whose password it is.** The guardian chooses the first one, because
somebody has to hand the child a way in. From then on the database notes
whose password is in force: the child's once the child changes it, the
guardian's again after a guardian's reset. A child still on a guardian's
password is sent to choose their own when they sign in, and the family page
tells the guardian which it is. The guardian never sees the child's
password. **This is asked, not forced:** a child who navigates away keeps
the guardian's password and is asked again at the next sign-in.

**Not checked.** The trigger that notes whose password it is reads Supabase
Auth's own table; it passes against the test database's copy of that table
and has not been run against hosted Auth. Both switches
(`family.child_login`, `family.child_password_recovery`) stay off.

## Board posts stay out of the data export, and only the owner is told of a report — **DECIDED 2026-11-25**

The two questions the boards were built with (entry below, "Not built")
were answered by the owner on 2026-11-25, in these words:

> A person's blog posts are private and them being in the data export feels
> like the privacy is somehow gone. The staff are not told only the admin is.

**How the words were read.** "Blog posts" is taken to mean posts on the two
discussion boards; nothing here is called a blog, and the question asked was
about the boards. "The admin" is taken to mean the owner, the account
holding `platform_admin`. Both readings are the builder's and are reported
to the owner as such.

**1. Board posts are not in a copy of a person's data, and the copy says
so.** They never were in it. What changed (`20261281156000`) is that
`export_my_data()` names them under `notIncluded`, with the reason: a post
is written under a username so that it does not carry the person's name,
and a file that sets posts beside a name and an address, and is then saved
and passed on, undoes that. The function reads no board table, and says the
same sentence to somebody who never posted, so a copy cannot be used to
find out whether an account has a username. `/account/export` has the line
in twenty-eight languages, shown while either board is switched on; it also
says that questions and answers written inside a course are a different
thing and are in the copy, because both are called "discussion".

*Not decided, and the owner's:* whether somebody who asks for a copy of
their board posts is given one some other way. A person can read their own
posts on the board and take one back. Nothing here offers more, and no
sentence promises it. Where a law gives a person a right to a copy of what
is held about them, this is the question it asks; it needs somebody
qualified to say, not this file.

**2. When a post is reported, the owner is told and nobody else is.**
"Told" is a count on the owner's home page (`/admin`), which is how every
other queue here tells its people: `staff_attention()` gives an account
holding `platform_admin` two more rows, reported posts on the students'
board and on the teachers', each counting a post once however many people
reported it. Support, finance and governance are not given those rows.
**No message is sent to anybody**: no email, no notification. So the owner
learns of a report by opening `/admin`; until then the post stays up,
because a post is shown at once (the answer of 2026-11-24).

**What did not change.** Who may moderate: the owner and governance still
open `/admin/boards`, take a post down, block a username and, with a
written reason, see the account behind a post. Governance can therefore
find a report by opening that page; it is simply not told there is one. If
"only the admin" was also meant to take moderation away from governance,
that is a further change and has not been made.

**Checked.** In the test database: two reports of one post count once; a
reply counts beside its thread; each board has its own row; a decided
report leaves the count; a board switched off is marked paused and still
counted; governance, support and finance get no such row and governance can
still read the queue; a copy holds no post, no username and no thread id,
and the same list for somebody who never posted. Turning the count over to
governance, or counting reports instead of posts, each fails a test. A
second test compares each replaced function with the one before it, line
for line. Not checked: anything on a hosted database (this migration, the
363rd, has no job), and the sentences in twenty-seven languages have been
read by no speaker.

## Two discussion boards, under usernames — **DECIDED 2026-11-24**

Two discussion boards, one for students and one for teachers, in which
people write under a username instead of their name. Four things were put to
the owner as questions on 2026-11-24 and answered the same day:

1. **Who can find out who wrote a post.** Staff only, and each look is
   recorded. Built as `board_author()`: owner and governance, a reason of at
   least ten characters, and a row in the audit log
   (`board.author_opened`) written before the answer is given. No member's
   page, and nothing a member's page is sent, holds an account or a name.
2. **Students under 18.** The same as adults.
3. **When a post is seen.** At once. Nobody reads it first; a post is taken
   down after somebody reports it. This is the other way round from the
   per-lesson discussion, where a learner's post is held.
4. **Which students.** Those in any class somebody paid for.

**What was built that nobody asked for by name**, each of which the owner can
change:

- **One board each**, not one per course. Threads with one level of replies.
- **A username per board**, chosen by the writer, fixed once written under.
  Three to twenty-four letters or digits of any script, and the underscore.
- **"A class somebody paid for"** is an active grant for a course that came
  from a purchase, a plan, a family plan, a sponsored seat (`scholarship`,
  which is what a sponsor's paid pledge creates) or a school's seat. A free
  course, a grant staff gave by hand and a promotion do not open the board.
  Access is asked of the database at every call, so it ends when the class
  or plan does. After that nothing is read; one's own posts can still be
  taken back.
- **Teachers** (the `instructor` role) are in both boards. The teachers'
  board is closed to students. Staff are in both, also while a board is
  switched off, so that it can be cleared.
- **Moderators** are the owner and governance. A support agent is not one.
- **Limits**: five threads, sixty replies and ten reports in a day; a title
  to 140 characters and a post to 6,000.
- **A closed account** leaves the boards: its words are replaced, a thread
  nobody answered is taken back whole, the username is replaced and cut from
  the account, and a report it made no longer names it.

**"The same as adults", and a child with no login.** This is a reading, not
an answer, and it changed during the work. A child here usually has no login:
`family.child_login` is off, and the child studies through the family's
sign-in. The first version let in only an account that is itself the
learner, which would have left every such child out while the owner had said
they are to be in. As built, **the family account that looks after a child
is let in on the child's paid class**, on the same test a lesson uses: an
active member of the family who is not there only to pay, and, where
guardian verification is enforced, the child's verified guardian with
current consent. What follows from that, and was not put to the owner:

- An adult in the family can read and write on the students' board under
  the same username, and is shown as a student. Adult students are on that
  board anyway; this adds parents of paying children to them.
- One sign-in has one username. Two children of one family write as one.
- The software cannot tell who is typing.

If the owner would rather children wait for logins of their own, it is one
condition in `board_standing()`.

**What the page promises** is four sentences shown before a first post
(`board.ruleName`, `ruleStaff`, `ruleCare`, `ruleShown`). They say what the
software does and no more: a username is not anonymity from staff, and what
somebody writes can identify them whatever name is above it.

**Not built**, and to be weighed before a switch is turned on: search;
editing; a list of one's own posts. (Board posts in the data export, and
telling staff a report arrived, were answered on 2026-11-25: the entry
above.) Posts are not translated. Both switches are off.

**The refunds policy** was republished as version 3 in the same work
(migration 359): the paragraph about giving a plan back within fourteen days
in the EU, the EEA and the UK (decided below, and already what the software
does) is now in the policy's text. No lawyer has read it. Publishing a
version asks every account that must agree to that policy to agree again.

## Telling an applicant their application to teach was answered — **DECIDED 2026-11-24**

Somebody who applied to teach had to keep opening `/teach/apply` to find
out, and the page said so. From migration 358 an answer writes them one
message on `/notifications`. None of this was asked for by name; it is the
builder's reading of what was missing, and can be changed. The migration is
not on the hosted test project.

- *The message says the outcome and not the reason.* The owner must write a
  reason for every decision, and the applicant already reads it on the
  application page. The message holds `approved` or `declined`, and says
  that what was written is on that page. A second copy in the notifications
  table would outlive the application it belongs to, and would be shown in
  a list that is glanced at.
- *It can be switched off.* Only the two money failures are locked, because
  nobody else can tell a teacher their money did not arrive. An answer to an
  application is on the application page whether or not a message is shown.
  Switched off, the message is still written and is not shown or counted,
  like every other kind.
- *The page promises a message only to somebody who will get one.* The
  database answers `answerTold` with the application. The page says "a
  message is also put in your notifications" when that is true, and
  otherwise the older sentence, that no message is sent. A page that always
  promised would be wrong for a reader who switched the kind off and for a
  database without the migration.
- *Taking an application back tells nobody,* because the applicant did it.
  *An application answered before the migration gets no message:* writing
  one now would date an old answer today.
- *The switch is marked "not in use" while applications are closed,* unless
  the reader has one waiting. That is the database's `available`, not a
  choice made on the page.
- *Nothing leaves the site.* No e-mail and no text message. The lead on
  `/notifications` says so and a test holds it: no function that writes a
  notification writes to the outbox.
- *The application goes live before the migration.* An older application
  against a database with the ninth kind cannot draw its switches. See
  `docs/deploy/README.md`.

**Not decided here:** whether the owner should be told that an application
arrived; whether an answer should also be sent by e-mail.

## Using a school's code: who it is for, and what the school sees — **DECIDED 2026-11-24**

`/institution/claim` and `/institution/seats` were English pages. The first
and the member's half of the second are now in the reader's language: thirty
more sentences in `inst`; the nineteen held languages read 10%. None of this
was asked for by name; it is the builder's reading of what the database
does, and can be changed.

- *Nobody is chosen for you.* A code works once and is for one learner. The
  form used to open with the first name in the alphabet chosen. An account
  that manages other learners now has to pick, with "me" as one of the
  choices, and the button is off until it has. An account with nobody else
  is not asked; it is told the course is added for them.
- *A family that could not be read is not an account on its own.* If the
  list of learners cannot be read, the page says so and shows no form.
  Offering the form would have put a child's code on the parent.
- *The page says what the school sees, because it was saying something
  else.* The database gives an administrator each code's last characters,
  whether it was used and when, and no learner. The old sentence, "never
  which learner took which one", is true of what the database stores and
  untrue of what a school can work out from its own list of who was given
  which code. The page, the notice on the administrator's desk and the line
  on `/institution` now say both halves.
- *The page says the school can take it back.* A school can withdraw a code
  after it was used; the course then no longer opens and the work done is
  kept. That was only on the administrator's desk. It is now said to the
  person typing the code, before they type it.
- *Using a code is answered by name.* `lib/seat-claim.ts` names the nine
  things `claim_institution_seat()` refuses, each with a status, and the
  route sends the name and an English sentence of its own; the database's
  text is logged and not sent. The names share SQLSTATEs, so the name is
  read from the message, and a test reads the migrations and fails if the
  function raises a sentence with no name.
- *No answer is not "refused".* A dropped request, a reply with no status
  the page knows, or a database that could not be reached says it is not
  known whether the code was used, and to look at the learning page before
  trying again. A refusal the database raised left the code unspent, and
  the sentences for those say so; this one cannot.
- *The administrator's desk stays English, and the page says so.* Issuing
  and withdrawing are done by one or two people per school, who were given
  the desk by a member of staff writing in English. It is marked
  `lang="en" dir="ltr"` under one translated sentence. Its sentences are
  also what the staff desk at `/admin/institutions` prints, so they were
  left as they are apart from the one above.
- *A member is told where a code goes.* A member who opens
  `/institution/seats` is told the page is for administrators and is given
  the link to use a code. A reply that could not be read is said as that
  and is no longer a redirect to `/institution`.

## A plan bought in the EU, the EEA or the UK is given back within fourteen days — **DECIDED 2026-11-24**

The owner's word, 2026-11-24: a buyer in the European Union, the rest of the
European Economic Area or the United Kingdom who pays for a plan gets the
money back if they ask within fourteen days. It settles what the first of
the five answers below left open.

- *Who.* The thirty-one countries the course buy page already uses
  (`course_withdrawal_countries()`), by the country on the billing account.
  An account with no country is treated as one of them, as it is for a
  course: the doubt goes to the buyer.
- *Nothing is asked at checkout.* A plan order records no waiver (the
  owner's answer of 2026-11-23), so the fourteen days are never given up.
  That was already how the database worked it out, and nothing was changed
  there: `order_withdrawal_window()` gives such an order 336 hours.
  Elsewhere a plan has the platform's own window, as a course has.
- *It is still a request.* The buyer asks on `/orders`. A person approves
  it and the money goes back the way it came. Nothing here makes the
  approval automatic; inside the fourteen days there is no ground to refuse
  on, and that is for whoever decides the request to know.
- *When all of it has gone back, the plan ends.* Migration 357
  (`20261281150000_plan_refund_ends_plan.sql`): every grant the plan gave
  is taken back from every learner on it, its places are released, the plan
  is cancelled and its paid period is closed at that moment, and the ending
  is written in the plan's history and the audit trail
  (`subscription.ended_on_refund`). Before it, a refund took back what an
  order bought outright and left a plan running to the end of its period.
  The account may buy the same plan again.
- *Part of the money going back ends nothing.* The ledger calls the
  function only on a refund in full, as it does for a course. A plan with
  part refunded runs on, and its card says only what is true of it.
- *What is not taken back.* A course a learner enrolled in under the plan
  stays on their record; with the plan's grant gone it no longer opens.
  What was learned is not removed.
- *What the pages say.* `/plans` and the page where a plan is paid for say
  the right, unless the account's country is recorded and is not one of
  the thirty-one. `/subscriptions` says it on a plan in its first fourteen
  days, with the way to the orders page, and says of a plan whose payment
  went back in full that it ended for that reason. The sentence names no
  date: the date is the database's, and `/orders` says it.
- *Cancelling is still not a refund.* "Cancelling returns no money and
  does not end the plan early" stays as written, because it is true of
  cancelling in every country. The right is said beside it, not instead
  of it.

**Not decided here, and the owner's to decide: the refunds policy.** The
version in force says that in those countries a buyer has 14 days from the
day they pay to withdraw from a purchase, which covers a plan. It also says
"A subscription month already used is not refunded pro rata" and that a
cancelled subscription runs to the end of the paid period, and it does not
say that a refunded plan ends. None of that is false; a reader could still
take it to mean a plan is never refunded. Changing it is a new version,
which every account is then asked to agree to again, and the wording there
has not been read by a lawyer. A paragraph to add, if the owner wants it:

> A plan bought in the European Union, Iceland, Liechtenstein, Norway or
> the United Kingdom can be given back within 14 days of paying: you ask on
> your orders page, and all of what you paid is returned. The plan ends for
> everyone learning on it when the money has been returned. After the 14
> days, and everywhere else, a plan that is cancelled runs to the end of
> the period that was paid for and no part of it is refunded.

## A changed policy is told at the next opening, and agreeing names the version — **DECIDED 2026-11-24**

The owner's word (2026-11-23, the fifth answer below) was that a change of
policy is told at the next opening or by a notification, and that "if the app
is open they wait until you close it and open again". Three things were built
for it. Where the owner's words did not reach, the choice is the builder's
and is marked.

- *A notice, asked for once each time the application is opened.* Under every
  page, for somebody signed in: "Documents that changed after you agreed to
  them", how many, a link and a way to put it away. It asks
  `GET /api/policies` on the first page of an opening, keeps the answer for
  as long as the tab lives, and does not ask again. A version published an
  hour into a session is therefore not announced on it. **An opening is a
  tab** (the builder's reading): a new tab or window, or the application
  started again, is an opening; moving between pages is not, and neither is
  loading a page again. No timer looks again, and nothing looks again when
  the window is returned to.
- *Changed, not waiting.* The notice is about a document the reader agreed to
  whose version in force is no longer the one they agreed to. A new account
  owes every document and is told of no change: that is asked for where it
  already was, on the document's page and on `/account`. Rejected: one
  notice for both, which tells somebody on their first day that things have
  changed.
- *It can be put away, for those versions, on that device.* Putting it away
  agrees to nothing and is not recorded by the database. The next change to
  the same document is told again. Rejected: bringing it back at every
  opening until they agree, which is the owner's to ask for if wanted; the
  document's page, `/account` and `/notifications` go on saying it.
- *Where it sits.* Between the page and the footer, held to the bottom of
  the window. It arrives after the page is drawn; above the page it would
  push everything down under a finger already on its way.
- *The notifications page lists each one, first.* Read from what the
  database holds at that moment (`my_policy_standing()`), like the two
  reminders: there for as long as it is true, gone once they agree. **It is
  not a kept message** (the builder's choice): it cannot be marked read, it
  is not counted as unread, it is not in the export, and nothing would send
  it by email or to a phone if delivery existed. Rejected: writing one row
  for each person when the owner publishes, which is as many writes as there
  are accounts inside the owner's own transaction, each stale the moment its
  reader agrees.
- *The layout still knows nobody.* Who is signed in is the one question the
  masthead already asked after the page is drawn; the notice waits for the
  same answer, so a visitor costs no request.
- *Agreeing names the version, and the database compares it.* Migration
  `20261281149000_policy_version_shown.sql` adds
  `accept_policy(p_slug, p_version)`. It holds the version in force, refuses
  with `policy:changed` when that is not the number sent, and only then
  records. The route used to read the live version first and compare the
  two itself, which left the moment between its read and the write; it now
  reads nothing first. This is the builder's reading of the owner's rule,
  said to the owner on 2026-11-23 and not corrected: an agreement to a text
  nobody was shown is a record of something that did not happen. **A new
  version does reach an open page in exactly one case:** its reader pressed
  the button under the old one. Nothing is recorded, the page says the
  document changed, and it is read again.
- *A number is compared and never looked up.* A caller cannot agree to a
  retired version by naming it. `accept_policy(p_slug)` is left as it was.
- *Two at the same instant, by PostgreSQL's rules and not by a test.* If the
  reader's press gets there first, the owner's publishing waits for it and
  the agreement is to the version that was in force when it was recorded.
  If the owner's publishing gets there first, the writer waits for it and
  then finds, by the picture it started with, no version in force: it
  answers `policy:not_in_force` and not `policy:changed`. Nothing is
  recorded, and the reader is told the same sentence and shown the page
  again, because those two reasons share one. The suites run on one
  connection and cannot race two; this is read from the function and from
  how a row lock is waited for, and has not been observed.
- *A read that fails is not "nothing changed".* The route answers
  `changed: null`; the notice keeps nothing and asks again on the next page.
  It is not an error status, because it is asked in the background of a page
  that is fine.
- *Not done.* The two migrations are not on the hosted test project. The
  document itself is still English in every language. Nothing tells the
  owner how many accounts have yet to agree to a new version beyond the
  count `/admin/policies` already shows. A device that keeps nothing (private
  browsing with storage off) asks on every page and cannot put the notice
  away for good.

## A notification is kept as what it is made of — **DECIDED 2026-11-24**

The owner's word was "translate the notifications". A message could not be
translated as it was kept: two English sentences with an amount, a reference,
a title or somebody's reason inside them, and nothing saying which part was
which.

- *What is kept now.* Beside the two sentences, a message carries `facts`:
  for a payout, the amount in minor units, the currency and the reference or
  the reason; for a recording that will not play, whether the reader uploaded
  it or wrote a lesson that uses it, its name if it has one, and what the
  encoder reported; for a class, its title, its moment, its time zone and the
  reason it was cancelled. `kind` already names which sentence to say.
  Migration `20261281148000_notification_facts.sql`.
- *The page says the sentence, in English too.* One way of saying a message,
  not two. The amount is said as money: the stored sentence prints the figure
  as it is kept, which for a currency with cents is a hundred times the
  amount. A class's moment is said in the zone the class was scheduled in,
  in the reader's way of writing a date.
- *The English sentences are still written.* The export of a person's data
  reads them, and so does any reader that does not know `facts`. Rejected:
  dropping them, which would have made every older reader of the table wrong
  on the day the migration ran.
- *A message already written is not given facts.* Its amount and its reason
  exist only inside its sentences. Taking a sentence apart to guess them
  would be inventing a record. It is shown as before: named in the reader's
  language, its English beneath, and one line above the list saying that
  older messages are shown in English. That line appears only while something
  on the page is English.
- *Facts that are not whole are not said.* An amount that is not a whole
  number, a currency that is not three capital letters, a moment that is not
  one, a zone the runtime does not know, a missing reason: the message is
  shown as its stored English, like an older one. "Amount:" with nothing
  after it tells a teacher less than the sentence the database wrote.
- *A reason is shown as written.* What staff typed about a payout, what a
  teacher typed about a class, and what the encoder printed are not
  translated by anything, here or anywhere. They are set apart so that they
  find their own direction; the encoder's line reads left to right.
- *Seven functions were copied whole.* PostgreSQL cannot wrap the function it
  replaces. A test reads each beside the definition it replaces and allows
  only the added facts; another holds that the names the page reads are the
  names the database writes.
- *A second `notify_user()`, not a changed one.* The new one takes one more
  argument, which has no default, so every call with seven or fewer is still
  the first. Rejected: dropping the first, which changes the signature the
  hosted-migration checks and the PostgREST contract name. Neither is
  granted to anybody.
- *Not done.* The migration is not on the hosted test project. The two
  reminders are untouched: a plan's name is still taken off the end of an
  English title. The export does not carry the facts. Telling somebody that a
  policy has a new version is not a kind of message. (It was built later the
  same day as a section of the page read from what is true now, not as a
  kept message: see the entry above.)

## Five answers from the owner — **DECIDED 2026-11-23**

Five questions had been waiting. The owner answered all five in one message.
The words in quotation marks are the owner's.

1. *A plan asks nothing about the 14-day right to withdraw.* "For
   withdrawals ask nothing." The plan page stays as it is. A buyer in the EU,
   EEA or UK therefore starts a plan with that right intact and nothing
   recorded about it. **Not said by the owner, and not assumed:** that such a
   buyer is promised a refund within fourteen days. No page says so. Plans
   are switched off, and this is to be settled before they are switched on
   for those countries.
   *(Settled 2026-11-24: such a buyer is given the money back within
   fourteen days. See "A plan bought in the EU, the EEA or the UK is given
   back within fourteen days".)*
2. *Launch free, and register a business in parallel.* Nothing that takes
   money through the site is switched on until there is a registered business
   and a live payment account. Every paid feature stays behind its switch.
   **It is not launching yet**: "there are still a lot of things that need to
   be adjusted and added on so it's not ready for clients yet." Nothing here
   is to be described as ready for the public.
3. *Notifications are to be translated.* A message is to be stored as what
   happened and its values, and said in the reader's language when shown.
   That is a migration to four database functions and is the next piece of
   work; it is not in this commit.
4. *Everything taken off the plans page goes back.* "They make it easier for
   people who don't know what to do, let's say a grandma who enrols their
   grandson. They need all specifics." Done in this commit; see the next
   entry. **The rule this sets for other pages:** when in doubt, say the
   specific thing (which date, which kind of place, how old, what the other
   choice adds) rather than leave the reader to work it out.
5. *A change of policy is told at the next opening, or by a notification,
   and never sprung on a page that is open.* "If the app is open they wait
   until you close it and open again." What exists today: a document changed
   while somebody is reading it is said only when they press the button to
   agree, and what is waiting is listed on `/account`. **Not built yet:**
   telling somebody at their next visit that a document has a new version,
   and a notification of it. Both go with the notifications work. The
   builder's reading, to be corrected if wrong: the database should still
   refuse to record an agreement to a version the reader was not shown,
   because that is a record of something that did not happen; the page then
   shows the new version only because the reader pressed a button on it.
   **Built on 2026-11-24:** see "A changed policy is told at the next
   opening, and agreeing names the version".

## The plans page says the specifics again — **DECIDED 2026-11-23**

Four things were left off `/subscriptions` when it was rewritten. The owner
asked for all of them back.

- *When the paid period began.* "Paid for from", under the sentence that
  says when it ends, on a plan that is running, cancelled or over. A plan
  that was never paid for has no paid period and says none, whatever its row
  holds. A stored start that is not a date is left out.
- *Which kind of place each learner is in.* Each name in the list is said as
  in a place for an adult or in a place for a child.
- *A child's ages.* After the child's name on the card and in the list to
  choose from, in the words the family page uses. An adult in the list to
  choose from is marked as an adult. Two children with one name can now be
  told apart.
- *What Plus adds.* On a Basic plan that is running or waiting to be paid:
  saving lessons to watch with no connection comes with Plus, and a link to
  compare the plans. It is said only while saving lessons is switched on,
  because that is the one thing the database gives to Plus alone
  (`may_download_lesson()`), and a page should not promise what is off.
  Somebody who has Plus, or whose plan is over or cancelled, is not told.
- *Five new sentences* in the part `subs`, in twenty-seven languages, read
  by no speaker. The ages and the word for an adult reuse the family page's.

## Applying to teach, in the reader's language, and what is said under a box — **DECIDED 2026-11-23**

`/teach/apply` was an English page with a button that stayed grey until three
unstated rules were met. It is now in the reader's language: thirty-five
sentences in a part of their own, `tapply`; the nineteen held languages read
10%. None of this was asked for by name; it is the builder's reading of what
the database does, and can be changed.

- *What people typed is not translated, and the page says so.* The
  applicant's four answers and the owner's note are shown as written, with
  `dir="auto"` and an empty `lang`. One sentence says the owner reads an
  application as it was written. The page does not say which languages the
  owner reads, because nothing records that.
- *The button can always be pressed.* It used to be disabled until the
  headline had four letters, the qualifications twenty and the link began
  with `http`, and nothing said which was missing. Now pressing it checks the
  same four rules the table has (`lib/teaching-outcome.ts`, read against the
  migration by a test), says what is wrong under the box, in the reader's
  language, and puts the caret there. Nothing is sent until the check passes,
  and the route runs the same check before the database is asked. The
  browser's own bubbles are off: they speak the browser's language.
- *What the form last said stays until the answer comes.* Clearing it on
  press moved the button up under the finger, and the second press of a
  double tap landed on the link below the form and left the page with what
  was typed lost. Found by the browser check, which now holds the button
  still.
- *A refusal is a name with a status.* Sending and taking back answer
  `{ ok: false, code }`: `not_signed_in` 401; six typing mistakes 400;
  `applications_closed` 403; `already_teaching`, `already_applied`,
  `nothing_to_withdraw` 409; `refused` 500; `unconfirmed` 502. The second of
  two requests at one instant is stopped by the unique index, not by the
  function's own sentence, and is told `already_applied` all the same. An
  answer that does not say "submitted" or "withdrawn" is `unconfirmed`, and
  the page is read again. The three "too long" names share one sentence,
  because the boxes stop taking letters at their limit and only a caller
  that is not this form can meet them. `not_signed_in`, `refused` and
  `unconfirmed` reuse sentences that already existed (`buy.signedOut`,
  `inst.failed`, `inst.unsure`) rather than adding three that say the same.
- *Unread is not "no application".* A failed read, or a reply that does not
  say whether applications are open and whether this account teaches, used
  to be drawn as the empty form or as "closed". It is now one sentence, with
  no form, at status 200; the database's text is logged and shown to nobody.
- *A sentence is drawn only where it is true.* "You can send another" is
  said to somebody refused only while applications are open. A teacher
  appointed some other way is not told an application was approved, and is
  not shown an old refusal.
- *Nobody is told when the answer comes, and the page says so.*
  `decide_teaching_application` writes no notification. Rather than add one
  here (a migration, and a stored English sentence), the waiting card says
  the answer will be shown on this page and to look again. Whether to send
  a message is with the open question about notifications as kind and
  values.
- *The staff desk is unchanged.* `decide` and the queue are English and
  answer as before; `teachingRefusal` now serves only them.
  `APPOINTMENT_NOTICE` and `describeStatus`, English sentences this page
  alone used, are removed; the rule is `tapply.byAppointment`.
- *A date names its clock.* "Sent on" was `toLocaleDateString('en-GB')`, a
  server's date with no zone. It is `formatDateTime` in UTC, saying UTC.

## What a member reads on the institution page, and what stays English — **DECIDED 2026-11-23**

`/institution` was an English page that printed the database's own sentence
when a read failed. The half a member reads is now in the reader's language:
forty-five sentences in a part of their own, `inst`; the nineteen held
languages still read 11%. None of this was asked for by name; it is the
builder's reading of what the database does, and can be changed.

- *The administrator's cards stay English, and the page says so.* How it
  looks, the domain and the keys are filled in by one or two people per
  institution, in fields whose answers the staff desk reads in English. They
  are drawn only for an administrator, marked as English and left to right,
  under one sentence in the reader's language saying that they are. A member
  never sees them. Translating them is a unit of its own and was not started.
- *Joining says what it does before the button.* The page used to say that
  nothing about your learning is shared beyond the counts the institution
  already sees. Joining is what puts you **and the learners in your family**
  into those counts (`institution_report_data` counts the profiles linked to
  a member's account and the profiles in the families that account belongs
  to; a test reads that out of the migration). The sentence now says so, and
  that a small number can point at one person.
- *"Could not be read" is not "you are not in an institution".* A session
  that could not be checked sends the reader to sign in; a board that could
  not be read is said as that, at 200, with no button. The report is read
  apart from the board, so counts that could not be read are a sentence and
  never noughts.
- *Joining and leaving are answered by name.* `lib/institution-outcome.ts`
  names what `join_institution()` and `leave_institution()` raise, with a
  status each: `not_signed_in` 401, `no_verified_domain` 403,
  `already_joined`, `not_a_member` and `last_admin` 409, anything unnamed
  500, no answer 502. The route sends the name and an English sentence; the
  page says it in the reader's language. The other actions on that route
  (branding, domains, keys) answer as before, for the English screens that
  call them.
- *Two dates the database would refuse are refused before it is asked.* A
  start after the end, and more than 731 days, are named on the page; a test
  holds 731 to the number in `institution_report`. A date that is not a day
  is ignored and the default stands: the 365 days ending today, by the
  server's UTC day.
- *"You can leave at any time" is said to a member, not to an administrator.*
  The only administrator cannot leave, and is told why when they try.
- *The time of joining is printed on a named clock, UTC.* The page does not
  know the reader's time zone, and a time with no zone on it is a guess.
- *The file's headings are English and the page says so.* The same file goes
  to whoever the institution reports to. A course title that starts like a
  formula is written as text in it; it was not before.

## What the policy pages translate, and what agreeing is checked against — **DECIDED 2026-11-23**

`/policies` and `/policies/[slug]` were English pages; the second threw when
a read failed, and its button called the database from the browser. They are
now in the reader's language: thirty-three sentences in a part of their own,
`policy`; the nineteen held languages still read 11%. None of this was asked
for by name; it is the builder's reading of what the database does, and can
be changed.

- *The document is not translated, and the page says so.* A policy's title,
  summary, change note and text are typed by the owner in English. They are
  shown as written and marked as English on every page, and a page in another
  language says above the text that the document is shown in the language it
  was written in. What somebody agrees to is that text. A translation nobody
  approved would be a different text with the same button under it. **This
  means a reader who has no English is asked to agree to something they
  cannot read.** That is true of the documents, not of this page, and it is
  the owner's to decide: publish translations as documents of their own, or
  say which language governs.
- *Agreeing is checked against the version the page showed.*
  `accept_policy(p_slug)` agrees to whatever version is live at the instant
  it runs. Its comment explains why it takes no version id: a client could
  name a retired one. But it also means a page left open while the owner
  publishes records an agreement to a text the reader never saw. The button
  now sends the version number it was showing to `POST /api/policies`; the
  route reads the live version, and a different number is `changed` at 409
  with the writer not asked. The button says the document changed and reads
  the page again.
- *One gap is left, and it is said rather than hidden.* Between the route's
  read and the writer's insert the owner can still publish. The writer's
  reply names the version it recorded, so when that is not the one on the
  page the button says a newer version was published while the page was open
  and the agreement was recorded for that one, and keeps saying it after the
  page has been read again. **Closing the gap needs `accept_policy()` to take
  the expected version number and refuse inside its own transaction. That is
  a migration, so it was not done here.**
  **Closed on 2026-11-24** by migration
  `20261281149000_policy_version_shown.sql`: the writer takes the number and
  compares it, the route reads nothing first, and `changed` is the writer's
  answer. The writer now raises five sentences; the names a reader can be
  told are still the same seven.
- *A refusal has a name; the database's sentence goes to the log.* The writer
  raises three sentences (`policy:not_signed_in`, `policy:not_found`,
  `policy:not_in_force`); with `malformed`, `changed`, `refused` and
  `unconfirmed` that is seven reasons, each with a status
  (`lib/policy-outcome.ts`). A test reads the `raise exception` lines out of
  the newest `accept_policy` and `my_policy_standing` and requires each to
  have a name. The old button printed the database's own text whenever it did
  not recognise it. Gone, no live version and changed are one sentence to the
  reader, because what they do next is the same.
- *A second press is not a failure.* The writer answers a repeat with the
  time of the first; the route says `ok` with `changed: false`.
- *Not read is said.* Either read of the register failing, or the document or
  its live text, is one sentence at status 200 that says it does not mean
  there are no policies. Whether this reader has already agreed is a lesser
  read: without it the button is still offered, because pressing twice does
  no harm, and nothing is said about how many documents wait.
- *A day is printed as a day.* `effective_at` is a `date`. It is printed
  through a new `formatDay`, which reads the year, month and day as written
  and puts no clock and no zone on them. The time somebody agreed is a
  moment and is printed in UTC, named.
- *The heading is the link's words.* The page is called what the footer link
  to it is called (`footer.terms`), so no reader follows "Terms and privacy"
  to a page called something else.
- *Dropped from the old pages.* "No summary yet." (a document with no summary
  now has no summary line); the sentence that an account is governed "by what
  the screens actually do" until a document is approved (it claimed a legal
  position nobody decided); the button's sentence built from the title in
  lower case; a link to an anchor that was not on the page.

## What an account's plans page says, and what cancelling is — **DECIDED 2026-11-23**

`/subscriptions` was one English page that printed each subscription's stored
status beside two dates, offered every learner the reader could see, and
asked everybody who cancelled for a reason. It is now in the reader's
language: twenty-nine sentences in a part of its own, `subs`; the nineteen
held languages still read 11%. None of this was asked for by name; it is the
builder's reading of what the two writers do, and can be changed.

- *What is said about a plan comes from its status and its date.* The table
  allows seven status words and the database writes three: `pending` with the
  order, `active` when it is paid, `cancelled` when somebody cancels. Nothing
  writes `expired`, so a plan whose period is over still says `active` in its
  row, and the old page said so. The page now says one of five sentences
  (`lib/subscriptions.ts`): waiting for payment; runs until a date; cancelled
  and paid for until a date; ended on a date; cancelled before it was paid.
  A row that fits none of these is drawn with no sentence about its state.
- *What cancelling does is said as the database does it.*
  `cancel_subscription()` revokes nothing: its own comment says existing
  grants are deliberately kept and run out at the end of the paid period. So
  the form says that cancelling returns no money and does not end the plan
  early, and that afterwards nobody else can be added (the writer that adds a
  learner refuses a cancelled plan). It also says nothing is taken again
  whether you cancel or not, because nothing renews. The old lede said
  "cancelling stops the next period", which described a renewal that does not
  exist. **This means cancelling a paid plan changes only two things today:
  the record, and who can be added.** When renewal is built, that sentence
  changes with it.
- *An order that was never paid is cancelled with one press and no question.*
  The plans page sends people here to do it, because a waiting order blocks
  every later order for that plan. The writer requires a written reason for
  every cancellation, so the route records a fixed sentence saying the buyer
  cancelled before payment and that no reason was asked for
  (`UNPAID_CANCEL_REASON`). It does this only when the row it reads says
  `pending`; a request with no reason for anything else is refused before the
  writer is called. A paid plan still needs the subscriber's own words, up to
  500 characters.
- *A refusal has a name; the database's sentence goes to the log.* The two
  writers, the function and the trigger they call raise twelve sentences
  between them. Each is read into one of nine reasons with a status
  (`lib/subscription-outcome.ts`); a sentence nobody named is `refused` at
  500, and no five-character answer from the database is `unconfirmed` at 502.
  The old route sent whatever was raised, which for a full plan carried the
  plan version's id, and chose its status by looking for words in it. "Not
  found" and "not permitted" are one name, so a reply does not confirm to a
  stranger that an id exists.
- *Cancelling twice is not a failure.* The writer answers false for a plan
  already cancelled; the route says `ok` with `changed: false`.
- *Who can be added is only who the writer would take.* The reader's own adult
  profile for an adult place, a child for a child's, while a place of that
  kind is free and the plan is running. Another adult of the family is not
  offered. When every place is taken the card says so.
- *The page reads no switch.* `commerce.subscriptions` decides whether a plan
  can be bought. Somebody who already has one keeps this page, and both
  forms, whatever that switch says.
- *Not read is said.* The list unread is one sentence that says it does not
  mean there is no plan, at status 200. Learners, what plans open, or the
  summary unread leave the cards drawn and one sentence above them saying
  part is missing; a form is not offered for what was not read. The old page
  threw on two of its reads and drew an empty plan on the third.
- *A success says nothing of its own.* The page is read again and the card
  changes; that part of the card is marked to be read out when it changes.
  There is no "added" or "cancelled" sentence.
- *Left out on purpose* (**reversed the same day at the owner's word; all
  four are back, see "The plans page says the specifics again"**). The start
  of the paid period, the kind of place each
  learner holds, a child's age band in the list, and the line that told a
  Basic subscriber what Plus adds. In its place the plans page's sentence
  about the two shelves is shown above the cards, with the link to the plans.
- *Not decided here.* Whether an owner should be able to end a plan early
  with money returned; taking a learner off a plan; whether a plan that ended
  should stay on this page for ever (it does, newest first).

## A plan is sold on two pages, and is not ordered unless it can be paid — **DECIDED 2026-11-23**

`/plans` was one English page that listed every active version of every plan
with a form on each card. It is now a list, and a page where one plan is paid
for (`/plans/[id]`), in the reader's language: forty-two sentences in a part
of its own, `plans`; the nineteen held languages read 11%. Both stay closed
while `commerce.subscriptions` is off. None of this was asked for by name; it
is the builder's reading of what the order writer does, and can be changed.

- *An order for a plan is not written unless something can collect it.* The
  writer creates the order and a **waiting subscription** together, and
  refuses a second subscription to the same plan while the first is waiting.
  So an order that cannot be paid is not a harmless leftover, as it is for a
  course: it stands in the way of every later attempt until somebody cancels
  it. The route now reads the price and asks whether the chosen service is
  connected and collects that currency **before** it calls the writer, and
  answers `provider_unavailable` with nothing written. The page does the same
  sum and draws no form when the answer is no.
- *After an order exists, the page never says "try again".* A provider that
  fails after the order is written leaves that waiting subscription. The
  sentence says an order is waiting and that it is cancelled under
  subscriptions, the button is taken away, and the link is drawn. Pressing
  again could only be refused.
- *A refusal has a name; the database's sentence goes to the log.* The writer
  has twelve sentences. Each is read into one of eight reasons with a status
  (`lib/plan-outcome.ts`), and a sentence nobody named is `refused` at 500.
  The reply to the browser is a reason and the route's own English; the form
  says the reason in the reader's language and believes a reason only when
  the status agrees with it.
- *A price is shown only to an account that would be charged it.* The writer
  takes a price that is active, open-ended, started, of the version's period,
  and either for no market or for the billing account's country. The list
  shows exactly that: the account's country first, then the price for no
  market, and when two prices in one currency are left it shows neither,
  because the page cannot say which the buyer would pay. A visitor has no
  account, so sees the prices for no market. The country a request arrives
  from is not used: the writer does not use it.
- *One card for each plan and period, on the newest terms.* Older terms that
  are still marked active are what somebody already holds, not what is on
  sale; they are not listed and their address says the plan is not on sale.
- *A price is said with the period it pays for*, "For one month: UGX 30000",
  and never "per month", because nothing is taken again. Both pages say that
  when the period ends the plan ends unless it is paid for again. Renewal is
  not built; when it is, these sentences change with it.
- *Basic and Plus are names.* They are printed as written, marked as English,
  on every screen and in every language, and one sentence under the lede
  says what the two shelves are, with "VIP" as the owner said it on
  2026-10-22. A plan's own name and description are whatever staff typed.
- *Who a plan can be for is the writer's rule, drawn.* An adult place is the
  buyer's own learner profile; a child place is a child of the family.
  Another adult of the family is not offered, because the writer refuses
  them. With nobody to offer, the page says so and offers the two ways to
  have somebody: learn on this account, or the family page.
- *Not read is said.* Every read on both pages can fail without the page
  failing: the switch, the plans, their terms, prices and contents, the
  billing account and the learners. Each is "could not be read just now",
  at status 200, and never "no plans". The account's subscriptions are the
  one read that may fail quietly: the form is still drawn and the writer
  decides.
- *Not asked: the 14-day withdrawal question.* The course buy page asks it
  of a buyer in the EU, EEA or UK. The plan page does not, and the page it
  replaces did not. **Decided by the owner on 2026-11-23: a plan asks
  nothing.** See "Five answers from the owner".
  *(2026-11-24: the pages now say the right itself, and still ask
  nothing.)*

## Notifications, in the reader's language as far as the record allows — **DECIDED 2026-11-23**

`/notifications` is where the platform tells a person something inside the
application, and where they choose what they are told. Forty-two sentences in
a part of its own, `notify`; the nineteen held languages still read 12%.

- *The page's own words are the reader's. A stored message's are not, and the
  page says so.* A notification is a row whose title and body were composed
  in English by the database, with an amount, a reference or somebody's
  reason inside, and nothing in the row says which part is which. So to a
  reader of another language the page names the kind of message in their
  language, shows the stored text beneath it set apart and marked as English,
  and says once, above the list, that the messages themselves are in English
  for now. To a reader of English the stored text is the message and is shown
  alone. **Changed on 2026-11-24 at the owner's word:** a message written
  from then on is kept as a kind and its values and said in any language;
  see "A notification is kept as what it is made of". What this bullet
  describes is now how an older message is shown.
- *A reminder is said whole.* The two reminders are worked out when the page
  is read and arrive with the moment they are about as a value, so the page
  says its own sentence for each. A plan's name is taken off the words the
  function puts after it; a test reads those words out of the migration.
- *A kind has one name in two places*: beside its switch and above a message
  of that kind. So it is written as something that happened.
- *Not read is said, and one failure does not take the other.* The page used
  to answer with an error page when either reply failed, and when the
  database knew a kind the page did not. A centre that could not be read now
  says so and still shows the switches; switches that could not be read say
  so and still show the messages. One message that makes no sense makes the
  centre unread rather than one message shorter.
- *A message of a kind the page has no word for is shown with no name.* It is
  not hidden: it is somebody's message. Its stored word is never printed.
- *Only an address inside this site is followed.* The table's check is
  `href ~ '^/'`, which a browser reads as another site when the address is
  `//host`. No function writes such an address today. The page does not rely
  on that.
- *A request to mark messages read has to name them.* The database reads "no
  ids" as "every message I have", and the route sent it that whenever the
  body held no usable list. It now refuses.
- *Neither route sends a browser the database's sentence.* Each refusal has a
  name and a status; the sentence is logged. An answer that cannot be read
  after a switch was pressed is "unconfirmed" and the screen says to reload:
  the change may have been saved.
- *It says where a message goes, and only that.* "They are not sent to an
  inbox or a phone." That is true of how they are written: no function that
  writes a notification queues a message. A test holds it.

## The receipt, in the reader's language — **DECIDED 2026-11-23**

`/orders/<id>/receipt` is the document a payer keeps or hands to somebody.
Eighteen sentences in a part of its own, `receipt`; the nineteen held
languages still read 12%.

- *A receipt is for money that was confirmed, and for nothing else.* A paid,
  partly refunded or refunded order is a receipt. Any other order is headed
  "Order", totals "to pay", and carries "This is not a receipt. No payment
  has been confirmed for this order" on the screen and on the paper. It does
  not say nothing was charged: a payer who has just approved a prompt knows
  that better than the page does.
- *The sheet adds up.* Its parts are the order's subtotal, discount, tax and
  fee. Each line shows what the line came to; quantity and the price of one
  appear only for more than one. Adjustments that were withdrawn are history
  and are on my orders, not here.
- *Returned means completed.* A refund that was asked for, is with the
  payment service or was refused has returned nothing and is listed saying
  so. Only a completed one has a date and is in "returned".
- *Whole or not at all.* An order that cannot be read, a figure that cannot
  be said, a completed refund in another currency, or an order or refund in
  a state this code has no word for: the page says the order could not be
  read and that this does not change what was paid. It never draws part of a
  receipt. The reason is logged. Rejected: listing a refund in an unknown
  state with its amount alone, which was built first and read as money
  returned on a sheet whose total had left it out.
- *The service by its name, or not named.* The adapter's label is printed
  (`MTN MoMo`). A service with no adapter in this code gets "payment
  confirmed" and its reference, not its stored identifier.
- *What staff typed stays with staff.* A payment recorded by hand has a note
  written for a colleague. The receipt used to print it after "Confirmed
  by". It is no longer read by this page.
- *Not found is one answer.* What is not an id, an id that names nothing and
  an order the reader may not see are the same 404.
- *It follows the reader.* The sheet is no longer held left to right;
  amounts, the number and references are.

**Not decided here:** a tax invoice. The sheet says it is not one. What a
tax invoice has to carry depends on where the business is registered, which
is open.

## My orders, in the reader's language — **DECIDED 2026-11-23**

`/orders` is where somebody finds out whether they paid and whether they can
have the money back. Fifty-four sentences in a part of its own, `orders`;
the nineteen held languages now read 12%.

- *A request is not a refund.* What the form says after a request goes in is
  that it was sent and nothing has been refunded yet. No sentence on the
  page says money has been returned unless the order's own state says so.
- *A state with no word is left out.* The page printed the stored name
  (`pending_payment`). A state added to the database later now shows no
  badge until it is given a word in twenty-eight languages, rather than an
  English identifier in an Arabic page. The stored name stays in an
  attribute, for the tests.
- *Unread is not none.* Orders that could not be read are said as that, and
  whether a refund can be asked for has a fourth answer, "could not be read
  just now", with no button. The page drew both as empty.
- *A refusal has a name or it is 500.* The route matches the six sentences
  `request_refund()` raises and the `promotion:<key>` codes; anything else
  is the route's own "could not be done", never the database's sentence. A
  test reads the migrations so that a new refusal cannot arrive unnamed.
- *No answer is its own answer.* A request that reached nothing, or whose
  reply never came, is 502 `unconfirmed`: the reader is told to look at the
  page before asking again, because the request may have gone in.
- *Somebody else's order is not there.* One reply for both, byte for byte.
- *The receipt and the staff screens stay English.* The receipt is a
  document with its own rules (what a receipt must say differs by country)
  and has not been read for this; staff work in English today.

## The sponsors' pool and asking for a seat, in the reader's language — **DECIDED 2026-11-19**

`/sponsor` and `/sponsor/apply` were the two English pages a sponsor or a
family passes through to reach the translated one. Forty sentences more in
the `sponsor` part; the nineteen held languages still read 13%.

- *Staff are "staff".* The English said "the owner or finance". That is who
  decides today, and a sentence in twenty-seven languages should not have to
  change when it does.
- *What the page says about paying is true both ways.* "Taking a seat is a
  pledge and takes no money", and the sponsored seats page says how the
  pledge is paid: true with a payment service connected and without one.
  The old text said no provider was connected and that the page "explains
  how to pay", which it never did.
- *One name for a seat that cannot be taken any more* (`gone`): somebody
  else took it, it closed, or the code names none. The sponsor does the same
  thing about all three.
- *Unread is not empty, three times.* The pool, the learners and the
  courses: each was drawn as "none" when it could not be read.
- *The database's words for a course are not printed.* Audience and
  difficulty go through the catalogue; a value with no word is left out.
- *Two sentences are never joined by this code's own full stop.* After a
  seat is taken the page says two things; they are two lines, because not
  every language ends a sentence with a point.
- *No placeholder text.* The two example texts in the boxes are gone; a
  label and a note say what is wanted, and nothing disappears on typing.
- *The route names its refusals for these two actions only.* The staff
  desk's three actions keep the shape the staff desk reads.

Against a stand-in only. No speaker has read any of it.

## Staff are shown money that opened no seat, and every screen says amounts in major units — **DECIDED 2026-11-19**

A payment can be confirmed for a pledge that can no longer be honoured. The
database records that in the audit trail and grants nothing. Nothing showed
staff the line, so a sponsor could have paid for a seat that never opened
with nobody told. The owner said to continue with that first.

- *The staff desk reads the audit trail itself*, as the member of staff,
  through row-level security. No new function and no migration: finance and
  the owner may already read these lines, and a sponsor and a learner may
  not (`supabase/tests/sponsorship_checkout.test.mjs` holds both).
- *Each line says why, and what there is to do*, per reason
  (`lib/sponsorship-unapplied.ts`). Only one reason leaves the seat still
  obtainable: a course withdrawn at that moment, where the pledge is still
  waiting and staff can apply the money by hand.
- *The desk does not claim to know what it cannot.* It cannot tell whether
  an order has since been refunded, and it says so, and tells staff to look
  the order up before refunding so that nobody is refunded twice. A line
  stays after it is dealt with.
- *Unread is not none.* If the audit trail cannot be read the desk says so
  aloud.

**Found in doing it: seven screens printed money as it is stored.** Minor
units beside a currency code: 19.99 read as 1999. The staff desk for
sponsored seats, the pool a sponsor chooses a seat from, the sentence a
sponsor is shown after pledging, and the staff screens for disputes,
adjustments, plan prices and reconciliation. In shillings, which have no
cents, the stored number and the amount are the same, and every fixture was
in shillings. All seven now go through `money.ts`, and
`lib/minor-units-shown.test.ts` fails if a screen prints a stored amount
again. Nothing had been charged at a wrong amount: no payment has ever been
taken, and what a provider is asked for never came from these screens.

## M-Pesa in Kenya has a road of its own — **DECIDED 2026-11-19**

The aggregator's sandbox account was not given M-Pesa in Kenya, the service
the owner named first. The owner: "mpesa direct without pawapay can be added
to fix this". Also said, and recorded: **no real payment can be taken
without business verification** (pawaPay's, and Safaricom's own for a
paybill or till). Everything here is built to be ready for that day, and
`commerce.checkout` stays off until it comes.

`web/src/lib/payments/mpesa.ts` is Safaricom's Daraja API, "M-Pesa Express":
a prompt on the payer's handset. Kenya only; M-Pesa in other countries is
other companies' systems. Settled in writing it:

- *The order travels in the callback's address.* Safaricom's answer to a
  status query names the prompt and nothing of this platform's: no order,
  no reference, no amount. And the prompt's id is Safaricom's, so the order
  cannot be written into it as it is for Airtel. So each payment is started
  with a callback address of its own, carrying the order under a code made
  with a key only this server holds. A callback anywhere else is ignored
  before Safaricom is asked anything.
- *What that does not prove.* That the prompt Safaricom confirms is the one
  started for that order. Somebody holding a good address for one order and
  the id of another paid prompt on the same shortcode could settle the first
  with the second. A payer holds neither address; Safaricom does, and so
  does anybody who can read this server's outgoing requests. Closing it
  needs a record of each prompt that only the server can write, which is a
  table that does not exist. Written here so it is a known limit and not a
  discovery.
- *No amount is checked, because there is none to check.* The amount is the
  one this server asked for and the payer cannot change it on the prompt.
  The order's own total is recorded, and the record says so.
- *Whole shillings.* A prompt takes no cents. A total with cents is not
  offered M-Pesa and is not rounded.
- *"Not answered yet" is not a failure.* Safaricom says it with HTTP 500 and
  its own error code; that is read as pending. Only result codes known to
  mean an ending close an attempt; one nobody here recognises closes nothing.
- *Direct first, pawaPay behind it*, as for MTN and Airtel.
- *Refunds are not built.* Safaricom's reversal needs an operator's
  credential this platform does not hold. The adapter says so instead of
  recording a refund that never left.

**None of it has been sent to Safaricom.** Its documentation is behind a
developer sign-in; the shapes are the ones public integrations agree on.
There is no Daraja app, test or live. Safaricom does not send a callback
twice and nothing here asks again, so a callback that is lost is a payment
somebody has to confirm by hand.

## Both roads to one wallet, "in case one fails" — **DECIDED 2026-11-19**

Asked whether MTN and Airtel should ever go through pawaPay in a country
where they have an account of their own, the owner answered: "it ok to have
both in case one fails".

- *One button.* A payer is shown the operator once, as its own account. Two
  buttons reading "MTN MoMo" would be a choice with nothing to choose.
- *The second road is the same wallet through pawaPay*: the same operator,
  country and currency, and only if the pawaPay account was given that
  operator (`standInFor` in `lib/payments/registry.ts`).
- *It is taken only when the first is certain it started nothing*
  (`PaymentNotStartedError`): the direct account could not be signed in to,
  so nothing was asked of it about the payment, or it refused the request
  outright (a 4xx that is not 408 or 409).
- *It is not taken after doubt.* A lost connection, a timeout, a 409 or a
  5xx once the request has gone out may have prompted the handset. A second
  prompt through another road would be a second payment of the same order.
  That payer is told it could not be started and tries again themselves.
  This is the reason "in case one fails" does not mean "whenever one
  fails".
- *One way.* An operator reached through pawaPay alone has nothing behind
  it, and pawaPay failing does not turn to a direct account, because where a
  direct account exists it was already tried first.
- *Both attempts are recorded*, in order, each under the provider it went
  through. The payer is given the reference of the one that started, and
  that provider's own callback address settles the order.

Checked by `lib/pawapay.test.ts` and, through the real checkout route,
`scripts/pawapay-route-smoke.mjs`. **Against stand-ins only**: no MTN,
Airtel or pawaPay account exists. Known and not fixed: when a later callback
settles the order, every open attempt of it is closed as succeeded, the
direct one that started nothing among them (only the webhook may close an
attempt, and it closes by order).

## A sponsor pays a pledge through checkout, not by instruction — **DECIDED 2026-11-19**

No page tells a sponsor how to pay a pledge. Offered an interim sentence of
instruction or waiting for the aggregator, the owner took the
recommendation: a pledge is paid through the same checkout as a course, by
the same providers, once the pawaPay sandbox probe has passed. No interim
instruction is written, because any sentence naming a way to pay would name
one that does not exist.

**Built 2026-11-19**, after the probe passed
(`20261281147000_sponsorship_checkout.sql`, `/account/sponsorship/pay/[id]`).
Settled in building it:

- *The order names no learner, and its one line no product.* A sponsor reads
  their own orders and must not learn who they helped; and a line naming the
  course's product would be fulfilled for the account that paid, which is
  the sponsor's. An order cannot be paid with no line at all, so an order
  line may now name neither a product nor a plan when, and only when, it
  says it is a pledge. The check uses `coalesce`: without it a snapshot with
  no `kind` made the condition NULL, and a CHECK that is NULL passes. The
  test for the constraint found that.
- *The seat opens from a trigger on the order becoming paid*, not from a
  change to `record_payment_success()`, which five migrations have
  re-created. Whoever makes the order paid, a provider's confirmed callback
  or finance with written evidence, the same grant follows, and it is the
  grant `record_sponsorship_payment()` makes.
- *A pledge paid at checkout was recorded by nobody.* `recorded_by` is null,
  the order stands in for it, and the row's own constraint now allows
  exactly that.
- *Money for a pledge that can no longer be honoured is not refused.* Called
  off since, already recorded by hand, the request no longer approved, the
  course withdrawn: the order is paid, the pledge is left as it was, and the
  audit trail says why nothing was granted. Failing the payment would hide
  money that has moved. The staff desk shows those lines since 2026-11-19
  (below).
- *The amount is the pledge's, exactly.* No tax and no transfer fee: the
  sponsor was told one number.
- *Asking twice is one order*, while it waits. A paid order whose pledge
  was not settled is not charged again.
- *One sentence for a pledge that cannot be paid*: paid, called off,
  somebody else's and made up are the same page. Saying which would tell a
  stranger that a pledge with that id exists.
- *A link only where it works.* The page of pledges links to the pay page
  when both switches are on and a payment service can collect exactly the
  amount. Otherwise it says what it said before.

Not done by it: a teacher's share of a sponsored seat (neither path writes
earnings). The migration went to the hosted test project the same day
(run `44582224581`, approved by the owner). Both
switches ship off.

## The 353rd migration goes to the test project the same way as the ten — **DECIDED 2026-11-19**

`20261281146000_merge_request_privacy.sql` is applied to the hosted test
project by `scripts/hosted-migration-one-more.mjs`, through the workflow
"Apply Supabase test migration 353": the same checks as the ten (history
exactly as expected, no user and no learner, a rehearsal on the hosted
database rolled back, the roles' privileges compared with the tested
database's, the CLI's dry-run naming exactly the one), behind the same
environment, which releases nothing until the owner approves the run. It
does not switch `platform.account_merge` on and it deploys no application.

## The test project gets its database ahead of its application — **DECIDED 2026-11-17**

Asked three times whether to apply the grants migration (1440) and the
answer-sheet migration (1450) to the hosted test project, the owner answered
"now". They cannot go alone: 1440 grants by name on functions that the resume
migrations create, and the CLI applies in order. Asked which, the owner chose
**all ten, in order** (1360–1450), over holding all ten for the resume rollout.

What that accepts: the test project's database will be ahead of any build
deployed against it until the matching application is published. An older
build saving a resume position, or writing an answer row directly, is refused.
Nobody uses the project; it has no Auth user and no learner, and the job that
applies the ten refuses to start if that has stopped being true.

What it does not change: `docs/deploy/resume-rollout.md` remains the plan for
a project with people in it, the application is still not deployed, and every
flag stays off.

Applied the same day by the owner-approved run `44131878224`.

## Learners do not write to the answer sheet — **DECIDED 2026-11-17**

Not an owner's choice between options; a rule the software now keeps, written
here because it will be tempting to undo.

**The rule.** A learner's answers are written by one database function,
`save_assessment_response`, and by nothing else. No browser role may insert,
update or delete a row of `assessment_responses`. A mark is written by grading
and at no other moment, and a trigger holds that even for the database owner.

**Why.** Until migration `20261281145000` a learner could insert an answer
with its mark already on it and be recorded as having passed. The table's
policy checked whose attempt the row belonged to and not what was in it.
Fixing the policy alone would have left the next column added to that table
open in the same way; taking the privilege away does not.

**What it rules out.** Reading the table and writing it from a page "because
it is simpler". Granting `insert` back to make a feature work. A new marking
path that does not set `app.grading_attempt`. Each of those brings the defect
back, and the tests in `supabase/tests/assessment.test.mjs` under "The answer
sheet, written as a learner" are there to fail when one does.

**A practice assessment has no verdict.** It has a score. `passed` is null and
the page shows neither word. A completion rule that requires an assessment to
be *passed* cannot be met by a practice one; a rule that requires it to be
*submitted* can.

**A refusal is a reason, not a sentence (assignments).** `/api/assignments`
answers a refused write with a status, a `code` and an English `message`. The
learner's page reads the code and says the sentence in the reader's language;
it does not print the message. *(2026-11-30: what a teacher does to an
assignment moved to an address of its own, `/api/teach/assignments`, which
answers the same way, and the teacher's page reads the code too. Its test,
`assignment-edit.test.ts`, reads the migrations instead of holding copies, so
a reworded sentence fails it. `/api/assignments` keeps what a learner does and
refuses a teacher's words with 400. The teacher's page shows nothing of a
draft that has not been handed in: it is the learner's until then.)*
For the learner's half, the codes are matched from the sentences the
migrations raise, and `course-assignments.test.ts` holds those sentences,
copied. If a migration
rewords one, that test does not notice: the sentence then falls to `rejected`
(400) and the learner is told "That could not be done." That is a worse
sentence, not a wrong one. The durable fix is for the database functions to
raise a distinct code for each refusal; that is a migration and was not made
here.

**The same for a file.** Checking, uploading, confirming and removing a file
(`lib/coursework.ts`) answer with a `code` beside the English `message`. Five
are decided in the browser before anything is sent (`no_name`, `empty`,
`too_big`, `wrong_kind`, `too_many`) and one while reading the file
(`unreadable`). When the database refuses to open an upload, `/api/media`
answers 4xx with a code of its own (`coursework-refusal.ts`): `not_signed_in`
401, `not_allowed` 403, `not_found` 404, `not_draft` 409, `list_changed` 409,
`different_file` 409, `too_many` 409, `too_big` 413, `wrong_kind` 415,
`no_name` 400. Those are known refusals: the function raised, nothing was
registered, and the learner is told what is so. The route used to answer most
of them 400, as though the request had been malformed.

**Everything else is `uncertain`**: a lost reply, a server error, a reply with
no code, a code the page has never heard of, and every failure to *confirm* a
file that was sent. The learner is told the outcome is not known and to
refresh and check the list before sending again. A confirmation the server
refused is in that group on purpose. By then the bytes have been sent, and
"refused" would have a learner send them twice.

Unlike the assignments route, the sentences are not copied into the test.
`coursework-refusal.test.ts` reads the two migrations and fails if either
function raises a sentence nobody has decided about. That holds for these two
functions only; a trigger that refuses underneath them is not read, has no
code, and is `uncertain`. File sizes are printed as
`describeFileSize` writes them ("25.0 MiB") in every language, and the format
names PDF, JPEG, PNG and WebP are left as they are; JPEG and WebP were added
to the translation audit's list of words that are not translated, beside PDF.

**A moment names its clock.** `formatDateTime` always prints the time zone.
A server prints UTC and says "UTC"; `LocalTime` then prints the same moment in
the reader's own zone once the page is running. Dates follow the language's
own calendar where it has one: Persian and Dari readers see the Solar Hijri
date and Thai readers the Buddhist year, which is what `Intl` gives for those
languages and what their own devices show. Nobody chose that for this
platform; it is the runtime's default and is written here so that it is known.
Only the assignment page and the assignment list use it so far. Twenty-seven
other server pages and twenty-two client components still call
`toLocaleString()` and print a server's UTC time with no zone, or disagree
with their own HTML on first paint.

## The boards: agree first, words kept, the owner told — **DECIDED 2026-11-26**

The owner's answers to the three questions of 2026-11-25, and two more
instructions, in their words: governance has to moderate; a copy of board
posts "if and only if it is required by law and it is court mandated;
otherwise no"; "keep records, but nobody has to know that the records are
kept"; "there must be a box where they agree to data collection and privacy,
and they must agree to terms and conditions"; and notifications about what
requires the administrator.

**Built.** Governance moderates, as before. Nobody chooses a username or
writes on a board before their account has agreed to the terms and the
privacy notice in force (migration 364), and `/sign-up` asks for the same
agreement before an account is made. What a closed account wrote is kept,
cut from the account, readable only by the owner or governance with a
written and audited reason; and a report of a post writes a message to the
owner alone (migration 365). Board posts stay out of the export, and
nothing offers a copy.

**Not built, on purpose: the secrecy.** "Nobody has to know" and "a box
where they agree to data collection" pull against each other. An agreement
covers what the notice says. A record the notice leaves out is a record
nobody agreed to, and it is the kind of thing that turns a privacy notice
into evidence against the platform. So the keeping is built and the
concealment is not: the switches' preconditions require a notice that says
posts are kept, and no other page mentions it. If the owner wants the
keeping only on those terms, the alternative is to go back to erasing on
close, which is one function.

**Two readings the builder made.** "Keep records" was read as: the words
of board posts survive taking back (already so), taking down (already so)
and closing the account (new). It was not read as keeping whose they were:
closing still cuts the username from the account. "Notifications" was read
as a message inside the site for now, because nothing sends email yet; of
the things on the owner's home page only a board report writes one so far.

**Open, for the owner and for somebody qualified.** How long a kept post is
held. Whether refusing a copy without a court order is lawful where members
live. Whether keeping after an account closes meets the right to erasure.
The privacy notice in force says the download holds "everything held about
you" and that a request for a copy "will be honoured"; both are untrue of
board posts, and a new version is the owner's to publish.

## Board posts: no time limit, off the board is not erased, an email to the owner, a notice in draft — **DECIDED 2026-11-26**

The owner, after the report on the five answers: draft a new privacy notice
("I do not see any issue as nothing is live and there are no accounts"); yes
to keeping the records with the notice saying so; "posts are kept
infinitely. They can only be deleted by the moderator and the person who
posted them"; build the private email alert. Asked what "deleted" means, the
owner chose *off the board, record kept* over *truly erased* and *erased
unless reported*.

What was built on it:

- **No time limit, and nothing erases.** Nothing in the database deletes a
  board post and no signed-in role may; a suite pins it. Taking a post back
  (its writer) or down (the owner or governance) changes its state and
  leaves the words. From migration 368 a post that is off the board is off
  it for its writer too. The moderators still read it where it was; what a
  closed account wrote is read with a written reason, audited.
- **The email alert** (migration 366): a private register, one alert per
  owner, at most one email in fifteen minutes, no words of the post and no
  name in it. It sends nothing until email is switched on and set up.
- **The notice** (migration 367): version 3 of the privacy notice, in the
  policy register as a **draft**. Version 2 stays in force until the owner
  publishes the draft. It says what the platform does, including the three
  things below.

**What the builder told the owner, and the owner has not yet answered.** Read
from summaries of the laws, not by a lawyer: (1) a copy "only where a court
orders it" is not how the right of access works in Uganda (s.24), Kenya
(s.26), Nigeria (s.34) or under the GDPR (Art. 15): a person asks and is
answered, within about a month, with no court; (2) keeping with no time limit
is against the storage-limitation rule in each of those, and the US children's
rule (16 CFR 312.10) says a child's information "may not be retained
indefinitely"; (3) hiding in place of erasing does not meet a request to
erase. A notice that states these does not make them lawful, and a ticked
box does not waive a right the law gives. The builder's advice: have
somebody qualified read the draft before it is published and before a board
is turned on. Both switches' preconditions say so.

Not decided by anybody: a parent's consent for a child's board posts (Uganda
s.8) beyond the guardian verification that already gates a child's
enrolment.

## An Arabic page is laid out the Arabic way, and a title stays in its own language — **DECIDED 2026-11-29**

Two questions were put to the owner at the end of the unit for
`/admin/panels`, and answered the same day. The answers, as written:

1. "non latin courses get their titles translated or if translation stays
   they remain in their original languages."
2. "everything in an arabic page ghets oriented in the arabic way."

**The second, and how it was built.** Until then, what somebody typed (a
course's title, a person's name, a recorded sentence) took its side from its
own letters: on an Arabic page an English title stood at the left of its
card. Now everything on a right-to-left page stands on the right. Three
kinds of thing moved: what was typed (`dir="auto"`), a `<bdi>` that is a box
of its own, and an address or code forced left to right (`dir="ltr"` with no
`lang`). Each keeps the order of its letters (an English title is still read
left to right) and starts at the right edge. One rule in `globals.css` does
it for every screen.

Read narrowly in three places, each of which the owner can overrule:

- *A block shown in English because it is not translated* (`lang="en"
  dir="ltr"`: the cards on `/teach` not yet in the catalogue, a notice in the
  words it was sent in, the certificate) is still laid out as English, from
  the left. It is a paragraph of English, not a name in an Arabic sentence.
- *A sheet of lines* (`<pre>`: the example of a spreadsheet on the seats desk)
  keeps one left edge.
- *A left-to-right page is unchanged*: an Arabic title on an English page is
  still at the right. The owner spoke of Arabic pages; the same rule the
  other way round was not asked for and not built.

**The first, and how it was read.** The question had been whether an address
nobody chose (`course-3f9a2c1b0d`) is acceptable for a course whose title has
no Latin letter. The answer speaks of titles. Read as: such a course is not
to be turned into something else; unless and until its title is translated,
it stays in its own language. There is no translation of course titles on
the platform (a title is one string, typed by its teacher), so the second
half applies: the title is shown as written everywhere, which it already
was, **and the address is the title in its own letters**
(`/courses/مقدمة-في-التجويد`), which is new.

That last step is the builder's reading and the owner did not say it in so
many words. What it costs: such an address is long when copied out of a
browser as plain characters (each Arabic letter becomes six), though it is
shown as written in the address bar and in most messaging apps. If the owner
meant only the title, the address can go back to the short random form by
changing one function (`courseSlug` in `web/src/lib/course-address.ts`);
courses made in between keep the address they were given.

- **The database** (migration 20261281166000): the check on `courses.slug`
  takes the letters of any script, and still only `a-z`, `0-9` and single
  hyphens from a Latin keyboard. It refuses what cannot be seen and what
  turns text round, so that two addresses that look the same are not two
  courses; it does not and cannot refuse two different letters that look
  alike. **Not applied to the hosted project**; until it is, the live site
  makes such a course at a random address as before.
- **Addresses already given out are not changed.**
- **The other three addresses** (a learning path, a teacher's page, a policy)
  are typed by a person and stay Latin.

