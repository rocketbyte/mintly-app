import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, IconButton, ListRow, Text } from '@/components/primitives';
import { CARD_PADDING } from '@/constants/theme';
import { useSaveCreditCard } from '@/hooks/use-credit-cards';
import { useMoney } from '@/hooks/use-money';
import { errorMessage } from '@/lib/api-error';
import { confirmDestructive } from '@/lib/confirm';
import { useTranslation } from '@/lib/i18n';
import type { CreditCard } from '@/types';
import { LoanForm } from './CardForm';
import type { LoanFormTarget } from './LoanFormSheet';

/** Purchases paid in instalments and other loans on the card. */
export function LoansCard({ card, canEdit }: { card: CreditCard; canEdit: boolean }) {
  const { t } = useTranslation();
  const money = useMoney();
  const save = useSaveCreditCard();
  const [form, setForm] = useState<LoanFormTarget | null>(null);
  if (card.loans.length === 0 && !canEdit) return null;

  const remove = (index: number) =>
    confirmDestructive(t('cards.deleteLoanConfirm'), t('common.delete'), t('common.cancel'), () =>
      save.mutate({ id: card.id, updates: { loans: card.loans.filter((_, i) => i !== index) } }),
    );

  return (
    <Card title={t('cards.loans')}>
      {card.loans.length > 0 ? (
        <View style={styles.list}>
          {card.loans.map((loan, index) => {
            const { paymentsBilled, outstanding, nextInstalment } = card.status.loans[index];
            const progress = t('cards.loanProgress', { billed: paymentsBilled, payments: loan.payments, outstanding: money(outstanding) });
            const next =
              nextInstalment && t('cards.loanNext', { amount: money(nextInstalment.principal + nextInstalment.interest) });
            return (
              <ListRow
                key={index}
                title={loan.name ?? t('cards.loan')}
                detail={[progress, next].filter(Boolean).join('\n')}
                divided={index > 0}
                end={
                  canEdit && (
                    <>
                      <IconButton icon="edit" label={t('cards.editLoan')} onPress={() => setForm({ card, index })} />
                      <IconButton icon="trash" tone="neg" label={t('cards.deleteLoan')} disabled={save.isPending} onPress={() => remove(index)} />
                    </>
                  )
                }
              />
            );
          })}
        </View>
      ) : (
        <Text size="label" tone="dim">
          {t('cards.noLoans')}
        </Text>
      )}
      {save.isError && (
        <Text size="label" tone="neg" role="alert">
          {errorMessage(save.error, t)}
        </Text>
      )}
      {canEdit && (
        <>
          <Button kind="secondary" icon="plus" label={t('cards.addLoan')} onPress={() => setForm({ card, index: null })} />
          <LoanForm target={form} onClose={() => setForm(null)} />
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  // The rows bring their own space at the sides.
  list: { marginHorizontal: -CARD_PADDING },
});
