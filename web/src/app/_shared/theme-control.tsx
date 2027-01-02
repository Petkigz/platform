'use client';

import { useState } from 'react';

import { nextTheme, themeCookie, type Theme } from '@/lib/theme';

type ThemeControlWords = {
  legend: string;
  change: string;
  choices: Record<Theme, string>;
};

function Glyph({ mode }: { mode: Theme }) {
  if (mode === 'dark') {
    return (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
        <path d="M20.2 15.2A8.4 8.4 0 0 1 8.8 3.8 8.5 8.5 0 1 0 20.2 15.2Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M16.5 3.5v3M15 5h3M20 7.5v2M19 8.5h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (mode === 'light') {
    return (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 21h8M12 17v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** A one-tap, three-state control: system → dark → light → system. */
export type ThemeControlProps = {
  initialTheme: Theme;
  words: ThemeControlWords;
  lang?: string;
  dir?: 'ltr' | 'rtl';
};

export function ThemeControl({
  initialTheme,
  words,
  lang,
  dir,
}: ThemeControlProps) {
  const [mode, setMode] = useState<Theme>(initialTheme);
  const label = `${words.legend}: ${words.choices[mode]}. ${words.change}.`;

  function change() {
    const chosen = nextTheme(mode);
    setMode(chosen);
    if (chosen === 'system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', chosen);
    document.cookie = themeCookie(chosen, window.location.protocol === 'https:');
  }

  return (
    <button
      type="button"
      className="theme-control"
      onClick={change}
      aria-label={label}
      title={label}
      data-theme-mode={mode}
      lang={lang}
      dir={dir}
    >
      <Glyph mode={mode} />
      <span className="theme-control-state" aria-hidden="true">{words.choices[mode]}</span>
    </button>
  );
}

export type { ThemeControlWords };
