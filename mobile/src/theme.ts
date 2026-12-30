import { useFonts } from 'expo-font';
import * as SecureStore from 'expo-secure-store';
import { createElement, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, StyleSheet, useColorScheme } from 'react-native';

import {
  DEFAULT_NATIVE_PREFERENCES,
  parseNativePreferences,
  reduceMotionFor,
  resolveNativeTheme,
  serializeNativePreferences,
  textScaleFor,
  type NativeAccessibilityPreferences,
} from '@/lib/native-preferences';

export type { NativeAccessibilityPreferences } from '@/lib/native-preferences';
export type ThemeMode = 'light' | 'dark';
export type ThemeColors = { [Key in keyof typeof lightColors]: string };

export const lightColors = {
  canvas: '#f4f8f5',
  surface: '#ffffff',
  surfaceAlt: '#f9fcfa',
  green: '#0b6b3a',
  greenDark: '#063d22',
  greenDeep: '#0a5230',
  greenSoft: '#e4f2ea',
  text: '#0f231a',
  textSoft: '#3f574b',
  muted: '#5c6f65',
  border: '#dfe8e2',
  borderSoft: '#ecf2ee',
  softGreen: '#f1f8f4',
  gold: '#b58a2a',
  warning: '#7a4d12',
  warningBackground: '#fdf8ec',
  danger: '#b23c3c',
  dangerBackground: '#fdf3f3',
  buttonText: '#ffffff',
} as const;

export const darkColors = {
  canvas: '#0e1712',
  surface: '#16211a',
  surfaceAlt: '#1d2a21',
  green: '#7bd99d',
  greenDark: '#d5eddb',
  greenDeep: '#b8dfc3',
  greenSoft: '#294332',
  text: '#f0f4f1',
  textSoft: '#d0dbd2',
  muted: '#b0c1b5',
  border: '#35493b',
  borderSoft: '#293a30',
  softGreen: '#1b2d22',
  gold: '#d6b55f',
  warning: '#f0cb76',
  warningBackground: '#332c1b',
  danger: '#ff9a9a',
  dangerBackground: '#341e22',
  buttonText: '#07150b',
} as const;

export const radii = {
  card: 18,
  control: 13,
  pill: 999,
} as const;

const ACCESSIBILITY_KEY = 'ayahspring.accessibility.v1';

function highContrastColors(mode: ThemeMode): ThemeColors {
  if (mode === 'dark') {
    return {
      canvas: '#000000',
      surface: '#000000',
      surfaceAlt: '#101010',
      green: '#aaffc2',
      greenDark: '#ffffff',
      greenDeep: '#d4ffe0',
      greenSoft: '#173321',
      text: '#ffffff',
      textSoft: '#f1f1f1',
      muted: '#e4e4e4',
      border: '#ffffff',
      borderSoft: '#d4d4d4',
      softGreen: '#0c1e12',
      gold: '#ffe27a',
      warning: '#ffe27a',
      warningBackground: '#1b1600',
      danger: '#ffb1b1',
      dangerBackground: '#230000',
      buttonText: '#000000',
    };
  }
  return {
    canvas: '#ffffff',
    surface: '#ffffff',
    surfaceAlt: '#ffffff',
    green: '#005522',
    greenDark: '#001b0b',
    greenDeep: '#003d19',
    greenSoft: '#d8ffe4',
    text: '#000000',
    textSoft: '#111111',
    muted: '#222222',
    border: '#3a3a3a',
    borderSoft: '#666666',
    softGreen: '#effff3',
    gold: '#684800',
    warning: '#4a2e00',
    warningBackground: '#fff4c7',
    danger: '#8b0000',
    dangerBackground: '#ffe5e5',
    buttonText: '#ffffff',
  };
}

function themedColors(mode: ThemeMode, highContrast: boolean): ThemeColors {
  return highContrast ? highContrastColors(mode) : mode === 'dark' ? darkColors : lightColors;
}

type ThemeContextValue = {
  mode: ThemeMode;
  colors: ThemeColors;
  preferences: NativeAccessibilityPreferences;
  preferencesLoaded: boolean;
  fontsLoaded: boolean;
  fontScale: number;
  reduceMotion: boolean;
  fontFamily: 'OpenDyslexic' | 'OpenDyslexicBold' | null;
  savePreferences: (next: NativeAccessibilityPreferences) => Promise<boolean>;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [preferences, setPreferences] = useState(DEFAULT_NATIVE_PREFERENCES);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [systemReducesMotion, setSystemReducesMotion] = useState(false);
  const changedBeforeLoad = useRef(false);
  const [fontsLoaded] = useFonts({
    OpenDyslexic: require('../assets/OpenDyslexic-Regular.ttf'),
    OpenDyslexicBold: require('../assets/OpenDyslexic-Bold.ttf'),
  });

  useEffect(() => {
    let active = true;
    void SecureStore.getItemAsync(ACCESSIBILITY_KEY)
      .then((raw) => {
        if (active && !changedBeforeLoad.current) setPreferences(parseNativePreferences(raw));
      })
      .catch(() => {
        // Settings remain usable for this session when the device cannot read storage.
      })
      .finally(() => {
        if (active) setPreferencesLoaded(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => { if (active) setSystemReducesMotion(enabled); })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystemReducesMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  const savePreferences = useCallback(async (next: NativeAccessibilityPreferences): Promise<boolean> => {
    const validated = parseNativePreferences(serializeNativePreferences(next));
    changedBeforeLoad.current = true;
    setPreferences(validated);
    try {
      await SecureStore.setItemAsync(ACCESSIBILITY_KEY, serializeNativePreferences(validated));
      return true;
    } catch {
      return false;
    }
  }, []);

  const mode = resolveNativeTheme(preferences.theme, systemScheme);
  const colors = useMemo(() => themedColors(mode, preferences.contrast === 'high'), [mode, preferences.contrast]);
  const fontScale = textScaleFor(preferences.textSize);
  const reduceMotion = reduceMotionFor(preferences.motion, systemReducesMotion);
  const fontFamily = fontsLoaded && preferences.letterStyle === 'dyslexic' ? 'OpenDyslexic' : null;
  const value = useMemo<ThemeContextValue>(() => ({
    mode,
    colors,
    preferences,
    preferencesLoaded,
    fontsLoaded,
    fontScale,
    reduceMotion,
    fontFamily,
    savePreferences,
  }), [mode, colors, preferences, preferencesLoaded, fontsLoaded, fontScale, reduceMotion, fontFamily, savePreferences]);

  return createElement(ThemeContext.Provider, { value }, children);
}

export function useSystemTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useSystemTheme must be used inside ThemeProvider.');
  return value;
}

function scaleTextStyles<T>(styles: T, scale: number, dyslexic: boolean): T {
  if (Array.isArray(styles)) {
    return styles.map((style) => scaleTextStyles(style, scale, dyslexic)) as T;
  }
  if (styles === null || typeof styles !== 'object') return styles;

  const record = styles as Record<string, unknown>;
  const textStyle = typeof record.fontSize === 'number' || typeof record.lineHeight === 'number';
  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record)) {
    if (key === 'fontSize' && typeof value === 'number') output[key] = Math.round(value * scale);
    else if (key === 'lineHeight' && typeof value === 'number') output[key] = Math.round(value * scale);
    else if (key === 'fontFamily' && dyslexic && textStyle) output[key] = value;
    else output[key] = scaleTextStyles(value, scale, dyslexic);
  }

  if (dyslexic && textStyle) {
    const weight = String(record.fontWeight ?? '400');
    const bold = weight === 'bold' || (Number.parseInt(weight, 10) || 0) >= 600;
    output.fontFamily = bold ? 'OpenDyslexicBold' : 'OpenDyslexic';
    // The selected font file already contains the requested weight.
    delete output.fontWeight;
  }
  return output as T;
}

/** Create a memoised, device-aware StyleSheet from one shared palette. */
export function useThemedStyles<T>(createStyles: (colors: ThemeColors) => T): T {
  const { colors, fontScale, preferences } = useSystemTheme();
  return useMemo(() => {
    const styles = createStyles(colors);
    if (fontScale === 1 && preferences.letterStyle === 'normal') return styles;
    return scaleTextStyles(styles, fontScale, preferences.letterStyle === 'dyslexic');
  }, [colors, createStyles, fontScale, preferences.letterStyle]);
}
