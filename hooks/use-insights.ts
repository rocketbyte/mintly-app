import { useMemo } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTenant, useSessionReady, useWalletSettings } from '@/hooks/use-me';
import { useToday } from '@/hooks/use-today';
import { buildPeriod, type DatePeriod, type PeriodKey } from '@/lib/period';
import { insightsKeys, spendingPaceKeys } from '@/lib/query-keys';
import { getInsights, getMonthlyExpenses, getSpendingPace } from '@/services';

/** The dates a named period covers today in the wallet's timezone. */
export function usePeriod(key: PeriodKey): DatePeriod {
  const today = useToday();
  return useMemo(() => buildPeriod(key, today), [key, today]);
}

/** Every figure of a period, calculated by the server. */
export function useInsights(period: DatePeriod, enabled = true) {
  const ready = useSessionReady();
  const today = useToday();
  const { timezone, currency } = useWalletSettings();
  const isWalletKnown = !useTenant().isPending;
  return useQuery({
    queryKey: insightsKeys.period(period),
    queryFn: ({ signal }) => getInsights(period, { today, timezone, currency }, { signal }),
    enabled: ready && isWalletKnown && enabled,
  });
}

/** One month (`YYYY-MM`) with and without cards. The month before stays, marked as such, while another loads. */
export function useMonthlyExpenses(month: string) {
  const ready = useSessionReady();
  return useQuery({
    queryKey: insightsKeys.month(month),
    queryFn: ({ signal }) => getMonthlyExpenses(month, { signal }),
    enabled: ready,
    placeholderData: keepPreviousData,
  });
}

/** How fast the money of this month goes. It waits for the figures of the page, and never holds them. */
export function useSpendingPace(period: DatePeriod, enabled: boolean) {
  const ready = useSessionReady();
  return useQuery({
    queryKey: spendingPaceKeys.range(period),
    queryFn: ({ signal }) => getSpendingPace(period, { signal }),
    enabled: ready && enabled,
  });
}

/** Alerts waiting, for the badges. They come with the month's figures, so they need no request of their own. */
export function useUnreadAlerts(): number {
  return useInsights(usePeriod('thisMonth')).data?.unreadAlerts ?? 0;
}
