import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QueryClient } from '@tanstack/react-query';

import { invalidateTransactionDependents } from '@/lib/invalidate-transactions';
import { balanceKeys, budgetKeys, creditCardKeys, dashboardKeys, fixedExpenseKeys, spendingPaceKeys, txKeys } from '@/lib/query-keys';

test('a transaction write marks every derived figure stale, pace, fixed totals and cards included', () => {
  const qc = new QueryClient();
  const keys = [
    txKeys.categories(),
    balanceKeys.range(),
    dashboardKeys.transactions({ startDate: '2026-05-01', endDate: '2026-05-20' }),
    budgetKeys.current(),
    fixedExpenseKeys.summary(),
    spendingPaceKeys.range(),
    creditCardKeys.list(),
    creditCardKeys.preview('c1', 100),
  ];
  for (const key of keys) qc.setQueryData(key, {});

  invalidateTransactionDependents(qc);

  for (const key of keys) {
    assert.equal(qc.getQueryState(key)?.isInvalidated, true, JSON.stringify(key));
  }
  qc.clear();
});
