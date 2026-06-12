import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import type { StateCreator } from 'zustand';
import { apiClient } from '@/lib/api-client';
import { queryClient } from '@/lib/query-client';
import type { RootState, WalletSlice } from '@/store/types';

const STORAGE_KEY = 'mintly.activeWalletId';

// On web, AsyncStorage is a localStorage shim that dereferences `window` the
// moment it's touched. Expo's static export/SSR creates the store in Node,
// where that throws — so storage is usable only on native or in a real
// browser. During SSR we simply skip hydration; the client re-creates the
// store in the browser and hydrates there.
const canUseStorage = Platform.OS !== 'web' || typeof window !== 'undefined';

/**
 * Acting-wallet state. `activeWalletId === null` means the user's own wallet
 * (no X-Wallet-Id header). Switching repoints the api-client header, persists
 * the choice, and clears the TanStack cache so no data from the previous
 * wallet survives the switch. The id is restored from AsyncStorage at store
 * creation — before auth completes, so the header is in place by the time
 * domain queries fire.
 */
export const createWalletSlice: StateCreator<RootState, [], [], WalletSlice> = (set, get) => {
  // Registered once for the store's lifetime: if the backend reports the
  // acting wallet no longer exists for this user (membership revoked),
  // fall back to the own wallet. Lives here rather than in a hook so a
  // component unmounting can never deregister it for everyone else.
  apiClient.setWalletNotFoundHandler(() => get().setActiveWallet(null));

  if (canUseStorage) {
    void AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored && get().activeWalletId === null) {
        apiClient.setWalletId(stored);
        set({ activeWalletId: stored });
      }
    }).catch(() => {
      // Unreadable storage just means we start in the own wallet.
    });
  }

  return {
    activeWalletId: null,

    setActiveWallet: (walletId: string | null) => {
      if (walletId === get().activeWalletId) return;
      apiClient.setWalletId(walletId);
      set({ activeWalletId: walletId });
      if (canUseStorage) {
        if (walletId) void AsyncStorage.setItem(STORAGE_KEY, walletId);
        else void AsyncStorage.removeItem(STORAGE_KEY);
      }
      // Drop every cached server resource — budgets, transactions, balances —
      // so nothing from the previous wallet is ever rendered in the new one.
      queryClient.clear();
    },
  };
};
