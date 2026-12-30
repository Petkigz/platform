export type NativeThemePreference = 'system' | 'light' | 'dark';
export type NativeTextSize = 'normal' | 'large' | 'larger';
export type NativeContrast = 'normal' | 'high';
export type NativeMotion = 'system' | 'reduce';
export type NativeLetterStyle = 'normal' | 'dyslexic';

/** Per-device reading and appearance choices. They are not account fields. */
export type NativeAccessibilityPreferences = {
  theme: NativeThemePreference;
  textSize: NativeTextSize;
  contrast: NativeContrast;
  motion: NativeMotion;
  letterStyle: NativeLetterStyle;
};

export const DEFAULT_NATIVE_PREFERENCES: NativeAccessibilityPreferences = {
  theme: 'system',
  textSize: 'normal',
  contrast: 'normal',
  motion: 'system',
  letterStyle: 'normal',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

/** Parse saved JSON defensively; an unknown or partial version gets safe defaults. */
export function parseNativePreferences(raw: string | null | undefined): NativeAccessibilityPreferences {
  if (!raw) return DEFAULT_NATIVE_PREFERENCES;
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || value.version !== 1) return DEFAULT_NATIVE_PREFERENCES;
    return {
      theme: value.theme === 'light' || value.theme === 'dark' ? value.theme : 'system',
      textSize: value.textSize === 'large' || value.textSize === 'larger' ? value.textSize : 'normal',
      contrast: value.contrast === 'high' ? 'high' : 'normal',
      motion: value.motion === 'reduce' ? 'reduce' : 'system',
      letterStyle: value.letterStyle === 'dyslexic' ? 'dyslexic' : 'normal',
    };
  } catch {
    return DEFAULT_NATIVE_PREFERENCES;
  }
}

export function serializeNativePreferences(preferences: NativeAccessibilityPreferences): string {
  return JSON.stringify({ version: 1, ...preferences });
}

export function textScaleFor(size: NativeTextSize): number {
  if (size === 'large') return 1.15;
  if (size === 'larger') return 1.3;
  return 1;
}

export function reduceMotionFor(preference: NativeMotion, systemReducesMotion: boolean): boolean {
  return preference === 'reduce' || (preference === 'system' && systemReducesMotion);
}

export function resolveNativeTheme(
  preference: NativeThemePreference,
  system: 'light' | 'dark' | null | undefined,
): 'light' | 'dark' {
  if (preference === 'light' || preference === 'dark') return preference;
  return system === 'dark' ? 'dark' : 'light';
}
