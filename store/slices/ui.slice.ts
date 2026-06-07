import type { StateCreator } from 'zustand';
import { getCurrentMonthPeriod, type DatePeriod } from '@/lib/period';
import type { RootState, UiSlice } from '@/store/types';

export const createUiSlice: StateCreator<RootState, [], [], UiSlice> = (set) => ({
  isDark: false,
  setDark: (isDark) => set({ isDark }),
  toggleDark: () => set((state) => ({ isDark: !state.isDark })),

  // Selected dashboard window. Pure UI state: it drives the query keys for the
  // balance/dashboard-transactions queries, so changing it auto-refetches.
  dashboardPeriod: getCurrentMonthPeriod(),
  setDashboardPeriod: (period: DatePeriod) => set({ dashboardPeriod: period }),

  // One-time, session-only "you've seen this" set for transaction-option
  // explanations. Plain object so it resets with the store on app close.
  seenExplanations: {},
  markExplanationSeen: (key: string) =>
    set((state) => ({ seenExplanations: { ...state.seenExplanations, [key]: true } })),
});
