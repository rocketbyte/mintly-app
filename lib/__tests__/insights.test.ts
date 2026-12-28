import { test } from 'node:test';
import assert from 'node:assert/strict';

import { chatSuggestions } from '@/lib/chat-suggestions';
import { mainOtherCurrency, periodChanges, spendingChange, type Words } from '@/lib/insight-text';
import type { InsightsSummary } from '@/types';

const words: Words = {
  t: (key, options) => `${key} ${options?.category ?? ''}${options?.percent ?? ''}`.trim(),
  language: 'en',
  categoryLabel: (category) => category,
  money: String,
};

const row = (category: string, spent: number, previous: number, isUnusual = false) => ({
  category,
  spent,
  previous,
  changePct: previous ? ((spent - previous) / previous) * 100 : null,
  isUnusual,
});

const summary = {
  period: { startDate: '2026-05-01', endDate: '2026-05-20' },
  cashFlow: { income: 0, expenses: 300, count: 4 },
  comparison: { startDate: '2026-04-01', endDate: '2026-04-20', expenses: 200, expensesChangePct: 50 },
  categories: [row('food', 200, 100), row('health', 90, 90, true), row('travel', 10, 0)],
  otherCurrencies: [{ currency: 'USD', count: 3 }],
  budget: null,
  cards: { owed: 0 },
  recurring: { items: [] },
} as unknown as InsightsSummary;

test('says how spending changed and what stands out', () => {
  assert.deepEqual(
    periodChanges(summary, words).map(({ text }) => text),
    ['changes.more 50', 'changes.categoryMore food100', 'changes.unusual health'],
  );
});

test('says nothing without a period to compare with', () => {
  assert.equal(spendingChange({ ...summary, comparison: null }, words), null);
  assert.deepEqual(periodChanges({ ...summary, comparison: null }, words), []);
});

test('offers another currency only when most transactions use it', () => {
  assert.equal(mainOtherCurrency(summary), null);
  assert.equal(mainOtherCurrency({ ...summary, otherCurrencies: [{ currency: 'USD', count: 5 }] } as InsightsSummary), 'USD');
});

test('suggests only questions the data can answer', () => {
  assert.deepEqual(chatSuggestions(undefined, words), []);
  assert.deepEqual(chatSuggestions(summary, words), ['chat.ask.spent', 'chat.ask.category food', 'chat.ask.compare']);
});
