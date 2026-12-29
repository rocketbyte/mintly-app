import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { RichText } from '@/components/RichText';
import { CardVisual } from '@/components/cards/CardVisual';
import { Button, ErrorState, ProgressBar } from '@/components/primitives';
import { Segmented } from '@/components/primitives/Choice';
import { TransactionRow } from '@/components/transactions/TransactionRow';
import { ApiError } from '@/lib/api-error';
import '@/lib/i18n/later';
import { ThemeProvider } from '@/lib/theme';
import type { CreditCard, Transaction } from '@/types';

const draw = (element: ReactElement) =>
  renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <ThemeProvider>{element}</ThemeProvider>
    </QueryClientProvider>,
  );
const wordsOf = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const transaction = {
  id: 't1',
  merchant: 'Colmado <b>Rosa</b>',
  amount: -1250.5,
  currency: 'DOP',
  category: 'food',
  transactionDate: '2026-05-20T14:30:00Z',
  isFixedExpense: true,
  isRecurrent: false,
  needsReview: true,
} as Transaction;

test('a transaction is one button that says everything its row shows', () => {
  const html = draw(<TransactionRow transaction={transaction} />);
  assert.match(html, /^<button[^>]*role="button"/);
  for (const text of ['−RD$1,250.50', 'Food &amp; Dining', 'Needs review', 'aria-label="Every month"']) assert.ok(html.includes(text), text);
  assert.ok(!html.includes('<b>'), 'what a merchant is called is text, never HTML');
});

test('a card payment is not shown as an expense category', () => {
  const html = draw(<TransactionRow transaction={{ ...transaction, creditCardId: 'c1', cardRole: 'payment' }} />);
  assert.ok(wordsOf(html).includes('Card payment'));
  assert.ok(!html.includes('Dining'));
});

test('a drawn card is one picture with a name', () => {
  const card = { name: 'Visa Gold', lastFour: '4821', network: 'visa', color: '#F4E9C8' } as CreditCard;
  const html = draw(<CardVisual card={card} />);
  assert.match(html, /role="img"/);
  assert.match(html, /aria-label="Visa Gold[^"]*4821/);
});

test('a bar past its limit is full and still says how far', () => {
  const html = draw(<ProgressBar percent={128} label="Budget" kind="bad" />);
  assert.match(html, /aria-valuenow="100"/);
  assert.match(html, /aria-valuetext="128%"/);
});

test('a control says when it is busy or chosen', () => {
  assert.match(draw(<Button label="Save" busy onPress={() => {}} />), /aria-busy="true"/);
  const options = [
    { value: 'a', label: 'One' },
    { value: 'b', label: 'Two' },
  ];
  const html = draw(<Segmented label="Pick" options={options} value="b" onChange={() => {}} />);
  assert.match(html, /role="radiogroup"/);
  assert.match(html, /aria-checked="true"[^>]*>(?:(?!<button).)*Two/);
});

test('a failure says what happened and offers to try again', () => {
  const html = draw(<ErrorState title="The cards could not be loaded" error={new ApiError('network')} onRetry={() => {}} />);
  assert.match(html, /role="alert"/);
  assert.ok(wordsOf(html).includes('There is no connection. Check your internet and try again. Try again'));
});

test('what the assistant writes is drawn as text', () => {
  const html = draw(<RichText>{'**Total** <script>alert(1)</script>'}</RichText>);
  assert.ok(html.includes('&lt;script&gt;') && !html.includes('<script>'));
});
