import type { ReactNode } from 'react';
import { cookies, headers } from 'next/headers';

import { AuthShell } from '@/app/_shared/auth-shell';
import { LOCALE_COOKIE, chooseLocale, languageShownFor } from '@/lib/i18n';

/** One frame for sign-in, account creation and recovery. */
export default async function AuthLayout({ children }: { children: ReactNode }) {
  const jar = await cookies();
  const hdrs = await headers();
  const { code } = chooseLocale({
    chosen: jar.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get('accept-language'),
  });
  const shown = languageShownFor(code, 'footer');

  return (
    <AuthShell locale={{ code: shown.code, dir: shown.dir }}>
      {children}
    </AuthShell>
  );
}
