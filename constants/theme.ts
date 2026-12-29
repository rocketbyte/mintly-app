/** The only place where colours, spaces, text sizes and durations are written down. */
import { Platform } from 'react-native';

const light = {
  bg: '#F2F8F5',
  card: '#FFFFFF',
  field: '#EDF2EF',
  track: '#E2E9E5',
  hair: 'rgba(18,38,30,0.10)',
  /** Edge of an input or an outlined control: 3:1 against what is around it. */
  edge: '#7D8D85',

  ink: '#12261E',
  dim: '#5A6A62',
  accent: '#0B7956',
  pos: '#187A46',
  neg: '#C23339',
  warn: '#94610A',
  info: '#3268BD',

  /** Bars, the chart and dots. Never under or as text: white on it is 4.35:1. */
  accentSoft: '#0C8A62',
  accentTint: '#DFF2E9',
  /** The surface of what Kualtico writes, and its edge. */
  mint: '#E7F5EE',
  mintEdge: 'rgba(12,138,98,0.16)',
  /** The share of the small categories together: greyer than any category, darker than the track. */
  rest: '#A9B5AF',
  warnBg: '#F8EFDB',
  infoBg: '#E7EFFB',
};

const dark: typeof light = {
  bg: '#0B1210',
  card: '#151C19',
  field: '#1C2521',
  track: '#2C3632',
  hair: 'rgba(234,242,238,0.12)',
  edge: '#71807A',

  ink: '#EAF2EE',
  dim: '#8B9C93',
  accent: '#3FBF8F',
  pos: '#1FA05C',
  neg: '#DB6C71',
  warn: '#C07E0D',
  info: '#5F8FD9',

  accentSoft: '#3FBF8F',
  accentTint: '#10261E',
  mint: '#10231C',
  mintEdge: 'rgba(63,191,143,0.28)',
  rest: '#55625C',
  warnBg: '#1F190C',
  infoBg: '#111B2B',
};

/** The same in both themes. No text goes on these except `onAccent` on the first two. */
const fixed = {
  accentFill: '#0B7956',
  dangerFill: '#C23339',
  onAccent: '#FFFFFF',
  negFill: '#D25459',
  warnFill: '#C07E0D',
  backdrop: 'rgba(0,0,0,0.45)',
  shadow: '#0B1210',
};

export const lightTheme = { ...light, ...fixed, dark: false };
export const darkTheme: Theme = { ...dark, ...fixed, dark: true };

export type Theme = typeof lightTheme;
/** Colours text can have. */
export type Tone = 'ink' | 'dim' | 'accent' | 'pos' | 'neg' | 'warn' | 'info' | 'onAccent';

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { tile: 12, control: 14, card: 24, full: 999 } as const;
/** What a card leaves around its content. */
export const CARD_PADDING = 20;

/** Browsers apply the reader's own text size to `rem` only; phones scale plain numbers themselves. */
const text = (size: number): number => (Platform.OS === 'web' ? (`${size / 16}rem` as unknown as number) : size);
const textStyle = (size: number, lineHeight: number) => ({ fontSize: text(size), lineHeight: text(lineHeight) });

export const textSize = {
  caption: textStyle(12, 16),
  label: textStyle(14, 20),
  body: textStyle(16, 24),
  title: textStyle(20, 28),
  figure: textStyle(28, 36),
  hero: textStyle(36, 44),
} as const;
export type TextSize = keyof typeof textSize;

export const font = { regular: 'Inter', medium: 'InterMedium', semibold: 'InterSemiBold', bold: 'InterBold' } as const;
export const motion = { fast: 150, normal: 200, slow: 250 } as const;

/** Smallest side of anything that can be tapped. */
export const TOUCH = 44;
/** Widest that text and forms get on a large screen. */
export const PAGE_WIDTH = 720;
/** Widest that a page of two columns gets. */
export const WIDE_PAGE_WIDTH = 1240;
