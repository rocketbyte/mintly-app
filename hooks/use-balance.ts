import { useQuery } from '@tanstack/react-query';
import { getBalance, getFixedExpensesSummary, getSpendingPace, getTransactions } from '@/services';
import { balanceKeys, dashboardKeys, fixedExpenseKeys, spendingPaceKeys } from '@/lib/query-keys';
import { useSessionReady } from '@/hooks/use-me';
import type { Balance, FixedExpensesSummary, SpendingPace, Transaction } from '@/types';
import type { DatePeriod } from '@/lib/period';

const DASHBOARD_PAGE_SIZE = 200;

/** Income/expense/net totals for a period (defaults to current month server-side). */
export function useBalance(period?: Partial<DatePeriod>) {
  const ready = useSessionReady();
  return useQuery<Balance>({
    queryKey: balanceKeys.range(period),
    queryFn: () => getBalance(period),
    enabled: ready,
    staleTime: 30_000,
    // The dashboard must revalidate when refocused if its data has gone stale.
    refetchOnWindowFocus: true,
  });
}

/** Spending pace (projected spend + status) for a period — drives the dashboard's projected stat and daily-avg colour. */
export function useSpendingPace(period?: Partial<DatePeriod>) {
  const ready = useSessionReady();
  return useQuery<SpendingPace>({
    queryKey: spendingPaceKeys.range(period),
    queryFn: () => getSpendingPace(period),
    enabled: ready,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}

/**
 * Recurring fixed-expense summary — its own cache entry, independent of the
 * dashboard period (the figure is a rolling previous+current month total, not a
 * per-period number). Invalidated alongside other transaction-derived data.
 */
export function useFixedExpensesSummary() {
  const ready = useSessionReady();
  return useQuery<FixedExpensesSummary>({
    queryKey: fixedExpenseKeys.summary(),
    queryFn: getFixedExpensesSummary,
    enabled: ready,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}

/** Transactions within the dashboard period — its own cache entry, not the list's. */
export function useDashboardTransactions(period: DatePeriod) {
  const ready = useSessionReady();
  return useQuery<Transaction[]>({
    queryKey: dashboardKeys.transactions(period),
    queryFn: async () => {
      const { transactions } = await getTransactions({
        startDate: period.startDate,
        endDate: period.endDate,
        limit: DASHBOARD_PAGE_SIZE,
        offset: 0,
      });
      return transactions;
    },
    enabled: ready,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}
