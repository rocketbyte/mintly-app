import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '../../constants/theme';
import { CATEGORIES, CATEGORY_LIST } from '../../constants/categories';
import { useAppStore } from '../../store';
import { fmt } from '../../components/primitives';

export default function CategoriesScreen() {
  const { isDark, budget, transactions, user, signOut } = useAppStore();
  const t = useThemeColors(isDark);

  const sorted = useMemo(() => {
    if (!budget) return [];
    return [...budget.categories].sort((a, b) => b.spent - a.spent);
  }, [budget]);

  const total = sorted.reduce((s, c) => s + c.spent, 0);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: t.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.headerSub, { color: t.dim }]}>BREAKDOWN</Text>
        <Text style={[styles.headerTitle, { color: t.ink }]}>Categories</Text>

        {sorted.map((c) => {
          const cat = CATEGORIES[c.category];
          const pct = (c.spent / c.budget) * 100;
          const over = pct > 100;
          const txCount = transactions.filter((tx) => tx.category === c.category).length;

          return (
            <View
              key={c.category}
              style={[styles.card, { backgroundColor: t.card, borderColor: t.hair }]}
            >
              {/* Header row */}
              <View style={styles.cardHeader}>
                <View style={[styles.tile, { backgroundColor: cat?.tint ?? '#EEE' }]}>
                  <Text style={{ fontSize: 20 }}>{cat?.emoji ?? '📦'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.catName, { color: t.ink }]}>{cat?.label ?? c.category}</Text>
                  <Text style={[styles.catSub, { color: t.dim }]}>
                    {fmt(c.spent, { cents: false })} of {fmt(c.budget, { cents: false })}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.pctLabel, { color: over ? t.neg : t.ink, fontFamily: 'JetBrainsMonoMedium' }]}>
                    {Math.round(pct)}%
                  </Text>
                  <Text style={[styles.pctSub, { color: t.dim, fontFamily: 'JetBrainsMono' }]}>
                    {over
                      ? `${fmt(c.spent - c.budget, { cents: false })} over`
                      : `${fmt(c.budget - c.spent, { cents: false })} left`}
                  </Text>
                </View>
              </View>

              {/* Progress bar */}
              <View style={[styles.barBg, { backgroundColor: isDark ? 'rgba(245,241,232,0.06)' : '#EEE8DF' }]}>
                <View style={[
                  styles.barFill,
                  {
                    width: `${Math.min(100, pct)}%` as any,
                    backgroundColor: over ? t.neg : (cat?.color ?? t.accent),
                  },
                ]} />
              </View>

              {/* Footer */}
              <Text style={[styles.cardFooter, { color: t.dim, borderTopColor: t.hair }]}>
                {txCount} transaction{txCount !== 1 ? 's' : ''} this month
              </Text>
            </View>
          );
        })}

        {/* Account / sign-out */}
        <View style={[styles.accountCard, { backgroundColor: t.card, borderColor: t.hair }]}>
          {user?.email && (
            <>
              <Text style={[styles.accountLabel, { color: t.dim }]}>SIGNED IN AS</Text>
              <Text style={[styles.accountEmail, { color: t.ink }]}>{user.email}</Text>
            </>
          )}
          <TouchableOpacity
            style={[styles.signOutBtn, { borderColor: t.hair }]}
            onPress={() => { void signOut(); }}
            activeOpacity={0.7}
          >
            <Text style={[styles.signOutText, { color: t.ink }]}>Sign out</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 20 },
  headerSub: { fontSize: 12, fontFamily: 'InterMedium', letterSpacing: 0.5, marginBottom: 2, paddingTop: 8 },
  headerTitle: { fontSize: 26, fontFamily: 'InterBold', letterSpacing: -0.8, marginBottom: 14 },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 0.5,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  tile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },
  catSub: { fontSize: 12, fontFamily: 'Inter', marginTop: 1 },
  pctLabel: { fontSize: 15, fontFamily: 'InterBold' },
  pctSub: { fontSize: 11, marginTop: 1 },
  barBg: { height: 6, borderRadius: 3, overflow: 'hidden', marginBottom: 10 },
  barFill: { height: '100%', borderRadius: 3 },
  cardFooter: {
    fontSize: 12,
    fontFamily: 'Inter',
    borderTopWidth: 0.5,
    paddingTop: 10,
    color: '#8A8275',
  },
  accountCard: {
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 0.5,
    padding: 16,
  },
  accountLabel: {
    fontSize: 11,
    fontFamily: 'InterSemiBold',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  accountEmail: {
    fontSize: 14,
    fontFamily: 'InterMedium',
    marginBottom: 12,
  },
  signOutBtn: {
    height: 44,
    borderRadius: 12,
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutText: {
    fontSize: 14,
    fontFamily: 'InterSemiBold',
  },
});
