/**
 * Return true only for an explicit Origin matching the request's external
 * host. Next's dev server may expose an internal request URL such as
 * `http://0.0.0.0:3000` while preserving the browser-facing Host header, so
 * compare against that host and honor only a valid forwarded protocol.
 */
export function hasSameOrigin(request: Pick<Request, 'url' | 'headers'>): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;

  try {
    const requestUrl = new URL(request.url);
    const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
    const protocol = forwardedProto === 'http' || forwardedProto === 'https'
      ? forwardedProto
      : requestUrl.protocol.slice(0, -1);
    const host = request.headers.get('host') ?? requestUrl.host;
    const expectedOrigin = new URL(`${protocol}://${host}`).origin;
    const suppliedOrigin = new URL(origin);

    // Origin headers are serialized as an origin without a trailing slash,
    // path, credentials, query, or fragment. Require that canonical form.
    return origin === suppliedOrigin.origin && suppliedOrigin.origin === expectedOrigin;
  } catch {
    return false;
  }
}
