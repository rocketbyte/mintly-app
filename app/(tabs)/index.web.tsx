import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CATEGORIES, type CategoryKey } from '@/constants/categories';
import { useThemeColors } from '@/constants/theme';
import { fmt } from '@/components/primitives';
import { AreaChart } from '@/components/charts/AreaChart';
import { RecentTransactionsCard } from '@/components/dashboard/recent-transactions.web';
import { EmptyMonthlyNote } from '@/components/dashboard/EmptyMonthlyNote';
import { PeriodPicker } from '@/components/dashboard/PeriodPicker';
import { LinkGmailCard } from '@/components/LinkGmailCard';
import { NextCardPayment } from '@/components/cards/NextCardPayment';
import { MobileDashboard } from '@/components/dashboard/MobileDashboard';
import { useDashboardData } from '@/hooks/use-dashboard-data';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useLatestMonthlyAnalysis } from '@/hooks/use-latest-monthly-analysis';
import { format } from 'date-fns';
import { es as esDateFns } from 'date-fns/locale';
import { describePeriodLong, localDateOf, periodLabel as labelOf, toIsoDate, type DatePeriod } from '@/lib/period';
import { useTranslation, useCategoryLabel } from '@/lib/i18n';
import { countsAsSpending } from '@/lib/card-figures';
import type { CategoryRow } from '@/lib/dashboard-figures';
import type { Transaction } from '@/types';

/**
 * Real daily expense totals across the dashboard period (up to today). The
 * dashboard query returns the whole period (limit 200), so summing client-side
 * is faithful for personal volumes; days without spending plot as zero.
 */
function dailySpendSeries(transactions: Transaction[], period: DatePeriod) {
  const today = toIsoDate(new Date());
  const end = period.endDate < today ? period.endDate : today;
  const days: string[] = [];
  let cursor = Date.UTC(+period.startDate.slice(0, 4), +period.startDate.slice(5, 7) - 1, +period.startDate.slice(8, 10));
  const endMs = Date.UTC(+end.slice(0, 4), +end.slice(5, 7) - 1, +end.slice(8, 10));
  while (cursor <= endMs && days.length < 92) {
    days.push(new Date(cursor).toISOString().slice(0, 10));
    cursor += 86_400_000;
  }
  const totals = new Map<string, number>();
  for (const tx of transactions) {
    if (!countsAsSpending(tx)) continue;
    const day = localDateOf(tx.transactionDate);
    totals.set(day, (totals.get(day) ?? 0) + Math.abs(tx.amount));
  }
  const points = days.map((d) => totals.get(d) ?? 0);
  // AreaChart needs at least two points to draw a segment.
  return { days, points: points.length === 1 ? [points[0], points[0]] : points };
}

export default function DashboardScreenWeb() {
  const { isDesktop } = useBreakpoint();
  if (!isDesktop) return <MobileDashboard withSafeArea={false} />;
  return <DesktopDashboard />;
}

function DesktopDashboard() {
  const data = useDashboardData();
  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <View style={styles.main}>
        <TopBar data={data} />
        <LinkGmailCard isDark={data.isDark} />
        <NextCardPayment isDark={data.isDark} />
        <KpiRow data={data} />
        <View style={styles.row2}>
          <ChartCard data={data} />
          <AiNote isDark={data.isDark} />
        </View>
        <View style={styles.row2}>
          <CategoriesCard isDark={data.isDark} categories={data.categoryRows} />
          <RecentTransactionsCard isDark={data.isDark} transactions={data.transactions} />
        </View>
      </View>
    </ScrollView>
  );
}

interface ThemeProps {
  isDark: boolean;
}

interface TopBarProps {
  data: ReturnType<typeof useDashboardData>;
}

function TopBar({ data }: TopBarProps) {
  const c = useThemeColors(data.isDark);
  const { t } = useTranslation();
  return (
    <View style={styles.topBar}>
      <View>
        <Text style={[styles.topBarSub, { color: c.dim }]}>{t('dashboard.overview')}</Text>
        <Text style={[styles.topBarTitle, { color: c.ink }]}>
          {describePeriodLong(data.period)}
        </Text>
      </View>
      <View style={styles.topBarActions}>
        <PeriodPicker isDark={data.isDark} periodKey={data.periodKey} period={data.period} onChange={data.setPeriodKey} />
        <Pressable
          style={[styles.addBtn, { backgroundColor: c.accent }]}
          onPress={() => router.push('/(tabs)/chat' as any)}
        >
          <Text style={{ color: '#FFF', fontSize: 14 }}>+</Text>
          <Text style={[styles.addBtnText, { color: '#FFF' }]}>{t('dashboard.addExpense')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

interface KpiRowProps {
  data: ReturnType<typeof useDashboardData>;
}

function KpiRow({ data }: KpiRowProps) {
  const c = useThemeColors(data.isDark);
  const { t } = useTranslation();
  const balance = data.balance;
  const { label, amount, isNegative, net } = data.balanceFigure;
  const periodLabel = labelOf(data.periodKey);

  const cards = [
    {
      label: t(`dashboard.${label}`),
      value: fmt(amount, { cents: false }),
      sub: `${periodLabel} · ${balance?.count ?? 0} ${t('common.tx')}`,
      note: data.cardCosts > 0 ? t('dashboard.cardCosts', { amount: fmt(data.cardCosts) }) : undefined,
      color: isNegative ? c.neg : c.ink,
    },
    {
      label: t('dashboard.income'),
      value: fmt(balance?.credits ?? 0, { cents: false }),
      sub: `${periodLabel}`,
      color: c.pos,
    },
    {
      label: t('dashboard.expenses'),
      value: fmt(balance?.debits ?? 0, { cents: false }),
      sub: data.budgetFill
        ? `${t('common.of')} ${data.budgetHidden ? '•••' : fmt(data.budgetLimit, { cents: false })}`
        : periodLabel,
      color: c.neg,
    },
    ...(net === null ? [] : [{
      label: t('dashboard.incomeMinusExpenses'),
      value: fmt(net, { cents: false }),
      sub: periodLabel,
      color: net < 0 ? c.neg : c.ink,
    }]),
    { label: t('dashboard.dailyAvg'), value: fmt(data.dailyAvg, { cents: false }), sub: t('dashboard.daysLeft', { count: data.daysLeft }), color: c.ink },
    { label: t('dashboard.fixed'), value: fmt(data.fixedExpenses, { cents: false }), sub: `${periodLabel}`, color: c.ink },
  ];
  return (
    <View style={styles.kpiRow}>
      {cards.map((card) => (
        <View key={card.label} style={[styles.kpiCard, net !== null && styles.kpiCardInThrees, { backgroundColor: c.card, borderColor: c.hair }]}>
          <Text style={[styles.kpiLabel, { color: c.dim }]}>{card.label}</Text>
          <Text style={[styles.kpiValue, { color: card.color }]}>{card.value}</Text>
          <Text style={[styles.kpiSub, { color: c.dim }]}>{card.sub}</Text>
          {card.note && <Text style={[styles.kpiSub, { color: c.dim }]}>{card.note}</Text>}
        </View>
      ))}
    </View>
  );
}

function ChartCard({ data }: { data: ReturnType<typeof useDashboardData> }) {
  const c = useThemeColors(data.isDark);
  const { t, language } = useTranslation();
  const dfnsLocale = language === 'es' ? esDateFns : undefined;
  const [chartWidth, setChartWidth] = React.useState(0);
  const { days, points } = React.useMemo(
    () => dailySpendSeries(data.transactions, data.period),
    [data.transactions, data.period],
  );
  const labelFor = (iso: string) =>
    format(new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)), 'MMM d', { locale: dfnsLocale });
  const labelDays = [0, Math.floor(days.length / 3), Math.floor((2 * days.length) / 3), days.length - 1]
    .filter((v, i, arr) => v >= 0 && arr.indexOf(v) === i)
    .map((i) => days[i]);
  return (
    <View style={[styles.chartCard, { backgroundColor: c.card, borderColor: c.hair }]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: c.ink }]}>{t('dashboard.dailySpend')}</Text>
        <Text style={[styles.cardSub, { color: c.dim, fontFamily: 'JetBrainsMono' }]}>{labelOf(data.periodKey)}</Text>
      </View>
      <View
        style={{ width: '100%' }}
        onLayout={(e) => setChartWidth(e.nativeEvent.layout.width)}
      >
        {chartWidth > 0 && days.length > 0 && (
          <AreaChart points={points} width={chartWidth} height={160} color={c.accent} fill={c.accentTint} />
        )}
      </View>
      <View style={styles.chartLabels}>
        {labelDays.map((day) => (
          <Text key={day} style={[styles.chartLabel, { color: c.dim, fontFamily: 'JetBrainsMono' }]}>
            {labelFor(day)}
          </Text>
        ))}
      </View>
    </View>
  );
}

function AiNote({ isDark }: ThemeProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const latest = useLatestMonthlyAnalysis();

  let body: React.ReactNode;
  if (latest.status === 'loading') {
    body = <Text style={[styles.aiBody, { color: c.dim }]}>{t('dashboard.noteLoading')}</Text>;
  } else if (latest.status === 'empty') {
    body = <EmptyMonthlyNote style={[styles.aiBody, { color: c.dim }]} />;
  } else if (latest.status === 'failed') {
    body = (
      <Text style={[styles.aiBody, { color: c.dim }]}>
        {t('dashboard.noteFailed', { reason: latest.analysis.failureReason ? ` (${latest.analysis.failureReason})` : '' })}
      </Text>
    );
  } else if (latest.status === 'error') {
    body = (
      <Text style={[styles.aiBody, { color: c.dim }]}>
        {t('dashboard.noteError', { error: latest.error })}
      </Text>
    );
  } else {
    body = <Text style={[styles.aiBody, { color: c.ink }]}>{latest.analysis.note}</Text>;
  }

  return (
    <View style={[styles.aiCard, { backgroundColor: c.aiBg, borderColor: c.aiBorder }]}>
      <View style={styles.aiHeader}>
        <View style={[styles.aiDot, { backgroundColor: c.accent }]}>
          <Text style={{ color: '#FFF', fontSize: 11 }}>✦</Text>
        </View>
        <Text style={[styles.aiLabel, { color: c.accent }]}>{t('dashboard.monthlyNote')}</Text>
      </View>
      {body}
      <View style={styles.aiActions}>
        <Pressable
          style={[styles.aiBtnSecondary, { borderColor: c.accent }]}
          onPress={() => router.push('/(tabs)/chat' as any)}
        >
          <Text style={{ color: c.accent, fontSize: 12, fontFamily: 'InterSemiBold' }}>{t('dashboard.askMintly')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

interface CategoriesCardProps extends ThemeProps {
  categories: CategoryRow[];
}

function CategoriesCard({ isDark, categories }: CategoriesCardProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const categoryLabel = useCategoryLabel();
  const barBg = c.track;

  return (
    <View style={[styles.halfCard, { backgroundColor: c.card, borderColor: c.hair }]}>
      <Text style={[styles.cardTitle, { color: c.ink, marginBottom: 14 }]}>{t('dashboard.categories')}</Text>
      {categories.map((entry) => {
        const category = CATEGORIES[entry.category as CategoryKey];
        const over = (entry.percent ?? 0) > 100;
        return (
          <View key={entry.category} style={{ marginBottom: 12 }}>
            <View style={styles.catRow}>
              <View style={styles.catLeft}>
                <View style={[styles.catDot, { backgroundColor: category?.color ?? '#888' }]} />
                <Text style={[styles.catName, { color: c.ink }]}>{categoryLabel(entry.category)}</Text>
              </View>
              <Text style={[styles.catAmt, { color: over ? c.neg : c.dim, fontFamily: 'JetBrainsMono' }]}>
                {fmt(entry.spent, { cents: false })}
                {entry.budget !== undefined && (
                  <Text style={{ opacity: 0.5 }}> / {entry.budget === null ? '•••' : fmt(entry.budget, { cents: false })}</Text>
                )}
              </Text>
            </View>
            {entry.percent !== null && (
              <View style={[styles.barBg, { backgroundColor: barBg }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${Math.min(100, entry.percent)}%` as any,
                      backgroundColor: over ? c.neg : (category?.color ?? c.accent),
                    },
                  ]}
                />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  main: { padding: 32, maxWidth: 1280, width: '100%', alignSelf: 'center' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 12,
  },
  topBarSub: {
    fontSize: 11,
    fontFamily: 'InterBold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  topBarTitle: { fontSize: 26, fontFamily: 'InterBold', letterSpacing: -0.8 },
  topBarActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  addBtnText: { fontSize: 13, fontFamily: 'InterSemiBold' },

  kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  kpiCard: { flexGrow: 1, flexBasis: 160, borderRadius: 12, padding: 14, borderWidth: 0.5 },
  // Six cards make two even rows instead of leaving one alone.
  kpiCardInThrees: { flexBasis: '30%' },
  kpiLabel: {
    fontSize: 10,
    fontFamily: 'InterBold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  kpiValue: { fontSize: 26, fontFamily: 'InterBold', letterSpacing: -0.7, marginBottom: 2 },
  kpiSub: { fontSize: 12, fontFamily: 'Inter' },

  row2: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 12 },

  chartCard: { flexGrow: 2, flexBasis: 320, minWidth: 0, borderRadius: 12, padding: 20, borderWidth: 0.5 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 14,
  },
  cardTitle: { fontSize: 14, fontFamily: 'InterSemiBold' },
  cardSub: { fontSize: 11 },
  chartLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  chartLabel: { fontSize: 10 },

  aiCard: { flexGrow: 1, flexBasis: 260, minWidth: 0, borderRadius: 12, padding: 18, borderWidth: 0.5 },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  aiDot: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  aiLabel: {
    fontSize: 10,
    fontFamily: 'InterBold',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  aiBody: { fontSize: 13, fontFamily: 'Inter', lineHeight: 20, flex: 1 },
  aiActions: { flexDirection: 'row', gap: 6, marginTop: 12 },
  aiBtn: { flex: 1, padding: 8, borderRadius: 8, alignItems: 'center' },
  aiBtnSecondary: {
    padding: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 0.5,
  },

  halfCard: { flexGrow: 1, flexBasis: 280, minWidth: 0, borderRadius: 12, padding: 20, borderWidth: 0.5 },
  catRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  catLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catDot: { width: 8, height: 8, borderRadius: 2 },
  catName: { fontSize: 12, fontFamily: 'InterMedium' },
  catAmt: { fontSize: 12 },
  barBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
});
