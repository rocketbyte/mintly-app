import type { StateCreator } from 'zustand';
import * as ApiService from '@/services';
import { MOCK_BUDGET } from '@/mocks';
import type { BudgetSlice, RootState } from '@/store/types';
import { hasApiAccess } from '@/store/utils';

export const createBudgetSlice: StateCreator<RootState, [], [], BudgetSlice> = (set) => ({
  budget: null,

  fetchBudget: async () => {
    if (!hasApiAccess()) {
      set({ budget: MOCK_BUDGET });
      return;
    }
    try {
      const budget = await ApiService.getCurrentBudget();
      if (budget) set({ budget });
    } catch {
      // Keep current state on transient failures.
    }
  },
});
