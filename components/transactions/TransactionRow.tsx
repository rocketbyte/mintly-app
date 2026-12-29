import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Icon, type IconName } from '@/components/icons';
import { Badge, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useDayLabel } from '@/hooks/use-day-label';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { isCardPayment } from '@/lib/card-figures';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import { dayIn, timeIn } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import { useAppStore } from '@/store';
import type { Transaction } from '@/types';

interface TransactionRowProps {
  transaction: Transaction;
  /** The day, where no heading above says it. */
  showDay?: boolean;
  divided?: boolean;
}

/** One transaction in a list; a tap opens it. */
export const TransactionRow = memo(function TransactionRow({ transaction: tx, showDay, divided }: TransactionRowProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const categoryLabel = useCategoryLabel();
  const { timezone } = useWalletSettings();
  const open = useAppStore((s) => s.openTransactionSheet);

  const isPayment = isCardPayment(tx);
  const category = isPayment ? t('transactions.cardPayment') : categoryLabel(tx.category);
  const when = showDay ? dayLabel(dayIn(timezone, tx.transactionDate)) : timeIn(timezone, tx.transactionDate);
  const amount = money(tx.amount, { currency: tx.currency, sign: true });

  return (
    <Pressable
      role="button"
      onPress={() => open({ mode: 'view', id: tx.id })}
      style={({ pressed }) => [
        styles.row,
        divided && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.hair },
        pressed && { backgroundColor: theme.field },
      ]}
    >
      <CategoryBadge category={tx.category} />
      <View style={styles.text}>
        <Text weight="medium" numberOfLines={2} style={styles.wrap}>
          {tx.merchant}
        </Text>
        <View style={styles.detail}>
          <Text size="label" tone="dim">
            {category} · {when}
          </Text>
          {tx.isFixedExpense && <Mark icon="pin" label={t('transactions.fixed')} />}
          {tx.isRecurrent && <Mark icon="repeat" label={t('transactions.recurrent')} />}
          {tx.creditCardId && !isPayment && <Mark icon="card" label={t('transactions.card')} />}
        </View>
        {tx.needsReview && <Badge kind="warning" icon="warning" label={t('transactions.needsReview')} />}
      </View>
      <Text weight="semibold" figures tone={tx.amount > 0 && !isPayment ? 'pos' : 'ink'} style={styles.amount}>
        {amount}
      </Text>
    </Pressable>
  );
});

function Mark({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View role="img" aria-label={label}>
      <Icon name={icon} size={14} tone="dim" />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    columnGap: space.md,
    rowGap: 2,
    minHeight: 64,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 110, minWidth: 0, gap: 2 },
  wrap: { overflowWrap: 'anywhere' } as object,
  detail: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.xs },
  amount: { textAlign: 'right' },
});
