import type { CategoryKey } from '@/constants/categories';

export const TransactionSource = {
  Email: 'email',
  Sms: 'sms',
  Manual: 'manual',
  Chat: 'chat',
  Recurring: 'recurring',
} as const;

export type TransactionSource = (typeof TransactionSource)[keyof typeof TransactionSource];

export type TransactionType = 'debit' | 'credit';

/** `payment` settles a card's debt: neither income nor expense. */
export type CardRole = 'purchase' | 'payment';

export interface Transaction {
  id: string;
  userId: string;
  /** UTC ISO 8601 instant. The wallet's timezone decides which day it falls on. */
  transactionDate: string;
  merchant: string;
  /** Signed: positive for income (credit), negative for expense (debit). */
  amount: number;
  /** ISO 4217; missing from an older server, which has one currency per wallet. */
  currency?: string;
  category: CategoryKey;
  source: TransactionSource;
  account?: string;
  note?: string;
  isIncome: boolean;
  /** User-marked recurring fixed expense (e.g. rent, a subscription). */
  isFixedExpense: boolean;
  /** User-marked recurrent transaction, re-created monthly by the backend job. */
  isRecurrent: boolean;
  /** The credit card this transaction belongs to. */
  creditCardId?: string;
  cardRole?: CardRole;
  aiConfidence?: number;
  /** Read from an email with doubt, until the user confirms or edits it. */
  needsReview?: boolean;
  createdAt: string;
}

/** What `POST /transactions` takes. */
export interface TransactionDraft {
  /** An instant, or a day alone, which means that day in the wallet's timezone. */
  transactionDate: string;
  merchant: string;
  /** Unsigned; `transactionType` says the direction. */
  amount: number;
  currency: string;
  category: CategoryKey;
  transactionType: TransactionType;
  source: TransactionSource;
  note?: string;
  creditCardId?: string;
  cardRole?: CardRole;
  isFixedExpense?: boolean;
  isRecurrent?: boolean;
}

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
  /** Marks the transaction recurrent (re-created monthly by the backend job). */
  isRecurrent?: boolean;
  /** One of the wallet's cards; `null` removes the link. */
  creditCardId?: string | null;
  cardRole?: CardRole | null;
  /** `false` confirms a transaction that needed review. */
  needsReview?: false;
}

/** Totals of a filtered list in one currency. Card payments are only counted. */
export interface TransactionTotals {
  currency: string;
  income: number;
  expenses: number;
  net: number;
  count: number;
}

/** Whether projected variable spend is under / slightly over / well over budget. */
export type SpendingPaceStatus = 'under' | 'near' | 'over' | 'none';

/** Backend-computed spending pace (`GET /transactions/spending-pace`). */
export interface SpendingPace {
  dailyAverage: number;
  expectedDailyAverage: number;
  /** Null while it is too early in the month to tell. */
  projectedExpenses: number | null;
  variableBudget: number;
  /** Signed % the daily average is over (+) / under (−) the expected; null when no budget. */
  variancePct: number | null;
  /** Variable budget still available this month; null when no budget. */
  safeToSpendRemaining: number | null;
  /** Variable budget still available ÷ days remaining; 0 when spent, null when no budget. */
  safeToSpendPerDay: number | null;
  /** Fixed costs still pending to pay this month; budget-independent, 0 when none. */
  reservedForFixed: number;
  status: SpendingPaceStatus;
  daysElapsed: number;
  daysInMonth: number;
}

/** Per-category expense (debit) total for the balance's range. */
export interface CategorySpendDTO {
  category: string;
  spent: number;
}

export interface Balance {
  currency?: string;
  otherCurrencies?: { currency: string; income: number; expenses: number; count: number }[];
  credits: number;
  debits: number;
  balance: number;
  count: number;
  /** Debit totals grouped by category over the range; sums to `debits`. */
  byCategory: CategorySpendDTO[];
  /** Variable (non-fixed) expense total in range; powers the daily average. */
  variableExpenses: number;
  startDate?: string;
  endDate?: string;
}
