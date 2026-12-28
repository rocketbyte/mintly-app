import { afterEach, beforeEach, mock, test } from 'node:test';
import assert from 'node:assert/strict';

import { apiClient, type SseHandlers } from '@/lib/api-client';
import { ApiError } from '@/lib/api-error';
import { useAppStore } from '@/store';

const chat = () => useAppStore.getState();
const answer = () => chat().messages.at(-1)!;

const transaction = {
  merchant: 'Colmado',
  amount: 500,
  currency: 'DOP',
  category: 'food',
  transactionType: 'debit',
  transactionDate: '2026-05-20',
  source: 'chat',
};

let stream: SseHandlers;
let questions: string[];
let saved: unknown[];
let save: () => Promise<unknown>;

beforeEach(() => {
  questions = [];
  saved = [];
  save = async () => ({ id: 't1' });
  mock.method(apiClient, 'streamPost', (_path: string, body: { message: string }, handlers: SseHandlers) => {
    questions.push(body.message);
    stream = handlers;
    return { abort() {} };
  });
  mock.method(apiClient, 'post', (path: string, body: unknown) => {
    saved.push([path, body]);
    return save();
  });
});

afterEach(() => {
  chat().clearChat();
  mock.restoreAll();
});

test('no message creates a transaction by itself', () => {
  for (const text of ['Gasté 500 en el colmado', 'I spent $45 at Walmart', 'paid 1,200 for gas', 'compré comida por 300 pesos']) {
    chat().sendMessage(text);
    stream.onEvent({ type: 'delta', text: 'Done, saved.' });
    stream.onEvent({ type: 'proposal', transaction });
    stream.onEvent({ type: 'done' });
  }
  assert.equal(questions.length, 4);
  assert.deepEqual(saved, []);
  assert.equal(answer().proposals?.[0].status, 'open');
});

function propose() {
  chat().sendMessage('I spent 500');
  stream.onEvent({ type: 'proposal', transaction });
  stream.onEvent({ type: 'done' });
  return [answer().id, answer().proposals![0].id] as const;
}

test('saving twice creates one transaction', async () => {
  const ids = propose();
  await Promise.all([chat().saveProposal(...ids), chat().saveProposal(...ids)]);
  await chat().saveProposal(...ids);
  assert.equal(saved.length, 1);
  assert.equal(answer().proposals![0].status, 'saved');
});

test('a refusal can be tried again; without an answer nobody knows if it was saved', async () => {
  const ids = propose();
  save = () => Promise.reject(new ApiError('ValidationError', 400));
  await chat().saveProposal(...ids);
  assert.equal(answer().proposals![0].status, 'refused');
  save = () => Promise.reject(new ApiError('timeout'));
  await chat().saveProposal(...ids);
  assert.equal(answer().proposals![0].status, 'unsure');
});

test('an answer that stops halfway is kept, marked, and can be asked again', () => {
  chat().sendMessage('How much did I spend?');
  stream.onEvent({ type: 'delta', text: 'You spent' });
  stream.onComplete();
  assert.equal(answer().text, 'You spent');
  assert.ok(answer().failure);
  assert.equal(chat().streamingMessageId, null);

  chat().retryMessage(answer().id);
  assert.deepEqual(questions, ['How much did I spend?', 'How much did I spend?']);
  assert.equal(chat().messages.length, 2);
});

test('a daily limit says when it ends', () => {
  chat().sendMessage('Hello');
  stream.onError(new ApiError('AI_DAILY_LIMIT', 429, { resetsAt: '2026-05-21T04:00:00Z' }));
  assert.deepEqual(answer().failure, { code: 'AI_DAILY_LIMIT', status: 429, resetsAt: '2026-05-21T04:00:00Z' });
});
