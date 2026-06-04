import type { StateCreator } from 'zustand';
import * as ApiService from '@/services';
import type { BudgetSlice, RootState } from '@/store/types';
import { hasApiAccess } from '@/store/utils';
import type { Budget, BudgetDraft } from '@/types';

export const createBudgetSlice: StateCreator<RootState, [], [], BudgetSlice> = (set) => ({
  budget: null,

  fetchBudget: async () => {
    if (!hasApiAccess()) return;
    try {
      const budget = await ApiService.getCurrentBudget();
      if (budget) set({ budget });
    } catch {
      // Keep current state on transient failures.
    }
  },

  saveBudget: async (draft: BudgetDraft): Promise<Budget> => {
    // Persist and replace the stored budget so the dashboard reflects it
    // immediately. Errors propagate so the caller can surface them.
    const budget = await ApiService.upsertBudget(draft);
    set({ budget });
    return budget;
  },
});
