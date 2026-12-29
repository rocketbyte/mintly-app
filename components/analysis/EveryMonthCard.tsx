import { StyleSheet, View } from 'react-native';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Card, ErrorState, ListRow, Loading, Skeleton, Text } from '@/components/primitives';
import { CARD_PADDING, space, TOUCH } from '@/constants/theme';
import { useDayLabel } from '@/hooks/use-day-label';
import { useMonthlyExpenses } from '@/hooks/use-insights';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { useTranslation } from '@/lib/i18n';
import { formatDayOfMonth, formatMonthName } from '@/lib/period';

interface EveryMonthCardProps {
  /** `YYYY-MM`. */
  month: string;
  /** The month that the page is about by itself; any other is named in the title. */
  pageMonth: string | null;
}

/** What comes each month: what is paid already, and then what is still to come. */
export function EveryMonthCard({ month, pageMonth }: EveryMonthCardProps) {
  const { t, language } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const today = useToday();
  const query = useMonthlyExpenses(month);
  const { data } = query;
  const shown = data?.month ?? month;
  const title =
    shown === pageMonth ? t('month.everyMonth') : t('month.everyMonthIn', { month: formatMonthName(`${shown}-01`, language, today) });

  if (!data) {
    return (
      <Card title={title}>
        {query.isError ? (
          <ErrorState title={t('month.everyMonthError')} error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <Loading>
            <Skeleton width="60%" />
            <Skeleton height={44} />
            <Skeleton height={44} />
          </Loading>
        )}
      </Card>
    );
  }

  const { total, posted, toCome, items } = data.everyMonth;
  if (items.length === 0) {
    return (
      <Card title={title} style={query.isPlaceholderData && styles.old}>
        <Text tone="dim">{t('month.everyMonthNone')}</Text>
      </Card>
    );
  }
  const sorted = [...items].sort((a, b) => Number(b.isPosted) - Number(a.isPosted) || a.day - b.day);
  const whole = (amount: number) => money(amount, { whole: true });
  return (
    <Card
      title={title}
      flush
      style={query.isPlaceholderData && styles.old}
      action={
        <View style={styles.total}>
          <Text weight="semibold" tone="accent" figures>
            {whole(total)}
          </Text>
        </View>
      }
    >
      <Text size="label" tone="dim" figures style={styles.summary}>
        {[t('month.paid', { amount: whole(posted) }), toCome > 0 && t('month.toCome', { amount: whole(toCome) })].filter(Boolean).join(' · ')}
      </Text>
      {sorted.map(({ merchant, category, amount, day, isPosted }, index) => (
        <ListRow
          key={`${merchant}${amount}${day}${index}`}
          title={merchant}
          detail={
            isPosted
              ? t('month.paidOn', { date: dayLabel(`${data.month}-${String(day).padStart(2, '0')}`) })
              : t('month.usuallyOn', { day: formatDayOfMonth(day, language) })
          }
          start={<CategoryBadge category={category} />}
          end={
            <Text weight="semibold" figures>
              {money(amount)}
            </Text>
          }
          divided={index > 0}
        />
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  // As tall as a control, which the head of a card makes room for.
  total: { minHeight: TOUCH, justifyContent: 'center' },
  summary: { paddingHorizontal: CARD_PADDING, paddingBottom: space.xs },
  old: { opacity: 0.5 },
});
