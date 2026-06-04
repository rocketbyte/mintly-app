/**
 * Tests for the daily analysis run + poll helpers.
 *
 * Run with (from the mintly-app dir):
 *   npx tsx --test services/__tests__/analysis-run.test.ts
 *
 * `apiClient.post`/`get` are mocked, and `sleep` is injected so polling resolves
 * instantly. These pin: the request body of a run, the poll-to-ready/failed
 * paths (including the `prevGeneratedAt` freshness guard), the 403→forbidden
 * mapping, and the timeout fallback.
 */
import { test, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { apiClient } from '@/lib/api-client';
import { runAnalysisNow, runAndPollAnalysis } from '@/services/analysis.service';
import type { AnalysisPage, TransactionAnalysis } from '@/types/analysis.types';

afterEach(() => mock.restoreAll());

const noSleep = () => Promise.resolve();

function row(over: Partial<TransactionAnalysis> = {}): TransactionAnalysis {
  return {
    id: 'a1',
    userId: 'u1',
    analysisDate: '2026-06-03',
    currency: 'USD',
    inputs: { transactionCount: 0, totals: { income: 0, expenses: 0, net: 0 }, balance: 0, budgetSnapshot: null },
    summary: 's',
    fullSummary: 'fs',
    suggestions: [],
    modelMeta: { model: 'm', promptVersion: 1, tokensIn: 0, tokensOut: 0 },
    status: 'ready',
    generatedAt: '2026-06-04T05:00:00.000Z',
    ...over,
  };
}

const page = (analyses: TransactionAnalysis[]): AnalysisPage => ({
  analyses,
  pagination: { total: analyses.length, limit: 1, offset: 0 },
});

test('runAnalysisNow posts the analysisDate body', async () => {
  let path = '';
  let body: unknown;
  mock.method(apiClient, 'post', async (p: string, b: unknown) => {
    path = p; body = b; return { workflowId: 'w', runId: 'r' };
  });
  await runAnalysisNow({ analysisDate: '2026-06-03' });
  assert.equal(path, '/analyses/run');
  assert.deepEqual(body, { analysisDate: '2026-06-03' });
});

test('runAndPollAnalysis omits the body when no date is given', async () => {
  let body: unknown;
  mock.method(apiClient, 'post', async (_p: string, b: unknown) => { body = b; return {}; });
  mock.method(apiClient, 'get', async () => page([row()]));
  await runAndPollAnalysis({ sleep: noSleep });
  assert.deepEqual(body, {});
});

test('resolves ready when a fresh ready row appears', async () => {
  mock.method(apiClient, 'post', async () => ({}));
  mock.method(apiClient, 'get', async () => page([row({ status: 'ready', generatedAt: '2026-06-04T06:00:00.000Z' })]));
  const res = await runAndPollAnalysis({
    analysisDate: '2026-06-03',
    prevGeneratedAt: '2026-06-04T05:00:00.000Z',
    sleep: noSleep,
  });
  assert.equal(res.outcome, 'ready');
});

test('ignores the stale pre-regeneration row, then accepts the fresh one', async () => {
  let calls = 0;
  mock.method(apiClient, 'post', async () => ({}));
  mock.method(apiClient, 'get', async () => {
    calls += 1;
    // First poll still returns the OLD row (same generatedAt as prev) → skipped.
    if (calls === 1) return page([row({ generatedAt: '2026-06-04T05:00:00.000Z' })]);
    return page([row({ status: 'ready', generatedAt: '2026-06-04T06:00:00.000Z' })]);
  });
  const res = await runAndPollAnalysis({
    analysisDate: '2026-06-03',
    prevGeneratedAt: '2026-06-04T05:00:00.000Z',
    sleep: noSleep,
  });
  assert.equal(res.outcome, 'ready');
  assert.ok(calls >= 2);
});

test('resolves failed with the failureReason', async () => {
  mock.method(apiClient, 'post', async () => ({}));
  mock.method(apiClient, 'get', async () =>
    page([row({ status: 'failed', failureReason: 'model timeout', generatedAt: '2026-06-04T06:00:00.000Z' })])
  );
  const res = await runAndPollAnalysis({ prevGeneratedAt: '2026-06-04T05:00:00.000Z', sleep: noSleep });
  assert.equal(res.outcome, 'failed');
  if (res.outcome === 'failed') assert.equal(res.failureReason, 'model timeout');
});

test('maps a 403 on trigger to forbidden', async () => {
  mock.method(apiClient, 'post', async () => { throw Object.assign(new Error('HTTP 403'), { status: 403 }); });
  const res = await runAndPollAnalysis({ sleep: noSleep });
  assert.equal(res.outcome, 'forbidden');
});

test('times out when no fresh row ever arrives', async () => {
  mock.method(apiClient, 'post', async () => ({}));
  // Always returns the stale row → never satisfies the freshness guard.
  mock.method(apiClient, 'get', async () => page([row({ generatedAt: '2026-06-04T05:00:00.000Z' })]));
  const res = await runAndPollAnalysis({
    prevGeneratedAt: '2026-06-04T05:00:00.000Z',
    timeoutMs: 20,
    intervalMs: 1,
    sleep: noSleep,
  });
  assert.equal(res.outcome, 'timeout');
});
