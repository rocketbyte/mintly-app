import { test } from 'node:test';
import assert from 'node:assert/strict';

import { balanceLines, budgetFill, categoryRows, pickBalance, progressVisibility } from '@/lib/dashboard-figures';
import { getCurrentMonthPeriod, getLastMonthPeriod, getLastNDaysPeriod, getThisWeekPeriod } from '@/lib/period';
import type { Balance, Budget } from '@/types';

const NOW = '2026-05-20'; // Wed 20 May 2026

const totals = { credits: 3000, debits: 2000, balance: 1000 } as Balance;

const budget = (over: Partial<Budget> = {}) =>
  ({
    year: 2026,
    month: 5,
    totalBudget: 1500,
    balance: 2600,
    balanceBasis: 'income',
    categories: [{ category: 'food', budget: 500, spent: 400 }],
    ...over,
  }) as Budget;

/** Income minus expenses of `totals`, which keeps its sign and the plain label. */
const PERIOD_NET = { label: 'balance', amount: 1000, isNegative: false, net: null };

const hidden = budget({
  budgetHidden: true,
  totalBudget: null,
  balance: null,
  balanceBasis: undefined,
  progressPercent: 40,
  categories: [{ category: 'food', budget: null, spent: 400, progressPercent: 80 }],
});

/** This month's balance and totals as the server sends them for a 25,000 budget. */
const balanceOf = (income: number, expenses: number) => {
  const basis = income > 25_000 ? 'income' : 'budget';
  return pickBalance(
    getCurrentMonthPeriod(NOW),
    { credits: income, debits: expenses, balance: income - expenses } as Balance,
    budget({ totalBudget: 25_000, balance: Math.max(income, 25_000) - expenses, balanceBasis: basis }),
    NOW,
  );
};

test('within the budget, the balance is what is left of it, beside the net', () => {
  assert.deepEqual(balanceOf(2_000, 10_000), { label: 'leftOfBudget', amount: 15_000, isNegative: false, net: -8_000 });
});

test('over the budget, the balance is the amount over, without a minus sign', () => {
  assert.deepEqual(balanceOf(2_000, 26_000), { label: 'overBudget', amount: 1_000, isNegative: true, net: -24_000 });
});

test('income above the budget: the balance names income and the net is not repeated', () => {
  assert.deepEqual(balanceOf(40_000, 26_000), { label: 'leftOfIncome', amount: 14_000, isNegative: false, net: null });
  assert.deepEqual(balanceOf(40_000, 45_000), { label: 'overIncome', amount: 5_000, isNegative: true, net: null });
});

test('the net is left out when the budget balance already equals it', () => {
  assert.deepEqual(balanceOf(25_000, 10_000), { label: 'leftOfBudget', amount: 15_000, isNegative: false, net: null });
});

test('the balance block says no amount that stands with the spending', () => {
  const lines = (income: number, expenses: number, limit: number | null, daysLeft = 5) => {
    const net = income - expenses;
    const basis = limit !== null && income > limit ? 'income' : 'budget';
    const balance = limit === null ? null : Math.max(income, limit) - expenses;
    const figure = pickBalance(
      getCurrentMonthPeriod(NOW),
      { balance: net } as Balance,
      limit === null ? null : budget({ totalBudget: limit, balance, balanceBasis: basis }),
      NOW,
    );
    return balanceLines(
      {
        cashFlow: { income, expenses, net, savingsRate: null, fixed: 0, variable: expenses, count: 1 },
        budget: limit === null ? null : { total: limit, spent: expenses, percentUsed: null, balance, balanceBasis: basis },
        forecast: { projectedExpenses: null, safeToSpendPerDay: Math.max(0, balance ?? 0) / daysLeft, reservedForFixed: 0, daysLeft, status: 'under' },
      },
      figure,
    ).map(({ label, amount }) => [label, amount]);
  };
  assert.deepEqual(lines(2_000, 10_000, 25_000), [['leftOfBudget', 15_000], ['income', 2_000], ['incomeMinusExpenses', -8_000]]);

  // Without income, income minus expenses is what was spent.
  assert.deepEqual(lines(0, 2_000.5, null), []);
  assert.deepEqual(lines(0, 2_000.5, 9_000), [['leftOfBudget', 6_999.5]]);
  assert.deepEqual(lines(0, 2_000.5, 1_500), []);

  // How much over the budget was said with what was spent.
  assert.deepEqual(lines(2_000, 26_000, 25_000), [['incomeMinusExpenses', -24_000], ['income', 2_000]]);
  assert.deepEqual(lines(25_000, 26_000, 25_000), [['income', 25_000]]);
  assert.deepEqual(lines(40_000, 45_000, 25_000), [['overIncome', 5_000], ['income', 40_000]]);

  // Before the first expense, what is left is the budget or the income itself.
  assert.deepEqual(lines(0, 0, 25_000), []);
  assert.deepEqual(lines(2_000, 0, 25_000), [['income', 2_000]]);
  assert.deepEqual(lines(2_000, 0, null), [['income', 2_000]]);

  // On the last day, what can be spent today is all that is left.
  assert.deepEqual(lines(2_000, 10_000, 25_000, 1), [['incomeMinusExpenses', -8_000], ['income', 2_000]]);
  assert.deepEqual(lines(40_000, 26_000, 25_000, 1), [['income', 40_000]]);
});

test('the net is left out until the totals load', () => {
  assert.equal(pickBalance(getCurrentMonthPeriod(NOW), null, budget({ balanceBasis: 'budget' }), NOW).net, null);
});

test('"This month" left open past midnight still shows the budget balance', () => {
  const period = getCurrentMonthPeriod(NOW);
  assert.equal(pickBalance(period, totals, budget(), '2026-05-21').amount, 2600);
});

test("last month's cached budget is not shown as this month's", () => {
  const june = '2026-06-01';
  const period = getCurrentMonthPeriod(june);
  assert.deepEqual(pickBalance(period, totals, budget(), june), PERIOD_NET);
  assert.equal(progressVisibility(period, hidden, june).progress, false);
  assert.deepEqual(categoryRows(period, budget(), [{ category: 'food', spent: 20 }], june), [
    { category: 'food', spent: 20, budget: 500, percent: 4 },
  ]);
});

test('other periods show income minus expenses for the period', () => {
  for (const period of [getLastMonthPeriod(NOW), getThisWeekPeriod(NOW), getLastNDaysPeriod(90, NOW)]) {
    assert.deepEqual(pickBalance(period, totals, budget(), NOW), PERIOD_NET);
  }
});

test('without a budget, or with hidden values, this month shows income minus expenses', () => {
  const period = getCurrentMonthPeriod(NOW);
  for (const b of [null, budget({ totalBudget: 0 }), hidden]) {
    assert.deepEqual(pickBalance(period, totals, b, NOW), PERIOD_NET);
  }
});

test('progress needs a budget and a period inside one month', () => {
  const show = (period: ReturnType<typeof getCurrentMonthPeriod>, b: Budget | null) =>
    progressVisibility(period, b, NOW);

  assert.deepEqual(show(getCurrentMonthPeriod(NOW), budget()), { progress: true, pace: true });
  assert.deepEqual(show(getThisWeekPeriod(NOW), budget()), { progress: true, pace: true });
  // Pace describes the current month, so it is not shown beside a past one.
  assert.deepEqual(show(getLastMonthPeriod(NOW), budget()), { progress: true, pace: false });
  assert.deepEqual(show(getLastNDaysPeriod(90, NOW), budget()), { progress: false, pace: false });
  assert.deepEqual(show(getCurrentMonthPeriod(NOW), null), { progress: false, pace: false });
});

test('a hidden budget only has a server percentage for the current month', () => {
  assert.equal(progressVisibility(getCurrentMonthPeriod(NOW), hidden, NOW).progress, true);
  assert.equal(progressVisibility(getLastMonthPeriod(NOW), hidden, NOW).progress, false);
  assert.equal(progressVisibility(getThisWeekPeriod(NOW), hidden, NOW).progress, false);
});

test('category rows follow the period and drop limits without progress', () => {
  const spend = [{ category: 'food' as const, spent: 900 }, { category: 'other' as const, spent: 50 }];
  const current = categoryRows(getCurrentMonthPeriod(NOW), budget(), spend, NOW);
  assert.deepEqual(current, [{ category: 'food', spent: 400, budget: 500, percent: 80 }]);

  assert.deepEqual(categoryRows(getLastMonthPeriod(NOW), budget(), spend, NOW), [
    { category: 'food', spent: 900, budget: 500, percent: 180 },
    { category: 'other', spent: 50, budget: undefined, percent: null },
  ]);

  for (const row of categoryRows(getLastNDaysPeriod(90, NOW), budget(), spend, NOW)) {
    assert.equal(row.budget, undefined);
    assert.equal(row.percent, null);
  }
});

test('category rows keep masked limits masked', () => {
  assert.deepEqual(categoryRows(getCurrentMonthPeriod(NOW), hidden, [], NOW), [
    { category: 'food', spent: 400, budget: null, percent: 80 },
  ]);
});

test('the bar covers all spending, with or without category limits', () => {
  const period = getCurrentMonthPeriod(NOW);
  const totalOnly = budget({ totalBudget: 25_000, categories: [] });
  assert.deepEqual(budgetFill(period, totalOnly, 10_000, NOW), { percent: 40, isOver: false });
  assert.deepEqual(budgetFill(period, budget({ totalBudget: 25_000 }), 10_000, NOW), { percent: 40, isOver: false });
  assert.deepEqual(budgetFill(period, totalOnly, 0, NOW), { percent: 0, isOver: false });
});

test('the bar counts as over from 100% of the budget', () => {
  const period = getCurrentMonthPeriod(NOW);
  const b = budget({ totalBudget: 25_000 });
  assert.equal(budgetFill(period, b, 24_999, NOW)?.isOver, false);
  assert.deepEqual(budgetFill(period, b, 25_000, NOW), { percent: 100, isOver: true });
  assert.deepEqual(budgetFill(period, b, 26_000, NOW), { percent: 104, isOver: true });
});

test('a hidden budget fills the bar with the server percentage', () => {
  const period = getCurrentMonthPeriod(NOW);
  const at = (progressPercent: number) => budgetFill(period, { ...hidden, progressPercent }, 400, NOW);
  assert.deepEqual(at(60), { percent: 60, isOver: false });
  assert.deepEqual(at(100), { percent: 100, isOver: true });
});

test('no bar without a budget or across months', () => {
  assert.equal(budgetFill(getCurrentMonthPeriod(NOW), null, 500, NOW), null);
  assert.equal(budgetFill(getCurrentMonthPeriod(NOW), budget({ totalBudget: 0 }), 500, NOW), null);
  assert.equal(budgetFill(getLastNDaysPeriod(90, NOW), budget(), 500, NOW), null);
});
