import { test } from 'node:test';
import assert from 'node:assert/strict';

import { countsAsSpending, nextCardPayment, paymentOptions } from '@/lib/card-figures';
import { cardCostsInBalance } from '@/lib/dashboard-figures';
import { getCurrentMonthPeriod, getLastMonthPeriod } from '@/lib/period';
import type { Budget, CreditCard, Transaction } from '@/types';

const TODAY = '2026-05-20';
const card = (total: number, dueDate: string, isOverdue = false, overduePrincipal = 0) =>
  ({ status: { statement: { remaining: { total }, dueDate, isOverdue, overduePrincipal } } }) as CreditCard;

test('the next card payment adds every card due and takes the nearest date', () => {
  assert.deepEqual(
    nextCardPayment([card(100.1, '2026-06-20'), card(0, '2026-06-01'), card(200.2, '2026-06-05')], TODAY),
    { total: 300.3, dueDate: '2026-06-05', isOverdue: false, overdueSince: null },
  );
});

test('a payment is dated as overdue only when its own due date has passed', () => {
  const since = (...cards: CreditCard[]) => {
    const next = nextCardPayment(cards, TODAY);
    return [next?.isOverdue, next?.overdueSince];
  };
  assert.deepEqual(since(card(100, '2026-05-05', true), card(5, '2026-06-05')), [true, '2026-05-05']);
  // A minimum of an earlier statement was missed: the date of the current one says nothing about it.
  assert.deepEqual(since(card(100, '2026-06-05', true, 40)), [true, null]);
  assert.deepEqual(since(card(100, '2026-05-05', true, 40)), [true, null]);
  assert.deepEqual(since(card(100, '2026-05-05', true), card(5, '2026-06-05', true, 5)), [true, null]);
  // The minimum was paid in time, so the rest is late for nothing.
  assert.deepEqual(since(card(100, '2026-05-01'), card(5, '2026-05-05', true)), [true, '2026-05-05']);
});

test('no cards, or nothing due, is no payment at all', () => {
  assert.equal(nextCardPayment([], TODAY), null);
  assert.equal(nextCardPayment([card(0, '2026-06-05')], TODAY), null);
});

test('the full amount comes first; what is already covered is not offered to pay again', () => {
  const status = (total: number, remainingMinimum: number, balance: number) =>
    ({ statement: { remaining: { total }, remainingMinimum }, balance: { total: balance } }) as CreditCard['status'];
  assert.deepEqual(paymentOptions(status(53000, 7166.67, 53000)), { full: 53000, minimum: 7166.67, canPay: true });
  assert.deepEqual(paymentOptions(status(40000, 0, 40000)), { full: 40000, minimum: null, canPay: true });
  // Nothing on the statement, but newer purchases can be paid early.
  assert.deepEqual(paymentOptions(status(0, 0, 200)), { full: null, minimum: null, canPay: true });
  assert.deepEqual(paymentOptions(status(0, 0, -20)), { full: null, minimum: null, canPay: false });
});

test('a card payment is not spending', () => {
  const tx = (amount: number, cardRole?: Transaction['cardRole']) => ({ amount, cardRole }) as Transaction;
  const purchase = tx(-100, 'purchase');
  const payment = tx(-100, 'payment');
  assert.equal(countsAsSpending(purchase), true);
  assert.equal(countsAsSpending(payment), false);
  assert.equal(countsAsSpending(tx(50)), false);
});

test('card costs are named only where the budget balance that includes them is shown', () => {
  const now = '2026-05-20';
  const budget = (over: Partial<Budget> = {}) =>
    ({ year: 2026, month: 5, totalBudget: 1500, balance: 880, cardCosts: 120, ...over }) as Budget;
  const month = getCurrentMonthPeriod(now);
  assert.equal(cardCostsInBalance(month, budget(), now), 120);
  assert.equal(cardCostsInBalance(getLastMonthPeriod(now), budget(), now), 0);
  assert.equal(cardCostsInBalance(month, budget({ balance: null, totalBudget: null }), now), 0);
  // An API without cards does not send the field.
  assert.equal(cardCostsInBalance(month, budget({ cardCosts: undefined }), now), 0);
  assert.equal(cardCostsInBalance(month, null, now), 0);
});
