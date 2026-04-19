import React, { useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors } from '../../constants/colors';
import { useThemeColors } from '../../constants/theme';
import { CATEGORIES } from '../../constants/categories';
import { useAppStore, selectTotalSpent, selectByCategory } from '../../store';
import { fmt } from '../../components/primitives';
import { DonutChart } from '../../components/charts/DonutChart';
import TransactionItem from '../../components/TransactionItem';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { isDark, transactions, budget, alerts, pending } = useAppStore();
  const t = useThemeColors(isDark);

  const totalSpent = useMemo(() => selectTotalSpent(transactions), [transactions]);
  const budgetLimit = budget?.limit_amount ?? 3800;
  const remaining = budgetLimit - totalSpent;
  const daysLeft = 12;
  const dailyAvg = totalSpent / (30 - daysLeft);
  const pace = +4;

  const topCats = useMemo(() => {
    if (!budget) return [];
    return [...budget.categories].sort((a, b) => b.spent - a.spent).slice(0, 5);
  }, [budget]);

  const segments = topCats.map((c) => ({
    value: c.spent,
    color: CATEGORIES[c.category]?.color ?? '#888',
    label: c.category,
  }));

  const recentTxs = transactions.slice(0, 4);
  const unreadAlerts = alerts.filter((a) => !a.read).length;
  const pct = (totalSpent / budgetLimit) * 100;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: t.bg }]} edges={['top']}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.headerSub, { color: t.dim }]}>GOOD MORNING, DANI</Text>
            <Text style={[styles.headerTitle, { color: t.ink }]}>April at a glance</Text>
          </View>
          <View style={[styles.avatar, { backgroundColor: t.accent }]}>
            <Text style={styles.avatarText}>DR</Text>
          </View>
        </View>

        {/* Budget hero card */}
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.hair }]}>
          <View style={styles.heroTop}>
            <Text style={[styles.label, { color: t.dim }]}>SPENT THIS PERIOD</Text>
            <Text style={[styles.daysLeft, { color: t.dim, fontFamily: 'JetBrainsMono' }]}>{daysLeft}d left</Text>
          </View>

          <View style={styles.heroAmountRow}>
            <Text style={[styles.heroAmount, { color: t.ink }]}>{fmt(totalSpent, { cents: false })}</Text>
            <Text style={[styles.heroLimit, { color: t.dim }]}>/ {fmt(budgetLimit, { cents: false })}</Text>
          </View>

          {/* Stacked progress bar — each segment = category */}
          <View style={[styles.stackedBar, { backgroundColor: isDark ? 'rgba(245,241,232,0.06)' : '#EEE8DF' }]}>
            {topCats.map((c, i) => (
              <View
                key={c.category}
                style={{
                  width: `${(c.spent / budgetLimit) * 100}%` as any,
                  backgroundColor: CATEGORIES[c.category]?.color ?? '#888',
                  height: '100%',
                }}
              />
            ))}
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            <View>
              <Text style={[styles.statLabel, { color: t.dim }]}>REMAINING</Text>
              <Text style={[styles.statValue, { color: t.ink, fontFamily: 'JetBrainsMonoMedium' }]}>
                {fmt(remaining, { cents: false })}
              </Text>
            </View>
            <View>
              <Text style={[styles.statLabel, { color: t.dim }]}>DAILY AVG</Text>
              <Text style={[styles.statValue, { color: t.ink, fontFamily: 'JetBrainsMonoMedium' }]}>
                {fmt(dailyAvg, { cents: false })}
              </Text>
            </View>
            <View>
              <Text style={[styles.statLabel, { color: t.dim }]}>PACE</Text>
              <Text style={[styles.statValue, { color: t.neg, fontFamily: 'JetBrainsMonoMedium' }]}>
                +{pace}%
              </Text>
            </View>
          </View>
        </View>

        {/* AI Monthly Note */}
        <View style={[styles.aiCard, { backgroundColor: t.aiBg, borderColor: t.aiBorder }]}>
          <View style={styles.aiHeader}>
            <View style={[styles.aiDot, { backgroundColor: t.accent }]}>
              <Text style={{ fontSize: 10 }}>✦</Text>
            </View>
            <Text style={[styles.aiLabel, { color: t.accent }]}>PENNY · MONTHLY NOTE</Text>
          </View>
          <Text style={[styles.aiBody, { color: t.ink }]}>
            You're running <Text style={{ fontWeight: '700' }}>4% over pace</Text>, mostly from a one-time{' '}
            <Text style={{ fontWeight: '700' }}>Equinox renewal</Text> and a higher grocery week. Rent & utilities are on track. Food is trending{' '}
            <Text style={{ fontWeight: '700' }}>$92 below March</Text> — nice. If you hold the line, you'll land at{' '}
            <Text style={{ fontWeight: '700' }}>{fmt(3850, { cents: false })}</Text>, about $50 over.
          </Text>
        </View>

        {/* Categories card */}
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.hair }]}>
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: t.ink }]}>Categories</Text>
            <View style={styles.sectionAction}>
              <Text style={[styles.sectionActionText, { color: t.dim }]}>April </Text>
              <Text style={[styles.sectionActionText, { color: t.dim }]}>›</Text>
            </View>
          </View>

          <View style={styles.chartRow}>
            <DonutChart
              segments={segments}
              size={130}
              thickness={18}
              center={
                <View style={{ alignItems: 'center' }}>
                  <Text style={[styles.donutSub, { color: t.dim }]}>of {fmt(budgetLimit, { cents: false })}</Text>
                  <Text style={[styles.donutPct, { color: t.ink }]}>{Math.round(pct)}%</Text>
                </View>
              }
            />
            <View style={styles.legend}>
              {topCats.slice(0, 5).map((c) => {
                const cat = CATEGORIES[c.category];
                return (
                  <View key={c.category} style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: cat?.color ?? '#888' }]} />
                    <Text style={[styles.legendLabel, { color: t.ink }]} numberOfLines={1}>
                      {cat?.label ?? c.category}
                    </Text>
                    <Text style={[styles.legendAmt, { color: t.dim, fontFamily: 'JetBrainsMono' }]}>
                      {fmt(c.spent, { cents: false })}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* Pending review banner */}
        {pending.length > 0 && (
          <TouchableOpacity
            style={[styles.pendingBanner, { backgroundColor: isDark ? '#1C1810' : '#FFF8EE', borderColor: isDark ? 'rgba(139,111,71,0.3)' : 'rgba(139,111,71,0.2)' }]}
            onPress={() => router.push('/(tabs)/alerts')}
          >
            <Text style={{ fontSize: 14 }}>✦</Text>
            <Text style={[styles.pendingText, { color: t.accent }]}>
              {pending.length} transaction{pending.length > 1 ? 's' : ''} caught by Penny — needs review
            </Text>
            <Text style={[{ color: t.dim, fontSize: 18 }]}>›</Text>
          </TouchableOpacity>
        )}

        {/* Tips */}
        <Text style={[styles.tipHeader, { color: t.dim }]}>SUGGESTIONS</Text>
        {[
          { icon: '💡', title: 'Cap coffee at $50/mo', body: 'You spent $68 this month. A cap would save ~$220/yr.' },
          { icon: '🚩', title: 'Flag Equinox as non-recurring', body: "Improves next month's forecast." },
        ].map((tip, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.tipCard, { backgroundColor: t.card, borderColor: t.hair }]}
            activeOpacity={0.75}
          >
            <View style={[styles.tipIcon, { backgroundColor: t.aiBg }]}>
              <Text style={{ fontSize: 16 }}>{tip.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.tipTitle, { color: t.ink }]}>{tip.title}</Text>
              <Text style={[styles.tipBody, { color: t.dim }]}>{tip.body}</Text>
            </View>
            <Text style={{ color: t.dim, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
        ))}

        {/* Recent transactions */}
        <View style={styles.recentHeader}>
          <Text style={[styles.sectionTitle, { color: t.ink }]}>Recent</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/transactions')}>
            <Text style={[styles.seeAll, { color: t.accent }]}>See all</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.txList, { backgroundColor: t.card, borderColor: t.hair }]}>
          {recentTxs.map((tx, i) => (
            <View key={tx.id} style={i < recentTxs.length - 1 ? [styles.txBorder, { borderBottomColor: t.hair }] : undefined}>
              <TransactionItem transaction={tx} dark={isDark} />
            </View>
          ))}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 16, paddingBottom: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingVertical: 12,
    paddingTop: 8,
    marginBottom: 4,
  },
  headerSub: {
    fontSize: 12,
    fontFamily: 'InterMedium',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: 'InterBold',
    letterSpacing: -0.8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFF', fontSize: 13, fontFamily: 'InterBold', letterSpacing: 0.3 },

  // Card
  card: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 12,
    borderWidth: 0.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },

  // Hero
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 11,
    fontFamily: 'InterBold',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  daysLeft: { fontSize: 11 },
  heroAmountRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginBottom: 16,
  },
  heroAmount: {
    fontSize: 44,
    fontFamily: 'InterBold',
    letterSpacing: -1.6,
    lineHeight: 48,
  },
  heroLimit: { fontSize: 16, fontFamily: 'Inter', paddingBottom: 6 },
  stackedBar: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    flexDirection: 'row',
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statLabel: {
    fontSize: 10,
    fontFamily: 'InterBold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  statValue: { fontSize: 17, fontFamily: 'InterSemiBold' },

  // AI card
  aiCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    borderWidth: 0.5,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  aiDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiLabel: {
    fontSize: 11,
    fontFamily: 'InterBold',
    letterSpacing: 0.6,
  },
  aiBody: {
    fontSize: 15,
    fontFamily: 'Inter',
    lineHeight: 22,
    letterSpacing: -0.2,
  },

  // Chart
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.3 },
  sectionAction: { flexDirection: 'row', alignItems: 'center' },
  sectionActionText: { fontSize: 12 },
  chartRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  legend: { flex: 1, gap: 9 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 8, height: 8, borderRadius: 2 },
  legendLabel: { flex: 1, fontSize: 13, fontFamily: 'Inter' },
  legendAmt: { fontSize: 13 },
  donutSub: { fontSize: 10, fontFamily: 'InterBold', letterSpacing: 0.5, textTransform: 'uppercase' },
  donutPct: { fontSize: 22, fontFamily: 'InterBold', letterSpacing: -0.5, lineHeight: 26 },

  // Pending
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 0.5,
    marginBottom: 12,
  },
  pendingText: { flex: 1, fontSize: 13, fontFamily: 'InterMedium' },

  // Tips
  tipHeader: {
    fontSize: 12,
    fontFamily: 'InterBold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 4,
    marginTop: 4,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 0.5,
    marginBottom: 8,
  },
  tipIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipTitle: { fontSize: 14, fontFamily: 'InterSemiBold', letterSpacing: -0.2, marginBottom: 2 },
  tipBody: { fontSize: 12, fontFamily: 'Inter', lineHeight: 17 },

  // Recent
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 8,
  },
  seeAll: { fontSize: 14, fontFamily: 'InterMedium' },
  txList: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 0.5,
  },
  txBorder: { borderBottomWidth: 0.5 },
});
