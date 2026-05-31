/**
 * Tests for the monthly-note api-client service methods.
 *
 * Run with (from the mintly-app dir):
 *   npx tsx --test services/__tests__/analysis.service.test.ts
 *
 * The shared `apiClient` singleton's HTTP methods are mocked, so these run with
 * no network: they pin the envelope unwrapping, 204→null behaviour, 400
 * propagation, and the exact request paths/bodies the backend contract expects.
 */
import { test, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { apiClient } from '@/lib/api-client';
import {
  getLatestMonthlyAnalysis,
  getMonthlyAnalysis,
  runMonthlyAnalysisNow,
} from '@/services/analysis.service';

afterEach(() => mock.restoreAll());

test('getLatestMonthlyAnalysis returns null when the client gets a 204 (null)', async () => {
  mock.method(apiClient, 'getNullable', async () => null);
  assert.equal(await getLatestMonthlyAnalysis(), null);
});

test('getLatestMonthlyAnalysis unwraps the { analysis } envelope', async () => {
  const analysis = { id: 'm1', note: 'May is on track.' } as any;
  mock.method(apiClient, 'getNullable', async () => ({ analysis }));
  assert.deepEqual(await getLatestMonthlyAnalysis(), analysis);
});

test('getMonthlyAnalysis returns null on 204', async () => {
  mock.method(apiClient, 'getNullable', async () => null);
  assert.equal(await getMonthlyAnalysis({ year: 2026, month: 5 }), null);
});

test('getMonthlyAnalysis builds the year/month query', async () => {
  let calledWith = '';
  mock.method(apiClient, 'getNullable', async (path: string) => {
    calledWith = path;
    return null;
  });
  await getMonthlyAnalysis({ year: 2026, month: 5 });
  assert.equal(calledWith, '/analyses/monthly?year=2026&month=5');
});

test('getMonthlyAnalysis propagates a 400 error from the client', async () => {
  const err = Object.assign(new Error('HTTP 400'), { status: 400 });
  mock.method(apiClient, 'getNullable', async () => {
    throw err;
  });
  await assert.rejects(
    () => getMonthlyAnalysis({ year: 2026, month: 13 }),
    (e: any) => e.status === 400
  );
});

test('runMonthlyAnalysisNow posts to the run endpoint with the body', async () => {
  let path = '';
  let body: any;
  mock.method(apiClient, 'post', async (p: string, b: any) => {
    path = p;
    body = b;
    return { workflowId: 'w', runId: 'r' };
  });
  const res = await runMonthlyAnalysisNow({ year: 2026, month: 5 });
  assert.equal(path, '/analyses/monthly/run');
  assert.deepEqual(body, { year: 2026, month: 5 });
  assert.deepEqual(res, { workflowId: 'w', runId: 'r' });
});
