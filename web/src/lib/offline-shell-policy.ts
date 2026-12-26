/**
 * Narrow routing policy for the saved-lessons offline fallback.
 *
 * The worker never caches a signed-in page, RSC payload, API response or media
 * response. It precaches only these three generic, same-origin shell assets and
 * substitutes that shell only when a GET navigation to /downloads rejects at
 * the network boundary.
 */
export const OFFLINE_SHELL_CACHE_PREFIX = 'ayahspring-downloads-shell-';

export const OFFLINE_SHELL_ASSETS = [
  '/offline-downloads.html',
  '/offline-downloads.css',
  '/offline-downloads.js',
] as const;

export type OfflineShellRequest = Pick<Request, 'url' | 'method'> & Partial<Pick<Request, 'mode'>>;

const OFFLINE_SHELL_ASSET_PATHS = new Set<string>(OFFLINE_SHELL_ASSETS);

function sameOriginUrl(request: Pick<Request, 'url'>, origin: string): URL | null {
  try {
    const url = new URL(request.url);
    return url.origin === origin ? url : null;
  } catch {
    return null;
  }
}

/** Only the page navigation is eligible for the offline document fallback. */
export function isDownloadsNavigation(request: OfflineShellRequest, origin: string): boolean {
  if (request.method !== 'GET' || request.mode !== 'navigate') return false;
  const url = sameOriginUrl(request, origin);
  return url !== null && url.search === '' && (url.pathname === '/downloads' || url.pathname === '/downloads/');
}

/** Cache lookup is limited to the static document, style and bundled app. */
export function isOfflineShellAssetRequest(request: OfflineShellRequest, origin: string): boolean {
  if (request.method !== 'GET') return false;
  const url = sameOriginUrl(request, origin);
  return url !== null && url.search === '' && OFFLINE_SHELL_ASSET_PATHS.has(url.pathname);
}

/** Sign-out is forwarded, never cached, then the local shell cache is removed. */
export function isOfflineShellSignOut(request: OfflineShellRequest, origin: string): boolean {
  if (request.method !== 'POST') return false;
  const url = sameOriginUrl(request, origin);
  return url !== null && url.search === '' && url.pathname === '/sign-out';
}

/**
 * Network-first with a fallback only for a rejected fetch. An HTTP redirect,
 * authorization response, server error or other HTTP response is returned as-is.
 */
export async function networkFirstDownloadsNavigation(
  request: Request,
  fetchNetwork: (request: Request) => Promise<Response>,
  offlineFallback: () => Promise<Response>,
): Promise<Response> {
  try {
    return await fetchNetwork(request);
  } catch {
    return offlineFallback();
  }
}

/** Mark a cached generic document so its app bundle runs only as a /downloads fallback. */
export async function markOfflineDownloadsShell(response: Response): Promise<Response> {
  const original = await response.text();
  const marked = original.replace('<html lang=', '<html data-offline-shell="true" lang=');
  if (marked === original) return Response.error();

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('content-range');
  headers.delete('etag');
  headers.set('cache-control', 'no-store');
  return new Response(marked, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/**
 * Preserve the server's sign-out result and clear local shell state only after
 * a successful response. Cache deletion failure must not undo a server sign-out.
 */
export async function signOutThenDisableOfflineShell(
  request: Request,
  fetchNetwork: (request: Request) => Promise<Response>,
  disable: () => Promise<void>,
): Promise<Response> {
  const response = await fetchNetwork(request);
  const redirected = response.status >= 300 && response.status < 400;
  if (response.ok || redirected || response.type === 'opaqueredirect') {
    await disable().catch(() => undefined);
  }
  return response;
}
