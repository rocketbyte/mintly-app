import { useRef, useState, type ComponentType } from 'react';
import { StyleSheet, View, type ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LimitUse } from '@/components/LimitUse';
import { Button, Card, EmptyState, ErrorState, Figure, Loading, Notice, Screen, Skeleton, SkeletonRows, Stat, Text } from '@/components/primitives';
import { WhenNear } from '@/components/WhenNear';
import { TransactionRow } from '@/components/transactions/TransactionRow';
import { radius, space } from '@/constants/theme';
import { useCardsProjection, useCreditCards, useDeleteCreditCard } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { useMoney } from '@/hooks/use-money';
import { useOpenActivity } from '@/hooks/use-open-activity';
import { useWalletSettings } from '@/hooks/use-me';
import { useToday } from '@/hooks/use-today';
import { useTransactions } from '@/hooks/use-transactions';
import { useWalletContext } from '@/hooks/use-wallets';
import { errorMessage } from '@/lib/api-error';
import { usedPercent } from '@/lib/card-figures';
import { confirmDestructive } from '@/lib/confirm';
import { useTranslation } from '@/lib/i18n';
import { dayIn } from '@/lib/period';
import { DEFAULT_TRANSACTION_FILTERS, toTransactionQuery } from '@/lib/transaction-filters';
import type { CreditCard } from '@/types';
import { CardForm } from './CardForm';
import type { CardFormTarget } from './CardFormSheet';
import { CardVisual, CardVisualSkeleton } from './CardVisual';
import { IfUnpaid, IfUnpaidSkeleton } from './IfUnpaid';
import { CardInterest, InterestFiguresSkeleton } from './interest';
import { LoansCard } from './LoansCard';
import type { PaymentPlannerProps } from './PaymentPlanner';

const RECENT = 5;

interface CardScreenProps {
  /** Given by the page, as its code is with that of the sheets: one of them shows it too. */
  Planner: ComponentType<PaymentPlannerProps>;
}

/** One card: the card itself, the decision about paying, and what explains it after. */
export function CardScreen({ Planner }: CardScreenProps) {
  const { t } = useTranslation();
  // Compare, in Cards, leads to what happens without paying.
  const { id, compare } = useLocalSearchParams<{ id: string; compare?: string }>();
  const scroll = useRef<ScrollView>(null);
  const query = useCreditCards();
  const card = query.data?.find((item) => item.id === id);
  const title = card ? `${card.name} · ${card.lastFour}` : t('nav.card');

  return (
    <Screen title={title} parent="/cards" scrollRef={scroll} readOnly={query.isPending}>
      {card ? (
        // Another card is another page: no choice or message carries over.
        <CardPage key={card.id} card={card} Planner={Planner} onCompare={compare ? (y) => scroll.current?.scrollTo({ y, animated: false }) : undefined} />
      ) : query.data ? (
        <EmptyState
          title={t('cards.goneTitle')}
          actions={<Button label={t('home.seeCards')} onPress={() => router.replace('/cards')} />}
        >
          {t('cards.goneBody')}
        </EmptyState>
      ) : query.isError ? (
        <ErrorState title={t('cards.loadError')} error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <CardSkeleton />
      )}
    </Screen>
  );
}

interface CardPageProps extends CardScreenProps {
  card: CreditCard;
  /** Moves the page to the comparison, which is at `y`. */
  onCompare?: (y: number) => void;
}

function CardPage({ card, Planner, onCompare }: CardPageProps) {
  const { t } = useTranslation();
  const canEdit = useWalletContext().activeWallet?.role === 'owner';
  const remove = useDeleteCreditCard();
  const [form, setForm] = useState<CardFormTarget | null>(null);

  return (
    <>
      <CardVisual card={card} />
      <AmountDue card={card} onUpdate={canEdit ? () => setForm({ mode: 'balance', card }) : undefined} />
      <CardInterest card={card} />
      <Planner card={card} canRecord={canEdit} />
      <Owed card={card} />
      <Comparison card={card} onPlace={onCompare} />
      <LoansCard card={card} canEdit={canEdit} />
      <CardTransactions card={card} />
      {canEdit && (
        <>
          <Card>
            <Button kind="secondary" icon="edit" label={t('cards.edit')} onPress={() => setForm({ mode: 'edit', card })} />
            <Button
              kind="danger"
              icon="trash"
              label={t('cards.delete')}
              busy={remove.isPending}
              onPress={() =>
                confirmDestructive(t('cards.deleteConfirm', { name: card.name }), t('common.delete'), t('common.cancel'), () =>
                  remove.mutate(card.id, { onSuccess: () => router.replace('/cards') }),
                )
              }
            />
            {remove.isError && (
              <Text size="label" tone="neg" role="alert">
                {errorMessage(remove.error, t)}
              </Text>
            )}
          </Card>
          <CardForm target={form} onClose={() => setForm(null)} onSaved={() => setForm(null)} />
        </>
      )}
    </>
  );
}

/** The first thing the page answers: how much, and by when. */
function AmountDue({ card, onUpdate }: { card: CreditCard; onUpdate?: () => void }) {
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const today = useToday();
  const { timezone } = useWalletSettings();
  const { statement, overLimit } = card.status;
  const isDue = statement.remaining.total > 0;

  return (
    <Card kind="main">
      {statement.isOverdue && (
        <Notice kind="bad" title={t('cards.overdue')}>
          {t('cards.overdueBody', { amount: money(statement.remainingMinimum) })}
        </Notice>
      )}
      <View>
        <Text size="label" weight="semibold" tone="dim" heading={2}>
          {!isDue
            ? t('cards.nothingDue')
            : statement.isOverdue
              ? t('cards.toPay')
              : t(statement.dueDate < today ? 'cards.wasDue' : 'cards.payBy', { date: dayLabel(statement.dueDate) })}
        </Text>
        {isDue ? (
          <>
            <Figure>{money(statement.remaining.total)}</Figure>
            {statement.isOverdue && (
              <Text weight="bold">
                {t(statement.dueDate < today ? 'cards.wasDue' : 'cards.payBy', { date: dayLabel(statement.dueDate) })}
              </Text>
            )}
          </>
        ) : (
          <Text tone="dim">{t('cards.nothingDueBody', { date: dayLabel(statement.nextClosingDate) })}</Text>
        )}
      </View>

      {overLimit.excess > 0 && (
        <Notice kind="warning" title={t('cards.overLimit', { amount: money(overLimit.excess) })}>
          {t('cards.overLimitBody', { amount: money(overLimit.paymentToLimit), limit: money(card.creditLimit) }) +
            (overLimit.feeToDate > 0 ? ` ${t('cards.overLimitFee', { amount: money(overLimit.feeToDate) })}` : '')}
        </Notice>
      )}

      {(card.balance || statement.isEstimated) && (
        <Text size="label" tone="dim">
          {card.balance
            ? t('cards.fromBalance', { date: dayLabel(dayIn(timezone, card.balance.asOf)) }) +
              (card.balance.isStatementKnown ? '' : ` ${t('cards.fromBalanceOnly')}`)
            : t('cards.estimated', { date: dayLabel(card.statement.closingDate) })}
        </Text>
      )}
      {onUpdate && <Button kind="secondary" icon="refresh" label={t('cards.updateBalance')} onPress={onUpdate} />}
    </Card>
  );
}

/** What is owed today, what is left to use, and the terms both come from. */
function Owed({ card }: { card: CreditCard }) {
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const { statement, balance, availableCredit } = card.status;
  const used = usedPercent(card);
  const facts: [string, string][] = [
    [t('cards.limit'), money(card.creditLimit)],
    [t('cards.rate'), t('cards.ratePerYear', { rate: card.annualInterestRate })],
    [t('cards.statementClosed'), dayLabel(statement.closingDate)],
    // Until something is paid, this is what the page starts with.
    ...(statement.paid > 0
      ? ([
          [t('cards.statementAmount'), money(statement.fullAmount)],
          [t('cards.paidSince'), money(statement.paid)],
        ] satisfies [string, string][])
      : []),
    [t('cards.nextCloses'), dayLabel(statement.nextClosingDate)],
  ];
  return (
    <Card title={t('cards.owedAndAvailable')}>
      <View style={styles.stats}>
        <Stat label={t(balance.total < 0 ? 'cards.creditToday' : 'cards.owedToday')} value={money(Math.abs(balance.total))} />
        <Stat label={t('cards.available')} value={money(availableCredit)} />
      </View>
      {used !== null && <LimitUse percent={used} />}
      <View style={styles.facts}>
        {facts.map(([label, value]) => (
          <Fact key={label} label={label} value={value} />
        ))}
      </View>
    </Card>
  );
}

/** The page moves to it once when asked to, and again when its content has arrived and it has its height. */
function Comparison({ card, onPlace }: { card: CreditCard; onPlace?: (y: number) => void }) {
  const isLoading = useCardsProjection(onPlace !== undefined).isPending;
  const isPlaced = useRef(false);
  return (
    <View
      onLayout={({ nativeEvent }) => {
        if (isPlaced.current) return;
        onPlace?.(nativeEvent.layout.y);
        isPlaced.current = !isLoading;
      }}
    >
      {/* On the way to it there is nothing to wait for. */}
      {onPlace ? (
        <IfUnpaid card={card} />
      ) : (
        <WhenNear place={<IfUnpaidSkeleton name={card.name} />}>
          <IfUnpaid card={card} />
        </WhenNear>
      )}
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text size="label" tone="dim" style={styles.factLabel}>
        {label}
      </Text>
      <Text size="label" weight="semibold" figures>
        {value}
      </Text>
    </View>
  );
}

function CardTransactions({ card }: { card: CreditCard }) {
  const { t } = useTranslation();
  const today = useToday();
  const openActivity = useOpenActivity();
  const filters = { period: 'all', creditCardId: card.id } as const;
  const query = useTransactions(toTransactionQuery({ ...DEFAULT_TRANSACTION_FILTERS, ...filters }, today));
  const recent = query.transactions.slice(0, RECENT);

  return (
    <Card
      title={t('cards.transactions')}
      flush={recent.length > 0}
      action={recent.length > 0 && <Button kind="quiet" label={t('home.seeAll')} onPress={() => openActivity(filters)} />}
    >
      {recent.length > 0 ? (
        recent.map((tx, index) => <TransactionRow key={tx.id} transaction={tx} showDay divided={index > 0} />)
      ) : query.isError ? (
        <Notice
          kind="bad"
          title={t('transactions.loadError')}
          actions={<Button kind="secondary" icon="refresh" label={t('common.retry')} onPress={() => void query.refetch()} />}
        >
          {errorMessage(query.error, t)}
        </Notice>
      ) : query.isPending ? (
        <Loading>
          <SkeletonRows count={RECENT} />
        </Loading>
      ) : (
        <Text tone="dim">{t('cards.noTransactions')}</Text>
      )}
    </Card>
  );
}

function CardSkeleton() {
  return (
    <Loading>
      <CardVisualSkeleton />
      <Card kind="main">
        <View>
          <Skeleton width="45%" text="label" />
          <Skeleton width="75%" text="hero" />
        </View>
        <Skeleton width={170} height={44} round={radius.control} />
      </Card>
      <InterestFiguresSkeleton apart />
      <Card>
        <Skeleton width="55%" text="title" />
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} height={48} round={radius.control} />
        ))}
      </Card>
    </Loading>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  facts: { gap: space.sm },
  fact: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md },
  factLabel: { flexShrink: 1 },
});
