/**
 * Build a same-site link for native screens that hand a feature to the web app.
 * The URL is deliberately optional: an unset or malformed value leaves a clear
 * in-app explanation instead of sending somebody to a guessed domain.
 */
export function publicSiteUrl(path: string): string | null {
  const configured = process.env.EXPO_PUBLIC_SITE_URL?.trim();
  if (!configured || !path.startsWith('/') || path.startsWith('//') || path.includes('\\')) {
    return null;
  }

  try {
    const base = new URL(configured);
    if (base.protocol !== 'https:' || base.username || base.password) return null;

    const target = new URL(path.slice(1), `${base.origin}/`);
    if (target.origin !== base.origin) return null;
    return target.toString();
  } catch {
    return null;
  }
}
