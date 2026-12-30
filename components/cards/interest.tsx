import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Loading, Notice, Skeleton, Text } from '@/components/primitives';
import { radius, space } from '@/constants/theme';
import { useNearDayLabel } from '@/hooks/use-day-label';
import { useMonthlyExpenses } from '@/hooks/use-insights';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { errorMessage, isNotOffered } from '@/lib/api-error';
import { payChargeBy } from '@/lib/card-figures';
import { gradient } from '@/lib/gradient';
import { useTranslation } from '@/lib/i18n';
import { formatMonthName, monthOf } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import type { CreditCard, MonthlyExpenses, ProjectedInterest } from '@/types';

/** Solid for interest that is certain, striped for what is only charged to who does not pay. */
export function InterestMark({ isProjected }: { isProjected?: boolean }) {
  const color = useTheme().chart3;
  const stripes = `135deg, ${color} 25%, transparent 25%, transparent 50%, ${color} 50%, ${color} 75%, transparent 75%`;
  return <View aria-hidden style={[styles.mark, { borderColor: color }, isProjected ? gradient(stripes) : { backgroundColor: color }]} />;
}

interface FigureText {
  value: string;
  detail: string;
}

interface InterestFiguresProps {
  calculated: FigureText;
  /** Left out in an earlier month, and with a server that does not say it. */
  projected: FigureText | null;
  /** Each on a card of its own, instead of inside one. */
  apart?: boolean;
}

/** What is certain and what can still be avoided, side by side and never added. */
export function InterestFigures({ calculated, projected, apart }: InterestFiguresProps) {
  const { t } = useTranslation();
  const both = [
    { ...calculated, name: t('interest.calculated'), isProjected: false },
    ...(projected ? [{ ...projected, name: t('interest.projected'), isProjected: true }] : []),
  ];
  const width = { flexBasis: Math.max(...both.map(({ value }) => value.length)) * 11 + 2 * TILE_PADDING };
  return (
    <View style={styles.figures}>
      {both.map(({ name, value, detail, isProjected }) => (
        <Tile key={name} apart={apart} style={width}>
          <View style={styles.name}>
            <InterestMark isProjected={isProjected} />
            <Text size="label" weight="semibold">
              {name}
            </Text>
          </View>
          <Text size="amount" weight="bold" figures style={styles.value}>
            {value}
          </Text>
          <Text size="caption" tone="dim">
            {detail}
          </Text>
        </Tile>
      ))}
    </View>
  );
}

function Tile({ apart, style, children }: { apart?: boolean; style?: object; children: ReactNode }) {
  const theme = useTheme();
  if (apart) return <Card style={[styles.tile, styles.apart, style]}>{children}</Card>;
  return <View style={[styles.tile, { backgroundColor: theme.field }, style]}>{children}</View>;
}

/** The place of both figures. */
export function InterestFiguresSkeleton({ apart }: { apart?: boolean }) {
  return (
    <View style={styles.figures}>
      {[0, 1].map((key) => (
        <Tile key={key} apart={apart} style={styles.waiting}>
          <Skeleton width="60%" text="label" />
          <Skeleton width="85%" text="amount" />
          <Skeleton width="100%" text="caption" />
          <Skeleton width="50%" text="caption" />
        </Tile>
      ))}
    </View>
  );
}

/** The calculated interest of a month in words. */
export function useCalculatedText(): (interest: MonthlyExpenses['cardInterest'], month: string) => FigureText {
  const { t, language } = useTranslation();
  const money = useMoney();
  const today = useToday();
  return ({ charged, isPartial }, month) => {
    if (charged === null) return { value: t('interest.notKnown'), detail: t('month.interestUnknown') };
    const certain = t(charged === 0 ? 'interest.noneIn' : 'interest.certain', { month: formatMonthName(`${month}-01`, language, today) });
    return { value: money(charged), detail: isPartial ? `${certain}. ${t('month.interestPartial')}` : certain };
  };
}

/** The two figures of one card in the month of today, with their dates. */
export function CardInterest({ card, saysError = true }: { card: CreditCard; /** One message is enough for a list of cards. */ saysError?: boolean }) {
  const { t, language } = useTranslation();
  const money = useMoney();
  const dayLabel = useNearDayLabel();
  const today = useToday();
  const month = monthOf(today);
  const query = useMonthlyExpenses(month);
  const projectedText = useProjectedText(card);

  if (!query.data) {
    if (!query.isError) {
      return (
        <Loading>
          <InterestFiguresSkeleton apart />
        </Loading>
      );
    }
    if (!saysError || isNotOffered(query.error)) return null;
    return (
      <Notice
        kind="bad"
        title={t('interest.loadError')}
        actions={<Button kind="secondary" icon="refresh" label={t('common.retry')} onPress={() => void query.refetch()} />}
      >
        {errorMessage(query.error, t)}
      </Notice>
    );
  }
  const { charged, isPartial, items, projected } = query.data.cardInterest;
  const item = items.find(({ cardId, kind }) => cardId === card.id && kind === 'charged');
  // The server says that some card is not known, not which one: only a card with an amount is known for sure.
  const calculated = item
    ? { value: money(item.amount), detail: t(item.closingDate > today ? 'interest.willCharge' : 'interest.charged', { date: dayLabel(item.closingDate) }) }
    : charged === null || isPartial
      ? { value: t('interest.notKnown'), detail: t('month.interestUnknown') }
      : { value: money(0), detail: t('interest.noneIn', { month: formatMonthName(`${month}-01`, language, today) }) };
  return <InterestFigures apart calculated={calculated} projected={projected ? projectedText(projected) : null} />;
}

/** What one card will charge, when, and by when to pay so that it does not. */
function useProjectedText(card: CreditCard): (projected: ProjectedInterest) => FigureText {
  const { t } = useTranslation();
  const money = useMoney();
  const willCharge = useWillCharge();
  return ({ asOf, cards }) => {
    const own = cards.find(({ cardId }) => cardId === card.id);
    if (!own) return { value: money(0), detail: t('interest.nothing') };
    const isOne = own.charges.length === 1;
    return {
      value: money(own.total),
      detail: [
        ...own.charges.map((charge) => {
          const when = willCharge(charge.closingDate, payChargeBy(own, charge.closingDate, asOf));
          return isOne ? when : `${money(charge.interest + charge.fees)} · ${when}`;
        }),
        ...(own.evenIfPaid > 0 ? [t('interest.evenIfPaid', { amount: money(own.evenIfPaid) })] : []),
      ].join('\n'),
    };
  };
}

/** When something is charged, and until when it can be avoided. */
export function useWillCharge(): (closingDate: string, payBy: string | null) => string {
  const { t } = useTranslation();
  const dayLabel = useNearDayLabel();
  return (closingDate, payBy) =>
    payBy
      ? t('interest.willChargeBy', { date: dayLabel(closingDate), by: dayLabel(payBy) })
      : t('interest.willCharge', { date: dayLabel(closingDate) });
}

const TILE_PADDING = 14;

const styles = StyleSheet.create({
  mark: { width: 12, height: 12, borderRadius: 4, borderWidth: 1.5 },
  figures: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexGrow: 1, flexShrink: 1, minWidth: 0, maxWidth: '100%', gap: 2, padding: TILE_PADDING, borderRadius: radius.control },
  apart: { borderRadius: radius.card, padding: space.lg },
  waiting: { flexBasis: 130 },
  name: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  value: { overflowWrap: 'anywhere' } as object,
});
