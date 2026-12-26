'use client';

import { createClient } from '@/lib/supabase/client';
import { DownloadsList, type DownloadsWords } from './downloads-list';
import type { LocaleCode } from '@/lib/i18n/locales';

/** Keep the authenticated RPC out of the standalone offline-shell bundle. */
export function OnlineDownloadsList({ locale, words }: { locale: LocaleCode; words: DownloadsWords }) {
  return (
    <DownloadsList
      locale={locale}
      words={words}
      onForget={(downloadId) =>
        createClient().rpc('forget_offline_lesson', { p_download_id: downloadId })
      }
    />
  );
}
