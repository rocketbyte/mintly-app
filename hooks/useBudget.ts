import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentBudget, upsertBudget } from '@/services';
import { budgetKeys, insightsKeys } from '@/lib/query-keys';
import { useSessionReady } from '@/hooks/use-me';
import type { Budget, BudgetDraft } from '@/types';

/** The caller's effective (carry-forward aware) budget for the current month. */
export function useCurrentBudget(enabled = true) {
  const ready = useSessionReady();
  return useQuery<Budget | null>({
    queryKey: budgetKeys.current(),
    queryFn: ({ signal }) => getCurrentBudget({ signal }),
    enabled: ready && enabled,
  });
}

/**
 * Saves the budget as one change. The new values show at once, and the previous
 * ones come back if the server does not accept them.
 */
export function useSaveBudget() {
  const queryClient = useQueryClient();
  return useMutation<Budget, Error, BudgetDraft, { previous?: Budget | null }>({
    mutationFn: (draft) => upsertBudget(draft),
    onMutate: async (draft) => {
      await queryClient.cancelQueries({ queryKey: budgetKeys.current() });
      const previous = queryClient.getQueryData<Budget | null>(budgetKeys.current());
      if (previous) queryClient.setQueryData<Budget>(budgetKeys.current(), withDraft(previous, draft));
      return { previous };
    },
    onError: (_error, _draft, context) => queryClient.setQueryData(budgetKeys.current(), context?.previous),
    onSuccess: (budget) => queryClient.setQueryData(budgetKeys.current(), budget),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: budgetKeys.all });
      void queryClient.invalidateQueries({ queryKey: insightsKeys.all });
    },
  });
}

function withDraft(budget: Budget, draft: BudgetDraft): Budget {
  const limitOf = new Map(draft.categories.map((row) => [row.category, row.budget]));
  const kept = budget.categories.map((row) => ({ ...row, budget: limitOf.get(row.category) ?? null }));
  const added = draft.categories.filter((row) => !budget.categories.some(({ category }) => category === row.category));
  return {
    ...budget,
    totalBudget: draft.limitAmount,
    limitAmount: draft.limitAmount,
    locked: draft.locked ?? budget.locked,
    isCarriedForward: false,
    categories: [...kept, ...added.map((row) => ({ ...row, spent: 0 }))],
  };
}
