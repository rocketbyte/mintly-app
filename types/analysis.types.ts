export type AnalysisStatus = 'ready' | 'failed';
export type SuggestionUrgency = 'info' | 'warn' | 'urgent';

export interface AnalysisSuggestion {
  id: string;
  title: string;
  body: string;
  urgency: SuggestionUrgency;
  category?: string;
}

export interface BudgetSnapshot {
  totalBudget: number;
  totalSpent: number;
  percentUsed: number;
  daysRemainingInPeriod: number;
}

export interface AnalysisInputs {
  transactionCount: number;
  totals: { income: number; expenses: number; net: number };
  balance: number;
  budgetSnapshot: BudgetSnapshot | null;
}

export interface AnalysisModelMeta {
  model: string;
  promptVersion: number;
  tokensIn: number;
  tokensOut: number;
}

export interface TransactionAnalysis {
  id: string;
  userId: string;
  analysisDate: string;
  currency: string;
  inputs: AnalysisInputs;
  summary: string;
  fullSummary: string;
  suggestions: AnalysisSuggestion[];
  modelMeta: AnalysisModelMeta;
  status: AnalysisStatus;
  failureReason?: string;
  generatedAt: string;
}

export interface AnalysisListQuery {
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}

export interface AnalysisPage {
  analyses: TransactionAnalysis[];
  pagination: { total: number; limit: number; offset: number };
}
