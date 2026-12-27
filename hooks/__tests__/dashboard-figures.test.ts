import { test } from 'node:test';
import assert from 'node:assert/strict';

import { categoryRows, pickBalance, progressVisibility } from '@/lib/dashboard-figures';
import { getCurrentMonthPeriod, getLastMonthPeriod, getLastNDaysPeriod, getThisWeekPeriod } from '@/lib/period';
import type { Balance, Budget } from '@/types';

const NOW = new Date(2026, 4, 20); // Wed 20 May 2026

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

const hidden = budget({
  budgetHidden: true,
  totalBudget: null,
  balance: null,
  balanceBasis: undefined,
  progressPercent: 40,
  categories: [{ category: 'food', budget: null, spent: 400, progressPercent: 80 }],
});

test('this month shows the budget balance and says when it is based on income', () => {
  const period = getCurrentMonthPeriod(NOW);
  assert.deepEqual(pickBalance(period, totals, budget(), NOW), { amount: 2600, basedOnIncome: true });
  assert.deepEqual(
    pickBalance(period, totals, budget({ balance: 100, balanceBasis: 'budget' }), NOW),
    { amount: 100, basedOnIncome: false },
  );
});

test('"This month" left open past midnight still shows the budget balance', () => {
  const period = getCurrentMonthPeriod(NOW);
  assert.equal(pickBalance(period, totals, budget(), new Date(2026, 4, 21)).amount, 2600);
});

test("last month's cached budget is not shown as this month's", () => {
  const june = new Date(2026, 5, 1);
  const period = getCurrentMonthPeriod(june);
  assert.deepEqual(pickBalance(period, totals, budget(), june), { amount: 1000, basedOnIncome: false });
  assert.equal(progressVisibility(period, hidden, june).progress, false);
  assert.deepEqual(categoryRows(period, budget(), [{ category: 'food', spent: 20 }], june), [
    { category: 'food', spent: 20, budget: 500, percent: 4 },
  ]);
});

test('other periods show income minus expenses for the period', () => {
  const expected = { amount: 1000, basedOnIncome: false };
  for (const period of [getLastMonthPeriod(NOW), getThisWeekPeriod(NOW), getLastNDaysPeriod(90, NOW)]) {
    assert.deepEqual(pickBalance(period, totals, budget(), NOW), expected);
  }
});

test('without a budget, or with hidden values, this month shows income minus expenses', () => {
  const period = getCurrentMonthPeriod(NOW);
  for (const b of [null, budget({ totalBudget: 0 }), hidden]) {
    assert.deepEqual(pickBalance(period, totals, b, NOW), { amount: 1000, basedOnIncome: false });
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
