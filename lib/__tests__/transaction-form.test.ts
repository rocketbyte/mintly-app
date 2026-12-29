import { test } from 'node:test';
import assert from 'node:assert/strict';

import { draftOf, emptyForm, formOf, formOfDraft, problemsOf, updateOf } from '@/lib/transaction-form';
import type { Transaction } from '@/types';

const now = new Date('2026-05-21T01:30:00Z');
const clock = { today: '2026-05-20', timezone: 'America/Santo_Domingo', now: () => now };
const form = { ...emptyForm('DOP', clock.today), amount: 250, merchant: ' Colmado ' };

test('asks for what is missing', () => {
  assert.deepEqual(problemsOf(emptyForm('DOP', clock.today)), { amount: 'amount', merchant: 'merchant' });
  assert.deepEqual(problemsOf({ ...form, kind: 'card_payment', currency: 'RD' }), { card: 'card', currency: 'currency' });
  assert.deepEqual(problemsOf(form), {});
});

test('money in is a credit; money out and card payments are debits', () => {
  assert.equal(draftOf({ ...form, kind: 'income' }, clock, 'manual').transactionType, 'credit');
  const payment = draftOf({ ...form, kind: 'card_payment', cardId: 'c1' }, clock, 'manual');
  assert.deepEqual([payment.transactionType, payment.cardRole, payment.creditCardId], ['debit', 'payment', 'c1']);
  assert.equal(draftOf(form, clock, 'manual').merchant, 'Colmado');
});

test('today keeps its time; another day is sent as a day of the wallet', () => {
  assert.equal(draftOf(form, clock, 'manual').transactionDate, now.toISOString());
  assert.equal(draftOf({ ...form, day: '2026-05-18' }, clock, 'manual').transactionDate, '2026-05-18');
});

const saved = {
  id: 't1',
  amount: -99.5,
  merchant: 'Uber',
  category: 'transport',
  transactionDate: '2026-05-20T02:00:00Z',
  isFixedExpense: false,
  isRecurrent: true,
} as Transaction;

test('an edit sends only what changed', () => {
  const before = formOf(saved, 'DOP', clock.timezone);
  assert.equal(before.day, '2026-05-19');
  assert.deepEqual(updateOf(before, before, clock), {});
  assert.deepEqual(updateOf(before, { ...before, category: 'travel' }, clock), { category: 'travel' });
  assert.deepEqual(updateOf(before, { ...before, kind: 'income' }, clock), { transactionType: 'credit' });
  assert.deepEqual(updateOf(before, { ...before, cardId: 'c1' }, clock), { creditCardId: 'c1', cardRole: 'purchase' });
});

test('a proposal of the assistant opens in the form as it would be saved', () => {
  const draft = draftOf({ ...form, day: '2026-05-18', category: 'food', cardId: 'c1' }, clock, 'chat');
  assert.deepEqual(draftOf(formOfDraft(draft, clock), clock, 'chat'), draft);
});
