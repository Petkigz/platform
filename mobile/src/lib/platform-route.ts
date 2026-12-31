import type { Href } from 'expo-router';

/** Route an existing website feature through the authenticated in-app platform tab. */
export function inAppPlatformHref(path: string): Href {
  return { pathname: '/platform', params: { path } } as unknown as Href;
}
