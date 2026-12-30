import { test } from 'node:test';
import assert from 'node:assert/strict';

import { writeAmounts } from '@/lib/amount-text';

test('an amount in a text is written as everywhere else', () => {
  assert.equal(writeAmounts('You spent RD$2503.00 today', 'en'), 'You spent RD$2,503.00 today');
  assert.equal(writeAmounts('RD$2503 and RD$1,250.5', 'en'), 'RD$2,503.00 and RD$1,250.50');
  assert.equal(writeAmounts('**RD$12400.00**, more.', 'en'), '**RD$12,400.00**, more.');
});

test('an amount that is right stays as it is, with its text', () => {
  const text = 'You spent RD$2,503.00 in 3 purchases on 2026-12-27, 12% more.';
  assert.equal(writeAmounts(text, 'en'), text);
});

test('the end of an answer that is still being written waits', () => {
  assert.equal(writeAmounts('You spent RD$25', 'en', true), 'You spent RD$25');
  assert.equal(writeAmounts('You spent RD$2503.00 on', 'en', true), 'You spent RD$2,503.00 on');
});
