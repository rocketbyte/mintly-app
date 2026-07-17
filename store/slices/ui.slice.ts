import type { StateCreator } from 'zustand';
import { getCurrentMonthPeriod, type DatePeriod } from '@/lib/period';
import { resolveDeviceLanguage, type Language } from '@/lib/i18n';
import type { RootState, UiSlice } from '@/store/types';

export const createUiSlice: StateCreator<RootState, [], [], UiSlice> = (set) => ({
  // Active theme flag. Defaults to light so the very first render — before
  // `/me` resolves — is light (the dark switch defaults off). Once `/me` loads,
  // `useSyncTheme` overrides this with the saved account preference.
  isDark: false,
  setDark: (isDark) => set({ isDark }),

  // Active UI language. Seeds from the device locale so the very first render
  // — before `/me` resolves — is already in the user's language. Once `/me`
  // loads, `useSyncLanguage` overrides this with the saved account preference.
  language: resolveDeviceLanguage(),
  setLanguage: (language: Language) => set({ language }),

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
