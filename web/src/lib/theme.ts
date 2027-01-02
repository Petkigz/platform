/**
 * Browser-local colour preference.
 *
 * `system` is the default and lets CSS follow `prefers-color-scheme` without a
 * script or a flash of the wrong surface. Explicit `light` and `dark` choices
 * override the device until the reader returns to `system`.
 */
export const THEME_COOKIE = 'ayahspring_theme';
export const THEMES = ['system', 'dark', 'light'] as const;
export type Theme = (typeof THEMES)[number];
export const DEFAULT_THEME: Theme = 'system';

export function parseTheme(value: unknown): Theme {
  return value === 'dark' || value === 'light' || value === 'system' ? value : DEFAULT_THEME;
}

/** Read this site's theme cookie without treating an absent value as a saved override. */
export function themeFromCookie(cookieHeader: string): Theme | null {
  const match = cookieHeader.match(/(?:^|;\s*)ayahspring_theme=([^;]*)/u);
  if (!match) return null;
  try {
    const value = decodeURIComponent(match[1] ?? '');
    return THEMES.includes(value as Theme) ? (value as Theme) : null;
  } catch {
    return null;
  }
}

/** The compact button cycles system → dark → light → system. */
export function nextTheme(current: Theme): Theme {
  switch (current) {
    case 'system': return 'dark';
    case 'dark': return 'light';
    case 'light': return 'system';
  }
}

/**
 * Only explicit choices need an attribute. With no attribute, the system
 * preference is applied in CSS before the page is painted.
 */
export function themeAttributes(theme: Theme): { 'data-theme'?: 'dark' | 'light' } {
  return theme === 'system' ? {} : { 'data-theme': theme };
}

/** One year, path-wide. `Secure` is supplied only on HTTPS so local HTTP still works. */
export function themeCookie(theme: Theme, secure = false): string {
  return `${THEME_COOKIE}=${encodeURIComponent(theme)}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax${secure ? '; Secure' : ''}`;
}
