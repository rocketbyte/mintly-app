import { useQuery } from '@tanstack/react-query';
import { getAnalysisById } from '@/services/analysis.service';
import { analysisKeys } from '@/lib/query-keys';
import { useSessionReady } from '@/hooks/use-me';
import type { TransactionAnalysis } from '@/types/analysis.types';

/**
 * A single daily analysis by id. Cached under its own key so the detail screen
 * and a manual regenerate write to the same entry. `enabled` requires both an id
 * and a ready session.
 */
export function useAnalysisById(id: string | undefined) {
  const ready = useSessionReady();
  return useQuery<TransactionAnalysis>({
    queryKey: analysisKeys.detail(id ?? '__none__'),
    queryFn: () => getAnalysisById(id as string),
    enabled: ready && !!id,
    staleTime: 60_000,
    retry: (count, err) => (err as { status?: number })?.status === 404 ? false : count < 1,
  });
}
