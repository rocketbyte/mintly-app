import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';
import { font, textSize, type TextSize, type Tone } from '@/constants/theme';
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

export function Text({ size = 'body', weight = 'regular', tone = 'ink', figures, heading, style, ...props }: TextProps) {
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

/** A main amount. Long ones get smaller, so that the whole amount fits the narrowest phone. */
export function Figure({ children, ...props }: Omit<TextProps, 'children' | 'size'> & { children: string }) {
  const size = children.length <= 12 ? 'hero' : children.length <= 16 ? 'figure' : 'title';
  return (
    <Text size={size} weight="bold" figures {...props}>
      {children}
    </Text>
  );
}
