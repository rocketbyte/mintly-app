import { Platform, Text as NativeText, type TextProps as NativeTextProps } from 'react-native';
import { CARD_PADDING, font, space, textSize, type TextSize, type Tone } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

export interface TextProps extends NativeTextProps {
  size?: TextSize;
  weight?: keyof typeof font;
  tone?: Tone;
  /** Digits of one width, so that amounts line up and do not jump. */
  figures?: boolean;
  /** A heading, and its level. */
  heading?: 1 | 2 | 3;
}

export function Text({ size = 'body', weight = 'medium', tone = 'ink', figures, heading, style, ...props }: TextProps) {
  const theme = useTheme();
  return (
    <NativeText
      {...(heading && { role: 'heading', 'aria-level': heading })}
      {...props}
      style={[
        textSize[size],
        { fontFamily: font[weight], color: theme[tone] },
        figures && { fontVariant: ['tabular-nums'] },
        style,
      ]}
    />
  );
}

/** What a page and a card leave at the sides of an amount. */
const SIDES = 2 * (space.lg + CARD_PADDING);

/**
 * The largest size at which an amount fits one line of the screen. Its width is counted from
 * its characters in Manrope bold: 0.66 of the size each, 0.31 for points, commas and spaces.
 */
function fitted(amount: string, fontSize: unknown): TextProps['style'] {
  const narrow = amount.match(/[.,\s]/g)?.length ?? 0;
  const width = ((amount.length - narrow) * 0.66 + narrow * 0.31).toFixed(1);
  return { fontSize: `min(${fontSize}, calc((100vw - ${SIDES}px) / ${width}))` as unknown as number };
}

/** An amount that leads its block, always on one line. Long ones get smaller, and so does any that is too wide for the screen. */
export function Figure({ children, size: largest = 'hero', style, ...props }: Omit<TextProps, 'children' | 'size'> & { children: string; size?: 'hero' | 'figure' }) {
  const size = children.length > 16 ? 'title' : children.length > 14 ? 'figure' : largest;
  return (
    <Text
      size={size}
      weight="bold"
      figures
      {...(Platform.OS !== 'web' && { numberOfLines: 1, adjustsFontSizeToFit: true })}
      {...props}
      style={[Platform.OS === 'web' && fitted(children, textSize[size].fontSize), style]}
    >
      {children}
    </Text>
  );
}
