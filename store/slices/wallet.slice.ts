import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import type { StateCreator } from 'zustand';
import { apiClient } from '@/lib/api-client';
import { queryClient } from '@/lib/query-client';
import { meKeys, walletKeys } from '@/lib/query-keys';
import { DEFAULT_TRANSACTION_FILTERS } from '@/lib/transaction-filters';
import type { RootState, WalletSlice } from '@/store/types';

const STORAGE_KEY = 'mintly.activeWalletId';

// On web, AsyncStorage is a localStorage shim that dereferences `window` the
// moment it's touched. Expo's static export/SSR creates the store in Node,
// where that throws — so storage is usable only on native or in a real
// browser. During SSR we simply skip hydration; the client re-creates the
// store in the browser and hydrates there.
const canUseStorage = Platform.OS !== 'web' || typeof window !== 'undefined';

/**
 * Drops the acting wallet's data. What a screen is showing goes back to loading
 * and is asked for again, so the previous wallet's figures never stay in view.
 */
function forgetWalletData(): void {
  const ofUser = [meKeys.me[0], walletKeys.list().join()];
  const ofWallet = ({ queryKey }: { queryKey: readonly unknown[] }) => !ofUser.includes(queryKey.join());
  void queryClient.cancelQueries({ predicate: ofWallet });
  queryClient.removeQueries({ predicate: ofWallet, type: 'inactive' });
  void queryClient.resetQueries({ predicate: ofWallet });
}

/**
 * Acting-wallet state. `activeWalletId === null` means the user's own wallet
 * (no X-Wallet-Id header). Switching repoints the api-client header, persists
 * the choice, and drops everything loaded for the previous wallet. The id is restored from AsyncStorage at store
 * creation, and `walletHydrated` holds every domain query until it is known.
 */
export const createWalletSlice: StateCreator<RootState, [], [], WalletSlice> = (set, get) => {
  // Registered once for the store's lifetime: if the backend reports the
  // acting wallet no longer exists for this user (membership revoked),
  // fall back to the own wallet. Lives here rather than in a hook so a
  // component unmounting can never deregister it for everyone else.
  apiClient.setWalletNotFoundHandler(() => get().setActiveWallet(null));

  if (canUseStorage) {
    void AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      // A sign-out during the read has already settled on the own wallet.
      if (get().walletHydrated) return;
      apiClient.setWalletId(stored);
      set({ activeWalletId: stored, walletHydrated: true });
    }).catch(() => {
      // Unreadable storage just means we start in the own wallet.
      set({ walletHydrated: true });
    });
  }

  return {
    activeWalletId: null,
    walletHydrated: !canUseStorage,

    forgetWallet: () => {
      apiClient.setWalletId(null);
      set({ activeWalletId: null, walletHydrated: true });
      if (canUseStorage) void AsyncStorage.removeItem(STORAGE_KEY);
    },

    setActiveWallet: (walletId: string | null) => {
      if (walletId === get().activeWalletId) return;
      apiClient.setWalletId(walletId);
      // A card of the previous wallet would match nothing in this one, and its plan is another.
      set({ activeWalletId: walletId, transactionFilters: DEFAULT_TRANSACTION_FILTERS, planChanges: null });
      get().clearChat();
      if (canUseStorage) {
        if (walletId) void AsyncStorage.setItem(STORAGE_KEY, walletId);
        else void AsyncStorage.removeItem(STORAGE_KEY);
      }
      forgetWalletData();
    },
  };
};
