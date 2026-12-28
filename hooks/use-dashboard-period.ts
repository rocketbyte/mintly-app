import { useMemo } from 'react';
import { useToday } from '@/hooks/use-today';
import { buildPeriod, type DatePeriod } from '@/lib/period';
import { useAppStore } from '@/store';

/** The dates the selected dashboard period covers today. */
export function useDashboardPeriod(): DatePeriod {
  const key = useAppStore((s) => s.dashboardPeriodKey);
  const today = useToday();
  return useMemo(() => buildPeriod(key), [key, today]);
}
