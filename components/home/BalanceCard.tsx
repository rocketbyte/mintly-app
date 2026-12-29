import { StyleSheet, View } from 'react-native';
import { Card, Figure, Stat, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useMoney } from '@/hooks/use-money';
import { balanceLines } from '@/lib/dashboard-figures';
import { useTranslation } from '@/lib/i18n';
import type { Loaded } from './SpentCard';

/** What is left, or how much over, and the income it comes from. What was spent stands above, and is not said again. */
export function BalanceCard({ summary, figures: { balance, cardCosts } }: Loaded) {
  const { t } = useTranslation();
  const money = useMoney();
  const [lead, ...others] = balanceLines(summary, balance);
  if (!lead) return null;

  return (
    <Card>
      <View>
        <Text size="label" weight="medium" tone="dim" heading={2}>
          {t(`dashboard.${lead.label}`)}
        </Text>
        <Figure size="figure">{money(lead.amount)}</Figure>
      </View>
      {others.length > 0 && (
        <View style={styles.flow}>
          {others.map(({ label, amount }) => (
            <Stat key={label} label={t(`dashboard.${label}`)} value={money(amount)} />
          ))}
        </View>
      )}
      {lead.label === balance.label && cardCosts > 0 && (
        <Text size="label" tone="dim">
          {t('dashboard.cardCosts', { amount: money(cardCosts) })}
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  flow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.xl, rowGap: space.sm },
});
