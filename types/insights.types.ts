import type { SpendingPaceStatus, Transaction } from './transaction.types';

/** Mirrors `GET /insights/summary`, which mywallet owns. Days are `YYYY-MM-DD`. */
export interface InsightsSummary {
  period: { startDate: string; endDate: string; timezone: string; isCurrentMonth: boolean };
  currency: string;
  cashFlow: {
    income: number;
    expenses: number;
    net: number;
    /** Percent of the income kept; null without income. */
    savingsRate: number | null;
    fixed: number;
    variable: number;
    count: number;
  };
  /** Never added to the figures above. */
  otherCurrencies: { currency: string; income: number; expenses: number; count: number }[];
  /** The same days one period earlier; null from a server without insights. */
  comparison: {
    startDate: string;
    endDate: string;
    income: number;
    expenses: number;
    expensesChangePct: number | null;
  } | null;
  categories: CategoryInsight[];
  topMerchants: { merchant: string; spent: number; count: number }[];
  daily: DailyTotals[];
  /** Null outside the current month and without a budget. */
  budget: {
    total: number | null;
    spent: number;
    percentUsed: number | null;
    balance: number | null;
    balanceBasis: 'income' | 'budget' | null;
    budgetHidden?: boolean;
  } | null;
  /** Null outside the current month and when the budget is hidden. */
  forecast: {
    projectedExpenses: number | null;
    safeToSpendPerDay: number | null;
    reservedForFixed: number;
    daysLeft: number;
    status: SpendingPaceStatus;
  } | null;
  recurring: { monthlyTotal: number; items: { merchant: string; amount: number; nextExpectedDate: string }[] };
  upcoming: UpcomingPayment[];
  cards: { owed: number; limit: number; usePct: number | null; dueThisMonth: number; monthCosts: number };
  recent: Transaction[];
  unreadAlerts: number;
  needsReview: number;
}

export interface CategoryInsight {
  category: string;
  spent: number;
  sharePct: number;
  previous: number;
  changePct: number | null;
  isUnusual: boolean;
}

export interface DailyTotals {
  date: string;
  income: number;
  expenses: number;
}

export interface UpcomingPayment {
  kind: 'fixed' | 'card';
  label: string;
  amount: number;
  dueDate: string | null;
  cardId: string | null;
}
