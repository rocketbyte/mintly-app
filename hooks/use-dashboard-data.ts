import { useMemo } from 'react';
import { useCurrentBudget } from '@/hooks/useBudget';
import { useInsights, usePeriod } from '@/hooks/use-insights';
import { useTransactions } from '@/hooks/use-transactions';
import { useToday } from '@/hooks/use-today';
import { resolveCategoryKey } from '@/constants/categories';
import { budgetFill, budgetOf, cardCostsInBalance, categoryRows, pickBalance } from '@/lib/dashboard-figures';
import type { PeriodKey } from '@/lib/period';

/**
 * What a dashboard says about a period, for phones and desktop alike. `isNew` is
 * for a wallet that never had a transaction.
 * `withLimits` also loads the limit of each category.
 */
export function useDashboardData(periodKey: PeriodKey, { withLimits = false } = {}) {
  const period = usePeriod(periodKey);
  const today = useToday();
  const insights = useInsights(period);
  const summary = insights.data;

  // Members who cannot see the budget get its progress only from the budget itself.
  const isHidden = summary?.budget?.budgetHidden === true;
  const budget = useCurrentBudget(withLimits || isHidden).data ?? null;

  // A month without movements is not a new wallet: only then is the rest of its history looked at.
  const isEmptyPeriod = summary?.cashFlow.count === 0 && summary.otherCurrencies.length === 0;
  const anyTransaction = useTransactions({}, { enabled: isEmptyPeriod });
  const isNew = isEmptyPeriod && anyTransaction.data?.pages[0].total === 0;
  const isKnown = !isEmptyPeriod || !anyTransaction.isPending;

  const figures = useMemo(() => {
    if (!summary) return null;
    const { expenses, net } = summary.cashFlow;
    const status = budgetOf(summary);
    const spending = summary.categories.map(({ category, spent }) => ({ category: resolveCategoryKey(category), spent }));
    return {
      balance: pickBalance(period, { balance: net }, status, today),
      cardCosts: cardCostsInBalance(period, status, today),
      budgetFill: budgetFill(period, status && { ...status, progressPercent: budget?.progressPercent }, expenses, today),
      categoryRows: categoryRows(period, budget, spending, today),
    };
  }, [summary, budget, period, today]);

  return { period, insights, summary: isKnown ? summary : undefined, figures, isNew };
}
