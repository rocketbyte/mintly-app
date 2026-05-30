import { useEffect, useState } from 'react';
import { getLatestAnalysis } from '@/services/analysis.service';
import type { TransactionAnalysis } from '@/types/analysis.types';

type LoadState =
  | { status: 'loading'; analysis: null; error: null }
  | { status: 'empty'; analysis: null; error: null }
  | { status: 'ready'; analysis: TransactionAnalysis; error: null }
  | { status: 'failed'; analysis: TransactionAnalysis; error: null }   // server-side failure: failureReason present
  | { status: 'error'; analysis: null; error: string };                // client/network error

export function useLatestAnalysis(): LoadState {
  const [state, setState] = useState<LoadState>({ status: 'loading', analysis: null, error: null });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const analysis = await getLatestAnalysis();
        if (cancelled) return;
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
        if (cancelled) return;
        setState({ status: 'error', analysis: null, error: err?.message ?? 'Failed to load' });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
