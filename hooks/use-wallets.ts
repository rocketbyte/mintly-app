import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { walletKeys, tenantKeys } from '@/lib/query-keys';
import {
  addWalletMember,
  getWalletMembers,
  getWallets,
  removeWalletMember,
  setBudgetVisibility,
} from '@/services';
import { useSessionReady } from '@/hooks/use-me';
import { useAppStore } from '@/store';
import type { Wallet, WalletMember } from '@/types';

/** Wallets the user can act in (own first). */
export function useWallets() {
  const ready = useSessionReady();
  return useQuery<Wallet[]>({
    queryKey: walletKeys.list(),
    queryFn: getWallets,
    enabled: ready,
    staleTime: 5 * 60_000,
  });
}

export interface WalletContext {
  wallets: Wallet[];
  /** The wallet requests are currently scoped to. */
  activeWallet: Wallet | null;
  /** True when viewing someone else's wallet — every mutation is disabled. */
  isReadOnly: boolean;
  /** True when the active wallet hides budget values from this member. */
  budgetHidden: boolean;
  /** True when there is more than one wallet to switch between. */
  canSwitch: boolean;
  switchWallet: (walletId: string | null) => void;
}

/**
 * Single source of truth for the acting-wallet UX: who we're viewing, whether
 * the UI must be read-only, and whether budget values are masked. The
 * revoked-membership 404 fallback is registered by the wallet slice (once,
 * for the store's lifetime) — not here.
 */
export function useWalletContext(): WalletContext {
  const activeWalletId = useAppStore((s) => s.activeWalletId);
  const setActiveWallet = useAppStore((s) => s.setActiveWallet);
  const { data: wallets = [] } = useWallets();

  const ownWallet = wallets.find((w) => w.role === 'owner') ?? null;
  const activeWallet = activeWalletId
    ? wallets.find((w) => w.id === activeWalletId) ?? ownWallet
    : ownWallet;

  const isReadOnly = activeWallet?.role === 'member';

  return {
    wallets,
    activeWallet,
    isReadOnly,
    budgetHidden: isReadOnly && activeWallet?.budgetHidden === true,
    canSwitch: wallets.length > 1,
    switchWallet: (walletId) =>
      setActiveWallet(walletId && walletId !== ownWallet?.id ? walletId : null),
  };
}

/** Members of the user's own wallet — only fetched in owner context. */
export function useWalletMembers(enabled = true) {
  const ready = useSessionReady();
  return useQuery<WalletMember[]>({
    queryKey: walletKeys.members(),
    queryFn: getWalletMembers,
    enabled: ready && enabled,
    staleTime: 60_000,
  });
}

export function useInviteMember() {
  const queryClient = useQueryClient();
  return useMutation<WalletMember, Error & { status?: number }, string>({
    mutationFn: (email) => addWalletMember(email),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: walletKeys.members() });
    },
  });
}

export function useRemoveMember() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (userId) => removeWalletMember(userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: walletKeys.members() });
    },
  });
}

export function useSetBudgetVisibility() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, boolean>({
    mutationFn: (show) => setBudgetVisibility(show),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: tenantKeys.tenant });
    },
  });
}
