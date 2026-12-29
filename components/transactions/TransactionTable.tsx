import { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Icon } from '@/components/icons';
import { Badge, RowLine, Text } from '@/components/primitives';
import { radius, space, TOUCH } from '@/constants/theme';
import { useDayLabel } from '@/hooks/use-day-label';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { isCardPayment } from '@/lib/card-figures';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import { dayIn } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import type { TransactionSort } from '@/lib/transaction-filters';
import { useAppStore } from '@/store';
import type { Transaction } from '@/types';
import { Marks } from './TransactionRow';

/** Where each value starts, the same in the headings and in every row. */
const COLUMNS = StyleSheet.create({
  name: { flex: 3, minWidth: 0 },
  category: { flex: 2, minWidth: 0 },
  paidWith: { flex: 2, minWidth: 0 },
  date: { width: 104 },
  amount: { width: 136, alignItems: 'flex-end' },
});

/** The names of the columns. Those of the date and the amount change the order. */
export function TableHeadings({ sort, onSort }: { sort: TransactionSort; onSort: (sort: TransactionSort) => void }) {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <View role="row" style={[styles.headings, { borderBottomColor: theme.hair }]}>
      <View role="columnheader" style={COLUMNS.name}>
        <Heading>{t('transactions.name')}</Heading>
      </View>
      <View role="columnheader" style={COLUMNS.category}>
        <Heading>{t('filters.category')}</Heading>
      </View>
      <View role="columnheader" style={COLUMNS.paidWith}>
        <Heading>{t('filters.paidWith')}</Heading>
      </View>
      <SortHeading by="date" label={t('transactions.day')} sort={sort} onSort={onSort} />
      <SortHeading by="amount" label={t('transactions.amount')} sort={sort} onSort={onSort} />
    </View>
  );
}

const Heading = ({ children }: { children: ReactNode }) => (
  <Text size="label" weight="medium" tone="dim">
    {children}
  </Text>
);

interface SortHeadingProps {
  by: 'date' | 'amount';
  label: string;
  sort: TransactionSort;
  onSort: (sort: TransactionSort) => void;
}

/** The first press puts the newest or the largest first, the second one turns it around. */
function SortHeading({ by, label, sort, onSort }: SortHeadingProps) {
  const isDown = sort === `-${by}`;
  const isUp = sort === by;
  return (
    <View role="columnheader" {...{ 'aria-sort': isDown ? 'descending' : isUp ? 'ascending' : 'none' }} style={COLUMNS[by]}>
      <Pressable role="button" onPress={() => onSort(isDown ? by : `-${by}`)} style={styles.sort}>
        <Text size="label" weight={isDown || isUp ? 'semibold' : 'medium'} tone={isDown || isUp ? 'accent' : 'dim'}>
          {label}
        </Text>
        {(isDown || isUp) && <Icon name={isDown ? 'down' : 'up'} size={16} tone="accent" />}
      </Pressable>
    </View>
  );
}

interface TableRowProps {
  transaction: Transaction;
  paidWith?: string;
  divided: boolean;
}

/** One transaction; its name is the button that opens it, and a click anywhere on the row does the same. */
export const TableRow = memo(function TableRow({ transaction: tx, paidWith, divided }: TableRowProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const categoryLabel = useCategoryLabel();
  const { timezone } = useWalletSettings();
  const openSheet = useAppStore((s) => s.openTransactionSheet);
  const open = () => openSheet({ mode: 'view', id: tx.id });
  const isPayment = isCardPayment(tx);
  return (
    <Pressable
      role="row"
      tabIndex={-1}
      onPress={open}
      style={(state) => [styles.row, (state.pressed || (state as { hovered?: boolean }).hovered) && { backgroundColor: theme.field }]}
    >
      {divided && <RowLine hasStart inset={space.lg} />}
      <View role="cell" style={[COLUMNS.name, styles.name]}>
        <CategoryBadge category={tx.category} />
        <View style={styles.nameText}>
          <Pressable role="button" onPress={open} style={styles.open}>
            <Text weight="medium" numberOfLines={2} style={styles.wrap}>
              {tx.merchant}
            </Text>
          </Pressable>
          {tx.needsReview && <Badge kind="warning" icon="warning" label={t('transactions.needsReview')} />}
        </View>
        <Marks transaction={tx} />
      </View>
      <View role="cell" style={COLUMNS.category}>
        <Text size="label" tone="dim">
          {isPayment ? t('transactions.cardPayment') : categoryLabel(tx.category)}
        </Text>
      </View>
      <View role="cell" style={COLUMNS.paidWith}>
        <Text size="label" tone="dim" numberOfLines={2} style={styles.wrap}>
          {paidWith}
        </Text>
      </View>
      <View role="cell" style={COLUMNS.date}>
        <Text size="label" tone="dim">
          {dayLabel(dayIn(timezone, tx.transactionDate))}
        </Text>
      </View>
      <View role="cell" style={COLUMNS.amount}>
        <Text weight="semibold" figures tone={tx.amount > 0 && !isPayment ? 'pos' : 'ink'} style={styles.amount}>
          {money(tx.amount, { currency: tx.currency, sign: true })}
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  headings: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginHorizontal: space.lg, borderBottomWidth: 1 },
  sort: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minWidth: TOUCH, minHeight: TOUCH },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 60,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.tile,
  },
  name: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  nameText: { flexShrink: 1, minWidth: 0, alignItems: 'flex-start', gap: 2 },
  open: { maxWidth: '100%', minWidth: TOUCH, minHeight: TOUCH, justifyContent: 'center' },
  wrap: { overflowWrap: 'anywhere' } as object,
  amount: { textAlign: 'right' },
});
