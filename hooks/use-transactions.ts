import {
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
  getSupportedCategories,
  getTransactions,
  updateTransaction,
  type TransactionPage,
  type TransactionQuery,
} from '@/services';
import { CATEGORY_LIST } from '@/constants/categories';
import { balanceKeys, budgetKeys, dashboardKeys, fixedExpenseKeys, spendingPaceKeys, txKeys } from '@/lib/query-keys';
import { useSessionReady } from '@/hooks/use-me';
import type {
  SupportedCategory,
  Transaction,
  TransactionDraft,
  TransactionUpdate,
} from '@/types';

const PAGE_SIZE = 50;

/** Local canonical taxonomy, served until the backend list resolves (and as fallback). */
const FALLBACK_CATEGORIES: SupportedCategory[] = CATEGORY_LIST.map((c) => ({
  key: c.key,
  label: c.label,
}));

/**
 * The transactions list as an infinite query, filtered server-side. The active
 * filters (category, search, startDate, endDate) are part of the query key, so
 * changing a filter starts a fresh paginated query that fetches only matching
 * rows — the client no longer over-fetches pages to filter them in memory.
 */
export function useTransactions(filters: TransactionQuery = {}) {
  const ready = useSessionReady();
  const query = useInfiniteQuery<TransactionPage>({
    queryKey: txKeys.list(filters),
    queryFn: ({ pageParam }) =>
      getTransactions({ ...filters, limit: PAGE_SIZE, offset: pageParam as number }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((n, p) => n + p.transactions.length, 0);
      return loaded < lastPage.total ? loaded : undefined;
    },
    enabled: ready,
    staleTime: 30_000,
    // Keep showing the prior results while a changed filter / debounced search
    // refetches, so the list doesn't flash empty between filter changes.
    placeholderData: keepPreviousData,
  });

  const transactions = query.data?.pages.flatMap((p) => p.transactions) ?? [];
  return { ...query, transactions };
}

/** Supported categories from the backend, with the local canonical list as fallback. */
export function useSupportedCategories(): SupportedCategory[] {
  const ready = useSessionReady();
  const { data } = useQuery<SupportedCategory[]>({
    queryKey: txKeys.categories(),
    queryFn: getSupportedCategories,
    enabled: ready,
    staleTime: 60 * 60_000,
  });
  return data && data.length > 0 ? data : FALLBACK_CATEGORIES;
}

export function useCreateTransaction() {
  const qc = useQueryClient();
  return useMutation<Transaction, Error, TransactionDraft>({
    mutationFn: (draft) => createTransaction(draft),
    onSuccess: () => invalidateTransactionDependents(qc),
  });
}

export function useUpdateTransaction() {
  const qc = useQueryClient();
  return useMutation<Transaction, Error, { id: string; patch: TransactionUpdate }, OptimisticCtx>({
    mutationFn: ({ id, patch }) => updateTransaction(id, patch),
    onMutate: ({ id, patch }) =>
      mutateOptimistically(qc, (tx) => (tx.id === id ? applyPatch(tx, patch) : tx)),
    onError: (_e, _v, ctx) => rollback(qc, ctx),
    onSettled: () => invalidateTransactionDependents(qc),
  });
}

export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation<void, Error, string, OptimisticCtx>({
    mutationFn: (id) => deleteTransaction(id),
    onMutate: (id) => mutateOptimistically(qc, (tx) => (tx.id === id ? null : tx)),
    onError: (_e, _v, ctx) => rollback(qc, ctx),
    onSettled: () => invalidateTransactionDependents(qc),
  });
}

// ---- cache helpers -------------------------------------------------------

interface OptimisticCtx {
  lists: [readonly unknown[], unknown][];
  dashboards: [readonly unknown[], unknown][];
}

/**
 * Applies a per-transaction transform (returning `null` removes the row) to
 * every cached transactions list and dashboard array, snapshotting the prior
 * data for rollback. Used by both update and delete so the list, the dashboard
 * recent list, and balances stay coherent before the server confirms.
 */
async function mutateOptimistically(
  qc: QueryClient,
  transform: (tx: Transaction) => Transaction | null,
): Promise<OptimisticCtx> {
  await qc.cancelQueries({ queryKey: txKeys.all });
  await qc.cancelQueries({ queryKey: dashboardKeys.all });

  const lists = qc.getQueriesData({ queryKey: txKeys.lists() });
  const dashboards = qc.getQueriesData({ queryKey: dashboardKeys.all });

  qc.setQueriesData<InfiniteData<TransactionPage>>(
    { queryKey: txKeys.lists() },
    (data) => (data ? transformInfinite(data, transform) : data),
  );
  qc.setQueriesData<Transaction[]>(
    { queryKey: dashboardKeys.all },
    (arr) => (Array.isArray(arr) ? transformArray(arr, transform) : arr),
  );

  return { lists, dashboards };
}

function rollback(qc: QueryClient, ctx?: OptimisticCtx) {
  ctx?.lists.forEach(([key, data]) => qc.setQueryData(key, data));
  ctx?.dashboards.forEach(([key, data]) => qc.setQueryData(key, data));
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
  const next: Transaction = { ...tx };
  if (patch.category !== undefined) next.category = patch.category;
  if (patch.note !== undefined) next.note = patch.note;
  if (patch.merchant !== undefined) next.merchant = patch.merchant;
  if (patch.isFixedExpense !== undefined) next.isFixedExpense = patch.isFixedExpense;
  if (patch.isRecurrent !== undefined) next.isRecurrent = patch.isRecurrent;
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

/**
 * After any transaction write, refetch everything derived from transactions:
 * the lists, balances, the dashboard, and the budget's spent totals. This is the
 * cross-screen consistency guarantee.
 */
export function invalidateTransactionDependents(qc: QueryClient) {
  qc.invalidateQueries({ queryKey: txKeys.all });
  qc.invalidateQueries({ queryKey: balanceKeys.all });
  qc.invalidateQueries({ queryKey: dashboardKeys.all });
  qc.invalidateQueries({ queryKey: budgetKeys.current() });
  // Marking a transaction fixed/unfixed changes the recurring-cost summary.
  qc.invalidateQueries({ queryKey: fixedExpenseKeys.all });
  // Any expense change shifts the spending pace / projection.
  qc.invalidateQueries({ queryKey: spendingPaceKeys.all });
}
