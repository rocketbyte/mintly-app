import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { CATEGORIES, CATEGORY_LIST } from '../../constants/categories';
import { useAppStore, selectByCategory, selectTotalSpent } from '../../store';
import { Card, SectionHeader, fmt } from '../../components/primitives';
import { DonutChart } from '../../components/charts/DonutChart';

export default function CategoriesScreen() {
  const { isDark, transactions, budget } = useAppStore();

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const ink = isDark ? Colors.inkDark : Colors.ink;

  const byCategory = useMemo(() => selectByCategory(transactions), [transactions]);
  const totalSpent = useMemo(() => selectTotalSpent(transactions), [transactions]);

  const segments = useMemo(() =>
    Object.entries(byCategory)
      .filter(([k]) => k !== 'income')
      .map(([k, v]) => ({ value: v, color: CATEGORIES[k as keyof typeof CATEGORIES]?.color ?? '#888', label: k }))
      .sort((a, b) => b.value - a.value),
    [byCategory]
  );

  const sortedCats = useMemo(() =>
    CATEGORY_LIST
      .filter((c) => c.key !== 'income' && (byCategory[c.key] ?? 0) > 0)
      .map((c) => ({
        ...c,
        spent: byCategory[c.key] ?? 0,
        budget: budget?.categories.find((bc) => bc.category === c.key)?.budget ?? null,
      }))
      .sort((a, b) => b.spent - a.spent),
    [byCategory, budget]
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: ink }]}>Categories</Text>

        {/* Big donut */}
        <Card dark={isDark} style={styles.chartCard}>
          <View style={styles.chartCenter}>
            <DonutChart
              segments={segments}
              size={200}
              thickness={28}
              center={
                <View style={{ alignItems: 'center' }}>
                  <Text style={[styles.centerAmount, { color: ink }]}>{fmt(totalSpent, { compact: true, cents: false })}</Text>
                  <Text style={[styles.centerLabel, { color: Colors.muted }]}>total spent</Text>
                </View>
              }
            />
          </View>

          {/* Legend */}
          <View style={styles.legendGrid}>
            {segments.slice(0, 6).map((seg) => {
              const cat = CATEGORIES[seg.label as keyof typeof CATEGORIES];
              const pct = ((seg.value / totalSpent) * 100).toFixed(0);
              return (
                <View key={seg.label} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.legendName, { color: ink }]} numberOfLines={1}>{cat?.label ?? seg.label}</Text>
                    <Text style={[styles.legendPct, { color: Colors.muted }]}>{pct}%</Text>
                  </View>
                  <Text style={[styles.legendAmount, { color: ink }]}>{fmt(seg.value, { cents: false })}</Text>
                </View>
              );
            })}
          </View>
        </Card>

        {/* Category breakdown with budget bars */}
        <SectionHeader title="All Categories" dark={isDark} />
        {sortedCats.map((cat) => {
          const pct = cat.budget ? Math.min(100, (cat.spent / cat.budget) * 100) : null;
          const over = cat.budget ? cat.spent > cat.budget : false;

          return (
            <Card key={cat.key} dark={isDark} style={styles.catCard}>
              <View style={styles.catRow}>
                <View style={[styles.catTile, { backgroundColor: cat.tint }]}>
                  <Text style={{ fontSize: 22 }}>{cat.emoji}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={styles.catLabelRow}>
                    <Text style={[styles.catName, { color: ink }]}>{cat.label}</Text>
                    <Text style={[styles.catAmount, { color: over ? Colors.danger : ink }]}>
                      {fmt(cat.spent)}
                    </Text>
                  </View>
                  {cat.budget && (
                    <>
                      <View style={styles.barBg}>
                        <View style={[styles.barFill, { width: `${pct ?? 0}%` as any, backgroundColor: over ? Colors.danger : cat.color }]} />
                      </View>
                      <Text style={[styles.catBudgetText, { color: Colors.muted }]}>
                        {fmt(cat.spent, { cents: false })} of {fmt(cat.budget, { cents: false })} budget
                        {over && <Text style={{ color: Colors.danger }}> · over by {fmt(cat.spent - cat.budget, { cents: false })}</Text>}
                      </Text>
                    </>
                  )}
                </View>
              </View>

              {/* Mini transaction count */}
              <View style={[styles.catFooter, { borderTopColor: isDark ? '#333' : '#F0EDE7' }]}>
                <Text style={[styles.catFooterText, { color: Colors.muted }]}>
                  {transactions.filter((t) => t.category === cat.key).length} transactions this month
                </Text>
              </View>
            </Card>
          );
        })}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 20 },
  title: {
    fontSize: 26,
    fontFamily: 'InterBold',
    letterSpacing: -0.5,
    paddingTop: 8,
    paddingBottom: 16,
  },
  chartCard: { marginBottom: 20, alignItems: 'center' },
  chartCenter: { marginBottom: 20 },
  centerAmount: { fontSize: 28, fontFamily: 'InterBold', letterSpacing: -0.5 },
  centerLabel: { fontSize: 12, fontFamily: 'Inter' },
  legendGrid: { width: '100%', gap: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendName: { fontSize: 13, fontFamily: 'InterMedium' },
  legendPct: { fontSize: 11, fontFamily: 'Inter' },
  legendAmount: { fontSize: 13, fontFamily: 'JetBrainsMonoMedium' },
  catCard: { marginBottom: 10, padding: 14 },
  catRow: { flexDirection: 'row', alignItems: 'center' },
  catTile: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  catName: { fontSize: 14, fontFamily: 'InterSemiBold' },
  catAmount: { fontSize: 14, fontFamily: 'JetBrainsMonoMedium' },
  barBg: { height: 5, backgroundColor: '#EEE8DF', borderRadius: 3, overflow: 'hidden', marginBottom: 5 },
  barFill: { height: '100%', borderRadius: 3 },
  catBudgetText: { fontSize: 11, fontFamily: 'Inter' },
  catFooter: { borderTopWidth: 1, marginTop: 10, paddingTop: 8 },
  catFooterText: { fontSize: 12, fontFamily: 'Inter' },
});
