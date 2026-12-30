/** The colours offered for a card. It can have any other, and older cards do. */
export const CARD_COLORS = [
  { key: 'graphite', value: '#1F2937' },
  { key: 'slate', value: '#475569' },
  { key: 'navy', value: '#2B4C9B' },
  { key: 'blue', value: '#1D6FD1' },
  { key: 'petrol', value: '#0E7490' },
  { key: 'teal', value: '#0F766E' },
  { key: 'wine', value: '#9F1239' },
  { key: 'raspberry', value: '#BE185D' },
  { key: 'magenta', value: '#A21CAF' },
  { key: 'purple', value: '#6D3FC0' },
  { key: 'indigo', value: '#4338CA' },
  { key: 'brown', value: '#7C5A3C' },
  { key: 'green', value: '#0B7A57' },
  { key: 'olive', value: '#4D7C0F' },
  { key: 'mustard', value: '#A16207' },
  { key: 'amber', value: '#B45309' },
  { key: 'orange', value: '#C2410C' },
  { key: 'red', value: '#B91C1C' },
  { key: 'gold', value: '#B08D3C' },
  { key: 'silver', value: '#8E9AAB' },
  { key: 'yellow', value: '#F2C14E' },
  { key: 'mint', value: '#9ED8C6' },
  { key: 'pink', value: '#F4B6C6' },
  { key: 'pearl', value: '#E9ECF1' },
] as const;

export const DEFAULT_CARD_COLOR = CARD_COLORS[0].value;

/** Relative luminance of `#RRGGBB`, as WCAG defines it. */
export function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((at) => parseInt(color.slice(at, at + 2), 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** At this luminance white and black text stand out equally, at 4.58:1. */
const MIDDLE = 0.179;

/** The text colour that can be read on a card of any colour. */
export const inkOn = (color: string): string => (luminance(color) > MIDDLE ? '#000000' : '#FFFFFF');

/** The colour `part` of the way from one `#RRGGBB` to another. */
export function mix(from: string, to: string, part: number): string {
  const channel = (at: number) => {
    const [a, b] = [from, to].map((color) => parseInt(color.slice(at, at + 2), 16));
    return Math.round(a + (b - a) * part).toString(16).padStart(2, '0');
  };
  return `#${channel(1)}${channel(3)}${channel(5)}`;
}

/** Where the shine of a card ends: away from its text, so that it never makes it harder to read. */
export const shineOf = (color: string): string => (inkOn(color) === '#FFFFFF' ? mix(color, '#000000', 0.28) : mix(color, '#FFFFFF', 0.4));

/** The background of a drawn card, as `gradient` takes it. */
export const cardShine = (color: string): string => `135deg, ${color} 20%, ${shineOf(color)}`;

/** The first colour that no card of the wallet has; the first of all when every one is taken. */
export function freeColor(cards: { color?: string | null }[]): string {
  const taken = new Set(cards.map(({ color }) => color?.toUpperCase()));
  return (CARD_COLORS.find(({ value }) => !taken.has(value)) ?? CARD_COLORS[0]).value;
}

/** A colour as its sliders have it: hue from 0 to 360, the others from 0 to 100. */
export interface HueAndTone {
  hue: number;
  saturation: number;
  /** From black to white. */
  tone: number;
}

export function toHueAndTone(color: string): HueAndTone {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16) / 255);
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)];
  const [tone, spread] = [(max + min) / 2, max - min];
  const hue = spread === 0 ? 0 : max === r ? (g - b) / spread : max === g ? (b - r) / spread + 2 : (r - g) / spread + 4;
  return {
    hue: ((hue + 6) % 6) * 60,
    saturation: spread === 0 ? 0 : (spread / (1 - Math.abs(2 * tone - 1))) * 100,
    tone: tone * 100,
  };
}

export function toColor({ hue, saturation, tone }: HueAndTone): string {
  const light = tone / 100;
  const reach = (saturation / 100) * Math.min(light, 1 - light);
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12;
    const value = light - reach * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255).toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
}

/** A typed code as `#RRGGBB`, with or without its sign and in its short form too; null when it is not one. */
export function parseColor(text: string): string | null {
  const digits = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim())?.[1].toUpperCase();
  if (!digits) return null;
  return `#${digits.length === 3 ? [...digits].map((digit) => digit + digit).join('') : digits}`;
}
