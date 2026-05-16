import type { CategoryKey } from '@/constants/categories';

export const TransactionSource = {
  Email: 'email',
  Sms: 'sms',
  Manual: 'manual',
  Chat: 'chat',
} as const;

export type TransactionSource = (typeof TransactionSource)[keyof typeof TransactionSource];

export interface Transaction {
  id: string;
  user_id: string;
  /** UTC ISO 8601 instant. Format with the user's local TZ at render time. */
  transactionDate: string;
  merchant: string;
  amount: number;
  category: CategoryKey;
  source: TransactionSource;
  account?: string;
  note?: string;
  is_income: boolean;
  ai_confidence?: number;
  created_at: string;
}

export type TransactionDraft = Omit<Transaction, 'id' | 'user_id' | 'created_at'>;

export interface Balance {
  credits: number;
  debits: number;
  balance: number;
  count: number;
  startDate?: string;
  endDate?: string;
}
