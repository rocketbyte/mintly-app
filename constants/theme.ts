/** The only place where colours, spaces, text sizes and durations are written down. */
import { Platform } from 'react-native';

const light = {
  bg: '#F5F6F8',
  card: '#FFFFFF',
  field: '#F1F3F5',
  /** Track of tabs, soft buttons and the current place. */
  sel: '#ECEEF2',
  /** The chosen part of a track, and its text. */
  raised: '#FFFFFF',
  onRaised: '#131820',
  track: '#E4E7EC',
  hair: '#ECEEF1',
  /** Edge of an input or an outlined control: 3:1 against what is around it. */
  edge: '#7D8694',

  ink: '#131820',
  dim: '#596273',
  pos: '#14784B',
  neg: '#C2323B',
  warn: '#8F5A00',

  /** The brand: the logo, the main action, the icon of the current place and what is switched on. */
  accentFill: '#0B7A57',
  /** Text and icons on `accentFill`. */
  onAccent: '#FFFFFF',
  /** What the assistant writes. */
  ai: '#5B4BC4',
  aiTint: '#F0EEFB',
  /** The share of the small categories together: greyer than any category, darker than the track. */
  rest: '#A3ACB9',
  /** Parts of a chart. The second and third are light, so a legend and the amounts always stand beside them. */
  chart1: '#0B7A57',
  chart2: '#5B8DEF',
  chart3: '#E79A18',
  posBg: '#E6F4EC',
  warnBg: '#FBF1DD',
  /** Light that crosses a placeholder. */
  glow: 'rgba(255,255,255,0.6)',
  /** Under cards. The dark theme has an edge instead. */
  shadow: '0 1px 2px rgba(16,24,40,0.05), 0 6px 18px rgba(16,24,40,0.05)',
  float: '0 12px 40px rgba(16,24,40,0.18)',
};

const dark: typeof light = {
  bg: '#0D1014',
  card: '#171B21',
  field: '#20252D',
  sel: '#272D36',
  raised: '#3A424F',
  onRaised: '#EEF1F5',
  track: '#313843',
  hair: '#242A33',
  edge: '#707A89',

  ink: '#EEF1F5',
  dim: '#9BA5B4',
  pos: '#4FCB8E',
  neg: '#F08A8F',
  warn: '#E9AE4A',

  accentFill: '#3CC494',
  onAccent: '#06251A',
  ai: '#A89BF5',
  aiTint: '#221F38',
  rest: '#5A6472',
  chart1: '#3CC494',
  chart2: '#7AA2F2',
  chart3: '#E0A02E',
  posBg: '#14291F',
  warnBg: '#2B2312',
  glow: 'rgba(255,255,255,0.06)',
  shadow: 'none',
  float: '0 16px 48px rgba(0,0,0,0.6)',
};

/** The same in both themes. No text goes on these except `onDanger` on `dangerFill`. */
const fixed = {
  dangerFill: '#C2323B',
  onDanger: '#FFFFFF',
  negFill: '#D25459',
  warnFill: '#C07E0D',
  backdrop: 'rgba(8,11,16,0.48)',
};

export const lightTheme = { ...light, ...fixed, dark: false };
export const darkTheme: Theme = { ...dark, ...fixed, dark: true };

export type Theme = typeof lightTheme;

/** The colours on the main block of a screen, a dark tone of the brand in both themes. */
const onMain = (theme: Theme, main: string, dim: string, panel: string, track: string): Theme => ({
  ...theme,
  card: main,
  field: panel,
  sel: panel,
  raised: '#FFFFFF',
  onRaised: main,
  track,
  hair: track,
  edge: dim,
  ink: '#FFFFFF',
  dim,
  neg: '#FFB4AE',
  warn: '#FFD58A',
  pos: '#8FE3BD',
  accentFill: '#FFFFFF',
  onAccent: main,
  // The light bars of the dark theme, which stand out here.
  chart1: darkTheme.chart1,
  chart2: darkTheme.chart2,
  chart3: darkTheme.chart3,
  rest: '#93A39C',
  negFill: '#F08A8F',
  warnFill: '#E9AE4A',
  glow: 'rgba(255,255,255,0.08)',
  dark: true,
});
export const lightMain = onMain(lightTheme, '#103F32', '#B9D3C9', '#1D5143', '#2A5D4D');
export const darkMain = onMain(darkTheme, '#143C31', '#A9C9BD', '#1E4B3E', '#2B584A');

/** Colours text and icons can have. */
export type Tone = 'ink' | 'dim' | 'pos' | 'neg' | 'warn' | 'ai' | 'accentFill' | 'onAccent' | 'onDanger' | 'onRaised';

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { tile: 14, control: 16, card: 24, sheet: 28, full: 999 } as const;
/** What a card leaves around its content. */
export const CARD_PADDING = 20;

/** Browsers apply the reader's own text size to `rem` only; phones scale plain numbers themselves. */
const text = (size: number): number => (Platform.OS === 'web' ? (`${size / 16}rem` as unknown as number) : size);
const textStyle = (size: number, lineHeight: number, tighter = 0) => ({
  fontSize: text(size),
  lineHeight: text(lineHeight),
  ...(tighter && { letterSpacing: Platform.OS === 'web' ? (`${-tighter}em` as unknown as number) : -tighter * size }),
});

export const textSize = {
  caption: textStyle(12, 16),
  label: textStyle(14, 20),
  body: textStyle(16, 24),
  title: textStyle(17, 24, 0.01),
  amount: textStyle(20, 28, 0.02),
  figure: textStyle(24, 32, 0.02),
  page: textStyle(26, 32, 0.02),
  hero: textStyle(38, 46, 0.035),
} as const;
export type TextSize = keyof typeof textSize;

export const font = { medium: 'ManropeMedium', semibold: 'ManropeSemiBold', bold: 'ManropeBold' } as const;
export const motion = { fast: 150, normal: 200, slow: 250, grow: 400 } as const;

/** Smallest side of anything that can be tapped. */
export const TOUCH = 44;
/** Widest that text and forms get on a large screen. */
export const PAGE_WIDTH = 720;
/** Widest that a page of two columns gets. */
export const WIDE_PAGE_WIDTH = 1240;
