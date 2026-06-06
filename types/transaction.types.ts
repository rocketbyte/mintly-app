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
  /** User-marked recurring fixed expense (e.g. rent, a subscription). */
  isFixedExpense: boolean;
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
  /**
   * Marks the transaction as a recurring fixed expense. The backend propagates
   * the value to every transaction sharing the same category/amount/merchant.
   */
  isFixedExpense?: boolean;
}

/** One supported category as served by `GET /transactions/categories`. */
export interface SupportedCategory {
  key: CategoryKey;
  label: string;
}

/** Per-category expense (debit) total for the balance's range. */
export interface CategorySpendDTO {
  category: string;
  spent: number;
}

export interface Balance {
  credits: number;
  debits: number;
  balance: number;
  count: number;
  /** Debit totals grouped by category over the range; sums to `debits`. */
  byCategory: CategorySpendDTO[];
  /** Sum of expense transactions in the range flagged as fixed expenses; 0 when none. */
  fixedExpenses: number;
  startDate?: string;
  endDate?: string;
}
