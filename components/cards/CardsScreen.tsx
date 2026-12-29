import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Link, router } from 'expo-router';
import { LimitUse } from '@/components/LimitUse';
import { Button, Card, EmptyState, ErrorState, Figure, IconButton, Loading, Screen, Skeleton, Stat, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { useInsights, usePeriod } from '@/hooks/use-insights';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { useWalletContext } from '@/hooks/use-wallets';
import { byUrgency, nextCardPayment, overdueSince, usedPercent } from '@/lib/card-figures';
import { useTranslation } from '@/lib/i18n';
import type { CreditCard } from '@/types';
import { CardFormSheet, type CardFormTarget } from './CardFormSheet';
import { CardVisual } from './CardVisual';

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
    <Screen
      title={t('cards.title')}
      parent="/(tabs)"
      actions={canEdit && !!cards?.length && <IconButton icon="plus" label={t('cards.add')} onPress={add} />}
    >
      {!cards ? (
        query.isError ? (
          <ErrorState title={t('cards.loadError')} error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <CardsSkeleton />
        )
      ) : cards.length === 0 ? (
        <EmptyState
          icon="card"
          title={t('cards.emptyTitle')}
          actions={canEdit && <Button icon="plus" label={t('cards.add')} onPress={add} />}
        >
          {t(isReadOnly ? 'cards.emptyReadOnly' : 'cards.emptyBody')}
        </EmptyState>
      ) : (
        <>
          <Total cards={cards} />
          {byUrgency(cards).map((card) => (
            <CardSummary key={card.id} card={card} />
          ))}
        </>
      )}
      {canEdit && (
        <CardFormSheet
          target={form}
          onClose={() => setForm(null)}
          onSaved={() => setForm(null)}
        />
      )}
    </Screen>
  );
}

/** What all the cards ask for together. One card says it by itself. */
function Total({ cards }: { cards: CreditCard[] }) {
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const totals = useInsights(usePeriod('thisMonth')).data?.cards;
  const next = nextCardPayment(cards, useToday());
  if (cards.length === 1) return null;
  return (
    <Card title={t('cards.together')}>
      <View>
        <Text size="label" tone="dim">
          {t(next ? 'cards.toPay' : 'cards.nothingDue')}
        </Text>
        {next && (
          <>
            <Figure>{money(next.total)}</Figure>
            <Text size="label" tone={next.isOverdue ? 'neg' : 'dim'}>
              {next.isOverdue ? t('cards.someOverdue') : t('cards.firstDue', { date: dayLabel(next.dueDate) })}
            </Text>
          </>
        )}
      </View>
      {totals && (
        <>
          <View style={styles.stats}>
            <Stat label={t(totals.owed < 0 ? 'cards.creditToday' : 'cards.owed')} value={money(Math.abs(totals.owed))} />
            <Stat label={t('cards.limit')} value={money(totals.limit)} />
          </View>
          {totals.usePct !== null && <LimitUse percent={totals.usePct} />}
        </>
      )}
    </Card>
  );
}

/** One card: what it asks for and how much of it is used. It opens the card's page. */
function CardSummary({ card }: { card: CreditCard }) {
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const today = useToday();
  const { statement } = card.status;
  const since = overdueSince(statement, today);
  const isDue = statement.remaining.total > 0;
  const used = usedPercent(card);
  return (
    <Card>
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
      <View>
        {isDue ? (
          <>
            <Text size="label" tone="dim">
              {t('cards.toPay')}
            </Text>
            <Text size="title" weight="bold" figures>
              {money(statement.remaining.total)}
            </Text>
            <Text size="label" weight="medium" tone={statement.isOverdue ? 'neg' : 'dim'}>
              {since
                ? t('cards.overdueSince', { date: dayLabel(since) })
                : statement.isOverdue
                  ? t('cards.someOverdue')
                  : t(statement.dueDate < today ? 'cards.wasDue' : 'cards.due', { date: dayLabel(statement.dueDate) })}
            </Text>
          </>
        ) : (
          <Text weight="medium">{t('cards.nothingDue')}</Text>
        )}
      </View>
      {used !== null && <LimitUse percent={used} />}
      <Button
        kind="secondary"
        label={t(isDue ? 'cards.seeAndPay' : 'cards.see')}
        onPress={() => router.push({ pathname: '/cards/[id]', params: { id: card.id } })}
      />
    </Card>
  );
}

function CardsSkeleton() {
  return (
    <Loading>
      <Card>
        <Skeleton height={190} />
        <Skeleton width="50%" height={28} />
        <Skeleton height={8} />
      </Card>
      <Card>
        <Skeleton height={190} />
        <Skeleton width="50%" height={28} />
        <Skeleton height={8} />
      </Card>
    </Loading>
  );
}

const styles = StyleSheet.create({
  link: { width: '100%' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
});
