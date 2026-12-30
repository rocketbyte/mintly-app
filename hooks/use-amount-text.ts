import { useCallback } from 'react';
import { writeAmounts } from '@/lib/amount-text';
import { useTranslation } from '@/lib/i18n';

/** Writes the amounts inside a text of the server as the app does. */
export function useAmountText(): (text: string, isPartial?: boolean) => string {
  const { language } = useTranslation();
  return useCallback((text, isPartial) => writeAmounts(text, language, isPartial), [language]);
}
