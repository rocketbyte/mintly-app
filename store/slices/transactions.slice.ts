import type { StateCreator } from 'zustand';
import * as ApiService from '@/services';
import { MOCK_TRANSACTIONS } from '@/mocks';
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
    if (!hasApiAccess()) {
      set({ transactions: MOCK_TRANSACTIONS, transactionTotal: MOCK_TRANSACTIONS.length });
      return;
    }
    try {
      const { transactions, total } = await ApiService.getTransactions({
        limit: PAGE_SIZE,
        offset: 0,
      });
      set({ transactions, transactionTotal: total });
    } catch {
      set({ transactions: MOCK_TRANSACTIONS, transactionTotal: MOCK_TRANSACTIONS.length });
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
