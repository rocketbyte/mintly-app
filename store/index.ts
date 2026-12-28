import { create } from 'zustand';
import { writeSavedSession } from '@/lib/saved-session';
import {
  createAuthSlice,
  createChatSlice,
  createUiSlice,
  createWalletSlice,
} from './slices';
import type { RootState } from './types';

export const useAppStore = create<RootState>()((...args) => ({
  ...createAuthSlice(...args),
  ...createUiSlice(...args),
  ...createChatSlice(...args),
  ...createWalletSlice(...args),
}));

// Keeps the tab's saved session in step, once it has been read.
useAppStore.subscribe((state, previous) => {
  if (!state.prefsHydrated) return;
  const { userId, dashboardPeriodKey, transactionFilters, messages, returnTo } = state;
  if (
    userId === previous.userId &&
    dashboardPeriodKey === previous.dashboardPeriodKey &&
    transactionFilters === previous.transactionFilters &&
    messages === previous.messages &&
    returnTo === previous.returnTo
  ) {
    return;
  }
  writeSavedSession({ userId, dashboardPeriodKey, transactionFilters, messages, returnTo });
});

// Role helpers now derive from the `me` query — import them from `@/hooks/use-me`
// (`useIsAdmin`, `useIsGuest`, `useUserRole`). They are intentionally not
// re-exported here to avoid a store ⇄ hooks import cycle.

export * from './selectors';
export type { RootState } from './types';
