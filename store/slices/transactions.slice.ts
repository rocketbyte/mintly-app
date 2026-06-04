import type { StateCreator } from 'zustand';
import * as ApiService from '@/services';
import type { SupportedCategory, Transaction } from '@/types';
import type { RootState, TransactionsSlice } from '@/store/types';
import { hasApiAccess } from '@/store/utils';
import { CATEGORY_LIST } from '@/constants/categories';

const PAGE_SIZE = 50;

/** Local canonical taxonomy, used until the backend list loads (and as fallback). */
const FALLBACK_CATEGORIES: SupportedCategory[] = CATEGORY_LIST.map((c) => ({
  key: c.key,
  label: c.label,
}));

export const createTransactionsSlice: StateCreator<RootState, [], [], TransactionsSlice> = (
  set,
  get,
) => ({
  transactions: [],
  transactionTotal: 0,
  isFetchingMore: false,
  supportedCategories: FALLBACK_CATEGORIES,

  fetchTransactions: async () => {
    if (!hasApiAccess()) return;
    try {
      const { transactions, total } = await ApiService.getTransactions({
        limit: PAGE_SIZE,
        offset: 0,
      });
      set({ transactions, transactionTotal: total });
    } catch {
      // Keep current list on transient failures.
    }
  },

  fetchMoreTransactions: async () => {
    const { transactions, transactionTotal, isFetchingMore } = get();
    if (!hasApiAccess() || isFetchingMore || transactions.length >= transactionTotal) return;

    set({ isFetchingMore: true });
    try {
      const { transactions: more, total } = await ApiService.getTransactions({
        limit: PAGE_SIZE,
        offset: transactions.length,
      });
      set((state) => ({
        transactions: [...state.transactions, ...more],
        transactionTotal: total,
      }));
    } catch {
      // Keep existing list; user can retry.
    } finally {
      set({ isFetchingMore: false });
    }
  },

  removeTransaction: async (id) => {
    const previous = get().transactions;
    set({
      transactions: previous.filter((tx) => tx.id !== id),
      transactionTotal: Math.max(0, get().transactionTotal - 1),
    });

    if (!hasApiAccess() || id.startsWith('tmp_')) return;

    try {
      await ApiService.deleteTransaction(id);
    } catch {
      set({ transactions: previous });
    }
  },

  updateTransaction: async (id, patch) => {
    const previous = get().transactions;
    // Optimistically reflect the change. `transactionType` toggles the signed
    // `amount` so the row's sign/colour updates immediately; the server is the
    // source of truth and a failed call rolls everything back.
    set({
      transactions: previous.map((tx) => {
        if (tx.id !== id) return tx;
        const next: Transaction = { ...tx };
        if (patch.category !== undefined) next.category = patch.category;
        if (patch.note !== undefined) next.note = patch.note;
        if (patch.merchant !== undefined) next.merchant = patch.merchant;
        if (patch.transactionType !== undefined) {
          const isIncome = patch.transactionType === 'credit';
          next.isIncome = isIncome;
          const magnitude = Math.abs(patch.amount ?? tx.amount);
          next.amount = isIncome ? magnitude : -magnitude;
        } else if (patch.amount !== undefined) {
          next.amount = tx.amount < 0 ? -Math.abs(patch.amount) : Math.abs(patch.amount);
        }
        return next;
      }),
    });

    if (!hasApiAccess() || id.startsWith('tmp_')) return;

    try {
      const saved = await ApiService.updateTransaction(id, patch);
      set((state) => ({
        transactions: state.transactions.map((tx) => (tx.id === id ? saved : tx)),
      }));
    } catch {
      set({ transactions: previous });
    }
  },

  fetchSupportedCategories: async () => {
    if (!hasApiAccess()) return;
    try {
      const categories = await ApiService.getSupportedCategories();
      if (categories.length > 0) set({ supportedCategories: categories });
    } catch {
      // Keep the local fallback list.
    }
  },

  addTransaction: async (draft) => {
    const { user, transactions } = get();
    const optimistic: Transaction = {
      ...draft,
      id: `tmp_${Date.now()}`,
      userId: user?.id ?? 'local',
      createdAt: new Date().toISOString(),
    };
    set({ transactions: [optimistic, ...transactions] });

    if (!hasApiAccess()) return;

    try {
      const saved = await ApiService.createTransaction(draft);
      set((state) => ({
        transactions: state.transactions.map((tx) => (tx.id === optimistic.id ? saved : tx)),
      }));
    } catch {
      // Leave optimistic entry; it'll sync on next refresh.
    }
  },
});
