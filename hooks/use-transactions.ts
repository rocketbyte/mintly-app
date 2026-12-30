import { useMemo } from 'react';
import {
  infiniteQueryOptions,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import {
  createTransaction,
  deleteTransaction,
  getTransaction,
  getTransactions,
  updateTransaction,
  type TransactionPage,
  type TransactionQuery,
} from '@/services';
import { insightsKeys, txKeys } from '@/lib/query-keys';
import { invalidateTransactionDependents } from '@/lib/invalidate-transactions';
import { useSessionReady } from '@/hooks/use-me';
import type {
  InsightsSummary,
  Transaction,
  TransactionDraft,
  TransactionUpdate,
} from '@/types';

const PAGE_SIZE = 50;

export const transactionsQuery = (filters: TransactionQuery) =>
  infiniteQueryOptions({
    queryKey: txKeys.list(filters),
    queryFn: ({ pageParam, signal }) =>
      getTransactions({ ...filters, limit: PAGE_SIZE, offset: pageParam }, { signal }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((n, p) => n + p.transactions.length, 0);
      return loaded < lastPage.total ? loaded : undefined;
    },
  });

/**
 * The transactions list as an infinite query, filtered server-side. The active
 * filters (category, search, startDate, endDate) are part of the query key, so
 * changing a filter starts a fresh paginated query that fetches only matching
 * rows — the client no longer over-fetches pages to filter them in memory.
 */
export function useTransactions(filters: TransactionQuery = {}, { enabled = true } = {}) {
  const ready = useSessionReady();
  // Named one by one: a list is drawn again for each of these that changes, and a refresh changes the others.
  const { data, isPending, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage, isPlaceholderData } = useInfiniteQuery({
    ...transactionsQuery(filters),
    enabled: ready && enabled,
    // The previous results stay, marked as such, while a changed filter loads.
    placeholderData: keepPreviousData,
  });

  const pages = data?.pages;
  const transactions = useMemo(() => pages?.flatMap((p) => p.transactions) ?? [], [pages]);
  return {
    data,
    transactions,
    total: pages?.[0].total ?? 0,
    totals: pages?.[0].totals ?? null,
    isPending,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPlaceholderData,
  };
}

/** One transaction, taken from a loaded list when it is there. */
export function useTransaction(id: string | null) {
  const ready = useSessionReady();
  const qc = useQueryClient();
  return useQuery<Transaction>({
    queryKey: txKeys.detail(id ?? ''),
    queryFn: ({ signal }) => getTransaction(id!, { signal }),
    enabled: ready && id !== null,
    placeholderData: () =>
      [
        ...qc
          .getQueriesData<InfiniteData<TransactionPage>>({ queryKey: txKeys.lists() })
          .flatMap(([, data]) => data?.pages.flatMap((p) => p.transactions) ?? []),
        ...qc.getQueriesData<InsightsSummary>({ queryKey: insightsKeys.all }).flatMap(([, data]) => data?.recent ?? []),
      ].find((tx) => tx.id === id),
  });
}

export function useCreateTransaction() {
  const qc = useQueryClient();
  return useMutation<Transaction, Error, TransactionDraft>({
    mutationFn: (draft) => createTransaction(draft),
    // Also without an answer: it may have been saved, and the lists have to show it.
    onSettled: () => invalidateTransactionDependents(qc),
  });
}

export function useUpdateTransaction() {
  const qc = useQueryClient();
  return useMutation<Transaction, Error, { id: string; patch: TransactionUpdate }, OptimisticCtx>({
    mutationFn: ({ id, patch }) => updateTransaction(id, patch),
    onMutate: async ({ id, patch }) => {
      const context = await mutateOptimistically(qc, (tx) => (tx.id === id ? applyPatch(tx, patch) : tx));
      const detail = qc.getQueryData<Transaction>(txKeys.detail(id));
      if (detail) qc.setQueryData<Transaction>(txKeys.detail(id), applyPatch(detail, patch));
      return { ...context, detail };
    },
    onError: (_e, { id }, ctx) => {
      rollback(qc, ctx);
      if (ctx?.detail) qc.setQueryData<Transaction>(txKeys.detail(id), ctx.detail);
    },
    onSuccess: (saved, { id }) => qc.setQueryData<Transaction>(txKeys.detail(id), saved),
    onSettled: () => invalidateTransactionDependents(qc),
  });
}

export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation<void, Error, string, OptimisticCtx>({
    mutationFn: (id) => deleteTransaction(id),
    onMutate: (id) => mutateOptimistically(qc, (tx) => (tx.id === id ? null : tx)),
    onError: (_e, _v, ctx) => rollback(qc, ctx),
    // Otherwise the sheet still showing it would ask for it once more.
    onSuccess: (_result, id) => qc.removeQueries({ queryKey: txKeys.detail(id) }),
    onSettled: () => invalidateTransactionDependents(qc),
  });
}

// ---- cache helpers -------------------------------------------------------

interface OptimisticCtx {
  lists: [readonly unknown[], unknown][];
  /** The open transaction, when it was loaded by itself. */
  detail?: Transaction;
}

/**
 * Applies a per-transaction transform (returning `null` removes the row) to
 * every cached transactions list, keeping the prior data for rollback. The row
 * changes before the server confirms; the totals follow its answer.
 */
async function mutateOptimistically(
  qc: QueryClient,
  transform: (tx: Transaction) => Transaction | null,
): Promise<OptimisticCtx> {
  await qc.cancelQueries({ queryKey: txKeys.all });

  const lists = qc.getQueriesData({ queryKey: txKeys.lists() });

  qc.setQueriesData<InfiniteData<TransactionPage>>(
    { queryKey: txKeys.lists() },
    (data) => (data ? transformInfinite(data, transform) : data),
  );

  return { lists };
}

function rollback(qc: QueryClient, ctx?: OptimisticCtx) {
  ctx?.lists.forEach(([key, data]) => qc.setQueryData(key, data));
}

function transformInfinite(
  data: InfiniteData<TransactionPage>,
  transform: (tx: Transaction) => Transaction | null,
): InfiniteData<TransactionPage> {
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      transactions: transformArray(page.transactions, transform),
    })),
  };
}

function transformArray(
  arr: Transaction[],
  transform: (tx: Transaction) => Transaction | null,
): Transaction[] {
  const out: Transaction[] = [];
  for (const tx of arr) {
    const next = transform(tx);
    if (next) out.push(next);
  }
  return out;
}

/**
 * Mirrors the server's patch semantics on a cached row so the UI updates before
 * the request returns. `transactionType` toggles the signed `amount` so the
 * row's sign/colour flip immediately.
 */
function applyPatch(tx: Transaction, patch: TransactionUpdate): Transaction {
  const next: Transaction = { ...tx, needsReview: false };
  if (patch.category !== undefined) next.category = patch.category;
  if (patch.note !== undefined) next.note = patch.note;
  if (patch.merchant !== undefined) next.merchant = patch.merchant;
  if (patch.currency !== undefined) next.currency = patch.currency;
  if (patch.isFixedExpense !== undefined) next.isFixedExpense = patch.isFixedExpense;
  if (patch.isRecurrent !== undefined) next.isRecurrent = patch.isRecurrent;
  if (patch.creditCardId !== undefined) next.creditCardId = patch.creditCardId ?? undefined;
  if (patch.cardRole !== undefined) next.cardRole = patch.cardRole ?? undefined;
  if (patch.transactionType !== undefined) {
    const isIncome = patch.transactionType === 'credit';
    next.isIncome = isIncome;
    const magnitude = Math.abs(patch.amount ?? tx.amount);
    next.amount = isIncome ? magnitude : -magnitude;
  } else if (patch.amount !== undefined) {
    next.amount = tx.amount < 0 ? -Math.abs(patch.amount) : Math.abs(patch.amount);
  }
  return next;
}
