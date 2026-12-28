import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildPeriod } from '@/lib/period';
import { parseSavedSession, toReturnPath, type SavedSession } from '@/lib/saved-session';

const DEFAULTS = {
  userId: null,
  dashboardPeriodKey: 'thisMonth',
  transactionFilters: { date: 'mtd', category: 'all', type: 'all', search: '' },
  messages: [],
  returnTo: null,
};

test('a period chosen by name follows the calendar', () => {
  const beforeMidnight = new Date(2026, 4, 20, 23, 59);
  const afterMidnight = new Date(2026, 4, 21, 0, 1);
  assert.equal(buildPeriod('thisMonth', beforeMidnight).endDate, '2026-05-20');
  assert.equal(buildPeriod('thisMonth', afterMidnight).endDate, '2026-05-21');

  assert.deepEqual(buildPeriod('thisMonth', new Date(2026, 5, 1)), { startDate: '2026-06-01', endDate: '2026-06-01' });
  assert.deepEqual(buildPeriod('lastMonth', new Date(2026, 5, 1)), { startDate: '2026-05-01', endDate: '2026-05-31' });
});

test('a saved session comes back as it was', () => {
  const session: SavedSession = {
    userId: 'u1',
    dashboardPeriodKey: 'lastMonth',
    transactionFilters: { date: 'lastMonth', category: 'groceries', type: 'fixed', search: 'milk' },
    messages: [
      { id: 'u1', from: 'user', text: '$18 Uber', timestamp: new Date('2026-05-20T10:00:00Z') },
      {
        id: 'a1',
        from: 'ai',
        text: 'Logged.',
        timestamp: new Date('2026-05-20T10:00:01Z'),
        receipt: { merchant: 'Uber', amount: -18, category: 'transport' },
      },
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
    transactionFilters: { date: 'tomorrow', category: 3, type: null, search: {} },
    messages: 'hello',
    returnTo: 'https://example.test',
  };
  assert.deepEqual(parseSavedSession(JSON.stringify(malformed)), DEFAULTS);
});

test('one unusable value does not discard the others', () => {
  const at = '2026-05-20T10:00:00.000Z';
  const { transactionFilters, messages } = parseSavedSession(
    JSON.stringify({
      transactionFilters: { date: 'tomorrow', category: 'groceries' },
      messages: [
        { id: '1', from: 'user', text: 'Hi', timestamp: at },
        { id: '2', from: 'ai', text: '', timestamp: at }, // cut off by the refresh
        { id: '3', from: 'someone', text: 'x', timestamp: at },
        { id: '4', from: 'user', text: 'x', timestamp: 'never' },
        null,
      ],
    }),
  );
  assert.deepEqual(transactionFilters, { ...DEFAULTS.transactionFilters, category: 'groceries' });
  assert.deepEqual(messages.map((message) => message.id), ['1']);
});

test('only pages of the app other than the sign-in address are returned to', () => {
  assert.equal(toReturnPath('/cards?card=1'), '/cards?card=1');
  for (const href of ['/', '/?a=1', '//example.test', '/\\example.test', 'https://example.test', '', null]) {
    assert.equal(toReturnPath(href), null);
  }
});
