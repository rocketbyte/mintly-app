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
});
