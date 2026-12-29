import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  cleared,
  DEFAULT_TRANSACTION_FILTERS,
  isChanged,
  isInUse,
  MAIN_FILTERS,
  OTHER_FILTERS,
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

test('each filter goes back to its start by itself, and leaves the others', () => {
  const inUse = (value: TransactionFilters) => [...MAIN_FILTERS, ...OTHER_FILTERS].filter((name) => isInUse(value, name));
  assert.deepEqual(inUse(filters), ['period', 'categories', 'type', 'amount']);
  const without = { ...filters, ...cleared('categories') };
  assert.deepEqual(inUse(without), ['period', 'type', 'amount']);
  assert.deepEqual(defined(toTransactionQuery({ ...without, ...cleared('period') }, TODAY)), {
    startDate: '2026-05-01',
    endDate: '2026-05-20',
    type: 'expense',
    minAmount: 1000,
    sort: '-date',
  });
});

test('there is something to clear while a filter or the order differs from the start', () => {
  assert.equal(isChanged(DEFAULT_TRANSACTION_FILTERS), false);
  assert.equal(isChanged(filters), true);
  assert.equal(isChanged({ ...DEFAULT_TRANSACTION_FILTERS, sort: '-amount' }), true);
  assert.equal(isChanged({ ...DEFAULT_TRANSACTION_FILTERS, search: 'uber' }), false);
});

test('saved filters survive a refresh; anything malformed becomes its default', () => {
  assert.deepEqual(parseTransactionFilters(JSON.parse(JSON.stringify(filters))), filters);
  assert.deepEqual(parseTransactionFilters(null), DEFAULT_TRANSACTION_FILTERS);
  assert.deepEqual(
    parseTransactionFilters({ period: 'someday', type: 1, categories: 'food', minAmount: -5, from: '2026-02-30', sort: 'x' }),
    DEFAULT_TRANSACTION_FILTERS,
  );
});
