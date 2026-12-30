import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ApiError, errorMessage, isNotOffered } from '@/lib/api-error';
import { nextToPay, payChargeBy } from '@/lib/card-figures';
import type { ProjectedCard } from '@/types';

const TODAY = '2026-12-30';
const card = (toPayNow: Partial<ProjectedCard['toPayNow']>, bill: Partial<ProjectedCard['bill']>) =>
  ({
    toPayNow: { amount: 4000, dueDate: '2026-12-30', isOverdue: false, ...toPayNow },
    bill: { closingDate: '2026-12-31', dueDate: '2027-01-30', isClosed: false, ...bill },
  }) as ProjectedCard;

test('a closed bill is paid by its own date', () => {
  const closed = card({ amount: 18420, dueDate: '2027-01-12' }, { closingDate: '2026-12-20', dueDate: '2027-01-12', isClosed: true });
  assert.equal(nextToPay(closed), '2027-01-12');
  assert.equal(payChargeBy(closed, '2027-01-20', TODAY), '2027-01-12');
});

test('each of two charges is avoided by paying its own bill', () => {
  const open = card({}, {});
  assert.equal(nextToPay(open), '2026-12-30');
  assert.equal(payChargeBy(open, '2026-12-31', TODAY), '2026-12-30');
  assert.equal(payChargeBy(open, '2027-01-31', TODAY), '2027-01-30');
});

test('a card with its statement paid asks for the bill still to close', () => {
  assert.equal(nextToPay(card({ amount: 0, dueDate: '2026-12-20' }, { dueDate: '2027-01-20' })), '2027-01-20');
});

test('what is overdue has no date left to avoid it', () => {
  assert.equal(payChargeBy(card({ dueDate: '2026-12-20', isOverdue: true }, {}), '2026-12-31', TODAY), null);
});

test('an address that the server does not have is not a failure', () => {
  assert.equal(isNotOffered(new ApiError('NotFound', 404)), true);
  assert.equal(isNotOffered(new ApiError('WALLET_NOT_FOUND', 404)), false);
  assert.equal(isNotOffered(new ApiError('InternalServerError', 500)), false);
  assert.equal(isNotOffered(new ApiError('network')), false);
  assert.equal(errorMessage(new ApiError('NotFound', 404), (key) => key), 'errors.notFound');
});
