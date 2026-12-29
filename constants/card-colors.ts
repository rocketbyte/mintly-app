/** The colours offered for a drawn card. Older cards can have any other. */
export const CARD_COLORS = [
  { key: 'graphite', value: '#33413B' },
  { key: 'blue', value: '#1F3A5F' },
  { key: 'purple', value: '#5B3A8C' },
  { key: 'red', value: '#8C2F39' },
  { key: 'brown', value: '#7A4B1E' },
  { key: 'green', value: '#0B6B4C' },
] as const;

export const DEFAULT_CARD_COLOR = CARD_COLORS[0].value;

export const CHIP_COLORS = { face: '#D9BE7C', line: '#A98F4E' } as const;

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
