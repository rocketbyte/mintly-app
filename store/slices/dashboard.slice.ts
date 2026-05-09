import type { StateCreator } from 'zustand';
import * as ApiService from '@/services';
import { getCurrentMonthPeriod, type DatePeriod } from '@/lib/period';
import type { DashboardSlice, RootState } from '@/store/types';
import { hasApiAccess } from '@/store/utils';

const DASHBOARD_PAGE_SIZE = 200;

export const createDashboardSlice: StateCreator<RootState, [], [], DashboardSlice> = (
  set,
  get,
) => ({
  dashboardPeriod: getCurrentMonthPeriod(),
  dashboardTransactions: [],
  balance: null,

  setDashboardPeriod: (period: DatePeriod) => {
    set({ dashboardPeriod: period });
    // Re-fetch with the new window. Fire-and-forget — caller doesn't await.
    void get().fetchDashboard();
  },

  fetchDashboard: async () => {
    if (!hasApiAccess()) return;
    const { dashboardPeriod } = get();
    try {
      const [{ transactions }, balance] = await Promise.all([
        ApiService.getTransactions({
          startDate: dashboardPeriod.startDate,
          endDate: dashboardPeriod.endDate,
          limit: DASHBOARD_PAGE_SIZE,
          offset: 0,
        }),
        ApiService.getBalance(dashboardPeriod),
      ]);
      set({ dashboardTransactions: transactions, balance });
    } catch {
      // Keep previous values on transient failures.
    }
  },
});
