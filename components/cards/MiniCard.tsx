import { StyleSheet, View } from 'react-native';
import { cardShine, DEFAULT_CARD_COLOR, inkOn } from '@/constants/card-colors';
import { gradient } from '@/lib/gradient';
import { useTheme } from '@/lib/theme';

/** A card in small and in its own colour, beside its name. Without a card it is one still loading, or one that is gone. */
export function MiniCard({ card, small }: { card?: { color?: string | null }; /** Beside the words of a filter. */ small?: boolean }) {
  const theme = useTheme();
  const color = card && (card.color ?? DEFAULT_CARD_COLOR);
  return (
    <View aria-hidden style={[styles.card, small && styles.small, { borderColor: theme.hair, backgroundColor: color ?? theme.track }, !!color && gradient(cardShine(color))]}>
      <View style={[styles.line, { backgroundColor: color ? inkOn(color) : theme.dim }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: 44, height: 30, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth },
  small: { width: 26, height: 18, borderRadius: 5 },
  line: { position: 'absolute', left: 7, bottom: 6, width: 12, height: 4, borderRadius: 2, opacity: 0.75 },
});
