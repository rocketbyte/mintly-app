/**
 * Tests for the budgets api-client service methods.
 *
 * Run with (from the mintly-app dir):
 *   npx tsx --test services/__tests__/budgets.service.test.ts
 *
 * The shared `apiClient` singleton's HTTP methods are mocked, so these run with
 * no network: they pin the `{ budget }` envelope unwrapping, the carry-forward
 * null case, and the exact request paths/bodies the backend contract expects.
 */
import { test, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { apiClient } from '@/lib/api-client';
import { getCurrentBudget, upsertBudget, updateBudget } from '@/services/budgets.service';
import type { Budget, BudgetDraft } from '@/types';

afterEach(() => mock.restoreAll());

const sampleBudget = (): Budget => ({
  id: 'b1',
  userId: 'u1',
  year: 2026,
  month: 6,
  periodStart: '2026-06-01',
  periodEnd: '2026-06-30',
  isCarriedForward: true,
  totalBudget: 3800,
  totalSpent: 1240.5,
  balance: 2559.5,
  limitAmount: 3800,
  locked: false,
  categories: [{ category: 'food', budget: 500, spent: 220, transactionCount: 7 }],
});

test('getCurrentBudget unwraps the { budget } envelope', async () => {
  const budget = sampleBudget();
  mock.method(apiClient, 'get', async () => ({ budget }));
  const result = await getCurrentBudget();
  assert.deepEqual(result, budget);
  assert.equal(result?.isCarriedForward, true);
  assert.equal(result?.balance, 2559.5);
});

test('getCurrentBudget returns null when the user has no budget', async () => {
  mock.method(apiClient, 'get', async () => ({ budget: null }));
  assert.equal(await getCurrentBudget(), null);
});

test('getCurrentBudget calls /budgets/current', async () => {
  let path = '';
  mock.method(apiClient, 'get', async (p: string) => {
    path = p;
    return { budget: null };
  });
  await getCurrentBudget();
  assert.equal(path, '/budgets/current');
});

test('upsertBudget posts the draft and unwraps the result', async () => {
  const draft: BudgetDraft = {
    year: 2026,
    month: 6,
    limitAmount: 4000,
    categories: [{ category: 'food', budget: 600 }],
  };
  let path = '';
  let body: unknown;
  mock.method(apiClient, 'post', async (p: string, b: unknown) => {
    path = p;
    body = b;
    return { budget: sampleBudget() };
  });
  const result = await upsertBudget(draft);
  assert.equal(path, '/budgets');
  assert.deepEqual(body, draft);
  assert.equal(result.totalBudget, 3800);
});

test('updateBudget patches /budgets/:id with the updates', async () => {
  let path = '';
  let body: unknown;
  mock.method(apiClient, 'patch', async (p: string, b: unknown) => {
    path = p;
    body = b;
    return { budget: sampleBudget() };
  });
  await updateBudget('b1', { limitAmount: 5000 });
  assert.equal(path, '/budgets/b1');
  assert.deepEqual(body, { limitAmount: 5000 });
});
