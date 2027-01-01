import type { Href } from 'expo-router';

/** Route an existing website feature through a dedicated in-app web screen, not the More tab. */
export function inAppPlatformHref(path: string): Href {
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
