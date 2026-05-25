import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { format } from 'date-fns';
import { CATEGORIES, type CategoryKey } from '@/constants/categories';
import { useThemeColors } from '@/constants/theme';
import { fmt } from '@/components/primitives';
import { CategoryIcon } from '@/components/icons';
import type { Transaction } from '@/types';

interface RecentTransactionsCardProps {
  transactions: Transaction[];
  isDark: boolean;
  limit?: number;
}

export function RecentTransactionsCard({
  transactions,
  isDark,
  limit = 6,
}: RecentTransactionsCardProps) {
  const t = useThemeColors(isDark);
  const items = transactions.slice(0, limit);

  return (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.hair }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: t.ink }]}>Recent transactions</Text>
        <Pressable onPress={() => router.push('/(tabs)/transactions' as any)}>
          <Text style={[styles.seeAll, { color: t.accent }]}>See all →</Text>
        </Pressable>
      </View>

      {items.map((tx, index) => {
        const category = CATEGORIES[tx.category as CategoryKey];
        const isLast = index === items.length - 1;
        return (
          <View
            key={tx.id}
            style={[
              styles.row,
              !isLast && { borderBottomColor: t.hair, borderBottomWidth: 0.5 },
            ]}
          >
            <View style={[styles.tile, { backgroundColor: category?.tint ?? '#EEE' }]}>
              <CategoryIcon
                category={(tx.category as CategoryKey) ?? 'other'}
                color={category?.color ?? '#1A1815'}
                size={16}
              />
            </View>
            <View style={styles.rowMain}>
              <Text style={[styles.merchant, { color: t.ink }]} numberOfLines={1}>
                {tx.merchant}
              </Text>
              <Text style={[styles.meta, { color: t.dim }]}>
                {format(new Date(tx.transactionDate), 'MMM d')} · {category?.label}
              </Text>
            </View>
            <Text
              style={[
                styles.amount,
                { color: tx.amount > 0 ? '#4A7A5C' : t.ink, fontFamily: 'JetBrainsMonoMedium' },
              ]}
            >
              {fmt(tx.amount, { sign: tx.amount > 0 })}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexGrow: 1, flexBasis: 280, minWidth: 0, borderRadius: 12, padding: 20, borderWidth: 0.5 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 10,
  },
  title: { fontSize: 14, fontFamily: 'InterSemiBold' },
  seeAll: { fontSize: 12, fontFamily: 'InterSemiBold' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  rowMain: { flex: 1, minWidth: 0 },
  tile: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  tileEmoji: { fontSize: 14 },
  merchant: { fontSize: 13, fontFamily: 'InterMedium' },
  meta: { fontSize: 11, fontFamily: 'Inter', marginTop: 1 },
  amount: { fontSize: 13, fontFamily: 'InterSemiBold' },
});
