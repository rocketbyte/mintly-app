import { View } from 'react-native';
import { Text } from '@/components/primitives';
import { useMoney } from '@/hooks/use-money';
import { useTranslation } from '@/lib/i18n';
import type { TransactionTotals } from '@/types';

/** What everything that matches adds up to, page after page, each currency by itself. */
export function Totals({ totals, total }: { totals: TransactionTotals[] | null; total: number }) {
  const { t } = useTranslation();
  const money = useMoney();
  return (
    <View>
      <Text size="label" weight="medium" tone="dim">
        {t(total === 1 ? 'transactions.countOne' : 'transactions.count', { count: total })}
      </Text>
      {totals?.map(({ currency, income, expenses }) => (
        <Text key={currency} size="label" tone="dim" figures>
          {t('home.currencyTotals', { income: money(income, { currency }), expenses: money(expenses, { currency }) })}
        </Text>
      ))}
    </View>
  );
}
