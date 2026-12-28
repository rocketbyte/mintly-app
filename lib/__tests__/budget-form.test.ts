import { test } from 'node:test';
import assert from 'node:assert/strict';

import { allocated, budgetDraft, budgetProblem, suggestedLimits, suggestionPeriod } from '@/lib/budget-form';
import type { InsightsSummary } from '@/types';

test('the limits together cannot pass the budget', () => {
  const limits = { food: 0.1, transport: 0.2 };
  assert.equal(allocated({ total: 1, limits }), 0.3);
  assert.equal(budgetProblem({ total: 0.3, limits }), null);
  assert.equal(budgetProblem({ total: 0.29, limits }), 'allocated');
  assert.equal(budgetProblem({ total: null, limits }), 'total');
  assert.equal(budgetProblem({ total: 1, limits: { food: undefined } }), 'limits');
});

test('a category without a limit is left out', () => {
  assert.deepEqual(budgetDraft({ total: 100, limits: { food: 40, transport: null } }, '2026-05-20', true), {
    year: 2026,
    month: 5,
    limitAmount: 100,
    locked: true,
    categories: [{ category: 'food', budget: 40 }],
  });
});

test('suggests the average of the whole months that have spending', () => {
  assert.deepEqual(suggestionPeriod('2026-05-20'), { startDate: '2026-02-01', endDate: '2026-04-30' });
  const summary = {
    daily: [
      { date: '2026-02-03', expenses: 0, income: 10 },
      { date: '2026-03-03', expenses: 50, income: 0 },
      { date: '2026-04-03', expenses: 51, income: 0 },
    ],
    categories: [{ category: 'food', spent: 101 }],
  } as unknown as InsightsSummary;
  assert.deepEqual(suggestedLimits(summary), { months: 2, limits: { food: 51 } });
  assert.deepEqual(suggestedLimits({ ...summary, daily: [] }), { months: 0, limits: {} });
});
