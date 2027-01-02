import type { Href } from 'expo-router';

const NATIVE_PLATFORM_ROUTES: Readonly<Record<string, Href>> = {
  '/companion/counter': '/companion/counter' as Href,
  '/companion/hijri': '/companion/hijri' as Href,
};

/** Prefer a built native feature route when one exists for the website path. */
export function nativePlatformRoute(path: string): Href | null {
  return NATIVE_PLATFORM_ROUTES[path] ?? null;
}

/** Route a website feature to its native screen or its dedicated in-app web screen, never the More tab. */
export function inAppPlatformHref(path: string): Href {
  const nativeRoute = nativePlatformRoute(path);
  if (nativeRoute) return nativeRoute;
  return { pathname: '/platform-web', params: { path } } as unknown as Href;
}

const PUBLIC_PLATFORM_PATHS = [
  /^\/$/u,
  /^\/(?:about|adults|young|catalogue|policies|verify|paths|teachers|courses|contribute)(?:\/|$)/u,
  /^\/referral\/[^/]+\/?$/u,
] as const;

/** Protected web features must start from the native Supabase sign-in, never a second web login. */
export function platformPathRequiresNativeSession(path: string): boolean {
  const pathname = path.split(/[?#]/u, 1)[0] ?? path;
  if (/^\/(?:courses\/[^/]+\/(?:buy|preview)|sponsor\/apply|share\/invite)(?:\/|$)/u.test(pathname)) return true;
  return !PUBLIC_PLATFORM_PATHS.some((pattern) => pattern.test(pathname));
}
