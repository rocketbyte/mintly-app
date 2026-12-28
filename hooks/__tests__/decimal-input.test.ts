import { test } from 'node:test';
import assert from 'node:assert/strict';

import { sanitizeDecimal } from '@/lib/decimal-input';

test('a comma is a thousands mark where decimals use a point', () => {
  assert.equal(sanitizeDecimal('1,250.505', '.'), '1250.50');
  assert.equal(sanitizeDecimal('$12.5.0', '.'), '12.50');
});

test('a comma is the decimal mark where the device writes it so', () => {
  assert.equal(sanitizeDecimal('59,9', ','), '59.9');
  assert.equal(sanitizeDecimal('12,', ','), '12.');
  assert.equal(sanitizeDecimal('1.234,56', ','), '1234.56');
  // The field already holds the cleaned text while typing goes on.
  assert.equal(sanitizeDecimal('12.50', ','), '12.50');
  assert.equal(sanitizeDecimal('12.5,', ','), '12.5');
});

test('an exchange rate keeps the decimals an amount does not have', () => {
  assert.equal(sanitizeDecimal('0.0171', '.', 8), '0.0171');
  assert.equal(sanitizeDecimal('58,525', ',', 8), '58.525');
});
