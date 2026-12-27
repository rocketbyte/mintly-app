import { useCallback } from 'react';
import { format } from 'date-fns';
import { es as esDateFns } from 'date-fns/locale';
import { useTranslation } from '@/lib/i18n';

/** Short localized label for a `YYYY-MM-DD` day, e.g. "Jun 5" or "5 jun". */
export function useDayLabel(): (day: string) => string {
  const { language } = useTranslation();
  return useCallback(
    (day: string) =>
      language === 'es'
        ? format(new Date(`${day}T00:00:00`), 'd MMM', { locale: esDateFns })
        : format(new Date(`${day}T00:00:00`), 'MMM d'),
    [language],
  );
}
