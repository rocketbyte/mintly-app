import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, space } from '@/constants/theme';
import { useTheme } from '@/lib/theme';
import { Text } from './Text';

interface CardProps {
  title?: string;
  /** A small control at the end of the title. */
  action?: ReactNode;
  /** Without inner space, for lists whose rows bring their own. */
  flush?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** One block of a screen. */
export function Card({ title, action, flush, children, style }: CardProps) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.hair }, !flush && styles.padded, style]}>
      {title && (
        <View style={[styles.head, flush && styles.flushHead]}>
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

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  padded: { padding: space.lg, gap: space.md },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  flushHead: { paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.xs },
  title: { flexShrink: 1 },
});
