import { useCallback, useEffect, useState } from 'react';
import { getLatestMonthlyAnalysis } from '@/services/analysis.service';
import type { MonthlyAnalysis } from '@/types/analysis.types';

type LoadState =
  | { status: 'loading'; analysis: null; error: null }
  | { status: 'empty'; analysis: null; error: null }
  | { status: 'ready'; analysis: MonthlyAnalysis; error: null }
  | { status: 'failed'; analysis: MonthlyAnalysis; error: null }   // server-side failure: failureReason present
  | { status: 'error'; analysis: null; error: string };             // client/network error

export type LatestMonthlyAnalysisState = LoadState & { reload: () => Promise<void> };

export function useLatestMonthlyAnalysis(): LatestMonthlyAnalysisState {
  const [state, setState] = useState<LoadState>({ status: 'loading', analysis: null, error: null });

  const load = useCallback(async () => {
    try {
      const analysis = await getLatestMonthlyAnalysis();
      if (!analysis) {
        setState({ status: 'empty', analysis: null, error: null });
        return;
      }
      setState(
        analysis.status === 'failed'
          ? { status: 'failed', analysis, error: null }
          : { status: 'ready', analysis, error: null }
      );
    } catch (err: any) {
      setState({ status: 'error', analysis: null, error: err?.message ?? 'Failed to load' });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { ...state, reload: load };
}
