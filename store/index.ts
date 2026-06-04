import { create } from 'zustand';
import {
  createAlertsSlice,
  createAuthSlice,
  createChatSlice,
  createDashboardSlice,
  createTransactionsSlice,
  createUiSlice,
} from './slices';
import { selectIsAdmin, selectIsGuest, selectUserRole } from './selectors';
import type { RootState } from './types';

export const useAppStore = create<RootState>()((...args) => ({
  ...createAuthSlice(...args),
  ...createUiSlice(...args),
  ...createTransactionsSlice(...args),
  ...createAlertsSlice(...args),
  ...createDashboardSlice(...args),
  ...createChatSlice(...args),
}));

export const useUserRole = () => useAppStore(selectUserRole);
export const useIsAdmin  = () => useAppStore(selectIsAdmin);
export const useIsGuest  = () => useAppStore(selectIsGuest);

export * from './selectors';
export type { RootState } from './types';
