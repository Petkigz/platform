# AyahSpring design system and key screen designs

This is the launch design baseline for the web experience and a visual
reference for the shared Expo app. The native implementation is underway: the
current learner routes reuse the palette and hierarchy, while broader journey
coverage and device review remain incomplete.

## Identity

- **Palette:** white and quiet green. Page canvas `#f4f8f5`, white surfaces,
  deep green for headings, links and the identity mark, and `#0f231a` body text.
  The measured secondary text token is `#5c6f65`; `npm run check:repo` checks
  the repository's text contrast tokens. Status is never communicated by colour
  alone: it also has a word, shape or icon.
- **Mark:** one sixteen-point SVG polygon (two squares rotated through each
  other), defined in `web/src/lib/brand.ts`. Header, favicon, app icon, share
  card, certificate and receipt use the same geometry.
- **Typography:**
  - Interface and long-form reading: the local device/system sans stack. This
    avoids a third-party font request and keeps ordinary reading fast.
  - Display voice: one system serif stack (Georgia/Iowan/Palatino fallbacks),
    shared by the public landing page, key course/learner/lesson and companion
    page headings, and certificate headings. Body copy and controls stay sans.
  - Arabic: a Naskh-first system stack, no letter-spacing and a taller line box;
    mixed-script content marks only the Arabic runs. It is never forced on a
    whole mixed-language block.
  - Code and identifiers: system monospace, kept distinct from prose.
  - OpenDyslexic is an optional, reader-selected local font; its existing
    script-aware rules do not replace Arabic or other unsupported scripts.
- **Illustration:** the launch baseline deliberately commissions no decorative
  illustration and introduces no character art. The geometric mark and the
  existing CSS-built abstract motif are sufficient. This avoids unreviewed
  depictions of children or sacred/religious content; any future illustration
  is a separately reviewed asset, not a required runtime dependency.
- **Motion and surfaces:** subtle elevation, restrained borders and rounded
  cards; no animation is needed to understand a state. Reduced-motion and
  reader-selected accessibility settings remain authoritative.

The web source tokens live in `web/src/app/globals.css`; the corresponding
native palette and radii live in `mobile/src/theme.ts`. The mark is
contract-tested in `web/src/lib/brand.test.ts`. `web/src/lib/design-system.test.ts`
pins the web font roles and type-scale contract so a redesign cannot silently
add a remote font or give the certificate a second display face.

## Responsive and language rules

The web design is responsive at a minimum viewport of **320 CSS pixels**. The
main implementation uses logical properties, wraps form/control rows, and turns
multi-column course grids into one column below 46rem. At widths below 54rem the
masthead becomes two rows and the destination links remain directly reachable.
A screen must not require sideways scrolling except for an explicitly
scrollable navigation/filter strip.

Arabic and other right-to-left interfaces use the language's registered
writing direction. Author-provided course titles, descriptions and names keep
their own script and direction. Amounts and machine identifiers are isolated
from surrounding text where required; the English certificate sheet stays
explicitly left-to-right. These are layout constraints, not decorative choices.

The web app (Next.js) and native app (Expo/React Native) are separate
implementations. Android and iOS share the Expo implementation; they are not the
same codebase as the web app. The screen blueprints below specify the web
journey's content hierarchy and responsive states. Native learner routes are
being built against that hierarchy in the separate Android/iOS roadmap tasks;
the current implementation still needs broader journey coverage and device
verification.

## Key screen sequence

The priority follows the accepted learner journey and includes the paid sandbox
acceptance check, plus the guardian surface central to child learning. These are
six designs, not six promises that every feature flag is on.

| Priority | Screen | Desktop composition | Phone composition and design guard |
|---|---|---|---|
| 1 | `/catalogue` — discover | Clear title and lede; search/audience controls; subject and available-language filters; result count; course cards; pager. | Controls stack or wrap, cards become one column, count and pager stay visible and filters preserve the current query. Empty, unread and no-result states are distinct. |
| 2 | `/courses/[slug]` — evaluate | Course title and author attribution first; audience/language and course summary; outline and eligibility/pricing information; one clear enrol/buy path. | Reading order stays linear; the outline is not a wide table; long/unbreakable authored text wraps; the action never hides the language, price or access state. |
| 3 | `/courses/[slug]/buy` — confirm | Course and selected learner; market-resolved price and currency; any applicable withdrawal terms; available provider hand-off and a single primary action. | One column with no horizontal form; learner and total are readable before the action; unavailable checkout has no live-looking payment control; no live-money claim. |
| 4 | `/learn/[enrolmentId]/lesson/[lessonId]` — study | Course/lesson position; lesson title and materials/player; progress and practice; previous/next; discussion, notes and report actions in the supporting hierarchy. | Player and text use full width; controls wrap; no wide transcript/table; primary reading and playback work without a hover-only action. |
| 5 | `/family/[childId]` — guardian | One learner's identity and age band; their own course/progress summary; clearly separated guardian controls and a path to consent/review. | One child per card/reading flow; no comparison or leaderboard; child data stays inside the existing database authorization boundary; labels do not expose identifiers. |
| 6 | `/verify/[number]` — prove a certificate | Public lookup and one unmistakable result state; holder/course/date/number only when the certificate record allows it. | Lookup, valid/invalid/unknown states fit one column; a long course title wraps; the number remains copyable and the result does not reveal unrelated account or family data. |

The landing page `/` is the public front door and uses the same palette, mark,
voice and responsive rules; it does not displace the catalogue as the first
step in the learning acceptance journey.

## Design verification

- Local structure: `npm run check:repo`, `npm run lint`, `npm run typecheck`,
  `npm run test:web`, and the production build.
- Responsive browser jobs are defined in `.github/workflows/responsive-smoke.yml`.
  They use synthetic data and exercise the catalogue, buy/payment, lesson,
  orders/receipt, static-edge sweep and selected fully drawn routes. A green
  synthetic run does **not** prove hosted Auth/RLS, real provider behavior, or
  native Android/iOS rendering.
- Expo's Android/iOS JavaScript exports and typechecks are useful bundle checks,
  not substitutes for physical-device rendering. A physical-device pass and a
  human accessibility review remain release evidence; the native app tasks are
  still separate and incomplete.
