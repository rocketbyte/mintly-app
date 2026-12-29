import { View } from 'react-native';
import { Text } from '@/components/primitives';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { useTranslation } from '@/lib/i18n';
import type { TransactionTotals } from '@/types';

/** How many match, on every page of them, and what was spent; each other currency on a line of its own. */
export function Totals({ totals, total }: { totals: TransactionTotals[] | null; total: number }) {
  const { t } = useTranslation();
  const money = useMoney();
  const { currency: own } = useWalletSettings();
  const describe = ({ currency, income, expenses }: TransactionTotals) => {
    if (expenses > 0) return t('transactions.spent', { amount: money(expenses, { currency }) });
    return income > 0 ? t('transactions.cameIn', { amount: money(income, { currency }) }) : null;
  };
  const count = t(total === 1 ? 'transactions.countOne' : 'transactions.count', { count: total });
  const ownTotals = totals?.find(({ currency }) => currency === own);
  const lines = [
    [count, ownTotals && describe(ownTotals)].filter(Boolean).join(' · '),
    ...(totals ?? []).filter((row) => row !== ownTotals).map(describe),
  ];
  return (
    <View role="status" style={{ flexShrink: 1 }}>
      {lines.map(
        (line) =>
          line && (
            <Text key={line} size="label" tone="dim" figures>
              {line}
            </Text>
          ),
      )}
    </View>
  );
}
