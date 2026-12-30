import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { APP_NAME } from '@/constants/brand';
import { en } from '@/lib/i18n/messages/en';
import { es } from '@/lib/i18n/messages/es';
import { laterEn } from '@/lib/i18n/messages/later.en';
import { laterEs } from '@/lib/i18n/messages/later.es';

/** What is shown, without the names of the messages. */
const textOf = (messages: unknown): string =>
  typeof messages === 'string' ? `${messages}\n` : Object.values(messages as object).map(textOf).join('');

test('the app has one name in its settings and in every language', () => {
  assert.equal(JSON.parse(readFileSync('app.json', 'utf8')).expo.name, APP_NAME);
  for (const messages of [en, es, laterEn, laterEs]) assert.doesNotMatch(textOf(messages), /kualtico|mintly/i);
});
