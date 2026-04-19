import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { CATEGORIES } from '../../constants/categories';
import { useAppStore, selectTotalSpent, selectByCategory } from '../../store';
import { Card, SectionHeader, fmt } from '../../components/primitives';
import { DonutChart } from '../../components/charts/DonutChart';
import { AreaChart } from '../../components/charts/AreaChart';
import TransactionItem from '../../components/TransactionItem';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { isDark, transactions, budget, alerts, pending } = useAppStore();

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const ink = isDark ? Colors.inkDark : Colors.ink;

  const totalSpent = useMemo(() => selectTotalSpent(transactions), [transactions]);
  const byCategory = useMemo(() => selectByCategory(transactions), [transactions]);
  const budgetLimit = budget?.limit_amount ?? 3800;
  const pct = Math.min(100, (totalSpent / budgetLimit) * 100);
  const remaining = Math.max(0, budgetLimit - totalSpent);

  const donutSegments = useMemo(() =>
    Object.entries(byCategory)
      .filter(([k]) => k !== 'income')
      .map(([k, v]) => ({ value: v, color: CATEGORIES[k as keyof typeof CATEGORIES]?.color ?? '#888', label: k }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6),
    [byCategory]
  );

  const areaPoints = [280, 420, 190, 640, 380, 510, 295, 720, 440, 330, 580, 390, 620, 280, 470, 540, 320, 680, 410, 350, 590, 460, 720, 380, 510, 290, 440, 620, 350, 480];

  const recentTxs = transactions.slice(0, 5);
  const unreadAlerts = alerts.filter((a) => !a.read).length;

  const aiSummary = `You've spent ${fmt(totalSpent)} of your ${fmt(budgetLimit)} April budget with ${budget ? '12' : '–'} days left. Health category is over budget by ${fmt(187)} — mostly a one-time renewal. Food and groceries are on track. Consider reviewing recurring subscriptions totaling $47.98/mo.`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top']}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: Colors.muted }]}>Good morning 👋</Text>
            <Text style={[styles.title, { color: ink }]}>April 2026</Text>
          </View>
          <TouchableOpacity
            style={[styles.alertBadge, { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }]}
            onPress={() => router.push('/(tabs)/alerts')}
          >
            <Text style={{ fontSize: 18 }}>🔔</Text>
            {unreadAlerts > 0 && (
              <View style={styles.badgeDot}>
                <Text style={styles.badgeDotText}>{unreadAlerts}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Budget hero card */}
        <LinearGradient
          colors={['#8B6F47', '#6B5234']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroLabel}>Monthly Budget</Text>
              <Text style={styles.heroAmount}>{fmt(budgetLimit, { cents: false })}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.heroLabel}>Remaining</Text>
              <Text style={styles.heroAmount}>{fmt(remaining, { cents: false })}</Text>
            </View>
          </View>

          {/* Progress bar */}
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: pct > 85 ? '#FF8A65' : '#C9A87C' }]} />
          </View>

          <View style={styles.heroBottom}>
            <Text style={styles.heroSubtext}>{fmt(totalSpent)} spent</Text>
            <Text style={styles.heroSubtext}>{pct.toFixed(0)}% of budget</Text>
          </View>
        </LinearGradient>

        {/* Pending review */}
        {pending.length > 0 && (
          <TouchableOpacity
            style={[styles.pendingBanner, { backgroundColor: isDark ? '#2A2010' : '#FFF8EE' }]}
            onPress={() => router.push('/(tabs)/alerts')}
          >
            <Text style={{ fontSize: 16 }}>✉️</Text>
            <Text style={[styles.pendingText, { color: isDark ? '#F5D5A0' : '#8B6F47' }]}>
              {pending.length} transaction{pending.length > 1 ? 's' : ''} pending your review
            </Text>
            <Text style={{ color: Colors.accent, fontSize: 20 }}>›</Text>
          </TouchableOpacity>
        )}

        {/* Donut chart + categories */}
        <Card dark={isDark} style={styles.chartCard}>
          <SectionHeader title="Spending Breakdown" dark={isDark} />
          <View style={styles.chartRow}>
            <DonutChart
              segments={donutSegments}
              size={150}
              thickness={20}
              center={
                <View style={{ alignItems: 'center' }}>
                  <Text style={[styles.donutCenter, { color: ink }]}>{fmt(totalSpent, { compact: true, cents: false })}</Text>
                  <Text style={[styles.donutSub, { color: Colors.muted }]}>spent</Text>
                </View>
              }
            />
            <View style={styles.legend}>
              {donutSegments.slice(0, 5).map((seg) => (
                <View key={seg.label} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
                  <Text style={[styles.legendLabel, { color: isDark ? '#CCC' : '#555' }]} numberOfLines={1}>
                    {CATEGORIES[seg.label as keyof typeof CATEGORIES]?.label ?? seg.label}
                  </Text>
                  <Text style={[styles.legendAmount, { color: ink }]}>{fmt(seg.value, { compact: true, cents: false })}</Text>
                </View>
              ))}
            </View>
          </View>
        </Card>

        {/* Spend trend */}
        <Card dark={isDark} style={styles.trendCard}>
          <SectionHeader title="30-Day Spend Trend" dark={isDark} />
          <AreaChart points={areaPoints} width={width - 64} height={80} />
          <View style={styles.trendLabels}>
            <Text style={[styles.trendLabel, { color: Colors.muted }]}>Mar 19</Text>
            <Text style={[styles.trendLabel, { color: Colors.muted }]}>Apr 18</Text>
          </View>
        </Card>

        {/* AI Monthly Summary */}
        <Card dark={isDark} style={styles.aiCard}>
          <View style={styles.aiHeader}>
            <View style={[styles.aiIcon, { backgroundColor: Colors.accentLight }]}>
              <Text style={{ fontSize: 14 }}>✨</Text>
            </View>
            <Text style={[styles.aiTitle, { color: ink }]}>Penny's Monthly Take</Text>
          </View>
          <Text style={[styles.aiBody, { color: isDark ? '#CCC' : '#555' }]}>{aiSummary}</Text>
        </Card>

        {/* Category budget bars */}
        {budget && (
          <Card dark={isDark} style={{ marginBottom: 16 }}>
            <SectionHeader
              title="Category Budgets"
              action="Edit"
              onAction={() => router.push('/budget-setup')}
              dark={isDark}
            />
            {budget.categories.map((bc) => {
              const cat = CATEGORIES[bc.category];
              const p = Math.min(100, (bc.spent / bc.budget) * 100);
              const over = bc.spent > bc.budget;
              return (
                <View key={bc.category} style={styles.budgetRow}>
                  <Text style={styles.budgetEmoji}>{cat.emoji}</Text>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <View style={styles.budgetLabelRow}>
                      <Text style={[styles.budgetName, { color: ink }]}>{cat.label}</Text>
                      <Text style={[styles.budgetAmount, { color: over ? Colors.danger : Colors.muted }]}>
                        {fmt(bc.spent, { cents: false })} / {fmt(bc.budget, { cents: false })}
                      </Text>
                    </View>
                    <View style={styles.barBg}>
                      <View style={[styles.barFill, { width: `${p}%`, backgroundColor: over ? Colors.danger : cat.color }]} />
                    </View>
                  </View>
                </View>
              );
            })}
          </Card>
        )}

        {/* Recent transactions */}
        <SectionHeader
          title="Recent"
          action="See all"
          onAction={() => router.push('/(tabs)/transactions')}
          dark={isDark}
          style={{ paddingHorizontal: 0, marginBottom: 8 }}
        />
        <View style={[styles.txList, { backgroundColor: isDark ? '#1A1A1A' : '#FFF' }]}>
          {recentTxs.map((tx) => (
            <TransactionItem key={tx.id} transaction={tx} dark={isDark} showDate />
          ))}
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  greeting: {
    fontSize: 13,
    fontFamily: 'Inter',
    marginBottom: 2,
  },
  title: {
    fontSize: 26,
    fontFamily: 'InterBold',
    letterSpacing: -0.5,
  },
  alertBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  badgeDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.danger,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  badgeDotText: { color: '#FFF', fontSize: 9, fontFamily: 'InterBold' },
  heroCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  heroLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontFamily: 'InterMedium',
    marginBottom: 4,
  },
  heroAmount: {
    color: '#FFF',
    fontSize: 28,
    fontFamily: 'InterBold',
    letterSpacing: -0.5,
  },
  progressBg: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  heroBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroSubtext: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    fontFamily: 'Inter',
  },
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  pendingText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'InterMedium',
  },
  chartCard: { marginBottom: 12 },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  legend: { flex: 1, gap: 8 },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Inter',
  },
  legendAmount: {
    fontSize: 12,
    fontFamily: 'JetBrainsMonoMedium',
  },
  donutCenter: {
    fontSize: 22,
    fontFamily: 'InterBold',
    letterSpacing: -0.5,
  },
  donutSub: {
    fontSize: 11,
    fontFamily: 'Inter',
  },
  trendCard: { marginBottom: 12 },
  trendLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  trendLabel: {
    fontSize: 11,
    fontFamily: 'Inter',
  },
  aiCard: {
    marginBottom: 16,
    backgroundColor: undefined,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  aiIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiTitle: {
    fontSize: 15,
    fontFamily: 'InterSemiBold',
  },
  aiBody: {
    fontSize: 14,
    fontFamily: 'Inter',
    lineHeight: 21,
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  budgetEmoji: { fontSize: 20 },
  budgetLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  budgetName: {
    fontSize: 13,
    fontFamily: 'InterMedium',
  },
  budgetAmount: {
    fontSize: 12,
    fontFamily: 'JetBrainsMono',
  },
  barBg: {
    height: 6,
    backgroundColor: '#EEE8DF',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  txList: {
    borderRadius: 16,
    overflow: 'hidden',
  },
});
