import { StyleSheet, View } from 'react-native';
import { Card, Skeleton, Text } from '@/components/primitives';
import { useMoney } from '@/hooks/use-money';
import { balanceLines } from '@/lib/dashboard-figures';
import { useTranslation } from '@/lib/i18n';
import type { Loaded } from './SpentCard';

/** The income and what is left, or how much over, beside each other. What was spent stands above, and is not said again. */
export function BalanceCard({ summary, figures: { balance, cardCosts } }: Loaded) {
  const { t } = useTranslation();
  const money = useMoney();
  const lines = balanceLines(summary, balance);
  if (lines.length === 0) return null;
  const inOrder = [...lines.filter(({ label }) => label === 'income'), ...lines.filter(({ label }) => label !== 'income')];

  return (
    <View style={styles.flow}>
      {inOrder.map(({ label, amount }) => (
        <Card key={label} style={styles.one}>
          <Text size="label" tone="dim">
            {t(`dashboard.${label}`)}
          </Text>
          <Text size="amount" weight="bold" figures>
            {money(amount, { whole: true })}
          </Text>
          {label === balance.label && cardCosts > 0 && (
            <Text size="label" tone="dim" style={styles.note}>
              {t('dashboard.cardCosts', { amount: money(cardCosts) })}
            </Text>
          )}
        </Card>
      ))}
    </View>
  );
}

export function BalanceSkeleton() {
  return (
    <View style={styles.flow}>
      {[0, 1].map((index) => (
        <Card key={index} style={styles.one}>
          <Skeleton width={64} text="label" />
          <Skeleton width={110} text="amount" />
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flow: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  // Beside each other while both amounts fit in one line.
  one: { flexGrow: 1, minWidth: 136, maxWidth: '100%', paddingVertical: 16, gap: 0 },
  // As wide as the amount makes its card, never wider.
  note: { width: 0, minWidth: '100%' },
});
