import type { StateCreator } from 'zustand';
import * as ApiService from '@/services';
import type { Transaction } from '@/types';
import type { RootState, TransactionsSlice } from '@/store/types';
import { hasApiAccess } from '@/store/utils';

const PAGE_SIZE = 50;

export const createTransactionsSlice: StateCreator<RootState, [], [], TransactionsSlice> = (
  set,
  get,
) => ({
  transactions: [],
  transactionTotal: 0,
  isFetchingMore: false,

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

  addTransaction: async (draft) => {
    const { user, transactions } = get();
    const optimistic: Transaction = {
      ...draft,
      id: `tmp_${Date.now()}`,
      user_id: user?.id ?? 'local',
      created_at: new Date().toISOString(),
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
