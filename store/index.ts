import { create } from 'zustand';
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

// Role helpers now derive from the `me` query — import them from `@/hooks/use-me`
// (`useIsAdmin`, `useIsGuest`, `useUserRole`). They are intentionally not
// re-exported here to avoid a store ⇄ hooks import cycle.

export * from './selectors';
export type { RootState } from './types';
