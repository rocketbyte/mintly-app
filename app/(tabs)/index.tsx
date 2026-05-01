import React, { useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions, Platform, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useThemeColors } from '../../constants/theme';
import { CATEGORIES } from '../../constants/categories';
import { useAppStore, selectTotalSpent } from '../../store';
import { fmt } from '../../components/primitives';
import { DonutChart } from '../../components/charts/DonutChart';
import { AreaChart } from '../../components/charts/AreaChart';
import TransactionItem from '../../components/TransactionItem';
import { format } from 'date-fns';

const TREND = [120,95,180,210,145,130,95,220,310,180,205,135,185,415,155,112,98,205,240,175,130,115,92,87,175,238,205,95,145,125];

export default function DashboardScreen() {
  const { isDark, transactions, budget, alerts, pending } = useAppStore();
  const t = useThemeColors(isDark);

  const totalSpent = useMemo(() => selectTotalSpent(transactions), [transactions]);
  const budgetLimit = budget?.limit_amount ?? 3800;
  const remaining = budgetLimit - totalSpent;
  const daysLeft = 12;
  const dailyAvg = totalSpent / 18;
  const pct = (totalSpent / budgetLimit) * 100;

  const topCats = useMemo(() => {
    if (!budget) return [];
    return [...budget.categories].sort((a, b) => b.spent - a.spent).slice(0, 6);
  }, [budget]);

  if (Platform.OS === 'web') {
    return <WebDashboard t={t} isDark={isDark} totalSpent={totalSpent} budgetLimit={budgetLimit}
      remaining={remaining} daysLeft={daysLeft} dailyAvg={dailyAvg} pct={pct}
      topCats={topCats} transactions={transactions} pending={pending} budget={budget} />;
  }

  return <MobileDashboard t={t} isDark={isDark} totalSpent={totalSpent} budgetLimit={budgetLimit}
    remaining={remaining} daysLeft={daysLeft} dailyAvg={dailyAvg} pct={pct}
    topCats={topCats} transactions={transactions} pending={pending} budget={budget} />;
}

// ── WEB LAYOUT ────────────────────────────────────────────────
function WebDashboard({ t, isDark, totalSpent, budgetLimit, remaining, daysLeft, dailyAvg, pct, topCats, transactions, pending, budget }: any) {
  const recentTxs = transactions.slice(0, 6);

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <View style={[webStyles.main, { padding: 32 }]}>
        {/* Top bar */}
        <View style={webStyles.topBar}>
          <View>
            <Text style={[webStyles.topBarSub, { color: t.dim }]}>OVERVIEW</Text>
            <Text style={[webStyles.topBarTitle, { color: t.ink }]}>April 2026</Text>
          </View>
          <View style={webStyles.topBarActions}>
            <View style={[webStyles.dateChip, { backgroundColor: t.card, borderColor: t.hair }]}>
              <Text style={{ fontSize: 13, color: t.dim }}>📅</Text>
              <Text style={[webStyles.dateChipText, { color: t.ink }]}>Apr 1 — Apr 30</Text>
              <Text style={{ color: t.dim }}>›</Text>
            </View>
            <Pressable style={[webStyles.addBtn, { backgroundColor: t.ink }]} onPress={() => router.push('/(tabs)/chat' as any)}>
              <Text style={{ color: t.bg, fontSize: 14 }}>+</Text>
              <Text style={[webStyles.addBtnText, { color: t.bg }]}>Add expense</Text>
            </Pressable>
          </View>
        </View>

        {/* KPI row */}
        <View style={webStyles.kpiRow}>
          {[
            { label: 'Spent', value: fmt(totalSpent, { cents: false }), sub: `of ${fmt(budgetLimit, { cents: false })}`, color: t.ink },
            { label: 'Remaining', value: fmt(remaining, { cents: false }), sub: `${daysLeft} days left`, color: t.accent },
            { label: 'Daily avg', value: fmt(dailyAvg, { cents: false }), sub: '+4% vs March', color: t.ink },
            { label: 'Auto-captured', value: '47', sub: `${pending.length} need review`, color: t.ink },
          ].map((k, i) => (
            <View key={i} style={[webStyles.kpiCard, { backgroundColor: t.card, borderColor: t.hair }]}>
              <Text style={[webStyles.kpiLabel, { color: t.dim }]}>{k.label}</Text>
              <Text style={[webStyles.kpiValue, { color: k.color }]}>{k.value}</Text>
              <Text style={[webStyles.kpiSub, { color: t.dim }]}>{k.sub}</Text>
            </View>
          ))}
        </View>

        {/* Chart + AI note */}
        <View style={webStyles.row2}>
          {/* Area chart */}
          <View style={[webStyles.chartCard, { backgroundColor: t.card, borderColor: t.hair }]}>
            <View style={webStyles.cardHeader}>
              <Text style={[webStyles.cardTitle, { color: t.ink }]}>Daily spend</Text>
              <Text style={[webStyles.cardSub, { color: t.dim, fontFamily: 'JetBrainsMono' }]}>30 days</Text>
            </View>
            <AreaChart points={TREND} width={500} height={160} color={t.accent}
              fill={isDark ? 'rgba(184,150,107,0.18)' : 'rgba(139,111,71,0.14)'} />
            <View style={webStyles.chartLabels}>
              {['Mar 20', 'Apr 1', 'Apr 10', 'Today'].map((l) => (
                <Text key={l} style={[webStyles.chartLabel, { color: t.dim, fontFamily: 'JetBrainsMono' }]}>{l}</Text>
              ))}
            </View>
          </View>

          {/* AI note */}
          <View style={[webStyles.aiCard, { backgroundColor: t.aiBg, borderColor: t.aiBorder }]}>
            <View style={webStyles.aiHeader}>
              <View style={[webStyles.aiDot, { backgroundColor: t.accent }]}>
                <Text style={{ color: '#FFF', fontSize: 11 }}>✦</Text>
              </View>
              <Text style={[webStyles.aiLabel, { color: t.accent }]}>MONTHLY NOTE</Text>
            </View>
            <Text style={[webStyles.aiBody, { color: t.ink }]}>
              Running <Text style={{ fontWeight: '700' }}>4% over pace</Text> from a one-time Equinox renewal. Food is <Text style={{ fontWeight: '700' }}>$92 below March</Text>. Projected landing: <Text style={{ fontWeight: '700' }}>$3,850</Text> — about $50 over.
            </Text>
            <View style={webStyles.aiActions}>
              <Pressable style={[webStyles.aiBtn, { backgroundColor: t.accent }]}>
                <Text style={{ color: '#FFF', fontSize: 12, fontFamily: 'InterSemiBold' }}>Flag Equinox</Text>
              </Pressable>
              <Pressable style={[webStyles.aiBtn2, { borderColor: t.accent }]}
                onPress={() => router.push('/(tabs)/chat' as any)}>
                <Text style={{ color: t.accent, fontSize: 12, fontFamily: 'InterSemiBold' }}>Ask Mintly</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Categories + Recent */}
        <View style={webStyles.row2}>
          {/* Categories */}
          <View style={[webStyles.halfCard, { backgroundColor: t.card, borderColor: t.hair }]}>
            <Text style={[webStyles.cardTitle, { color: t.ink, marginBottom: 14 }]}>Categories</Text>
            {topCats.map((c: any) => {
              const cat = CATEGORIES[c.category as keyof typeof CATEGORIES];
              const p = (c.spent / c.budget) * 100;
              const over = p > 100;
              return (
                <View key={c.category} style={{ marginBottom: 12 }}>
                  <View style={webStyles.catRow}>
                    <View style={webStyles.catLeft}>
                      <View style={[webStyles.catDot, { backgroundColor: cat?.color ?? '#888' }]} />
                      <Text style={[webStyles.catName, { color: t.ink }]}>{cat?.label ?? c.category}</Text>
                    </View>
                    <Text style={[webStyles.catAmt, { color: over ? t.neg : t.dim, fontFamily: 'JetBrainsMono' }]}>
                      {fmt(c.spent, { cents: false })}{' '}
                      <Text style={{ opacity: 0.5 }}>/ {fmt(c.budget, { cents: false })}</Text>
                    </Text>
                  </View>
                  <View style={[webStyles.barBg, { backgroundColor: isDark ? 'rgba(245,241,232,0.06)' : '#EEE8DF' }]}>
                    <View style={[webStyles.barFill, {
                      width: `${Math.min(100, p)}%` as any,
                      backgroundColor: over ? t.neg : (cat?.color ?? t.accent),
                    }]} />
                  </View>
                </View>
              );
            })}
          </View>

          {/* Recent transactions */}
          <View style={[webStyles.halfCard, { backgroundColor: t.card, borderColor: t.hair }]}>
            <View style={[webStyles.cardHeader, { marginBottom: 10 }]}>
              <Text style={[webStyles.cardTitle, { color: t.ink }]}>Recent transactions</Text>
              <Pressable onPress={() => router.push('/(tabs)/transactions' as any)}>
                <Text style={{ color: t.accent, fontSize: 12, fontFamily: 'InterSemiBold' }}>See all →</Text>
              </Pressable>
            </View>
            {recentTxs.map((tx: any, i: number) => {
              const cat = CATEGORIES[tx.category as keyof typeof CATEGORIES];
              return (
                <View key={tx.id} style={[webStyles.txRow, i < recentTxs.length - 1 && { borderBottomColor: t.hair, borderBottomWidth: 0.5 }]}>
                  <View style={[webStyles.txTile, { backgroundColor: cat?.tint ?? '#EEE' }]}>
                    <Text style={{ fontSize: 14 }}>{cat?.emoji ?? '📦'}</Text>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[webStyles.txMerchant, { color: t.ink }]} numberOfLines={1}>{tx.merchant}</Text>
                    <Text style={[webStyles.txMeta, { color: t.dim }]}>
                      {format(new Date(tx.date + 'T00:00:00'), 'MMM d')} · {cat?.label}
                    </Text>
                  </View>
                  <Text style={[webStyles.txAmt, { color: tx.amount > 0 ? '#4A7A5C' : t.ink, fontFamily: 'JetBrainsMonoMedium' }]}>
                    {fmt(tx.amount, { sign: tx.amount > 0 })}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

// ── MOBILE LAYOUT ─────────────────────────────────────────────
function MobileDashboard({ t, isDark, totalSpent, budgetLimit, remaining, daysLeft, dailyAvg, pct, topCats, transactions, pending, budget }: any) {
  const recentTxs = transactions.slice(0, 4);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top']}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={mobStyles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={mobStyles.header}>
          <View>
            <Text style={[mobStyles.headerSub, { color: t.dim }]}>GOOD MORNING, DANI</Text>
            <Text style={[mobStyles.headerTitle, { color: t.ink }]}>April at a glance</Text>
          </View>
          <View style={[mobStyles.avatar, { backgroundColor: t.accent }]}>
            <Text style={mobStyles.avatarText}>DR</Text>
          </View>
        </View>

        {/* Budget hero */}
        <View style={[mobStyles.card, { backgroundColor: t.card, borderColor: t.hair }]}>
          <View style={mobStyles.heroTop}>
            <Text style={[mobStyles.label, { color: t.dim }]}>SPENT THIS PERIOD</Text>
            <Text style={[mobStyles.daysLeft, { color: t.dim, fontFamily: 'JetBrainsMono' }]}>{daysLeft}d left</Text>
          </View>
          <View style={mobStyles.heroAmountRow}>
            <Text style={[mobStyles.heroAmount, { color: t.ink }]}>{fmt(totalSpent, { cents: false })}</Text>
            <Text style={[mobStyles.heroLimit, { color: t.dim }]}>/ {fmt(budgetLimit, { cents: false })}</Text>
          </View>
          {/* Stacked progress bar */}
          <View style={[mobStyles.stackedBar, { backgroundColor: isDark ? 'rgba(245,241,232,0.06)' : '#EEE8DF' }]}>
            {topCats.map((c: any) => (
              <View key={c.category} style={{
                width: `${(c.spent / budgetLimit) * 100}%` as any,
                backgroundColor: CATEGORIES[c.category as keyof typeof CATEGORIES]?.color ?? '#888',
                height: '100%',
              }} />
            ))}
          </View>
          <View style={mobStyles.statsRow}>
            {[
              { label: 'REMAINING', value: fmt(remaining, { cents: false }), color: t.ink },
              { label: 'DAILY AVG', value: fmt(dailyAvg, { cents: false }), color: t.ink },
              { label: 'PACE', value: '+4%', color: t.neg },
            ].map((s) => (
              <View key={s.label}>
                <Text style={[mobStyles.statLabel, { color: t.dim }]}>{s.label}</Text>
                <Text style={[mobStyles.statValue, { color: s.color, fontFamily: 'JetBrainsMonoMedium' }]}>{s.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* AI note */}
        <View style={[mobStyles.aiCard, { backgroundColor: t.aiBg, borderColor: t.aiBorder }]}>
          <View style={mobStyles.aiHeader}>
            <View style={[mobStyles.aiDot, { backgroundColor: t.accent }]}>
              <Text style={{ color: '#FFF', fontSize: 10 }}>✦</Text>
            </View>
            <Text style={[mobStyles.aiLabel, { color: t.accent }]}>PENNY · MONTHLY NOTE</Text>
          </View>
          <Text style={[mobStyles.aiBody, { color: t.ink }]}>
            You're running <Text style={{ fontWeight: '700' }}>4% over pace</Text>, mostly from a one-time{' '}
            <Text style={{ fontWeight: '700' }}>Equinox renewal</Text>. Food is <Text style={{ fontWeight: '700' }}>$92 below March</Text>. Projected landing: <Text style={{ fontWeight: '700' }}>{fmt(3850, { cents: false })}</Text>.
          </Text>
        </View>

        {/* Categories donut */}
        <View style={[mobStyles.card, { backgroundColor: t.card, borderColor: t.hair }]}>
          <View style={mobStyles.sectionRow}>
            <Text style={[mobStyles.sectionTitle, { color: t.ink }]}>Categories</Text>
            <Text style={[{ color: t.dim, fontSize: 12 }]}>April ›</Text>
          </View>
          <View style={mobStyles.chartRow}>
            <DonutChart
              segments={topCats.map((c: any) => ({ value: c.spent, color: CATEGORIES[c.category as keyof typeof CATEGORIES]?.color ?? '#888', label: c.category }))}
              size={130} thickness={18}
              center={
                <View style={{ alignItems: 'center' }}>
                  <Text style={[mobStyles.donutSub, { color: t.dim }]}>of {fmt(budgetLimit, { cents: false })}</Text>
                  <Text style={[mobStyles.donutPct, { color: t.ink }]}>{Math.round(pct)}%</Text>
                </View>
              }
            />
            <View style={{ flex: 1, gap: 8 }}>
              {topCats.slice(0, 5).map((c: any) => {
                const cat = CATEGORIES[c.category as keyof typeof CATEGORIES];
                return (
                  <View key={c.category} style={mobStyles.legendRow}>
                    <View style={[mobStyles.legendDot, { backgroundColor: cat?.color ?? '#888' }]} />
                    <Text style={[mobStyles.legendLabel, { color: t.ink }]} numberOfLines={1}>{cat?.label}</Text>
                    <Text style={[mobStyles.legendAmt, { color: t.dim, fontFamily: 'JetBrainsMono' }]}>{fmt(c.spent, { cents: false })}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* Pending banner */}
        {pending.length > 0 && (
          <TouchableOpacity
            style={[mobStyles.pendingBanner, { backgroundColor: isDark ? '#1C1810' : '#FFF8EE', borderColor: isDark ? 'rgba(139,111,71,0.3)' : 'rgba(139,111,71,0.2)' }]}
            onPress={() => router.push('/(tabs)/alerts')}
          >
            <Text style={{ fontSize: 14 }}>✦</Text>
            <Text style={[{ flex: 1, fontSize: 13, fontFamily: 'InterMedium', color: t.accent }]}>
              {pending.length} transaction{pending.length > 1 ? 's' : ''} caught by Mintly — needs review
            </Text>
            <Text style={{ color: t.dim, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
        )}

        {/* Tips */}
        <Text style={[mobStyles.tipHeader, { color: t.dim }]}>SUGGESTIONS</Text>
        {[
          { icon: '💡', title: 'Cap coffee at $50/mo', body: 'You spent $68 this month. A cap would save ~$220/yr.' },
          { icon: '🚩', title: 'Flag Equinox as non-recurring', body: "Improves next month's forecast." },
        ].map((tip, i) => (
          <TouchableOpacity key={i} style={[mobStyles.tipCard, { backgroundColor: t.card, borderColor: t.hair }]} activeOpacity={0.75}>
            <View style={[mobStyles.tipIcon, { backgroundColor: t.aiBg }]}>
              <Text style={{ fontSize: 16 }}>{tip.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[mobStyles.tipTitle, { color: t.ink }]}>{tip.title}</Text>
              <Text style={[mobStyles.tipBody, { color: t.dim }]}>{tip.body}</Text>
            </View>
            <Text style={{ color: t.dim, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
        ))}

        {/* Recent */}
        <View style={mobStyles.recentHeader}>
          <Text style={[mobStyles.sectionTitle, { color: t.ink }]}>Recent</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/transactions')}>
            <Text style={{ color: t.accent, fontSize: 14, fontFamily: 'InterMedium' }}>See all</Text>
          </TouchableOpacity>
        </View>
        <View style={[mobStyles.txList, { backgroundColor: t.card, borderColor: t.hair }]}>
          {recentTxs.map((tx: any, i: number) => (
            <View key={tx.id} style={i < recentTxs.length - 1 ? [mobStyles.txBorder, { borderBottomColor: t.hair }] : undefined}>
              <TransactionItem transaction={tx} dark={isDark} />
            </View>
          ))}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────
const webStyles = StyleSheet.create({
  main: {},
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 },
  topBarSub: { fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 2 },
  topBarTitle: { fontSize: 26, fontFamily: 'InterBold', letterSpacing: -0.8 },
  topBarActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  dateChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    height: 34, paddingHorizontal: 12, borderRadius: 8, borderWidth: 0.5,
  },
  dateChipText: { fontSize: 13, fontFamily: 'Inter' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    height: 34, paddingHorizontal: 14, borderRadius: 8,
  },
  addBtnText: { fontSize: 13, fontFamily: 'InterSemiBold' },
  kpiRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  kpiCard: {
    flex: 1, borderRadius: 12, padding: 14, borderWidth: 0.5,
  },
  kpiLabel: { fontSize: 10, fontFamily: 'InterBold', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 4 },
  kpiValue: { fontSize: 26, fontFamily: 'InterBold', letterSpacing: -0.7, marginBottom: 2 },
  kpiSub: { fontSize: 12, fontFamily: 'Inter' },
  row2: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  chartCard: { flex: 2, borderRadius: 12, padding: 20, borderWidth: 0.5 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 },
  cardTitle: { fontSize: 14, fontFamily: 'InterSemiBold' },
  cardSub: { fontSize: 11 },
  chartLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  chartLabel: { fontSize: 10 },
  aiCard: { flex: 1, borderRadius: 12, padding: 18, borderWidth: 0.5 },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  aiDot: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  aiLabel: { fontSize: 10, fontFamily: 'InterBold', letterSpacing: 0.6, textTransform: 'uppercase' },
  aiBody: { fontSize: 13, fontFamily: 'Inter', lineHeight: 20, flex: 1 },
  aiActions: { flexDirection: 'row', gap: 6, marginTop: 12 },
  aiBtn: { flex: 1, padding: 8, borderRadius: 8, alignItems: 'center' },
  aiBtn2: { padding: 8, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center', borderWidth: 0.5 },
  halfCard: { flex: 1, borderRadius: 12, padding: 20, borderWidth: 0.5 },
  catRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  catLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catDot: { width: 8, height: 8, borderRadius: 2 },
  catName: { fontSize: 12, fontFamily: 'InterMedium' },
  catAmt: { fontSize: 12 },
  barBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  txTile: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  txMerchant: { fontSize: 13, fontFamily: 'InterMedium' },
  txMeta: { fontSize: 11, fontFamily: 'Inter', marginTop: 1 },
  txAmt: { fontSize: 13, fontFamily: 'InterSemiBold' },
});

const mobStyles = StyleSheet.create({
  scroll: { paddingHorizontal: 16, paddingBottom: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 8, paddingBottom: 12 },
  headerSub: { fontSize: 12, fontFamily: 'InterMedium', letterSpacing: 0.5, marginBottom: 2 },
  headerTitle: { fontSize: 26, fontFamily: 'InterBold', letterSpacing: -0.8 },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFF', fontSize: 13, fontFamily: 'InterBold', letterSpacing: 0.3 },
  card: { borderRadius: 24, padding: 20, marginBottom: 12, borderWidth: 0.5, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 3, elevation: 1 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.8, textTransform: 'uppercase' },
  daysLeft: { fontSize: 11 },
  heroAmountRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 16 },
  heroAmount: { fontSize: 44, fontFamily: 'InterBold', letterSpacing: -1.6, lineHeight: 48 },
  heroLimit: { fontSize: 16, fontFamily: 'Inter', paddingBottom: 6 },
  stackedBar: { height: 10, borderRadius: 5, overflow: 'hidden', flexDirection: 'row', marginBottom: 14 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statLabel: { fontSize: 10, fontFamily: 'InterBold', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 3 },
  statValue: { fontSize: 17 },
  aiCard: { borderRadius: 20, padding: 18, marginBottom: 12, borderWidth: 0.5 },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  aiDot: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  aiLabel: { fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.6 },
  aiBody: { fontSize: 15, fontFamily: 'Inter', lineHeight: 22, letterSpacing: -0.2 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.3 },
  chartRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 8, height: 8, borderRadius: 2 },
  legendLabel: { flex: 1, fontSize: 13, fontFamily: 'Inter' },
  legendAmt: { fontSize: 13 },
  donutSub: { fontSize: 10, fontFamily: 'InterBold', letterSpacing: 0.5, textTransform: 'uppercase' },
  donutPct: { fontSize: 22, fontFamily: 'InterBold', letterSpacing: -0.5, lineHeight: 26 },
  pendingBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: 0.5, marginBottom: 12 },
  tipHeader: { fontSize: 12, fontFamily: 'InterBold', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8, marginLeft: 4, marginTop: 4 },
  tipCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 0.5, marginBottom: 8 },
  tipIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tipTitle: { fontSize: 14, fontFamily: 'InterSemiBold', letterSpacing: -0.2, marginBottom: 2 },
  tipBody: { fontSize: 12, fontFamily: 'Inter', lineHeight: 17 },
  recentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 8 },
  txList: { borderRadius: 16, overflow: 'hidden', borderWidth: 0.5 },
  txBorder: { borderBottomWidth: 0.5 },
});
