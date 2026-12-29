import { test } from 'node:test';
import assert from 'node:assert/strict';

import { amountToText, formatMoney, parseAmount } from '@/lib/money';

test('writes the sign first, then the currency, then two decimals', () => {
  assert.equal(formatMoney(-1250.5, 'DOP', 'en'), '−RD$1,250.50');
  assert.equal(formatMoney(1250.5, 'DOP', 'en'), 'RD$1,250.50');
  assert.equal(formatMoney(1250.5, 'DOP', 'en', { sign: true }), '+RD$1,250.50');
  assert.equal(formatMoney(1234567890.12, 'DOP', 'es'), 'RD$1,234,567,890.12');
});

test('zero never has a sign, even after rounding', () => {
  assert.equal(formatMoney(-0.004, 'USD', 'en', { sign: true }), '$0.00');
  assert.equal(formatMoney(0, 'USD', 'en', { sign: true }), '$0.00');
});

test('dollars and pesos cannot be mistaken for each other', () => {
  assert.equal(formatMoney(10, 'USD', 'es'), 'US$10.00');
  assert.equal(formatMoney(10, 'JPY', 'en'), 'JPY\u00A010.00');
});

test('reads an amount however it is typed', () => {
  const cases: [string, number | null][] = [
    ['1250', 1250],
    ['1250.5', 1250.5],
    ['1250,50', 1250.5],
    ['1,250.50', 1250.5],
    ['1.250,50', 1250.5],
    ['1,250', 1250],
    ['1.234.567', 1234567],
    ['1 250.50', 1250.5],
    ['.5', 0.5],
    ['0.500', null],
    ['12,34.5', null],
    ['1.2.3', null],
    ['1250.505', null],
    ['-5', null],
    ['12abc', null],
    ['', null],
  ];
  for (const [typed, amount] of cases) assert.equal(parseAmount(typed), amount, typed);
});

test('an amount put into a field reads back as the same amount', () => {
  for (const language of ['en', 'es'] as const) {
    for (const amount of [0.5, 12, 1250, 1250.5, 1234567.89]) {
      assert.equal(parseAmount(amountToText(amount, language)), amount);
    }
  }
});
