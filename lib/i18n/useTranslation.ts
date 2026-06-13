import { useCallback } from 'react';
import { useAppStore } from '@/store';
import { i18n, type TranslationKey } from './index';

export interface TranslateOptions {
  /** Interpolation values for `{{placeholders}}` in the message. */
  [key: string]: string | number | undefined;
}

/**
 * Translation hook. Reads the active `language` from the store (so components
 * re-render when it changes) and points the shared i18n instance at it before
 * returning a typed `t()`. Always call this inside a component rather than
 * importing `i18n.t` directly, otherwise the component won't react to a
 * language switch.
 */
export function useTranslation() {
  const language = useAppStore((s) => s.language);

  // Keep the singleton's locale aligned with store state on every render.
  // Cheap, idempotent, and guarantees `t()` below resolves the right catalog.
  i18n.locale = language;

  const t = useCallback(
    (key: TranslationKey, options?: TranslateOptions) => i18n.t(key, options),
    [language],
  );

  return { t, language };
}

/** Catalog keys for months, indexed by `Date.getMonth()` (0 = January). */
const MONTH_KEYS = [
  'jan', 'feb', 'mar', 'apr', 'may', 'jun',
  'jul', 'aug', 'sep', 'oct', 'nov', 'dec',
] as const;

/**
 * Localized month name for a 0-based month index. Returns a hook-bound helper
 * so callers re-render on a language switch (e.g. `monthName(date.getMonth())`).
 */
export function useMonthName(): (monthIndex: number) => string {
  const { t } = useTranslation();
  return useCallback(
    (monthIndex: number) => t(`months.${MONTH_KEYS[monthIndex] ?? 'jan'}` as TranslationKey),
    [t],
  );
}

/**
 * Localized category label for a canonical category key. Falls back to the
 * raw key for any value not in the catalog (e.g. an unmapped backend category).
 */
export function useCategoryLabel(): (categoryKey: string) => string {
  const { t } = useTranslation();
  return useCallback(
    (categoryKey: string) => {
      const key = `categories.${categoryKey}` as TranslationKey;
      const label = t(key);
      // i18n-js with a missing key returns a "[missing …]" marker; fall back.
      return label.startsWith('[missing') ? categoryKey : label;
    },
    [t],
  );
}
