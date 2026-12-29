import { StyleSheet, View } from 'react-native';
import { Card, Figure, Stat, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useMoney } from '@/hooks/use-money';
import { leftOf } from '@/lib/dashboard-figures';
import { useTranslation } from '@/lib/i18n';
import type { Loaded } from './SpentCard';

/** What is left, or how much over, and the income it comes from. What was spent stands above. */
export function BalanceCard({ summary, figures: { balance, cardCosts } }: Loaded) {
  const { t } = useTranslation();
  const money = useMoney();
  const { income, expenses, net } = summary.cashFlow;
  const limit = summary.budget?.total;
  // How much over the budget was already said with what was spent.
  const isRepeated = balance.label === 'overBudget' && !!limit && balance.amount === -leftOf(limit, expenses);
  const lead = isRepeated ? { label: 'incomeMinusExpenses' as const, amount: net } : balance;

  return (
    <Card>
      <View>
        <Text size="label" weight="medium" tone="dim" heading={2}>
          {t(`dashboard.${lead.label}`)}
        </Text>
        <Figure size="figure">{money(lead.amount)}</Figure>
      </View>
      <View style={styles.flow}>
        <Stat label={t('dashboard.income')} value={money(income)} />
        {!isRepeated && balance.net !== null && <Stat label={t('dashboard.incomeMinusExpenses')} value={money(balance.net)} />}
      </View>
      {!isRepeated && cardCosts > 0 && (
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
