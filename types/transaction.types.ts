import type { CategoryKey } from '@/constants/categories';

export const TransactionSource = {
  Email: 'email',
  Sms: 'sms',
  Manual: 'manual',
  Chat: 'chat',
} as const;

export type TransactionSource = (typeof TransactionSource)[keyof typeof TransactionSource];

export type TransactionType = 'debit' | 'credit';

export interface Transaction {
  id: string;
  userId: string;
  /** UTC ISO 8601 instant. Format with the user's local TZ at render time. */
  transactionDate: string;
  merchant: string;
  /** Signed: positive for income (credit), negative for expense (debit). */
  amount: number;
  category: CategoryKey;
  source: TransactionSource;
  account?: string;
  note?: string;
  isIncome: boolean;
  aiConfidence?: number;
  createdAt: string;
}

export type TransactionDraft = Omit<Transaction, 'id' | 'userId' | 'createdAt'>;

/**
 * Fields a client may patch on an existing transaction. Mirrors the backend
 * `PATCH /transactions/:id` contract; `transactionType` is the authoritative
 * way to set direction (`credit` = income, `debit` = expense).
 */
export interface TransactionUpdate {
  merchant?: string;
  amount?: number;
  currency?: string;
  category?: CategoryKey;
  subcategory?: string;
  transactionType?: TransactionType;
  note?: string;
  transactionDate?: string;
}

/** One supported category as served by `GET /transactions/categories`. */
export interface SupportedCategory {
  key: CategoryKey;
  label: string;
}

export interface Balance {
  credits: number;
  debits: number;
  balance: number;
  count: number;
  startDate?: string;
  endDate?: string;
}
