# Mobile feature coverage

The **More** tab is a native feature directory, not a website home page. Core learning, family, certificates, account, and accessibility flows stay on native screens. More complex services open a dedicated authenticated WebView screen inside the app; they do not launch the phone's browser.

## Route-to-mobile map

| Platform area | Mobile access | Coverage |
| --- | --- | --- |
| Home, course catalogue, learner enrolments, course and lesson outlines, certificates, verification, policies, family overview, and device accessibility preferences | Existing native tabs and screens | Native screens remain the primary flow. |
| Orders, subscriptions, account security, language, checkout, guardian consent, protected playback, discussions, teaching, live sessions, institutions, support, companion tools, and other complex website features | **More → a named feature**; native buttons deep-link to the relevant dedicated in-app feature screen | Website routes and server behavior are reused without leaving the app. Protected routes require the native session first. |
| Admin | **More → Staff workspace**, when the signed-in web account is authorized | Kept available; native code does not invent or broaden admin permissions. |
| External HTTPS destinations reached inside a feature | Remain in the in-app WebView without opening the phone's browser | Session credentials are never sent to an external origin. `mailto:` and `tel:` use the device handler. |

Native access includes:

- **More** is a native directory of app and platform features.
- Account settings and language, order history, subscriptions, teaching, support, discussions, companion tools, institutions, and staff workspace open as named in-app features.
- Course checkout, guardian consent, and full lesson tools are reachable from their native course or lesson screens.
- Admin pages remain available through the staff entry point, with the website's existing server-side authorization authoritative.

The route inventory is verified from `web/src/app/**/page.tsx` by `mobile/src/lib/platform-route.test.ts`. It currently contains 92 non-admin page routes and 48 admin page routes. Every discovered route maps to the dedicated in-app feature screen, not to the More tab itself.

## One native sign-in

- Protected in-app feature routes check the native Supabase session first. If signed out, the app opens its native sign-in screen and returns to the requested feature afterward.
- The native app session is authoritative. A stale web-only session cannot silently sign the app back in; the app clears it instead.
- Before showing a protected web feature, the WebView waits for the bridge to confirm the same native session. A failed or timed-out handshake blocks the page; it never falls through to a second website login.
- Native session credentials travel only in a one-shot JavaScript message to the configured first-party HTTPS origin, with an ephemeral per-document bridge id. Credentials are not put in URLs or logs.
- The web app applies the native session through its Supabase browser client so existing SSR cookies, page guards, API routes, and database policies remain in force. The website's server authorization and RLS remain authoritative.
- Native SecureStore owns refresh-token rotation in a WebView. The browser client's auto-refresh timer is disabled there to avoid two clients racing the same one-time refresh token; normal browsers retain automatic refresh.

The EAS development and preview profiles must point at a Vercel deployment that contains the web bridge. The current PR preview is `https://platform-git-arena-4f30fd1d-platform-petkigz.vercel.app`; the production host must not be used for preview builds until the bridge is deployed there. When the preview deployment changes, update the EAS site URL to that deployment before building another test APK.

Automated route-map, bridge, typecheck, lint, and Android export checks cover the wiring. A preview APK install and live Supabase sign-in roundtrip still require Codespaces/EAS and a device.
