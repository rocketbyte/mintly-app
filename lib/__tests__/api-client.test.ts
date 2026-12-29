import { afterEach, mock, test } from 'node:test';
import assert from 'node:assert/strict';

import { apiClient } from '@/lib/api-client';
import { ApiError, errorMessage, isTemporary } from '@/lib/api-error';

type Reply = () => Response | Promise<Response>;
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

function answerWith(...replies: Reply[]) {
  const sent: { url: string; init: RequestInit }[] = [];
  mock.method(globalThis, 'fetch', (url: string, init: RequestInit) => {
    sent.push({ url, init });
    return Promise.resolve(replies[Math.min(sent.length, replies.length) - 1]());
  });
  return sent;
}

/** Never answers, and stops when it is told to, as the real `fetch`. */
const hang = () =>
  mock.method(globalThis, 'fetch', (_url: string, { signal }: RequestInit) =>
    new Promise((_resolve, reject) => {
      const stop = () => reject(new DOMException('Aborted', 'AbortError'));
      if (signal!.aborted) stop();
      signal!.addEventListener('abort', stop);
    }),
  );

const failure = (promise: Promise<unknown>): Promise<ApiError> =>
  promise.then(
    () => assert.fail('it should have failed'),
    (error) => error,
  );

afterEach(() => {
  mock.restoreAll();
  mock.timers.reset();
  apiClient.setTokenProvider(null);
});

test('a refused token is renewed once and the request sent again', async () => {
  const sent = answerWith(() => json(401, {}), () => json(200, { id: 'x' }));
  apiClient.setTokenProvider(async (isNew) => (isNew ? 'new' : 'old'));
  assert.deepEqual(await apiClient.post('/transactions', {}), { id: 'x' });
  assert.deepEqual(sent.map(({ init }) => (init.headers as Record<string, string>).Authorization), ['Bearer old', 'Bearer new']);
});

test('a second refusal is an error, not another try', async () => {
  const sent = answerWith(() => json(401, {}));
  apiClient.setTokenProvider(async () => 'token');
  assert.equal((await failure(apiClient.get('/me'))).status, 401);
  assert.equal(sent.length, 2);
});

test('an empty answer is not an error', async () => {
  answerWith(() => new Response(null, { status: 204 }));
  assert.equal(await apiClient.getNullable('/analyses/latest'), null);
  assert.equal(await apiClient.del('/transactions/1'), null);
  answerWith(() => new Response('', { status: 200 }));
  assert.deepEqual(await apiClient.del('/transactions/1'), {});
});

test('a request without an answer ends after 20 seconds', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  hang();
  const result = failure(apiClient.get('/slow'));
  await new Promise(setImmediate);
  mock.timers.tick(20_000);
  const error = await result;
  assert.equal(error.code, 'timeout');
  assert.ok(isTemporary(error));
});

test('a cancelled request says so, and not that the connection failed', async () => {
  hang();
  const controller = new AbortController();
  const result = failure(apiClient.get('/slow', { signal: controller.signal }));
  controller.abort();
  assert.equal((await result).name, 'AbortError');
});

test('keeps what the server says about each field, and has words for every refusal', async () => {
  const t = (key: string) => key;
  answerWith(() => json(400, { error: 'ValidationError', message: 'Invalid', details: [{ field: 'amount', message: 'Too big' }] }));
  const refused = await failure(apiClient.post('/transactions', {}));
  assert.deepEqual(refused.fields, [{ field: 'amount', message: 'Too big' }]);
  assert.equal(errorMessage(refused, t), 'errors.invalid');
  assert.ok(!isTemporary(refused));

  answerWith(() => new Response('<html>Bad gateway</html>', { status: 502 }));
  assert.equal(errorMessage(await failure(apiClient.get('/me')), t), 'errors.server');
  mock.method(globalThis, 'fetch', () => Promise.reject(new TypeError('Failed to fetch')));
  assert.equal(errorMessage(await failure(apiClient.get('/me')), t), 'errors.network');
});
