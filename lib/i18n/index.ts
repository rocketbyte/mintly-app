import { I18n } from 'i18n-js';
import { en, type Messages } from './messages/en';
import { es } from './messages/es';
import type { LaterMessages } from './messages/later.en';
import { DEFAULT_LANGUAGE } from './languages';

/**
 * The shared i18n-js instance. `locale` is kept in sync with the app store by
 * `useTranslation` on every render, so changing the store's `language` re-keys
 * every translated component. `enableFallback` means a missing Spanish key
 * silently falls back to English instead of rendering the raw key.
 */
export const i18n = new I18n({ en, es });
i18n.enableFallback = true;
i18n.defaultLocale = DEFAULT_LANGUAGE;
i18n.locale = DEFAULT_LANGUAGE;

/**
 * Union of every valid dot-path key in the catalog (e.g. `'nav.signOut'`).
 * Derived from the English catalogs so a typo in `t('…')` is a compile error.
 * The sections of `later.en.ts` have words only in pages made with `lazyPage` and in the sheets.
 */
type Leaves<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${Leaves<T[K]>}`;
}[keyof T & string];

export type TranslationKey = Leaves<Messages & LaterMessages>;

export type { Language } from './languages';
export {
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  LANGUAGE_LABELS,
  DATE_LOCALES,
  isLanguage,
  resolveDeviceLanguage,
} from './languages';
export { useTranslation, useCategoryLabel } from './useTranslation';
