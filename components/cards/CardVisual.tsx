import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { CHIP_COLORS, DEFAULT_CARD_COLOR, inkOn } from '@/constants/card-colors';
import { font } from '@/constants/theme';
import { expiryLabel } from '@/lib/card-form';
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

/**
 * A card drawn like the physical one. Only what the user entered is printed: a
 * missing detail leaves its place empty, and the hidden digits are dots. It is a
 * picture, so its letters keep their size; the page says the same in text.
 */
export function CardVisual({ card }: { card: CreditCard }) {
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
    <View style={[styles.card, { backgroundColor: color, borderColor: theme.hair }]} accessible role="img" aria-label={label.filter(Boolean).join(', ')}>
      <View>
        <Text {...line} style={[styles.name, ink]}>
          {card.name}
        </Text>
        {!!card.issuer && (
          <Text {...line} style={[styles.small, ink]}>
            {card.issuer}
          </Text>
        )}
      </View>
      <Svg width={40} height={30} viewBox="0 0 40 30">
        <Rect x={0.5} y={0.5} width={39} height={29} rx={5} fill={CHIP_COLORS.face} stroke={CHIP_COLORS.line} />
        <Path d="M0 10h13v10H0M40 10H27v10h13M13 0v30M27 0v30" stroke={CHIP_COLORS.line} fill="none" />
      </Svg>
      <Text {...line} style={[styles.number, ink]}>
        •••• •••• •••• {card.lastFour}
      </Text>
      <View style={styles.row}>
        <Text {...line} style={[styles.small, styles.holder, ink]}>
          {card.cardholderName}
        </Text>
        {expiry && (
          <Text {...line} style={[styles.small, ink]}>
            {expiry}
          </Text>
        )}
        {network && (
          <Text {...line} style={[styles.network, ink]}>
            {network}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // A white card on a white page.
  card: {
    borderWidth: 1,
    width: '100%',
    maxWidth: CARD_WIDTH,
    aspectRatio: CARD_RATIO,
    alignSelf: 'center',
    borderRadius: 18,
    overflow: 'hidden',
    padding: 22,
    justifyContent: 'space-between',
  },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  name: { fontSize: 18, fontFamily: font.semibold },
  small: { fontSize: 12, fontFamily: font.medium },
  holder: { flex: 1, minWidth: 0 },
  number: { fontSize: 19, fontFamily: font.medium, letterSpacing: 1, fontVariant: ['tabular-nums'] },
  network: { fontSize: 15, fontFamily: font.bold, fontStyle: 'italic', paddingRight: 2 },
});
