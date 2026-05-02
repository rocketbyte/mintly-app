import type { StateCreator } from 'zustand';
import * as ApiService from '@/services';
import type { AlertsSlice, RootState } from '@/store/types';
import { hasApiAccess } from '@/store/utils';

export const createAlertsSlice: StateCreator<RootState, [], [], AlertsSlice> = (set) => ({
  alerts: [],

  fetchAlerts: async () => {
    if (!hasApiAccess()) return;
    try {
      const alerts = await ApiService.getAlerts();
      set({ alerts });
    } catch {
      // Keep current alerts on transient failures.
    }
  },

  markAlertRead: async (id) => {
    set((state) => ({
      alerts: state.alerts.map((alert) => (alert.id === id ? { ...alert, read: true } : alert)),
    }));
    if (!hasApiAccess()) return;
    try {
      await ApiService.markAlertRead(id);
    } catch {
      // Optimistic update already applied; tolerate the network failure.
    }
  },
});
