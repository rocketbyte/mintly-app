import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useIsAdmin, useSessionReady } from '@/hooks/use-me';
import { useWalletContext } from '@/hooks/use-wallets';
import type { TranslationKey } from '@/lib/i18n';
import { analysisKeys } from '@/lib/query-keys';
import {
  getAnalysisById,
  getLatestAnalysis,
  getLatestMonthlyAnalysis,
  runAndPollAnalysis,
  runAndPollMonthly,
} from '@/services/analysis.service';

/** The assistant's report about one day; null before the first one. */
export function useLatestReport() {
  const ready = useSessionReady();
  return useQuery({
    queryKey: analysisKeys.dailyLatest(),
    queryFn: ({ signal }) => getLatestAnalysis({ signal }),
    enabled: ready,
  });
}

/** The assistant's note about the month; null before the first one. */
export function useLatestMonthlyNote() {
  const ready = useSessionReady();
  return useQuery({
    queryKey: analysisKeys.monthlyLatest(),
    queryFn: ({ signal }) => getLatestMonthlyAnalysis({ signal }),
    enabled: ready,
  });
}

export function useReport(id: string) {
  const ready = useSessionReady();
  return useQuery({
    queryKey: analysisKeys.detail(id),
    queryFn: ({ signal }) => getAnalysisById(id, { signal }),
    enabled: ready && id !== '',
  });
}

/** Only administrators can ask for a report before its night. */
export function useCanRunReports(): boolean {
  const { isReadOnly } = useWalletContext();
  return useIsAdmin() && !isReadOnly;
}

/** Writes a day's report again and waits for it. */
export const useRunReport = () => useRun(runAndPollAnalysis);
/** Writes a month's note again and waits for it. */
export const useRunMonthlyNote = () => useRun(runAndPollMonthly);

type Outcome = { outcome: 'ready' | 'failed'; analysis: { id: string } } | { outcome: 'timeout' | 'forbidden' | 'error' };

const PROBLEMS = {
  timeout: 'analysis.stillGenerating',
  forbidden: 'analysis.noPermission',
  error: 'analysis.couldNotRegen',
} as const satisfies Record<string, TranslationKey>;

function useRun<Options, Result extends Outcome>(runAndPoll: (options?: Options) => Promise<Result>) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (options: Options) => runAndPoll(options),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: analysisKeys.all satisfies QueryKey }),
  });
  const outcome = mutation.data?.outcome;
  const problem = mutation.isError ? PROBLEMS.error : outcome && outcome in PROBLEMS ? PROBLEMS[outcome as keyof typeof PROBLEMS] : null;
  return { run: mutation.mutate, isRunning: mutation.isPending, problem };
}
