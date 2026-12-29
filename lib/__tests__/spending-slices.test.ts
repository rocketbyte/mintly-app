import { test } from 'node:test';
import assert from 'node:assert/strict';

import { percentText, spendingSlices } from '@/lib/spending-slices';

const row = (category: string, spent: number) => ({ category, spent });
const total = (rows: { spent: number }[]) => rows.reduce((sum, { spent }) => sum + Math.round(spent * 100), 0) / 100;
const addUp = (rows: { amount: number }[]) => rows.reduce((sum, { amount }) => sum + Math.round(amount * 100), 0) / 100;

test('more than five categories: the five largest, and the rest together', () => {
  const rows = [row('health', 40), row('food', 300), row('groceries', 250), row('transport', 150), row('bills', 100), row('travel', 90), row('housing', 70)];
  const slices = spendingSlices(rows, total(rows));
  assert.deepEqual(slices.map(({ key }) => key), ['food', 'groceries', 'transport', 'bills', 'travel', 'rest']);
  assert.equal(slices[5].amount, 110);
  assert.deepEqual(slices[5].categories, ['housing', 'health']);
});

test('a category under 3% goes to the rest, one with exactly 3% does not', () => {
  const slices = spendingSlices([row('food', 95), row('health', 3), row('travel', 2)], 100);
  assert.deepEqual(slices.map(({ key, amount }) => [key, amount]), [['food', 95], ['health', 3], ['rest', 2]]);
});

test('one category is the whole, and nothing spent has no slices', () => {
  assert.deepEqual(spendingSlices([row('food', 12.5)], 12.5), [{ key: 'food', amount: 12.5, percent: 100, categories: ['food'] }]);
  assert.deepEqual(spendingSlices([], 0), []);
  assert.deepEqual(spendingSlices([row('food', 0)], 0), []);
});

test('the parts add up to the total to the cent, also when the server counts more than the rows', () => {
  const rows = [row('food', 33.33), row('groceries', 33.33), row('bills', 0.1), row('health', 0.2)];
  assert.equal(addUp(spendingSlices(rows, total(rows))), total(rows));
  assert.equal(addUp(spendingSlices(rows, 70.07)), 70.07);
});

test('two names of one category are one slice', () => {
  const slices = spendingSlices([row('food', 10), row('Dining', 5)], 15);
  assert.deepEqual(slices, [{ key: 'food', amount: 15, percent: 100, categories: ['food', 'Dining'] }]);
});

test('a share that rounds to nothing still says that it is there', () => {
  assert.deepEqual([0, 0.4, 1, 33.4].map(percentText), ['0%', '<1%', '1%', '33%']);
});
