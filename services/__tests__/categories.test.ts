/**
 * Unit tests for the canonical category resolver. Placed under services/__tests__
 * so it runs with the repo's `tsx --test services/__tests__/*.test.ts` script.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { resolveCategoryKey } from '@/constants/categories';

test('canonical keys resolve to themselves', () => {
  assert.equal(resolveCategoryKey('food'), 'food');
  assert.equal(resolveCategoryKey('bills'), 'bills');
  assert.equal(resolveCategoryKey('subscriptions'), 'subscriptions');
});

test('capitalized backend labels resolve case-insensitively', () => {
  assert.equal(resolveCategoryKey('Food'), 'food');
  assert.equal(resolveCategoryKey('Transport'), 'transport');
  assert.equal(resolveCategoryKey('Healthcare'), 'health');
  assert.equal(resolveCategoryKey('Subscription'), 'subscriptions');
  assert.equal(resolveCategoryKey('Transfer'), 'transfer');
});

test('legacy client keys map to the renamed canonical keys', () => {
  assert.equal(resolveCategoryKey('services'), 'bills');
  assert.equal(resolveCategoryKey('home'), 'housing');
});

test('unknown / empty values fall back to other', () => {
  assert.equal(resolveCategoryKey('Zzz'), 'other');
  assert.equal(resolveCategoryKey(''), 'other');
  assert.equal(resolveCategoryKey(undefined), 'other');
  assert.equal(resolveCategoryKey(null), 'other');
});
