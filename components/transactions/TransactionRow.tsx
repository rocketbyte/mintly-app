import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Icon, type IconName } from '@/components/icons';
import { Badge, INSIDE, RowLine, Text } from '@/components/primitives';
import { pressStyle } from '@/components/primitives/press';
import { CARD_PADDING, space } from '@/constants/theme';
import { useDayLabel } from '@/hooks/use-day-label';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { isCardPayment } from '@/lib/card-figures';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import { dayIn } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import { useAppStore } from '@/store';
import type { Transaction } from '@/types';

interface TransactionRowProps {
  transaction: Transaction;
  /** The card or the account, where the list tells how each one was paid. */
  paidWith?: string;
  /** The day, where no heading above says it. */
  showDay?: boolean;
  divided?: boolean;
  /** On the page itself, with its margins, and not in a card. */
  flat?: boolean;
}

/** One transaction in a list; a tap opens it. */
export const TransactionRow = memo(function TransactionRow({ transaction: tx, paidWith, showDay, divided, flat }: TransactionRowProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const categoryLabel = useCategoryLabel();
  const { timezone } = useWalletSettings();
  const open = useAppStore((s) => s.openTransactionSheet);

  const isPayment = isCardPayment(tx);
  const category = isPayment ? t('transactions.cardPayment') : categoryLabel(tx.category);
  // A date stays on one line.
  const day = showDay && dayLabel(dayIn(timezone, tx.transactionDate)).replaceAll(' ', '\u00a0');
  const amount = money(tx.amount, { currency: tx.currency, sign: true });

  return (
    <Pressable
      role="button"
      onPress={() => open({ mode: 'view', id: tx.id })}
      {...INSIDE}
      style={(state) => [styles.row, flat && styles.flat, pressStyle(state, flat ? theme.card : theme.field)]}
    >
      {divided && <RowLine hasStart inset={flat ? space.lg : undefined} />}
      <CategoryBadge category={tx.category} />
      <View style={styles.text}>
        <Text weight="semibold" numberOfLines={2} style={styles.wrap}>
          {tx.merchant}
        </Text>
        <View style={styles.detail}>
          <Marks transaction={tx} />
          <Text size="label" tone="dim" style={styles.when}>
            {[category, paidWith, day].filter(Boolean).join(' · ')}
          </Text>
        </View>
        {tx.needsReview && <Badge kind="warning" icon="warning" label={t('transactions.needsReview')} />}
      </View>
      <Text weight="bold" figures tone={tx.amount > 0 && !isPayment ? 'pos' : 'ink'} style={styles.amount}>
        {amount}
      </Text>
    </Pressable>
  );
});

/** What repeats, as icons with a name. */
export function Marks({ transaction: { isFixedExpense, isRecurrent } }: { transaction: Transaction }) {
  const { t } = useTranslation();
  return (
    <>
      {isFixedExpense && <Mark icon="repeat" label={t('transactions.fixed')} />}
      {isRecurrent && <Mark icon="recurring" label={t('transactions.recurrent')} />}
    </>
  );
}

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
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'flex-end',
    columnGap: space.md,
    rowGap: 2,
    minHeight: 64,
    paddingHorizontal: CARD_PADDING,
    paddingVertical: space.sm,
  },
  flat: { paddingHorizontal: space.lg },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 110, minWidth: 0, gap: 2 },
  wrap: { overflowWrap: 'anywhere' } as object,
  when: { flexShrink: 1 },
  detail: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  amount: { textAlign: 'right' },
});
