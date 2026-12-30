import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { BudgetBar, BudgetUsed } from '@/components/BudgetBar';
import { Icon } from '@/components/icons';
import { Button, Card, Figure, Sheet, Skeleton, Text } from '@/components/primitives';
import { pressStyle } from '@/components/primitives/press';
import { space, TOUCH } from '@/constants/theme';
import type { useDashboardData } from '@/hooks/use-dashboard-data';
import { useSpendingPace } from '@/hooks/use-insights';
import { useMoney } from '@/hooks/use-money';
import { useWalletContext } from '@/hooks/use-wallets';
import { leftOf } from '@/lib/dashboard-figures';
import { useTranslation } from '@/lib/i18n';
import { spendingSlices } from '@/lib/spending-slices';

type Dashboard = ReturnType<typeof useDashboardData>;
export interface Loaded {
  summary: NonNullable<Dashboard['summary']>;
  figures: NonNullable<Dashboard['figures']>;
}

/** What was spent, how much of the budget that is, and what can still be spent. */
export function SpentCard({ summary, figures: { budgetFill } }: Loaded) {
  const { t } = useTranslation();
  const money = useMoney();
  const { isReadOnly } = useWalletContext();
  const { period, cashFlow, budget, forecast, categories } = summary;
  const pace = useSpendingPace(period, period.isCurrentMonth);
  const spent = cashFlow.expenses;
  const limit = budget?.total;
  const over = limit ? -leftOf(limit, spent) : 0;
  const perDay = forecast?.safeToSpendPerDay ?? null;

  return (
    <Card kind="main">
      <View>
        <Text size="label" weight="semibold" tone="dim" heading={2}>
          {t(period.isCurrentMonth ? 'dashboard.spentThisMonth' : 'dashboard.spent')}
        </Text>
        <Figure>{money(spent)}</Figure>
        {!!limit && (
          <Text size="label" tone="dim">
            {t('dashboard.ofBudget', { amount: money(limit, { whole: true }) })}
          </Text>
        )}
      </View>

      {budgetFill && (
        <View style={styles.bar}>
          <BudgetBar percent={budgetFill.percent} slices={spendingSlices(categories, spent)} />
          {!limit && <BudgetUsed percent={budgetFill.percent} />}
          {over > 0 && (
            <Text size="label" weight="bold" tone="neg">
              {t('dashboard.overBy', { amount: money(over, { whole: true }) })}
            </Text>
          )}
        </View>
      )}

      {forecast && perDay !== null && (
        <Text>
          {perDay > 0
            ? t(forecast.daysLeft === 1 ? 'dashboard.perDayLast' : 'dashboard.perDay', {
                amount: money(Math.floor(perDay) || perDay, { whole: true }),
                count: forecast.daysLeft,
              })
            : t('dashboard.nothingLeft')}
        </Text>
      )}

      <KeyFigures summary={summary} pace={pace} />

      {period.isCurrentMonth && !budgetFill && !isReadOnly && (
        <Button kind="secondary" icon="spending" label={t('dashboard.setBudget')} onPress={() => router.navigate('/budget')} />
      )}
    </Card>
  );
}

/** With the parts of a month that has a budget. */
export function SpentSkeleton() {
  const { t } = useTranslation();
  return (
    <Card kind="main">
      <View>
        <Skeleton width="40%" text="label" />
        <Skeleton width="75%" text="hero" />
        <Skeleton width="55%" text="label" />
      </View>
      <Skeleton height={10} />
      <Skeleton width="85%" text="body" />
      <View style={styles.figures}>
        {/* Their names decide how many fit in a line. */}
        {(['dashboard.byMonthEnd', 'dashboard.dailyAvg', 'dashboard.fixed'] as const).map((name) => (
          <View key={name} style={styles.figure}>
            <View style={styles.name}>
              <Text size="caption" tone="dim">
                {t(name)}
              </Text>
              <Icon name="info" size={14} tone="dim" />
            </View>
            <Skeleton width={96} text="body" />
          </View>
        ))}
      </View>
    </Card>
  );
}

interface KeyFiguresProps {
  summary: Loaded['summary'];
  pace: ReturnType<typeof useSpendingPace>;
}

/** The figures that need a word of explanation, each with its own a tap away. */
function KeyFigures({ summary: { period, cashFlow, forecast }, pace }: KeyFiguresProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const [open, setOpen] = useState<number>();
  const buttons = useRef<(View | null)[]>([]);
  const anchor = useRef<View>(null);
  const [isOpen, setIsOpen] = useState(false);
  const whole = (amount: number) => money(amount, { whole: true });

  const reserved = forecast?.reservedForFixed ?? pace.data?.reservedForFixed;
  const perDay = forecast?.safeToSpendPerDay ?? 0;
  const toCome = reserved === undefined ? null : reserved > 0 ? t('dashboard.fixedToCome', { amount: whole(reserved) }) : t('dashboard.fixedAllPaid');

  const figures: { label: string; value: string | null; about: (string | null | false)[] }[] = [];
  // The summary has no estimate for a member who cannot see the budget; the pace has it for everyone.
  const estimate = forecast ? forecast.projectedExpenses : pace.data?.projectedExpenses;
  if (forecast || (period.isCurrentMonth && !pace.isError)) {
    figures.push({
      label: t('dashboard.byMonthEnd'),
      value: estimate === undefined ? null : estimate === null ? t('dashboard.tooEarly') : whole(estimate),
      about: [t('dashboard.byMonthEndAbout'), estimate === null && t('dashboard.tooEarlyAbout')],
    });
  }
  // The server only knows the pace of this month; without an answer there is no figure to show.
  if (period.isCurrentMonth && !pace.isError) {
    figures.push({
      label: t('dashboard.dailyAvg'),
      value: pace.data ? whole(pace.data.dailyAverage) : null,
      about: [
        t('dashboard.dailyAvgAbout'),
        !!forecast &&
          perDay > 0 &&
          t(forecast.daysLeft === 1 ? 'dashboard.perDayLast' : 'dashboard.perDay', { amount: whole(Math.floor(perDay) || perDay), count: forecast.daysLeft }),
        !!forecast && forecast.safeToSpendPerDay === 0 && t('dashboard.nothingLeft'),
        reserved !== undefined && reserved > 0 && t('dashboard.reserved', { amount: whole(reserved) }),
      ],
    });
  }
  figures.push({
    label: t('dashboard.fixed'),
    value: whole(cashFlow.fixed),
    about: [t('dashboard.fixedAbout'), period.isCurrentMonth && toCome],
  });
  const shown = open === undefined ? undefined : figures[open];

  return (
    <View style={styles.figures}>
      {figures.map(({ label, value }, index) => (
        <Pressable
          key={label}
          ref={(button) => {
            buttons.current[index] = button;
          }}
          role="button"
          onPress={() => {
            anchor.current = buttons.current[index];
            setOpen(index);
            setIsOpen(true);
          }}
          style={(state) => [styles.figure, pressStyle(state)]}
        >
          <View style={styles.name}>
            <Text size="caption" tone="dim">
              {label}
            </Text>
            <Icon name="info" size={14} tone="dim" />
          </View>
          {value === null ? (
            <Skeleton width={72} text="body" />
          ) : (
            <Text weight="bold" figures>
              {value}
            </Text>
          )}
        </Pressable>
      ))}
      <Sheet anchor={anchor} visible={isOpen && !!shown} onClose={() => setIsOpen(false)} title={shown?.label ?? ''}>
        {shown?.value && (
          <Text size="title" weight="bold" figures>
            {shown.value}
          </Text>
        )}
        {shown?.about.map((text) => !!text && <Text key={text}>{text}</Text>)}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { gap: space.sm },
  figures: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.sm, rowGap: space.sm },
  figure: { flexGrow: 1, minHeight: TOUCH, gap: 2, justifyContent: 'center' },
  name: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
});
