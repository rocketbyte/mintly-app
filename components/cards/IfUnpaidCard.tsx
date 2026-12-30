import { useState } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { OwedChart } from '@/components/charts/OwedChart';
import { Card, ErrorState, IconButton, Sheet, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useCardsProjection, useCreditCards } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { isNotOffered } from '@/lib/api-error';
import { useTranslation } from '@/lib/i18n';
import { formatShortMonth } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import type { CardProjection, CardsProjection, CreditCard, ProjectedTotals } from '@/types';
import { ChoiceField } from './fields';
import { ComparisonSkeleton } from './IfUnpaid';
import { MiniCard } from './MiniCard';

type Way = 'full' | 'minimum' | 'none';

const ALL = 'all';

/** Interest already runs, also when the minimum was paid in time: only today is a useful date. */
const isLate = ({ statement: { isOverdue, dueDate } }: CardProjection, today: string) => isOverdue || dueDate < today;

/** What paying everything, the minimum or nothing does over the next months: for one card, or for every card of the wallet. */
export default function IfUnpaidCard({ card }: { card?: CreditCard }) {
  const { t } = useTranslation();
  const money = useMoney();
  const query = useCardsProjection();
  const list = useCreditCards().data;
  const [picked, setPicked] = useState(ALL);
  const [isExplaining, setExplaining] = useState(false);
  const { data } = query;
  const cards = data?.cards.filter(({ cardId }) => !card || cardId === card.id) ?? [];
  if (data ? cards.length === 0 : isNotOffered(query.error)) return null;

  const chosen = cards.length === 1 ? cards[0] : cards.find(({ cardId }) => cardId === picked);
  const name = card?.name ?? (cards.length === 1 ? cards[0].name : null);
  const next = card?.status.expectedCharges.total ?? 0;

  return (
    <Card
      title={name ? t('unpaid.titleOf', { name }) : t('unpaid.title')}
      action={<IconButton icon="info" tone="dim" label={t('unpaid.about')} onPress={() => setExplaining(true)} />}
    >
      <Text size="label" tone="dim" style={styles.under}>
        {t('unpaid.estimate')}
      </Text>
      {next > 0 && <Text>{t('unpaid.nextStatement', { amount: money(next) })}</Text>}
      {!data ? (
        query.isError ? (
          <ErrorState title={t('unpaid.loadError')} error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <ComparisonSkeleton />
        )
      ) : (
        <>
          {cards.length > 1 && (
            <ChoiceField
              label={t('unpaid.which')}
              options={[{ value: ALL, label: t('unpaid.allCards') }, ...cards.map((item) => ({ value: item.cardId, label: item.name, icon: <MiniCard card={list?.find(({ id }) => id === item.cardId)} small /> }))]}
              value={chosen?.cardId ?? ALL}
              onChange={setPicked}
            />
          )}
          <Lines cards={chosen ? [chosen] : cards} />
          <Comparison data={data} chosen={chosen} />
          <Advice cards={chosen ? [chosen] : cards} loanInterest={(chosen ?? data.total).full.loanInterest} />
        </>
      )}
      <Sheet visible={isExplaining} onClose={() => setExplaining(false)} title={t('unpaid.about')}>
        {(['noPurchases', 'sameTerms', 'whenPaid', 'noCompound'] as const).map((key) => (
          <Text key={key}>{t(`unpaid.assumes.${key}`)}</Text>
        ))}
      </Sheet>
    </Card>
  );
}

function Lines({ cards }: { cards: CardProjection[] }) {
  const { t, language } = useTranslation();
  const list = useCreditCards().data;
  const balances = cards.map(({ cardId }) => list?.find(({ id }) => id === cardId)?.status.balance.total);
  // Without what is owed today the lines start at the first statement.
  const now = balances.every((balance) => balance !== undefined) ? balances.reduce((sum, balance) => sum + Math.max(0, balance), 0) : null;
  const longest = cards.map(({ none }) => none.byMonth).sort((a, b) => b.length - a.length)[0];
  if (longest.length === 0) return null;
  const owed = (way: 'minimum' | 'none') => [
    ...(now === null ? [] : [now]),
    ...longest.map((_, index) => cards.reduce((sum, card) => sum + (card[way].byMonth[index]?.owed ?? card[way].owedAtEnd), 0)),
  ];
  const monthOf = (index: number) => formatShortMonth(longest[index].closingDate, language, true);
  return (
    <OwedChart
      none={owed('none')}
      minimum={owed('minimum')}
      noneName={t('unpaid.payNothing')}
      minimumName={t('unpaid.payMinimum')}
      from={now === null ? monthOf(0) : t('unpaid.now')}
      to={monthOf(longest.length - 1)}
    />
  );
}

/** On screens narrower than this the columns hold fewer characters. */
const NARROW = 360;

/** The three ways side by side; the chart in words. */
function Comparison({ data, chosen }: { data: CardsProjection; chosen?: CardProjection }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const today = useToday();
  const isNarrow = useWindowDimensions().width < NARROW;
  const maxCharacters = isNarrow ? 10 : 12;
  const cell = { width: scaled(isNarrow ? 84 : 96) };
  const totals: Record<Way, ProjectedTotals> = chosen ?? data.total;
  const payAll =
    !chosen || chosen.statement.remaining <= 0
      ? t('unpaid.payAll')
      : isLate(chosen, today)
        ? t('unpaid.payAllToday')
        : t('unpaid.payAllBy', { date: dayLabel(chosen.statement.dueDate) });
  const rows: [Way, string][] = [
    ['full', payAll],
    ['minimum', t('unpaid.payMinimum')],
    ['none', t('unpaid.payNothing')],
  ];

  const amount = (value: number, weight: 'medium' | 'bold') => {
    const whole = money(value, { whole: true });
    const isLong = whole.length > maxCharacters;
    return (
      <View role="cell" aria-label={isLong ? whole : undefined} style={cell}>
        <Text size="label" weight={weight} figures style={styles.end}>
          {isLong ? money(value, { short: true }) : whole}
        </Text>
      </View>
    );
  };
  const heading = (text: string, isFirst = false) => (
    <View role="columnheader" style={isFirst ? styles.way : cell}>
      <Text size="label" tone="dim" style={!isFirst && styles.end}>
        {text}
      </Text>
    </View>
  );

  return (
    <View role="table" aria-label={t('unpaid.table')}>
      <View role="row" style={styles.row}>
        {heading(t('unpaid.inMonths', { count: data.months }), true)}
        {heading(t('unpaid.interestAndFees'))}
        {heading(t('unpaid.stillOwed'))}
      </View>
      {rows.map(([way, label]) => (
        <View key={way} role="row" style={[styles.row, styles.line, { borderTopColor: theme.hair }]}>
          <View role="rowheader" style={styles.way}>
            <Text size="label" weight="semibold">
              {label}
            </Text>
          </View>
          {amount(totals[way].interest + totals[way].fees, 'medium')}
          {amount(totals[way].owedAtEnd, 'bold')}
        </View>
      ))}
    </View>
  );
}

/** What to pay, and by when, so that no interest is added. */
function Advice({ cards, loanInterest }: { cards: CardProjection[]; loanInterest: number }) {
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const today = useToday();
  const due = cards.filter(({ statement }) => statement.remaining > 0).sort((a, b) => a.statement.dueDate.localeCompare(b.statement.dueDate));
  const values = ({ name, statement }: CardProjection) => ({ name, amount: money(statement.remaining), date: dayLabel(statement.dueDate) });
  const loan = loanInterest > 0 && t('unpaid.loan', { amount: money(loanInterest) });

  return (
    <View style={styles.advice}>
      <Text size="label" tone="dim">
        {due.length === 0
          ? t('unpaid.nothingDue')
          : cards.length > 1
            ? t('unpaid.payEach')
            : t(isLate(due[0], today) ? 'unpaid.adviceLate' : 'unpaid.advice', values(due[0]))}
      </Text>
      {cards.length > 1 &&
        due.map((card) => (
          <Text key={card.cardId} size="label" tone="dim">
            {t(isLate(card, today) ? 'unpaid.payCardToday' : 'unpaid.payCard', values(card))}
          </Text>
        ))}
      {loan && (
        <Text size="label" tone="dim">
          {loan}
        </Text>
      )}
    </View>
  );
}

/** Follows the reader's text size in browsers, as the text does. */
const scaled = (size: number) => (Platform.OS === 'web' ? (`${size / 16}rem` as unknown as number) : size);

const styles = StyleSheet.create({
  // Close to the title, which leaves room for its control.
  under: { marginTop: -space.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', columnGap: space.sm, paddingVertical: space.md },
  line: { borderTopWidth: 1 },
  way: { flexGrow: 1, flexShrink: 1, flexBasis: 56, minWidth: 0 },
  end: { textAlign: 'right' },
  advice: { gap: space.xs },
});
