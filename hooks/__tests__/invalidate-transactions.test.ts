import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QueryClient } from '@tanstack/react-query';

import { invalidateTransactionDependents } from '@/lib/invalidate-transactions';
import { budgetKeys, creditCardKeys, insightsKeys, spendingPaceKeys, txKeys } from '@/lib/query-keys';

const MAY = { startDate: '2026-05-01', endDate: '2026-05-20' };

test('a transaction write marks every derived figure stale, pace, insights and cards included', () => {
  const qc = new QueryClient();
  const keys = [
    txKeys.list({ category: ['food'] }),
    txKeys.detail('t1'),
    insightsKeys.period(MAY),
    insightsKeys.month('2026-05'),
    budgetKeys.current(),
    spendingPaceKeys.range(MAY),
    creditCardKeys.list(),
    creditCardKeys.projection(),
    creditCardKeys.preview('c1', 100),
  ];
  for (const key of keys) qc.setQueryData(key, {});

  invalidateTransactionDependents(qc);

  for (const key of keys) {
    assert.equal(qc.getQueryState(key)?.isInvalidated, true, JSON.stringify(key));
  }
  qc.clear();
});
