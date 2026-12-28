import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  activeChips,
  clearedChip,
  DEFAULT_TRANSACTION_FILTERS,
  parseTransactionFilters,
  toTransactionQuery,
  type TransactionFilters,
} from '@/lib/transaction-filters';

const TODAY = '2026-05-20';
const filters: TransactionFilters = {
  ...DEFAULT_TRANSACTION_FILTERS,
  period: 'lastMonth',
  type: 'expense',
  categories: ['food', 'transport'],
  minAmount: 1000,
};

const defined = (query: object) => Object.fromEntries(Object.entries(query).filter(([, value]) => value !== undefined));

test('sends every filter to the server', () => {
  assert.deepEqual(defined(toTransactionQuery(filters, TODAY)), {
    startDate: '2026-04-01',
    endDate: '2026-04-30',
    type: 'expense',
    category: ['food', 'transport'],
    minAmount: 1000,
    sort: '-date',
  });
});

test('each kind of filter is one chip, and removing it leaves the others', () => {
  assert.deepEqual(activeChips(filters), ['period', 'type', 'categories', 'amount']);
  const without = { ...filters, ...clearedChip('categories') };
  assert.deepEqual(activeChips(without), ['period', 'type', 'amount']);
  assert.deepEqual(defined(toTransactionQuery({ ...without, ...clearedChip('period') }, TODAY)), {
    type: 'expense',
    minAmount: 1000,
    sort: '-date',
  });
});

test('saved filters survive a refresh; anything malformed becomes its default', () => {
  assert.deepEqual(parseTransactionFilters(JSON.parse(JSON.stringify(filters))), filters);
  assert.deepEqual(parseTransactionFilters(null), DEFAULT_TRANSACTION_FILTERS);
  assert.deepEqual(
    parseTransactionFilters({ period: 'someday', type: 1, categories: 'food', minAmount: -5, from: '2026-02-30', sort: 'x' }),
    DEFAULT_TRANSACTION_FILTERS,
  );
});
