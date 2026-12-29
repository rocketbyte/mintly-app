import { useCallback } from 'react';
import { router } from 'expo-router';
import { DEFAULT_TRANSACTION_FILTERS, type TransactionFilters } from '@/lib/transaction-filters';
import { useAppStore } from '@/store';

/** Opens Activity with only these filters. Back returns to the page it was opened from. */
export function useOpenActivity(): (filters: Partial<TransactionFilters>) => void {
  const setFilters = useAppStore((s) => s.setTransactionFilters);
  return useCallback(
    (filters) => {
      setFilters({ ...DEFAULT_TRANSACTION_FILTERS, ...filters });
      router.push('/transactions');
    },
    [setFilters],
  );
}
