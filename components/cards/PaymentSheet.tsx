import { useState } from 'react';
import { ErrorState, Loading, Sheet, Skeleton, Text } from '@/components/primitives';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { paymentOptions } from '@/lib/card-figures';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store';
import { PaymentChoice } from './PaymentPlanner';

/** Notes down a payment made to a card, over any page. */
export function PaymentSheet() {
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  const cardId = useAppStore((s) => s.payingCardId);
  const setPayingCard = useAppStore((s) => s.setPayingCard);
  const query = useCreditCards(cardId !== null);
  // What it showed stays while it moves away.
  const [last, setLast] = useState(cardId);
  if (cardId && cardId !== last) setLast(cardId);
  const card = query.data?.find(({ id }) => id === last);

  return (
    <Sheet
      visible={cardId !== null}
      onClose={() => setPayingCard(null)}
      title={card ? t('cards.payTitle', { name: card.name }) : t('add.payment')}
    >
      {card ? (
        paymentOptions(card.status).canPay ? (
          <PaymentChoice key={card.id} card={card} canRecord />
        ) : (
          <Text>
            {t('cards.nothingDue')}. {t('cards.nothingDueBody', { date: dayLabel(card.status.statement.nextClosingDate) })}
          </Text>
        )
      ) : query.isError ? (
        <ErrorState title={t('cards.loadError')} error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <Loading>
          <Skeleton height={48} />
          <Skeleton height={48} />
        </Loading>
      )}
    </Sheet>
  );
}
