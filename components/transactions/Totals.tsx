import { StyleSheet, View } from 'react-native';
import { Card, Stat, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useMoney } from '@/hooks/use-money';
import { useTranslation } from '@/lib/i18n';
import type { TransactionTotals } from '@/types';

/** What everything that matches adds up to, page after page, each currency by itself. */
export function Totals({ totals, total }: { totals: TransactionTotals[] | null; total: number }) {
  const { t } = useTranslation();
  const money = useMoney();
  return (
    <Card>
      <Text size="label" weight="medium" tone="dim">
        {t(total === 1 ? 'transactions.countOne' : 'transactions.count', { count: total })}
      </Text>
      {totals?.map(({ currency, income, expenses }) => (
        <View key={currency} style={styles.currency}>
          <Stat label={t('dashboard.income')} value={money(income, { currency })} />
          <Stat label={t('dashboard.expenses')} value={money(expenses, { currency })} />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  currency: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.xl, rowGap: space.sm },
});
