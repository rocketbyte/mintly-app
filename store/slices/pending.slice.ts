import type { StateCreator } from 'zustand';
import * as ApiService from '@/services';
import type { PendingSlice, RootState } from '@/store/types';
import { hasApiAccess } from '@/store/utils';

export const createPendingSlice: StateCreator<RootState, [], [], PendingSlice> = (set) => ({
  pending: [],

  fetchPending: async () => {
    if (!hasApiAccess()) return;
    try {
      const pending = await ApiService.getPending();
      set({ pending });
    } catch {
      // Keep current pending list on transient failures.
    }
  },

  approvePending: async (id) => {
    set((state) => ({ pending: state.pending.filter((entry) => entry.id !== id) }));
    if (!hasApiAccess()) return;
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
