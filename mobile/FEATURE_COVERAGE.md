# Mobile feature coverage

The mobile app keeps native screens where the app already has native workflows and exposes the full AyahSpring site in the **More** tab as an authenticated, same-origin WebView. Website features therefore stay inside the app; the website's own route, permission checks, and RLS-backed APIs remain authoritative. Admin pages are not filtered out: staff use the same WebView and the website's existing staff navigation/authorization.

## Route-to-mobile map

| Platform area | Mobile access | Coverage |
| --- | --- | --- |
| Home, course catalogue, learner enrolments, course outline, lesson outline, certificates, verification, policies, family overview, and device accessibility preferences | Existing native tabs/screens | Native screens remain the primary flow. |
| Account security/settings, language, billing, orders, subscriptions, checkout, guardian consent, protected playback, discussion, lesson tools, teaching, live sessions, institutions, support, companion tools, and other website features | **More → All features**; native buttons deep-link to the relevant website path in the same WebView | Website route and server behavior are reused with native Supabase session handoff. |
| Admin | **More → All features**, when the signed-in web account is authorized | Kept available; native code does not invent or broaden admin permissions. |
| External HTTPS pages reached by a platform flow | Remain in the in-app WebView; credentials are injected only on the configured first-party origin | First-party session bridge is origin-restricted. `mailto:` and `tel:` links use the device handler. |

Native shortcuts for the most common handoffs:

- Account → `/account` and `/language`.
- Course purchase → `/courses/:slug/buy`.
- Family consent review → `/family/guardians`.
- Learning and lesson detail → `/learn/:enrolmentId` and `/learn/:enrolmentId/lesson/:lessonId`.
- More tab → `/` and the site's full navigation.

The route inventory is verified from `web/src/app/**/page.tsx` by `mobile/src/lib/platform-route.test.ts`. At the time of this change it contains 92 non-admin page routes and 48 admin page routes. The test maps every discovered page (including dynamic routes and auth route groups) to the in-app platform screen and fails if that inventory changes without review.

## Session and navigation safeguards

- The WebView starts at `EXPO_PUBLIC_SITE_URL`; app-originated paths must be relative and pass the route guard.
- Each trusted document gets a short-lived bridge id; native accepts postMessage auth events only from that document id and the configured HTTPS origin.
- Native session credentials travel only in a one-shot JavaScript bridge message to the configured HTTPS origin; they are not put in URLs or logs.
- The web app applies the credentials through its Supabase browser client so existing SSR cookies, page guards, API routes, and database policies remain in force.
- Web sign-in, token refresh, and sign-out are mirrored back to native SecureStore auth state. In a WebView, the native client owns refresh-token rotation and the browser client's timer is disabled to prevent both clients racing the same one-time refresh token; the browser cookie session is updated when native tokens rotate. Admin or other sensitive capabilities still depend on the existing server-side authorization.

The automated route-map, bridge helper tests, mobile/web typechecks, and Expo Android export are required before considering this coverage wired. APK installation and live Supabase sign-in still need a Codespaces/EAS build and device verification.
