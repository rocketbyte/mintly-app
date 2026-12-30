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

/** Mirrors `GET /insights/monthly-expenses`, which mywallet owns. Months are `YYYY-MM`. */
export interface MonthlyExpenses {
  month: string;
  currency: string;
  timezone: string;
  isCurrentMonth: boolean;
  /** Always `withoutCards.total + onCards.total`. */
  expenses: number;
  withoutCards: { total: number; count: number };
  /** `bankCharges` is the interest that the bank reported, already inside `total`. */
  onCards: { total: number; count: number; bankCharges: number };
  cardInterest: {
    /** Null when it is not known, which is not the same as 0. */
    charged: number | null;
    /** What the statements still to close this month would add if nothing more is paid. */
    ifUnpaid: number;
    /** Not known for some of the cards. */
    isPartial: boolean;
    items: CardInterestItem[];
    /** Null in a month whose next statements closed already. A server from before it does not say it. */
    projected?: ProjectedInterest | null;
  };
  /** `expenses` with both amounts of interest, where an unknown one counts as 0. */
  withInterest: number;
  /** In none of the figures above. */
  cardPayments: { total: number; count: number };
  everyMonth: { total: number; posted: number; toCome: number; items: EveryMonthItem[] };
  /** The month asked for and the five before it, the oldest first. */
  trend: MonthParts[];
  otherCurrencies: { currency: string; income: number; expenses: number; count: number }[];
}

export interface CardInterestItem {
  cardId: string;
  name: string;
  kind: 'charged' | 'ifUnpaid';
  amount: number;
  closingDate: string;
  dueDate: string | null;
}

/** What the cards will charge if nothing more is paid. It is in no figure of the month but `ifUnpaid`. */
export interface ProjectedInterest {
  asOf: string;
  total: number;
  interest: number;
  fees: number;
  /** The part of `total` that paying everything on time no longer avoids. */
  evenIfPaid: number;
  /** Only those with something to charge. */
  cards: ProjectedCard[];
}

export interface ProjectedCard {
  cardId: string;
  name: string;
  /** Owed today, everything included. */
  balance: number;
  /** Bought since the last closing. */
  unbilled: number;
  toPayNow: { amount: number; dueDate: string; isOverdue: boolean };
  /** The statement that closes in the month. */
  bill: { closingDate: string; dueDate: string; isClosed: boolean };
  charges: { closingDate: string; interest: number; fees: number }[];
  /** Charged whether the bill is paid or not, so it is not in `total`. */
  loanInterest: number;
  total: number;
  evenIfPaid: number;
}

export interface EveryMonthItem {
  merchant: string;
  category: string;
  amount: number;
  /** Of the month: when it was paid, or when it usually is. */
  day: number;
  isPosted: boolean;
}

export interface MonthParts {
  month: string;
  withoutCards: number;
  onCards: number;
  /** Null when it is not known. */
  charged: number | null;
}
