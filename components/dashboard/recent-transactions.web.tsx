import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { format } from 'date-fns';
import { es as esDateFns } from 'date-fns/locale';
import { useThemeColors } from '@/constants/theme';
import { useTranslation, useCategoryLabel } from '@/lib/i18n';
import { isCardPayment } from '@/lib/card-figures';
import { fmt } from '@/components/primitives';
import { CategoryBadge } from '@/components/CategoryBadge';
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
  const c = useThemeColors(isDark);
  const { t, language } = useTranslation();
  const categoryLabel = useCategoryLabel();
  const dfnsLocale = language === 'es' ? esDateFns : undefined;
  const items = transactions.slice(0, limit);

  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.hair }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: c.ink }]}>{t('recentTx.title')}</Text>
        <Pressable onPress={() => router.push('/(tabs)/transactions' as any)}>
          <Text style={[styles.seeAll, { color: c.accent }]}>{t('recentTx.seeAll')}</Text>
        </Pressable>
      </View>

      {items.map((tx, index) => {
        const isLast = index === items.length - 1;
        return (
          <View
            key={tx.id}
            style={[
              styles.row,
              !isLast && { borderBottomColor: c.hair, borderBottomWidth: 0.5 },
            ]}
          >
            <CategoryBadge category={tx.category} size={30} radius={8} dark={isDark} />
            <View style={styles.rowMain}>
              <Text style={[styles.merchant, { color: c.ink }]} numberOfLines={1}>
                {tx.merchant}
              </Text>
              <Text style={[styles.meta, { color: c.dim }]}>
                {format(new Date(tx.transactionDate), 'MMM d', { locale: dfnsLocale })} · {categoryLabel(tx.category)}
              </Text>
            </View>
            <Text
              style={[
                styles.amount,
                { color: isCardPayment(tx) ? c.ink : tx.amount > 0 ? c.pos : c.neg, fontFamily: 'JetBrainsMonoMedium' },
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
  tileEmoji: { fontSize: 14 },
  merchant: { fontSize: 13, fontFamily: 'InterMedium' },
  meta: { fontSize: 11, fontFamily: 'Inter', marginTop: 1 },
  amount: { fontSize: 13, fontFamily: 'InterSemiBold' },
});
