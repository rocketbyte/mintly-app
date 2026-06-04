import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/colors';
import { resolveCategory } from '@/constants/categories';
import { Transaction } from '@/types';
import { fmt } from './primitives';
import { format } from 'date-fns';
import { localTimeOf } from '@/lib/period';
import { CategoryBadge } from '@/components/CategoryBadge';

interface TransactionItemProps {
  transaction: Transaction;
  dark?: boolean;
  onPress?: () => void;
  showDate?: boolean;
}

const TransactionItem: React.FC<TransactionItemProps> = ({ transaction, dark, onPress, showDate = false }) => {
  const cat = resolveCategory(transaction.category);
  const isIncome = transaction.amount > 0;

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: dark ? '#1E1E1E' : '#FFF' }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <CategoryBadge category={transaction.category} size={42} radius={12} style={styles.tileSpacing} />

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
  tileSpacing: {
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
