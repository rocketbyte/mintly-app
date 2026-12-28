import { apiClient, type RequestOptions } from '@/lib/api-client';
import type {
  AnalysisListQuery,
  AnalysisPage,
  MonthlyAnalysis,
  TransactionAnalysis,
} from '@/types/analysis.types';

export async function getAnalyses(params?: AnalysisListQuery): Promise<AnalysisPage> {
  const search = new URLSearchParams();
  if (params?.from) search.set('from', params.from);
  if (params?.to) search.set('to', params.to);
  if (params?.limit != null) search.set('limit', String(params.limit));
  if (params?.offset != null) search.set('offset', String(params.offset));
  const qs = search.toString();
  return apiClient.get<AnalysisPage>(`/analyses${qs ? `?${qs}` : ''}`);
}

export async function getLatestAnalysis(options?: RequestOptions): Promise<TransactionAnalysis | null> {
  const payload = await apiClient.getNullable<{ analysis: TransactionAnalysis }>('/analyses/latest', options);
  return payload?.analysis ?? null;
}

export async function getAnalysisById(id: string, options?: RequestOptions): Promise<TransactionAnalysis> {
  const { analysis } = await apiClient.get<{ analysis: TransactionAnalysis }>(`/analyses/${id}`, options);
  return analysis;
}

export async function runAnalysisNow(body?: { analysisDate?: string }): Promise<{ workflowId: string; runId: string }> {
  return apiClient.post<{ workflowId: string; runId: string }>('/analyses/run', body ?? {});
}

export async function getLatestMonthlyAnalysis(options?: RequestOptions): Promise<MonthlyAnalysis | null> {
  const payload = await apiClient.getNullable<{ analysis: MonthlyAnalysis }>('/analyses/monthly/latest', options);
  return payload?.analysis ?? null;
}

export async function getMonthlyAnalysis(params: { year: number; month: number }): Promise<MonthlyAnalysis | null> {
  const payload = await apiClient.getNullable<{ analysis: MonthlyAnalysis }>(
    `/analyses/monthly?year=${params.year}&month=${params.month}`
  );
  return payload?.analysis ?? null;
}

export async function runMonthlyAnalysisNow(body?: { year?: number; month?: number }): Promise<{ workflowId: string; runId: string }> {
  return apiClient.post<{ workflowId: string; runId: string }>('/analyses/monthly/run', body ?? {});
}

/** Discriminated outcome of triggering a daily analysis run and polling it. */
export type AnalysisRunOutcome =
  | { outcome: 'ready'; analysis: TransactionAnalysis }
  | { outcome: 'failed'; analysis: TransactionAnalysis; failureReason?: string }
  | { outcome: 'timeout' }
  | { outcome: 'forbidden' }
  | { outcome: 'error'; message: string };

export interface RunAndPollOptions {
  /** Target day. Omit to let the server default to yesterday. */
  analysisDate?: string;
  /** Wait for a row strictly newer than this `generatedAt` (regenerate case). */
  prevGeneratedAt?: string;
  /** Overall poll budget before giving up with `timeout`. */
  timeoutMs?: number;
  /** Delay between polls. */
  intervalMs?: number;
  /** Injectable for tests. */
  sleep?: (ms: number) => Promise<void>;
}

function startFailure(error: unknown): { outcome: 'forbidden' } | { outcome: 'error'; message: string } {
  if ((error as { status?: number }).status === 403) return { outcome: 'forbidden' };
  return { outcome: 'error', message: error instanceof Error ? error.message : String(error) };
}

/**
 * Triggers `POST /api/analyses/run` (the same workflow the nightly schedule
 * runs) and polls the read API until the targeted day reports `ready`/`failed`
 * or the budget elapses. `prevGeneratedAt` guards against observing the stale
 * pre-regeneration row: we only accept a row whose `generatedAt` advanced.
 */
export async function runAndPollAnalysis(opts: RunAndPollOptions = {}): Promise<AnalysisRunOutcome> {
  const { analysisDate, prevGeneratedAt, timeoutMs = 90_000, intervalMs = 4_000 } = opts;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));

  try {
    await runAnalysisNow(analysisDate ? { analysisDate } : {});
  } catch (error) {
    return startFailure(error);
  }

  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await sleep(intervalMs);
    let page: AnalysisPage;
    try {
      page = await getAnalyses(
        analysisDate ? { from: analysisDate, to: analysisDate, limit: 1 } : { limit: 1 }
      );
    } catch {
      continue; // transient read error — keep polling within the budget
    }
    const a = page.analyses[0];
    if (a && (!prevGeneratedAt || a.generatedAt > prevGeneratedAt)) {
      if (a.status === 'ready') return { outcome: 'ready', analysis: a };
      if (a.status === 'failed') return { outcome: 'failed', analysis: a, failureReason: a.failureReason };
    }
  }
  return { outcome: 'timeout' };
}

/** Discriminated outcome of triggering a monthly analysis run and polling it. */
export type MonthlyRunOutcome =
  | { outcome: 'ready'; analysis: MonthlyAnalysis }
  | { outcome: 'failed'; analysis: MonthlyAnalysis; failureReason?: string }
  | { outcome: 'timeout' }
  | { outcome: 'forbidden' }
  | { outcome: 'error'; message: string };

export interface RunAndPollMonthlyOptions {
  /** Target month. Omit both to let the server default to the current month. */
  year?: number;
  month?: number;
  /** Wait for a row strictly newer than this `generatedAt` (regenerate case). */
  prevGeneratedAt?: string;
  timeoutMs?: number;
  intervalMs?: number;
  sleep?: (ms: number) => Promise<void>;
}

/**
 * Triggers `POST /api/analyses/monthly/run` (the same workflow the schedule
 * runs) and polls the monthly read API until the targeted month reports
 * `ready`/`failed` or the budget elapses. Like the daily helper, `prevGeneratedAt`
 * guards against observing the stale pre-regeneration row.
 */
export async function runAndPollMonthly(opts: RunAndPollMonthlyOptions = {}): Promise<MonthlyRunOutcome> {
  const { year, month, prevGeneratedAt, timeoutMs = 90_000, intervalMs = 4_000 } = opts;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const hasMonth = year != null && month != null;

  try {
    const body: { year?: number; month?: number } = {};
    if (year != null) body.year = year;
    if (month != null) body.month = month;
    await runMonthlyAnalysisNow(body);
  } catch (error) {
    return startFailure(error);
  }

  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await sleep(intervalMs);
    let analysis: MonthlyAnalysis | null;
    try {
      analysis = hasMonth
        ? await getMonthlyAnalysis({ year: year, month: month })
        : await getLatestMonthlyAnalysis();
    } catch {
      continue; // transient read error — keep polling within the budget
    }
    if (analysis && (!prevGeneratedAt || analysis.generatedAt > prevGeneratedAt)) {
      if (analysis.status === 'ready') return { outcome: 'ready', analysis };
      if (analysis.status === 'failed') return { outcome: 'failed', analysis, failureReason: analysis.failureReason };
    }
  }
  return { outcome: 'timeout' };
}
