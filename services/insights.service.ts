import { apiClient, type RequestOptions } from '@/lib/api-client';
import { ApiError, isWalletGone } from '@/lib/api-error';
import { daysInMonth, monthOf, type DatePeriod, type Day } from '@/lib/period';
import { getAlerts } from '@/services/alerts.service';
import type { InsightsSummary, MonthlyExpenses } from '@/types/insights.types';
import type { Balance, Budget, SpendingPace, Transaction } from '@/types';

interface WalletDay {
  today: Day;
  timezone: string;
  currency: string;
}

const periodQuery = ({ startDate, endDate }: DatePeriod) => `startDate=${startDate}&endDate=${endDate}`;

export async function getInsights(
  period: DatePeriod,
  wallet: WalletDay,
  options?: RequestOptions,
): Promise<InsightsSummary> {
  try {
    return await apiClient.get<InsightsSummary>(`/insights/summary?${periodQuery(period)}`, options);
  } catch (error) {
    const isOlderServer = error instanceof ApiError && error.status === 404 && !isWalletGone(error);
    if (!isOlderServer) throw error;
    return existingFigures(period, wallet, options);
  }
}

/** What a month (`YYYY-MM`) cost without cards, on cards and in interest. */
export const getMonthlyExpenses = (month: string, options?: RequestOptions): Promise<MonthlyExpenses> =>
  apiClient.get<MonthlyExpenses>(`/insights/monthly-expenses?month=${month}`, options);

/** How fast the month's money goes, with its average for each day. */
export const getSpendingPace = (period: DatePeriod, options?: RequestOptions): Promise<SpendingPace> =>
  apiClient.get<SpendingPace>(`/transactions/spending-pace?${periodQuery(period)}`, options);

/** The figures a server without insights has. What it cannot tell is left empty. */
async function existingFigures(
  period: DatePeriod,
  { today, timezone, currency }: WalletDay,
  options?: RequestOptions,
): Promise<InsightsSummary> {
  const isCurrentMonth = period.startDate === `${monthOf(today)}-01` && monthOf(period.endDate) === monthOf(today);
  const query = periodQuery(period);
  const [balance, page, alerts, budget, pace] = await Promise.all([
    apiClient.get<Balance>(`/transactions/balance?${query}`, options),
    apiClient.get<{ transactions: Transaction[] }>(`/transactions?${query}&limit=4`, options),
    getAlerts(options),
    isCurrentMonth ? apiClient.get<{ budget: Budget | null }>('/budgets/current', options).then((r) => r.budget) : null,
    isCurrentMonth ? getSpendingPace(period, options) : null,
  ]);
  const spent = balance.debits;

  return {
    period: { ...period, timezone, isCurrentMonth },
    currency: balance.currency ?? currency,
    cashFlow: {
      income: balance.credits,
      expenses: spent,
      net: balance.balance,
      savingsRate: null,
      fixed: Math.round((spent - balance.variableExpenses) * 100) / 100,
      variable: balance.variableExpenses,
      count: balance.count,
    },
    otherCurrencies: balance.otherCurrencies ?? [],
    comparison: null,
    categories: balance.byCategory.map((row) => ({
      ...row,
      sharePct: spent > 0 ? Math.round((row.spent / spent) * 100) : 0,
      previous: 0,
      changePct: null,
      isUnusual: false,
    })),
    topMerchants: [],
    daily: [],
    budget: budget && {
      total: budget.totalBudget,
      spent: budget.totalSpent,
      percentUsed: budget.totalBudget ? (budget.totalSpent / budget.totalBudget) * 100 : null,
      balance: budget.balance,
      balanceBasis: budget.balanceBasis ?? null,
      ...(budget.budgetHidden && { budgetHidden: true }),
    },
    forecast:
      pace && budget?.totalBudget
        ? {
            projectedExpenses: pace.projectedExpenses,
            safeToSpendPerDay: pace.safeToSpendPerDay,
            reservedForFixed: pace.reservedForFixed,
            daysLeft: daysInMonth(today) - Number(today.slice(8)) + 1,
            status: pace.status,
          }
        : null,
    recurring: { monthlyTotal: 0, items: [] },
    upcoming: [],
    cards: { owed: 0, limit: 0, usePct: null, dueThisMonth: 0, monthCosts: budget?.cardCosts ?? 0 },
    recent: page.transactions,
    unreadAlerts: alerts.filter((alert) => !alert.read).length,
    needsReview: 0,
  };
}
