import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Link, router } from 'expo-router';
import { LimitUse } from '@/components/LimitUse';
import { Button, Card, EmptyState, ErrorState, Figure, Loading, Screen, Skeleton, Text } from '@/components/primitives';
import { radius, space } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useInsights, usePeriod } from '@/hooks/use-insights';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { useWalletContext } from '@/hooks/use-wallets';
import { byUrgency, nextCardPayment, usedPercent } from '@/lib/card-figures';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store';
import type { CreditCard } from '@/types';
import { CardForm } from './CardForm';
import type { CardFormTarget } from './CardFormSheet';
import { CARD_WIDTH, CardVisual, CardVisualSkeleton } from './CardVisual';
import { CardInterest, InterestFiguresSkeleton } from './interest';
import { PayBy } from './PayBy';

/** Every card, the most urgent first. */
export function CardsScreen() {
  const { t } = useTranslation();
  const query = useCreditCards();
  const { activeWallet, isReadOnly } = useWalletContext();
  // Until the wallet is known to be the user's own, offer nothing that changes it.
  const canEdit = activeWallet?.role === 'owner';
  const [form, setForm] = useState<CardFormTarget | null>(null);
  const cards = query.data;
  const add = () => setForm({ mode: 'new' });

  return (
    <Screen title={t('cards.title')} adds wide>
      {!cards ? (
        query.isError ? (
          <ErrorState title={t('cards.loadError')} error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <CardsSkeleton />
        )
      ) : cards.length === 0 ? (
        <EmptyState
          title={t('cards.emptyTitle')}
          actions={canEdit && <Button icon="plus" label={t('cards.add')} onPress={add} />}
        >
          {t(isReadOnly ? 'cards.emptyReadOnly' : 'cards.emptyBody')}
        </EmptyState>
      ) : (
        <>
          <Total cards={cards} />
          <View style={styles.cards}>
            {byUrgency(cards).map((card, index) => (
              <CardSummary key={card.id} card={card} isFirst={index === 0} canPay={canEdit} />
            ))}
          </View>
        </>
      )}
      {canEdit && (
        <CardForm
          target={form}
          onClose={() => setForm(null)}
          onSaved={() => setForm(null)}
        />
      )}
    </Screen>
  );
}

/** What all the cards ask for together, in a line. One card says it by itself. */
function Total({ cards }: { cards: CreditCard[] }) {
  const { t } = useTranslation();
  const money = useMoney();
  const totals = useInsights(usePeriod('thisMonth')).data?.cards;
  const next = nextCardPayment(cards, useToday());
  if (cards.length === 1) return null;
  const parts = [
    next ? t('cards.allToPay', { amount: money(next.total) }) : t('cards.allPaid'),
    totals && t(totals.owed < 0 ? 'cards.allInFavour' : 'cards.allOwed', { amount: money(Math.abs(totals.owed)) }),
  ];
  return <Text tone="dim">{parts.filter(Boolean).join(' ')}</Text>;
}

interface CardSummaryProps {
  card: CreditCard;
  /** The most urgent one stands out. */
  isFirst: boolean;
  canPay: boolean;
}

/** One card: what it asks for, and how much of it is used. */
function CardSummary({ card, isFirst, canPay }: CardSummaryProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const setPayingCard = useAppStore((s) => s.setPayingCard);
  const { remaining } = card.status.statement;
  const isDue = remaining.total > 0;
  const used = usedPercent(card);
  const open = () => router.push({ pathname: '/cards/[id]', params: { id: card.id, ...(isDue && { compare: '1' }) } });
  return (
    <View style={styles.card}>
      <Link
        href={{ pathname: '/cards/[id]', params: { id: card.id } }}
        push
        asChild
        style={styles.link}
      >
        <Pressable>
          <CardVisual card={card} />
        </Pressable>
      </Link>
      <Card kind={isFirst ? 'main' : undefined}>
        {isDue ? (
          <View>
            <PayBy card={card} />
            <Figure size={isFirst ? 'hero' : 'figure'}>{money(remaining.total)}</Figure>
          </View>
        ) : (
          <Text weight="semibold">{t('cards.nothingDue')}</Text>
        )}
        <View style={styles.actions}>
          {isDue && canPay && (
            <Button kind={isFirst ? 'primary' : 'secondary'} isPaired label={t('cards.iPaid')} onPress={() => setPayingCard(card.id)} style={styles.action} />
          )}
          <Button kind="secondary" label={t(isDue ? 'cards.compare' : 'cards.see')} onPress={open} style={styles.action} />
        </View>
      </Card>
      <CardInterest card={card} saysError={isFirst} />
      {used !== null && (
        <Card>
          <LimitUse percent={used} />
          <View style={styles.use}>
            <Text size="label" tone="dim" figures>
              {t('cards.owedAmount', { amount: money(Math.max(0, card.status.balance.total), { whole: true }) })}
            </Text>
            <Text size="label" tone="dim" figures>
              {t('cards.availableAmount', { amount: money(card.status.availableCredit, { whole: true }) })}
            </Text>
          </View>
        </Card>
      )}
    </View>
  );
}

function CardsSkeleton() {
  return (
    <Loading>
      <View style={styles.cards}>
        {(['main', undefined] as const).map((kind, index) => (
          <View key={index} style={styles.card}>
            <CardVisualSkeleton />
            <Card kind={kind}>
              <View>
                <Skeleton width="45%" text="label" />
                <Skeleton width="75%" text={kind ? 'hero' : 'figure'} />
              </View>
              <Skeleton height={48} round={radius.control} />
            </Card>
            <InterestFiguresSkeleton apart />
            <Card>
              <Skeleton width="50%" text="body" />
              <Skeleton height={8} />
              <Skeleton width="80%" text="label" />
            </Card>
          </View>
        ))}
      </View>
    </Loading>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  // Beside each other and as tall, where both fit.
  action: { flexGrow: 1, minHeight: 48 },
  use: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md },
  cards: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.xl, rowGap: space.xl },
  // Two beside each other where they fit; a card alone in its line does not grow over all of it.
  card: { flexGrow: 1, flexShrink: 1, flexBasis: 360, maxWidth: CARD_WIDTH, gap: space.md },
  link: { width: '100%' },
});
