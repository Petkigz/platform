import { createRoot } from 'react-dom/client';
import { DownloadsList, type DownloadsWords } from './app/downloads/downloads-list.tsx';
import {
  OFFLINE_NOTICE,
  OFFLINE_SHELL_MESSAGE_KEYS,
  OFFLINE_SHELL_WORD_KEYS,
} from './app/downloads/offline-shell-messages.ts';
import { chooseLocale, LOCALE_COOKIE, localeByCode, type LocaleCode } from './lib/i18n/locales.ts';
import { OFFLINE_TRANSLATIONS } from 'offline-downloads-messages';

function cookie(name: string): string | null {
  const prefix = `${encodeURIComponent(name)}=`;
  for (const part of document.cookie.split(';')) {
    const item = part.trim();
    if (!item.startsWith(prefix)) continue;
    try {
      return decodeURIComponent(item.slice(prefix.length));
    } catch {
      return item.slice(prefix.length);
    }
  }
  return null;
}

function offlineLocale(): LocaleCode {
  const { code } = chooseLocale({
    chosen: cookie(LOCALE_COOKIE),
    acceptLanguage: navigator.languages?.join(',') || navigator.language || null,
  });
  // Every currently offered downloads translation is complete. If a future
  // locale is added before its downloads words, use English and mark it as such.
  return code === 'en' || Object.hasOwn(OFFLINE_TRANSLATIONS, code) ? code : 'en';
}

function OfflineDownloadsApp() {
  const locale = offlineLocale();
  const own = locale === 'en' ? undefined : OFFLINE_TRANSLATIONS[locale];
  const text = (name: keyof typeof OFFLINE_SHELL_MESSAGE_KEYS): string => {
    const key = OFFLINE_SHELL_MESSAGE_KEYS[name];
    return own?.[key] ?? OFFLINE_TRANSLATIONS.en[key] ?? '';
  };
  const words = Object.fromEntries(OFFLINE_SHELL_WORD_KEYS.map((name) => [name, text(name)])) as DownloadsWords;
  const direction = localeByCode(locale).dir;

  document.documentElement.lang = locale;
  document.documentElement.dir = direction;
  document.title = `${text('title')} · AyahSpring`;

  return (
    <div className="container section" lang={locale} dir={direction}>
      <p className="eyebrow">AyahSpring</p>
      <h1>{text('title')}</h1>
      <section className="card">
        <DownloadsList locale={locale} words={words} />
      </section>
      <p className="muted" lang="en" dir="ltr">{OFFLINE_NOTICE}</p>
    </div>
  );
}

const mount = document.getElementById('offline-downloads-root');

// The HTML is a public, cacheable asset used as a response body at /downloads.
// The worker marks only that fallback response; loading the asset URL directly
// must not reveal the IndexedDB lesson list.
if (mount && document.documentElement.dataset.offlineShell === 'true') {
  createRoot(mount).render(<OfflineDownloadsApp />);
}
