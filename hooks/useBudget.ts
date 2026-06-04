import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentBudget, upsertBudget } from '@/services';
import { hasApiAccess } from '@/store/utils';
import type { Budget, BudgetDraft } from '@/types';

/**
 * Query keys for budget data. The budget screen and the dashboard glance both
 * read `current`, so a single cache entry keeps them in sync — an autosave on
 * the screen immediately re-renders the dashboard.
 */
export const budgetKeys = {
  all: ['budget'] as const,
  current: () => [...budgetKeys.all, 'current'] as const,
};

/** The caller's effective (carry-forward aware) budget for the current month. */
export function useCurrentBudget() {
  return useQuery<Budget | null>({
    queryKey: budgetKeys.current(),
    queryFn: getCurrentBudget,
    // Only fetch once the auth token provider is wired; screens live behind the
    // auth gate, so this is true whenever they actually mount.
    enabled: hasApiAccess(),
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
