declare module 'offline-downloads-messages' {
  import type { LocaleCode } from './lib/i18n/locales.ts';
  import type { MessageKey } from './lib/i18n/messages/en.ts';

  export const OFFLINE_TRANSLATIONS: Partial<Record<LocaleCode, Partial<Record<MessageKey, string>>>> & {
    en: Partial<Record<MessageKey, string>>;
  };
  export const OFFLINE_NOTICE: string;
}
