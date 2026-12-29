import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useIsAdmin, useSessionReady } from '@/hooks/use-me';
import { useToday } from '@/hooks/use-today';
import { useWalletContext } from '@/hooks/use-wallets';
import type { TranslationKey } from '@/lib/i18n';
import { addDays } from '@/lib/period';
import { analysisKeys } from '@/lib/query-keys';
import {
  getAnalysisById,
  getLatestAnalysis,
  getLatestMonthlyAnalysis,
  runAndPollAnalysis,
  runAndPollMonthly,
} from '@/services/analysis.service';
import type { MonthlyAnalysis, TransactionAnalysis } from '@/types/analysis.types';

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

/** Writes this month's note again, for those who can. */
export function useRewriteNote(note: MonthlyAnalysis | null | undefined) {
  const [year, month] = useToday().split('-').map(Number);
  const { run, isRunning, problem } = useRunMonthlyNote();
  const isThisMonth = note?.year === year && note.month === month;
  return {
    canRun: useCanRunReports(),
    rewrite: () => run({ year, month, prevGeneratedAt: isThisMonth ? note.generatedAt : undefined }),
    isRunning,
    problem,
  };
}

/** Writes the report about yesterday again, for those who can. */
export function useRewriteReport(report: TransactionAnalysis | null | undefined) {
  const yesterday = addDays(useToday(), -1);
  const { run, isRunning, problem } = useRunReport();
  return {
    canRun: useCanRunReports(),
    rewrite: () => run({ analysisDate: yesterday, prevGeneratedAt: report?.analysisDate === yesterday ? report.generatedAt : undefined }),
    isRunning,
    problem,
  };
}

/** Writes a day's report again and waits for it. */
export const useRunReport = () => useRun(runAndPollAnalysis);
/** Writes a month's note again and waits for it. */
const useRunMonthlyNote = () => useRun(runAndPollMonthly);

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
