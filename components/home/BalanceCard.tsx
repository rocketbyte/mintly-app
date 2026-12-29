import { StyleSheet, View } from 'react-native';
import { Card, Stat, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useMoney } from '@/hooks/use-money';
import { balanceLines } from '@/lib/dashboard-figures';
import { useTranslation } from '@/lib/i18n';
import type { Loaded } from './SpentCard';

/** The income and what is left, or how much over, in one line. What was spent stands above, and is not said again. */
export function BalanceCard({ summary, figures: { balance, cardCosts } }: Loaded) {
  const { t } = useTranslation();
  const money = useMoney();
  const lines = balanceLines(summary, balance);
  if (lines.length === 0) return null;
  const inOrder = [...lines.filter(({ label }) => label === 'income'), ...lines.filter(({ label }) => label !== 'income')];

  return (
    <Card>
      <View style={styles.flow}>
        {inOrder.map(({ label, amount }) => (
          <Stat key={label} label={t(`dashboard.${label}`)} value={money(amount)} />
        ))}
      </View>
      {lines[0].label === balance.label && cardCosts > 0 && (
        <Text size="label" tone="dim">
          {t('dashboard.cardCosts', { amount: money(cardCosts) })}
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  flow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg, rowGap: space.sm },
});
