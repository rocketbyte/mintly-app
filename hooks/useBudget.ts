import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentBudget, upsertBudget } from '@/services';
import { budgetKeys } from '@/lib/query-keys';
import { useSessionReady } from '@/hooks/use-me';
import type { Budget, BudgetDraft } from '@/types';

/** The caller's effective (carry-forward aware) budget for the current month. */
export function useCurrentBudget() {
  const ready = useSessionReady();
  return useQuery<Budget | null>({
    queryKey: budgetKeys.current(),
    queryFn: getCurrentBudget,
    // Gated on a ready session (auth + `/me` success) like all domain queries.
    enabled: ready,
    staleTime: 30_000,
  });
}

/**
 * Upserts the budget and writes the server's response straight into the
 * `current` cache, so every consumer reflects the new totals without a refetch.
 * Used for autosave — callers fire it on each slider/total change.
 */
export function useSaveBudget() {
  const queryClient = useQueryClient();
  return useMutation<Budget, Error, BudgetDraft>({
    mutationFn: (draft) => upsertBudget(draft),
    onSuccess: (budget) => {
      queryClient.setQueryData(budgetKeys.current(), budget);
    },
  });
}
