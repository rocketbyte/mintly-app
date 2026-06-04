import { useCallback, useRef, useState } from 'react';
import { runAndPollAnalysis, type AnalysisRunOutcome, type RunAndPollOptions } from '@/services/analysis.service';

export interface AnalysisRunner {
  /** True while a run + poll is in flight. */
  running: boolean;
  /** Outcome of the most recent run, or null before the first run. */
  outcome: AnalysisRunOutcome | null;
  /** Trigger a run. Single-flight: ignored while one is already in progress. */
  run: (opts?: RunAndPollOptions) => Promise<AnalysisRunOutcome>;
  reset: () => void;
}

const BUSY: AnalysisRunOutcome = { outcome: 'error', message: 'A run is already in progress' };

/**
 * UI wrapper around `runAndPollAnalysis`: single-flight, exposes a `running`
 * flag for spinners and the last `outcome` for messaging. The caller decides
 * what to do with the outcome (refresh the view, show a failure, etc.).
 */
export function useAnalysisRunner(): AnalysisRunner {
  const [running, setRunning] = useState(false);
  const [outcome, setOutcome] = useState<AnalysisRunOutcome | null>(null);
  const busy = useRef(false);

  const run = useCallback(async (opts: RunAndPollOptions = {}): Promise<AnalysisRunOutcome> => {
    if (busy.current) return BUSY;
    busy.current = true;
    setRunning(true);
    setOutcome(null);
    try {
      const res = await runAndPollAnalysis(opts);
      setOutcome(res);
      return res;
    } finally {
      busy.current = false;
      setRunning(false);
    }
  }, []);

  const reset = useCallback(() => setOutcome(null), []);

  return { running, outcome, run, reset };
}
