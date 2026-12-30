import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { CARD_PADDING, radius, space } from '@/constants/theme';
import { MainTheme, useTheme } from '@/lib/theme';
import { Text } from './Text';

interface CardProps {
  title?: string;
  /** A small control at the end of the title. */
  action?: ReactNode;
  /** Without inner space, for lists whose rows bring their own. */
  flush?: boolean;
  /** The main block of a screen, or what the assistant wrote. */
  kind?: 'main' | 'ai';
  /** Before the title. */
  start?: ReactNode;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** One block of a screen. */
export function Card(props: CardProps) {
  if (props.kind !== 'main') return <Surface {...props} />;
  return (
    <MainTheme>
      <Surface {...props} />
    </MainTheme>
  );
}

function Surface({ title, action, flush, kind, start, children, style }: CardProps) {
  const theme = useTheme();
  return (
    <View
      {...(kind === 'main' && { dataSet: { surface: 'main' } })}
      style={[
        styles.card,
        { backgroundColor: kind === 'ai' ? theme.aiTint : theme.card },
        !kind && { boxShadow: theme.shadow },
        // Light cards stand out by their shadow; dark ones by a fine line.
        !kind && theme.dark && { borderWidth: 1, borderColor: theme.hair },
        !flush && styles.padded,
        style,
      ]}
    >
      {title && (
        <View style={[styles.head, flush && styles.flushHead, flush && !!action && styles.flushActionHead]}>
          {start}
          <Text size="title" weight="bold" tone={kind === 'ai' ? 'ai' : 'ink'} heading={2} style={styles.title}>
            {title}
          </Text>
          {action && <View style={styles.action}>{action}</View>}
        </View>
      )}
      {children}
    </View>
  );
}

const ACTION_EXCESS = 10;

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, overflow: 'hidden' },
  padded: { padding: CARD_PADDING, gap: 14 },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  flushHead: { paddingHorizontal: CARD_PADDING, paddingTop: CARD_PADDING, paddingBottom: space.xs },
  // A control is taller than one line of the title. Only the control reaches out of the head, so a title of any length keeps its distance.
  action: { marginVertical: -ACTION_EXCESS },
  flushActionHead: { paddingBottom: ACTION_EXCESS },
  // A long title takes more lines, and its control stays beside it.
  title: { flexGrow: 1, flexShrink: 1, flexBasis: 120 },
});
