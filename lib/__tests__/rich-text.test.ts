import { test } from 'node:test';
import assert from 'node:assert/strict';

import { parseRichText } from '@/lib/rich-text';

test('reads the Markdown the assistant writes', () => {
  assert.deepEqual(parseRichText('## Total\n\nYou spent **RD$50** on *food*.\n- one\n2. two'), [
    { kind: 'heading', spans: [{ text: 'Total', style: 'plain' }] },
    {
      kind: 'paragraph',
      spans: [
        { text: 'You spent ', style: 'plain' },
        { text: 'RD$50', style: 'bold' },
        { text: ' on ', style: 'plain' },
        { text: 'food', style: 'italic' },
        { text: '.', style: 'plain' },
      ],
    },
    { kind: 'item', marker: '•', spans: [{ text: 'one', style: 'plain' }] },
    { kind: 'item', marker: '2.', spans: [{ text: 'two', style: 'plain' }] },
  ]);
});

test('anything else stays as text', () => {
  const text = '<img src=x onerror=alert(1)> 2 * 3 * 4';
  assert.deepEqual(parseRichText(text), [{ kind: 'paragraph', spans: [{ text, style: 'plain' }] }]);
});
