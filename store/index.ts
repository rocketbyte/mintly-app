import { create } from 'zustand';
import {
  createAlertsSlice,
  createAuthSlice,
  createBudgetSlice,
  createChatSlice,
  createPendingSlice,
  createTransactionsSlice,
  createUiSlice,
} from './slices';
import type { RootState } from './types';

export const useAppStore = create<RootState>()((...args) => ({
  ...createAuthSlice(...args),
  ...createUiSlice(...args),
  ...createTransactionsSlice(...args),
  ...createBudgetSlice(...args),
  ...createAlertsSlice(...args),
  ...createPendingSlice(...args),
  ...createChatSlice(...args),
}));

export * from './selectors';
export type { RootState } from './types';
