import { useQuery } from '@tanstack/react-query';
import { getLatestAnalysis } from '@/services/analysis.service';
import { analysisKeys } from '@/lib/query-keys';
import { useSessionReady } from '@/hooks/use-me';
import type { TransactionAnalysis } from '@/types/analysis.types';

type LoadState =
  | { status: 'loading'; analysis: null; error: null }
  | { status: 'empty'; analysis: null; error: null }
  | { status: 'ready'; analysis: TransactionAnalysis; error: null }
  | { status: 'failed'; analysis: TransactionAnalysis; error: null }   // server-side failure: failureReason present
  | { status: 'error'; analysis: null; error: string };                // client/network error

export type LatestAnalysisState = LoadState & { reload: () => Promise<void> };

/**
 * Latest daily analysis, backed by TanStack Query. Keeps the original
 * discriminated `status` contract so consumers are unchanged; `reload` refetches
 * the shared cache entry (used after a manual regenerate run).
 */
export function useLatestAnalysis(): LatestAnalysisState {
  const ready = useSessionReady();
  const query = useQuery<TransactionAnalysis | null>({
    queryKey: analysisKeys.dailyLatest(),
    queryFn: getLatestAnalysis,
    enabled: ready,
    staleTime: 60_000,
  });

  const reload = async () => {
    await query.refetch();
  };

  return { ...toLoadState(query.isPending, query.isError, query.error, query.data), reload };
}

function toLoadState(
  isPending: boolean,
  isError: boolean,
  error: unknown,
  data: TransactionAnalysis | null | undefined,
): LoadState {
  if (isError) {
    return { status: 'error', analysis: null, error: (error as Error)?.message ?? 'Failed to load' };
  }
  if (isPending || data === undefined) {
    return { status: 'loading', analysis: null, error: null };
  }
  if (data === null) {
    return { status: 'empty', analysis: null, error: null };
  }
  return data.status === 'failed'
    ? { status: 'failed', analysis: data, error: null }
    : { status: 'ready', analysis: data, error: null };
}
