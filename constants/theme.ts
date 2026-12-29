/** The only place where colours, spaces, text sizes and durations are written down. */
import { Platform } from 'react-native';

const light = {
  bg: '#FFFFFF',
  card: '#FFFFFF',
  field: '#F5F8F7',
  track: '#E6ECE9',
  hair: '#E7ECEA',
  /** Edge of an input or an outlined control: 3:1 against what is around it. */
  edge: '#7C8A84',

  ink: '#16211C',
  dim: '#5D6B65',
  accent: '#0A755E',
  pos: '#17794A',
  neg: '#BE2F37',
  warn: '#8A5A06',
  info: '#3268BD',

  /** Filled buttons, chosen boxes, bars and the chart. */
  accentFill: '#0B8268',
  /** Text and icons on `accentFill`. */
  onAccent: '#FFFFFF',
  accentTint: '#E6F5F0',
  /** The main block of a screen, and the surface of what Kualtico writes. */
  mint: '#F1F9F6',
  /** The share of the small categories together: greyer than any category, darker than the track. */
  rest: '#A9B5AF',
  /** Parts of a chart. The second and third are under 3:1, so a legend and the amounts always stand beside them. */
  chart1: '#0B8268',
  chart2: '#6F9BE8',
  chart3: '#E9A21B',
  warnBg: '#F8EFDB',
  infoBg: '#E7EFFB',
};

const dark: typeof light = {
  bg: '#0E1412',
  card: '#171E1B',
  field: '#1D2622',
  track: '#2B3632',
  hair: '#26302C',
  edge: '#6E7D76',

  ink: '#EDF3F0',
  dim: '#98A7A0',
  accent: '#4CC9A6',
  pos: '#55C98A',
  neg: '#E5797E',
  warn: '#E0A23A',
  info: '#7FA5E3',

  accentFill: '#4CC9A6',
  onAccent: '#0C2A22',
  accentTint: '#12302A',
  mint: '#13231E',
  rest: '#55625C',
  chart1: '#4CC9A6',
  chart2: '#6F8FE8',
  chart3: '#D28E05',
  warnBg: '#1F190C',
  infoBg: '#111B2B',
};

/** The same in both themes. No text goes on these except `onDanger` on `dangerFill`. */
const fixed = {
  dangerFill: '#BE2F37',
  onDanger: '#FFFFFF',
  negFill: '#D25459',
  warnFill: '#C07E0D',
  backdrop: 'rgba(0,0,0,0.45)',
  shadow: '#0B1210',
};

export const lightTheme = { ...light, ...fixed, dark: false };
export const darkTheme: Theme = { ...dark, ...fixed, dark: true };

export type Theme = typeof lightTheme;
/** Colours text can have. */
export type Tone = 'ink' | 'dim' | 'accent' | 'pos' | 'neg' | 'warn' | 'info' | 'onAccent' | 'onDanger';

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { tile: 12, control: 14, card: 20, sheet: 24, full: 999 } as const;
/** What a card leaves around its content. */
export const CARD_PADDING = 20;

/** Browsers apply the reader's own text size to `rem` only; phones scale plain numbers themselves. */
const text = (size: number): number => (Platform.OS === 'web' ? (`${size / 16}rem` as unknown as number) : size);
const textStyle = (size: number, lineHeight: number) => ({ fontSize: text(size), lineHeight: text(lineHeight) });

export const textSize = {
  caption: textStyle(12, 16),
  label: textStyle(14, 20),
  body: textStyle(16, 24),
  title: textStyle(17, 24),
  figure: textStyle(24, 32),
  hero: textStyle(36, 44),
} as const;
export type TextSize = keyof typeof textSize;

export const font = { regular: 'Figtree', medium: 'FigtreeMedium', semibold: 'FigtreeSemiBold', bold: 'FigtreeBold' } as const;
export const motion = { fast: 150, normal: 200, slow: 250 } as const;

/** Smallest side of anything that can be tapped. */
export const TOUCH = 44;
/** Widest that text and forms get on a large screen. */
export const PAGE_WIDTH = 720;
/** Widest that a page of two columns gets. */
export const WIDE_PAGE_WIDTH = 1240;
