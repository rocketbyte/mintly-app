import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Rect } from 'react-native-svg';

import { expiryLabel } from '@/lib/card-form';
import { useTranslation } from '@/lib/i18n';
import type { CardNetwork, CreditCard } from '@/types';

/** Width ÷ height of a physical card (ISO/IEC 7810 ID-1). */
const CARD_RATIO = 85.6 / 53.98;

export const DEFAULT_CARD_COLOR = '#33413B';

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

/** White, or near-black when the card's own colour is light. */
function inkOn(color: string): string {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.18 ? '#12261E' : '#FFFFFF';
}

/**
 * A card drawn like the physical one. Only what the user entered is printed:
 * a missing detail leaves its place empty, and the hidden digits are dots.
 */
export function CardVisual({ card }: { card: CreditCard }) {
  const { t } = useTranslation();
  const color = card.color ?? DEFAULT_CARD_COLOR;
  const ink = inkOn(color);
  const network = card.network === 'other' ? null : NETWORK_NAMES[card.network];
  const expiry = expiryLabel(card.expiry);
  const label = [
    t('cards.cardLabel', { name: card.name, lastFour: card.lastFour }),
    network,
    card.issuer,
    card.cardholderName,
    expiry && `${t('cards.expires')} ${expiry}`,
  ];

  return (
    <View
      style={[styles.card, { backgroundColor: color }]}
      accessible
      role="img"
      aria-label={label.filter(Boolean).join(', ')}
    >
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0.14)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.row}>
        <View style={styles.shrink}>
          <Text style={[styles.name, { color: ink }]} numberOfLines={1}>{card.name}</Text>
          {!!card.issuer && <Text style={[styles.small, { color: ink }]} numberOfLines={1}>{card.issuer}</Text>}
        </View>
      </View>

      <Chip />

      <Text style={[styles.number, { color: ink }]} numberOfLines={1} adjustsFontSizeToFit>
        ••••  ••••  ••••  {card.lastFour}
      </Text>

      <View style={styles.row}>
        <Text style={[styles.holder, styles.shrink, { color: ink }]} numberOfLines={1}>
          {card.cardholderName}
        </Text>
        {expiry && (
          <View>
            <Text style={[styles.tiny, { color: ink }]}>{t('cards.expires')}</Text>
            <Text style={[styles.expiry, { color: ink }]}>{expiry}</Text>
          </View>
        )}
        {network && <Text style={[styles.network, { color: ink }]} numberOfLines={1}>{network}</Text>}
      </View>
    </View>
  );
}

function Chip() {
  return (
    <Svg width={40} height={30} viewBox="0 0 40 30">
      <Rect x={0.5} y={0.5} width={39} height={29} rx={5} fill="#D9BE7C" stroke="#A98F4E" />
      <Path d="M0 10h13v10H0M40 10H27v10h13M13 0v30M27 0v30" stroke="#A98F4E" fill="none" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 360,
    aspectRatio: CARD_RATIO,
    alignSelf: 'center',
    borderRadius: 16,
    overflow: 'hidden',
    padding: 20,
    justifyContent: 'space-between',
  },
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 },
  shrink: { flexShrink: 1, flexGrow: 1, minWidth: 0 },
  name: { fontSize: 17, fontFamily: 'InterSemiBold', letterSpacing: -0.3 },
  small: { fontSize: 12, fontFamily: 'Inter', marginTop: 1 },
  number: { fontSize: 19, fontFamily: 'JetBrainsMonoMedium' },
  holder: { fontSize: 13, fontFamily: 'InterMedium', textTransform: 'uppercase', letterSpacing: 0.6 },
  tiny: { fontSize: 8, fontFamily: 'InterSemiBold', letterSpacing: 0.6 },
  expiry: { fontSize: 13, fontFamily: 'JetBrainsMonoMedium' },
  network: { fontSize: 16, fontFamily: 'InterBold', fontStyle: 'italic', flexShrink: 0 },
});
