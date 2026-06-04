import { useCallback, useRef, useState } from 'react';
import { runAndPollMonthly, type MonthlyRunOutcome, type RunAndPollMonthlyOptions } from '@/services/analysis.service';

export interface MonthlyAnalysisRunner {
  running: boolean;
  outcome: MonthlyRunOutcome | null;
  run: (opts?: RunAndPollMonthlyOptions) => Promise<MonthlyRunOutcome>;
  reset: () => void;
}

const BUSY: MonthlyRunOutcome = { outcome: 'error', message: 'A run is already in progress' };

/** UI wrapper around `runAndPollMonthly`: single-flight + `running`/`outcome`. */
export function useMonthlyAnalysisRunner(): MonthlyAnalysisRunner {
  const [running, setRunning] = useState(false);
  const [outcome, setOutcome] = useState<MonthlyRunOutcome | null>(null);
  const busy = useRef(false);

  const run = useCallback(async (opts: RunAndPollMonthlyOptions = {}): Promise<MonthlyRunOutcome> => {
    if (busy.current) return BUSY;
    busy.current = true;
    setRunning(true);
    setOutcome(null);
    try {
      const res = await runAndPollMonthly(opts);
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
