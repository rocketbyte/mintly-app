import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/colors';
import { CATEGORIES, type CategoryKey } from '@/constants/categories';
import { Transaction } from '@/types';
import { fmt } from './primitives';
import { format } from 'date-fns';
import { localTimeOf } from '@/lib/period';
import { CategoryIcon } from '@/components/icons';

interface TransactionItemProps {
  transaction: Transaction;
  dark?: boolean;
  onPress?: () => void;
  showDate?: boolean;
}

const TransactionItem: React.FC<TransactionItemProps> = ({ transaction, dark, onPress, showDate = false }) => {
  const cat = CATEGORIES[transaction.category as keyof typeof CATEGORIES] ?? CATEGORIES.other;
  const isIncome = transaction.amount > 0;

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: dark ? '#1E1E1E' : '#FFF' }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.tile, { backgroundColor: cat.tint }]}>
        <CategoryIcon category={transaction.category as CategoryKey} color={cat.color} size={20} />
      </View>

      <View style={styles.info}>
        <Text style={[styles.merchant, { color: dark ? Colors.inkDark : Colors.ink }]} numberOfLines={1}>
          {transaction.merchant}
        </Text>
        <Text style={[styles.meta, { color: Colors.muted }]}>
          {showDate
            ? format(new Date(transaction.transactionDate), 'MMM d')
            : localTimeOf(transaction.transactionDate)}
          {transaction.account ? ` · ${transaction.account}` : ''}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={[
          styles.amount,
          { color: isIncome ? Colors.success : (dark ? Colors.inkDark : Colors.ink) },
        ]}>
          {isIncome ? '+' : '−'}{fmt(Math.abs(transaction.amount))}
        </Text>
        <Text style={[styles.catLabel, { color: Colors.muted }]}>{cat.label}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 2,
    borderRadius: 12,
  },
  tile: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  merchant: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  meta: {
    fontSize: 12,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  catLabel: {
    fontSize: 11,
  },
});

export default TransactionItem;
