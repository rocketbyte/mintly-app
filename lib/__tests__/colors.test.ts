import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CARD_COLORS, freeColor, inkOn, luminance, parseColor, shineOf, toColor, toHueAndTone } from '@/constants/card-colors';
import { CATEGORY_LIST, categoryColor, tileColors } from '@/constants/categories';
import { darkMain, darkTheme, lightMain, lightTheme, type Theme } from '@/constants/theme';
import { laterEn } from '@/lib/i18n/messages/later.en';
import { laterEs } from '@/lib/i18n/messages/later.es';

function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

const TEXT = 4.5;
const SHAPE = 3;
type Pair = [front: keyof Theme, behind: keyof Theme, least: number];
const each = (fronts: (keyof Theme)[], behinds: (keyof Theme)[], least: number) =>
  behinds.flatMap((behind) => fronts.map((front): Pair => [front, behind, least]));

/** Every pair of colours the interface puts together. */
const PAIRS: Pair[] = [
  ...each(['ink', 'dim', 'pos', 'neg', 'warn', 'ai'], ['bg', 'card', 'field'], TEXT),
  ...each(['ink', 'dim', 'neg'], ['sel'], TEXT),
  ...each(['ink', 'dim', 'ai'], ['aiTint'], TEXT),
  ...each(['ink', 'pos'], ['posBg'], TEXT),
  ...each(['ink', 'warn'], ['warnBg'], TEXT),
  ['bg', 'ink', TEXT],
  ['onRaised', 'raised', TEXT],
  ['onAccent', 'accentFill', TEXT],
  ['onDanger', 'dangerFill', TEXT],
  ...each(['edge'], ['bg', 'card', 'field'], SHAPE),
  ...each(['ink'], ['raised', 'track'], SHAPE),
  ...each(['accentFill'], ['bg', 'card', 'sel'], SHAPE),
  ...each(['negFill', 'warnFill', 'chart1', 'chart2'], ['card'], SHAPE),
];

/** On the main block, whose panels are the track of its tabs and its soft buttons. */
const MAIN_PAIRS: Pair[] = [
  ...each(['ink', 'dim', 'neg', 'warn', 'pos'], ['card', 'sel'], TEXT),
  ['onRaised', 'raised', TEXT],
  ['onAccent', 'accentFill', TEXT],
  ...each(['chart1', 'chart2', 'chart3', 'negFill', 'warnFill', 'rest', 'accentFill'], ['card'], SHAPE),
];

const weakIn = (theme: Theme, pairs: Pair[]) =>
  pairs
    .map(([front, behind, least]) => ({ front, behind, least, is: contrast(String(theme[front]), String(theme[behind])) }))
    .filter(({ is, least }) => is < least)
    .map(({ front, behind, is }) => `${front} on ${behind}: ${is.toFixed(2)}`);

for (const [theme, main] of [[lightTheme, lightMain], [darkTheme, darkMain]]) {
  const name = theme === darkTheme ? 'dark' : 'light';

  test(`every pair of colours can be read in the ${name} theme`, () => {
    assert.deepEqual(weakIn(theme, PAIRS), []);
  });

  test(`every pair of colours can be read on the main block of the ${name} theme`, () => {
    assert.deepEqual(weakIn(main, MAIN_PAIRS), []);
  });

  test(`categories stand out on the main block of the ${name} theme`, () => {
    for (const { key } of CATEGORY_LIST) assert.ok(contrast(categoryColor(key, main), main.card) >= SHAPE, key);
  });

  test(`the icon of every tile stands out in the ${name} theme`, () => {
    for (const color of [...CATEGORY_LIST.map(({ key }) => categoryColor(key, theme)), theme.accentFill, theme.ai, theme.rest]) {
      const { background, icon } = tileColors(color, theme);
      assert.ok(contrast(icon, background) >= SHAPE, `${icon} on ${background}: ${contrast(icon, background).toFixed(2)}`);
    }
  });
}

const random = Array.from({ length: 200 }, () => `#${Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0')}`);

test('the text of a card can be read on a card of any colour, also at the end of its shine', () => {
  const steps = Array.from({ length: 16 }, (_, index) => (index * 17).toString(16).padStart(2, '0'));
  const any = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)));
  for (const color of [...CARD_COLORS.map(({ value }) => value), ...any, ...random]) {
    assert.ok(contrast(inkOn(color), color) >= TEXT, color);
    assert.ok(contrast(inkOn(color), shineOf(color)) >= TEXT, `the shine of ${color}`);
  }
});

test('hue, tone and code are the same colour', () => {
  for (const color of [...CARD_COLORS.map(({ value }) => value), ...random, '#000000', '#FFFFFF', '#808080']) {
    assert.equal(toColor(toHueAndTone(color)), color.toUpperCase());
  }
  assert.deepEqual(toHueAndTone('#FF0000'), { hue: 0, saturation: 100, tone: 50 });
  assert.equal(toHueAndTone('#0000FF').hue, 240);
  assert.equal(toColor({ hue: 360, saturation: 100, tone: 50 }), '#FF0000');
});

test('a typed code is understood as people write it', () => {
  assert.equal(parseColor('#6d3fc0'), '#6D3FC0');
  assert.equal(parseColor(' 6D3FC0 '), '#6D3FC0');
  assert.equal(parseColor('#fa3'), '#FFAA33');
  for (const wrong of ['', '#', '#6D3F', '#6D3FCG', '#6D3FC00', 'red']) assert.equal(parseColor(wrong), null, wrong);
});

test('there are 24 colours, each with its own name in both languages', () => {
  assert.equal(new Set(CARD_COLORS.map(({ value }) => value)).size, 24);
  for (const { colors } of [laterEn.cards, laterEs.cards]) {
    assert.deepEqual(Object.keys(colors).sort(), CARD_COLORS.map(({ key }) => key).sort());
    assert.equal(new Set(Object.values(colors)).size, 24);
  }
});

test('a new card gets a colour that no other has', () => {
  assert.equal(freeColor([]), CARD_COLORS[0].value);
  assert.equal(freeColor([{ color: CARD_COLORS[0].value.toLowerCase() }, { color: null }]), CARD_COLORS[1].value);
  assert.equal(freeColor(CARD_COLORS.map(({ value }) => ({ color: value }))), CARD_COLORS[0].value);
});
