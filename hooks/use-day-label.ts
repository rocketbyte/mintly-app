import { useCallback } from 'react';
import { useToday } from '@/hooks/use-today';
import { formatDay, type Day } from '@/lib/period';
import { useTranslation } from '@/lib/i18n';

/** Short localized label for a day, e.g. "Jun 5" or "5 jun", with the year when it is another one. */
export function useDayLabel(): (day: Day) => string {
  const { language } = useTranslation();
  const today = useToday();
  return useCallback((day: Day) => formatDay(day, language, today), [language, today]);
}

/** The same without the year, for days so near that it could only be one. */
export function useNearDayLabel(): (day: Day) => string {
  const { language } = useTranslation();
  return useCallback((day: Day) => formatDay(day, language, day), [language]);
}
