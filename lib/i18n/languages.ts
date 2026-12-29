import { getLocales } from 'expo-localization';

/**
 * UI languages the app ships with. Keep this in sync with the backend's
 * `SUPPORTED_LANGUAGES` (packages/backend-apis/src/types/auth.types.ts) — the
 * `language` field on `/me` only accepts these values.
 */
export const SUPPORTED_LANGUAGES = ['en', 'es'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/** Fallback when neither a saved preference nor a device locale resolves. */
export const DEFAULT_LANGUAGE: Language = 'en';

/** Display names for the language picker. `nativeLabel` is shown to users. */
export const LANGUAGE_LABELS: Record<Language, { englishLabel: string; nativeLabel: string }> = {
  en: { englishLabel: 'English', nativeLabel: 'English' },
  es: { englishLabel: 'Spanish', nativeLabel: 'Español' },
};

/** Locale for dates and numbers. Both write decimals with a point, as amounts are typed here. */
export const DATE_LOCALES: Record<Language, string> = {
  en: 'en-US',
  es: 'es-DO',
};

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

/**
 * The device's preferred UI language, narrowed to a language we support.
 * `expo-localization` returns locales most-preferred-first; we pick the first
 * whose base language code we ship, else fall back to English. Used only when
 * the user has no saved preference (new accounts, first launch).
 */
export function resolveDeviceLanguage(): Language {
  try {
    for (const locale of getLocales()) {
      const code = locale.languageCode?.toLowerCase();
      if (isLanguage(code)) return code;
    }
  } catch {
    // getLocales can throw in some SSR/static contexts — fall through.
  }
  return DEFAULT_LANGUAGE;
}
