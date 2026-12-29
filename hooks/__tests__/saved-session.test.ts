import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildPeriod, dayIn } from '@/lib/period';
import { parseSavedSession, toReturnPath, type SavedSession } from '@/lib/saved-session';
import { DEFAULT_TRANSACTION_FILTERS } from '@/lib/transaction-filters';
import type { TransactionDraft } from '@/types';

const DEFAULTS = {
  userId: null,
  dashboardPeriodKey: 'thisMonth',
  transactionFilters: DEFAULT_TRANSACTION_FILTERS,
  messages: [],
  returnTo: null,
};

const PROPOSED: TransactionDraft = {
  transactionDate: '2026-05-20',
  merchant: 'Uber',
  amount: 18,
  currency: 'USD',
  category: 'transport',
  transactionType: 'debit',
  source: 'chat',
};

test('a period chosen by name follows the calendar', () => {
  const todayAt = (instant: string) => dayIn('America/Santo_Domingo', instant);
  assert.equal(buildPeriod('thisMonth', todayAt('2026-05-21T03:59:00Z')).endDate, '2026-05-20');
  assert.equal(buildPeriod('thisMonth', todayAt('2026-05-21T04:01:00Z')).endDate, '2026-05-21');

  assert.deepEqual(buildPeriod('thisMonth', '2026-06-01'), { startDate: '2026-06-01', endDate: '2026-06-01' });
  assert.deepEqual(buildPeriod('lastMonth', '2026-06-01'), { startDate: '2026-05-01', endDate: '2026-05-31' });
});

test('a saved session comes back as it was', () => {
  const session: SavedSession = {
    userId: 'u1',
    dashboardPeriodKey: 'lastMonth',
    transactionFilters: {
      period: 'custom',
      from: '2026-04-03',
      to: '2026-04-20',
      type: 'expense',
      categories: ['groceries', 'food'],
      minAmount: 10.5,
      maxAmount: 1000,
      creditCardId: 'c1',
      paidWith: null,
      currency: 'DOP',
      needsReview: true,
      isFixedExpense: true,
      isRecurrent: true,
      sort: '-amount',
      search: 'milk',
    },
    messages: [
      { id: 'u1', from: 'user', text: '$18 Uber', timestamp: new Date('2026-05-20T10:00:00Z') },
      {
        id: 'a1',
        from: 'ai',
        text: 'Shall I save it?',
        timestamp: new Date('2026-05-20T10:00:01Z'),
        proposals: [{ id: 'p1', transaction: PROPOSED, status: 'open' }],
      },
      { id: 'a2', from: 'ai', text: '', timestamp: new Date('2026-05-20T10:01:00Z'), failure: { code: 'network', status: 0 } },
    ],
    returnTo: '/analysis/abc',
  };
  assert.deepEqual(parseSavedSession(JSON.stringify(session)), session);
});

test('missing or malformed saved state falls back to the defaults', () => {
  for (const raw of [null, '', '{', 'null', '[]', '"text"']) {
    assert.deepEqual(parseSavedSession(raw), DEFAULTS);
  }
  const malformed = {
    userId: 7,
    dashboardPeriodKey: 'nextYear',
    transactionFilters: { period: 'tomorrow', from: '2026-02-30', categories: 3, type: 'x', minAmount: '1', sort: 'x', search: {} },
    messages: 'hello',
    returnTo: 'https://example.test',
  };
  assert.deepEqual(parseSavedSession(JSON.stringify(malformed)), DEFAULTS);
});

test('one unusable value does not discard the others', () => {
  const at = '2026-05-20T10:00:00.000Z';
  const { transactionFilters, messages } = parseSavedSession(
    JSON.stringify({
      transactionFilters: { period: 'tomorrow', categories: ['groceries'] },
      messages: [
        { id: '1', from: 'user', text: 'Hi', timestamp: at },
        { id: '2', from: 'ai', text: '', timestamp: at },
        { id: '3', from: 'someone', text: 'x', timestamp: at },
        { id: '4', from: 'user', text: 'x', timestamp: 'never' },
        null,
      ],
    }),
  );
  assert.deepEqual(transactionFilters, { ...DEFAULTS.transactionFilters, categories: ['groceries'] });
  assert.deepEqual(messages.map((message) => message.id), ['1']);
});

test('what a refresh cut short says so instead of pretending to be finished', () => {
  const timestamp = '2026-05-20T10:00:00.000Z';
  const { messages } = parseSavedSession(
    JSON.stringify({
      streamingMessageId: 'a1',
      messages: [
        { id: 'a0', from: 'ai', text: 'Here:', timestamp, proposals: [{ id: 'p1', transaction: PROPOSED, status: 'saving' }] },
        { id: 'a1', from: 'ai', text: 'You spent', timestamp },
      ],
    }),
  );
  assert.equal(messages[0].proposals?.[0].status, 'unsure');
  assert.equal(messages[0].failure, undefined);
  assert.deepEqual(messages[1].failure, { code: 'stopped', status: 0 });
  assert.equal(messages[1].text, 'You spent');
});

test('only pages of the app other than the sign-in address are returned to', () => {
  assert.equal(toReturnPath('/cards?card=1'), '/cards?card=1');
  for (const href of ['/', '/?a=1', '//example.test', '/\\example.test', 'https://example.test', '', null]) {
    assert.equal(toReturnPath(href), null);
  }
});
