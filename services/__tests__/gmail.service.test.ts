import { test, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { isGmailBroken } from '@/hooks/use-gmail-status';
import { apiClient } from '@/lib/api-client';
import { ApiError } from '@/lib/api-error';
import { getMyGmailStatus } from '@/services/gmail.service';
import type { GmailAccountStatus } from '@/types';

afterEach(() => mock.restoreAll());

test('nobody linked is no account, however the server says it', async () => {
  const get = mock.method(apiClient, 'get', (async () => ({ linked: false })) as typeof apiClient.get);
  assert.equal(await getMyGmailStatus(), null);
  get.mock.mockImplementation(async () => {
    throw new ApiError('NotFound', 404);
  });
  assert.equal(await getMyGmailStatus(), null);
  const account = { linked: true, email: 'bank-mail@example.test', isActive: true };
  get.mock.mockImplementation((async () => account) as typeof apiClient.get);
  assert.deepEqual(await getMyGmailStatus(), account);
});

test('a link is broken when it stopped with an error, not when the user ended it', () => {
  const account = { isActive: false } as GmailAccountStatus;
  assert.equal(isGmailBroken(null), false);
  assert.equal(isGmailBroken(account), false);
  assert.equal(isGmailBroken({ ...account, lastError: 'The last sync failed' }), true);
  assert.equal(isGmailBroken({ ...account, isActive: true, lastError: 'The last sync failed' }), false);
});
