import { useCallback, useState } from 'react';
import { queryClient } from '@/lib/query-client';

/**
 * Generic pull-to-refresh action. Refetches the **active** queries — the ones the
 * currently mounted screen is observing — so any screen refreshes exactly the data
 * it shows without declaring its query keys. `refreshing` drives the indicator and
 * is always cleared (even if a refetch rejects) so the spinner never sticks.
 */
export function useRefresh() {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await queryClient.refetchQueries({ type: 'active' });
    } finally {
      setRefreshing(false);
    }
  }, []);

  return { refreshing, onRefresh };
}
