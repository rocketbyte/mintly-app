import { useEffect } from 'react';
import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import type { Destination } from '@/components/navigation/destinations';
import { creditCardsQuery } from '@/hooks/use-credit-cards';
import { insightsQuery, monthlyExpensesQuery } from '@/hooks/use-insights';
import { useSessionReady, useTenant, useWalletSettings } from '@/hooks/use-me';
import { useToday } from '@/hooks/use-today';
import { transactionsQuery } from '@/hooks/use-transactions';
import { buildPeriod, monthOf } from '@/lib/period';
import { placeCode } from '@/lib/place-code';
import { toTransactionQuery } from '@/lib/transaction-filters';
import { useAppStore } from '@/store';

/** Asks for the data of a place while a finger or the pointer is on its button, a moment before it opens. */
export function usePreparePlace(): (place: Destination) => void {
  const qc = useQueryClient();
  const ready = useSessionReady();
  const isWalletKnown = !useTenant().isPending;
  const today = useToday();
  const { timezone, currency } = useWalletSettings();
  return ({ label }) => {
    if (!ready || !isWalletKnown) return;
    const { transactionFilters, dashboardPeriodKey } = useAppStore.getState();
    if (label === 'nav.activity') void qc.prefetchInfiniteQuery(transactionsQuery(toTransactionQuery(transactionFilters, today)));
    if (label === 'nav.cards' || label === 'nav.spending') void qc.prefetchQuery(creditCardsQuery);
    if (label === 'nav.spending') {
      const period = buildPeriod(dashboardPeriodKey, today);
      void qc.prefetchQuery(insightsQuery(period, { today, timezone, currency }));
      void qc.prefetchQuery(monthlyExpensesQuery(monthOf(period.endDate)));
    }
  };
}

const STILL_MS = 1000;

/** Loads the code of the other places when Home has been still for a moment. It asks for no data. */
export function PrepareOtherPlaces() {
  const isBusy = useIsFetching() > 0;
  useEffect(() => {
    if (isBusy) return;
    // Without a connection each page tries again when it is opened, and says so.
    const timer = setTimeout(() => void Promise.all([import('@/lib/i18n/later'), ...Object.values(placeCode).map((load) => load())]).catch(() => {}), STILL_MS);
    return () => clearTimeout(timer);
  }, [isBusy]);
  return null;
}
