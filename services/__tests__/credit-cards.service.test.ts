import { test, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { apiClient } from '@/lib/api-client';
import {
  createCreditCard,
  deleteCreditCard,
  getCreditCards,
  previewCardPayment,
  updateCreditCard,
} from '@/services/credit-cards.service';
import type { CreditCardDraft } from '@/types';

afterEach(() => mock.restoreAll());

test('each call uses the contract’s path and unwraps its envelope', async () => {
  const calls: unknown[][] = [];
  const reply = (method: string, body: unknown) => async (...args: unknown[]) => {
    calls.push([method, ...args]);
    return body;
  };
  const draft = { name: 'Everyday' } as CreditCardDraft;
  mock.method(apiClient, 'post', reply('POST', { creditCard: { id: 'c1' } }) as typeof apiClient.post);
  mock.method(apiClient, 'patch', reply('PATCH', { creditCard: { id: 'c1' } }) as typeof apiClient.patch);
  mock.method(apiClient, 'del', reply('DELETE', { message: 'ok' }) as typeof apiClient.del);
  mock.method(apiClient, 'get', (async (path: string) => {
    calls.push(['GET', path]);
    return path === '/credit-cards' ? { creditCards: [{ id: 'c1' }] } : { preview: { amount: 12.5 } };
  }) as typeof apiClient.get);

  assert.deepEqual(await getCreditCards(), [{ id: 'c1' }]);
  assert.deepEqual(await createCreditCard(draft), { id: 'c1' });
  assert.deepEqual(await updateCreditCard('c1', { name: 'Travel' }), { id: 'c1' });
  await deleteCreditCard('c1');
  assert.deepEqual(await previewCardPayment('c1', 12.5), { amount: 12.5 });
  assert.deepEqual(calls, [
    ['GET', '/credit-cards'],
    ['POST', '/credit-cards', draft],
    ['PATCH', '/credit-cards/c1', { name: 'Travel' }],
    ['DELETE', '/credit-cards/c1'],
    ['GET', '/credit-cards/c1/payment-preview?amount=12.5'],
  ]);
});
