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
  const { userId, dashboardPeriodKey, transactionFilters, messages, streamingMessageId, returnTo } = state;
  if (
    userId === previous.userId &&
    dashboardPeriodKey === previous.dashboardPeriodKey &&
    transactionFilters === previous.transactionFilters &&
    messages === previous.messages &&
    streamingMessageId === previous.streamingMessageId &&
    returnTo === previous.returnTo
  ) {
    return;
  }
  // Without a user there is nothing to keep but the page to open after sign-in.
  const isEmpty = userId === null && returnTo === null;
  writeSavedSession(isEmpty ? null : { userId, dashboardPeriodKey, transactionFilters, messages, streamingMessageId, returnTo });
});

export type { RootState } from './types';
