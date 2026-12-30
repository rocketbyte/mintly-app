import { StyleSheet, View } from 'react-native';
import { Icon, type IconName } from '@/components/icons';
import { Button, Figure, ListRow, Notice, Sheet, Text } from '@/components/primitives';
import { SwitchRow } from '@/components/primitives/Choice';
import { MiniCard } from '@/components/cards/MiniCard';
import { CategoryBadge } from '@/components/CategoryBadge';
import { CARD_PADDING, space } from '@/constants/theme';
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

  const isEditable = !isReadOnly;
  const facts: { icon: IconName; name: string; value: string | false | null | undefined; isEditable?: boolean }[] = [
    { icon: 'category', name: t('filters.category'), value: isPayment ? t('transactions.cardPayment') : categoryLabel(tx.category), isEditable },
    { icon: 'card', name: t('transactions.card'), value: card && `${card.name} · ${card.lastFour}`, isEditable },
    { icon: 'bank', name: t('transactions.account'), value: tx.account },
    { icon: 'receipt', name: t('transactions.source'), value: t(`transactions.sources.${tx.source}`) },
    { icon: 'edit', name: t('transactions.note'), value: tx.note, isEditable },
  ];

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={tx.merchant}
      footer={
        isEditable && (
          <>
            <Button label={t('common.edit')} onPress={edit} style={styles.edit} />
            <Button
              kind="danger"
              icon="trash"
              label={t('common.delete')}
              busy={remove.isPending}
              style={styles.remove}
              onPress={() =>
                confirmDestructive(
                  t('transactions.deleteMessage', { merchant: tx.merchant }),
                  t('common.delete'),
                  t('common.cancel'),
                  () => remove.mutate(tx.id, { onSuccess: onClose }),
                )
              }
            />
          </>
        )
      }
    >
      <View style={styles.head}>
        <CategoryBadge category={tx.category} size={48} />
        <View style={styles.amount}>
          <Figure size="figure" tone={tx.amount > 0 && !isPayment ? 'pos' : 'ink'}>
            {money(tx.amount, { currency: tx.currency, sign: true })}
          </Figure>
          <Text size="label" tone="dim">
            {`${formatLongDay(dayIn(timezone, tx.transactionDate), language, today)}, ${timeIn(timezone, tx.transactionDate)}`}
          </Text>
        </View>
      </View>

      {failure && <Notice kind="bad" live>{errorMessage(failure, t)}</Notice>}
      {tx.needsReview && (
        <Notice
          kind="warning"
          title={t('transactions.needsReview')}
          actions={
            isEditable && (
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

      <View style={styles.facts}>
        {facts
          .filter(({ value }) => !!value)
          .map((fact, index) => (
            <ListRow
              key={fact.name}
              title={fact.name}
              start={fact.icon === 'card' ? <MiniCard card={card} /> : <Icon name={fact.icon} tone="dim" />}
              value={fact.value || undefined}
              divided={index > 0}
              // Each opens the form where it is changed.
              onPress={fact.isEditable ? edit : undefined}
            />
          ))}
      </View>

      {isEditable && (
        <View>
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
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  amount: { flex: 1, minWidth: 0 },
  // The rows bring their own space at the sides.
  facts: { marginHorizontal: -CARD_PADDING },
  edit: { flexGrow: 1 },
  remove: { minHeight: 50 },
});
