/**
 * Tests for the monthly analysis run + poll helper.
 *
 * Run with (from the mintly-app dir):
 *   npx tsx --test services/__tests__/monthly-run.test.ts
 *
 * `apiClient.post` (trigger) and `apiClient.getNullable` (monthly reads) are
 * mocked; `sleep` is injected so polling resolves instantly.
 */
import { test, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { apiClient } from '@/lib/api-client';
import { runAndPollMonthly } from '@/services/analysis.service';
import type { MonthlyAnalysis } from '@/types/analysis.types';

afterEach(() => mock.restoreAll());

const noSleep = () => Promise.resolve();

function row(over: Partial<MonthlyAnalysis> = {}): MonthlyAnalysis {
  return {
    id: 'm1',
    userId: 'u1',
    year: 2026,
    month: 6,
    currency: 'USD',
    inputs: { dailyCount: 1, totals: { income: 0, expenses: 0, net: 0 }, balance: 0, budgetSnapshot: null },
    note: 'On track.',
    modelMeta: { model: 'm', promptVersion: 1, tokensIn: 0, tokensOut: 0 },
    status: 'ready',
    generatedAt: '2026-06-04T05:00:00.000Z',
    ...over,
  };
}

test('posts year/month when provided', async () => {
  let path = '';
  let body: unknown;
  mock.method(apiClient, 'post', async (p: string, b: unknown) => { path = p; body = b; return {}; });
  mock.method(apiClient, 'getNullable', async () => ({ analysis: row({ generatedAt: '2026-06-04T06:00:00.000Z' }) }));
  await runAndPollMonthly({ year: 2026, month: 6, prevGeneratedAt: '2026-06-04T05:00:00.000Z', sleep: noSleep });
  assert.equal(path, '/analyses/monthly/run');
  assert.deepEqual(body, { year: 2026, month: 6 });
});

test('omits the body when no month is given', async () => {
  let body: unknown;
  mock.method(apiClient, 'post', async (_p: string, b: unknown) => { body = b; return {}; });
  mock.method(apiClient, 'getNullable', async () => ({ analysis: row() }));
  await runAndPollMonthly({ sleep: noSleep });
  assert.deepEqual(body, {});
});

test('resolves ready when a fresh ready row appears', async () => {
  mock.method(apiClient, 'post', async () => ({}));
  mock.method(apiClient, 'getNullable', async () => ({ analysis: row({ generatedAt: '2026-06-04T06:00:00.000Z' }) }));
  const res = await runAndPollMonthly({ prevGeneratedAt: '2026-06-04T05:00:00.000Z', sleep: noSleep });
  assert.equal(res.outcome, 'ready');
});

test('ignores the stale row, then accepts the fresh one', async () => {
  let calls = 0;
  mock.method(apiClient, 'post', async () => ({}));
  mock.method(apiClient, 'getNullable', async () => {
    calls += 1;
    if (calls === 1) return { analysis: row({ generatedAt: '2026-06-04T05:00:00.000Z' }) };
    return { analysis: row({ generatedAt: '2026-06-04T06:00:00.000Z' }) };
  });
  const res = await runAndPollMonthly({ prevGeneratedAt: '2026-06-04T05:00:00.000Z', sleep: noSleep });
  assert.equal(res.outcome, 'ready');
  assert.ok(calls >= 2);
});

test('resolves failed with the failureReason', async () => {
  mock.method(apiClient, 'post', async () => ({}));
  mock.method(apiClient, 'getNullable', async () => ({
    analysis: row({ status: 'failed', failureReason: 'no daily summaries', generatedAt: '2026-06-04T06:00:00.000Z' }),
  }));
  const res = await runAndPollMonthly({ prevGeneratedAt: '2026-06-04T05:00:00.000Z', sleep: noSleep });
  assert.equal(res.outcome, 'failed');
  if (res.outcome === 'failed') assert.equal(res.failureReason, 'no daily summaries');
});

test('maps a 403 on trigger to forbidden', async () => {
  mock.method(apiClient, 'post', async () => { throw Object.assign(new Error('HTTP 403'), { status: 403 }); });
  const res = await runAndPollMonthly({ sleep: noSleep });
  assert.equal(res.outcome, 'forbidden');
});

test('times out when no fresh row ever arrives', async () => {
  mock.method(apiClient, 'post', async () => ({}));
  mock.method(apiClient, 'getNullable', async () => ({ analysis: row({ generatedAt: '2026-06-04T05:00:00.000Z' }) }));
  const res = await runAndPollMonthly({
    prevGeneratedAt: '2026-06-04T05:00:00.000Z',
    timeoutMs: 20,
    intervalMs: 1,
    sleep: noSleep,
  });
  assert.equal(res.outcome, 'timeout');
});
