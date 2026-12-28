import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Figure, ProgressBar, Stat, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import type { useDashboardData } from '@/hooks/use-dashboard-data';
import { useMoney } from '@/hooks/use-money';
import { useWalletContext } from '@/hooks/use-wallets';
import { useTranslation } from '@/lib/i18n';

type Dashboard = ReturnType<typeof useDashboardData>;

interface BalanceCardProps {
  summary: NonNullable<Dashboard['summary']>;
  figures: NonNullable<Dashboard['figures']>;
}

/** What is left, or how much over, and how much of the budget is used. */
export function BalanceCard({ summary, figures }: BalanceCardProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const { isReadOnly } = useWalletContext();
  const { balance, budgetFill, cardCosts } = figures;
  const { income, expenses } = summary.cashFlow;
  const limit = summary.budget?.total;

  return (
    <Card>
      <View>
        <Text size="label" weight="medium" tone="dim" heading={2}>
          {t(`dashboard.${balance.label}`)}
        </Text>
        <Figure tone={balance.isNegative ? 'neg' : 'ink'}>{money(balance.amount)}</Figure>
        {balance.net !== null && (
          <Text size="label" tone="dim">
            {t('dashboard.netIs', { amount: money(balance.net) })}
          </Text>
        )}
        {cardCosts > 0 && (
          <Text size="label" tone="dim">
            {t('dashboard.cardCosts', { amount: money(cardCosts) })}
          </Text>
        )}
      </View>

      {budgetFill && (
        <View style={styles.bar}>
          <ProgressBar
            percent={budgetFill.percent}
            kind={budgetFill.isOver ? 'bad' : 'good'}
            label={t('dashboard.budgetUsedLabel')}
          />
          <Text size="label" tone="dim">
            {limit
              ? t('dashboard.budgetUsedOf', { percent: Math.round(budgetFill.percent), limit: money(limit) })
              : t('dashboard.budgetUsed', { percent: Math.round(budgetFill.percent) })}
          </Text>
        </View>
      )}

      <View style={styles.flow}>
        <Stat label={t('dashboard.income')} value={money(income)} />
        <Stat label={t('dashboard.expenses')} value={money(expenses)} />
      </View>

      {!budgetFill && !isReadOnly && (
        <Button kind="secondary" icon="plan" label={t('dashboard.setBudget')} onPress={() => router.navigate('/budget')} />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  bar: { gap: space.xs },
  flow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.xl, rowGap: space.sm },
});
