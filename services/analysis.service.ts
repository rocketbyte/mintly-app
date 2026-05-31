import { apiClient } from '@/lib/api-client';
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

export async function getLatestAnalysis(): Promise<TransactionAnalysis | null> {
  const payload = await apiClient.getNullable<{ analysis: TransactionAnalysis }>('/analyses/latest');
  return payload?.analysis ?? null;
}

export async function getAnalysisById(id: string): Promise<TransactionAnalysis> {
  const { analysis } = await apiClient.get<{ analysis: TransactionAnalysis }>(`/analyses/${id}`);
  return analysis;
}

export async function runAnalysisNow(body?: { analysisDate?: string }): Promise<{ workflowId: string; runId: string }> {
  return apiClient.post<{ workflowId: string; runId: string }>('/analyses/run', body ?? {});
}

export async function getLatestMonthlyAnalysis(): Promise<MonthlyAnalysis | null> {
  const payload = await apiClient.getNullable<{ analysis: MonthlyAnalysis }>('/analyses/monthly/latest');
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
