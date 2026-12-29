import { StyleSheet, View } from 'react-native';
import { Button, Card, Figure, Notice, Sheet, Text } from '@/components/primitives';
import { SwitchRow } from '@/components/primitives/Choice';
import { CategoryBadge } from '@/components/CategoryBadge';
import { space } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { useDeleteTransaction, useUpdateTransaction } from '@/hooks/use-transactions';
import { useWalletContext } from '@/hooks/use-wallets';
import { errorMessage } from '@/lib/api-error';
import { isCardPayment } from '@/lib/card-figures';
import { confirmDestructive } from '@/lib/confirm';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import { dayIn, formatLongDay, timeIn } from '@/lib/period';
import { useAppStore } from '@/store';
import type { Transaction, TransactionUpdate } from '@/types';

interface TransactionDetailProps {
  transaction: Transaction;
  visible: boolean;
  onClose: () => void;
}

export function TransactionDetail({ transaction: tx, visible, onClose }: TransactionDetailProps) {
  const { t, language } = useTranslation();
  const money = useMoney();
  const today = useToday();
  const categoryLabel = useCategoryLabel();
  const { timezone } = useWalletSettings();
  const { isReadOnly } = useWalletContext();
  const cards = useCreditCards().data ?? [];
  const openSheet = useAppStore((s) => s.openTransactionSheet);
  const update = useUpdateTransaction();
  const remove = useDeleteTransaction();

  const isPayment = isCardPayment(tx);
  const card = cards.find(({ id }) => id === tx.creditCardId);
  const failure = update.error ?? remove.error;
  const change = (patch: TransactionUpdate) => update.mutate({ id: tx.id, patch });
  const edit = () => openSheet({ mode: 'edit', id: tx.id });

  const facts = [
    [t('transactions.day'), `${formatLongDay(dayIn(timezone, tx.transactionDate), language, today)}, ${timeIn(timezone, tx.transactionDate)}`],
    [t('filters.category'), isPayment ? t('transactions.cardPayment') : categoryLabel(tx.category)],
    [t('transactions.card'), card && `${card.name} · ${card.lastFour}`],
    [t('transactions.account'), tx.account],
    [t('transactions.source'), t(`transactions.sources.${tx.source}`)],
    [t('transactions.note'), tx.note],
  ].filter(([, value]) => !!value);

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={t('transactions.one')}
      footer={
        !isReadOnly && (
          <>
            <Button kind="danger" icon="trash" label={t('common.delete')} busy={remove.isPending} style={styles.action}
              onPress={() =>
                confirmDestructive(
                  t('transactions.deleteMessage', { merchant: tx.merchant }),
                  t('common.delete'),
                  t('common.cancel'),
                  () => remove.mutate(tx.id, { onSuccess: onClose }),
                )
              }
            />
            <Button icon="edit" label={t('common.edit')} onPress={edit} style={styles.action} />
          </>
        )
      }
    >
      <View style={styles.head}>
        <CategoryBadge category={tx.category} size={48} />
        <Text weight="semibold" style={styles.merchant}>
          {tx.merchant}
        </Text>
      </View>
      <Figure tone={tx.amount > 0 && !isPayment ? 'pos' : 'ink'}>{money(tx.amount, { currency: tx.currency, sign: true })}</Figure>

      {failure && <Notice kind="bad" live>{errorMessage(failure, t)}</Notice>}
      {tx.needsReview && (
        <Notice
          kind="warning"
          title={t('transactions.needsReview')}
          actions={
            !isReadOnly && (
              <>
                <Button icon="check" label={t('transactions.confirm')} busy={update.isPending} onPress={() => change({ needsReview: false })} />
                <Button kind="secondary" label={t('common.edit')} onPress={edit} />
              </>
            )
          }
        >
          {t('transactions.reviewBody')}
        </Notice>
      )}
      {isPayment && <Notice kind="neutral">{t('cards.payingIsNotSpending')}</Notice>}

      <Card>
        {facts.map(([name, value]) => (
          <View key={name}>
            <Text size="label" tone="dim">
              {name}
            </Text>
            <Text style={styles.wrap}>{value}</Text>
          </View>
        ))}
      </Card>

      {!isReadOnly && (
        <Card>
          {tx.amount < 0 && !isPayment && (
            <SwitchRow
              title={t('transactions.fixed')}
              detail={t('transactions.fixedHelp')}
              value={tx.isFixedExpense}
              onChange={(isFixedExpense) => change({ isFixedExpense })}
            />
          )}
          <SwitchRow
            title={t('transactions.recurrent')}
            detail={t('transactions.recurrentHelp')}
            value={tx.isRecurrent}
            onChange={(isRecurrent) => change({ isRecurrent })}
          />
        </Card>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  merchant: { flex: 1, minWidth: 0, overflowWrap: 'anywhere' } as object,
  wrap: { overflowWrap: 'anywhere' } as object,
  action: { flexGrow: 1 },
});
