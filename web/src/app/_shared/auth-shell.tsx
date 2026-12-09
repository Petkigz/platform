import type { ReactNode } from 'react';
import Link from 'next/link';

import { translator, type Direction, type LocaleCode } from '@/lib/i18n';
import { ayahForDate } from '@/lib/inspiration';

import { BrandMark } from './brand-mark';

/** The calm, branded frame shared by sign-in, sign-up and account recovery. */
export function AuthShell({
  children,
  locale,
}: {
  children: ReactNode;
  locale: { code: LocaleCode; dir: Direction };
}) {
  const ayah = ayahForDate(new Date());
  const t = translator(locale.code);

  return (
    <section className="auth-scene">
      <div className="container auth-shell">
        <aside
          className="auth-story"
          aria-label="AyahSpring"
          lang={locale.code}
          dir={locale.dir}
        >
          <div className="auth-story-top">
            <Link href="/" className="auth-brand" lang="en" dir="ltr">
              <BrandMark className="auth-brand-mark" />
              <span>AyahSpring</span>
            </Link>
            <p className="auth-story-tagline" lang={locale.code} dir={locale.dir}>
              {t('footer.tagline')}
            </p>
          </div>

          <figure className="auth-ayah" aria-labelledby="auth-ayah-label">
            <figcaption
              id="auth-ayah-label"
              className="auth-ayah-label"
              lang={locale.code}
              dir={locale.dir}
            >
              {t('auth.verseToday')}
            </figcaption>
            <blockquote lang="ar" dir="rtl" className="auth-ayah-arabic">
              {ayah.arabic}
            </blockquote>
            <p className="auth-ayah-translation" lang="en" dir="ltr">
              {ayah.translation}
            </p>
            <a
              className="auth-ayah-source"
              href={ayah.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              lang={locale.code}
              dir={locale.dir}
            >
              {t('auth.verseCitation', { reference: ayah.reference })}
              <span lang="en" dir="ltr"> · Sahih International · Quran.com</span>
            </a>
          </figure>
        </aside>

        <div className="auth-form-column">{children}</div>
      </div>
    </section>
  );
}
