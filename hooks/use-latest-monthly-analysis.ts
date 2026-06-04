import { useQuery } from '@tanstack/react-query';
import { getLatestMonthlyAnalysis } from '@/services/analysis.service';
import { analysisKeys } from '@/lib/query-keys';
import { useSessionReady } from '@/hooks/use-me';
import type { MonthlyAnalysis } from '@/types/analysis.types';

type LoadState =
  | { status: 'loading'; analysis: null; error: null }
  | { status: 'empty'; analysis: null; error: null }
  | { status: 'ready'; analysis: MonthlyAnalysis; error: null }
  | { status: 'failed'; analysis: MonthlyAnalysis; error: null }   // server-side failure: failureReason present
  | { status: 'error'; analysis: null; error: string };             // client/network error

export type LatestMonthlyAnalysisState = LoadState & { reload: () => Promise<void> };

/**
 * Latest monthly note, backed by TanStack Query. Same discriminated `status`
 * contract as before; `reload` refetches the shared cache entry.
 */
export function useLatestMonthlyAnalysis(): LatestMonthlyAnalysisState {
  const ready = useSessionReady();
  const query = useQuery<MonthlyAnalysis | null>({
    queryKey: analysisKeys.monthlyLatest(),
    queryFn: getLatestMonthlyAnalysis,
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
  data: MonthlyAnalysis | null | undefined,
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
