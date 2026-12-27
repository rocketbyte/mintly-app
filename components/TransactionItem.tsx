import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/colors';
import { resolveCategory } from '@/constants/categories';
import { isCardPayment } from '@/lib/card-figures';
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
      style={[styles.container, { backgroundColor: dark ? Colors.cardDark : Colors.card }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <CategoryBadge category={transaction.category} size={42} radius={12} dark={dark} style={styles.tileSpacing} />

      <View style={styles.info}>
        <Text style={[styles.merchant, { color: dark ? Colors.inkDark : Colors.ink }]} numberOfLines={1}>
          {transaction.merchant}
        </Text>
        <Text style={[styles.meta, { color: dark ? Colors.mutedDark : Colors.muted }]} numberOfLines={1}>
          {cat.label}
          {' · '}
          {showDate
            ? format(new Date(transaction.transactionDate), 'MMM d')
            : localTimeOf(transaction.transactionDate)}
          {transaction.account ? ` · ${transaction.account}` : ''}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={[styles.amount, { color: isCardPayment(transaction) ? (dark ? Colors.inkDark : Colors.ink) : isIncome ? Colors.pos : Colors.neg }]}>
          {isIncome ? '+' : '−'}{fmt(Math.abs(transaction.amount))}
        </Text>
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
    fontSize: 14,
    fontFamily: 'JetBrainsMonoMedium',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.3,
  },
});

export default TransactionItem;
