import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import type { StateCreator } from 'zustand';
import { DEFAULT_PERIOD_KEY } from '@/lib/period';
import { readSavedSession } from '@/lib/saved-session';
import { DEFAULT_TRANSACTION_FILTERS } from '@/lib/transaction-filters';
import { resolveDeviceLanguage, SUPPORTED_LANGUAGES, type Language } from '@/lib/i18n';
import type { RootState, UiSlice } from '@/store/types';

const LANGUAGE_KEY = 'mintly.language';
const THEME_KEY = 'mintly.theme';
const PLAN_MOVE_KEY = 'mintly.planMove';

// Same guard as the wallet slice: on web AsyncStorage is a localStorage shim
// that dereferences `window`, which throws during Expo's Node-side static
// export. Skip storage there and hydrate in the real browser/native.
const canUseStorage = Platform.OS !== 'web' || typeof window !== 'undefined';

const isLanguage = (v: unknown): v is Language =>
  typeof v === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(v);

/**
 * Presentation preferences (theme + language) plus the dashboard window and
 * transaction filters. The tab's saved session (see `lib/saved-session`) is
 * read in the same step, so the first visible frame has it too.
 *
 * Theme and language are account-scoped on the backend (`/me`), but that value
 * isn't known until after auth+network. To avoid a light→dark / wrong-language
 * flash on launch, the last-known values are cached in AsyncStorage and
 * hydrated here at store creation — before the first painted frame. `/me` later
 * reconciles via `useSyncTheme` / `useSyncLanguage` (usually a no-op). The
 * launch gate keeps the splash up until `prefsHydrated`, so the first visible
 * frame is already in the correct theme and language.
 */
export const createUiSlice: StateCreator<RootState, [], [], UiSlice> = (set, get) => {
  if (canUseStorage) {
    void AsyncStorage.multiGet([LANGUAGE_KEY, THEME_KEY, PLAN_MOVE_KEY])
      .then((entries) => {
        const stored = Object.fromEntries(entries);
        const language = stored[LANGUAGE_KEY];
        const theme = stored[THEME_KEY];
        const next: Partial<RootState> = {
          ...readSavedSession(),
          prefsHydrated: true,
          language: isLanguage(language) ? language : resolveDeviceLanguage(),
        };
        if (stored[PLAN_MOVE_KEY]) next.planMove = 'seen';
        if (theme === 'dark' || theme === 'light') next.isDark = theme === 'dark';
        set(next);
      })
      .catch(() => {
        // Unreadable storage just means we start from the device/default values.
        set({ ...readSavedSession(), prefsHydrated: true, language: resolveDeviceLanguage() });
      });
  }

  return {
    // Whether the persisted theme/language have been read from storage. The
    // launch gate waits on this so the first frame paints in the right skin.
    // False during the web export too: the exported page must match what a
    // browser draws first, or React throws it away and starts over.
    prefsHydrated: false,

    // Active theme flag. Seeded light, overwritten by the persisted value at
    // hydration and by the saved account preference once `/me` loads.
    isDark: false,
    setDark: (isDark) => {
      if (isDark === get().isDark) return;
      set({ isDark });
      if (canUseStorage) void AsyncStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    },

    // Active UI language. Starts as the exported pages do, becomes the persisted
    // value or the device's at hydration, and the account preference once `/me`
    // loads.
    language: 'en',
    setLanguage: (language: Language) => {
      if (language === get().language) return;
      set({ language });
      if (canUseStorage) void AsyncStorage.setItem(LANGUAGE_KEY, language);
    },

    // Selected dashboard window. Pure UI state: it drives the query keys for the
    // balance/dashboard-transactions queries, so changing it auto-refetches.
    dashboardPeriodKey: DEFAULT_PERIOD_KEY,
    // Another period starts from its own month again.
    setDashboardPeriodKey: (key) => set({ dashboardPeriodKey: key, spendingMonth: null }),

    spendingReading: 'all',
    setSpendingReading: (reading) => set({ spendingReading: reading }),
    spendingMonth: null,
    setSpendingMonth: (month) => set({ spendingMonth: month }),

    transactionFilters: DEFAULT_TRANSACTION_FILTERS,
    setTransactionFilters: (change) =>
      set((state) => ({ transactionFilters: { ...state.transactionFilters, ...change } })),

    transactionSheet: null,
    openTransactionSheet: (sheet) => set({ transactionSheet: sheet }),
    closeTransactionSheet: () => set({ transactionSheet: null }),

    confirmation: null,
    setConfirmation: (confirmation) => set({ confirmation }),

    isAdding: false,
    setAdding: (isAdding) => set({ isAdding }),
    payingCardId: null,
    setPayingCard: (cardId) => set({ payingCardId: cardId }),

    planMove: 'new',
    setPlanMove: (state) => {
      set({ planMove: state });
      if (canUseStorage) void AsyncStorage.setItem(PLAN_MOVE_KEY, 'seen');
    },

    planChanges: null,
    setPlanChanges: (form) => set({ planChanges: form }),

    resetViewChoices: () =>
      set({
        dashboardPeriodKey: DEFAULT_PERIOD_KEY,
        spendingReading: 'all',
        spendingMonth: null,
        transactionFilters: DEFAULT_TRANSACTION_FILTERS,
        transactionSheet: null,
        confirmation: null,
        isAdding: false,
        payingCardId: null,
        planChanges: null,
      }),
  };
};
