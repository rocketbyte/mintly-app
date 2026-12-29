import { useQuery } from '@tanstack/react-query';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useSessionReady } from '@/hooks/use-me';
import { txKeys } from '@/lib/query-keys';
import { getTransactions, type TransactionQuery } from '@/services';

/**
 * How many transactions a choice leaves, asked once it stops changing. Undefined
 * until the answer for exactly this choice is here: the one for an earlier choice
 * is kept under that choice, however late it comes.
 */
export function useTransactionCount(query: TransactionQuery, enabled: boolean): number | undefined {
  const ready = useSessionReady();
  const asked = JSON.stringify(query);
  const settled = useDebouncedValue(asked);
  const { data } = useQuery({
    queryKey: txKeys.count(settled),
    queryFn: async ({ signal }) =>
      (await getTransactions({ ...(JSON.parse(settled) as TransactionQuery), limit: 1 }, { signal })).total,
    enabled: ready && enabled && settled === asked,
  });
  return settled === asked ? data : undefined;
}
