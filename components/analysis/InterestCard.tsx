import { StyleSheet, View } from 'react-native';
import { InterestFigures, InterestFiguresSkeleton, InterestMark, useCalculatedText, useWillCharge } from '@/components/cards/interest';
import { MiniCard } from '@/components/cards/MiniCard';
import { Card, ListRow, Loading, Notice, SkeletonRows, Text } from '@/components/primitives';
import { CARD_PADDING, space } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useNearDayLabel } from '@/hooks/use-day-label';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { nextToPay, overdueSince, payChargeBy } from '@/lib/card-figures';
import { useTranslation } from '@/lib/i18n';
import { formatMonthName, monthOf } from '@/lib/period';
import type { CardInterestItem, MonthlyExpenses, ProjectedCard } from '@/types';

/** What the cards charged in a month and what they will charge if it is not paid, card by card. */
export function InterestCard({ data }: { data: MonthlyExpenses }) {
  const { t, language } = useTranslation();
  const money = useMoney();
  const dayLabel = useNearDayLabel();
  const today = useToday();
  const calculated = useCalculatedText()(data.cardInterest, data.month);
  const { items, projected } = data.cardInterest;

  const charged = items.filter(({ kind }) => kind === 'charged');
  const cards = [...(projected?.cards ?? [])].sort((a, b) => nextToPay(a).localeCompare(nextToPay(b)));
  const onlyCharged = charged.filter(({ cardId }) => !cards.some((card) => card.cardId === cardId));
  const nameOf = (month: string) => formatMonthName(`${month}-01`, language, today);
  const next = cards.flatMap((card) => card.charges.map(({ closingDate }) => monthOf(closingDate))).find((month) => month !== data.month);

  return (
    <Card title={t('interest.title')}>
      <Text size="label" tone="dim" style={styles.under}>
        {t('interest.under')}
      </Text>
      <InterestFigures
        calculated={calculated}
        projected={projected ? { value: money(projected.total), detail: t(projected.total > 0 ? 'interest.ifUnpaid' : 'interest.nothing') } : null}
      />
      {cards.length + onlyCharged.length > 0 && (
        <View style={styles.rows}>
          {cards.map((card, index) => (
            <CardRow
              key={card.cardId}
              card={card}
              asOf={projected!.asOf}
              charged={charged.filter(({ cardId }) => cardId === card.cardId)}
              divided={index > 0}
            />
          ))}
          {onlyCharged.map((item, index) => (
            <ChargedRow key={item.cardId + item.closingDate} item={item} divided={cards.length + index > 0} />
          ))}
        </View>
      )}
      {projected && projected.total > 0 && <Avoided total={projected.total} evenIfPaid={projected.evenIfPaid} />}
      {projected && projected.total > 0 && (
        <Text size="caption" tone="dim">
          {[t('interest.basis', { date: dayLabel(projected.asOf) }), next && t('interest.later', { next: nameOf(next), month: nameOf(data.month) })]
            .filter(Boolean)
            .join(' ')}
        </Text>
      )}
    </Card>
  );
}

function Avoided({ total, evenIfPaid }: { total: number; evenIfPaid: number }) {
  const { t } = useTranslation();
  const money = useMoney();
  const avoided = Math.round((total - evenIfPaid) * 100) / 100;
  if (evenIfPaid <= 0) return <Notice kind="good">{t('interest.avoids', { amount: money(total) })}</Notice>;
  if (avoided <= 0) return <Notice kind="neutral">{t('interest.avoidsNone', { amount: money(total) })}</Notice>;
  return <Notice kind="good">{t('interest.avoidsPart', { amount: money(avoided), rest: money(evenIfPaid) })}</Notice>;
}

interface CardRowProps {
  card: ProjectedCard;
  asOf: string;
  charged: CardInterestItem[];
  divided: boolean;
}

/** One card: what it owes, by when to pay, and each charge with its date. */
function CardRow({ card, asOf, charged, divided }: CardRowProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useNearDayLabel();
  const today = useToday();
  const willCharge = useWillCharge();
  const known = useCreditCards().data?.find(({ id }) => id === card.cardId);
  const { cardId, name, balance, unbilled, toPayNow, bill, charges, evenIfPaid, loanInterest } = card;

  const asks =
    toPayNow.amount > 0
      ? toPayNow.dueDate <= asOf
        ? t('interest.payToday', { amount: money(toPayNow.amount) })
        : t('interest.payBy', { amount: money(toPayNow.amount), date: dayLabel(toPayNow.dueDate) })
      : !bill.isClosed && t('interest.closes', { closing: dayLabel(bill.closingDate), date: dayLabel(bill.dueDate) });
  const since = known ? overdueSince(known.status.statement, today) : toPayNow.dueDate;
  const notes = [
    // What was bought after a bill closed is not in what it asks for.
    bill.isClosed && unbilled > 0 && t('interest.unbilled', { amount: money(unbilled), date: dayLabel(charges.at(-1)!.closingDate) }),
    evenIfPaid > 0 && t('interest.evenIfPaid', { amount: money(evenIfPaid) }),
    loanInterest > 0 && t('unpaid.loan', { amount: money(loanInterest) }),
  ].filter((note) => note !== false);

  return (
    <View>
      <ListRow
        title={name}
        start={<MiniCard card={known} />}
        divided={divided}
        href={{ pathname: '/cards/[id]', params: { id: cardId } }}
        detail={
          <>
            {toPayNow.isOverdue && (
              <Text size="label" weight="semibold" tone="neg">
                {since ? t('cards.overdueSince', { date: dayLabel(since) }) : t('cards.someOverdue')}
              </Text>
            )}
            <Text size="label" tone="dim">
              {[t('interest.owe', { amount: money(balance) }), asks].filter(Boolean).join(' · ')}
            </Text>
          </>
        }
      />
      <View style={styles.charges}>
        {charged.map(({ amount, closingDate }) => (
          <Charge key={closingDate} label={t(closingDate > today ? 'interest.willCharge' : 'interest.charged', { date: dayLabel(closingDate) })} amount={amount} />
        ))}
        {charges.map(({ closingDate, interest, fees }) => {
          const by = payChargeBy(card, closingDate, asOf);
          return (
            <View key={closingDate} style={styles.charge}>
              {/* The date to pay is above when it is the same. */}
              {interest > 0 && <Charge isProjected label={willCharge(closingDate, by === nextToPay(card) ? null : by)} amount={interest} />}
              {fees > 0 && <Charge isProjected label={t('interest.fees', { date: dayLabel(closingDate) })} amount={fees} />}
            </View>
          );
        })}
        {notes.map((note) => (
          <Text key={note} size="label" tone="dim">
            {note}
          </Text>
        ))}
      </View>
    </View>
  );
}

/** A card with nothing to project: only what it charged already. */
function ChargedRow({ item: { cardId, name, amount, closingDate }, divided }: { item: CardInterestItem; divided: boolean }) {
  const { t } = useTranslation();
  const dayLabel = useNearDayLabel();
  const today = useToday();
  const card = useCreditCards().data?.find(({ id }) => id === cardId);
  return (
    <View>
      <ListRow title={name} start={<MiniCard card={card} />} divided={divided} href={{ pathname: '/cards/[id]', params: { id: cardId } }} />
      <View style={styles.charges}>
        <Charge label={t(closingDate > today ? 'interest.willCharge' : 'interest.charged', { date: dayLabel(closingDate) })} amount={amount} />
      </View>
    </View>
  );
}

function Charge({ label, amount, isProjected }: { label: string; amount: number; isProjected?: boolean }) {
  const { t } = useTranslation();
  const money = useMoney();
  return (
    <View style={styles.line}>
      <View aria-label={t(isProjected ? 'interest.projected' : 'interest.calculated')} role="img">
        <InterestMark isProjected={isProjected} />
      </View>
      <Text size="label" tone="dim" style={styles.label}>
        {label}
      </Text>
      <Text size="label" weight="bold" figures style={styles.amount}>
        {money(amount)}
      </Text>
    </View>
  );
}

/** The place of the block. */
export function InterestCardSkeleton() {
  const { t } = useTranslation();
  return (
    <Card title={t('interest.title')}>
      <Loading>
        <InterestFiguresSkeleton />
        <SkeletonRows />
      </Loading>
    </Card>
  );
}

const styles = StyleSheet.create({
  under: { marginTop: -space.md },
  // The rows bring their own space at the sides.
  rows: { marginHorizontal: -CARD_PADDING },
  // Under the text of its row: the picture of a card is 44 wide.
  charges: { paddingLeft: CARD_PADDING + 44 + space.md, paddingRight: CARD_PADDING, paddingBottom: space.md, gap: space.sm },
  charge: { gap: space.sm },
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.sm },
  label: { flexGrow: 1, flexShrink: 1, flexBasis: 90 },
  amount: { marginLeft: 'auto' },
});
