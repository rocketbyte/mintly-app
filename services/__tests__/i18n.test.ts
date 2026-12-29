/**
 * Tests for the i18n message catalogs. These guard the two invariants that the
 * TypeScript `Messages` type can't fully enforce at a glance:
 *   1. en and es expose the exact same set of dot-path keys (no drift).
 *   2. each translated string carries the same `{{placeholder}}` set as its
 *      English source, so interpolation never silently drops a value.
 *
 * Run with (from the mintly-app dir):
 *   npx tsx --test services/__tests__/i18n.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { en } from '@/lib/i18n/messages/en';
import { es } from '@/lib/i18n/messages/es';
import { laterEn } from '@/lib/i18n/messages/later.en';
import { laterEs } from '@/lib/i18n/messages/later.es';

type Catalog = { [k: string]: string | Catalog };

/** Flatten a nested catalog into `{ 'a.b.c': 'value' }`. */
function flatten(obj: Catalog, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out[path] = value;
    else Object.assign(out, flatten(value, path));
  }
  return out;
}

const flatEn = flatten({ ...en, ...laterEn });
const flatEs = flatten({ ...es, ...laterEs });

/** The `{{name}}` placeholders in a string, sorted for stable comparison. */
function placeholders(value: string): string[] {
  return (value.match(/\{\{(\w+)\}\}/g) ?? []).sort();
}

test('en and es expose the identical set of keys', () => {
  const enKeys = Object.keys(flatEn).sort();
  const esKeys = Object.keys(flatEs).sort();
  const missingInEs = enKeys.filter((k) => !(k in flatEs));
  const extraInEs = esKeys.filter((k) => !(k in flatEn));
  assert.deepEqual(missingInEs, [], 'keys present in en but missing in es');
  assert.deepEqual(extraInEs, [], 'keys present in es but missing in en');
});

test('every es string keeps the same placeholders as its en source', () => {
  for (const key of Object.keys(flatEn)) {
    assert.deepEqual(
      placeholders(flatEs[key]),
      placeholders(flatEn[key]),
      `placeholder mismatch for "${key}"`,
    );
  }
});

test('no translated value is left identical-by-accident for a known-translated key', () => {
  // Spot-check a few keys that MUST differ between languages — catches an es
  // catalog that was copy-pasted from en without translating.
  const mustDiffer = ['nav.signOut', 'nav.home', 'dashboard.expenses', 'auth.signIn'];
  for (const key of mustDiffer) {
    assert.ok(flatEn[key], `"${key}" does not exist`);
    assert.notEqual(flatEs[key], flatEn[key], `expected "${key}" to be translated`);
  }
});
