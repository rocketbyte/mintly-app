import { StyleSheet, Text, View } from 'react-native';
import { cardShine, DEFAULT_CARD_COLOR, inkOn } from '@/constants/card-colors';
import { font, radius } from '@/constants/theme';
import { expiryLabel } from '@/lib/card-figures';
import { gradient } from '@/lib/gradient';
import { useTranslation } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import type { CardNetwork, CreditCard } from '@/types';

/** Width ÷ height of a physical card (ISO/IEC 7810 ID-1). */
const CARD_RATIO = 85.6 / 53.98;

/** The widest a card is drawn. */
export const CARD_WIDTH = 440;

/** Names as printed on cards; `other` prints nothing. */
export const NETWORK_NAMES: Record<Exclude<CardNetwork, 'other'>, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  discover: 'Discover',
  diners: 'Diners Club',
  jcb: 'JCB',
  unionpay: 'UnionPay',
};

/** What is printed on a card, also on one that is not saved yet. */
export type PrintedCard = Pick<CreditCard, 'name' | 'lastFour' | 'issuer' | 'cardholderName' | 'expiry' | 'network' | 'color'>;

/**
 * A card drawn like the physical one. Only what the user entered is printed: a
 * missing detail leaves its place empty, and the hidden digits are dots. It is a
 * picture, so its letters keep their size; the page says the same in text.
 */
export function CardVisual({ card }: { card: PrintedCard }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const color = card.color ?? DEFAULT_CARD_COLOR;
  const ink = { color: inkOn(color) };
  const network = card.network === 'other' ? null : NETWORK_NAMES[card.network];
  const expiry = expiryLabel(card.expiry);
  const label = [
    t('cards.cardLabel', { name: card.name, lastFour: card.lastFour }),
    network,
    card.issuer,
    card.cardholderName,
    expiry && `${t('cards.expires')} ${expiry}`,
  ];
  const line = { numberOfLines: 1, allowFontScaling: false } as const;

  return (
    <View
      style={[styles.card, { backgroundColor: color, borderColor: theme.hair, boxShadow: theme.shadow }, gradient(cardShine(color))]}
      accessible
      role="img"
      aria-label={label.filter(Boolean).join(', ')}
    >
      <View style={styles.row}>
        <View style={styles.names}>
          <Text {...line} style={[styles.name, ink]}>
            {card.name}
          </Text>
          {!!card.issuer && (
            <Text {...line} style={[styles.small, ink]}>
              {card.issuer}
            </Text>
          )}
        </View>
        {network && (
          <Text {...line} style={[styles.network, ink]}>
            {network}
          </Text>
        )}
      </View>
      <Text {...line} style={[styles.number, ink]}>
        •••• {card.lastFour}
      </Text>
      <View style={[styles.row, styles.foot]}>
        <Text {...line} style={[styles.small, styles.names, ink]}>
          {card.cardholderName}
        </Text>
        {expiry && (
          <Text {...line} style={[styles.small, ink]}>
            {expiry}
          </Text>
        )}
      </View>
    </View>
  );
}

/** The place of a drawn card. */
export function CardVisualSkeleton() {
  const theme = useTheme();
  return <View style={[styles.card, { backgroundColor: theme.track, borderColor: theme.track }]} />;
}

const styles = StyleSheet.create({
  // A white card on a white page has an edge too.
  card: {
    borderWidth: 1,
    width: '100%',
    maxWidth: CARD_WIDTH,
    aspectRatio: CARD_RATIO,
    alignSelf: 'center',
    borderRadius: radius.card,
    overflow: 'hidden',
    padding: 21,
    justifyContent: 'space-between',
  },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  // The same height with nothing printed in it.
  foot: { minHeight: 18 },
  names: { flex: 1, minWidth: 0 },
  name: { fontSize: 17, lineHeight: 22, fontFamily: font.bold },
  small: { fontSize: 13, lineHeight: 18, fontFamily: font.semibold },
  number: { fontSize: 20, lineHeight: 26, fontFamily: font.semibold, letterSpacing: 2, fontVariant: ['tabular-nums'] },
  network: { fontSize: 16, lineHeight: 22, fontFamily: font.bold, fontStyle: 'italic', paddingRight: 2 },
});
