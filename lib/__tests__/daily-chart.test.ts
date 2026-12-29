import { test } from 'node:test';
import assert from 'node:assert/strict';

import { spendingBars } from '@/lib/daily-chart';
import { addDays } from '@/lib/period';

const days = (count: number, from = '2026-01-01') =>
  Array.from({ length: count }, (_, index) => ({ date: addDays(from, index), expenses: 0.1, income: 0 }));
const total = (count: number) => spendingBars(days(count)).reduce((sum, bar) => sum + bar.expenses, 0);

test('a bar for each day, week or month, whichever a phone can show', () => {
  assert.equal(spendingBars(days(31)).length, 31);
  const weeks = spendingBars(days(90));
  assert.deepEqual([weeks[0].startDate, weeks[0].endDate], ['2026-01-01', '2026-01-04']);
  assert.deepEqual([weeks[1].startDate, weeks[1].endDate], ['2026-01-05', '2026-01-11']);
  assert.equal(spendingBars(days(365)).length, 12);
});

test('grouping loses no spending', () => {
  for (const count of [31, 90, 365]) assert.ok(Math.abs(total(count) - count / 10) < 0.001);
});
