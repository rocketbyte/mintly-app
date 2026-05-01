import type { StateCreator } from 'zustand';
import * as ApiService from '@/services';
import { MOCK_PENDING } from '@/mocks';
import { TransactionSource } from '@/types';
import type { PendingSlice, RootState } from '@/store/types';
import { hasApiAccess } from '@/store/utils';

export const createPendingSlice: StateCreator<RootState, [], [], PendingSlice> = (set, get) => ({
  pending: [],

  fetchPending: async () => {
    if (!hasApiAccess()) {
      set({ pending: MOCK_PENDING });
      return;
    }
    try {
      const pending = await ApiService.getPending();
      set({ pending });
    } catch {
      // Keep current pending list on transient failures.
    }
  },

  approvePending: async (id) => {
    const { pending } = get();
    const item = pending.find((entry) => entry.id === id);
    set({ pending: pending.filter((entry) => entry.id !== id) });

    if (!hasApiAccess()) {
      if (item) {
        await get().addTransaction({
          date: new Date().toISOString().slice(0, 10),
          merchant: item.merchant,
          amount: item.amount,
          category: item.category,
          source: TransactionSource.Manual,
          is_income: item.amount > 0,
          ai_confidence: item.confidence,
        });
      }
      return;
    }

    try {
      const transaction = await ApiService.approvePending(id);
      set((state) => ({ transactions: [transaction, ...state.transactions] }));
    } catch {
      // Pending already removed from UI; treat as best-effort.
    }
  },

  rejectPending: async (id) => {
    set((state) => ({ pending: state.pending.filter((entry) => entry.id !== id) }));
    if (!hasApiAccess()) return;
    try {
      await ApiService.rejectPending(id);
    } catch {
      // Local removal already applied; tolerate network failure.
    }
  },
});
