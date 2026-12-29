import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CARD_COLORS, inkOn, luminance } from '@/constants/card-colors';
import { darkTheme, lightTheme, type Theme } from '@/constants/theme';

function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

const TEXT = 4.5;
const SHAPE = 3;
const PAGES = ['bg', 'card', 'field'] as const;

/** Every pair of colours the interface puts together: `[in front, behind, least contrast]`. */
const PAIRS: [keyof Theme, keyof Theme, number][] = [
  ...PAGES.flatMap((page) => (['ink', 'dim', 'accent', 'pos', 'neg', 'warn', 'info'] as const).map((tone) => [tone, page, TEXT] as [keyof Theme, keyof Theme, number])),
  ['accent', 'accentTint', TEXT],
  ['ink', 'accentTint', TEXT],
  ['warn', 'warnBg', TEXT],
  ['ink', 'warnBg', TEXT],
  ['info', 'infoBg', TEXT],
  ['ink', 'infoBg', TEXT],
  ['onAccent', 'accentFill', TEXT],
  ['onAccent', 'dangerFill', TEXT],
  ['edge', 'bg', SHAPE],
  ['edge', 'card', SHAPE],
  ...(['ink', 'dim', 'accent', 'neg'] as const).map((tone) => [tone, 'mint', TEXT] as [keyof Theme, keyof Theme, number]),
  ['accentSoft', 'card', SHAPE],
  ['accentSoft', 'mint', SHAPE],
  ['negFill', 'card', SHAPE],
  ['warnFill', 'card', SHAPE],
];

for (const theme of [lightTheme, darkTheme]) {
  test(`every pair of colours can be read in the ${theme.dark ? 'dark' : 'light'} theme`, () => {
    const weak = PAIRS.map(([front, behind, least]) => ({ front, behind, least, is: contrast(String(theme[front]), String(theme[behind])) }))
      .filter((pair) => pair.is < pair.least)
      .map((pair) => `${pair.front} on ${pair.behind}: ${pair.is.toFixed(2)}`);
    assert.deepEqual(weak, []);
  });
}

test('the text of a card can be read on a card of any colour', () => {
  const steps = Array.from({ length: 16 }, (_, index) => (index * 17).toString(16).padStart(2, '0'));
  const any = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)));
  for (const color of [...CARD_COLORS.map(({ value }) => value), ...any]) {
    assert.ok(contrast(inkOn(color), color) >= TEXT, color);
  }
});
