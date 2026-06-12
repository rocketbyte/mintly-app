import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CATEGORIES, type CategoryKey } from '@/constants/categories';
import { useThemeColors } from '@/constants/theme';
import { fmt } from '@/components/primitives';
import { AreaChart } from '@/components/charts/AreaChart';
import { RecentTransactionsCard } from '@/components/dashboard/recent-transactions.web';
import { PeriodPicker } from '@/components/dashboard/PeriodPicker';
import { LinkGmailCard } from '@/components/LinkGmailCard';
import { MobileDashboard } from '@/components/dashboard/MobileDashboard';
import { useDashboardData } from '@/hooks/use-dashboard-data';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useLatestMonthlyAnalysis } from '@/hooks/use-latest-monthly-analysis';
import { describePeriod, describePeriodLong } from '@/lib/period';
import type { BudgetCategory } from '@/types';

const TREND = [
  120, 95, 180, 210, 145, 130, 95, 220, 310, 180, 205, 135, 185, 415, 155,
  112, 98, 205, 240, 175, 130, 115, 92, 87, 175, 238, 205, 95, 145, 125,
];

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
        <KpiRow data={data} />
        <View style={styles.row2}>
          <ChartCard isDark={data.isDark} />
          <AiNote isDark={data.isDark} />
        </View>
        <View style={styles.row2}>
          <CategoriesCard isDark={data.isDark} budgetLimit={data.budgetLimit} categories={data.topCategories} />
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
  const t = useThemeColors(data.isDark);
  return (
    <View style={styles.topBar}>
      <View>
        <Text style={[styles.topBarSub, { color: t.dim }]}>OVERVIEW</Text>
        <Text style={[styles.topBarTitle, { color: t.ink }]}>
          {describePeriodLong(data.period)}
        </Text>
      </View>
      <View style={styles.topBarActions}>
        <PeriodPicker isDark={data.isDark} period={data.period} onChange={data.setPeriod} />
        <Pressable
          style={[styles.addBtn, { backgroundColor: t.ink }]}
          onPress={() => router.push('/(tabs)/chat' as any)}
        >
          <Text style={{ color: t.bg, fontSize: 14 }}>+</Text>
          <Text style={[styles.addBtnText, { color: t.bg }]}>Add expense</Text>
        </Pressable>
      </View>
    </View>
  );
}

interface KpiRowProps {
  data: ReturnType<typeof useDashboardData>;
}

function KpiRow({ data }: KpiRowProps) {
  const t = useThemeColors(data.isDark);
  const balance = data.balance;
  const net = data.remaining;
  const periodLabel = describePeriod(data.period);

  const cards = [
    {
      label: 'Balance',
      value: fmt(net, { cents: false }),
      sub: `${periodLabel} · ${balance?.count ?? 0} tx`,
      color: net >= 0 ? t.ink : t.neg,
    },
    {
      label: 'Income',
      value: fmt(balance?.credits ?? 0, { cents: false }),
      sub: `${periodLabel}`,
      color: t.ink,
    },
    {
      label: 'Expenses',
      value: fmt(balance?.debits ?? 0, { cents: false }),
      sub: `of ${fmt(data.budgetLimit, { cents: false })}`,
      color: t.neg,
    },
    { label: 'Daily avg', value: fmt(data.dailyAvg, { cents: false }), sub: `${data.daysLeft}d left`, color: t.ink },
    { label: 'Fixed', value: fmt(data.fixedExpenses, { cents: false }), sub: `${periodLabel}`, color: t.ink },
  ];
  return (
    <View style={styles.kpiRow}>
      {cards.map((card) => (
        <View key={card.label} style={[styles.kpiCard, { backgroundColor: t.card, borderColor: t.hair }]}>
          <Text style={[styles.kpiLabel, { color: t.dim }]}>{card.label}</Text>
          <Text style={[styles.kpiValue, { color: card.color }]}>{card.value}</Text>
          <Text style={[styles.kpiSub, { color: t.dim }]}>{card.sub}</Text>
        </View>
      ))}
    </View>
  );
}

function ChartCard({ isDark }: ThemeProps) {
  const t = useThemeColors(isDark);
  const fill = isDark ? 'rgba(184,150,107,0.18)' : 'rgba(139,111,71,0.14)';
  const [chartWidth, setChartWidth] = React.useState(0);
  return (
    <View style={[styles.chartCard, { backgroundColor: t.card, borderColor: t.hair }]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: t.ink }]}>Daily spend</Text>
        <Text style={[styles.cardSub, { color: t.dim, fontFamily: 'JetBrainsMono' }]}>30 days</Text>
      </View>
      <View
        style={{ width: '100%' }}
        onLayout={(e) => setChartWidth(e.nativeEvent.layout.width)}
      >
        {chartWidth > 0 && (
          <AreaChart points={TREND} width={chartWidth} height={160} color={t.accent} fill={fill} />
        )}
      </View>
      <View style={styles.chartLabels}>
        {['Mar 20', 'Apr 1', 'Apr 10', 'Today'].map((label) => (
          <Text key={label} style={[styles.chartLabel, { color: t.dim, fontFamily: 'JetBrainsMono' }]}>
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}

function AiNote({ isDark }: ThemeProps) {
  const t = useThemeColors(isDark);
  const latest = useLatestMonthlyAnalysis();

  let body: React.ReactNode;
  if (latest.status === 'loading') {
    body = <Text style={[styles.aiBody, { color: t.dim }]}>Loading your monthly note…</Text>;
  } else if (latest.status === 'empty') {
    body = (
      <Text style={[styles.aiBody, { color: t.dim }]}>
        Your monthly note will appear once this month has some activity.
      </Text>
    );
  } else if (latest.status === 'failed') {
    body = (
      <Text style={[styles.aiBody, { color: t.dim }]}>
        This month's note didn't generate{latest.analysis.failureReason ? ` (${latest.analysis.failureReason})` : ''}. It'll retry overnight.
      </Text>
    );
  } else if (latest.status === 'error') {
    body = (
      <Text style={[styles.aiBody, { color: t.dim }]}>
        Couldn't load your monthly note. {latest.error}
      </Text>
    );
  } else {
    body = <Text style={[styles.aiBody, { color: t.ink }]}>{latest.analysis.note}</Text>;
  }

  return (
    <View style={[styles.aiCard, { backgroundColor: t.aiBg, borderColor: t.aiBorder }]}>
      <View style={styles.aiHeader}>
        <View style={[styles.aiDot, { backgroundColor: t.accent }]}>
          <Text style={{ color: '#FFF', fontSize: 11 }}>✦</Text>
        </View>
        <Text style={[styles.aiLabel, { color: t.accent }]}>MONTHLY NOTE</Text>
      </View>
      {body}
      <View style={styles.aiActions}>
        <Pressable
          style={[styles.aiBtnSecondary, { borderColor: t.accent }]}
          onPress={() => router.push('/(tabs)/chat' as any)}
        >
          <Text style={{ color: t.accent, fontSize: 12, fontFamily: 'InterSemiBold' }}>Ask Mintly</Text>
        </Pressable>
      </View>
    </View>
  );
}

interface CategoriesCardProps extends ThemeProps {
  budgetLimit: number;
  categories: BudgetCategory[];
}

function CategoriesCard({ isDark, categories }: CategoriesCardProps) {
  const t = useThemeColors(isDark);
  const barBg = isDark ? 'rgba(245,241,232,0.06)' : '#EEE8DF';

  return (
    <View style={[styles.halfCard, { backgroundColor: t.card, borderColor: t.hair }]}>
      <Text style={[styles.cardTitle, { color: t.ink, marginBottom: 14 }]}>Categories</Text>
      {categories.map((entry) => {
        const category = CATEGORIES[entry.category as CategoryKey];
        // Budget may be masked (null) for members of a hidden-budget wallet;
        // fall back to the server-computed fill so the bar still renders.
        const percent = entry.budget != null && entry.budget > 0
          ? (entry.spent / entry.budget) * 100
          : entry.progressPercent ?? 0;
        const over = percent > 100;
        return (
          <View key={entry.category} style={{ marginBottom: 12 }}>
            <View style={styles.catRow}>
              <View style={styles.catLeft}>
                <View style={[styles.catDot, { backgroundColor: category?.color ?? '#888' }]} />
                <Text style={[styles.catName, { color: t.ink }]}>{category?.label ?? entry.category}</Text>
              </View>
              <Text style={[styles.catAmt, { color: over ? t.neg : t.dim, fontFamily: 'JetBrainsMono' }]}>
                {fmt(entry.spent, { cents: false })}{' '}
                <Text style={{ opacity: 0.5 }}>/ {entry.budget == null ? '•••' : fmt(entry.budget, { cents: false })}</Text>
              </Text>
            </View>
            <View style={[styles.barBg, { backgroundColor: barBg }]}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.min(100, percent)}%` as any,
                    backgroundColor: over ? t.neg : (category?.color ?? t.accent),
                  },
                ]}
              />
            </View>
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
