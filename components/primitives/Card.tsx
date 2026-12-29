import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { CARD_PADDING, radius, space } from '@/constants/theme';
import { useTheme } from '@/lib/theme';
import { Text } from './Text';

interface CardProps {
  title?: string;
  /** A small control at the end of the title. */
  action?: ReactNode;
  /** Without inner space, for lists whose rows bring their own. */
  flush?: boolean;
  /** The surface of what Kualtico writes. */
  mint?: boolean;
  /** Before the title. */
  start?: ReactNode;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** One block of a screen. */
export function Card({ title, action, flush, mint, start, children, style }: CardProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: mint ? theme.mint : theme.card, borderColor: mint ? theme.mintEdge : theme.hair },
        !theme.dark && { shadowColor: theme.shadow, ...styles.shadow },
        !flush && styles.padded,
        style,
      ]}
    >
      {title && (
        <View style={[styles.head, flush && styles.flushHead, !!action && (flush ? styles.flushActionHead : styles.actionHead)]}>
          {start}
          <Text size="body" weight="semibold" heading={2} style={styles.title}>
            {title}
          </Text>
          {action}
        </View>
      )}
      {children}
    </View>
  );
}

const ACTION_EXCESS = 10;

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  shadow: { shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 3, elevation: 1 },
  padded: { padding: CARD_PADDING, gap: space.md },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  flushHead: { paddingHorizontal: CARD_PADDING, paddingTop: CARD_PADDING, paddingBottom: space.xs },
  // A control is taller than the title; the title keeps its distance to the edge.
  actionHead: { marginVertical: -ACTION_EXCESS },
  flushActionHead: { paddingTop: CARD_PADDING - ACTION_EXCESS, paddingBottom: 0 },
  title: { flexGrow: 1, flexShrink: 1 },
});
